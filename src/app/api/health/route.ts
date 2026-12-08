import { NextRequest, NextResponse } from 'next/server';
import { hasValidBearerSecret } from '@/lib/bearer-auth';
import { getInvalidEnvKeys } from '@/lib/env-schema';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const RESPONSE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
} as const;

type XenditMode = 'live' | 'test' | 'unconfigured';

function resolveXenditMode(secretKey: string | undefined): XenditMode {
  if (secretKey?.startsWith('xnd_production_')) return 'live';
  if (secretKey?.startsWith('xnd_development_')) return 'test';
  return 'unconfigured';
}

/** Report deployment readiness and bearer-gated configuration diagnostics. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const deep = request.nextUrl.searchParams.get('deep') === '1';
  const strict = request.nextUrl.searchParams.get('strict') === '1';
  const authorized = hasValidBearerSecret(request, process.env.CRON_SECRET);

  if (deep && !authorized) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: RESPONSE_HEADERS },
    );
  }

  const missingOrInvalidEnv = getInvalidEnvKeys(process.env);
  const envConfigured = missingOrInvalidEnv.length === 0;

  let db: 'ok' | 'error' | undefined;
  let activePlans: number | undefined;

  if (deep) {
    try {
      const { prisma } = await import('@/lib/prisma');
      await prisma.$queryRaw`SELECT 1`;
      activePlans = await prisma.productPlan.count({ where: { active: true } });
      db = 'ok';
    } catch {
      db = 'error';
    }
  }

  const ready = envConfigured && (!deep || db === 'ok');
  const httpStatus = strict && !ready ? 503 : 200;

  if (!authorized) {
    return NextResponse.json(
      {
        ready,
        status: ready ? 'ok' : 'degraded',
      },
      { status: httpStatus, headers: RESPONSE_HEADERS },
    );
  }

  const redisConfigured = Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  );
  const xenditMode = resolveXenditMode(process.env.XENDIT_SECRET_KEY);
  const hstsEnabled = process.env.ENABLE_HSTS === 'true';

  return NextResponse.json(
    {
      ready,
      status: ready ? 'ok' : 'degraded',
      envConfigured,
      missingOrInvalidEnv,
      redisConfigured,
      xenditMode,
      hstsEnabled,
      siteUrl: SITE_URL,
      ...(deep ? { db, ...(activePlans !== undefined ? { activePlans } : {}) } : {}),
    },
    { status: httpStatus, headers: RESPONSE_HEADERS },
  );
}
