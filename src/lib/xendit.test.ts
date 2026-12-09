import { getRefundForReference, XenditRefundRejectedError } from '@/lib/xendit';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/lib/env', () => ({ env: { XENDIT_SECRET_KEY: 'xnd_development_test' } }));

import { createPaymentRequest, createRefund, extractExpiresAt, extractQrString, extractVirtualAccountNumber, getPaymentRequestStatus, type XenditPaymentRequest } from '@/lib/xendit';

const payment = (overrides: Partial<XenditPaymentRequest> = {}) => ({
  payment_request_id: 'pr-test', reference_id: 'order-test', type: 'PAY', country: 'ID', currency: 'IDR',
  request_amount: 10000, capture_method: 'AUTOMATIC', channel_code: 'QRIS', status: 'REQUIRES_ACTION',
  created: '2026-01-01T00:00:00Z', updated: '2026-01-01T00:00:00Z', ...overrides,
}) as XenditPaymentRequest;

afterEach(() => vi.unstubAllGlobals());

describe('extractQrString', () => {
  it('reads the QR string action', () => expect(extractQrString(payment({ actions: [{ type: 'PRESENT_TO_CUSTOMER', descriptor: 'QR_STRING', value: 'emvco' }] }))).toBe('emvco'));
  it('reads the channel properties fallback', () => expect(extractQrString(payment({ channel_properties: { qr_string: 'fallback-qr' } }))).toBe('fallback-qr'));
  it('returns null if the response has no QR string', () => expect(extractQrString(payment())).toBeNull());
});

describe('extractExpiresAt', () => {
  it('parses a valid expiry timestamp', () => expect(extractExpiresAt(payment({ channel_properties: { expires_at: '2026-01-01T01:00:00Z' } }))?.toISOString()).toBe('2026-01-01T01:00:00.000Z'));
  it('returns null for an invalid expiry timestamp', () => expect(extractExpiresAt(payment({ channel_properties: { expires_at: 'bad-date' } }))).toBeNull());
});

describe('extractVirtualAccountNumber', () => {
  it('reads the virtual account number action', () => expect(extractVirtualAccountNumber(payment({ actions: [{ type: 'PRESENT_TO_CUSTOMER', descriptor: 'VIRTUAL_ACCOUNT_NUMBER', value: '381659999490731' }] }))).toBe('381659999490731'));
  it('returns null if the response has no virtual account number', () => expect(extractVirtualAccountNumber(payment())).toBeNull());
});

