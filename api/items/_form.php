<?php
/**
 * Membaca dan memeriksa isian form laporan (dipakai create.php dan update.php).
 * Hasilnya array $laporan berisi kolom-kolom yang siap disimpan.
 */

declare(strict_types=1);

function baca_form_laporan(string $jenis): array
{
    $title = isian('title', 150);
    $category = isian('category', 40);
    $fakultasForm = isian('faculty', 40);
    $gedung = isian('gedung', 80);
    $area = isian('area', 60);
    $lokasi = isian('lokasi', 80);
    $tanggal = isian('tanggal', 10);
    $jam = isian('jam', 5);
    $description = isian('description', 2000);
    $wa = isian('wa', 20);
    $email = isian('email', 120);

    if (mb_strlen($title) < 3) {
        gagal('Nama barang minimal 3 karakter.');
    }
    if (!in_array($category, KATEGORI_BARANG, true)) {
        gagal('Pilih kategori barang.');
    }
    if (!in_array($fakultasForm, FAKULTAS_KAMPUS, true)) {
        gagal('Pilih fakultas atau area kampus.');
    }
    if ($gedung === '' || $lokasi === '') {
        gagal('Gedung dan lokasi wajib diisi.');
    }
    if (!tanggal_valid($tanggal) || !jam_valid($jam)) {
        gagal('Tanggal atau jam tidak valid (tidak boleh di masa depan).');
    }
    if (mb_strlen($description) < 10) {
        gagal('Deskripsi minimal 10 karakter.');
    }
    if (!wa_valid($wa)) {
        gagal('Nomor WhatsApp tidak valid (8–15 digit).');
    }
    if (!email_valid($email)) {
        gagal('Format email tidak valid.');
    }

    $laporan = [
        'title'       => $title,
        'category'    => $category,
        // location disimpan "Fakultas • Gedung • Lokasi" supaya mudah dipecah lagi saat edit
        'location'    => $fakultasForm . ' • ' . $gedung . ' • ' . $lokasi,
        'faculty'     => $fakultasForm === 'Area Umum Kampus UPNVJ' ? 'Area Umum' : $fakultasForm,
        'area'        => $area !== '' ? $area : null,
        'time'        => $tanggal . ', ' . $jam . ' WIB',
        'description' => $description,
        'wa'          => $wa,
        'email'       => $email !== '' ? $email : null,
    ];

    if ($jenis === 'hilang') {
        $ciri = isian('ciri', 1000);
        if (mb_strlen($ciri) < 3) {
            gagal('Ciri khusus wajib diisi. Ciri ini privat dan dipakai untuk mencocokkan penemuan.');
        }
        $laporan['ciriKhusus'] = $ciri;
        $laporan['pertanyaan'] = null;
    } else {
        $pertanyaan = isian('pertanyaan', 255);
        $ciri = isian('ciri', 1000);
        if (mb_strlen($pertanyaan) < 5) {
            gagal('Pertanyaan verifikasi wajib diisi (akan ditampilkan ke orang yang mengklaim).');
        }
        if (mb_strlen($ciri) < 3) {
            gagal('Jawaban/ciri khusus wajib diisi. Ini privat, hanya kamu yang melihatnya.');
        }
        $laporan['pertanyaan'] = $pertanyaan;
        $laporan['ciriKhusus'] = $ciri;
    }

    return $laporan;
}

/** Posisi barang temuan: dipegang penemu atau dititipkan di posko. */
function baca_posisi_temuan(): array
{
    if (isian('posisi', 10) === 'pegang') {
        return [
            'currentStatus' => 'Dipegang Penemu',
            'shortPosition' => 'Di Penemu',
            'poskoDetail'   => 'Barang masih dipegang penemu',
        ];
    }

    $namaPosko = isian('namaPosko', 100);
    if ($namaPosko === '') {
        gagal('Nama atau lokasi posko wajib diisi.');
    }
    $tambahan = trim(isian('poskoFakultas', 40) . ' ' . isian('poskoGedung', 80));
    return [
        'currentStatus' => 'Dititipkan di Posko Aman',
        'shortPosition' => 'Di Posko Aman',
        'poskoDetail'   => $namaPosko . ($tambahan !== '' ? ', ' . $tambahan : ''),
    ];
}
