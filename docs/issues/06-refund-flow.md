# [Backend] Implementasi alur refund

**Labels:** `nodesmesta`, `backend`, `priority:medium`, `payments`

## Konteks

Enum `OrderStatus` sudah punya nilai `REFUNDED`:

```prisma
enum OrderStatus {
  PENDING
  PAID
  EXPIRED
  FAILED
  REFUNDED
}
```

Tapi **tidak ada satu baris kode pun yang memakainya**. Verifikasi:

```powershell
Select-String -Path src\**\*.ts,src\**\*.tsx -Pattern "REFUNDED"
# → kosong
```

Artinya:
- Tidak ada endpoint refund
- Tidak ada UI refund
- Tidak ada integrasi Xendit Refund API
- Tidak ada email notifikasi refund
- Status `REFUNDED` hanya "menunggu" di enum

## Tujuan

Alur refund end-to-end: admin memicu → Xendit memproses → order jadi `REFUNDED` → user diberi tahu.

## Yang harus dikerjakan

### 1. Tambahkan field di schema

```prisma
model Order {
  // ... field yang sudah ada
  refundedAt     DateTime?
  refundAmount   Int?
  refundReason   String?   @db.Text
  refundRef      String?   // refund_id dari Xendit
}
```

Buat migration (lihat issue #01).

### 2. Buat client Xendit Refund

Tambahkan di `src/lib/xendit.ts`:

```ts
export interface CreateRefundInput {
  paymentRequestId: string;
  amount: number;
  reason: string;
  referenceId: string;
}

export async function createRefund(input: CreateRefundInput) {
  const res = await fetch(`${BASE_URL}/refunds`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: authHeader(),
      'api-version': API_VERSION,
      'Idempotency-key': `refund-${input.referenceId}`,
    },
    body: JSON.stringify({
      payment_request_id: input.paymentRequestId,
      amount: input.amount,
      reason: input.reason === 'OTHER' ? 'OTHERS' : input.reason,
      reference_id: input.referenceId,
    }),
    cache: 'no-store',
  });

  if (!res.ok) {
    throw new Error(`Xendit refund failed (${res.status}): ${await res.text()}`);
  }
  return res.json();
}
```

**Verifikasi dulu** endpoint & payload yang benar di dokumentasi Xendit — nama field bisa berbeda antar versi API.

### 3. Buat endpoint admin

`src/app/api/admin/orders/[orderId]/refund/route.ts`:

```ts
export async function POST(request, { params }) {
  // 1) Wajib admin — lihat langkah 4
  const session = await auth();
  if (!session?.user?.isAdmin) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { orderId } = await params;
  const body = await request.json();
  const reason = typeof body.reason === 'string' ? body.reason.slice(0, 500) : '';

  const order = await prisma.order.findUnique({ where: { orderId } });
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // 2) Hanya order PAID yang bisa direfund
  if (order.status !== 'PAID') {
    return NextResponse.json(
      { error: `Order berstatus ${order.status} tidak bisa direfund` },
      { status: 409 }
    );
  }

  // 3) Cegah refund ganda
  if (order.refundedAt) {
    return NextResponse.json({ error: 'Order sudah direfund' }, { status: 409 });
  }

  // 4) Panggil Xendit
  const refund = await createRefund({
    paymentRequestId: order.gatewayRef!,
    amount: order.amount,
    reason,
    referenceId: order.orderId,
  });

  // 5) Update DB
  await prisma.order.update({
    where: { id: order.id },
    data: {
      status: 'REFUNDED',
      refundedAt: new Date(),
      refundAmount: order.amount,
      refundReason: reason,
      refundRef: refund.id,
    },
  });

  // 6) Beri tahu user
  await sendRefundNotice({ to: order.user.email, ... });

  return NextResponse.json({ ok: true, refundId: refund.id });
}
```

### 4. Tambahkan flag admin

Tambahkan di model `User`:

```prisma
model User {
  // ...
  isAdmin Boolean @default(false)
}
```

Cara menetapkan admin: lewat `prisma studio` atau seed. **Jangan** lewat UI publik.

Alternatif lebih aman: pakai env `ADMIN_EMAILS` (comma-separated) dan cek `session.user.email` terhadap daftar itu — tidak perlu migration.

### 5. Buat email refund

Tambahkan `sendRefundNotice()` di `src/lib/mailer.ts`, mengikuti pola `sendPaymentReceipt()`:
- Log ke `EmailLog` dengan `status` SENT/FAILED
- Isi: order ID, produk, jumlah refund, alasan, estimasi waktu dana kembali

### 6. Tangani webhook refund

Xendit mengirim event refund. Tambahkan di `src/app/api/payments/webhook/route.ts`:

```ts
if (event.startsWith('refund.')) {
  const refundStatus = data.status;
  if (refundStatus === 'SUCCEEDED') {
    // konfirmasi final
  } else if (refundStatus === 'FAILED') {
    // rollback status ke PAID, catat error
  }
  return NextResponse.json({ ok: true });
}
```

**Penting:** refund di Xendit bersifat **asynchronous**. Respons `POST /refunds` hanya berarti "diterima", bukan "selesai". Status final datang lewat webhook.

### 7. Tampilkan di UI

- `/orders` — badge `REFUNDED` dengan warna berbeda (sudah ada `STATUS_STYLES`, tambahkan entry)
- Halaman detail order — tampilkan `refundedAt`, `refundAmount`, `refundReason`

## Acceptance criteria

- [ ] Field refund ada di schema + migration
- [ ] `POST /api/admin/orders/[orderId]/refund` menolak non-admin (403)
- [ ] Menolak order yang bukan `PAID` (409)
- [ ] Menolak refund ganda (409)
- [ ] Refund sukses → order jadi `REFUNDED`, `refundedAt` terisi
- [ ] Email refund terkirim dan tercatat di `EmailLog`
- [ ] Webhook refund `FAILED` mengembalikan status ke `PAID`
- [ ] `/orders` menampilkan badge `REFUNDED`
- [ ] Idempotency key dipakai supaya klik ganda tidak membuat 2 refund

## Catatan

- Refund parsial: `refundAmount` bisa < `order.amount`. Pastikan validasi `refundAmount <= order.amount`.
- Jangan pernah refund berdasarkan `orderId` dari input user tanpa cek kepemilikan.
- Simpan `refundRef` untuk rekonsiliasi dengan dashboard Xendit.

## Referensi

- https://docs.xendit.co/apidocs/create-refund
- https://docs.xendit.co/apidocs/refund-webhook-notification
