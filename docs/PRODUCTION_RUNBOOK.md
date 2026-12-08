# Production Go-Live Runbook

Concise cutover guide for deploying `website-sydeco` to production. All variable names, paths, and behaviors below match `.env.example`, `vercel.json`, `XENDIT_QRIS_SETUP.md`, `CONTACT_FORM_SETUP.md`, and `scripts/deploy-stage.sh`.

- **Production host:** Netlify site `sydeco-profile` serving **`https://www.syde.co`** (`https://syde.co` returns `301` → `https://www.syde.co/`).
- **Important:** Netlify ignores `vercel.json` crons, so production scheduled jobs should run via **Netlify Scheduled Functions**, **Upstash QStash**, or a self-hosted crontab calling `scripts/cron-runner.sh` (see Section 6). `.github/workflows/prod-cron.yml` is manual `workflow_dispatch` only so this private repository burns 0 GitHub Actions minutes on idle schedules.

---

## 1. Required Environment Variables (Netlify `sydeco-profile`)

> **Pre-merge Netlify env order:** Provision all required Netlify Site Environment Variables (especially `NEXT_PUBLIC_SITE_URL`, `ENABLE_HSTS`, `DATABASE_URL`, `DIRECT_URL`, `AUTH_*`, `XENDIT_*`, `CRON_SECRET`, and `SMTP_*`) **before** merging to `main` and triggering the production build. `NEXT_PUBLIC_SITE_URL` and `ENABLE_HSTS` are read at `next build` time, and runtime routes (`auth`, `checkout`, `cron`) fail closed until their variables are set.

All runtime variables are validated by `src/lib/env.ts` / `src/lib/env-schema.ts` lazily on first access (and eagerly where `assertEnv()` is called; validation is skipped during `next build`, and values are cached in `src/lib/env.ts` so any change requires a redeploy/restart). `NEXT_PUBLIC_SITE_URL` (`src/lib/site.ts`) and `ENABLE_HSTS` (`next.config.ts`) are read outside `env-schema.ts`, including during `next build`, so set them in Netlify Site Environment Variables before building.

