import Image from "next/image";
import { ArrowRight } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

/** Catalog row: hairline-ruled product record with optional square paper plate and description. */
export function RegisterRow({
  name,
  description,
  plateSrc,
  spec,
  price,
  href,
  className,
}: {
  name: string;
  description?: string;
  plateSrc?: string;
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
      <span className="flex min-w-0 items-center gap-3.5">
        {plateSrc && (
          <span className="relative flex size-12 shrink-0 items-center justify-center border border-sy-hairline bg-sy-paper p-1.5">
            <Image
              src={plateSrc}
              alt=""
              width={36}
              height={36}
              className="size-full object-contain"
            />
          </span>
        )}
        <span className="min-w-0">
          <span className="block text-title-s font-semibold">{name}</span>
          {description && (
            <span className="mt-0.5 line-clamp-2 text-body-xs text-sy-muted">
              {description}
            </span>
          )}
        </span>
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
