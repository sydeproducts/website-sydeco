import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  admin: vi.fn(),
  prisma: {
    order: { findUnique: vi.fn(), updateMany: vi.fn(), update: vi.fn() },
    payment: { update: vi.fn() },
    entitlement: { updateMany: vi.fn() },
    subscription: { updateMany: vi.fn() },
    auditLog: { create: vi.fn() },
    $transaction: vi.fn(),
  },
  createRefund: vi.fn(),
  notice: vi.fn(),
}));

vi.mock('@/lib/admin', () => ({ getAdminSession: mocks.admin }));
vi.mock('@/lib/prisma', () => ({ prisma: mocks.prisma }));
vi.mock('@/lib/xendit', () => ({ createRefund: mocks.createRefund }));
vi.mock('@/lib/mailer', () => ({ sendRefundNotice: mocks.notice }));

import { POST } from '@/app/api/admin/orders/[orderId]/refund/route';

const order = {
  id: 'db-order', orderId: 'SYD-1', status: 'PAID', refundStatus: null, refundReference: null, refundRef: null,
  amount: 50000, userId: 'user-1', user: { email: 'user@example.test', name: 'Customer' },
  product: { name: 'Product' }, planNameSnapshot: null, subscriptionId: null,
  payments: [{ id: 'payment-1', provider: 'XENDIT', providerPaymentId: 'py-original', status: 'SUCCEEDED' }],
};

function request(body: unknown = { reason: 'REQUESTED_BY_CUSTOMER' }) {
  return new NextRequest('https://syde.co/api/admin/orders/SYD-1/refund', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.admin.mockResolvedValue({ userId: 'admin-1', role: 'ADMIN' });
  mocks.prisma.order.findUnique.mockResolvedValue(order);
  mocks.prisma.order.updateMany.mockResolvedValue({ count: 1 });
  mocks.prisma.order.update.mockResolvedValue({});
  mocks.prisma.payment.update.mockResolvedValue({});
  mocks.prisma.entitlement.updateMany.mockResolvedValue({ count: 1 });
  mocks.prisma.subscription.updateMany.mockResolvedValue({ count: 1 });
  mocks.prisma.auditLog.create.mockResolvedValue({});
  mocks.prisma.$transaction.mockImplementation(async (callback) => callback(mocks.prisma));
  mocks.createRefund.mockResolvedValue({ refund_id: 'rfd-test', reference_id: 'refund-SYD-1', payment_id: 'py-original', status: 'PENDING', amount: 50000, currency: 'IDR' });
  mocks.notice.mockResolvedValue('SENT');
});

describe('POST /api/admin/orders/:orderId/refund', () => {
  it('requires an admin session', async () => {
    mocks.admin.mockResolvedValue(null);
    expect((await POST(request(), { params: Promise.resolve({ orderId: 'SYD-1' }) })).status).toBe(401);
  });

  it('rejects support role', async () => {
    mocks.admin.mockResolvedValue({ userId: 'support-1', role: 'SUPPORT' });
    expect((await POST(request(), { params: Promise.resolve({ orderId: 'SYD-1' }) })).status).toBe(403);
  });

  it('rejects an order that is not paid', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({ ...order, status: 'PENDING' });
    expect((await POST(request(), { params: Promise.resolve({ orderId: 'SYD-1' }) })).status).toBe(409);
  });

  it('rejects a repeated refund request', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({ ...order, refundStatus: 'PENDING' });
    expect((await POST(request(), { params: Promise.resolve({ orderId: 'SYD-1' }) })).status).toBe(409);
    expect(mocks.createRefund).not.toHaveBeenCalled();
  });

  it('claims the order and returns pending instead of claiming the refund completed', async () => {
    const response = await POST(request(), { params: Promise.resolve({ orderId: 'SYD-1' }) });
    expect(response.status).toBe(202);
    expect(await response.json()).toMatchObject({ ok: true, status: 'PENDING' });
    expect(mocks.createRefund).toHaveBeenCalledWith(expect.objectContaining({ paymentId: 'py-original', amount: 50000 }));
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ refundStatus: 'PENDING', refundAmount: 50000 }) }));
  });

  it('does not retry when Xendit result is ambiguous', async () => {
    mocks.createRefund.mockRejectedValue(new Error('network timeout'));
    const response = await POST(request(), { params: Promise.resolve({ orderId: 'SYD-1' }) });
    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ code: 'REFUND_RESULT_UNKNOWN' });
    expect(mocks.prisma.auditLog.create).toHaveBeenCalled();
  });
});
