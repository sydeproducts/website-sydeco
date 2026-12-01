import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function SectorTile({
  title,
  body,
  label,
  href,
  reveal,
}: {
  title: string;
  body: string;
  label: string;
  href: string;
  /** stagger in ms; the tile rises in and its top rule draws from the left */
  reveal?: number;
}) {
  return (
    <Link
      href={href}
      data-reveal={reveal === undefined ? undefined : ""}
      style={
        reveal === undefined
          ? undefined
          : ({ "--sd": `${reveal}ms` } as CSSProperties)
      }
      className={cn(
        "group grid gap-y-3 bg-transparent px-3 -mx-3 pt-6 pb-10 text-sy-ink transition-colors hover:bg-sy-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent",
        reveal === undefined ? "border-t border-sy-hairline" : "sy-rule-t"
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-h3">{title}</h3>
        <div className="flex size-6 shrink-0 items-center justify-center">
          <ArrowRight
            aria-hidden
            className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
          />
        </div>
      </div>
      <p className="text-body-s text-sy-muted">{body}</p>
      {/* 20px label offset + 12px grid gap = the 32px rule in DESIGN.md */}
      <p className="mt-5 font-mono text-mono-caps uppercase text-sy-accent-text">
        {label}
      </p>
    </Link>
  );
}
