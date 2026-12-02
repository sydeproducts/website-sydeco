import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  auth: vi.fn(),
  prisma: {
    productPlan: { findFirst: vi.fn() },
    user: { findUnique: vi.fn() },
    payment: { create: vi.fn() },
    order: { create: vi.fn() },
    orderItem: { create: vi.fn() },
    subscription: { create: vi.fn() },
    $transaction: vi.fn(),
  },
  rateLimit: vi.fn(),
}));

vi.mock('@/auth', () => ({ auth: mocks.auth }));
vi.mock('@/lib/prisma', () => ({ prisma: mocks.prisma }));
vi.mock('@/lib/security', () => ({
  checkRateLimitDistributed: mocks.rateLimit,
  getClientIP: () => '127.0.0.1',
  securityHeaders: {},
}));

import { POST } from '@/app/api/checkout/route';

const archangel = {
  id: 'plan-archangel', code: 'monthly', name: 'Monthly', purchaseType: 'SUBSCRIPTION',
  priceIdr: 4_700_000, currency: 'IDR', intervalUnit: 'MONTH', intervalCount: 1,
  productId: 'product-archangel', product: { name: 'Archangel', slug: 'archangel', active: true },
};

const analyzer = {
  id: 'plan-analyzer', code: 'starter-monthly', name: 'Starter', purchaseType: 'SUBSCRIPTION',
  priceIdr: 250_000, currency: 'IDR', intervalUnit: 'MONTH', intervalCount: 1,
  productId: 'product-analyzer', product: { name: 'Contract Risk Analyzer', slug: 'contract-risk-analyzer', active: true },
};

const ritapi = {
  id: 'plan-ritapi', code: 'first-year', name: 'First year', purchaseType: 'ONE_TIME',
  priceIdr: 19_000_000, currency: 'IDR', intervalUnit: null, intervalCount: null,
  productId: 'product-ritapi', product: { name: 'Ritapi', slug: 'ritapi', active: true },
};

const miniFw = {
  id: 'plan-minifw', code: 'first-year', name: 'First year', purchaseType: 'ONE_TIME',
  priceIdr: 18_000_000, currency: 'IDR', intervalUnit: null, intervalCount: null,
  productId: 'product-minifw', product: { name: 'MiniFW-AI Legal', slug: 'mini-fw-ai-legal', active: true },
};

const sydecloud = {
  id: 'plan-sydecloud', code: 'lifetime', name: 'Lifetime licence', purchaseType: 'ONE_TIME',
  priceIdr: 19_000_000, currency: 'IDR', intervalUnit: null, intervalCount: null,
  productId: 'product-sydecloud', product: { name: 'Sydecloud', slug: 'sydecloud', active: true },
};

function request(body: string) {
  return new NextRequest('https://syde.co/api/checkout', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body,
  });
}

function cart(items: unknown[]) {
  return request(JSON.stringify({ items }));
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.mockResolvedValue({ user: { id: 'user-id', email: 'user@example.test' } });
  mocks.rateLimit.mockResolvedValue({ success: true, remaining: 4, resetTime: Date.now() + 60_000 });
  mocks.prisma.productPlan.findFirst.mockImplementation(async ({ where }) => {
    const slug = where.product.slug;
    if (slug === 'archangel') return archangel;
    if (slug === 'contract-risk-analyzer') return analyzer;
    if (slug === 'ritapi') return ritapi;
    if (slug === 'mini-fw-ai-legal') return miniFw;
    if (slug === 'sydecloud') return sydecloud;
    return null;
  });
  mocks.prisma.user.findUnique.mockResolvedValue({ id: 'user-id', email: 'user@example.test', name: 'User' });
  mocks.prisma.order.create.mockResolvedValue({ id: 'order-db-id', orderId: 'SYD-test' });
  mocks.prisma.orderItem.create.mockResolvedValue({});
  mocks.prisma.subscription.create.mockResolvedValue({ id: 'subscription-id' });
  mocks.prisma.payment.create.mockResolvedValue({ id: 'payment-db-id' });
  mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
    order: mocks.prisma.order,
    orderItem: mocks.prisma.orderItem,
    subscription: mocks.prisma.subscription,
    payment: mocks.prisma.payment,
  }));
});

