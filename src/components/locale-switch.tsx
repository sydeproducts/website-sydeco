"use client";

import { useLocale } from "next-intl";

import { locales } from "@/i18n/locale";
import { Link, usePathname } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

export default function LocaleSwitch() {
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-1 text-mono-label uppercase">
      {locales.map((code, index) => (
        <span key={code} className="flex items-center gap-1">
          {index > 0 && (
            <span aria-hidden className="text-sy-hairline">
              ·
            </span>
          )}
          <Link
            href={pathname}
            locale={code}
            aria-current={locale === code ? "true" : undefined}
            className={cn(
              "sy-nav-rule inline-flex h-11 min-w-11 items-center justify-center px-2 transition-colors motion-reduce:transition-none hover:bg-sy-wash hover:text-sy-ink lg:min-w-8 lg:px-1.5 xl:min-w-11 xl:px-2",
              linkFocus,
              locale === code ? "text-sy-ink" : "text-sy-muted"
            )}
          >
            {code}
          </Link>
        </span>
      ))}
    </div>
  );
}
