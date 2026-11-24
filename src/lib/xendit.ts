/**
 * Xendit Payments API v3 client (QRIS).
 *
 * Docs:
 * - Create payment request: POST /v3/payment_requests
 * - Payment webhook: event `payment.capture` / `payment.failure`
 *
 * IMPORTANT: XENDIT_SECRET_KEY must never be exposed to the browser.
 * This module is server-only.
 *
 * Xendit returns the QR as a raw `qr_string` (EMVCo payload), NOT an image URL.
 * The client renders it with the `qrcode` library.
 */

import 'server-only';
import { env } from '@/lib/env';

const BASE_URL = 'https://api.xendit.co';
const API_VERSION = '2024-11-11';

function authHeader(): string {
  return 'Basic ' + Buffer.from(`${env.XENDIT_SECRET_KEY}:`).toString('base64');
}

export interface XenditAction {
  type: 'PRESENT_TO_CUSTOMER' | 'REDIRECT_CUSTOMER' | 'API_POST_REQUEST';
  descriptor: string;
  value: string;
}

export interface XenditPaymentRequest {
  payment_request_id: string;
  payment_id?: string;
  latest_payment_id?: string;
  captures?: Array<{ capture_amount?: number }>;
  reference_id: string;
  type: string;
  country: string;
  currency: string;
  request_amount: number;
  capture_method: string;
  channel_code: string;
  channel_properties?: {
    expires_at?: string;
    qr_string?: string;
  };
  actions?: XenditAction[];
  status: 'ACCEPTING_PAYMENTS' | 'REQUIRES_ACTION' | 'AUTHORIZED' | 'CANCELED' | 'EXPIRED' | 'SUCCEEDED' | 'FAILED';
  failure_code?: string;
  description?: string;
  created: string;
  updated: string;
}

export async function getPaymentRequestStatus(paymentRequestId: string): Promise<XenditPaymentRequest> {
  const res = await fetch(`${BASE_URL}/v3/payment_requests/${encodeURIComponent(paymentRequestId)}`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: authHeader(),
      'api-version': API_VERSION,
    },
    cache: 'no-store',
  });
  const responseText = await res.text();
  if (!res.ok) {
    throw new Error(`Xendit get payment request failed (${res.status}): ${responseText}`);
  }
  try {
    return JSON.parse(responseText) as XenditPaymentRequest;
  } catch {
    throw new Error(`Xendit returned non-JSON payment request status: ${responseText.slice(0, 200)}`);
  }
}

export interface CreateQrisInput {
  orderId: string;
  amount: number;
  email: string;
  name: string;
  /** Expiry in minutes. Default 15. */
  expiryMinutes?: number;
}

export type XenditRefundReason = 'FRAUDULENT' | 'DUPLICATE' | 'REQUESTED_BY_CUSTOMER' | 'CANCELLATION' | 'OTHERS';

export interface XenditRefund {
  refund_id: string;
  reference_id: string;
  payment_id: string;
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED';
  amount: number;
  currency: string;
  failure_code?: string | null;
}

export async function createRefund(input: {
  paymentId: string;
  amount: number;
  reason: XenditRefundReason;
  referenceId: string;
  orderId: string;
}): Promise<XenditRefund> {
  const res = await fetch(`${BASE_URL}/v3/refunds`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: authHeader(),
      'api-version': API_VERSION,
    },
    body: JSON.stringify({
      payment_id: input.paymentId,
      amount: input.amount,
      reason: input.reason,
      reference_id: input.referenceId,
      metadata: { order_id: input.orderId },
    }),
    cache: 'no-store',
  });
  const responseText = await res.text();
  if (!res.ok) {
    throw new Error(`Xendit create refund failed (${res.status}): ${responseText}`);
  }
  try {
    const refund = JSON.parse(responseText) as XenditRefund;
    if (
      !refund.refund_id ||
      refund.reference_id !== input.referenceId ||
      refund.payment_id !== input.paymentId ||
      refund.amount !== input.amount ||
      refund.currency !== 'IDR' ||
      !['PENDING', 'SUCCEEDED', 'FAILED'].includes(refund.status)
    ) {
      throw new Error('Xendit returned a mismatched refund response');
    }
    return refund;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(`Xendit returned non-JSON refund response: ${responseText.slice(0, 200)}`);
    }
    throw error;
  }
}

/**
 * Creates a single-use dynamic QRIS payment request.
 * The amount is embedded in the QR, so the payer cannot change it.
 */
export async function createQrisPaymentRequest(
  input: CreateQrisInput
): Promise<XenditPaymentRequest> {
  const expiresAt = new Date(
    Date.now() + (input.expiryMinutes ?? 15) * 60 * 1000
  ).toISOString();

  const payload = {
    reference_id: input.orderId,
    type: 'PAY',
    country: 'ID',
    currency: 'IDR',
    request_amount: input.amount,
    capture_method: 'AUTOMATIC',
    channel_code: 'QRIS',
    channel_properties: {
      expires_at: expiresAt,
    },
    description: `Sydeco order ${input.orderId}`,
    metadata: {
      order_id: input.orderId,
      customer_email: input.email,
      customer_name: input.name.slice(0, 100),
    },
  };

  const res = await fetch(`${BASE_URL}/v3/payment_requests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: authHeader(),
      'api-version': API_VERSION,
    },
    body: JSON.stringify(payload),
    cache: 'no-store',
  });

  const text = await res.text();

  if (!res.ok) {
    throw new Error(`Xendit create payment request failed (${res.status}): ${text}`);
  }

  try {
    return JSON.parse(text) as XenditPaymentRequest;
  } catch {
    throw new Error(`Xendit returned non-JSON response: ${text.slice(0, 200)}`);
  }
}

/**
 * Extracts the EMVCo QR payload from the payment request actions.
 * Xendit returns it as `{ type: 'PRESENT_TO_CUSTOMER', descriptor: 'QR_STRING', value: '000201...' }`
 */
export function extractQrString(result: XenditPaymentRequest): string | null {
  const fromActions = result.actions?.find(
    (a) => a.descriptor === 'QR_STRING' && a.value
  )?.value;
  return fromActions ?? result.channel_properties?.qr_string ?? null;
}

/**
 * Extracts the QR expiry timestamp.
 */
export function extractExpiresAt(result: XenditPaymentRequest): Date | null {
  const raw = result.channel_properties?.expires_at;
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
