import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import Footer from "@/components/footer";
import { Screen } from "@/components/home/screen";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { additionalServices, mainServices, processSteps } from "@/data/services";
import { DEMO_HREF, TAPLINK_HREF } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/site";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Security Services",
  description:
    "24/7 SOC monitoring, penetration testing, incident response, compliance audits, and on-premise deployment services by PT Sydeco.",
});

export default function ServicesPage() {
  const t = useTranslations("servicesPage");
  const nav = useTranslations("navigation");

  return (
    <div className="font-sans">
      <Navbar />
      <main id="main" tabIndex={-1}>
        {/* 1. Statement Hero */}
        <Screen className="min-[1024px]:min-h-0">
          <div className="pt-10 pb-20">
            <h1 className="whitespace-pre-line text-display text-sy-ink" data-enter="1">
              {t("hero.title")}
            </h1>
            <p className="mt-6 max-w-[68ch] text-lead text-sy-muted" data-enter="2">
              {t("hero.description")}
            </p>
            <div
              className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-3"
              data-enter="3"
            >
              <Button asChild>
                <Link href={DEMO_HREF}>{nav("requestDemo")}</Link>
              </Button>
              <a
                href={TAPLINK_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                  linkFocus
                )}
              >
                {t("cta.contactSales")}
                <ArrowRight
                  aria-hidden
                  className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                />
              </a>
            </div>
            <p
              className="mt-8 font-mono text-mono-data text-sy-muted"
              data-enter="5"
            >
              {t("proofLine")}
            </p>
          </div>
        </Screen>

        {/* 2. Core Security Services — all 6 services × 5 features */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {t("mainServices.title")}
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("mainServices.description")}
            </p>

            <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-2">
              {mainServices.map((service, index) => (
                <article
                  key={service.num}
                  data-reveal=""
                  style={
                    { "--sd": `${Math.min(160 + index * 80, 400)}ms` } as CSSProperties
                  }
                  className="sy-rule-t pt-6 pb-6"
                >
                  <p className="font-mono text-mono-data text-sy-muted">
                    {service.num}
                  </p>
                  <h3 className="mt-3 text-h3 text-sy-ink">{service.title}</h3>
                  <p className="mt-3 max-w-[56ch] text-body-s text-sy-muted">
                    {service.description}
                  </p>
                  <p className="mt-6 font-mono text-mono-caps uppercase text-sy-muted">
                    {t("mainServices.keyFeatures")}
                  </p>
                  <ul className="mt-2 border-t border-sy-hairline">
                    {service.features.map((feature) => (
                      <li key={feature}>
                        <Link
                          href={DEMO_HREF}
                          className={cn(
                            "group flex min-h-11 items-center justify-between gap-4 border-b border-sy-hairline py-2 text-body-s text-sy-ink transition-colors hover:bg-sy-wash",
                            linkFocus
                          )}
                        >
                          <span>{feature}</span>
                          <ArrowRight
                            aria-hidden
                            className="size-[18px] shrink-0 text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                          />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Additional Specialized Services — single dark band on /services */}
        <section className="bg-sy-inv-bg text-sy-inv-ink">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-inv-ink" data-reveal="">
              {t("additionalServices.title")}
            </h2>
            <div className="mt-12 grid grid-cols-1 gap-y-8 border-t border-sy-inv-surface pt-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-0">
              {additionalServices.map((service, index) => (
                <div
                  key={service.num}
                  data-reveal=""
                  style={{ "--sd": `${160 + index * 80}ms` } as CSSProperties}
                  className="border-b border-sy-inv-surface pb-6 lg:border-r lg:border-b-0 lg:px-6 lg:pb-0 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
                >
                  <p className="font-mono text-mono-data text-sy-inv-accent">
                    {service.num}
                  </p>
                  <h3 className="mt-4 text-title text-sy-inv-ink">{service.title}</h3>
                  <p className="mt-3 text-body-s text-sy-inv-muted">
                    {service.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Process Section */}
        <section className="bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {t("process.title")}
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("process.description")}
            </p>
            <ol className="mt-12 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {processSteps.map((step, index) => (
                <li
                  key={step.step}
                  data-reveal=""
                  style={{ "--sd": `${160 + index * 80}ms` } as CSSProperties}
                  className="sy-rule-t pt-6 pb-4"
                >
                  <p className="font-mono text-mono-label text-sy-accent-text">
                    {step.step}
                  </p>
                  <h3 className="mt-3 text-title text-sy-ink">{step.title}</h3>
                  <p className="mt-2 text-body-s text-sy-muted">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 5. Closing CTA */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink">{t("cta.title")}</h2>
            <p className="mt-4 max-w-[68ch] text-lead text-sy-muted">
              {t("cta.description")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-9 gap-y-3">
              <Button asChild>
                <Link href={DEMO_HREF}>{nav("requestDemo")}</Link>
              </Button>
              <a
                href={TAPLINK_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                  linkFocus
                )}
              >
                {t("cta.contactSales")}
                <ArrowRight
                  aria-hidden
                  className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                />
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
