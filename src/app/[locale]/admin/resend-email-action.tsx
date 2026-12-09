'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

interface ResendEmailActionProps {
  emailId: string;
}

/** Triggers a manual retry for a pending or failed order confirmation email. */
export default function ResendEmailAction({ emailId }: ResendEmailActionProps) {
  const t = useTranslations('adminAccess');
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function resend() {
    setBusy(true);
    setSent(false);
    setError(null);
    try {
      const response = await fetch(`/api/admin/emails/${encodeURIComponent(emailId)}/resend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
      const result = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        throw new Error(result?.error ?? t('failed'));
      }
      setSent(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('failed'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="outline" onClick={resend} disabled={busy}>
        {busy ? t('resendingEmail') : t('resendEmail')}
      </Button>
      {sent && (
        <span role="status" className="font-mono text-mono-data text-sy-muted">
          {t('emailResent')}
        </span>
      )}
      {error && (
        <span role="alert" className="font-mono text-mono-data text-sy-danger">
          {error}
        </span>
      )}
    </div>
  );
}
