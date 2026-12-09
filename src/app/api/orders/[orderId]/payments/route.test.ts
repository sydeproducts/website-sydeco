import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  prisma: {
    order: { findUnique: vi.fn() },
    payment: { create: vi.fn(), findUnique: vi.fn(), updateMany: vi.fn() },
    $queryRaw: vi.fn(),
    $transaction: vi.fn(),
  },
  rateLimit: vi.fn(),
  createPayment: vi.fn(),
  renderQrDataUrl: vi.fn(),
}));

vi.mock('@/auth', () => ({ auth: mocks.auth }));
vi.mock('@/lib/prisma', () => ({ prisma: mocks.prisma }));
vi.mock('@/lib/security', () => ({
  checkRateLimitDistributed: mocks.rateLimit,
  getClientIP: () => '127.0.0.1',
  securityHeaders: {},
}));
vi.mock('@/lib/xendit', () => ({
  createPaymentRequest: mocks.createPayment,
  extractQrString: (result: { qr?: string }) => result.qr ?? null,
  extractVirtualAccountNumber: (result: { va?: string }) => result.va ?? null,
  extractExpiresAt: (result: { expiresAt?: string }) => (result.expiresAt ? new Date(result.expiresAt) : null),
}));
vi.mock('@/lib/qr', () => ({
  renderQrDataUrl: mocks.renderQrDataUrl,
}));

import { POST } from '@/app/api/orders/[orderId]/payments/route';

const future = new Date(Date.now() + 15 * 60_000);
const past = new Date(Date.now() - 60_000);

function order(overrides: Record<string, unknown> = {}) {
  return {
    id: 'order-db-id', orderId: 'SYD-test', userId: 'user-id', status: 'PENDING', amount: 4_700_000,
    user: { email: 'user@example.test', name: 'User' },
    payments: [],
    ...overrides,
  };
}

function providerResult(overrides: Record<string, unknown> = {}) {
  return {
    payment_request_id: 'pr-test', payment_id: 'py-test', reference_id: 'SYD-test',
    request_amount: 4_700_000, currency: 'IDR', channel_code: 'QRIS',
    qr: '000201-test-qr', expiresAt: future.toISOString(),
    ...overrides,
  };
}

