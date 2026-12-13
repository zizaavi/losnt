<?php
// Mengecek apakah NIM, No. WA, dan Area Kampus sudah diisi (dipakai js/cek-profil.js)
require_once __DIR__ . '/../../includes/api.php';

json_response(['success' => true, 'lengkap' => profil_lengkap($db, $userId)]);
