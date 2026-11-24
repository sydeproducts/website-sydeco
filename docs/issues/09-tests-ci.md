# [Backend] Test otomatis + CI pipeline

**Labels:** `nodesmesta`, `backend`, `priority:high`, `testing`, `ci`

## Konteks

Project **tidak punya test sama sekali** dan **tidak punya CI**. Verifikasi:

```powershell
Get-ChildItem -Recurse -Include *.test.ts,*.spec.ts -Exclude node_modules   # → kosong
Test-Path .github\workflows                                                 # → False
```

Artinya setiap perubahan pada alur pembayaran — bagian paling sensitif dari aplikasi — **tidak punya jaring pengaman**. Bug pada webhook bisa menyebabkan:
- User membayar tapi order tidak jadi `PAID`
- Email struk terkirim dua kali
- Order ditandai `PAID` padahal amount tidak cocok

## Tujuan

Test otomatis untuk logika kritis + CI yang menjalankan test, typecheck, dan lint pada setiap PR.

## Yang harus dikerjakan

### 1. Setup Vitest

```powershell
npm.cmd install -D vitest @vitejs/plugin-react vite-tsconfig-paths
npm.cmd install -D @testing-library/react @testing-library/jest-dom jsdom
```

`vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
    setupFiles: ['./vitest.setup.ts'],
  },
});
```

Script `package.json`:

```json
"test": "vitest run",
"test:watch": "vitest",
"test:coverage": "vitest run --coverage"
```

### 2. Test yang wajib ada

#### a. `src/lib/xendit.test.ts`

| Test | Ekspektasi |
|---|---|
| `extractQrString` dengan `actions[]` berisi `QR_STRING` | mengembalikan nilai QR |
| `extractQrString` fallback ke `channel_properties.qr_string` | mengembalikan nilai QR |
| `extractQrString` tanpa QR sama sekali | `null` |
| `extractExpiresAt` dengan tanggal valid | `Date` yang benar |
| `extractExpiresAt` dengan string rusak | `null` |
| `createQrisPaymentRequest` tanpa `XENDIT_SECRET_KEY` | throw error jelas |
| `createQrisPaymentRequest` saat Xendit 4xx | throw dengan status code |

#### b. `src/lib/order-events.test.ts`

| Test | Ekspektasi |
|---|---|
| `subscribeOrder` lalu `publishOrderUpdate` | listener dipanggil dengan status |
| Dua listener untuk order yang sama | keduanya dipanggil |
| Listener untuk order berbeda | tidak dipanggil |
| Unsubscribe lalu publish | listener tidak dipanggil |
| Listener throw error | listener lain tetap dipanggil |

#### c. `src/app/api/payments/webhook/route.test.ts` — **paling penting**

| Test | Ekspektasi |
|---|---|
| Tanpa header `x-callback-token` | 401 |
| Token salah | 401 |
| `XENDIT_CALLBACK_TOKEN` tidak di-set | 500 |
| Event duplikat (eventId sama) | 200, tidak ada update kedua |
| `payment.capture` + `SUCCEEDED` + amount cocok | order jadi `PAID`, `paidAt` terisi |
| `payment.capture` + amount **tidak** cocok | 400, order tetap `PENDING` |
| Order sudah `PAID` | 200, email **tidak** dikirim ulang |
| `status = EXPIRED` | order jadi `EXPIRED` |
| `status = FAILED` | order jadi `FAILED` |
| `reference_id` tidak dikenal | 200 (jangan bikin Xendit retry) |
| Email gagal kirim | webhook tetap 200, order tetap `PAID` |

#### d. `src/app/api/checkout/route.test.ts`

| Test | Ekspektasi |
|---|---|
| Tanpa session | 401 + `code: AUTH_REQUIRED` |
| Body tanpa `productSlug` | 400 |
| `productSlug` produk tidak aktif | 404 |
| `productSlug` produk `priceIdr = 0` | 404 |
| Body berisi `amount` (percobaan manipulasi) | **diabaikan**, harga dari DB |
| Rate limit terlampaui | 429 + header `Retry-After` |
| Xendit error | order jadi `FAILED`, respons 502 |

#### e. `src/lib/mailer.test.ts`

