<?php
/**
 * Penjaga autentikasi & sesi terpusat untuk Losn't.
 *
 * Kunci sesi resmi yang digunakan (berlaku juga untuk Backend 2):
 * - $_SESSION['user_id']    (int)    : ID user yang sedang login
 * - $_SESSION['user_name']  (string) : Nama user yang sedang login
 * - $_SESSION['user_email'] (string) : Email user yang sedang login
 */

declare(strict_types=1);

require_once __DIR__ . '/http.php';

/**
 * Memulai sesi PHP dengan konfigurasi cookie yang aman.
 */
function start_losnt_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');

    $isHttps = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'domain'   => '',
        'secure'   => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);

    session_start();
}

/**
 * Mengambil user_id dari sesi aktif, atau null jika belum login.
 */
function current_user_id(): ?int
{
    start_losnt_session();
    if (!isset($_SESSION['user_id']) || !is_numeric($_SESSION['user_id'])) {
        return null;
    }
    $id = (int) $_SESSION['user_id'];
    return $id > 0 ? $id : null;
}

/**
 * Mengecek apakah user sudah login.
 */
function is_logged_in(): bool
{
    return current_user_id() !== null;
}

/**
 * Helper untuk endpoint API (Backend 1 & Backend 2).
 * Jika belum login, membalas HTTP 401 JSON dan menghentikan eksekusi.
 * Jika sudah login, mengembalikan user_id (int).
 */
function require_login(): int
{
    $userId = current_user_id();
    if ($userId === null) {
        json_response([
            'success' => false,
            'error'   => 'UNAUTHENTICATED',
            'message' => 'Silakan login terlebih dahulu.',
        ], 401);
    }
    return $userId;
}

/**
 * Penjaga halaman web (untuk file PHP atau HTML yang dirutekan lewat page_guard.php).
 * Jika belum login, mengarahkan ke login.html dan menghentikan eksekusi.
 */
function require_login_page(string $redirectTo = ''): int
{
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    header('Expires: 0');

    $userId = current_user_id();
    if ($userId === null) {
        $target = 'login.html';
        if ($redirectTo !== '' && preg_match('/^[a-z0-9-]+\.html(\?[a-z0-9=&%_.+-]*)?$/i', $redirectTo)) {
            $target .= '?redirect=' . rawurlencode($redirectTo);
        }
        header('Location: ' . $target, true, 302);
        exit;
    }

    return $userId;
}

/**
 * Menghancurkan sesi dan menghapus cookie sesi di browser.
 */
function destroy_losnt_session(): void
{
    start_losnt_session();
    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'] ?: '/',
            $params['domain'] ?: '',
            (bool) $params['secure'],
            (bool) $params['httponly']
        );
    }

    session_destroy();
}
