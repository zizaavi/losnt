// BERSAMA.JS : data lokasi kampus (fakultas, gedung, area) dan fungsi bantuan yang dipakai banyak halaman
// Dipakai oleh: form lapor kehilangan, form lapor temuan, konfirmasi penemuan, jelajah barang.
// Kalau ada gedung baru, cukup tambahkan di sini.

window.LosntLokasi = (function () {
    const GEDUNG_PER_FAKULTAS = {
        "FIK": ["Gedung Ki Hajar Dewantara", "Gedung Dewi Sartika"],
        "FEB": ["Gedung Prof. Dr. Mr. Soepomo (Gedung SP)", "Gedung Mohammad Husni Thamrin (Gedung HT)"],
        "FH": ["Gedung Yos Sudarso", "Gedung R.A. Kartini"],
        "FISIP": ["Gedung Muhammad Yamin (Gedung FISIP A)", "Gedung Abdul Rachman Saleh (Gedung FISIP B)"],
        "FT": ["Gedung Terpadu Fakultas Teknik (Gedung Kuliah Utama)", "Area Bengkel & Workshop Praktikum"],
        "FK": ["Gedung Dr. Wahidin Sudiro Husodo", "Gedung Dr. Cipto Mangun Kusumo", "Gedung Abdul Rahman Saleh"],
        "FIKES": ["Gedung Utama FIKES Limo", "Gedung UPNVJ MERCe"],
        "Area Umum Kampus UPNVJ": [
            "Perpustakaan UPNVJ",
            "Kantin UPNVJ",
            "Area Parkir / Gerbang Utama",
            "Gedung Pusat Kegiatan Mahasiswa (PKM)",
            "Masjid Manbaul Ulum Pondok Labu",
            "Masjid Kampus Limo"
        ]
    };

    const AREA = ["Ruang Kelas", "Ruang Diskusi", "Laboratorium", "Meja Baca / Lobi", "Kantin", "Toilet", "Mushola / Masjid", "Parkir", "Area Lainnya"];

    // nilai di kolom items.faculty (Area Umum Kampus UPNVJ disimpan sebagai "Area Umum")
    const FILTER_LOKASI = [
        { nilai: "FIK", teks: "FIK (Ilmu Komputer)" },
        { nilai: "FEB", teks: "FEB (Ekonomi dan Bisnis)" },
        { nilai: "FH", teks: "FH (Hukum)" },
        { nilai: "FISIP", teks: "FISIP (Ilmu Sosial dan Ilmu Politik)" },
        { nilai: "FT", teks: "FT (Teknik)" },
        { nilai: "FK", teks: "FK (Kedokteran)" },
        { nilai: "FIKES", teks: "FIKES (Ilmu Kesehatan)" },
        { nilai: "Area Umum", teks: "Area Umum (Perpustakaan, Kantin, Parkir, dll.)" }
    ];

    function opsi(select, daftar, placeholder) {
        select.innerHTML = "";
        if (placeholder) {
            const kosong = document.createElement("option");
            kosong.value = "";
            kosong.textContent = placeholder;
            select.appendChild(kosong);
        }
        daftar.forEach(function (d) {
            const o = document.createElement("option");
            o.value = typeof d === "string" ? d : d.nilai;
            o.textContent = typeof d === "string" ? d : d.teks;
            select.appendChild(o);
        });
    }

    // Hubungkan select fakultas -> gedung (dan isi select area). Mengembalikan fungsi isiGedung.
    function pasang(fakultasEl, gedungEl, areaEl) {
        opsi(fakultasEl, Object.keys(GEDUNG_PER_FAKULTAS), "Pilih fakultas...");
        if (areaEl) opsi(areaEl, AREA, "Pilih area...");

        function isiGedung() {
            const daftar = GEDUNG_PER_FAKULTAS[fakultasEl.value] || [];
            opsi(gedungEl, daftar, "Pilih gedung...");
            gedungEl.disabled = !fakultasEl.value;
            if (daftar.length === 1) gedungEl.value = daftar[0];
        }
        fakultasEl.addEventListener("change", isiGedung);
        isiGedung();
        return isiGedung;
    }

    // Pilih nilai di select; kalau nilainya belum ada di daftar (data lama), tambahkan dulu.
    function pilih(select, nilai) {
        if (!nilai) return;
        if (!Array.from(select.options).some(function (o) { return o.value === nilai; })) {
            const o = document.createElement("option");
            o.value = nilai;
            o.textContent = nilai;
            select.appendChild(o);
        }
        select.value = nilai;
    }

    return { GEDUNG_PER_FAKULTAS, AREA, FILTER_LOKASI, opsi, pasang, pilih };
})();

// Bantuan kecil yang dipakai banyak halaman
window.LosntUtil = {
    // amankan teks sebelum dimasukkan ke innerHTML
    esc: function (t) {
        return String(t === null || t === undefined ? "" : t).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    },
    // 0812-xxxx -> https://wa.me/62812xxxx
    linkWa: function (nomor, pesan) {
        let angka = String(nomor || "").replace(/\D/g, "");
        if (angka === "") return "";
        if (angka.startsWith("0")) angka = "62" + angka.slice(1);
        return "https://wa.me/" + angka + (pesan ? "?text=" + encodeURIComponent(pesan) : "");
    },
    // ambil JSON; kalau server membalas error, tetap kembalikan isinya (berisi message)
    getJson: function (url, opsi) {
        return fetch(url, Object.assign({ credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } }, opsi || {}))
            .then(function (res) {
                return res.json().catch(function () {
                    return { success: false, message: "Balasan server tidak bisa dibaca (" + res.status + ")." };
                });
            });
    },
    // tanggal hari ini (zona perangkat) dalam format YYYY-MM-DD, untuk atribut max pada input date
    hariIni: function () {
        const d = new Date();
        const p = (n) => String(n).padStart(2, "0");
        return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
    },
    toast: function (pesan) {
        let el = document.getElementById("losntToast");
        if (!el) {
            el = document.createElement("div");
            el.id = "losntToast";
            el.className = "losnt-toast";
            el.setAttribute("role", "status");
            document.body.appendChild(el);
        }
        el.textContent = pesan;
        el.classList.add("show");
        clearTimeout(el._t);
        el._t = setTimeout(function () { el.classList.remove("show"); }, 3400);
    }
};
