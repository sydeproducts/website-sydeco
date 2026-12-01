# Setup Xendit QRIS

Bagaimana checkout menerima pembayaran, dan apa yang harus dikonfigurasi sebelum QR code
sungguhan bisa dibuat. Kodenya sudah lengkap; yang belum hanya kredensial dan pendaftaran
webhook.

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
   metode pembayaran yang tersedia. QRIS satu-satunya metode saat ini.
4. Memilih QRIS memanggil `POST /api/orders/[orderId]/payments`, yang membuat payment
   request Xendit dan mengembalikan payload QR EMVCo. Memanggil ulang mengembalikan QR
   yang sama selama masih hidup (`reused: true`) alih-alih membuat tagihan kedua.
   Pembuatan tagihan berjalan di dalam transaksi yang mengunci baris `Order`
   (`SELECT ... FOR UPDATE`), dan id baris `Payment` dipakai sebagai `Idempotency-Key`
   ke Xendit, sehingga klik ganda atau retry tidak bisa menghasilkan dua tagihan.
5. Xendit memanggil `POST /api/payments/webhook` saat QR dibayar. Webhook menandai order
   `PAID`, mengaktifkan satu subscription dan satu entitlement per item order, lalu
   memasukkan email kuitansi ke antrean.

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

- `payment.capture` — QR sudah dibayar
- `payment.failure` — pembayaran gagal
- `payment.expiry` / `payment_request.expiry` — QR kedaluwarsa
- `refund.succeeded` / `refund.failed` — refund dari admin selesai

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
membuka halaman tidak pernah mengubah data. Saat QR sudah lewat waktu tetapi order masih
`PENDING`, halaman menawarkan tombol **Buat kode QR baru** yang memanggil endpoint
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

Dua pengecualian yang disengaja:

- **All In One** dihilangkan karena harganya Rp12,5 juta, di atas batas QRIS.
- **Riskipso** dan produk `mini-fw-ai-*` dihilangkan karena syarat komersialnya belum
  dikonfirmasi untuk pembayaran online.

QRIS menolak satu transaksi di atas **Rp10.000.000**. `MAX_QRIS_AMOUNT_IDR` menegakkan
batas ini di UI cart dan sekali lagi di `POST /api/checkout`, yang mengembalikan `422`
untuk cart di atas batas. Naikkan batas hanya bila Xendit mengonfirmasi batas lebih
tinggi untuk akun tersebut.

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

## Troubleshooting

| Gejala | Penyebab |
| --- | --- |
| `QRIS tidak berhasil dibuat` dan `401` di log server | `XENDIT_SECRET_KEY` masih placeholder, atau live key dipakai ke API test |
| Webhook mengembalikan `401` | `XENDIT_CALLBACK_TOKEN` tidak cocok dengan verification token di dashboard |
| Webhook mengembalikan `500` | `XENDIT_CALLBACK_TOKEN` kosong |
| Order tetap `PENDING` setelah pembayaran | Webhook belum didaftarkan, atau URL tunnel berubah |
| Checkout mengembalikan `404` | Plan tidak ada di `commercePlans` atau di tabel `ProductPlan` |
| Checkout mengembalikan `422` | Total cart di atas batas QRIS Rp10 juta |
| Checkout mengembalikan `400` padahal cart terlihat benar | `quantity` bukan `1`; satu baris hanya boleh satu periode |

## Catatan keamanan

- Jangan pernah commit key Xendit asli. `.env` di-git-ignore; `.env.example` berisi
  placeholder.
- Webhook memverifikasi callback token sebelum menyentuh state order apa pun, dan setiap
  amount, currency dan channel dibandingkan dengan payment tersimpan sebelum order
  ditandai lunas.
- Nominal QR tertanam di payload EMVCo, jadi pembayar tidak bisa mengubahnya.