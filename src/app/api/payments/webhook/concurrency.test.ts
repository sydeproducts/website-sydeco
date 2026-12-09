import { randomUUID } from 'node:crypto';
import { NextRequest } from 'next/server';
import { afterAll, describe, expect, it, vi } from 'vitest';
import { prisma } from '@/lib/prisma';
import { POST } from './route';

vi.mock('server-only', () => ({}));

// Always bind the handler and its fixtures to the explicitly supplied test database.
vi.mock('@/lib/prisma', async () => {
  const { PrismaClient } = await import('@prisma/client');
  const url = process.env.PAYMENT_TEST_DATABASE_URL;
  if (!url) return { prisma: undefined };
  const datasource = new URL(url);
  datasource.searchParams.set('connection_limit', '4'); // lock holder, both handlers, observer
  return { prisma: new PrismaClient({ datasourceUrl: datasource.href }) };
});
vi.mock('@/lib/env', () => ({ env: { XENDIT_CALLBACK_TOKEN: 'test-callback-token' } }));
vi.mock('@/lib/mailer', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/lib/mailer')>(),
  retryEmailLog: vi.fn().mockResolvedValue('PENDING'),
}));
vi.mock('@/lib/order-events', () => ({ publishOrderUpdate: vi.fn() }));
vi.mock('@/lib/security', () => ({ securityAlertTracker: { trackEvent: vi.fn() } }));

type Event = 'capture' | 'expiry';
const amount = 12000;

function notify(event: Event, id: string) {
  return POST(new NextRequest('http://localhost/api/payments/webhook', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-callback-token': 'test-callback-token' },
    body: JSON.stringify({
      event: `payment.${event}`,
      data: {
        reference_id: id, payment_request_id: `pr-${id}`, payment_id: `py-${id}`,
        request_amount: amount, currency: 'IDR', channel_code: 'QRIS',
        ...(event === 'capture'
          ? { status: 'SUCCEEDED', captures: [{ capture_amount: amount }] }
          : { status: 'EXPIRED' }),
      },
    }),
  }));
}

async function waitForBlockedHandlers(holder: number, count: number) {
  await vi.waitFor(async () => {
    // A second waiter can queue behind the first. Count the entire lock queue for this fixture.
    const [row] = await prisma.$queryRaw<{ count: number }[]>`
      WITH RECURSIVE blocked(pid) AS (
        SELECT ${holder}::integer
        UNION
        SELECT a.pid FROM pg_stat_activity a JOIN blocked ON blocked.pid = ANY(pg_blocking_pids(a.pid))
        WHERE a.datname = current_database()
      )
      SELECT count(*)::int - 1 AS count FROM blocked
    `;
    expect(row.count).toBe(count);
  }, { interval: 15, timeout: 2500 });
}

describe.skipIf(!process.env.PAYMENT_TEST_DATABASE_URL)('payment webhook concurrency on Postgres', () => {
  afterAll(() => prisma.$disconnect());

  it.each(['capture', 'expiry'] as const)('fulfills the payment exactly once with %s queued first', async (first) => {
    const id = `concurrency-${randomUUID()}`;
    await prisma.$transaction([
      prisma.user.create({ data: { id, email: `${id}@example.test` } }),
      prisma.product.create({ data: {
        id, slug: id, name: 'Concurrency fixture',
        plans: { create: { id, code: 'one-time', name: 'One time', purchaseType: 'ONE_TIME', priceIdr: amount } },
      } }),
      prisma.order.create({ data: {
        id, orderId: id, userId: id, productId: id, planId: id, purchaseTypeSnapshot: 'ONE_TIME', amount,
        payments: { create: { id, providerRequestId: `pr-${id}`, amount } },
      } }),
    ]);

    const pending: ReturnType<typeof notify>[] = [];
    try {
      // Release only after both independent handler transactions are contending on this order.
      await prisma.$transaction(async (holder) => {
        const [lock] = await holder.$queryRaw<{ pid: number }[]>`
          SELECT pg_backend_pid() AS pid FROM "Order" WHERE id = ${id} FOR UPDATE
        `;
        pending.push(notify(first, id));
        await waitForBlockedHandlers(lock.pid, 1);
        pending.push(notify(first === 'capture' ? 'expiry' : 'capture', id));
        await waitForBlockedHandlers(lock.pid, 2);
      });
      const responses = await Promise.all(pending);
      expect(responses.map(response => response.status)).toEqual([200, 200]);
      const order = await prisma.order.findUniqueOrThrow({
        where: { id }, include: { payments: true, entitlements: true, emails: true },
      });
      expect(order.status).toBe('PAID');
      expect(order.payments.map(payment => payment.status)).toEqual(['SUCCEEDED']);
      expect(order.entitlements).toHaveLength(1); // legacy single-product order keeps one entitlement
      expect(order.entitlements[0].status).toBe('ACTIVE');
      expect(order.emails).toHaveLength(1);
      expect(order.emails[0]).toMatchObject({ kind: 'PAYMENT_RECEIPT', status: 'PENDING', attempts: 0 });
      expect(order.emails[0].nextRetryAt).toBeInstanceOf(Date);
      expect(order.emails[0].nextRetryAt!.getTime()).toBeLessThanOrEqual(Date.now());
    } finally {
      await Promise.allSettled(pending);
      await prisma.$transaction([
        prisma.webhookEvent.deleteMany({ where: { paymentId: id } }),
        prisma.entitlement.deleteMany({ where: { orderId: id } }),
        prisma.order.delete({ where: { id } }),
        prisma.productPlan.delete({ where: { id } }),
        prisma.product.delete({ where: { id } }),
        prisma.user.delete({ where: { id } }),
      ]);
    }
  });
});
