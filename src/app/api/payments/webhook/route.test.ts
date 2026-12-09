import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  prisma: {
    order: { findUnique: vi.fn(), update: vi.fn() },
    payment: { findUnique: vi.fn(), update: vi.fn() },
    webhookEvent: { findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
    entitlement: { findUnique: vi.fn(), findFirst: vi.fn(), create: vi.fn(), updateMany: vi.fn() },
    orderItem: { findMany: vi.fn() },
    subscription: { update: vi.fn(), updateMany: vi.fn() },
    auditLog: { create: vi.fn() },
    $transaction: vi.fn(),
  },
  receipt: vi.fn(),
  deliver: vi.fn(),
  refundNotice: vi.fn(),
  publish: vi.fn(),
  alert: vi.fn(),
  env: { XENDIT_CALLBACK_TOKEN: 'callback-token-at-least-16' },
}));

vi.mock('server-only', () => ({}));
vi.mock('@/lib/prisma', () => ({ prisma: mocks.prisma }));
vi.mock('@/lib/env', () => ({ env: mocks.env }));
vi.mock('@/lib/mailer', () => ({
  queuePaymentReceipt: mocks.receipt,
  queueRefundNotice: mocks.refundNotice,
  retryEmailLog: mocks.deliver,
}));
vi.mock('@/lib/order-events', () => ({ publishOrderUpdate: mocks.publish }));
vi.mock('@/lib/security', () => ({ securityAlertTracker: { trackEvent: mocks.alert } }));

import { POST } from '@/app/api/payments/webhook/route';

const payload = (overrides: Record<string, unknown> = {}) => ({
  event: 'payment.capture',
  data: {
    payment_id: 'py-test', payment_request_id: 'pr-test', reference_id: 'SYD-test',
    status: 'SUCCEEDED', request_amount: 12000, captures: [{ capture_amount: 12000 }],
    currency: 'IDR', channel_code: 'QRIS', ...overrides,
  },
});

function request(body: unknown, token = 'callback-token-at-least-16') {
  return new NextRequest('https://syde.co/api/payments/webhook', {
    method: 'POST', headers: { 'content-type': 'application/json', ...(token ? { 'x-callback-token': token } : {}) },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.env.XENDIT_CALLBACK_TOKEN = 'callback-token-at-least-16';
  mocks.prisma.order.findUnique.mockResolvedValue({
    id: 'order-db-id', orderId: 'SYD-test', userId: 'user-1', planId: 'plan-1', purchaseTypeSnapshot: 'ONE_TIME',
    subscriptionId: null, status: 'PENDING', amount: 12000, paidAt: null,
    user: { email: 'user@example.test', name: 'User' }, product: { name: 'Product' },
    plan: { accessDurationDays: 30 }, subscription: null, items: [],
    payments: [{ id: 'payment-db-id', provider: 'XENDIT', providerRequestId: 'pr-test', providerPaymentId: null, amount: 12000, currency: 'IDR', channel: 'QRIS', status: 'PENDING' }],
  });
  mocks.prisma.webhookEvent.findUnique.mockResolvedValue(null);
  mocks.prisma.webhookEvent.create.mockResolvedValue({});
  mocks.prisma.webhookEvent.update.mockResolvedValue({});
  mocks.prisma.payment.findUnique.mockResolvedValue({ id: 'payment-db-id', status: 'PENDING' });
  mocks.prisma.payment.update.mockResolvedValue({});
  mocks.prisma.order.update.mockResolvedValue({});
  mocks.prisma.entitlement.findUnique.mockResolvedValue(null);
  mocks.prisma.entitlement.findFirst.mockResolvedValue(null);
  mocks.prisma.entitlement.create.mockResolvedValue({});
  mocks.prisma.entitlement.updateMany.mockResolvedValue({ count: 1 });
  mocks.prisma.orderItem.findMany.mockResolvedValue([]);
  mocks.prisma.subscription.updateMany.mockResolvedValue({ count: 0 });
  mocks.prisma.auditLog.create.mockResolvedValue({});
  mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
    $queryRaw: vi.fn(),
    webhookEvent: mocks.prisma.webhookEvent,
    order: { findUnique: vi.fn().mockResolvedValue({
      id: 'order-db-id', userId: 'user-1', productId: 'product-1', planId: 'plan-1',
      purchaseTypeSnapshot: 'ONE_TIME', subscriptionId: null, status: 'PENDING', plan: { accessDurationDays: 30 }, subscription: null, items: [],
      product: { name: 'Product' }, planNameSnapshot: null, amount: 12000,
      payments: [{ id: 'payment-db-id', status: 'PENDING' }],
    }), update: mocks.prisma.order.update },
    payment: { findUnique: mocks.prisma.payment.findUnique, update: mocks.prisma.payment.update },
    entitlement: mocks.prisma.entitlement,
    orderItem: mocks.prisma.orderItem,
    subscription: mocks.prisma.subscription,
    auditLog: mocks.prisma.auditLog,
  }));
  mocks.receipt.mockResolvedValue('job-id');
  mocks.refundNotice.mockResolvedValue('refund-job-id');
});

