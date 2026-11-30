import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { createQrisPaymentRequest, extractQrString, extractExpiresAt } from '@/lib/xendit';
import { checkRateLimitDistributed, getClientIP, securityHeaders } from '@/lib/security';
import { isLivePayment, isStalePayment } from '@/lib/payments';

const PAY_RATE_LIMIT = { windowMs: 60 * 1000, maxRequests: 10 };

/**
 * Claims the single payment attempt this order is allowed to have in flight.
 *
 * The order row is locked for the whole read-decide-write, so two concurrent
 * clicks cannot both decide the order has no live QR and each create a charge.
 * The provider call happens after the lock is released; the claimed row's id is
 * the idempotency key, so a retry of the same attempt cannot charge twice.
 */
async function claimPayment(orderDbId: string) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${orderDbId} FOR UPDATE`;

    const current = await tx.order.findUnique({
      where: { id: orderDbId },
      include: { payments: { orderBy: { createdAt: 'desc' } } },
    });
    if (!current) return { kind: 'missing' as const };
    if (current.status === 'PAID') return { kind: 'paid' as const };
    if (current.status !== 'PENDING') return { kind: 'inactive' as const };

    const now = new Date();
    const live = current.payments.find((payment) => isLivePayment(payment, now));
    if (live) return { kind: 'live' as const, payment: live };

    // A previous attempt that ran out of time must not be reused.
    const staleIds = current.payments
      .filter((payment) => isStalePayment(payment, now))
      .map((payment) => payment.id);
    if (staleIds.length > 0) {
      await tx.payment.updateMany({
        where: { id: { in: staleIds }, status: 'PENDING' },
        data: { status: 'EXPIRED' },
      });
    }

    const reusable = current.payments.find(
      (payment) =>
        payment.status === 'PENDING' && !payment.providerRequestId && !staleIds.includes(payment.id)
    );
    const payment = reusable ?? (await tx.payment.create({
      data: {
        orderId: current.id,
        amount: current.amount,
        currency: 'IDR',
        provider: 'XENDIT',
        channel: 'QRIS',
        status: 'PENDING',
      },
    }));

    return { kind: 'claimed' as const, payment };
  });
}

/**
 * Creates the QRIS payment request for an existing PENDING order.
 *
 * Called when the customer picks QRIS on the checkout page, so the QR only
 * exists after a method is chosen. Repeating the call returns the same live
 * QR instead of creating a second charge.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: securityHeaders });
  }

  const clientIP = getClientIP(request);
  const rateLimit = await checkRateLimitDistributed(`pay:${clientIP}`, PAY_RATE_LIMIT);
  if (!rateLimit.success) {
    return NextResponse.json(
      { error: 'Terlalu banyak permintaan pembayaran. Coba lagi nanti.' },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((rateLimit.resetTime - Date.now()) / 1000).toString(),
          ...securityHeaders,
        },
      }
    );
  }

  const { orderId } = await params;
  const order = await prisma.order.findUnique({
    where: { orderId },
    include: { user: true },
  });

  if (!order || order.userId !== session.user.id) {
    return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404, headers: securityHeaders });
  }

  const claim = await claimPayment(order.id);
  if (claim.kind === 'missing') {
    return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404, headers: securityHeaders });
  }
  if (claim.kind === 'paid') {
    return NextResponse.json({ error: 'Pesanan ini sudah dibayar.' }, { status: 409, headers: securityHeaders });
  }
  if (claim.kind === 'inactive') {
    return NextResponse.json(
      { error: 'Pesanan ini sudah tidak aktif. Buat pesanan baru untuk melanjutkan.' },
      { status: 409, headers: securityHeaders }
    );
  }
  if (claim.kind === 'live') {
    return NextResponse.json(
      {
        orderId: order.orderId,
        amount: claim.payment.amount,
        qrString: claim.payment.qrString,
        expiresAt: claim.payment.expiresAt!.toISOString(),
        reused: true,
      },
      { headers: { ...securityHeaders, 'Cache-Control': 'no-store' } }
    );
  }

  const payment = claim.payment;
  try {
    const providerResult = await createQrisPaymentRequest({
      orderId: order.orderId,
      amount: order.amount,
      email: order.user.email,
      name: order.user.name ?? 'Customer',
      idempotencyKey: payment.id,
    });

    const qrString = extractQrString(providerResult);
    const expiresAt = extractExpiresAt(providerResult);
    if (
      !qrString ||
      !expiresAt ||
      !providerResult.payment_request_id ||
      providerResult.reference_id !== order.orderId ||
      providerResult.channel_code !== 'QRIS' ||
      providerResult.currency !== 'IDR' ||
      Number(providerResult.request_amount) !== order.amount
    ) {
      throw new Error('Xendit returned an incomplete or mismatched QRIS payment request');
    }

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        providerPaymentId: providerResult.payment_id ?? null,
        providerRequestId: providerResult.payment_request_id,
        qrString,
        expiresAt,
      },
    });

    return NextResponse.json(
      {
        orderId: order.orderId,
        amount: order.amount,
        qrString,
        expiresAt: expiresAt.toISOString(),
        reused: false,
      },
      { headers: { ...securityHeaders, 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[payments] Xendit QRIS creation failed', {
      orderId: order.orderId,
      paymentId: payment.id,
      error: error instanceof Error ? error.message : String(error),
    });

    // The order stays PENDING so the customer can retry; only this attempt fails.
    // Guarded so a concurrent success on the same row is never downgraded.
    await prisma.payment.updateMany({
      where: { id: payment.id, status: 'PENDING', providerRequestId: null },
      data: { status: 'FAILED' },
    });

    return NextResponse.json(
      { error: 'QRIS tidak berhasil dibuat. Pesanan belum dibayar; silakan coba lagi.' },
      { status: 502, headers: securityHeaders }
    );
  }
}
