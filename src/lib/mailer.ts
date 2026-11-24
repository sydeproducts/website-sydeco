import nodemailer from 'nodemailer';
import { prisma } from '@/lib/prisma';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT || 465),
  secure: Number(process.env.SMTP_PORT || 465) === 465,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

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

export interface PaymentReceiptInput {
  to: string;
  name: string;
  orderId: string;
  productName: string;
  amount: number;
  paidAt: Date;
}

/**
 * Sends the payment receipt to the email address the user logged in with.
 * Every attempt is recorded in EmailLog so failures can be retried.
 */
export async function sendPaymentReceipt(input: PaymentReceiptInput): Promise<void> {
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

  const order = await prisma.order.findUnique({
    where: { orderId: input.orderId },
    select: { id: true },
  });

  try {
    await transporter.sendMail({
      from: `"Sydeco Billing" <${process.env.SMTP_USER}>`,
      to: input.to,
      subject,
      html,
      text,
    });

    if (order) {
      await prisma.emailLog.create({
        data: { orderId: order.id, to: input.to, subject, status: 'SENT' },
      });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('[mailer] sendPaymentReceipt failed:', message);

    if (order) {
      await prisma.emailLog.create({
        data: { orderId: order.id, to: input.to, subject, status: 'FAILED', error: message },
      });
    }

    // Re-throw so the caller can decide whether to retry.
    throw error;
  }
}
