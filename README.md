# Losn’t: Lost and Found Kampus

Losn’t adalah website untuk melaporkan, mencari, dan mengklaim barang hilang atau temuan di lingkungan kampus UPNVJ.

## Masalah dan tujuan
Informasi barang hilang sering tersebar dan sulit dilacak. Losn’t mengumpulkannya di satu tempat, dengan verifikasi sebelum barang dinyatakan kembali.

## Target pengguna
Mahasiswa UPNVJ.

## Aktor
| Aktor | Yang dilakukan |
|---|---|
| Pelapor kehilangan | Melapor barang hilang, memeriksa konfirmasi penemuan |
| Penemu | Melapor barang temuan, memeriksa klaim kepemilikan |
| Pengaju | Mengklaim barang temuan atau mengonfirmasi penemuan |

Satu akun bisa berperan sebagai ketiganya.

## Fitur dan batasannya
| Fitur | Yang bisa dilakukan | Batasan |
|---|---|---|
| Akun | Daftar, login, logout, lupa kata sandi (lewat admin) | Belum wajib email kampus; belum ada reset otomatis lewat email |
| Profil | Melihat dan mengubah data diri, termasuk NIM | NIM, No. WA, dan area kampus wajib sebelum melapor atau mengklaim; NIM belum diverifikasi ke data kampus |
| Jelajah Barang | Mencari, menyaring (status, kategori, fakultas, waktu), melihat detail | Perlu login; belum ada pembagian halaman |
| Lapor barang | Lapor hilang atau temuan dengan foto, fakultas/gedung/area | Foto JPG/PNG maksimal 2 MB, satu foto per laporan |
| Laporanku | Melihat, mengubah, menghapus laporan sendiri | Tidak bisa diubah/dihapus saat ada pengajuan berjalan |
| Klaim dan konfirmasi | Menjawab pertanyaan verifikasi, foto bukti, ajukan ulang setelah ditolak | Satu pengajuan menunggu per barang; maksimal 3 kesempatan per orang per barang |
| Verifikasi | Menyetujui atau menolak (dengan alasan) | Dilakukan pembuat laporan, bukan petugas |
| Serah terima | Foto bukti serah terima, menutup kasus | Untuk klaim barang temuan dan konfirmasi penemuan |
| Progres klaim | Status, alasan penolakan, kontak | Tidak ada notifikasi otomatis |

## Alur utama
1. Pengguna mendaftar, login, lalu melengkapi profil (NIM, WA, area).
2. Pengguna membuat laporan, yang tampil di Jelajah Barang. Laporan temuan berisi pertanyaan verifikasi (publik) dan jawabannya (privat).
3. Pengguna lain mengajukan klaim (barang temuan) atau konfirmasi penemuan (barang hilang). Status barang menjadi **Menunggu Verifikasi**.
4. Pembuat laporan menyetujui atau menolak di `verifikasi-klaim.html`. Penolakan wajib beralasan; pengaju bisa mengajukan ulang.
5. Klaim disetujui: pengaju melihat kontak penemu di Progres Klaim. Saat serah terima, pembuat laporan mengunggah foto bukti di `verifikasi-pengambilan.html`. Kasus selesai.
6. Konfirmasi penemuan disetujui: pemilik dan penemu saling melihat kontak. Setelah barang kembali, pemilik laporan kehilangan mengunggah foto bukti di `verifikasi-pengambilan.html` dan kasus selesai.

## Teknologi
HTML5, CSS, JavaScript (`fetch`), PHP (PDO dan session), MySQL, dan XAMPP.

## Cara menjalankan
1. Salin folder proyek ke `C:\xampp\htdocs\`.
2. Nyalakan Apache dan MySQL di XAMPP.
3. Di phpMyAdmin, import `sql/losnt_db.sql` ke database `losnt_db` yang masih kosong. (Kalau database lama sudah berisi data, jalankan `sql/migrasi_v2.sql` saja.)
4. Sesuaikan `config/database.php` jika pengaturan MySQL berbeda.
5. Buka `http://localhost/<nama-folder>/`.

## Struktur folder
| Folder | Isi |
|---|---|
| `api/auth/` | Akun dan profil |
| `api/items/` | Laporan barang (CRUD) |
| `api/claims/` | Klaim dan verifikasi |
| `config/` | Koneksi database |
| `includes/` | Fungsi bantuan PHP (`api.php` dipakai semua endpoint barang/klaim) |
| `js/layout.js` | Navbar dan footer bersama untuk semua halaman (kecuali beranda, login, register) |
| `js/bersama.js` | Daftar fakultas/gedung/area dan fungsi bantuan |
| `js/`, `css/`, `img/` | Berkas tampilan |
| `uploads/` | Foto yang diunggah |
| `sql/` | File database |

## Database
- `users`: data akun.
- `items`: laporan barang.
- `claims`: klaim dan konfirmasi penemuan, alasan penolakan, dan data serah terima.

Daftar lengkap perubahan versi 2 ada di `CHANGELOG.md`.

## Keamanan dasar
Password disimpan sebagai hash, halaman dan API memerlukan login, query memakai *prepared statement*, dan hanya pemilik yang bisa mengubah atau menghapus laporannya. Ciri khusus hanya dikirim ke pembuat laporan. Teks dari pengguna di-escape sebelum ditampilkan, dan folder `uploads` tidak bisa menjalankan skrip.

### Reset kata sandi oleh admin
Buka phpMyAdmin, tab SQL pada `losnt_db`, lalu buat hash baru dengan PHP (`php -r "echo password_hash('SandiSementara123', PASSWORD_DEFAULT);"` di terminal XAMPP) dan jalankan `UPDATE users SET password = '<hash>' WHERE email = '<email>';`. Kirim sandi sementara ke pengguna lewat WhatsApp.

## Batasan umum
- Baru ditujukan untuk mahasiswa. Dosen, staf, dan civitas akademika lain belum didukung karena profil mewajibkan NIM.
- Cakupan lokasi hanya lingkungan kampus UPNVJ.
- Belum ada panel admin untuk mengelola akun atau menghapus laporan palsu.
- Belum ada chat; kontak dilakukan manual lewat WhatsApp atau email.
- Dijalankan secara lokal, belum di-deploy.

## Pengembangan berikutnya
Dukungan untuk civitas akademika lain, panel admin, verifikasi NIM, notifikasi, dan sistem poin.
