import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import Footer from "@/components/footer";
import { Screen } from "@/components/home/screen";
import { ProductBreadcrumb } from "@/components/ledger/product-breadcrumb";
import { SpecSheet } from "@/components/ledger/spec-sheet";
import Navbar from "@/components/navbar";
import AddToCartButton from "@/components/add-to-cart-button";
import { Button } from "@/components/ui/button";
import { getDefaultCheckoutPlan } from "@/data/commerce-plans";
import { getProductBySlug } from "@/data/products";
import { demoHref, whatsappHref } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { productPlateAsset } from "@/lib/product-plate";
import { pageMetadata } from "@/lib/site";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) {
    return pageMetadata({
      title: "Product Not Found",
      description: "The requested PT Sydeco product record could not be found.",
    });
  }
  const desc = (product.longDescription || product.description).slice(0, 155);
  return pageMetadata({
    title: product.name,
    description: desc,
  });
}

// The merged [data-product] accent blocks are keyed by product line, not slug.
const zoneKey = (slug: string) =>
  slug.startsWith("mini-fw-ai-")
    ? "minifw"
    : slug === "ritapi-v-sentinel"
      ? "ritapi"
      : slug;

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const t = await getTranslations("productDetail");
  const datasheet =
    product.downloadUrl && product.downloadUrl !== "#" ? product.downloadUrl : undefined;
  const plate = productPlateAsset(slug, product.image, product.useIconInsteadOfImage);
  const archangel = slug === "archangel" && t.has("archangel.category")
    ? t.raw("archangel") as {
        category: string;
        description: string;
        specs: Record<string, [label: string, value?: string]>;
        features: string[];
        benefits: string[];
      }
    : null;
  const datasheetLabel = archangel ? t("readEnglishDatasheet") : t("readDatasheet");
  const benefits = archangel?.benefits ?? product.benefits;
  const defaultPlan = getDefaultCheckoutPlan(slug);

  const isContactSales = /^contact sales$/i.test(product.price);
  const isInPreparation = /^in preparation$/i.test(product.price);
  const monthlyPrice = product.price.match(/^(.+)\/month$/i);
  const yearlyPrice = product.price.match(/^(.+)\/year$/i);
  const priceLine = monthlyPrice
    ? t("monthlyFrom", { price: monthlyPrice[1] })
    : yearlyPrice
      ? t("yearlyFrom", { price: yearlyPrice[1] })
      : product.price;

  const allInOne = getProductBySlug("all-in-one");
  const bundled = Boolean(
    allInOne?.bundledProducts?.some((entry) =>
      entry.name.toLowerCase().startsWith(product.name.toLowerCase())
    )
  );

  return (
    <div className="font-sans">
      <Navbar />
      <main id="main" tabIndex={-1} data-product={zoneKey(slug)}>
        <ProductBreadcrumb
          homeLabel={t("breadcrumb.home")}
          productsLabel={t("breadcrumb.products")}
          current={product.name}
        />

        {/* 1. Hero + Product Stage & Verbatim Spec Sheet */}
        <Screen>
          <div className="grid grid-cols-1 items-start gap-10 pt-10 pb-20 lg:grid-cols-[51%_49%]">
            <div className="max-w-[588px]">
              <div className="flex flex-wrap items-center gap-3">
                <p className="w-fit rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-label uppercase text-sy-muted">
                  {archangel?.category ?? product.category}
                </p>
                <span className="font-mono text-mono-caps uppercase text-sy-muted">
                  {t("bySydeco")}
                </span>
              </div>
              <h1 className="mt-6 text-display text-sy-ink">{product.name}</h1>
              <p className="mt-6 max-w-[519px] text-lead text-sy-muted">
                {archangel?.description ?? product.longDescription}
              </p>
              {isInPreparation ? (
                <p className="mt-10 w-fit rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-chip uppercase text-sy-muted">
                  {t("inPreparation")}
                </p>
              ) : !isContactSales ? (
                <p className="mt-10 font-mono text-mono-label uppercase text-sy-ink">
                  {priceLine}
                </p>
              ) : null}
              <div className="mt-6 flex flex-wrap items-center gap-x-9 gap-y-2">
                {defaultPlan && (
                  <div className="w-full sm:w-auto sm:min-w-[180px]">
                    <AddToCartButton
                      slug={slug}
                      planCode={defaultPlan.code}
                      label={t("cta.buyNow")}
                    />
                  </div>
                )}
                <Button asChild variant={defaultPlan ? "outline" : "default"}>
                  <Link href={demoHref(slug)}>
                    {isContactSales || isInPreparation
                      ? t("contactSales")
                      : t("requestDemo")}
                  </Link>
                </Button>
                {(isContactSales || isInPreparation) && (
                  <Button asChild variant="outline">
                    <a
                      href={whatsappHref(product.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t("whatsappSales")}
                    </a>
                  </Button>
                )}
                {datasheet && (
                  <a
                    href={datasheet}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                      linkFocus
                    )}
                  >
                    {datasheetLabel}
                    <ArrowRight
                      aria-hidden
                      className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                    />
                  </a>
                )}
              </div>
              {bundled && (
                <p className="mt-8 font-mono text-mono-caps uppercase text-sy-accent-text">
                  {t("bundled")}
                </p>
              )}
            </div>

            <div className="rounded-stage bg-sy-wash p-6 lg:p-8">
              <div className="flex justify-center">
                <div className="flex aspect-square w-[280px] max-w-full items-center justify-center border border-sy-hairline bg-sy-paper p-6">
                  {plate.isSydeco ? (
                    <Image
                      src={plate.src}
                      alt={plate.alt}
                      width={160}
                      height={160}
                      className="h-40 w-auto"
                    />
                  ) : (
                    <Image
                      src={plate.src}
                      alt={plate.alt || product.name}
                      width={232}
                      height={232}
                      className="size-full object-contain"
                      priority
                    />
                  )}
                </div>
              </div>
              <SpecSheet
                head={t("specifications")}
                rows={Object.entries(product.specifications).map(([label, value]) => ({
                  label: archangel?.specs[label]?.[0] ?? label,
                  value: archangel?.specs[label]?.[1] ?? value,
                }))}
                className="mt-8"
              />
            </div>
          </div>
        </Screen>

        {/* 2. Embedded PDF Presentation Viewer (migrated from old site) */}
        {datasheet && (
          <section id="presentation" className="border-t border-sy-hairline bg-sy-bg">
            <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-h2 text-sy-ink" data-reveal="">
                    {t("presentationTitle", { productName: product.name })}
                  </h2>
                  <p className="mt-3 font-mono text-mono-data text-sy-muted">
                    {datasheet.split("/").pop()}
                  </p>
                </div>
                <a
                  href={datasheet}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "group inline-flex h-11 items-center gap-2 text-button text-sy-accent-text hover:underline underline-offset-4",
                    linkFocus
                  )}
                >
                  {datasheetLabel}
                  <ArrowRight
                    aria-hidden
                    className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                  />
                </a>
              </div>
              <div className="mt-8 overflow-hidden rounded-window border border-sy-hairline bg-sy-paper shadow-[0_14px_32px_rgba(18,23,26,0.20)]">
                <div className="aspect-[16/10] w-full bg-sy-surface">
                  <iframe
                    src={`${datasheet}#toolbar=0&navpanes=0&statusbar=0&scrollbar=0`}
                    title={t("presentationTitle", { productName: product.name })}
                    className="size-full"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 3. Key Features — full hairline-ruled ledger */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {t("features.title")}
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("features.description", { productName: product.name })}
            </p>
            <ul className="mt-10 grid grid-cols-1 gap-x-8 border-t border-sy-hairline md:grid-cols-2">
              {(archangel?.features ?? product.features).map((feature, index) => (
                <li
                  key={feature}
                  className="flex items-baseline gap-4 border-b border-sy-hairline py-4"
                >
                  <span className="font-mono text-mono-data text-sy-muted">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-body-s text-sy-ink">{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. Bundled Products Breakdown (All In One — migrated from old site) */}
        {product.bundledProducts && product.bundledProducts.length > 0 && (
          <section className="border-t border-sy-hairline bg-sy-bg">
            <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
              <h2 className="text-h2 text-sy-ink" data-reveal="">
                {t("bundleSection.title")}
              </h2>
              <p
                className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
                data-reveal=""
                style={{ "--sd": "80ms" } as CSSProperties}
              >
                {t("bundleSection.description", {
                  count: product.bundledProducts.length,
                })}
              </p>
              <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 lg:grid-cols-2">
                {product.bundledProducts.map((entry, index) => (
                  <article
                    key={entry.name}
                    data-reveal=""
                    style={{ "--sd": `${160 + index * 80}ms` } as CSSProperties}
                    className="sy-rule-t pt-6"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-4">
                      <h3 className="text-h3 text-sy-ink">{entry.name}</h3>
                      <span className="font-mono text-mono-label uppercase text-sy-accent-text">
                        {entry.individualPrice}
                      </span>
                    </div>
                    <p className="mt-3 text-body-s text-sy-muted">
                      {entry.description}
                    </p>
                    <h4 className="mt-6 font-mono text-mono-caps uppercase text-sy-muted">
                      {t("whatItDoes")}
                    </h4>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {entry.keyFeatures.map((feat) => (
                        <li
                          key={feat}
                          className="rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-chip uppercase text-sy-muted"
                        >
                          {feat}
                        </li>
                      ))}
                    </ul>
                    <dl className="mt-6 border-t border-sy-hairline font-mono">
                      {Object.entries(entry.specifications).map(([label, value]) => (
                        <div
                          key={label}
                          className="flex items-baseline justify-between gap-4 border-b border-sy-hairline py-2"
                        >
                          <dt className="text-mono-data text-sy-muted">{label}</dt>
                          <dd className="text-right text-mono-label text-sy-ink">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 5. Business Benefits (migrated from old site) */}
        {benefits.length > 0 && (
          <section className="border-t border-sy-hairline bg-sy-bg">
            <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
              <h2 className="text-h2 text-sy-ink" data-reveal="">
                {t("benefits.title")}
              </h2>
              <p
                className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
                data-reveal=""
                style={{ "--sd": "80ms" } as CSSProperties}
              >
                {t("benefits.description", { productName: product.name })}
              </p>
              <ol className="mt-10 grid grid-cols-1 gap-x-8 border-t border-sy-hairline md:grid-cols-2">
                {benefits.map((benefit, index) => (
                  <li
                    key={benefit}
                    className="flex items-baseline gap-4 border-b border-sy-hairline py-4"
                  >
                    <span className="font-mono text-mono-data text-sy-accent-text">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-body text-sy-ink">{benefit}</span>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}

        {/* 6. Closing CTA */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink">{t("cta.title")}</h2>
            <p className="mt-4 max-w-[68ch] text-lead text-sy-muted">
              {t("cta.description", { productName: product.name })}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-9 gap-y-3">
              <Button asChild>
                <Link href={demoHref(slug)}>
                  {isContactSales || isInPreparation
                    ? t("contactSales")
                    : t("requestDemo")}
                </Link>
              </Button>
              <Link
                href="/products"
                className={cn(
                  "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                  linkFocus
                )}
              >
                {t("allProducts")}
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
