'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/components/cart-provider';
import { Link } from '@/i18n/navigation';
import { cartKey } from '@/lib/cart';
import { MAX_QRIS_AMOUNT_IDR } from '@/lib/payment-methods';
import { formatRupiah } from '@/lib/format';
import { linkFocus } from '@/lib/ui';
import { cn } from '@/lib/utils';

export default function CartClient() {
  const t = useTranslations('cart');
  const locale = useLocale();
  const router = useRouter();
  const { lines, total, ready, remove, clear } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const overLimit = total > MAX_QRIS_AMOUNT_IDR;

  async function handleCheckout() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: lines.map((line) => ({
            productSlug: line.item.productSlug,
            planCode: line.item.planCode,
            quantity: line.item.quantity,
          })),
        }),
      });

      if (res.status === 401) {
        router.push(`/${locale}/login?next=${encodeURIComponent('/cart')}`);
        return;
      }

      const data = (await res.json().catch(() => null)) as { orderId?: string; error?: string } | null;
      if (!res.ok || !data?.orderId) {
        setError(data?.error ?? t('checkoutFailed'));
        setSubmitting(false);
        return;
      }

      setRedirecting(true);
      clear();
      router.push(`/${locale}/checkout/${data.orderId}`);
    } catch {
      setError(t('checkoutFailed'));
      setSubmitting(false);
    }
  }

  if (!ready || redirecting) {
    return (
      <div className="flex items-center gap-2 text-body-s text-sy-muted">
        <Loader2 aria-hidden className="size-4 animate-spin" />
        {redirecting ? t('checkout') : t('subtitle')}
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="border border-sy-hairline bg-sy-paper p-10 text-center">
        <p className="text-title text-sy-ink">{t('empty')}</p>
        <p className="mt-2 text-body-s text-sy-muted">{t('emptyHint')}</p>
        <Button asChild className="mt-6">
          <Link href="/products">{t('browseProducts')}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
      <section aria-label={t('title')}>
        <div className="border-t border-sy-hairline">
          {lines.map((line) => {
            const key = cartKey(line.item);
            return (
              <div
                key={key}
                className="grid grid-cols-[1fr_auto] items-start gap-4 border-b border-sy-hairline py-5"
              >
                <div className="min-w-0">
                  <p className="text-title text-sy-ink">
                    {line.plan.productName}
                  </p>
                  <p className="mt-1 text-body-s text-sy-muted">
                    {line.plan.name}
                    {line.plan.purchaseType === 'SUBSCRIPTION' ? ` · ${t('subscriptionNote')}` : ''}
                  </p>
                  {line.bundleCode ? (
                    <p className="mt-2 text-body-s text-sy-accent-text">{t('bundleApplied')}</p>
                  ) : (
                    <p className="mt-2 font-mono text-mono-data tabular-nums text-sy-muted">
                      {t('unitPrice')}: {formatRupiah(line.unitAmount)}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-3">
                  <p className="font-mono text-mono-label uppercase tabular-nums text-sy-ink">
                    {formatRupiah(line.lineAmount)}
                  </p>
                  <button
                    type="button"
                    onClick={() => remove(key)}
                    className={cn(
                      'inline-flex min-h-11 items-center gap-1 px-1 text-body-xs text-sy-muted transition-colors motion-reduce:transition-none hover:text-sy-danger active:opacity-80',
                      linkFocus
                    )}
                  >
                    <Trash2 aria-hidden className="size-3.5" />
                    {t('remove')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={clear}
          className={cn(
            'mt-4 inline-flex min-h-11 items-center text-body-s text-sy-muted underline-offset-4 hover:underline active:opacity-80',
            linkFocus
          )}
        >
          {t('clear')}
        </button>
      </section>

      <aside className="h-fit border border-sy-hairline bg-sy-paper p-6">
        <div className="flex items-baseline justify-between">
          <span className="text-label text-sy-muted">{t('total')}</span>
          <span className="font-mono text-title tabular-nums text-sy-ink">{formatRupiah(total)}</span>
        </div>

        {overLimit && (
          <p className="mt-4 text-body-s text-sy-muted">
            {t('qrisLimit')}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 text-body-s text-sy-danger">
            {error}
          </p>
        )}

        <Button
          className="mt-6 w-full"
          onClick={handleCheckout}
          disabled={submitting}
        >
          {submitting ? (
            <>
              <Loader2 aria-hidden className="size-4 animate-spin" />
              {t('checkout')}
            </>
          ) : (
            t('checkout')
          )}
        </Button>
      </aside>
    </div>
  );
}
