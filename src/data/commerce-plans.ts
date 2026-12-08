export type CommercePlanDefinition = {
  productSlug: string;
  /** Display name, so the cart can label a line without the product catalog. */
  productName: string;
  code: string;
  name: string;
  purchaseType: 'ONE_TIME' | 'SUBSCRIPTION';
  priceIdr: number;
  intervalUnit?: 'DAY' | 'WEEK' | 'MONTH' | 'YEAR';
  intervalCount?: number;
  accessDurationDays?: number;
};

/** The six MiniFW-AI editions share one price-list entry. */
const MINI_FW_EDITIONS = [
  ['mini-fw-ai-establishments', 'MiniFW-AI Establishments'],
  ['mini-fw-ai-financial', 'MiniFW-AI Financial'],
  ['mini-fw-ai-government', 'MiniFW-AI Government'],
  ['mini-fw-ai-hospital', 'MiniFW-AI Hospital'],
  ['mini-fw-ai-legal', 'MiniFW-AI Legal'],
  ['mini-fw-ai-school', 'MiniFW-AI School'],
] as const;

const MINI_FW_FIRST_YEAR_IDR = 18_000_000;
/** Licence 5,000,000 + maintenance 4,000,000, billed once a year. */
const RENEWAL_IDR = 9_000_000;

/**
 * Explicit checkout offers, priced from the October 2026 price list.
 *
 * The first offer listed for a product is the one a new customer buys, so
 * `getDefaultCheckoutPlan` never lands on a renewal. A renewal is its own
 * annual subscription because the first year is a one-time licence purchase.
 *
 * Products with no offer here are not sold online; their pages fall back to
 * Contact Sales. All In One stays out on purpose: it is quoted by the sales
 * team, not self-served.
 */
export const commercePlans: CommercePlanDefinition[] = [
  { productSlug: 'archangel', productName: 'Archangel', code: 'monthly', name: 'Monthly', purchaseType: 'SUBSCRIPTION', priceIdr: 4_700_000, intervalUnit: 'MONTH', intervalCount: 1 },
  { productSlug: 'sydecloud', productName: 'Sydecloud', code: 'lifetime', name: 'Lifetime licence', purchaseType: 'ONE_TIME', priceIdr: 19_000_000 },
  { productSlug: 'ritapi', productName: 'RitAPI', code: 'first-year', name: 'First year', purchaseType: 'ONE_TIME', priceIdr: 19_000_000 },
  { productSlug: 'ritapi', productName: 'RitAPI', code: 'renewal', name: 'Annual renewal', purchaseType: 'SUBSCRIPTION', priceIdr: RENEWAL_IDR, intervalUnit: 'YEAR', intervalCount: 1 },
  ...MINI_FW_EDITIONS.flatMap(([productSlug, productName]) => [
    { productSlug, productName, code: 'first-year', name: 'First year', purchaseType: 'ONE_TIME' as const, priceIdr: MINI_FW_FIRST_YEAR_IDR },
    { productSlug, productName, code: 'renewal', name: 'Annual renewal', purchaseType: 'SUBSCRIPTION' as const, priceIdr: RENEWAL_IDR, intervalUnit: 'YEAR' as const, intervalCount: 1 },
  ]),
  { productSlug: 'contract-risk-analyzer', productName: 'Contract Risk Analyzer', code: 'starter-monthly', name: 'Starter', purchaseType: 'SUBSCRIPTION', priceIdr: 250_000, intervalUnit: 'MONTH', intervalCount: 1 },
  { productSlug: 'contract-risk-analyzer', productName: 'Contract Risk Analyzer', code: 'professional-monthly', name: 'Professional', purchaseType: 'SUBSCRIPTION', priceIdr: 500_000, intervalUnit: 'MONTH', intervalCount: 1 },
];

/**
 * Products sold together as one package. When the cart holds a line for every
 * slot, the package price replaces the sum of those lines.
 */
export interface BundleDefinition {
  code: string;
  name: string;
  priceIdr: number;
  /** One line per slot; a slot matches any of its product slugs and optional plan codes. */
  slots: { productSlugs: string[]; planCodes?: string[] }[];
}

export const bundles: BundleDefinition[] = [
  {
    code: 'minifw-sydecloud',
    name: 'MiniFW-AI + Sydecloud',
    priceIdr: 25_000_000,
    slots: [
      { productSlugs: MINI_FW_EDITIONS.map(([slug]) => slug), planCodes: ['first-year'] },
      { productSlugs: ['sydecloud'], planCodes: ['lifetime'] },
    ],
  },
];

export function getCheckoutPlan(productSlug: string, code?: string) {
  return commercePlans.find(
    (plan) => plan.productSlug === productSlug && (!code || plan.code === code)
  );
}

/** The offer a new customer buys: the first plan listed for the product. */
export function getDefaultCheckoutPlan(productSlug: string) {
  return commercePlans.find((plan) => plan.productSlug === productSlug);
}
