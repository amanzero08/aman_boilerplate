# Boilerplate PWA Next.js

Kerangka dasar Next.js (App Router) dengan Tailwind CSS v4, shadcn/ui, Serwist PWA, Supabase + Drizzle ORM, dan Better Auth.

Dokumentasi teknis dan keputusan desain lengkap tersimpan di [`docs/Dokumentasi Boilerplate PWA.md`](./docs/Dokumentasi%20Boilerplate%20PWA.md).

## Memulai project baru

1. Salin `.env.example` menjadi `.env.local` dan isi variabel yang diperlukan.
2. Pilih theme dan preset awal (opsional):
   ```bash
   npx tsx scripts/new-app.ts ivory landing
   ```
3. Jalankan Supabase lokal (pastikan Docker Desktop aktif):
   ```bash
   npx supabase init
   npx supabase start
   ```
4. Jalankan migrasi Drizzle lalu mulai development server:
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run dev
   ```

## Catatan data demo (`src/lib/dummy/`)

Folder `src/lib/dummy/` (`dashboard.ts`, `pricing.ts`, `portfolio.ts`, `products.ts`) hanya berisi data contoh untuk demo dan pratinjau layout. Sebelum merilis project klien, ganti seluruh referensi ke `src/lib/dummy/` dengan query database (Drizzle) atau CMS, lalu hapus folder tersebut agar data contoh tidak ikut terbawa ke produksi.

## Script yang tersedia

- `npm run dev` — Menjalankan server development
- `npm run build` — Build produksi (termasuk service worker Serwist)
- `npm run lint` — Menjalankan ESLint
- `npm run db:generate` — Membuat file migrasi Drizzle
- `npm run db:migrate` — Menerapkan migrasi ke database
- `npm run db:studio` — Membuka Drizzle Studio

## Catatan Deploy ke Vercel (Production)

- **Database (`DATABASE_URL`):** Gunakan connection string **Transaction pooler Supabase (port `6543`)**, bukan Session mode (`5432`). `src/db/index.ts` sudah menyetel `prepare: false`, `connect_timeout: 10`, dan `max: 5` di Vercel.
- **Midtrans (`/api/payments/midtrans`):** Set `MIDTRANS_SERVER_KEY`, `MIDTRANS_CLIENT_KEY`, dan `MIDTRANS_IS_PRODUCTION` (`"false"` untuk Sandbox, `"true"` untuk Production). Webhook memverifikasi `signature_key` dan memiliki fallback verifikasi langsung ke Midtrans Status API (`GET /v2/{order_id}/status`).
- **Email (Resend):** Tanpa domain terverifikasi, Resend hanya mengizinkan pengiriman ke email akun Resend Anda. Untuk mengirim ke semua pelanggan, verifikasi domain di `resend.com/domains`.
