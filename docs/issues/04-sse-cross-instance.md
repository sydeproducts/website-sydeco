# [Backend] SSE fan-out lintas instance (Redis Pub/Sub atau Postgres LISTEN/NOTIFY)

**Labels:** `nodesmesta`, `backend`, `priority:medium`, `realtime`

## Konteks

Status pembayaran dikirim ke browser lewat SSE:

- `src/app/api/orders/[orderId]/stream/route.ts` — endpoint SSE
- `src/lib/order-events.ts` — event bus
- `src/app/api/payments/webhook/route.ts` — publisher

Event bus saat ini **in-process**:

```ts
// src/lib/order-events.ts
const bus: OrderEventBus =
  globalForEvents.__orderEventBus ?? { listeners: new Map() };
```

### Masalahnya

Webhook Xendit dan koneksi SSE browser **belum tentu berada di instance yang sama**. Di Vercel/serverless/Kubernetes:

```
Instance A: browser buka SSE  ──► subscribeOrder()  (listener terdaftar di A)
Instance B: Xendit kirim webhook ──► publishOrderUpdate()  (tidak ada listener di B)
                                     ↓
                              event hilang, browser tidak dapat notifikasi
```

Saat ini **tidak ada bug data** — status tetap benar karena SSE punya fallback recheck DB tiap 10 detik (`DB_RECHECK_MS`). Tapi:

- User melihat status "menunggu" hingga 10 detik lebih lama
- Beban DB naik: 1 query per 10 detik per order yang sedang dibuka
- Tidak skalabel kalau banyak checkout bersamaan

## Tujuan

Push instan lintas instance, tanpa mengorbankan fallback DB yang sudah ada.

## Pilihan implementasi

### Opsi A — Redis Pub/Sub (rekomendasi)

Cocok kalau issue #03 (Redis) sudah dikerjakan.

```ts
// src/lib/order-events.ts
import { Redis } from '@upstash/redis';

const CHANNEL = 'order-updates';

export async function publishOrderUpdate(orderId: string, status: string) {
  // 1) lokal (instan untuk instance ini)
  localPublish(orderId, status);
  // 2) broadcast ke instance lain
  await redis.publish(CHANNEL, JSON.stringify({ orderId, status }));
}

// subscriber dibuat sekali saat startup (src/instrumentation.ts)
export async function startOrderSubscriber() {
  await redis.subscribe(CHANNEL, (message) => {
    const { orderId, status } = JSON.parse(message);
    localPublish(orderId, status);
  });
}
```

**Catatan Upstash:** Pub/Sub butuh koneksi persisten (TCP), sedangkan Upstash REST tidak mendukung subscribe. Kalau memakai Upstash, gunakan **Upstash QStash** atau beralih ke Redis TCP (`ioredis`) di runtime Node.js.

### Opsi B — Postgres LISTEN/NOTIFY

Tidak butuh infrastruktur baru — pakai database yang sudah ada.

```ts
// publisher
await prisma.$executeRaw`SELECT pg_notify('order_updates', ${JSON.stringify({ orderId, status })})`;

// subscriber (sekali saat startup)
const client = new Client({ connectionString: env.DATABASE_URL });
await client.connect();
await client.query('LISTEN order_updates');
client.on('notification', (msg) => {
  const { orderId, status } = JSON.parse(msg.payload!);
  localPublish(orderId, status);
});
```

**Kelebihan:** tanpa dependency baru, tanpa biaya tambahan.
**Kekurangan:** butuh koneksi persisten; di serverless (Vercel) koneksi tidak bertahan lama → **tidak cocok untuk Vercel**. Cocok untuk VPS/Kubernetes/Docker.

### Opsi C — Polling DB saja (tanpa perubahan)

Turunkan `DB_RECHECK_MS` dari 10 detik ke 2 detik. Sederhana, tapi menambah beban DB secara linear terhadap jumlah checkout aktif. **Hanya sebagai solusi sementara.**

## Yang harus dikerjakan

1. Pilih opsi (A untuk serverless, B untuk VPS/Kubernetes).
2. Refactor `src/lib/order-events.ts`:
   - Pertahankan `subscribeOrder()` dan `publishOrderUpdate()` sebagai API publik (jangan ubah signature — dipakai webhook & SSE).
   - Tambahkan `localPublish()` internal.
   - `publishOrderUpdate()` jadi async (broadcast).
3. Update pemanggil di `src/app/api/payments/webhook/route.ts` — tambahkan `await`.
4. Inisialisasi subscriber di `src/instrumentation.ts`.
5. Tambahkan graceful shutdown (`SIGTERM`) untuk menutup koneksi subscriber.
6. Pertahankan fallback recheck DB — jangan dihapus, ini jaring pengaman terakhir.

## Acceptance criteria

- [ ] Webhook di instance A → browser di instance B menerima event dalam < 1 detik
- [ ] Fallback recheck DB masih berjalan (uji dengan mematikan pub/sub)
- [ ] `publishOrderUpdate` / `subscribeOrder` signature tetap kompatibel
- [ ] Koneksi subscriber ditutup rapi saat shutdown (tidak ada koneksi menggantung)
- [ ] Tidak ada memory leak: listener dihapus saat SSE ditutup (sudah ada di `subscribeOrder` return function)
- [ ] Dokumentasi di `src/lib/order-events.ts` diperbarui

## Cara menguji multi-instance secara lokal

```powershell
# Terminal 1
$env:PORT=3000; npm.cmd run build; npm.cmd start

# Terminal 2
$env:PORT=3001; npm.cmd start

# Buka SSE di instance 1, kirim webhook ke instance 2
curl.exe -N http://localhost:3000/api/orders/SYD-xxx/stream
curl.exe -X POST http://localhost:3001/api/payments/webhook -H "x-callback-token: ..." -d "{...}"
```

## Referensi

- https://www.postgresql.org/docs/current/sql-notify.html
- https://upstash.com/docs/redis/features/pubsub
