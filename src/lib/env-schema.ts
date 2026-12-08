import { z } from 'zod';

/**
 * Environment schema for server-side variables.
 *
 * Kept in its own module (no `server-only` import) so it can be unit-tested
 * without a React Server Component context. `src/lib/env.ts` wraps this with
 * the `server-only` guard and the lazy validation proxy.
 */

/**
 * Treats an empty string the same as "not set", so `.env` files can keep
 * optional keys present but blank without failing validation.
 */
function optionalString() {
  return z
    .string()
    .optional()
    .transform((value) => (value === '' ? undefined : value));
}

/**
 * Same as `optionalString`, but the value must be a valid URL when present.
 */
function optionalUrl() {
  return z
    .string()
    .optional()
    .transform((value) => (value === '' ? undefined : value))
    .pipe(z.url().optional());
}

/**
 * Validates a required PostgreSQL connection string.
 */
function postgresUrl(name: string) {
  return z
    .string()
    .min(1, `${name} wajib diisi`)
    .refine(
      (value) => value.startsWith('postgres://') || value.startsWith('postgresql://'),
      `${name} harus berupa connection string PostgreSQL`
    );
}

export const serverSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

  // ---- Database ----
  DATABASE_URL: postgresUrl('DATABASE_URL'),
  // Prisma migrations and PostgreSQL LISTEN/NOTIFY require a direct/session URL.
  // A pooled DATABASE_URL may still be used for application queries.
  DIRECT_URL: postgresUrl('DIRECT_URL'),

  // ---- Auth.js ----
  AUTH_SECRET: z.string().min(32, 'AUTH_SECRET minimal 32 karakter'),
  AUTH_URL: optionalUrl(),
  AUTH_TRUST_HOST: optionalString(),
  AUTH_GOOGLE_ID: z.string().min(1, 'AUTH_GOOGLE_ID wajib diisi'),
  AUTH_GOOGLE_SECRET: z.string().min(1, 'AUTH_GOOGLE_SECRET wajib diisi'),

  // ---- Xendit ----
  XENDIT_SECRET_KEY: z
    .string()
    .min(1, 'XENDIT_SECRET_KEY wajib diisi')
    .refine(
      (value) => value.startsWith('xnd_'),
      'XENDIT_SECRET_KEY harus diawali "xnd_"'
    ),
  XENDIT_CALLBACK_TOKEN: z
    .string()
    .min(16, 'XENDIT_CALLBACK_TOKEN minimal 16 karakter'),

  // ---- SMTP ----
  SMTP_HOST: z.string().min(1, 'SMTP_HOST wajib diisi'),
  SMTP_PORT: z.coerce.number().int().positive().default(465),
  SMTP_USER: z.email('SMTP_USER harus berupa alamat email'),
  SMTP_PASS: z.string().min(1, 'SMTP_PASS wajib diisi'),

  // ---- Cron jobs ----
  // Shared secret for /api/cron/* (used by GitHub Actions prod-cron, Vercel Cron,
  // and self-hosted cron-runner.sh via `Authorization: Bearer $CRON_SECRET`).
  CRON_SECRET: z.string().min(32, 'CRON_SECRET minimal 32 karakter'),

  // Optional distributed rate limiting for serverless deployments.
  UPSTASH_REDIS_REST_URL: optionalUrl(),
  UPSTASH_REDIS_REST_TOKEN: optionalString(),

  // ---- Admin access ----
  // Server-only bootstrap allowlist. Database roles are the primary access
  // control; allowlisted addresses retain admin access during migration.
  ADMIN_EMAILS: z
    .string()
    .optional()
    .transform((value) =>
      (value ?? '')
        .split(',')
        .map((entry) => entry.trim().toLowerCase())
        .filter(Boolean)
    ),

  // ---- Optional security alerting ----
  SECURITY_ALERTS_ENABLED: z.enum(['true', 'false']).optional(),
  SECURITY_ALERT_WEBHOOK: optionalUrl(),
});

export type ServerEnv = z.infer<typeof serverSchema>;

/**
 * Formats Zod issues into a readable, actionable message.
 */
export function formatEnvIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`)
    .join('\n');
}

/**
 * Returns sorted unique missing or invalid server env variable names without exposing values.
 */
export function getInvalidEnvKeys(source: NodeJS.ProcessEnv = process.env): string[] {
  const result = serverSchema.safeParse(source);
  if (result.success) return [];
  return Array.from(
    new Set(result.error.issues.map((issue) => issue.path.join('.') || '(root)'))
  ).sort();
}
