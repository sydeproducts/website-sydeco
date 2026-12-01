'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { CheckCircle2, Clock, Loader2, QrCode, Wifi, WifiOff, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/format';
import type { OrderLine } from '@/lib/order-lines';

interface CheckoutClientProps {
  orderId: string;
  amount: number;
  items: OrderLine[];
  initialStatus: string;
  initialQr: { qrDataUrl: string; expiresAt: string } | null;
}

const FALLBACK_POLL_MS = 5000;
const TERMINAL_STATUSES = new Set(['PAID', 'EXPIRED', 'FAILED', 'REFUNDED']);

function formatCountdown(ms: number) {
  if (ms <= 0) return '00:00';
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function CheckoutClient({
  orderId,
  amount,
  items,
  initialStatus,
  initialQr,
}: CheckoutClientProps) {
  const t = useTranslations('checkout');
  const router = useRouter();
  const locale = useLocale();

  const [status, setStatus] = useState(initialStatus);
  const [qr, setQr] = useState(initialQr);
  const [creating, setCreating] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);
  const [live, setLive] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    initialQr ? new Date(initialQr.expiresAt).getTime() - Date.now() : 0
  );

  const esRef = useRef<EventSource | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const doneRef = useRef(false);

  const finish = useCallback(
    (nextStatus: string) => {
      if (doneRef.current) return;
      setStatus(nextStatus);
      if (nextStatus === 'PAID') {
        doneRef.current = true;
        esRef.current?.close();
        if (pollRef.current) clearInterval(pollRef.current);
        router.replace(`/${locale}/checkout/${orderId}/success`);
      }
    },
    [locale, orderId, router]
  );

  // ---- Event-driven: Server-Sent Events ----
  useEffect(() => {
    if (TERMINAL_STATUSES.has(initialStatus)) return;

    let cancelled = false;

    const startPolling = () => {
      if (pollRef.current) return;
      pollRef.current = setInterval(async () => {
        try {
          const res = await fetch(`/api/orders/${orderId}`, { cache: 'no-store' });
          if (!res.ok) {
            setSyncError(true);
            return;
          }
          const data = (await res.json()) as { status: string };
          setSyncError(false);
          finish(data.status);
        } catch {
          setSyncError(true);
        }
      }, FALLBACK_POLL_MS);
    };

    const es = new EventSource(`/api/orders/${orderId}/stream`);
    esRef.current = es;

    es.addEventListener('open', () => {
      if (cancelled) return;
      setLive(true);
      setSyncError(false);
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    });

    es.addEventListener('status', (event) => {
      if (cancelled) return;
      try {
        const payload = JSON.parse((event as MessageEvent).data) as { status: string };
        finish(payload.status);
      } catch {
        // ignore malformed frame
      }
    });

    es.addEventListener('error', () => {
      if (cancelled) return;
      setLive(false);
      startPolling();
    });

    return () => {
      cancelled = true;
      es.close();
      esRef.current = null;
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [orderId, initialStatus, finish]);

  // ---- Countdown ----
  useEffect(() => {
    if (!qr) return;
    const id = setInterval(() => {
      setRemainingMs(new Date(qr.expiresAt).getTime() - Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [qr]);

  async function createQris() {
    setCreating(true);
    setQrError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/payments`, { method: 'POST' });
      const data = (await res.json()) as {
        qrString?: string;
        expiresAt?: string;
        error?: string;
      };
      if (!res.ok || !data.qrString || !data.expiresAt) {
        setQrError(data.error ?? t('qrFailed'));
        setCreating(false);
        return;
      }
      // The QR is rendered client-side from the EMVCo payload.
      const QRCode = (await import('qrcode')).default;
      const dataUrl = await QRCode.toDataURL(data.qrString, {
        errorCorrectionLevel: 'M',
        margin: 1,
        width: 560,
        color: { dark: '#000000', light: '#FFFFFF' },
      });
      setQr({ qrDataUrl: dataUrl, expiresAt: data.expiresAt });
      setRemainingMs(new Date(data.expiresAt).getTime() - Date.now());
      setCreating(false);
    } catch {
      setQrError(t('qrFailed'));
      setCreating(false);
    }
  }

  const qrLapsed = status === 'PENDING' && qr !== null && remainingMs <= 0;
  const isInactive = status === 'EXPIRED' || status === 'FAILED';

  const statusLabel =
    status === 'PAID'
      ? t('statusPaid')
      : isInactive || qrLapsed
        ? t('statusExpired')
        : t('statusPending');

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_420px]">
      {/* Order summary */}
      <section aria-label={t('summaryTitle')}>
        <h1 className="text-h2 text-sy-ink">{t('summaryTitle')}</h1>
        <p className="mt-2 font-mono text-mono-data text-sy-muted">{orderId}</p>

        <div className="mt-8 border-t border-sy-hairline">
          {items.map((item, index) => (
            <div
              key={`${item.productName}-${item.planName}-${index}`}
              className="flex items-start justify-between gap-4 border-b border-sy-hairline py-4"
            >
              <div className="min-w-0">
                <p className="text-title text-sy-ink">{item.productName}</p>
                <p className="mt-1 text-body-s text-sy-muted">{item.planName}</p>
              </div>
              <p className="shrink-0 font-mono text-mono-label uppercase text-sy-ink">
                {formatRupiah(item.lineAmount)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-baseline justify-between">
          <span className="text-label text-sy-muted">{t('orderTotal')}</span>
          <span className="font-mono text-figure text-sy-ink">{formatRupiah(amount)}</span>
        </div>
      </section>

      {/* Payment */}
      <section aria-label={t('methodTitle')} className="h-fit border border-sy-hairline bg-sy-paper p-6">
        {!qr && !isInactive && (
          <>
            <h2 className="text-title text-sy-ink">{t('methodTitle')}</h2>
            <div className="mt-5 border border-sy-accent bg-sy-wash p-4">
              <div className="flex items-center gap-2">
                <QrCode aria-hidden className="size-4 text-sy-accent-text" />
                <span className="text-title-s text-sy-ink">{t('methodQris')}</span>
              </div>
              <p className="mt-2 text-body-s text-sy-muted">{t('methodQrisHint')}</p>
            </div>
            <p className="mt-3 text-body-xs text-sy-muted">{t('methodUnavailable')}</p>

            {qrError && (
              <p role="alert" className="mt-4 text-body-s text-sy-danger">
                {qrError}
              </p>
            )}

            <Button className="mt-6 w-full" onClick={createQris} disabled={creating}>
              {creating ? (
                <>
                  <Loader2 aria-hidden className="size-4 animate-spin" />
                  {t('creatingQr')}
                </>
              ) : (
                t('payWithQris')
              )}
            </Button>
          </>
        )}

        {qr && !qrLapsed && (
          <>
            <h2 className="text-title text-sy-ink">{t('title')}</h2>
            <div className="mt-5 flex justify-center">
              <div className="border border-sy-hairline bg-sy-paper p-3">
                <Image
                  src={qr.qrDataUrl}
                  alt={t('methodQris')}
                  width={280}
                  height={280}
                  className="block"
                  unoptimized
                  priority
                />
              </div>
            </div>
            <p className="mt-4 text-center text-body-s text-sy-muted">{t('scanHint')}</p>

            <div className="mt-4 flex items-center justify-center gap-2 text-body-s">
              <Clock aria-hidden className="size-4 text-sy-muted" />
              <span className="text-sy-muted">{t('expiresIn')}</span>
              <span className="font-mono font-medium tabular-nums text-sy-ink">
                {formatCountdown(remainingMs)}
              </span>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 border border-sy-hairline bg-sy-bg px-4 py-3">
              <Loader2 aria-hidden className="size-4 animate-spin text-sy-accent" />
              <span className="text-body-s text-sy-ink">
                {t('statusLabel')}: {statusLabel}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-body-xs text-sy-muted">
              {live ? (
                <>
                  <Wifi aria-hidden className="size-3.5 text-sy-accent" />
                  <span>{t('liveConnected')}</span>
                </>
              ) : (
                <>
                  <WifiOff aria-hidden className="size-3.5 text-sy-muted" />
                  <span>{t('liveReconnecting')}</span>
                </>
              )}
            </div>

            {syncError && (
              <p role="alert" className="mt-3 text-center text-body-s text-sy-danger">
                {t('statusCheckFailed')}
              </p>
            )}
          </>
        )}

        {qrLapsed && (
          <>
            <div className="flex items-center gap-2">
              <Clock aria-hidden className="size-5 text-sy-muted" />
              <span className="text-title-s text-sy-ink">
                {t('statusLabel')}: {t('statusExpired')}
              </span>
            </div>
            <p className="mt-3 text-body-s text-sy-muted">{t('qrLapsed')}</p>

            {qrError && (
              <p role="alert" className="mt-4 text-body-s text-sy-danger">
                {qrError}
              </p>
            )}

            <Button className="mt-6 w-full" onClick={createQris} disabled={creating}>
              {creating ? (
                <>
                  <Loader2 aria-hidden className="size-4 animate-spin" />
                  {t('creatingQr')}
                </>
              ) : (
                t('newQr')
              )}
            </Button>
          </>
        )}

        {isInactive && (
          <>
            <div className="flex items-center gap-2">
              <XCircle aria-hidden className="size-5 text-sy-danger" />
              <span className="text-title-s text-sy-ink">
                {t('statusLabel')}: {statusLabel}
              </span>
            </div>
            <p className="mt-3 text-body-s text-sy-muted">{t('orderExpired')}</p>
            <Button className="mt-6 w-full" onClick={() => router.push(`/${locale}/cart`)}>
              {t('startNewOrder')}
            </Button>
          </>
        )}

        {status === 'PAID' && (
          <div className="flex items-center gap-2">
            <CheckCircle2 aria-hidden className="size-5 text-sy-accent" />
            <span className="text-title-s text-sy-ink">
              {t('statusLabel')}: {t('statusPaid')}
            </span>
          </div>
        )}
      </section>
    </div>
  );
}
