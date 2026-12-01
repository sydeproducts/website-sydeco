# [Backend] Bersihkan dead code & kolom tak terpakai

**Labels:** `nodesmesta`, `backend`, `priority:low`, `cleanup`

## Konteks

Setelah migrasi Midtrans → Xendit dan penambahan auth, ada beberapa sisa yang perlu dibersihkan.

## Temuan

### 1. `temp_en.txt` di root project

```
temp_en.txt   14.717 bytes
```

File ini **tidak ter-track git** (`git ls-files temp_en.txt` → kosong) tapi masih ada di working directory. Kemungkinan sisa pekerjaan terjemahan.

**Aksi:** hapus, atau pindahkan ke `docs/` kalau masih dibutuhkan.

### 2. Kolom `Order.qrUrl` tidak terpakai

```prisma
model Order {
  qrString   String?     @db.Text
  qrUrl      String?     @db.Text   // ← selalu null
}
```

Di `src/app/api/checkout/route.ts:109`:

```ts
qrUrl: null, // Xendit returns a raw QR payload, rendered client-side
```

Xendit mengembalikan `qr_string` (EMVCo payload), bukan URL gambar. Kolom ini warisan era Midtrans.

**Aksi:** hapus kolom + migration + baris `qrUrl: null`.

### 3. Komentar `WebhookEvent.eventId` masih menyebut Midtrans

```prisma
model WebhookEvent {
  eventId   String   @unique // "<transaction_id>:<transaction_status>"
}
```

Format aktual sekarang: `${paymentId}:${event}:${paymentStatus}`.

**Aksi:** perbarui komentar.

### 4. `checkRateLimitSync` tidak dipakai

`src/lib/security.ts:575` mendefinisikan `checkRateLimitSync`, tapi tidak ada pemanggil.

**Aksi:** hapus, atau dokumentasikan sebagai API publik kalau memang disengaja.

### 5. `isRedisConfigured` tidak dipakai

`src/lib/security.ts:1010` — hanya definisi, tidak ada pemanggil. Akan dipakai setelah issue #03 selesai.

**Aksi:** biarkan (dipakai issue #03), atau hapus kalau #03 tidak dikerjakan.

### 6. `REFUNDED` di enum tanpa implementasi

Lihat issue #06. Kalau refund tidak akan dikerjakan dalam waktu dekat, pertimbangkan menghapus dari enum — tapi ini akan butuh migration dan berisiko. **Rekomendasi: biarkan**, kerjakan issue #06.

### 7. `.vscode/mcp.json` tidak ter-track

```
?? .vscode/
```

Berisi konfigurasi MCP Figma. Kalau ini konfigurasi personal, tambahkan `.vscode/` ke `.gitignore`. Kalau berguna untuk tim, commit.

**Aksi:** putuskan dan konsisten.

### 8. Warning ESLint yang sudah ada

Build melaporkan:

```
src/app/[locale]/products/mini-fw-ai/page.tsx
  265:9  'presentationInView' is assigned a value but never used
  627:35 'index' is defined but never used

src/app/[locale]/products/riskipso/page.tsx
  26:20  'useEffect' is defined but never used

src/components/hero.tsx
  5:10   'Card' is defined but never used
```

**Aksi:** hapus import/variabel yang tidak dipakai.

## Yang harus dikerjakan

1. Hapus `temp_en.txt` (atau pindahkan ke `docs/`).
2. Hapus kolom `Order.qrUrl` + migration + update `src/app/api/checkout/route.ts`.
3. Perbarui komentar `WebhookEvent.eventId`.
4. Hapus `checkRateLimitSync` kalau tidak dipakai.
5. Putuskan status `.vscode/` (gitignore atau commit).
6. Bersihkan 4 warning ESLint.
7. Jalankan `npm run lint` sampai bersih (0 warning).

## Acceptance criteria

- [ ] `temp_en.txt` tidak ada di root
- [ ] Kolom `qrUrl` hilang dari `prisma/schema.prisma` dan ada migration-nya
- [ ] `grep -r "qrUrl" src/` → kosong
- [ ] Komentar `WebhookEvent.eventId` sesuai format aktual
- [ ] `npm run lint` → 0 warning, 0 error
- [ ] `npx tsc --noEmit` bersih
- [ ] `npm run build` sukses
- [ ] `.vscode/` status jelas (ignored atau committed)

## Catatan

- Issue ini **paling aman dikerjakan terakhir**, setelah issue lain selesai, supaya tidak menimbulkan konflik merge.
- Hapus kolom database adalah operasi **destruktif** — pastikan sudah backup dan sudah ada migration (issue #01).
