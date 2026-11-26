import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin';
import { resetEmailLogForRetry, retryEmailLog } from '@/lib/mailer';

/**
 * Admin: resend a receipt email (issue #07).
 *
 * `POST /api/admin/emails/[id]/resend`
 *
 * Resets the retry counter and immediately attempts delivery, so an operator
 * does not have to wait for the next cron tick. Only users with an admin role
 * or an address in the bootstrap `ADMIN_EMAILS` allowlist may call this.
 *
 * Query params:
 *   ?resetOnly=true  reset the row without sending (the cron will pick it up)
 */

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { id } = await params;

  const log = await prisma.emailLog.findUnique({
    where: { id },
    select: { id: true, status: true, attempts: true, orderId: true, to: true },
  });

  if (!log) {
    return NextResponse.json({ error: 'Email log tidak ditemukan' }, { status: 404 });
  }

  const resetOnly = request.nextUrl.searchParams.get('resetOnly') === 'true';

  try {
    if (!await resetEmailLogForRetry(log.id)) {
      return NextResponse.json({ error: 'Email delivery is in progress.' }, { status: 409 });
    }

    if (resetOnly) {
      return NextResponse.json({
        ok: true,
        emailLogId: log.id,
        status: 'PENDING',
        message: 'Direset. Cron akan mengirim ulang pada tick berikutnya.',
      });
    }

    const status = await retryEmailLog(log.id);

    return NextResponse.json({
      ok: status === 'SENT',
      emailLogId: log.id,
      status,
      previousStatus: log.status,
      to: log.to,
    });
  } catch (error) {
    console.error('[admin] resend email failed', {
      emailLogId: log.id,
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json({ error: 'Gagal mengirim ulang email' }, { status: 500 });
  }
}
