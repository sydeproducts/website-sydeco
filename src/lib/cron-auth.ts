import { NextRequest, NextResponse } from 'next/server';
import { hasValidBearerSecret } from '@/lib/bearer-auth';
import { env } from '@/lib/env';

/**
 * Verifies the `Authorization: Bearer <CRON_SECRET>` header in constant time.
 */
export function isCronAuthorized(request: NextRequest): boolean {
  return hasValidBearerSecret(request, env.CRON_SECRET);
}

/**
 * Standard 401 response for unauthenticated cron requests.
 */
export function unauthorizedCronResponse(): NextResponse {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
