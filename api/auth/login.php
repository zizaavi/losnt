<?php
/**
 * Endpoint Login: POST api/auth/login.php
 * Menerima: email, password.
 */

declare(strict_types=1);

require_once __DIR__ . '/../../includes/auth_guard.php';
require_once __DIR__ . '/../../includes/user_repo.php';

require_http_method('POST');

$input = read_input_data();
$email = strtolower(trim((string) ($input['email'] ?? '')));
$password = (string) ($input['password'] ?? '');

if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    json_response([
        'success' => false,
        'message' => 'Email dan kata sandi wajib diisi dengan format yang benar.',
    ], 422);
}

try {
    $pdo = get_db();

    $stmt = $pdo->prepare(
        'SELECT id, name, email, password, phone, campus_area, avatar
         FROM users
         WHERE email = ?
         LIMIT 1'
    );
    $stmt->execute([$email]);
    $userRow = $stmt->fetch();

    if (!$userRow || !password_verify($password, (string) $userRow['password'])) {
        json_response([
            'success' => false,
            'message' => 'Email atau kata sandi salah.',
        ], 401);
    }

    // Regenerasi ID sesi untuk mencegah session fixation
    start_losnt_session();
    session_regenerate_id(true);

    $_SESSION['user_id'] = (int) $userRow['id'];
    $_SESSION['user_name'] = (string) $userRow['name'];
    $_SESSION['user_email'] = (string) $userRow['email'];

    json_response([
        'success' => true,
        'message' => 'Login berhasil.',
        'user'    => format_public_user($userRow),
    ], 200);
} catch (PDOException $e) {
    json_response([
        'success' => false,
        'message' => 'Gagal menghubungi database saat login.',
    ], 500);
}
