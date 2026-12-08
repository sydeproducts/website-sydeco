import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isCronAuthorized, unauthorizedCronResponse } from '@/lib/cron-auth';
import { publishOrderUpdate } from '@/lib/order-events';
import { orderSubscriptionIds } from '@/lib/order-subscriptions';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BATCH_SIZE = 100;
const MAX_RUNTIME_MS = 20_000;

export async function GET(request: NextRequest) {
  if (!isCronAuthorized(request)) return unauthorizedCronResponse();

  const startedAt = Date.now();
  const now = new Date();
  const expiredPayments = await prisma.payment.findMany({
    where: {
      status: 'PENDING',
      expiresAt: { lt: now },
      order: { status: 'PENDING' },
    },
    select: {
      id: true,
      orderId: true,
      order: { select: { orderId: true, expiresAt: true, subscriptionId: true, items: { select: { subscriptionId: true } } } },
    },
    orderBy: { expiresAt: 'asc' },
    take: BATCH_SIZE,
  });

  let expired = 0;
  for (const payment of expiredPayments) {
    if (Date.now() - startedAt >= MAX_RUNTIME_MS) break;
    const changed = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${payment.orderId} FOR UPDATE`;

      const paymentResult = await tx.payment.updateMany({
        where: { id: payment.id, status: 'PENDING', expiresAt: { lt: now } },
        data: { status: 'EXPIRED' },
      });
      if (paymentResult.count !== 1) return false;

      // Preserve the 24h order retry window after an individual 15m payment expires;
      // only expire the order here once order.expiresAt itself has lapsed (or was omitted).
      if (payment.order.expiresAt && payment.order.expiresAt > now) return false;

      // Keep the order PENDING if a newer payment attempt (e.g. method switch or retry) is still active.
      const otherPending = await tx.payment.count({
        where: { orderId: payment.orderId, id: { not: payment.id }, status: 'PENDING' },
      });
      if (otherPending > 0) return false;

      const orderResult = await tx.order.updateMany({
        where: {
          id: payment.orderId,
          status: 'PENDING',
          OR: [{ expiresAt: null }, { expiresAt: { lte: now } }],
        },
        data: { status: 'EXPIRED' },
      });
      if (orderResult.count !== 1) return false;

      const subscriptionIds = orderSubscriptionIds(payment.order);
      if (subscriptionIds.length > 0) {
        await tx.subscription.updateMany({
          where: { id: { in: subscriptionIds }, status: 'INCOMPLETE' },
          data: { status: 'EXPIRED' },
        });
      }
      return true;
    });

    if (changed) {
      expired++;
      await publishOrderUpdate(payment.order.orderId, 'EXPIRED');
    }
  }

  const abandonedOrders = Date.now() - startedAt < MAX_RUNTIME_MS
    ? await prisma.order.findMany({
        where: {
          status: 'PENDING',
          expiresAt: { lt: now },
          payments: { none: { status: 'PENDING' } },
        },
        select: {
          id: true,
          orderId: true,
          subscriptionId: true,
          items: { select: { subscriptionId: true } },
        },
        orderBy: { expiresAt: 'asc' },
        take: BATCH_SIZE,
      })
    : [];

  for (const order of abandonedOrders) {
    if (Date.now() - startedAt >= MAX_RUNTIME_MS) break;
    const changed = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${order.id} FOR UPDATE`;

      const livePending = await tx.payment.count({
        where: { orderId: order.id, status: 'PENDING' },
      });
      if (livePending > 0) return false;

      const orderResult = await tx.order.updateMany({
        where: { id: order.id, status: 'PENDING', expiresAt: { lt: now } },
        data: { status: 'EXPIRED' },
      });
      if (orderResult.count !== 1) return false;

      const subscriptionIds = orderSubscriptionIds(order);
      if (subscriptionIds.length > 0) {
        await tx.subscription.updateMany({
          where: { id: { in: subscriptionIds }, status: 'INCOMPLETE' },
          data: { status: 'EXPIRED' },
        });
      }
      return true;
    });

    if (changed) {
      expired++;
      await publishOrderUpdate(order.orderId, 'EXPIRED');
    }
  }

  const scanned = expiredPayments.length + abandonedOrders.length;
  console.info('[cron] expire-orders completed', { scanned, expired });
  return NextResponse.json({ scanned, expired });
}
