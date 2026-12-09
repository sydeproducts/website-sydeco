/**
 * Payment methods offered at checkout, and the Xendit channel each maps to.
 *
 * QRIS caps a single transaction at Rp10,000,000. That is a Bank Indonesia
 * rule, not a setting: Xendit rejects anything above it with
 * `API_VALIDATION_ERROR`. Orders above the cap must be paid by virtual account,
 * which has no comparable ceiling.
 */

export const MAX_QRIS_AMOUNT_IDR = 10_000_000;

export type PaymentMethod = 'QRIS' | 'VIRTUAL_ACCOUNT';

/** Banks enabled on the Xendit account, in the order the picker shows them. */
export const VIRTUAL_ACCOUNT_BANKS = ['BCA', 'BRI', 'BNI', 'MANDIRI', 'PERMATA'] as const;
export type VirtualAccountBank = (typeof VIRTUAL_ACCOUNT_BANKS)[number];

export function isVirtualAccountBank(value: unknown): value is VirtualAccountBank {
  return typeof value === 'string' && (VIRTUAL_ACCOUNT_BANKS as readonly string[]).includes(value);
}

/** Xendit's v3 channel code for a bank's virtual account, e.g. `BCA_VIRTUAL_ACCOUNT`. */
export function virtualAccountChannel(bank: VirtualAccountBank): string {
  return `${bank}_VIRTUAL_ACCOUNT`;
}

const VIRTUAL_ACCOUNT_CHANNELS = new Set(VIRTUAL_ACCOUNT_BANKS.map(virtualAccountChannel));

export function isVirtualAccountChannel(channel: string): boolean {
  return VIRTUAL_ACCOUNT_CHANNELS.has(channel);
}

/** `BCA_VIRTUAL_ACCOUNT` → `BCA`. The inverse of `virtualAccountChannel`. */
export function bankOfChannel(channel: string): string {
  return channel.replace(/_VIRTUAL_ACCOUNT$/, '');
}

export function qrisAvailable(amount: number): boolean {
  return amount > 0 && amount <= MAX_QRIS_AMOUNT_IDR;
}

/** Methods a customer may pick for this amount, in display order. */
export function availablePaymentMethods(amount: number): PaymentMethod[] {
  return qrisAvailable(amount) ? ['QRIS', 'VIRTUAL_ACCOUNT'] : ['VIRTUAL_ACCOUNT'];
}
