import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { isAuthConfigured, signIn } from '@/auth';
import Footer from '@/components/footer';
import Navbar from '@/components/navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getRoleLandingPath, safeNextPath } from '@/lib/auth-routing';
import { linkFocus } from '@/lib/ui';
import { getCurrentUserAccess } from '@/lib/user-access';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

interface LoginPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; error?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth');
  return {
    title: t('title'),
    robots: { index: false, follow: false },
  };
}

export default async function LoginPage({ params, searchParams }: LoginPageProps) {
  const { locale } = await params;
  const { next, error } = await searchParams;

  const authConfigured = isAuthConfigured();
  const target = safeNextPath(next) ?? undefined;

  if (authConfigured) {
    const access = await getCurrentUserAccess();
    if (access) {
      redirect(getRoleLandingPath(locale, access.role, target));
    }
  }

  const t = await getTranslations('auth');

  async function signInWithGoogle() {
    'use server';
    const continuation = `/${locale}/auth/continue${target ? `?next=${encodeURIComponent(target)}` : ''}`;
    await signIn('google', { redirectTo: continuation });
  }

  return (
    <div className="min-h-screen bg-sy-bg font-sans">
      <Navbar />
      <main id="main" tabIndex={-1} className="wrap-pad mx-auto max-w-[1440px] py-16 lg:py-24">
        <Link
          href={`/${locale}`}
          className={cn(
            'inline-flex min-h-11 items-center gap-2 text-body-s text-sy-muted transition-colors hover:text-sy-ink',
            linkFocus
          )}
        >
          <ArrowLeft aria-hidden className="size-4 text-sy-accent" />
          {t('backHome')}
        </Link>

        <div className="mt-8 grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_440px]">
          <div className="max-w-[540px]">
            <h1 className="text-h2 text-sy-ink">{t('title')}</h1>
            <p className="mt-4 text-lead-s text-sy-muted">{t('subtitle')}</p>

            <dl className="mt-10 border-t border-sy-hairline font-mono">
              <div className="flex items-baseline justify-between gap-6 border-b border-sy-hairline py-3">
                <dt className="text-mono-data uppercase text-sy-muted">{t('signIn')}</dt>
                <dd className="text-mono-label uppercase text-sy-ink">Google OAuth 2.0</dd>
              </div>
            </dl>
          </div>

          <section
            aria-label={t('title')}
            className="border border-sy-hairline bg-sy-paper p-8"
          >
            <div className="flex items-center justify-between gap-4 border-b border-sy-hairline pb-4">
              <span className="font-mono text-mono-caps uppercase text-sy-muted">
                PT SYDECO · AUTH
              </span>
              <Badge variant="tls">OAUTH</Badge>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-6 border border-sy-danger border-l-2 bg-sy-paper px-4 py-3 text-body-s text-sy-danger"
              >
                {t('errorGeneric')}
              </div>
            )}

            {!authConfigured ? (
              <div
                role="status"
                className="mt-8 border border-sy-hairline border-l-2 border-l-sy-accent bg-sy-bg px-4 py-4 text-body-s text-sy-ink"
              >
                <p className="font-medium text-sy-ink">Sign-in is temporarily unavailable</p>
                <p className="mt-1 text-body-xs text-sy-muted">{t('errorGeneric')}</p>
              </div>
            ) : (
              <form action={signInWithGoogle} className="mt-8">
                <Button
                  type="submit"
                  variant="outline"
                  className="w-full justify-between px-5"
                >
                  <span className="inline-flex items-center gap-3">
                    <svg className="size-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.82 6.05l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z"
                      />
                    </svg>
                    <span>{t('continueWithGoogle')}</span>
                  </span>
                  <ArrowRight aria-hidden className="size-4 text-sy-accent" />
                </Button>
              </form>
            )}

            <p className="mt-6 border-t border-sy-hairline pt-4 text-body-xs text-sy-muted">
              {t('termsNotice')}
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
