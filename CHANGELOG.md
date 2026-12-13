# Changelog Losn't v4 (13 Desember 2026, sore)

Dasar: zip tim `losnt_v2_2`. Tata letak halaman dan isi `index.html` tidak diubah; hanya ditambah.

## Cara memasang
- Import ulang `sql/losnt_db.sql` (sekarang aman diimport berulang kali), **atau** jalankan `sql/migrasi_avatar.sql` sekali untuk menambah kolom `users.avatar` tanpa menghapus data.

## Tambahan
| Permintaan | Yang dikerjakan | File |
|---|---|---|
| Gradasi gambar sampul profil mengikuti Jelajahi Barang | Sampul memakai gradasi yang sama dengan hero Jelajahi Barang (`#e3eef9` ke peach); ilustrasi `register.jpeg` tetap ada, tampil samar di bawahnya. Berlaku di Profil dan Edit Profil. | `css/pages/profile.css` |
| Foto profil siap pakai, bisa custom per akun | 8 avatar orisinal (magpie, rubah, kelinci, rusa, kura-kura, tupai, burung hantu, kucing) di `img/avatar/`. Di Edit Profil: klik avatar, **Unggah Foto Sendiri** (JPG/PNG maks 2 MB), atau **Pakai Inisial Nama**. Tersimpan langsung, tampil di Profil, Edit Profil, navbar, dan navbar landing page. Foto unggahan lama dihapus otomatis saat diganti. | `api/auth/update_avatar.php` (baru), `img/avatar/` (baru), `edit-profil.html`, `js/profil.js`, `js/auth-guard.js`, `js/landing.js`, `includes/user_repo.php`, `api/auth/login.php`, `css/components/tags.css` |
| Landing page halaman pertama, ada kertas ajakan Masuk/Daftar di bawah | `http://localhost/<folder>/` membuka `index.html` (`DirectoryIndex index.html`). Kartu kertas dengan selotip ditambahkan setelah FAQ: tombol **Daftar Sekarang** dan **Masuk** untuk tamu, berganti **Buka Beranda** kalau sudah login. | `index.html` (hanya ditambah), `css/pages/landing.css`, `js/landing.js` |

## Perbaikan
- `api/auth/update_profile.php`: `execute([[...]])` (array di dalam array) membuat **Simpan Perubahan di Edit Profil selalu gagal**. Sekarang satu array datar.
- `sql/losnt_db.sql`: ditambah `DROP TABLE IF EXISTS` di awal, supaya import ulang di phpMyAdmin tidak gagal dengan "Table already exists". Data tidak diubah.

## Catatan
- Di FAQ `index.html` ("Apakah data pribadiku aman?") ada tag `</a>` tanpa pasangan. Tidak kuubah karena isi index dikunci; aman dihapus kalau tim setuju.

---

# Changelog Losn't v2 (13 Desember 2026)

Tanda: **[baru]** file baru, **[ubah]** file diubah, **[hapus]** file dibuang, **[ganti nama]** isi dipindah ke nama baru.
`beranda.html` **tidak diubah sama sekali**. Layout `login.html` dan `register.html` juga tetap.

---

## Cara memasang versi ini

Pilih **salah satu**:

- **Database baru (disarankan untuk uji):** buat database `losnt_db` kosong, lalu import `sql/losnt_db.sql`.
- **Pertahankan data lama:** jalankan `sql/migrasi_v2.sql` sekali di database `losnt_db` yang sudah ada.

Setelah itu salin seluruh folder ke `htdocs` (timpa yang lama). Pastikan folder `uploads/` bisa ditulisi Apache.

> Folder `uploads/` masih berisi `LSN-2026-047.jpg`, `LSN-2026-047.png`, dan `LSN-2026-048.jpg` dari zip lama. Ketiganya tidak dipakai oleh `losnt_db.sql`, tapi tidak kuhapus karena mungkin dipakai database lokal kalian. Kalau kalian import ulang database, file itu boleh dihapus.

---

## 1. Database (`sql/`)

