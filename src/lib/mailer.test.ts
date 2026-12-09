import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Prisma } from '@prisma/client';

const mocks = vi.hoisted(() => ({
  prisma: {
    order: { findUnique: vi.fn() },
    emailLog: { findUnique: vi.fn(), upsert: vi.fn(), updateMany: vi.fn() },
  },
  sendMail: vi.fn(),
}));
vi.mock('server-only', () => ({}));
vi.mock('@/lib/prisma', () => ({ prisma: mocks.prisma }));
vi.mock('@/lib/env', () => ({ env: { SMTP_HOST: 'localhost', SMTP_PORT: 1025, SMTP_USER: 'test@example.com', SMTP_PASS: 'secret' } }));
vi.mock('nodemailer', () => ({ default: { createTransport: () => ({ sendMail: mocks.sendMail }) } }));

import { backoffMs, buildReceiptContent, buildRefundContent, formatRupiah, queuePaymentReceipt, queueRefundNotice, resetEmailLogForRetry, retryEmailLog, sendRefundNotice } from '@/lib/mailer';

const now = new Date('2026-11-25T05:00:00Z');
const input = { to: 'customer@example.test', name: 'Customer', orderId: 'SYD-1', productName: 'Product', amount: 4700000, paidAt: now };
const order = { ...input, user: { name: input.name }, product: { name: input.productName }, items: [], updatedAt: now };
const dueLog = { id: 'log-id', to: input.to, kind: 'PAYMENT_RECEIPT', status: 'PENDING', attempts: 0, nextRetryAt: now, order };
const { emailLog } = mocks.prisma;

beforeEach(() => {
  vi.resetAllMocks();
  vi.useFakeTimers();
  vi.setSystemTime(now);
  mocks.sendMail.mockResolvedValue({});
  mocks.prisma.order.findUnique.mockResolvedValue({ id: 'order-db-id' });
  emailLog.upsert.mockResolvedValue({ id: dueLog.id });
  emailLog.findUnique.mockResolvedValue(dueLog);
  emailLog.updateMany.mockResolvedValue({ count: 1 });
});

afterEach(() => { vi.useRealTimers(); });

describe('mailer helpers', () => {
  it('formats Indonesian rupiah without decimals', () => expect(formatRupiah(4_700_000)).toBe('Rp 4.700.000'));
  it('escapes HTML in receipt fields', () => {
    const content = buildReceiptContent({ to: 'x@example.test', name: '<script>alert(1)</script>', orderId: 'o<&', productName: 'p"', amount: 1, paidAt: new Date('2026-01-01T00:00:00Z') });
    expect(content.html).not.toContain('<script>');
    expect(content.html).toContain('&lt;script&gt;');
    expect(content.text).toContain('<script>alert(1)</script>');
  });
  it.each([[1, 120_000], [2, 240_000], [5, 1_920_000], [20, 3_600_000]])('uses capped retry delay for attempt count %i', (attempt, expected) => expect(backoffMs(attempt)).toBe(expected));

  it('sanitizes CRLF characters out of email subjects and uses Sovereign Ledger styles', () => {
    const receipt = buildReceiptContent({ ...input, productName: 'Prod\r\nBcc: evil@test' });
    expect(receipt.subject).not.toMatch(/[\r\n]/);
    expect(receipt.html).toContain('#088898');
    expect(receipt.html).toContain('border-radius:0');

    const refund = buildRefundContent({ ...input, orderId: 'SYD-1\r\nCc: x', amount: 1000, reason: 'OTHERS' });
    expect(refund.subject).not.toMatch(/[\r\n]/);
    expect(refund.html).toContain('#088898');
    expect(refund.html).toContain('border-radius:0');
  });
});

