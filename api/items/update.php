<?php
// Mengubah laporan milik akun yang login
require_once __DIR__ . '/../../includes/api.php';
require_once __DIR__ . '/_form.php';

wajib_post();

$id = isian('id', 20);
$cari = $db->prepare('SELECT * FROM items WHERE id = ? AND user_id = ?');
$cari->execute([$id, $userId]);
$lama = $cari->fetch();
if (!$lama) {
    gagal('Laporan tidak ditemukan.', 404);
}

if ($lama['status'] === 'diklaim') {
    gagal('Laporan yang sudah selesai tidak bisa diubah.', 409);
}
$cek = $db->prepare("SELECT COUNT(*) FROM claims WHERE item_id = ? AND status = 'menunggu verifikasi'");
$cek->execute([$id]);
if ((int) $cek->fetchColumn() > 0) {
    gagal('Ada pengajuan yang sedang menunggu verifikasimu. Putuskan dulu sebelum mengubah laporan.', 409);
}

$laporan = baca_form_laporan($lama['jenis']);

// posisi barang temuan sekarang ikut bisa diubah
$posisi = [
    'currentStatus' => $lama['currentStatus'],
    'shortPosition' => $lama['shortPosition'],
    'poskoDetail'   => $lama['poskoDetail'],
];
if ($lama['jenis'] === 'temuan' && isian('posisi', 10) !== '') {
    $posisi = baca_posisi_temuan();
}

// foto baru opsional; kalau ada, foto lama di folder uploads dihapus
$fotoBaru = simpan_foto('foto', '', $id);

try {
    $sql = "UPDATE items SET title = ?, category = ?, location = ?, faculty = ?, area = ?, `time` = ?,
            description = ?, ciriKhusus = ?, pertanyaan = ?, wa = ?, email = ?,
            currentStatus = ?, shortPosition = ?, poskoDetail = ?, image = COALESCE(?, image)
            WHERE id = ? AND user_id = ?";
    $db->prepare($sql)->execute([
        $laporan['title'], $laporan['category'], $laporan['location'], $laporan['faculty'], $laporan['area'],
        $laporan['time'], $laporan['description'], $laporan['ciriKhusus'], $laporan['pertanyaan'],
        $laporan['wa'], $laporan['email'],
        $posisi['currentStatus'], $posisi['shortPosition'], $posisi['poskoDetail'],
        $fotoBaru, $id, $userId,
    ]);
} catch (PDOException $e) {
    hapus_foto($fotoBaru);
    gagal('Perubahan gagal disimpan.', 500);
}

if ($fotoBaru !== null) {
    hapus_foto($lama['image']);
}

berhasil('Perubahan laporan tersimpan.', ['id' => $id]);
