import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminAccess } from '@/lib/admin';
import { createRefund, XenditRefundRejectedError, type XenditRefund, type XenditRefundReason } from '@/lib/xendit';
import { queueRefundNotice, retryEmailLog } from '@/lib/mailer';
import { orderLineSummary } from '@/lib/order-lines';
import { applyRefundSuccess } from '@/lib/order-settlement';
import { publishOrderUpdate } from '@/lib/order-events';
import { rejectCrossOriginMutation } from '@/lib/request-origin';
import { checkRateLimitDistributed } from '@/lib/security';

const REFUND_RATE_LIMIT = { maxRequests: 10, windowMs: 60_000 };

const REASONS = new Set<XenditRefundReason>([
  'FRAUDULENT',
  'DUPLICATE',
  'REQUESTED_BY_CUSTOMER',
  'CANCELLATION',
  'OTHERS',
]);

function refundResponse(status: XenditRefund['status'], refundId: string | null) {
  if (status === 'FAILED') {
    return NextResponse.json(
      { ok: false, error: 'The payment provider rejected this refund.', code: 'REFUND_FAILED', status, refundId },
      { status: 422, headers: { 'Cache-Control': 'no-store' } }
    );
  }
  return NextResponse.json(
    { ok: true, refundId, status },
    { status: status === 'PENDING' ? 202 : 200, headers: { 'Cache-Control': 'no-store' } }
  );
}

const refundFields = { refundReference: true, refundStatus: true, refundRef: true } as const;

