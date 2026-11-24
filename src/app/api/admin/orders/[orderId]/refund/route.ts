import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAdminSession } from '@/lib/admin';
import { createRefund, type XenditRefundReason } from '@/lib/xendit';
import { sendRefundNotice } from '@/lib/mailer';

const REASONS = new Set<XenditRefundReason>([
  'FRAUDULENT',
  'DUPLICATE',
  'REQUESTED_BY_CUSTOMER',
  'CANCELLATION',
  'OTHERS',
]);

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
  const reason = typeof body.reason === 'string' && REASONS.has(body.reason as XenditRefundReason)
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
  if (order.refundStatus || order.refundReference || order.refundRef) {
    return NextResponse.json({ error: 'A refund has already been requested for this order.' }, { status: 409 });
  }

  const payment = order.payments[0];
  if (!payment?.providerPaymentId || payment.provider !== 'XENDIT') {
    return NextResponse.json({ error: 'The successful Xendit payment ID is unavailable; refund was not requested.' }, { status: 409 });
  }

  // Persist a stable unique reference before the external call. If the HTTP
  // result is ambiguous, later clicks cannot create a second refund.
  const referenceId = `refund-${order.orderId}`;
  const claimed = await prisma.order.updateMany({
    where: {
      id: order.id,
      status: 'PAID',
      refundStatus: null,
      refundReference: null,
      refundRef: null,
    },
    data: {
      refundStatus: 'PENDING',
      refundAmount: order.amount,
      refundReason: reason,
      refundReference: referenceId,
    },
  });
  if (claimed.count !== 1) {
    return NextResponse.json({ error: 'A refund request is already in progress.' }, { status: 409 });
  }

  try {
    const refund = await createRefund({
      paymentId: payment.providerPaymentId,
      amount: order.amount,
      reason,
      referenceId,
      orderId: order.orderId,
    });
    let effectiveStatus = refund.status;

    await prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: { id: order.id, refundStatus: 'PENDING', refundReference: referenceId },
        data: {
          refundRef: refund.refund_id,
          refundStatus: refund.status,
          refundFailureCode: refund.failure_code ?? null,
          ...(refund.status === 'SUCCEEDED' ? { status: 'REFUNDED', refundedAt: new Date() } : {}),
        },
      });
      if (updated.count === 1 && refund.status === 'SUCCEEDED') {
        await tx.payment.update({ where: { id: payment.id }, data: { status: 'REFUNDED' } });
        await tx.entitlement.updateMany({
          where: { orderId: order.id, status: 'ACTIVE' },
          data: { status: 'REVOKED', revokedAt: new Date() },
        });
        if (order.subscriptionId) {
          await tx.subscription.updateMany({
            where: { id: order.subscriptionId, status: { in: ['ACTIVE', 'PAST_DUE'] } },
            data: { status: 'CANCELED', canceledAt: new Date(), cancelAtPeriodEnd: false },
          });
        }
      } else if (updated.count === 0) {
        const current = await tx.order.findUnique({
          where: { id: order.id },
          select: { refundRef: true, refundStatus: true },
        });
        if (current?.refundRef !== refund.refund_id || !current.refundStatus) {
          throw new Error('Refund state changed unexpectedly while applying provider response');
        }
        effectiveStatus = current.refundStatus as typeof refund.status;
      }
      await tx.auditLog.create({
        data: {
          actorId: admin.userId,
          action: 'ORDER_REFUND_REQUESTED',
          entityType: 'Order',
          entityId: order.id,
          details: { referenceId, refundId: refund.refund_id, amount: refund.amount, status: effectiveStatus, reason },
        },
      });
    });

    if (effectiveStatus === 'SUCCEEDED') {
      await sendRefundNotice({
        orderId: order.orderId,
        to: order.user.email,
        name: order.user.name ?? 'Customer',
        productName: order.planNameSnapshot ?? order.product.name,
        amount: order.amount,
        reason,
      });
    }

    return NextResponse.json(
      { ok: true, refundId: refund.refund_id, status: effectiveStatus },
      { status: effectiveStatus === 'PENDING' ? 202 : 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    // The provider may have accepted the request before a network error. Keep
    // the order locked in PENDING and require status reconciliation/manual
    // review rather than risking a second refund.
    await prisma.auditLog.create({
      data: {
        actorId: admin.userId,
        action: 'ORDER_REFUND_RESULT_UNKNOWN',
        entityType: 'Order',
        entityId: order.id,
        details: { referenceId, message: error instanceof Error ? error.message : String(error) },
      },
    });
    console.error('[admin/refund] Xendit refund result is unknown; order remains locked', { orderId, error });
    return NextResponse.json(
      { error: 'Refund request result is unknown. Do not retry; check Xendit and the refund webhook.', code: 'REFUND_RESULT_UNKNOWN' },
      { status: 502, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
