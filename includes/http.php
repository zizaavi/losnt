<?php
/**
 * Helper HTTP & JSON untuk semua endpoint API Losn't.
 */

declare(strict_types=1);

/**
 * Mengirim respons JSON dengan status HTTP dan menghentikan eksekusi.
 */
function json_response(array $data, int $statusCode = 200): void
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

/**
 * Membaca payload input baik dari JSON body maupun form POST ($_POST).
 */
function read_input_data(): array
{
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($contentType, 'application/json') !== false) {
        $raw = file_get_contents('php://input');
        if ($raw === false || trim($raw) === '') {
            return [];
        }
        $decoded = json_decode($raw, true);
        return is_array($decoded) ? $decoded : [];
    }

    return $_POST;
}

/**
 * Memastikan metode HTTP sesuai (misalnya POST).
 */
function require_http_method(string $expectedMethod): void
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if ($method !== strtoupper($expectedMethod)) {
        json_response([
            'success' => false,
            'message' => 'Metode HTTP tidak diizinkan.',
        ], 405);
    }
}
