import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isCronAuthorized, unauthorizedCronResponse } from '@/lib/cron-auth';
import { getPaymentRequestStatus, getRefundForReference } from '@/lib/xendit';
import { settleReconciledPayment, settleReconciledRefund } from '@/lib/order-settlement';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BATCH_SIZE = 50;
const MIN_AGE_MS = 5 * 60_000;
const MAX_AGE_MS = 7 * 24 * 60 * 60_000;
const MAX_RUNTIME_MS = 20_000;
const REFUND_NOT_FOUND_TIMEOUT_MS = 60 * 60_000;

async function reconcilePayments(staleBefore: Date, createdAfter: Date, deadlineMs: number) {
  const candidates = await prisma.payment.findMany({
    where: {
      provider: 'XENDIT',
      providerRequestId: { not: null },
      OR: [
        { status: 'PENDING' },
        { status: 'EXPIRED', reconciledAt: null },
      ],
      createdAt: { gt: createdAfter },
      updatedAt: { lt: staleBefore },
      order: { status: { in: ['PENDING', 'EXPIRED'] } },
    },
    include: { order: { select: { orderId: true, amount: true } } },
    orderBy: [{ updatedAt: 'asc' }, { id: 'asc' }],
    take: BATCH_SIZE,
  });

  let checked = 0;
  let reconciled = 0;
  let failed = 0;
  for (const payment of candidates) {
    if (Date.now() >= deadlineMs) break;
    if (!payment.providerRequestId) continue;
    try {
      // Rotate before I/O so pending replies and provider errors also release the front of the queue.
      const claim = await prisma.payment.updateMany({
        where: { id: payment.id, updatedAt: payment.updatedAt, status: payment.status, providerRequestId: payment.providerRequestId },
        data: { updatedAt: new Date() },
      });
      if (claim.count !== 1) continue;
      const status = await getPaymentRequestStatus(payment.providerRequestId);
      checked++;
      if (
        status.payment_request_id !== payment.providerRequestId ||
        status.reference_id !== payment.order.orderId ||
        status.request_amount !== payment.amount ||
        status.currency !== payment.currency ||
        status.channel_code !== payment.channel
      ) {
        console.error('[cron] Xendit reconciliation response did not match stored payment', {
          paymentId: payment.id,
          orderId: payment.order.orderId,
        });
        failed++;
        continue;
      }

      if (
        status.status !== 'SUCCEEDED' &&
        status.status !== 'FAILED' &&
        status.status !== 'EXPIRED' &&
        status.status !== 'CANCELED'
      ) {
        continue;
      }

      await settleReconciledPayment({
        paymentRequestId: payment.providerRequestId,
        orderId: payment.order.orderId,
        providerPaymentId: status.latest_payment_id ?? status.payment_id ?? payment.providerPaymentId,
        status: status.status,
        requestAmount: status.request_amount,
        captures: status.captures,
        currency: status.currency,
        channelCode: status.channel_code,
        failureCode: status.failure_code,
      });

      if (status.status === 'EXPIRED' || status.status === 'FAILED' || status.status === 'CANCELED') {
        await prisma.payment.updateMany({
          where: { id: payment.id },
          data: { reconciledAt: new Date() },
        });
      }
      reconciled++;
    } catch (error) {
      failed++;
      console.error('[cron] payment reconciliation failed', {
        paymentId: payment.id,
        orderId: payment.order.orderId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return { scanned: candidates.length, checked, reconciled, failed };
}

async function reconcileRefunds(staleBefore: Date, deadlineMs: number) {
  const candidates = await prisma.order.findMany({
    where: { status: 'PAID', refundStatus: 'PENDING', refundReference: { not: null }, updatedAt: { lt: staleBefore } },
    select: {
      id: true, orderId: true, amount: true, updatedAt: true, refundReference: true, refundRef: true, refundAmount: true,
      payments: {
        where: { status: 'SUCCEEDED' }, orderBy: { paidAt: 'desc' }, take: 1,
        select: { provider: true, providerPaymentId: true, amount: true, currency: true },
      },
    },
    orderBy: [{ updatedAt: 'asc' }, { id: 'asc' }],
    take: BATCH_SIZE,
  });
  const stats = { scanned: candidates.length, checked: 0, reconciled: 0, failed: 0 };
  for (const order of candidates) {
    if (Date.now() >= deadlineMs) break;
    const referenceId = order.refundReference;
    if (!referenceId) continue;
    try {
      const claim = await prisma.order.updateMany({
        where: { id: order.id, status: 'PAID', refundStatus: 'PENDING', refundReference: referenceId, updatedAt: order.updatedAt },
        data: { updatedAt: new Date() },
      });
      if (claim.count !== 1) continue;
      const payment = order.payments[0];
      if (!payment?.providerPaymentId || payment.provider !== 'XENDIT') throw new Error('Successful Xendit payment is missing');
      const refund = await getRefundForReference(payment.providerPaymentId, referenceId);
      stats.checked++;
      if (!refund) {
        const initiationLog = await prisma.auditLog?.findFirst({
          where: { entityType: 'Order', entityId: order.id, action: 'ORDER_REFUND_INITIATED' },
          orderBy: { createdAt: 'desc' },
          select: { createdAt: true },
        });
        // Anchor timeout on immutable AuditLog.createdAt so queue rotation of order.updatedAt never resets the clock.
        const initiatedAt = initiationLog?.createdAt ?? order.updatedAt;
        if (Date.now() - initiatedAt.getTime() > REFUND_NOT_FOUND_TIMEOUT_MS) {
          await prisma.order.updateMany({
            where: { id: order.id, status: 'PAID', refundStatus: 'PENDING', refundReference: referenceId },
            data: { refundStatus: 'FAILED', refundFailureCode: 'REFUND_NOT_FOUND_AT_PROVIDER' },
          });
        }
        continue;
      }
      if (!refund.refund_id || (order.refundRef && order.refundRef !== refund.refund_id) ||
          refund.reference_id !== referenceId || refund.payment_id !== payment.providerPaymentId ||
          refund.amount !== order.refundAmount || refund.amount !== order.amount || refund.amount !== payment.amount ||
          refund.currency !== payment.currency || refund.currency !== 'IDR') {
        throw new Error('Refund does not match the stored attempt');
      }
      if (refund.status === 'PENDING') continue;
      if (refund.status !== 'SUCCEEDED' && refund.status !== 'FAILED') throw new Error('Unrecognized refund status');

      await settleReconciledRefund({
        refundId: refund.refund_id,
        referenceId,
        providerPaymentId: payment.providerPaymentId,
        status: refund.status,
        amount: refund.amount,
        currency: refund.currency,
        failureCode: refund.failure_code,
      });
      stats.reconciled++;
    } catch (error) {
      stats.failed++;
      console.error('[cron] refund reconciliation failed', { orderId: order.orderId, error });
    }
  }
  return stats;
}

export async function GET(request: NextRequest) {
  if (!isCronAuthorized(request)) return unauthorizedCronResponse();

  const deadlineMs = Date.now() + MAX_RUNTIME_MS;
  const staleBefore = new Date(Date.now() - MIN_AGE_MS);
  const [payments, refunds] = await Promise.all([
    reconcilePayments(staleBefore, new Date(Date.now() - MAX_AGE_MS), deadlineMs),
    reconcileRefunds(staleBefore, deadlineMs),
  ]);
  const summary = { ...payments, refunds };
  console.info('[cron] reconcile-orders completed', summary);
  return NextResponse.json(summary);
}
