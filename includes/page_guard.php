<?php
/**
 * Gerbang sisi server untuk halaman .html terproteksi (dipanggil via .htaccess).
 * Mengecek sesi PHP sebelum mengirimkan konten HTML ke browser.
 */

declare(strict_types=1);

require_once __DIR__ . '/auth_guard.php';

// Daftar putih halaman aplikasi yang wajib login.
// PENTING: daftar ini harus sama dengan daftar di .htaccess (baris RewriteRule halaman).
$ALLOWED_PAGES = [
    'beranda.html',
    'jelajah-barang.html',
    'detail-barang.html',
    'hub-pilihan-laporan.html',
    'form-lapor-kehilangan.html',
    'form-lapor-temuan.html',
    'ajukan-klaim-kepemilikan.html',
    'konfirmasi-penemuan-barang.html',
    'progres-klaim.html',
    'sukses.html',
    'profil-riwayat-laporanku.html',
    'edit-profil.html',
    'verifikasi-klaim.html',
    'verifikasi-pengambilan.html',
];

$page = basename((string) ($_GET['page'] ?? ''));
if (!in_array($page, $ALLOWED_PAGES, true)) {
    http_response_code(404);
    exit('Halaman tidak ditemukan.');
}

// Susun ulang query string asli (tanpa parameter internal "page") untuk redirect setelah login
$queryParams = $_GET;
unset($queryParams['page']);
$qs = http_build_query($queryParams);
$redirectTarget = $page . ($qs !== '' ? '?' . $qs : '');

// Cek sesi di sisi server: jika belum login, langsung redirect 302 ke login.html
require_login_page($redirectTarget);

$filePath = realpath(__DIR__ . '/../' . $page);
$rootPath = realpath(__DIR__ . '/..');
if ($filePath === false || $rootPath === false || strpos($filePath, $rootPath) !== 0 || !is_file($filePath)) {
    http_response_code(404);
    exit('Halaman tidak ditemukan.');
}

header('Content-Type: text/html; charset=UTF-8');
readfile($filePath);
