import 'server-only';
import { serverSchema, formatEnvIssues, type ServerEnv } from '@/lib/env-schema';

/**
 * Centralised, validated access to server-side environment variables.
 *
 * Why lazy instead of validating at module load:
 * `next build` imports route handlers and `src/auth.ts` to collect metadata.
 * If we threw at import time, a build machine without production secrets
 * would fail even though no request is being served. Validation therefore
 * runs on first property access, and is skipped entirely during the build
 * phase (where the values are never actually used to talk to anything).
 *
 * Never import this file from a Client Component — `server-only` enforces it.
 */

export type { ServerEnv };

/**
 * `next build` sets NEXT_PHASE. During that phase we must not throw on
 * missing secrets, otherwise CI builds fail for no good reason.
 */
const IS_BUILD_PHASE = process.env.NEXT_PHASE === 'phase-production-build';

let cached: ServerEnv | null = null;

function parseEnv(): ServerEnv {
  if (cached) return cached;

  const result = serverSchema.safeParse(process.env);

  if (!result.success) {
    throw new Error(
      `Environment variable tidak valid:\n${formatEnvIssues(result.error)}\n\n` +
        'Periksa file .env Anda. Lihat .env.example untuk daftar lengkap.'
    );
  }

  cached = result.data;
  return cached;
}

/**
 * Permissive stand-in used only while `next build` is collecting metadata.
 * Values are read raw so module-level code (e.g. NextAuth config) does not
 * crash; nothing is validated and nothing is sent anywhere.
 */
function buildPhaseEnv(): ServerEnv {
  return {
    NODE_ENV: (process.env.NODE_ENV as ServerEnv['NODE_ENV']) ?? 'production',
    DATABASE_URL: process.env.DATABASE_URL ?? '',
    DIRECT_URL: process.env.DIRECT_URL ?? '',
    AUTH_SECRET: process.env.AUTH_SECRET ?? '',
    AUTH_URL: process.env.AUTH_URL,
    AUTH_TRUST_HOST: process.env.AUTH_TRUST_HOST,
    AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID ?? '',
    AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET ?? '',
    XENDIT_SECRET_KEY: process.env.XENDIT_SECRET_KEY ?? '',
    XENDIT_CALLBACK_TOKEN: process.env.XENDIT_CALLBACK_TOKEN ?? '',
    SMTP_HOST: process.env.SMTP_HOST ?? '',
    SMTP_PORT: Number(process.env.SMTP_PORT ?? 465),
    SMTP_USER: process.env.SMTP_USER ?? '',
    SMTP_PASS: process.env.SMTP_PASS ?? '',
    CRON_SECRET: process.env.CRON_SECRET ?? '',
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
    ADMIN_EMAILS: (process.env.ADMIN_EMAILS ?? '')
      .split(',')
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean),
    SECURITY_ALERTS_ENABLED: process.env.SECURITY_ALERTS_ENABLED as
      | 'true'
      | 'false'
      | undefined,
    SECURITY_ALERT_WEBHOOK: process.env.SECURITY_ALERT_WEBHOOK,
  };
}

function current(): ServerEnv {
  return IS_BUILD_PHASE ? buildPhaseEnv() : parseEnv();
}

/**
 * Validated environment. Accessing a property triggers validation once.
 *
 * @example
 *   import { env } from '@/lib/env';
 *   const key = env.XENDIT_SECRET_KEY;
 */
export const env: ServerEnv = new Proxy({} as ServerEnv, {
  get(_target, property: string | symbol) {
    if (typeof property !== 'string') return undefined;
    return current()[property as keyof ServerEnv];
  },
  has(_target, property: string | symbol) {
    if (typeof property !== 'string') return false;
    return property in current();
  },
  ownKeys() {
    return Reflect.ownKeys(current());
  },
  getOwnPropertyDescriptor(_target, property: string | symbol) {
    if (typeof property !== 'string') return undefined;
    const source = current();
    if (!(property in source)) return undefined;
    return {
      value: source[property as keyof ServerEnv],
      enumerable: true,
      configurable: true,
      writable: false,
    };
  },
});

/**
 * Eagerly validate every required variable and throw a single aggregated
 * error. Call this from a startup hook if you want fail-fast behaviour.
 */
export function assertEnv(): ServerEnv {
  return parseEnv();
}
