import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';
import { secureCompare } from '@/lib/security';
import { getPaymentRequestStatus } from '@/lib/xendit';
import { POST as processWebhook } from '@/app/api/payments/webhook/route';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BATCH_SIZE = 50;
const MIN_AGE_MS = 5 * 60_000;
const MAX_AGE_MS = 7 * 24 * 60 * 60_000;

export async function GET(request: NextRequest) {
  const expected = env.CRON_SECRET;
  const authorization = request.headers.get('authorization') ?? '';
  const supplied = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!expected || !secureCompare(supplied, expected)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const staleBefore = new Date(Date.now() - MIN_AGE_MS);
  const createdAfter = new Date(Date.now() - MAX_AGE_MS);
  const candidates = await prisma.payment.findMany({
    where: {
      provider: 'XENDIT',
      providerRequestId: { not: null },
      status: { in: ['PENDING', 'EXPIRED'] },
      createdAt: { gt: createdAfter, lt: staleBefore },
      order: { status: { in: ['PENDING', 'EXPIRED'] } },
    },
    include: { order: { select: { orderId: true, amount: true } } },
    orderBy: { updatedAt: 'asc' },
    take: BATCH_SIZE,
  });

  let checked = 0;
  let reconciled = 0;
  let failed = 0;
  for (const payment of candidates) {
    if (!payment.providerRequestId) continue;
    try {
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

      const callback = new NextRequest('https://internal.syde.co/api/payments/webhook', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-callback-token': env.XENDIT_CALLBACK_TOKEN },
        body: JSON.stringify({
          event,
          data: {
            payment_id: status.latest_payment_id ?? status.payment_id ?? payment.providerPaymentId,
            payment_request_id: payment.providerRequestId,
            reference_id: payment.order.orderId,
            status: status.status,
            request_amount: status.request_amount,
            captures: status.captures,
            currency: status.currency,
            channel_code: status.channel_code,
            failure_code: status.failure_code,
          },
        }),
      });
      const processed = await processWebhook(callback);
      if (processed.ok) reconciled++;
      else {
        console.error('[cron] reconciliation result was rejected by payment processor', {
          paymentId: payment.id,
          orderId: payment.order.orderId,
          status: processed.status,
        });
        failed++;
      }
    } catch (error) {
      failed++;
      console.error('[cron] payment reconciliation failed', {
        paymentId: payment.id,
        orderId: payment.order.orderId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  console.info('[cron] reconcile-orders completed', { scanned: candidates.length, checked, reconciled, failed });
  return NextResponse.json({ scanned: candidates.length, checked, reconciled, failed });
}
