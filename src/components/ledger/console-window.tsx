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
  flowsLabel,
  dpiLabel,
  colHeads,
  rows,
  summary,
  className,
}: {
  title: string;
  chip: string;
  flowsLabel: string;
  dpiLabel: string;
  colHeads: readonly [string, string];
  rows: readonly ConsoleRowData[];
  summary: string;
  className?: string;
}) {
  const blockedIndexes = rows.flatMap((row, index) =>
    row.verdict === "BLOCKED" ? [index] : []
  );

  return (
    <div
      className={cn(
        "overflow-hidden rounded-window bg-sy-paper font-mono text-sy-ink shadow-[0_14px_32px_rgba(18,23,26,0.20)]",
        className
      )}
    >
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-1 bg-sy-surface px-3 py-2 text-mono-label uppercase lg:pl-5 lg:pr-12">
        <span>{title}</span>
        <span className="shrink-0 text-sy-muted">{chip}</span>
      </div>

      <div className="flex items-center justify-between gap-4 px-3 pb-2 pt-4 text-mono-data text-sy-muted lg:pl-5 lg:pr-12">
        <span>{flowsLabel}</span>
        <span className="sy-dpi shrink-0 text-mono-label uppercase text-sy-accent-text">
          {dpiLabel}
        </span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_4.5rem] items-center gap-2 px-3 pt-3 text-mono-chip uppercase text-sy-muted lg:grid-cols-[minmax(0,1fr)_117px] lg:px-5">
        <span>{colHeads[0]}</span>
        <span>{colHeads[1]}</span>
      </div>

      <div>
        {rows.map((row, index) => {
          // the two BLOCKED verdicts alternate in the cycle; the first is the flagged row
          const threat = blockedIndexes.indexOf(index);
          return (
            <div
              key={row.flow}
              className={cn(
                "relative grid h-11 grid-cols-[minmax(0,1fr)_4.5rem] items-center gap-2 px-3 text-[11px] sm:text-mono-data lg:grid-cols-[minmax(0,1fr)_117px] lg:px-5",
                index > 0 && "border-t border-sy-surface",
                threat === 0 && "sy-threat sy-f1",
                threat === 1 && "sy-threat sy-f2",
                row.flagged && "sy-flagged"
              )}
            >
              {threat >= 0 && <span aria-hidden className="sy-wash" />}
              <span className="relative truncate">{row.flow}</span>
              <span className={cn("relative", threat >= 0 && "sy-chip inline-flex")}>
                <Badge variant={verdictVariant[row.verdict] ?? "default"}>{row.verdict}</Badge>
              </span>
            </div>
          );
        })}
      </div>

      <div className="border-t border-sy-surface px-3 py-4 text-mono-data text-sy-muted lg:px-5">
        {summary}
      </div>
    </div>
  );
}
