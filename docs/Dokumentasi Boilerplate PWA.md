# Dokumentasi Boilerplate PWA

Dokumen ini merangkum keputusan teknis dan desain dari diskusi pembuatan boilerplate. Gunakan sebagai referensi setiap kali memulai project baru.

## 1. Tujuan

Boilerplate ini menjadi kerangka dasar untuk aplikasi berikut: landing page, SaaS/dashboard, portofolio, dan e-commerce. Semua project berbagi inti yang sama, sementara jenis aplikasi dan karakter visual dipilih saat membangun.

Prinsip utama:

- Satu inti, banyak preset. Struktur halaman ditentukan preset, penampilan ditentukan theme.
- Keputusan desain dibuat sengaja, bukan mengikuti default template.
- Setiap penambahan yang berulang dimasukkan kembali ke inti.

## 2. Stack

| Kebutuhan | Pilihan |
| --- | --- |
| Framework | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS v4, shadcn/ui |
| Animasi | Framer Motion, efek dari Aceternity UI dan Magic UI (disalin ke project, bukan package) |
| Ikon | Phosphor Icons untuk UI umum, Lordicon untuk fitur unggulan |
| Backend | Supabase (dijalankan lokal dengan Docker) |
| ORM | Drizzle ORM dengan driver postgres-js |
| Autentikasi | Better Auth (library gratis, MIT), dengan adapter Drizzle |
| PWA | Serwist (@serwist/next), penerus next-pwa |
| Validasi | Zod |
| Tema | next-themes untuk mode terang/gelap |

## 3. Struktur folder

```
my-boilerplate/
├── public/
│   ├── icons/                 # ikon PWA: 192, 512, maskable
│   └── lottie/                # aset Lordicon lokal (opsional)
├── src/
│   ├── app/
│   │   ├── (marketing)/       # landing, portofolio, halaman publik
│   │   ├── (app)/             # area login: dashboard, akun
│   │   ├── (shop)/            # katalog dan checkout
│   │   ├── auth/              # login, register, callback
│   │   ├── api/
│   │   ├── manifest.ts
│   │   ├── sw.ts              # service worker (Serwist)
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                # hasil shadcn/ui
│   │   ├── fx/                # efek Aceternity/Magic UI yang sudah disalin
│   │   ├── icons/             # wrapper Phosphor dan Lordicon
│   │   ├── layout/            # BottomNav, Header, SafeArea
│   │   ├── pwa/               # install prompt, update banner
│   │   └── theme/             # theme switcher (opsional)
│   ├── db/
│   │   ├── index.ts           # koneksi Drizzle
│   │   ├── schema/            # tabel per domain, termasuk tabel Better Auth
│   │   └── migrations/
│   ├── lib/
│   │   ├── auth.ts            # konfigurasi Better Auth (server)
│   │   ├── auth-client.ts     # client Better Auth
│   │   ├── supabase/          # client Supabase (jika dipakai untuk storage)
│   │   ├── env.ts             # validasi env dengan Zod
│   │   ├── fonts.ts           # registri semua font
│   │   └── motion.ts          # preset animasi dari theme
│   ├── presets/               # struktur per jenis aplikasi
│   │   ├── landing.ts
│   │   ├── dashboard.ts
│   │   ├── portfolio.ts
│   │   └── ecommerce.ts
│   ├── themes/                # karakter visual
│   │   ├── types.ts
│   │   ├── index.ts
│   │   ├── server.ts          # baca theme aktif di server
│   │   ├── noir.ts
│   │   ├── ivory.ts
│   │   └── glass.ts
│   └── middleware.ts
├── scripts/
│   └── new-app.ts             # set theme dan preset project baru
├── supabase/                  # dibuat oleh `supabase init`
├── theme.config.ts            # theme dan preset untuk project ini
├── drizzle.config.ts
├── next.config.ts
├── .env.example
└── README.md
```

## 4. Setup awal

```bash
npx create-next-app@latest my-boilerplate --typescript --tailwind --app --src-dir --eslint
cd my-boilerplate

npx shadcn@latest init

npm i framer-motion @phosphor-icons/react next-themes
npm i @serwist/next serwist
npm i -D @types/node

npm i @supabase/supabase-js @supabase/ssr drizzle-orm postgres
npm i -D drizzle-kit supabase

npm i better-auth
npm i zod
```

Aceternity UI dan Magic UI disalin komponennya ke `src/components/fx/`, lalu disesuaikan dengan theme. Lordicon dipasang sesuai dokumentasi terbaru di situs resminya.

## 5. Supabase lokal dengan Docker

Pastikan Docker Desktop berjalan.

```bash
npx supabase init
npx supabase start
```

Default lokal:

- API: `http://127.0.0.1:54321`
- Database: `postgresql://postgres:postgres@127.0.0.1:54322/postgres`

Contoh `.env.example`:

```bash
NEXT_PUBLIC_APP_NAME=My App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
```

Jangan pernah commit `.env.local` atau nilai rahasia.

## 6. Drizzle ORM

