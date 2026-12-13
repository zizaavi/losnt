<?php
/**
 * Endpoint Foto Profil: POST api/auth/update_avatar.php (multipart/form-data)
 * Tiga pilihan, salah satu:
 *   pilihan = magpie | rubah | kelinci | rusa | kura-kura | tupai | burung-hantu | kucing
 *             -> pakai avatar siap pakai dari folder img/avatar/
 *   foto    = file JPG/PNG maks 2 MB -> foto sendiri, disimpan di uploads/profil/
 *   hapus   = 1 -> kembali ke inisial nama
 * Foto unggahan lama otomatis dihapus. Membalas data user terbaru.
 */

declare(strict_types=1);

require_once __DIR__ . '/../../includes/api.php';       // wajib login, $db, $userId, simpan_foto(), hapus_foto()
require_once __DIR__ . '/../../includes/user_repo.php';

/** Avatar siap pakai yang boleh dipilih (nama file: img/avatar/avatar-<nama>.svg). */
const AVATAR_SIAP_PAKAI = ['magpie', 'rubah', 'kelinci', 'rusa', 'kura-kura', 'tupai', 'burung-hantu', 'kucing'];

wajib_post();

$lama = $db->prepare('SELECT avatar FROM users WHERE id = ?');
$lama->execute([$userId]);
$avatarLama = $lama->fetchColumn() ?: null;

$pilihan = isian('pilihan', 20);

if (isian('hapus', 1) === '1') {
    $avatarBaru = null;
    $pesan = 'Foto profil dihapus. Profil kembali memakai inisial nama.';
} elseif ($pilihan !== '') {
    if (!in_array($pilihan, AVATAR_SIAP_PAKAI, true)) {
        gagal('Pilihan avatar tidak dikenal.');
    }
    $avatarBaru = 'img/avatar/avatar-' . $pilihan . '.svg';
    $pesan = 'Avatar diperbarui.';
} else {
    // foto sendiri: JPG/PNG maks 2 MB, nama file acak, mis. uploads/profil/avatar-5-1a2b3c4d.jpg
    $avatarBaru = simpan_foto('foto', 'profil', 'avatar-' . $userId, true);
    $pesan = 'Foto profil diperbarui.';
}

try {
    $db->prepare('UPDATE users SET avatar = ? WHERE id = ?')->execute([$avatarBaru, $userId]);
} catch (PDOException $e) {
    hapus_foto($avatarBaru);
    gagal('Foto profil gagal disimpan.', 500);
}

// hapus_foto() hanya menghapus file di uploads/, jadi avatar siap pakai di img/ tidak ikut terhapus
if ($avatarLama !== $avatarBaru) {
    hapus_foto($avatarLama);
}

berhasil($pesan, ['user' => find_user_public_by_id($db, $userId)]);
