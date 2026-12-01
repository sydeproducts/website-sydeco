import type { UserRole } from '@prisma/client';

export function safeNextPath(next: string | undefined): string | null {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return null;
  return next;
}

export function getRoleLandingPath(locale: string, role: UserRole, next?: string): string {
  const safeNext = safeNextPath(next);
  const localePrefix = `/${locale}`;
  const localPath = safeNext === localePrefix
    ? '/'
    : safeNext?.startsWith(`${localePrefix}/`)
      ? safeNext.slice(localePrefix.length)
      : safeNext;

  if (role === 'CUSTOMER') {
    if (localPath === '/admin' || localPath?.startsWith('/admin/')) {
      return `/${locale}/orders`;
    }
    return safeNext ? `${localePrefix}${localPath}` : `/${locale}/orders`;
  }

  if (!safeNext || localPath === '/' || localPath === '/login' || localPath === '/auth/continue') {
    return `/${locale}/admin`;
  }
  return `${localePrefix}${localPath}`;
}
