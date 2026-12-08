'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

const REFUND_REASONS = [
  'REQUESTED_BY_CUSTOMER',
  'DUPLICATE',
  'CANCELLATION',
  'FRAUDULENT',
  'OTHERS',
] as const;

type RefundReason = (typeof REFUND_REASONS)[number];

interface RefundActionProps {
  orderId: string;
  disabled: boolean;
}

/** Provides reason selection and inline two-step confirmation for admin order refunds. */
export default function RefundAction({ orderId, disabled }: RefundActionProps) {
  const t = useTranslations('adminAccess');
  const router = useRouter();
  const [reason, setReason] = useState<RefundReason>('REQUESTED_BY_CUSTOMER');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setStatusMessage(null);
    setErrorMessage(null);
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const result = (await response.json().catch(() => null)) as {
        status?: string;
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(result?.error ?? t('failed'));
      }
      setStatusMessage(result?.status === 'PENDING' ? t('pending') : t('requested'));
      setConfirming(false);
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t('failed'));
      setConfirming(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label={t('reason')}
        value={reason}
        onChange={(event) => setReason(event.target.value as RefundReason)}
        disabled={disabled || busy || confirming}
        className="h-11 rounded-control border border-sy-control-line bg-sy-paper px-3 font-mono text-mono-data text-sy-ink transition-colors motion-reduce:transition-none hover:border-sy-ink/40 focus-visible:border-2 focus-visible:border-sy-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      >
        {REFUND_REASONS.map((option) => (
          <option key={option} value={option}>
            {t(`reasons.${option}`)}
          </option>
        ))}
      </select>

      {confirming ? (
        <>
          <Button
            type="button"
            variant="destructive"
            onClick={submit}
            disabled={disabled || busy}
          >
            {busy ? t('pending') : t('confirmRefund')}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setConfirming(false)}
            disabled={busy}
          >
            {t('cancelRefund')}
          </Button>
        </>
      ) : (
        <Button
          type="button"
          variant="destructive"
          onClick={() => {
            setStatusMessage(null);
            setErrorMessage(null);
            setConfirming(true);
          }}
          disabled={disabled || busy}
        >
          {t('refund')}
        </Button>
      )}

      {statusMessage && (
        <span role="status" className="font-mono text-mono-data text-sy-muted">
          {statusMessage}
        </span>
      )}
      {errorMessage && (
        <span role="alert" className="font-mono text-mono-data text-sy-danger">
          {errorMessage}
        </span>
      )}
    </div>
  );
}
