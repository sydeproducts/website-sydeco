import 'server-only';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { queuePaymentReceipt, queueRefundNotice, retryEmailLog } from '@/lib/mailer';
import { publishOrderUpdate } from '@/lib/order-events';
import { securityAlertTracker } from '@/lib/security';
import { orderLineSummary } from '@/lib/order-lines';
import { orderSubscriptionIds } from '@/lib/order-subscriptions';
import { isVirtualAccountChannel } from '@/lib/payment-methods';

export type XenditWebhook = {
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

export interface SettlementResult {
  status: number;
  body: Record<string, unknown>;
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

type FulfillmentLine = {
  orderItemId: string | null;
  productId: string;
  planId: string;
  purchaseType: string;
  quantity: number;
  plan: {
    intervalUnit: string | null;
    intervalCount: number | null;
    accessDurationDays: number | null;
  };
  subscription: {
    id: string;
    currentPeriodEnd: Date | null;
  } | null;
};

/**
 * Normalizes cart order items or legacy single-line order fields into uniform fulfillment lines.
 */
function normalizeFulfillmentLines(currentOrder: {
  productId: string;
  planId: string | null;
  purchaseTypeSnapshot: string | null;
  plan: FulfillmentLine['plan'] | null;
  subscription: FulfillmentLine['subscription'];
  items: Array<{
    id: string;
    productId: string;
    planId: string;
    purchaseTypeSnapshot: string;
    quantity: number;
    plan: FulfillmentLine['plan'] | null;
    subscription: FulfillmentLine['subscription'];
  }>;
}): FulfillmentLine[] {
  if (currentOrder.items.length > 0) {
    return currentOrder.items.map((item) => {
      if (!item.plan) throw new Error('Paid order item is missing its configured product plan');
      return {
        orderItemId: item.id,
        productId: item.productId,
        planId: item.planId,
        purchaseType: item.purchaseTypeSnapshot,
        quantity: item.quantity,
        plan: item.plan,
        subscription: item.subscription,
      };
    });
  }

  if (!currentOrder.plan || !currentOrder.planId || !currentOrder.purchaseTypeSnapshot) {
    throw new Error('Paid order is missing its configured product plan');
  }
  return [{
    orderItemId: null,
    productId: currentOrder.productId,
    planId: currentOrder.planId,
    purchaseType: currentOrder.purchaseTypeSnapshot,
    quantity: 1,
    plan: currentOrder.plan,
    subscription: currentOrder.subscription,
  }];
}

/**
 * Activates a subscription (if applicable) and creates the entitlement for a single paid order line.
 */
async function fulfillOrderLine(
  tx: Prisma.TransactionClient,
  order: { id: string; userId: string },
  line: FulfillmentLine,
  paidAt: Date
) {
  let startsAt = paidAt;
  let endsAt: Date | null = null;
  let subscriptionId: string | null = null;

  if (line.purchaseType === 'SUBSCRIPTION') {
    const subscription = line.subscription;
    if (!subscription || !line.plan.intervalUnit || !line.plan.intervalCount) {
      throw new Error(
        line.orderItemId
          ? 'Subscription order item is missing its subscription or billing interval'
          : 'Subscription order is missing its subscription or billing interval'
      );
    }
    startsAt =
      subscription.currentPeriodEnd && subscription.currentPeriodEnd > paidAt
        ? subscription.currentPeriodEnd
        : paidAt;
    endsAt = addInterval(startsAt, line.plan.intervalUnit, line.plan.intervalCount * line.quantity);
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
  } else if (line.plan.accessDurationDays) {
    endsAt = addInterval(startsAt, 'DAY', line.plan.accessDurationDays * line.quantity);
  }

  const existingEntitlement = line.orderItemId
    ? await tx.entitlement.findUnique({ where: { orderItemId: line.orderItemId } })
    : await tx.entitlement.findFirst({ where: { orderId: order.id } });
  if (!existingEntitlement) {
    await tx.entitlement.create({
      data: {
        userId: order.userId,
        productId: line.productId,
        planId: line.planId,
        orderId: order.id,
        ...(line.orderItemId ? { orderItemId: line.orderItemId } : {}),
        subscriptionId,
        startsAt,
        endsAt,
        status: 'ACTIVE',
      },
    });
  }
}

/**
 * Marks an order, its payment, entitlements, and subscriptions as refunded inside
 * the caller's transaction.
 */
export async function applyRefundSuccess(
  tx: Prisma.TransactionClient,
  order: {
    id: string;
    subscriptionId: string | null;
    items: Array<{ subscriptionId: string | null }>;
  },
  paymentId: string,
  refundId: string | null
): Promise<void> {
  const now = new Date();
  await tx.order.update({
    where: { id: order.id },
    data: { status: 'REFUNDED', refundStatus: 'SUCCEEDED', refundRef: refundId, refundedAt: now },
  });
  await tx.payment.update({ where: { id: paymentId }, data: { status: 'REFUNDED' } });
  await tx.entitlement.updateMany({
    where: { orderId: order.id, status: 'ACTIVE' },
    data: { status: 'REVOKED', revokedAt: now },
  });
  const refundSubscriptionIds = orderSubscriptionIds(order);
  if (refundSubscriptionIds.length > 0) {
    await tx.subscription.updateMany({
      where: { id: { in: refundSubscriptionIds }, status: { in: ['ACTIVE', 'PAST_DUE'] } },
      data: { status: 'CANCELED', canceledAt: now, cancelAtPeriodEnd: false },
    });
  }
}

/**
 * Settles a Xendit refund notification (`refund.succeeded` / `refund.failed`) idempotently.
 */
export async function settleRefundWebhook(body: XenditWebhook): Promise<SettlementResult> {
  const event = typeof body.event === 'string' ? body.event : '';
  const data = body.data;
  const refundId = typeof data?.refund_id === 'string' ? data.refund_id : '';
  const referenceId = typeof data?.reference_id === 'string' ? data.reference_id : '';
  const paymentId = typeof data?.payment_id === 'string' ? data.payment_id : '';
  const status = typeof data?.status === 'string' ? data.status : '';
  const amount = typeof data?.amount === 'number' ? data.amount : Number.NaN;
  const currency = typeof data?.currency === 'string' ? data.currency : '';
  const expectedStatus = event === 'refund.succeeded' ? 'SUCCEEDED' : event === 'refund.failed' ? 'FAILED' : '';

  if (
    !refundId ||
    !referenceId ||
    !paymentId ||
    !expectedStatus ||
    status !== expectedStatus ||
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    currency !== 'IDR'
  ) {
    return { status: 422, body: { error: 'Refund notification fields are invalid.' } };
  }

  const order = await prisma.order.findUnique({
    where: { refundReference: referenceId },
    include: {
      user: true,
      product: true,
      items: { select: { productNameSnapshot: true, planNameSnapshot: true, quantity: true, subscriptionId: true } },
      payments: { where: { providerPaymentId: paymentId }, take: 1 },
    },
  });
  if (!order || !order.payments[0]) {
    return { status: 404, body: { error: 'Refund reference was not found.' } };
  }
  if (
    order.refundStatus === status &&
    order.refundRef === refundId &&
    ((status === 'SUCCEEDED' && order.status === 'REFUNDED') || status === 'FAILED')
  ) {
    return { status: 200, body: { received: true, duplicate: true } };
  }
  if (order.refundStatus !== 'PENDING' || order.refundAmount !== amount) {
    return { status: 409, body: { error: 'Refund status or amount does not match the stored request.' } };
  }

  const eventId = `${refundId}:${event}`;
  let newlyRefunded = false;
  let refundNoticeId: string | undefined;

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
        include: {
          user: true,
          product: true,
          items: { select: { productNameSnapshot: true, planNameSnapshot: true, quantity: true, subscriptionId: true } },
        },
      });
      if (!current || current.refundStatus !== 'PENDING' || current.refundReference !== referenceId) {
        throw new Error('Refund request changed during webhook processing');
      }

      if (status === 'SUCCEEDED') {
        await applyRefundSuccess(tx, current, order.payments[0].id, refundId);
        refundNoticeId = await queueRefundNotice(tx, current.id, {
          orderId: order.orderId,
          to: order.user.email,
          name: order.user.name ?? 'Customer',
          productName: orderLineSummary(current),
          amount,
          reason: order.refundReason ?? 'OTHERS',
        });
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
      if (prior?.processedAt) return { status: 200, body: { received: true, duplicate: true } };
    }
    console.error('[webhook] refund notification processing failed', { eventId, error });
    return { status: 500, body: { error: 'Refund notification could not be processed. Please retry.' } };
  }

  if (newlyRefunded) {
    await publishOrderUpdate(order.orderId, 'REFUNDED');
    if (refundNoticeId) {
      try {
        await retryEmailLog(refundNoticeId);
      } catch (error) {
        console.error('[webhook] refund confirmed but notice could not be delivered', { orderId: order.orderId, error });
      }
    }
  }
  return { status: 200, body: { received: true, refundStatus: status } };
}

