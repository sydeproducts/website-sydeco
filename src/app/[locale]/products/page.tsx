import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";

import Footer from "@/components/footer";
import Close from "@/components/home/close";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import { RegisterRow } from "@/components/ledger/register-row";
import Navbar from "@/components/navbar";
import { getProductBySlug } from "@/data/products";

type Register = {
  id: string;
  head: string;
  products: { slug: string; spec: string; price?: string; description?: string }[];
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
                      key={register.id}
                      id={register.id}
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
      <Motion />
    </div>
  );
}
