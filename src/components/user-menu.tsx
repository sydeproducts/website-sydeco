'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { signOut, useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ChevronDown, LogIn, LogOut, Package, Receipt } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { linkFocus } from '@/lib/ui';
import { cn } from '@/lib/utils';

const menuRowClass = cn(
  'flex min-h-11 w-full items-center gap-2.5 px-4 py-2 text-left text-body-s text-sy-ink transition-colors hover:bg-sy-wash',
  linkFocus
);

export default function UserMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { data: session, status } = useSession();
  const locale = useLocale();
  const t = useTranslations('auth');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  if (status === 'loading') {
    return (
      <div
        aria-hidden="true"
        className="h-11 w-11 border border-sy-hairline bg-sy-surface animate-pulse min-[1440px]:w-24"
      />
    );
  }

  if (!session?.user) {
    return (
      <Button
        type="button"
        variant="outline"
        aria-label={t('signIn')}
        onClick={() => {
          onNavigate?.();
          router.push(`/${locale}/login`);
        }}
        className="border-sy-hairline px-3 min-[1440px]:px-4"
      >
        <LogIn aria-hidden className="size-4 text-sy-accent-text" />
        <span className="hidden min-[1440px]:inline">{t('signIn')}</span>
      </Button>
    );
  }

  const user = session.user;
  const initial = (user.name ?? user.email ?? '?').charAt(0).toUpperCase();

  return (
    <div
      className="relative"
      ref={containerRef}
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
        onClick={() => setOpen((value) => !value)}
        aria-label={user.name ?? user.email ?? undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        className={cn(
          'inline-flex h-11 items-center gap-2 border border-sy-hairline bg-sy-paper px-2.5 text-nav text-sy-ink transition-colors motion-reduce:transition-none hover:bg-sy-wash active:bg-sy-surface',
          linkFocus
        )}
      >
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name ?? 'User'}
            width={28}
            height={28}
            className="size-7 border border-sy-hairline object-cover"
            unoptimized
          />
        ) : (
          <span className="inline-flex size-7 items-center justify-center bg-sy-ink font-mono text-mono-chip uppercase text-sy-paper">
            {initial}
          </span>
        )}
        <span className="hidden max-w-[112px] truncate min-[1440px]:inline">
          {user.name ?? user.email}
        </span>
        <ChevronDown
          aria-hidden
          className={cn('size-3.5 text-sy-muted transition-transform motion-reduce:transition-none', open && 'rotate-180')}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-50 mt-2 w-64 border border-sy-hairline bg-sy-paper"
        >
          <div className="border-b border-sy-hairline bg-sy-surface px-4 py-3">
            <p className="truncate text-title-s text-sy-ink">{user.name ?? 'User'}</p>
            <p className="mt-0.5 truncate font-mono text-mono-data text-sy-muted">
              {user.email}
            </p>
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onNavigate?.();
              router.push(`/${locale}/orders`);
            }}
            className={menuRowClass}
          >
            <Receipt aria-hidden className="size-4 text-sy-accent-text" />
            <span>{t('myOrders')}</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onNavigate?.();
              router.push(`/${locale}/products`);
            }}
            className={menuRowClass}
          >
            <Package aria-hidden className="size-4 text-sy-accent-text" />
            <span>{t('browseProducts')}</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onNavigate?.();
              signOut({ redirectTo: `/${locale}` });
            }}
            className={cn(menuRowClass, 'border-t border-sy-hairline')}
          >
            <LogOut aria-hidden className="size-4 text-sy-muted" />
            <span>{t('signOut')}</span>
          </button>
        </div>
      )}
    </div>
  );
}
