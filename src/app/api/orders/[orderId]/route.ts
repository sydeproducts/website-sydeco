import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { securityHeaders } from '@/lib/security';

const noStoreHeaders = { ...securityHeaders, 'Cache-Control': 'no-store' };

/**
 * Returns the status of a single order.
 * Only the owner of the order may read it.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: noStoreHeaders }
    );
  }

  const { orderId } = await params;

  const order = await prisma.order.findUnique({
    where: { orderId },
    select: {
      orderId: true,
      userId: true,
      amount: true,
      status: true,
      paidAt: true,
      payments: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        select: { expiresAt: true, status: true },
      },
      product: { select: { name: true, slug: true } },
      items: {
        select: {
          productNameSnapshot: true,
          planNameSnapshot: true,
          quantity: true,
          lineAmount: true,
        },
      },
    },
  });

  if (!order || order.userId !== session.user.id) {
    return NextResponse.json(
      { error: 'Order not found' },
      { status: 404, headers: noStoreHeaders }
    );
  }

  return NextResponse.json(
    {
      orderId: order.orderId,
      amount: order.amount,
      status: order.status,
      paidAt: order.paidAt,
      expiresAt: order.payments[0]?.expiresAt ?? null,
      paymentStatus: order.payments[0]?.status ?? null,
      product: order.product,
      items: order.items,
    },
    { headers: noStoreHeaders }
  );
}
