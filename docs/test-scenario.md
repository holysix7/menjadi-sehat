# Test scenario

> Dibuat otomatis dari `tests/e2e` oleh `pnpm test:e2e:docs`. Jangan diedit langsung, ubah tesnya.

115 skenario. Jenisnya: positif (alur normal), negatif (harus ditolak atau gagal dengan rapi), dan batas (kasus pinggir).

Kecuali disebutkan lain, jam di perangkat adalah Rabu, 16 Desember 2026 pukul 10.00 WIB, dan akunnya baru dengan jadwal awal.

## Halaman Admin

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| ADMIN-001 | positif | Membuka halaman Admin dari Profil | Diketahui sudah login sebagai admin<br>Diketahui ada akun Ani<br>Ketika menekan "Kelola akun" di Profil<br>Maka semua akun tampil, dan hanya admin yang diberi tanda |
| ADMIN-002 | positif | Mendaftarkan akun baru | Diketahui sudah login sebagai admin<br>Ketika mengisi nama, email dengan huruf besar, dan password awal<br>Maka muncul pesan berhasil, kolomnya kosong, dan akunnya masuk daftar<br>Maka akun itu bisa login dengan jadwal awal, dan bukan admin |
| ADMIN-003 | negatif | Email sudah terdaftar | Diketahui sudah login sebagai admin<br>Diketahui ada akun Ani<br>Ketika mendaftarkan akun lain dengan email Ani<br>Maka ditolak, isiannya tidak hilang, dan akun Ani tidak berubah |
| ADMIN-004 | negatif | Data akun baru tidak valid | Diketahui sudah login sebagai admin<br>Diketahui pemeriksaan di browser dilewati<br>Maka server menolak nama kosong, email salah, dan password 7 karakter |
| ADMIN-005 | positif | Mengganti password yang lupa | Diketahui sudah login sebagai admin<br>Diketahui Ani masih login di HP-nya dan sudah latihan hari ini<br>Ketika admin menyimpan password baru untuk Ani<br>Maka muncul pesan berhasil dan formnya tertutup<br>Maka HP Ani keluar, password lama ditolak, dan password baru membuka data yang sama<br>Maka admin tetap login |
| ADMIN-006 | negatif | Password pengganti terlalu pendek | Diketahui sudah login sebagai admin<br>Ketika menyimpan password 7 karakter untuk Ani tanpa lewat pemeriksaan browser<br>Maka ditolak, formnya tetap terbuka, dan password lama Ani tetap berlaku |
| ADMIN-007 | batas | Password admin sendiri | Diketahui sudah login sebagai admin<br>Maka di baris sendiri hanya ada tombol ke Profil<br>Ketika mengirim penggantian password sendiri langsung ke server<br>Maka password lama tetap berlaku |
| ADMIN-008 | negatif | Akun biasa tidak bisa membuka halaman Admin | Diketahui sudah login sebagai admin<br>Diketahui Ani, yang bukan admin, login di HP-nya<br>Maka tidak ada "Kelola akun" di Profil, dan /admin dijawab 404<br>Ketika Ani mendaftarkan akun dan mengganti password admin langsung ke server<br>Maka dua-duanya ditolak dan tidak ada yang berubah |

