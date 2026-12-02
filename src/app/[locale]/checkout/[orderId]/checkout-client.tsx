'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import {
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  QrCode,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/format';
import {
  VIRTUAL_ACCOUNT_BANKS,
  availablePaymentMethods,
  bankOfChannel,
  type PaymentMethod,
  type VirtualAccountBank,
} from '@/lib/payment-methods';
import type { OrderLine } from '@/lib/order-lines';

/** What the provider issued for this order, whichever channel it used. */
export type Credential =
  | { kind: 'QRIS'; qrDataUrl: string; expiresAt: string }
  | { kind: 'VIRTUAL_ACCOUNT'; bank: string; number: string; expiresAt: string };

interface CheckoutClientProps {
  orderId: string;
  amount: number;
  items: OrderLine[];
  initialStatus: string;
  initialCredential: Credential | null;
}

const FALLBACK_POLL_MS = 5000;
const TERMINAL_STATUSES = new Set(['PAID', 'EXPIRED', 'FAILED', 'REFUNDED']);

function formatCountdown(ms: number | null) {
  if (ms === null) return '--:--';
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
  initialCredential,
}: CheckoutClientProps) {
  const t = useTranslations('checkout');
  const router = useRouter();
  const locale = useLocale();

  const methods = availablePaymentMethods(amount);

  const [status, setStatus] = useState(initialStatus);
  const [credential, setCredential] = useState(initialCredential);
  const [method, setMethod] = useState<PaymentMethod>(methods[0]);
  const [bank, setBank] = useState<VirtualAccountBank>(VIRTUAL_ACCOUNT_BANKS[0]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [live, setLive] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);

  const esRef = useRef<EventSource | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doneRef = useRef(TERMINAL_STATUSES.has(initialStatus));

  const finish = useCallback(
    (nextStatus: string) => {
      if (doneRef.current) return;
      setStatus(nextStatus);
      if (TERMINAL_STATUSES.has(nextStatus)) {
        doneRef.current = true;
        esRef.current?.close();
        esRef.current = null;
        if (pollRef.current) {
          clearInterval(pollRef.current);
          pollRef.current = null;
        }
        if (nextStatus === 'PAID') {
          router.replace(`/${locale}/checkout/${orderId}/success`);
        }
      }
    },
    [locale, orderId, router]
  );

  // ---- Event-driven: Server-Sent Events ----
  useEffect(() => {
    if (TERMINAL_STATUSES.has(initialStatus)) return;

    let cancelled = false;

    const startPolling = () => {
      if (pollRef.current || doneRef.current) return;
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
      if (cancelled || doneRef.current) return;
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
      if (cancelled || doneRef.current) return;
      setLive(false);
      if (es.readyState === EventSource.CLOSED) {
        esRef.current = null;
      }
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

  // ---- Countdown (client-only to avoid SSR Date.now() mismatch) ----
  useEffect(() => {
    if (!credential) {
      setRemainingMs(null);
      return;
    }
    const targetMs = new Date(credential.expiresAt).getTime();
    const tick = () => setRemainingMs(targetMs - Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [credential]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  async function createPayment() {
    setCreating(true);
    setCreateError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/payments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(method === 'QRIS' ? { method } : { method, bank }),
      });
      const data = (await res.json()) as {
        channel?: string;
        qrString?: string;
        virtualAccountNumber?: string;
        expiresAt?: string;
        error?: string;
      };
      if (!res.ok || !data.expiresAt) {
        setCreateError(data.error ?? t('paymentFailed'));
        setCreating(false);
        return;
      }

      if (data.qrString) {
        // The QR is rendered client-side from the EMVCo payload.
        const QRCode = (await import('qrcode')).default;
        const qrDataUrl = await QRCode.toDataURL(data.qrString, {
          errorCorrectionLevel: 'M',
          margin: 1,
          width: 560,
          color: { dark: '#000000', light: '#FFFFFF' },
        });
        setCredential({ kind: 'QRIS', qrDataUrl, expiresAt: data.expiresAt });
      } else if (data.virtualAccountNumber) {
        setCredential({
          kind: 'VIRTUAL_ACCOUNT',
          bank: bankOfChannel(data.channel ?? ''),
          number: data.virtualAccountNumber,
          expiresAt: data.expiresAt,
        });
      } else {
        setCreateError(t('paymentFailed'));
        setCreating(false);
        return;
      }

      setRemainingMs(new Date(data.expiresAt).getTime() - Date.now());
      setCreating(false);
    } catch {
      setCreateError(t('paymentFailed'));
      setCreating(false);
    }
  }

  async function copyAccountNumber(number: string) {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access can be denied; the number stays readable on screen.
    }
  }

  const lapsed = status === 'PENDING' && credential !== null && remainingMs !== null && remainingMs <= 0;
  const isInactive = status === 'EXPIRED' || status === 'FAILED' || status === 'REFUNDED';
  const showCredential = status === 'PENDING' && credential !== null && !lapsed;

  const statusLabel =
    status === 'PAID'
      ? t('statusPaid')
      : isInactive || lapsed
        ? t('statusExpired')
        : t('statusPending');

  const statusRow = (
    <div className="mt-5 flex items-center justify-center gap-2 border border-sy-hairline bg-sy-bg px-4 py-3">
      <Loader2 aria-hidden className="size-4 animate-spin text-sy-accent motion-reduce:animate-none" />
      <span className="text-body-s text-sy-ink">
        {t('statusLabel')}: {statusLabel}
      </span>
    </div>
  );

  const liveRow = (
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
  );

  const syncErrorRow = syncError && (
    <p role="alert" className="mt-3 text-center text-body-s text-sy-danger">
      {t('statusCheckFailed')}
    </p>
  );

  const expiryRow = (
    <div className="mt-4 flex items-center justify-center gap-2 text-body-s">
      <Clock aria-hidden className="size-4 text-sy-muted" />
      <span className="text-sy-muted">{t('expiresIn')}</span>
      <span className="font-mono font-medium tabular-nums text-sy-ink">
        {formatCountdown(remainingMs)}
      </span>
    </div>
  );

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
              <p className="shrink-0 font-mono text-mono-label uppercase tabular-nums text-sy-ink">
                {formatRupiah(item.lineAmount)}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex items-baseline justify-between gap-4">
          <span className="text-label text-sy-muted">{t('orderTotal')}</span>
          <span className="shrink-0 font-mono text-h3 tabular-nums text-sy-ink">
            {formatRupiah(amount)}
          </span>
        </div>
      </section>

      {/* Payment */}
      <section aria-label={t('methodTitle')} className="h-fit border border-sy-hairline bg-sy-paper p-6">
        {status === 'PENDING' && !credential && (
          <>
            <h2 className="text-title text-sy-ink">{t('methodTitle')}</h2>

            <div className="mt-5 space-y-3">
              {methods.includes('QRIS') && (
                <button
                  type="button"
                  onClick={() => setMethod('QRIS')}
                  aria-pressed={method === 'QRIS'}
                  className={`w-full border p-4 text-left transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent ${
                    method === 'QRIS'
                      ? 'border-sy-accent bg-sy-wash'
                      : 'border-sy-hairline bg-sy-paper hover:border-sy-ink'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <QrCode aria-hidden className="size-4 text-sy-accent-text" />
                    <span className="text-title-s text-sy-ink">{t('methodQris')}</span>
                  </span>
                  <span className="mt-2 block text-body-s text-sy-muted">
                    {t('methodQrisHint')}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setMethod('VIRTUAL_ACCOUNT')}
                aria-pressed={method === 'VIRTUAL_ACCOUNT'}
                className={`w-full border p-4 text-left transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent ${
                  method === 'VIRTUAL_ACCOUNT'
                    ? 'border-sy-accent bg-sy-wash'
                    : 'border-sy-hairline bg-sy-paper hover:border-sy-ink'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Building2 aria-hidden className="size-4 text-sy-accent-text" />
                  <span className="text-title-s text-sy-ink">{t('methodVirtualAccount')}</span>
                </span>
                <span className="mt-2 block text-body-s text-sy-muted">
                  {t('methodVirtualAccountHint')}
                </span>
              </button>
            </div>

            {method === 'VIRTUAL_ACCOUNT' && (
              <fieldset className="mt-5">
                <legend className="text-label text-sy-muted">{t('chooseBank')}</legend>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {VIRTUAL_ACCOUNT_BANKS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setBank(option)}
                      aria-pressed={bank === option}
                      className={`min-h-11 border px-3 py-2 font-mono text-mono-label uppercase transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent ${
                        bank === option
                          ? 'border-sy-accent bg-sy-wash text-sy-ink'
                          : 'border-sy-hairline bg-sy-paper text-sy-muted hover:border-sy-ink'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {!methods.includes('QRIS') && (
              <p className="mt-4 text-body-xs text-sy-muted">{t('qrisUnavailable')}</p>
            )}

            {createError && (
              <p role="alert" className="mt-4 text-body-s text-sy-danger">
                {createError}
              </p>
            )}

            <Button className="mt-6 w-full" onClick={createPayment} disabled={creating}>
              {creating ? (
                <>
                  <Loader2 aria-hidden className="size-4 animate-spin" />
                  {t('creatingPayment')}
                </>
              ) : method === 'QRIS' ? (
                t('payWithQris')
              ) : (
                t('payWithVirtualAccount')
              )}
            </Button>
          </>
        )}

        {showCredential && credential.kind === 'QRIS' && (
          <>
            <h2 className="text-title text-sy-ink">{t('title')}</h2>
            <div className="mt-5 flex justify-center">
              <div className="border border-sy-hairline bg-sy-paper p-3">
                <Image
                  src={credential.qrDataUrl}
                  alt={t('methodQris')}
                  width={280}
                  height={280}
                  className="block h-auto max-w-full"
                  unoptimized
                  priority
                />
              </div>
            </div>
            <p className="mt-4 text-center text-body-s text-sy-muted">{t('scanHint')}</p>
            {expiryRow}
            {statusRow}
            {liveRow}
            {syncErrorRow}
          </>
        )}

        {showCredential && credential.kind === 'VIRTUAL_ACCOUNT' && (
          <>
            <h2 className="text-title text-sy-ink">{t('virtualAccountTitle')}</h2>
            <p className="mt-2 text-body-s text-sy-muted">
              {t('virtualAccountBank', { bank: credential.bank })}
            </p>

            <div className="mt-5 border border-sy-hairline bg-sy-bg p-4">
              <p className="text-label text-sy-muted">{t('virtualAccountNumber')}</p>
              <p className="mt-1 break-all font-mono text-title tabular-nums text-sy-ink">
                {credential.number}
              </p>
              <button
                type="button"
                onClick={() => copyAccountNumber(credential.number)}
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-body-s text-sy-muted underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent"
              >
                {copied ? (
                  <>
                    <Check aria-hidden className="size-3.5" />
                    {t('copied')}
                  </>
                ) : (
                  <>
                    <Copy aria-hidden className="size-3.5" />
                    {t('copyNumber')}
                  </>
                )}
              </button>
            </div>

            <p className="mt-4 text-body-s text-sy-muted">
              {t('virtualAccountHint', { amount: formatRupiah(amount) })}
            </p>
            {expiryRow}
            {statusRow}
            {liveRow}
            {syncErrorRow}
          </>
        )}

        {lapsed && (
          <>
            <div className="flex items-center gap-2">
              <Clock aria-hidden className="size-5 text-sy-muted" />
              <span className="text-title-s text-sy-ink">
                {t('statusLabel')}: {t('statusExpired')}
              </span>
            </div>
            <p className="mt-3 text-body-s text-sy-muted">{t('paymentLapsed')}</p>

            {createError && (
              <p role="alert" className="mt-4 text-body-s text-sy-danger">
                {createError}
              </p>
            )}

            <Button
              className="mt-6 w-full"
              onClick={() => {
                setCredential(null);
                setCreateError(null);
              }}
            >
              {t('newPayment')}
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
