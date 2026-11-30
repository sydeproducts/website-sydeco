import { auth } from '@/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Receipt, ArrowRight } from 'lucide-react';
import { orderLineSummary } from '@/lib/order-lines';

interface OrdersPageProps {
  params: Promise<{ locale: string }>;
}

const STATUS_STYLES: Record<string, string> = {
  PAID: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300',
  PENDING: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
  EXPIRED: 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300',
  FAILED: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300',
  REFUNDED: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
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

  const rupiah = (n: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(n);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-16 px-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          {t('title')}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mb-8">{t('subtitle')}</p>

        {orders.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-12 text-center">
            <Receipt className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 mb-6">{t('empty')}</p>
            <Link
              href={`/${locale}/products`}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              {t('browseProducts')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              (() => {
                const paymentExpired = order.status === 'PENDING' && !!order.payments[0]?.expiresAt && order.payments[0].expiresAt <= new Date();
                const displayStatus = paymentExpired ? 'EXPIRED' : order.status;
                return (
              <div
                key={order.id}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white truncate">
                    {orderLineSummary(order)}
                  </p>
                  <p className="text-xs font-mono text-gray-500 dark:text-gray-400 mt-1">
                    {order.orderId}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {order.createdAt.toLocaleString('id-ID', {
                      timeZone: 'Asia/Jakarta',
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}{' '}
                    WIB
                  </p>
                </div>

                <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {rupiah(order.amount)}
                  </p>
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      STATUS_STYLES[displayStatus] ?? STATUS_STYLES.EXPIRED
                    }`}
                  >
                    {t(`status.${displayStatus}`)}
                  </span>
                </div>

                {order.status === 'PENDING' && !paymentExpired && (
                  <Link
                    href={`/${locale}/checkout/${order.orderId}`}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 whitespace-nowrap"
                  >
                    {t('continuePayment')}
                  </Link>
                )}
              </div>
                );
              })()
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
