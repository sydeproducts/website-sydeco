# [Backend] Retry otomatis untuk email struk yang gagal

**Labels:** `nodesmesta`, `backend`, `priority:medium`, `email`

## Konteks

`src/lib/mailer.ts` sudah mencatat setiap percobaan kirim ke tabel `EmailLog`:

```prisma
model EmailLog {
  id      String   @id @default(cuid())
  orderId String
  to      String
  subject String
  status  String   // SENT | FAILED
  error   String?  @db.Text
  sentAt  DateTime @default(now())
}
```

Dan webhook sudah menangani kegagalan dengan benar — **tidak** menggagalkan webhook:

```ts
// src/app/api/payments/webhook/route.ts:160
try {
  await sendPaymentReceipt({ ... });
} catch (error) {
  // Payment is already recorded. Email failure must not fail the webhook,
  // otherwise Xendit retries and we would re-send.
  console.error('[webhook] receipt email failed:', error);
}
```

### Masalahnya

Kalau SMTP down / kredensial salah / rate limit Gmail tercapai, **struk tidak pernah terkirim ulang**. User sudah bayar tapi tidak menerima bukti pembayaran. `EmailLog` mencatat `FAILED`, tapi tidak ada yang membacanya.

## Tujuan

Email struk yang gagal dikirim ulang otomatis, dengan batas percobaan dan backoff.

## Yang harus dikerjakan

### 1. Tambahkan field retry di `EmailLog`

```prisma
model EmailLog {
  id         String   @id @default(cuid())
  orderId    String
  to         String
  subject    String
  status     String   // SENT | FAILED | PENDING
  error      String?  @db.Text
  attempts   Int      @default(1)
  nextRetryAt DateTime?
  sentAt     DateTime @default(now())

  order Order @relation(fields: [orderId], references: [orderId])

  @@index([status, nextRetryAt])
}
```

Buat migration (issue #01).

### 2. Refactor `sendPaymentReceipt`

Pisahkan "render" dari "kirim", supaya bisa retry tanpa membuat log baru:

```ts
export async function sendPaymentReceipt(input: PaymentReceiptInput): Promise<void> {
  const log = await prisma.emailLog.create({
    data: {
      orderId: input.orderId,
      to: input.to,
      subject: buildSubject(input),
      status: 'PENDING',
      attempts: 1,
    },
  });

  try {
    await transporter.sendMail({ ... });
    await prisma.emailLog.update({
      where: { id: log.id },
      data: { status: 'SENT', error: null, nextRetryAt: null },
    });
  } catch (error) {
    const attempts = log.attempts;
    const backoffMinutes = Math.min(2 ** attempts, 60); // 2, 4, 8, 16, 32, 60
    await prisma.emailLog.update({
      where: { id: log.id },
      data: {
        status: attempts >= 5 ? 'FAILED' : 'PENDING',
        error: error instanceof Error ? error.message : String(error),
        nextRetryAt: attempts >= 5 ? null : new Date(Date.now() + backoffMinutes * 60_000),
      },
    });
    throw error;
  }
}
```

### 3. Buat endpoint cron retry

`src/app/api/cron/retry-emails/route.ts`:

```ts
export async function GET(request: NextRequest) {
  if (request.headers.get('authorization') !== `Bearer ${env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const due = await prisma.emailLog.findMany({
    where: {
      status: 'PENDING',
      nextRetryAt: { lte: new Date() },
      attempts: { lt: 5 },
    },
    include: { order: { include: { user: true, product: true } } },
    take: 50,
  });

  let sent = 0;
  for (const log of due) {
    try {
      await transporter.sendMail({ ... });
      await prisma.emailLog.update({
        where: { id: log.id },
        data: { status: 'SENT', error: null, nextRetryAt: null },
      });
      sent++;
    } catch (error) {
      const attempts = log.attempts + 1;
      await prisma.emailLog.update({
        where: { id: log.id },
        data: {
          attempts,
          status: attempts >= 5 ? 'FAILED' : 'PENDING',
          error: error instanceof Error ? error.message : String(error),
          nextRetryAt: attempts >= 5 ? null : new Date(Date.now() + Math.min(2 ** attempts, 60) * 60_000),
        },
      });
    }
  }

  return NextResponse.json({ processed: due.length, sent });
}
```

Jadwalkan tiap 5 menit (lihat pola di issue #05).

### 4. Tambahkan alert untuk kegagalan permanen

Kalau `status = FAILED` dan `attempts >= 5`, kirim notifikasi ke admin (pakai `SECURITY_ALERT_WEBHOOK` yang sudah ada di `src/lib/security.ts`).

### 5. Endpoint admin untuk kirim ulang manual

`POST /api/admin/emails/[id]/resend` — reset `attempts = 0`, `status = 'PENDING'`, `nextRetryAt = now`.

## Acceptance criteria

- [ ] `EmailLog` punya `attempts`, `nextRetryAt`, dan index `[status, nextRetryAt]`
- [ ] Email gagal → `status = PENDING`, `nextRetryAt` terisi (backoff 2 menit pertama)
- [ ] Cron mengirim ulang email yang jatuh tempo
- [ ] Setelah 5 percobaan → `status = FAILED`, `nextRetryAt = null`
- [ ] Email sukses → `status = SENT`, `nextRetryAt = null`
- [ ] Webhook tetap tidak gagal karena email (perilaku sekarang dipertahankan)
- [ ] Admin bisa memicu kirim ulang manual
- [ ] Tidak ada email ganda terkirim untuk order yang sama (cek `status = SENT` sebelum kirim)

## Catatan

- Gmail SMTP punya limit ~500 email/hari untuk akun gratis. Untuk volume lebih besar, pindah ke Resend / SendGrid / Amazon SES.
- Jangan retry selamanya — batas 5 percobaan sudah cukup.
- Simpan `error` yang informatif tapi **jangan** simpan kredensial SMTP di kolom itu.

## Referensi

- https://nodemailer.com/
- https://resend.com/docs
