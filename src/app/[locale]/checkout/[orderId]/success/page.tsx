import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { CheckCircle2, Mail, ArrowRight } from 'lucide-react';
import { orderLineSummary } from '@/lib/order-lines';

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

  const amount = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(order.amount);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-6">
      <div className="max-w-lg mx-auto bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="h-16 w-16 rounded-full bg-green-50 dark:bg-green-900/30 flex items-center justify-center">
            <CheckCircle2 className="h-9 w-9 text-green-600 dark:text-green-400" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {t('successTitle')}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-8">
          {t('successSubtitle')}
        </p>

        <div className="rounded-xl bg-gray-50 dark:bg-gray-900/50 p-5 text-left space-y-3 mb-8">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500 dark:text-gray-400">{t('orderIdLabel')}</span>
            <span className="font-mono font-medium text-gray-900 dark:text-white">
              {order.orderId}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500 dark:text-gray-400">{t('productLabel')}</span>
            <span className="font-medium text-gray-900 dark:text-white text-right">
              {orderLineSummary(order)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500 dark:text-gray-400">{t('amountLabel')}</span>
            <span className="font-semibold text-gray-900 dark:text-white">{amount}</span>
          </div>
          {order.paidAt && (
            <div className="flex justify-between text-sm">
              <span className="text-gray-500 dark:text-gray-400">{t('paidAtLabel')}</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {order.paidAt.toLocaleString('id-ID', {
                  timeZone: 'Asia/Jakarta',
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}{' '}
                WIB
              </span>
            </div>
          )}
        </div>

        <div className="flex items-start gap-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 px-4 py-3 text-left mb-8">
          <Mail className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-blue-800 dark:text-blue-200">
            {order.emails[0]?.status === 'SENT'
              ? t('emailSentTo', { email: order.user.email })
              : order.emails[0]?.status === 'PENDING'
                ? t('emailPending', { email: order.user.email })
                : order.emails[0]?.status === 'FAILED' || order.emails[0]?.status === 'SKIPPED'
                  ? t('emailFailed', { email: order.user.email })
                  : t('emailUnknown', { email: order.user.email })}
          </p>
        </div>

        <Link
          href={`/${locale}/products`}
          className="inline-flex items-center justify-center gap-2 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          {t('backToProducts')}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
