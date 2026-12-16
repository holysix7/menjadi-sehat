# Deployment gratis

Aplikasi di **Vercel** (paket Hobby), database di **Neon** (paket Free). Keduanya di Singapura supaya cepat dari Indonesia. Kuota di halaman ini dicek 16 Desember 2026.

Urutannya penting: password awal (`abcdedfgh`) tertulis di repo, jadi ganti dulu sebelum aplikasinya bisa dibuka orang lain.

## 1. Siapkan akun dan kode

1. Buka aplikasi di laptop (`pnpm dev`), login ke tiap akun, lalu ganti password lewat menu **Profil**. Pakai password yang panjang dan tidak dipakai di tempat lain.
2. Pastikan semua perubahan sudah di-push ke branch `main` di GitHub, termasuk `vercel.json` dan `react-router.config.ts`.

## 2. Buat database di Neon

1. Daftar di [neon.com](https://neon.com), lalu buat project baru. Pilih region **AWS Asia Pacific (Singapore)**. Region tidak bisa diganti setelah project dibuat.
2. Klik **Connect**. Di sana ada dua alamat, dan dua-duanya dipakai:

   | Alamat | Ciri | Dipakai untuk |
   | --- | --- | --- |
   | Direct | **Connection pooling** dimatikan | Migration dan pindah data dari laptop |
   | Pooled | Ada `-pooler` di nama host | Aplikasi di Vercel |

3. Simpan alamat **direct** di file `.env.neon.local` di folder project. File ini tidak ikut ke GitHub.

   ```bash
   NEON_URL='postgresql://USER:PASSWORD@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require'
   ```

Jangan mengganti `DATABASE_URL` di `.env.local` dengan alamat Neon. `.env.local` tetap untuk database di laptop, dan `pnpm test:e2e` juga memakainya.

Kalau memakai Neon CLI, `neon link`, `neon checkout`, `neon deploy`, dan `neon env pull` menimpa `DATABASE_URL` di `.env.local`. Tambahkan `--no-env-pull` pada tiga perintah pertama, dan `--file .env.neon.local` pada yang terakhir.

## 3. Isi database

Pilih salah satu.

### A. Pindahkan data dari laptop (disarankan)

Akun, password yang sudah diganti, jadwal, dan riwayat ikut semua. Sesi login tidak ikut, jadi semua orang login ulang.

```bash
source .env.neon.local
pg_dump --no-owner --no-privileges --exclude-table-data=auth.sessions menjadisehat \
  | psql "$NEON_URL" -v ON_ERROR_STOP=1 --single-transaction
DATABASE_URL="$NEON_URL" pnpm db:status
```

`db:status` harus menampilkan `[x]` di semua migration. Perintah ini untuk database yang masih kosong. Kalau gagal di tengah, tidak ada yang tersimpan, jadi aman diulang.

### B. Mulai dari kosong

```bash
source .env.neon.local
DATABASE_URL="$NEON_URL" pnpm db:migrate
DATABASE_URL="$NEON_URL" pnpm db:seed
DATABASE_URL="$NEON_URL" pnpm dev
```

Perintah terakhir membuka aplikasi di laptop dengan database Neon. Login ke tiap akun dan ganti password-nya sebelum lanjut ke langkah 4.

## 4. Deploy aplikasi di Vercel

1. Daftar di [vercel.com](https://vercel.com) dengan akun GitHub, pilih paket **Hobby**.
2. Pilih **Add New > Project**, lalu impor repo `menjadi-sehat`. Framework terdeteksi sebagai React Router; pengaturan build tidak perlu diubah.
3. Di **Environment Variables**, tambahkan `DATABASE_URL` berisi alamat **pooled** dari Neon. Pilih jenis **Secret** dan hanya environment **Production**.
4. Klik **Deploy**.
5. Buka **Settings > Environment Variables** dan pastikan **Enable access to System Environment Variables** tercentang. Kalau tadinya belum, centang lalu **Redeploy** dari menu Deployments. Tanpa ini, login bisa ditolak dengan error 400.
6. Buka alamat `https://NAMA.vercel.app`, login, centang satu latihan, lalu muat ulang. Centangannya harus tetap ada.

Peringatan "`vercelPreset()` was not detected" di log build boleh diabaikan. Preset itu belum mendukung React Router 8, dan aplikasi ini jalan tanpa preset.

## 5. Batasi percobaan login

Aplikasi belum membatasi percobaan login sendiri, jadi pakai firewall Vercel. Paket Hobby dapat satu aturan rate limit.

1. Buka project di Vercel, lalu **Firewall > Configure > New Rule**.
2. Buat dua syarat **If**: **Request Path** *starts with* `/login`, dan **Method** *equals* `POST`.
3. Di **Then** pilih **Rate Limit**, **Fixed Window**, 600 detik, 10 request, dengan kunci **IP Address**.
4. Biarkan aksinya **Too Many Requests (429)**, simpan, lalu **Review Changes > Publish**.

## 6. Pasang di HP

1. Hapus ikon lama yang tersambung ke alamat laptop.
2. Buka `https://NAMA.vercel.app` di Safari, ketuk **Bagikan**, lalu **Tambahkan ke Layar Utama**.

Laptop tidak perlu menyala lagi. Mulai sekarang catat latihan di alamat ini, karena database laptop dan Neon tidak saling tersambung.

## Memperbarui aplikasi

Setiap push ke `main` otomatis di-deploy. Kalau ada file baru di `db/migrations`, jalankan migration dulu, baru push:

```bash
source .env.neon.local
DATABASE_URL="$NEON_URL" pnpm db:migrate
```

Kalau versi baru bermasalah, buka **Deployments** di Vercel dan kembalikan ke deployment sebelumnya. Ini hanya mengembalikan kode, bukan isi database.

## Cadangan data

Paket Free Neon hanya bisa mundur paling lama 6 jam. Simpan cadangan sendiri sesekali:

```bash
source .env.neon.local
pg_dump --no-owner --no-privileges "$NEON_URL" > ~/menjadisehat-$(date +%F).sql
```

`pg_dump` harus sama atau lebih baru dari versi PostgreSQL di Neon. Kalau muncul "server version mismatch", pasang versi PostgreSQL yang lebih baru di laptop. Simpan file ini di luar folder project, karena isinya data pribadi.

## Batas paket gratis

| Layanan | Batas | Kalau habis |
| --- | --- | --- |
| Neon Free | 1 GB data, 100 CU-jam, dan 5 GB transfer per bulan | Database berhenti sampai bulan berikutnya |
| Vercel Hobby | 1 juta request dan 4 jam CPU per bulan | Aplikasi berhenti, biasanya sampai 30 hari |

Untuk dua orang, batas ini jauh dari habis. Database Neon tidur setelah 5 menit tidak dipakai, jadi pembukaan pertama terasa sedikit lebih lama.

Sumber: [paket Neon](https://neon.com/docs/introduction/plans), [connection pooling Neon](https://neon.com/docs/connect/connection-pooling), [paket Hobby Vercel](https://vercel.com/docs/plans/hobby), [React Router di Vercel](https://vercel.com/docs/frameworks/frontend/react-router), [rate limit Vercel](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting).

## Kalau ada masalah

| Gejala | Penyebab |
| --- | --- |
| Login gagal dengan error 400 | Langkah 4 nomor 5 belum dilakukan, atau aplikasi dibuka bukan dari alamat produksi (misalnya alamat preview) |
| "Ada yang error" setelah login | `DATABASE_URL` salah atau belum diisi. Lihat **Logs** di Vercel. Setelah diganti, harus **Redeploy** |
| "Email atau password salah" padahal benar | Akunnya belum ada di Neon. Ulangi langkah 3 |
| `relation "auth.users" does not exist` di Logs | Migration belum dijalankan di Neon |
