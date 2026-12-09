'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LocaleErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/** Route-level error boundary rendered inside the Sovereign Ledger surface. */
export default function LocaleError({ error, reset }: LocaleErrorProps) {
  const params = useParams<{ locale?: string }>();
  const locale = typeof params?.locale === 'string' && params.locale ? params.locale : 'en';

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      id="main"
      tabIndex={-1}
      className="wrap-pad mx-auto flex min-h-[70vh] max-w-[1440px] items-center py-20 font-sans"
    >
      <div className="w-full max-w-[560px] border border-sy-hairline bg-sy-paper p-8">
        <div className="flex items-center justify-between gap-4 border-b border-sy-hairline pb-4">
          <span className="font-mono text-mono-caps uppercase text-sy-muted">
            PT SYDECO · SYSTEM
          </span>
          {error.digest && (
            <span className="font-mono text-mono-data text-sy-muted">
              {error.digest}
            </span>
          )}
        </div>

        <h1 className="mt-6 text-h3 text-sy-ink">Something went wrong</h1>
        <p className="mt-3 text-body-s text-sy-muted">
          An unexpected error interrupted this view. You can retry the request or return to the home page.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-sy-hairline pt-6">
          <Button type="button" onClick={reset}>
            <RotateCcw aria-hidden className="size-4" />
            Try again
          </Button>
          <Button asChild variant="outline">
            <Link href={`/${locale}`}>
              <ArrowLeft aria-hidden className="size-4" />
              Back to home
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
