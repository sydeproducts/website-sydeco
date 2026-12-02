import { describe, expect, it } from 'vitest';
import { isLivePayment, isStalePayment } from '@/lib/payments';

const now = new Date('2026-01-01T12:00:00Z');
const future = new Date('2026-01-01T12:15:00Z');
const past = new Date('2026-01-01T11:45:00Z');

const attempt = (overrides: Record<string, unknown> = {}) => ({
  status: 'PENDING', providerRequestId: 'pr-1', qrString: 'emvco', virtualAccountNumber: null, expiresAt: future, ...overrides,
});

describe('isLivePayment', () => {
  it('accepts a pending attempt with an unexpired QR', () => {
    expect(isLivePayment(attempt(), now)).toBe(true);
  });

  it('accepts a pending attempt with an unexpired virtual account', () => {
    expect(isLivePayment(attempt({ qrString: null, virtualAccountNumber: '381659999490731' }), now)).toBe(true);
  });

  it.each([
    ['a settled attempt', { status: 'SUCCEEDED' }],
    ['an attempt without a provider request', { providerRequestId: null }],
    ['an attempt without a QR or virtual account', { qrString: null, virtualAccountNumber: null }],
    ['an attempt without an expiry', { expiresAt: null }],
    ['an expired QR', { expiresAt: past }],
  ])('rejects %s', (_label, overrides) => {
    expect(isLivePayment(attempt(overrides), now)).toBe(false);
  });
});

describe('isStalePayment', () => {
  it('accepts a pending attempt whose QR ran out', () => {
    expect(isStalePayment(attempt({ expiresAt: past }), now)).toBe(true);
  });

  it.each([
    ['a settled attempt', { status: 'EXPIRED' }],
    ['an attempt without an expiry', { expiresAt: null }],
    ['an unexpired QR', { expiresAt: future }],
  ])('rejects %s', (_label, overrides) => {
    expect(isStalePayment(attempt(overrides), now)).toBe(false);
  });
});