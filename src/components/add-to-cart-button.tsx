'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Check, Loader2, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/components/cart-provider';
import { cartKey } from '@/lib/cart';
import { cn } from '@/lib/utils';

interface AddToCartButtonProps {
  slug: string;
  planCode: string;
  label?: string;
  className?: string;
}

/**
 * Adds a plan to the cart. The cart is client-side only; the price is
 * re-resolved from the catalog on the cart page and again on the server.
 */
export default function AddToCartButton({ slug, planCode, label, className }: AddToCartButtonProps) {
  const t = useTranslations('cart');
  const locale = useLocale();
  const router = useRouter();
  const { add, has } = useCart();
  const [added, setAdded] = useState(false);

  const key = cartKey({ productSlug: slug, planCode });
  const inCart = has(key);

  function handleAdd() {
    add({ productSlug: slug, planCode, quantity: 1 });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        type="button"
        onClick={handleAdd}
        className={cn('w-full', className)}
        aria-live="polite"
      >
        {added ? (
          <>
            <Check aria-hidden className="size-4" />
            {t('added')}
          </>
        ) : (
          <>
            <ShoppingCart aria-hidden className="size-4" />
            {label ?? t('addToCart')}
          </>
        )}
      </Button>
      {inCart && (
        <button
          type="button"
          onClick={() => router.push(`/${locale}/cart`)}
          className="inline-flex min-h-11 items-center justify-center text-body-s text-sy-accent-text underline-offset-4 hover:underline active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent"
        >
          {t('viewCart')}
        </button>
      )}
    </div>
  );
}

/** Small header affordance showing how many lines are in the cart. */
export function CartLink({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const t = useTranslations('cart');
  const locale = useLocale();
  const router = useRouter();
  const { count, ready } = useCart();

  return (
    <button
      type="button"
      onClick={() => {
        onNavigate?.();
        router.push(`/${locale}/cart`);
      }}
      aria-label={t('openCart', { count })}
      className={cn(
        'relative inline-flex h-11 items-center gap-2 px-1.5 min-[375px]:px-2 text-nav text-sy-muted transition-colors motion-reduce:transition-none hover:text-sy-ink active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent',
        className
      )}
    >
      <ShoppingCart aria-hidden className="size-4" />
      <span className="hidden min-[1440px]:inline">{t('cart')}</span>
      {ready && count > 0 && (
        <span className="inline-flex min-w-5 items-center justify-center rounded-chip bg-sy-accent px-1.5 font-mono text-mono-chip tabular-nums text-sy-accent-ink">
          {count}
        </span>
      )}
    </button>
  );
}

/** Spinner used while a checkout request is in flight. */
export function CartSpinner() {
  return <Loader2 aria-hidden className="size-4 animate-spin" />;
}
