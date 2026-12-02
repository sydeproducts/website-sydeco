import { Suspense } from "react";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import Footer from "@/components/footer";
import { DemoForm } from "@/components/demo/demo-form";
import { Screen } from "@/components/home/screen";
import Navbar from "@/components/navbar";
import { WHATSAPP_DISPLAY, whatsappHref } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/site";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Request a Demo",
  description:
    "Schedule an on-premise or private cloud security briefing with PT Sydeco for Archangel, RitAPI, Sydecloud, MiniFW-AI, or LightML.",
});

export default async function DemoPage() {
  const t = await getTranslations("demoPage");

  return (
    <div className="font-sans">
      <Navbar />
      <main id="main" tabIndex={-1}>
        <Screen>
          <div className="grid grid-cols-1 items-start gap-12 pt-10 pb-24 lg:grid-cols-[44%_56%]">
            <div className="max-w-[460px]">
              <h1 className="text-h2 text-sy-ink" data-enter="1">
                {t("h2")}
              </h1>
              <p className="mt-4 text-lead-s text-sy-muted" data-enter="2">
                {t("lead")}
              </p>
              <section className="mt-10" data-enter="3" aria-labelledby="demo-next">
                <h2 id="demo-next" className="text-h3 text-sy-ink">
                  {t("next.title")}
                </h2>
                <ol className="mt-4 border-t border-sy-hairline">
                  {(["1", "2", "3"] as const).map((n) => (
                    <li
                      key={n}
                      className="grid grid-cols-[2rem_1fr] gap-3 border-b border-sy-hairline py-4"
                    >
                      <span className="font-mono text-mono-data text-sy-muted">{n}</span>
                      <span className="text-body-s text-sy-ink">{t(`next.step${n}`)}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 text-body-xs text-sy-muted">
                  {t("privacy.text")}{" "}
                  <Link
                    href="/privacy-policy"
                    className={cn("text-sy-accent-text underline underline-offset-4", linkFocus)}
                  >
                    {t("privacy.link")}
                  </Link>
                </p>
              </section>
              <p className="mt-8 text-body-s text-sy-muted" data-enter="3">
                {t("preferEmail")}{" "}
                <a
                  href="mailto:support@sydeco.co.id"
                  className={cn(
                    "group inline-flex min-h-11 items-center gap-1.5 font-mono text-mono-data text-sy-accent-text hover:underline underline-offset-4",
                    linkFocus
                  )}
                >
                  support@sydeco.co.id
                  <ArrowRight
                    aria-hidden
                    className="size-4 text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                  />
                </a>
              </p>
              <p className="mt-2 text-body-s text-sy-muted" data-enter="3">
                {t("preferWhatsapp")}{" "}
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "group inline-flex min-h-11 items-center gap-1.5 font-mono text-mono-data text-sy-accent-text hover:underline underline-offset-4",
                    linkFocus
                  )}
                >
                  {WHATSAPP_DISPLAY} · {t("whatsappCta")}
                  <ArrowRight
                    aria-hidden
                    className="size-4 text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                  />
                </a>
              </p>
            </div>

            <Suspense fallback={null}>
              <DemoForm />
            </Suspense>
          </div>
        </Screen>
      </main>
      <Footer />
    </div>
  );
}
