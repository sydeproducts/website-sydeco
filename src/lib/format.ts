const INTL_LOCALES: Record<string, string> = {
  en: 'en-US',
  fr: 'fr-FR',
  id: 'id-ID',
};

/** Rupiah formatting shared by cart, checkout and order pages. */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Formats a Date in Asia/Jakarta (WIB) using the active site locale. */
export function formatWibDate(date: Date, locale: string): string {
  const intlLocale = INTL_LOCALES[locale] ?? 'en-US';
  return (
    date.toLocaleString(intlLocale, {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Jakarta',
    }) + ' WIB'
  );
}