| File | Perubahan |
|---|---|
| `sql/losnt_db.sql` **[ubah]** | `items.no` sekarang `AUTO_INCREMENT` (dulu dihitung `MAX(no)+1` di PHP, rawan dua laporan mendapat kode sama). Kolom baru `items.area` (dulu pilihan Area di form tidak tersimpan) dan `items.dibuat` (untuk filter waktu). Kolom baru di `claims`: `foto` (bukti pengaju), `kode_ambil`, `waktu_ambil`, `foto_ambil`, `catatan_ambil`, `diputuskan`. `claims.catatan` sekarang dipakai untuk alasan penolakan. Data contoh: barang 041 dan 043 diberi pertanyaan verifikasi supaya fiturnya bisa dicoba; barang 038 berstatus "Sudah Diambil Pemilik". |
| `sql/migrasi_v2.sql` **[baru]** | Perubahan yang sama untuk database lama tanpa menghapus data. |

## 2. Backend (`api/`, `includes/`, `config/`)

| File | Perubahan |
|---|---|
| `includes/api.php` **[baru]** | Bagian bersama untuk semua endpoint barang dan klaim: cek login, koneksi, `berhasil()`/`gagal()` dengan kode HTTP yang benar, validasi WA/email/tanggal/jam, `simpan_foto()` (JPG/PNG, maks 2 MB, nama acak), `hapus_foto()`, `buat_kode_ambil()`. Menggantikan `ambil()`/`gagal()`/`balas()` yang dulu ditulis ulang di tiap file. Isian tidak lagi dibuang karakter `< > "` (dulu merusak teks); keamanan tampilan ditangani `esc()` di JavaScript. |
| `includes/cek_profil.php` **[hapus]** | Fungsinya pindah ke `includes/api.php`. |
| `includes/page_guard.php` **[ubah]** | Daftar halaman terproteksi lengkap, termasuk `verifikasi-klaim.html` dan `verifikasi-pengambilan.html` yang dulu bisa dibuka tanpa login. |
| `.htaccess` **[ubah]** | Daftar halaman sama dengan `page_guard.php`. File bantu `api/**/_*.php` tidak bisa dibuka langsung. `DirectoryIndex index.html`. |
| `uploads/.htaccess` **[baru]** | Skrip apa pun di folder uploads tidak bisa dijalankan. |
| `config/database.php` **[ubah]** | Zona waktu sesi MySQL disetel ke WIB. |
| `api/auth/register.php` **[ubah]** | No. WhatsApp dan Area Kampus dari form register sekarang tersimpan dan divalidasi. |
| `api/auth/update_profile.php` **[ubah]** | Validasi NIM: 8–15 digit angka. |
| `api/items/_form.php` **[baru]** | Validasi form laporan bersama untuk `create.php` dan `update.php`: kategori dan fakultas harus dari daftar, tanggal tidak boleh di masa depan, WA wajib valid, deskripsi minimal 10 karakter. Laporan temuan sekarang punya **pertanyaan verifikasi (publik)** dan **jawaban/ciri khusus (privat)** yang terpisah. |
| `api/items/create.php` **[ubah]** | Nomor dari `AUTO_INCREMENT` dalam transaksi, kolom `area` disimpan, foto wajib, foto dihapus lagi kalau penyimpanan gagal. |
| `api/items/update.php` **[ubah]** | Ditolak kalau laporan sudah selesai atau ada pengajuan yang menunggu. Posisi barang temuan (dipegang/posko) sekarang bisa diubah. Foto lama dihapus saat diganti. |
| `api/items/delete.php` **[ubah]** | Ditolak kalau masih ada pengajuan berjalan. Foto laporan, foto bukti, dan foto serah terima ikut dihapus. Wajib POST. |
| `api/items/detail.php` **[ubah]** | Balas 404 kalau barang tidak ada (dulu `false`). Ikut mengirim `jenis`, `area`, `pertanyaan`, `milikku`, `ada_pengajuan_menunggu`, `pengajuanku`, `jumlah_ditolak`. Ciri khusus, WA, email, dan `user_id` tidak dikirim. |
| `api/items/list.php` **[ubah]** | `dateGroup` dihitung dari tanggal laporan (dulu selalu "minggu-ini"). Ikut mengirim `jenis`, `area`, `currentStatus`. |
| `api/items/mine.php`, `status_profil.php` **[ubah]** | Memakai `includes/api.php`; `mine.php` ikut mengirim jumlah pengajuan menunggu per laporan. |
| `api/claims/_awal.php` **[hapus]** | Diganti `includes/api.php`. |
| `api/claims/_query.php` **[baru]** | Query pengajuan masuk/keluar. **Perbaikan kebocoran:** dulu `list.php` mengirim `ciriKhusus` laporan ke pengaju juga. Sekarang ciri khusus hanya ke pemilik laporan, kode pengambilan hanya ke pengaju, NIM pengaju dan kontak pemilik laporan baru terlihat setelah disetujui. |
| `api/claims/create.php` **[ubah]** | Validasi isian, foto bukti tersimpan (opsional untuk klaim, wajib untuk konfirmasi penemuan), maksimal 3 pengajuan ditolak per orang per barang, transaksi. |
| `api/claims/decide.php` **[ubah]** | Alasan penolakan wajib (min. 5 karakter) dan tersimpan. Menyetujui klaim barang temuan membuat `kode_ambil` acak (contoh `AMB-7KQ2XM`) dan status barang "Klaim Disetujui, Menunggu Pengambilan". Transaksi. |
| `api/claims/ambil.php` **[baru]** | Serah terima: kode dicocokkan **di server** (dulu rumus di JavaScript dan kodenya ditampilkan ke penemu sendiri), foto bukti wajib, catatan opsional, kasus ditutup. |
| `api/claims/detail.php` **[baru]** | Satu pengajuan masuk untuk halaman verifikasi dan serah terima. |
| `api/claims/list.php`, `status.php` **[ubah]** | Memakai `_query.php`. `status.php` ikut mengirim riwayat pengajuan. |