## Halaman Hari ini

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| HARI-001 | positif | Menampilkan latihan sesuai jadwal | Diketahui sudah login di hari Rabu<br>Ketika membuka Hari ini<br>Maka tampil tanggal hari ini, Lari-jalan 30 menit, dan 0 dari 6 latihan selesai |
| HARI-002 | positif | Mencentang kardio | Diketahui sedang di Hari ini<br>Ketika menekan "Sudah lari-jalan 30 menit"<br>Maka hari ini selesai, dan tetap selesai setelah halaman dimuat ulang |
| HARI-003 | positif | Membatalkan centangan | Diketahui latihan hari ini sudah dicentang<br>Ketika menekan "Selesai. Ketuk untuk batal"<br>Maka latihan kembali belum selesai, juga setelah dimuat ulang |
| HARI-004 | positif | Mencentang satu gerakan otot | Diketahui sedang di hari otot (Selasa kemarin)<br>Ketika mencentang Squat di Putaran 1<br>Maka hitungannya 1/12 dan hari itu sebagian selesai, tanpa ikut mencentang putaran lain |
| HARI-005 | positif | Centang semua gerakan otot | Diketahui baru Squat Putaran 1 yang dicentang di hari otot<br>Ketika menekan "Centang semua"<br>Maka semua gerakan tercentang (12/12) dan hari itu selesai |
| HARI-006 | positif | Mengisi latihan hari yang sudah lewat | Diketahui sedang di Hari ini<br>Ketika mengetuk hari Senin lalu mencentang latihannya<br>Maka tanggal 14 selesai dengan keterangan "Sudah lewat", sedangkan hari ini tetap belum |
| HARI-007 | negatif | Hari yang belum tiba tidak bisa dicentang | Diketahui sudah login<br>Ketika membuka Kamis besok<br>Maka semua centangan terkunci dan tidak ada tombol selesai |
| HARI-008 | batas | Hari istirahat | Diketahui sudah login<br>Ketika membuka hari Jumat<br>Maka tampil keterangan istirahat tanpa tombol apa pun |
| HARI-009 | positif | Pindah minggu lalu kembali ke hari ini | Diketahui sedang di Hari ini<br>Ketika menekan Minggu sebelumnya<br>Maka tampil hari yang sama seminggu sebelumnya<br>Ketika menekan "Ke hari ini"<br>Maka kembali ke tanggal hari ini |
| HARI-010 | batas | Hari terlewat hanya dihitung sejak aplikasi dipakai | Diketahui akun mulai dipakai Selasa, 15 Desember dan belum pernah mencentang<br>Ketika membuka Hari ini<br>Maka Selasa terlewat, sedangkan Senin dan Rabu hanya belum dikerjakan |
| HARI-011 | batas | Hitungan beruntun melewati hari istirahat | Diketahui 6 latihan terakhir selesai, dan di antaranya ada Jumat istirahat<br>Ketika membuka Hari ini<br>Maka tertulis 6x beruntun |
| HARI-012 | negatif | Tanggal di alamat tidak valid | Diketahui sudah login<br>Ketika membuka tanggal yang tidak ada, yaitu 31 Februari<br>Maka yang tampil adalah hari ini |
| HARI-013 | batas | Hari berganti saat aplikasi masih terbuka | Diketahui aplikasi terbuka hari Rabu pukul 23.59<br>Ketika aplikasi dibuka lagi lewat tengah malam<br>Maka otomatis pindah ke Kamis dengan latihan otot |
| HARI-014 | positif | Membuka halaman lain lewat menu | Diketahui sedang di Hari ini<br>Maka menu Jadwal, Riwayat, Profil, dan Hari ini membuka halamannya masing-masing |

