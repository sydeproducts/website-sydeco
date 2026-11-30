import { getCurrentUserAccess } from '@/lib/user-access';
import { getTranslations } from 'next-intl/server';
import { prisma } from '@/lib/prisma';
import Link from 'next/link';
import { orderLineSummary } from '@/lib/order-lines';
import RefundAction from './refund-action';

export default async function AdminHomePage() {
  const access = await getCurrentUserAccess();
  // The parent layout performs the access check; keep this page fail-closed too.
  if (!access) return null;

  const t = await getTranslations('adminAccess');
  const canManagePayments = access.role === 'ADMIN' || access.role === 'FINANCE';
  const orders = canManagePayments
    ? await prisma.order.findMany({
      where: { status: { in: ['PAID', 'REFUNDED'] } },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        user: { select: { email: true } },
        product: { select: { name: true } },
        items: { select: { productNameSnapshot: true, planNameSnapshot: true, quantity: true } },
      },
    })
    : [];

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-16 dark:bg-gray-900">
      <section className="mx-auto max-w-3xl rounded-2xl border border-gray-100 bg-white p-8 shadow-xl dark:border-gray-700 dark:bg-gray-800">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600 dark:text-blue-400">
          {t('roleLabel')}: {access.role}
        </p>
        <h1 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">{t('title')}</h1>
        <p className="mt-4 text-gray-600 dark:text-gray-300">{t('description')}</p>
        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">{t('dashboardStatus')}</p>
        <Link
          href="/orders"
          className="mt-8 inline-flex rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
        >
          {t('viewOrders')}
        </Link>
      </section>

      <section className="mx-auto mt-8 max-w-5xl rounded-2xl border border-gray-100 bg-white p-6 shadow-xl dark:border-gray-700 dark:bg-gray-800">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t('orders')}</h2>
        <div className="mt-4 divide-y divide-gray-100 dark:divide-gray-700">
          {orders.map((order) => (
            <div key={order.id} className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <p className="font-semibold text-gray-900 dark:text-white">
                  {orderLineSummary(order)}{' '}
                  · {order.orderId}
                </p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{order.user.email} · {order.status} · Rp {order.amount.toLocaleString('id-ID')}</p>
                {order.refundStatus && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t('refundStatus')}: {order.refundStatus}{order.refundFailureCode ? ` (${order.refundFailureCode})` : ''}</p>}
                {order.refundReason && <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{t('reason')}: {order.refundReason}</p>}
              </div>
              {canManagePayments && (
                <RefundAction
                  orderId={order.orderId}
                  disabled={order.status !== 'PAID' || (order.refundStatus !== null && order.refundStatus !== 'FAILED')}
                  labels={{ refund: t('refund'), reason: t('reason'), requested: t('requested'), pending: t('pending'), failed: t('failed') }}
                />
              )}
            </div>
          ))}
          {orders.length === 0 && <p className="py-6 text-sm text-gray-500">{t('noOrders')}</p>}
        </div>
      </section>
    </main>
  );
}
