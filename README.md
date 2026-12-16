# Menjadi Sehat

Aplikasi untuk memantau olahraga harian: jadwal mingguan, checklist, dan riwayat latihan. Bisa dibuka di HP dan laptop.

## Screenshot

| Hari ini | Riwayat dan level | Jadwal |
| :---: | :---: | :---: |
| <img src="docs/screenshots/hari-ini.png" width="250" alt="Checklist latihan otot hari ini, 6 dari 12 gerakan sudah dicentang"> | <img src="docs/screenshots/riwayat.png" width="250" alt="Riwayat bulan Desember dengan level Bugar"> | <img src="docs/screenshots/jadwal.png" width="250" alt="Jadwal mingguan dengan pengaturan hari Rabu terbuka"> |
| **Tampilan malam** | **Profil** | **Masuk** |
| <img src="docs/screenshots/hari-ini-malam.png" width="250" alt="Halaman Hari ini dengan tampilan malam"> | <img src="docs/screenshots/profil.png" width="250" alt="Form ubah data akun dan ganti password"> | <img src="docs/screenshots/masuk.png" width="250" alt="Form masuk dengan email dan password"> |

Di laptop:

<img src="docs/screenshots/laptop.png" alt="Halaman Riwayat di layar laptop: level, ringkasan bulan, dan kalender">

## Menjalankan