## 3. Halaman

| File | Perubahan |
|---|---|
| `edit-profil.html` **[ubah]** | **Input NIM ditambahkan.** Dulu NIM wajib untuk melapor tapi tidak ada tempat mengisinya, jadi akun baru tidak pernah bisa melapor. Progres kelengkapan menghitung 6 kolom. Kalau datang dari form lapor/klaim, setelah disimpan kembali ke form itu. |
| `profil-riwayat-laporanku.html` **[ubah]** | Lencana "Mahasiswa Terverifikasi" diganti "Profil lengkap/belum lengkap" (NIM memang belum diverifikasi). NIM tampil. Tombol Edit terkunci kalau laporan selesai atau ada pengajuan menunggu. Pengajuan Masuk punya tombol **Serah Terima**; Pengajuan Saya menampilkan alasan ditolak dan kode pengambilan. Link CSS yang tidak ada (`profil.css`) dibuang. |
| `detail-barang.html` **[ubah]** | Tombol sadar keadaan: laporanku sendiri, ada pengajuan lain yang diverifikasi, pengajuanku menunggu/ditolak (ajukan ulang, sisa kesempatan), atau kasus selesai. Penanda status bukan tombol lagi. Pesan jelas kalau barang tidak ditemukan. |
| `ajukan-klaim-kepemilikan.html` **[ubah]** | **Pertanyaan verifikasi dari penemu tampil** di atas kolom jawaban. WA/email terisi dari profil. Foto bukti benar-benar terkirim. Form tertutup dengan pesan kalau barang tidak bisa diklaim. |
| `konfirmasi-penemuan-barang.html` **[ubah]** | Pilihan fakultas/gedung/area lengkap (sama dengan form lapor), tanggal default hari ini, foto terkirim, kolom email. |
| `progres-klaim.html` **[ubah]** | Ditulis ulang: tahapan untuk klaim dan penemuan, **alasan penolakan + tombol Ajukan Ulang**, **kontak penemu/pemilik + tombol WhatsApp** bila disetujui, **kode pengambilan**, status sudah diambil, data yang dikirim, riwayat pengajuan. |
| `verifikasi-klaim.html` **[ganti nama]** | Dulu bernama `verifikasi-pengambilan.html` padahal isinya verifikasi klaim, dan semua tautan menuju `verifikasi-klaim.html` yang tidak ada. Tambahan: alasan penolakan di dialog, foto bukti pengaju, pertanyaan yang dijawab, tombol "Lanjut ke Serah Terima". |
| `verifikasi-pengambilan.html` **[ganti nama]** | Dulu bernama `pengambilan-barang.html`. Mode demo dibuang; tersimpan ke `api/claims/ambil.php`. Kode tidak lagi ditampilkan ke penemu. |
| `form-lapor-kehilangan.html`, `form-lapor-temuan.html` **[ubah]** | Juga dipakai untuk edit lewat `?edit=ID`. Area tersimpan, gedung mengikuti fakultas, kontak terisi dari profil, pesan error di dalam form (bukan `alert`). Form temuan: pertanyaan dan jawaban verifikasi dipisah. |
| `edit-laporan-kehilangan.html`, `edit-laporan-temuan.html` **[hapus]** | Kembar dengan form lapor; diganti `form-lapor-*.html?edit=ID`. |
| `jelajah-barang.html` **[ubah]** | **Filter lokasi lengkap** (FIK, FEB, FH, FISIP, FT, FK, FIKES, Area Umum). Status "Menunggu Verifikasi", filter waktu 7/30 hari, tombol hapus filter, teks pengguna di-escape. |
| `hub-pilihan-laporan.html`, `sukses.html` **[ubah]** | Komponen bersama, tombol baru. `sukses.html` mengambil judul barang dari API (dulu dari data contoh `data.js`). |
| `login.html` **[ubah]** | Tautan "Lupa kata sandi?" menuju halaman baru. |
| `index.html` **[ubah]** | Footer memakai komponen bersama, tautan logo diperbaiki (`#home`), style inline dipindah ke class. |
| `landing.html` **[ubah]** | Dulu salinan `index.html`. Sekarang hanya meneruskan tautan lama (footer beranda: `landing.html#kebijakan-privasi`) ke halaman yang benar, jadi `beranda.html` tidak perlu disentuh. |
| `kebijakan-privasi.html` **[baru]** | Draf kebijakan privasi sesuai fitur (NIM, WA, foto, siapa melihat apa). **Perlu dicek tim sebelum dipakai.** |
| `syarat-layanan.html` **[baru]** | Draf syarat layanan. **Perlu dicek tim sebelum dipakai.** |
| `lupa-kata-sandi.html` **[baru]** | Reset lewat admin (WhatsApp dengan pesan siap kirim), karena reset email butuh server email. |
| `detail-riwayat-laporan.html` **[hapus]** | Halaman statis berisi data contoh dan tidak ditautkan dari mana pun. |

