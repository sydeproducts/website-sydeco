# [Backend] Validasi environment variable saat startup

**Labels:** `nodesmesta`, `backend`, `priority:high`, `security`

## Konteks

Saat ini environment variable dibaca langsung dan tersebar di banyak file, tanpa validasi terpusat. Kalau ada yang kosong, aplikasi **tetap boot** dan baru gagal saat runtime — seringkali dengan pesan yang membingungkan.

Contoh masalah nyata yang sudah terjadi:

| Gejala | Penyebab sebenarnya |
|---|---|
| `UntrustedHost` | `AUTH_TRUST_HOST` tidak di-set |
| `Configuration` error di halaman login | `AUTH_SECRET` kosong |
| `AdapterError` | `DATABASE_URL` salah/kosong |
| Webhook selalu 500 | `XENDIT_CALLBACK_TOKEN` kosong |
| Email struk tidak terkirim, tanpa error jelas | `SMTP_USER` / `SMTP_PASS` kosong |

Lokasi pembacaan env saat ini:

| File | Variabel |
|---|---|
| `src/auth.ts` | `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` |
| `src/lib/prisma.ts` | `DATABASE_URL` (via Prisma) |
| `src/lib/xendit.ts` | `XENDIT_SECRET_KEY` |
| `src/app/api/payments/webhook/route.ts` | `XENDIT_CALLBACK_TOKEN` |
| `src/lib/mailer.ts` | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` |
| `src/lib/security.ts` | `SECURITY_ALERTS_ENABLED`, `SECURITY_ALERT_WEBHOOK` |

## Tujuan

Fail fast: aplikasi menolak boot (atau menolak request) dengan pesan jelas kalau env wajib tidak ada.

## Yang harus dikerjakan

### 1. Buat `src/lib/env.ts`

Gunakan **Zod** (tambah dependency: `npm.cmd install zod`).

```ts
import { z } from 'zod';

const serverSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),

  DATABASE_URL: z.string().url().startsWith('postgres'),

  AUTH_SECRET: z.string().min(32, 'AUTH_SECRET minimal 32 karakter'),
  AUTH_URL: z.string().url().optional(),
  AUTH_TRUST_HOST: z.string().optional(),
  AUTH_GOOGLE_ID: z.string().min(1),
  AUTH_GOOGLE_SECRET: z.string().min(1),

  XENDIT_SECRET_KEY: z.string().startsWith('xnd_'),
  XENDIT_CALLBACK_TOKEN: z.string().min(16),

  SMTP_HOST: z.string().min(1),
  SMTP_PORT: z.coerce.number().int().positive().default(465),
  SMTP_USER: z.string().email(),
  SMTP_PASS: z.string().min(1),

  SECURITY_ALERTS_ENABLED: z.enum(['true', 'false']).optional(),
  SECURITY_ALERT_WEBHOOK: z.string().url().optional(),
});

const parsed = serverSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  throw new Error(`Environment variable tidak valid:\n${issues}`);
}

export const env = parsed.data;
```

**Penting:** file ini hanya boleh di-import dari server code. Tambahkan `import 'server-only';` di baris pertama supaya tidak pernah ter-bundle ke client.

### 2. Ganti semua pembacaan `process.env` langsung

| File | Sebelum | Sesudah |
|---|---|---|
| `src/lib/xendit.ts` | `process.env.XENDIT_SECRET_KEY` | `env.XENDIT_SECRET_KEY` |
| `src/lib/mailer.ts` | `process.env.SMTP_*` | `env.SMTP_*` |
| `src/app/api/payments/webhook/route.ts` | `process.env.XENDIT_CALLBACK_TOKEN` | `env.XENDIT_CALLBACK_TOKEN` |
| `src/auth.ts` | `process.env.AUTH_GOOGLE_*` | `env.AUTH_GOOGLE_*` |

Hapus fallback default yang menyembunyikan kesalahan, misalnya di `mailer.ts`:

```ts
// SEBELUM — menyembunyikan miskonfigurasi
host: process.env.SMTP_HOST || 'smtp.gmail.com',
port: Number(process.env.SMTP_PORT || 465),

// SESUDAH — gagal jelas kalau tidak di-set
host: env.SMTP_HOST,
port: env.SMTP_PORT,
```

### 3. Pisahkan env client vs server

Kalau nanti ada env yang perlu diakses browser, buat schema terpisah dengan prefix `NEXT_PUBLIC_` dan validasi terpisah. **Jangan** pernah menaruh secret di schema client.

### 4. Update `.env.example`

Pastikan semua variabel di schema ada di `.env.example`, dengan komentar cara memperoleh nilainya.

### 5. Tambahkan pengecekan di CI

CI harus punya `.env.test` berisi nilai dummy yang valid terhadap schema, supaya build tidak gagal.

## Acceptance criteria

- [ ] `src/lib/env.ts` ada dengan `import 'server-only'`
- [ ] Boot dengan `.env` kosong → error jelas menyebut nama variabel yang hilang
- [ ] Boot dengan `.env` lengkap → sukses
- [ ] Tidak ada lagi `process.env.X` langsung di `src/lib/xendit.ts`, `src/lib/mailer.ts`, `src/auth.ts`, `src/app/api/payments/webhook/route.ts`
- [ ] `npx tsc --noEmit` bersih
- [ ] `npm run build` sukses
- [ ] `.env.example` sinkron dengan schema

## Catatan

- `AUTH_SECRET` minimal 32 karakter. Generate dengan:
  ```powershell
  node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
  ```
- `XENDIT_SECRET_KEY` selalu diawali `xnd_development_` (sandbox) atau `xnd_production_` (live).
- Jangan log nilai env. Kalau perlu debug, log nama variabel saja, bukan isinya.

## Referensi

- https://zod.dev/
- https://nextjs.org/docs/app/building-your-application/configuring/environment-variables
