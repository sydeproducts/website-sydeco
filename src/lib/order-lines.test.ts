import { describe, expect, it } from 'vitest';
import { orderLineSummary, orderLines } from '@/lib/order-lines';

const product = { name: 'Archangel' };

function cartOrder() {
  return {
    product,
    planNameSnapshot: 'Monthly',
    amount: 9_650_000,
    items: [
      { productNameSnapshot: 'Archangel', planNameSnapshot: 'Monthly', quantity: 2, lineAmount: 9_400_000 },
      { productNameSnapshot: 'Contract Risk Analyzer', planNameSnapshot: 'Starter', quantity: 1, lineAmount: 250_000 },
    ],
  };
}

function legacyOrder() {
  return { product, planNameSnapshot: 'Monthly', amount: 4_700_000, items: [] };
}

describe('order lines', () => {
  it('maps cart order items to priced lines', () => {
    expect(orderLines(cartOrder())).toEqual([
      { productName: 'Archangel', planName: 'Monthly', quantity: 2, lineAmount: 9_400_000 },
      { productName: 'Contract Risk Analyzer', planName: 'Starter', quantity: 1, lineAmount: 250_000 },
    ]);
  });

  it('falls back to the order columns for a legacy order', () => {
    expect(orderLines(legacyOrder())).toEqual([
      { productName: 'Archangel', planName: 'Monthly', quantity: 1, lineAmount: 4_700_000 },
    ]);
  });

  it('omits an empty plan name in the legacy fallback', () => {
    expect(orderLines({ ...legacyOrder(), planNameSnapshot: null })[0].planName).toBe('');
  });

  it('summarises a cart order with quantities', () => {
    expect(orderLineSummary(cartOrder()))
      .toBe('Archangel — Monthly ×2, Contract Risk Analyzer — Starter');
  });

  it('summarises a legacy order without a quantity suffix', () => {
    expect(orderLineSummary(legacyOrder())).toBe('Archangel — Monthly');
  });

  it('summarises a legacy order with no plan name', () => {
    expect(orderLineSummary({ ...legacyOrder(), planNameSnapshot: null })).toBe('Archangel');
  });
});
