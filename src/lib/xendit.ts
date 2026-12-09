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

async function xenditFetch(path: string | URL, init: RequestInit = {}): Promise<Response> {
  const url = path instanceof URL ? path : new URL(path, BASE_URL);
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  headers.set('Authorization', authHeader());
  headers.set('api-version', API_VERSION);

  return fetch(url.toString(), {
    ...init,
    headers,
    cache: 'no-store',
    signal: init.signal ?? AbortSignal.timeout(15_000),
  });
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
    display_name?: string;
  };
  actions?: XenditAction[];
  status: 'ACCEPTING_PAYMENTS' | 'REQUIRES_ACTION' | 'AUTHORIZED' | 'CANCELED' | 'EXPIRED' | 'SUCCEEDED' | 'FAILED';
  failure_code?: string;
  description?: string;
  created: string;
  updated: string;
}

function summarizeProviderError(body: string): string {
  try {
    const parsed = JSON.parse(body) as { error_code?: unknown; message?: unknown };
    const code = typeof parsed?.error_code === 'string' ? parsed.error_code.slice(0, 64) : '';
    const message = typeof parsed?.message === 'string' ? parsed.message.slice(0, 120) : '';
    if (code && message) return `${code}: ${message}`;
    if (code) return code;
    if (message) return message;
    return 'provider error';
  } catch {
    // Fall back to truncated plain text summary.
  }
  return body.replace(/[\r\n]+/g, ' ').trim().slice(0, 120) || 'empty response';
}

export async function getPaymentRequestStatus(paymentRequestId: string): Promise<XenditPaymentRequest> {
  const res = await xenditFetch(`/v3/payment_requests/${encodeURIComponent(paymentRequestId)}`, {
    method: 'GET',
  });
  const responseText = await res.text();
  if (!res.ok) {
    throw new Error(`Xendit get payment request failed (${res.status}): ${summarizeProviderError(responseText)}`);
  }
  try {
    return JSON.parse(responseText) as XenditPaymentRequest;
  } catch {
    throw new Error(`Xendit returned non-JSON payment request status (${res.status})`);
  }
}

export interface CreatePaymentRequestInput {
  orderId: string;
  amount: number;
  email: string;
  name: string;
  /**
   * Stable per payment attempt. Xendit replays the original response for a
   * repeated key, so a retried request cannot create a second charge.
   */
  idempotencyKey: string;
  /** Expiry in minutes. Default 15. */
  expiryMinutes?: number;
  /** Xendit v3 channel code: `QRIS` or `<BANK>_VIRTUAL_ACCOUNT`. */
  channelCode: string;
  /** Shown to the payer on a virtual account. Required by Xendit for VA. */
  displayName?: string;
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

export class XenditRefundRejectedError extends Error {
  constructor(readonly code: string) {
    super(`Xendit rejected the refund: ${code}`);
  }
}

export async function getRefundForReference(paymentId: string, referenceId: string): Promise<XenditRefund | undefined> {
  const url = new URL('/v3/refunds', BASE_URL);
  url.searchParams.set('payment_id', paymentId);
  const response = await xenditFetch(url);
  if (!response.ok) throw new Error(`Xendit refund lookup failed (${response.status})`);
  const payload: unknown = await response.json();
  const refunds = Array.isArray(payload)
    ? payload
    : payload && typeof payload === 'object' && Array.isArray((payload as { data?: unknown }).data)
      ? (payload as { data: unknown[] }).data
      : null;
  if (!refunds) throw new Error('Unexpected Xendit refund list');
  const matches = refunds.filter(
    (refund): refund is XenditRefund =>
      Boolean(refund) &&
      typeof refund === 'object' &&
      (refund as Partial<XenditRefund>).payment_id === paymentId &&
      (refund as Partial<XenditRefund>).reference_id === referenceId
  );
  if (matches.length > 1) throw new Error('Ambiguous Xendit refund reference');
  return matches[0];
}

export async function createRefund(input: {
  paymentId: string;
  amount: number;
  reason: XenditRefundReason;
  referenceId: string;
  orderId: string;
}): Promise<XenditRefund> {
  const res = await xenditFetch('/v3/refunds', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': input.referenceId,
    },
    body: JSON.stringify({
      payment_id: input.paymentId,
      amount: input.amount,
      reason: input.reason,
      reference_id: input.referenceId,
      metadata: { order_id: input.orderId },
    }),
  });
  const responseText = await res.text();
  if (!res.ok) {
    if (res.status === 400) {
      let code: unknown;
      try { code = JSON.parse(responseText)?.error_code; } catch { /* Unknown response stays pending. */ }
      if (typeof code === 'string' && ['INVALID_VALUE_ERROR', 'API_VALIDATION_ERROR', 'REFUND_NOT_SUPPORTED',
        'INSUFFICIENT_BALANCE', 'REFUND_AMOUNT_EXCEEDED', 'PARTIAL_REFUND_COUNTS_EXCEEDED'].includes(code)) {
        throw new XenditRefundRejectedError(code);
      }
    }
    if (res.status === 401 || res.status === 403) throw new XenditRefundRejectedError(`HTTP_${res.status}`);
    throw new Error(`Xendit create refund failed (${res.status})`);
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
      throw new Error(`Xendit returned non-JSON refund response (${res.status})`);
    }
    throw error;
  }
}

/**
 * Creates a single-use payment request on the given channel.
 *
 * For QRIS the amount is embedded in the QR, so the payer cannot change it.
 * For a virtual account the payer transfers the exact amount to a number
 * Xendit issues for this request.
 */
export async function createPaymentRequest(
  input: CreatePaymentRequestInput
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
    channel_code: input.channelCode,
    channel_properties: {
      expires_at: expiresAt,
      ...(input.displayName ? { display_name: input.displayName } : {}),
    },
    description: `Sydeco order ${input.orderId}`,
    metadata: {
      order_id: input.orderId,
      customer_email: input.email,
      customer_name: input.name.slice(0, 100),
    },
  };

  const res = await xenditFetch('/v3/payment_requests', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotency-Key': input.idempotencyKey,
    },
    body: JSON.stringify(payload),
  });

  const text = await res.text();

  if (!res.ok) {
    throw new Error(`Xendit create payment request failed (${res.status}): ${summarizeProviderError(text)}`);
  }

  try {
    return JSON.parse(text) as XenditPaymentRequest;
  } catch {
    throw new Error(`Xendit returned non-JSON response (${res.status})`);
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
 * Extracts the virtual account number from the payment request actions.
 * Xendit returns it as `{ type: 'PRESENT_TO_CUSTOMER', descriptor: 'VIRTUAL_ACCOUNT_NUMBER', value: '3816...' }`
 */
export function extractVirtualAccountNumber(result: XenditPaymentRequest): string | null {
  return (
    result.actions?.find((a) => a.descriptor === 'VIRTUAL_ACCOUNT_NUMBER' && a.value)?.value ??
    null
  );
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