## Halaman Jadwal

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| JADWAL-001 | positif | Menampilkan jadwal seminggu dan daftar latihan | Diketahui sudah login dan sedang di Jadwal<br>Maka tampil 7 hari sesuai jadwal awal, dengan tanda di hari ini<br>Maka tampil 4 latihan otot |
| JADWAL-002 | positif | Mengganti jenis latihan hari ini | Diketahui sudah login dan sedang di Jadwal<br>Ketika mengganti Rabu dari Kardio ke Otot<br>Maka checklist Hari ini berubah jadi latihan otot |
| JADWAL-003 | positif | Mengubah nama kegiatan dan durasi kardio | Diketahui sudah login dan sedang di Jadwal<br>Ketika mengubah Rabu jadi "Bersepeda" selama 35 menit<br>Maka perubahannya tersimpan dan dipakai di Hari ini |
| JADWAL-004 | positif | Mengubah jumlah putaran otot | Diketahui sudah login dan sedang di Jadwal<br>Ketika menambah putaran hari Kamis jadi 4<br>Maka checklist Kamis punya 4 putaran |
| JADWAL-005 | batas | Durasi di luar batas | Diketahui sudah login dan sedang di Jadwal<br>Diketahui pengaturan hari Rabu terbuka<br>Ketika mengetik durasi 999<br>Maka durasi jadi 300 dan tombol tambah mati<br>Ketika mengetik durasi 0<br>Maka durasi jadi 1 dan tombol kurangi mati<br>Ketika mengosongkan durasi<br>Maka durasi kembali ke nilai sebelumnya |
| JADWAL-006 | batas | Nama kegiatan dikosongkan | Diketahui sudah login dan sedang di Jadwal<br>Ketika menghapus nama kegiatan hari Rabu<br>Maka namanya jadi "Kardio" |
| JADWAL-007 | batas | Perubahan jadwal tidak mengubah riwayat | Diketahui sudah login dan sedang di Jadwal<br>Diketahui latihan otot Selasa kemarin sudah selesai<br>Ketika mengganti Selasa jadi Istirahat dan menghapus Squat<br>Maka Selasa kemarin tetap latihan otot 12/12, dan Selasa depan istirahat |
| JADWAL-008 | positif | Menambah latihan otot | Diketahui sudah login dan sedang di Jadwal<br>Ketika menekan "Tambah latihan"<br>Maka muncul baris baru yang namanya langsung bisa diketik<br>Ketika mengetik "Lunges"<br>Maka Lunges 10x muncul di tiap putaran hari otot |
| JADWAL-009 | positif | Mengubah jumlah dan satuan latihan | Diketahui sudah login dan sedang di Jadwal<br>Ketika mengubah Squat jadi 11 detik<br>Maka checklist hari otot menampilkan "Squat 11 detik" |
| JADWAL-010 | positif | Menghapus latihan | Diketahui sudah login dan sedang di Jadwal<br>Ketika menghapus Plank<br>Maka Plank hilang dari daftar dan dari checklist hari otot |
| JADWAL-011 | batas | Semua latihan dihapus | Diketahui sudah login dan sedang di Jadwal<br>Diketahui hari ini diganti jadi Otot<br>Ketika menghapus keempat latihan<br>Maka hari otot tetap bisa diselesaikan dengan satu tombol |
| JADWAL-012 | negatif | Lebih dari 50 latihan | Diketahui sudah login dan sedang di Jadwal<br>Diketahui sudah ada 50 latihan<br>Ketika menambah satu latihan lagi<br>Maka muncul pesan "Maksimal 50 latihan" dan daftarnya tetap 50 |
| JADWAL-013 | positif | Kardio dengan target jarak | Diketahui sudah login dan sedang di Jadwal<br>Ketika mengganti target Rabu dari Durasi ke Jarak 4,5 km<br>Maka Hari ini memakai target 4,5 km dan bisa dicentang<br>Maka Riwayat mencatat 4,5 km kardio dan 1,5 poin, tanpa menambah menit |
| JADWAL-014 | batas | Jarak di luar batas | Diketahui sudah login dan sedang di Jadwal<br>Diketahui target hari Rabu memakai jarak<br>Ketika mengetik jarak 500, lalu 0<br>Maka jaraknya jadi 100, lalu 0,5, dan tombol kurangi mati<br>Ketika menekan tombol tambah<br>Maka jaraknya naik 0,5 km |
| JADWAL-015 | batas | Jadwal lama yang belum punya target jarak | Diketahui sudah login dan sedang di Jadwal<br>Diketahui jadwal tersimpan sebelum ada pilihan durasi atau jarak<br>Maka tetap terbaca sebagai durasi 30 menit, dan bisa diganti ke jarak 3 km |

## Halaman Masuk

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| LOGIN-001 | positif | Masuk dengan email dan password yang benar | Ketika mengisi email dan password yang benar<br>Maka halaman Hari ini terbuka dengan nama akun di atasnya |
| LOGIN-002 | batas | Email ditulis dengan huruf besar | Ketika mengisi email yang sama dengan huruf besar semua<br>Maka tetap berhasil masuk |
| LOGIN-003 | negatif | Password salah | Ketika mengisi email yang benar dengan password yang salah<br>Maka muncul pesan "Email atau password salah." dan tetap di halaman Masuk |
| LOGIN-004 | negatif | Email tidak terdaftar | Ketika mengisi email yang tidak terdaftar<br>Maka pesannya sama dengan password salah, jadi tidak membocorkan email mana yang terdaftar |
| LOGIN-005 | negatif | Form kosong atau format email salah | Ketika menekan Masuk dengan form kosong, lalu dengan email tanpa @<br>Maka form tidak terkirim dan tetap di halaman Masuk |
| LOGIN-006 | batas | Membuka halaman Masuk padahal sudah login | Diketahui sudah login<br>Ketika membuka /login<br>Maka langsung diarahkan ke Hari ini |
| LOGIN-007 | negatif | Tidak ada halaman daftar | Ketika membuka halaman Masuk<br>Maka tidak ada link daftar, dan /daftar dijawab 404 |

