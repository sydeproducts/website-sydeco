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

/** QRIS rejects a single transaction above Rp10m; checkout enforces this too. */
export const MAX_QRIS_AMOUNT_IDR = 10_000_000;

// Explicit checkout offers. All offers currently advertised with a monthly
// price are subscriptions. Add ONE_TIME offers here only after confirming the
// product's commercial terms; checkout never infers billing from legacy prices.
export const commercePlans: CommercePlanDefinition[] = [
  { productSlug: 'archangel', productName: 'Archangel', code: 'monthly', name: 'Monthly', purchaseType: 'SUBSCRIPTION', priceIdr: 4_700_000, intervalUnit: 'MONTH', intervalCount: 1 },
  { productSlug: 'sydecloud', productName: 'Sydecloud', code: 'monthly', name: 'Monthly', purchaseType: 'SUBSCRIPTION', priceIdr: 3_100_000, intervalUnit: 'MONTH', intervalCount: 1 },
  { productSlug: 'ritapi', productName: 'RitAPI', code: 'monthly', name: 'Monthly', purchaseType: 'SUBSCRIPTION', priceIdr: 6_200_000, intervalUnit: 'MONTH', intervalCount: 1 },
  // All In One is intentionally omitted: its advertised Rp12.5m price is above
  // QRIS's Rp10m transaction ceiling. Do not expose a QRIS checkout for it.
  { productSlug: 'contract-risk-analyzer', productName: 'Contract Risk Analyzer', code: 'starter-monthly', name: 'Starter', purchaseType: 'SUBSCRIPTION', priceIdr: 250_000, intervalUnit: 'MONTH', intervalCount: 1 },
  { productSlug: 'contract-risk-analyzer', productName: 'Contract Risk Analyzer', code: 'professional-monthly', name: 'Professional', purchaseType: 'SUBSCRIPTION', priceIdr: 500_000, intervalUnit: 'MONTH', intervalCount: 1 },

];

export function getCheckoutPlan(productSlug: string, code?: string) {
  return commercePlans.find(
    (plan) => plan.productSlug === productSlug && (!code || plan.code === code)
  );
}
