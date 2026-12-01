import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import Footer from "@/components/footer";
import { Screen } from "@/components/home/screen";
import { ProductBreadcrumb } from "@/components/ledger/product-breadcrumb";
import { SpecSheet } from "@/components/ledger/spec-sheet";
import { StatFigure } from "@/components/ledger/stat-figure";
import Navbar from "@/components/navbar";
import AddToCartButton from "@/components/add-to-cart-button";
import { Button } from "@/components/ui/button";
import {
  craFindings,
  craPriceRange,
  craPricingPlans,
} from "@/data/contract-risk-analyzer";
import { demoHref } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/site";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Contract Risk Analyzer",
  description:
    "On-premise AI contract review by PT Sydeco: risk scores, compliance clauses, and audit-ready PDF reports without external cloud upload.",
});

export default function ContractRiskAnalyzerPage() {
  const t = useTranslations("contractRiskAnalyzer");
  const detail = useTranslations("productDetail");
  const capabilities = t.raw("capabilities.items") as { title: string; description: string }[];
  const useCases = t.raw("useCases.items") as { title: string; description: string }[];
  const specs = t.raw("specifications.rows") as { label: string; value: string }[];

  return (
    <div className="font-sans">
      <Navbar />
      {/* Neutral Logo Rule: Contract Risk Analyzer has no product logo, so it uses the house teal. */}
      <main id="main" tabIndex={-1} data-product="contract-risk-analyzer">
        <ProductBreadcrumb
          homeLabel={detail("breadcrumb.home")}
          productsLabel={detail("breadcrumb.products")}
          current="Contract Risk Analyzer"
        />

        {/* 1. Hero */}
        <Screen>
          <div className="grid grid-cols-1 items-start gap-10 pt-10 pb-20 lg:grid-cols-[51%_49%]">
            <div className="max-w-[588px]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-chip uppercase text-sy-muted">
                  {t("category")}
                </span>
                <span className="font-mono text-mono-caps uppercase text-sy-muted">
                  {detail("bySydeco")}
                </span>
              </div>
              <h1 className="mt-6 text-display text-sy-ink" data-enter="1">
                Contract Risk Analyzer
              </h1>
              <p className="mt-6 max-w-[520px] text-lead text-sy-muted" data-enter="2">
                {t("lead")}
              </p>

              {/* Pricing Summary */}
              <div
                className="mt-8 flex flex-col justify-between gap-3 border border-sy-hairline bg-sy-paper p-5 sm:flex-row sm:items-center"
                data-enter="3"
              >
                <div>
                  <p className="font-mono text-mono-label uppercase text-sy-accent-text">
                    {t("pricing.title")}
                  </p>
                  <p className="mt-1 text-body-xs text-sy-muted">
                    {t("pricing.period")}
                  </p>
                </div>
                <p className="font-mono text-mono-label text-sy-ink">
                  {craPriceRange}
                </p>
              </div>

              <div
                className="mt-8 flex flex-wrap items-center gap-x-9 gap-y-3"
                data-enter="5"
              >
                <Button asChild>
                  <Link href={demoHref("contract-risk-analyzer")}>
                    {detail("requestDemo")}
                  </Link>
                </Button>
                <a
                  href="#pricing"
                  className={cn(
                    "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                    linkFocus
                  )}
                >
                  {t("pricing.view")}
                  <ArrowRight
                    aria-hidden
                    className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                  />
                </a>
              </div>
            </div>

            {/* Depicted Analysis Console */}
            <div className="rounded-stage bg-sy-wash p-5 lg:p-8" data-enter="7">
              <div className="overflow-hidden rounded-window border border-sy-hairline bg-sy-paper shadow-[0_14px_32px_rgba(18,23,26,0.20)]">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sy-hairline bg-sy-surface px-5 py-3">
                  <span className="font-mono text-mono-label uppercase text-sy-ink">
                    {t("example.title")}
                  </span>
                  <span className="rounded-chip bg-sy-wash px-2 py-0.5 font-mono text-mono-chip uppercase text-sy-accent-text">
                    {t("example.label")}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-mono text-mono-caps uppercase text-sy-muted">
                      {t("example.score")}
                    </span>
                    <span className="font-mono text-title text-sy-ink">72/100</span>
                  </div>
                  <div className="mt-2 h-2 w-full bg-sy-surface">
                    <div className="h-full w-[72%] bg-sy-accent" />
                  </div>
                  <p className="mt-2 font-mono text-mono-data text-sy-muted">
                    {t("example.verdict")}
                  </p>

                  <div className="mt-6 border-t border-sy-hairline">
                    {craFindings.map((item) => (
                      <div
                        key={item.id}
                        className={cn(
                          "flex h-11 items-center justify-between border-b border-sy-hairline px-3 font-mono text-mono-data",
                          item.verdict === "blocked" && "bg-sy-wash"
                        )}
                      >
                        <span className="text-sy-ink">{t(`example.${item.id}`)}</span>
                        <span
                          className={cn(
                            "rounded-chip px-2 py-0.5 font-mono text-mono-chip uppercase",
                            item.verdict === "blocked" && "bg-sy-ink text-sy-paper",
                            item.verdict === "flagged" &&
                              "bg-sy-wash text-sy-accent-text",
                            item.verdict === "pass" && "bg-sy-surface text-sy-muted"
                          )}
                        >
                          {item.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-sy-hairline bg-sy-surface px-5 py-3 font-mono text-mono-data text-sy-muted">
                  {t("example.result")}
                </div>
              </div>
            </div>
          </div>
        </Screen>

        {/* 2. Dark Band — product specifications */}
        <section className="bg-sy-inv-bg text-sy-inv-ink">
          <div className="mx-auto max-w-[1440px] py-20 wrap-pad">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-0">
              <StatFigure figure="PDF" caption={t("figures.report")} source="Contract Risk Analyzer" />
              <StatFigure figure="AI" caption={t("figures.score")} source="Contract Risk Analyzer" />
              <StatFigure figure={t("figures.onPrem")} caption={t("figures.deployment")} source="Contract Risk Analyzer" />
            </div>
          </div>
        </section>

        {/* 3. Capabilities */}
        <Screen>
          <div className="py-24">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {t("capabilities.title")}
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("capabilities.lead")}
            </p>
            <div className="mt-12 grid grid-cols-1 gap-x-6 min-[768px]:grid-cols-2">
              {capabilities.map((cap, index) => (
                <div
                  key={cap.title}
                  data-reveal=""
                  style={
                    { "--sd": `${Math.min(160 + index * 80, 400)}ms` } as CSSProperties
                  }
                  className="sy-rule-t pt-6 pb-10"
                >
                  <p className="font-mono text-mono-data text-sy-muted">{String(index + 1).padStart(2, "0")}</p>
                  <h3 className="mt-3 text-h3 text-sy-ink">{cap.title}</h3>
                  <p className="mt-3 max-w-[56ch] text-body-s text-sy-muted">
                    {cap.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Screen>

        {/* 4. Use Cases */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {t("useCases.title")}
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("useCases.lead")}
            </p>
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {useCases.map((uc, index) => (
                <div
                  key={uc.title}
                  data-reveal=""
                  style={{ "--sd": `${160 + index * 80}ms` } as CSSProperties}
                  className="sy-rule-t pt-6 pb-8"
                >
                  <h3 className="text-title text-sy-ink">{uc.title}</h3>
                  <p className="mt-3 text-body-s text-sy-muted">{uc.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Pricing */}
        <section id="pricing" className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {t("pricing.title")}
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("pricing.lead")}
            </p>

            <div className="mt-10 grid max-w-[960px] grid-cols-1 gap-6 md:grid-cols-2">
              {craPricingPlans.map((plan) => (
                <div
                  key={plan.name}
                  className={cn(
                    "flex flex-col justify-between bg-sy-paper p-8",
                    plan.highlight
                      ? "border-2 border-sy-ink"
                      : "border border-sy-hairline"
                  )}
                >
                  <div>
                    <h3 className="text-h3 text-sy-ink">{plan.name}</h3>
                    <p className="mt-4 font-mono">
                      <span className="text-title text-sy-ink">{plan.price}</span>{" "}
                      <span className="text-mono-data text-sy-muted">{t("pricing.period")}</span>
                    </p>
                    <p className="mt-3 text-body-s text-sy-muted">{t(`pricing.${plan.id}.description`)}</p>
                    <ul className="mt-6 divide-y divide-sy-hairline border-t border-sy-hairline">
                      {(t.raw(`pricing.${plan.id}.features`) as string[]).map((feature) => (
                        <li key={feature} className="py-2.5 text-body-s text-sy-ink">
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 flex flex-col gap-2">
                    <AddToCartButton
                      slug="contract-risk-analyzer"
                      planCode={`${plan.id}-monthly`}
                      label={detail("cta.buyNow")}
                      className="w-full"
                    />
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-8 text-body-s text-sy-muted">
              {t("pricing.enterprise")}{" "}
              <Link
                href={demoHref("contract-risk-analyzer")}
                className={cn(
                  "text-sy-accent-text underline-offset-4 hover:underline",
                  linkFocus
                )}
              >
                {detail("requestDemo")}
              </Link>
            </p>
          </div>
        </section>

        {/* 6. Specifications */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="text-h2 text-sy-ink" data-reveal="">
                  {t("specifications.title")}
                </h2>
                <p className="mt-4 text-lead-s text-sy-muted">
                  {t("specifications.lead")}
                </p>
              </div>
              <div className="rounded-stage bg-sy-wash p-6 lg:col-span-7 lg:p-8">
                <SpecSheet head={t("specifications.title")} rows={specs} />
              </div>
            </div>
          </div>
        </section>

        {/* 7. Closing CTA */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink">{t("closing.title")}</h2>
            <p className="mt-4 max-w-[68ch] text-lead text-sy-muted">
              {t("closing.lead")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-9 gap-y-3">
              <Button asChild>
                <Link href={demoHref("contract-risk-analyzer")}>
                  {detail("requestDemo")}
                </Link>
              </Button>
              <Link
                href="/products"
                className={cn(
                  "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                  linkFocus
                )}
              >
                {detail("allProducts")}
                <ArrowRight
                  aria-hidden
                  className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
