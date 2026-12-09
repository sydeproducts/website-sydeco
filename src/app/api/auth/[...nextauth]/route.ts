import { NextRequest, NextResponse } from 'next/server';
import { handlers, isAuthConfigured } from '@/auth';
import { checkRateLimitDistributed, getClientIP } from '@/lib/security';

const AUTH_RATE_LIMIT = { windowMs: 60_000, maxRequests: 20 };
const NO_STORE_HEADERS = { 'Cache-Control': 'no-store' } as const;

async function limited(request: NextRequest, handler: (request: NextRequest) => Promise<Response>) {
  const result = await checkRateLimitDistributed(`auth:${getClientIP(request)}`, AUTH_RATE_LIMIT);
  if (!result.success) {
    return NextResponse.json(
      { error: 'Too many authentication requests. Please try again later.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.max(1, Math.ceil((result.resetTime - Date.now()) / 1000))),
          ...NO_STORE_HEADERS,
        },
      }
    );
  }
  return handler(request);
}

function unconfiguredAuthResponse(isSessionPath: boolean): NextResponse {
  if (isSessionPath) {
    return NextResponse.json(null, { status: 200, headers: NO_STORE_HEADERS });
  }
  return NextResponse.json(
    { error: 'Authentication is not configured.' },
    { status: 503, headers: NO_STORE_HEADERS }
  );
}

export function GET(request: NextRequest) {
  const isSessionPath = request.nextUrl.pathname === '/api/auth/session';
  if (!isAuthConfigured()) {
    return unconfiguredAuthResponse(isSessionPath);
  }
  // SessionProvider fetches /api/auth/session on every page mount and tab focus.
  if (isSessionPath) {
    return handlers.GET(request);
  }
  return limited(request, handlers.GET);
}

export function POST(request: NextRequest) {
  if (!isAuthConfigured()) {
    return unconfiguredAuthResponse(false);
  }
  return limited(request, handlers.POST);
}
