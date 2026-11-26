import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import Footer from "@/components/footer";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import { RegisterRow } from "@/components/ledger/register-row";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { getProductBySlug } from "@/data/products";
import { DEMO_HREF } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { productPlateAsset } from "@/lib/product-plate";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

type Register = {
  head: string;
  products: { slug: string; spec: string; price: string }[];
};

export default function ProductsPage() {
  const t = useTranslations("productsPage");
  const registers = t.raw("registers") as Register[];

  return (
    <div className="font-sans">
      <Navbar />
      <main>
        <Screen>
          <div className="pt-10 pb-24">
            <h1 className="text-h2 text-sy-ink" data-reveal="">
              {t("h2")}
            </h1>
            <p
              className="mt-4 text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("lead")}
            </p>
            {/* halves at wrap-0 and wrap-732: three registers per column, FIREWALLS first */}
            <div className="mt-8 grid gap-x-8 gap-y-10 min-[1024px]:grid-cols-2">
              {[registers.slice(0, 3), registers.slice(3)].map((column, columnIndex) => (
                <div key={columnIndex} className="space-y-10">
                  {column.map((register, index) => (
                    <div
                      key={register.head}
                      data-reveal=""
                      style={
                        {
                          "--sd": `${Math.min(160 + (columnIndex * 3 + index) * 80, 400)}ms`,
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
                          const plate = productPlateAsset(
                            product.slug,
                            product.image,
                            product.useIconInsteadOfImage
                          );
                          return (
                            <RegisterRow
                              key={row.slug}
                              name={product.name}
                              description={product.description}
                              plateSrc={plate.src}
                              href={`/products/${product.slug}`}
                              spec={row.spec}
                              price={row.price}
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

        {/* Closing CTA migrated from old products page */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink">{t("cta.title")}</h2>
            <p className="mt-4 max-w-[68ch] text-lead text-sy-muted">
              {t("cta.description")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-9 gap-y-3">
              <Button asChild>
                <Link href={DEMO_HREF}>{t("cta.requestDemo")}</Link>
              </Button>
              <Link
                href="/services"
                className={cn(
                  "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                  linkFocus
                )}
              >
                {t("cta.exploreServices")}
                <ArrowRight
                  aria-hidden
                  className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
