<?php
// Daftar semua laporan untuk Jelajah Barang dan Beranda.
// Data privat (ciri khusus, WA, email, pemilik) tidak ikut dikirim.
require_once __DIR__ . '/../../includes/api.php';

$hasil = $db->query("SELECT id, title, category, status, location, faculty, `time`,
                     shortPosition, `sensitive`, description, image,
                     CASE
                        WHEN dibuat >= NOW() - INTERVAL 7 DAY THEN 'minggu-ini'
                        WHEN dibuat >= NOW() - INTERVAL 30 DAY THEN 'bulan-ini'
                        ELSE 'lama'
                     END AS dateGroup
                     FROM items ORDER BY no DESC");

$barang = array_map(function ($r) {
    $r['sensitive'] = (int) $r['sensitive'] === 1;
    return $r;
}, $hasil->fetchAll());

json_response($barang);
