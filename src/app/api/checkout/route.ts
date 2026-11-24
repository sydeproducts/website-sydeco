import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import {
  createQrisPaymentRequest,
  extractQrString,
  extractExpiresAt,
} from '@/lib/xendit';
import { checkRateLimit, getClientIP, securityHeaders } from '@/lib/security';

const CHECKOUT_RATE_LIMIT = {
  windowMs: 60 * 1000,
  maxRequests: 5,
};

export async function POST(request: NextRequest) {
  // 1) Must be logged in
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json(
      { error: 'Unauthorized', code: 'AUTH_REQUIRED' },
      { status: 401, headers: securityHeaders }
    );
  }

  // 2) Rate limit per IP
  const clientIP = getClientIP(request);
  const rateLimit = await checkRateLimit(`checkout:${clientIP}`, CHECKOUT_RATE_LIMIT);
  if (!rateLimit.success) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': Math.ceil((rateLimit.resetTime - Date.now()) / 1000).toString(),
          ...securityHeaders,
        },
      }
    );
  }

  // 3) Parse body — ONLY the slug is accepted from the client
  let body: { productSlug?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400, headers: securityHeaders }
    );
  }

  const productSlug = typeof body.productSlug === 'string' ? body.productSlug.trim() : '';
  if (!productSlug || productSlug.length > 100) {
    return NextResponse.json(
      { error: 'Invalid product' },
      { status: 400, headers: securityHeaders }
    );
  }

  // 4) Price comes from the DATABASE, never from the request
  const product = await prisma.product.findUnique({ where: { slug: productSlug } });
  if (!product || !product.active || product.priceIdr <= 0) {
    return NextResponse.json(
      { error: 'Product is not available for online purchase' },
      { status: 404, headers: securityHeaders }
    );
  }

  // 5) Resolve the user record (email is the identity from Google)
  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) {
    return NextResponse.json(
      { error: 'User not found', code: 'AUTH_REQUIRED' },
      { status: 401, headers: securityHeaders }
    );
  }

  // 6) Create the order first so we never lose a payment attempt
  const orderId = `SYD-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;

  const order = await prisma.order.create({
    data: {
      orderId,
      userId: user.id,
      productId: product.id,
      amount: product.priceIdr,
      status: 'PENDING',
    },
  });

  // 7) Ask Xendit for a QRIS payment request
  try {
    const paymentRequest = await createQrisPaymentRequest({
      orderId,
      amount: product.priceIdr,
      email: user.email,
      name: user.name ?? 'Customer',
    });

    const qrString = extractQrString(paymentRequest);
    const expiresAt = extractExpiresAt(paymentRequest);

    await prisma.order.update({
      where: { id: order.id },
      data: {
        qrString,
        qrUrl: null, // Xendit returns a raw QR payload, rendered client-side
        gatewayRef: paymentRequest.payment_request_id,
        expiresAt,
      },
    });

    return NextResponse.json(
      {
        orderId,
        productName: product.name,
        amount: product.priceIdr,
        qrString,
        expiresAt: expiresAt ? expiresAt.toISOString() : null,
      },
      { headers: securityHeaders }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[checkout] Xendit error:', message);

    await prisma.order.update({
      where: { id: order.id },
      data: { status: 'FAILED' },
    });

    return NextResponse.json(
      { error: 'Payment gateway is unavailable. Please try again.' },
      { status: 502, headers: securityHeaders }
    );
  }
}
