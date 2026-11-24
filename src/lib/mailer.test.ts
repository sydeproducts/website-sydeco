import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  prisma: {
    order: { findUnique: vi.fn() },
    emailLog: { findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
  },
  sendMail: vi.fn(),
}));
vi.mock('@/lib/prisma', () => ({ prisma: mocks.prisma }));
vi.mock('@/lib/env', () => ({ env: { SMTP_HOST: 'localhost', SMTP_PORT: 1025, SMTP_USER: 'test@example.com', SMTP_PASS: 'secret' } }));
vi.mock('nodemailer', () => ({ default: { createTransport: () => ({ sendMail: mocks.sendMail }) } }));

import { backoffMs, buildReceiptContent, formatRupiah, retryEmailLog, sendPaymentReceipt, sendRefundNotice } from '@/lib/mailer';

beforeEach(() => {
  vi.clearAllMocks();
  mocks.sendMail.mockResolvedValue({});
  mocks.prisma.order.findUnique.mockResolvedValue({ id: 'order-db-id' });
  mocks.prisma.emailLog.findFirst.mockResolvedValue(null);
  mocks.prisma.emailLog.findUnique.mockResolvedValue(null);
  mocks.prisma.emailLog.create.mockResolvedValue({ id: 'email-log-id', attempts: 0, to: 'customer@example.test' });
  mocks.prisma.emailLog.update.mockResolvedValue({});
});

describe('mailer helpers', () => {
  it('formats Indonesian rupiah without decimals', () => expect(formatRupiah(4_700_000)).toBe('Rp 4.700.000'));
  it('escapes HTML in receipt fields', () => {
    const content = buildReceiptContent({ to: 'x@example.test', name: '<script>alert(1)</script>', orderId: 'o<&', productName: 'p"', amount: 1, paidAt: new Date('2026-01-01T00:00:00Z') });
    expect(content.html).not.toContain('<script>');
    expect(content.html).toContain('&lt;script&gt;');
    expect(content.text).toContain('<script>alert(1)</script>');
  });
  it.each([[1, 120_000], [2, 240_000], [5, 1_920_000], [20, 3_600_000]])('uses capped retry delay for attempt count %i', (attempt, expected) => expect(backoffMs(attempt)).toBe(expected));

  it('records a successful payment receipt', async () => {
    const status = await sendPaymentReceipt({ to: 'customer@example.test', name: 'Customer', orderId: 'SYD-1', productName: 'Product', amount: 4700000, paidAt: new Date() });
    expect(status).toBe('SENT');
    expect(mocks.prisma.emailLog.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: 'PENDING' }) }));
    expect(mocks.prisma.emailLog.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: 'SENT', attempts: 1 }) }));
  });

  it('records SMTP failure for retry instead of claiming delivery', async () => {
    mocks.sendMail.mockRejectedValueOnce(new Error('SMTP unavailable'));
    const status = await sendPaymentReceipt({ to: 'customer@example.test', name: 'Customer', orderId: 'SYD-2', productName: 'Product', amount: 1000, paidAt: new Date() });
    expect(status).toBe('PENDING');
    expect(mocks.prisma.emailLog.update).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ status: 'PENDING', error: 'SMTP unavailable' }) }));
  });

  it('deduplicates refund email logs and sends a notice once', async () => {
    const status = await sendRefundNotice({ orderId: 'SYD-3', to: 'customer@example.test', name: 'Customer', productName: 'Product', amount: 1000, reason: 'OTHERS' });
    expect(status).toBe('SENT');
    expect(mocks.prisma.emailLog.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ kind: 'REFUND_NOTICE', dedupeKey: 'refund:order-db-id' }) }));
  });

  it('retries refund logs as refund notices rather than payment receipts', async () => {
    mocks.prisma.emailLog.findUnique.mockResolvedValue({
      id: 'refund-log', kind: 'REFUND_NOTICE', status: 'PENDING', attempts: 1, to: 'customer@example.test',
      order: { orderId: 'SYD-4', user: { name: 'Customer' }, product: { name: 'Product' }, planNameSnapshot: null, refundAmount: 1000, refundReason: 'OTHERS', amount: 1000, paidAt: new Date(), updatedAt: new Date() },
    });
    expect(await retryEmailLog('refund-log')).toBe('SENT');
    expect(mocks.sendMail).toHaveBeenCalledWith(expect.objectContaining({ subject: expect.stringContaining('Refund Berhasil') }));
  });
});