function post(orderId = 'SYD-test', body: unknown = { method: 'QRIS' }) {
  return POST(
    new NextRequest(`https://syde.co/api/orders/${orderId}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ orderId }) }
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.mockResolvedValue({ user: { id: 'user-id' } });
  mocks.rateLimit.mockResolvedValue({ success: true, remaining: 9, resetTime: Date.now() + 60_000 });
  mocks.prisma.order.findUnique.mockResolvedValue(order());
  mocks.prisma.payment.create.mockResolvedValue({ id: 'payment-db-id' });
  mocks.prisma.payment.findUnique.mockResolvedValue({ providerRequestId: 'pr-test' });
  mocks.prisma.payment.updateMany.mockResolvedValue({ count: 1 });
  mocks.prisma.$queryRaw.mockResolvedValue([{ id: 'order-db-id' }]);
  mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
    $queryRaw: mocks.prisma.$queryRaw,
    order: mocks.prisma.order,
    payment: mocks.prisma.payment,
  }));
  mocks.createPayment.mockResolvedValue(providerResult());
  mocks.renderQrDataUrl.mockImplementation(async (qr: string) => `data:image/png;base64,mock-${qr}`);
});

describe('POST /api/orders/:orderId/payments', () => {
  it('requires a signed-in user', async () => {
    mocks.auth.mockResolvedValue(null);
    expect((await post()).status).toBe(401);
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('rejects cross-origin and non-JSON payment requests', async () => {
    const crossSite = await POST(
      new NextRequest('https://syde.co/api/orders/SYD-test/payments', {
        method: 'POST',
        headers: {
          origin: 'https://evil.syde.co',
          'sec-fetch-site': 'same-site',
          'content-type': 'application/json',
        },
        body: JSON.stringify({ method: 'QRIS' }),
      }),
      { params: Promise.resolve({ orderId: 'SYD-test' }) }
    );
    expect(crossSite.status).toBe(403);
    expect(mocks.auth).not.toHaveBeenCalled();

    const plain = await POST(
      new NextRequest('https://syde.co/api/orders/SYD-test/payments', {
        method: 'POST',
        headers: { 'content-type': 'text/plain' },
        body: JSON.stringify({ method: 'QRIS' }),
      }),
      { params: Promise.resolve({ orderId: 'SYD-test' }) }
    );
    expect(plain.status).toBe(415);
  });

  it('returns 429 when the limiter blocks the request', async () => {
    mocks.rateLimit.mockResolvedValue({ success: false, remaining: 0, resetTime: Date.now() + 5_000 });
    const response = await post();
    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBeTruthy();
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('hides another customer order', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({ userId: 'someone-else' }));
    expect((await post()).status).toBe(404);
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('refuses an order that is already paid', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({ status: 'PAID' }));
    expect((await post()).status).toBe(409);
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('refuses an order that is no longer pending', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({ status: 'EXPIRED' }));
    expect((await post()).status).toBe(409);
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('locks the order row before deciding whether to create a charge', async () => {
    await post();
    expect(mocks.prisma.$transaction).toHaveBeenCalledOnce();
    expect(mocks.prisma.$queryRaw).toHaveBeenCalledOnce();
  });

  it('creates the QRIS request on demand and stores the QR', async () => {
    const response = await post();
    expect(response.status).toBe(200);
    expect(mocks.rateLimit).toHaveBeenCalledWith('pay:user:user-id', expect.any(Object));
    expect(mocks.createPayment).toHaveBeenCalledWith(expect.objectContaining({
      orderId: 'SYD-test', amount: 4_700_000, email: 'user@example.test', channelCode: 'QRIS',
    }));
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: 'payment-db-id', status: { in: ['PENDING', 'FAILED'] }, providerRequestId: null },
      data: expect.objectContaining({ status: 'PENDING', providerRequestId: 'pr-test', qrString: '000201-test-qr' }),
    });
    expect(await response.json()).toMatchObject({
      orderId: 'SYD-test',
      amount: 4_700_000,
      qrString: '000201-test-qr',
      qrDataUrl: 'data:image/png;base64,mock-000201-test-qr',
      reused: false,
    });
  });

  it('creates a virtual account for the chosen bank', async () => {
    mocks.createPayment.mockResolvedValue(providerResult({
      channel_code: 'BCA_VIRTUAL_ACCOUNT', qr: undefined, va: '381659999490731',
    }));
    const response = await post('SYD-test', { method: 'VIRTUAL_ACCOUNT', bank: 'BCA' });
    expect(response.status).toBe(200);
    expect(mocks.createPayment).toHaveBeenCalledWith(expect.objectContaining({
      channelCode: 'BCA_VIRTUAL_ACCOUNT', displayName: 'PT Sydeco',
    }));
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: 'payment-db-id', status: { in: ['PENDING', 'FAILED'] }, providerRequestId: null },
      data: expect.objectContaining({ virtualAccountNumber: '381659999490731', qrString: null }),
    });
    expect(await response.json()).toMatchObject({
      channel: 'BCA_VIRTUAL_ACCOUNT', virtualAccountNumber: '381659999490731', reused: false,
    });
  });

  it('reuses a live virtual account for the same bank', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({
      payments: [{
        id: 'payment-live', status: 'PENDING', providerRequestId: 'pr-live', channel: 'BCA_VIRTUAL_ACCOUNT',
        qrString: null, virtualAccountNumber: '381659999490731', expiresAt: future, amount: 4_700_000,
      }],
    }));
    const response = await post('SYD-test', { method: 'VIRTUAL_ACCOUNT', bank: 'BCA' });
    expect(await response.json()).toMatchObject({ virtualAccountNumber: '381659999490731', reused: true });
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('supersedes a live QR when the customer switches to a virtual account', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({
      payments: [{
        id: 'payment-live', status: 'PENDING', providerRequestId: 'pr-live', channel: 'QRIS',
        qrString: '000201-live-qr', virtualAccountNumber: null, expiresAt: future, amount: 4_700_000,
      }],
    }));
    mocks.createPayment.mockResolvedValue(providerResult({
      channel_code: 'BCA_VIRTUAL_ACCOUNT', qr: undefined, va: '381659999490731',
    }));
    const response = await post('SYD-test', { method: 'VIRTUAL_ACCOUNT', bank: 'BCA' });
    expect(response.status).toBe(200);
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['payment-live'] }, status: 'PENDING' },
      data: { status: 'EXPIRED' },
    });
    expect(mocks.createPayment).toHaveBeenCalledOnce();
  });

  it('refuses QRIS above the provider ceiling', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({ amount: 19_000_000 }));
    const response = await post('SYD-test', { method: 'QRIS' });
    expect(response.status).toBe(422);
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it.each([
    ['an unknown method', { method: 'CASH' }],
    ['a missing method', {}],
    ['an unknown bank', { method: 'VIRTUAL_ACCOUNT', bank: 'BANK_OF_NOWHERE' }],
  ])('rejects %s', async (_label, body) => {
    const response = await post('SYD-test', body);
    expect(response.status).toBe(400);
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('uses the claimed payment id as the provider idempotency key', async () => {
    await post();
    expect(mocks.createPayment).toHaveBeenCalledWith(expect.objectContaining({ idempotencyKey: 'payment-db-id' }));
  });

  it('reuses a live QR instead of creating a second charge', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({
      payments: [{
        id: 'payment-live', status: 'PENDING', providerRequestId: 'pr-live', channel: 'QRIS',
        qrString: '000201-live-qr', virtualAccountNumber: null, expiresAt: future, amount: 4_700_000,
      }],
    }));
    const response = await post();
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      qrString: '000201-live-qr',
      qrDataUrl: 'data:image/png;base64,mock-000201-live-qr',
      reused: true,
    });
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('expires a stale attempt before creating a new QR', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({
      payments: [{
        id: 'payment-stale', status: 'PENDING', providerRequestId: 'pr-stale', channel: 'QRIS',
        qrString: '000201-stale-qr', virtualAccountNumber: null, expiresAt: past, amount: 4_700_000,
      }],
    }));
    const response = await post();
    expect(response.status).toBe(200);
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['payment-stale'] }, status: 'PENDING' },
      data: { status: 'EXPIRED' },
    });
    expect(mocks.createPayment).toHaveBeenCalledOnce();
  });

  it('reuses an unclaimed pending payment row older than 30s instead of creating another', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({
      payments: [{
        id: 'payment-unclaimed', status: 'PENDING', providerRequestId: null, channel: 'QRIS',
        qrString: null, virtualAccountNumber: null, expiresAt: null, amount: 4_700_000,
        createdAt: new Date(Date.now() - 60_000),
      }],
    }));
    await post();
    expect(mocks.prisma.payment.create).not.toHaveBeenCalled();
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'payment-unclaimed', status: { in: ['PENDING', 'FAILED'] }, providerRequestId: null },
    }));
  });

  it('returns 409 when an unclaimed pending payment for the same channel is in progress', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({
      payments: [{
        id: 'payment-inflight', status: 'PENDING', providerRequestId: null, channel: 'QRIS',
        qrString: null, virtualAccountNumber: null, expiresAt: null, amount: 4_700_000,
        createdAt: new Date(Date.now() - 5_000),
      }],
    }));
    const response = await post();
    expect(response.status).toBe(409);
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('retires an unclaimed pending payment from another channel when switching methods', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({
      payments: [{
        id: 'payment-other-unclaimed', status: 'PENDING', providerRequestId: null, channel: 'QRIS',
        qrString: null, virtualAccountNumber: null, expiresAt: null, amount: 4_700_000,
        createdAt: new Date(Date.now() - 5_000),
      }],
    }));
    mocks.createPayment.mockResolvedValue(providerResult({
      channel_code: 'BCA_VIRTUAL_ACCOUNT', qr: undefined, va: '381659999490731',
    }));
    const response = await post('SYD-test', { method: 'VIRTUAL_ACCOUNT', bank: 'BCA' });
    expect(response.status).toBe(200);
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['payment-other-unclaimed'] }, status: 'PENDING' },
      data: { status: 'EXPIRED' },
    });
    expect(mocks.prisma.payment.create).toHaveBeenCalledOnce();
  });

  it('returns 409 if the unclaimed payment was retired during a concurrent channel switch', async () => {
    mocks.prisma.payment.updateMany.mockResolvedValueOnce({ count: 0 });
    mocks.prisma.payment.findUnique.mockResolvedValueOnce({ providerRequestId: null });
    const response = await post();
    expect(response.status).toBe(409);
  });

  it('refuses an expired pending order', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({ expiresAt: past }));
    const response = await post();
    expect(response.status).toBe(409);
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('rejects a QRIS response that only contains a virtual account number', async () => {
    mocks.createPayment.mockResolvedValue(providerResult({ qr: undefined, va: '381659999490731' }));
    const response = await post('SYD-test', { method: 'QRIS' });
    expect(response.status).toBe(502);
  });

  it('rejects a virtual account response that only contains a QR string', async () => {
    mocks.createPayment.mockResolvedValue(providerResult({
      channel_code: 'BCA_VIRTUAL_ACCOUNT', qr: '000201-unexpected', va: undefined,
    }));
    const response = await post('SYD-test', { method: 'VIRTUAL_ACCOUNT', bank: 'BCA' });
    expect(response.status).toBe(502);
  });

  it('marks the attempt failed and keeps the order pending when the provider fails', async () => {
    mocks.createPayment.mockRejectedValue(new Error('Xendit unavailable'));
    const response = await post();
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ error: expect.stringContaining('belum dibayar') });
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: 'payment-db-id', status: 'PENDING', providerRequestId: null },
      data: { status: 'FAILED' },
    });
  });

  it.each([
    ['a missing credential', { qr: undefined, va: undefined }],
    ['a missing expiry', { expiresAt: undefined }],
    ['a missing request id', { payment_request_id: undefined }],
    ['a mismatched reference', { reference_id: 'SYD-other' }],
    ['a mismatched channel', { channel_code: 'QRIS_OTHER' }],
    ['a mismatched currency', { currency: 'USD' }],
    ['a mismatched amount', { request_amount: 1 }],
  ])('rejects %s from the provider', async (_label, overrides) => {
    mocks.createPayment.mockResolvedValue(providerResult(overrides));
    const response = await post();
    expect(response.status).toBe(502);
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: 'payment-db-id', status: 'PENDING', providerRequestId: null },
      data: { status: 'FAILED' },
    });
  });
});
