import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';
import { retryEmailLog, MAX_EMAIL_ATTEMPTS } from '@/lib/mailer';
import { secureCompare } from '@/lib/security';

/**
 * Cron: retry failed receipt emails (issue #07).
 *
 * Picks up `EmailLog` rows that are PENDING and whose `nextRetryAt` has
 * passed, then attempts delivery again. Backoff and the attempt cap are
 * handled inside `retryEmailLog`, so this route only selects work.
 *
 * Auth: `Authorization: Bearer $CRON_SECRET`. Vercel Cron sends this header
 * automatically when `CRON_SECRET` is configured.
 *
 * Schedule: every 5 minutes (see `vercel.json`).
 */

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Cap per run so a large backlog cannot exceed the function timeout. */
const BATCH_SIZE = 50;

function isAuthorized(request: NextRequest): boolean {
  const expected = env.CRON_SECRET;
  if (!expected) return false;

  const header = request.headers.get('authorization') ?? '';
  const prefix = 'Bearer ';
  if (!header.startsWith(prefix)) return false;

  return secureCompare(header.slice(prefix.length), expected);
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();

  const due = await prisma.emailLog.findMany({
    where: {
      status: 'PENDING',
      nextRetryAt: { lte: now },
      attempts: { lt: MAX_EMAIL_ATTEMPTS },
    },
    select: { id: true },
    orderBy: { nextRetryAt: 'asc' },
    take: BATCH_SIZE,
  });

  if (due.length === 0) {
    return NextResponse.json({ processed: 0, sent: 0, pending: 0, failed: 0 });
  }

  let sent = 0;
  let pending = 0;
  let failed = 0;

  for (const row of due) {
    try {
      const status = await retryEmailLog(row.id);
      if (status === 'SENT') sent++;
      else if (status === 'FAILED') failed++;
      else pending++;
    } catch (error) {
      // A single bad row must not abort the batch.
      console.error('[cron] retry-emails row failed', {
        emailLogId: row.id,
        error: error instanceof Error ? error.message : String(error),
      });
      failed++;
    }
  }

  console.log('[cron] retry-emails', { processed: due.length, sent, pending, failed });

  return NextResponse.json({ processed: due.length, sent, pending, failed });
}