describe('POST /api/checkout', () => {
  it('requires a signed-in user', async () => {
    mocks.auth.mockResolvedValue(null);
    const response = await POST(cart([{ productSlug: 'archangel', planCode: 'monthly', quantity: 1 }]));
    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({ code: 'AUTH_REQUIRED' });
  });

  it('rejects malformed JSON', async () => {
    const response = await POST(request('{'));
    expect(response.status).toBe(400);
  });

  it('rejects a body without items', async () => {
    const response = await POST(request('{"productSlug":"archangel","planCode":"monthly"}'));
    expect(response.status).toBe(400);
  });

  it('rejects an empty cart', async () => {
    const response = await POST(cart([]));
    expect(response.status).toBe(400);
  });

  it('rejects a duplicate line', async () => {
    const response = await POST(cart([
      { productSlug: 'archangel', planCode: 'monthly', quantity: 1 },
      { productSlug: 'archangel', planCode: 'monthly', quantity: 1 },
    ]));
    expect(response.status).toBe(400);
  });

  it.each([0, -1, 1.5, 2, 3, 11, 'two'])('rejects quantity %s', async (quantity) => {
    const response = await POST(cart([{ productSlug: 'archangel', planCode: 'monthly', quantity }]));
    expect(response.status).toBe(400);
    expect(mocks.prisma.order.create).not.toHaveBeenCalled();
  });

  it('rejects an unavailable plan', async () => {
    const response = await POST(cart([{ productSlug: 'archangel', planCode: 'missing', quantity: 1 }]));
    expect(response.status).toBe(404);
  });

  it.each(['riskipso', 'all-in-one'])('keeps %s off checkout', async (productSlug) => {
    const response = await POST(cart([{ productSlug, planCode: 'monthly', quantity: 1 }]));
    expect(response.status).toBe(404);
    expect(mocks.prisma.productPlan.findFirst).not.toHaveBeenCalled();
    expect(mocks.prisma.order.create).not.toHaveBeenCalled();
  });

  it('uses the database plan price and ignores a client supplied amount', async () => {
    const response = await POST(request(JSON.stringify({
      items: [{ productSlug: 'archangel', planCode: 'monthly', quantity: 1, amount: 1 }],
    })));
    expect(response.status).toBe(200);
    expect(mocks.prisma.order.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ amount: 4_700_000, status: 'PENDING' }),
    }));
    expect(await response.json()).toMatchObject({ amount: 4_700_000 });
  });

  it('creates one order item per cart line and sums the lines', async () => {
    const response = await POST(cart([
      { productSlug: 'archangel', planCode: 'monthly', quantity: 1 },
      { productSlug: 'contract-risk-analyzer', planCode: 'starter-monthly', quantity: 1 },
    ]));
    expect(response.status).toBe(200);
    expect(mocks.prisma.orderItem.create).toHaveBeenCalledTimes(2);
    expect(mocks.prisma.orderItem.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ unitAmount: 4_700_000, quantity: 1, lineAmount: 4_700_000 }),
    }));
    expect(mocks.prisma.orderItem.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ unitAmount: 250_000, quantity: 1, lineAmount: 250_000 }),
    }));
    expect(mocks.prisma.order.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ amount: 4_950_000 }),
    }));
    expect(await response.json()).toMatchObject({ amount: 4_950_000 });
  });

  it('does not call the payment provider while creating the order', async () => {
    const response = await POST(cart([{ productSlug: 'archangel', planCode: 'monthly', quantity: 1 }]));
    expect(response.status).toBe(200);
    expect(mocks.prisma.payment.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ status: 'PENDING', amount: 4_700_000 }),
    }));
    expect(await response.json()).not.toHaveProperty('qrString');
  });

  it('accepts a total above the QRIS ceiling, which is paid by virtual account', async () => {
    const response = await POST(cart([{ productSlug: 'ritapi', planCode: 'first-year', quantity: 1 }]));
    expect(response.status).toBe(200);
    expect(mocks.prisma.order.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ amount: 19_000_000 }),
    }));
  });

  it('charges the package price when MiniFW and Sydecloud are bought together', async () => {
    const response = await POST(cart([
      { productSlug: 'mini-fw-ai-legal', planCode: 'first-year', quantity: 1 },
      { productSlug: 'sydecloud', planCode: 'lifetime', quantity: 1 },
    ]));
    expect(response.status).toBe(200);
    expect(mocks.prisma.order.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ amount: 25_000_000 }),
    }));
    const lineAmounts = mocks.prisma.orderItem.create.mock.calls.map(
      ([call]) => call.data.lineAmount
    );
    expect(lineAmounts.reduce((sum, amount) => sum + amount, 0)).toBe(25_000_000);
    expect(await response.json()).toMatchObject({ amount: 25_000_000 });
  });

  it('keeps list prices when only one half of the package is in the cart', async () => {
    const response = await POST(cart([{ productSlug: 'sydecloud', planCode: 'lifetime', quantity: 1 }]));
    expect(response.status).toBe(200);
    expect(mocks.prisma.order.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ amount: 19_000_000 }),
    }));
  });

  it('returns 429 when the distributed limiter blocks the request', async () => {
    mocks.rateLimit.mockResolvedValue({ success: false, remaining: 0, resetTime: Date.now() + 10_000 });
    const response = await POST(cart([{ productSlug: 'archangel', planCode: 'monthly', quantity: 1 }]));
    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBeTruthy();
    expect(mocks.prisma.order.create).not.toHaveBeenCalled();
  });

  it('does not present a database failure as a successful checkout', async () => {
    mocks.prisma.order.create.mockRejectedValue(new Error('database unavailable'));
    const response = await POST(cart([{ productSlug: 'archangel', planCode: 'monthly', quantity: 1 }]));
    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ error: expect.stringContaining('Tidak ada pembayaran') });
  });
});