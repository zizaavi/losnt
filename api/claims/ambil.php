<?php
// Serah terima barang: pemilik laporan mengunggah foto bukti penyerahan, lalu kasus ditutup.
// Berlaku untuk klaim barang temuan maupun konfirmasi penemuan barang hilang.
require_once __DIR__ . '/../../includes/api.php';

wajib_post();

$cari = $db->prepare("SELECT c.no, c.item_id, c.jenis, c.waktu_ambil
                      FROM claims c JOIN items i ON i.id = c.item_id
                      WHERE c.no = ? AND i.user_id = ? AND c.status = 'disetujui'");
$cari->execute([(int) isian('no', 11), $userId]);
$klaim = $cari->fetch();

if (!$klaim) {
    gagal('Pengajuan tidak ditemukan atau belum disetujui.', 404);
}
if ($klaim['waktu_ambil'] !== null) {
    gagal('Barang ini sudah ditandai diambil.', 409);
}

$foto = simpan_foto('foto', 'serah-terima', 'serah-' . $klaim['item_id'], true);
$catatan = isian('catatan', 255);

try {
    $db->beginTransaction();
    $db->prepare('UPDATE claims SET waktu_ambil = NOW(), foto_ambil = ?, catatan_ambil = ? WHERE no = ?')
       ->execute([$foto, $catatan !== '' ? $catatan : null, $klaim['no']]);
    // klaim barang temuan: barang diambil pemiliknya; konfirmasi penemuan: barang hilang sudah kembali
    $statusAkhir = $klaim['jenis'] === 'klaim' ? 'Sudah Diambil Pemilik' : 'Sudah Ditemukan';
    $db->prepare("UPDATE items SET currentStatus = ?, shortPosition = 'Selesai' WHERE id = ?")
       ->execute([$statusAkhir, $klaim['item_id']]);
    $db->commit();
} catch (PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    hapus_foto($foto);
    gagal('Serah terima gagal disimpan.', 500);
}

$waktu = $db->prepare('SELECT waktu_ambil FROM claims WHERE no = ?');
$waktu->execute([$klaim['no']]);

berhasil('Serah terima selesai. Kasus ditutup.', [
    'waktu_ambil' => $waktu->fetchColumn(),
    'foto_ambil'  => $foto,
]);
