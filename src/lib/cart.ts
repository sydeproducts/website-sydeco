import { getCheckoutPlan, type CommercePlanDefinition } from '@/data/commerce-plans';
import { priceLines } from '@/lib/bundles';

/**
 * Client-side cart model.
 *
 * The cart only stores identifiers and quantities; prices are always resolved
 * from the catalog so a stale localStorage entry can never set the amount.
 * The server re-resolves every line from the database at checkout.
 */

export const CART_STORAGE_KEY = 'sydeco.cart.v1';
export const MAX_CART_LINES = 10;
/**
 * One line is one prepaid period. Buying two of the same plan would create two
 * QRIS charges for the same order, so the quantity is fixed at one.
 */
export const MAX_LINE_QUANTITY = 1;

export interface CartItem {
  productSlug: string;
  planCode: string;
  quantity: number;
}

export interface CartLine {
  item: CartItem;
  plan: CommercePlanDefinition;
  unitAmount: number;
  lineAmount: number;
  /** Set when a package replaced this line's price. */
  bundleCode?: string;
}

/** Resolves every line against the catalog, then applies package pricing. */
export function resolveCartLines(items: CartItem[]): CartLine[] {
  const lines: CartLine[] = [];
  for (const item of items) {
    const plan = getCheckoutPlan(item.productSlug, item.planCode);
    if (!plan) continue;
    lines.push({
      item,
      plan,
      unitAmount: plan.priceIdr,
      lineAmount: plan.priceIdr * item.quantity,
    });
  }

  const prices = priceLines(
    lines.map((line) => ({ productSlug: line.plan.productSlug, lineAmount: line.lineAmount }))
  );
  return lines.map((line, index) =>
    prices[index].bundleCode
      ? { ...line, lineAmount: prices[index].amount, bundleCode: prices[index].bundleCode }
      : line
  );
}

export function cartKey(item: Pick<CartItem, 'productSlug' | 'planCode'>): string {
  return `${item.productSlug}::${item.planCode}`;
}

function clampQuantity(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) return 1;
  return Math.min(Math.max(Math.trunc(parsed), 1), MAX_LINE_QUANTITY);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * Parses a stored cart. Anything that no longer maps to a checkout plan is
 * dropped, so a removed or repriced plan cannot survive in a browser.
 */
export function parseCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  const items: CartItem[] = [];
  const seen = new Set<string>();
  for (const entry of parsed) {
    if (!isRecord(entry)) continue;
    const productSlug = typeof entry.productSlug === 'string' ? entry.productSlug.trim() : '';
    const planCode = typeof entry.planCode === 'string' ? entry.planCode.trim() : '';
    if (!productSlug || !planCode) continue;
    if (!getCheckoutPlan(productSlug, planCode)) continue;
    const key = cartKey({ productSlug, planCode });
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({ productSlug, planCode, quantity: clampQuantity(entry.quantity) });
    if (items.length === MAX_CART_LINES) break;
  }
  return items;
}

export function serializeCart(items: CartItem[]): string {
  return JSON.stringify(items);
}

export function addCartItem(items: CartItem[], next: CartItem): CartItem[] {
  const key = cartKey(next);
  const existing = items.find((item) => cartKey(item) === key);
  if (existing) {
    return items.map((item) =>
      cartKey(item) === key
        ? { ...item, quantity: clampQuantity(item.quantity + next.quantity) }
        : item
    );
  }
  if (items.length >= MAX_CART_LINES) return items;
  return [...items, { ...next, quantity: clampQuantity(next.quantity) }];
}

export function removeCartItem(items: CartItem[], key: string): CartItem[] {
  return items.filter((item) => cartKey(item) !== key);
}

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.lineAmount, 0);
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
