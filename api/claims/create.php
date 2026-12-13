<?php
// Mengajukan klaim (untuk barang temuan) atau konfirmasi penemuan (untuk barang hilang)
require_once __DIR__ . '/../../includes/api.php';

wajib_post();

const BATAS_PENGAJUAN_DITOLAK = 3;

if (!profil_lengkap($db, $userId)) {
    gagal('Lengkapi No. WA dan Area Kampus di Edit Profil dulu.', 403);
}

$itemId = isian('item_id', 20);
$cari = $db->prepare('SELECT * FROM items WHERE id = ?');
$cari->execute([$itemId]);
$barang = $cari->fetch();

if (!$barang) {
    gagal('Barang tidak ditemukan.', 404);
}
if ((int) $barang['user_id'] === $userId) {
    gagal('Tidak bisa mengajukan untuk laporanmu sendiri.', 403);
}
if ($barang['status'] === 'diklaim') {
    gagal('Kasus barang ini sudah selesai.', 409);
}

$cek = $db->prepare("SELECT COUNT(*) FROM claims WHERE item_id = ? AND status = 'menunggu verifikasi'");
$cek->execute([$itemId]);
if ((int) $cek->fetchColumn() > 0) {
    gagal('Sudah ada pengajuan yang sedang diverifikasi untuk barang ini. Coba lagi nanti.', 409);
}

// batasi pengajuan ulang supaya ciri khusus tidak bisa ditebak berkali-kali
$tolak = $db->prepare("SELECT COUNT(*) FROM claims WHERE item_id = ? AND user_id = ? AND status = 'ditolak'");
$tolak->execute([$itemId, $userId]);
if ((int) $tolak->fetchColumn() >= BATAS_PENGAJUAN_DITOLAK) {
    gagal('Pengajuanmu untuk barang ini sudah ditolak ' . BATAS_PENGAJUAN_DITOLAK . ' kali. Hubungi admin lewat WhatsApp kalau kamu yakin ini barangmu.', 403);
}

// barang temuan diklaim pemiliknya, barang hilang dikonfirmasi penemuannya
$jenis = $barang['jenis'] === 'temuan' ? 'klaim' : 'penemuan';

$alasan = isian('alasan', 1000);
$ciri = isian('ciri', 1000);
$wa = isian('wa', 20);
$email = isian('email', 120);

if (mb_strlen($alasan) < 10) {
    gagal($jenis === 'klaim' ? 'Alasan minimal 10 karakter.' : 'Keterangan penemuan belum lengkap.');
}
if (mb_strlen($ciri) < 3) {
    gagal($jenis === 'klaim' ? 'Jawab pertanyaan verifikasi / ciri khusus barang.' : 'Jelaskan kondisi barang saat ditemukan.');
}
if (!wa_valid($wa)) {
    gagal('Nomor WhatsApp tidak valid (8–15 digit).');
}
if (!email_valid($email)) {
    gagal('Format email tidak valid.');
}

// foto bukti: opsional untuk klaim, wajib untuk konfirmasi penemuan
$foto = simpan_foto('foto', 'klaim', 'bukti-' . $itemId, $jenis === 'penemuan');

try {
    $db->beginTransaction();
    $db->prepare("INSERT INTO claims (item_id, user_id, jenis, alasan, ciri, foto, wa, email)
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
       ->execute([$itemId, $userId, $jenis, $alasan, $ciri, $foto, $wa, $email !== '' ? $email : null]);
    $no = (int) $db->lastInsertId();

    $db->prepare("UPDATE items SET currentStatus = 'Menunggu Verifikasi', shortPosition = 'Menunggu Verifikasi'
                  WHERE id = ?")->execute([$itemId]);
    $db->commit();
} catch (PDOException $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    hapus_foto($foto);
    gagal('Pengajuan gagal disimpan.', 500);
}

berhasil('Pengajuan terkirim.', ['no' => $no, 'jenis' => $jenis]);
