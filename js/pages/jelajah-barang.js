// JELAJAH-BARANG.JS : daftar semua laporan dari api/items/list.php, dengan pencarian dan filter
(function () {
    const { esc, getJson } = window.LosntUtil;

    const grid = document.getElementById("jelajahGrid");
    const countText = document.getElementById("countText");
    const qInput = document.getElementById("jSearch");
    const fStatus = document.getElementById("fStatus");
    const fKategori = document.getElementById("fKategori");
    const fLokasi = document.getElementById("fLokasi");
    const fWaktu = document.getElementById("fWaktu");
    const fReset = document.getElementById("fReset");
    const semuaFilter = [qInput, fStatus, fKategori, fLokasi, fWaktu];

    // filter lokasi diisi dari daftar fakultas yang sama dengan form lapor
    window.LosntLokasi.FILTER_LOKASI.forEach(function (l) {
        const o = document.createElement("option");
        o.value = l.nilai;
        o.textContent = l.teks;
        fLokasi.appendChild(o);
    });

    // isi awal dari alamat, mis. jelajah-barang.html?q=dompet&status=hilang
    const params = new URLSearchParams(window.location.search);
    if (params.get("q")) qInput.value = params.get("q");
    if (params.get("status")) fStatus.value = params.get("status");

    let allItems = [];

    function menunggu(item) {
        return item.shortPosition === "Menunggu Verifikasi";
    }

    function badgeStatus(item) {
        if (item.status === "diklaim") return '<mark class="badge-pill badge-claimed">SELESAI</mark>';
        if (menunggu(item)) return '<mark class="badge-pill badge-wait">MENUNGGU VERIFIKASI</mark>';
        if (item.status === "hilang") return '<mark class="badge-pill badge-lost">HILANG</mark>';
        return '<mark class="badge-pill badge-found">DITEMUKAN</mark>';
    }

    function cocokStatus(item, st) {
        if (st === "semua") return true;
        if (st === "menunggu") return menunggu(item);
        if (st === "diklaim") return item.status === "diklaim";
        return item.status === st && !menunggu(item);
    }

    function cocokWaktu(item, w) {
        if (w === "semua") return true;
        if (w === "minggu-ini") return item.dateGroup === "minggu-ini";
        return item.dateGroup === "minggu-ini" || item.dateGroup === "bulan-ini";
    }

    function render() {
        const q = qInput.value.trim().toLowerCase();
        const filtered = allItems.filter(function (item) {
            const teks = (item.title + " " + item.location + " " + item.description).toLowerCase();
            return (!q || teks.includes(q)) &&
                cocokStatus(item, fStatus.value) &&
                (fKategori.value === "semua" || item.category === fKategori.value) &&
                (fLokasi.value === "semua" || item.faculty === fLokasi.value) &&
                cocokWaktu(item, fWaktu.value);
        });

        const adaFilter = q !== "" || [fStatus, fKategori, fLokasi, fWaktu].some((el) => el.value !== "semua");
        fReset.hidden = !adaFilter;
        countText.textContent = "Menampilkan " + filtered.length + " dari " + allItems.length + " barang";
        grid.setAttribute("aria-busy", "false");

        if (!filtered.length) {
            grid.innerHTML = '<p class="state-msg grid-full">Tidak ada barang yang sesuai dengan pencarian atau filter.</p>';
            return;
        }

        grid.innerHTML = filtered.map(function (item) {
            let gambar;
            if (item.image) {
                gambar = '<div class="item-card-img"><img src="' + esc(item.image) + '" alt="' + esc(item.title) + '" loading="lazy"></div>';
            } else if (item.sensitive) {
                gambar = '<div class="item-card-img is-sensitive"><span class="ico-lg" aria-hidden="true">🪪</span><strong>Detail sensitif disensor</strong></div>';
            } else {
                gambar = '<div class="item-card-img" role="img" aria-label="Belum ada foto"></div>';
            }
            return '<article class="item-card">' +
                gambar +
                '<div class="item-card-body">' +
                    '<div class="item-card-top"><mark class="badge-pill badge-cat">' + esc(item.category) + "</mark>" + badgeStatus(item) + "</div>" +
                    "<h3>" + esc(item.title) + "</h3>" +
                    '<p class="item-card-meta">📍 ' + esc(item.location) + "</p>" +
                    '<p class="item-card-meta">' + esc(item.time) + " • " + esc(item.shortPosition) + "</p>" +
                    '<p class="item-card-desc">' + esc(item.description) + "</p>" +
                "</div>" +
                '<a href="detail-barang.html?id=' + encodeURIComponent(item.id) + '" class="item-card-footer">' +
                    '<strong>Lihat Detail</strong><span aria-hidden="true">→</span>' +
                "</a>" +
            "</article>";
        }).join("");
    }

    semuaFilter.forEach(function (el) {
        el.addEventListener("input", render);
        el.addEventListener("change", render);
    });
    fReset.addEventListener("click", function () {
        qInput.value = "";
        [fStatus, fKategori, fLokasi, fWaktu].forEach((el) => (el.value = "semua"));
        render();
    });

    // tombol panah di kolom cari: lompat ke daftar hasil
    const goBtn = document.getElementById("jSearchGo");
    function keHasil() { grid.scrollIntoView({ behavior: "smooth", block: "start" }); }
    if (goBtn) goBtn.addEventListener("click", keHasil);
    qInput.addEventListener("keydown", function (e) { if (e.key === "Enter") keHasil(); });

    getJson("api/items/list.php")
        .then(function (data) {
            if (!Array.isArray(data)) {
                countText.textContent = "";
                grid.innerHTML = '<p class="state-msg grid-full">' + esc((data && data.message) || "Gagal memuat barang.") + "</p>";
                return;
            }
            allItems = data;
            render();
        })
        .catch(function () {
            countText.textContent = "";
            grid.innerHTML = '<p class="state-msg grid-full">Gagal terhubung ke server. Pastikan Apache dan MySQL di XAMPP menyala.</p>';
        });
})();