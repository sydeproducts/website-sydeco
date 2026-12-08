import { timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { queuePaymentReceipt, retryEmailLog, sendRefundNotice } from '@/lib/mailer';
import { publishOrderUpdate } from '@/lib/order-events';
import { env } from '@/lib/env';
import { securityAlertTracker } from '@/lib/security';
import { orderLineSummary } from '@/lib/order-lines';
import { orderSubscriptionIds } from '@/lib/order-subscriptions';
import { isVirtualAccountChannel } from '@/lib/payment-methods';

type XenditWebhook = {
  event?: unknown;
  data?: {
    payment_id?: unknown;
    payment_request_id?: unknown;
    reference_id?: unknown;
    request_amount?: unknown;
    currency?: unknown;
    channel_code?: unknown;
    status?: unknown;
    failure_code?: unknown;
    captures?: Array<{ capture_amount?: unknown }>;
    refund_id?: unknown;
    amount?: unknown;
  };
};

function secureTokenMatch(received: string | null, expected: string): boolean {
  if (!received) return false;
  const receivedBytes = Buffer.from(received);
  const expectedBytes = Buffer.from(expected);
  return receivedBytes.length === expectedBytes.length && timingSafeEqual(receivedBytes, expectedBytes);
}

function addInterval(from: Date, unit: string, count: number): Date {
  const result = new Date(from);
  if (unit === 'DAY') result.setUTCDate(result.getUTCDate() + count);
  else if (unit === 'WEEK') result.setUTCDate(result.getUTCDate() + 7 * count);
  else if (unit === 'YEAR') {
    const day = result.getUTCDate();
    result.setUTCDate(1);
    result.setUTCFullYear(result.getUTCFullYear() + count);
    const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
    result.setUTCDate(Math.min(day, lastDay));
  } else if (unit === 'MONTH') {
    const day = result.getUTCDate();
    result.setUTCDate(1);
    result.setUTCMonth(result.getUTCMonth() + count);
    const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
    result.setUTCDate(Math.min(day, lastDay));
  } else {
    throw new Error(`Unsupported subscription interval: ${unit}`);
  }
  return result;
}

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: { 'Cache-Control': 'no-store' } });
}

