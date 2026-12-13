<?php
// Pengajuan terakhir milik akun ini untuk satu barang (halaman Progres Klaim)
require_once __DIR__ . '/../../includes/api.php';
require_once __DIR__ . '/_query.php';

$itemId = (string) ($_GET['item_id'] ?? '');
$hasil = pengajuan_keluar($db, $userId, $itemId);

json_response([
    'success'    => true,
    'pengajuan'  => $hasil[0] ?? null,
    'riwayat'    => $hasil,
]);
