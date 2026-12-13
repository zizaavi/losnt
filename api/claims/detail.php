<?php
// Satu pengajuan masuk (untuk halaman Verifikasi Klaim dan Verifikasi Pengambilan)
require_once __DIR__ . '/../../includes/api.php';
require_once __DIR__ . '/_query.php';

$no = (int) ($_GET['no'] ?? 0);
$hasil = pengajuan_masuk($db, $userId, $no);
if (!$hasil) {
    gagal('Pengajuan tidak ditemukan, atau bukan untuk laporan milikmu.', 404);
}
json_response(['success' => true, 'pengajuan' => $hasil[0]]);
