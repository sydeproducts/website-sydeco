'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Wifi,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { formatRupiah } from '@/lib/format';
import {
  VIRTUAL_ACCOUNT_BANKS,
  availablePaymentMethods,
  bankOfChannel,
  type PaymentMethod,
  type VirtualAccountBank,
} from '@/lib/payment-methods';
import type { OrderLine } from '@/lib/order-lines';
import { linkFocus } from '@/lib/ui';
import { cn } from '@/lib/utils';
import PaymentMethodPicker from './payment-method-picker';
import { useOrderStatus } from './use-order-status';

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

type InactiveStatus = 'EXPIRED' | 'FAILED' | 'REFUNDED';

type CheckoutView =
  | { kind: 'PAID' }
  | { kind: 'INACTIVE'; status: InactiveStatus }
  | { kind: 'LAPSED' }
  | { kind: 'CREDENTIAL'; credential: Credential }
  | { kind: 'PICK_METHOD' };

const INACTIVE_KEYS: Record<
  InactiveStatus,
  {
    label: 'statusExpired' | 'statusFailed' | 'statusRefunded';
    description: 'orderExpired' | 'orderFailed' | 'orderRefunded';
  }
> = {
  EXPIRED: { label: 'statusExpired', description: 'orderExpired' },
  FAILED: { label: 'statusFailed', description: 'orderFailed' },
  REFUNDED: { label: 'statusRefunded', description: 'orderRefunded' },
};