- `drizzle.config.ts` mengarah ke `src/db/schema` dan `src/db/migrations`, dengan dialect `postgresql`.
- `src/db/index.ts` membuat koneksi dengan `postgres(DATABASE_URL, { prepare: false })`. Opsi `prepare: false` diperlukan saat memakai pooler Supabase.
- Script di `package.json`: `db:generate`, `db:migrate`, `db:studio`, `db:seed`, `db:seed:products`.
- Semua tabel, termasuk yang dibutuhkan Better Auth, didefinisikan di `src/db/schema/`.
- **Aturan migrasi**: Perubahan skema di database nyata wajib melalui `npm run db:generate` lalu `npm run db:migrate`. Jangan menggunakan `drizzle-kit push --force` pada database yang sudah berisi data produksi.

## 7. PWA dengan Serwist

- `next.config.ts` membungkus konfigurasi dengan `withSerwistInit`, dengan `swSrc: "src/app/sw.ts"` dan `swDest: "public/sw.js"`. Nonaktifkan di development.
- `manifest.ts` memakai `display: "standalone"`, ikon 192, 512, dan maskable.
- `sw.ts` memakai `Serwist` dengan `defaultCache`, `skipWaiting`, dan `clientsClaim`.
- Di `layout.tsx`, tambahkan `viewport` dengan `viewportFit: "cover"` dan `appleWebApp` agar terasa native di iOS dan Android.
- Sediakan komponen install prompt dan update banner di `components/pwa/`.

## 8. Autentikasi dengan Better Auth

### Biaya

Better Auth library gratis dan berlisensi MIT, tanpa batas user atau fitur yang dikunci. Layanan opsional **Better Auth Infrastructure** (dashboard, audit log, deteksi ancaman, email dan SMS) berbayar, dengan paket awal yang tercantum sekitar $10 per bulan. Harga dapat berubah, sehingga perlu dicek di situs resmi sebelum memutuskan.

### Pemasangan

- `src/lib/auth.ts`: `betterAuth` dengan `drizzleAdapter(db, { provider: "pg", schema })`, `emailAndPassword`, `socialProviders`, dan `nextCookies()` sebagai plugin terakhir.
- `src/app/api/auth/[...all]/route.ts`: `toNextJsHandler(auth)` mengekspor `GET` dan `POST`.
- `src/lib/auth-client.ts`: `createAuthClient` dari `better-auth/react`, mengekspor `signIn`, `signUp`, `signOut`, dan `useSession`.
- Schema tabel (user, session, account, verification) dibuat dengan CLI Better Auth, lalu dimasukkan ke Drizzle. Periksa dokumentasi untuk perintah dan flag terbaru.

### Alur daftar dan masuk (implementasi aktif)

- **Halaman `/auth` (`src/app/auth/page.tsx`)**: Mengecek `getSession()` di server. Jika user sudah login, langsung diarahkan ke `/dashboard`; jika belum, menampilkan komponen `SplitAuth` (`src/components/auth/split-auth.tsx`).
- **Daftar & Masuk (`src/components/auth/split-auth.tsx`)**: Form divalidasi dengan Zod (email valid, nama minimal 2 karakter, kata sandi minimal 8 karakter saat daftar), lalu memanggil `authClient.signUp.email` atau `authClient.signIn.email` (dan `authClient.signIn.social({ provider: "google" })` bila `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` terisi). Setelah berhasil, user diarahkan ke `callbackURL` (default `/dashboard`).
- **Keluar (`src/components/auth/sign-out-button.tsx`)**: Memanggil `authClient.signOut()`, lalu `router.push("/auth")` dan `router.refresh()`.

### Proteksi route (`src/lib/session.ts`)

- `src/lib/session.ts` (ditandai `import "server-only"`) mengekspor dua helper server:
  - `getSession()`: memanggil `auth.api.getSession({ headers: await headers() })`.
  - `requireUser()`: memanggil `getSession()`, otomatis `redirect("/auth")` jika session kosong, dan mengembalikan `session.user`.
- Contoh implementasi aktif ada di `src/app/dashboard/page.tsx`.
- Middleware hanya dipakai sebagai lapisan pertama (opsional), bukan pengganti pengecekan session di server.

### Cara menambah halaman baru yang butuh login

1. Buat Server Component baru (misalnya `src/app/akun/page.tsx`).
2. Panggil `const user = await requireUser()` di dalam komponen `async` untuk memastikan hanya user yang sudah login yang dapat mengakses halaman tersebut.
3. Karena `next.config.ts` mengaktifkan `cacheComponents: true`, bungkus komponen `async` yang memanggil `requireUser()` atau `getSession()` dengan `<Suspense fallback={...}>` agar akses `headers()` saat runtime tetap lolos `next build`:

```tsx
import { Suspense } from "react";
import { requireUser } from "@/lib/session";

async function AccountContent() {
  const user = await requireUser();
  return <main>Halo, {user.name}</main>;
}

export default function AccountPage() {
  return (
    <Suspense fallback={<p>Memuat...</p>}>
      <AccountContent />
    </Suspense>
  );
}
```

