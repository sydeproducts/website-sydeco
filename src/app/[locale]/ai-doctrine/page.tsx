import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import Footer from "@/components/footer";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import Navbar from "@/components/navbar";
import { doctrineHref } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/site";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export const metadata: Metadata = pageMetadata({
  title: "AI Doctrine",
  description:
    "Foundational Doctrine and RISKIPSO charter principles for sovereign, accountable artificial intelligence built by PT Sydeco.",
});

type Principle = {
  num: string;
  title: string;
  body: string;
};

type ConstitutionEntry = {
  lang: "en" | "fr";
  code: string;
  title: string;
  date: string;
};

export default function AIDoctrinePage() {
  const t = useTranslations("doctrinePage");
  const principles = t.raw("principles") as Principle[];
  const articles = t.raw("articles") as ConstitutionEntry[];

  return (
    <div className="font-sans">
      <Navbar />
      <main id="main" tabIndex={-1}>
        {/* Index header + links to constitution articles */}
        <Screen className="min-[1024px]:min-h-0">
          <div className="pt-10 pb-20">
            <h1 className="text-h2 text-sy-ink" data-enter="1">
              {t("h2")}
            </h1>
            <p className="mt-4 max-w-[68ch] text-lead-s text-sy-muted" data-enter="2">
              {t("lead")}
            </p>

            <div className="mt-12">
              <h2 className="mb-3 font-mono text-mono-caps uppercase text-sy-muted">
                {t("articlesHead")}
              </h2>
              <div className="border-t border-sy-hairline">
                {articles.map((article, index) => (
                  <Link
                    key={article.lang}
                    href={doctrineHref(article.lang)}
                    data-reveal=""
                    style={{ "--sd": `${160 + index * 80}ms` } as CSSProperties}
                    className={cn(
                      "sy-rule group grid grid-cols-[1fr_24px] items-center gap-x-6 gap-y-2 py-5 text-sy-ink transition-colors hover:bg-sy-wash min-[768px]:grid-cols-[110px_1fr_auto_24px]",
                      linkFocus
                    )}
                  >
                    <span className="w-fit rounded-chip bg-sy-surface px-2 py-1 font-mono text-mono-chip uppercase text-sy-muted">
                      {article.code}
                    </span>
                    <span className="text-title text-sy-ink">{article.title}</span>
                    <span className="font-mono text-mono-data text-sy-muted min-[768px]:justify-self-end">
                      {article.date}
                    </span>
                    <span className="col-start-2 row-span-2 row-start-1 flex size-6 items-center justify-center min-[768px]:col-start-4 min-[768px]:row-span-1">
                      <ArrowRight
                        aria-hidden
                        className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Screen>

        {/* Single dark band: the RISKIPSO charter's five principles */}
        <section className="bg-sy-inv-bg text-sy-inv-ink min-[1024px]:min-h-[900px]">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-inv-ink" data-reveal="">
              {t("charterTitle")}
            </h2>
            <p
              className="mt-3 font-mono text-mono-caps uppercase text-sy-inv-accent"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("charterLabel")}
            </p>

            <ol className="mt-12 grid grid-cols-1 gap-y-8 border-t border-sy-inv-surface pt-8 md:grid-cols-2 lg:grid-cols-5 lg:gap-x-0">
              {principles.map((principle, index) => (
                <li
                  key={principle.num}
                  data-reveal=""
                  style={
                    { "--sd": `${Math.min(160 + index * 80, 400)}ms` } as CSSProperties
                  }
                  className="border-b border-sy-inv-surface pb-6 lg:border-r lg:border-b-0 lg:px-6 lg:pb-0 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0"
                >
                  <p className="font-mono text-mono-data text-sy-inv-muted">
                    {principle.num}
                  </p>
                  <h3 className="mt-4 text-title text-sy-inv-ink">
                    {principle.title}
                  </h3>
                  <p className="mt-3 text-body-s text-sy-inv-muted">
                    {principle.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
