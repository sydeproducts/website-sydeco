'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';

const FALLBACK_POLL_MS = 5000;
const TERMINAL_STATUSES = new Set(['PAID', 'EXPIRED', 'FAILED', 'REFUNDED']);
const PERMANENT_HTTP_ERRORS = new Set([401, 403, 404]);

/** Subscribes to SSE order status updates and falls back to 5s polling on error. */
export function useOrderStatus(orderId: string, initialStatus: string) {
  const router = useRouter();
  const locale = useLocale();
  const [status, setStatus] = useState(initialStatus);
  const [live, setLive] = useState(false);
  const [syncError, setSyncError] = useState(false);
  const esRef = useRef<EventSource | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const doneRef = useRef(TERMINAL_STATUSES.has(initialStatus));

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const finish = useCallback(
    (nextStatus: string) => {
      if (doneRef.current) return;
      setStatus(nextStatus);
      if (!TERMINAL_STATUSES.has(nextStatus)) return;
      doneRef.current = true;
      esRef.current?.close();
      esRef.current = null;
      stopPolling();
      if (nextStatus === 'PAID') {
        router.replace(`/${locale}/checkout/${orderId}/success`);
      }
    },
    [locale, orderId, router, stopPolling]
  );

  useEffect(() => {
    if (TERMINAL_STATUSES.has(initialStatus)) return;
    let cancelled = false;

    const pollOnce = async () => {
      if (cancelled || doneRef.current) return;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch(`/api/orders/${orderId}`, {
          cache: 'no-store',
          signal: controller.signal,
        });
        if (cancelled || doneRef.current) return;

        if (PERMANENT_HTTP_ERRORS.has(res.status)) {
          doneRef.current = true;
          stopPolling();
          esRef.current?.close();
          esRef.current = null;
          setSyncError(true);
          return;
        }
        if (!res.ok) {
          setSyncError(true);
          return;
        }
        const data = (await res.json()) as { status: string };
        if (cancelled || doneRef.current) return;
        setSyncError(false);
        finish(data.status);
      } catch (err) {
        if (cancelled || doneRef.current) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setSyncError(true);
      }
    };

    const startPolling = () => {
      if (pollRef.current || doneRef.current || cancelled) return;
      pollRef.current = setInterval(pollOnce, FALLBACK_POLL_MS);
    };

    const es = new EventSource(`/api/orders/${orderId}/stream`);
    esRef.current = es;

    es.addEventListener('open', () => {
      if (cancelled || doneRef.current) return;
      setLive(true);
      setSyncError(false);
      stopPolling();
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

    es.onerror = () => {
      if (cancelled || doneRef.current) return;
      setLive(false);
      // Close immediately so the browser does not reconnect against serverless SSE timeouts.
      es.close();
      if (esRef.current === es) esRef.current = null;
      startPolling();
    };

    return () => {
      cancelled = true;
      es.close();
      esRef.current = null;
      stopPolling();
    };
  }, [orderId, initialStatus, finish, stopPolling]);

  return { status, live, syncError };
}
