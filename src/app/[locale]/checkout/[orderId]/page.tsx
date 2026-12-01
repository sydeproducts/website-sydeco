import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';
import QRCode from 'qrcode';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { orderLines } from '@/lib/order-lines';
import { isLivePayment } from '@/lib/payments';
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

  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/${locale}/login?next=${encodeURIComponent(`/checkout/${orderId}`)}`);
  }

  const order = await prisma.order.findUnique({
    where: { orderId },
    include: {
      product: true,
      items: { orderBy: { createdAt: 'asc' } },
      payments: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!order || order.userId !== session.user.id) {
    redirect(`/${locale}/products`);
  }

  if (order.status === 'PAID' && order.paidAt) {
    redirect(`/${locale}/checkout/${orderId}/success`);
  }

  const now = new Date();
  const livePayment = order.payments.find((payment) => isLivePayment(payment, now));

  const t = await getTranslations('checkout');
  let qrDataUrl: string | null = null;
  if (livePayment?.qrString) {
    try {
      qrDataUrl = await renderQrDataUrl(livePayment.qrString);
    } catch (error) {
      console.error('[checkout] QR rendering failed', { orderId, paymentId: livePayment.id, error });
    }
  }

  const items = orderLines(order);

  return (
    <div className="min-h-screen bg-sy-bg py-16">
      <div className="wrap-pad mx-auto max-w-[1440px]">
        <Link
          href={`/${locale}/cart`}
          className="inline-flex min-h-11 items-center gap-2 text-body-s text-sy-muted transition-colors motion-reduce:transition-none hover:text-sy-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent"
        >
          <ArrowLeft aria-hidden className="size-4" />
          {t('backToCart')}
        </Link>

        <CheckoutClient
          orderId={order.orderId}
          amount={order.amount}
          items={items}
          initialStatus={order.status}
          initialQr={
            qrDataUrl && livePayment?.expiresAt
              ? { qrDataUrl, expiresAt: livePayment.expiresAt.toISOString() }
              : null
          }
        />
      </div>
    </div>
  );
}
