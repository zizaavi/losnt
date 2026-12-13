<?php
/**
 * Endpoint Cek User Login Saat Ini: GET api/auth/me.php
 * Mengembalikan data akun yang sedang login (tanpa password), atau 401 jika belum login.
 */

declare(strict_types=1);

require_once __DIR__ . '/../../includes/auth_guard.php';
require_once __DIR__ . '/../../includes/user_repo.php';

require_http_method('GET');

$userId = require_login();

try {
    $pdo = get_db();
    $user = find_user_public_by_id($pdo, $userId);

    if (!$user) {
        destroy_losnt_session();
        json_response([
            'success' => false,
            'error'   => 'UNAUTHENTICATED',
            'message' => 'Akun tidak ditemukan. Silakan login kembali.',
        ], 401);
    }

    json_response([
        'success' => true,
        'user'    => $user,
    ], 200);
} catch (PDOException $e) {
    json_response([
        'success' => false,
        'message' => 'Gagal memuat profil pengguna.',
    ], 500);
}
