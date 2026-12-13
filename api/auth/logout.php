<?php
/**
 * Endpoint Logout: POST/GET api/auth/logout.php
 * Menghancurkan seluruh data sesi dan menghapus cookie sesi di browser.
 */

declare(strict_types=1);

require_once __DIR__ . '/../../includes/auth_guard.php';

destroy_losnt_session();

$accept = $_SERVER['HTTP_ACCEPT'] ?? '';
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'GET' && stripos($accept, 'application/json') === false && empty($_SERVER['HTTP_X_REQUESTED_WITH'])) {
    header('Location: ../../login.html', true, 302);
    exit;
}

json_response([
    'success' => true,
    'message' => 'Berhasil logout dan menghapus sesi.',
], 200);
