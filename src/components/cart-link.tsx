"use client";

import { ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";

import { useCart } from "@/components/cart-provider";
import { Link } from "@/i18n/navigation";
import { linkFocus } from "@/lib/ui";
import { cn } from "@/lib/utils";

/** Small header affordance showing how many lines are in the cart. */
export function CartLink({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const t = useTranslations("cart");
  const { count, ready } = useCart();

  return (
    <Link
      href="/cart"
      onClick={onNavigate}
      aria-label={t("openCart", { count })}
      className={cn(
        "relative inline-flex h-11 min-w-11 items-center justify-center gap-2 border border-sy-control-line px-2.5 text-nav text-sy-muted transition-colors motion-reduce:transition-none hover:bg-sy-wash hover:text-sy-ink active:opacity-80",
        linkFocus,
        className
      )}
    >
      <ShoppingCart aria-hidden className="size-4" />
      <span className="hidden min-[1440px]:inline">{t("cart")}</span>
      {ready && count > 0 && (
        <span className="inline-flex min-w-5 items-center justify-center rounded-chip bg-sy-accent px-1.5 font-mono text-mono-chip tabular-nums text-sy-accent-ink">
          {count}
        </span>
      )}
    </Link>
  );
}

export default CartLink;
