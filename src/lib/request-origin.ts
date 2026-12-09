import { NextRequest, NextResponse } from 'next/server';
import { securityHeaders } from '@/lib/security';

export interface SameOriginOptions {
  /** Require Content-Type: application/json so HTML form posts cannot reach JSON handlers. */
  requireJson?: boolean;
}

function normalizeOrigin(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.origin;
  } catch {
    return null;
  }
}

function isLoopbackHost(host: string): boolean {
  const lower = host.toLowerCase();
  return (
    lower === 'localhost' ||
    lower.startsWith('localhost:') ||
    lower === '127.0.0.1' ||
    lower.startsWith('127.0.0.1:') ||
    lower === '[::1]' ||
    lower.startsWith('[::1]:')
  );
}

function expectedRequestOrigin(request: NextRequest): string | null {
  const rawHost = request.headers.get('host')?.trim();
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  // Only trust X-Forwarded-Host on Netlify or when Host is a loopback upstream address,
  // preventing spoofed X-Forwarded-Host headers from overriding Host behind nginx.
  const trustForwardedHost = process.env.NETLIFY === 'true' || !rawHost || isLoopbackHost(rawHost);
  const host = (trustForwardedHost ? forwardedHost : undefined) || rawHost || request.nextUrl.host;
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const proto = (forwardedProto || request.nextUrl.protocol.replace(/:$/, '') || 'https').toLowerCase();
  if (!host || (proto !== 'http' && proto !== 'https')) {
    return normalizeOrigin(request.nextUrl.origin);
  }
  return normalizeOrigin(`${proto}://${host}`);
}

/**
 * Guards cookie-authenticated mutating routes against cross-site and sibling-subdomain CSRF.
 * Returns a 403 or 415 response when rejected, or null when allowed.
 */
export function rejectCrossOriginMutation(
  request: NextRequest,
  options: SameOriginOptions = {}
): NextResponse | null {
  const headers = { ...securityHeaders, 'Cache-Control': 'no-store' };

  const fetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') {
    return NextResponse.json({ error: 'Cross-origin request forbidden.' }, { status: 403, headers });
  }

  const expected = expectedRequestOrigin(request);
  const originHeader = request.headers.get('origin');
  if (originHeader !== null) {
    const actual = normalizeOrigin(originHeader.trim());
    if (!expected || !actual || actual !== expected) {
      return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403, headers });
    }
  } else {
    const refererHeader = request.headers.get('referer')?.trim();
    if (refererHeader) {
      const refererOrigin = normalizeOrigin(refererHeader);
      if (!expected || !refererOrigin || refererOrigin !== expected) {
        return NextResponse.json({ error: 'Invalid request referer.' }, { status: 403, headers });
      }
    }
  }

  if (options.requireJson) {
    const mediaType = request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase();
    if (mediaType !== 'application/json') {
      return NextResponse.json(
        { error: 'Content-Type must be application/json.' },
        { status: 415, headers }
      );
    }
  }

  return null;
}
