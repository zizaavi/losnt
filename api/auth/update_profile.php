<?php
/**
 * Endpoint Update Profil: POST api/auth/update_profile.php
 * user_id diambil HANYA dari $_SESSION['user_id'], bukan dari input form.
 */

declare(strict_types=1);

require_once __DIR__ . '/../../includes/auth_guard.php';
require_once __DIR__ . '/../../includes/user_repo.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
if ($method !== 'POST' && $method !== 'PUT') {
    json_response([
        'success' => false,
        'message' => 'Metode HTTP harus POST atau PUT.',
    ], 405);
}

// Ambil ID user eksklusif dari sesi server
$userId = require_login();

$input = read_input_data();
$name = trim((string) ($input['name'] ?? ''));
$phone = trim((string) ($input['phone'] ?? ''));
$campusArea = trim((string) ($input['campus_area'] ?? ''));

// Validasi input profil
if ($name === '' || mb_strlen($name) < 2 || mb_strlen($name) > 120) {
    json_response([
        'success' => false,
        'message' => 'Nama lengkap wajib diisi (2–120 karakter).',
    ], 422);
}

if ($phone !== '') {
    $digitsOnly = preg_replace('/\D+/', '', $phone);
    if (!preg_match('/^[0-9+\-\s()]{8,30}$/', $phone) || strlen((string) $digitsOnly) < 8 || strlen((string) $digitsOnly) > 15) {
        json_response([
            'success' => false,
            'message' => 'Nomor WhatsApp tidak valid (8–15 digit angka).',
        ], 422);
    }
}

if ($campusArea !== '' && mb_strlen($campusArea) > 100) {
    json_response([
        'success' => false,
        'message' => 'Area kampus maksimal 100 karakter.',
    ], 422);
}

try {
    $pdo = get_db();

    $stmt = $pdo->prepare(
        'UPDATE users
         SET name = ?, phone = ?, campus_area = ?
         WHERE id = ?'
    );
    // Satu array datar: satu nilai untuk tiap tanda tanya, urut dari kiri.
    // (Sebelumnya dibungkus dua kali, execute([[...]]), sehingga Simpan Perubahan selalu gagal.)
    $stmt->execute([
        $name,
        $phone !== '' ? $phone : null,
        $campusArea !== '' ? $campusArea : null,
        $userId,
    ]);

    // Sinkronkan nama terbaru ke sesi
    $_SESSION['user_name'] = $name;

    $updatedUser = find_user_public_by_id($pdo, $userId);

    json_response([
        'success' => true,
        'message' => 'Perubahan profil berhasil disimpan.',
        'user'    => $updatedUser,
    ], 200);
} catch (PDOException $e) {
    json_response([
        'success' => false,
        'message' => 'Gagal menyimpan perubahan profil ke database.',
    ], 500);
}
