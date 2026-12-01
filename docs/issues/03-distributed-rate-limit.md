# [Backend] Aktifkan rate limiting terdistribusi (Redis)

**Labels:** `nodesmesta`, `backend`, `priority:high`, `security`

## Konteks

`src/lib/security.ts` **sudah punya** implementasi rate limiter terdistribusi, tapi **tidak pernah dipakai**. Verifikasi:

```powershell
Select-String -Path src\**\*.ts -Pattern "checkRateLimitDistributed|setRedisClient"
# → hanya definisi di security.ts, tidak ada pemanggil
```

Yang dipakai saat ini adalah `checkRateLimit()` — in-memory `Map`:

```ts
// src/lib/security.ts:484
const rateLimitStore = new Map<string, RateLimitEntry>();
```

### Masalahnya

In-memory `Map` **per proses**. Di production dengan lebih dari satu instance (Vercel serverless, Kubernetes, PM2 cluster, load balancer):

- Setiap instance punya counter sendiri → limit efektif = `maxRequests × jumlah_instance`
- Counter hilang setiap cold start / redeploy
- Attacker bisa mem-bypass dengan menembak instance berbeda

Endpoint yang Terdampak:

| Endpoint | Limit saat ini | Risiko |
|---|---|---|
| `POST /api/checkout` | 5 req/menit per IP | Spam pembuatan order + panggilan Xendit (biaya!) |
| `POST /api/contact` | (lihat `src/app/api/contact/route.ts`) | Spam email |
| `POST /api/auth/*` | tidak dibatasi | Brute force / abuse OAuth |

## Tujuan

Rate limit yang konsisten lintas instance, dengan fallback aman kalau Redis down.

## Yang harus dikerjakan

### 1. Pilih provider Redis

Rekomendasi (semua punya free tier):
- **Upstash Redis** — HTTP-based, paling cocok untuk serverless/Vercel
- **Redis Cloud** — TCP, cocok untuk VPS/Kubernetes

### 2. Install client

Untuk Upstash:

```powershell
npm.cmd install @upstash/redis
```

### 3. Buat `src/lib/redis.ts`

```ts
import 'server-only';
import { Redis } from '@upstash/redis';
import { setRedisClient } from '@/lib/security';
import { env } from '@/lib/env';

let initialized = false;

export function initRedis(): void {
  if (initialized) return;
  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
    console.warn('[redis] tidak dikonfigurasi — rate limit memakai in-memory');
    return;
  }

  const redis = new Redis({
    url: env.UPSTASH_REDIS_REST_URL,
    token: env.UPSTASH_REDIS_REST_TOKEN,
  });

  setRedisClient({
    incr: (key) => redis.incr(key),
    expire: (key, seconds) => redis.expire(key, seconds),
    ttl: (key) => redis.ttl(key),
  });

  initialized = true;
  console.log('[redis] rate limiting terdistribusi aktif');
}
```

Sesuaikan dengan interface `RedisClient` yang sudah ada di `src/lib/security.ts:982`.

### 4. Panggil inisialisasi sekali

Buat `src/instrumentation.ts` (didukung Next.js 15, dijalankan sekali saat server start):

```ts
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { initRedis } = await import('@/lib/redis');
    initRedis();
  }
}
```

### 5. Ganti pemanggilan di route

| File | Sebelum | Sesudah |
|---|---|---|
| `src/app/api/checkout/route.ts` | `checkRateLimit(...)` | `checkRateLimitDistributed(...)` |
| `src/app/api/contact/route.ts` | `checkRateLimit(...)` | `checkRateLimitDistributed(...)` |

### 6. Tambahkan limit untuk auth

Buat rate limit di `src/app/api/auth/[...nextauth]/route.ts` — bungkus handler:

```ts
const limited = async (req: NextRequest) => {
  const ip = getClientIP(req);
  const rl = await checkRateLimitDistributed(`auth:${ip}`, {
    windowMs: 60_000,
    maxRequests: 20,
  });
  if (!rl.success) {
    return new Response('Too many requests', {
      status: 429,
      headers: { 'Retry-After': Math.ceil((rl.resetTime - Date.now()) / 1000).toString() },
    });
  }
  return null;
};

export async function GET(req: NextRequest) {
  return (await limited(req)) ?? handlers.GET(req);
}
export async function POST(req: NextRequest) {
  return (await limited(req)) ?? handlers.POST(req);
}
```

### 7. Tambahkan env baru

Di `.env.example` dan `src/lib/env.ts`:

```env
UPSTASH_REDIS_REST_URL="https://xxxx.upstash.io"
UPSTASH_REDIS_REST_TOKEN="xxxx"
```

Keduanya **opsional** — kalau kosong, fallback ke in-memory dengan warning.

### 8. Pastikan fallback aman

`checkRateLimitDistributed` sudah punya `try/catch` yang fallback ke in-memory saat Redis error (`security.ts:1060`). Verifikasi perilaku ini dengan test: matikan Redis → endpoint tetap jalan, hanya limit-nya jadi per-instance.

## Acceptance criteria

- [ ] `src/lib/redis.ts` ada dan dipanggil dari `src/instrumentation.ts`
- [ ] `POST /api/checkout` memakai `checkRateLimitDistributed`
- [ ] `POST /api/contact` memakai `checkRateLimitDistributed`
- [ ] `/api/auth/*` punya rate limit
- [ ] Redis down → endpoint tetap 200/429 normal (tidak 500), ada log warning
- [ ] Redis up → counter konsisten lintas 2 instance (uji dengan 2 proses `npm start` di port berbeda)
- [ ] `UPSTASH_REDIS_REST_URL` / `TOKEN` terdokumentasi di `.env.example`
- [ ] `npx tsc --noEmit` bersih

## Catatan

- Key rate limit harus menyertakan prefix endpoint (`checkout:`, `contact:`, `auth:`) supaya tidak saling menimpa.
- `getClientIP()` di `security.ts:249` membaca `x-forwarded-for`. Pastikan reverse proxy (Vercel/Cloudflare/nginx) men-set header ini dengan benar, kalau tidak semua request terlihat dari IP yang sama.
- Jangan simpan PII di key Redis. Cukup IP + prefix.

## Referensi

- https://upstash.com/docs/redis/sdks/ts/getstarted
- https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation
