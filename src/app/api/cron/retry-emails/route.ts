import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isCronAuthorized, unauthorizedCronResponse } from '@/lib/cron-auth';
import { retryEmailLog, MAX_EMAIL_ATTEMPTS } from '@/lib/mailer';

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

/** Cap per run and wall-clock budget so a large backlog cannot exceed the function timeout. */
const BATCH_SIZE = 15;
const MAX_RUNTIME_MS = 20_000;

export async function GET(request: NextRequest) {
  if (!isCronAuthorized(request)) return unauthorizedCronResponse();

  const startedAt = Date.now();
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
    if (Date.now() - startedAt >= MAX_RUNTIME_MS) break;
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

  const processed = sent + pending + failed;
  console.log('[cron] retry-emails', { processed, sent, pending, failed });

  return NextResponse.json({ processed, sent, pending, failed });
}
