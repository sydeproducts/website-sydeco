import { getTranslations } from 'next-intl/server';
import Footer from '@/components/footer';
import Navbar from '@/components/navbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { formatRupiah } from '@/lib/format';
import { orderLineSummary } from '@/lib/order-lines';
import { prisma } from '@/lib/prisma';
import { getCurrentUserAccess } from '@/lib/user-access';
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
    <div className="min-h-screen bg-sy-bg font-sans">
      <Navbar />
      <main id="main" tabIndex={-1} className="wrap-pad mx-auto max-w-[1440px] py-16">
        <section className="border-b border-sy-hairline pb-10">
          <Badge variant="tls">
            {t('roleLabel')}: {access.role}
          </Badge>
          <h1 className="mt-4 text-h2 text-sy-ink">{t('title')}</h1>
          <p className="mt-3 max-w-[60ch] text-lead-s text-sy-muted">{t('description')}</p>
          <p className="mt-2 text-body-s text-sy-muted">{t('dashboardStatus')}</p>
          <div className="mt-6">
            <Button variant="outline" asChild>
              <Link href="/orders">{t('viewOrders')}</Link>
            </Button>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex items-baseline justify-between gap-4 border-b border-sy-hairline pb-3">
            <h2 className="text-h3 text-sy-ink">{t('orders')}</h2>
            <span className="font-mono text-mono-caps uppercase text-sy-muted">
              {String(orders.length).padStart(2, '0')}
            </span>
          </div>

          {orders.length === 0 ? (
            <p className="py-8 text-body-s text-sy-muted">{t('noOrders')}</p>
          ) : (
            <ul className="border-b border-sy-hairline">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-col gap-4 border-t border-sy-hairline py-5 first:border-t-0 md:flex-row md:items-center md:justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-title text-sy-ink">
                      {orderLineSummary(order)}
                    </p>
                    <p className="mt-1 font-mono text-mono-data text-sy-muted">
                      {order.orderId} · {order.user.email} · {order.status} ·{' '}
                      {formatRupiah(order.amount)}
                    </p>
                    {order.refundStatus && (
                      <p className="mt-1 font-mono text-mono-data text-sy-muted">
                        {t('refundStatus')}: {order.refundStatus}
                        {order.refundFailureCode ? ` (${order.refundFailureCode})` : ''}
                      </p>
                    )}
                    {order.refundReason && (
                      <p className="mt-1 font-mono text-mono-data text-sy-muted">
                        {t('reason')}: {order.refundReason}
                      </p>
                    )}
                  </div>
                  {canManagePayments && (
                    <RefundAction
                      orderId={order.orderId}
                      disabled={
                        order.status !== 'PAID' ||
                        (order.refundStatus !== null && order.refundStatus !== 'FAILED')
                      }
                      labels={{
                        refund: t('refund'),
                        reason: t('reason'),
                        requested: t('requested'),
                        pending: t('pending'),
                        failed: t('failed'),
                      }}
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