| Variable | Production Value / Requirement | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Required | Pooled PostgreSQL connection string for serverless Netlify functions. Append **`?connection_limit=1&pgbouncer=true`** (e.g., Supabase pooler `:6543` or Neon `-pooler` with PgBouncer) so concurrent function invocations do not exhaust DB connection slots. |
| `DIRECT_URL` | **Mandatory (non-pooled)** | Direct PostgreSQL session URL (`directUrl` in `prisma/schema.prisma`). Prisma fails with `P1012` if blank. Required for `prisma migrate deploy` advisory locks and PostgreSQL `LISTEN`/`NOTIFY`. Supabase: port `5432` (not `6543`); Neon: host without `-pooler`. |
| `NEXT_PUBLIC_SITE_URL` | `"https://www.syde.co"` | Canonical HTTPS production origin. |
| `AUTH_SECRET` | Required | Random 32-byte base64 secret (`openssl rand -base64 32`). |
| `AUTH_URL` | `"https://www.syde.co"` | Canonical HTTPS production URL. |
| `AUTH_TRUST_HOST` | `"true"` | Required behind Netlify's TLS-terminating edge proxy. |
| `AUTH_GOOGLE_ID` | Required | Google OAuth 2.0 Client ID. |
| `AUTH_GOOGLE_SECRET` | Required | Google OAuth 2.0 Client Secret. |
| `XENDIT_SECRET_KEY` | Required | Corporate Xendit key (`xnd_development_*` during pre-cutover verification, then `xnd_production_*`). |
| `XENDIT_CALLBACK_TOKEN` | Required | Corporate Xendit Webhook Verification Token. |
| `SMTP_HOST` | `"mail.privateemail.com"` | Namecheap Private Email host (do **not** use `smtp.gmail.com`). |
| `SMTP_PORT` | `"465"` | Implicit TLS (`587` STARTTLS also supported). |
| `SMTP_USER` | `"info@syde.co"` | Authenticated sender mailbox. |
| `SMTP_PASS` | Required | Namecheap mailbox password for `info@syde.co`. |
| `CRON_SECRET` | Required | 64 hex chars (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`). Sent as `Authorization: Bearer $CRON_SECRET` by your chosen scheduler (Netlify Scheduled Functions, Upstash QStash, or `scripts/cron-runner.sh`), and by `/api/health?deep=1`. |
| `ENABLE_HSTS` | `"true"` (after subdomain check) | Emits `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`. **Subdomain check:** confirm valid HTTPS across `syde.co`, `www.syde.co`, and **every** active `*.syde.co` subdomain before enabling `ENABLE_HSTS="true"`, because `includeSubDomains` forces browsers to reject plain HTTP on all subdomains. |
| `UPSTASH_REDIS_REST_URL` | Recommended | Enables distributed rate limiting across serverless instances (falls back to per-instance memory if unset). |
| `UPSTASH_REDIS_REST_TOKEN` | Recommended | REST token for Upstash Redis. |
| `ADMIN_EMAILS` | Recommended | Bootstrap allowlist elevating matching emails to `ADMIN` (`src/lib/user-access.ts`). Primary access control is `User.role` (`ADMIN`, `FINANCE`, `SUPPORT`) in PostgreSQL, so clearing `ADMIN_EMAILS` does **not** revoke access for users who already hold those DB roles. |
| `SECURITY_ALERTS_ENABLED` | Optional (`"false"`) | Optional security alerting toggle (`src/lib/env-schema.ts`). |
| `SECURITY_ALERT_WEBHOOK` | Optional (`""`) | Webhook destination when security alerts are enabled. |

---

## 2. Database Cutover

1. Take a pre-cutover PostgreSQL snapshot/backup before applying migrations.
2. Verify `DIRECT_URL` points to the non-pooled PostgreSQL endpoint.
3. Apply migrations and seed the catalog:
   ```bash
   npm run db:migrate:deploy
   npm run db:seed
   ```
4. Verify that **18 active `ProductPlan` rows** exist in the database and align with `commercePlans` in `src/data/commerce-plans.ts`. Missing `ProductPlan` rows cause `404` during checkout (`XENDIT_QRIS_SETUP.md`, section 4).

---

## 3. Corporate Xendit Cutover

Follow `XENDIT_QRIS_SETUP.md` (Section 6: *Pindah ke akun Xendit perusahaan*). No application code or database schema changes are needed; only `XENDIT_SECRET_KEY` and `XENDIT_CALLBACK_TOKEN` change.

> **Hard rule:** Never switch Xendit accounts and enable live mode (`xnd_production_*`) in the same step. Prove the corporate account in test mode first, then flip to live.

1. **Close out legacy open orders:** Settle, complete, or refund any open orders on the personal/stage account first (orders cannot be refunded from the new corporate account). Disable the old account's webhook before replacing tokens so stale callbacks do not fail with `401`.
2. **Verify corporate account & settlement bank:** Confirm PT Sydeco's corporate Xendit account is verified (NIB/akta, NPWP, corporate bank account) and the disbursement/settlement bank account is confirmed before live traffic.
3. **Register webhook on corporate dashboard:** In Xendit Dashboard → *Settings → Developers → Webhooks*, register:
   ```text
   https://www.syde.co/api/payments/webhook
   ```
   Subscribe to:
   - `payment.capture`
   - `payment.failure`
   - `payment.expiry` / `payment_request.expiry`
   - `refund.succeeded` / `refund.failed`
4. **Test-key verification first:** Set the corporate account's `XENDIT_SECRET_KEY="xnd_development_..."` and `XENDIT_CALLBACK_TOKEN` in Netlify, then redeploy so `src/lib/env.ts` reloads. Create a test checkout, pay via the Xendit simulator, and verify the order transitions to `PAID` and the receipt queues in `EmailLog`.
5. **Cut over to live keys:** Replace `XENDIT_SECRET_KEY` with the corporate `xnd_production_...` key and redeploy.
6. **Confirm channel limits:** Verify `MAX_QRIS_AMOUNT_IDR` (`10000000` in `src/lib/payment-methods.ts`) and active `VIRTUAL_ACCOUNT_BANKS` match `GET /payment_channels` on the corporate account.

---

## 4. Email / SMTP Cutover

`syde.co` mail is hosted by **Namecheap Private Email** (`MX`: `mx1.privateemail.com`, `mx2.privateemail.com`; `SPF`: `v=spf1 include:spf.privateemail.com ~all`), **not** Google (`CONTACT_FORM_SETUP.md`).

1. Configure:
   ```env
   SMTP_HOST="mail.privateemail.com"
   SMTP_PORT="465"
   SMTP_USER="info@syde.co"
   SMTP_PASS="<namecheap-mailbox-password>"
   ```
   Do **not** use `smtp.gmail.com` or a Google App Password (causes `535-5.7.8 Username and Password not accepted`).
2. Confirm with the Namecheap account administrator that SMTP access is enabled for `info@syde.co` and confirm who monitors the `info@syde.co` inbox (the contact form routes to `info@syde.co` in `src/app/api/contact/route.ts`).
3. Verify credentials live before flushing queued mail (note `POST /api/contact` requires a matching `sydeco_csrf` cookie + `csrfToken` from `GET /api/contact`):
   ```bash
   CSRF_COOKIE_JAR="$(mktemp)"
   CSRF_TOKEN="$(curl -fsS -c "$CSRF_COOKIE_JAR" https://www.syde.co/api/contact | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8')); console.log(d.csrfToken)")"
   curl -fsS -b "$CSRF_COOKIE_JAR" -X POST https://www.syde.co/api/contact \
     -H "Content-Type: application/json" \
     -d "{\"name\":\"SMTP check\",\"email\":\"ops@syde.co\",\"subject\":\"SMTP check\",\"message\":\"Production credential test.\",\"csrfToken\":\"$CSRF_TOKEN\"}"
   rm -f "$CSRF_COOKIE_JAR"
   ```
   A `200` confirms authentication (`403` means missing/invalid CSRF token; `500` with `535-5.7.8` indicates a wrong password or host).
4. **Only after SMTP credentials are active and verified**, flush any `PENDING` receipt/refund rows queued in `EmailLog` (rows stop retrying after 5 failed attempts):
   ```bash
   curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://www.syde.co/api/cron/retry-emails
   ```

---

## 5. Google OAuth Production Callback URI

1. In Google Cloud Console → *APIs & Services → Credentials → OAuth 2.0 Client ID*:
   - Add Authorized redirect URI: `https://www.syde.co/api/auth/callback/google`
   - Ensure the OAuth consent screen is published for production users.
