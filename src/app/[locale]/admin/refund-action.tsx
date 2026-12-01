'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

type Props = {
  orderId: string;
  disabled: boolean;
  labels: {
    refund: string;
    reason: string;
    requested: string;
    pending: string;
    failed: string;
  };
};

export default function RefundAction({ orderId, disabled, labels }: Props) {
  const router = useRouter();
  const [reason, setReason] = useState('REQUESTED_BY_CUSTOMER');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit() {
    if (!window.confirm(`${labels.refund} ${orderId}?`)) return;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? labels.failed);
      setMessage(result.status === 'PENDING' ? labels.pending : labels.requested);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : labels.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label={labels.reason}
        value={reason}
        onChange={(event) => setReason(event.target.value)}
        disabled={disabled || busy}
        className="h-11 rounded-control border border-sy-control-line bg-sy-paper px-3 font-mono text-mono-data text-sy-ink transition-colors motion-reduce:transition-none hover:border-sy-ink/40 focus-visible:border-2 focus-visible:border-sy-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      >
        <option value="REQUESTED_BY_CUSTOMER">{labels.reason}: {labels.requested}</option>
        <option value="DUPLICATE">{labels.reason}: DUPLICATE</option>
        <option value="CANCELLATION">{labels.reason}: CANCELLATION</option>
        <option value="FRAUDULENT">{labels.reason}: FRAUDULENT</option>
        <option value="OTHERS">{labels.reason}: OTHERS</option>
      </select>
      <Button
        type="button"
        variant="destructive"
        onClick={submit}
        disabled={disabled || busy}
      >
        {busy ? labels.pending : labels.refund}
      </Button>
      {message && (
        <span role="status" className="font-mono text-mono-data text-sy-muted">
          {message}
        </span>
      )}
    </div>
  );
}
