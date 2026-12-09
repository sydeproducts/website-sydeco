import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminAccess } from '@/lib/admin';
import { resetEmailLogForRetry, retryEmailLog } from '@/lib/mailer';
import { checkRateLimitDistributed } from '@/lib/security';
import { rejectCrossOriginMutation } from '@/lib/request-origin';

/**
 * Admin: resend a receipt email (issue #07).
 *
 * `POST /api/admin/emails/[id]/resend`
 *
 * Resets the retry counter and immediately attempts delivery, so an operator
 * does not have to wait for the next cron tick. Only ADMIN, FINANCE, and
 * SUPPORT roles may call this.
 *
 * Query params:
 *   ?resetOnly=true  reset the row without sending (the cron will pick it up)
 */

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const RESEND_RATE_LIMIT = { maxRequests: 10, windowMs: 60_000 };

function jsonResponse(body: Record<string, unknown>, status = 200, extraHeaders?: HeadersInit) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', ...extraHeaders },
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const originError = rejectCrossOriginMutation(request, { requireJson: true });
  if (originError) return originError;

  const access = await requireAdminAccess(['ADMIN', 'FINANCE', 'SUPPORT']);
  if (!access.ok) {
    return jsonResponse(
      { error: access.status === 401 ? 'Unauthorized' : 'Forbidden' },
      access.status
    );
  }
  const { admin } = access;

  const rateLimit = await checkRateLimitDistributed(`admin-resend:${admin.userId}`, RESEND_RATE_LIMIT);
  if (!rateLimit.success) {
    return jsonResponse(
      { error: 'Too many resend requests. Please try again later.' },
      429,
      {
        'Retry-After': String(Math.max(1, Math.ceil((rateLimit.resetTime - Date.now()) / 1000))),
      }
    );
  }

  const { id } = await params;

  const log = await prisma.emailLog.findUnique({
    where: { id },
    select: { id: true, status: true, attempts: true, orderId: true, to: true },
  });

  if (!log) {
    return jsonResponse({ error: 'Email log tidak ditemukan' }, 404);
  }

  if (log.status === 'SKIPPED') {
    return jsonResponse({ error: 'Skipped emails cannot be resent.' }, 409);
  }

  const resetOnly = request.nextUrl.searchParams.get('resetOnly') === 'true';

  try {
    if (!(await resetEmailLogForRetry(log.id))) {
      return jsonResponse({ error: 'Email delivery is in progress.' }, 409);
    }

    await prisma.auditLog.create({
      data: {
        actorId: admin.userId,
        action: 'EMAIL_RESEND_REQUESTED',
        entityType: 'EmailLog',
        entityId: log.id,
        details: {
          orderId: log.orderId,
          to: log.to,
          previousStatus: log.status,
          resetOnly,
        },
      },
    });

    if (resetOnly) {
      return jsonResponse({
        ok: true,
        emailLogId: log.id,
        status: 'PENDING',
        message: 'Direset. Cron akan mengirim ulang pada tick berikutnya.',
      });
    }

    const status = await retryEmailLog(log.id);

    return jsonResponse({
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
    return jsonResponse({ error: 'Gagal mengirim ulang email' }, 500);
  }
}
