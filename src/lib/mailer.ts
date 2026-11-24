import nodemailer from 'nodemailer';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';

/**
 * Receipt email delivery with retry support (issue #07).
 *
 * Design:
 * - `EmailLog` is a small work queue. A row is created with status PENDING
 *   *before* the first delivery attempt, so a crash mid-send still leaves a
 *   retryable record behind.
 * - `attempts` counts delivery attempts already made.
 * - `nextRetryAt` is set on failure with exponential backoff; NULL means the
 *   row is terminal (SENT, FAILED, or SKIPPED).
 * - `/api/cron/retry-emails` picks up PENDING rows whose `nextRetryAt` passed.
 *
 * The webhook must never fail because of email problems, so nothing in this
 * module throws on a delivery error — callers get the resulting status back.
 */

/** After this many failed attempts the row becomes FAILED and stops retrying. */
export const MAX_EMAIL_ATTEMPTS = 5;

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_PORT === 465,
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
});

export type EmailStatus = 'PENDING' | 'SENT' | 'FAILED' | 'SKIPPED';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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
  const subject = `Pembayaran Berhasil — ${input.productName} (${input.orderId})`;

  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;color:#111827">
      <h2 style="color:#2563eb;border-bottom:2px solid #2563eb;padding-bottom:10px;margin-bottom:24px">
        Pembayaran Berhasil
      </h2>
      <p>Halo <strong>${escapeHtml(input.name)}</strong>,</p>
      <p>Terima kasih. Pembayaran Anda telah kami terima dan pesanan Anda sedang diproses.</p>

      <table style="width:100%;background:#f8fafc;border-radius:8px;padding:16px;border-collapse:separate;border-spacing:0 8px">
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
        atau hubungi <a href="mailto:info@syde.co" style="color:#2563eb">info@syde.co</a>.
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
    });
  } catch (alertError) {
    console.error('[mailer] failed to send permanent-failure alert:', toMessage(alertError));
  }
}

interface DeliverableLog {
  id: string;
  attempts: number;
  to: string;
  orderId: string;
}

/**
 * Performs one delivery attempt for an existing log row and records the
 * outcome. Returns the resulting status; never throws.
 */
async function deliver(log: DeliverableLog, input: PaymentReceiptInput): Promise<EmailStatus> {
  const content = buildReceiptContent(input);
  const attempts = log.attempts + 1;

  try {
    await transporter.sendMail({
      from: `"Sydeco Billing" <${env.SMTP_USER}>`,
      to: input.to,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });

    await prisma.emailLog.update({
      where: { id: log.id },
      data: {
        status: 'SENT',
        attempts,
        error: null,
        nextRetryAt: null,
        sentAt: new Date(),
      },
    });

    return 'SENT';
  } catch (error) {
    const message = toMessage(error);
    const terminal = attempts >= MAX_EMAIL_ATTEMPTS;

    console.error('[mailer] delivery attempt failed', {
      logId: log.id,
      attempts,
      terminal,
      error: message,
    });

    await prisma.emailLog.update({
      where: { id: log.id },
      data: {
        status: terminal ? 'FAILED' : 'PENDING',
        attempts,
        error: message,
        nextRetryAt: terminal ? null : new Date(Date.now() + backoffMs(attempts)),
      },
    });

    if (terminal) {
      await notifyPermanentFailure(log.id, log.orderId, log.to, message);
    }

    return terminal ? 'FAILED' : 'PENDING';
  }
}

/**
 * Sends the payment receipt to the email address the user logged in with.
 *
 * Creates a PENDING log row first, then attempts delivery. If a receipt for
 * this order was already delivered, nothing is sent again.
 */
export async function sendPaymentReceipt(input: PaymentReceiptInput): Promise<EmailStatus> {
  const order = await prisma.order.findUnique({
    where: { orderId: input.orderId },
    select: { id: true },
  });

  if (!order) {
    // Without an order row we cannot track or retry the email.
    throw new Error(`Order ${input.orderId} tidak ditemukan; email struk tidak dikirim`);
  }

  // Never send the same receipt twice for one order.
  const alreadySent = await prisma.emailLog.findFirst({
    where: { orderId: order.id, status: 'SENT' },
    select: { id: true },
  });

  if (alreadySent) {
    console.warn('[mailer] receipt already sent, skipping', {
      orderId: input.orderId,
      emailLogId: alreadySent.id,
    });
    return 'SENT';
  }

  const log = await prisma.emailLog.create({
    data: {
      orderId: order.id,
      to: input.to,
      subject: buildReceiptContent(input).subject,
      status: 'PENDING',
      attempts: 0,
    },
  });

  return deliver(
    { id: log.id, attempts: log.attempts, to: log.to, orderId: input.orderId },
    input
  );
}

interface RefundNoticeInput {
  orderId: string;
  to: string;
  name: string;
  productName: string;
  amount: number;
  reason: string;
}