4. Untuk Server Action atau Route Handler, panggil `getSession()` atau `requireUser()` lalu selalu cocokkan `user.id` saat membaca atau mengubah data milik user.

### Perbandingan dengan Supabase Auth

Supabase Auth lebih mudah jika ingin memakai RLS `auth.uid()` secara langsung. Better Auth lebih fleksibel dan menyimpan user di tabel milik Anda sendiri, tetapi pengecekan kepemilikan data dilakukan di level aplikasi. Untuk boilerplate lintas jenis aplikasi, Better Auth dipilih.

## 9. Mobile-first

- Bottom navigation sebagai navigasi utama di mobile, dengan `pb-[env(safe-area-inset-bottom)]` dan disembunyikan di `md` ke atas.
- Konten diberi padding bawah, misalnya `pb-20 md:pb-0`, agar tidak tertutup navigasi.
- Target sentuh minimal sekitar 44px.
- Ikon bottom nav memakai Phosphor dengan bobot `fill` untuk status aktif.

## 10. Prinsip desain: menghindari kesan vibe coding

Kesan template biasanya muncul dari default yang tidak diputuskan: font bawaan, abu-abu netral murni, gradient ungu, kartu radius besar di mana-mana, ikon emoji, animasi di semua elemen, dan hero dengan blob glow.

Aturan yang dipakai:

1. Tentukan tiga atau empat kata karakter sebelum menulis komponen.
2. Semua warna, font, radius, dan spacing didefinisikan sebagai token di `globals.css`, bukan ditulis langsung.
3. Satu warna aksen saja. Netral sedikit berwarna, tidak abu-abu murni.
4. Radius konsisten di satu project.
5. Satu efek signature per halaman. Efek lain ditahan.
6. Animasi mendukung hierarki dan menghormati `prefers-reduced-motion`.
7. Satu bobot ikon untuk UI biasa, `fill` hanya untuk status aktif.
8. Microcopy yang spesifik, empty state dan loading state yang dirancang, dan gambar nyata, bukan placeholder abu-abu.
9. Whitespace disengaja, dan layout tidak selalu simetris.

## 11. Sistem theme (karakter visual)

Karakter visual dipisahkan dari preset. Preset menentukan struktur, theme menentukan penampilan dan perilaku efek.

### Cara kerja

- `theme.config.ts` menyimpan `DEFAULT_THEME` untuk build.
- `src/themes/server.ts` membaca cookie `theme` di server dan jatuh ke `DEFAULT_THEME` jika kosong atau tidak valid.
- `layout.tsx` memasang `data-theme` pada `<html>`, font dari `fontVariables`, dan `forcedTheme` sesuai mode theme.
- Komponen membaca flag `effects` dan `motion` dari theme aktif, tanpa perlu tahu namanya.
- Switcher runtime bersifat opsional. Jika dipakai, semua font ikut dimuat.

### Definisi theme

```ts
export type ThemeName = "noir" | "ivory" | "glass";

export type ThemeDefinition = {
  name: ThemeName;
  label: string;
  mode: "dark" | "light" | "both";
  radius: string;
  motion: { duration: number; ease: [number, number, number, number]; stagger: number };
  effects: { spotlight: boolean; grain: boolean; marquee: boolean; mesh: boolean; bento: boolean; lottie: boolean };
};
```

### Noir Atelier

Kesan: butik mewah, galeri, produk eksklusif. Mode gelap.

- Warna: background arang cokelat `oklch(0.17 0.012 60)`, foreground krem `oklch(0.93 0.015 80)`, aksen champagne `oklch(0.80 0.09 85)`.
- Font: Cormorant Garamond untuk judul, Instrument Sans untuk teks dan UI.
- Gerak: lambat, 500 sampai 900 ms, tanpa pantulan. Judul muncul huruf demi huruf.
- Signature: garis emas tipis, grain halus, spotlight pada kartu produk.
- Radius: 0.125rem.
- Cocok untuk e-commerce premium, portofolio fotografi atau desain, landing produk eksklusif.

### Ivory Print

Kesan: majalah independen, buku cetak mahal. Mode terang dan gelap.

- Warna: background kertas krem `oklch(0.96 0.012 85)`, foreground tinta cokelat `oklch(0.2 0.02 40)`, aksen oxblood `oklch(0.42 0.14 25)`.
- Font: Newsreader untuk judul besar dengan tracking rapat, Instrument Sans untuk teks.
- Gerak: hampir tidak ada. Fade halus dan garis yang tergambar saat terlihat.
- Signature: hairline rule antar section, penomoran section "01", "02", marquee untuk judul kampanye, caption kapital dengan tracking lebar.
- Radius: 0.
- Cocok untuk landing brand, portofolio penulis atau desainer, halaman about dan kampanye.

### Precision Glass

Kesan: teknologi kelas atas, presisi, tertata. Mode gelap.

