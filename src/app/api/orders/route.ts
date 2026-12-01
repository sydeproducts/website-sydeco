import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { securityHeaders } from '@/lib/security';

/**
 * Returns the current user's order history.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: securityHeaders }
    );
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: {
      orderId: true,
      amount: true,
      status: true,
      paidAt: true,
      createdAt: true,
      product: { select: { name: true, slug: true } },
    },
  });

  return NextResponse.json({ orders }, { headers: securityHeaders });
}
