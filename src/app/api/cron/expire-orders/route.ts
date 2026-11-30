import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';
import { secureCompare } from '@/lib/security';
import { publishOrderUpdate } from '@/lib/order-events';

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
    select: { id: true, orderId: true, order: { select: { orderId: true, subscriptionId: true } } },
    orderBy: { expiresAt: 'asc' },
    take: BATCH_SIZE,
  });

  let expired = 0;
  for (const payment of expiredPayments) {
    let changed = false;
    try {
      changed = await prisma.$transaction(async (tx) => {
        const orderResult = await tx.order.updateMany({
          where: { id: payment.orderId, status: 'PENDING' },
          data: { status: 'EXPIRED' },
        });
        if (orderResult.count !== 1) return false;

        const paymentResult = await tx.payment.updateMany({
          where: { id: payment.id, status: 'PENDING', expiresAt: { lt: now } },
          data: { status: 'EXPIRED' },
        });
        if (paymentResult.count !== 1) throw new Error('ORDER_EXPIRY_RACE');

        if (payment.order.subscriptionId) {
          await tx.subscription.updateMany({
            where: { id: payment.order.subscriptionId, status: 'INCOMPLETE' },
            data: { status: 'EXPIRED' },
          });
        }
        const itemSubscriptions = await tx.orderItem.findMany({
          where: { orderId: payment.orderId, subscriptionId: { not: null } },
          select: { subscriptionId: true },
        });
        const itemSubscriptionIds = itemSubscriptions.flatMap((item) => (item.subscriptionId ? [item.subscriptionId] : []));
        if (itemSubscriptionIds.length > 0) {
          await tx.subscription.updateMany({
            where: { id: { in: itemSubscriptionIds }, status: 'INCOMPLETE' },
            data: { status: 'EXPIRED' },
          });
        }
        return true;
      });
    } catch (error) {
      if (!(error instanceof Error) || error.message !== 'ORDER_EXPIRY_RACE') throw error;
    }

    if (changed) {
      expired++;
      await publishOrderUpdate(payment.order.orderId, 'EXPIRED');
    }
  }

  console.info('[cron] expire-orders completed', { scanned: expiredPayments.length, expired });
  return NextResponse.json({ scanned: expiredPayments.length, expired });
}
