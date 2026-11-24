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

### Resetting a local database

```bash
npm run db:reset   # drops, re-creates, applies all migrations, then runs the seed
```

Never run this against a database that holds real data.

## Cron jobs

Scheduled endpoints live under `/api/cron/*` and are protected by
`Authorization: Bearer $CRON_SECRET`. Vercel Cron sends that header automatically when
`CRON_SECRET` is set in the project environment; `vercel.json` holds the schedule.

| Endpoint | Schedule | Purpose |
| --- | --- | --- |
| `/api/cron/retry-emails` | every 5 minutes | Retries receipt emails that failed to send |

Run one manually:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/retry-emails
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
