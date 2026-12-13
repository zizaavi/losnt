<?php
// Menghapus laporan milik akun yang login, beserta foto-fotonya
require_once __DIR__ . '/../../includes/api.php';

wajib_post();

$id = isian('id', 20);
$cari = $db->prepare('SELECT id, image FROM items WHERE id = ? AND user_id = ?');
$cari->execute([$id, $userId]);
$barang = $cari->fetch();
if (!$barang) {
    gagal('Laporan tidak ditemukan.', 404);
}

// jangan hapus kalau ada pengajuan yang masih berjalan (menunggu, atau disetujui tapi belum diambil)
$cek = $db->prepare("SELECT COUNT(*) FROM claims WHERE item_id = ?
                     AND (status = 'menunggu verifikasi'
                          OR (status = 'disetujui' AND waktu_ambil IS NULL))");
$cek->execute([$id]);
if ((int) $cek->fetchColumn() > 0) {
    gagal('Laporan ini masih punya pengajuan yang berjalan. Selesaikan dulu sebelum menghapus.', 409);
}

// kumpulkan foto pengajuan sebelum barisnya ikut terhapus (ON DELETE CASCADE)
$foto = $db->prepare('SELECT foto, foto_ambil FROM claims WHERE item_id = ?');
$foto->execute([$id]);
$fotoKlaim = $foto->fetchAll();

$hapus = $db->prepare('DELETE FROM items WHERE id = ? AND user_id = ?');
$hapus->execute([$id, $userId]);

hapus_foto($barang['image']);
foreach ($fotoKlaim as $f) {
    hapus_foto($f['foto']);
    hapus_foto($f['foto_ambil']);
}

berhasil('Laporan berhasil dihapus.');
