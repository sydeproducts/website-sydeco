import { timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { settlePaymentWebhook, settleRefundWebhook, type XenditWebhook } from '@/lib/order-settlement';

const MAX_WEBHOOK_BODY_BYTES = 64 * 1024;

function secureTokenMatch(received: string | null, expected: string): boolean {
  if (!received) return false;
  const receivedBytes = Buffer.from(received);
  const expectedBytes = Buffer.from(expected);
  return receivedBytes.length === expectedBytes.length && timingSafeEqual(receivedBytes, expectedBytes);
}

function jsonResponse(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: NextRequest) {
  let expectedToken: string;
  try {
    expectedToken = env.XENDIT_CALLBACK_TOKEN;
  } catch (error) {
    console.error('[webhook] callback token configuration is invalid', error);
    return jsonResponse({ error: 'Webhook is not configured.' }, 500);
  }
  if (!expectedToken) {
    console.error('[webhook] XENDIT_CALLBACK_TOKEN is empty');
    return jsonResponse({ error: 'Webhook is not configured.' }, 500);
  }
  if (!secureTokenMatch(request.headers.get('x-callback-token'), expectedToken)) {
    return jsonResponse({ error: 'Invalid callback token.' }, 401);
  }

  let body: XenditWebhook;
  try {
    const rawBody = await request.text();
    if (Buffer.byteLength(rawBody, 'utf8') > MAX_WEBHOOK_BODY_BYTES) {
      return jsonResponse({ error: 'Webhook payload too large.' }, 413);
    }
    body = JSON.parse(rawBody) as XenditWebhook;
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
  }

  const event = typeof body?.event === 'string' ? body.event : '';
  const result = event.startsWith('refund.')
    ? await settleRefundWebhook(body)
    : await settlePaymentWebhook(body);

  return jsonResponse(result.body, result.status);
}
