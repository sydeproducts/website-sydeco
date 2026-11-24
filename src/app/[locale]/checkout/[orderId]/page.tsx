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
async function renderQrDataUrl(qrString: string | null): Promise<string | null> {
  if (!qrString) return null;
  try {
    return await QRCode.toDataURL(qrString, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 560,
      color: { dark: '#000000', light: '#FFFFFF' },
    });
  } catch (error) {
    console.error('[checkout] QR render failed:', error);
    return null;
  }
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
    include: { product: true },
  });

  // Guard: order must exist and belong to this user
  if (!order || order.userId !== session.user.id) {
    redirect(`/${locale}/products`);
  }

  // Already paid → go straight to the success page
  if (order.status === 'PAID') {
    redirect(`/${locale}/checkout/${orderId}/success`);
  }

  const t = await getTranslations('checkout');
  const qrDataUrl = await renderQrDataUrl(order.qrString);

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
          productName={order.product.name}
          amount={order.amount}
          qrDataUrl={qrDataUrl}
          expiresAt={order.expiresAt ? order.expiresAt.toISOString() : null}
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
          }}
        />
      </div>
    </div>
  );
}