## Halaman Pantau

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| PANTAU-001 | positif | Daftar akun lain | Diketahui login sebagai admin, dan Ani sudah menyelesaikan 4 latihan terakhir<br>Ketika membuka menu Pantau<br>Maka tampil level, latihan hari ini, dan latihan minggu ini milik Ani<br>Maka akun admin sendiri tidak ada di daftar |
| PANTAU-002 | positif | Riwayat satu akun | Diketahui login sebagai admin, dan Ani sudah menyelesaikan 4 latihan terakhir<br>Ketika mengetuk Ani<br>Maka tampil riwayat Ani, bukan riwayat admin<br>Maka hanya bisa dilihat: tanggal tidak bisa dibuka dan level tidak bisa dibagikan<br>Ketika menggeser kalender ke kanan<br>Maka tampil November 2026 milik Ani, dan menu Pantau tetap aktif |
| PANTAU-003 | negatif | Akun tidak ada | Diketahui login sebagai admin, dan Ani sudah menyelesaikan 4 latihan terakhir<br>Maka id yang tidak terdaftar dan id asal-asalan dijawab 404 |
| PANTAU-004 | negatif | Akun biasa tidak bisa memantau | Diketahui login sebagai admin, dan Ani sudah menyelesaikan 4 latihan terakhir<br>Diketahui Ani, yang bukan admin, login di HP-nya<br>Maka menu Pantau tidak ada<br>Maka daftar dan riwayat admin dijawab 404, termasuk lewat permintaan data langsung |

## Halaman Profil

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| PROFIL-001 | positif | Menampilkan data akun | Diketahui sudah login dan sedang di Profil<br>Maka nama dan email akun sudah terisi, sedangkan kolom password kosong |
| PROFIL-002 | positif | Mengubah nama | Diketahui sudah login dan sedang di Profil<br>Ketika mengganti nama jadi "Budi Santoso"<br>Maka muncul pesan tersimpan dan nama di bagian atas ikut berubah |
| PROFIL-003 | positif | Mengubah email | Diketahui sudah login dan sedang di Profil<br>Ketika mengganti email<br>Maka login berikutnya memakai email baru, dan email lama ditolak |
| PROFIL-004 | negatif | Email sudah dipakai akun lain | Diketahui sudah login dan sedang di Profil<br>Diketahui ada akun lain<br>Ketika mengganti email jadi email akun itu<br>Maka muncul pesan "Email ini sudah dipakai akun lain." dan email tidak berubah |
| PROFIL-005 | negatif | Nama hanya berisi spasi | Diketahui sudah login dan sedang di Profil<br>Ketika mengganti nama jadi spasi saja<br>Maka muncul pesan "Nama wajib diisi" dan nama tidak berubah |
| PROFIL-006 | positif | Mengganti password | Diketahui sudah login dan sedang di Profil<br>Ketika mengisi password sekarang dan password baru<br>Maka muncul pesan berhasil dan kolomnya dikosongkan<br>Maka login berikutnya memakai password baru, dan password lama ditolak |
| PROFIL-007 | negatif | Password sekarang salah | Diketahui sudah login dan sedang di Profil<br>Ketika mengisi password sekarang yang salah<br>Maka muncul pesan "Password sekarang salah." dan password lama tetap berlaku |
| PROFIL-008 | negatif | Password baru terlalu pendek | Diketahui sudah login dan sedang di Profil<br>Ketika mengirim password baru 7 karakter tanpa lewat pemeriksaan browser<br>Maka server menolaknya dan password lama tetap berlaku |
| PROFIL-009 | positif | Ganti password mengeluarkan perangkat lain | Diketahui sudah login dan sedang di Profil<br>Diketahui akun yang sama juga login di perangkat lain<br>Ketika mengganti password di perangkat ini<br>Maka perangkat lain diminta login lagi, sedangkan perangkat ini tetap masuk |

