import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  type ConsoleRowData,
  type ConsoleVerdict,
} from "@/components/ledger/console-window";
import { Button } from "@/components/ui/button";
import { DEMO_HREF } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

import { HeroStage } from "./hero-stage";
import { Screen } from "./screen";

export default function Hero() {
  const t = useTranslations("home.hero");
  const rows = t.raw("console.rows") as ConsoleRowData[];
  const colHeads = t.raw("console.colHeads") as [string, string];
  const verdictLabels = t.raw("console.verdictLabels") as Partial<
    Record<ConsoleVerdict, string>
  >;
  const proofItems = t("proofLine").split(" · ");

  return (
    <Screen className="lg:flex lg:items-center">
      <div className="grid w-full grid-cols-1 items-stretch gap-8 pt-5 pb-2 sm:pt-8 sm:pb-6 lg:grid-cols-[49%_51%] lg:gap-12 lg:py-10">
        <div
          className="flex flex-col justify-between lg:py-3"
          data-parallax="text"
        >
          <div className="max-w-[560px]">
            <h1
              className="whitespace-pre-line text-display text-sy-ink"
              data-enter="1"
            >
              {t("h1")}
            </h1>
            <p
              className="mt-6 max-w-[46ch] text-lead text-sy-muted"
              data-enter="2"
            >
              {t("lead")}
            </p>
            <div
              className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-3"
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
                {t("linkButton").replace(/\s*→\s*$/, "")}
                <ArrowRight className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1" />
              </a>
            </div>
          </div>

          <dl
            className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-sy-hairline pt-4 font-mono text-mono-label uppercase text-sy-muted sm:mt-10 sm:gap-x-6 sm:pt-5 lg:mt-14"
            data-enter="5"
          >
            {proofItems.map((item, index) => (
              <div
                key={item}
                className={cn(
                  index > 0 && "sm:border-l sm:border-sy-hairline sm:pl-5"
                )}
              >
                <dt className="sr-only">Pillar {index + 1}</dt>
                <dd className="whitespace-nowrap">{item}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative" data-parallax="stage">
          <HeroStage
            stageTag={t("console.stageTag")}
            inspectHint={t("console.inspectHint")}
            consoleTitle={t("console.title")}
            sampleChip={t("console.sampleChip")}
            flowsLabel={t("console.flowsLabel")}
            dpiLabel={t("console.dpiLabel")}
            colHeads={colHeads}
            verdictLabels={verdictLabels}
            rows={rows}
            summary={t("console.summary")}
            defaultEventTitle={t("eventCard.title")}
            defaultEventMeta={t("eventCard.meta")}
            defaultEventBody={t("eventCard.body")}
          />
        </div>
      </div>
    </Screen>
  );
}
