import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { XenditRefundRejectedError } from '@/lib/xendit';

const mocks = vi.hoisted(() => ({
  requireAdminAccess: vi.fn(),
  prisma: {
    order: { findUnique: vi.fn(), updateMany: vi.fn(), update: vi.fn() },
    payment: { update: vi.fn() },
    entitlement: { updateMany: vi.fn() },
    orderItem: { findMany: vi.fn() },
    subscription: { updateMany: vi.fn() },
    auditLog: { create: vi.fn() },
    $transaction: vi.fn(),
  },
  createRefund: vi.fn(),
  queueRefundNotice: vi.fn(),
  retryEmailLog: vi.fn(),
  publish: vi.fn(),
  rateLimit: vi.fn(),
}));

vi.mock('@/lib/admin', () => ({ requireAdminAccess: mocks.requireAdminAccess }));
vi.mock('@/lib/prisma', () => ({ prisma: mocks.prisma }));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/security', () => ({
  checkRateLimitDistributed: mocks.rateLimit,
  securityHeaders: {},
}));
vi.mock('@/lib/xendit', async importOriginal => ({
  ...await importOriginal<typeof import('@/lib/xendit')>(), createRefund: mocks.createRefund,
}));
vi.mock('@/lib/mailer', () => ({
  queueRefundNotice: mocks.queueRefundNotice,
  retryEmailLog: mocks.retryEmailLog,
}));
vi.mock('@/lib/order-events', () => ({ publishOrderUpdate: mocks.publish }));

import { POST } from '@/app/api/admin/orders/[orderId]/refund/route';

const order = {
  id: 'db-order', orderId: 'SYD-1', status: 'PAID', refundStatus: null, refundReference: null, refundRef: null,
  amount: 50000, userId: 'user-1', user: { email: 'user@example.test', name: 'Customer' },
  product: { name: 'Product' }, planNameSnapshot: null, subscriptionId: null, items: [],
  payments: [{ id: 'payment-1', provider: 'XENDIT', providerPaymentId: 'py-original', status: 'SUCCEEDED' }],
};

function request(body: unknown = { reason: 'REQUESTED_BY_CUSTOMER' }) {
  return new NextRequest('https://syde.co/api/admin/orders/SYD-1/refund', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  });
}

function post() {
  return POST(request(), { params: Promise.resolve({ orderId: order.orderId }) });
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.requireAdminAccess.mockResolvedValue({ ok: true, admin: { userId: 'admin-1', email: 'admin@syde.co', role: 'ADMIN' } });
  mocks.rateLimit.mockResolvedValue({ success: true, remaining: 9, resetTime: Date.now() + 60_000 });
  mocks.prisma.order.findUnique.mockResolvedValue(order);
  mocks.prisma.order.updateMany.mockResolvedValue({ count: 1 });
  mocks.prisma.order.update.mockResolvedValue({});
  mocks.prisma.payment.update.mockResolvedValue({});
  mocks.prisma.entitlement.updateMany.mockResolvedValue({ count: 1 });
  mocks.prisma.orderItem.findMany.mockResolvedValue([]);
  mocks.prisma.subscription.updateMany.mockResolvedValue({ count: 1 });
  mocks.prisma.auditLog.create.mockResolvedValue({});
  mocks.prisma.$transaction.mockImplementation(async (callback) => callback(mocks.prisma));
  mocks.createRefund.mockResolvedValue({ refund_id: 'rfd-test', reference_id: 'refund-SYD-1', payment_id: 'py-original', status: 'PENDING', amount: 50000, currency: 'IDR' });
  mocks.queueRefundNotice.mockResolvedValue('email-log-1');
  mocks.retryEmailLog.mockResolvedValue('SENT');
});
afterEach(() => vi.restoreAllMocks());

