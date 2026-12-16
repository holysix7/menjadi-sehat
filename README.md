# Menjadi Sehat

Aplikasi untuk memantau olahraga harian: jadwal mingguan, checklist, dan riwayat latihan. Bisa dibuka di HP dan laptop.

## Menjalankan

Butuh [Node.js](https://nodejs.org) 22.22 ke atas, [pnpm](https://pnpm.io), dan PostgreSQL 14 ke atas dengan database bernama `menjadisehat`.

```bash
pnpm install
cp .env.example .env.local   # lalu isi DATABASE_URL
pnpm db:migrate              # buat tabelnya
pnpm dev                     # buka http://localhost:5173
```

Buat akun lewat halaman Daftar. Tiap akun punya jadwal dan checklist sendiri.

### Membuka di HP

```bash
pnpm hp
```

Perintah ini membuat versi build lalu menjalankannya di port 5173. Buka alamat `http://192.168.x.x:5173` yang muncul di terminal dari browser HP. HP dan laptop harus tersambung ke Wi-Fi yang sama, dan laptop harus tetap menyala. Setelah kode diubah, jalankan ulang perintahnya.

`pnpm dev` dan `pnpm hp` memakai port yang sama, jadi jalankan salah satu saja.

### Perintah lain

| Perintah         | Fungsi                                           |
| ---------------- | ------------------------------------------------ |
| `pnpm check`     | Cek lint dan format dengan Biome                 |
| `pnpm check:fix` | Sama, sekaligus memperbaiki yang bisa diperbaiki |
| `pnpm typecheck` | Cek tipe TypeScript                              |
| `pnpm test`      | Tes logika jadwal dan riwayat (Vitest)           |
| `pnpm build`     | Membuat versi siap online di `build`             |
| `pnpm start`     | Menjalankan hasil build (port dari `PORT`)       |
| `pnpm db:status` | Cek koneksi dan daftar migration                 |
| `pnpm db:new`    | Membuat file migration baru                      |

## Fitur

- **Hari ini:** checklist sesuai jadwal. Kardio dicentang sekali, latihan otot dicentang per gerakan di tiap putaran. Hari yang sudah lewat masih bisa dicentang, hari yang belum tiba belum bisa.
- **Jadwal:** ubah jenis latihan, nama kegiatan kardio, durasi, dan jumlah putaran untuk tiap hari. Daftar latihan otot bisa ditambah, diubah, atau dihapus.
- **Riwayat:** kalender bulanan, jumlah latihan selesai, menit kardio, putaran otot, dan hitungan latihan beruntun.
- **Akun:** daftar, masuk, dan keluar dengan email dan password. Login bertahan 90 hari di tiap perangkat.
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

Jadwal ini cukup diubah dari menu **Jadwal** di aplikasi. Nilai awalnya ada di `app/lib/plan/plan.const.ts`, dan disalin ke setiap akun baru saat mendaftar.

## Cara kerja data

Semua data ada di PostgreSQL, jadi isinya sama di semua perangkat yang login dengan akun yang sama.

| Tabel           | Isi                                                                                  |
| --------------- | ------------------------------------------------------------------------------------ |
| `users`         | Nama, email (wajib huruf kecil, unik), hash password, dan tanggal mulai              |
| `sessions`      | Satu baris per perangkat yang login: hash token dari cookie dan waktu kedaluwarsanya |
| `plan_versions` | Versi jadwal tiap akun, berlaku mulai `starts_on`                                    |
| `checks`        | Centangan tiap akun, satu baris per tanggal dan hal yang dicentang                   |

- Perubahan jadwal berlaku mulai hari itu. Jadwal lama tetap disimpan, jadi riwayat tidak ikut berubah.
- Daftar latihan otot dipakai bersama oleh semua hari otot dalam satu akun.
- Password dan token asli tidak pernah disimpan, hanya hash-nya.
- Pilihan tampilan (otomatis, terang, malam) disimpan di browser masing-masing.

## Struktur kode

React 19, TypeScript, React Router (mode framework), TanStack Query, Tailwind CSS v4, Iconify (ikon Lucide), postgres.js, Zod, Biome, Vitest.

```
app/
  root.tsx              dokumen HTML, QueryClientProvider, halaman error
  routes.ts             daftar route
  routes/               layout, home (/), jadwal, riwayat, login, daftar, logout
    api/                workout, plan, checks (dipanggil TanStack Query)
  components/
    atoms/              button, card, icon, input, text-input, progress-bar, activity-icon
    molecules/          stepper, segmented, week-day, exercise-check, dan lainnya
    organisms/          checklist, week-strip, weekly-schedule, exercise-list, dan lainnya
    templates/          app-layout, auth-layout
  hooks/                use-workout (query & mutation), use-now, use-theme, use-app-context
  lib/
    plan/               aturan jadwal, checklist, dan statistik (fungsi murni, ada tesnya)
    date/               fungsi tanggal
    query/              query client, queryKeys, queryService
    auth/               daftar, cek login, hash password, sesi (khusus server)
    api/                cek login dan isi request untuk route /api/* (khusus server)
    data/               query jadwal dan checklist (khusus server)
    db/                 koneksi PostgreSQL (khusus server)
    icons/              daftar ikon yang dipakai
    theme/, utils/
db/migrations/          migration SQL
scripts/db.ts           alat migration
```

Aturan yang dipakai:

- Nama file kebab-case. Tiap komponen punya folder sendiri: `nama.tsx`, `nama.props.ts` kalau punya props sendiri, dan `index.ts`.
- Komponen hanya mengimpor dari tingkat yang sama atau di bawahnya: atoms, molecules, organisms, templates, routes.
- Ikon ditampilkan lewat atom `Icon`. Ikon baru didaftarkan dulu di `lib/icons/icons.const.ts`; hanya yang terdaftar yang masuk bundle, jadi ikon tetap tampil tanpa internet.
- Tanggal dan bulan yang dibuka disimpan di URL: `/?tanggal=2026-12-15` dan `/riwayat?bulan=2026-11`.

## Alur data

Komponen -> `hooks/use-workout.ts` -> `queryService` -> route `/api/*` -> `lib/data/data.server.ts` -> PostgreSQL.

- `userId` selalu diambil dari sesi login di server, tidak pernah dari request. Setiap query baru di `lib/data` wajib memfilter dengan `user_id`.
- File berakhiran `.server.ts` tidak bisa terbawa ke kode browser; build akan gagal kalau terimpor. Impor langsung filenya, jangan lewat `index.ts`.
- Halaman setelah login dirender di browser, karena bergantung pada jam dan pilihan tampilan di perangkat.

## Sebelum di-online-kan

- Pakai HTTPS. Cookie login otomatis jadi `secure` kalau hosting mengirim header `x-forwarded-proto`.
- Halaman Daftar terbuka untuk siapa saja, dan percobaan login belum dibatasi. Batasi keduanya dulu.
- Belum ada fitur lupa password.