function settledRefund(current: { refundReference: string | null; refundStatus: string | null; refundRef: string | null } | null, referenceId: string) {
  if (current?.refundReference === referenceId && (current.refundStatus === 'SUCCEEDED' || current.refundStatus === 'FAILED')) {
    return { status: current.refundStatus, refundId: current.refundRef, noticeId: undefined as string | undefined } as const;
  }
  return null;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const originError = rejectCrossOriginMutation(request, { requireJson: true });
  if (originError) return originError;

  const access = await requireAdminAccess(['ADMIN', 'FINANCE']);
  if (!access.ok) {
    return NextResponse.json(
      { error: access.status === 401 ? 'Unauthorized' : 'Forbidden' },
      { status: access.status, headers: { 'Cache-Control': 'no-store' } }
    );
  }
  const { admin } = access;

  const rateLimit = await checkRateLimitDistributed(`admin-refund:${admin.userId}`, REFUND_RATE_LIMIT);
  if (!rateLimit.success) {
    return NextResponse.json(
      { error: 'Too many refund requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.max(1, Math.ceil((rateLimit.resetTime - Date.now()) / 1000))),
          'Cache-Control': 'no-store',
        },
      }
    );
  }

  let body: { reason?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }
  const reason = typeof body?.reason === 'string' && REASONS.has(body.reason as XenditRefundReason)
    ? (body.reason as XenditRefundReason)
    : null;
  if (!reason) return NextResponse.json({ error: 'Invalid Xendit refund reason.' }, { status: 400 });

  const { orderId } = await params;
  const order = await prisma.order.findUnique({
    where: { orderId },
    include: {
      user: true,
      product: true,
      items: { select: { productNameSnapshot: true, planNameSnapshot: true, quantity: true, subscriptionId: true } },
      payments: { where: { status: 'SUCCEEDED' }, orderBy: { paidAt: 'desc' }, take: 1 },
    },
  });
  if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  if (order.status !== 'PAID') return NextResponse.json({ error: 'Only paid orders can be refunded.' }, { status: 409 });
  const retry = order.refundStatus === 'FAILED';
  if (!retry && (order.refundStatus || order.refundReference || order.refundRef)) {
    return NextResponse.json({ error: 'A refund has already been requested for this order.' }, { status: 409 });
  }

  const payment = order.payments[0];
  if (!payment?.providerPaymentId || payment.provider !== 'XENDIT') {
    return NextResponse.json({ error: 'The successful Xendit payment ID is unavailable; refund was not requested.' }, { status: 409 });
  }

  // Every attempt keeps its own reference so late callbacks cannot finish a later attempt.
  const referenceId = retry ? `refund-${randomUUID()}` : `refund-${order.orderId}`;
  const claimed = await prisma.$transaction(async (tx) => {
    const updated = await tx.order.updateMany({
      where: {
        id: order.id,
        status: 'PAID',
        refundStatus: order.refundStatus,
        refundReference: order.refundReference,
        refundRef: order.refundRef,
      },
      data: {
        refundStatus: 'PENDING',
        refundAmount: order.amount,
        refundReason: reason,
        refundReference: referenceId,
        refundRef: null,
        refundFailureCode: null,
      },
    });
    if (updated.count !== 1) return false;
    await tx.auditLog.create({
      data: {
        actorId: admin.userId,
        action: 'ORDER_REFUND_INITIATED',
        entityType: 'Order',
        entityId: order.id,
        details: { referenceId, amount: order.amount, reason },
      },
    });
    return true;
  });
  if (!claimed) {
    return NextResponse.json({ error: 'A refund request is already in progress.' }, { status: 409 });
  }

  let status: XenditRefund['status'];
  let refundId: string | null = null;
  let failureCode: string | null = null;
  try {
    const refund = await createRefund({
      paymentId: payment.providerPaymentId,
      amount: order.amount,
      reason,
      referenceId,
      orderId: order.orderId,
    });
    status = refund.status;
    refundId = refund.refund_id;
    failureCode = refund.failure_code ?? null;
  } catch (error) {
    if (error instanceof XenditRefundRejectedError) {
      status = 'FAILED';
      failureCode = error.code;
    } else {
      // The webhook may have completed this attempt before the connection failed.
      const settled = settledRefund(await prisma.order.findUnique({ where: { id: order.id }, select: refundFields }), referenceId);
      if (settled) return refundResponse(settled.status, settled.refundId);
      await prisma.auditLog.create({
        data: {
          actorId: admin.userId,
          action: 'ORDER_REFUND_RESULT_UNKNOWN',
          entityType: 'Order',
          entityId: order.id,
          details: { referenceId, message: error instanceof Error ? error.message : String(error) },
        },
      });
      return NextResponse.json(
        { error: 'Refund result is unknown. Check Xendit before retrying.', code: 'REFUND_RESULT_UNKNOWN' },
        { status: 502, headers: { 'Cache-Control': 'no-store' } }
      );
    }
  }

  let result;
  try {
    result = await prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: { id: order.id, refundStatus: 'PENDING', refundReference: referenceId, OR: [{ refundRef: null }, { refundRef: refundId }] },
        data: {
          refundRef: refundId,
          refundStatus: status,
          refundFailureCode: failureCode,
          ...(status === 'SUCCEEDED' ? { status: 'REFUNDED', refundedAt: new Date() } : {}),
        },
      });
      if (updated.count === 0) {
        return settledRefund(await tx.order.findUnique({ where: { id: order.id }, select: refundFields }), referenceId);
      }
      let noticeId: string | undefined;
      if (status === 'SUCCEEDED') {
        await applyRefundSuccess(tx, order, payment.id, refundId);
        noticeId = await queueRefundNotice(tx, order.id, {
          orderId: order.orderId,
          to: order.user.email,
          name: order.user.name ?? 'Customer',
          productName: orderLineSummary(order),
          amount: order.amount,
          reason,
        });
      }
      await tx.auditLog.create({
        data: {
          actorId: admin.userId,
          action: 'ORDER_REFUND_REQUESTED',
          entityType: 'Order',
          entityId: order.id,
          details: { referenceId, refundId, amount: order.amount, status, reason, failureCode },
        },
      });
      return { status, refundId, noticeId };
    });
  } catch (error) {
    console.error('[admin/refund] Could not record refund result', { orderId, referenceId, status, error });
    return NextResponse.json(
      { error: 'Could not record the provider response. Reconcile this attempt before retrying.', code: 'REFUND_RECONCILIATION_REQUIRED' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (!result) return NextResponse.json({ error: 'This refund attempt was superseded.' }, { status: 409 });
  if (result.noticeId) {
    await publishOrderUpdate(order.orderId, 'REFUNDED');
    try {
      await retryEmailLog(result.noticeId);
    } catch (error) {
      console.error('[admin/refund] Refund succeeded but its notice could not be delivered', { orderId, error });
    }
  }
  return refundResponse(result.status, result.refundId);
}
