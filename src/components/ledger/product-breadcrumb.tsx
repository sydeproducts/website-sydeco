import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

/** Shared breadcrumb strip for bespoke product pages inside their [data-product] zone. */
export function ProductBreadcrumb({
  homeLabel,
  productsLabel,
  current,
  status,
}: {
  homeLabel: string;
  productsLabel: string;
  current: string;
  status?: string;
}) {
  return (
    <nav aria-label="Breadcrumb" className="border-b border-sy-hairline bg-sy-bg">
      <div className="mx-auto max-w-[1440px] wrap-pad">
        <ol className="flex flex-wrap items-center gap-x-2 font-mono text-mono-data text-sy-muted">
          <li>
            <Link
              href="/"
              className={cn("inline-flex min-h-11 items-center hover:text-sy-ink hover:underline", linkFocus)}
            >
              {homeLabel}
            </Link>
          </li>
          <li aria-hidden className="flex min-h-11 items-center">/</li>
          <li>
            <Link
              href="/products"
              className={cn("inline-flex min-h-11 items-center hover:text-sy-ink hover:underline", linkFocus)}
            >
              {productsLabel}
            </Link>
          </li>
          <li aria-hidden className="flex min-h-11 items-center">/</li>
          <li className="flex min-h-11 items-center gap-2 text-sy-ink">
            <span>{current}</span>
            {status && (
              <span className="rounded-chip bg-sy-surface px-2 py-0.5 font-mono text-mono-chip uppercase text-sy-muted">
                {status}
              </span>
            )}
          </li>
        </ol>
      </div>
    </nav>
  );
}
