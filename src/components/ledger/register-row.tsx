import { ArrowRight } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

/** Catalog row: hairline-ruled product record with description, spec, and price. */
export function RegisterRow({
  name,
  description,
  spec,
  price,
  href,
  className,
}: {
  name: string;
  description?: string;
  spec: string;
  price: string;
  href: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group grid grid-cols-[1fr_24px] items-center gap-x-4 gap-y-2 border-b border-sy-hairline py-3.5 text-sy-ink transition-colors hover:bg-sy-wash min-[768px]:grid-cols-[1fr_auto_24px]",
        linkFocus,
        className
      )}
    >
      <span className="min-w-0">
        <span className="block text-title-s font-semibold">{name}</span>
        {description && (
          <span className="mt-0.5 line-clamp-2 text-body-xs text-sy-muted">
            {description}
          </span>
        )}
      </span>
      {/* below 768 the spec sits under the name, per the responsive ledger rule */}
      <span className="col-start-1 row-start-2 flex flex-wrap items-baseline gap-x-4 font-mono min-[768px]:col-start-2 min-[768px]:row-start-1 min-[768px]:justify-self-end">
        <span className="text-mono-data text-sy-muted">{spec}</span>
        <span className={cn("text-mono-label", !price.startsWith("Rp") && "uppercase")}>
          {price}
        </span>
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
