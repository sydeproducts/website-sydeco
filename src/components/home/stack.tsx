import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";

import { LedgerRow } from "@/components/ledger/ledger-row";

import { Screen } from "./screen";

type StackRow = {
  name: string;
  role: string;
  spec: string;
  price: string;
  href: string;
};

export default function Stack() {
  const t = useTranslations("home.stack");
  const rows = t.raw("rows") as StackRow[];

  return (
    <div id="stack">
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
          <div className="mt-8">
            {rows.map((row, index) => (
              <LedgerRow
                key={row.href}
                {...row}
                reveal={Math.min(160 + index * 80, 400)}
              />
            ))}
          </div>
          <p className="mt-6 font-mono text-mono-data text-sy-muted">{t("proofLine")}</p>
        </div>
      </Screen>
    </div>
  );
}
