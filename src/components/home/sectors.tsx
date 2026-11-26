import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";

import { SectorTile } from "@/components/ledger/sector-tile";

import { Screen } from "./screen";

type Sector = {
  title: string;
  body: string;
  label: string;
  href: string;
};

export default function Sectors() {
  const t = useTranslations("home.sectors");
  const tiles = t.raw("tiles") as Sector[];

  return (
    <Screen>
      <div className="pt-24">
        <h2 className="text-h2 text-sy-ink" data-reveal>
          {t("h2")}
        </h2>
        <p
          className="mt-4 text-lead-s text-sy-muted"
          data-reveal
          style={{ "--sd": "80ms" } as CSSProperties}
        >
          {t("lead")}
        </p>
        <div className="mt-8 grid gap-x-6 lg:grid-cols-2">
          {tiles.map((tile, index) => (
            <SectorTile
              key={tile.href}
              {...tile}
              reveal={Math.min(160 + index * 80, 400)}
            />
          ))}
        </div>
      </div>
    </Screen>
  );
}
