<?php
// Detail satu barang. Ikut dikirim: apakah ini laporanku, apakah ada pengajuan yang
// sedang diverifikasi, dan status pengajuanku sendiri, supaya halaman detail bisa
// menampilkan tombol yang tepat.
require_once __DIR__ . '/../../includes/api.php';

$id = (string) ($_GET['id'] ?? '');
if ($id === '') {
    gagal('Kode barang tidak ada.', 400);
}

$perintah = $db->prepare("SELECT id, user_id, jenis, title, category, status, location, area,
                          `time`, reporter, currentStatus, shortPosition, poskoDetail, `sensitive`,
                          description, image, pertanyaan
                          FROM items WHERE id = ?");
$perintah->execute([$id]);
$barang = $perintah->fetch();

if (!$barang) {
    gagal('Barang tidak ditemukan.', 404);
}

$milikku = (int) $barang['user_id'] === $userId;
unset($barang['user_id']);
$barang['sensitive'] = (int) $barang['sensitive'] === 1;
$barang['milikku'] = $milikku;

// ada pengajuan (dari siapa pun) yang masih menunggu verifikasi?
$cek = $db->prepare("SELECT COUNT(*) FROM claims WHERE item_id = ? AND status = 'menunggu verifikasi'");
$cek->execute([$id]);
$barang['ada_pengajuan_menunggu'] = (int) $cek->fetchColumn() > 0;

// pengajuan terakhirku untuk barang ini dan berapa kali sudah ditolak
$punyaku = $db->prepare("SELECT no, status FROM claims WHERE item_id = ? AND user_id = ? ORDER BY no DESC LIMIT 1");
$punyaku->execute([$id, $userId]);
$barang['pengajuanku'] = $punyaku->fetch() ?: null;

$tolak = $db->prepare("SELECT COUNT(*) FROM claims WHERE item_id = ? AND user_id = ? AND status = 'ditolak'");
$tolak->execute([$id, $userId]);
$barang['jumlah_ditolak'] = (int) $tolak->fetchColumn();
$barang['batas_pengajuan'] = 3;

// pertanyaan verifikasi hanya relevan untuk barang temuan
if ($barang['jenis'] !== 'temuan') {
    $barang['pertanyaan'] = null;
}

json_response($barang);
