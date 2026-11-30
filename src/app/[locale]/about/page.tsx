import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";

import Footer from "@/components/footer";
import { Motion } from "@/components/home/motion";
import { Screen } from "@/components/home/screen";
import Navbar from "@/components/navbar";
import {
  achievements,
  boardMembers,
  partners,
  timelineMilestones,
} from "@/data/about";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "About PT Sydeco",
  description:
    "Founded in Yogyakarta in 2013, PT Sydeco builds sovereign firewalls, private cloud storage, and on-premise AI for regulated institutions.",
});

type LocaleKey = "en" | "fr" | "id";

export default function AboutPage() {
  const t = useTranslations("aboutPage");
  const locale = useLocale();
  const localeKey: LocaleKey =
    locale === "fr" || locale === "id" ? locale : "en";

  const values = [
    {
      title: t("values.securityFirst.title"),
      description: t("values.securityFirst.description"),
    },
    {
      title: t("values.excellence.title"),
      description: t("values.excellence.description"),
    },
    {
      title: t("values.clientFocus.title"),
      description: t("values.clientFocus.description"),
    },
    {
      title: t("values.integrity.title"),
      description: t("values.integrity.description"),
    },
  ];

  return (
    <div className="font-sans">
      <Navbar />
      <main id="main" tabIndex={-1}>
        {/* 1. Hero & Mission / Vision */}
        <Screen className="min-[1024px]:min-h-0">
          <div className="pt-10 pb-20">
            <h1 className="whitespace-pre-line text-display text-sy-ink" data-enter="1">
              {t("hero.title")}
            </h1>
            <p
              className="mt-6 max-w-[54ch] text-lead text-sy-muted"
              data-enter="2"
            >
              {t("hero.description")}
            </p>
            <p
              className="mt-6 font-mono text-mono-caps uppercase text-sy-accent-text"
              data-enter="3"
            >
              {t("h2")} · YOGYAKARTA, INDONESIA · EST. 2013
            </p>

            {/* Mission & Vision */}
            <div className="mt-14 border-t border-sy-hairline pt-12">
              <h2 className="text-h2 text-sy-ink" data-reveal="">
                {t("mission.title")}
              </h2>
              <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2">
                <div
                  className="sy-rule-t pt-6"
                  data-reveal=""
                  style={{ "--sd": "80ms" } as CSSProperties}
                >
                  <h3 className="text-h3 text-sy-ink">{t("mission.missionTitle")}</h3>
                  <p className="mt-3 max-w-[54ch] text-body text-sy-muted">
                    {t("mission.missionContent")}
                  </p>
                </div>
                <div
                  className="sy-rule-t pt-6"
                  data-reveal=""
                  style={{ "--sd": "160ms" } as CSSProperties}
                >
                  <h3 className="text-h3 text-sy-ink">{t("mission.visionTitle")}</h3>
                  <p className="mt-3 max-w-[54ch] text-body text-sy-muted">
                    {t("mission.visionContent")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Screen>

        {/* 2. Field record & achievements */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {t("mission.achievementsTitle")}
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("mission.achievementsDescription")}
            </p>

            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2">
              {achievements.map((item, index) => (
                <article
                  key={item.image}
                  data-reveal=""
                  style={
                    { "--sd": `${Math.min(160 + index * 80, 400)}ms` } as CSSProperties
                  }
                  className="sy-rule-t flex flex-col pt-6 pb-4"
                >
                  <h3 className="text-title text-sy-ink">{item.title}</h3>
                  <p className="mt-3 max-w-[54ch] text-body-s text-sy-muted">
                    {item.description}
                  </p>
                  <p className="mt-5 font-mono text-mono-label text-sy-accent-text">
                    {item.date}
                  </p>
                  <div className="mt-auto pt-5">
                    <div className="relative aspect-[16/10] overflow-hidden border border-sy-hairline bg-sy-paper">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="(min-width: 1440px) 588px, (min-width: 768px) 50vw, 100vw"
                        className="object-contain"
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 3. Company Timeline (2013–2025) — the single dark band on /about */}
        <section className="bg-sy-inv-bg text-sy-inv-ink">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-inv-ink" data-reveal="">
              {t("timeline.title")}
            </h2>
            <p
              className="mt-3 font-mono text-mono-caps uppercase text-sy-inv-accent"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              2013 to 2025 · PT SYDECO
            </p>

            <ol className="mt-10 border-t border-sy-inv-surface">
              {timelineMilestones.map((item, index) => (
                <li
                  key={`${item.year}-${item.title}`}
                  data-reveal=""
                  style={
                    { "--sd": `${Math.min(120 + index * 50, 400)}ms` } as CSSProperties
                  }
                  className="grid grid-cols-1 items-baseline gap-x-8 gap-y-2 border-b border-sy-inv-surface py-5 md:grid-cols-[100px_220px_1fr]"
                >
                  <span className="font-mono text-mono-label text-sy-inv-accent">
                    {item.year}
                  </span>
                  <span className="text-title text-sy-inv-ink">{item.title}</span>
                  <span className="max-w-[54ch] text-body-s text-sy-inv-ink">
                    {item.description}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 4. Board of Directors */}
        <section className="bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {t("board.title")}
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("board.description")}
            </p>

            <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {boardMembers.map((member, index) => (
                <li
                  key={member.id}
                  data-reveal=""
                  style={
                    { "--sd": `${Math.min(160 + index * 60, 400)}ms` } as CSSProperties
                  }
                  className="sy-rule-t flex flex-col pt-6"
                >
                  <h3 className="text-title text-sy-ink">{member.name}</h3>
                  <p className="mt-1 text-body-s text-sy-muted">{member.role[localeKey]}</p>
                  <div className="mt-auto pt-5">
                    <div className="relative aspect-square overflow-hidden border border-sy-hairline bg-sy-paper">
                      <Image
                        src={member.image}
                        alt=""
                        fill
                        sizes="(min-width: 1440px) 384px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover object-top"
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 5. Partners — paper plates */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {t("partnersTitle")}
            </h2>
            <p
              className="mt-4 max-w-[68ch] text-lead-s text-sy-muted"
              data-reveal=""
              style={{ "--sd": "80ms" } as CSSProperties}
            >
              {t("partnersLead")}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              {partners.map((partner) => (
                <div
                  key={partner.image}
                  className="flex h-36 w-60 items-center justify-center border border-sy-hairline bg-sy-paper p-6"
                >
                  <Image
                    src={partner.image}
                    alt={partner.name}
                    width={180}
                    height={96}
                    className="max-h-24 w-auto object-contain"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Values — 4 ruled columns */}
        <section className="border-t border-sy-hairline bg-sy-bg">
          <div className="mx-auto max-w-[1440px] py-24 wrap-pad">
            <h2 className="text-h2 text-sy-ink" data-reveal="">
              {t("values.title")}
            </h2>
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
              {values.map((value, index) => (
                <div
                  key={value.title}
                  data-reveal=""
                  style={{ "--sd": `${160 + index * 80}ms` } as CSSProperties}
                  className="sy-rule-t pt-6 pb-4"
                >
                  <h3 className="text-title text-sy-ink">{value.title}</h3>
                  <p className="mt-2 text-body-s text-sy-muted">
                    {value.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <Motion />
    </div>
  );
}
