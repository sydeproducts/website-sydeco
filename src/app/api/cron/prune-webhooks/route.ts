import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isCronAuthorized, unauthorizedCronResponse } from '@/lib/cron-auth';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const BATCH_SIZE = 2000;

export async function GET(request: NextRequest) {
  if (!isCronAuthorized(request)) return unauthorizedCronResponse();

  const cutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const candidates = await prisma.webhookEvent.findMany({
    where: {
      createdAt: { lt: cutoff },
      processedAt: { not: null },
      processingError: null,
      OR: [
        { paymentId: null },
        {
          payment: {
            is: {
              order: { is: { status: { in: ['PAID', 'FAILED', 'EXPIRED', 'REFUNDED'] } } },
            },
          },
        },
      ],
    },
    select: { id: true },
    orderBy: { createdAt: 'asc' },
    take: BATCH_SIZE,
  });

  if (candidates.length === 0) {
    console.info('[cron] prune-webhooks completed', { deleted: 0 });
    return NextResponse.json({ deleted: 0 });
  }

  const result = await prisma.webhookEvent.deleteMany({
    where: { id: { in: candidates.map((row) => row.id) } },
  });

  console.info('[cron] prune-webhooks completed', { deleted: result.count });
  return NextResponse.json({ deleted: result.count });
}
