import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  prisma: {
    productPlan: { findFirst: vi.fn() },
    user: { findUnique: vi.fn() },
    payment: { update: vi.fn(), create: vi.fn() },
    order: { create: vi.fn(), update: vi.fn() },
    subscription: { create: vi.fn(), update: vi.fn() },
    $transaction: vi.fn(),
  },
  rateLimit: vi.fn(),
  createPayment: vi.fn(),
  env: { XENDIT_SECRET_KEY: 'xnd_test' },
}));

vi.mock('@/auth', () => ({ auth: mocks.auth }));
vi.mock('@/lib/prisma', () => ({ prisma: mocks.prisma }));
vi.mock('@/lib/security', () => ({
  checkRateLimitDistributed: mocks.rateLimit,
  getClientIP: () => '127.0.0.1',
  securityHeaders: {},
}));
vi.mock('@/lib/xendit', () => ({
  createQrisPaymentRequest: mocks.createPayment,
  extractQrString: () => '000201-test-qr',
  extractExpiresAt: () => new Date(Date.now() + 15 * 60_000),
}));

import { POST } from '@/app/api/checkout/route';

const offer = {
  id: 'plan-id', code: 'monthly', name: 'Basic monthly', purchaseType: 'ONE_TIME',
  priceIdr: 45000, currency: 'IDR', intervalUnit: null, intervalCount: null,
  productId: 'product-id', product: { name: 'Product', slug: 'archangel', active: true },
};

function request(body: string) {
  return new NextRequest('https://syde.co/api/checkout', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body,
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.mockResolvedValue({ user: { id: 'user-id', email: 'user@example.test' } });
  mocks.rateLimit.mockResolvedValue({ success: true, remaining: 4, resetTime: Date.now() + 60_000 });
  mocks.prisma.productPlan.findFirst.mockResolvedValue(offer);
  mocks.prisma.user.findUnique.mockResolvedValue({ id: 'user-id', email: 'user@example.test', name: 'User' });
  mocks.prisma.order.create.mockResolvedValue({ id: 'order-db-id', orderId: 'SYD-test', subscriptionId: null });
  mocks.prisma.payment.create.mockResolvedValue({ id: 'payment-db-id' });
  mocks.prisma.payment.update.mockResolvedValue({});
  mocks.prisma.order.update.mockResolvedValue({});
  mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
    subscription: mocks.prisma.subscription,
    order: mocks.prisma.order,
    payment: mocks.prisma.payment,
  }));
  mocks.createPayment.mockImplementation(async ({ orderId, amount }) => ({
    payment_request_id: 'pr-test', payment_id: 'py-test', reference_id: orderId,
    request_amount: amount, currency: 'IDR', channel_code: 'QRIS',
  }));
});

describe('POST /api/checkout', () => {
  it('requires a signed-in user', async () => {
    mocks.auth.mockResolvedValue(null);
    const response = await POST(request('{"productSlug":"archangel","planCode":"monthly"}'));
    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({ code: 'AUTH_REQUIRED' });
  });

  it('rejects malformed JSON', async () => {
    const response = await POST(request('{'));
    expect(response.status).toBe(400);
  });

  it('requires both product and plan identifiers', async () => {
    const response = await POST(request('{"productSlug":"archangel"}'));
    expect(response.status).toBe(400);
  });

  it('rejects an unavailable plan', async () => {
    mocks.prisma.productPlan.findFirst.mockResolvedValue(null);
    const response = await POST(request('{"productSlug":"archangel","planCode":"missing"}'));
    expect(response.status).toBe(404);
  });

  it.each(['riskipso', ...['hospital', 'legal', 'financial', 'government', 'school', 'establishments'].map((s) => 'mini-fw-ai-' + s)])('keeps %s off checkout even if the old seed is active', async (productSlug) => {
    const response = await POST(request(JSON.stringify({ productSlug, planCode: 'monthly' })));
    expect(response.status).toBe(404);
    expect(mocks.prisma.productPlan.findFirst).not.toHaveBeenCalled();
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('uses the database plan price and ignores a client supplied amount', async () => {
    const response = await POST(request('{"productSlug":"archangel","planCode":"monthly","amount":1}'));
    expect(response.status).toBe(200);
    expect(mocks.createPayment).toHaveBeenCalledWith(expect.objectContaining({ amount: 45000 }));
    expect(await response.json()).toMatchObject({ amount: 45000, qrString: '000201-test-qr' });
  });

  it('returns 429 when the distributed limiter blocks the request', async () => {
    mocks.rateLimit.mockResolvedValue({ success: false, remaining: 0, resetTime: Date.now() + 10_000 });
    const response = await POST(request('{"productSlug":"archangel","planCode":"monthly"}'));
    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBeTruthy();
    expect(mocks.createPayment).not.toHaveBeenCalled();
  });

  it('does not present provider failure as a successful checkout', async () => {
    mocks.createPayment.mockRejectedValue(new Error('Xendit unavailable'));
    const response = await POST(request('{"productSlug":"archangel","planCode":"monthly"}'));
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ error: expect.stringContaining('belum dibayar') });
    expect(mocks.prisma.payment.update).toHaveBeenCalledWith(expect.objectContaining({ data: { status: 'FAILED' } }));
  });
});
