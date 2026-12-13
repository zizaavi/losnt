<?php
// Semua pengajuan yang berhubungan dengan akun ini: masuk (untuk laporanku) dan keluar (yang kubuat)
require_once __DIR__ . '/../../includes/api.php';
require_once __DIR__ . '/_query.php';

json_response([
    'success' => true,
    'masuk'   => pengajuan_masuk($db, $userId),
    'keluar'  => pengajuan_keluar($db, $userId),
]);
