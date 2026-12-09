import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import Footer from "@/components/footer";
import Close from "@/components/home/close";
import { Screen } from "@/components/home/screen";
import { RegisterRow } from "@/components/ledger/register-row";
import Navbar from "@/components/navbar";
import { getProductBySlug } from "@/data/products";
import { pageMetadata } from "@/lib/site";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

const productsMeta: Record<string, { title: string; description: string }> = {
  en: {
    title: "Products Register",
    description:
      "Sovereign cybersecurity and AI catalog by PT Sydeco: Archangel firewall, Sydecloud storage, RitAPI WAF, MiniFW-AI, and on-prem ML.",
  },
  fr: {
    title: "Registre des Produits",
    description:
      "Catalogue souverain de cybersécurité et d'IA PT Sydeco : pare-feu Archangel, stockage Sydecloud, WAF RitAPI, MiniFW-AI et IA sur site.",
  },
  id: {
    title: "Daftar Produk",
    description:
      "Katalog keamanan siber dan AI berdaulat PT Sydeco: firewall Archangel, penyimpanan Sydecloud, WAF RitAPI, MiniFW-AI, dan ML on-premise.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(productsMeta[locale] ?? productsMeta.en);
}

type Register = {
  id: string;
  head: string;
  products: { slug: string; spec: string; price?: string; description?: string }[];
};

export default async function ProductsPage() {
  const t = await getTranslations("productsPage");
  const registers = t.raw("registers") as Register[];

  // Preserve strict 01..06 reading order on mobile and balanced 7 vs 9 entries on desktop.
  const leftColumn = registers.slice(0, 1);
  const rightColumn = registers.slice(1);

  return (
    <div className="font-sans">
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Screen>
          <div className="pt-8 pb-24 lg:pt-10">
            <h1 className="text-h2 text-sy-ink" data-enter="1">
              {t("h2")}
            </h1>
            <p className="mt-4 text-lead-s text-sy-muted" data-enter="2">
              {t("lead")}
            </p>

            {/* Sovereign Ledger Register Index Strip */}
            <nav
              aria-label="Product registers"
              data-enter="3"
              className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-b border-sy-hairline py-3"
            >
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {registers.map((register, index) => (
                  <a
                    key={register.id}
                    href={`#${register.id}`}
                    className={cn(
                      "sy-nav-rule inline-flex min-h-11 items-center gap-2 font-mono text-mono-chip uppercase text-sy-muted hover:text-sy-ink",
                      linkFocus
                    )}
                  >
                    <span className="text-sy-accent-text">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{register.head}</span>
                  </a>
                ))}
              </div>
              <span className="font-mono text-mono-caps uppercase text-sy-accent-text">
                {t("airGappedBadge")}
              </span>
            </nav>

            <div className="mt-10 grid gap-x-10 gap-y-10 min-[1024px]:grid-cols-2">
              {[leftColumn, rightColumn].map((column, columnIndex) => (
                <div key={columnIndex} className="space-y-10">
                  {column.map((register, index) => (
                    <div
                      key={register.id}
                      id={register.id}
                      data-reveal=""
                      style={
                        {
                          "--sd": `${Math.min((columnIndex * 2 + index) * 60, 240)}ms`,
                        } as CSSProperties
                      }
                    >
                      <h2 className="mb-3 font-mono text-mono-caps uppercase text-sy-muted">
                        {register.head}
                      </h2>
                      <div className="border-t border-sy-hairline">
                        {register.products.map((row) => {
                          const product = getProductBySlug(row.slug);
                          if (!product) return null;
                          return (
                            <RegisterRow
                              key={row.slug}
                              name={product.name}
                              description={row.description ?? product.description}
                              href={`/products/${product.slug}`}
                              spec={row.spec}
                              price={row.price ?? product.price}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <p className="mt-8 font-mono text-mono-data text-sy-muted">{t("proofLine")}</p>
          </div>
        </Screen>

        <Close className="border-t border-sy-hairline" />
      </main>
      <Footer />
    </div>
  );
}
