import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { mockEnv } = vi.hoisted(() => ({
  mockEnv: { CRON_SECRET: 'test-cron-secret-with-at-least-32-chars' },
}));

vi.mock('@/lib/env', () => ({ env: mockEnv }));

import { isCronAuthorized, unauthorizedCronResponse } from '@/lib/cron-auth';

function cronRequest(authorization?: string) {
  return new NextRequest('https://example.com/api/cron/test', {
    headers: authorization === undefined ? {} : { authorization },
  });
}

describe('cron-auth', () => {
  beforeEach(() => {
    mockEnv.CRON_SECRET = 'test-cron-secret-with-at-least-32-chars';
  });

  it('rejects a missing Authorization header', () => {
    expect(isCronAuthorized(cronRequest())).toBe(false);
  });

  it('rejects a non-Bearer Authorization header', () => {
    expect(isCronAuthorized(cronRequest(`Basic ${mockEnv.CRON_SECRET}`))).toBe(false);
  });

  it('rejects a wrong secret of the same length', () => {
    const wrongSameLength = `X${mockEnv.CRON_SECRET.slice(1)}`;
    expect(isCronAuthorized(cronRequest(`Bearer ${wrongSameLength}`))).toBe(false);
  });

  it('rejects a secret of a different length', () => {
    expect(isCronAuthorized(cronRequest('Bearer short'))).toBe(false);
  });

  it('rejects requests when CRON_SECRET is empty', () => {
    mockEnv.CRON_SECRET = '';
    expect(isCronAuthorized(cronRequest('Bearer anything'))).toBe(false);
    expect(isCronAuthorized(cronRequest('Bearer '))).toBe(false);
  });

  it('accepts an exact Bearer token match', () => {
    expect(isCronAuthorized(cronRequest(`Bearer ${mockEnv.CRON_SECRET}`))).toBe(true);
  });

  it('prefers validated env.CRON_SECRET over raw process.env when mocked in tests', () => {
    const previous = process.env.CRON_SECRET;
    process.env.CRON_SECRET = 'different-ci-env-secret-value-at-least-32-chars';
    try {
      expect(isCronAuthorized(cronRequest(`Bearer ${mockEnv.CRON_SECRET}`))).toBe(true);
      expect(isCronAuthorized(cronRequest(`Bearer ${process.env.CRON_SECRET}`))).toBe(false);
    } finally {
      if (previous === undefined) delete process.env.CRON_SECRET;
      else process.env.CRON_SECRET = previous;
    }
  });

  it('returns a 401 Unauthorized JSON response', async () => {
    const response = unauthorizedCronResponse();
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ error: 'Unauthorized' });
  });
});
