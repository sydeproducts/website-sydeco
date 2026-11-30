import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Receipt, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { orderLineSummary } from '@/lib/order-lines';
import { formatRupiah } from '@/lib/format';

interface OrdersPageProps {
  params: Promise<{ locale: string }>;
}

const STATUS_VARIANTS: Record<string, 'tls' | 'default' | 'blocked' | 'destructive'> = {
  PAID: 'tls',
  PENDING: 'default',
  EXPIRED: 'default',
  FAILED: 'destructive',
  REFUNDED: 'blocked',
};

export default async function OrdersPage({ params }: OrdersPageProps) {
  const { locale } = await params;

  const session = await auth();
  if (!session?.user?.id) {
    redirect(`/${locale}/login?next=${encodeURIComponent('/orders')}`);
  }

  const t = await getTranslations('orders');

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: {
      product: { select: { name: true, slug: true } },
      items: { select: { productNameSnapshot: true, planNameSnapshot: true, quantity: true } },
      payments: { orderBy: { createdAt: 'desc' }, take: 1, select: { expiresAt: true } },
    },
  });

  return (
    <div className="min-h-screen bg-sy-bg py-16">
      <div className="wrap-pad mx-auto max-w-[1440px]">
        <h1 className="text-h2 text-sy-ink">{t('title')}</h1>
        <p className="mt-2 text-body-s text-sy-muted">{t('subtitle')}</p>

        {orders.length === 0 ? (
          <div className="mt-10 border border-sy-hairline bg-sy-paper p-10 text-center">
            <Receipt aria-hidden className="mx-auto size-10 text-sy-muted" />
            <p className="mt-4 text-body-s text-sy-muted">{t('empty')}</p>
            <Button asChild className="mt-6">
              <Link href={`/${locale}/products`}>
                {t('browseProducts')}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </Button>
          </div>
        ) : (
          <div className="mt-10 border-t border-sy-hairline">
            {orders.map((order) => {
              const paymentExpired =
                order.status === 'PENDING' &&
                !!order.payments[0]?.expiresAt &&
                order.payments[0].expiresAt <= new Date();
              const displayStatus = paymentExpired ? 'EXPIRED' : order.status;
              return (
                <div
                  key={order.id}
                  className="flex flex-col gap-4 border-b border-sy-hairline py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate text-title-s text-sy-ink">{orderLineSummary(order)}</p>
                    <p className="mt-1 font-mono text-mono-data text-sy-muted">{order.orderId}</p>
                    <p className="mt-1 text-body-xs text-sy-muted">
                      {order.createdAt.toLocaleString('id-ID', {
                        timeZone: 'Asia/Jakarta',
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}{' '}
                      WIB
                    </p>
                  </div>

                  <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                    <p className="font-mono text-mono-label uppercase text-sy-ink">
                      {formatRupiah(order.amount)}
                    </p>
                    <Badge variant={STATUS_VARIANTS[displayStatus] ?? 'default'}>
                      {t(`status.${displayStatus}`)}
                    </Badge>
                  </div>

                  {order.status === 'PENDING' && !paymentExpired && (
                    <Link
                      href={`/${locale}/checkout/${order.orderId}`}
                      className="whitespace-nowrap text-body-s text-sy-accent-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sy-accent"
                    >
                      {t('continuePayment')}
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
