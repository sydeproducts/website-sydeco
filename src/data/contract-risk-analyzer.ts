export const craFindings = [
  { id: "missing", count: "3", verdict: "flagged" },
  { id: "harmful", count: "2", verdict: "blocked" },
  { id: "safe", count: "18", verdict: "pass" },
] as const;

export const craPricingPlans = [
  { id: "starter", name: "Starter", price: "Rp250.000", highlight: false },
  { id: "professional", name: "Professional", price: "Rp500.000", highlight: true },
] as const;

export const craPriceRange = craPricingPlans.map(({ price }) => price).join(" – ");
