import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';
import { secureCompare } from '@/lib/security';
import { getPaymentRequestStatus, getRefundForReference } from '@/lib/xendit';
import { POST as processWebhook } from '@/app/api/payments/webhook/route';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BATCH_SIZE = 50;
const MIN_AGE_MS = 5 * 60_000;
const MAX_AGE_MS = 7 * 24 * 60 * 60_000;

async function replayWebhook(event: string, data: Record<string, unknown>) {
  const response = await processWebhook(new NextRequest('https://internal.syde.co/api/payments/webhook', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-callback-token': env.XENDIT_CALLBACK_TOKEN },
    body: JSON.stringify({ event, data }),
  }));
  if (!response.ok) throw new Error(`Webhook processor rejected ${event} (HTTP ${response.status})`);
}

async function reconcilePayments(staleBefore: Date, createdAfter: Date) {
  const candidates = await prisma.payment.findMany({
    where: {
      provider: 'XENDIT',
      providerRequestId: { not: null },
      status: { in: ['PENDING', 'EXPIRED'] },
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

      let event = '';
      if (status.status === 'SUCCEEDED') event = 'payment.capture';
      else if (status.status === 'FAILED') event = 'payment.failure';
      else if (status.status === 'EXPIRED') event = 'payment.expiry';
      else if (status.status === 'CANCELED') event = 'payment.cancellation';
      else continue;

      await replayWebhook(event, {
        payment_id: status.latest_payment_id ?? status.payment_id ?? payment.providerPaymentId,
        payment_request_id: payment.providerRequestId,
        reference_id: payment.order.orderId,
        status: status.status,
        request_amount: status.request_amount,
        captures: status.captures,
        currency: status.currency,
        channel_code: status.channel_code,
        failure_code: status.failure_code,
      });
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

async function reconcileRefunds(staleBefore: Date) {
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
      if (!refund) continue;
      if (!refund.refund_id || (order.refundRef && order.refundRef !== refund.refund_id) ||
          refund.reference_id !== referenceId || refund.payment_id !== payment.providerPaymentId ||
          refund.amount !== order.refundAmount || refund.amount !== order.amount || refund.amount !== payment.amount ||
          refund.currency !== payment.currency || refund.currency !== 'IDR') {
        throw new Error('Refund does not match the stored attempt');
      }
      if (refund.status === 'PENDING') continue;
      if (refund.status !== 'SUCCEEDED' && refund.status !== 'FAILED') throw new Error('Unrecognized refund status');
      await replayWebhook(refund.status === 'SUCCEEDED' ? 'refund.succeeded' : 'refund.failed', {
        refund_id: refund.refund_id, reference_id: referenceId, payment_id: payment.providerPaymentId,
        status: refund.status, amount: refund.amount, currency: refund.currency, failure_code: refund.failure_code,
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
  const expected = env.CRON_SECRET;
  const authorization = request.headers.get('authorization') ?? '';
  const supplied = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!expected || !secureCompare(supplied, expected)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const staleBefore = new Date(Date.now() - MIN_AGE_MS);
  const [payments, refunds] = await Promise.all([
    reconcilePayments(staleBefore, new Date(Date.now() - MAX_AGE_MS)),
    reconcileRefunds(staleBefore),
  ]);
  const summary = { ...payments, refunds };
  console.info('[cron] reconcile-orders completed', summary);
  return NextResponse.json(summary);
}
