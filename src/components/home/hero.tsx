import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { ConsoleWindow, type ConsoleRowData } from "@/components/ledger/console-window";
import { EventCard } from "@/components/ledger/event-card";
import { Button } from "@/components/ui/button";
import { DEMO_HREF } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

import { Screen } from "./screen";

// DESIGN.md art exception: the hero stage's light and rules are raw values, not tokens.
const stageArt = {
  backgroundImage: [
    "repeating-linear-gradient(to bottom, transparent 0 23px, rgba(194,219,221,.55) 23px 24px)",
    "radial-gradient(120% 90% at 0% 0%, rgba(255,255,255,.85), rgba(255,255,255,0) 65%)",
    "linear-gradient(135deg, #EDF4F5, #D2E7E9)",
  ].join(", "),
};

export default function Hero() {
  const t = useTranslations("home.hero");
  const rows = t.raw("console.rows") as ConsoleRowData[];
  const colHeads = t.raw("console.colHeads") as [string, string];

  return (
    <Screen>
      <div className="grid grid-cols-1 items-start pt-10 lg:grid-cols-[51%_49%]">
        <div className="max-w-[588px]" data-parallax="text">
          <h1 className="whitespace-pre-line text-display text-sy-ink" data-enter="1">
            {t("h1")}
          </h1>
          <p className="mt-6 max-w-[519px] text-lead text-sy-muted" data-enter="2">
            {t("lead")}
          </p>
          <div
            className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-2"
            data-enter="3"
          >
            <Button asChild>
              <Link href={DEMO_HREF}>{t("primaryButton")}</Link>
            </Button>
            <a
              href="#stack"
              className={cn(
                "group inline-flex h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4",
                linkFocus
              )}
            >
              {/* copy keeps the arrow glyph for byte-parity; the drawn arrow is the lucide icon */}
              {t("linkButton").replace(/\s*→\s*$/, "")}
              <ArrowRight className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>
          <p
            className="mt-6 font-mono text-mono-label uppercase text-sy-muted"
            data-enter="5"
          >
            {t("proofLine")}
          </p>
        </div>

        <div className="relative mt-10 lg:mt-0" data-parallax="stage">
          <div
            className="relative h-[640px] overflow-hidden rounded-stage lg:-mr-10 lg:h-[716px]"
            style={stageArt}
            data-stage
            data-enter="7"
          >
            <div className="sy-spotlight" aria-hidden />
            <ConsoleWindow
              className="absolute left-4 right-[-24px] top-8 lg:left-16 lg:right-[-28px] lg:top-16 lg:h-[550px]"
              title={t("console.title")}
              chip={t("console.prodChip")}
              flowsMenu={t("console.flowsMenu")}
              dpiLabel={t("console.dpiLabel")}
              colHeads={colHeads}
              rows={rows}
              footerLeft={t("console.footerLeft")}
              footerRight={t("console.footerRight")}
            />
            <div
              className="absolute bottom-4 left-4 lg:bottom-8 lg:left-8"
              data-enter="8"
            >
              <EventCard
                title={t("eventCard.title")}
                meta={t("eventCard.meta")}
                body={t("eventCard.body")}
                link={t("eventCard.link")}
              />
            </div>
          </div>
        </div>
      </div>
    </Screen>
  );
}
