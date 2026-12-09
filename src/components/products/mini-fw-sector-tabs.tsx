"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight } from "lucide-react";

import AddToCartButton from "@/components/add-to-cart-button";
import { SpecSheet } from "@/components/ledger/spec-sheet";
import { WhatsappSalesButton } from "@/components/products/whatsapp-sales-button";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export interface MiniFwSectorItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  longDescription: string;
  features: string[];
  benefits: string[];
  defaultPlanCode: string | null;
  demoHref: string;
  presentationUrl: string;
}

export interface MiniFwSectorTabsProps {
  sectors: MiniFwSectorItem[];
  tablistLabel: string;
  featuresHead: string;
  benefitsHead: string;
  buyNowLabel: string;
  contactCta: string;
  productDetailLink: string;
  specsHead: string;
  specs: { label: string; value: string }[];
  downloadPresentationPrefix: string;
}

/** Interactive WAI-ARIA sector tablist and detail panel for MiniFW-AI. */
export function MiniFwSectorTabs({
  sectors,
  tablistLabel,
  featuresHead,
  benefitsHead,
  buyNowLabel,
  contactCta,
  productDetailLink,
  specsHead,
  specs,
  downloadPresentationPrefix,
}: MiniFwSectorTabsProps) {
  const [activeSector, setActiveSector] = useState<string>(
    () => sectors.find((s) => s.id === "hospital")?.id ?? sectors[0]?.id ?? ""
  );
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % sectors.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + sectors.length) % sectors.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = sectors.length - 1;
    }
    if (nextIndex === null) return;

    e.preventDefault();
    const next = sectors[nextIndex];
    if (!next) return;
    setActiveSector(next.id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <>
      {/* Sector Tabs (square controls) */}
      <div
        role="tablist"
        aria-label={tablistLabel}
        className="mt-8 flex flex-wrap gap-2"
      >
        {sectors.map((sector, index) => {
          const isActive = activeSector === sector.id;
          return (
            <button
              key={sector.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`sector-tab-${sector.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`sector-panel-${sector.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveSector(sector.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "h-11 border px-5 text-button transition-colors motion-reduce:transition-none active:opacity-90",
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
      {sectors.map((sector) => {
        const isActive = activeSector === sector.id;
        return (
          <div
            key={sector.id}
            id={`sector-panel-${sector.id}`}
            role="tabpanel"
            aria-labelledby={`sector-tab-${sector.id}`}
            tabIndex={0}
            hidden={!isActive}
            className={cn(
              !isActive && "hidden",
              "mt-10 grid grid-cols-1 items-start gap-10 border-t border-sy-hairline pt-10 lg:grid-cols-[51%_49%]"
            )}
          >
            <div className="max-w-[588px]">
              <h3 className="text-h3 text-sy-ink">
                MiniFW-AI {sector.name}
              </h3>
              <p className="mt-2 font-mono text-mono-caps uppercase text-sy-accent-text">
                {sector.tagline}
              </p>
              <p className="mt-5 max-w-[54ch] text-body text-sy-muted">
                {sector.longDescription}
              </p>

              <h4 className="mt-8 font-mono text-mono-label uppercase text-sy-muted">
                {featuresHead}
              </h4>
              <ul className="mt-3 divide-y divide-sy-hairline border-t border-sy-hairline">
                {sector.features.map((feature) => (
                  <li key={feature} className="py-2.5 text-body-s text-sy-ink">
                    {feature}
                  </li>
                ))}
              </ul>

              <h4 className="mt-8 font-mono text-mono-label uppercase text-sy-muted">
                {benefitsHead}
              </h4>
              <ul className="mt-3 divide-y divide-sy-hairline border-t border-sy-hairline">
                {sector.benefits.map((benefit) => (
                  <li key={benefit} className="py-2.5 text-body-s text-sy-muted">
                    {benefit}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-x-9 gap-y-3">
                {sector.defaultPlanCode && (
                  <div className="w-full sm:w-auto sm:min-w-[180px]">
                    <AddToCartButton
                      slug={sector.slug}
                      planCode={sector.defaultPlanCode}
                      label={buyNowLabel}
                    />
                  </div>
                )}
                <Button asChild variant={sector.defaultPlanCode ? "outline" : "default"}>
                  <Link href={sector.demoHref}>{contactCta}</Link>
                </Button>
                <WhatsappSalesButton productName={`MiniFW-AI ${sector.name}`} />
                <Link
                  href={`/products/${sector.slug}`}
                  className={cn(
                    "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                    linkFocus
                  )}
                >
                  {productDetailLink}
                  <ArrowRight
                    aria-hidden
                    className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>

            <div className="rounded-stage bg-sy-wash p-6 lg:p-8">
              <SpecSheet head={specsHead} rows={specs} />
              <div className="mt-6">
                <a
                  href={sector.presentationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "group inline-flex h-11 items-center gap-2 text-button text-sy-accent-text hover:underline underline-offset-4",
                    linkFocus
                  )}
                >
                  {downloadPresentationPrefix} {sector.name}
                  <ArrowRight
                    aria-hidden
                    className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                  />
                </a>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
