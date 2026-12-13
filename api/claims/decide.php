<?php
// Pemilik laporan menyetujui atau menolak sebuah pengajuan
require_once __DIR__ . '/../../includes/api.php';

wajib_post();

$cari = $db->prepare("SELECT c.no, c.item_id, c.jenis AS jenis_klaim, i.jenis, i.poskoDetail
                      FROM claims c JOIN items i ON i.id = c.item_id
                      WHERE c.no = ? AND i.user_id = ? AND c.status = 'menunggu verifikasi'");
$cari->execute([(int) isian('no', 11), $userId]);
$klaim = $cari->fetch();
if (!$klaim) {
    gagal('Pengajuan tidak ditemukan, bukan untuk laporanmu, atau sudah diputuskan.', 404);
}

$keputusan = isian('keputusan', 10);
if ($keputusan !== 'setuju' && $keputusan !== 'tolak') {
    gagal('Keputusan tidak dikenal.');
}

$catatan = isian('catatan', 255);
if ($keputusan === 'tolak' && mb_strlen($catatan) < 5) {
    gagal('Tuliskan alasan penolakan (minimal 5 karakter) supaya pengaju tahu apa yang kurang.');
}

try {
    $db->beginTransaction();

    if ($keputusan === 'setuju') {
        $statusKlaim = 'disetujui';
        if ($klaim['jenis'] === 'temuan') {
            // klaim barang temuan: barang menunggu diambil pemiliknya
            $db->prepare("UPDATE items SET status = 'diklaim', currentStatus = 'Klaim Disetujui, Menunggu Pengambilan',
                          shortPosition = 'Siap Diambil' WHERE id = ?")->execute([$klaim['item_id']]);
        } else {
            // konfirmasi penemuan barang hilang: barang menunggu diambil pemiliknya dari penemu.
            // Kasus baru ditutup setelah serah terima diselesaikan (api/claims/ambil.php).
            $db->prepare("UPDATE items SET status = 'diklaim', currentStatus = 'Penemuan Disetujui, Menunggu Pengambilan',
                          shortPosition = 'Siap Diambil' WHERE id = ?")->execute([$klaim['item_id']]);
        }
        $db->prepare("UPDATE claims SET status = ?, catatan = ?, diputuskan = NOW() WHERE no = ?")
           ->execute([$statusKlaim, $catatan !== '' ? $catatan : null, $klaim['no']]);
    } else {
        $statusKlaim = 'ditolak';
        [$teks, $posisi] = status_awal_barang($klaim);
        $db->prepare('UPDATE items SET currentStatus = ?, shortPosition = ? WHERE id = ?')
           ->execute([$teks, $posisi, $klaim['item_id']]);
        $db->prepare("UPDATE claims SET status = ?, catatan = ?, diputuskan = NOW() WHERE no = ?")
           ->execute([$statusKlaim, $catatan, $klaim['no']]);
    }

    $db->commit();
} catch (PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    gagal('Keputusan gagal disimpan.', 500);
}

berhasil('Pengajuan ' . $statusKlaim . '.', ['status' => $statusKlaim]);
