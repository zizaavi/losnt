-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 13, 2026 at 01:51 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `losnt_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `claims`
--

CREATE TABLE `claims` (
  `no` int(11) NOT NULL,
  `item_id` varchar(20) NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `jenis` varchar(10) NOT NULL,
  `alasan` text DEFAULT NULL,
  `ciri` text DEFAULT NULL,
  `foto` varchar(200) DEFAULT NULL,
  `wa` varchar(20) DEFAULT NULL,
  `email` varchar(120) DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'menunggu verifikasi',
  `catatan` varchar(255) DEFAULT NULL,
  `waktu_ambil` datetime DEFAULT NULL,
  `foto_ambil` varchar(200) DEFAULT NULL,
  `catatan_ambil` varchar(255) DEFAULT NULL,
  `dibuat` timestamp NOT NULL DEFAULT current_timestamp(),
  `diputuskan` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `claims`
--

INSERT INTO `claims` (`no`, `item_id`, `user_id`, `jenis`, `alasan`, `ciri`, `foto`, `wa`, `email`, `status`, `catatan`, `waktu_ambil`, `foto_ambil`, `catatan_ambil`, `dibuat`, `diputuskan`) VALUES
(1, 'LSN-2026-046', 3, 'penemuan', 'Ditemukan di Area Umum Kampus UPNVJ, Perpustakaan UPNVJ pada 2026-12-05 10:30. Dititipkan di Meja Layanan Perpustakaan UPNVJ Lt. 1', 'aaa', NULL, '081234567891', '', 'disetujui', NULL, NULL, NULL, NULL, '2026-12-08 05:56:37', '2026-12-08 13:30:00'),
(2, 'LSN-2026-043', 4, 'klaim', 'ya wong punya saya', 'hooh', NULL, '01234567890', 'miya@gmail.com', 'menunggu verifikasi', NULL, NULL, NULL, NULL, '2026-12-08 10:06:46', NULL),
(3, 'LSN-2026-047', 6, 'klaim', 'karena dia my mine gue yang tercinta, i love him so much much much', 'iya sangat amat botak dan bakalan mati di dr.doom', NULL, '0887988706', 'lexan@gmail.com', 'disetujui', NULL, '2026-12-13 09:20:43', 'uploads/serah-terima/serah-LSN-2026-047-3580af99.jpg', NULL, '2026-12-13 02:12:32', '2026-12-13 09:15:45'),
(4, 'LSN-2026-045', 7, 'penemuan', 'Ditemukan di FEB, Gedung Prof. Dr. Mr. Soepomo (Gedung SP) (Toilet) pada 2026-12-13 14:32 WIB. Dititipkan di satpam feb deket lift.', 'basah', 'uploads/klaim/bukti-LSN-2026-045-bf815e9e.jpg', '091234567890', 'imo@gmail.com', 'disetujui', NULL, NULL, NULL, NULL, '2026-12-13 07:33:02', '2026-12-13 14:33:47'),
(5, 'LSN-2026-041', 7, 'klaim', 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', 'ada', 'uploads/klaim/bukti-LSN-2026-041-9296fae1.jpg', '091234567890', 'imo@gmail.com', 'disetujui', NULL, NULL, NULL, NULL, '2026-12-13 07:38:29', '2026-12-13 14:39:11'),
(6, 'LSN-2026-035', 7, 'penemuan', 'Ditemukan di FEB, Gedung Prof. Dr. Mr. Soepomo (Gedung SP) (Parkir) pada 2026-12-13 15:03 WIB. Masih dipegang penemu.', 'aaaaaaaaaaaaaaaaaaaa', 'uploads/klaim/bukti-LSN-2026-035-0a90a0ae.jpg', '091234567890', 'imo@gmail.com', 'disetujui', NULL, NULL, NULL, NULL, '2026-12-13 08:03:16', '2026-12-13 15:03:49'),
(7, 'LSN-2026-042', 5, 'penemuan', 'Ditemukan di FIK, Gedung Ki Hajar Dewantara (Ruang Diskusi) pada 2026-12-13 15:17 WIB. Dititipkan di lkjhgyuiknj.', '09i8uygvbhujiujhnjnjkmnx', 'uploads/klaim/bukti-LSN-2026-042-c2c748df.jpg', '088708360076', 'willii@gmail.com', 'menunggu verifikasi', NULL, NULL, NULL, NULL, '2026-12-13 08:17:41', NULL),
(8, 'LSN-2026-048', 6, 'penemuan', 'Ditemukan di FH, Gedung Yos Sudarso (Meja Baca / Lobi) pada 2026-12-13 15:24 WIB. Dititipkan di pokjinubhvgfcdxsdfgh.', 'pojiuhyvgfvgbhujikokijnhbgvbhjikoijnhbv bhj', 'uploads/klaim/bukti-LSN-2026-048-460df265.jpg', '0887988706', 'lexan@gmail.com', 'disetujui', NULL, NULL, NULL, NULL, '2026-12-13 08:24:35', '2026-12-13 15:25:08');

-- --------------------------------------------------------

--
-- Table structure for table `items`
--

CREATE TABLE `items` (
  `id` varchar(20) NOT NULL,
  `no` int(11) NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `jenis` varchar(10) NOT NULL,
  `title` varchar(150) NOT NULL,
  `category` varchar(40) NOT NULL,
  `status` varchar(20) NOT NULL,
  `location` varchar(200) NOT NULL,
  `faculty` varchar(40) NOT NULL,
  `area` varchar(60) DEFAULT NULL,
  `time` varchar(40) NOT NULL,
  `reporter` varchar(100) NOT NULL,
  `currentStatus` varchar(60) NOT NULL,
  `shortPosition` varchar(40) NOT NULL,
  `poskoDetail` varchar(255) DEFAULT NULL,
  `description` text NOT NULL,
  `image` varchar(200) DEFAULT NULL,
  `ciriKhusus` text DEFAULT NULL,
  `pertanyaan` varchar(255) DEFAULT NULL,
  `wa` varchar(20) DEFAULT NULL,
  `email` varchar(120) DEFAULT NULL,
  `dibuat` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `items`
--

INSERT INTO `items` (`id`, `no`, `user_id`, `jenis`, `title`, `category`, `status`, `location`, `faculty`, `area`, `time`, `reporter`, `currentStatus`, `shortPosition`, `poskoDetail`, `description`, `image`, `ciriKhusus`, `pertanyaan`, `wa`, `email`, `dibuat`) VALUES
('LSN-2026-034', 34, 2, 'temuan', 'KTM UPNVJ Teknik Mesin 2025', 'KTM & Dompet', 'ditemukan', 'Kantin UPNVJ • Meja Selatan', 'Area Umum', NULL, '1 Des 2026, 14:10 WIB', 'Petugas Kantin', 'Dititipkan di Posko Aman', 'Di Posko Aman', 'Posko Aman FIK UPNVJ (Wajib menunjukkan identitas pendukung saat pengambilan)', 'Kartu tanda mahasiswa ditemukan di area kantin dan telah diamankan di Posko Aman. Detail sensitif disensor.', 'img/ktm.jpeg', NULL, NULL, NULL, NULL, '2026-12-01 07:10:00'),
('LSN-2026-035', 35, 2, 'hilang', 'Jaket Kanvas Navy (L)', 'Lainnya', 'diklaim', 'FEB UPNVJ • Gedung Soepomo R. 204', 'FEB', NULL, '2 Des 2026, 11:00 WIB', 'Pemilik (identitas disembunyikan)', 'Penemuan Disetujui, Menunggu Pengambilan', 'Siap Diambil', 'Area Gedung Soepomo FEB UPNVJ', 'Jaket kanvas biru dongker ukuran L tertinggal di kursi baris belakang ruang kuliah.', 'img/jaket-navy.jpeg', NULL, NULL, NULL, NULL, '2026-12-02 04:00:00'),
('LSN-2026-036', 36, 2, 'temuan', 'Kacamata Frame Tortoise', 'Lainnya', 'ditemukan', 'Perpustakaan UPNVJ • Lt. 3', 'Area Umum', NULL, '2 Des 2026, 13:20 WIB', 'Petugas Perpustakaan', 'Dititipkan di Posko Aman', 'Di Posko Aman', 'Meja Layanan Perpustakaan UPNVJ Lt. 1, 08.00–19.00 WIB', 'Kacamata baca motif tortoise ditemukan di rak referensi lantai 3.', 'img/glasses.jpeg', NULL, NULL, NULL, NULL, '2026-12-02 06:20:00'),
('LSN-2026-038', 38, 2, 'temuan', 'Kunci Motor & Tag Kulit', 'Kunci', 'diklaim', 'Area Parkir UPNVJ • Gerbang Utama', 'Area Umum', NULL, '3 Des 2026, 15:40 WIB', 'Petugas Satpam Gerbang Utama', 'Sudah Diambil Pemilik', 'Selesai', 'Posko Satpam Gerbang Utama (Telah diserahterimakan)', 'Kunci motor dengan gantungan kulit cokelat telah berhasil diklaim pemiliknya.', 'img/kunci-doraemon.jpeg', NULL, NULL, NULL, NULL, '2026-12-03 08:40:00'),
('LSN-2026-039', 39, 2, 'hilang', 'TWS Sony WF-1000XM4 Hitam', 'Elektronik', 'hilang', 'Perpustakaan UPNVJ • Lt. 2', 'Area Umum', NULL, '4 Des 2026, 09:00 WIB', 'Pemilik (identitas disembunyikan)', 'Masih Dicari', 'Masih Dicari', 'Hubungi atau konfirmasi penemuan jika menemukan barang ini di area Perpustakaan.', 'Earbuds warna hitam beserta charging case tertinggal di meja baca dekat stop kontak.', 'img/tws-sonny.jpeg', NULL, NULL, NULL, NULL, '2026-12-04 02:00:00'),
('LSN-2026-041', 41, 2, 'temuan', 'Tumbler Stainless Hijau Sage', 'Tumbler', 'diklaim', 'FIK UPNVJ • Gedung Ki Hajar Dewantara Lt. 3', 'FIK', NULL, '4 Des 2026, 10:15 WIB', 'Raka Pratama (Mahasiswa UPNVJ)', 'Klaim Disetujui, Menunggu Pengambilan', 'Siap Diambil', 'Posko Aman FIK Gedung Ki Hajar Dewantara Lt. 1, 07.30–20.00 WIB', 'Botol minum stainless warna hijau sage ditemukan tertinggal di meja ruang diskusi Lt. 3 setelah jam kuliah pagi. Ciri khusus verifikasi disembunyikan dan hanya dicocokkan saat pengajuan klaim.', 'img/lost-tumblr.jpeg', NULL, 'Ada stiker apa di bagian bawah botol?', NULL, NULL, '2026-12-04 03:15:00'),
('LSN-2026-042', 42, 2, 'hilang', 'AirPods Pro Gen 2', 'Elektronik', 'hilang', 'Perpustakaan UPNVJ • Lt. 2', 'Area Umum', NULL, '7 Des 2026, 10:00 WIB', 'Pemilik (identitas disembunyikan)', 'Menunggu Verifikasi', 'Menunggu Verifikasi', 'Hubungi atau konfirmasi penemuan jika menemukan barang ini di area Perpustakaan.', 'AirPods Pro Gen 2 dengan case silikon biru muda dan gantungan kunci kecil berbentuk bintang, terakhir terlihat di lantai 2 perpustakaan.', 'img/lost-earphone.jpeg', NULL, NULL, NULL, NULL, '2026-12-07 03:00:00'),
('LSN-2026-043', 43, 2, 'temuan', 'Kunci Motor Honda', 'Kunci', 'ditemukan', 'FEB UPNVJ • Parkiran Timur', 'FEB', NULL, '7 Des 2026, 10:30 WIB', 'Petugas Satpam Parkiran Timur', 'Menunggu Verifikasi', 'Menunggu Verifikasi', 'Posko Satpam Parkiran Timur FEB UPNVJ (Wajib menunjukkan identitas saat pengambilan)', 'Kunci kontak motor Honda Beat dengan gantungan tali biru bertuliskan nama kampus. Ciri khusus lain disembunyikan dan hanya dicocokkan saat pengajuan klaim.', 'img/honda.jpeg', 'Gantungan tali biru bertuliskan UPNVJ, ada gantungan kecil bentuk helm', 'Apa saja yang tergantung di kunci ini?', NULL, NULL, '2026-12-07 03:30:00'),
('LSN-2026-044', 44, 2, 'hilang', 'Dompet Kulit Coklat', 'KTM & Dompet', 'hilang', 'Perpustakaan UPNVJ • Lt. 2, Meja Baca', 'Area Umum', NULL, '7 Des 2026, 10:45 WIB', 'Pemilik (identitas disembunyikan)', 'Masih Dicari', 'Masih Dicari', 'Hubungi atau konfirmasi penemuan jika menemukan barang ini di area Perpustakaan.', 'Dompet kulit coklat berisi KTM dan beberapa kartu ATM, terakhir terlihat di meja baca. Nama dan isi dompet sengaja tidak ditampilkan demi privasi.', 'img/lost-wallet.jpeg', NULL, NULL, NULL, NULL, '2026-12-07 03:45:00'),
('LSN-2026-045', 45, 2, 'hilang', 'Payung Lipat Hitam', 'Lainnya', 'diklaim', 'FIK • Gedung Ki Hajar Dewantara • kursi dekat jendela', 'FIK', 'Ruang Kelas', '2026-12-08, 10:00 WIB', 'Pemilik (identitas disembunyikan)', 'Sudah Ditemukan', 'Selesai', NULL, 'payung hitam lipat', 'uploads/LSN-2026-045.jpg', 'ada bintang di gagang', NULL, '081234567890', 'losnt@gmail.com', '2026-12-08 03:05:00'),
('LSN-2026-046', 46, 2, 'hilang', 'Boneka kura-kura', 'Lainnya', 'diklaim', 'FH • Gedung Yos Sudarso • di meja', 'FH', 'Ruang Kelas', '2026-12-08, 15:04 WIB', 'Pemilik (identitas disembunyikan)', 'Sudah Ditemukan', 'Selesai', NULL, 'boneka kura-kura hijau', 'uploads/LSN-2026-046.jpg', 'ada merk ikea', '', '081234567890', 'losnt@gmail.com', '2026-12-08 08:10:00'),
('LSN-2026-047', 47, 5, 'temuan', 'bucky', 'Lainnya', 'diklaim', 'FIK • Gedung Ki Hajar Dewantara • selsar', 'FIK', 'Area Lainnya', '2026-12-03, 09:08 WIB', 'willi', 'Sudah Diambil Pemilik', 'Selesai', 'selasar, ki hajar dewantara', 'pacar gue, my mine gue, kesayangan gue, minus bakalan jadi mayat', 'uploads/laporan-155638fe.jpg', 'dia sedikit gila', 'apakah dia agak botak?', '088708360076', 'willii@gmail.com', '2026-12-13 02:09:40'),
('LSN-2026-048', 48, 5, 'hilang', 'bucky', 'Lainnya', 'diklaim', 'FEB • Gedung Mohammad Husni Thamrin (Gedung HT) • oiouybtvgfgv', 'FEB', 'Toilet', '2026-12-03, 15:18 WIB', 'Pemilik (identitas disembunyikan)', 'Penemuan Disetujui, Menunggu Pengambilan', 'Siap Diambil', 'Hubungi atau konfirmasi penemuan jika menemukan barang ini', 'mnbhgvfcdexswqawsedrfgthyjk', 'uploads/laporan-f00c7af7.jpg', 'okjiuhygtfrdeswaqsdecfvgbhnj', NULL, '088708360076', 'willii@gmail.com', '2026-12-13 08:18:38');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(120) NOT NULL,
  `email` varchar(190) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `campus_area` varchar(100) DEFAULT NULL,
  `avatar` varchar(200) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `phone`, `campus_area`, `avatar`, `created_at`) VALUES
(2, 'Naomi', 'losnt@gmail.com', '$2y$10$IxGhhQzfBeA794v6XnsyzeAj.MSmWQSF2CbgY/lylZzv4sG1NbkJ6', NULL, NULL, NULL, '2026-12-08 00:16:12'),
(3, 'micel', 'micel@gmail.com', '$2y$10$jc6mPfci2G4Rsqy/h7fd/OtHj0AsPp8Y/4kNZ3pZ8aA4AbP2ezvVK', NULL, NULL, NULL, '2026-12-08 05:55:12'),
(4, 'miya', 'miya@gmail.com', '$2y$10$ZkbLScMHSuoxjEkR4AgfiOiEE.rD9TDFeZdB5GMsLkEpVt8i89XZK', '01234567890', 'Kampus Pondok Labu', NULL, '2026-12-08 06:14:36'),
(5, 'willi', 'willii@gmail.com', '$2y$10$ToJIwtlil6Xekz39nlh.s.gGU/Zk3l4JGyVOVmtbC1vvCdyW02qxa', '088708360076', 'Kampus Pondok Labu', NULL, '2026-12-13 02:07:21'),
(6, 'alexander', 'lexan@gmail.com', '$2y$10$OCh4Qd0DeBjGctcOnqG7huS1zfdAC0AOHbjEDmmswOB924UWmJiH.', '0887988706', 'Kampus Pondok Labu', NULL, '2026-12-13 02:10:37'),
(7, 'imo', 'imo@gmail.com', '$2y$10$edPd6k6YToZa0ml5J6k93uMDj6FLkFg2DsagLdmsePJgLvEByaT72', '091234567890', 'Kampus Pondok Labu', NULL, '2026-12-13 07:13:59');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `claims`
--
ALTER TABLE `claims`
  ADD PRIMARY KEY (`no`),
  ADD KEY `item_id` (`item_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `items`
--
ALTER TABLE `items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_items_no` (`no`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_users_email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `claims`
--
ALTER TABLE `claims`
  MODIFY `no` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `items`
--
ALTER TABLE `items`
  MODIFY `no` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=49;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `claims`
--
ALTER TABLE `claims`
  ADD CONSTRAINT `claims_ibfk_1` FOREIGN KEY (`item_id`) REFERENCES `items` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `claims_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `items`
--
ALTER TABLE `items`
  ADD CONSTRAINT `items_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
