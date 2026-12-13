// SUKSES.JS : isi halaman sukses.html (lewat ?tipe=...) & popup sukses yang bisa dipanggil dari halaman mana pun
//
// Cara pakai halaman  : window.location.href = "sukses.html?tipe=laporan-hilang";
// Cara pakai popup    : LosntSukses.popup({ judul: "Laporan dihapus", pesan: "...", ikon: "hapus" });

(function () {
    const CENTANG =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    const SAMPAH =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-12M9 7V4h6v3"/></svg>';

    /* ================= POPUP ================= */
    function popup(opsi) {
        const o = Object.assign(
            { judul: "Berhasil!", pesan: "", tombol: "Oke", ikon: "sukses", onClose: null },
            opsi || {}
        );

        if (typeof HTMLDialogElement === "undefined") {
            alert(o.judul + (o.pesan ? "\n" + o.pesan : ""));
            if (o.onClose) o.onClose();
            return;
        }

        const dlg = document.createElement("dialog");
        dlg.className = "sukses-dialog";
        dlg.setAttribute("aria-labelledby", "suksesPopupJudul");

        const icon = document.createElement("div");
        icon.className = "sukses-icon" + (o.ikon === "hapus" ? " is-hapus" : "");
        icon.innerHTML = o.ikon === "hapus" ? SAMPAH : CENTANG;

        const h = document.createElement("h2");
        h.className = "sukses-title";
        h.id = "suksesPopupJudul";
        h.style.fontSize = "1.35rem";
        h.textContent = o.judul;

        const p = document.createElement("p");
        p.className = "sukses-desc";
        p.style.marginBottom = "20px";
        p.textContent = o.pesan;

        const wrap = document.createElement("div");
        wrap.className = "sukses-actions";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "utama";
        btn.textContent = o.tombol;
        wrap.appendChild(btn);

        dlg.append(icon, h);
        if (o.pesan) dlg.appendChild(p);
        dlg.appendChild(wrap);
        document.body.appendChild(dlg);

        btn.addEventListener("click", () => dlg.close());
        dlg.addEventListener("close", () => {
            dlg.remove();
            if (o.onClose) o.onClose();
        });
        // klik area gelap di luar kartu = tutup
        dlg.addEventListener("click", (e) => {
            if (e.target === dlg) dlg.close();
        });

        dlg.showModal();
        btn.focus();
    }

    window.LosntSukses = { popup };

    /* ================= HALAMAN sukses.html ================= */
    const card = document.getElementById("suksesCard");
    if (!card) return;

    const params = new URLSearchParams(window.location.search);
    const tipe = params.get("tipe") || "laporan-hilang";
    const id = params.get("id") || "";

    // judul barang diisi setelah data dari api/items/detail.php datang
    let judulBarang = "barang ini";

    // kode tiket = kode laporan/barang dari server (dulu dibuat acak di browser kalau id kosong)
    function buatKode() {
        return id || "-";
    }

    const detailUrl = id ? "detail-barang.html?id=" + encodeURIComponent(id) : "jelajah-barang.html";
    const progresUrl = "progres-klaim.html?id=" + encodeURIComponent(id);

    const HOME = { teks: "Kembali ke Beranda", href: "beranda.html" };
    const LAPORANKU = { teks: "Lihat Laporanku", href: "profil-riwayat-laporanku.html" };

    const VARIAN = {
        "laporan-hilang": {
            badge: "Laporan Terkirim",
            judul: "Laporan Kehilangan Terkirim!",
            desc: "Laporanmu sudah masuk dan tampil di Jelajah Barang. Kalau ada yang menemukannya, pengajuan penemuan akan muncul di tab Pengajuan Masuk di Laporanku.",
            baris: [["ID Tiket Laporan", "kode"], ["Jenis Laporan", "Barang Hilang"], ["Status", "status:Masih Dicari"]],
            tombol: [LAPORANKU, HOME],
            nav: "laporanku"
        },
        "laporan-temuan": {
            badge: "Laporan Terkirim",
            judul: "Laporan Temuan Terkirim!",
            desc: "Terima kasih sudah membantu. Klaim dari pemilik akan muncul di tab Pengajuan Masuk di Laporanku untuk kamu verifikasi.",
            baris: [["ID Tiket Laporan", "kode"], ["Jenis Laporan", "Barang Ditemukan"], ["Status", "status:Menunggu Pemilik"]],
            tombol: [LAPORANKU, HOME],
            nav: "laporanku"
        },
        klaim: {
            badge: "Klaim Diajukan",
            judul: "Klaim Berhasil Diajukan!",
            desc: "Pengajuanmu untuk {judul} sedang menunggu verifikasi dari penemu. Pantau hasilnya di halaman Progres Klaim; kontak penemu muncul di sana kalau klaimmu disetujui.",
            baris: [["ID Barang", "kode"], ["Jenis Pengajuan", "Klaim Kepemilikan"], ["Status", "status:Menunggu Verifikasi"]],
            tombol: [{ teks: "Lihat Progres Klaim", href: progresUrl }, HOME],
            nav: "jelajah"
        },
        penemuan: {
            badge: "Penemuan Dilaporkan",
            judul: "Terima Kasih Sudah Melapor!",
            desc: "Laporan penemuanmu untuk {judul} sudah diteruskan ke pemilik. Pantau hasilnya di halaman Progres; kontak pemilik muncul di sana kalau penemuanmu dikonfirmasi.",
            baris: [["ID Barang", "kode"], ["Jenis Laporan", "Konfirmasi Penemuan"], ["Status", "status:Menunggu Pemilik"]],
            tombol: [{ teks: "Lihat Progres", href: progresUrl }, { teks: "Kembali ke Detail Barang", href: detailUrl }],
            nav: "jelajah"
        }
    };

    const v = VARIAN[tipe] || VARIAN["laporan-hilang"];

    document.title = v.judul.replace("!", "") + " - Losn't";
    document.getElementById("suksesBadge").textContent = v.badge;
    document.getElementById("suksesJudul").textContent = v.judul;

    // deskripsi: judul barang dicetak tebal, tetap aman dari HTML injection
    const descEl = document.getElementById("suksesDesc");
    function tulisDeskripsi() {
        descEl.textContent = "";
        v.desc.split("{judul}").forEach((potong, i, arr) => {
            descEl.appendChild(document.createTextNode(potong));
            if (i < arr.length - 1) {
                const b = document.createElement("strong");
                b.textContent = judulBarang;
                descEl.appendChild(b);
            }
        });
    }
    tulisDeskripsi();
    if (id && v.desc.includes("{judul}")) {
        fetch("api/items/detail.php?id=" + encodeURIComponent(id), { credentials: "same-origin", cache: "no-store" })
            .then((r) => r.json())
            .then((item) => {
                if (item && item.title) {
                    judulBarang = item.title;
                    tulisDeskripsi();
                }
            })
            .catch(() => {});
    }

    // ringkasan
    const ringkas = document.getElementById("suksesRingkas");
    v.baris.forEach(([label, nilai]) => {
        const row = document.createElement("div");
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        if (nilai === "kode") {
            dd.className = "kode";
            dd.textContent = id ? "#" + buatKode() : "-";
        } else if (nilai.startsWith("status:")) {
            const s = document.createElement("span");
            s.className = "sukses-status";
            s.textContent = nilai.slice(7);
            dd.appendChild(s);
        } else {
            dd.textContent = nilai;
        }
        row.append(dt, dd);
        ringkas.appendChild(row);
    });

    // tombol
    const aksi = document.getElementById("suksesAksi");
    v.tombol.forEach((t, i) => {
        const a = document.createElement("a");
        a.href = t.href;
        a.textContent = t.teks;
        if (i === 0) a.className = "utama";
        aksi.appendChild(a);
    });

    // menu navbar yang menyala (harus sebelum main.js membuat pil biru)
    if (window.LosntLayout) window.LosntLayout.setAktif(v.nav);
})();
