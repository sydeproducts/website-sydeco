import { NextRequest } from 'next/server';
import { handlers } from '@/auth';
import { checkRateLimitDistributed, getClientIP } from '@/lib/security';

const AUTH_RATE_LIMIT = { windowMs: 60_000, maxRequests: 20 };

async function limited(request: NextRequest, handler: (request: NextRequest) => Promise<Response>) {
  const result = await checkRateLimitDistributed(`auth:${getClientIP(request)}`, AUTH_RATE_LIMIT);
  if (!result.success) {
    return new Response('Too many authentication requests. Please try again later.', {
      status: 429,
      headers: {
        'Retry-After': String(Math.max(1, Math.ceil((result.resetTime - Date.now()) / 1000))),
        'Cache-Control': 'no-store',
      },
    });
  }
  return handler(request);
}

export function GET(request: NextRequest) {
  return limited(request, handlers.GET);
}

export function POST(request: NextRequest) {
  return limited(request, handlers.POST);
}