## Halaman Riwayat

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| RIWAYAT-001 | positif | Ringkasan bulan | Diketahui 5 latihan terakhir selesai: 3 kardio dan 2 otot<br>Ketika membuka Riwayat<br>Maka tertulis 5 latihan selesai, 90 menit kardio, 6 putaran otot, dan 5 beruntun |
| RIWAYAT-002 | positif | Status tiap tanggal di kalender | Diketahui hari ini selesai, dan kemarin baru satu gerakan<br>Ketika membuka Riwayat<br>Maka kalender membedakan selesai, sebagian, terlewat, istirahat, dan belum dikerjakan |
| RIWAYAT-003 | positif | Pindah bulan | Diketahui ada satu kardio selesai di 30 November<br>Ketika menekan Bulan sebelumnya<br>Maka tampil November 2026 dengan 1 latihan selesai<br>Ketika menekan Bulan berikutnya dua kali<br>Maka tampil jadwal Januari 2027, dan tombol Bulan berikutnya mati |
| RIWAYAT-004 | positif | Membuka satu tanggal dari kalender | Diketahui sedang di Riwayat<br>Ketika mengetuk tanggal 8<br>Maka checklist tanggal itu terbuka |
| RIWAYAT-005 | negatif | Bulan di alamat tidak valid | Diketahui sudah login<br>Ketika membuka bulan ke-13<br>Maka yang tampil adalah bulan ini |
| RIWAYAT-006 | positif | Menggeser kalender dengan jari | Diketahui sedang di Riwayat bulan Desember<br>Ketika menggeser kalender ke kanan<br>Maka tampil November 2026, dan tidak ada tanggal yang ikut terbuka<br>Ketika menggeser ke kiri dua kali<br>Maka tampil Januari 2027 |
| RIWAYAT-007 | batas | Geseran yang tidak memindah bulan | Diketahui sedang di Riwayat bulan depan<br>Ketika menggeser ke kiri, menggeser sedikit ke kanan, dan menggulir halaman<br>Maka tetap di Januari 2027, dan kalendernya kembali ke tempat semula |
| RIWAYAT-008 | negatif | Bulan terlalu jauh di alamat | Diketahui sudah login<br>Ketika membuka dua bulan ke depan lewat alamat<br>Maka yang tampil adalah bulan ini |
| RIWAYAT-009 | positif | Lencana | Diketahui satu minggu penuh selesai sebulan lalu, lalu berhenti<br>Ketika membuka Riwayat<br>Maka lencana yang sudah didapat tetap ada walaupun latihannya sudah lama<br>Maka yang belum didapat menampilkan sudah sampai mana |

## Halaman tidak ditemukan

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| 404-001 | negatif | Membuka alamat yang tidak ada | Diketahui sudah login<br>Ketika membuka alamat yang salah ketik<br>Maka tampil "Halaman ini nggak ada", dan tombolnya membuka Hari ini |

## Proses API

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| API-001 | negatif | Memanggil API tanpa login | Maka workout, challenge, plan, dan checks semuanya dijawab 401 |
| API-002 | negatif | Mengirim data yang tidak valid | Diketahui sudah login<br>Maka checks menolak tanggal yang tidak ada, daftar kosong, dan isi yang bukan JSON<br>Maka challenge menolak tanggal yang kosong atau tidak ada<br>Maka plan menolak jadwal yang tidak 7 hari dan durasi atau jarak di luar batas |
| API-003 | negatif | Mencoba mengubah data akun lain | Diketahui login sebagai Budi, dan ada akun Ani<br>Ketika Budi mengirim centangan dengan id akun Ani di dalamnya<br>Maka yang tercatat tetap akun Budi, dan data Ani tidak berubah |