| Test | Ekspektasi |
|---|---|
| `formatRupiah(4700000)` | `"Rp 4.700.000"` |
| `escapeHtml` dengan `<script>` | ter-escape |
| `sendPaymentReceipt` sukses | `EmailLog.status = SENT` |
| `sendPaymentReceipt` gagal | `EmailLog.status = FAILED`, error tercatat |

### 3. Setup database test

Gunakan PostgreSQL terpisah (bukan production). Opsi:
- **Testcontainers** — container Postgres per test run (paling bersih)
- **Database khusus** — `DATABASE_URL_TEST` di `.env.test`

`vitest.setup.ts`:

```ts
import { beforeAll, afterAll, beforeEach } from 'vitest';
import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';

process.env.DATABASE_URL = process.env.DATABASE_URL_TEST;

beforeAll(() => {
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
});

beforeEach(async () => {
  // bersihkan tabel antar test
  const prisma = new PrismaClient();
  await prisma.webhookEvent.deleteMany();
  await prisma.emailLog.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.session.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
});
```

### 4. Mock Xendit & SMTP

Jangan pernah memanggil API nyata di test. Gunakan `vi.mock`:

```ts
vi.mock('@/lib/xendit', () => ({
  createQrisPaymentRequest: vi.fn().mockResolvedValue({
    payment_request_id: 'pr_test_123',
    actions: [{ descriptor: 'QR_STRING', value: '00020101021226...' }],
    channel_properties: { expires_at: '2026-11-24T10:00:00Z' },
  }),
  extractQrString: vi.fn().mockReturnValue('00020101021226...'),
  extractExpiresAt: vi.fn().mockReturnValue(new Date('2026-11-24T10:00:00Z')),
}));

vi.mock('@/lib/mailer', () => ({
  sendPaymentReceipt: vi.fn().mockResolvedValue(undefined),
}));
```

### 5. CI pipeline

`.github/workflows/ci.yml`:

```yaml
name: CI

on:
  pull_request:
    branches: [main, ui]
  push:
    branches: [main, ui]

jobs:
  quality:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:16
        env:
          POSTGRES_PASSWORD: postgres
          POSTGRES_DB: sydeco_test
        ports: ['5432:5432']
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    env:
      DATABASE_URL: postgresql://postgres:postgres@localhost:5432/sydeco_test
      AUTH_SECRET: test-secret-at-least-32-characters-long
      AUTH_GOOGLE_ID: test-id
      AUTH_GOOGLE_SECRET: test-secret
      XENDIT_SECRET_KEY: xnd_development_test
      XENDIT_CALLBACK_TOKEN: test-callback-token-16chars
      SMTP_HOST: localhost
      SMTP_PORT: '1025'
      SMTP_USER: test@example.com
      SMTP_PASS: test

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - run: npm ci
      - run: npx prisma migrate deploy
      - run: npx tsc --noEmit
      - run: npm run lint
      - run: npm run test
      - run: npm run build
```

### 6. Coverage minimum

Tambahkan di `vitest.config.ts`:

```ts
coverage: {
  provider: 'v8',
  thresholds: {
    lines: 60,
    functions: 60,
    branches: 50,
  },
  include: ['src/lib/**', 'src/app/api/**'],
}
```

Naikkan threshold bertahap setelah coverage membaik.

## Acceptance criteria

- [ ] `npm test` jalan dan semua test lulus
- [ ] Minimal 25 test case mencakup 5 file di atas
- [ ] Webhook punya test untuk semua cabang status
- [ ] Test tidak memanggil API Xendit atau SMTP nyata
- [ ] CI jalan di setiap PR ke `main` dan `ui`
- [ ] CI gagal kalau `tsc`, `lint`, `test`, atau `build` gagal
- [ ] Coverage minimal 60% untuk `src/lib` dan `src/app/api`
- [ ] `README.md` menjelaskan cara menjalankan test

## Catatan

- Test webhook adalah yang **paling penting** — itu satu-satunya jalur yang mengubah uang menjadi status `PAID`.
- Jangan test implementasi internal; test perilaku (input → output).
- Untuk test SSE, gunakan `ReadableStream` reader dan assert frame yang diterima.

## Referensi

- https://vitest.dev/
- https://github.com/testcontainers/testcontainers-node
- https://docs.github.com/en/actions/using-containerized-services
