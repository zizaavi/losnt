<?php
/**
 * Repository helper untuk query tabel users (tanpa mengekspos password).
 */

declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';

/**
 * Mengambil data publik user berdasarkan ID (tanpa kolom password).
 */
function find_user_public_by_id(PDO $pdo, int $userId): ?array
{
    $stmt = $pdo->prepare(
        'SELECT id, name, email, phone, campus_area, avatar
         FROM users
         WHERE id = ?
         LIMIT 1'
    );
    $stmt->execute([$userId]);
    $row = $stmt->fetch();

    if (!$row) {
        return null;
    }

    return format_public_user($row);
}

/**
 * Memformat row tabel users agar tipe datanya konsisten dan bebas dari field sensitif.
 */
function format_public_user(array $row): array
{
    return [
        'id'          => (int) $row['id'],
        'name'        => (string) $row['name'],
        'email'       => (string) $row['email'],
        'phone'       => $row['phone'] !== null && $row['phone'] !== '' ? (string) $row['phone'] : null,
        'campus_area' => $row['campus_area'] !== null && $row['campus_area'] !== '' ? (string) $row['campus_area'] : null,
        // foto profil: avatar siap pakai (img/avatar/...) atau foto unggahan (uploads/profil/...); null = inisial nama
        'avatar'      => isset($row['avatar']) && $row['avatar'] !== '' ? (string) $row['avatar'] : null,
    ];
}
