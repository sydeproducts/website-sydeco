import { auth } from '@/auth';
import { getCurrentUserAccess } from '@/lib/user-access';
import { getRoleLandingPath } from '@/lib/auth-routing';
import { getTranslations } from 'next-intl/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';

interface AuthContinuePageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}

/** Resolves the database role after OAuth, then sends the user to its area. */
export default async function AuthContinuePage({ params, searchParams }: AuthContinuePageProps) {
  const [{ locale }, { next }, session] = await Promise.all([params, searchParams, auth()]);
  if (!session?.user?.id) {
    redirect(`/${locale}/login?next=${encodeURIComponent('/auth/continue')}`);
  }

  const access = await getCurrentUserAccess();
  if (!access) {
    const t = await getTranslations('auth');
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50 px-6 dark:bg-gray-900">
        <div className="max-w-md rounded-2xl bg-white p-8 text-center shadow-xl dark:bg-gray-800">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{t('accessCheckFailedTitle')}</h1>
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">{t('accessCheckFailed')}</p>
          <Link href={`/${locale}/login`} className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white">
            {t('signIn')}
          </Link>
        </div>
      </main>
    );
  }

  redirect(getRoleLandingPath(locale, access.role, next));
}
