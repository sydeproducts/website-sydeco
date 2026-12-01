import { ArrowRight } from "lucide-react";
import type { CSSProperties } from "react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function LedgerRow({
  name,
  role,
  spec,
  price,
  href,
  reveal,
  className,
}: {
  name: string;
  role: string;
  spec: string;
  price: string;
  href: string;
  /** stagger in ms; the row rises in and its hairline draws from the left */
  reveal?: number;
  className?: string;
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
        "group grid grid-cols-[1fr_24px] items-center gap-x-5 gap-y-3 bg-sy-paper py-4 text-sy-ink transition-colors hover:bg-sy-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent min-[768px]:h-[88px] min-[768px]:grid-cols-[1fr_auto_24px] min-[768px]:py-0",
        reveal === undefined
          ? "border-b border-sy-hairline"
          : "sy-rule",
        className
      )}
    >
      <span className="min-w-0">
        <span className="block text-title">{name}</span>
        <span className="mt-1.5 block text-body-s text-sy-muted">{role}</span>
      </span>
      {/* below 768 the spec sits under the name, per the responsive ledger rule */}
      <span className="col-start-1 row-start-2 flex flex-wrap items-baseline gap-x-4 font-mono min-[768px]:col-start-2 min-[768px]:row-start-1 min-[768px]:grid min-[768px]:justify-items-end min-[768px]:gap-y-1.5">
        <span className="text-mono-data text-sy-muted">{spec}</span>
        <span className="text-mono-label uppercase">{price}</span>
      </span>
      <span className="col-start-2 row-span-2 row-start-1 flex size-6 items-center justify-center min-[768px]:col-start-3 min-[768px]:row-span-1">
        <ArrowRight
          aria-hidden
          className="size-[18px] text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
        />
      </span>
    </Link>
  );
}