- Warna: background biru-hitam `oklch(0.14 0.01 265)`, foreground `oklch(0.96 0.005 265)`, aksen hijau limau `oklch(0.88 0.2 130)`.
- Font: Space Grotesk untuk heading (bobot medium), Geist untuk UI, JetBrains Mono untuk data dan label.
- Gerak: cepat, spring singkat 150 sampai 250 ms, untuk interaksi.
- Signature: layout bento, panel kaca dengan blur tipis, mesh gradient samar di hero, Lordicon hanya untuk fitur unggulan.
- Radius: 0.875rem.
- Cocok untuk dashboard SaaS, landing produk teknologi, area akun dan analitik.

### Token CSS

Setiap theme punya blok `[data-theme="..."]` sendiri dengan variabel `--background`, `--foreground`, `--primary`, `--primary-foreground`, `--muted`, `--muted-foreground`, `--border`, `--radius-token`, `--font-display-token`, `--font-body-token`, dan `color-scheme`. Blok `@theme inline` memetakan variabel ini ke kelas Tailwind (`bg-background`, `text-primary`, `font-display`), sehingga komponen tidak berubah antar theme.

### Aturan theme

- Perbedaan theme mencakup struktur layout, bukan hanya warna. Bento dan grid editorial adalah varian komponen.
- Uji kontras teks di setiap theme, terutama Ivory mode gelap.
- Mulai dengan satu theme sebagai referensi, lalu salin pola ke yang lain.

## 12. Preset per jenis aplikasi

| Preset | Fokus | Catatan |
| --- | --- | --- |
| landing | Hero, section, CTA, kontak | Cocok dengan Ivory atau Noir |
| dashboard | Sidebar, kartu data, tabel | Cocok dengan Glass |
| portfolio | Galeri, detail proyek, halaman about | Cocok dengan Noir atau Ivory |
| ecommerce | Katalog, detail produk, keranjang, checkout | Cocok dengan Noir |

Preset menentukan struktur halaman dan komponen. Theme menentukan tampilannya. Kombinasi keduanya bebas dipilih.

## 13. Membuat project baru

```bash
npx tsx scripts/new-app.ts <theme> <preset>
# contoh
npx tsx scripts/new-app.ts glass dashboard
```

Script ini menulis `theme.config.ts`. Setelah itu, jalankan Supabase lokal, isi `.env.local`, lalu jalankan migrasi dan `npm run dev`.

## 14. Urutan pengerjaan boilerplate

1. Fondasi: Next.js, Tailwind, shadcn, layout mobile dengan bottom nav.
2. Tema: token CSS untuk Noir, Ivory, dan Glass, registri font, dan `theme.config.ts`.
3. Data: Supabase lokal, skema Drizzle pertama, migrasi, query contoh.
4. Auth: Better Auth, halaman login dan register, proteksi route.
5. PWA: manifest, service worker, ikon, install prompt.
6. Preset: mulai dari dashboard atau landing.
7. Komponen: efek Aceternity dan Magic UI, wrapper Phosphor dan Lordicon yang sering dipakai.

## 15. Checklist sebelum rilis

- [ ] Kontras teks lolos di semua theme dan mode.
- [ ] Layout diuji di lebar mobile dan safe area.
- [ ] Efek dibatasi satu signature per halaman.
- [ ] Animasi menghormati reduced motion.
- [ ] Tidak ada placeholder abu-abu atau teks default.
- [ ] Manifest dan service worker berfungsi, dan aplikasi bisa dipasang.
- [ ] Env rahasia tidak masuk repository.
- [ ] Proteksi route diuji untuk user yang belum login.

## 16. Catatan versi

Beberapa hal berubah cepat, sehingga perlu dicek ulang sebelum memulai: API dan CLI Better Auth, harga Better Auth Infrastructure, cara pemasangan Lordicon, dan versi Serwist serta Tailwind. Gunakan dokumentasi resmi sebagai acuan utama.

## 17. Layout auth: Split dengan Ivory Print

Layout Split disetujui untuk halaman login dan register, dengan theme Ivory Print. Pengaturannya sebagai berikut.

- Desktop (mulai 860px): dua kolom dengan rasio 1.1fr dan 1fr. Kolom kiri berisi panel kutipan, kolom kanan berisi form.
- Mobile: satu kolom. Panel kutipan tampil sebagai header di atas form, dengan lebar penuh.
- Panel kutipan memakai latar oxblood `var(--primary)` (oklch(0.42 0.14 25)) dengan teks krem `var(--primary-fg)`. Label kecil memakai krem dengan opacity sekitar 65%.
- Kutipan memakai font display Newsreader, ukuran 30px di mobile dan sekitar 52px di desktop.
- Form memakai input bergaris bawah tanpa radius. Tombol utama berhuruf kapital dengan tracking lebar.
- Preview: https://claude.ai/artifact/XyM2XifRmqRLC43zyZRTgr

Saat membangun komponen, layout ini menjadi `components/auth/split-auth.tsx` dan menggunakan token dari `[data-theme="ivory"]`.

## 18. Dashboard

