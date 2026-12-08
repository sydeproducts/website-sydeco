import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isCronAuthorized, unauthorizedCronResponse } from '@/lib/cron-auth';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  if (!isCronAuthorized(request)) return unauthorizedCronResponse();

  const cutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const result = await prisma.webhookEvent.deleteMany({
    where: {
      createdAt: { lt: cutoff },
      processedAt: { not: null },
      processingError: null,
      payment: {
        is: {
          order: { is: { status: { in: ['PAID', 'FAILED', 'EXPIRED', 'REFUNDED'] } } },
        },
      },
    },
  });

  console.info('[cron] prune-webhooks completed', { deleted: result.count });
  return NextResponse.json({ deleted: result.count });
}
