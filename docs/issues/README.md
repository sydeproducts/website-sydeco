# Backend Issues — Auth & Payments

Dokumen ini berisi daftar pekerjaan backend yang **belum selesai** pada fitur login (Google OAuth) dan pembayaran (Xendit QRIS). Setiap file di folder ini adalah satu issue siap-paste ke GitHub.

**Label wajib di setiap issue:** `nodesmesta`, `backend`

**Branch acuan:** `ui` (sudah di-push ke `origin/ui`)

**Commit acuan:** `feat(auth+payments): Google OAuth login and Xendit QRIS checkout with event-driven status`

---

## Ringkasan

| # | Issue | Prioritas | Estimasi |
|---|---|---|---|
| 01 | [Prisma migrations untuk production](01-prisma-migrations.md) | 🔴 High | 2–3 jam |
| 02 | [Validasi environment variable saat startup](02-env-validation.md) | 🔴 High | 2 jam |
| 03 | [Rate limiting terdistribusi (Redis)](03-distributed-rate-limit.md) | 🔴 High | 3–4 jam |
| 04 | [SSE fan-out lintas instance](04-sse-cross-instance.md) | 🟠 Medium | 4–6 jam |
| 05 | [Cron expire order PENDING](05-order-expiry-cron.md) | 🔴 High | 2–3 jam |
| 06 | [Alur refund](06-refund-flow.md) | 🟠 Medium | 4–6 jam |
| 07 | [Retry email struk yang gagal](07-email-retry.md) | 🟠 Medium | 3 jam |
| 08 | [Hardening webhook + retensi data](08-webhook-hardening.md) | 🔴 High | 3 jam |
| 09 | [Test otomatis + CI pipeline](09-tests-ci.md) | 🔴 High | 6–8 jam |
| 10 | [Bersihkan dead code & kolom tak terpakai](10-cleanup-dead-code.md) | 🟢 Low | 1 jam |

**Total estimasi:** ~30–40 jam kerja.

---

## Cara pakai

1. Buka file issue yang ingin dikerjakan.
2. Copy seluruh isi file (mulai dari baris judul `# ...`).
3. Buat issue baru di GitHub → paste sebagai body.
4. Set label: `nodesmesta`, `backend`, plus label prioritas.
5. Assign ke tim backend.

## Konteks arsitektur (baca dulu)

```
Browser
  │
  ├─ POST /api/checkout ──────────► src/app/api/checkout/route.ts
  │                                   ├─ auth() → wajib login
  │                                   ├─ checkRateLimit() → in-memory Map
  │                                   ├─ prisma.product.findUnique() → harga dari DB
  │                                   ├─ prisma.order.create() → status PENDING
  │                                   └─ createQrisPaymentRequest() → Xendit v3
  │
  ├─ GET /api/orders/[orderId]/stream ─► SSE
  │                                   ├─ subscribeOrder() → in-process bus
  │                                   ├─ recheck DB tiap 10s
  │                                   └─ heartbeat 20s, cap 15 menit
  │
  └─ GET /api/orders/[orderId] ─────► polling fallback (5s)

Xendit
  └─ POST /api/payments/webhook ────► src/app/api/payments/webhook/route.ts
                                        ├─ verifikasi x-callback-token
                                        ├─ WebhookEvent idempotency
                                        ├─ cek amount
                                        ├─ update Order → PAID
                                        ├─ publishOrderUpdate() → SSE
                                        └─ sendPaymentReceipt() → nodemailer
```

**Stack:** Next.js 15.5.9 (App Router), React 19, TypeScript 5, Prisma 6.19.3, PostgreSQL, Auth.js v5 beta, Xendit Payments API v3, nodemailer 7.

**Catatan Windows:** `npm.ps1` diblokir execution policy → selalu pakai `npm.cmd` / `npx.cmd`. Path berisi `[locale]` / `[orderId]` dianggap wildcard oleh PowerShell → pakai `Remove-Item -LiteralPath`.
