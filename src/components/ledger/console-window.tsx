import { ArrowRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type ConsoleVerdict = "PASS" | "TLS" | "BLOCKED";

export type ConsoleRowData = {
  flow: string;
  verdict: ConsoleVerdict;
  flagged?: boolean;
};

const verdictVariant = {
  PASS: "default",
  TLS: "tls",
  BLOCKED: "blocked",
} as const;

export function ConsoleWindow({
  title,
  chip,
  flowsMenu,
  dpiLabel,
  colHeads,
  rows,
  footerLeft,
  footerRight,
  className,
}: {
  title: string;
  chip: string;
  flowsMenu: string;
  dpiLabel: string;
  colHeads: readonly [string, string];
  rows: readonly ConsoleRowData[];
  footerLeft: string;
  footerRight: string;
  className?: string;
}) {
  const blockedIndexes = rows.flatMap((row, index) =>
    row.verdict === "BLOCKED" ? [index] : []
  );

  return (
    <div
      className={cn(
        "overflow-hidden rounded-window bg-sy-paper pb-20 font-mono text-sy-ink shadow-[0_14px_32px_rgba(18,23,26,0.20)]",
        className
      )}
    >
      <div className="flex h-10 items-center justify-between gap-4 bg-sy-surface pl-5 pr-10 text-mono-label uppercase lg:pr-12">
        <span>{title}</span>
        <span className="shrink-0 text-sy-muted">{chip}</span>
      </div>

      <div className="flex items-center justify-between gap-4 pl-5 pr-7 pb-2 pt-4 text-mono-data text-sy-muted lg:pr-12">
        <span className="truncate">{flowsMenu}</span>
        <span className="sy-dpi sy-loop shrink-0 text-mono-label uppercase text-sy-accent-text">
          {dpiLabel}
        </span>
      </div>

      <div className="flex items-center justify-between gap-4 pl-5 pr-7 pt-3 text-mono-chip uppercase text-sy-muted lg:pr-5">
        <span>{colHeads[0]}</span>
        <span className="w-16 shrink-0 lg:w-[117px]">{colHeads[1]}</span>
      </div>

      <div>
        {rows.map((row, index) => {
          // the two BLOCKED verdicts alternate in the cycle; the first is the flagged row
          const threat = blockedIndexes.indexOf(index);
          return (
            <div
              key={row.flow}
              className={cn(
                "relative flex h-11 items-center justify-between gap-2 px-5 text-mono-data lg:gap-4",
                index > 0 && "border-t border-sy-surface",
                threat === 0 && "sy-threat sy-f1",
                threat === 1 && "sy-threat sy-f2",
                row.flagged && "sy-flagged"
              )}
            >
              {threat >= 0 && <span aria-hidden className="sy-wash sy-loop" />}
              <span className="relative truncate">{row.flow}</span>
              <span
                className={cn(
                  "relative w-16 shrink-0 lg:w-[117px]",
                  threat >= 0 && "sy-chip sy-loop"
                )}
              >
                <Badge variant={verdictVariant[row.verdict] ?? "default"}>{row.verdict}</Badge>
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-sy-surface pl-5 pr-7 py-4 text-mono-data text-sy-muted lg:pr-12">
        <span>{footerLeft}</span>
        {/* depicted control: the console is an image of a product, so this is text, not a link */}
        <span className="inline-flex items-center gap-1 text-mono-label uppercase text-sy-accent-text">
          {footerRight.replace(/\s*→\s*$/, "")}
          <ArrowRight className="size-[18px]" />
        </span>
      </div>
    </div>
  );
}
