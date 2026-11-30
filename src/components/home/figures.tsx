import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";

import { StatFigure } from "@/components/ledger/stat-figure";

import { Screen } from "./screen";

type Figure = {
  figure: string;
  caption: string;
  source: string;
};

export default function Figures() {
  const t = useTranslations("home.figures");
  const items = t.raw("items") as Figure[];

  return (
    <Screen className="bg-sy-inv-bg min-[1024px]:min-h-0">
      <div className="pt-24 pb-28">
        <h2 className="text-h2 text-sy-inv-ink" data-reveal>
          {t("h2")}
        </h2>
        <p
          className="mt-4 text-lead-s text-sy-inv-muted"
          data-reveal
          style={{ "--sd": "80ms" } as CSSProperties}
        >
          {t("lead")}
        </p>
        {/* frame 04: the band's figures sit 128 below the lead, lower than the 32 rhythm */}
        <div className="mt-32 h-px bg-sy-inv-surface" data-rule />
        <div className="grid pt-10 min-[768px]:grid-cols-2 lg:grid-cols-4 lg:[&>*:nth-child(n+2)]:pl-8 min-[768px]:[&>*:nth-child(2)]:border-t-0">
          {items.map((item) => (
            <StatFigure key={item.figure} {...item} />
          ))}
        </div>
      </div>
    </Screen>
  );
}
