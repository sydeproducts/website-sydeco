"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";

import { locales } from "@/i18n/locale";
import { Link, usePathname } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

function LocaleSwitchLinks({ query }: { query: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const href = query ? `${pathname}?${query}` : pathname;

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
            href={href}
            locale={code}
            aria-current={locale === code ? "true" : undefined}
            className={cn(
              "sy-nav-rule inline-flex min-h-11 min-w-11 items-center justify-center px-2 transition-colors motion-reduce:transition-none hover:bg-sy-wash hover:text-sy-ink",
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

function LocaleSwitchWithSearchParams() {
  const searchParams = useSearchParams();
  return <LocaleSwitchLinks query={searchParams.toString()} />;
}

/** Locale switcher preserving the current pathname and query string across locales. */
export default function LocaleSwitch() {
  return (
    <Suspense fallback={<LocaleSwitchLinks query="" />}>
      <LocaleSwitchWithSearchParams />
    </Suspense>
  );
}
