import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import {
  createPaymentRequest,
  extractExpiresAt,
  extractQrString,
  extractVirtualAccountNumber,
} from '@/lib/xendit';
import { checkRateLimitDistributed, securityHeaders } from '@/lib/security';
import { rejectCrossOriginMutation } from '@/lib/request-origin';
import { isLivePayment, isStalePayment } from '@/lib/payments';
import {
  isVirtualAccountBank,
  qrisAvailable,
  virtualAccountChannel,
} from '@/lib/payment-methods';
import { renderQrDataUrl } from '@/lib/qr';

const PAY_RATE_LIMIT = { windowMs: 60 * 1000, maxRequests: 10 };
const IN_PROGRESS_WINDOW_MS = 30_000;

/** Shown to the payer on the virtual account. Xendit may replace it with the registered name. */
const MERCHANT_DISPLAY_NAME = 'PT Sydeco';

interface RequestedChannel {
  channelCode: string;
  displayName?: string;
}

/**
 * Reads the channel the customer picked. Returns a reason instead of a channel
 * when the request is unusable, so the caller can answer with the right status.
 */
function parseChannel(
  body: unknown,
  amount: number
): { channel: RequestedChannel } | { error: string; status: number } {
  const payload = (body ?? {}) as { method?: unknown; bank?: unknown };

  if (payload.method === 'QRIS') {
    if (!qrisAvailable(amount)) {
      return {
        error: 'QRIS tidak tersedia untuk nominal ini. Pilih transfer bank.',
        status: 422,
      };
    }
    return { channel: { channelCode: 'QRIS' } };
  }

  if (payload.method === 'VIRTUAL_ACCOUNT') {
    if (!isVirtualAccountBank(payload.bank)) {
      return { error: 'Bank tidak dikenali.', status: 400 };
    }
    return {
      channel: {
        channelCode: virtualAccountChannel(payload.bank),
        displayName: MERCHANT_DISPLAY_NAME,
      },
    };
  }

  return { error: 'Metode pembayaran tidak dikenali.', status: 400 };
}

/**
 * Claims the single payment attempt this order is allowed to have in flight.
 *
 * The order row is locked for the whole read-decide-write, so two concurrent
 * clicks cannot both decide the order has no live credential and each create a
 * charge. The provider call happens after the lock is released; the claimed
 * row's id is the idempotency key, so a retry of the same attempt cannot charge
 * twice.
 *
 * Switching method supersedes the attempt in flight: the old credential is
 * expired rather than left payable alongside the new one.
 */
