import { describe, expect, it } from 'vitest';
import { serverSchema } from '@/lib/env-schema';

const valid = {
  NODE_ENV: 'test',
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/test',
  DIRECT_URL: 'postgresql://user:pass@localhost:5432/test',
  AUTH_SECRET: 'x'.repeat(40),
  AUTH_GOOGLE_ID: 'client-id',
  AUTH_GOOGLE_SECRET: 'client-secret',
  XENDIT_SECRET_KEY: 'xnd_development_test',
  XENDIT_CALLBACK_TOKEN: 'callback-token-at-least-16',
  SMTP_HOST: 'localhost',
  SMTP_PORT: '1025',
  SMTP_USER: 'test@example.com',
  SMTP_PASS: 'test-password',
  CRON_SECRET: 'cron-secret-at-least-thirty-two-characters',
};

describe('server environment validation', () => {
  it('accepts required configuration', () => expect(serverSchema.safeParse(valid).success).toBe(true));
  it('requires a PostgreSQL URL', () => expect(serverSchema.safeParse({ ...valid, DATABASE_URL: 'mysql://localhost' }).success).toBe(false));
  it('requires DIRECT_URL to be a PostgreSQL URL', () => expect(serverSchema.safeParse({ ...valid, DIRECT_URL: 'mysql://localhost' }).success).toBe(false));
  it('requires DIRECT_URL to be non-empty and present', () => {
    expect(serverSchema.safeParse({ ...valid, DIRECT_URL: '' }).success).toBe(false);
    expect(serverSchema.safeParse({ ...valid, DIRECT_URL: undefined }).success).toBe(false);
  });
  it('requires a 32 character auth secret', () => expect(serverSchema.safeParse({ ...valid, AUTH_SECRET: 'short' }).success).toBe(false));
  it('requires Xendit keys to use the expected prefix', () => expect(serverSchema.safeParse({ ...valid, XENDIT_SECRET_KEY: 'secret' }).success).toBe(false));
  it('requires a sufficiently long callback token', () => expect(serverSchema.safeParse({ ...valid, XENDIT_CALLBACK_TOKEN: 'short' }).success).toBe(false));
  it('accepts omitted optional Redis configuration', () => expect(serverSchema.safeParse(valid).success).toBe(true));
  it('rejects an invalid optional Redis URL', () => expect(serverSchema.safeParse({ ...valid, UPSTASH_REDIS_REST_URL: 'not-a-url' }).success).toBe(false));
});
