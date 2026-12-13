<?php
/**
 * Query bersama untuk daftar pengajuan.
 * - pengajuan_masuk  : pengajuan untuk laporan milikku (aku yang memverifikasi)
 * - pengajuan_keluar : pengajuan yang kubuat (aku yang menunggu keputusan)
 * Ciri khusus laporan hanya dikirim ke pemilik laporan.
 */

declare(strict_types=1);

function pengajuan_masuk(PDO $db, int $userId, ?int $no = null): array
{
    $sql = "SELECT c.no, c.item_id, c.jenis, c.alasan, c.ciri, c.foto, c.wa, c.email, c.status,
                   c.catatan, c.dibuat, c.diputuskan, c.waktu_ambil, c.foto_ambil, c.catatan_ambil,
                   i.title, i.image, i.category, i.poskoDetail, i.ciriKhusus, i.pertanyaan,
                   i.jenis AS item_jenis,
                   u.name AS nama
            FROM claims c
            JOIN items i ON i.id = c.item_id
            JOIN users u ON u.id = c.user_id
            WHERE i.user_id = ?" . ($no !== null ? ' AND c.no = ?' : '') . "
            ORDER BY c.no DESC";
    $q = $db->prepare($sql);
    $q->execute($no !== null ? [$userId, $no] : [$userId]);
    return $q->fetchAll();
}

function pengajuan_keluar(PDO $db, int $userId, ?string $itemId = null): array
{
    $sql = "SELECT c.no, c.item_id, c.jenis, c.alasan, c.ciri, c.foto, c.wa, c.email, c.status,
                   c.catatan, c.dibuat, c.diputuskan, c.waktu_ambil,
                   i.title, i.image, i.category, i.location, i.poskoDetail, i.pertanyaan,
                   i.status AS item_status, i.currentStatus,
                   CASE WHEN c.status = 'disetujui' THEN p.name ELSE NULL END AS kontak_nama,
                   CASE WHEN c.status = 'disetujui' THEN COALESCE(NULLIF(i.wa, ''), p.phone) ELSE NULL END AS kontak_wa,
                   CASE WHEN c.status = 'disetujui' THEN COALESCE(NULLIF(i.email, ''), p.email) ELSE NULL END AS kontak_email,
                   (SELECT COUNT(*) FROM claims t WHERE t.item_id = c.item_id AND t.user_id = c.user_id AND t.status = 'ditolak') AS jumlah_ditolak,
                   (SELECT COUNT(*) FROM claims m WHERE m.item_id = c.item_id AND m.status = 'menunggu verifikasi') AS ada_menunggu
            FROM claims c
            JOIN items i ON i.id = c.item_id
            JOIN users p ON p.id = i.user_id
            WHERE c.user_id = ?" . ($itemId !== null ? ' AND c.item_id = ?' : '') . "
            ORDER BY c.no DESC";
    $q = $db->prepare($sql);
    $q->execute($itemId !== null ? [$userId, $itemId] : [$userId]);
    return array_map(function ($r) {
        $r['jumlah_ditolak'] = (int) $r['jumlah_ditolak'];
        $r['ada_menunggu'] = (int) $r['ada_menunggu'] > 0;
        $r['batas_pengajuan'] = 3;
        return $r;
    }, $q->fetchAll());
}