Butuh [Node.js](https://nodejs.org) 22.22 ke atas, [pnpm](https://pnpm.io), dan PostgreSQL 14 ke atas dengan database bernama `menjadisehat`.

```bash
pnpm install
cp .env.example .env.local   # lalu isi DATABASE_URL
pnpm db:migrate              # buat tabelnya
pnpm db:seed                 # buat akun awal
pnpm dev                     # buka http://localhost:5173
```

### Akun awal

Aplikasi ini tidak punya halaman daftar. Akun awal dibuat lewat seeder di `db/seed.ts`, jadi ubah nama dan email di file itu dulu sebelum menjalankan `pnpm db:seed`. Akun berikutnya didaftarkan admin lewat **Profil > Kelola akun**.

| Nama  | Email                      | Password    | Admin |
| ----- | -------------------------- | ----------- | ----- |
| Fikri | `fikri@menjadisehat.local` | `abcdedfgh` | ya    |
| Zahra | `zahra@menjadisehat.local` | `abcdedfgh` | tidak |

Ganti password setelah login pertama lewat menu **Profil**. Seeder aman dijalankan berulang: email yang sudah ada dilewati dan password-nya tidak direset. Tapi kalau email akun sudah diganti lewat Profil, seeder akan membuat akun baru dengan email lama.

### Membuka di HP

```bash
pnpm hp
```

Perintah ini membuat versi build lalu menjalankannya di port 5173. Buka alamat `http://192.168.x.x:5173` yang muncul di terminal dari browser HP. HP dan laptop harus tersambung ke Wi-Fi yang sama, dan laptop harus tetap menyala. Setelah kode diubah, jalankan ulang perintahnya.

Supaya ada ikonnya di layar utama iPhone, buka alamat itu di Safari, ketuk tombol Bagikan, lalu pilih **Tambahkan ke Layar Utama**. Ikonnya tersambung ke alamat laptop, jadi kalau IP laptop berubah, hapus ikonnya lalu tambahkan lagi.

`pnpm dev` dan `pnpm hp` memakai port yang sama, jadi jalankan salah satu saja.

### Perintah lain

| Perintah         | Fungsi                                           |
| ---------------- | ------------------------------------------------ |
| `pnpm check`     | Cek lint dan format dengan Biome                 |
| `pnpm check:fix` | Sama, sekaligus memperbaiki yang bisa diperbaiki |
| `pnpm typecheck` | Cek tipe TypeScript                              |
| `pnpm test`      | Tes logika jadwal, riwayat, level, dan password  |
| `pnpm test:e2e`  | Menjalankan semua test scenario di browser       |
| `pnpm build`     | Membuat versi siap online di `build`             |
| `pnpm start`     | Menjalankan hasil build (port dari `PORT`)       |
| `pnpm db:status` | Cek koneksi dan daftar migration                 |
| `pnpm db:new`    | Membuat file migration baru                      |

## Fitur

- **Hari ini:** checklist sesuai jadwal. Kardio dicentang sekali, latihan otot dicentang per gerakan di tiap putaran. Hari yang sudah lewat masih bisa dicentang, hari yang belum tiba belum bisa.
- **Jadwal:** ubah jenis latihan, nama kegiatan kardio, durasi, dan jumlah putaran untuk tiap hari. Daftar latihan otot bisa ditambah, diubah, atau dihapus.
- **Riwayat:** kalender bulanan yang bisa digeser ke bulan sebelumnya dan bulan depan, jumlah latihan selesai, menit kardio, putaran otot, dan hitungan latihan beruntun.
- **Level:** lima level kebugaran yang dihitung dari riwayat, masing-masing dengan animasinya sendiri.
- **Lencana:** 12 lencana dari jumlah latihan, latihan beruntun, minggu penuh, kardio, dan putaran otot. Dihitung dari seluruh riwayat dan tidak hilang kalau berhenti. Daftarnya ada di `app/lib/badge/badge.const.ts`.
- **Perayaan:** setelah latihan satu hari selesai, muncul dialog dengan konfeti, lencana baru, dan naik level. Latihannya bisa dibagikan sebagai gambar. Kalau Kurangi Gerakan aktif di HP, konfetinya hanya memudar di tempat.
- **Tantangan mingguan:** target bersama 80% dari semua latihan di jadwal minggu itu. Pesertanya semua akun yang latihan dalam 28 hari terakhir, dan mereka bisa saling melihat nama dan jumlah latihan minggu itu.
- **Profil:** ubah nama, email, dan password. Ganti password mengeluarkan akun dari perangkat lain.
- **Pantau:** khusus admin. Daftar akun lain dengan level, latihan hari ini, dan latihan minggu ini. Ketuk namanya untuk melihat riwayatnya, tanpa bisa mengubah apa pun.
- **Admin:** mendaftarkan akun baru dan mengganti password akun yang lupa. Akun itu langsung dikeluarkan dari semua perangkatnya. Hanya bisa dibuka akun admin; akun lain mendapat 404.
- **Akun:** masuk dan keluar dengan email dan password. Tiap akun punya jadwal, checklist, dan level sendiri. Login bertahan 90 hari di tiap perangkat.
- **Tampilan:** terang jam 05.00–18.00 dan malam di luar jam itu, atau pilih sendiri lewat tombol di kanan atas.

## Jadwal awal

| Hari   | Latihan               |
| ------ | --------------------- |
| Senin  | Lari-jalan, 30 menit  |
| Selasa | Otot, 3 putaran       |
| Rabu   | Lari-jalan, 30 menit  |
| Kamis  | Otot, 3 putaran       |
| Jumat  | Istirahat             |
| Sabtu  | Lari-jalan, 30 menit  |
| Minggu | Otot, 3 putaran       |

Satu putaran otot: squat 10x, push-up 8x, glute bridge 12x, plank 20 detik.

Jadwal ini cukup diubah dari menu **Jadwal** di aplikasi. Nilai awalnya ada di `app/lib/plan/plan.const.ts`, dan disalin ke setiap akun baru.

## Level kebugaran

Level dihitung dari poin dalam 28 hari terakhir, jadi bisa naik dan bisa turun.

- 30 menit kardio = 1 poin, 3 putaran otot = 1 poin, maksimal 2 poin sehari.
- Latihan yang baru sebagian dicentang dihitung sebagian.
- Jadwal awal yang dijalankan penuh = 24 poin dalam 28 hari.

| Level | Nama        | Mulai dari | Animasi             |
| ----- | ----------- | ---------- | ------------------- |
| 1     | Pemanasan   | 0 poin     | Peregangan          |
| 2     | Mulai aktif | 3 poin     | Jalan               |
| 3     | Rutin       | 8 poin     | Lari                |
| 4     | Bugar       | 14 poin    | Squat dengan barbel |
| 5     | Prima       | 20 poin    | Lompat bintang      |

Batas poin dan nama level ada di `app/lib/fitness/fitness.const.ts`, gerakannya di `app/components/atoms/level-figure/level-figure.css`. Level ini mengukur seberapa rutin latihannya, bukan pemeriksaan kesehatan.

## Test scenario

Skenario untuk setiap halaman dan proses ada di [docs/test-scenario.md](docs/test-scenario.md). Semuanya bisa dijalankan otomatis dengan Playwright:

```bash
pnpm exec playwright install chromium --only-shell   # sekali saja
pnpm test:e2e                                        # jalankan semua
pnpm test:e2e -g LOGIN                               # sebagian, sesuai ID atau judul
pnpm test:e2e:docs                                   # jalankan semua dan perbarui dokumennya
pnpm exec playwright show-report                     # lihat hasil, termasuk screenshot yang gagal
```

- Dokumen itu dibuat dari tesnya, jadi jangan diedit langsung. Ubah tes di `tests/e2e/halaman` atau `tests/e2e/proses`, lalu jalankan `pnpm test:e2e:docs`.
- Tes memakai database sendiri, yaitu nama database di `DATABASE_URL` ditambah `_test` (`menjadisehat_test`). Database ini **dihapus dan dibuat ulang setiap kali tes dijalankan**; database asli tidak disentuh. User PostgreSQL-nya harus boleh membuat database.
- Port (5199) dan folder build (`build-e2e`) juga terpisah, jadi aman dijalankan selagi `pnpm dev` atau `pnpm hp` menyala.

## Cara kerja data

Semua data ada di PostgreSQL, jadi isinya sama di semua perangkat yang login dengan akun yang sama.

| Tabel                    | Isi                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------ |
| `auth.users`             | Nama, email (wajib huruf kecil, unik), hash password, tanggal mulai, dan tanda admin |
| `auth.sessions`          | Satu baris per perangkat yang login: hash token dari cookie dan waktu kedaluwarsanya |
| `workout.plan_versions`  | Versi jadwal tiap akun, berlaku mulai `starts_on`                                    |
| `workout.checks`         | Centangan tiap akun, satu baris per tanggal dan hal yang dicentang                   |
| `meta.schema_migrations` | Migration yang sudah dijalankan                                                      |

Schema `public` sengaja tidak dipakai. Di query dan migration, tulis tabel lengkap dengan schema-nya.

- Perubahan jadwal berlaku mulai hari itu. Jadwal lama tetap disimpan, jadi riwayat tidak ikut berubah.
- Daftar latihan otot dipakai bersama oleh semua hari otot dalam satu akun.
- Password dan token asli tidak pernah disimpan, hanya hash-nya.
- Pilihan tampilan (otomatis, terang, malam) disimpan di browser masing-masing.

## Struktur kode

React 19, TypeScript, React Router (mode framework), TanStack Query, Tailwind CSS v4, Iconify (ikon Lucide), postgres.js, Zod, Biome, Vitest, Playwright.

```
app/
  root.tsx              dokumen HTML, QueryClientProvider, halaman error
  routes.ts             daftar route
  routes/               layout, home (/), jadwal, riwayat, profil, admin, pantau, login, logout
    api/                workout, plan, checks, challenge (dipanggil TanStack Query)
  components/
    atoms/              button, card, icon, input, text-input, progress-bar, activity-icon, level-figure
    molecules/          stepper, segmented, week-day, exercise-check, dan lainnya
    organisms/          checklist, week-strip, weekly-schedule, exercise-list, dan lainnya
    templates/          app-layout, auth-layout
  hooks/                use-workout (query & mutation), use-now, use-theme, use-app-context
  lib/
    plan/               aturan jadwal, checklist, dan statistik (fungsi murni, ada tesnya)
    date/               fungsi tanggal
    query/              query client, queryKeys, queryService
    badge/              lencana dan hadiah (fungsi murni, ada tesnya)
    challenge/          tantangan mingguan
    fitness/            poin dan level kebugaran (fungsi murni, ada tesnya)
    auth/               cek login, buat akun, ubah profil, hash password, sesi (khusus server)
    api/                cek login dan isi request untuk route /api/* (khusus server)
    data/               query jadwal dan checklist (khusus server)
    db/                 koneksi PostgreSQL (khusus server)
    icons/              daftar ikon yang dipakai
    theme/, utils/
db/migrations/          migration SQL
db/seed.ts              akun awal
scripts/db.ts           alat migration dan seeder
tests/e2e/              test scenario: halaman/, proses/, dan support/ (data tes, langkah, pembuat dokumen)
docs/test-scenario.md   daftar skenario, dibuat dari tests/e2e
```

Aturan yang dipakai:

- Nama file kebab-case. Tiap komponen punya folder sendiri: `nama.tsx`, `nama.props.ts` kalau punya props sendiri, dan `index.ts`.
- Komponen hanya mengimpor dari tingkat yang sama atau di bawahnya: atoms, molecules, organisms, templates, routes.
- Ikon ditampilkan lewat atom `Icon`. Ikon baru didaftarkan dulu di `lib/icons/icons.const.ts`; hanya yang terdaftar yang masuk bundle, jadi ikon tetap tampil tanpa internet.
- Tanggal dan bulan yang dibuka disimpan di URL: `/?tanggal=2026-12-15` dan `/riwayat?bulan=2026-11`.

## Alur data

Komponen -> `hooks/use-workout.ts` -> `queryService` -> route `/api/*` -> `lib/data/data.server.ts` -> PostgreSQL.

- `userId` selalu diambil dari sesi login di server, tidak pernah dari request. Pengecualiannya hanya halaman khusus admin (`admin`, `pantau`), yang wajib memanggil `requireAdmin` dulu, dan tantangan mingguan, yang hanya mengirim nama dan jumlah latihan akun lain. Setiap query baru di `lib/data` wajib memfilter dengan `user_id`.
- File berakhiran `.server.ts` tidak bisa terbawa ke kode browser; build akan gagal kalau terimpor. Impor langsung filenya, jangan lewat `index.ts`.
- Halaman setelah login dirender di browser, karena bergantung pada jam dan pilihan tampilan di perangkat.

## Sebelum di-online-kan

- Pakai HTTPS. Cookie login otomatis jadi `secure` kalau hosting mengirim header `x-forwarded-proto`.
- Pastikan semua akun sudah mengganti password awalnya, karena password itu tertulis di repo ini.
- Percobaan login belum dibatasi. Batasi dulu.
- Di Supabase, schema `auth` sudah dipakai oleh Supabase sendiri dan punya tabel `users`. Ganti nama schema ini dulu kalau mau pakai Supabase.
- Password yang lupa diganti oleh admin. Kalau admin sendiri yang lupa, belum ada jalannya dari aplikasi.

## Lisensi

[MIT](LICENSE) © 2026 Fikri Gunawan