function resolveWebhookAmount(data: XenditWebhook['data']): number {
  if (data?.captures !== undefined) {
    if (!Array.isArray(data.captures)) return Number.NaN;
    if (data.captures.length > 0) {
      let total = 0;
      for (const entry of data.captures) {
        const cap = entry && typeof entry === 'object' ? entry.capture_amount : undefined;
        if (typeof cap !== 'number' || !Number.isSafeInteger(cap) || cap <= 0) {
          return Number.NaN;
        }
        total += cap;
      }
      return Number.isSafeInteger(total) ? total : Number.NaN;
    }
  }
  return typeof data?.request_amount === 'number' ? data.request_amount : Number.NaN;
}

/**
 * Settles a Xendit payment lifecycle notification idempotently.
 */
export async function settlePaymentWebhook(body: XenditWebhook): Promise<SettlementResult> {
  const data = body.data;
  const event = typeof body.event === 'string' ? body.event : '';
  const orderId = typeof data?.reference_id === 'string' ? data.reference_id : '';
  const requestId = typeof data?.payment_request_id === 'string' ? data.payment_request_id : '';
  const providerPaymentId = typeof data?.payment_id === 'string' ? data.payment_id : '';
  const providerStatus = typeof data?.status === 'string' ? data.status : '';

  if (!event || !orderId || !requestId || (!providerPaymentId && !providerStatus)) {
    return { status: 400, body: { error: 'Required payment reference fields are missing.' } };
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
    return { status: 422, body: { error: 'Unsupported payment event; no order status was changed.' } };
  }

  if (outcome === 'SUCCEEDED' && !providerPaymentId) {
    return { status: 422, body: { error: 'Captured payment notification is missing payment_id.' } };
  }

  const amount = resolveWebhookAmount(data);
  const currency = typeof data?.currency === 'string' ? data.currency : '';
  const channel = typeof data?.channel_code === 'string' ? data.channel_code : '';
  if (
    !Number.isSafeInteger(amount) ||
    amount <= 0 ||
    currency !== 'IDR' ||
    !(channel === 'QRIS' || isVirtualAccountChannel(channel))
  ) {
    console.error('[webhook] invalid amount/currency/channel', { orderId, amount, currency, channel });
    return { status: 422, body: { error: 'Payment amount, currency, or channel is invalid.' } };
  }

  try {
    const order = await prisma.order.findUnique({
      where: { orderId },
      include: { user: true, product: true, payments: true },
    });
    if (!order) {
      console.error('[webhook] received a payment for an unknown order', { orderId, requestId });
      return { status: 404, body: { error: 'Order reference was not found.' } };
    }

    const payment = order.payments.find(
      (candidate) => candidate.provider === 'XENDIT' && candidate.providerRequestId === requestId
    );
    if (!payment) {
      console.error('[webhook] Xendit payment request does not match a stored payment', { orderId, requestId });
      return { status: 409, body: { error: 'Payment request was not found for this order.' } };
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
      return { status: 422, body: { error: 'Payment details do not match the stored order.' } };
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
    let doubleCapturedPaymentId: string | undefined;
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
        // Persist a second captured payment for reconciliation without re-fulfilling or extending subscriptions.
        if (currentOrder.status === 'PAID') {
          if (currentPayment.status !== 'SUCCEEDED') {
            console.error('[webhook] received capture for an already-PAID order; recording double capture without duplicate fulfillment', {
              orderId: currentOrder.orderId,
              paymentId: currentPayment.id,
            });
            await tx.payment.update({
              where: { id: currentPayment.id },
              data: {
                status: 'SUCCEEDED',
                paidAt,
                providerPaymentId: providerPaymentId || currentPayment.providerPaymentId,
                failureCode: null,
              },
            });
            await tx.auditLog.create({
              data: {
                action: 'DOUBLE_PAYMENT_CAPTURED',
                entityType: 'Order',
                entityId: currentOrder.id,
                details: {
                  orderId: currentOrder.orderId,
                  paymentId: currentPayment.id,
                  providerPaymentId,
                  amount,
                },
              },
            });
            doubleCapturedPaymentId = currentPayment.id;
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

          for (const line of normalizeFulfillmentLines(currentOrder)) {
            await fulfillOrderLine(tx, currentOrder, line, paidAt);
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
        const orderExpiredOrNoFutureExpiry =
          outcome !== 'EXPIRED' || !currentOrder.expiresAt || currentOrder.expiresAt <= paidAt;

        if (
          currentOrder.status === 'PENDING' &&
          !hasAnotherPendingPayment &&
          !paymentWasAlreadyRetired &&
          orderExpiredOrNoFutureExpiry
        ) {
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

    if (doubleCapturedPaymentId) {
      void Promise.resolve(
        securityAlertTracker.trackEvent('DOUBLE_PAYMENT_CAPTURED', {
          orderId: order.orderId,
          paymentId: doubleCapturedPaymentId,
          providerPaymentId,
          amount,
        })
      ).catch((alertError) => {
        console.error('[webhook] failed to send DOUBLE_PAYMENT_CAPTURED alert', alertError);
      });
    }
    if (changedStatus) await publishOrderUpdate(order.orderId, changedStatus);
    if (receiptId) {
      try {
        await retryEmailLog(receiptId);
      } catch (error) {
        console.error('[webhook] receipt queued for retry', { orderId, error });
      }
    }

    return { status: 200, body: { received: true, orderStatus: outcome } };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('WEBHOOK_REJECTED:')) {
      return { status: 422, body: { error: 'Previously rejected payment event.' } };
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      try {
        const prior = await prisma.webhookEvent.findUnique({ where: { eventId } });
        if (prior?.processedAt) {
          if (prior.processingError) return { status: 422, body: { error: 'Previously rejected payment event.' } };
          return { status: 200, body: { received: true, duplicate: true } };
        }
      } catch (readError) {
        console.error('[webhook] duplicate event state could not be verified', { eventId, readError });
      }
    }
    console.error('[webhook] processing failed; provider should retry', { eventId, error });
    return { status: 500, body: { error: 'Payment notification could not be processed. Please retry.' } };
  }
}

export interface ReconcilePaymentInput {
  paymentRequestId: string;
  orderId: string;
  providerPaymentId?: string | null;
  status: 'SUCCEEDED' | 'FAILED' | 'EXPIRED' | 'CANCELED';
  requestAmount?: number;
  captures?: Array<{ capture_amount?: unknown }>;
  currency?: string;
  channelCode: string;
  failureCode?: string | null;
}

export interface ReconcileRefundInput {
  refundId: string;
  referenceId: string;
  providerPaymentId: string;
  status: 'SUCCEEDED' | 'FAILED';
  amount: number;
  currency: string;
  failureCode?: string | null;
}

const RECONCILE_PAYMENT_EVENT: Record<ReconcilePaymentInput['status'], string> = {
  SUCCEEDED: 'payment.capture',
  FAILED: 'payment.failure',
  EXPIRED: 'payment.expiry',
  CANCELED: 'payment.cancellation',
};

/** Settles a verified Xendit payment snapshot fetched during active reconciliation. */
export async function settleReconciledPayment(input: ReconcilePaymentInput): Promise<void> {
  const event = RECONCILE_PAYMENT_EVENT[input.status];
  const result = await settlePaymentWebhook({
    event,
    data: {
      payment_id: input.providerPaymentId ?? undefined,
      payment_request_id: input.paymentRequestId,
      reference_id: input.orderId,
      status: input.status,
      request_amount: input.requestAmount,
      captures: input.captures,
      currency: input.currency,
      channel_code: input.channelCode,
      failure_code: input.failureCode ?? undefined,
    },
  });
  if (result.status >= 400) {
    throw new Error(`Reconciled payment ${input.status} rejected (HTTP ${result.status})`);
  }
}

/** Settles a verified Xendit refund snapshot fetched during active reconciliation. */
export async function settleReconciledRefund(input: ReconcileRefundInput): Promise<void> {
  const event = input.status === 'SUCCEEDED' ? 'refund.succeeded' : 'refund.failed';
  const result = await settleRefundWebhook({
    event,
    data: {
      refund_id: input.refundId,
      reference_id: input.referenceId,
      payment_id: input.providerPaymentId,
      status: input.status,
      amount: input.amount,
      currency: input.currency,
      failure_code: input.failureCode ?? undefined,
    },
  });
  if (result.status >= 400) {
    throw new Error(`Reconciled refund ${input.status} rejected (HTTP ${result.status})`);
  }
}
