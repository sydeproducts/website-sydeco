import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import Footer from "@/components/footer";
import Close from "@/components/home/close";
import { Screen } from "@/components/home/screen";
import { ProductBreadcrumb } from "@/components/ledger/product-breadcrumb";
import { StatFigure } from "@/components/ledger/stat-figure";
import Navbar from "@/components/navbar";
import { MiniFwSectorTabs } from "@/components/products/mini-fw-sector-tabs";
import { Button } from "@/components/ui/button";
import { getDefaultCheckoutPlan } from "@/data/commerce-plans";
import { getMiniFwCopy, miniFwPresentationUrl, miniFwSpecs } from "@/data/mini-fw-ai";
import { demoHref } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/site";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

const meta: Record<string, { title: string; description: string }> = {
  en: {
    title: "MiniFW-AI Sector Firewalls",
    description:
      "Six sector-tuned AI firewalls for government, financial institutions, hospitals, schools, legal practices, and establishments.",
  },
  fr: {
    title: "Pare-feu Sectoriels MiniFW-AI",
    description:
      "Six pare-feu IA adaptés aux secteurs : gouvernement, finance, hôpitaux, écoles, cabinets juridiques et établissements.",
  },
  id: {
    title: "Firewall Sektor MiniFW-AI",
    description:
      "Enam firewall AI yang disesuaikan per sektor untuk pemerintahan, keuangan, rumah sakit, sekolah, hukum, dan institusi.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(meta[locale] ?? meta.en);
}

export default async function MiniFWAIPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations();
  const copy = getMiniFwCopy(locale);
  const sectors = copy.sectors.map((sector) => ({
    id: sector.id,
    slug: sector.slug,
    name: sector.name,
    tagline: sector.tagline,
    longDescription: sector.longDescription,
    features: sector.features,
    benefits: sector.benefits,
    defaultPlanCode: getDefaultCheckoutPlan(sector.slug)?.code ?? null,
    demoHref: demoHref(sector.slug),
    presentationUrl: miniFwPresentationUrl(sector.id),
  }));

  return (
    <div className="font-sans">
      <Navbar />
      <main id="main" tabIndex={-1} data-product="minifw">
        <ProductBreadcrumb
          homeLabel={t("productDetail.breadcrumb.home")}
          productsLabel={t("productDetail.breadcrumb.products")}
          current="MiniFW-AI®"
        />

        {/* Hero */}
        <Screen className="min-[1024px]:min-h-0">
          <div className="grid grid-cols-1 items-start gap-10 pt-10 pb-20 lg:grid-cols-[55%_45%]">
            <div className="max-w-[588px]">
              <h1 className="text-display text-sy-ink" data-enter="1">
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
                    className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                  />
                </Link>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-chip uppercase text-sy-muted">
                  {copy.badge}
                </span>
                <span className="font-mono text-mono-caps uppercase text-sy-muted">
                  {copy.bySydeco}
                </span>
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
        <Screen className="min-[1024px]:min-h-0">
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

            <MiniFwSectorTabs
              sectors={sectors}
              tablistLabel={copy.tablistLabel}
              featuresHead={copy.featuresHead}
              benefitsHead={copy.benefitsHead}
              buyNowLabel={t("productDetail.cta.buyNow")}
              contactCta={copy.contactCta}
              productDetailLink={copy.productDetailLink}
              specsHead={copy.specsHead}
              specs={miniFwSpecs}
              downloadPresentationPrefix={copy.downloadPresentationPrefix}
            />
          </div>
        </Screen>

        <Close href={demoHref("mini-fw-ai")} className="border-t border-sy-hairline" />
      </main>
      <Footer />
    </div>
  );
}
