import type { UserRole } from '@prisma/client';

const CONTROL_CHAR_RE = /[\u0000-\u001f\u007f]/;
const LOCALE_PREFIX_RE = /^\/(?:en|fr|id)(?=\/|$)/;

function hasPathPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

function isBlockedNextPath(pathname: string): boolean {
  return (
    hasPathPrefix(pathname, '/login') ||
    hasPathPrefix(pathname, '/auth/continue') ||
    hasPathPrefix(pathname, '/api')
  );
}

/** Validates that a post-login redirect target is a relative same-origin path without control characters. */
export function safeNextPath(next: string | undefined): string | null {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return null;
  if (CONTROL_CHAR_RE.test(next)) return null;
  return next;
}

/** Resolves the locale-prefixed post-login destination based on user role and requested next path. */
export function getRoleLandingPath(locale: string, role: UserRole, next?: string): string {
  const safeNext = safeNextPath(next);
  const localePrefix = `/${locale}`;
  const defaultLanding = role === 'CUSTOMER' ? `${localePrefix}/orders` : `${localePrefix}/admin`;

  if (!safeNext) {
    return defaultLanding;
  }

  const url = new URL(safeNext, 'https://placeholder.local');
  const cleanPathname = url.pathname.replace(LOCALE_PREFIX_RE, '') || '/';

  if (isBlockedNextPath(cleanPathname)) {
    return defaultLanding;
  }

  if (role === 'CUSTOMER') {
    if (hasPathPrefix(cleanPathname, '/admin')) {
      return defaultLanding;
    }
    return `${localePrefix}${cleanPathname}${url.search}${url.hash}`;
  }

  if (cleanPathname === '/') {
    return defaultLanding;
  }

  return `${localePrefix}${cleanPathname}${url.search}${url.hash}`;
}
