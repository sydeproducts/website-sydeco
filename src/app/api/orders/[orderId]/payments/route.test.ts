import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  prisma: {
    order: { findUnique: vi.fn() },
    payment: { create: vi.fn(), update: vi.fn(), updateMany: vi.fn() },
    $queryRaw: vi.fn(),
    $transaction: vi.fn(),
  },
  rateLimit: vi.fn(),
  createQris: vi.fn(),
}));

vi.mock('@/auth', () => ({ auth: mocks.auth }));
vi.mock('@/lib/prisma', () => ({ prisma: mocks.prisma }));
vi.mock('@/lib/security', () => ({
  checkRateLimitDistributed: mocks.rateLimit,
  getClientIP: () => '127.0.0.1',
  securityHeaders: {},
}));
vi.mock('@/lib/xendit', () => ({
  createQrisPaymentRequest: mocks.createQris,
  extractQrString: (result: { qr?: string }) => result.qr ?? null,
  extractExpiresAt: (result: { expiresAt?: string }) => (result.expiresAt ? new Date(result.expiresAt) : null),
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

function post(orderId = 'SYD-test') {
  return POST(
    new NextRequest(`https://syde.co/api/orders/${orderId}/payments`, { method: 'POST' }),
    { params: Promise.resolve({ orderId }) }
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.mockResolvedValue({ user: { id: 'user-id' } });
  mocks.rateLimit.mockResolvedValue({ success: true, remaining: 9, resetTime: Date.now() + 60_000 });
  mocks.prisma.order.findUnique.mockResolvedValue(order());
  mocks.prisma.payment.create.mockResolvedValue({ id: 'payment-db-id' });
  mocks.prisma.payment.update.mockResolvedValue({});
  mocks.prisma.payment.updateMany.mockResolvedValue({ count: 0 });
  mocks.prisma.$queryRaw.mockResolvedValue([{ id: 'order-db-id' }]);
  mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
    $queryRaw: mocks.prisma.$queryRaw,
    order: mocks.prisma.order,
    payment: mocks.prisma.payment,
  }));
  mocks.createQris.mockResolvedValue(providerResult());
});

describe('POST /api/orders/:orderId/payments', () => {
  it('requires a signed-in user', async () => {
    mocks.auth.mockResolvedValue(null);
    expect((await post()).status).toBe(401);
    expect(mocks.createQris).not.toHaveBeenCalled();
  });

  it('returns 429 when the limiter blocks the request', async () => {
    mocks.rateLimit.mockResolvedValue({ success: false, remaining: 0, resetTime: Date.now() + 5_000 });
    const response = await post();
    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBeTruthy();
    expect(mocks.createQris).not.toHaveBeenCalled();
  });

  it('hides another customer order', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({ userId: 'someone-else' }));
    expect((await post()).status).toBe(404);
    expect(mocks.createQris).not.toHaveBeenCalled();
  });

  it('refuses an order that is already paid', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({ status: 'PAID' }));
    expect((await post()).status).toBe(409);
    expect(mocks.createQris).not.toHaveBeenCalled();
  });

  it('refuses an order that is no longer pending', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({ status: 'EXPIRED' }));
    expect((await post()).status).toBe(409);
    expect(mocks.createQris).not.toHaveBeenCalled();
  });

  it('locks the order row before deciding whether to create a charge', async () => {
    await post();
    expect(mocks.prisma.$transaction).toHaveBeenCalledOnce();
    expect(mocks.prisma.$queryRaw).toHaveBeenCalledOnce();
  });

  it('creates the QRIS request on demand and stores the QR', async () => {
    const response = await post();
    expect(response.status).toBe(200);
    expect(mocks.createQris).toHaveBeenCalledWith(expect.objectContaining({
      orderId: 'SYD-test', amount: 4_700_000, email: 'user@example.test',
    }));
    expect(mocks.prisma.payment.update).toHaveBeenCalledWith({
      where: { id: 'payment-db-id' },
      data: expect.objectContaining({ providerRequestId: 'pr-test', qrString: '000201-test-qr' }),
    });
    expect(await response.json()).toMatchObject({
      orderId: 'SYD-test', amount: 4_700_000, qrString: '000201-test-qr', reused: false,
    });
  });

  it('uses the claimed payment id as the provider idempotency key', async () => {
    await post();
    expect(mocks.createQris).toHaveBeenCalledWith(expect.objectContaining({ idempotencyKey: 'payment-db-id' }));
  });

  it('reuses a live QR instead of creating a second charge', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({
      payments: [{
        id: 'payment-live', status: 'PENDING', providerRequestId: 'pr-live',
        qrString: '000201-live-qr', expiresAt: future, amount: 4_700_000,
      }],
    }));
    const response = await post();
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ qrString: '000201-live-qr', reused: true });
    expect(mocks.createQris).not.toHaveBeenCalled();
  });

  it('expires a stale attempt before creating a new QR', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({
      payments: [{
        id: 'payment-stale', status: 'PENDING', providerRequestId: 'pr-stale',
        qrString: '000201-stale-qr', expiresAt: past, amount: 4_700_000,
      }],
    }));
    const response = await post();
    expect(response.status).toBe(200);
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['payment-stale'] }, status: 'PENDING' },
      data: { status: 'EXPIRED' },
    });
    expect(mocks.createQris).toHaveBeenCalledOnce();
  });

  it('reuses an unclaimed pending payment row instead of creating another', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(order({
      payments: [{
        id: 'payment-unclaimed', status: 'PENDING', providerRequestId: null,
        qrString: null, expiresAt: null, amount: 4_700_000,
      }],
    }));
    await post();
    expect(mocks.prisma.payment.create).not.toHaveBeenCalled();
    expect(mocks.prisma.payment.update).toHaveBeenCalledWith(expect.objectContaining({ where: { id: 'payment-unclaimed' } }));
  });

  it('marks the attempt failed and keeps the order pending when the provider fails', async () => {
    mocks.createQris.mockRejectedValue(new Error('Xendit unavailable'));
    const response = await post();
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ error: expect.stringContaining('belum dibayar') });
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: 'payment-db-id', status: 'PENDING', providerRequestId: null },
      data: { status: 'FAILED' },
    });
  });

  it.each([
    ['a missing QR', { qr: undefined }],
    ['a missing expiry', { expiresAt: undefined }],
    ['a missing request id', { payment_request_id: undefined }],
    ['a mismatched reference', { reference_id: 'SYD-other' }],
    ['a mismatched channel', { channel_code: 'QRIS_OTHER' }],
    ['a mismatched currency', { currency: 'USD' }],
    ['a mismatched amount', { request_amount: 1 }],
  ])('rejects %s from the provider', async (_label, overrides) => {
    mocks.createQris.mockResolvedValue(providerResult(overrides));
    const response = await post();
    expect(response.status).toBe(502);
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: 'payment-db-id', status: 'PENDING', providerRequestId: null },
      data: { status: 'FAILED' },
    });
  });
});