Area dashboard (`/dashboard`, `/dashboard/analitik`, `/dashboard/akun`) menjadi pola standar untuk aplikasi yang membutuhkan autentikasi dan visualisasi data.

1. **Struktur halaman**: `src/app/dashboard/layout.tsx` memeriksa session sekali lewat `requireUser()` dan merender `AppShell` (`src/components/layout/app-shell.tsx`). Setiap halaman di bawah `/dashboard` cukup merender kontennya tanpa mengulang kerangka navigasi. Navigasi menggunakan sidebar di desktop (`md:flex`) dan bottom bar di mobile (`md:hidden`) dengan daftar item terpusat di `src/components/layout/nav.ts`.
2. **Pola data & isolasi user**: Semua query dashboard berada di `src/lib/queries/` (`dashboard.ts` dan `analytics.ts`) dan selalu menerima `userId` dari session (`requireUser()`). Keduanya membaca tabel terpadu `orders` (`src/db/schema/orders.ts` — kolom `totalIdr`, `recipient`, `status: 'paid' | 'pending_payment' | 'cancelled'`) yang juga dipakai oleh alur Checkout E-commerce. Filter `eq(orders.userId, userId)` menjamin isolasi data antar user — sudah teruji dengan dua akun berbeda.
3. **Filter berbasis URL**: Pada halaman Analitik (`src/app/dashboard/analitik/page.tsx`), filter rentang waktu (`?range=`) dan status (`?status=`) disimpan di query string menggunakan `<Link>` di `src/components/dashboard/analytics-filters.tsx`, sehingga pilihan filter bertahan saat di-refresh, bisa dibagikan lewat URL, dan tidak membutuhkan state client tambahan.
4. **Pola Suspense**: Karena `next.config.ts` mengaktifkan `cacheComponents: true`, setiap komponen `async` yang memanggil `requireUser()` atau membaca `headers()` dibungkus dengan `<Suspense fallback={...}>`.
5. **Halaman Akun**: `src/app/dashboard/akun/page.tsx` menyediakan tiga modul berbasis API Better Auth tanpa tabel tambahan:
   - Ubah nama profil (`authClient.updateUser({ name })` di `src/components/account/profile-form.tsx`).
   - Ganti kata sandi (`authClient.changePassword({ ..., revokeOtherSessions: true })` di `src/components/account/password-form.tsx`).
   - Daftar & pencabutan sesi aktif (`authClient.listSessions()` dan `authClient.revokeSession({ token })` di `src/components/account/session-list.tsx`).
6. **Tema lintas komponen**: Komponen dashboard memakai kelas `.glass-panel` (didefinisikan di `src/app/globals.css` dari token `--border`, `--radius-token`, dan `--foreground`, dengan tambahan efek blur di `src/styles/theme-glass.css`) serta variabel CSS untuk grafik Recharts, sehingga tampil konsisten di theme Glass maupun Ivory tanpa mengubah kode komponen.

## 19. Marketing (Landing Page)

Preset landing page berada di route group `(marketing)` (`src/app/(marketing)/page.tsx`) dengan karakter visual Ivory Print.

1. **Route group `(marketing)`**: `src/app/(marketing)/layout.tsx` membungkus halaman publik dengan `Navbar` dan `Footer` tanpa bottom bar dan tanpa pengecekan session. Tidak ada `src/app/page.tsx` di root agar tidak terjadi konflik route `/`.
2. **Navbar & Footer terpisah**: `src/components/marketing/navbar.tsx` menyediakan tautan anchor (`#fitur`, `#testimoni`) di desktop serta tombol **Masuk** (`/auth`) dan **Daftar** (`/auth?mode=register`). `src/components/marketing/footer.tsx` memakai directive `"use cache"` karena memanggil `new Date()` saat `cacheComponents: true` aktif.
3. **Pola `SectionHead` dengan penomoran**: `src/components/marketing/section-head.tsx` memisahkan tiap section dengan hairline rule (`border-t border-foreground`) dan label bernomor (`01 — Fitur`, `02 — Testimoni`, `03 — Mulai`).
4. **Dukungan `?mode=register` di `/auth`**: `src/app/auth/page.tsx` membaca `searchParams` (`Promise<{ mode?: string }>`) di dalam `<Suspense>` dan meneruskan `initialMode` (`"register"` atau `"login"`) ke `SplitAuth` (`src/components/auth/split-auth.tsx`), sehingga tombol Daftar dari landing langsung membuka tab Daftar.
5. **Catatan sebelum publikasi**: Teks kutipan dan identitas pelanggan di `src/components/marketing/testimonial.tsx` masih contoh — ganti dengan testimoni nyata atau hapus section-nya sebelum rilis.

## 20. Portofolio (Noir Atelier)

Preset portofolio berada di route group `(portfolio)` (`/portfolio`, `/portfolio/[slug]`, `/portfolio/tentang`) dengan karakter **Noir Atelier**.

