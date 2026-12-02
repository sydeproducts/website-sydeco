import { getCheckoutPlan } from '@/data/commerce-plans';
import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { checkRateLimitDistributed, getClientIP, securityHeaders } from '@/lib/security';
import { MAX_CART_LINES, MAX_LINE_QUANTITY, cartKey } from '@/lib/cart';
import { priceLines } from '@/lib/bundles';

const CHECKOUT_RATE_LIMIT = { windowMs: 60 * 1000, maxRequests: 5 };

interface RequestedItem {
  productSlug: string;
  planCode: string;
  quantity: number;
}

function parseItems(body: unknown): RequestedItem[] | null {
  if (typeof body !== 'object' || body === null) return null;
  const raw = (body as { items?: unknown }).items;
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_CART_LINES) return null;

  const items: RequestedItem[] = [];
  const seen = new Set<string>();
  for (const entry of raw) {
    if (typeof entry !== 'object' || entry === null) return null;
    const { productSlug, planCode, quantity } = entry as Record<string, unknown>;
    if (typeof productSlug !== 'string' || typeof planCode !== 'string') return null;
    const slug = productSlug.trim();
    const code = planCode.trim();
    if (!slug || slug.length > 100 || !code || code.length > 100) return null;
    const qty = typeof quantity === 'number' ? quantity : Number(quantity);
    if (!Number.isSafeInteger(qty) || qty < 1 || qty > MAX_LINE_QUANTITY) return null;
    const key = cartKey({ productSlug: slug, planCode: code });
    if (seen.has(key)) return null;
    seen.add(key);
    items.push({ productSlug: slug, planCode: code, quantity: qty });
  }
  return items;
}

type PlanOffer = NonNullable<Awaited<ReturnType<typeof prisma.productPlan.findFirst>>> & {
  product: { name: string };
};

interface ResolvedLine {
  item: RequestedItem;
  offer: PlanOffer;
  /** What this line is charged, after package pricing. */
  amount: number;
}

/**
 * Resolves every requested line against the database and applies package
 * pricing. Returns a message when a line cannot be sold, so the caller never
 * has to re-check for a missing offer.
 */
async function resolveLines(
  requested: RequestedItem[]
): Promise<{ lines: ResolvedLine[] } | { error: string; status: number }> {
  const offers = await Promise.all(
    requested.map((item) =>
      prisma.productPlan.findFirst({
        where: {
          code: item.planCode,
          active: true,
          product: { slug: item.productSlug, active: true },
        },
        include: { product: true },
      })
    )
  );

  const lines: ResolvedLine[] = [];
  for (const [index, item] of requested.entries()) {
    const offer = offers[index];
    if (!offer) {
      return { error: 'Salah satu paket belum tersedia untuk pembayaran online.', status: 404 };
    }
    if (offer.currency !== 'IDR' || offer.priceIdr <= 0) {
      console.error('[checkout] invalid plan configuration', { planId: offer.id });
      return { error: 'Konfigurasi harga paket tidak valid.', status: 409 };
    }
    if (
      offer.purchaseType === 'SUBSCRIPTION' &&
      (!offer.intervalUnit || !offer.intervalCount || offer.intervalCount < 1)
    ) {
      console.error('[checkout] subscription plan has no valid billing interval', { planId: offer.id });
      return { error: 'Jadwal penagihan paket belum dikonfigurasi.', status: 409 };
    }
    lines.push({ item, offer, amount: offer.priceIdr * item.quantity });
  }

  const prices = priceLines(
    lines.map((line) => ({ productSlug: line.item.productSlug, lineAmount: line.amount }))
  );
  return {
    lines: lines.map((line, index) => ({ ...line, amount: prices[index].amount })),
  };
}

/**
 * Creates a PENDING order from a cart. No provider call happens here: the
 * customer picks a payment method on the checkout page, and
 * POST /api/orders/[orderId]/payments creates the QRIS request on demand.
 */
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body permintaan tidak valid.' }, { status: 400, headers: securityHeaders });
  }

  const requested = parseItems(body);
  if (!requested) {
    return NextResponse.json({ error: 'Daftar produk tidak valid.' }, { status: 400, headers: securityHeaders });
  }

  for (const item of requested) {
    if (!getCheckoutPlan(item.productSlug, item.planCode)) {
      return NextResponse.json(
        { error: 'Salah satu paket belum tersedia untuk pembayaran online.' },
        { status: 404, headers: securityHeaders }
      );
    }
  }

  try {
    const resolved = await resolveLines(requested);
    if ('error' in resolved) {
      return NextResponse.json({ error: resolved.error }, { status: resolved.status, headers: securityHeaders });
    }
    const { lines } = resolved;

    const total = lines.reduce((sum, line) => sum + line.amount, 0);

    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user || user.email !== session.user.email) {
      return NextResponse.json({ error: 'Akun pengguna tidak dapat diverifikasi.' }, { status: 401, headers: securityHeaders });
    }

    const orderId = `SYD-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;
    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderId,
          userId: user.id,
          // Legacy columns keep the first line so older readers still resolve a product.
          productId: lines[0].offer.productId,
          planId: lines[0].offer.id,
          planNameSnapshot: lines[0].offer.name,
          purchaseTypeSnapshot: lines[0].offer.purchaseType,
          amount: total,
          status: 'PENDING',
        },
      });

      for (const { item, offer, amount } of lines) {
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

        await tx.orderItem.create({
          data: {
            orderId: created.id,
            productId: offer.productId,
            planId: offer.id,
            subscriptionId: subscription?.id ?? null,
            productNameSnapshot: offer.product.name,
            planNameSnapshot: offer.name,
            purchaseTypeSnapshot: offer.purchaseType,
            unitAmount: offer.priceIdr,
            quantity: item.quantity,
            lineAmount: amount,
          },
        });
      }

      // The channel is decided when the customer picks a method; this row only
      // reserves the attempt.
      await tx.payment.create({
        data: {
          orderId: created.id,
          amount: total,
          currency: 'IDR',
          provider: 'XENDIT',
          status: 'PENDING',
        },
      });

      return created;
    });

    return NextResponse.json(
      {
        orderId: order.orderId,
        amount: total,
        items: lines.map(({ item, offer, amount }) => ({
          productSlug: item.productSlug,
          productName: offer.product.name,
          planCode: item.planCode,
          planName: offer.name,
          quantity: item.quantity,
          unitAmount: offer.priceIdr,
          lineAmount: amount,
        })),
      },
      { headers: { ...securityHeaders, 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[checkout] order processing failed', error);
    return NextResponse.json(
      { error: 'Pesanan tidak dapat diproses saat ini. Tidak ada pembayaran yang dikonfirmasi.' },
      { status: 500, headers: securityHeaders }
    );
  }
}
