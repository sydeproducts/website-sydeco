import { describe, expect, it } from 'vitest';
import {
  MAX_CART_LINES, MAX_LINE_QUANTITY, addCartItem, cartCount, cartKey, cartTotal,
  parseCart, removeCartItem, resolveCartLines, serializeCart, setCartQuantity,
} from '@/lib/cart';

const archangel = { productSlug: 'archangel', planCode: 'monthly', quantity: 1 };
const analyzer = { productSlug: 'contract-risk-analyzer', planCode: 'starter-monthly', quantity: 2 };

describe('cart model', () => {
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

  it('drops duplicate lines and clamps quantities', () => {
    const raw = JSON.stringify([
      { ...archangel, quantity: 99 },
      { ...archangel, quantity: 1 },
      { ...analyzer, quantity: 0 },
    ]);
    expect(parseCart(raw)).toEqual([
      { ...archangel, quantity: MAX_LINE_QUANTITY },
      { ...analyzer, quantity: 1 },
    ]);
  });

  it('merges a repeated line and clamps the merged quantity', () => {
    const once = addCartItem([], { ...archangel, quantity: 4 });
    const twice = addCartItem(once, { ...archangel, quantity: 4 });
    expect(twice).toEqual([{ ...archangel, quantity: 8 }]);
    expect(addCartItem(twice, { ...archangel, quantity: 4 })).toEqual([{ ...archangel, quantity: MAX_LINE_QUANTITY }]);
  });

  it('refuses a new line once the cart is full', () => {
    const full = Array.from({ length: MAX_CART_LINES }, (_, index) => ({
      productSlug: 'archangel', planCode: `plan-${index}`, quantity: 1,
    }));
    expect(addCartItem(full, analyzer)).toBe(full);
  });

  it('removes and updates a line by key', () => {
    const items = [archangel, analyzer];
    expect(removeCartItem(items, cartKey(archangel))).toEqual([analyzer]);
    expect(setCartQuantity(items, cartKey(analyzer), 5)).toEqual([archangel, { ...analyzer, quantity: 5 }]);
    expect(setCartQuantity(items, cartKey(analyzer), 0)).toEqual([archangel, { ...analyzer, quantity: 1 }]);
  });

  it('resolves prices from the catalog, not from the stored cart', () => {
    const lines = resolveCartLines([{ ...archangel, quantity: 2 }]);
    expect(lines).toEqual([{
      item: { ...archangel, quantity: 2 },
      plan: expect.objectContaining({ productSlug: 'archangel', priceIdr: 4_700_000 }),
      unitAmount: 4_700_000,
      lineAmount: 9_400_000,
    }]);
  });

  it('skips unknown plans when resolving lines', () => {
    expect(resolveCartLines([{ productSlug: 'riskipso', planCode: 'monthly', quantity: 1 }])).toEqual([]);
  });

  it('totals lines and counts quantities', () => {
    const lines = resolveCartLines([archangel, analyzer]);
    expect(cartTotal(lines)).toBe(4_700_000 + 500_000);
    expect(cartCount([archangel, analyzer])).toBe(3);
  });
});
