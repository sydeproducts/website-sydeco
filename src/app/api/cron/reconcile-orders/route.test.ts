import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from '@/app/api/cron/reconcile-orders/route';

const mocks = vi.hoisted(() => ({
  payments: { findMany: vi.fn(), updateMany: vi.fn() },
  orders: { findMany: vi.fn(), updateMany: vi.fn() },
  auditLogs: { findFirst: vi.fn() },
  paymentStatus: vi.fn(),
  findRefund: vi.fn(),
  settleReconciledPayment: vi.fn(),
  settleReconciledRefund: vi.fn(),
}));
vi.mock('@/lib/prisma', () => ({ prisma: { payment: mocks.payments, order: mocks.orders, auditLog: mocks.auditLogs } }));
vi.mock('@/lib/env', () => ({ env: { CRON_SECRET: 'cron' } }));
vi.mock('@/lib/security', () => ({ secureCompare: (a: string, b: string) => a === b }));
vi.mock('@/lib/xendit', () => ({ getPaymentRequestStatus: mocks.paymentStatus, getRefundForReference: mocks.findRefund }));
vi.mock('@/lib/order-settlement', () => ({
  settleReconciledPayment: mocks.settleReconciledPayment,
  settleReconciledRefund: mocks.settleReconciledRefund,
}));

const old = new Date(Date.now() - 60 * 60_000);
const order = {
  id: 'db-order', orderId: 'ORD', amount: 50, updatedAt: old, refundReference: 'attempt', refundRef: 'refund', refundAmount: 50,
  payments: [{ provider: 'XENDIT', providerPaymentId: 'payment', amount: 50, currency: 'IDR' }],
};
const refund = { refund_id: 'refund', reference_id: 'attempt', payment_id: 'payment', status: 'SUCCEEDED', amount: 50, currency: 'IDR' };

function run() {
  return GET(new NextRequest('https://example.test/api/cron/reconcile-orders', { headers: { authorization: 'Bearer cron' } }));
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
  mocks.payments.findMany.mockResolvedValue([]);
  mocks.orders.findMany.mockResolvedValue([order]);
  mocks.orders.updateMany.mockResolvedValue({ count: 1 });
  mocks.auditLogs.findFirst.mockResolvedValue(null);
  mocks.settleReconciledPayment.mockResolvedValue(undefined);
  mocks.settleReconciledRefund.mockResolvedValue(undefined);
});
afterEach(() => vi.restoreAllMocks());

