import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';
import QRCode from 'qrcode';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import CheckoutClient from './checkout-client';

interface CheckoutPageProps {
  params: Promise<{ locale: string; orderId: string }>;
}

/**
 * Renders the EMVCo QR payload returned by Xendit into a PNG data URL.
 * Done on the server so the raw payload never needs a client-side library.
 */
async function renderQrDataUrl(qrString: string): Promise<string> {
  return QRCode.toDataURL(qrString, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 560,
    color: { dark: '#000000', light: '#FFFFFF' },
  });
}

export default async function CheckoutPage({ params }: CheckoutPageProps) {
  const { locale, orderId } = await params;

  // Guard: must be logged in
  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/${locale}/login?next=${encodeURIComponent(`/checkout/${orderId}`)}`);
  }

  const order = await prisma.order.findUnique({
    where: { orderId },
    include: { product: true, payments: { orderBy: { createdAt: 'desc' }, take: 1 } },
  });

  // Guard: order must exist and belong to this user
  if (!order || order.userId !== session.user.id) {
    redirect(`/${locale}/products`);
  }

  // Already paid → go straight to the success page
  if (order.status === 'PAID' && order.paidAt) {
    redirect(`/${locale}/checkout/${orderId}/success`);
  }

  const latestPayment = order.payments[0];
  if (
    order.status === 'PENDING' &&
    latestPayment?.status === 'PENDING' &&
    latestPayment.expiresAt &&
    latestPayment.expiresAt <= new Date()
  ) {
    await prisma.$transaction(async (tx) => {
      await tx.payment.updateMany({ where: { id: latestPayment.id, status: 'PENDING' }, data: { status: 'EXPIRED' } });
      await tx.order.updateMany({ where: { id: order.id, status: 'PENDING' }, data: { status: 'EXPIRED' } });
    });
    redirect(`/${locale}/orders`);
  }

  const t = await getTranslations('checkout');
  const payment = latestPayment;
  let qrDataUrl: string | null = null;
  if (order.status === 'PENDING' && payment?.status === 'PENDING' && payment.qrString && payment.expiresAt) {
    try {
      qrDataUrl = await renderQrDataUrl(payment.qrString);
    } catch (error) {
      console.error('[checkout] QR rendering failed', { orderId, paymentId: payment.id, error });
    }
  }

  if (!qrDataUrl) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-6">
        <div className="max-w-lg mx-auto rounded-2xl border border-amber-200 bg-white p-8 text-center shadow-xl dark:border-amber-800 dark:bg-gray-800">
          <h1 className="text-xl font-semibold text-gray-900 dark:text-white">{t('paymentUnavailableTitle')}</h1>
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
            {order.status === 'PAID'
              ? t('paymentStatusNeedsReview')
              : t('paymentUnavailable')}
          </p>
          <p className="mt-3 text-xs text-gray-500">{t('orderIdLabel')}: {order.orderId}</p>
          <Link href={`/${locale}/orders`} className="mt-6 inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">
            {t('viewOrders')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-6">
      <div className="max-w-lg mx-auto">
        <Link
          href={`/${locale}/products/${order.product.slug}`}
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 transition-colors mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('backToProduct')}
        </Link>

        <CheckoutClient
          orderId={order.orderId}
          productName={order.planNameSnapshot ? `${order.product.name} — ${order.planNameSnapshot}` : order.product.name}
          amount={order.amount}
          isSubscription={order.purchaseTypeSnapshot === 'SUBSCRIPTION'}
          qrDataUrl={qrDataUrl}
          expiresAt={payment.expiresAt!.toISOString()}
          initialStatus={order.status}
          labels={{
            title: t('title'),
            subtitle: t('subtitle'),
            amountLabel: t('amountLabel'),
            expiresIn: t('expiresIn'),
            expired: t('expired'),
            statusLabel: t('statusLabel'),
            statusPending: t('statusPending'),
            statusPaid: t('statusPaid'),
            statusExpired: t('statusExpired'),
            statusFailed: t('statusFailed'),
            waiting: t('waiting'),
            scanHint: t('scanHint'),
            retry: t('retry'),
            liveConnected: t('liveConnected'),
            liveReconnecting: t('liveReconnecting'),
            statusCheckFailed: t('statusCheckFailed'),
            manualRenewalNote: t('manualRenewalNote'),
          }}
        />
      </div>
    </div>
  );
}
