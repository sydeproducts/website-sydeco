'use client';

import { useTranslations } from 'next-intl';
import { Building2, Loader2, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  VIRTUAL_ACCOUNT_BANKS,
  type PaymentMethod,
  type VirtualAccountBank,
} from '@/lib/payment-methods';
import { linkFocus } from '@/lib/ui';
import { cn } from '@/lib/utils';

interface PaymentMethodPickerProps {
  methods: PaymentMethod[];
  method: PaymentMethod;
  bank: VirtualAccountBank;
  creating: boolean;
  createError: string | null;
  onSelectMethod: (m: PaymentMethod) => void;
  onSelectBank: (b: VirtualAccountBank) => void;
  onCreate: () => void;
}

/** Lets the buyer pick QRIS or a Virtual Account bank before issuing a credential. */
export default function PaymentMethodPicker({
  methods,
  method,
  bank,
  creating,
  createError,
  onSelectMethod,
  onSelectBank,
  onCreate,
}: PaymentMethodPickerProps) {
  const t = useTranslations('checkout');
  const optionClass = (selected: boolean) =>
    cn(
      'w-full border p-4 text-left transition-colors motion-reduce:transition-none',
      linkFocus,
      selected
        ? 'border-sy-accent bg-sy-wash'
        : 'border-sy-control-line bg-sy-paper hover:border-sy-ink'
    );

  return (
    <>
      <h2 className="text-title text-sy-ink">{t('methodTitle')}</h2>

      <div className="mt-5 space-y-3">
        {methods.includes('QRIS') && (
          <button
            type="button"
            onClick={() => onSelectMethod('QRIS')}
            aria-pressed={method === 'QRIS'}
            className={optionClass(method === 'QRIS')}
          >
            <span className="flex items-center gap-2">
              <QrCode aria-hidden className="size-4 text-sy-accent-text" />
              <span className="text-title-s text-sy-ink">{t('methodQris')}</span>
            </span>
            <span className="mt-2 block text-body-s text-sy-muted">{t('methodQrisHint')}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onSelectMethod('VIRTUAL_ACCOUNT')}
          aria-pressed={method === 'VIRTUAL_ACCOUNT'}
          className={optionClass(method === 'VIRTUAL_ACCOUNT')}
        >
          <span className="flex items-center gap-2">
            <Building2 aria-hidden className="size-4 text-sy-accent-text" />
            <span className="text-title-s text-sy-ink">{t('methodVirtualAccount')}</span>
          </span>
          <span className="mt-2 block text-body-s text-sy-muted">{t('methodVirtualAccountHint')}</span>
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
                onClick={() => onSelectBank(option)}
                aria-pressed={bank === option}
                className={cn(
                  'min-h-11 border px-3 py-2 font-mono text-mono-label uppercase transition-colors motion-reduce:transition-none',
                  linkFocus,
                  bank === option
                    ? 'border-sy-accent bg-sy-wash text-sy-ink'
                    : 'border-sy-control-line bg-sy-paper text-sy-muted hover:border-sy-ink'
                )}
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

      <Button className="mt-6 w-full" onClick={onCreate} disabled={creating}>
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
  );
}