1. **Isolasi theme per route group**: `src/app/(portfolio)/layout.tsx` memasang `data-theme="noir"` pada wrapper `relative isolate flex min-h-dvh flex-col bg-background text-foreground` (dengan `[data-theme="noir"]::before` di `src/styles/theme-noir.css` agar latar dan grain tetap aktif mandiri tanpa bergantung pada `<body>`). Pedoman untuk project baru: setiap route group boleh memiliki theme sendiri lewat `data-theme` di `layout.tsx`-nya (misalnya landing = Ivory, dashboard = Ivory atau Glass sesuai pilihan, portofolio = Noir) tanpa mengubah `DEFAULT_THEME` global.
2. **Token & Font Noir**: `src/styles/theme-noir.css` mendefinisikan variabel `[data-theme="noir"]` dan grain latar halus, dipasangkan dengan `Cormorant_Garamond` (`--font-cormorant`) di `src/lib/fonts.ts` dan diimpor di `src/app/globals.css`.
3. **Galeri & Detail Proyek**:
   - `src/app/(portfolio)/portfolio/page.tsx`: grid asimetris 2 kolom (`md:mt-24` pada item ganjil) dengan transisi hover lambat `800ms`.
   - `src/app/(portfolio)/portfolio/[slug]/page.tsx`: memakai `generateStaticParams` dan membungkus pembacaan `params` dengan `<Suspense>` sesuai aturan `cacheComponents: true`.
   - Aset cover memakai `next/image` (`public/portfolio/*.jpg`) dan data proyek di `src/lib/dummy/portfolio.ts` (ganti dengan foto proyek dan teks tentang nyata sebelum rilis).

## 21. E-commerce (Shop) & Checkout

Preset e-commerce berada di route group `(shop)` (`/shop`, `/shop/[slug]`, `/keranjang`, `/checkout`, `/checkout/sukses/[id]`) dengan karakter **Noir Atelier**.

1. **Isolasi theme & keranjang**: `src/app/(shop)/layout.tsx` membungkus halaman dengan `CartProvider` (`src/lib/cart.tsx`, menerima `authed` dan `initialItems` dari server) serta `data-theme="noir"` (`relative isolate flex min-h-dvh flex-col bg-background text-foreground`) agar selalu tampil gelap hangat tanpa memengaruhi theme landing atau dashboard.
2. **Skema katalog, keranjang, dan pesanan**:
   - `products` (`src/db/schema/products.ts`): menyimpan katalog (`slug`, `priceIdr`, `stock`, `active`), di-seed lewat `npm run db:seed:products` (`src/db/seed-products.ts`) dari `src/lib/dummy/products.ts`.
   - `cart_items` (`src/db/schema/cart.ts`): kunci komposit `(userId, productId)` untuk user login.
   - `orders` & `order_items` (`src/db/schema/orders.ts`): satu tabel `orders` bersama Dashboard (`uuid`, `status`, `subtotalIdr`, `shippingIdr`, `totalIdr`, alamat, `paymentMethod`, instruksi/redirect pembayaran) dan salinan item transaksi di `order_items` agar riwayat tidak berubah bila katalog diubah.
3. **Katalog & detail dinamis**:
   - `src/app/(shop)/shop/page.tsx` dan `src/app/(shop)/shop/[slug]/page.tsx` memakai `connection()` di dalam `<Suspense>` untuk membaca produk aktif (`src/lib/queries/products.ts`) secara real-time saat request.
4. **Keranjang persisten & merge tamu**:
   - Pengunjung anonim memakai `localStorage` (`shop-cart-v1`). Saat user login, `CartProvider` menghapus `localStorage` secara sinkron lalu menggabungkan isinya ke `cart_items` lewat `mergeCart` (`src/lib/actions/cart.ts`). Setiap aksi dibatasi oleh stok produk dan `MAX_QTY = 99`.
5. **Checkout server-side & adapter pembayaran**:
   - `placeOrder` (`src/lib/actions/checkout.ts`) memvalidasi alamat (`src/lib/checkout/schema.ts`), mengunci baris produk (`FOR UPDATE`), menghitung ulang subtotal + ongkir (`SHIPPING_IDR` di `src/lib/checkout/config.ts`) dari database, mengurangi stok, dan mengosongkan `cart_items` dalam satu transaksi.
   - Adapter pembayaran di `src/lib/payments/index.ts` menyediakan `transfer` manual (menggunakan `BANK_NAME`, `BANK_ACCOUNT_NUMBER`, `BANK_ACCOUNT_NAME`) dan siap ditambah gateway redirect seperti Midtrans atau Xendit.
   - Pesanan `pending_payment` yang melewati 24 jam dapat dibatalkan beserta pengembalian stoknya lewat `cancelExpiredOrders` (`src/lib/checkout/expire.ts`, dipicu melalui `POST /api/cron/expire-orders` dengan `CRON_SECRET`).

## 22. Pembayaran (Midtrans Snap) & Siklus Pesanan

Pembayaran otomatis menggunakan adapter **Midtrans Snap** (`src/lib/payments/midtrans.ts`, terdaftar di `src/lib/payments/index.ts`) dengan webhook bertanda tangan di `src/app/api/payments/midtrans/route.ts`.

