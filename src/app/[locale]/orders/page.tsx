import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { ArrowRight } from 'lucide-react';
import { auth } from '@/auth';
import Footer from '@/components/footer';
import Navbar from '@/components/navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatRupiah } from '@/lib/format';
import { orderLineSummary } from '@/lib/order-lines';
import { prisma } from '@/lib/prisma';
import { linkFocus } from '@/lib/ui';
import { cn } from '@/lib/utils';

interface OrdersPageProps {
  params: Promise<{ locale: string }>;
}

const STATUS_BADGE: Record<string, 'tls' | 'default' | 'blocked' | 'outline'> = {
  PAID: 'tls',
  PENDING: 'default',
  EXPIRED: 'blocked',
  FAILED: 'blocked',
  REFUNDED: 'outline',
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

  const now = new Date();

  return (
    <div className="min-h-screen bg-sy-bg font-sans">
      <Navbar />
      <main id="main" tabIndex={-1} className="wrap-pad mx-auto max-w-[1440px] py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-sy-hairline pb-8">
          <div>
            <h1 className="text-h2 text-sy-ink">{t('title')}</h1>
            <p className="mt-3 text-lead-s text-sy-muted">{t('subtitle')}</p>
          </div>
          {orders.length > 0 && (
            <span className="font-mono text-mono-caps uppercase text-sy-muted">
              {String(orders.length).padStart(2, '0')}
            </span>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="mt-10 border border-sy-hairline bg-sy-paper p-10">
            <p className="text-title text-sy-ink">{t('empty')}</p>
            <div className="mt-6">
              <Button asChild>
                <Link href={`/${locale}/products`}>
                  {t('browseProducts')}
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <ul className="border-b border-sy-hairline">
            {orders.map((order) => {
              const paymentExpired =
                order.status === 'PENDING' &&
                !!order.payments[0]?.expiresAt &&
                order.payments[0].expiresAt <= now;
              const displayStatus = paymentExpired ? 'EXPIRED' : order.status;

              return (
                <li
                  key={order.id}
                  className="grid grid-cols-1 items-center gap-4 border-t border-sy-hairline py-5 transition-colors motion-reduce:transition-none hover:bg-sy-wash/40 md:grid-cols-[1fr_auto_auto]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-title text-sy-ink">
                      {orderLineSummary(order)}
                    </p>
                    <p className="mt-1 font-mono text-mono-data text-sy-muted">
                      {order.orderId} ·{' '}
                      {order.createdAt.toLocaleString('id-ID', {
                        timeZone: 'Asia/Jakarta',
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}{' '}
                      WIB
                    </p>
                  </div>

                  <div className="flex items-center gap-4 md:justify-end">
                    <span className="font-mono text-mono-label tabular-nums text-sy-ink">
                      {formatRupiah(order.amount)}
                    </span>
                    <Badge
                      variant={STATUS_BADGE[displayStatus] ?? 'blocked'}
                      className={
                        displayStatus === 'REFUNDED'
                          ? 'border border-sy-hairline'
                          : undefined
                      }
                    >
                      {t(`status.${displayStatus}`)}
                    </Badge>
                  </div>

                  {order.status === 'PENDING' && !paymentExpired && (
                    <div className="md:justify-self-end">
                      <Link
                        href={`/${locale}/checkout/${order.orderId}`}
                        className={cn(
                          'group inline-flex min-h-11 items-center gap-2 text-button text-sy-accent-text hover:underline underline-offset-4',
                          linkFocus
                        )}
                      >
                        {t('continuePayment')}
                        <ArrowRight
                          aria-hidden
                          className="size-4 text-sy-accent transition-transform motion-reduce:transition-none group-hover:translate-x-1"
                        />
                      </Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </main>
      <Footer />
    </div>
  );
}
