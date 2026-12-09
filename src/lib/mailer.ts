import 'server-only';
import nodemailer from 'nodemailer';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';
import { formatRupiah } from '@/lib/format';
import { orderLineSummary } from '@/lib/order-lines';

// PENDING jobs use nextRetryAt for both retry scheduling and a finite delivery
// lease. A crashed worker leaves a due job once its lease expires.
export const MAX_EMAIL_ATTEMPTS = 5;
const DELIVERY_LEASE_MS = 10 * 60_000;

let cachedTransporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter {
  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_PORT === 465,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
      disableFileAccess: true,
      disableUrlAccess: true,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return cachedTransporter;
}

export type EmailStatus = 'PENDING' | 'SENT' | 'FAILED' | 'SKIPPED';

export { formatRupiah } from '@/lib/format';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSubject(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Exponential backoff in milliseconds: 2, 4, 8, 16, 32 minutes (capped at 60).
 * `attempts` is the number of attempts already made, so the first retry after
 * a single failure waits 2 minutes.
 */
export function backoffMs(attempts: number): number {
  const minutes = Math.min(2 ** Math.max(attempts, 1), 60);
  return minutes * 60_000;
}

export interface PaymentReceiptInput {
  to: string;
  name: string;
  orderId: string;
  productName: string;
  amount: number;
  paidAt: Date;
}

interface ReceiptContent {
  subject: string;
  html: string;
  text: string;
}

/**
 * Pure rendering step — no I/O. Kept separate so a retry can rebuild the exact
 * same email from the order without creating a second log row.
 */
export function buildReceiptContent(input: PaymentReceiptInput): ReceiptContent {
  const subject = sanitizeSubject(`Pembayaran Berhasil — ${input.productName} (${input.orderId})`);

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;color:#111827">
      <h2 style="color:#088898;border-bottom:2px solid #088898;padding-bottom:10px;margin-bottom:24px">
        Pembayaran Berhasil
      </h2>
      <p>Halo <strong>${escapeHtml(input.name)}</strong>,</p>
      <p>Terima kasih. Pembayaran Anda telah kami terima dan pesanan Anda sedang diproses.</p>

      <table style="width:100%;background:#f8fafc;border-radius:0;border:1px solid #e5e7eb;padding:16px;border-collapse:separate;border-spacing:0 8px">
        <tr>
          <td style="padding:4px 12px;color:#6b7280;font-size:14px">Order ID</td>
          <td style="padding:4px 12px;font-weight:600">${escapeHtml(input.orderId)}</td>
        </tr>
        <tr>
          <td style="padding:4px 12px;color:#6b7280;font-size:14px">Produk</td>
          <td style="padding:4px 12px;font-weight:600">${escapeHtml(input.productName)}</td>
        </tr>
        <tr>
          <td style="padding:4px 12px;color:#6b7280;font-size:14px">Jumlah</td>
          <td style="padding:4px 12px;font-weight:600">${formatRupiah(input.amount)}</td>
        </tr>
        <tr>
          <td style="padding:4px 12px;color:#6b7280;font-size:14px">Waktu</td>
          <td style="padding:4px 12px;font-weight:600">${input.paidAt.toLocaleString('id-ID', {
            timeZone: 'Asia/Jakarta',
            dateStyle: 'long',
            timeStyle: 'short',
          })} WIB</td>
        </tr>
      </table>

      <p style="margin-top:24px">
        Simpan email ini sebagai bukti pembayaran. Jika ada pertanyaan, balas email ini
        atau hubungi <a href="mailto:info@syde.co" style="color:#088898">info@syde.co</a>.
      </p>

      <p style="font-size:13px;color:#6b7280;margin-top:32px;border-top:1px solid #e5e7eb;padding-top:16px">
        Email ini dikirim otomatis oleh sistem PT. Sydeco.
      </p>
    </div>`;

  const text = [
    `Pembayaran Berhasil`,
    ``,
    `Halo ${input.name},`,
    `Terima kasih. Pembayaran Anda telah kami terima.`,
    ``,
    `Order ID : ${input.orderId}`,
    `Produk   : ${input.productName}`,
    `Jumlah   : ${formatRupiah(input.amount)}`,
    `Waktu    : ${input.paidAt.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB`,
    ``,
    `Email ini dikirim otomatis oleh sistem PT. Sydeco.`,
  ].join('\n');

  return { subject, html, text };
}

/**
 * Sends an alert when an email gives up permanently, so a human can resend it
 * manually. Reuses the existing `SECURITY_ALERT_WEBHOOK` channel.
 * Never throws — alerting must not break the caller.
 */
async function notifyPermanentFailure(logId: string, orderId: string, to: string, error: string) {
  const webhook = env.SECURITY_ALERT_WEBHOOK;
  if (!webhook) {
    console.error('[mailer] permanent email failure (no alert webhook configured)', {
      logId,
      orderId,
      to,
      error,
    });
    return;
  }

  try {
    await fetch(webhook, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Security-Alert': 'true',
      },
      body: JSON.stringify({
        type: 'EMAIL_DELIVERY_FAILED',
        severity: 'high',
        application: 'syde.co',
        timestamp: new Date().toISOString(),
        emailLogId: logId,
        orderId,
        to,
        attempts: MAX_EMAIL_ATTEMPTS,
        error,
        hint: `Resend manually: POST /api/admin/emails/${logId}/resend`,
      }),
      signal: AbortSignal.timeout(5_000),
    });
  } catch (alertError) {
    console.error('[mailer] failed to send permanent-failure alert:', toMessage(alertError));
  }
}

async function queueBillingEmail(
  tx: Prisma.TransactionClient,
  orderId: string,
  kind: 'PAYMENT_RECEIPT' | 'REFUND_NOTICE',
  to: string,
  subject: string
): Promise<string> {
  const dedupeKey = kind === 'PAYMENT_RECEIPT' ? `receipt:${orderId}` : `refund:${orderId}`;
  const log = await tx.emailLog.upsert({
    where: { dedupeKey },
    create: {
      orderId,
      kind,
      dedupeKey,
      to,
      subject: sanitizeSubject(subject),
      status: 'PENDING',
      nextRetryAt: new Date(),
    },
    update: {},
    select: { id: true },
  });
  return log.id;
}

export function queuePaymentReceipt(
  tx: Prisma.TransactionClient,
  orderDbId: string,
  input: PaymentReceiptInput
): Promise<string> {
  return queueBillingEmail(tx, orderDbId, 'PAYMENT_RECEIPT', input.to, buildReceiptContent(input).subject);
}

export interface RefundNoticeInput {
  orderId: string;
  to: string;
  name: string;
  productName: string;
  amount: number;
  reason: string;
}

export function buildRefundContent(input: RefundNoticeInput) {
  const subject = sanitizeSubject(`Refund Berhasil — ${input.orderId}`);
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;color:#111827">
      <h2 style="color:#088898;border-bottom:2px solid #088898;padding-bottom:10px;margin-bottom:24px">
        Refund Berhasil
      </h2>
      <p>Halo <strong>${escapeHtml(input.name)}</strong>,</p>
      <p>Refund untuk pesanan <strong>${escapeHtml(input.orderId)}</strong> telah selesai diproses.</p>

      <table style="width:100%;background:#f8fafc;border-radius:0;border:1px solid #e5e7eb;padding:16px;border-collapse:separate;border-spacing:0 8px">
        <tr>
          <td style="padding:4px 12px;color:#6b7280;font-size:14px">Order ID</td>
          <td style="padding:4px 12px;font-weight:600">${escapeHtml(input.orderId)}</td>
        </tr>
        <tr>
          <td style="padding:4px 12px;color:#6b7280;font-size:14px">Produk</td>
          <td style="padding:4px 12px;font-weight:600">${escapeHtml(input.productName)}</td>
        </tr>
        <tr>
          <td style="padding:4px 12px;color:#6b7280;font-size:14px">Jumlah</td>
          <td style="padding:4px 12px;font-weight:600">${formatRupiah(input.amount)}</td>
        </tr>
        <tr>
          <td style="padding:4px 12px;color:#6b7280;font-size:14px">Alasan</td>
          <td style="padding:4px 12px;font-weight:600">${escapeHtml(input.reason)}</td>
        </tr>
      </table>

      <p style="margin-top:24px">Waktu dana masuk ke rekening atau aplikasi pembayaran mengikuti proses bank atau penyedia pembayaran Anda.</p>
      <p>Jika ada pertanyaan, hubungi <a href="mailto:info@syde.co" style="color:#088898">info@syde.co</a>.</p>
      <p style="font-size:13px;color:#6b7280;margin-top:32px;border-top:1px solid #e5e7eb;padding-top:16px">
        Email ini dikirim otomatis oleh sistem PT. Sydeco.
      </p>
    </div>`;
  const text = [
    'Refund Berhasil',
    `Halo ${input.name}, refund untuk pesanan ${input.orderId} telah selesai.`,
    `Produk: ${input.productName}`,
    `Jumlah: ${formatRupiah(input.amount)}`,
    `Alasan: ${input.reason}`,
    'Waktu dana masuk mengikuti proses bank atau penyedia pembayaran Anda.',
  ].join('\n');
  return { subject, html, text };
}

export function queueRefundNotice(
  tx: Prisma.TransactionClient,
  orderDbId: string,
  input: RefundNoticeInput
): Promise<string> {
  return queueBillingEmail(tx, orderDbId, 'REFUND_NOTICE', input.to, buildRefundContent(input).subject);
}

export async function sendRefundNotice(input: RefundNoticeInput): Promise<EmailStatus> {
  const order = await prisma.order.findUnique({ where: { orderId: input.orderId }, select: { id: true } });
  if (!order) throw new Error(`Order ${input.orderId} tidak ditemukan; email refund tidak dikirim`);
  const logId = await queueRefundNotice(prisma, order.id, input);
  return retryEmailLog(logId);
}

export async function retryEmailLog(logId: string): Promise<EmailStatus> {
  const log = await prisma.emailLog.findUnique({
    where: { id: logId },
    include: {
      order: {
        include: {
          user: true,
          product: true,
          items: { select: { productNameSnapshot: true, planNameSnapshot: true, quantity: true } },
        },
      },
    },
  });
  if (!log) throw new Error(`EmailLog ${logId} tidak ditemukan`);
  if (log.status !== 'PENDING') return log.status as EmailStatus;

  const now = new Date();
  if (log.nextRetryAt && log.nextRetryAt > now) return 'PENDING';
  const leaseUntil = new Date(now.getTime() + DELIVERY_LEASE_MS);
  const claim = await prisma.emailLog.updateMany({
    where: { id: log.id, status: 'PENDING', attempts: log.attempts, nextRetryAt: log.nextRetryAt },
    data: { nextRetryAt: leaseUntil, error: null },
  });
  if (claim.count === 0) return 'PENDING';

  const order = log.order;
  const recipient = { name: order.user.name ?? 'Customer', to: log.to, orderId: order.orderId };
  const content = log.kind === 'REFUND_NOTICE'
    ? buildRefundContent({
        ...recipient,
        productName: orderLineSummary(order),
        amount: order.refundAmount ?? order.amount,
        reason: order.refundReason ?? 'OTHERS',
      })
    : buildReceiptContent({
        ...recipient,
        productName: orderLineSummary(order),
        amount: order.amount,
        paidAt: order.paidAt ?? order.updatedAt,
      });

  const attempts = log.attempts + 1;
  const ownedLease = { id: log.id, status: 'PENDING', nextRetryAt: leaseUntil };
  try {
    await getTransporter().sendMail({ from: `"Sydeco Billing" <${env.SMTP_USER}>`, to: log.to, ...content });
  } catch (error) {
    const message = toMessage(error);
    const status = attempts >= MAX_EMAIL_ATTEMPTS ? 'FAILED' : 'PENDING';
    console.error('[mailer] delivery attempt failed', { logId, attempts, error: message });
    const result = await prisma.emailLog.updateMany({
      where: ownedLease,
      data: {
        status, attempts, error: message,
        nextRetryAt: status === 'FAILED' ? null : new Date(Date.now() + backoffMs(attempts)),
      },
    });
    if (result.count === 0) return 'PENDING';
    if (status === 'FAILED') await notifyPermanentFailure(logId, order.orderId, log.to, message);
    return status;
  }

  // A database failure after SMTP accepts the message leaves the lease intact.
  const result = await prisma.emailLog.updateMany({
    where: ownedLease,
    data: { status: 'SENT', attempts, error: null, nextRetryAt: null, sentAt: new Date() },
  });
  return result.count === 1 ? 'SENT' : 'PENDING';
}

/** An explicit resend may override backoff or a terminal state, but never an active worker. */
export async function resetEmailLogForRetry(logId: string): Promise<boolean> {
  const now = new Date();
  const reset = await prisma.emailLog.updateMany({
    where: {
      id: logId,
      OR: [
        { status: { not: 'PENDING' } },
        { error: { not: null } },
        { nextRetryAt: null },
        { nextRetryAt: { lte: now } },
      ],
    },
    data: { status: 'PENDING', attempts: 0, error: null, nextRetryAt: now },
  });
  return reset.count === 1;
}