describe('createPaymentRequest', () => {
  it('sends a QRIS request with the server amount and provider headers', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(payment()), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await createPaymentRequest({ orderId: 'order-test', amount: 10000, email: 'a@example.test', name: 'A', idempotencyKey: 'payment-db-id', channelCode: 'QRIS' });
    expect(fetchMock).toHaveBeenCalledOnce();
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(String(init.body));
    expect(body.request_amount).toBe(10000);
    expect(body.channel_code).toBe('QRIS');
    expect(body.channel_properties).not.toHaveProperty('display_name');
    expect(new Headers(init.headers).get('api-version')).toBe('2024-11-11');
    expect(new Headers(init.headers).get('idempotency-key')).toBe('payment-db-id');
  });

  it('sends the bank channel and display name for a virtual account', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(payment({ channel_code: 'BCA_VIRTUAL_ACCOUNT' })), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await createPaymentRequest({ orderId: 'order-test', amount: 19000000, email: 'a@example.test', name: 'A', idempotencyKey: 'payment-db-id', channelCode: 'BCA_VIRTUAL_ACCOUNT', displayName: 'PT Sydeco' });
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const body = JSON.parse(String(init.body));
    expect(body.channel_code).toBe('BCA_VIRTUAL_ACCOUNT');
    expect(body.channel_properties.display_name).toBe('PT Sydeco');
    expect(body.request_amount).toBe(19000000);
  });

  it('throws with provider status for an Xendit error without dumping sensitive JSON fields', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            error_code: 'API_VALIDATION_ERROR',
            message: 'Invalid channel',
            metadata: { customer_email: 'secret-customer@example.test' },
          }),
          { status: 422 }
        )
      )
    );
    let caught: unknown;
    try {
      await createPaymentRequest({
        orderId: 'order-test',
        amount: 10000,
        email: 'a@example.test',
        name: 'A',
        idempotencyKey: 'payment-db-id',
        channelCode: 'QRIS',
      });
    } catch (error) {
      caught = error;
    }
    expect(caught).toBeInstanceOf(Error);
    const message = (caught as Error).message;
    expect(message).toContain('failed (422)');
    expect(message).toContain('API_VALIDATION_ERROR');
    expect(message).not.toContain('secret-customer@example.test');
  });

  it('creates a refund with the original payment ID and unique merchant reference', async () => {
    const refund = { refund_id: 'rfd-test', reference_id: 'refund-SYD-test', payment_id: 'py-test', status: 'PENDING', amount: 10000, currency: 'IDR' };
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(refund), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await createRefund({ paymentId: 'py-test', amount: 10000, reason: 'REQUESTED_BY_CUSTOMER', referenceId: 'refund-SYD-test', orderId: 'SYD-test' });
    expect(fetchMock).toHaveBeenCalledWith('https://api.xendit.co/v3/refunds', expect.objectContaining({ method: 'POST' }));
    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(String(init.body))).toMatchObject({ payment_id: 'py-test', reference_id: 'refund-SYD-test', amount: 10000 });
    expect(new Headers(init.headers).get('idempotency-key')).toBe('refund-SYD-test');
    expect(new Headers(init.headers).get('api-version')).toBe('2024-11-11');
  });

  it('rejects a mismatched refund response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ refund_id: 'rfd-test', reference_id: 'other', payment_id: 'py-test', status: 'PENDING', amount: 10000, currency: 'IDR' }), { status: 200 })));
    await expect(createRefund({ paymentId: 'py-test', amount: 10000, reason: 'OTHERS', referenceId: 'refund-SYD-test', orderId: 'SYD-test' })).rejects.toThrow('mismatched refund response');
  });
});

describe('getPaymentRequestStatus', () => {
  it('retrieves a payment request using the documented v3 endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(payment()), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await getPaymentRequestStatus('pr-test');
    expect(fetchMock).toHaveBeenCalledWith('https://api.xendit.co/v3/payment_requests/pr-test', expect.objectContaining({ method: 'GET' }));
  });
});

describe('refund recovery', () => {
  it.each([
    ['API_VALIDATION_ERROR', true], ['INSUFFICIENT_BALANCE', true], ['REFUND_IN_PROGRESS', false], ['UNKNOWN', false],
  ])('classifies %s as a definitive rejection only when documented', async (error_code, definite) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ error_code }, { status: 400 })));
    const request = createRefund({ paymentId: 'py-test', amount: 12000, referenceId: 'merchant-1', orderId: 'order-1', reason: 'OTHERS' });
    if (definite) await expect(request).rejects.toBeInstanceOf(XenditRefundRejectedError);
    else await expect(request).rejects.not.toBeInstanceOf(XenditRefundRejectedError);
  });

  it('retrieves only the matching refund attempt for a payment', async () => {
    const refund = { payment_id: 'py-original', reference_id: 'attempt-2', refund_id: 'rfd-ok' };
    const fetchMock = vi.fn().mockResolvedValue(Response.json([{ ...refund, reference_id: 'attempt-1' }, refund]));
    vi.stubGlobal('fetch', fetchMock);
    await expect(getRefundForReference('py-original', 'attempt-2')).resolves.toEqual(refund);
    expect(String(fetchMock.mock.calls[0][0])).toBe('https://api.xendit.co/v3/refunds?payment_id=py-original');
  });

  it('supports the { data: [...] } envelope when looking up refunds', async () => {
    const refund = { payment_id: 'py-original', reference_id: 'attempt-2', refund_id: 'rfd-ok' };
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ data: [{ ...refund, reference_id: 'attempt-1' }, refund] }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(getRefundForReference('py-original', 'attempt-2')).resolves.toEqual(refund);
  });
});