## 4. Navbar, footer, tombol, CSS

| File | Perubahan |
|---|---|
| `js/layout.js` **[baru]** | Navbar dan footer bersama. Halaman cukup memakai `<div data-layout="navbar">` dan `<div data-layout="footer">`. Footer 3 kolom sama persis dengan beranda; Kebijakan Privasi dan Syarat Layanan sekarang hidup. |
| `css/components/buttons.css` **[ubah]** | Empat varian mengikuti beranda: `btn-ink` (utama hitam), `btn-dark` (utama biru), `btn-light` (kedua), `btn-danger` (hapus/tolak), plus `btn-sm`, `btn-lg`, `btn-full`, dan keadaan nonaktif. Kelas lama (`btn-blue-pill`, `btn-full-blue`, `btn-cancel-link`, `btn-danger-soft`, `btn-simpan-navy`, `btn-batal-outline`, `vk-btn-*`, `btn-white`, `btn-peach`, `btn-sage`, `btn-pill`) dibuang dari HTML, JS, dan CSS. |
| `css/components/feedback.css` **[baru]** | Kotak pesan, toast, dialog, chip status, kode pengambilan untuk semua halaman. |
| `css/pages/aksi.css` **[ubah]** | Kelas pengganti semua `style="..."` di halaman, bagian baru (pertanyaan verifikasi, hasil pengajuan). Input foto tidak lagi `display:none` supaya pesan "wajib diisi" dari browser muncul. |
| `css/pages/verifikasi.css` **[ubah]** | Mengganti `verifikasi-baru.css` yang dirujuk tapi tidak pernah ada (dialog dan hasil verifikasi dulu tanpa gaya). |
| `css/pages/legal.css` **[baru]** | Halaman kebijakan, syarat, lupa kata sandi. |
| `css/pages/profile.css`, `pengambilan.css`, `landing.css` **[ubah]** | Tambahan kecil, gaya tombol lama dibuang, popup login di `landing.js` tanpa style inline. |
| `css/inline/edit-profil.css`, `css/pages/detail.css`, `css/pages/laporan.css`, `css/pages/landing/*` **[hapus]** | Tidak dipakai halaman mana pun. |

## 5. JavaScript lain

