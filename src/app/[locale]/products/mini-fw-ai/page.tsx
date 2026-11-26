"use client";

import type { CSSProperties } from "react";
import { useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import Footer from "@/components/footer";
import Close from "@/components/home/close";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import { ProductBreadcrumb } from "@/components/ledger/product-breadcrumb";
import { SpecSheet } from "@/components/ledger/spec-sheet";
import { StatFigure } from "@/components/ledger/stat-figure";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { getMiniFwCopy, miniFwSpecs } from "@/data/mini-fw-ai";
import { demoHref } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export default function MiniFWAIPage() {
  const t = useTranslations();
  const locale = useLocale();
  const copy = getMiniFwCopy(locale);
  const [activeSector, setActiveSector] = useState<string>("hospital");
  const currentSector =
    copy.sectors.find((s) => s.id === activeSector) ?? copy.sectors[0];

  const selectSector = (id: string) => {
    setActiveSector(id);
    document.getElementById("sector-detail")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="font-sans">
      <Navbar />
      <main data-product="minifw">
        <ProductBreadcrumb
          homeLabel={t("productDetail.breadcrumb.home")}
          productsLabel={t("productDetail.breadcrumb.products")}
          current="MiniFW-AI®"
        />

        {/* Hero */}
        <Screen>
          <div className="grid grid-cols-1 items-start gap-10 pt-10 pb-20 lg:grid-cols-[55%_45%]">
            <div className="max-w-[588px]">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-chip uppercase text-sy-muted">
                  {copy.badge}
                </span>
                <span className="font-mono text-mono-caps uppercase text-sy-muted">
                  {copy.bySydeco}
                </span>
              </div>
              <h1 className="mt-6 text-display text-sy-ink" data-enter="1">
                MiniFW-AI®
              </h1>
              <p className="mt-6 max-w-[540px] text-lead text-sy-muted" data-enter="2">
                {copy.heroLead}
              </p>
              <div
                className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-3"
                data-enter="3"
              >
                <Button asChild>
                  <Link href={demoHref("mini-fw-ai")}>{copy.primaryCta}</Link>
                </Button>
                <Link
                  href="/products"
                  className={cn(
                    "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                    linkFocus
                  )}
                >
                  {copy.secondaryCta}
                  <ArrowRight
                    aria-hidden
                    className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>

            <div className="rounded-stage bg-sy-wash p-6 lg:p-8" data-enter="7">
              <div className="flex justify-center">
                <div className="flex aspect-square w-[280px] max-w-full items-center justify-center border border-sy-hairline bg-sy-paper p-8">
                  <Image
                    src="/products/MiniFW-AI.png"
                    alt="MiniFW-AI"
                    width={216}
                    height={216}
                    sizes="216px"
                    className="size-full object-contain"
                    priority
                  />
                </div>
              </div>
              <p className="mt-6 text-center font-mono text-mono-caps uppercase text-sy-accent-text">
                {copy.plateCaption}
              </p>
            </div>
          </div>
        </Screen>

        {/* Dark Band — the single dark band on the page */}
        <section className="bg-sy-inv-bg text-sy-inv-ink">
          <div className="mx-auto max-w-[1440px] py-20 wrap-pad">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
              {copy.stats.map((stat) => (
                <StatFigure
                  key={stat.caption}
                  figure={stat.figure}
                  caption={stat.caption}
                  source={stat.source}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Interactive Sector Switcher + Active Detail */}
        <Screen>
          <div id="sector-detail" className="py-24">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {copy.selectorTitle}
            </h2>
            <p
              className="mt-4 max-w-[54ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {copy.selectorLead}
            </p>

            {/* Sector Tabs (square controls) */}
            <div
              role="tablist"
              aria-label={copy.tablistLabel}
              className="mt-8 flex flex-wrap gap-2"
            >
              {copy.sectors.map((sector) => {
                const isActive = activeSector === sector.id;
                return (
                  <button
                    key={sector.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveSector(sector.id)}
                    className={cn(
                      "h-11 border px-5 text-button transition-colors",
                      linkFocus,
                      isActive
                        ? "border-sy-accent bg-sy-accent text-sy-accent-ink"
                        : "border-sy-control-line bg-sy-paper text-sy-ink hover:bg-sy-wash"
                    )}
                  >
                    {sector.name}
                  </button>
                );
              })}
            </div>

            {/* Active Sector Detail */}
            <div className="mt-10 grid grid-cols-1 items-start gap-10 border-t border-sy-hairline pt-10 lg:grid-cols-[51%_49%]">
              <div className="max-w-[588px]">
                <h3 className="text-h3 text-sy-ink">
                  MiniFW-AI {currentSector.name}
                </h3>
                <p className="mt-2 font-mono text-mono-caps uppercase text-sy-accent-text">
                  {currentSector.tagline}
                </p>
                <p className="mt-5 max-w-[54ch] text-body text-sy-muted">
                  {currentSector.longDescription}
                </p>

                <h4 className="mt-8 font-mono text-mono-label uppercase text-sy-muted">
                  {copy.featuresHead}
                </h4>
                <ul className="mt-3 divide-y divide-sy-hairline border-t border-sy-hairline">
                  {currentSector.features.map((feature) => (
                    <li key={feature} className="py-2.5 text-body-s text-sy-ink">
                      {feature}
                    </li>
                  ))}
                </ul>

                <h4 className="mt-8 font-mono text-mono-label uppercase text-sy-muted">
                  {copy.benefitsHead}
                </h4>
                <ul className="mt-3 divide-y divide-sy-hairline border-t border-sy-hairline">
                  {currentSector.benefits.map((benefit) => (
                    <li key={benefit} className="py-2.5 text-body-s text-sy-muted">
                      {benefit}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap items-center gap-x-9 gap-y-3">
                  <Button asChild>
                    <Link href={demoHref(currentSector.slug)}>{copy.contactCta}</Link>
                  </Button>
                  <Link
                    href={`/products/${currentSector.slug}`}
                    className={cn(
                      "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                      linkFocus
                    )}
                  >
                    {copy.productDetailLink}
                    <ArrowRight
                      aria-hidden
                      className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                </div>
              </div>

              <div className="rounded-stage bg-sy-wash p-6 lg:p-8">
                <SpecSheet head={copy.specsHead} rows={miniFwSpecs} />
                <div className="mt-6">
                  <a
                    href={currentSector.presentationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "group inline-flex h-11 items-center gap-2 text-button text-sy-accent-text hover:underline underline-offset-4",
                      linkFocus
                    )}
                  >
                    {copy.downloadPresentationPrefix} {currentSector.name}
                    <ArrowRight
                      aria-hidden
                      className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5"
                    />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Screen>

        {/* All Editions Overview */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {copy.allEditionsTitle}
            </h2>
            <p
              className="mt-4 max-w-[54ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {copy.allEditionsLead}
            </p>
            <div className="mt-10 grid grid-cols-1 gap-x-6 min-[768px]:grid-cols-2">
              {copy.sectors.map((sector, index) => (
                <div
                  key={sector.id}
                  data-reveal=""
                  style={
                    { "--sd": `${Math.min(160 + index * 80, 400)}ms` } as CSSProperties
                  }
                  className="sy-rule-t flex flex-col justify-between pt-6 pb-10"
                >
                  <div>
                    <h3 className="text-h3 text-sy-ink">MiniFW-AI {sector.name}</h3>
                    <p className="mt-3 max-w-[54ch] text-body-s text-sy-muted">
                      {sector.description}
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-2">
                    <button
                      type="button"
                      onClick={() => selectSector(sector.id)}
                      className={cn(
                        "inline-flex h-11 items-center font-mono text-mono-caps uppercase text-sy-accent-text hover:underline underline-offset-4",
                        linkFocus
                      )}
                    >
                      {copy.viewDetails}
                    </button>
                    <Link
                      href={`/products/${sector.slug}`}
                      className={cn(
                        "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                        linkFocus
                      )}
                    >
                      {copy.productPageLink}
                      <ArrowRight
                        aria-hidden
                        className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5"
                      />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Close href={demoHref("mini-fw-ai")} className="border-t border-sy-hairline" />
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