describe('billing email queue', () => {
  it('queues one immediately due receipt through the supplied transaction without sending', async () => {
    const upsert = vi.fn().mockResolvedValue({ id: 'transaction-log' });
    const tx = { emailLog: { upsert } } as unknown as Prisma.TransactionClient;
    await expect(queuePaymentReceipt(tx, 'order-db-id', input)).resolves.toBe('transaction-log');
    expect(upsert).toHaveBeenCalledWith({
      where: { dedupeKey: 'receipt:order-db-id' },
      create: {
        orderId: 'order-db-id', kind: 'PAYMENT_RECEIPT', dedupeKey: 'receipt:order-db-id',
        to: input.to, subject: buildReceiptContent(input).subject, status: 'PENDING', nextRetryAt: now,
      },
      update: {},
      select: { id: true },
    });
    expect(emailLog.upsert).not.toHaveBeenCalled();
    expect(mocks.sendMail).not.toHaveBeenCalled();
  });

  it('queues one immediately due refund notice through the supplied transaction without sending', async () => {
    const upsert = vi.fn().mockResolvedValue({ id: 'refund-log' });
    const tx = { emailLog: { upsert } } as unknown as Prisma.TransactionClient;
    await expect(queueRefundNotice(tx, 'order-db-id', { ...input, amount: 1000, reason: 'OTHERS' })).resolves.toBe('refund-log');
    expect(upsert).toHaveBeenCalledWith({
      where: { dedupeKey: 'refund:order-db-id' },
      create: {
        orderId: 'order-db-id', kind: 'REFUND_NOTICE', dedupeKey: 'refund:order-db-id',
        to: input.to, subject: buildRefundContent({ ...input, amount: 1000, reason: 'OTHERS' }).subject, status: 'PENDING', nextRetryAt: now,
      },
      update: {},
      select: { id: true },
    });
    expect(mocks.sendMail).not.toHaveBeenCalled();
  });

  it('uses a single lease for concurrent delivery attempts', async () => {
    let claimed = false;
    emailLog.updateMany.mockImplementation(async ({ data }) => {
      if ('status' in data) return { count: 1 };
      if (claimed) return { count: 0 };
      claimed = true;
      return { count: 1 };
    });
    const outcomes = await Promise.all([retryEmailLog(dueLog.id), retryEmailLog(dueLog.id)]);
    expect(outcomes.sort()).toEqual(['PENDING', 'SENT']);
    expect(mocks.sendMail).toHaveBeenCalledTimes(1);
    const [claim] = emailLog.updateMany.mock.calls[0];
    expect(claim.where).toEqual({ id: dueLog.id, status: 'PENDING', attempts: 0, nextRetryAt: now });
    expect(claim.data.nextRetryAt.getTime()).toBeGreaterThan(now.getTime());
    expect(emailLog.updateMany).toHaveBeenCalledWith({
      where: { id: dueLog.id, status: 'PENDING', nextRetryAt: claim.data.nextRetryAt },
      data: { status: 'SENT', attempts: 1, error: null, nextRetryAt: null, sentAt: now },
    });
  });

  it('defers a leased job, then reclaims it after the worker lease expires', async () => {
    const lease = new Date(now.getTime() + 10 * 60_000);
    emailLog.findUnique.mockResolvedValue({ ...dueLog, nextRetryAt: lease });
    expect(await retryEmailLog(dueLog.id)).toBe('PENDING');
    expect(mocks.sendMail).not.toHaveBeenCalled();
    expect(emailLog.updateMany).not.toHaveBeenCalled();
    vi.setSystemTime(new Date(lease.getTime() + 1));
    expect(await retryEmailLog(dueLog.id)).toBe('SENT');
    expect(emailLog.updateMany.mock.calls[0][0].where.nextRetryAt).toEqual(lease);
  });

  it('claims legacy PENDING rows with no schedule', async () => {
    emailLog.findUnique.mockResolvedValue({ ...dueLog, nextRetryAt: null });
    expect(await retryEmailLog(dueLog.id)).toBe('SENT');
    expect(emailLog.updateMany.mock.calls[0][0].where.nextRetryAt).toBeNull();
  });

  it.each(['SENT', 'FAILED', 'SKIPPED'])('preserves the terminal %s state on replay', async (status) => {
    emailLog.findUnique.mockResolvedValue({ ...dueLog, status });
    expect(await retryEmailLog(dueLog.id)).toBe(status);
    expect(emailLog.updateMany).not.toHaveBeenCalled();
    expect(mocks.sendMail).not.toHaveBeenCalled();
  });

  it.each([[0, 'PENDING'], [4, 'FAILED']] as const)('records SMTP failure when the row has %i previous attempts', async (attempts, status) => {
    emailLog.findUnique.mockResolvedValue({ ...dueLog, attempts });
    mocks.sendMail.mockRejectedValue(new Error('SMTP unavailable'));
    expect(await retryEmailLog(dueLog.id)).toBe(status);
    expect(emailLog.updateMany).toHaveBeenLastCalledWith(expect.objectContaining({
      data: { status, attempts: attempts + 1, error: 'SMTP unavailable',
        nextRetryAt: status === 'FAILED' ? null : new Date(now.getTime() + backoffMs(attempts + 1)) },
    }));
  });

  it('does not report a stale worker as the successful claimant', async () => {
    emailLog.updateMany.mockResolvedValueOnce({ count: 1 }).mockResolvedValueOnce({ count: 0 });
    expect(await retryEmailLog(dueLog.id)).toBe('PENDING');
    expect(emailLog.updateMany.mock.calls[1][0].where.nextRetryAt).toEqual(emailLog.updateMany.mock.calls[0][0].data.nextRetryAt);
  });

  it('leaves the lease intact when recording SMTP acceptance fails', async () => {
    emailLog.updateMany.mockResolvedValueOnce({ count: 1 }).mockRejectedValueOnce(new Error('DB offline'));
    await expect(retryEmailLog(dueLog.id)).rejects.toThrow('DB offline');
    expect(emailLog.updateMany).toHaveBeenCalledTimes(2);
    expect(mocks.sendMail).toHaveBeenCalledTimes(1);
  });

  it('queues refund notices under their own key and retries with the refund template using cart line summary', async () => {
    emailLog.findUnique.mockResolvedValue({
      ...dueLog,
      kind: 'REFUND_NOTICE',
      order: {
        ...order,
        refundAmount: 1000,
        refundReason: 'OTHERS',
        items: [{ productNameSnapshot: 'Archangel', planNameSnapshot: 'Monthly', quantity: 2 }],
      },
    });
    expect(await sendRefundNotice({ ...input, amount: 1000, reason: 'OTHERS' })).toBe('SENT');
    expect(emailLog.upsert.mock.calls[0][0].create).toMatchObject({ kind: 'REFUND_NOTICE', dedupeKey: 'refund:order-db-id' });
    expect(mocks.sendMail.mock.calls[0][0]).toMatchObject({
      subject: expect.stringContaining('Refund Berhasil'),
      text: expect.stringContaining('Archangel — Monthly ×2'),
    });
  });

  it('allows admin reset of terminal or backed-off jobs and reports an active claim', async () => {
    expect(await resetEmailLogForRetry(dueLog.id)).toBe(true);
    expect(emailLog.updateMany).toHaveBeenCalledWith({
      where: { id: dueLog.id, OR: [
        { status: { not: 'PENDING' } }, { error: { not: null } },
        { nextRetryAt: null }, { nextRetryAt: { lte: now } },
      ] },
      data: { status: 'PENDING', attempts: 0, error: null, nextRetryAt: now },
    });
    emailLog.updateMany.mockResolvedValueOnce({ count: 0 });
    expect(await resetEmailLogForRetry(dueLog.id)).toBe(false);
  });
});
