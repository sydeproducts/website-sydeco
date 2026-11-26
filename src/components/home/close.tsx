import type { CSSProperties } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { DEMO_HREF } from "@/i18n/locale";
import { Link } from "@/i18n/navigation";

import { Screen } from "./screen";

export default function Close() {
  const t = useTranslations("home.close");

  return (
    <Screen className="min-[1024px]:min-h-0">
      <div className="pt-24 pb-24">
        <p className="text-display-close text-sy-ink" data-reveal>
          {t("word")}
        </p>
        <p
          className="mt-8 text-lead text-sy-muted"
          data-reveal
          style={{ "--sd": "80ms" } as CSSProperties}
        >
          {t("lead")}
        </p>
        <div
          className="mt-10"
          data-reveal
          style={{ "--sd": "160ms" } as CSSProperties}
        >
          <Button asChild>
            <Link href={DEMO_HREF}>{t("primaryButton")}</Link>
          </Button>
        </div>
      </div>
    </Screen>
  );
}
