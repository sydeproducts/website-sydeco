import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin';
import { createRefund, XenditRefundRejectedError, type XenditRefund, type XenditRefundReason } from '@/lib/xendit';
import { sendRefundNotice } from '@/lib/mailer';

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
    return { status: current.refundStatus, refundId: current.refundRef, sendNotice: false } as const;
  }
  return null;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const admin = await getAdminSession();
  if (!admin) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (admin.role !== 'ADMIN' && admin.role !== 'FINANCE') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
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
    include: { user: true, product: true, payments: { where: { status: 'SUCCEEDED' }, orderBy: { paidAt: 'desc' }, take: 1 } },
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
  const claimed = await prisma.order.updateMany({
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
  if (claimed.count !== 1) {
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
      if (status === 'SUCCEEDED') {
        await tx.payment.update({ where: { id: payment.id }, data: { status: 'REFUNDED' } });
        await tx.entitlement.updateMany({
          where: { orderId: order.id, status: 'ACTIVE' },
          data: { status: 'REVOKED', revokedAt: new Date() },
        });
        const refundSubscriptionIds = [
          ...(order.subscriptionId ? [order.subscriptionId] : []),
          ...(await tx.orderItem.findMany({
            where: { orderId: order.id, subscriptionId: { not: null } },
            select: { subscriptionId: true },
          })).flatMap((item) => (item.subscriptionId ? [item.subscriptionId] : [])),
        ];
        if (refundSubscriptionIds.length > 0) {
          await tx.subscription.updateMany({
            where: { id: { in: refundSubscriptionIds }, status: { in: ['ACTIVE', 'PAST_DUE'] } },
            data: { status: 'CANCELED', canceledAt: new Date(), cancelAtPeriodEnd: false },
          });
        }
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
      return { status, refundId, sendNotice: status === 'SUCCEEDED' };
    });
  } catch (error) {
    console.error('[admin/refund] Could not record refund result', { orderId, referenceId, status, error });
    return NextResponse.json(
      { error: 'Could not record the provider response. Reconcile this attempt before retrying.', code: 'REFUND_RECONCILIATION_REQUIRED' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  if (!result) return NextResponse.json({ error: 'This refund attempt was superseded.' }, { status: 409 });
  if (result.sendNotice) {
    try {
      await sendRefundNotice({
        orderId: order.orderId,
        to: order.user.email,
        name: order.user.name ?? 'Customer',
        productName: order.planNameSnapshot ?? order.product.name,
        amount: order.amount,
        reason,
      });
    } catch (error) {
      console.error('[admin/refund] Refund succeeded but its notice could not be recorded', { orderId, error });
    }
  }
  return refundResponse(result.status, result.refundId);
}
