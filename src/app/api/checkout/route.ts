import { getCheckoutPlan } from '@/data/commerce-plans';
import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import {
  createQrisPaymentRequest,
  extractQrString,
  extractExpiresAt,
} from '@/lib/xendit';
import { checkRateLimitDistributed, getClientIP, securityHeaders } from '@/lib/security';

const CHECKOUT_RATE_LIMIT = { windowMs: 60 * 1000, maxRequests: 5 };
const MAX_QRIS_AMOUNT_IDR = 10_000_000;

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json(
      { error: 'Silakan masuk sebelum membuat pesanan.', code: 'AUTH_REQUIRED' },
      { status: 401, headers: securityHeaders }
    );
  }

  const clientIP = getClientIP(request);
  const rateLimit = await checkRateLimitDistributed(`checkout:${clientIP}`, CHECKOUT_RATE_LIMIT);
  if (!rateLimit.success) {
    return NextResponse.json(
      { error: 'Terlalu banyak permintaan checkout. Coba lagi nanti.' },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((rateLimit.resetTime - Date.now()) / 1000).toString(),
          ...securityHeaders,
        },
      }
    );
  }

  let body: { productSlug?: unknown; planCode?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body permintaan tidak valid.' }, { status: 400, headers: securityHeaders });
  }

  const productSlug = typeof body.productSlug === 'string' ? body.productSlug.trim() : '';
  const planCode = typeof body.planCode === 'string' ? body.planCode.trim() : '';
  if (!productSlug || productSlug.length > 100 || !planCode || planCode.length > 100) {
    return NextResponse.json({ error: 'Produk atau paket tidak valid.' }, { status: 400, headers: securityHeaders });
  }

  if (!getCheckoutPlan(productSlug, planCode)) {
    return NextResponse.json({ error: 'Paket ini belum tersedia untuk pembayaran online.' }, { status: 404, headers: securityHeaders });
  }

  try {
    const offer = await prisma.productPlan.findFirst({
      where: {
        code: planCode,
        active: true,
        product: { slug: productSlug, active: true },
      },
      include: { product: true },
    });

    if (!offer) {
      return NextResponse.json(
        { error: 'Paket ini belum tersedia untuk pembayaran online.' },
        { status: 404, headers: securityHeaders }
      );
    }
    if (offer.currency !== 'IDR' || offer.priceIdr <= 0) {
      console.error('[checkout] invalid plan configuration', { planId: offer.id });
      return NextResponse.json({ error: 'Konfigurasi harga paket tidak valid.' }, { status: 409, headers: securityHeaders });
    }
    if (offer.priceIdr > MAX_QRIS_AMOUNT_IDR) {
      return NextResponse.json(
        { error: 'Nominal paket melebihi batas transaksi QRIS. Hubungi tim penjualan untuk metode pembayaran lain.' },
        { status: 422, headers: securityHeaders }
      );
    }
    if (offer.purchaseType === 'SUBSCRIPTION' && (!offer.intervalUnit || !offer.intervalCount || offer.intervalCount < 1)) {
      console.error('[checkout] subscription plan has no valid billing interval', { planId: offer.id });
      return NextResponse.json({ error: 'Jadwal penagihan paket belum dikonfigurasi.' }, { status: 409, headers: securityHeaders });
    }

    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user || user.email !== session.user.email) {
      return NextResponse.json({ error: 'Akun pengguna tidak dapat diverifikasi.' }, { status: 401, headers: securityHeaders });
    }

    const orderId = `SYD-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;
    const { order, payment } = await prisma.$transaction(async (tx) => {
      const subscription = offer.purchaseType === 'SUBSCRIPTION'
        ? await tx.subscription.create({
            data: {
              userId: user.id,
              productId: offer.productId,
              planId: offer.id,
              status: 'INCOMPLETE',
            },
          })
        : null;

      const createdOrder = await tx.order.create({
        data: {
          orderId,
          userId: user.id,
          productId: offer.productId,
          planId: offer.id,
          subscriptionId: subscription?.id,
          planNameSnapshot: offer.name,
          purchaseTypeSnapshot: offer.purchaseType,
          amount: offer.priceIdr,
          status: 'PENDING',
        },
      });

      const createdPayment = await tx.payment.create({
        data: {
          orderId: createdOrder.id,
          amount: offer.priceIdr,
          currency: offer.currency,
          provider: 'XENDIT',
          channel: 'QRIS',
          status: 'PENDING',
        },
      });

      return { order: createdOrder, payment: createdPayment };
    });

    try {
      const providerResult = await createQrisPaymentRequest({
        orderId,
        amount: offer.priceIdr,
        email: user.email,
        name: user.name ?? 'Customer',
      });

      const qrString = extractQrString(providerResult);
      const expiresAt = extractExpiresAt(providerResult);
      if (
        !qrString ||
        !expiresAt ||
        !providerResult.payment_request_id ||
        providerResult.reference_id !== orderId ||
        providerResult.channel_code !== 'QRIS' ||
        providerResult.currency !== offer.currency ||
        Number(providerResult.request_amount) !== offer.priceIdr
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
          orderId,
          productName: offer.product.name,
          planName: offer.name,
          amount: offer.priceIdr,
          purchaseType: offer.purchaseType,
          qrString,
          expiresAt: expiresAt.toISOString(),
        },
        { headers: { ...securityHeaders, 'Cache-Control': 'no-store' } }
      );
    } catch (error) {
      console.error('[checkout] Xendit QRIS creation failed', {
        orderId,
        paymentId: payment.id,
        error: error instanceof Error ? error.message : String(error),
      });

      await prisma.$transaction(async (tx) => {
        await tx.payment.update({ where: { id: payment.id }, data: { status: 'FAILED' } });
        await tx.order.update({ where: { id: order.id }, data: { status: 'FAILED' } });
        if (order.subscriptionId) {
          await tx.subscription.update({ where: { id: order.subscriptionId }, data: { status: 'EXPIRED' } });
        }
      });

      return NextResponse.json(
        { error: 'QRIS tidak berhasil dibuat. Pesanan belum dibayar; silakan coba lagi.' },
        { status: 502, headers: securityHeaders }
      );
    }
  } catch (error) {
    console.error('[checkout] order processing failed', error);
    return NextResponse.json(
      { error: 'Pesanan tidak dapat diproses saat ini. Tidak ada pembayaran yang dikonfirmasi.' },
      { status: 500, headers: securityHeaders }
    );
  }
}
