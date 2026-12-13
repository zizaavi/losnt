<?php
// Membuat laporan baru (barang hilang atau temuan)
require_once __DIR__ . '/../../includes/api.php';
require_once __DIR__ . '/_form.php';

wajib_post();

if (!profil_lengkap($db, $userId)) {
    gagal('Lengkapi No. WA dan Area Kampus di Edit Profil dulu.', 403);
}

$jenis = isian('jenis', 10) === 'temuan' ? 'temuan' : 'hilang';
$laporan = baca_form_laporan($jenis);

if ($jenis === 'temuan') {
    $laporan = array_merge($laporan, baca_posisi_temuan(), [
        'status'   => 'ditemukan',
        'reporter' => (string) ($_SESSION['user_name'] ?? 'Penemu'),
    ]);
} else {
    $laporan = array_merge($laporan, [
        'status'        => 'hilang',
        'reporter'      => 'Pemilik (identitas disembunyikan)',
        'currentStatus' => 'Masih Dicari',
        'shortPosition' => 'Masih Dicari',
        'poskoDetail'   => 'Hubungi atau konfirmasi penemuan jika menemukan barang ini',
    ]);
}

// foto wajib untuk laporan baru
$image = simpan_foto('foto', '', 'laporan', true);

try {
    $db->beginTransaction();

    // nomor urut dari AUTO_INCREMENT, kode laporan dibuat setelah nomornya diketahui
    $sementara = 'TMP-' . bin2hex(random_bytes(6));
    $sql = "INSERT INTO items (id, user_id, jenis, title, category, status, location, faculty, area,
        `time`, reporter, currentStatus, shortPosition, poskoDetail,
        description, image, ciriKhusus, pertanyaan, wa, email)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
    $db->prepare($sql)->execute([
        $sementara, $userId, $jenis, $laporan['title'], $laporan['category'], $laporan['status'],
        $laporan['location'], $laporan['faculty'], $laporan['area'], $laporan['time'],
        $laporan['reporter'], $laporan['currentStatus'], $laporan['shortPosition'], $laporan['poskoDetail'],
        $laporan['description'], $image, $laporan['ciriKhusus'], $laporan['pertanyaan'],
        $laporan['wa'], $laporan['email'],
    ]);

    $no = (int) $db->lastInsertId();
    $id = 'LSN-' . date('Y') . '-' . str_pad((string) $no, 3, '0', STR_PAD_LEFT);
    $db->prepare('UPDATE items SET id = ? WHERE id = ?')->execute([$id, $sementara]);

    $db->commit();
} catch (PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    hapus_foto($image);
    gagal('Laporan gagal disimpan ke database.', 500);
}

berhasil('Laporan tersimpan.', ['id' => $id]);
