import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { CheckCircle2, Mail, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { orderLineSummary } from '@/lib/order-lines';
import { formatRupiah } from '@/lib/format';

interface SuccessPageProps {
  params: Promise<{ locale: string; orderId: string }>;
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
  if (order.status !== 'PAID' || !order.paidAt) {
    redirect(`/${locale}/checkout/${orderId}`);
  }

  const t = await getTranslations('checkout');

  const emailStatus = order.emails[0]?.status;
  const emailMessage =
    emailStatus === 'SENT'
      ? t('emailSentTo', { email: order.user.email })
      : emailStatus === 'PENDING'
        ? t('emailPending', { email: order.user.email })
        : emailStatus === 'FAILED' || emailStatus === 'SKIPPED'
          ? t('emailFailed', { email: order.user.email })
          : t('emailUnknown', { email: order.user.email });

  return (
    <div className="min-h-screen bg-sy-bg py-16">
      <div className="wrap-pad mx-auto max-w-[1440px]">
        <div className="mx-auto max-w-[560px] border border-sy-hairline bg-sy-paper p-8">
          <div className="flex items-center gap-3">
            <CheckCircle2 aria-hidden className="size-6 text-sy-accent" />
            <h1 className="text-h3 text-sy-ink">{t('successTitle')}</h1>
          </div>
          <p className="mt-2 text-body-s text-sy-muted">{t('successSubtitle')}</p>

          <dl className="mt-8 border-t border-sy-hairline">
            <div className="flex items-baseline justify-between gap-6 border-b border-sy-hairline py-3">
              <dt className="text-body-xs text-sy-muted">{t('orderIdLabel')}</dt>
              <dd className="font-mono text-mono-data text-sy-ink">{order.orderId}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-b border-sy-hairline py-3">
              <dt className="text-body-xs text-sy-muted">{t('productLabel')}</dt>
              <dd className="text-right text-body-s text-sy-ink">{orderLineSummary(order)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-b border-sy-hairline py-3">
              <dt className="text-body-xs text-sy-muted">{t('amountLabel')}</dt>
              <dd className="font-mono text-mono-label uppercase text-sy-ink">
                {formatRupiah(order.amount)}
              </dd>
            </div>
            {order.paidAt && (
              <div className="flex items-baseline justify-between gap-6 border-b border-sy-hairline py-3">
                <dt className="text-body-xs text-sy-muted">{t('paidAtLabel')}</dt>
                <dd className="text-body-s text-sy-ink">
                  {order.paidAt.toLocaleString('id-ID', {
                    timeZone: 'Asia/Jakarta',
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}{' '}
                  WIB
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-6 flex items-start gap-3 border border-sy-hairline bg-sy-wash px-4 py-3">
            <Mail aria-hidden className="mt-0.5 size-4 shrink-0 text-sy-accent-text" />
            <p className="text-body-xs text-sy-ink">{emailMessage}</p>
          </div>

          <Button asChild className="mt-8 w-full">
            <Link href={`/${locale}/products`}>
              {t('backToProducts')}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
