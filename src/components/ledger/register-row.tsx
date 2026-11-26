import { ArrowRight } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

/** Catalog row: 41px pitch, tighter than the 88px homepage ledger row. */
export function RegisterRow({
  name,
  spec,
  price,
  href,
  className,
}: {
  name: string;
  spec: string;
  price: string;
  href: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group grid grid-cols-[1fr_24px] items-center gap-x-5 gap-y-1 border-b border-sy-hairline py-2.5 text-sy-ink transition-colors hover:bg-sy-wash min-[768px]:h-[41px] min-[768px]:grid-cols-[1fr_auto_24px] min-[768px]:gap-y-0 min-[768px]:py-0",
        linkFocus,
        className
      )}
    >
      <span className="truncate text-title-s font-semibold">{name}</span>
      {/* below 768 the spec sits under the name, per the responsive ledger rule */}
      <span className="col-start-1 row-start-2 flex items-baseline gap-x-4 font-mono min-[768px]:col-start-2 min-[768px]:row-start-1 min-[768px]:justify-self-end">
        <span className="text-mono-data text-sy-muted">{spec}</span>
        <span className="text-mono-label uppercase">{price}</span>
      </span>
      <span className="col-start-2 row-span-2 row-start-1 flex size-6 items-center justify-center min-[768px]:col-start-3 min-[768px]:row-span-1">
        <ArrowRight
          aria-hidden
          className="size-[18px] text-sy-accent transition-transform group-hover:translate-x-0.5"
        />
      </span>
    </Link>
  );
}
