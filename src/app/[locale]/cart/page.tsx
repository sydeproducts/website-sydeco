import { getTranslations } from 'next-intl/server';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import CartClient from './cart-client';

export default async function CartPage() {
  const t = await getTranslations('cart');

  return (
    <div className="min-h-screen bg-sy-bg">
      <Navbar />
      <main id="main" tabIndex={-1} className="wrap-pad mx-auto max-w-[1440px] py-16">
        <h1 className="text-h2 text-sy-ink">{t('title')}</h1>
        <p className="mt-3 text-lead-s text-sy-muted">{t('subtitle')}</p>
        <div className="mt-10">
          <CartClient />
        </div>
      </main>
      <Footer />
    </div>
  );
}
