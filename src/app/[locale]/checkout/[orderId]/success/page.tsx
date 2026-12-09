import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowRight, Mail } from 'lucide-react';
import { auth } from '@/auth';
import Footer from '@/components/footer';
import Navbar from '@/components/navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { formatRupiah, formatWibDate } from '@/lib/format';
import { orderLineSummary } from '@/lib/order-lines';
import { prisma } from '@/lib/prisma';
import { pageMetadata } from '@/lib/site';
import { linkFocus } from '@/lib/ui';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

interface SuccessPageProps {
  params: Promise<{ locale: string; orderId: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('checkout');
  return pageMetadata({
    title: t('successTitle'),
    description: t('successSubtitle'),
    noIndex: true,
  });
}

export default async function CheckoutSuccessPage({ params }: SuccessPageProps) {
  const { locale, orderId } = await params;

  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/${locale}/login?next=${encodeURIComponent(`/checkout/${orderId}/success`)}`);
  }

  const order = await prisma.order.findUnique({
    where: { orderId },
    include: {
      product: true,
      user: true,
      items: { orderBy: { createdAt: 'asc' } },
      emails: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  });

  if (!order || order.userId !== session.user.id) {
    redirect(`/${locale}/products`);
  }
  if (order.status !== 'PAID') {
    redirect(`/${locale}/checkout/${orderId}`);
  }

  const t = await getTranslations('checkout');
  const emailStatus = order.emails[0]?.status;
  const emailFailed = emailStatus === 'FAILED' || emailStatus === 'SKIPPED';

  return (
    <div className="min-h-screen bg-sy-bg font-sans">
      <Navbar />
      <main id="main" tabIndex={-1} className="wrap-pad mx-auto max-w-[1440px] py-16">
        <div className="max-w-[680px]">
          <Badge variant="tls">{t('statusPaid')}</Badge>
          <h1 className="mt-4 text-h2 text-sy-ink">{t('successTitle')}</h1>
          <p className="mt-3 text-lead-s text-sy-muted">{t('successSubtitle')}</p>

          <dl className="mt-8 border border-sy-hairline bg-sy-paper px-6 font-mono">
            <div className="flex items-baseline justify-between gap-6 border-b border-sy-hairline py-4">
              <dt className="text-mono-data uppercase text-sy-muted">{t('orderIdLabel')}</dt>
              <dd className="text-right text-mono-label text-sy-ink">{order.orderId}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-b border-sy-hairline py-4">
              <dt className="text-mono-data uppercase text-sy-muted">{t('productLabel')}</dt>
              <dd className="text-right font-sans text-body-s text-sy-ink">
                {orderLineSummary(order)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-b border-sy-hairline py-4">
              <dt className="text-mono-data uppercase text-sy-muted">{t('amountLabel')}</dt>
              <dd className="text-right text-mono-label text-sy-ink">
                {formatRupiah(order.amount)}
              </dd>
            </div>
            {order.paidAt && (
              <div className="flex items-baseline justify-between gap-6 py-4">
                <dt className="text-mono-data uppercase text-sy-muted">{t('paidAtLabel')}</dt>
                <dd className="text-right text-mono-data text-sy-ink">
                  {formatWibDate(order.paidAt, locale)}
                </dd>
              </div>
            )}
          </dl>

          <div
            className={cn(
              'mt-6 flex items-start gap-3 border border-sy-hairline border-l-2 p-4 text-body-s',
              emailFailed
                ? 'border-l-sy-ink bg-sy-paper text-sy-muted'
                : 'border-l-sy-accent bg-sy-wash text-sy-ink'
            )}
          >
            <Mail
              aria-hidden
              className={cn(
                'mt-0.5 size-4 shrink-0',
                emailFailed ? 'text-sy-muted' : 'text-sy-accent-text'
              )}
            />
            <p className="max-w-[68ch]">
              {emailStatus === 'SENT'
                ? t('emailSentTo', { email: order.user.email })
                : emailStatus === 'PENDING'
                  ? t('emailPending', { email: order.user.email })
                  : emailFailed
                    ? t('emailFailed', { email: order.user.email })
                    : t('emailUnknown', { email: order.user.email })}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3">
            <Button asChild>
              <Link href="/orders">{t('viewOrders')}</Link>
            </Button>
            <Link
              href="/products"
              className={cn(
                'group inline-flex min-h-11 items-center gap-2 text-button text-sy-ink hover:underline underline-offset-4',
                linkFocus
              )}
            >
              {t('backToProducts')}
              <ArrowRight
                aria-hidden
                className="size-4 text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
