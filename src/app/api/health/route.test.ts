import { NextRequest } from 'next/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { mockQueryRaw, mockProductPlanCount } = vi.hoisted(() => ({
  mockQueryRaw: vi.fn(),
  mockProductPlanCount: vi.fn(),
}));

vi.mock('@/lib/prisma', () => ({
  prisma: {
    $queryRaw: mockQueryRaw,
    productPlan: {
      count: mockProductPlanCount,
    },
  },
}));

import { GET } from './route';

function makeValidEnv(): NodeJS.ProcessEnv {
  return {
    NODE_ENV: 'test',
    DATABASE_URL: 'postgresql://user:pass@localhost:5432/sydeco',
    DIRECT_URL: 'postgresql://user:pass@localhost:5432/sydeco',
    AUTH_SECRET: 'a'.repeat(32),
    AUTH_GOOGLE_ID: 'google-client-id',
    AUTH_GOOGLE_SECRET: 'google-client-secret',
    XENDIT_SECRET_KEY: 'xnd_production_test_secret_key_123456',
    XENDIT_CALLBACK_TOKEN: 'webhook_callback_token_1234567890',
    CRON_SECRET: 'cron_secret_1234567890_1234567890',
    LICENSE_SIGNING_PRIVATE_KEY: '-----BEGIN PRIVATE KEY-----\nTEST\n-----END PRIVATE KEY-----',
    SMTP_HOST: 'smtp.example.com',
    SMTP_PORT: '587',
    SMTP_USER: 'noreply@syde.co',
    SMTP_PASS: 'smtp-password',
    NEXT_PUBLIC_SITE_URL: 'https://www.syde.co',
  };
}

describe('GET /api/health', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { NODE_ENV: 'test' };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('returns minimal { ready: false, status: degraded } without diagnostics when unauthenticated', async () => {
    process.env = {
      NODE_ENV: 'test',
      DATABASE_URL: 'not-a-valid-url-secret-token-xyz',
      CRON_SECRET: 'super-secret-cron-token-1234567890',
    };

    const req = new NextRequest('http://localhost:3000/api/health');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(body).toEqual({ ready: false, status: 'degraded' });
    expect(JSON.stringify(body)).not.toContain('not-a-valid-url-secret-token-xyz');
  });

  it('returns 503 with minimal payload when ?strict=1 and env is incomplete', async () => {
    process.env = { NODE_ENV: 'test' };

    const req = new NextRequest('http://localhost:3000/api/health?strict=1');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(503);
    expect(res.headers.get('cache-control')).toBe('no-store');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(body).toEqual({ ready: false, status: 'degraded' });
  });

  it('returns minimal { ready: true, status: ok } without diagnostics when unauthenticated and env is valid', async () => {
    process.env = makeValidEnv();

    const req = new NextRequest('http://localhost:3000/api/health');
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(body).toEqual({ ready: true, status: 'ok' });
  });

  it('returns full diagnostics without leaking values when authorized with Bearer CRON_SECRET', async () => {
    process.env = {
      NODE_ENV: 'test',
      DATABASE_URL: 'not-a-valid-url-secret-token-xyz',
      CRON_SECRET: 'super-secret-cron-token-1234567890',
    };

    const incompleteRes = await GET(
      new NextRequest('http://localhost:3000/api/health', {
        headers: { authorization: 'Bearer super-secret-cron-token-1234567890' },
      }),
    );
    const incompleteBody = await incompleteRes.json();

    expect(incompleteRes.status).toBe(200);
    expect(incompleteBody.ready).toBe(false);
    expect(incompleteBody.status).toBe('degraded');
    expect(incompleteBody.envConfigured).toBe(false);
    expect(incompleteBody.xenditMode).toBe('unconfigured');
    expect(incompleteBody.missingOrInvalidEnv).toContain('DATABASE_URL');
    expect(JSON.stringify(incompleteBody)).not.toContain('not-a-valid-url-secret-token-xyz');

    process.env = {
      ...makeValidEnv(),
      CRON_SECRET: 'super-secret-cron-token-1234567890',
    };

    const validRes = await GET(
      new NextRequest('http://localhost:3000/api/health', {
        headers: { authorization: 'Bearer super-secret-cron-token-1234567890' },
      }),
    );
    const validBody = await validRes.json();

    expect(validRes.status).toBe(200);
    expect(validBody.ready).toBe(true);
    expect(validBody.status).toBe('ok');
    expect(validBody.envConfigured).toBe(true);
    expect(validBody.missingOrInvalidEnv).toEqual([]);
    expect(validBody.xenditMode).toBe('live');
    expect(validBody.redisConfigured).toBe(false);
    expect(validBody.hstsEnabled).toBe(false);
    expect(validBody.siteUrl).toBeTruthy();
  });

  it('returns 401 on ?deep=1 without valid Bearer CRON_SECRET', async () => {
    process.env = {
      ...makeValidEnv(),
      CRON_SECRET: 'super-secret-cron-token-1234567890',
    };

    const missingAuthRes = await GET(
      new NextRequest('http://localhost:3000/api/health?deep=1'),
    );
    expect(missingAuthRes.status).toBe(401);
    expect(missingAuthRes.headers.get('cache-control')).toBe('no-store');
    expect(missingAuthRes.headers.get('x-content-type-options')).toBe('nosniff');
    expect(await missingAuthRes.json()).toEqual({ error: 'Unauthorized' });

    const wrongAuthRes = await GET(
      new NextRequest('http://localhost:3000/api/health?deep=1', {
        headers: { authorization: 'Bearer wrong-token' },
      }),
    );
    expect(wrongAuthRes.status).toBe(401);
    expect(await wrongAuthRes.json()).toEqual({ error: 'Unauthorized' });

    process.env.CRON_SECRET = '';
    const emptySecretRes = await GET(
      new NextRequest('http://localhost:3000/api/health?deep=1', {
        headers: { authorization: 'Bearer ' },
      }),
    );
    expect(emptySecretRes.status).toBe(401);
  });

  it('runs DB check and returns db: ok + activePlans on authorized ?deep=1', async () => {
    process.env = {
      ...makeValidEnv(),
      CRON_SECRET: 'super-secret-cron-token-1234567890',
    };
    mockQueryRaw.mockResolvedValueOnce([{ '?column?': 1 }]);
    mockProductPlanCount.mockResolvedValueOnce(4);

    const req = new NextRequest('http://localhost:3000/api/health?deep=1', {
      headers: { authorization: 'Bearer super-secret-cron-token-1234567890' },
    });
    const res = await GET(req);
    const body = await res.json();

    expect(res.status).toBe(200);
    expect(mockQueryRaw).toHaveBeenCalledTimes(1);
    expect(mockProductPlanCount).toHaveBeenCalledWith({ where: { active: true } });
    expect(body.db).toBe('ok');
    expect(body.activePlans).toBe(4);
    expect(body.ready).toBe(true);
  });
});
