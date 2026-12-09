/**
 * A payment attempt is live while it can still be paid: the provider issued a
 * payable credential (a QR string or a virtual account number), and it has not
 * expired yet. The checkout page and the payments API must agree on this,
 * otherwise the page can show a credential the API treats as dead.
 */
export interface PaymentAttempt {
  status: string;
  providerRequestId: string | null;
  qrString: string | null;
  virtualAccountNumber: string | null;
  expiresAt: Date | null;
}

export function isLivePayment(payment: PaymentAttempt, now: Date): boolean {
  return (
    payment.status === 'PENDING' &&
    !!payment.providerRequestId &&
    !!(payment.qrString || payment.virtualAccountNumber) &&
    !!payment.expiresAt &&
    payment.expiresAt > now
  );
}

/** A pending attempt whose credential ran out of time and must not be reused. */
export function isStalePayment(payment: PaymentAttempt, now: Date): boolean {
  return payment.status === 'PENDING' && !!payment.expiresAt && payment.expiresAt <= now;
}
