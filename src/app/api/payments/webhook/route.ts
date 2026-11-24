import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendPaymentReceipt } from '@/lib/mailer';
import { publishOrderUpdate } from '@/lib/order-events';
import { env } from '@/lib/env';

/**
 * Xendit payment webhook.
 *
 * Docs: https://docs.xendit.co/apidocs/payment-webhook-notification
 *
 * Payload shape:
 * {
 *   "event": "payment.capture" | "payment.authorization" | "payment.failure",
 *   "business_id": "...",
 *   "created": "...",
 *   "data": {
 *     "payment_id": "py-...",
 *     "reference_id": "<our orderId>",
 *     "payment_request_id": "pr-...",
 *     "request_amount": 4700000,
 *     "currency": "IDR",
 *     "channel_code": "QRIS",
 *     "status": "SUCCEEDED" | "FAILED" | "EXPIRED" | "PENDING" | "AUTHORIZED" | "CANCELED",
 *     "captures": [{ "capture_id": "...", "capture_amount": 4700000 }],
 *     ...
 *   }
 * }
 *
 * Rules:
 * - Must be publicly reachable (no auth).
 * - Must verify the `x-callback-token` header.
 * - Must be idempotent — Xendit retries up to 6 times with backoff.
 * - Must respond 2xx quickly.
 */
export async function POST(request: NextRequest) {
  // 1) Authenticate the sender
  const expectedToken = env.XENDIT_CALLBACK_TOKEN;
  if (!expectedToken) {
    console.error('[webhook] XENDIT_CALLBACK_TOKEN is not configured');
    return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
  }

  const receivedToken = request.headers.get('x-callback-token');
  if (!receivedToken || receivedToken !== expectedToken) {
    console.warn('[webhook] invalid x-callback-token');
    return NextResponse.json({ error: 'Invalid callback token' }, { status: 401 });
  }

  // 2) Parse
  let body: {
    event?: string;
    data?: {
      payment_id?: string;
      reference_id?: string;
      payment_request_id?: string;
      request_amount?: number;
      currency?: string;
      channel_code?: string;
      status?: string;
      failure_code?: string;
      captures?: Array<{ capture_id?: string; capture_amount?: number }>;
    };
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const event = body.event ?? '';
  const data = body.data ?? {};
  const orderId = data.reference_id ?? '';
  const paymentId = data.payment_id ?? '';
  const paymentStatus = data.status ?? '';

  if (!orderId) {
    console.warn('[webhook] missing reference_id');
    return NextResponse.json({ ok: true });
  }

  // 3) Idempotency — unique constraint on eventId
  const eventId = `${paymentId}:${event}:${paymentStatus}`;
  try {
    await prisma.webhookEvent.create({
      data: { eventId, payload: body as object },
    });
  } catch {
    // Already processed this exact event
    return NextResponse.json({ ok: true });
  }

  // 4) Load the order
  const order = await prisma.order.findUnique({
    where: { orderId },
    include: { user: true, product: true },
  });

  if (!order) {
    console.warn('[webhook] unknown order', orderId);
    return NextResponse.json({ ok: true });
  }

  // 5) Determine the outcome
  const isPaid = event === 'payment.capture' && paymentStatus === 'SUCCEEDED';

  if (!isPaid) {
    let nextStatus: 'EXPIRED' | 'FAILED' | null = null;
    if (paymentStatus === 'EXPIRED') nextStatus = 'EXPIRED';
    else if (paymentStatus === 'FAILED' || paymentStatus === 'CANCELED') nextStatus = 'FAILED';

    if (nextStatus && order.status === 'PENDING') {
      await prisma.order.update({
        where: { id: order.id },
        data: { status: nextStatus },
      });
      publishOrderUpdate(order.orderId, nextStatus);
    }

    return NextResponse.json({ ok: true });
  }

  // 6) Already paid — never send the receipt twice
  if (order.status === 'PAID') {
    return NextResponse.json({ ok: true });
  }

  // 7) Amount must match what we charged
  const capturedAmount =
    data.captures?.[0]?.capture_amount ?? data.request_amount ?? 0;

  if (Number(capturedAmount) !== order.amount) {
    console.error('[webhook] amount mismatch', {
      orderId,
      received: capturedAmount,
      expected: order.amount,
    });
    return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 });
  }

  // 8) Mark as paid
  const paidAt = new Date();
  await prisma.order.update({
    where: { id: order.id },
    data: {
      status: 'PAID',
      paidAt,
      gatewayRef: data.payment_request_id ?? paymentId ?? order.gatewayRef,
    },
  });

  // 9) Push the update to any open checkout page instantly (SSE)
  publishOrderUpdate(order.orderId, 'PAID');

  // 10) Send the receipt to the email used to log in.
  // Delivery failures are recorded in EmailLog as PENDING with a nextRetryAt,
  // and /api/cron/retry-emails retries them. The webhook must still return 2xx
  // so Xendit does not retry the whole payment event.
  try {
    const emailStatus = await sendPaymentReceipt({
      to: order.user.email,
      name: order.user.name ?? 'Customer',
      orderId: order.orderId,
      productName: order.product.name,
      amount: order.amount,
      paidAt,
    });

    if (emailStatus !== 'SENT') {
      console.warn('[webhook] receipt queued for retry', {
        orderId: order.orderId,
        emailStatus,
      });
    }
  } catch (error) {
    // Payment is already recorded. Email failure must not fail the webhook,
    // otherwise Xendit retries and we would re-send.
    console.error('[webhook] receipt email failed:', error);
  }

  return NextResponse.json({ ok: true });
}
