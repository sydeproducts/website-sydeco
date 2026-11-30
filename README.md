This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Environment

Copy `.env.example` to `.env` and fill in the values. All server-side variables are
validated at runtime by `src/lib/env.ts` (schema in `src/lib/env-schema.ts`); a missing
or malformed value produces a single aggregated error naming the offending variable.

Generate `AUTH_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Google OAuth redirect URI must be exactly `http://localhost:3000/api/auth/callback/google`.

Payment setup (Xendit QRIS keys, webhook registration, cron jobs) is documented in
[`XENDIT_QRIS_SETUP.md`](./XENDIT_QRIS_SETUP.md).

## Database

Schema lives in `prisma/schema.prisma`. Migrations are versioned in `prisma/migrations/`
and **must** be used instead of `db push` outside of throwaway local databases.

### Development

```bash
npm run db:migrate      # create + apply a new migration after editing the schema
npm run db:seed         # populate the Product table from src/data/products.ts
npm run db:studio       # browse data in Prisma Studio
```

### Production / CI

```bash
npm run db:migrate:deploy   # apply existing migrations (never drops data)
npm run db:migrate:status   # verify the database is up to date
```

`db:migrate:deploy` is the only command that should run against production. It never
generates new migrations and never resets data.

Set `DIRECT_URL` to a direct or session PostgreSQL connection for migrations and
cross-instance SSE notifications. It is wired into `prisma/schema.prisma` as
`directUrl`, so the Prisma CLI uses it automatically for migrations, and
`src/lib/order-events.ts` uses it for `LISTEN/NOTIFY`.

**`DIRECT_URL` must be set and non-empty.** Prisma fails `validate` and `migrate`
with `P1012: Environment variable not found: DIRECT_URL` when it is missing or
blank. In local development, copy the `DATABASE_URL` value into it — there is no
pooler involved, so both point at the same database.

In production the two URLs differ because transaction poolers do not preserve the
session that Prisma migration locks and `LISTEN/NOTIFY` require:

```env
DATABASE_URL="...pooler..."   # runtime queries (Supabase :6543, Neon -pooler)
DIRECT_URL="...direct..."     # migrations + LISTEN/NOTIFY (Supabase :5432, Neon plain host)
```

If `DIRECT_URL` points at a pooler, SSE falls back to periodic order reads with a
warning in the server logs.

Distributed API rate limiting uses the optional `UPSTASH_REDIS_REST_URL` and
`UPSTASH_REDIS_REST_TOKEN` values. If Redis is absent or unavailable, requests
use the existing per-instance limiter and server logs report the degraded mode.

### Checking for drift

If you edit `prisma/schema.prisma` without creating a migration, CI should fail:

```bash
npm run db:migrate:diff   # exit code 2 means the schema drifted from the migrations
```

### Existing database created with `db push`

If a database already has the tables (from an earlier `prisma db push`), do **not** run
the baseline migration. Mark it as already applied instead:

```bash
npx prisma migrate resolve --applied 20261124000000_init_auth_payments
```

### Upgrading a database with orders

Pause checkout, callback processing, and billing workers during the upgrade.
Reconcile existing pending and paid orders against Xendit before applying
`20261126000000_payment_cutover`. Every pending order needs a pending Payment
with the verified provider request ID. Every paid order needs a successful
Payment with the verified provider payment ID. Both need the original plan
and purchase type. Subscription orders also need the corresponding subscription.
If a pending QR has actually expired, confirm that status with the provider
before marking the order expired. Preserve existing paid orders and their
terms when reconciling records.

If the migration reports unreconciled orders, it rolls back. Reconcile the
affected records against the provider, mark the failed migration as rolled
back with `npx prisma migrate resolve --rolled-back 20261126000000_payment_cutover`,
and run `npm run db:migrate:deploy` again. Resume checkout and billing after
successful migration and verification.

### Resetting a local database

```bash
npm run db:reset   # drops, re-creates, applies all migrations, then runs the seed
```

Never run this against a database that holds real data.

## Tests and CI

Run the isolated unit and route tests locally:

```bash
npm test
npm run test:watch
npm run test:coverage
```

The GitHub Actions workflow runs migrations against a disposable PostgreSQL
service, checks migration drift, then runs TypeScript, ESLint, Vitest with 60%
line/function and 50% branch thresholds on selected critical auth, payment,
email, and order-event modules, and the production build for pushes and pull
requests targeting `main`, `ui`, or `masAdmin`.

## Cron jobs

Scheduled endpoints live under `/api/cron/*` and are protected by
`Authorization: Bearer $CRON_SECRET`. Vercel Cron sends that header automatically when
`CRON_SECRET` is set in the project environment; `vercel.json` holds the schedule.

| Endpoint | Schedule | Purpose |
| --- | --- | --- |
| `/api/cron/retry-emails` | every 5 minutes | Retries receipt emails that failed to send |
| `/api/cron/expire-orders` | every 5 minutes | Marks unpaid QRIS orders expired after their payment QR expires |
| `/api/cron/prune-webhooks` | daily at 03:30 UTC | Removes processed webhook payloads older than 90 days for finalized orders |
| `/api/cron/reconcile-orders` | every 5 minutes | Verifies stale pending/expired payments against Xendit and reuses webhook settlement logic |

Run an endpoint manually:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/expire-orders
```

### Receipt email retry

`EmailLog` doubles as a work queue:

| Column | Meaning |
| --- | --- |
| `status` | `PENDING` (queued/retrying), `SENT`, `FAILED` (gave up) |
| `attempts` | Delivery attempts already made |
| `nextRetryAt` | When the cron should try again; `NULL` means terminal |
| `sentAt` | Set only when the email was actually delivered |

Backoff is exponential — 2, 4, 8, 16, 32 minutes — and the row becomes `FAILED` after
5 attempts. A permanent failure posts an alert to `SECURITY_ALERT_WEBHOOK` (when set).

Admins listed in `ADMIN_EMAILS` can resend manually:

```bash
# reset the counter and send immediately
curl -X POST -b "<session cookie>" http://localhost:3000/api/admin/emails/<emailLogId>/resend

# only reset; the cron will pick it up on the next tick
curl -X POST -b "<session cookie>" "http://localhost:3000/api/admin/emails/<emailLogId>/resend?resetOnly=true"
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
