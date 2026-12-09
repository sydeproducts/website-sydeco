import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export type ConsoleVerdict = "PASS" | "TLS" | "BLOCKED";

export type ConsoleRowData = {
  flow: string;
  verdict: ConsoleVerdict;
  flagged?: boolean;
  eventTitle?: string;
  eventMeta?: string;
  eventBody?: string;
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
  verdictLabels,
  rows,
  summary,
  activeIndex,
  onSelectRow,
  onHoverRow,
  className,
}: {
  title: string;
  chip: string;
  flowsLabel: string;
  dpiLabel: string;
  colHeads: readonly [string, string];
  verdictLabels?: Partial<Record<ConsoleVerdict, string>>;
  rows: readonly ConsoleRowData[];
  summary: string;
  activeIndex?: number | null;
  onSelectRow?: (index: number) => void;
  onHoverRow?: (index: number | null) => void;
  className?: string;
}) {
  const blockedIndexes = rows.flatMap((row, index) =>
    row.verdict === "BLOCKED" ? [index] : []
  );

  return (
    <div
      className={cn(
        "overflow-hidden rounded-window border border-sy-hairline bg-sy-paper font-mono text-sy-ink shadow-[0_14px_32px_rgba(18,23,26,0.20)]",
        className
      )}
    >
      <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-sy-hairline bg-sy-surface px-4 py-2 text-mono-label uppercase lg:px-5">
        <span>{title}</span>
        <span className="shrink-0 text-sy-muted">{chip}</span>
      </div>

      <div className="flex items-center justify-between gap-4 px-2.5 pb-2 pt-3.5 text-mono-data text-sy-muted sm:px-4 lg:px-5">
        <span>{flowsLabel}</span>
        <span className="sy-dpi shrink-0 text-mono-label uppercase text-sy-accent-text">
          {dpiLabel}
        </span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-2.5 pt-2 pb-1.5 text-mono-chip uppercase text-sy-muted sm:gap-3 sm:px-4 lg:px-5">
        <span>{colHeads[0]}</span>
        <span className="text-right">{colHeads[1]}</span>
      </div>

      <div>
        {rows.map((row, index) => {
          const threat = blockedIndexes.indexOf(index);
          const isInspected = activeIndex === index;
          const verdictText = verdictLabels?.[row.verdict] ?? row.verdict;
          const rowClasses = cn(
            "group/row relative grid h-11 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-t border-sy-surface px-2.5 text-left text-[10.5px] sm:gap-3 sm:px-4 sm:text-mono-data lg:px-5 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sy-accent",
            threat === 0 && "sy-threat sy-f1",
            threat === 1 && "sy-threat sy-f2",
            row.flagged && "sy-flagged",
            isInspected && "bg-sy-wash/80"
          );

          const inner = (
            <>
              {threat >= 0 && <span aria-hidden className="sy-wash" />}
              <span
                aria-hidden
                className={cn(
                  "absolute left-0 top-0 bottom-0 w-0.5 bg-sy-accent transition-opacity duration-150",
                  isInspected
                    ? "opacity-100"
                    : "opacity-0 group-hover/row:opacity-60"
                )}
              />
              <span className="relative truncate transition-transform duration-150 motion-reduce:transition-none group-hover/row:translate-x-0.5">
                {row.flow}
              </span>
              <span
                className={cn(
                  "relative justify-self-end",
                  threat >= 0 && "sy-chip inline-flex"
                )}
              >
                <Badge variant={verdictVariant[row.verdict] ?? "default"}>
                  {verdictText}
                </Badge>
              </span>
            </>
          );

          if (!onSelectRow) {
            return (
              <div key={row.flow} className={rowClasses}>
                {inner}
              </div>
            );
          }

          return (
            <button
              key={row.flow}
              type="button"
              aria-pressed={isInspected}
              onClick={() => onSelectRow(index)}
              onFocus={() => onHoverRow?.(index)}
              onBlur={() => onHoverRow?.(null)}
              onPointerEnter={() => onHoverRow?.(index)}
              onPointerLeave={() => onHoverRow?.(null)}
              className={cn(rowClasses, "cursor-pointer hover:bg-sy-wash/55")}
            >
              {inner}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-end gap-4 border-t border-sy-hairline bg-sy-paper px-3 py-3 text-mono-data text-sy-muted sm:px-4 lg:px-5">
        {typeof activeIndex === "number" && activeIndex >= 0 && (
          <span className="font-mono text-mono-chip uppercase text-sy-accent-text">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(rows.length).padStart(2, "0")}
          </span>
        )}
        <span className="text-right">{summary}</span>
      </div>
    </div>
  );
}
