import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { auth } from '@/auth';
import Footer from '@/components/footer';
import Navbar from '@/components/navbar';
import { Button } from '@/components/ui/button';
import { getRoleLandingPath, safeNextPath } from '@/lib/auth-routing';
import { getCurrentUserAccess } from '@/lib/user-access';

export const dynamic = 'force-dynamic';

interface AuthContinuePageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}

/** Resolves the database role after OAuth, then sends the user to its area. */
export default async function AuthContinuePage({ params, searchParams }: AuthContinuePageProps) {
  const [{ locale }, { next }, session] = await Promise.all([params, searchParams, auth()]);
  if (!session?.user?.id) {
    const safeNext = safeNextPath(next);
    redirect(`/${locale}/login${safeNext ? `?next=${encodeURIComponent(safeNext)}` : ''}`);
  }

  const access = await getCurrentUserAccess();
  if (!access) {
    const t = await getTranslations('auth');
    return (
      <div className="min-h-screen bg-sy-bg font-sans">
        <Navbar />
        <main id="main" tabIndex={-1} className="wrap-pad mx-auto max-w-[1440px] py-20">
          <div className="max-w-[540px] border border-sy-hairline bg-sy-paper p-8">
            <h1 className="text-h3 text-sy-ink">{t('accessCheckFailedTitle')}</h1>
            <p className="mt-3 text-body-s text-sy-muted">{t('accessCheckFailed')}</p>
            <div className="mt-6">
              <Button asChild>
                <Link href={`/${locale}/login`}>{t('signIn')}</Link>
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  redirect(getRoleLandingPath(locale, access.role, next));
}
