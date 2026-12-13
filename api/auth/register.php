<?php
/**
 * Endpoint Register Akun Baru: POST api/auth/register.php
 * Menerima: name, email, phone, campus_area, password (opsional: confirm_password).
 */

declare(strict_types=1);

require_once __DIR__ . '/../../includes/auth_guard.php';
require_once __DIR__ . '/../../includes/user_repo.php';

require_http_method('POST');

$input = read_input_data();
$name = trim((string) ($input['name'] ?? $input['nama'] ?? ''));
$email = strtolower(trim((string) ($input['email'] ?? '')));
$password = (string) ($input['password'] ?? '');
$confirmPassword = $input['confirm_password'] ?? $input['confirm'] ?? null;
$phone = trim((string) ($input['phone'] ?? ''));
$campusArea = trim((string) ($input['campus_area'] ?? ''));
$daftarArea = ['Kampus Pondok Labu', 'Kampus Limo'];

// Validasi input registrasi
if ($name === '' || mb_strlen($name) < 2 || mb_strlen($name) > 120) {
    json_response([
        'success' => false,
        'message' => 'Nama lengkap wajib diisi (2–120 karakter).',
    ], 422);
}

if ($email === '' || mb_strlen($email) > 190 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_response([
        'success' => false,
        'message' => 'Format email tidak valid.',
    ], 422);
}

// No. WhatsApp dan area kampus diisi di form register, jadi ikut disimpan
$digitsOnly = preg_replace('/\D+/', '', $phone);
if (!preg_match('/^[0-9+\-\s()]{8,30}$/', $phone) || strlen((string) $digitsOnly) < 8 || strlen((string) $digitsOnly) > 15) {
    json_response([
        'success' => false,
        'message' => 'Nomor WhatsApp tidak valid (8–15 digit angka).',
    ], 422);
}

if (!in_array($campusArea, $daftarArea, true)) {
    json_response([
        'success' => false,
        'message' => 'Pilih area kampus.',
    ], 422);
}

if ($password === '' || strlen($password) < 8) {
    json_response([
        'success' => false,
        'message' => 'Kata sandi minimal 8 karakter.',
    ], 422);
}

if ($confirmPassword !== null && $password !== (string) $confirmPassword) {
    json_response([
        'success' => false,
        'message' => 'Konfirmasi kata sandi tidak cocok.',
    ], 422);
}

try {
    $pdo = get_db();

    // Cek apakah email sudah terdaftar
    $checkStmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $checkStmt->execute([$email]);
    if ($checkStmt->fetch()) {
        json_response([
            'success' => false,
            'message' => 'Email sudah terdaftar. Silakan masuk menggunakan akun tersebut.',
        ], 409);
    }

    // Hash kata sandi sebelum disimpan ke database
    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    // NIM dan program studi dilengkapi nanti di Edit Profil
    $insertStmt = $pdo->prepare(
        'INSERT INTO users (name, email, password, phone, campus_area) VALUES (?, ?, ?, ?, ?)'
    );
    $insertStmt->execute([$name, $email, $passwordHash, $phone, $campusArea]);

  $newUserId = (int) $pdo->lastInsertId();
    $user = find_user_public_by_id($pdo, $newUserId);

    // Langsung loginkan user baru
    start_losnt_session();
    session_regenerate_id(true);
    $_SESSION['user_id'] = $newUserId;
    $_SESSION['user_name'] = $name;
    $_SESSION['user_email'] = $email;

    json_response([
        'success' => true,
        'message' => 'Registrasi berhasil! Selamat datang di Losn\'t.',
        'user'    => $user,
    ], 201);
} catch (PDOException $e) {
    // Tangani race condition duplicate entry pada kolom email UNIQUE
    if ((string) $e->getCode() === '23000') {
        json_response([
            'success' => false,
            'message' => 'Email sudah terdaftar.',
        ], 409);
    }

    json_response([
        'success' => false,
        'message' => 'Gagal memproses registrasi pada server database.',
    ], 500);
}