1. **Empat status pesanan (`orders.status`)**:
   - `pending_payment`: pesanan baru dibuat, stok sudah dikurangi, menunggu pembayaran.
   - `paid`: pembayaran terverifikasi (`paidAt` terisi).
   - `cancelled`: dibatalkan (oleh webhook gagal atau cron kedaluwarsa 24 jam) dan stok dikembalikan.
   - `refund_required`: pembayaran masuk terlambat setelah pesanan dibatalkan, tetapi stok produk tidak lagi mencukupi — perlu pengembalian dana manual dari dashboard Midtrans.
2. **Aturan pendapatan**: Dashboard (`src/lib/queries/dashboard.ts`) dan Analitik (`src/lib/queries/analytics.ts`) hanya menghitung pesanan berstatus `paid` (`eq(orders.status, "paid")`) sebagai pendapatan. Pesanan `cancelled` dan `refund_required` tidak dihitung ke pendapatan, sementara rincian `byStatus` di Analitik tetap menampilkan keempat status.
3. **Alur webhook (`POST /api/payments/midtrans`)**:
   - Memverifikasi `signature_key` (`SHA512(order_id + status_code + gross_amount + MIDTRANS_SERVER_KEY)`) dengan `timingSafeEqual`; bila tidak cocok, melakukan fallback verifikasi langsung ke Midtrans Status API (`GET /v2/{order_id}/status` via `getTransactionStatus`) sebelum mengembalikan `403`.
   - Mengabaikan `order_id` non-UUID (notifikasi test dari dashboard Midtrans).
   - Memastikan `gross_amount` sama dengan `orders.totalIdr` (`400` bila selisih).
   - Idempoten: notifikasi ulang untuk pesanan `paid` mengembalikan `already_paid` tanpa mengubah stok atau data.
4. **Pembatalan 24 jam, kegagalan gateway, & pembayaran terlambat**:
   - Jika `provider.start` (misalnya Midtrans) gagal dihubungi saat checkout di `placeOrder` (`src/lib/actions/checkout.ts`), pesanan langsung diubah menjadi `cancelled` dan stok produk langsung dikembalikan dalam satu transaksi agar stok tidak tertahan 24 jam, lalu pembeli diarahkan ke `/checkout/sukses/[id]` yang menampilkan status dibatalkan.
   - `expireUnpaidOrders` (`src/lib/orders/expire.ts`) dipanggil setiap 15 menit via `GET /api/cron/expire-orders` (`vercel.json`, dilindungi `Authorization: Bearer <CRON_SECRET>`) atau manual lewat `npm run orders:expire` (`scripts/expire-orders.ts`).
   - Jika pembayaran `settlement`/`capture` datang setelah pesanan berstatus `cancelled`, `reviveLatePayment` mengunci baris produk (`FOR UPDATE`): bila stok masih cukup, stok dikurangi lagi dan status kembali `paid` (`revived`); bila stok tidak cukup atau produk nonaktif, status menjadi `refund_required`.
5. **Notifikasi email pembeli**:
   - Saat webhook Midtrans memindahkan status pesanan menjadi `paid` atau `revived` (bukan pada notifikasi duplikat `already_paid`), `sendOrderPaidEmail` (`src/lib/email/order-paid.ts`) mengirim bukti pembayaran via **Resend** (`RESEND_API_KEY`, `EMAIL_FROM`).
   - Pengiriman email memakai batas waktu `AbortSignal.timeout(5000)` dan dibungkus `try/catch` agar keterlambatan atau kegagalan email tidak menggagalkan respons `200` webhook. Untuk uji lokal tanpa domain, gunakan `onboarding@resend.dev`; untuk produksi, verifikasi domain pengirim dengan SPF dan DKIM.


## 23. Deployment ke Vercel & Supabase

Bagian ini mencatat urutan deployment yang sudah teruji, termasuk jebakan yang sempat muncul. Tujuannya agar project berikutnya tidak mengulang masalah yang sama.

### 23.1 Prasyarat

- Repository sudah bersih: `git status` tidak menampilkan `.env.local`, dan `git ls-files | grep .env` hanya menampilkan `.env.example`.
- `npx tsc --noEmit` dan `npm run build` lulus secara lokal.
- Akun Supabase, Vercel, Midtrans (sandbox), dan Resend sudah dibuat.

### 23.2 Database produksi (Supabase)

1. Buat project Supabase baru. Jangan pakai database lokal.
2. Ambil connection string dari **Connect → Transaction pooler** (port `6543`). Username berbentuk `postgres.<ref>`.
3. Jika password mengandung karakter khusus (`@`, `#`, `/`, `%`), encode dulu sebelum dimasukkan ke URL.
4. Jalankan migrasi dari laptop, **bukan seed**:

   ```bash
   DATABASE_URL="<pooler-produksi>" npm run db:migrate
   ```

