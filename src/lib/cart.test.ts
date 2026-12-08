import { describe, expect, it } from 'vitest';
import {
  MAX_CART_LINES, MAX_LINE_QUANTITY, addCartItem, cartCount, cartKey, cartTotal,
  parseCart, removeCartItem, resolveCartLines, serializeCart,
} from '@/lib/cart';

const archangel = { productSlug: 'archangel', planCode: 'monthly', quantity: 1 };
const analyzer = { productSlug: 'contract-risk-analyzer', planCode: 'starter-monthly', quantity: 1 };

describe('cart model', () => {
  it('fixes the line quantity at one', () => {
    expect(MAX_LINE_QUANTITY).toBe(1);
  });

  it('round-trips a serialized cart', () => {
    expect(parseCart(serializeCart([archangel, analyzer]))).toEqual([archangel, analyzer]);
  });

  it.each([null, '', 'not json', '{}', '"text"'])('returns an empty cart for %s', (raw) => {
    expect(parseCart(raw)).toEqual([]);
  });

  it('drops entries that no longer map to a checkout plan', () => {
    const raw = JSON.stringify([archangel, { productSlug: 'riskipso', planCode: 'monthly', quantity: 1 }]);
    expect(parseCart(raw)).toEqual([archangel]);
  });

  it('drops duplicate lines and clamps every quantity to one', () => {
    const raw = JSON.stringify([
      { ...archangel, quantity: 99 },
      { ...archangel, quantity: 1 },
      { ...analyzer, quantity: 0 },
    ]);
    expect(parseCart(raw)).toEqual([archangel, analyzer]);
  });

  it('merges a repeated line without ever exceeding one', () => {
    const once = addCartItem([], { ...archangel, quantity: 3 });
    expect(once).toEqual([archangel]);
    expect(addCartItem(once, { ...archangel, quantity: 3 })).toEqual([archangel]);
  });

  it('refuses a new line once the cart is full', () => {
    const full = Array.from({ length: MAX_CART_LINES }, (_, index) => ({
      productSlug: 'archangel', planCode: `plan-${index}`, quantity: 1,
    }));
    expect(addCartItem(full, analyzer)).toBe(full);
  });

  it('removes a line by key', () => {
    const items = [archangel, analyzer];
    expect(removeCartItem(items, cartKey(archangel))).toEqual([analyzer]);
  });

  it('resolves prices from the catalog, not from the stored cart', () => {
    const lines = resolveCartLines([archangel]);
    expect(lines).toEqual([{
      item: archangel,
      plan: expect.objectContaining({ productSlug: 'archangel', priceIdr: 4_700_000 }),
      unitAmount: 4_700_000,
      lineAmount: 4_700_000,
    }]);
  });

  it('skips unknown plans when resolving lines', () => {
    expect(resolveCartLines([{ productSlug: 'riskipso', planCode: 'monthly', quantity: 1 }])).toEqual([]);
  });

  it('totals lines and counts one per line', () => {
    const lines = resolveCartLines([archangel, analyzer]);
    expect(cartTotal(lines)).toBe(4_700_000 + 250_000);
    expect(cartCount([archangel, analyzer])).toBe(2);
  });

  it('passes planCode to bundle pricing so renewals do not trigger first-year packages', () => {
    const lines = resolveCartLines([
      { productSlug: 'mini-fw-ai-legal', planCode: 'renewal', quantity: 1 },
      { productSlug: 'sydecloud', planCode: 'lifetime', quantity: 1 },
    ]);
    expect(cartTotal(lines)).toBe(28_000_000);
    expect(lines.every((line) => line.bundleCode === undefined)).toBe(true);
  });
});