## Proses database

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| DB-001 | batas | Migration dijalankan ulang | Ketika menjalankan db:migrate di database yang sudah lengkap<br>Maka tidak ada yang diubah, dan db:status menandai semua migration sudah jalan |
| DB-002 | positif | Akun dari seeder bisa langsung dipakai | Ketika menjalankan db:seed<br>Maka akun pertama bisa login dengan password default, sudah punya jadwal awal, dan jadi satu-satunya admin |
| DB-003 | batas | Seeder dijalankan ulang | Diketahui akun terakhir dari seeder sudah mengganti password<br>Ketika menjalankan db:seed lagi<br>Maka akun tidak dobel dan password barunya tetap berlaku |
| DB-004 | negatif | Tabel tidak ditaruh di schema public | Maka users dan sessions ada di auth, data latihan di workout, dan public kosong |

## Proses hitung level kebugaran

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| LEVEL-001 | positif | Akun baru mulai dari level 1 | Diketahui belum pernah latihan<br>Ketika membuka Hari ini lalu mengetuk lencana level<br>Maka Riwayat terbuka dengan level Pemanasan, 0 poin, dan 3 poin lagi ke Mulai aktif |
| LEVEL-002 | positif | Naik ke level 2, Mulai aktif | Diketahui 2 latihan terakhir selesai (2 poin)<br>Ketika satu latihan lagi selesai<br>Maka level jadi Mulai aktif dengan animasinya sendiri |
| LEVEL-003 | positif | Naik ke level 3, Rutin | Diketahui 7 latihan terakhir selesai (7 poin)<br>Ketika satu latihan lagi selesai<br>Maka level jadi Rutin dengan animasinya sendiri |
| LEVEL-004 | positif | Naik ke level 4, Bugar | Diketahui 13 latihan terakhir selesai (13 poin)<br>Ketika satu latihan lagi selesai<br>Maka level jadi Bugar dengan animasinya sendiri |
| LEVEL-005 | positif | Naik ke level 5, Prima | Diketahui 19 latihan terakhir selesai (19 poin)<br>Ketika satu latihan lagi selesai<br>Maka level jadi Prima dengan animasinya sendiri |
| LEVEL-006 | positif | Level naik begitu latihan dicentang | Diketahui sudah punya 2 poin dan sedang di Hari ini<br>Ketika mencentang latihan hari ini<br>Maka lencana langsung jadi level 2 tanpa memuat ulang |
| LEVEL-007 | batas | Latihan sebagian dihitung sebagian | Diketahui kemarin menyelesaikan 6 dari 12 gerakan otot<br>Ketika membuka Riwayat<br>Maka poinnya 0,5 |
| LEVEL-008 | batas | Level turun setelah berhenti latihan | Diketahui latihan penuh sampai 30 November, lalu berhenti<br>Ketika membuka Riwayat di 16 Desember<br>Maka level sekarang turun ke Rutin (10 poin)<br>Ketika membuka bulan November<br>Maka level di akhir November tetap tercatat Prima |
| LEVEL-009 | positif | Melihat syarat dan animasi level lain | Diketahui sedang di Riwayat dengan level 1<br>Ketika mengetuk level 5<br>Maka tampil Prima dengan animasinya dan syarat 20 poin<br>Ketika mengetuk level 1<br>Maka kembali ke level sendiri |
| LEVEL-010 | batas | Animasi dimatikan di pengaturan perangkat | Diketahui perangkat memakai mode kurangi gerakan<br>Ketika membuka Riwayat<br>Maka figur level tetap tampil tapi diam |
| LEVEL-011 | positif | Membagikan level | Diketahui level 4 Bugar, di HP yang punya menu share<br>Ketika menekan "Bagikan level"<br>Maka gambar kartu levelnya tampil dulu, ukuran 1080x1350<br>Ketika menekan "Bagikan"<br>Maka gambar PNG dikirim ke menu share dan dialognya tertutup |
| LEVEL-012 | batas | Browser tanpa menu share | Diketahui browser tidak punya menu share, misalnya lewat http<br>Ketika menekan "Bagikan level"<br>Maka yang tersedia hanya "Simpan gambar", dan gambarnya terunduh |
| LEVEL-013 | negatif | Menu share ditutup atau gagal | Diketahui menu share ditutup tanpa memilih, lalu gagal di percobaan berikutnya<br>Maka saat ditutup, tidak ada pesan error<br>Maka saat gagal, muncul saran untuk menyimpan gambarnya |