describe('Xendit payment webhook', () => {
  it('rejects a missing callback token', async () => {
    const response = await POST(request(payload(), ''));
    expect(response.status).toBe(401);
  });

  it('rejects an incorrect callback token', async () => {
    const response = await POST(request(payload(), 'wrong-token-000000'));
    expect(response.status).toBe(401);
  });

  it('returns 500 when the callback token is not configured', async () => {
    mocks.env.XENDIT_CALLBACK_TOKEN = '';
    const response = await POST(request(payload()));
    expect(response.status).toBe(500);
  });

  it('rejects unsupported event/status combinations', async () => {
    const response = await POST(request(payload({ status: 'PROCESSING' })));
    expect(response.status).toBe(422);
  });

  it('rejects a currency or channel mismatch before changing order state', async () => {
    const response = await POST(request(payload({ currency: 'USD' })));
    expect(response.status).toBe(422);
    expect(mocks.prisma.$transaction).not.toHaveBeenCalled();
  });

  it('alerts when the captured amount does not match the stored payment', async () => {
    const response = await POST(request(payload({ captures: [{ capture_amount: 10000 }] })));
    expect(response.status).toBe(422);
    expect(mocks.alert).toHaveBeenCalledWith('PAYMENT_AMOUNT_MISMATCH', expect.objectContaining({ expectedAmount: 12000, receivedAmount: 10000 }));
  });

  it('rejects an unknown order', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue(null);
    const response = await POST(request(payload()));
    expect(response.status).toBe(404);
  });

  it('marks an order paid and emails the receipt after a verified capture', async () => {
    const response = await POST(request(payload()));
    expect(response.status).toBe(200);
    expect(mocks.prisma.order.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: 'PAID' }) }));
    expect(mocks.prisma.entitlement.create).toHaveBeenCalledOnce();
    expect(mocks.receipt).toHaveBeenCalledWith(expect.objectContaining({ $queryRaw: expect.any(Function) }), 'order-db-id', expect.objectContaining({ orderId: 'SYD-test' }));
    expect(mocks.deliver).toHaveBeenCalledWith('job-id');
  });

  it('does not restore a refunded order when an old capture event is replayed', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({
      id: 'order-db-id', orderId: 'SYD-test', userId: 'user-1', planId: 'plan-1', purchaseTypeSnapshot: 'ONE_TIME',
      subscriptionId: null, status: 'REFUNDED', amount: 12000, paidAt: new Date(),
      user: { email: 'user@example.test', name: 'User' }, product: { name: 'Product' }, plan: { accessDurationDays: 30 },
      subscription: null,
      payments: [{ id: 'payment-db-id', provider: 'XENDIT', providerRequestId: 'pr-test', providerPaymentId: 'py-test', amount: 12000, currency: 'IDR', channel: 'QRIS', status: 'REFUNDED' }],
    });
    mocks.prisma.payment.findUnique.mockResolvedValue({ id: 'payment-db-id', status: 'REFUNDED' });
    mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
    $queryRaw: vi.fn(),
      webhookEvent: mocks.prisma.webhookEvent,
      order: { findUnique: vi.fn().mockResolvedValue({ id: 'order-db-id', status: 'REFUNDED' }), update: mocks.prisma.order.update },
      payment: { findUnique: mocks.prisma.payment.findUnique, update: mocks.prisma.payment.update },
      entitlement: mocks.prisma.entitlement,
      orderItem: mocks.prisma.orderItem,
      subscription: mocks.prisma.subscription,
    }));
    const response = await POST(request(payload()));
    expect(response.status).toBe(200);
    expect(mocks.prisma.order.update).not.toHaveBeenCalled();
    expect(mocks.receipt).not.toHaveBeenCalled();
  });

  it('does not process a previously completed event twice', async () => {
    mocks.prisma.webhookEvent.findUnique.mockResolvedValue({ processedAt: new Date(), processingError: null });
    const response = await POST(request(payload()));
    expect(response.status).toBe(200);
    expect(mocks.prisma.order.update).not.toHaveBeenCalled();
    expect(mocks.receipt).not.toHaveBeenCalled();
  });

  it('marks a verified successful refund final and queues the customer notice with cart line summary', async () => {
    const refundOrder = {
      id: 'order-db-id', orderId: 'SYD-test', status: 'PAID', refundStatus: 'PENDING',
      refundReference: 'refund-SYD-test', refundAmount: 12000, refundReason: 'OTHERS', subscriptionId: null,
      items: [{ productNameSnapshot: 'Archangel', planNameSnapshot: 'Monthly', quantity: 2, subscriptionId: null }],
      user: { email: 'user@example.test', name: 'User' }, product: { name: 'Product' }, planNameSnapshot: null,
      payments: [{ id: 'payment-db-id', providerPaymentId: 'py-test' }],
    };
    mocks.prisma.order.findUnique.mockResolvedValue(refundOrder);
    mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
      $queryRaw: vi.fn(),
      webhookEvent: mocks.prisma.webhookEvent,
      order: { findUnique: vi.fn().mockResolvedValue(refundOrder), update: mocks.prisma.order.update },
      payment: { update: mocks.prisma.payment.update },
      entitlement: mocks.prisma.entitlement,
      orderItem: mocks.prisma.orderItem,
      subscription: mocks.prisma.subscription,
    }));
    const response = await POST(request({
      event: 'refund.succeeded',
      data: { refund_id: 'rfd-test', reference_id: 'refund-SYD-test', payment_id: 'py-test', status: 'SUCCEEDED', amount: 12000, currency: 'IDR' },
    }));
    expect(response.status).toBe(200);
    expect(mocks.prisma.order.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: 'REFUNDED', refundStatus: 'SUCCEEDED' }) }));
    expect(mocks.refundNotice).toHaveBeenCalledWith(
      expect.objectContaining({ $queryRaw: expect.any(Function) }),
      'order-db-id',
      expect.objectContaining({ productName: 'Archangel — Monthly ×2' })
    );
    expect(mocks.deliver).toHaveBeenCalledWith('refund-job-id');
  });

  it('keeps an active PENDING order alive when a superseded payment expires while another payment is PENDING', async () => {
    mocks.prisma.order.findUnique.mockResolvedValue({
      id: 'order-db-id', orderId: 'SYD-test', userId: 'user-1', planId: 'plan-1', purchaseTypeSnapshot: 'SUBSCRIPTION',
      subscriptionId: 'sub-1', status: 'PENDING', amount: 12000, paidAt: null,
      user: { email: 'user@example.test', name: 'User' }, product: { name: 'Product' },
      plan: { accessDurationDays: null }, subscription: { id: 'sub-1' }, items: [],
      payments: [
        { id: 'payment-db-id', provider: 'XENDIT', providerRequestId: 'pr-test', providerPaymentId: null, amount: 12000, currency: 'IDR', channel: 'QRIS', status: 'PENDING' },
        { id: 'payment-db-2', provider: 'XENDIT', providerRequestId: 'pr-va', providerPaymentId: null, amount: 12000, currency: 'IDR', channel: 'BCA_VIRTUAL_ACCOUNT', status: 'PENDING' },
      ],
    });
    mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
      $queryRaw: vi.fn(),
      webhookEvent: mocks.prisma.webhookEvent,
      order: { findUnique: vi.fn().mockResolvedValue({
        id: 'order-db-id', userId: 'user-1', productId: 'product-1', planId: 'plan-1',
        purchaseTypeSnapshot: 'SUBSCRIPTION', subscriptionId: 'sub-1', status: 'PENDING',
        plan: { accessDurationDays: null }, subscription: { id: 'sub-1' }, items: [],
        product: { name: 'Product' }, planNameSnapshot: null, amount: 12000,
        payments: [
          { id: 'payment-db-id', status: 'PENDING' },
          { id: 'payment-db-2', status: 'PENDING' },
        ],
      }), update: mocks.prisma.order.update },
      payment: { findUnique: mocks.prisma.payment.findUnique, update: mocks.prisma.payment.update },
      entitlement: mocks.prisma.entitlement,
      orderItem: mocks.prisma.orderItem,
      subscription: mocks.prisma.subscription,
    }));

    const response = await POST(request({
      event: 'payment.expiry',
      data: {
        payment_id: 'py-test', payment_request_id: 'pr-test', reference_id: 'SYD-test',
        status: 'EXPIRED', request_amount: 12000, currency: 'IDR', channel_code: 'QRIS',
      },
    }));

    expect(response.status).toBe(200);
    expect(mocks.prisma.payment.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'payment-db-id' },
      data: expect.objectContaining({ status: 'EXPIRED' }),
    }));
    expect(mocks.prisma.order.update).not.toHaveBeenCalled();
    expect(mocks.prisma.subscription.updateMany).not.toHaveBeenCalled();
    expect(mocks.publish).not.toHaveBeenCalled();
  });

  it('leaves a PENDING order untouched when payment.expiry arrives for an already-retired payment', async () => {
    mocks.prisma.payment.findUnique.mockResolvedValue({ id: 'payment-db-id', status: 'EXPIRED' });
    mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
      $queryRaw: vi.fn(),
      webhookEvent: mocks.prisma.webhookEvent,
      order: { findUnique: vi.fn().mockResolvedValue({
        id: 'order-db-id', userId: 'user-1', productId: 'product-1', planId: 'plan-1',
        purchaseTypeSnapshot: 'SUBSCRIPTION', subscriptionId: 'sub-1', status: 'PENDING',
        plan: { accessDurationDays: null }, subscription: { id: 'sub-1' }, items: [],
        product: { name: 'Product' }, planNameSnapshot: null, amount: 12000,
        payments: [{ id: 'payment-db-id', status: 'EXPIRED' }],
      }), update: mocks.prisma.order.update },
      payment: { findUnique: mocks.prisma.payment.findUnique, update: mocks.prisma.payment.update },
      entitlement: mocks.prisma.entitlement,
      orderItem: mocks.prisma.orderItem,
      subscription: mocks.prisma.subscription,
    }));

    const response = await POST(request({
      event: 'payment.expiry',
      data: {
        payment_id: 'py-test', payment_request_id: 'pr-test', reference_id: 'SYD-test',
        status: 'EXPIRED', request_amount: 12000, currency: 'IDR', channel_code: 'QRIS',
      },
    }));

    expect(response.status).toBe(200);
    expect(mocks.prisma.payment.update).not.toHaveBeenCalled();
    expect(mocks.prisma.order.update).not.toHaveBeenCalled();
    expect(mocks.prisma.subscription.updateMany).not.toHaveBeenCalled();
    expect(mocks.publish).not.toHaveBeenCalled();
  });

  it('expires both payment and order and publishes EXPIRED when the sole active PENDING payment expires', async () => {
    mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
      $queryRaw: vi.fn(),
      webhookEvent: mocks.prisma.webhookEvent,
      order: { findUnique: vi.fn().mockResolvedValue({
        id: 'order-db-id', userId: 'user-1', productId: 'product-1', planId: 'plan-1',
        purchaseTypeSnapshot: 'SUBSCRIPTION', subscriptionId: 'sub-1', status: 'PENDING',
        plan: { accessDurationDays: null }, subscription: { id: 'sub-1' }, items: [],
        product: { name: 'Product' }, planNameSnapshot: null, amount: 12000,
        payments: [{ id: 'payment-db-id', status: 'PENDING' }],
      }), update: mocks.prisma.order.update },
      payment: { findUnique: mocks.prisma.payment.findUnique, update: mocks.prisma.payment.update },
      entitlement: mocks.prisma.entitlement,
      orderItem: mocks.prisma.orderItem,
      subscription: mocks.prisma.subscription,
    }));

    const response = await POST(request({
      event: 'payment.expiry',
      data: {
        payment_id: 'py-test', payment_request_id: 'pr-test', reference_id: 'SYD-test',
        status: 'EXPIRED', request_amount: 12000, currency: 'IDR', channel_code: 'QRIS',
      },
    }));

    expect(response.status).toBe(200);
    expect(mocks.prisma.payment.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'payment-db-id' },
      data: expect.objectContaining({ status: 'EXPIRED' }),
    }));
    expect(mocks.prisma.order.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'order-db-id' },
      data: { status: 'EXPIRED' },
    }));
    expect(mocks.prisma.subscription.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['sub-1'] }, status: 'INCOMPLETE' },
      data: { status: 'EXPIRED' },
    });
    expect(mocks.publish).toHaveBeenCalledWith('SYD-test', 'EXPIRED');
  });

  it('persists double capture and logs an audit + alert without extending subscriptions when capture arrives for an already-PAID order', async () => {
    mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
      $queryRaw: vi.fn(),
      webhookEvent: mocks.prisma.webhookEvent,
      order: { findUnique: vi.fn().mockResolvedValue({
        id: 'order-db-id', orderId: 'SYD-test', userId: 'user-1', productId: 'product-1', planId: 'plan-1',
        purchaseTypeSnapshot: 'SUBSCRIPTION', subscriptionId: 'sub-1', status: 'PAID',
        plan: { intervalUnit: 'MONTH', intervalCount: 1, accessDurationDays: null },
        subscription: { id: 'sub-1', currentPeriodEnd: new Date(Date.now() + 30 * 86400_000) },
        items: [], product: { name: 'Product' }, planNameSnapshot: null, amount: 12000,
        payments: [{ id: 'payment-db-id', status: 'PENDING' }],
      }), update: mocks.prisma.order.update },
      payment: { findUnique: mocks.prisma.payment.findUnique, update: mocks.prisma.payment.update },
      entitlement: mocks.prisma.entitlement,
      orderItem: mocks.prisma.orderItem,
      subscription: mocks.prisma.subscription,
      auditLog: mocks.prisma.auditLog,
    }));

    const response = await POST(request(payload()));
    expect(response.status).toBe(200);
    expect(mocks.prisma.payment.update).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'payment-db-id' },
      data: expect.objectContaining({ status: 'SUCCEEDED', providerPaymentId: 'py-test' }),
    }));
    expect(mocks.prisma.auditLog.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ action: 'DOUBLE_PAYMENT_CAPTURED', entityType: 'Order', entityId: 'order-db-id' }),
    }));
    expect(mocks.alert).toHaveBeenCalledWith('DOUBLE_PAYMENT_CAPTURED', expect.objectContaining({ orderId: 'SYD-test', paymentId: 'payment-db-id' }));
    expect(mocks.prisma.order.update).not.toHaveBeenCalled();
    expect(mocks.prisma.subscription.update).not.toHaveBeenCalled();
    expect(mocks.prisma.entitlement.create).not.toHaveBeenCalled();
    expect(mocks.receipt).not.toHaveBeenCalled();
  });

  it('requires a non-empty payment_id on SUCCEEDED capture webhooks', async () => {
    const response = await POST(request(payload({ payment_id: '' })));
    expect(response.status).toBe(422);
    expect(mocks.prisma.$transaction).not.toHaveBeenCalled();
  });

  it('sums multi-capture arrays and rejects partial captures', async () => {
    const ok = await POST(request(payload({ captures: [{ capture_amount: 6000 }, { capture_amount: 6000 }] })));
    expect(ok.status).toBe(200);

    const partial = await POST(request(payload({ captures: [{ capture_amount: 6000 }, { capture_amount: 4000 }] })));
    expect(partial.status).toBe(422);
    expect(mocks.alert).toHaveBeenCalledWith('PAYMENT_AMOUNT_MISMATCH', expect.objectContaining({ expectedAmount: 12000, receivedAmount: 10000 }));
  });

  it('leaves a PENDING order open for retry when a 15m payment expires before a future 24h order expiresAt', async () => {
    const futureExpiry = new Date(Date.now() + 24 * 60 * 60_000);
    mocks.prisma.$transaction.mockImplementation(async (callback) => callback({
      $queryRaw: vi.fn(),
      webhookEvent: mocks.prisma.webhookEvent,
      order: { findUnique: vi.fn().mockResolvedValue({
        id: 'order-db-id', userId: 'user-1', productId: 'product-1', planId: 'plan-1',
        purchaseTypeSnapshot: 'ONE_TIME', subscriptionId: null, status: 'PENDING', expiresAt: futureExpiry,
        plan: { accessDurationDays: 30 }, subscription: null, items: [],
        product: { name: 'Product' }, planNameSnapshot: null, amount: 12000,
        payments: [{ id: 'payment-db-id', status: 'PENDING' }],
      }), update: mocks.prisma.order.update },
      payment: { findUnique: mocks.prisma.payment.findUnique, update: mocks.prisma.payment.update },
      entitlement: mocks.prisma.entitlement,
      orderItem: mocks.prisma.orderItem,
      subscription: mocks.prisma.subscription,
      auditLog: mocks.prisma.auditLog,
    }));

    const response = await POST(request({
      event: 'payment.expiry',
      data: {
        payment_id: 'py-test', payment_request_id: 'pr-test', reference_id: 'SYD-test',
        status: 'EXPIRED', request_amount: 12000, currency: 'IDR', channel_code: 'QRIS',
      },
    }));
    expect(response.status).toBe(200);
    expect(mocks.prisma.payment.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: 'EXPIRED' }) }));
    expect(mocks.prisma.order.update).not.toHaveBeenCalled();
  });

  it('returns 422 when a previously rejected event is replayed', async () => {
    mocks.prisma.webhookEvent.findUnique.mockResolvedValue({ processedAt: new Date(), processingError: 'Invalid amount' });
    const response = await POST(request(payload()));
    expect(response.status).toBe(422);
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('rejects webhook payloads exceeding 64KB with 413', async () => {
    const response = await POST(request({ event: 'payment.capture', data: { pad: 'a'.repeat(70_000) } }));
    expect(response.status).toBe(413);
    expect(response.headers.get('cache-control')).toBe('no-store');
  });
});
