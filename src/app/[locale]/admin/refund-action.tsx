'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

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
        className="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-xs text-gray-700 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200"
      >
        <option value="REQUESTED_BY_CUSTOMER">{labels.reason}: {labels.requested}</option>
        <option value="DUPLICATE">{labels.reason}: DUPLICATE</option>
        <option value="CANCELLATION">{labels.reason}: CANCELLATION</option>
        <option value="FRAUDULENT">{labels.reason}: FRAUDULENT</option>
        <option value="OTHERS">{labels.reason}: OTHERS</option>
      </select>
      <button
        type="button"
        onClick={submit}
        disabled={disabled || busy}
        className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {busy ? labels.pending : labels.refund}
      </button>
      {message && <span role="status" className="text-xs text-gray-600 dark:text-gray-300">{message}</span>}
    </div>
  );
}
