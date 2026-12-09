'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Check, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/components/cart-provider';
import { Link } from '@/i18n/navigation';
import { cartKey } from '@/lib/cart';
import { linkFocus } from '@/lib/ui';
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
  const { add, has } = useCart();
  const [added, setAdded] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const key = cartKey({ productSlug: slug, planCode });
  const inCart = has(key);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  function handleAdd() {
    add({ productSlug: slug, planCode, quantity: 1 });
    setAdded(true);
    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => {
      resetTimerRef.current = null;
      setAdded(false);
    }, 2000);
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
        <Button asChild variant="outline" className={cn('w-full', linkFocus)}>
          <Link href="/cart">{t('viewCart')}</Link>
        </Button>
      )}
    </div>
  );
}