| File | Perubahan |
|---|---|
| `js/bersama.js` **[baru]** | Satu daftar fakultas/gedung/area untuk semua form dan filter, plus `esc()`, `linkWa()`, `getJson()`, `toast()`. |
| `js/pages/form-laporan.js` **[baru]** | Menggantikan `form-lapor-kehilangan.js` dan `form-lapor-temuan.js` **[hapus]**. |
| `js/pages/lupa-kata-sandi.js` **[baru]** | Menyusun pesan WhatsApp ke admin. |
| `js/auth.js` **[ubah]** | Kalau sudah login, halaman login/register langsung meneruskan ke beranda (atau `?redirect=`). |
| `js/cek-profil.js` **[ubah]** | Mengarahkan ke Edit Profil dengan pesan, lalu kembali ke halaman asal. |
| `js/profil.js` **[ubah]** | Ditulis ulang untuk perubahan di Laporanku dan Edit Profil. |
| `js/beranda.js` **[ubah]** | Judul, deskripsi, dan lokasi dari database di-escape (dulu bisa disisipi HTML). Tidak ada perubahan tampilan. |
| `js/data.js`, `js/detail.js`, `js/laporan.js` **[hapus]** | Data contoh dan skrip lama yang tidak dipakai lagi. |

---

## Langkah uji di XAMPP

Semua langkah di bawah sudah kujalankan di Apache + MariaDB (bukan XAMPP) dan lolos, tetapi tetap perlu diulang di komputer kalian. Pakai dua browser (atau satu jendela biasa + satu jendela penyamaran) untuk akun A dan B.

1. Import `sql/losnt_db.sql`, buka `http://localhost/<folder>/`. Halaman utama tampil; `beranda.html` tanpa login meneruskan ke login.
2. **Register** akun A dan B. Cek di phpMyAdmin: kolom `phone` dan `campus_area` terisi.
3. Login A, buka **Lapor Temuan**. Harus diarahkan ke Edit Profil dengan pesan. Isi NIM, simpan, dan kamu kembali ke form.
4. Isi form temuan lengkap (pertanyaan: "Apa warna talinya?", jawaban: "merah"), dengan foto. Halaman sukses menampilkan kode `LSN-2026-047`.
5. Login B, **Jelajah Barang**: pilih lokasi "FIK"; barang A muncul. Buka detail, lalu **Ajukan Klaim**. Pertanyaan A tampil. Jawab "biru", kirim.
6. A: **Laporanku → Pengajuan Masuk → Verifikasi**. Klik Tolak tanpa alasan (harus ditahan), lalu isi alasan dan tolak.
7. B: **Progres Klaim** menampilkan alasan dan tombol **Ajukan Ulang** (sisa 2). Ajukan ulang dengan jawaban "merah" dan foto bukti.
8. A: verifikasi lagi. Foto bukti tampil. Centang, lalu Setujui. Tombol **Lanjut ke Serah Terima** muncul.
9. B: Progres Klaim menampilkan **kode pengambilan** dan kontak A.
10. A: di **Serah Terima**, ketik kode salah, unggah foto, centang, lalu kirim. Harus ditolak "Kode pengambilan tidak cocok". Ketik kode yang benar dan kirim; tampil "Serah Terima Selesai".
11. B: Progres Klaim tertulis "Barang sudah diserahterimakan". Detail barang berstatus Selesai.
12. A: **Lapor Kehilangan**, lalu Edit laporan itu dari Laporanku (data lama terisi, termasuk area). Coba Hapus laporan yang sedang punya pengajuan menunggu; harus ditolak.
13. B: Konfirmasi penemuan untuk laporan hilang A tanpa foto (harus ditolak), lalu dengan foto. A setujui; B melihat kontak A.
14. Klik **Kebijakan Privasi** dan **Syarat Layanan** di footer beranda dan halaman lain; keduanya terbuka. **Lupa kata sandi?** di login membuka halaman baru.
15. Buka `login.html` saat sudah login; harus langsung ke beranda.
16. Akses langsung `http://localhost/<folder>/config/database.php` dan `.../api/items/_form.php`; keduanya harus 403.

## Yang masih jadi batasan

- Verifikasi NIM ke data kampus dan reset kata sandi otomatis belum ada (reset lewat admin).
- Belum ada notifikasi; pengguna perlu membuka Laporanku/Progres Klaim.
- Belum ada panel admin.
- Halaman `index.html` masih menyebut "Notifikasi Pintar" sebagai keunggulan, padahal fiturnya belum ada. Teks itu tidak kuubah.
