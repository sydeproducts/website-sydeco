# [Backend] Hardening webhook & retensi data

**Labels:** `nodesmesta`, `backend`, `priority:high`, `security`, `payments`

## Konteks

Webhook Xendit di `src/app/api/payments/webhook/route.ts` sudah cukup baik:

✅ Verifikasi `x-callback-token`
✅ Idempotency via `WebhookEvent.eventId` (unique)
✅ Cek amount sebelum menandai PAID
✅ Email gagal tidak menggagalkan webhook
✅ Return 2xx cepat

Tapi ada beberapa celah yang perlu ditutup sebelum production.

## Celah yang ditemukan

### 1. Perbandingan token tidak constant-time

```ts
// baris 46
if (!receivedToken || receivedToken !== expectedToken) {
```

`!==` pada string berhenti di karakter pertama yang berbeda → **timing attack** (walaupun praktis sulit, ini praktik buruk untuk secret).

### 2. `WebhookEvent` tidak pernah dibersihkan

Tabel `WebhookEvent` menyimpan **seluruh payload** setiap event, selamanya. Xendit mengirim banyak event (termasuk yang tidak relevan). Tabel akan tumbuh tanpa batas.

### 3. Tidak ada validasi `currency`

Webhook menerima `data.currency` tapi tidak pernah memeriksanya. Kalau ada bug di sisi kita yang membuat order dalam USD, amount check bisa lolos secara tidak sengaja.

### 4. Tidak ada validasi `channel_code`

Tidak dicek bahwa pembayaran benar-benar lewat QRIS.

### 5. Tidak ada alert saat amount mismatch

Amount mismatch hanya di-log. Ini indikasi serius (kemungkinan percobaan fraud atau bug) dan harus memicu alert.

### 6. Tidak ada rekonsiliasi

Kalau webhook benar-benar tidak pernah datang (URL salah, downtime panjang), order tetap `PENDING` selamanya meski user sudah bayar. Tidak ada mekanisme yang menanyakan langsung ke Xendit.

### 7. `qrUrl` tidak terpakai

Kolom `qrUrl` di `Order` selalu di-set `null` (Xendit mengembalikan `qr_string`, bukan URL). Kolom mati.

## Yang harus dikerjakan

### 1. Constant-time comparison

```ts
import { timingSafeEqual } from 'crypto';

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

if (!receivedToken || !safeEqual(receivedToken, expectedToken)) {
  return NextResponse.json({ error: 'Invalid callback token' }, { status: 401 });
}
```

### 2. Validasi currency & channel

```ts
if (data.currency && data.currency !== 'IDR') {
  console.error('[webhook] unexpected currency', { orderId, currency: data.currency });
  return NextResponse.json({ error: 'Currency mismatch' }, { status: 400 });
}

if (data.channel_code && data.channel_code !== 'QRIS') {
  console.error('[webhook] unexpected channel', { orderId, channel: data.channel_code });
  return NextResponse.json({ error: 'Channel mismatch' }, { status: 400 });
}
```

### 3. Alert saat amount mismatch

```ts
if (Number(capturedAmount) !== order.amount) {
  await sendSecurityAlert({
    event: 'PAYMENT_AMOUNT_MISMATCH',
    severity: 'critical',
    message: `Order ${orderId}: diterima ${capturedAmount}, seharusnya ${order.amount}`,
  });
  return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 });
}
```

Gunakan `sendSecurityAlert` yang sudah ada di `src/lib/security.ts`.

### 4. Retensi `WebhookEvent`

Buat cron `src/app/api/cron/prune-webhooks/route.ts`:

```ts
const cutoff = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000); // 90 hari
const deleted = await prisma.webhookEvent.deleteMany({
  where: { createdAt: { lt: cutoff } },
});
```

**Penting:** jangan hapus event yang masih terkait order `PENDING` — idempotency bisa rusak. Filter:

```ts
where: {
  createdAt: { lt: cutoff },
  // hanya hapus kalau order terkait sudah final
}
```

Karena `WebhookEvent` tidak punya relasi ke `Order`, cara paling aman: simpan `orderId` di payload dan join, atau tambahkan kolom `orderId String?` + index.

### 5. Rekonsiliasi order menggantung

Cron `src/app/api/cron/reconcile-orders/route.ts`:

```ts
// Cari order PENDING yang lebih tua dari 30 menit
const stale = await prisma.order.findMany({
  where: {
    status: 'PENDING',
    createdAt: { lt: new Date(Date.now() - 30 * 60_000) },
    gatewayRef: { not: null },
  },
  take: 50,
});

for (const order of stale) {
  // Tanya langsung ke Xendit
  const status = await getPaymentRequestStatus(order.gatewayRef!);
  if (status === 'SUCCEEDED') {
    // tandai PAID + kirim struk (reuse logika webhook)
  } else if (status === 'EXPIRED' || status === 'FAILED') {
    // tandai sesuai status
  }
}
```

Tambahkan `getPaymentRequestStatus()` di `src/lib/xendit.ts`:

```ts
export async function getPaymentRequestStatus(paymentRequestId: string) {
  const res = await fetch(`${BASE_URL}/v3/payment_requests/${paymentRequestId}`, {
    headers: { Authorization: authHeader(), 'api-version': API_VERSION },
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Xendit get status failed (${res.status})`);
  return res.json();
}
```

**Refactor penting:** ekstrak logika "tandai PAID + kirim struk" dari webhook ke fungsi bersama (`src/lib/orders.ts` → `markOrderPaid(orderId, gatewayRef)`) supaya webhook dan rekonsiliasi memakai jalur yang sama. Ini mencegah duplikasi email.

### 6. Hapus kolom `qrUrl`

Setelah dipastikan tidak dipakai:

```prisma
model Order {
  // qrUrl String? @db.Text   ← hapus
}
```

Buat migration. Update `src/app/api/checkout/route.ts` (hapus `qrUrl: null`).

## Acceptance criteria

- [ ] Token dibandingkan dengan `timingSafeEqual`
- [ ] Webhook menolak `currency != IDR` (400)
- [ ] Webhook menolak `channel_code != QRIS` (400)
- [ ] Amount mismatch memicu security alert
- [ ] Cron prune menghapus `WebhookEvent` > 90 hari
- [ ] Cron rekonsiliasi menemukan order `PENDING` yang sebenarnya sudah dibayar dan menandainya `PAID`
- [ ] Rekonsiliasi **tidak** mengirim email ganda (cek `status = PAID` dulu)
- [ ] Kolom `qrUrl` dihapus dari schema + kode
- [ ] Semua cron dilindungi `CRON_SECRET`

## Catatan

- Rekonsiliasi adalah jaring pengaman terakhir. Jalankan tiap 15–30 menit.
- Jangan pernah menandai `PAID` hanya berdasarkan `reference_id` — selalu verifikasi amount dari respons Xendit.
- Simpan payload webhook minimal 90 hari untuk audit; setelah itu boleh dihapus.

## Referensi

- https://docs.xendit.co/apidocs/get-payment-request
- https://nodejs.org/api/crypto.html#cryptotimingsafeequala-b
