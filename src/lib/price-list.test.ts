import { describe, expect, it } from 'vitest';
import { commercePlans, bundles, getDefaultCheckoutPlan, getCheckoutPlan } from '@/data/commerce-plans';
import { getProductBySlug } from '@/data/products';
import { priceLines } from '@/lib/bundles';
import { resolveCartLines, cartTotal } from '@/lib/cart';
import enProducts from '../../messages/en/products.json';
import frProducts from '../../messages/fr/products.json';
import idProducts from '../../messages/id/products.json';
import enHome from '../../messages/en/home.json';
import frHome from '../../messages/fr/home.json';
import idHome from '../../messages/id/home.json';

describe('price list 2026-10', () => {
  it.each([
    ['archangel', 'monthly', 4_700_000],
    ['sydecloud', 'lifetime', 19_000_000],
    ['ritapi', 'first-year', 19_000_000],
    ['ritapi', 'renewal', 9_000_000],
    ['mini-fw-ai-legal', 'first-year', 18_000_000],
    ['mini-fw-ai-legal', 'renewal', 9_000_000],
    ['contract-risk-analyzer', 'starter-monthly', 250_000],
    ['contract-risk-analyzer', 'professional-monthly', 500_000],
  ])('%s/%s costs %i', (slug, code, price) => {
    expect(getCheckoutPlan(slug, code)?.priceIdr).toBe(price);
  });

  it('never defaults a new customer onto a renewal', () => {
    for (const slug of new Set(commercePlans.map((p) => p.productSlug))) {
      expect(getDefaultCheckoutPlan(slug)?.code).not.toBe('renewal');
    }
  });

  it('keeps catalog priceIdr aligned with the default checkout plan', () => {
    for (const slug of new Set(commercePlans.map((p) => p.productSlug))) {
      const product = getProductBySlug(slug);
      const plan = getDefaultCheckoutPlan(slug);
      expect(product?.priceIdr).toBe(plan?.priceIdr);
    }
  });

  it('aligns archangel display price with the IDR checkout plan', () => {
    expect(getProductBySlug('archangel')?.price).toContain('4.700.000');
  });

  it('keeps locale product registers and homepage stack synced to October 2026 prices', () => {
    const legacy = /\$199|\$299|\$399|by sector|par secteur|per sektor/i;
    for (const dict of [enProducts, frProducts, idProducts]) {
      for (const reg of dict.productsPage.registers) {
        for (const row of reg.products) {
          if ('price' in row && typeof row.price === 'string') {
            expect(row.price).not.toMatch(legacy);
          }
        }
      }
    }
    for (const dict of [enHome, frHome, idHome]) {
      for (const row of dict.home.stack.rows) {
        expect(row.price).not.toMatch(legacy);
      }
    }
  });

  it('prices the MiniFW + Sydecloud package at 25,000,000', () => {
    const lines = resolveCartLines([
      { productSlug: 'mini-fw-ai-legal', planCode: 'first-year', quantity: 1 },
      { productSlug: 'sydecloud', planCode: 'lifetime', quantity: 1 },
    ]);
    expect(cartTotal(lines)).toBe(25_000_000);
    expect(lines.every((line) => line.bundleCode === bundles[0].code)).toBe(true);
  });

  it('leaves list prices alone when the package is incomplete', () => {
    const lines = resolveCartLines([{ productSlug: 'sydecloud', planCode: 'lifetime', quantity: 1 }]);
    expect(cartTotal(lines)).toBe(19_000_000);
    expect(lines[0].bundleCode).toBeUndefined();
  });

  it('keeps the split exact for an odd package price', () => {
    const prices = priceLines([
      { productSlug: 'mini-fw-ai-legal', planCode: 'first-year', lineAmount: 18_000_000 },
      { productSlug: 'sydecloud', planCode: 'lifetime', lineAmount: 19_000_000 },
    ]);
    expect(prices.reduce((sum, p) => sum + p.amount, 0)).toBe(25_000_000);
    expect(prices.every((p) => p.amount > 0)).toBe(true);
  });

  it('does not apply the MiniFW + Sydecloud package price to an annual renewal', () => {
    const lines = resolveCartLines([
      { productSlug: 'mini-fw-ai-legal', planCode: 'renewal', quantity: 1 },
      { productSlug: 'sydecloud', planCode: 'lifetime', quantity: 1 },
    ]);
    expect(cartTotal(lines)).toBe(28_000_000);
    expect(lines.every((line) => line.bundleCode === undefined)).toBe(true);
  });

  it('prices a cart with both renewal and first-year MiniFW + Sydecloud independently of line order', () => {
    const renewalFirst = resolveCartLines([
      { productSlug: 'mini-fw-ai-legal', planCode: 'renewal', quantity: 1 },
      { productSlug: 'mini-fw-ai-legal', planCode: 'first-year', quantity: 1 },
      { productSlug: 'sydecloud', planCode: 'lifetime', quantity: 1 },
    ]);
    const firstYearFirst = resolveCartLines([
      { productSlug: 'mini-fw-ai-legal', planCode: 'first-year', quantity: 1 },
      { productSlug: 'mini-fw-ai-legal', planCode: 'renewal', quantity: 1 },
      { productSlug: 'sydecloud', planCode: 'lifetime', quantity: 1 },
    ]);

    expect(cartTotal(renewalFirst)).toBe(34_000_000);
    expect(cartTotal(firstYearFirst)).toBe(34_000_000);
    expect(renewalFirst.find((l) => l.plan.code === 'renewal')?.bundleCode).toBeUndefined();
    expect(renewalFirst.find((l) => l.plan.code === 'first-year')?.bundleCode).toBe(bundles[0].code);
    expect(renewalFirst.find((l) => l.plan.productSlug === 'sydecloud')?.bundleCode).toBe(bundles[0].code);
  });
});
