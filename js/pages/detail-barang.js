// DETAIL-BARANG.JS : detail satu barang dari api/items/detail.php
// Tombol aksi menyesuaikan keadaan: laporan milikku, ada pengajuan yang sedang diverifikasi,
// aku sudah pernah mengajukan, atau kasus sudah selesai.
(function () {
    const { esc, getJson } = window.LosntUtil;
    const $ = (id) => document.getElementById(id);
    const id = new URLSearchParams(window.location.search).get("id") || "";

    function tampilPesan(teks) {
        $("dKartu").hidden = true;
        const el = $("dState");
        el.hidden = false;
        el.innerHTML = esc(teks) + '<br><a href="jelajah-barang.html">Kembali ke Jelajah Barang</a>';
    }

    function tombol(href, teks, kelas) {
        return '<a href="' + href + '" class="btn ' + (kelas || "btn-dark") + ' btn-lg btn-full">' + teks + "</a>";
    }

    function render(item) {
        const hilang = item.jenis === "hilang";
        const selesai = item.status === "diklaim";
        const menunggu = !selesai && item.ada_pengajuan_menunggu;
        const mode = selesai ? "selesai" : menunggu ? "menunggu" : hilang ? "hilang" : "ditemukan";
        const idUrl = encodeURIComponent(item.id);

        document.title = item.title + " - Losn't";
        $("dState").hidden = true;
        $("dKartu").hidden = false;

        $("dCategory").textContent = item.category;
        $("dCode").textContent = "#" + item.id;
        $("dTitle").textContent = item.title;
        $("dLocation").textContent = item.location + (item.area ? " (" + item.area + ")" : "");
        $("dTime").textContent = item.time;
        $("dTimeLabel").textContent = hilang ? "Waktu Kehilangan" : "Waktu Ditemukan";
        $("dReporterLabel").textContent = hilang ? "Pelapor" : "Penemu";
        $("dReporter").textContent = item.reporter;
        $("dCurrentStatus").textContent = item.currentStatus;
        $("dDesc").textContent = item.description;

        // foto
        const foto = $("detailPhotoBox");
        if (item.image) {
            foto.innerHTML = '<img src="' + esc(item.image) + '" alt="' + esc(item.title) + '">';
        } else if (item.sensitive) {
            foto.innerHTML = '<span class="ico-xl" aria-hidden="true">🪪</span><strong>Detail sensitif disensor</strong>';
        } else {
            foto.textContent = "Belum ada foto";
        }

        // penanda status (hanya tampilan, tidak bisa diklik)
        document.querySelectorAll("#statusSwitcher .status-pill-btn").forEach(function (b) {
            b.classList.toggle("active", b.dataset.mode === mode);
            b.hidden = (hilang && b.dataset.mode === "ditemukan") || (!hilang && b.dataset.mode === "hilang");
        });

        const badge = $("dStatusBadge");
        const BADGE = {
            selesai: ["badge-claimed", "SELESAI"],
            menunggu: ["badge-wait", "MENUNGGU VERIFIKASI"],
            hilang: ["badge-lost", "HILANG"],
            ditemukan: ["badge-found", "✓ DITEMUKAN"]
        };
        badge.className = "badge-pill " + BADGE[mode][0];
        badge.textContent = BADGE[mode][1];

        // banner keterangan
        const banner = $("dBanner");
        let judul, teks, ikon = "🛡️";
        banner.className = "posko-info-banner";
        if (selesai) {
            judul = hilang ? "Kasus Ditutup: Barang Sudah Ditemukan" : "Kasus Ditutup: Klaim Sudah Disetujui";
            teks = hilang
                ? "Pemilik sudah mengonfirmasi penemuan barang ini."
                : "Barang ini sudah diverifikasi dan diserahkan (atau sedang menunggu diambil) oleh pemilik sahnya.";
            ikon = "✅";
        } else if (hilang) {
            banner.classList.add("is-lost-banner");
            judul = "Barang Masih Dicari Pemilik";
            teks = "Melihat atau menemukan barang ini di sekitar kampus? Laporkan penemuanmu untuk membantu pemiliknya.";
            ikon = "🔍";
        } else if (item.shortPosition === "Di Penemu" || item.poskoDetail === "Barang masih dipegang penemu") {
            judul = "Barang Masih Dipegang Penemu";
            teks = "Merasa barang ini milikmu? Ajukan klaim. Setelah disetujui, kamu bisa menghubungi penemu untuk serah terima.";
        } else {
            judul = "Dititipkan di Posko Aman";
            teks = "Merasa barang ini milikmu? Ajukan klaim dan buktikan kepemilikannya." + (item.poskoDetail ? " (" + item.poskoDetail + ")" : "");
        }
        $("dBannerIcon").textContent = ikon;
        $("dBannerTitle").textContent = judul;
        $("dBannerText").textContent = teks;

        // tombol aksi
        const aksi = $("dAksi");
        const pengajuanku = item.pengajuanku;
        const halamanAjukan = (hilang ? "konfirmasi-penemuan-barang.html" : "ajukan-klaim-kepemilikan.html") + "?id=" + idUrl;
        const teksAjukan = hilang ? "🔍 Konfirmasi Penemuan Barang" : "Ajukan Klaim Kepemilikan";
        const progres = tombol("progres-klaim.html?id=" + idUrl, "Lihat Progres Pengajuanku", "btn-light");
        const sisa = item.batas_pengajuan - item.jumlah_ditolak;

        if (item.milikku) {
            aksi.innerHTML =
                '<p class="alert-box is-info">Ini laporanmu. Pengajuan dari orang lain bisa kamu periksa di tab <strong>Pengajuan Masuk</strong>.</p>' +
                tombol("profil-riwayat-laporanku.html#masuk", "Buka Pengajuan Masuk", "btn-ink");
        } else if (selesai) {
            aksi.innerHTML = pengajuanku ? progres : "";
        } else if (pengajuanku && pengajuanku.status === "menunggu verifikasi") {
            aksi.innerHTML = '<p class="alert-box is-info">Pengajuanmu sedang diverifikasi oleh pembuat laporan.</p>' + progres;
        } else if (menunggu) {
            aksi.innerHTML =
                '<p class="alert-box is-info">Ada pengajuan lain yang sedang diverifikasi untuk barang ini. Coba lagi nanti kalau pengajuan itu ditolak.</p>' +
                (pengajuanku ? progres : "");
        } else if (pengajuanku && pengajuanku.status === "ditolak" && sisa <= 0) {
            aksi.innerHTML =
                '<p class="alert-box is-error">Pengajuanmu untuk barang ini sudah ditolak ' + item.batas_pengajuan + ' kali. Hubungi admin lewat WhatsApp kalau kamu yakin ini barangmu.</p>' + progres;
        } else if (pengajuanku && pengajuanku.status === "ditolak") {
            aksi.innerHTML =
                '<p class="alert-box is-error">Pengajuanmu sebelumnya ditolak. Kamu masih bisa mengajukan ulang ' + sisa + " kali lagi.</p>" +
                tombol(halamanAjukan, "Ajukan Ulang", "btn-dark") + progres;
        } else {
            aksi.innerHTML = tombol(halamanAjukan, teksAjukan, hilang ? "btn-ink" : "btn-dark");
        }
    }

    if (!id) {
        tampilPesan("Kode barang tidak ada di alamat halaman.");
        return;
    }

    getJson("api/items/detail.php?id=" + encodeURIComponent(id))
        .then(function (item) {
            if (!item || item.success === false) {
                tampilPesan((item && item.message) || "Barang tidak ditemukan.");
                return;
            }
            render(item);
        })
        .catch(function () {
            tampilPesan("Gagal terhubung ke server. Pastikan Apache dan MySQL di XAMPP menyala.");
        });
})();
