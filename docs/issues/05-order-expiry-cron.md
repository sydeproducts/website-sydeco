# [Backend] Cron job untuk expire order PENDING yang kedaluwarsa

**Labels:** `nodesmesta`, `backend`, `priority:high`, `payments`

## Konteks

Order dibuat dengan `status = PENDING` dan `expiresAt` dari Xendit (default 15 menit). Tapi **tidak ada apa pun yang mengubah status ke `EXPIRED`** kalau user tidak membayar.

Verifikasi:

```powershell
Select-String -Path src\**\*.ts -Pattern "EXPIRED"
# → hanya di webhook (saat Xendit mengirim event) dan di UI
```

### Masalahnya

1. **Order menggantung selamanya** di `PENDING` kalau Xendit tidak mengirim event `EXPIRED` (webhook bisa gagal, URL salah, atau event tidak dikonfigurasi di dashboard).
2. **Halaman `/orders` menampilkan "Continue payment"** untuk order yang QR-nya sudah mati → user klik, masuk ke halaman checkout, QR tidak bisa dipakai.
3. **Data kotor** — laporan penjualan jadi tidak akurat.
4. **`expiresAt` hanya dipakai di UI** (`checkout-client.tsx` countdown), tidak pernah dipakai untuk mengubah state di server.

## Tujuan

Order yang melewati `expiresAt` otomatis menjadi `EXPIRED`, tanpa bergantung pada webhook.

## Yang harus dikerjakan

### 1. Buat endpoint cron

`src/app/api/cron/expire-orders/route.ts`:

```ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { publishOrderUpdate } from '@/lib/order-events';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  // Wajib: cron secret, jangan biarkan endpoint ini publik
  const auth = request.headers.get('authorization');
  if (auth !== `Bearer ${env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();

  const stale = await prisma.order.findMany({
    where: {
      status: 'PENDING',
      expiresAt: { lt: now },
    },
    select: { id: true, orderId: true },
    take: 500, // batasi per run
  });

  if (stale.length === 0) {
    return NextResponse.json({ expired: 0 });
  }

  await prisma.order.updateMany({
    where: { id: { in: stale.map((o) => o.id) } },
    data: { status: 'EXPIRED' },
  });

  for (const order of stale) {
    publishOrderUpdate(order.orderId, 'EXPIRED');
  }

  console.log(`[cron] expired ${stale.length} order`);
  return NextResponse.json({ expired: stale.length });
}
```

### 2. Tambahkan `CRON_SECRET`

`.env.example`:

```env
# Generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
CRON_SECRET="xxxx"
```

Tambahkan ke schema `src/lib/env.ts` (issue #02) sebagai `z.string().min(32)`.

### 3. Jadwalkan

**Opsi A — Vercel Cron** (`vercel.json`):

```json
{
  "crons": [
    {
      "path": "/api/cron/expire-orders",
      "schedule": "*/5 * * * *"
    }
  ]
}
```

Vercel Cron mengirim `Authorization: Bearer $CRON_SECRET` otomatis kalau env `CRON_SECRET` di-set.

**Opsi B — GitHub Actions** (`.github/workflows/cron.yml`):

```yaml
name: Expire stale orders
on:
  schedule:
    - cron: '*/5 * * * *'
  workflow_dispatch:

jobs:
  expire:
    runs-on: ubuntu-latest
    steps:
      - name: Call cron endpoint
        run: |
          curl -fsS -X GET "${{ secrets.APP_URL }}/api/cron/expire-orders" \
            -H "Authorization: Bearer ${{ secrets.CRON_SECRET }}"
```

**Opsi C — cron sistem** (VPS):

```
*/5 * * * * curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://syde.co/api/cron/expire-orders
```

### 4. Perbaiki UI `/orders`

Di `src/app/[locale]/orders/page.tsx`, tombol "Continue payment" hanya boleh muncul kalau:

```ts
order.status === 'PENDING' &&
order.expiresAt !== null &&
order.expiresAt > new Date()
```

Kalau `expiresAt` sudah lewat tapi status masih `PENDING` (cron belum jalan), tampilkan sebagai "Expired" — jangan biarkan user masuk ke QR mati.

### 5. Perbaiki halaman checkout

Di `src/app/[locale]/checkout/[orderId]/page.tsx`, tambahkan guard:

```ts
if (order.status === 'PENDING' && order.expiresAt && order.expiresAt < new Date()) {
  // tandai EXPIRED lalu redirect
  await prisma.order.update({ where: { id: order.id }, data: { status: 'EXPIRED' } });
  redirect(`/${locale}/orders`);
}
```

### 6. (Opsional) Batalkan payment request di Xendit

Kalau Xendit mendukung cancel/expire payment request, panggil API-nya saat cron menandai EXPIRED, supaya QR benar-benar mati di sisi gateway juga.

## Acceptance criteria

- [ ] `GET /api/cron/expire-orders` tanpa header → 401
- [ ] Dengan `Authorization: Bearer <CRON_SECRET>` → mengubah order `PENDING` yang `expiresAt < now` menjadi `EXPIRED`
- [ ] Order yang `expiresAt` masih di masa depan **tidak** tersentuh
- [ ] Order `PAID` **tidak** tersentuh
- [ ] SSE menerima event `EXPIRED` (browser langsung redirect)
- [ ] `/orders` tidak menampilkan "Continue payment" untuk order kedaluwarsa
- [ ] Cron terjadwal dan berjalan (cek log)
- [ ] `CRON_SECRET` terdokumentasi di `.env.example`

## Catatan

- Batasi `take: 500` per run supaya tidak timeout. Kalau ada lebih, jalankan berulang.
- Jangan hapus order — hanya ubah status. Data historis tetap penting.
- Pertimbangkan retensi: order `EXPIRED` lebih dari 90 hari bisa diarsipkan (lihat issue #08).

## Referensi

- https://vercel.com/docs/cron-jobs
- https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#schedule