async function claimPayment(orderDbId: string, channelCode: string) {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${orderDbId} FOR UPDATE`;

    const current = await tx.order.findUnique({
      where: { id: orderDbId },
      include: { payments: { orderBy: { createdAt: 'desc' } } },
    });
    if (!current) return { kind: 'missing' as const };
    if (current.status === 'PAID') return { kind: 'paid' as const };
    const now = new Date();
    if (current.status !== 'PENDING') return { kind: 'inactive' as const };
    if (current.expiresAt && current.expiresAt <= now) return { kind: 'inactive' as const };

    const live = current.payments.find((payment) => isLivePayment(payment, now));
    if (live && live.channel === channelCode) return { kind: 'live' as const, payment: live };

    // A previous attempt that ran out of time, or that used another method
    // (even if still unclaimed), must not be reused.
    const retiredIds = current.payments
      .filter(
        (payment) =>
          payment.status === 'PENDING' &&
          (isStalePayment(payment, now) || payment.id === live?.id || payment.channel !== channelCode)
      )
      .map((payment) => payment.id);
    if (retiredIds.length > 0) {
      await tx.payment.updateMany({
        where: { id: { in: retiredIds }, status: 'PENDING' },
        data: { status: 'EXPIRED' },
      });
    }

    const unclaimedSameChannel = current.payments.find(
      (payment) =>
        payment.status === 'PENDING' &&
        !payment.providerRequestId &&
        payment.channel === channelCode &&
        !retiredIds.includes(payment.id)
    );
    if (
      unclaimedSameChannel?.createdAt &&
      now.getTime() - unclaimedSameChannel.createdAt.getTime() < IN_PROGRESS_WINDOW_MS
    ) {
      return { kind: 'in_progress' as const };
    }

    const payment =
      unclaimedSameChannel ??
      (await tx.payment.create({
        data: {
          orderId: current.id,
          amount: current.amount,
          currency: 'IDR',
          provider: 'XENDIT',
          channel: channelCode,
          status: 'PENDING',
        },
      }));

    return { kind: 'claimed' as const, payment };
  });
}

/** The payable credential for a payment row, with rendered QR image data URL when QRIS. */
async function credentialPayload(payment: {
  qrString: string | null;
  virtualAccountNumber: string | null;
}) {
  if (payment.qrString) {
    return {
      qrString: payment.qrString,
      qrDataUrl: await renderQrDataUrl(payment.qrString),
    };
  }
  return { virtualAccountNumber: payment.virtualAccountNumber };
}

/**
 * Creates the payment request for an existing PENDING order.
 *
 * Called when the customer picks a method on the checkout page, so the QR or
 * virtual account only exists after a method is chosen. Repeating the call for
 * the same method returns the same live credential instead of a second charge.
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const originError = rejectCrossOriginMutation(request, { requireJson: true });
  if (originError) return originError;

  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: securityHeaders });
  }

  const rateLimit = await checkRateLimitDistributed(
    `pay:user:${session.user.id}`,
    PAY_RATE_LIMIT
  );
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

  const parsed = parseChannel(await request.json().catch(() => null), order.amount);
  if ('error' in parsed) {
    return NextResponse.json(
      { error: parsed.error },
      { status: parsed.status, headers: securityHeaders }
    );
  }
  const { channelCode, displayName } = parsed.channel;

  const claim = await claimPayment(order.id, channelCode);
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
  if (claim.kind === 'in_progress') {
    return NextResponse.json(
      { error: 'Permintaan pembayaran sedang diproses. Tunggu beberapa saat lalu coba lagi.' },
      { status: 409, headers: securityHeaders }
    );
  }
  if (claim.kind === 'live') {
    return NextResponse.json(
      {
        orderId: order.orderId,
        amount: claim.payment.amount,
        channel: claim.payment.channel,
        ...(await credentialPayload(claim.payment)),
        expiresAt: claim.payment.expiresAt!.toISOString(),
        reused: true,
      },
      { headers: { ...securityHeaders, 'Cache-Control': 'no-store' } }
    );
  }

  const payment = claim.payment;
  try {
    const providerResult = await createPaymentRequest({
      orderId: order.orderId,
      amount: order.amount,
      email: order.user.email,
      name: order.user.name ?? 'Customer',
      idempotencyKey: payment.id,
      channelCode,
      displayName,
    });

    const qrString = extractQrString(providerResult);
    const virtualAccountNumber = extractVirtualAccountNumber(providerResult);
    const expiresAt = extractExpiresAt(providerResult);
    const hasChannelCredential =
      channelCode === 'QRIS' ? Boolean(qrString) : Boolean(virtualAccountNumber);
    if (
      !hasChannelCredential ||
      !expiresAt ||
      !providerResult.payment_request_id ||
      providerResult.reference_id !== order.orderId ||
      providerResult.channel_code !== channelCode ||
      providerResult.currency !== 'IDR' ||
      Number(providerResult.request_amount) !== order.amount
    ) {
      throw new Error(`Xendit returned an incomplete or mismatched ${channelCode} payment request`);
    }

    // Restore PENDING when storing the credential in case an overlapping
    // failed retry on the same unclaimed row happened before Xendit responded,
    // while never overwriting terminal or already-claimed rows.
    const stored = await prisma.payment.updateMany({
      where: {
        id: payment.id,
        status: { in: ['PENDING', 'FAILED'] },
        providerRequestId: null,
      },
      data: {
        status: 'PENDING',
        providerPaymentId: providerResult.payment_id ?? null,
        providerRequestId: providerResult.payment_request_id,
        qrString,
        virtualAccountNumber,
        expiresAt,
      },
    });
    if (stored.count !== 1) {
      const latest = await prisma.payment.findUnique({
        where: { id: payment.id },
        select: { providerRequestId: true },
      });
      if (latest?.providerRequestId !== providerResult.payment_request_id) {
        return NextResponse.json(
          { error: 'Permintaan pembayaran digantikan oleh percobaan lain. Silakan muat ulang.' },
          { status: 409, headers: { ...securityHeaders, 'Cache-Control': 'no-store' } }
        );
      }
    }

    return NextResponse.json(
      {
        orderId: order.orderId,
        amount: order.amount,
        channel: channelCode,
        ...(await credentialPayload({ qrString, virtualAccountNumber })),
        expiresAt: expiresAt.toISOString(),
        reused: false,
      },
      { headers: { ...securityHeaders, 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[payments] Xendit payment creation failed', {
      orderId: order.orderId,
      paymentId: payment.id,
      channel: channelCode,
      error: error instanceof Error ? error.message : String(error),
    });

    // The order stays PENDING so the customer can retry; only this attempt fails.
    // Guarded so a concurrent success on the same row is never downgraded.
    await prisma.payment.updateMany({
      where: { id: payment.id, status: 'PENDING', providerRequestId: null },
      data: { status: 'FAILED' },
    });

    return NextResponse.json(
      { error: 'Pembayaran tidak berhasil dibuat. Pesanan belum dibayar; silakan coba lagi.' },
      { status: 502, headers: securityHeaders }
    );
  }
}