## Proses motivasi

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| MOTIVASI-001 | positif | Mendapat lencana baru | Diketahui belum pernah latihan<br>Ketika menyelesaikan latihan hari ini<br>Maka muncul dialog dengan "Lencana baru: Latihan pertama"<br>Ketika menekan "Lihat lencana"<br>Maka Riwayat terbuka langsung di bagian Lencana |
| MOTIVASI-002 | positif | Naik level | Diketahui dua latihan terakhir selesai, jadi kurang satu poin ke level 2<br>Ketika menyelesaikan latihan hari ini<br>Maka dialognya menyebut level baru, dan bisa ditutup |
| MOTIVASI-003 | positif | Latihan biasa | Diketahui kemarin sudah latihan, dan hari ini tidak ada lencana atau level baru<br>Ketika menyelesaikan latihan hari ini<br>Maka dialog tetap muncul dengan nama latihan, durasi, dan hitungan beruntun<br>Ketika menekan tombol kembali atau Esc<br>Maka dialognya tertutup |
| MOTIVASI-004 | negatif | Kapan perayaan tidak muncul | Diketahui sedang di hari otot (Selasa kemarin)<br>Ketika baru mencentang satu gerakan<br>Maka belum dirayakan<br>Ketika semua gerakan dicentang tapi gagal tersimpan<br>Maka tidak dirayakan<br>Ketika dicentang lagi dan tersimpan, dialognya ditutup, lalu latihannya dibatalkan<br>Maka pembatalan tidak dirayakan |
| MOTIVASI-005 | positif | Tantangan bareng | Diketahui Rabu, 12 Maret 2031, Ani sudah menyelesaikan 3 latihan minggu itu dan Budi 2<br>Ketika Budi membuka Hari ini<br>Maka tertulis 5 dari 10 latihan, dengan jumlah masing-masing<br>Ketika Budi menyelesaikan latihan hari ini<br>Maka tantangannya langsung jadi 6 dari 10 |
| MOTIVASI-006 | batas | Tantangan sendiri sampai tercapai | Diketahui Minggu, 14 Maret 2032, Budi menyelesaikan 5 latihan, dan Ani sudah 5 minggu berhenti<br>Ketika Budi membuka Hari ini<br>Maka Ani tidak dihitung, dan targetnya 5 latihan sudah tercapai |
| MOTIVASI-007 | negatif | Data akun lain di tantangan | Diketahui Budi dan Ani sama-sama aktif<br>Maka yang dikirim ke Budi hanya nama dan jumlah latihan Ani, tanpa email, jadwal, atau tanggal |
| MOTIVASI-008 | negatif | Tantangan gagal dimuat | Diketahui server gagal mengirim tantangan<br>Ketika membuka Hari ini dan menyelesaikan latihan<br>Maka checklist tetap berfungsi, hanya kartu tantangannya yang tidak ada |
| MOTIVASI-009 | positif | Membagikan latihan | Diketahui HP punya menu share, dan latihan hari ini baru selesai<br>Ketika menekan "Bagikan"<br>Maka gambar latihannya dikirim ke menu share, dan dialognya tetap terbuka |
| MOTIVASI-010 | batas | Latihan selesai tanpa menu share | Diketahui browser tidak punya menu share, misalnya lewat http<br>Ketika menyelesaikan latihan hari ini<br>Maka tombolnya jadi "Simpan", dan gambarnya terunduh |
| MOTIVASI-011 | batas | Animasi dikurangi di pengaturan HP | Diketahui Kurangi Gerakan aktif di HP<br>Ketika menyelesaikan latihan hari ini<br>Maka konfeti tetap tampil, tapi hanya memudar di tempat dan tidak berjatuhan |

