import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { createQrisPaymentRequest, extractQrString, extractExpiresAt } from '@/lib/xendit';
import { checkRateLimitDistributed, getClientIP, securityHeaders } from '@/lib/security';

const PAY_RATE_LIMIT = { windowMs: 60 * 1000, maxRequests: 10 };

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
    include: {
      user: true,
      payments: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!order || order.userId !== session.user.id) {
    return NextResponse.json({ error: 'Pesanan tidak ditemukan.' }, { status: 404, headers: securityHeaders });
  }
  if (order.status === 'PAID') {
    return NextResponse.json({ error: 'Pesanan ini sudah dibayar.' }, { status: 409, headers: securityHeaders });
  }
  if (order.status !== 'PENDING') {
    return NextResponse.json(
      { error: 'Pesanan ini sudah tidak aktif. Buat pesanan baru untuk melanjutkan.' },
      { status: 409, headers: securityHeaders }
    );
  }

  const now = new Date();
  const live = order.payments.find(
    (payment) =>
      payment.status === 'PENDING' &&
      payment.providerRequestId &&
      payment.qrString &&
      payment.expiresAt &&
      payment.expiresAt > now
  );
  if (live) {
    return NextResponse.json(
      {
        orderId: order.orderId,
        amount: live.amount,
        qrString: live.qrString,
        expiresAt: live.expiresAt!.toISOString(),
        reused: true,
      },
      { headers: { ...securityHeaders, 'Cache-Control': 'no-store' } }
    );
  }

  // A previous attempt that ran out of time must not be reused.
  const stale = order.payments.filter(
    (payment) => payment.status === 'PENDING' && payment.expiresAt && payment.expiresAt <= now
  );
  if (stale.length > 0) {
    await prisma.payment.updateMany({
      where: { id: { in: stale.map((payment) => payment.id) }, status: 'PENDING' },
      data: { status: 'EXPIRED' },
    });
  }

  const reusable = order.payments.find(
    (payment) => payment.status === 'PENDING' && !payment.providerRequestId && !stale.some((s) => s.id === payment.id)
  );

  const payment = reusable ?? await prisma.payment.create({
    data: {
      orderId: order.id,
      amount: order.amount,
      currency: 'IDR',
      provider: 'XENDIT',
      channel: 'QRIS',
      status: 'PENDING',
    },
  });

  try {
    const providerResult = await createQrisPaymentRequest({
      orderId: order.orderId,
      amount: order.amount,
      email: order.user.email,
      name: order.user.name ?? 'Customer',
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
    await prisma.payment.update({ where: { id: payment.id }, data: { status: 'FAILED' } });

    return NextResponse.json(
      { error: 'QRIS tidak berhasil dibuat. Pesanan belum dibayar; silakan coba lagi.' },
      { status: 502, headers: securityHeaders }
    );
  }
}
