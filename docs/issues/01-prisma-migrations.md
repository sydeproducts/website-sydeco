# [Backend] Buat Prisma migrations untuk production

**Labels:** `nodesmesta`, `backend`, `priority:high`, `database`

## Konteks

Saat ini project **tidak punya folder `prisma/migrations/`**. Verifikasi:

```powershell
Test-Path prisma\migrations   # → False
```

Artinya schema hanya pernah diterapkan lewat `prisma db push`, yang:
- Tidak menyimpan riwayat perubahan
- Tidak bisa di-rollback
- Berisiko **data loss** di production (bisa drop kolom tanpa peringatan)
- Tidak bisa dipakai di pipeline CI/CD

File yang terlibat:
- `prisma/schema.prisma`
- `prisma/seed.ts`
- `package.json` (script `db:push`, `db:migrate`)

## Tujuan

Ganti alur `db push` menjadi alur migration yang ter-versioning dan aman untuk production.

## Yang harus dikerjakan

### 1. Generate baseline migration

```powershell
npx.cmd prisma migrate dev --name init_auth_payments
```

Ini akan membuat `prisma/migrations/<timestamp>_init_auth_payments/migration.sql`.

**Verifikasi isi SQL-nya** — pastikan semua model berikut ada:

| Model | Kolom penting |
|---|---|
| `User` | `id`, `name`, `email` (unique), `emailVerified`, `image`, `createdAt`, `updatedAt` |
| `Account` | `id`, `userId`, `type`, `provider`, `providerAccountId`, token fields |
| `Session` | `id`, `sessionToken` (unique), `userId`, `expires` |
| `VerificationToken` | `identifier`, `token` (unique), `expires`, unique(identifier, token) |
| `Product` | `id`, `slug` (unique), `name`, `priceIdr`, `currency`, `active`, timestamps |
| `Order` | `id`, `orderId` (unique), `userId`, `productId`, `amount`, `status`, `qrString` (Text), `qrUrl` (Text), `gatewayRef`, `expiresAt`, `paidAt`, timestamps |
| `EmailLog` | `id`, `orderId`, `to`, `subject`, `status`, `error` (Text), `sentAt` |
| `WebhookEvent` | `id`, `eventId` (unique), `payload` (Json), `createdAt` |
| `OrderStatus` enum | `PENDING`, `PAID`, `EXPIRED`, `FAILED`, `REFUNDED` |

Pastikan juga index berikut terbentuk:
- `Order @@index([userId, status])`
- `Order @@index([status])`
- `Account @@index([userId])`

### 2. Ubah script `package.json`

Ganti:

```json
"db:push": "prisma db push",
"db:migrate": "prisma migrate dev",
```

Menjadi:

```json
"db:push": "prisma db push",
"db:migrate": "prisma migrate dev",
"db:migrate:deploy": "prisma migrate deploy",
"db:migrate:status": "prisma migrate status",
"db:reset": "prisma migrate reset --force",
```

`db:migrate:deploy` adalah perintah yang **wajib** dipakai di production/CI — tidak pernah `db push`.

### 3. Dokumentasikan alur

Tambahkan bagian di `README.md`:

```markdown
## Database

Development:
  npm run db:migrate      # buat + terapkan migration baru
  npm run db:seed         # isi tabel Product

Production / CI:
  npm run db:migrate:deploy   # terapkan migration yang sudah ada (tidak pernah drop data)
```

### 4. Tambahkan guard di CI

Buat step yang gagal kalau schema berubah tapi belum ada migration:

```powershell
npx.cmd prisma migrate diff --from-migrations prisma/migrations --to-schema-datamodel prisma/schema.prisma --exit-code
```

Exit code `2` = ada drift → CI harus fail.

## Acceptance criteria

- [ ] Folder `prisma/migrations/` ada dan ter-commit
- [ ] `npx prisma migrate deploy` sukses di database kosong
- [ ] `npx prisma migrate status` melaporkan "Database schema is up to date!"
- [ ] `npm run db:seed` sukses setelah migrate
- [ ] `prisma migrate diff --exit-code` mengembalikan 0 (tidak ada drift)
- [ ] `README.md` mendokumentasikan alur dev vs production
- [ ] `db:push` tidak lagi dipakai di dokumentasi production

## Catatan penting

- **Jangan** jalankan `prisma migrate reset` di database yang berisi data production.
- Kalau database production sudah punya tabel (hasil `db push` sebelumnya), gunakan `prisma migrate resolve --applied <migration_name>` untuk menandai baseline sebagai sudah diterapkan, **bukan** menjalankan ulang SQL-nya.
- Prisma 6.19.3 di-pin sengaja. **Jangan upgrade ke Prisma 7** — v7 ESM-only dan butuh `prisma.config.ts`, yang akan mematahkan setup Next 15 + Auth.js ini.

## Referensi

- https://www.prisma.io/docs/orm/prisma-migrate/workflows/baselining
- https://www.prisma.io/docs/orm/prisma-migrate/workflows/development-and-production