## Proses muat dan simpan data

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| DATA-001 | negatif | Server gagal menyimpan centangan | Diketahui sudah login<br>Diketahui Hari ini terbuka dan server sedang bermasalah<br>Ketika mencentang latihan<br>Maka centangan dikembalikan dan muncul pesan belum tersimpan<br>Ketika server normal lagi dan latihan dicentang ulang<br>Maka tersimpan dan pesannya hilang |
| DATA-002 | negatif | Koneksi terputus saat menyimpan | Diketahui sudah login<br>Diketahui Hari ini terbuka, lalu server tidak bisa dihubungi<br>Ketika mencentang latihan<br>Maka centangan dikembalikan dan muncul pesan untuk cek koneksi |
| DATA-003 | negatif | Data gagal dimuat lalu dicoba lagi | Diketahui sudah login<br>Diketahui server gagal mengirim data<br>Ketika membuka Hari ini<br>Maka muncul pesan gagal dimuat dengan tombol "Coba lagi"<br>Ketika server normal lagi dan "Coba lagi" ditekan<br>Maka checklist tampil dan pesannya hilang |
| DATA-004 | batas | Mencentang cepat berturut-turut | Diketahui sudah login<br>Diketahui sedang di hari otot<br>Ketika mencentang 12 gerakan satu per satu tanpa jeda<br>Maka semuanya tersimpan |

## Proses sesi login

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| SESI-001 | negatif | Membuka halaman tanpa login | Maka Hari ini, Jadwal, Riwayat, Profil, Admin, dan Pantau semuanya mengarah ke halaman Masuk |
| SESI-002 | positif | Keluar dari akun | Diketahui sedang di Profil<br>Ketika menekan Keluar<br>Maka kembali ke halaman Masuk, dan halaman lain minta login lagi<br>Maka cookie lama sudah tidak berlaku walaupun dipasang lagi |
| SESI-003 | batas | Membuka /logout lewat alamat | Diketahui sudah login<br>Ketika membuka /logout langsung<br>Maka tidak keluar, hanya kembali ke Hari ini |
| SESI-004 | negatif | Sesi habis saat aplikasi masih terbuka | Diketahui Hari ini terbuka, lalu sesinya kedaluwarsa<br>Ketika mencentang latihan<br>Maka diarahkan ke halaman Masuk dan centangannya tidak tersimpan |
| SESI-005 | positif | Login bertahan 90 hari | Ketika login lewat halaman Masuk<br>Maka cookie berlaku 90 hari dan tidak bisa dibaca JavaScript |
| SESI-006 | positif | Data dua akun terpisah | Diketahui Budi dan Ani login di perangkat masing-masing<br>Ketika Budi mencentang latihan hari ini<br>Maka latihan Ani tetap belum selesai |
| SESI-007 | batas | Ganti akun di perangkat yang sama | Diketahui Budi login dengan latihan hari ini sudah selesai<br>Ketika Budi keluar lalu Ani masuk<br>Maka yang tampil nama dan data Ani |

## Proses tampilan

| ID | Jenis | Skenario | Langkah |
| --- | --- | --- | --- |
| TAMPILAN-001 | batas | Terang dan malam mengikuti jam | Diketahui pilihan tampilan masih Otomatis<br>Maka terang dari pukul 05.00 sampai 17.59, malam di luar itu |
| TAMPILAN-002 | positif | Memilih tampilan sendiri | Diketahui aplikasi terbuka di siang hari<br>Ketika menekan tombol tampilan sampai Malam<br>Maka tampilan malam dipakai dan tetap malam setelah dimuat ulang |
| TAMPILAN-003 | batas | Semua halaman muat di layar HP kecil | Diketahui lebar layar 320 piksel, login sebagai admin supaya semua menu ada<br>Maka tidak ada halaman yang bisa digeser ke samping, dan menu utama terlihat |
| TAMPILAN-004 | batas | Semua halaman muat di layar tablet | Diketahui lebar layar 768 piksel, login sebagai admin supaya semua menu ada<br>Maka tidak ada halaman yang bisa digeser ke samping, dan menu utama terlihat |
| TAMPILAN-005 | batas | Semua halaman muat di layar laptop | Diketahui lebar layar 1280 piksel, login sebagai admin supaya semua menu ada<br>Maka tidak ada halaman yang bisa digeser ke samping, dan menu utama terlihat |
| TAMPILAN-006 | positif | Ikon di tab browser dan di layar utama HP | Diketahui halaman Masuk terbuka tanpa login<br>Maka tab browser memakai favicon.ico dan icon.svg, dan keduanya bisa dibuka<br>Maka layar utama iPhone memakai apple-touch-icon.png ukuran 180x180<br>Maka manifest berisi nama aplikasi, dan semua ikonnya sesuai ukuran yang tertulis |