describe('order reconciliation', () => {
  it('rotates pending, mismatched and unavailable payments so the next call reaches the rest of the batch', async () => {
    const rows = Array.from({ length: 52 }, (_, index) => ({
      id: String(index), updatedAt: old, providerRequestId: String(index), status: 'PENDING',
      amount: 50, currency: 'IDR', channel: 'QRIS', order: { orderId: 'ORD' },
    }));
    mocks.orders.findMany.mockResolvedValue([]);
    mocks.payments.findMany.mockImplementation(({ where, take }) =>
      rows.filter(row => row.updatedAt < where.updatedAt.lt).slice(0, take).map(row => ({ ...row }))
    );
    mocks.payments.updateMany.mockImplementation(({ where, data }) => {
      const row = rows.find(candidate => candidate.id === where.id && candidate.updatedAt === where.updatedAt);
      if (!row) return { count: 0 };
      row.updatedAt = data.updatedAt;
      return { count: 1 };
    });
    mocks.paymentStatus.mockImplementation(async (id: string) => {
      if (id === '0') throw new Error('provider unavailable');
      return {
        status: 'PENDING', payment_request_id: id, reference_id: id === '1' ? 'different order' : 'ORD',
        request_amount: 50, currency: 'IDR', channel_code: 'QRIS',
      };
    });

    expect(await (await run()).json()).toMatchObject({ scanned: 50, failed: 2 });
    expect(await (await run()).json()).toMatchObject({ scanned: 2, failed: 0 });
    expect(new Set(mocks.paymentStatus.mock.calls.map(([id]) => id)).size).toBe(52);
    expect(mocks.settleReconciledPayment).not.toHaveBeenCalled();
  });

  it('skips both provider lookups when concurrent workers won the row claims', async () => {
    mocks.payments.findMany.mockResolvedValue([{ id: 'p', providerRequestId: 'req', updatedAt: old, status: 'PENDING' }]);
    mocks.payments.updateMany.mockResolvedValue({ count: 0 });
    mocks.orders.updateMany.mockResolvedValue({ count: 0 });

    await run();

    expect(mocks.payments.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'p', providerRequestId: 'req', updatedAt: old, status: 'PENDING' },
    }));
    expect(mocks.orders.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: order.id, status: 'PAID', refundStatus: 'PENDING', refundReference: 'attempt', updatedAt: old },
    }));
    expect(mocks.paymentStatus).not.toHaveBeenCalled();
    expect(mocks.findRefund).not.toHaveBeenCalled();
  });

  it.each(['SUCCEEDED', 'FAILED'])('replays a matching terminal %s refund', async status => {
    mocks.findRefund.mockResolvedValue({ ...refund, status });
    const result = await (await run()).json();

    expect(mocks.findRefund).toHaveBeenCalledWith('payment', 'attempt');
    expect(result.refunds).toEqual({ scanned: 1, checked: 1, reconciled: 1, failed: 0 });
    expect(mocks.settleReconciledRefund).toHaveBeenCalledWith({
      refundId: 'refund',
      referenceId: 'attempt',
      providerPaymentId: 'payment',
      status,
      amount: 50,
      currency: 'IDR',
      failureCode: undefined,
    });
  });

  it.each([
    ['no record', undefined, 0],
    ['pending record', { ...refund, status: 'PENDING' }, 0],
    ['different refund', { ...refund, refund_id: 'other' }, 1],
    ['different attempt', { ...refund, reference_id: 'other' }, 1],
    ['different payment', { ...refund, payment_id: 'other' }, 1],
    ['wrong amount', { ...refund, amount: 25 }, 1],
    ['wrong currency', { ...refund, currency: 'USD' }, 1],
  ] as const)('rotates a refund with %s without replaying it', async (_label, response, failed) => {
    mocks.findRefund.mockResolvedValue(response);
    const result = await (await run()).json();

    expect(mocks.orders.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: { updatedAt: expect.any(Date) } }));
    expect(result.refunds).toEqual({ scanned: 1, checked: 1, reconciled: 0, failed });
    expect(mocks.settleReconciledRefund).not.toHaveBeenCalled();
  });

  it('marks EXPIRED payments with reconciledAt once Xendit confirms terminal EXPIRED status and queries reconciledAt: null', async () => {
    mocks.orders.findMany.mockResolvedValue([]);
    mocks.payments.findMany.mockResolvedValue([
      { id: 'p-exp', providerRequestId: 'pr-exp', updatedAt: old, status: 'EXPIRED', amount: 50, currency: 'IDR', channel: 'QRIS', order: { orderId: 'ORD', amount: 50 } },
    ]);
    mocks.payments.updateMany.mockResolvedValue({ count: 1 });
    mocks.paymentStatus.mockResolvedValue({
      status: 'EXPIRED', payment_request_id: 'pr-exp', reference_id: 'ORD',
      request_amount: 50, currency: 'IDR', channel_code: 'QRIS',
    });

    const result = await (await run()).json();
    expect(result).toMatchObject({ scanned: 1, checked: 1, reconciled: 1, failed: 0 });
    expect(mocks.payments.findMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        OR: [{ status: 'PENDING' }, { status: 'EXPIRED', reconciledAt: null }],
      }),
    }));
    expect(mocks.payments.updateMany).toHaveBeenCalledWith({
      where: { id: 'p-exp' },
      data: { reconciledAt: expect.any(Date) },
    });
  });

  it('marks a missing refund FAILED when older than 60 minutes, but leaves recent missing refunds PENDING', async () => {
    mocks.findRefund.mockResolvedValue(undefined);
    await run();
    expect(mocks.orders.updateMany).toHaveBeenCalledWith({
      where: { id: order.id, status: 'PAID', refundStatus: 'PENDING', refundReference: 'attempt' },
      data: { refundStatus: 'FAILED', refundFailureCode: 'REFUND_NOT_FOUND_AT_PROVIDER' },
    });

    vi.clearAllMocks();
    const recent = new Date(Date.now() - 10 * 60_000);
    mocks.payments.findMany.mockResolvedValue([]);
    mocks.orders.findMany.mockResolvedValue([{ ...order, updatedAt: recent }]);
    mocks.orders.updateMany.mockResolvedValue({ count: 1 });
    mocks.findRefund.mockResolvedValue(undefined);

    await run();
    expect(mocks.orders.updateMany).toHaveBeenCalledTimes(1);

    // Regression: cron rotation resets order.updatedAt every 5m run, yet an AuditLog initiation > 60m old still times out.
    vi.clearAllMocks();
    mocks.payments.findMany.mockResolvedValue([]);
    mocks.orders.findMany.mockResolvedValue([{ ...order, updatedAt: recent }]);
    mocks.orders.updateMany.mockResolvedValue({ count: 1 });
    mocks.auditLogs.findFirst.mockResolvedValue({ createdAt: new Date(Date.now() - 65 * 60_000) });
    mocks.findRefund.mockResolvedValue(undefined);

    await run();
    expect(mocks.orders.updateMany).toHaveBeenCalledWith({
      where: { id: order.id, status: 'PAID', refundStatus: 'PENDING', refundReference: 'attempt' },
      data: { refundStatus: 'FAILED', refundFailureCode: 'REFUND_NOT_FOUND_AT_PROVIDER' },
    });
  });
});
