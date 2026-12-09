import { getCheckoutPlan } from '@/data/commerce-plans';
import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { checkRateLimitDistributed, securityHeaders } from '@/lib/security';
import { rejectCrossOriginMutation } from '@/lib/request-origin';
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
    if (
      typeof quantity !== 'number' ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_LINE_QUANTITY
    ) {
      return null;
    }
    const key = cartKey({ productSlug: slug, planCode: code });
    if (seen.has(key)) return null;
    seen.add(key);
    items.push({ productSlug: slug, planCode: code, quantity });
  }
  return items;
}

type PlanOffer = Awaited<ReturnType<typeof prisma.productPlan.findMany>>[number] & {
  product: { name: string; slug: string };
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
  const offers = await prisma.productPlan.findMany({
    where: {
      active: true,
      product: { active: true },
      OR: requested.map((item) => ({
        code: item.planCode,
        product: { slug: item.productSlug, active: true },
      })),
    },
    include: { product: true },
  });
  const offerByKey = new Map(
    offers.map((offer) => [
      cartKey({ productSlug: offer.product.slug, planCode: offer.code }),
      offer,
    ])
  );

  const lines: ResolvedLine[] = [];
  for (const item of requested) {
    const offer = offerByKey.get(cartKey(item));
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
    lines.map((line) => ({
      productSlug: line.item.productSlug,
      planCode: line.offer.code,
      lineAmount: line.amount,
    }))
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
  const originError = rejectCrossOriginMutation(request, { requireJson: true });
  if (originError) return originError;

  const session = await auth();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json(
      { error: 'Silakan masuk sebelum membuat pesanan.', code: 'AUTH_REQUIRED' },
      { status: 401, headers: securityHeaders }
    );
  }

  const rateLimit = await checkRateLimitDistributed(
    `checkout:user:${session.user.id}`,
    CHECKOUT_RATE_LIMIT
  );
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
    if (!user || user.email.trim().toLowerCase() !== session.user.email.trim().toLowerCase()) {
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
          expiresAt: new Date(Date.now() + 24 * 60 * 60_000),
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
