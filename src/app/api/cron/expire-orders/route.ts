import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';
import { secureCompare } from '@/lib/security';
import { publishOrderUpdate } from '@/lib/order-events';
import { orderSubscriptionIds } from '@/lib/order-subscriptions';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BATCH_SIZE = 500;

export async function GET(request: NextRequest) {
  const expected = env.CRON_SECRET;
  const authorization = request.headers.get('authorization') ?? '';
  const supplied = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!expected || !secureCompare(supplied, expected)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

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
      order: { select: { orderId: true, subscriptionId: true, items: { select: { subscriptionId: true } } } },
    },
    orderBy: { expiresAt: 'asc' },
    take: BATCH_SIZE,
  });

  let expired = 0;
  for (const payment of expiredPayments) {
    const changed = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${payment.orderId} FOR UPDATE`;

      const paymentResult = await tx.payment.updateMany({
        where: { id: payment.id, status: 'PENDING', expiresAt: { lt: now } },
        data: { status: 'EXPIRED' },
      });
      if (paymentResult.count !== 1) return false;

      // Keep the order PENDING if a newer payment attempt (e.g. method switch or retry) is still active.
      const otherPending = await tx.payment.count({
        where: { orderId: payment.orderId, id: { not: payment.id }, status: 'PENDING' },
      });
      if (otherPending > 0) return false;

      const orderResult = await tx.order.updateMany({
        where: { id: payment.orderId, status: 'PENDING' },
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

  console.info('[cron] expire-orders completed', { scanned: expiredPayments.length, expired });
  return NextResponse.json({ scanned: expiredPayments.length, expired });
}
