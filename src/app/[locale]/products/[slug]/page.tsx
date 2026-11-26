import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import Footer from "@/components/footer";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import { SpecSheet } from "@/components/ledger/spec-sheet";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { getProductBySlug } from "@/data/products";
import { DEMO_HREF } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

// Datasheets that exist in public/products/ — every other slug hides the link.
const datasheets: Record<string, string> = {
  archangel: "/products/Archangel Presentation.pdf",
  "legal-doc-verifier": "/products/Legal-Doc-Verifier Presentation.pdf",
  "ritapi-v-sentinel": "/products/RitAPI V-Sentinel.pdf",
  "mini-fw-ai-establishments": "/products/MiniFW-AI_Establishments.pdf",
  "mini-fw-ai-financial": "/products/MiniFW-AI_Financial.pdf",
  "mini-fw-ai-government": "/products/MiniFW-AI_Government.pdf",
  "mini-fw-ai-hospital": "/products/MiniFW-AI_Hospitals.pdf",
  "mini-fw-ai-legal": "/products/MiniFW-AI_Legal.pdf",
  "mini-fw-ai-school": "/products/MiniFW-AI_Schools.pdf",
};

// The merged [data-product] accent blocks are keyed by product line, not slug.
const zoneKey = (slug: string) =>
  slug.startsWith("mini-fw-ai-")
    ? "minifw"
    : slug === "ritapi-v-sentinel"
      ? "ritapi"
      : slug;

// DESIGN.md §Product brands & Neutral Logo Rule: product mark on paper plate,
// MiniFW editions use the exported MiniFW-AI mark, products without a logo take the Sydeco plate.
function plateAsset(slug: string, image: string, useIconInsteadOfImage?: boolean) {
  if (slug.startsWith("mini-fw-ai-")) {
    return { src: "/products/MiniFW-AI.png", alt: "MiniFW-AI", isSydeco: false };
  }
  if (useIconInsteadOfImage || !image.startsWith("/products/")) {
    return { src: "/logo-sydeco.png", alt: "Sydeco", isSydeco: true };
  }
  return { src: image, alt: "", isSydeco: false };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const t = await getTranslations("productDetail");
  const datasheet = datasheets[slug];
  const plate = plateAsset(slug, product.image, product.useIconInsteadOfImage);

  const isContactSales = /^contact sales$/i.test(product.price);
  const isInPreparation = /^in preparation$/i.test(product.price);
  // Ruling: "FROM" only when the price is monthly; the price itself stays verbatim.
  const priceLine = /\/month$/i.test(product.price)
    ? `FROM ${product.price}`
    : product.price;

  // Ruling: bundled in All In One when that bundle's own list names this product.
  const allInOne = getProductBySlug("all-in-one");
  const bundled = Boolean(
    allInOne?.bundledProducts?.some((entry) =>
      entry.name.toLowerCase().startsWith(product.name.toLowerCase())
    )
  );

  return (
    <div className="font-sans">
      <Navbar />
      <main data-product={zoneKey(slug)}>
        <Screen>
          <div className="grid grid-cols-1 items-start gap-10 pt-10 pb-20 lg:grid-cols-[51%_49%]">
            <div className="max-w-[588px]">
              <div className="flex flex-wrap items-center gap-3">
                <p className="w-fit rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-label uppercase text-sy-muted">
                  {product.category}
                </p>
                <span className="font-mono text-mono-caps uppercase text-sy-muted">
                  {t("bySydeco")}
                </span>
              </div>
              <h1 className="mt-6 text-display text-sy-ink">{product.name}</h1>
              <p className="mt-6 max-w-[519px] text-lead text-sy-muted">
                {product.longDescription}
              </p>
              {isInPreparation ? (
                <p className="mt-10 w-fit rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-chip uppercase text-sy-muted">
                  {product.price}
                </p>
              ) : !isContactSales ? (
                <p className="mt-10 font-mono text-mono-label uppercase text-sy-ink">
                  {priceLine}
                </p>
              ) : null}
              <div className="mt-6 flex flex-wrap items-center gap-x-9 gap-y-2">
                <Button asChild>
                  <Link href={DEMO_HREF}>
                    {isContactSales || isInPreparation
                      ? t("contactSales")
                      : t("requestDemo")}
                  </Link>
                </Button>
                {datasheet && (
                  <a
                    href={datasheet}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                      linkFocus
                    )}
                  >
                    {t("readDatasheet")}
                    <ArrowRight
                      aria-hidden
                      className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5"
                    />
                  </a>
                )}
              </div>
              <h2 className="mt-10 font-mono text-mono-label uppercase text-sy-muted">
                {t("whatItDoes")}
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {product.features.map((feature) => (
                  <li
                    key={feature}
                    className="rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-chip uppercase text-sy-muted"
                  >
                    {feature}
                  </li>
                ))}
              </ul>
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
                  label,
                  value,
                }))}
                className="mt-8"
              />
            </div>
          </div>
        </Screen>
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
