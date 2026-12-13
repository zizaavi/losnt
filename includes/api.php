<?php
/**
 * Bagian bersama untuk semua endpoint barang (api/items) dan klaim (api/claims).
 * Menggantikan fungsi ambil()/gagal()/balas() yang dulu ditulis ulang di tiap file.
 *
 * Setelah file ini di-require:
 *   $userId : id akun yang login (kalau belum login, langsung dibalas 401)
 *   $db     : koneksi PDO
 */

declare(strict_types=1);

require_once __DIR__ . '/auth_guard.php';
require_once __DIR__ . '/../config/database.php';

const KATEGORI_BARANG = ['Tumbler', 'Elektronik', 'Kunci', 'KTM & Dompet', 'Lainnya'];
const FAKULTAS_KAMPUS = ['FIK', 'FEB', 'FH', 'FISIP', 'FT', 'FK', 'FIKES', 'Area Umum Kampus UPNVJ'];
const MAKS_FOTO_BYTE = 2 * 1024 * 1024; // 2 MB

date_default_timezone_set('Asia/Jakarta');

$userId = require_login();

try {
    $db = get_db();
} catch (PDOException $e) {
    json_response(['success' => false, 'message' => 'Database tidak bisa dihubungi. Pastikan MySQL di XAMPP menyala.'], 500);
}

/** Balasan sukses (200) dengan data tambahan. */
function berhasil(string $pesan, array $data = []): void
{
    json_response(array_merge(['success' => true, 'message' => $pesan], $data), 200);
}

/** Balasan gagal dengan kode HTTP yang sesuai (400 data salah, 403 tidak boleh, 404 tidak ada, 409 bentrok). */
function gagal(string $pesan, int $kode = 400): void
{
    json_response(['success' => false, 'message' => $pesan], $kode);
}

/** Wajib metode POST untuk endpoint yang mengubah data. */
function wajib_post(): void
{
    if (strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
        gagal('Metode HTTP harus POST.', 405);
    }
}

/**
 * Ambil isian form (POST) sebagai teks bersih: spasi di ujung dibuang dan panjangnya dibatasi.
 * Tidak lagi menghapus karakter < > " (itu membuat isian rusak). Keamanan tampilan
 * ditangani dengan textContent/esc() di JavaScript.
 */
function isian(string $nama, int $maks = 255): string
{
    $nilai = $_POST[$nama] ?? '';
    if (!is_string($nilai)) {
        return '';
    }
    $nilai = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', $nilai) ?? '');
    return mb_substr($nilai, 0, $maks);
}

/** Nomor WhatsApp: 8-15 digit, boleh memakai + - spasi atau kurung. */
function wa_valid(string $wa): bool
{
    $digit = preg_replace('/\D+/', '', $wa) ?? '';
    return (bool) preg_match('/^[0-9+\-\s()]{8,30}$/', $wa) && strlen($digit) >= 8 && strlen($digit) <= 15;
}

/** Email boleh kosong; kalau diisi harus valid. */
function email_valid(string $email): bool
{
    return $email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

/** Tanggal format YYYY-MM-DD yang benar dan tidak di masa depan. */
function tanggal_valid(string $tanggal): bool
{
    $d = DateTime::createFromFormat('!Y-m-d', $tanggal, new DateTimeZone('Asia/Jakarta'));
    if (!$d || $d->format('Y-m-d') !== $tanggal) {
        return false;
    }
    $besok = new DateTime('tomorrow', new DateTimeZone('Asia/Jakarta'));
    return $d < $besok;
}

/** Jam format HH:MM. */
function jam_valid(string $jam): bool
{
    return (bool) preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $jam);
}

/**
 * Simpan foto unggahan (JPG/PNG, maks 2 MB) ke uploads/<subfolder>.
 * Mengembalikan path relatif (mis. "uploads/klaim/K-12-abc.jpg"), atau null kalau tidak ada file.
 * Kalau file ada tapi tidak valid, langsung membalas gagal().
 */
function simpan_foto(string $kunci, string $subfolder, string $namaDasar, bool $wajib = false): ?string
{
    $file = $_FILES[$kunci] ?? null;
    if (!$file || ($file['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_NO_FILE) {
        if ($wajib) {
            gagal('Foto wajib diunggah.');
        }
        return null;
    }
    if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE || $file['size'] > MAKS_FOTO_BYTE) {
        gagal('Ukuran foto maksimal 2 MB.');
    }
    if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        gagal('Foto gagal diunggah. Coba lagi.');
    }

    $info = @getimagesize($file['tmp_name']);
    $ekstensi = ['image/jpeg' => 'jpg', 'image/png' => 'png'];
    if ($info === false || !isset($ekstensi[$info['mime']])) {
        gagal('Foto harus berformat JPG atau PNG.');
    }

    $folder = __DIR__ . '/../uploads/' . ($subfolder !== '' ? $subfolder . '/' : '');
    if (!is_dir($folder) && !mkdir($folder, 0775, true)) {
        gagal('Folder uploads tidak bisa dibuat.', 500);
    }

    // nama file aman: hanya huruf, angka, dan tanda hubung, ditambah akhiran acak supaya tidak tertimpa
    $namaDasar = preg_replace('/[^A-Za-z0-9-]/', '', $namaDasar) ?: 'foto';
    $namaFile = $namaDasar . '-' . bin2hex(random_bytes(4)) . '.' . $ekstensi[$info['mime']];

    if (!move_uploaded_file($file['tmp_name'], $folder . $namaFile)) {
        gagal('Foto tidak bisa disimpan.', 500);
    }
    return 'uploads/' . ($subfolder !== '' ? $subfolder . '/' : '') . $namaFile;
}

/** Hapus file foto lama, hanya kalau letaknya di dalam folder uploads (foto contoh di img/ tidak disentuh). */
function hapus_foto(?string $path): void
{
    if (!$path || strpos($path, 'uploads/') !== 0 || strpos($path, '..') !== false) {
        return;
    }
    $lengkap = __DIR__ . '/../' . $path;
    if (is_file($lengkap)) {
        @unlink($lengkap);
    }
}

/** Status barang dikembalikan seperti sebelum ada pengajuan. */
function status_awal_barang(array $barang): array
{
    if ($barang['jenis'] === 'hilang') {
        return ['Masih Dicari', 'Masih Dicari'];
    }
    if (($barang['poskoDetail'] ?? '') === 'Barang masih dipegang penemu') {
        return ['Dipegang Penemu', 'Di Penemu'];
    }
    return ['Dititipkan di Posko Aman', 'Di Posko Aman'];
}

/** Profil wajib (WA, area) sudah terisi? */
function profil_lengkap(PDO $db, int $userId): bool
{
    $cari = $db->prepare('SELECT phone, campus_area FROM users WHERE id = ?');
    $cari->execute([$userId]);
    $user = $cari->fetch();
    return $user && !empty($user['phone']) && !empty($user['campus_area']);
}
