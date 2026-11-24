import { getCurrentUserAccess } from '@/lib/user-access';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';

export default async function AdminHomePage() {
  const [access, t] = await Promise.all([
    getCurrentUserAccess(),
    getTranslations('adminAccess'),
  ]);

  // The parent layout performs the access check; keep this page fail-closed too.
  if (!access) return null;

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-16 dark:bg-gray-900">
      <section className="mx-auto max-w-3xl rounded-2xl border border-gray-100 bg-white p-8 shadow-xl dark:border-gray-700 dark:bg-gray-800">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
          {t('roleLabel')}: {access.role}
        </p>
        <h1 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">{t('title')}</h1>
        <p className="mt-4 text-gray-600 dark:text-gray-300">{t('description')}</p>
        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t('dashboardStatus')}</p>
        <Link
          href="/orders"
          className="mt-8 inline-flex rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
        >
          {t('viewOrders')}
        </Link>
      </section>
    </main>
  );
}
