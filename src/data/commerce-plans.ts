export type CommercePlanDefinition = {
  productSlug: string;
  code: string;
  name: string;
  purchaseType: 'ONE_TIME' | 'SUBSCRIPTION';
  priceIdr: number;
  intervalUnit?: 'DAY' | 'WEEK' | 'MONTH' | 'YEAR';
  intervalCount?: number;
  accessDurationDays?: number;
};

// Explicit checkout offers. All offers currently advertised with a monthly
// price are subscriptions. Add ONE_TIME offers here only after confirming the
// product's commercial terms; checkout never infers billing from legacy prices.
export const commercePlans: CommercePlanDefinition[] = [
  { productSlug: 'archangel', code: 'monthly', name: 'Monthly', purchaseType: 'SUBSCRIPTION', priceIdr: 4_700_000, intervalUnit: 'MONTH', intervalCount: 1 },
  { productSlug: 'sydecloud', code: 'monthly', name: 'Monthly', purchaseType: 'SUBSCRIPTION', priceIdr: 3_100_000, intervalUnit: 'MONTH', intervalCount: 1 },
  { productSlug: 'ritapi', code: 'monthly', name: 'Monthly', purchaseType: 'SUBSCRIPTION', priceIdr: 6_200_000, intervalUnit: 'MONTH', intervalCount: 1 },
  // All In One is intentionally omitted: its advertised Rp12.5m price is above
  // QRIS's Rp10m transaction ceiling. Do not expose a QRIS checkout for it.
  { productSlug: 'contract-risk-analyzer', code: 'starter-monthly', name: 'Starter', purchaseType: 'SUBSCRIPTION', priceIdr: 250_000, intervalUnit: 'MONTH', intervalCount: 1 },
  { productSlug: 'contract-risk-analyzer', code: 'professional-monthly', name: 'Professional', purchaseType: 'SUBSCRIPTION', priceIdr: 500_000, intervalUnit: 'MONTH', intervalCount: 1 },

];

export function getCheckoutPlan(productSlug: string, code?: string) {
  return commercePlans.find(
    (plan) => plan.productSlug === productSlug && (!code || plan.code === code)
  );
}
