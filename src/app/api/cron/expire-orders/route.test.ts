import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  prisma: {
    payment: { findMany: vi.fn(), updateMany: vi.fn(), count: vi.fn() },
    order: { findMany: vi.fn(), updateMany: vi.fn() },
    subscription: { updateMany: vi.fn() },
    $transaction: vi.fn(),
  },
  env: { CRON_SECRET: 'cron-secret-at-least-16' },
  publish: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({ prisma: mocks.prisma }));
vi.mock('@/lib/env', () => ({ env: mocks.env }));
vi.mock('@/lib/order-events', () => ({ publishOrderUpdate: mocks.publish }));

import { GET } from '@/app/api/cron/expire-orders/route';

function request(token?: string) {
  return new NextRequest('https://syde.co/api/cron/expire-orders', {
    method: 'GET',
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.env.CRON_SECRET = 'cron-secret-at-least-16';
  mocks.prisma.payment.findMany.mockResolvedValue([]);
  mocks.prisma.payment.updateMany.mockResolvedValue({ count: 1 });
  mocks.prisma.payment.count.mockResolvedValue(0);
  mocks.prisma.order.findMany.mockResolvedValue([]);
  mocks.prisma.order.updateMany.mockResolvedValue({ count: 1 });
  mocks.prisma.subscription.updateMany.mockResolvedValue({ count: 1 });
  mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
    $queryRaw: vi.fn(),
    payment: { updateMany: mocks.prisma.payment.updateMany, count: mocks.prisma.payment.count },
    order: { updateMany: mocks.prisma.order.updateMany },
    subscription: { updateMany: mocks.prisma.subscription.updateMany },
  }));
});

describe('GET /api/cron/expire-orders', () => {
  it('returns 401 on a missing or incorrect bearer token', async () => {
    const missing = await GET(request());
    expect(missing.status).toBe(401);

    const wrong = await GET(request('wrong-cron-secret-000'));
    expect(wrong.status).toBe(401);
    expect(mocks.prisma.payment.findMany).not.toHaveBeenCalled();
  });

  it('expires the order, payment, and INCOMPLETE subscriptions and publishes EXPIRED when sole pending payment is past expiresAt', async () => {
    mocks.prisma.payment.findMany.mockResolvedValue([
      {
        id: 'payment-1',
        orderId: 'order-db-1',
        order: { orderId: 'SYD-100', subscriptionId: 'sub-1', items: [] },
      },
    ]);

    const response = await GET(request('cron-secret-at-least-16'));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ scanned: 1, expired: 1 });
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: 'payment-1', status: 'PENDING', expiresAt: { lt: expect.any(Date) } },
      data: { status: 'EXPIRED' },
    });
    expect(mocks.prisma.payment.count).toHaveBeenCalledWith({
      where: { orderId: 'order-db-1', id: { not: 'payment-1' }, status: 'PENDING' },
    });
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledWith({
      where: {
        id: 'order-db-1',
        status: 'PENDING',
        OR: [{ expiresAt: null }, { expiresAt: { lte: expect.any(Date) } }],
      },
      data: { status: 'EXPIRED' },
    });
    expect(mocks.prisma.subscription.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['sub-1'] }, status: 'INCOMPLETE' },
      data: { status: 'EXPIRED' },
    });
    expect(mocks.publish).toHaveBeenCalledWith('SYD-100', 'EXPIRED');
  });

  it('expires only the stale payment and leaves the order PENDING when another PENDING payment exists', async () => {
    mocks.prisma.payment.findMany.mockResolvedValue([
      {
        id: 'payment-1',
        orderId: 'order-db-1',
        order: { orderId: 'SYD-100', subscriptionId: 'sub-1', items: [] },
      },
    ]);
    mocks.prisma.payment.count.mockResolvedValue(1);

    const response = await GET(request('cron-secret-at-least-16'));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ scanned: 1, expired: 0 });
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: 'payment-1', status: 'PENDING', expiresAt: { lt: expect.any(Date) } },
      data: { status: 'EXPIRED' },
    });
    expect(mocks.prisma.order.updateMany).not.toHaveBeenCalled();
    expect(mocks.prisma.subscription.updateMany).not.toHaveBeenCalled();
    expect(mocks.publish).not.toHaveBeenCalled();
  });

  it('expires only the 15m payment and preserves the order retry window when order.expiresAt is in the future', async () => {
    const futureOrderExpiry = new Date(Date.now() + 23 * 60 * 60_000);
    mocks.prisma.payment.findMany.mockResolvedValue([
      {
        id: 'payment-1',
        orderId: 'order-db-1',
        order: { orderId: 'SYD-100', expiresAt: futureOrderExpiry, subscriptionId: 'sub-1', items: [] },
      },
    ]);

    const response = await GET(request('cron-secret-at-least-16'));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ scanned: 1, expired: 0 });
    expect(mocks.prisma.payment.updateMany).toHaveBeenCalledWith({
      where: { id: 'payment-1', status: 'PENDING', expiresAt: { lt: expect.any(Date) } },
      data: { status: 'EXPIRED' },
    });
    expect(mocks.prisma.order.updateMany).not.toHaveBeenCalled();
    expect(mocks.prisma.subscription.updateMany).not.toHaveBeenCalled();
    expect(mocks.publish).not.toHaveBeenCalled();
  });

  it('expires abandoned PENDING orders past order.expiresAt with no live PENDING payment', async () => {
    mocks.prisma.order.findMany.mockResolvedValue([
      { id: 'order-db-2', orderId: 'SYD-200', subscriptionId: 'sub-2', items: [] },
    ]);

    const response = await GET(request('cron-secret-at-least-16'));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual({ scanned: 1, expired: 1 });
    expect(mocks.prisma.payment.count).toHaveBeenCalledWith({
      where: { orderId: 'order-db-2', status: 'PENDING' },
    });
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledWith({
      where: { id: 'order-db-2', status: 'PENDING', expiresAt: { lt: expect.any(Date) } },
      data: { status: 'EXPIRED' },
    });
    expect(mocks.prisma.subscription.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['sub-2'] }, status: 'INCOMPLETE' },
      data: { status: 'EXPIRED' },
    });
    expect(mocks.publish).toHaveBeenCalledWith('SYD-200', 'EXPIRED');
  });
});
