'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import Image from 'next/image';
import { Loader2, CheckCircle2, XCircle, Clock, Wifi, WifiOff } from 'lucide-react';

interface CheckoutClientProps {
  orderId: string;
  productName: string;
  amount: number;
  isSubscription: boolean;
  qrDataUrl: string;
  expiresAt: string | null;
  initialStatus: string;
  labels: {
    title: string;
    subtitle: string;
    amountLabel: string;
    expiresIn: string;
    expired: string;
    statusLabel: string;
    statusPending: string;
    statusPaid: string;
    statusExpired: string;
    statusFailed: string;
    waiting: string;
    scanHint: string;
    retry: string;
    liveConnected: string;
    liveReconnecting: string;
    statusCheckFailed: string;
    manualRenewalNote: string;
  };
}

/** Fallback polling interval when SSE is unavailable. */
const FALLBACK_POLL_MS = 5000;

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatCountdown(ms: number) {
  if (ms <= 0) return '00:00';
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const TERMINAL_STATUSES = new Set(['PAID', 'EXPIRED', 'FAILED', 'REFUNDED']);

export default function CheckoutClient({
  orderId,
  productName,
  amount,
  isSubscription,
  qrDataUrl,
  expiresAt,
  initialStatus,
  labels,
}: CheckoutClientProps) {
  const router = useRouter();
  const locale = useLocale();

  const [status, setStatus] = useState(initialStatus);
  const [live, setLive] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    expiresAt ? new Date(expiresAt).getTime() - Date.now() : 0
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
      // EventSource auto-reconnects; add polling as a safety net meanwhile.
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
    if (!expiresAt) return;
    const id = setInterval(() => {
      setRemainingMs(new Date(expiresAt).getTime() - Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  const isExpired = remainingMs <= 0 && status === 'PENDING';

  const statusLabel =
    status === 'PAID'
      ? labels.statusPaid
      : status === 'EXPIRED' || isExpired
        ? labels.statusExpired
        : status === 'FAILED'
          ? labels.statusFailed
          : labels.statusPending;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-8">
      <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-1">
        {labels.title}
      </h1>
      <p className="text-center text-sm text-gray-500 dark:text-gray-400 mb-6">
        {productName}
      </p>

      <div className="text-center mb-6">
        <p className="text-xs uppercase tracking-widest text-gray-400 mb-1">
          {labels.amountLabel}
        </p>
        <p className="text-3xl font-bold text-gray-900 dark:text-white">
          {formatRupiah(amount)}
        </p>
      </div>

      {isSubscription && (
        <p className="mb-5 rounded-lg bg-blue-50 px-4 py-3 text-center text-xs text-blue-800 dark:bg-blue-900/20 dark:text-blue-200">
          {labels.manualRenewalNote}
        </p>
      )}

      {/* QR */}
      <div className="flex justify-center mb-6">
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-3 bg-white">
          <Image
            src={qrDataUrl}
            alt="QRIS"
            width={280}
            height={280}
            className="block"
            unoptimized
            priority
          />
        </div>
      </div>

      <p className="text-center text-sm text-gray-600 dark:text-gray-400 mb-6">
        {labels.scanHint}
      </p>

      {/* Countdown */}
      {expiresAt && status === 'PENDING' && (
        <div className="flex items-center justify-center gap-2 text-sm mb-4">
          <Clock className="h-4 w-4 text-gray-400" />
          <span className="text-gray-500 dark:text-gray-400">{labels.expiresIn}</span>
          <span
            className={`font-mono font-semibold ${
              isExpired ? 'text-red-600' : 'text-gray-900 dark:text-white'
            }`}
          >
            {isExpired ? labels.expired : formatCountdown(remainingMs)}
          </span>
        </div>
      )}

      {/* Status */}
      <div className="flex items-center justify-center gap-2 rounded-lg bg-gray-50 dark:bg-gray-900/50 px-4 py-3">
        {status === 'PAID' ? (
          <CheckCircle2 className="h-5 w-5 text-green-600" />
        ) : status === 'EXPIRED' || status === 'FAILED' || isExpired ? (
          <XCircle className="h-5 w-5 text-red-600" />
        ) : (
          <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
        )}
        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
          {labels.statusLabel}: {statusLabel}
        </span>
      </div>

      {/* Live connection indicator */}
      {status === 'PENDING' && !isExpired && (
        <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-gray-400">
          {live ? (
            <>
              <Wifi className="h-3.5 w-3.5 text-green-500" />
              <span>{labels.liveConnected}</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5 text-amber-500" />
              <span>{labels.liveReconnecting}</span>
            </>
          )}
        </div>
      )}

      {syncError && status === 'PENDING' && (
        <p role="alert" className="mt-3 text-center text-sm text-red-600 dark:text-red-400">
          {labels.statusCheckFailed}
        </p>
      )}

      {(status === 'EXPIRED' || status === 'FAILED' || isExpired) && (
        <button
          type="button"
          onClick={() => router.back()}
          className="mt-6 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          {labels.retry}
        </button>
      )}
    </div>
  );
}
