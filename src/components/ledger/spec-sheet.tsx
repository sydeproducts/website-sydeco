import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

/** The paper datasheet card on a product stage: hairline-ruled spec rows, staggered on reveal. */
export function SpecSheet({
  head,
  rows,
  className,
}: {
  head: string;
  rows: { label: string; value: string }[];
  className?: string;
}) {
  return (
    <div
      className={cn(
        // DESIGN.md §Elevation: the Card shadow, the one allowed shadow on a depicted object.
        "rounded-window bg-sy-paper p-5 shadow-[0_8px_20px_rgba(18,23,26,0.14)]",
        className
      )}
    >
      <h2 className="font-mono text-mono-label uppercase text-sy-muted">{head}</h2>
      <dl className="mt-3 font-mono">
        {rows.map((row, index) => (
          <div
            key={row.label}
            data-reveal=""
            style={{ "--sd": `${Math.min(160 + index * 80, 400)}ms` } as CSSProperties}
            className="flex items-baseline justify-between gap-6 border-b border-sy-hairline py-2 last:border-b-0"
          >
            <dt className="text-mono-data text-sy-muted">{row.label}</dt>
            <dd className="text-right text-mono-label text-sy-ink">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
