<?php
// Daftar laporan milik akun yang login (untuk halaman Laporanku dan mode edit form)
require_once __DIR__ . '/../../includes/api.php';

$perintah = $db->prepare("SELECT i.*,
        (SELECT COUNT(*) FROM claims c WHERE c.item_id = i.id AND c.status = 'menunggu verifikasi') AS klaim_menunggu
    FROM items i WHERE i.user_id = ? ORDER BY i.no DESC");
$perintah->execute([$userId]);

$hasil = array_map(function ($r) {
    $r['sensitive'] = (int) $r['sensitive'] === 1;
    $r['klaim_menunggu'] = (int) $r['klaim_menunggu'];
    return $r;
}, $perintah->fetchAll());

json_response($hasil);
