import { NextRequest, NextResponse } from 'next/server';
import { hasValidBearerSecret } from '@/lib/bearer-auth';
import { env } from '@/lib/env';

function readCronSecret(): string | undefined {
  return (
    process.env.CRON_SECRET ??
    (() => {
      try {
        return env.CRON_SECRET;
      } catch {
        return undefined;
      }
    })()
  );
}

/**
 * Verifies the `Authorization: Bearer <CRON_SECRET>` header in constant time.
 */
export function isCronAuthorized(request: NextRequest): boolean {
  return hasValidBearerSecret(request, readCronSecret());
}

/**
 * Standard 401 response for unauthenticated cron requests.
 */
export function unauthorizedCronResponse(): NextResponse {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
