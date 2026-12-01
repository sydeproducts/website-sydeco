import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';
import { secureCompare } from '@/lib/security';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const expected = env.CRON_SECRET;
  const authorization = request.headers.get('authorization') ?? '';
  const supplied = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!expected || !secureCompare(supplied, expected)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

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
