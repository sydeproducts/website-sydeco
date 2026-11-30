import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import Footer from "@/components/footer";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import Navbar from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { DEMO_HREF } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { pageMetadata } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "Cybersecurity for Indonesia",
  description:
    "A national guide to digital safety for individuals, SMEs, schools, and government in Indonesia. Free PDF authored by PT Sydeco.",
});

const ENGLISH_PDF_URL = "/products/CYBER%20SECURITY%20FOR%20INDONESIA%20EN.pdf";

export default function LandingPage() {
  const t = useTranslations("landing");

  const audiences = [
    {
      title: t("audiences.individuals.title"),
      description: t("audiences.individuals.description"),
    },
    {
      title: t("audiences.smes.title"),
      description: t("audiences.smes.description"),
    },
    {
      title: t("audiences.schools.title"),
      description: t("audiences.schools.description"),
    },
    {
      title: t("audiences.government.title"),
      description: t("audiences.government.description"),
    },
  ];

  const guideOutline = [
    { num: "01", title: t("outline.part1.title"), body: t("outline.part1.body") },
    { num: "02", title: t("outline.part2.title"), body: t("outline.part2.body") },
    { num: "03", title: t("outline.part3.title"), body: t("outline.part3.body") },
    { num: "04", title: t("outline.part4.title"), body: t("outline.part4.body") },
    { num: "05", title: t("outline.part5.title"), body: t("outline.part5.body") },
    { num: "06", title: t("outline.part6.title"), body: t("outline.part6.body") },
    { num: "07", title: t("outline.part7.title"), body: t("outline.part7.body") },
    { num: "08", title: t("outline.part8.title"), body: t("outline.part8.body") },
  ];

  const releaseReasons = [
    {
      num: "01",
      title: t("reasons.attacks.title"),
      description: t("reasons.attacks.description"),
    },
    {
      num: "02",
      title: t("reasons.gap.title"),
      description: t("reasons.gap.description"),
    },
    {
      num: "03",
      title: t("reasons.sovereignty.title"),
      description: t("reasons.sovereignty.description"),
    },
  ];

  const shareTargets = [
    t("share.targets.schools"),
    t("share.targets.smes"),
    t("share.targets.health"),
    t("share.targets.government"),
  ];

  return (
    <div className="font-sans">
      <Navbar />
      <main id="main" tabIndex={-1}>
        {/* 1. Statement hero — word-is-the-layout, single entrance, no loop */}
        <Screen>
          <div className="flex flex-col justify-center pt-16 pb-24 min-[1024px]:min-h-[820px]">
            <h1
              className="whitespace-pre-line text-display text-sy-ink"
              data-enter="1"
            >
              {t("statement.h1")}
            </h1>
            <p
              className="mt-6 max-w-[580px] text-lead text-sy-muted"
              data-enter="2"
            >
              {t("statement.lead")}
            </p>
            <div
              className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-3"
              data-enter="3"
            >
              <Button asChild>
                <a href="#inside">{t("statement.readGuide")}</a>
              </Button>
              <Link
                href={DEMO_HREF}
                className={cn(
                  "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                  linkFocus
                )}
              >
                {t("statement.requestDemo")}
                <ArrowRight
                  aria-hidden
                  className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
            <p
              className="mt-8 font-mono text-mono-label uppercase text-sy-muted"
              data-enter="5"
            >
              {t("statement.proofLine")}
            </p>
            <p className="mt-4 max-w-[68ch] text-body-s text-sy-muted">
              {t("hero.byline")} · {t("hero.note")}
            </p>
          </div>
        </Screen>

        {/* 2. Who is this guide for */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {t("audiences.title")}
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("hero.subtitle")}
            </p>
            <div className="mt-10 grid grid-cols-1 gap-x-6 min-[768px]:grid-cols-2">
              {audiences.map((audience, index) => (
                <div
                  key={audience.title}
                  data-reveal=""
                  style={{ "--sd": `${160 + index * 80}ms` } as CSSProperties}
                  className="sy-rule-t pt-6 pb-10"
                >
                  <h3 className="text-h3 text-sy-ink">{audience.title}</h3>
                  <p className="mt-3 text-body-s text-sy-muted">
                    {audience.description}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-6 border-t border-sy-hairline pt-6">
              <p className="max-w-[68ch] text-body-s text-sy-muted">
                {t("audiences.footer")}
              </p>
              <Button asChild>
                <a href={ENGLISH_PDF_URL} target="_blank" rel="noopener noreferrer">
                  {t("statement.downloadPdf")}
                </a>
              </Button>
            </div>
          </div>
        </section>

        {/* 3. Inside the guide */}
        <Screen>
          <div id="inside" className="py-24">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {t("outline.title")}
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("outline.subtitle")}
            </p>
            <div className="mt-10 grid grid-cols-1 gap-x-6 min-[1024px]:grid-cols-2">
              {[guideOutline.slice(0, 4), guideOutline.slice(4)].map((col, colIdx) => (
                <ol key={colIdx} className="border-t border-sy-hairline">
                  {col.map((item, idx) => (
                    <li
                      key={item.num}
                      data-reveal=""
                      style={
                        {
                          "--sd": `${Math.min(160 + (colIdx * 4 + idx) * 60, 400)}ms`,
                        } as CSSProperties
                      }
                      className="sy-rule grid grid-cols-[44px_1fr] gap-4 py-5"
                    >
                      <span className="font-mono text-mono-data text-sy-muted">
                        {item.num}
                      </span>
                      <div>
                        <h3 className="text-title-s text-sy-ink">{item.title}</h3>
                        <p className="mt-1.5 text-body-s text-sy-muted">{item.body}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              ))}
            </div>
            <div className="mt-8 max-w-[68ch] border-l-2 border-sy-accent bg-sy-wash p-5">
              <p className="font-mono text-mono-caps uppercase text-sy-accent-text">
                {t("outline.languages.title")}
              </p>
              <p className="mt-2 text-body-s text-sy-ink">
                {t("outline.languages.body")}
              </p>
            </div>
          </div>
        </Screen>

        {/* 4. Dark band — Why release this now */}
        <section className="bg-sy-inv-bg text-sy-inv-ink">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-inv-ink" data-reveal="">
              {t("reasons.title")}
            </h2>
            <div className="mt-12 grid grid-cols-1 gap-y-8 border-t border-sy-inv-surface pt-8 md:grid-cols-3 md:gap-x-0">
              {releaseReasons.map((reason, index) => (
                <div
                  key={reason.num}
                  data-reveal=""
                  style={{ "--sd": `${160 + index * 80}ms` } as CSSProperties}
                  className="border-b border-sy-inv-surface pb-6 md:border-r md:border-b-0 md:px-6 md:pb-0 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
                >
                  <p className="font-mono text-mono-data text-sy-inv-accent">
                    {reason.num}
                  </p>
                  <h3 className="mt-4 text-title text-sy-inv-ink">{reason.title}</h3>
                  <p className="mt-3 text-body-s text-sy-inv-muted">
                    {reason.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. About author, company, and share */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
              <div className="space-y-8">
                <h2 className="text-h2 text-sy-ink">{t("about.title")}</h2>
                <div className="border-t border-sy-hairline pt-6">
                  <p className="font-mono text-mono-caps uppercase text-sy-muted">
                    {t("about.author.label")}
                  </p>
                  <h3 className="mt-2 text-title text-sy-ink">
                    {t("about.author.name")}
                  </h3>
                  <p className="mt-1 font-mono text-mono-data text-sy-accent-text">
                    {t("about.author.role")}
                  </p>
                  <p className="mt-3 max-w-[60ch] text-body text-sy-muted">
                    {t("about.author.bio")}
                  </p>
                </div>
                <div className="border-t border-sy-hairline pt-6">
                  <p className="font-mono text-mono-caps uppercase text-sy-muted">
                    {t("about.company.label")}
                  </p>
                  <p className="mt-3 max-w-[60ch] text-body text-sy-muted">
                    {t("about.company.body1")}
                  </p>
                  <p className="mt-3 max-w-[60ch] text-body text-sy-muted">
                    {t("about.company.body2")}
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <h2 className="text-h2 text-sy-ink">{t("share.title")}</h2>
                <p className="text-lead-s text-sy-muted">{t("share.subtitle")}</p>
                <ul className="border-t border-sy-hairline">
                  {shareTargets.map((target) => (
                    <li
                      key={target}
                      className="border-b border-sy-hairline py-3 text-body-s text-sy-ink"
                    >
                      {target}
                    </li>
                  ))}
                </ul>
                <p className="font-mono text-mono-data text-sy-muted">
                  {t("share.note")}
                </p>
                <div className="pt-2">
                  <Button asChild>
                    <a href={ENGLISH_PDF_URL} target="_blank" rel="noopener noreferrer">
                      {t("statement.downloadPdf")}
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