2. Confirm `AUTH_URL="https://www.syde.co"` and `AUTH_TRUST_HOST="true"` are set in Netlify production env.

---

## 6. Cron Scheduling

Four cron endpoints are defined in `vercel.json`:

| Endpoint | Schedule | Purpose |
| --- | --- | --- |
| `/api/cron/retry-emails` | `*/5 * * * *` | Retries queued receipt and refund emails in `EmailLog` |
| `/api/cron/expire-orders` | `*/5 * * * *` | Expires overdue `PENDING` orders and `INCOMPLETE` subscriptions |
| `/api/cron/reconcile-orders` | `*/5 * * * *` | Reconciles pending payments against Xendit |
| `/api/cron/prune-webhooks` | `30 3 * * *` | Prunes processed webhook event records daily at 03:30 UTC |

Choose **one** scheduler:

### Option A: Netlify Scheduled Functions / Upstash QStash — Recommended for Netlify
Netlify (`sydeco-profile`) ignores `vercel.json` crons. Configure either:
- **Netlify Scheduled Functions** (`@netlify/functions` `schedule('*/5 * * * *', ...)` and `schedule('30 3 * * *', ...)`) invoking the four `https://www.syde.co/api/cron/<endpoint>` routes with `Authorization: Bearer $CRON_SECRET`, or
- **Upstash QStash** schedules calling `https://www.syde.co/api/cron/{retry-emails,expire-orders,reconcile-orders}` every 5 minutes (`*/5 * * * *`) and `/api/cron/prune-webhooks` daily (`30 3 * * *`) with the `Authorization: Bearer $CRON_SECRET` header.

### Option B: Self-Hosted Crontab (`scripts/cron-runner.sh`)
Use `scripts/cron-runner.sh` (sources `ENV_FILE`, validates `CRON_SECRET`, calls `${APP_BASE_URL:-http://127.0.0.1:3000}/api/cron/<endpoint>` with `--max-time 120`, and rotates `LOG_FILE` above 1 MB):

```cron
*/5 * * * * ENV_FILE=/etc/sydeco/prod.env APP_BASE_URL=http://127.0.0.1:3000 LOG_FILE=/var/log/sydeco/retry-emails.log /opt/sydeco/scripts/cron-runner.sh retry-emails
*/5 * * * * ENV_FILE=/etc/sydeco/prod.env APP_BASE_URL=http://127.0.0.1:3000 LOG_FILE=/var/log/sydeco/expire-orders.log /opt/sydeco/scripts/cron-runner.sh expire-orders
*/5 * * * * ENV_FILE=/etc/sydeco/prod.env APP_BASE_URL=http://127.0.0.1:3000 LOG_FILE=/var/log/sydeco/reconcile-orders.log /opt/sydeco/scripts/cron-runner.sh reconcile-orders
30 3 * * *  ENV_FILE=/etc/sydeco/prod.env APP_BASE_URL=http://127.0.0.1:3000 LOG_FILE=/var/log/sydeco/prune-webhooks.log /opt/sydeco/scripts/cron-runner.sh prune-webhooks
```

### Option C: Manual GitHub Actions Trigger (`.github/workflows/prod-cron.yml`)
`.github/workflows/prod-cron.yml` has **no `schedule:` trigger** (manual `workflow_dispatch` only) so this private repository consumes 0 GitHub Actions minutes on idle polling. To trigger endpoints manually for ad-hoc ops or post-cutover verification:

1. Set GitHub repository secrets in **Settings → Secrets and variables → Actions**:
   - `PROD_APP_URL="https://www.syde.co"`
   - `PROD_CRON_SECRET` matching Netlify's `CRON_SECRET`
2. Trigger `workflow_dispatch` (`endpoint: all` or a single endpoint) in GitHub Actions and confirm the run logs `status=200` for all four endpoints.

### Option D: Vercel Cron (if deploying on Vercel)
Deploy with `vercel.json` and set `CRON_SECRET` in Vercel Project Environment Variables. Vercel automatically sends `Authorization: Bearer $CRON_SECRET`.

---

## 7. Reverse Proxy / Nginx Notes

When self-hosting behind nginx in front of `next start` (e.g., `127.0.0.1:3000`):

- **`proxy_redirect`:** Required because `next-intl` middleware constructs redirects using Next.js's internal `localhost:3000` origin:
  ```nginx
  proxy_redirect http://localhost:3000/ https://$host/;
  proxy_redirect http://127.0.0.1:3000/ https://$host/;
  ```
- **Forwarding headers:** Pass `Host`, `X-Real-IP`, `X-Forwarded-For`, and `X-Forwarded-Proto $scheme` so `AUTH_TRUST_HOST="true"` resolves callback URLs to `https://<prod-domain>`.
- **SSE (`X-Accel-Buffering: no`):** Disable proxy buffering on SSE/order-status streams so real-time payment updates are not buffered:
  ```nginx
  proxy_buffering off;
  add_header X-Accel-Buffering no;
  ```
- **TLS + HSTS:** Terminate TLS 1.2/1.3 at nginx and set `ENABLE_HSTS="true"` in app env.
- **Indexing (`X-Robots-Tag`):** Stage sends `X-Robots-Tag: noindex`. Ensure the production nginx server block **removes** any `X-Robots-Tag: noindex` header before go-live.

---

## 8. Verification & Rollback Checklist

### Post-Cutover Verification
Run the automated cutover verification script (pass `CRON_SECRET` and `REQUIRE_READY=1` to also verify `/api/health?deep=1` DB readiness and seeded plans):
```bash
REQUIRE_READY=1 CRON_SECRET="$CRON_SECRET" bash scripts/verify-prod-cutover.sh https://www.syde.co
```

Checklist:
- [ ] `scripts/verify-prod-cutover.sh https://www.syde.co` passes all checks (`GET /en` `200`, `Strict-Transport-Security` present, `X-Robots-Tag: noindex` absent, `/robots.txt`, `/en/products/archangel` IDR pricing, `/en/cart`, `/en/login`, `/en/orders`, `/api/auth/session`).
- [ ] `GET https://www.syde.co/api/health` returns `200` with `{ "ready": true, "status": "ok" }` (minimal public payload without diagnostics).
- [ ] `GET https://www.syde.co/api/health?deep=1` (with `Authorization: Bearer $CRON_SECRET`) returns `200` with `envConfigured: true`, `xenditMode: "live"` (after live flip), `redisConfigured: true`, `db: "ok"`, and `activePlans >= 18` matching `src/data/commerce-plans.ts`.
- [ ] Google OAuth login completes via `https://www.syde.co/api/auth/callback/google`.
- [ ] `POST https://www.syde.co/api/contact` returns `200` and delivers mail to `info@syde.co`.
- [ ] All 4 cron endpoints return `401` without `CRON_SECRET` and `200` with `Authorization: Bearer $CRON_SECRET`.
- [ ] Checkout flow verified: QRIS offered only for orders `<= Rp10.000.000`, Virtual Account offered for all totals, webhook transitions order to `PAID`, and receipt email sends via `EmailLog`.

### Rollback Plan
1. **Application release rollback:** On Netlify (`sydeco-profile`), restore the previous production deploy from Netlify *Deploys*; if self-hosting, keep the previous build directory/artifact on disk (as modeled in `scripts/deploy-stage.sh` with `sydeco-stage.prev`), swap back, restart the app service, and verify `/en` returns `200`.
2. **Configuration rollback:** Restore the prior known-good env vars in Netlify (or env file) and redeploy/restart so `src/lib/env.ts` reloads. Never leave mismatched `XENDIT_SECRET_KEY` / `XENDIT_CALLBACK_TOKEN` pairs across accounts.
3. **Database rollback:** Avoid ad-hoc destructive schema edits in production; if a migration must be reverted, restore from the pre-cutover PostgreSQL snapshot taken in Section 2.

---

## 9. Post-Merge GitHub Cleanup

After PR #25 merges to `main`, close the superseded PRs and resolved issues:
```bash
for pr in 15 18 23 24; do
  gh pr close "$pr" --comment "Superseded by PR #25."
done

for issue in 19 21 22; do
  gh issue close "$issue" --comment "Resolved in PR #25."
done
```