export function buildRefundContent(input: RefundNoticeInput) {
  const subject = `Refund Berhasil — ${input.orderId}`;
  const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#111827"><h2>Refund Berhasil</h2><p>Halo <strong>${escapeHtml(input.name)}</strong>, refund untuk pesanan ${escapeHtml(input.orderId)} telah selesai.</p><p>Produk: ${escapeHtml(input.productName)}<br>Jumlah: ${formatRupiah(input.amount)}<br>Alasan: ${escapeHtml(input.reason)}</p><p>Waktu dana masuk ke rekening atau aplikasi pembayaran mengikuti proses bank atau penyedia pembayaran Anda.</p><p>Jika ada pertanyaan, hubungi info@syde.co.</p></div>`;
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

async function deliverRefundNotice(log: DeliverableLog, input: RefundNoticeInput): Promise<EmailStatus> {
  const content = buildRefundContent(input);
  const attempts = log.attempts + 1;
  try {
    await transporter.sendMail({
      from: `"Sydeco Billing" <${env.SMTP_USER}>`,
      to: input.to,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });
    await prisma.emailLog.update({
      where: { id: log.id },
      data: { status: 'SENT', attempts, error: null, nextRetryAt: null, sentAt: new Date() },
    });
    return 'SENT';
  } catch (error) {
    const message = toMessage(error);
    const terminal = attempts >= MAX_EMAIL_ATTEMPTS;
    console.error('[mailer] refund notice delivery attempt failed', { orderId: input.orderId, attempts, error: message });
    await prisma.emailLog.update({
      where: { id: log.id },
      data: {
        status: terminal ? 'FAILED' : 'PENDING',
        attempts,
        error: message,
        nextRetryAt: terminal ? null : new Date(Date.now() + backoffMs(attempts)),
      },
    });
    if (terminal) await notifyPermanentFailure(log.id, input.orderId, input.to, message);
    return terminal ? 'FAILED' : 'PENDING';
  }
}

export async function sendRefundNotice(input: RefundNoticeInput): Promise<EmailStatus> {
  const order = await prisma.order.findUnique({
    where: { orderId: input.orderId },
    select: { id: true },
  });
  if (!order) throw new Error(`Order ${input.orderId} tidak ditemukan; email refund tidak dikirim`);

  const content = buildRefundContent(input);
  let log;
  try {
    log = await prisma.emailLog.create({
      data: {
        orderId: order.id,
        kind: 'REFUND_NOTICE',
        dedupeKey: `refund:${order.id}`,
        to: input.to,
        subject: content.subject,
        status: 'PENDING',
      },
    });
  } catch (error) {
    const existing = await prisma.emailLog.findUnique({ where: { dedupeKey: `refund:${order.id}` } });
    if (existing) return existing.status as EmailStatus;
    throw error;
  }
  return deliverRefundNotice(
    { id: log.id, attempts: log.attempts, to: log.to, orderId: input.orderId },
    input
  );
}

/**
 * Retries a single log row. Used by the cron endpoint and the admin resend
 * endpoint. Rebuilds the email from the order so no data is duplicated.
 */
export async function retryEmailLog(logId: string): Promise<EmailStatus> {
  const log = await prisma.emailLog.findUnique({
    where: { id: logId },
    include: {
      order: { include: { user: true, product: true } },
    },
  });

  if (!log) {
    throw new Error(`EmailLog ${logId} tidak ditemukan`);
  }

  if (log.status === 'SENT') {
    return 'SENT';
  }

  if (log.kind === 'REFUND_NOTICE') {
    return deliverRefundNotice(
      { id: log.id, attempts: log.attempts, to: log.to, orderId: log.order.orderId },
      {
        to: log.to,
        name: log.order.user.name ?? 'Customer',
        orderId: log.order.orderId,
        productName: log.order.planNameSnapshot ?? log.order.product.name,
        amount: log.order.refundAmount ?? log.order.amount,
        reason: log.order.refundReason ?? 'OTHERS',
      }
    );
  }

  const input: PaymentReceiptInput = {
    to: log.to,
    name: log.order.user.name ?? 'Customer',
    orderId: log.order.orderId,
    productName: log.order.product.name,
    amount: log.order.amount,
    paidAt: log.order.paidAt ?? log.order.updatedAt,
  };

  return deliver(
    { id: log.id, attempts: log.attempts, to: log.to, orderId: log.order.orderId },
    input
  );
}

/**
 * Resets a log row so the next cron run (or an immediate retry) picks it up.
 * Used by the admin resend endpoint.
 */
export async function resetEmailLogForRetry(logId: string): Promise<void> {
  await prisma.emailLog.update({
    where: { id: logId },
    data: {
      status: 'PENDING',
      attempts: 0,
      error: null,
      nextRetryAt: new Date(),
    },
  });
}