function formatCountdown(ms: number | null) {
  if (ms === null) return '--:--';
  if (ms <= 0) return '00:00';
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function resolveView(
  status: string,
  credential: Credential | null,
  remainingMs: number | null
): CheckoutView {
  if (status === 'PAID') return { kind: 'PAID' };
  if (status === 'EXPIRED' || status === 'FAILED' || status === 'REFUNDED') {
    return { kind: 'INACTIVE', status };
  }
  if (credential) {
    if (remainingMs !== null && remainingMs <= 0) return { kind: 'LAPSED' };
    return { kind: 'CREDENTIAL', credential };
  }
  return { kind: 'PICK_METHOD' };
}

function OrderSummary({ orderId, items, amount }: { orderId: string; items: OrderLine[]; amount: number }) {
  const t = useTranslations('checkout');
  return (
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
  );
}

/** Coordinates payment method selection, live status tracking, and credential display. */
export default function CheckoutClient({
  orderId,
  amount,
  items,
  initialStatus,
  initialCredential,
}: CheckoutClientProps) {
  const t = useTranslations('checkout');
  const methods = availablePaymentMethods(amount);

  const { status, live, syncError } = useOrderStatus(orderId, initialStatus);
  const [credential, setCredential] = useState(initialCredential);
  const [method, setMethod] = useState<PaymentMethod>(methods[0]);
  const [bank, setBank] = useState<VirtualAccountBank>(VIRTUAL_ACCOUNT_BANKS[0]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!credential) {
      setRemainingMs(null);
      return;
    }
    const targetMs = new Date(credential.expiresAt).getTime();
    let id: ReturnType<typeof setInterval> | null = null;
    const tick = () => {
      const next = targetMs - Date.now();
      setRemainingMs(next);
      if (next <= 0 && id !== null) {
        clearInterval(id);
        id = null;
      }
    };
    tick();
    if (targetMs - Date.now() > 0) {
      id = setInterval(tick, 1000);
    }
    return () => {
      if (id !== null) clearInterval(id);
    };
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
      const data = (await res.json().catch(() => null)) as {
        channel?: string;
        qrDataUrl?: string;
        virtualAccountNumber?: string;
        expiresAt?: string;
        error?: string;
      } | null;

      if (!res.ok || !data?.expiresAt) {
        setCreateError(data?.error ?? t('paymentFailed'));
        return;
      }

      if (data.qrDataUrl) {
        setCredential({ kind: 'QRIS', qrDataUrl: data.qrDataUrl, expiresAt: data.expiresAt });
      } else if (data.virtualAccountNumber) {
        setCredential({
          kind: 'VIRTUAL_ACCOUNT',
          bank: bankOfChannel(data.channel ?? ''),
          number: data.virtualAccountNumber,
          expiresAt: data.expiresAt,
        });
      } else {
        setCreateError(t('paymentFailed'));
        return;
      }

      setRemainingMs(new Date(data.expiresAt).getTime() - Date.now());
    } catch {
      setCreateError(t('paymentFailed'));
    } finally {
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

  const view = resolveView(status, credential, remainingMs);
  const qris = view.kind === 'CREDENTIAL' && view.credential.kind === 'QRIS' ? view.credential : null;
  const va =
    view.kind === 'CREDENTIAL' && view.credential.kind === 'VIRTUAL_ACCOUNT'
      ? view.credential
      : null;

  const credentialFooter = (
    <>
      <div className="mt-4 flex items-center justify-center gap-2 text-body-s">
        <Clock aria-hidden className="size-4 text-sy-muted" />
        <span className="text-sy-muted">{t('expiresIn')}</span>
        <span className="font-mono font-medium tabular-nums text-sy-ink">
          {formatCountdown(remainingMs)}
        </span>
      </div>

      <div className="mt-5 flex items-center justify-center gap-2 border border-sy-hairline bg-sy-bg px-4 py-3">
        <Loader2 aria-hidden className="size-4 animate-spin text-sy-accent motion-reduce:animate-none" />
        <span className="text-body-s text-sy-ink">
          {t('statusLabel')}: {t('statusPending')}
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
  );

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_420px]">
      <OrderSummary orderId={orderId} items={items} amount={amount} />

      <section aria-label={t('methodTitle')} className="h-fit border border-sy-hairline bg-sy-paper p-6">
        {view.kind === 'PICK_METHOD' && (
          <PaymentMethodPicker
            methods={methods}
            method={method}
            bank={bank}
            creating={creating}
            createError={createError}
            onSelectMethod={setMethod}
            onSelectBank={setBank}
            onCreate={createPayment}
          />
        )}

        {qris && (
          <>
            <h2 className="text-title text-sy-ink">{t('title')}</h2>
            <div className="mt-5 flex justify-center">
              <div className="border border-sy-hairline bg-sy-paper p-3">
                <Image
                  src={qris.qrDataUrl}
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
            {credentialFooter}
          </>
        )}

        {va && (
          <>
            <h2 className="text-title text-sy-ink">{t('virtualAccountTitle')}</h2>
            <p className="mt-2 text-body-s text-sy-muted">
              {t('virtualAccountBank', { bank: va.bank })}
            </p>

            <div className="mt-5 border border-sy-hairline bg-sy-bg p-4">
              <p className="text-label text-sy-muted">{t('virtualAccountNumber')}</p>
              <p className="mt-1 break-all font-mono text-title tabular-nums text-sy-ink">
                {va.number}
              </p>
              <button
                type="button"
                onClick={() => copyAccountNumber(va.number)}
                className={cn(
                  'mt-2 inline-flex min-h-11 items-center gap-1.5 text-body-s text-sy-muted underline-offset-4 hover:underline',
                  linkFocus
                )}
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
            {credentialFooter}
          </>
        )}

        {view.kind === 'LAPSED' && (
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

        {view.kind === 'INACTIVE' && (
          <>
            <div className="flex items-center gap-2">
              <XCircle aria-hidden className="size-5 text-sy-muted" />
              <span className="text-title-s text-sy-ink">
                {t('statusLabel')}: {t(INACTIVE_KEYS[view.status].label)}
              </span>
            </div>
            <p className="mt-3 text-body-s text-sy-muted">
              {t(INACTIVE_KEYS[view.status].description)}
            </p>
            <Button asChild className="mt-6 w-full">
              <Link href="/cart">{t('startNewOrder')}</Link>
            </Button>
          </>
        )}

        {view.kind === 'PAID' && (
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