async function processRefundWebhook(body: XenditWebhook, event: string) {
  const data = body.data;
  const refundId = typeof data?.refund_id === 'string' ? data.refund_id : '';
  const referenceId = typeof data?.reference_id === 'string' ? data.reference_id : '';
  const paymentId = typeof data?.payment_id === 'string' ? data.payment_id : '';
  const status = typeof data?.status === 'string' ? data.status : '';
  const amount = typeof data?.amount === 'number' ? data.amount : Number.NaN;
  const currency = typeof data?.currency === 'string' ? data.currency : '';
  const expectedStatus = event === 'refund.succeeded' ? 'SUCCEEDED' : event === 'refund.failed' ? 'FAILED' : '';
  if (!refundId || !referenceId || !paymentId || !expectedStatus || status !== expectedStatus || !Number.isSafeInteger(amount) || amount <= 0 || currency !== 'IDR') {
    return errorResponse('Refund notification fields are invalid.', 422);
  }

  const order = await prisma.order.findUnique({
    where: { refundReference: referenceId },
    include: { user: true, product: true, payments: { where: { providerPaymentId: paymentId }, take: 1 } },
  });
  if (!order || !order.payments[0]) return errorResponse('Refund reference was not found.', 404);
  if (
    order.refundStatus === status &&
    order.refundRef === refundId &&
    ((status === 'SUCCEEDED' && order.status === 'REFUNDED') || status === 'FAILED')
  ) {
    return NextResponse.json({ received: true, duplicate: true }, { headers: { 'Cache-Control': 'no-store' } });
  }
  if (order.refundStatus !== 'PENDING' || order.refundAmount !== amount) {
    return errorResponse('Refund status or amount does not match the stored request.', 409);
  }

  const eventId = `${refundId}:${event}`;
  let newlyRefunded = false;
  try {
    await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${order.id} FOR UPDATE`;
      const prior = await tx.webhookEvent.findUnique({ where: { eventId } });
      if (prior?.processedAt) return;
      if (!prior) {
        await tx.webhookEvent.create({
          data: {
            eventId,
            paymentId: order.payments[0].id,
            payload: { event, refund_id: refundId, reference_id: referenceId, payment_id: paymentId, status, amount, currency },
          },
        });
      }

      const current = await tx.order.findUnique({
        where: { id: order.id },
        include: { items: { select: { subscriptionId: true } } },
      });
      if (!current || current.refundStatus !== 'PENDING' || current.refundReference !== referenceId) {
        throw new Error('Refund request changed during webhook processing');
      }

      if (status === 'SUCCEEDED') {
        await tx.order.update({
          where: { id: current.id },
          data: { status: 'REFUNDED', refundStatus: 'SUCCEEDED', refundRef: refundId, refundedAt: new Date() },
        });
        await tx.payment.update({ where: { id: order.payments[0].id }, data: { status: 'REFUNDED' } });
        await tx.entitlement.updateMany({
          where: { orderId: current.id, status: 'ACTIVE' },
          data: { status: 'REVOKED', revokedAt: new Date() },
        });
        const refundSubscriptionIds = orderSubscriptionIds(current);
        if (refundSubscriptionIds.length > 0) {
          await tx.subscription.updateMany({
            where: { id: { in: refundSubscriptionIds }, status: { in: ['ACTIVE', 'PAST_DUE'] } },
            data: { status: 'CANCELED', canceledAt: new Date(), cancelAtPeriodEnd: false },
          });
        }
        newlyRefunded = true;
      } else {
        await tx.order.update({
          where: { id: current.id },
          data: {
            refundStatus: 'FAILED',
            refundRef: refundId,
            refundFailureCode: typeof data?.failure_code === 'string' ? data.failure_code : 'REFUND_FAILED',
          },
        });
      }
      await tx.webhookEvent.update({ where: { eventId }, data: { processedAt: new Date() } });
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const prior = await prisma.webhookEvent.findUnique({ where: { eventId } });
      if (prior?.processedAt) return NextResponse.json({ received: true, duplicate: true });
    }
    console.error('[webhook] refund notification processing failed', { eventId, error });
    return errorResponse('Refund notification could not be processed. Please retry.', 500);
  }

  if (newlyRefunded) {
    await publishOrderUpdate(order.orderId, 'REFUNDED');
    try {
      await sendRefundNotice({
        orderId: order.orderId,
        to: order.user.email,
        name: order.user.name ?? 'Customer',
        productName: order.planNameSnapshot ?? order.product.name,
        amount,
        reason: order.refundReason ?? 'OTHERS',
      });
    } catch (error) {
      console.error('[webhook] refund confirmed but notice could not be processed', { orderId: order.orderId, error });
    }
  }
  return NextResponse.json({ received: true, refundStatus: status }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: NextRequest) {
  let expectedToken: string;
  try {
    expectedToken = env.XENDIT_CALLBACK_TOKEN;
  } catch (error) {
    console.error('[webhook] callback token configuration is invalid', error);
    return errorResponse('Webhook is not configured.', 500);
  }
  if (!expectedToken) {
    console.error('[webhook] XENDIT_CALLBACK_TOKEN is empty');
    return errorResponse('Webhook is not configured.', 500);
  }
  if (!secureTokenMatch(request.headers.get('x-callback-token'), expectedToken)) {
    return errorResponse('Invalid callback token.', 401);
  }

  let body: XenditWebhook;
  try {
    body = (await request.json()) as XenditWebhook;
  } catch {
    return errorResponse('Invalid JSON payload.', 400);
  }

  const data = body.data;
  const event = typeof body.event === 'string' ? body.event : '';
  if (event.startsWith('refund.')) return processRefundWebhook(body, event);
  const orderId = typeof data?.reference_id === 'string' ? data.reference_id : '';
  const requestId = typeof data?.payment_request_id === 'string' ? data.payment_request_id : '';
  const providerPaymentId = typeof data?.payment_id === 'string' ? data.payment_id : '';
  const providerStatus = typeof data?.status === 'string' ? data.status : '';

  if (!event || !orderId || !requestId || (!providerPaymentId && !providerStatus)) {
    return errorResponse('Required payment reference fields are missing.', 400);
  }

  const eventId = `${providerPaymentId || requestId}:${event}:${providerStatus}`;
  let outcome: 'SUCCEEDED' | 'FAILED' | 'EXPIRED' | 'CANCELED' | 'PENDING';
  if (event === 'payment.capture' && providerStatus === 'SUCCEEDED') outcome = 'SUCCEEDED';
  else if (event === 'payment.failure' && providerStatus === 'FAILED') outcome = 'FAILED';
  else if ((event === 'payment.expiry' || event === 'payment_request.expiry') && providerStatus === 'EXPIRED') outcome = 'EXPIRED';
  else if (providerStatus === 'CANCELED') outcome = 'CANCELED';
  else if (
    (event === 'payment.authorization' && providerStatus === 'AUTHORIZED') ||
    providerStatus === 'PENDING'
  ) outcome = 'PENDING';
  else {
    console.error('[webhook] unsupported Xendit event/status', { event, providerStatus, orderId });
    return errorResponse('Unsupported payment event; no order status was changed.', 422);
  }

  const amountValue = data?.captures?.[0]?.capture_amount ?? data?.request_amount;
  const amount = typeof amountValue === 'number' ? amountValue : Number.NaN;
  const currency = typeof data?.currency === 'string' ? data.currency : '';
  const channel = typeof data?.channel_code === 'string' ? data.channel_code : '';
  if (
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    currency !== 'IDR' ||
    !(channel === 'QRIS' || isVirtualAccountChannel(channel))
  ) {
    console.error('[webhook] invalid amount/currency/channel', { orderId, amountValue, currency, channel });
    return errorResponse('Payment amount, currency, or channel is invalid.', 422);
  }

  try {
    const order = await prisma.order.findUnique({
      where: { orderId },
      include: { user: true, product: true, payments: true },
    });
    if (!order) {
      console.error('[webhook] received a payment for an unknown order', { orderId, requestId });
      return errorResponse('Order reference was not found.', 404);
    }

    const payment = order.payments.find(
      (candidate) => candidate.provider === 'XENDIT' && candidate.providerRequestId === requestId
    );
    if (!payment) {
      console.error('[webhook] Xendit payment request does not match a stored payment', { orderId, requestId });
      return errorResponse('Payment request was not found for this order.', 409);
    }
    if (
      payment.amount !== amount ||
      payment.currency !== currency ||
      payment.channel !== channel ||
      (payment.providerPaymentId && providerPaymentId && payment.providerPaymentId !== providerPaymentId)
    ) {
      console.error('[webhook] payment details do not match stored payment', {
        orderId,
        paymentId: payment.id,
        receivedAmount: amount,
        expectedAmount: payment.amount,
      });
      if (payment.amount !== amount) {
        console.error('[SECURITY_ALERT][critical] PAYMENT_AMOUNT_MISMATCH', {
          orderId,
          receivedAmount: amount,
          expectedAmount: payment.amount,
          paymentId: payment.id,
        });
        await securityAlertTracker.trackEvent('PAYMENT_AMOUNT_MISMATCH', {
          orderId,
          receivedAmount: amount,
          expectedAmount: payment.amount,
          paymentId: payment.id,
        });
      }
      return errorResponse('Payment details do not match the stored order.', 422);
    }

    const safePayload = {
      event,
      payment_id: providerPaymentId || null,
      payment_request_id: requestId,
      reference_id: orderId,
      status: providerStatus,
      request_amount: amount,
      currency,
      channel_code: channel,
      failure_code: typeof data?.failure_code === 'string' ? data.failure_code : null,
    };

    let receiptId: string | undefined;
    let changedStatus: 'PAID' | 'FAILED' | 'EXPIRED' | undefined;
    const paidAt = new Date();
    await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${order.id} FOR UPDATE`;
      const priorEvent = await tx.webhookEvent.findUnique({ where: { eventId } });
      if (priorEvent?.processedAt) {
        if (priorEvent.processingError) throw new Error(`WEBHOOK_REJECTED:${priorEvent.processingError}`);
        return;
      }

      if (!priorEvent) {
        await tx.webhookEvent.create({
          data: { eventId, paymentId: payment.id, payload: safePayload },
        });
      }

      const currentOrder = await tx.order.findUnique({
        where: { id: order.id },
        include: {
          subscription: true,
          plan: true,
          product: true,
          items: { include: { plan: true, subscription: true }, orderBy: { createdAt: 'asc' } },
          payments: { select: { id: true, status: true } },
        },
      });
      const currentPayment = await tx.payment.findUnique({ where: { id: payment.id } });
      if (!currentOrder || !currentPayment) throw new Error('Order or payment disappeared during webhook processing');

      // A later or replayed capture event must never undo a completed refund.
      if (currentPayment.status === 'REFUNDED' || currentOrder.status === 'REFUNDED') {
        await tx.webhookEvent.update({ where: { eventId }, data: { processedAt: new Date() } });
        return;
      }

      // A verified success is final. Older failure/expiry notifications cannot downgrade it.
      if (currentPayment.status === 'SUCCEEDED' && outcome !== 'SUCCEEDED') {
        await tx.webhookEvent.update({ where: { eventId }, data: { processedAt: new Date() } });
        return;
      }

      if (outcome === 'SUCCEEDED') {
        // Never re-fulfill or double-extend subscriptions if the order is already PAID
        // (for example when two payment attempts for the same order are both settled).
        if (currentOrder.status === 'PAID') {
          if (currentPayment.status !== 'SUCCEEDED') {
            console.error('[webhook] received capture for an already-PAID order; skipping duplicate fulfillment', {
              orderId: currentOrder.orderId,
              paymentId: currentPayment.id,
            });
          }
          await tx.webhookEvent.update({ where: { eventId }, data: { processedAt: new Date(), payload: safePayload } });
          return;
        }
        if (currentPayment.status !== 'SUCCEEDED') {
          await tx.payment.update({
            where: { id: currentPayment.id },
            data: {
              status: 'SUCCEEDED',
              paidAt,
              providerPaymentId: providerPaymentId || currentPayment.providerPaymentId,
              failureCode: null,
            },
          });
          await tx.order.update({ where: { id: currentOrder.id }, data: { status: 'PAID', paidAt } });
          changedStatus = 'PAID';
          receiptId = await queuePaymentReceipt(tx, order.id, {
            to: order.user.email, name: order.user.name ?? 'Customer', orderId: order.orderId,
            productName: orderLineSummary(currentOrder),
            amount: order.amount, paidAt,
          });

          if (currentOrder.items.length > 0) {
            // Cart order: every line gets its own subscription period and entitlement.
            for (const item of currentOrder.items) {
              if (!item.plan) throw new Error('Paid order item is missing its configured product plan');
              let itemStartsAt = paidAt;
              let itemEndsAt: Date | null = null;
              let itemSubscriptionId: string | null = null;

              if (item.purchaseTypeSnapshot === 'SUBSCRIPTION') {
                const subscription = item.subscription;
                if (!subscription || !item.plan.intervalUnit || !item.plan.intervalCount) {
                  throw new Error('Subscription order item is missing its subscription or billing interval');
                }
                itemStartsAt = subscription.currentPeriodEnd && subscription.currentPeriodEnd > paidAt
                  ? subscription.currentPeriodEnd
                  : paidAt;
                itemEndsAt = addInterval(
                  itemStartsAt,
                  item.plan.intervalUnit,
                  item.plan.intervalCount * item.quantity
                );
                itemSubscriptionId = subscription.id;
                await tx.subscription.update({
                  where: { id: subscription.id },
                  data: {
                    status: 'ACTIVE',
                    currentPeriodStart: itemStartsAt,
                    currentPeriodEnd: itemEndsAt,
                    canceledAt: null,
                    cancelAtPeriodEnd: false,
                  },
                });
              } else if (item.plan.accessDurationDays) {
                itemEndsAt = addInterval(itemStartsAt, 'DAY', item.plan.accessDurationDays * item.quantity);
              }

              const existingItemEntitlement = await tx.entitlement.findUnique({ where: { orderItemId: item.id } });
              if (!existingItemEntitlement) {
                await tx.entitlement.create({
                  data: {
                    userId: currentOrder.userId,
                    productId: item.productId,
                    planId: item.planId,
                    orderId: currentOrder.id,
                    orderItemId: item.id,
                    subscriptionId: itemSubscriptionId,
                    startsAt: itemStartsAt,
                    endsAt: itemEndsAt,
                    status: 'ACTIVE',
                  },
                });
              }
            }
          } else {
            if (!currentOrder.plan || !currentOrder.planId || !currentOrder.purchaseTypeSnapshot) {
              throw new Error('Paid order is missing its configured product plan');
            }

            let startsAt = paidAt;
            let endsAt: Date | null = null;
            let subscriptionId: string | null = null;
            if (currentOrder.purchaseTypeSnapshot === 'SUBSCRIPTION') {
              const subscription = currentOrder.subscription;
              if (!subscription || !currentOrder.plan.intervalUnit || !currentOrder.plan.intervalCount) {
                throw new Error('Subscription order is missing its subscription or billing interval');
              }
              startsAt = subscription.currentPeriodEnd && subscription.currentPeriodEnd > paidAt
                ? subscription.currentPeriodEnd
                : paidAt;
              endsAt = addInterval(startsAt, currentOrder.plan.intervalUnit, currentOrder.plan.intervalCount);
              subscriptionId = subscription.id;
              await tx.subscription.update({
                where: { id: subscription.id },
                data: {
                  status: 'ACTIVE',
                  currentPeriodStart: startsAt,
                  currentPeriodEnd: endsAt,
                  canceledAt: null,
                  cancelAtPeriodEnd: false,
                },
              });
            } else if (currentOrder.plan.accessDurationDays) {
              endsAt = addInterval(startsAt, 'DAY', currentOrder.plan.accessDurationDays);
            }

            const existingEntitlement = await tx.entitlement.findFirst({ where: { orderId: currentOrder.id } });
            if (!existingEntitlement) {
              await tx.entitlement.create({
                data: {
                  userId: currentOrder.userId,
                  productId: currentOrder.productId,
                  planId: currentOrder.planId,
                  orderId: currentOrder.id,
                  subscriptionId,
                  startsAt,
                  endsAt,
                  status: 'ACTIVE',
                },
              });
            }
          }
        }
      } else if (outcome === 'FAILED' || outcome === 'EXPIRED' || outcome === 'CANCELED') {
        // Switching payment methods (e.g. QRIS -> VA) or retrying after lapse supersedes payment #1;
        // a delayed expiry/failure webhook for a retired or superseded payment must not overwrite its state or kill an active PENDING order.
        const paymentWasAlreadyRetired = currentPayment.status !== 'PENDING';
        if (!paymentWasAlreadyRetired) {
          await tx.payment.update({
            where: { id: currentPayment.id },
            data: {
              status: outcome,
              failureCode: typeof data?.failure_code === 'string' ? data.failure_code : null,
            },
          });
        }
        const hasAnotherPendingPayment = (currentOrder.payments ?? []).some(
          (candidate) => candidate.id !== currentPayment.id && candidate.status === 'PENDING'
        );

        if (currentOrder.status === 'PENDING' && !hasAnotherPendingPayment && !paymentWasAlreadyRetired) {
          changedStatus = outcome === 'EXPIRED' ? 'EXPIRED' : 'FAILED';
          await tx.order.update({
            where: { id: currentOrder.id },
            data: { status: outcome === 'EXPIRED' ? 'EXPIRED' : 'FAILED' },
          });
          const subscriptionIds = orderSubscriptionIds(currentOrder);
          if (subscriptionIds.length > 0) {
            await tx.subscription.updateMany({
              where: { id: { in: subscriptionIds }, status: 'INCOMPLETE' },
              data: { status: 'EXPIRED' },
            });
          }
        }
      }

      await tx.webhookEvent.update({
        where: { eventId },
        data: { processedAt: new Date(), payload: safePayload },
      });
    });

    if (changedStatus) await publishOrderUpdate(order.orderId, changedStatus);
    if (receiptId) {
      try {
        await retryEmailLog(receiptId);
      } catch (error) {
        console.error('[webhook] receipt queued for retry', { orderId, error });
      }
    }

    return NextResponse.json({ received: true, orderStatus: outcome }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      try {
        const prior = await prisma.webhookEvent.findUnique({ where: { eventId } });
        if (prior?.processedAt) {
          if (prior.processingError) return errorResponse('Previously rejected payment event.', 422);
          return NextResponse.json({ received: true, duplicate: true }, { headers: { 'Cache-Control': 'no-store' } });
        }
      } catch (readError) {
        console.error('[webhook] duplicate event state could not be verified', { eventId, readError });
      }
    }
    console.error('[webhook] processing failed; provider should retry', { eventId, error });
    return errorResponse('Payment notification could not be processed. Please retry.', 500);
  }
}
