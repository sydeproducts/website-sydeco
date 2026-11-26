'use client';

import { useSession, signOut } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { LogIn, LogOut, User as UserIcon, ChevronDown, Receipt } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function UserMenu() {
  const { data: session, status } = useSession();
  const locale = useLocale();
  const t = useTranslations('auth');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  if (status === 'loading') {
    return <div className="h-9 w-9 rounded-full bg-gray-200 dark:bg-gray-700 animate-pulse" />;
  }

  if (!session?.user) {
    return (
      <button
        type="button"
        aria-label={t('signIn')}
        onClick={() => router.push(`/${locale}/login`)}
        className="inline-flex items-center gap-2 rounded-full border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
      >
        <LogIn className="h-4 w-4" />
        <span className="hidden lg:inline">{t('signIn')}</span>
      </button>
    );
  }

  const user = session.user;
  const initial = (user.name ?? user.email ?? '?').charAt(0).toUpperCase();

  return (
    <div
      className="relative"
      ref={ref}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (!open || event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        event.currentTarget.querySelector('button')?.focus();
      }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        aria-label={user.name ?? user.email ?? undefined}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name ?? 'User'}
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-cover"
            unoptimized
          />
        ) : (
          <span className="h-8 w-8 rounded-full bg-blue-600 text-white text-sm font-semibold flex items-center justify-center">
            {initial}
          </span>
        )}
        <ChevronDown className="h-4 w-4 text-gray-500" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl overflow-hidden z-50"
        >
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
            <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
              {user.name ?? 'User'}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {user.email}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              router.push(`/${locale}/orders`);
            }}
            className={cn(
              'w-full flex items-center gap-2 px-4 py-3 text-sm text-left',
              'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
            )}
          >
            <Receipt className="h-4 w-4" />
            {t('myOrders')}
          </button>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              router.push(`/${locale}/products`);
            }}
            className={cn(
              'w-full flex items-center gap-2 px-4 py-3 text-sm text-left',
              'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors'
            )}
          >
            <UserIcon className="h-4 w-4" />
            {t('browseProducts')}
          </button>

          <button
            type="button"
            onClick={() => signOut({ redirectTo: `/${locale}` })}
            className="w-full flex items-center gap-2 px-4 py-3 text-sm text-left text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors border-t border-gray-100 dark:border-gray-700"
          >
            <LogOut className="h-4 w-4" />
            {t('signOut')}
          </button>
        </div>
      )}
    </div>
  );
}
