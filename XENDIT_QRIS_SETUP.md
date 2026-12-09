# Setup Xendit: QRIS dan Virtual Account

Bagaimana checkout menerima pembayaran, dan apa yang harus dikonfigurasi sebelum QR code
sungguhan bisa dibuat. Kodenya sudah lengkap; yang belum hanya kredensial dan pendaftaran
webhook.

> **Akun Xendit saat ini milik pribadi, bukan PT Sydeco.** PT Sydeco belum membuat akun
> Xendit. Key yang dipakai di `.env` dan `~/sydeco-stage.env` adalah key **test**
> (`xnd_development_`) milik akun pribadi tersebut, jadi tidak ada uang sungguhan yang
> berpindah. Rencananya akun akan dialihkan ke akun Xendit perusahaan setelah akun itu
> dibuat — lihat [bagian 6](#6-pindah-ke-akun-xendit-perusahaan).

## Cara kerja alurnya

1. Pelanggan menambahkan produk ke cart (`/[locale]/cart`). Cart hanya menyimpan
   `productSlug`, `planCode` dan `quantity` — tidak pernah harga. Satu baris selalu
   berjumlah satu periode prabayar: `quantity` dikunci di `1` supaya satu order tidak
   pernah menghasilkan dua tagihan QRIS sekaligus.
2. `POST /api/checkout` mengambil ulang setiap baris dari tabel `ProductPlan`, membuat
   `Order` berstatus `PENDING` dengan satu `OrderItem` per baris, dan satu `Payment`
   `PENDING`. **Tidak ada panggilan ke provider di sini**, jadi cart yang ditinggalkan
   tidak pernah membuat tagihan Xendit.
3. Halaman checkout (`/[locale]/checkout/[orderId]`) menampilkan ringkasan order dan
   metode pembayaran yang tersedia: **QRIS** dan **transfer bank (virtual account)**.
   QRIS hanya ditawarkan bila total order ≤ Rp10.000.000; di atas itu pelanggan hanya
   melihat transfer bank.
4. Memilih metode memanggil `POST /api/orders/[orderId]/payments` dengan
   `{ "method": "QRIS" }` atau `{ "method": "VIRTUAL_ACCOUNT", "bank": "BCA" }`.
   Route ini membuat payment request Xendit dan mengembalikan payload QR EMVCo atau
   nomor virtual account. Memanggil ulang untuk metode yang sama mengembalikan kredensial
   yang sama selama masih hidup (`reused: true`) alih-alih membuat tagihan kedua.
   Berganti metode meng-expire kredensial lama, sehingga tidak pernah ada dua cara bayar
   yang sama-sama aktif untuk satu order. Pembuatan tagihan berjalan di dalam transaksi
   yang mengunci baris `Order` (`SELECT ... FOR UPDATE`), dan id baris `Payment` dipakai
   sebagai `Idempotency-Key` ke Xendit, sehingga klik ganda atau retry tidak bisa
   menghasilkan dua tagihan.
5. Xendit memanggil `POST /api/payments/webhook` saat QR dipindai atau virtual account
   dibayar. Webhook menandai order `PAID`, mengaktifkan satu subscription dan satu
   entitlement per item order, lalu memasukkan email kuitansi ke antrean. Bentuk event
   dan endpoint-nya sama untuk kedua kanal; yang berbeda hanya `channel_code`.

## 1. Environment variable

Tambahkan ke `.env` (lokal) dan ke platform hosting (produksi):

```env
XENDIT_SECRET_KEY="xnd_development_..."
XENDIT_CALLBACK_TOKEN="..."
```

| Variable | Di mana mencarinya |
| --- | --- |
| `XENDIT_SECRET_KEY` | Xendit Dashboard → Settings → Developers → API Keys. Test key diawali `xnd_development_`, live key diawali `xnd_production_`. |
| `XENDIT_CALLBACK_TOKEN` | Xendit Dashboard → Settings → Developers → Webhooks → Verification token. |

Keduanya divalidasi saat startup oleh `src/lib/env-schema.ts`. Nilai placeholder di
`.env.example` bukan kredensial asli: dengan nilai itu, pembuatan QR gagal dengan `401`
dan halaman checkout menampilkan "QRIS tidak berhasil dibuat".

Pakai **test** key lebih dulu. QR mode test bisa dibayar dari simulator di dashboard
Xendit, jadi seluruh alur bisa diuji tanpa memindahkan uang.

## 2. Daftarkan webhook

Di Xendit Dashboard → Settings → Developers → Webhooks, tambahkan:

```
https://<domain-anda>/api/payments/webhook
```

Berlangganan ke event berikut:

- `payment.capture` — QR dipindai atau virtual account dibayar
- `payment.failure` — pembayaran gagal
- `payment.expiry` / `payment_request.expiry` — QR atau virtual account kedaluwarsa
- `refund.succeeded` / `refund.failed` — refund dari admin selesai

Satu URL webhook melayani kedua kanal. Route menerima `channel_code` `QRIS` dan
`<BANK>_VIRTUAL_ACCOUNT` (misalnya `BCA_VIRTUAL_ACCOUNT`), lalu mencocokkannya dengan
`Payment.channel` yang tersimpan; kanal lain ditolak dengan `422`.

Route menolak setiap request yang header `x-callback-token`-nya tidak cocok dengan
`XENDIT_CALLBACK_TOKEN`, dan mengembalikan `500` bila variabel itu kosong, sehingga
deployment yang belum dikonfigurasi tidak bisa diam-diam menerima callback.

Untuk lokal, ekspos dev server lewat tunnel (misalnya `ngrok http 3000`) dan daftarkan
URL tunnel-nya. Tanpa webhook, QR tetap bisa dibuat dan dipindai, tetapi order tidak
pernah keluar dari `PENDING`.

## 3. Cron job

`vercel.json` menjadwalkan job yang dibutuhkan alur pembayaran:

| Path | Jadwal | Fungsi |
| --- | --- | --- |
| `/api/cron/expire-orders` | tiap 5 menit | mengedaluwarsakan order dan subscription `INCOMPLETE`-nya |

Cron ini satu-satunya penulis status kedaluwarsa. Halaman checkout hanya membaca, jadi
membuka halaman tidak pernah mengubah data. Saat kredensial sudah lewat waktu tetapi order masih
`PENDING`, halaman menawarkan tombol **Buat pembayaran baru** yang memanggil endpoint
pembayaran lagi untuk order yang sama.
| `/api/cron/reconcile-orders` | tiap 5 menit | memeriksa ulang pembayaran pending ke Xendit |
| `/api/cron/retry-emails` | tiap 5 menit | mengulang kuitansi dan notifikasi refund yang masuk antrean |
| `/api/cron/prune-webhooks` | harian 03:30 | membersihkan event webhook yang sudah diproses |

Semuanya mengautentikasi dengan `Authorization: Bearer $CRON_SECRET`. Di host selain
Vercel, panggil dari scheduler Anda sendiri dengan header tersebut.

## 4. Apa yang bisa dibeli online

Katalog checkout adalah `commercePlans` di `src/data/commerce-plans.ts`. Sebuah produk
hanya bisa dibeli bila punya entri di sana **dan** baris `ProductPlan` aktif yang cocok
di database. Menambahkan plan di salah satu tempat saja akan menghasilkan `404` saat
checkout.

Harga mengikuti *Price List 2026 October V.1*. Setiap produk yang dijual online punya
dua plan: pembelian pertama (`first-year` atau `lifetime`, `ONE_TIME`) dan perpanjangan
tahunan (`renewal`, `SUBSCRIPTION` per tahun). Plan pertama yang terdaftar untuk sebuah
produk adalah yang dibeli pelanggan baru — `getDefaultCheckoutPlan` memakai urutan itu,
jadi tombol beli tidak pernah mendarat di plan perpanjangan.

Satu pengecualian yang disengaja: **All In One** dihilangkan karena masih dikutip manual
oleh tim penjualan, bukan dijual sendiri.

### Batas QRIS dan kapan virtual account dipakai

QRIS menolak satu transaksi di atas **Rp10.000.000** — ini aturan Bank Indonesia, bukan
setelan. `MAX_QRIS_AMOUNT_IDR` di `src/lib/payment-methods.ts` adalah satu-satunya
sumber kebenaran: UI cart memakainya untuk memberi tahu bahwa order akan dibayar lewat
transfer bank, route pembayaran memakainya untuk menolak QRIS di atas batas, dan halaman
checkout memakainya untuk menyembunyikan pilihan QRIS. Batas ini **tidak** lagi memblokir
checkout.

Virtual account tidak punya batas setara. Batas per bank berbeda-beda (BCA
Rp10.000–50.000.000; BRI, BNI, Mandiri, Permata jauh lebih tinggi), dan batas nyata juga
bergantung pada bank pembayar. Bank yang ditawarkan ada di `VIRTUAL_ACCOUNT_BANKS`.

### Paket MiniFW-AI + Sydecloud

Bila cart berisi satu edisi MiniFW-AI **dan** Sydecloud, totalnya menjadi
**Rp25.000.000**, bukan jumlah harga keduanya (Rp37.000.000). Aturannya ada di
`bundles` (`src/data/commerce-plans.ts`) dan dihitung di satu tempat,
`priceLines` (`src/lib/bundles.ts`), yang dipakai cart maupun `POST /api/checkout`.
Harga paket dibagi ke baris-baris yang cocok secara proporsional terhadap harga daftar,
dan sisa pembagian bilangan bulat masuk ke baris terakhir, sehingga jumlah `lineAmount`
selalu sama dengan `Order.amount`.

Satu baris cart selalu berjumlah satu periode prabayar (`MAX_LINE_QUANTITY = 1`), jadi
pelanggan tidak bisa membeli 2× atau 3× plan yang sama dalam satu order. Ini disengaja:
beberapa tagihan QRIS untuk order yang sama akan membuat pembayaran ganda pada saat yang
bersamaan. Untuk memperpanjang langganan, pelanggan membuat order baru setelah order
sebelumnya selesai.

## 5. Refund

Refund hanya untuk admin: `POST /api/admin/orders/[orderId]/refund` dengan
`{ "reason": "REQUESTED_BY_CUSTOMER" }`. Route ini memerlukan role `ADMIN` atau
`FINANCE`, mengklaim order sebelum memanggil Xendit, lalu mencabut entitlement dan
membatalkan subscription order tersebut saat refund selesai. Refund yang hasilnya tidak
diketahui mengembalikan `502 REFUND_RESULT_UNKNOWN` dan harus direkonsiliasi di dashboard
Xendit sebelum dicoba lagi.

## 6. Pindah ke akun Xendit perusahaan

Bagian ini mencatat apa yang harus dilakukan saat akun Xendit perusahaan sudah ada.

### Yang berubah dan yang tidak

Kode tidak perlu diubah sama sekali. Seluruh integrasi hanya bergantung pada dua variabel
environment, jadi perpindahan akun adalah penggantian nilai, bukan perubahan implementasi.
Tidak ada `business_id`, `merchant_id`, atau identifier akun lain yang tertanam di kode —
sudah diperiksa dengan menyisir `src/` untuk pola tersebut, hasilnya nol.

| Hal | Status |
| --- | --- |
| Kode aplikasi (`src/app/api/payments`, `src/lib/xendit*`) | tidak berubah |
| Skema database | tidak berubah |
| `XENDIT_SECRET_KEY` | diganti dengan key milik akun perusahaan |
| `XENDIT_CALLBACK_TOKEN` | diganti dengan verification token akun perusahaan |
| URL webhook | didaftarkan ulang di dashboard akun perusahaan |
| Data order lama | tetap di database, tetapi tidak bisa direfund dari akun baru |

### Urutan perpindahan

1. **Buat akun Xendit atas nama PT Sydeco** dan selesaikan verifikasi bisnis. Proses ini
   butuh dokumen perusahaan (NIB/akta, NPWP, rekening bank atas nama PT), jadi pemilik
   akun pribadi tidak bisa memindahkannya sendiri — akun baru harus dibuat dari nol.
2. **Ambil key test akun baru** (`xnd_development_`) dan verification token-nya.
3. **Daftarkan webhook** di dashboard akun baru:
   `https://<domain-anda>/api/payments/webhook`, dengan event yang sama seperti
   [bagian 2](#2-daftarkan-webhook).
4. **Ganti dua variabel** di `.env` dan `~/sydeco-stage.env`, lalu restart prosesnya.
   Env di-cache di `src/lib/env.ts`, jadi tanpa restart nilai lama tetap dipakai.
5. **Uji ulang alur penuh** dengan key test akun baru: buat QR, bayar lewat simulator,
   pastikan order berubah `PAID` dan email kuitansi masuk antrean.
6. **Baru naik ke production** dengan key `xnd_production_` akun perusahaan.

### Jangan lakukan bersamaan

Jangan mengganti key dan menaikkan mode ke production dalam satu langkah. Kalau keduanya
berubah sekaligus dan ada yang gagal, tidak jelas mana penyebabnya. Ganti akun dulu dengan
key test, buktikan alurnya, baru naik ke production.

### Yang perlu diperhatikan saat pindah

- **Order lama tidak bisa direfund dari akun baru.** Refund harus diproses dari akun
  Xendit yang menerima pembayarannya. Sebelum pindah, selesaikan atau refund semua order
  yang masih terbuka di akun lama.
- **Verification token berbeda.** Token akun lama akan ditolak akun baru, dan sebaliknya.
  Webhook yang dikirim akun lama ke URL yang sama akan gagal `401` setelah token diganti.
  Kalau masih ada order terbuka di akun lama, matikan webhook akun lama lebih dulu agar
  tidak ada callback yang ditolak.
- **Batas QRIS mengikuti akun.** `MAX_QRIS_AMOUNT_IDR` (Rp10 juta) adalah batas umum QRIS.
  Kalau akun perusahaan mendapat batas berbeda, sesuaikan konstanta itu di
  `src/lib/payment-methods.ts` — nilai yang sama dipakai UI cart, halaman checkout dan
  `POST /api/orders/[orderId]/payments`.
- **Bank virtual account mengikuti akun.** `VIRTUAL_ACCOUNT_BANKS` di
  `src/lib/payment-methods.ts` hanya boleh berisi bank yang aktif di akun Xendit yang
  dipakai. Cek dengan `GET /payment_channels` sebelum menambah atau mengganti bank.
- **Rekening pencairan berbeda.** Settlement akun pribadi masuk ke rekening pribadi. Setelah
  pindah, pastikan rekening pencairan akun perusahaan sudah benar sebelum transaksi
  pertama, bukan sesudahnya.

## Troubleshooting

| Gejala | Penyebab |
| --- | --- |
| `QRIS tidak berhasil dibuat` dan `401` di log server | `XENDIT_SECRET_KEY` masih placeholder, atau live key dipakai ke API test |
| Webhook mengembalikan `401` | `XENDIT_CALLBACK_TOKEN` tidak cocok dengan verification token di dashboard |
| Webhook mengembalikan `500` | `XENDIT_CALLBACK_TOKEN` kosong |
| Order tetap `PENDING` setelah pembayaran | Webhook belum didaftarkan, atau URL tunnel berubah |
| Checkout mengembalikan `404` | Plan tidak ada di `commercePlans` atau di tabel `ProductPlan` |
| Checkout mengembalikan `400` padahal cart terlihat benar | `quantity` bukan `1`; satu baris hanya boleh satu periode |
| Pembayaran mengembalikan `422` | QRIS diminta untuk nominal di atas Rp10 juta; pilih transfer bank |
| Pembayaran mengembalikan `400` | `method` tidak dikenali, atau `bank` di luar `VIRTUAL_ACCOUNT_BANKS` |
| Nomor virtual account tidak muncul | `channel_code` yang dikembalikan Xendit tidak cocok dengan yang diminta; cek log `[payments]` |

## Catatan keamanan

- Jangan pernah commit key Xendit asli. `.env` di-git-ignore; `.env.example` berisi
  placeholder.
- Webhook memverifikasi callback token sebelum menyentuh state order apa pun, dan setiap
  amount, currency dan channel dibandingkan dengan payment tersimpan sebelum order
  ditandai lunas.
- Nominal QR tertanam di payload EMVCo, jadi pembayar tidak bisa mengubahnya.
- Nomor virtual account diterbitkan per payment request dan terikat pada nominal order;
  transfer dengan nominal berbeda tidak dikreditkan, dan webhook tetap membandingkan
  `request_amount` dengan `Payment.amount` sebelum menandai order lunas.