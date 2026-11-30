# Xendit QRIS Setup

How the checkout takes payment, and what to configure before a real QR code can be
generated. The code is complete; only credentials and the webhook registration are
missing.

## How the flow works

1. A customer adds products to the cart (`/[locale]/cart`). The cart stores only
   `productSlug`, `planCode` and `quantity` — never a price.
2. `POST /api/checkout` re-resolves every line from the `ProductPlan` table, creates a
   `PENDING` `Order` with one `OrderItem` per line, and a `PENDING` `Payment`. **No
   provider call happens here**, so an abandoned cart never creates a Xendit charge.
3. The checkout page (`/[locale]/checkout/[orderId]`) shows the order summary and the
   available payment methods. QRIS is the only method today.
4. Choosing QRIS calls `POST /api/orders/[orderId]/payments`, which creates the Xendit
   payment request and returns the EMVCo QR payload. Repeating the call returns the same
   live QR (`reused: true`) instead of creating a second charge.
5. Xendit calls `POST /api/payments/webhook` when the QR is paid. The webhook marks the
   order `PAID`, activates one subscription and one entitlement per order item, and
   queues the receipt email.

## 1. Environment variables

Add these to `.env` (local) and to the hosting platform (production):

```env
XENDIT_SECRET_KEY="xnd_development_..."
XENDIT_CALLBACK_TOKEN="..."
```

| Variable | Where to find it |
| --- | --- |
| `XENDIT_SECRET_KEY` | Xendit Dashboard → Settings → Developers → API Keys. Test keys start with `xnd_development_`, live keys with `xnd_production_`. |
| `XENDIT_CALLBACK_TOKEN` | Xendit Dashboard → Settings → Developers → Webhooks → Verification token. |

Both are validated at startup by `src/lib/env-schema.ts`. The placeholder values in
`.env.example` are not real credentials: with them in place, QR creation fails with
`401` and the checkout page shows "QRIS tidak berhasil dibuat".

Use the **test** key first. Test-mode QR codes can be paid from the Xendit dashboard's
simulator, so the whole flow can be exercised without moving money.

## 2. Register the webhook

In Xendit Dashboard → Settings → Developers → Webhooks, add:

```
https://<your-domain>/api/payments/webhook
```

Subscribe to these events:

- `payment.capture` — the QR was paid
- `payment.failure` — the payment failed
- `payment.expiry` / `payment_request.expiry` — the QR lapsed
- `refund.succeeded` / `refund.failed` — an admin refund settled

The route rejects any request whose `x-callback-token` header does not match
`XENDIT_CALLBACK_TOKEN`, and returns `500` when the variable is empty, so an
unconfigured deployment cannot silently accept callbacks.

Locally, expose the dev server with a tunnel (for example `ngrok http 3000`) and
register the tunnel URL. Without a webhook the QR can still be created and scanned, but
the order never leaves `PENDING`.

## 3. Cron jobs

`vercel.json` schedules the jobs the payment flow depends on:

| Path | Schedule | Purpose |
| --- | --- | --- |
| `/api/cron/expire-orders` | every 5 min | expires orders and their `INCOMPLETE` subscriptions |
| `/api/cron/reconcile-orders` | every 5 min | re-checks pending payments against Xendit |
| `/api/cron/retry-emails` | every 5 min | retries queued receipts and refund notices |
| `/api/cron/prune-webhooks` | daily 03:30 | prunes processed webhook events |

They authenticate with `Authorization: Bearer $CRON_SECRET`. On a host other than
Vercel, call them from your own scheduler with that header.

## 4. What can be bought online

The checkout catalog is `commercePlans` in `src/data/commerce-plans.ts`. A product is
only purchasable when it has an entry there **and** a matching active `ProductPlan` row
in the database. Adding a plan to one without the other returns `404` at checkout.

Two deliberate exclusions:

- **All In One** is omitted because its Rp12.5m price is above the QRIS ceiling.
- **Riskipso** and the `mini-fw-ai-*` products are omitted because their commercial
  terms are not confirmed for online payment.

QRIS rejects a single transaction above **Rp10,000,000**. `MAX_QRIS_AMOUNT_IDR` enforces
this in the cart UI and again in `POST /api/checkout`, which returns `422` for a cart
above the ceiling. Raise the limit only if Xendit confirms a higher ceiling for the
account.

## 5. Refunds

Refunds are admin-only: `POST /api/admin/orders/[orderId]/refund` with
`{ "reason": "REQUESTED_BY_CUSTOMER" }`. The route requires the `ADMIN` or `FINANCE`
role, claims the order before calling Xendit, and revokes entitlements and cancels the
order's subscriptions when the refund settles. A refund whose result is unknown returns
`502 REFUND_RESULT_UNKNOWN` and must be reconciled in the Xendit dashboard before
retrying.

## Troubleshooting

| Symptom | Cause |
| --- | --- |
| `QRIS tidak berhasil dibuat` and `401` in the server log | `XENDIT_SECRET_KEY` is a placeholder or a live key was used against the test API |
| Webhook returns `401` | `XENDIT_CALLBACK_TOKEN` does not match the dashboard verification token |
| Webhook returns `500` | `XENDIT_CALLBACK_TOKEN` is empty |
| Order stays `PENDING` after payment | The webhook is not registered, or the tunnel URL changed |
| Checkout returns `404` | The plan is missing from `commercePlans` or from the `ProductPlan` table |
| Checkout returns `422` | The cart total is above the Rp10m QRIS ceiling |

## Security notes

- Never commit real Xendit keys. `.env` is git-ignored; `.env.example` holds placeholders.
- The webhook verifies the callback token before touching any order state, and every
  amount, currency and channel is compared against the stored payment before an order is
  marked paid.
- The QR amount is embedded in the EMVCo payload, so the payer cannot change it.
