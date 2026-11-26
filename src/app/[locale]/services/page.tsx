import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import Footer from "@/components/footer";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import Navbar from "@/components/navbar";
import { DEMO_HREF } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

type ServiceRegister = {
  head: string;
  items: string[];
};

export default function ServicesPage() {
  const t = useTranslations("servicesPage");
  const registers = t.raw("registers") as ServiceRegister[];

  return (
    <div className="font-sans">
      <Navbar />
      <main>
        <Screen>
          <div className="grid grid-cols-1 items-start gap-12 pt-10 pb-24 lg:grid-cols-[44%_56%]">
            {/* Left statement */}
            <div className="max-w-[480px]">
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
              <div
                className="mt-8"
                data-reveal=""
                style={{ "--sd": "160ms" } as CSSProperties}
              >
                <Link
                  href={DEMO_HREF}
                  className={cn(
                    "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                    linkFocus
                  )}
                >
                  {t("cta")}
                  <ArrowRight
                    aria-hidden
                    className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
              <p
                className="mt-8 font-mono text-mono-data text-sy-muted"
                data-reveal=""
                style={{ "--sd": "240ms" } as CSSProperties}
              >
                {t("proofLine")}
              </p>
              <p className="mt-4 font-mono text-mono-caps uppercase text-sy-accent-text">
                {t("leadLabel")}
              </p>
            </div>

            {/* Right: four service registers as ruled lists */}
            <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2">
              {registers.map((register, index) => (
                <div
                  key={register.head}
                  data-reveal=""
                  style={
                    { "--sd": `${Math.min(160 + index * 80, 400)}ms` } as CSSProperties
                  }
                >
                  <h2 className="mb-3 font-mono text-mono-caps uppercase text-sy-muted">
                    {register.head}
                  </h2>
                  <ul className="border-t border-sy-hairline">
                    {register.items.map((item) => (
                      <li key={item}>
                        <Link
                          href={DEMO_HREF}
                          className={cn(
                            "group flex min-h-11 items-center justify-between gap-4 border-b border-sy-hairline py-2.5 text-body-s text-sy-ink transition-colors hover:bg-sy-wash",
                            linkFocus
                          )}
                        >
                          <span>{item}</span>
                          <ArrowRight
                            aria-hidden
                            className="size-[18px] shrink-0 text-sy-accent transition-transform group-hover:translate-x-0.5"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </Screen>
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
