'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Loader2, ShoppingCart } from 'lucide-react';

interface BuyButtonProps {
  slug: string;
  planCode: string;
  label: string;
  className?: string;
}

/**
 * Starts a checkout. If the user is not logged in, the API returns 401
 * and we redirect to /login with a `next` param so they come back here.
 */
export default function BuyButton({ slug, planCode, label, className }: BuyButtonProps) {
  const router = useRouter();
  const locale = useLocale();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleBuy() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productSlug: slug, planCode }),
      });

      if (res.status === 401) {
        router.push(`/${locale}/login?next=${encodeURIComponent(`/products/${slug}`)}`);
        return;
      }

      const data = (await res.json()) as { orderId?: string; error?: string };

      if (!res.ok || !data.orderId) {
        setError(data.error ?? 'Checkout failed');
        setLoading(false);
        return;
      }

      router.push(`/${locale}/checkout/${data.orderId}`);
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        onClick={handleBuy}
        disabled={loading}
        size="lg"
        className={
          className ??
          'bg-white text-blue-500 hover:bg-gray-50 px-8 py-6 rounded-full text-lg font-semibold shadow-xl hover:shadow-2xl transition-all duration-300'
        }
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            {label}
          </>
        ) : (
          <>
            <ShoppingCart className="mr-2 h-5 w-5" />
            {label}
          </>
        )}
      </Button>
      {error && <p className="text-sm text-red-200">{error}</p>}
    </div>
  );
}