5. Verifikasi di Table Editor bahwa tabel `user`, `session`, `account`, `verification`, `products`, `orders`, `order_items`, dan `cart_items` ada.
6. Isi katalog hanya dengan produk sungguhan:

   ```bash
   DATABASE_URL="<pooler-produksi>" npm run db:seed:products
   ```

   `db:seed` (pesanan dummy) **jangan** dijalankan di produksi.

Aturan: jangan pakai `drizzle-kit push --force` di database yang punya data, dan jangan mengubah file migrasi yang sudah pernah dijalankan. Perubahan skema selalu lewat migrasi baru.

### 23.3 Variabel environment (Vercel)

Semua variabel dari `.env.example` harus diisi di **Settings → Environment Variables** untuk scope **Production**. Nilai produksi tidak boleh disalin dari `.env.local`.

| Variabel | Catatan |
|---|---|
| `DATABASE_URL` | Connection string pooler produksi |
| `BETTER_AUTH_SECRET` | Buat baru dengan `openssl rand -base64 32`, jangan pakai nilai lokal |
| `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL` | Domain produksi, tanpa garis miring di akhir |
| `CRON_SECRET` | Buat baru. Vercel mengirimnya otomatis ke endpoint cron |
| `MIDTRANS_SERVER_KEY` | Server Key sandbox saat ini (berawalan `SB-`) |
| `MIDTRANS_IS_PRODUCTION` | `false` sampai akun produksi terverifikasi |
| `RESEND_API_KEY`, `EMAIL_FROM` | Key baru, dan domain pengirim yang sudah terverifikasi |
| `BANK_*` | Data rekening untuk metode transfer manual |

Setiap kali mengubah variabel, lakukan **Redeploy**. Variabel hanya dibaca saat deployment dibuat, jadi deployment lama tetap memakai nilai lama.

### 23.4 Midtrans

1. Di dashboard sandbox, isi **Payment Notification URL** dengan:

   ```
   https://<domain-produksi>/api/payments/midtrans
   ```

2. Server Key di Vercel harus sama persis dengan Server Key sandbox yang aktif. Setelah key dibuat ulang, nilai lama tidak berlaku lagi.
3. Simulasi pembayaran: pilih metode di Snap agar transaksi tercatat, lalu bayar lewat simulator sandbox.

Verifikasi webhook mengikuti signature `SHA512(order_id + status_code + gross_amount + server_key)`. Jika `403`, penyebab paling umum adalah key yang belum cocok atau deployment yang belum diredeploy.

### 23.5 Resend

- Untuk uji awal, `onboarding@resend.dev` hanya mengirim ke alamat akun Resend pemilik.
- Untuk pembeli sungguhan, verifikasi domain pengirim dengan SPF dan DKIM di Resend, lalu ubah `EMAIL_FROM` ke alamat di domain itu.

### 23.6 Cron (Vercel Hobby)

- `vercel.json` memakai jadwal harian (`0 2 * * *`), karena jadwal per 15 menit membutuhkan paket Pro.
- Pesanan yang belum dibayar juga dibersihkan **saat checkout** (`expireUnpaidOrders` di awal `placeOrder`), sehingga stok tidak tertahan lama walau cron jarang berjalan.

### 23.7 Troubleshooting

| Gejala di Vercel Logs | Penyebab | Perbaikan |
|---|---|---|
| `getaddrinfo ENOTFOUND db.<ref>.supabase.co` | Host direct Supabase tidak bisa diakses dari Vercel | Ganti `DATABASE_URL` ke Transaction pooler, lalu Redeploy |
| `relation "user" does not exist` | Migrasi belum dijalankan di database produksi | Jalankan `npm run db:migrate` dengan `DATABASE_URL` produksi |
| `500` pada `/api/auth/sign-up/email` | Variabel auth belum lengkap atau database tidak bisa dihubungi | Cek `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `DATABASE_URL`, lalu Redeploy |
| Webhook `403 Invalid signature` | Server Key di Vercel tidak cocok, atau deployment lama | Samakan key, lalu Redeploy dan kirim ulang notifikasi |
| Webhook `200` tapi email tidak datang | Domain pengirim Resend belum terverifikasi | Verifikasi SPF dan DKIM, atau kirim ke alamat akun pemilik untuk uji |
| `401` pada `/api/cron/expire-orders` | Header `Authorization` tidak cocok | Pastikan `CRON_SECRET` di Vercel sama dengan yang dipakai endpoint |

### 23.8 Checklist sebelum menganggap deployment selesai

- [ ] Tabel produksi lengkap dan `products` berisi produk sungguhan.
- [ ] Daftar dan masuk berhasil di domain produksi.
- [ ] Checkout Midtrans sampai ke Snap, dan pembayaran sandbox mengubah status ke `paid`.
- [ ] Email konfirmasi masuk ke alamat tujuan.
- [ ] Notifikasi ulang menghasilkan `already_paid` dan tidak mengirim email dua kali.
- [ ] `/manifest.webmanifest` dan ketiga ikon di `public/icons/` bisa dimuat.
- [ ] Tidak ada log debugging yang tertinggal di `src/`.
- [ ] Secret yang pernah terlihat di percakapan sudah dirotasi.