describe('POST /api/admin/orders/:orderId/refund', () => {
  it('requires an admin session', async () => {
    mocks.requireAdminAccess.mockResolvedValue({ ok: false, status: 401 });
    expect((await POST(request(), { params: Promise.resolve({ orderId: 'SYD-1' }) })).status).toBe(401);
  });

  it('rejects support role', async () => {
    mocks.requireAdminAccess.mockResolvedValue({ ok: false, status: 403 });
    expect((await POST(request(), { params: Promise.resolve({ orderId: 'SYD-1' }) })).status).toBe(403);
  });

  it('rejects cross-origin and non-JSON refund requests before checking admin auth', async () => {
    const crossSite = new NextRequest('https://syde.co/api/admin/orders/SYD-1/refund', {
      method: 'POST',
      headers: {
        origin: 'https://sub.syde.co',
        'sec-fetch-site': 'same-site',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ reason: 'REQUESTED_BY_CUSTOMER' }),
    });
    expect((await POST(crossSite, { params: Promise.resolve({ orderId: 'SYD-1' }) })).status).toBe(403);
    expect(mocks.requireAdminAccess).not.toHaveBeenCalled();

    const plainText = new NextRequest('https://syde.co/api/admin/orders/SYD-1/refund', {
      method: 'POST',
      headers: { 'content-type': 'text/plain' },
      body: JSON.stringify({ reason: 'REQUESTED_BY_CUSTOMER' }),
    });
    expect((await POST(plainText, { params: Promise.resolve({ orderId: 'SYD-1' }) })).status).toBe(415);
  });

  it('returns 429 when admin refund rate limit is exceeded', async () => {
    mocks.rateLimit.mockResolvedValue({ success: false, remaining: 0, resetTime: Date.now() + 10_000 });
    expect((await post()).status).toBe(429);
    expect(mocks.createRefund).not.toHaveBeenCalled();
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
    expect(mocks.prisma.order.updateMany).toHaveBeenCalledTimes(1);
    mocks.prisma.order.findUnique.mockResolvedValue({ ...order, refundStatus: 'PENDING', refundReference: 'refund-SYD-1' });
    expect((await post()).status).toBe(409);
    expect(mocks.createRefund).toHaveBeenCalledTimes(1);
  });

  it.each(['rejection', 'failed refund'])('records a confirmed %s without revoking paid access', async failure => {
    if (failure === 'rejection') mocks.createRefund.mockRejectedValue(new XenditRefundRejectedError('INSUFFICIENT_BALANCE'));
    else mocks.createRefund.mockResolvedValue({ refund_id: 'rfd-failed', status: 'FAILED', failure_code: 'INSUFFICIENT_BALANCE' });

    const response = await post();
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ ok: false, code: 'REFUND_FAILED', status: 'FAILED' });
    expect(mocks.prisma.order.updateMany.mock.calls[1][0].data).toEqual({
      refundStatus: 'FAILED', refundFailureCode: 'INSUFFICIENT_BALANCE', refundRef: failure === 'rejection' ? null : 'rfd-failed',
    });
    expect(mocks.prisma.payment.update).not.toHaveBeenCalled();
    expect(mocks.prisma.entitlement.updateMany).not.toHaveBeenCalled();
    expect(mocks.queueRefundNotice).not.toHaveBeenCalled();
    expect(mocks.retryEmailLog).not.toHaveBeenCalled();
  });

  it('creates a fresh reference after each confirmed failure and claims the exact failed attempt', async () => {
    let previous = 'refund-SYD-1';
    mocks.createRefund.mockRejectedValue(new XenditRefundRejectedError('INSUFFICIENT_BALANCE'));
    const references = new Set([previous]);
    for (let attempt = 0; attempt < 2; attempt++) {
      mocks.prisma.order.findUnique.mockResolvedValue({ ...order, refundStatus: 'FAILED', refundReference: previous });
      expect((await post()).status).toBe(422);
      const referenceId = mocks.createRefund.mock.calls[attempt][0].referenceId;
      expect(mocks.prisma.order.updateMany.mock.calls[attempt * 2][0]).toMatchObject({
        where: { status: 'PAID', refundStatus: 'FAILED', refundReference: previous, refundRef: null },
        data: { refundStatus: 'PENDING', refundReference: referenceId, refundRef: null, refundFailureCode: null },
      });
      references.add(referenceId);
      previous = referenceId;
    }
    expect(references.size).toBe(3);
  });

  it('does not call the provider when another admin wins the retry claim', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({ ...order, refundStatus: 'FAILED', refundReference: 'old' });
    mocks.prisma.order.updateMany.mockResolvedValue({ count: 0 });
    expect((await post()).status).toBe(409);
    expect(mocks.createRefund).not.toHaveBeenCalled();
  });

  it('keeps a committed refund successful when delivering its queued notice fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.createRefund.mockResolvedValue({ refund_id: 'rfd-complete', status: 'SUCCEEDED' });
    mocks.retryEmailLog.mockRejectedValue(new Error('SMTP unavailable'));

    const response = await post();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, status: 'SUCCEEDED', refundId: 'rfd-complete' });
    expect(mocks.prisma.payment.update).toHaveBeenCalledWith({ where: { id: 'payment-1' }, data: { status: 'REFUNDED' } });
    expect(mocks.prisma.auditLog.create.mock.calls.map(([args]) => args.data.action)).toEqual([
      'ORDER_REFUND_INITIATED',
      'ORDER_REFUND_REQUESTED',
    ]);
    expect(mocks.queueRefundNotice).toHaveBeenCalledWith(
      mocks.prisma,
      'db-order',
      expect.objectContaining({ orderId: 'SYD-1', productName: 'Product' })
    );
    expect(mocks.publish).toHaveBeenCalledWith('SYD-1', 'REFUNDED');
    expect(mocks.retryEmailLog).toHaveBeenCalledWith('email-log-1');
  });

  it.each(['ambiguous', 'pending'])('returns the terminal webhook result when the HTTP response was %s while preserving ORDER_REFUND_INITIATED', async outcome => {
    mocks.prisma.order.findUnique.mockResolvedValueOnce(order).mockResolvedValueOnce({
      refundReference: 'refund-SYD-1', refundStatus: 'SUCCEEDED', refundRef: 'rfd-complete',
    });
    if (outcome === 'ambiguous') mocks.createRefund.mockRejectedValue(new Error('connection reset'));
    else mocks.prisma.order.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });

    const response = await post();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true, status: 'SUCCEEDED', refundId: 'rfd-complete' });
    expect(mocks.prisma.auditLog.create.mock.calls.map(([args]) => args.data.action)).toEqual(['ORDER_REFUND_INITIATED']);
    expect(mocks.queueRefundNotice).not.toHaveBeenCalled();
    expect(mocks.retryEmailLog).not.toHaveBeenCalled();
    expect(mocks.prisma.payment.update).not.toHaveBeenCalled();
  });

  it('keeps a delayed provider response from completing a later attempt', async () => {
    mocks.prisma.order.findUnique.mockResolvedValueOnce(order).mockResolvedValueOnce({
      refundReference: 'new-attempt', refundStatus: 'PENDING', refundRef: null,
    });
    mocks.prisma.order.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    mocks.createRefund.mockResolvedValue({ refund_id: 'rfd-old', status: 'SUCCEEDED' });
    expect((await post()).status).toBe(409);
    expect(mocks.prisma.order.updateMany.mock.calls[1][0].where).toMatchObject({ refundReference: 'refund-SYD-1', refundStatus: 'PENDING' });
    expect(mocks.prisma.entitlement.updateMany).not.toHaveBeenCalled();
    expect(mocks.queueRefundNotice).not.toHaveBeenCalled();
  });

  it('requests reconciliation when a known response cannot be committed', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mocks.prisma.$transaction
      .mockImplementationOnce(async (callback) => callback(mocks.prisma))
      .mockRejectedValueOnce(new Error('transaction rolled back'));
    const response = await post();
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ code: 'REFUND_RECONCILIATION_REQUIRED' });
    expect(mocks.queueRefundNotice).not.toHaveBeenCalled();
  });
});
