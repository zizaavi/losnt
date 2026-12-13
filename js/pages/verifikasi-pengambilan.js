// VERIFIKASI-PENGAMBILAN.JS : halaman Verifikasi Pengambilan (serah terima) barang
// Dipakai untuk klaim barang temuan dan konfirmasi penemuan barang hilang.
// Dibuka dari: verifikasi-pengambilan.html?no=<nomor pengajuan>  (tombol "Serah Terima" di Laporanku)
// Data    : api/claims/detail.php?no=  (pengajuan masuk milik akun yang login)
// Simpan  : api/claims/ambil.php       (foto bukti disimpan, kasus ditutup)

(function () {
    "use strict";

    const { getJson, toast } = window.LosntUtil;
    const MAKS_MB = 2;                    // sama dengan batas di server
    const WA_ADMIN = "6289682256314";     // sama dengan nomor admin di footer

    const no = new URLSearchParams(window.location.search).get("no") || "";
    const $ = (id) => document.getElementById(id);

    let klaim = null;      // pengajuan yang sedang ditampilkan
    let fotoFile = null;   // file foto bukti yang dipilih
    let fotoUrl = "";      // alamat pratinjau foto
    let jamTimer = null;

    // ---------- bantuan kecil ----------
    function teksAtauStrip(nilai) {
        const s = nilai === null || nilai === undefined ? "" : String(nilai).trim();
        return s !== "" ? s : "-";
    }

    function waktuTampil(nilai) {
        const d = nilai ? new Date(String(nilai).replace(" ", "T") + "+07:00") : new Date();
        if (isNaN(d)) return String(nilai);
        return d.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) + " WIB";
    }

    function tampilPesan(teks, href, label) {
        $("pgbMain").hidden = true;
        $("pgbPill").hidden = true;
        const el = $("pgbState");
        el.hidden = false;
        el.textContent = teks;
        const a = document.createElement("a");
        a.href = href || "profil-riwayat-laporanku.html#masuk";
        a.textContent = label || "Kembali ke Pengajuan Masuk";
        el.appendChild(document.createElement("br"));
        el.appendChild(a);
    }

    // ---------- tampilkan data ----------
    function render(k) {
        klaim = k;

        // halaman ini hanya untuk pengajuan yang sudah disetujui
        if (k.status === "menunggu verifikasi") {
            tampilPesan("Pengajuan ini belum disetujui. Verifikasi dulu sebelum barang diambil.",
                "verifikasi-klaim.html?no=" + encodeURIComponent(k.no), "Buka halaman verifikasi");
            return;
        }
        if (k.status === "ditolak") {
            tampilPesan("Pengajuan ini sudah ditolak, jadi tidak ada barang yang perlu diambil.");
            return;
        }

        $("pgbState").hidden = true;
        $("pgbMain").hidden = false;

        // ringkasan barang
        $("pgbKode").textContent = "#" + k.item_id;
        $("pgbKategori").textContent = k.category || "Barang Temuan";
        $("pgbJudul").textContent = k.title || "-";
        $("pgbPosko").textContent = k.poskoDetail || "Posko Aman";
        const foto = $("pgbThumb");
        foto.src = k.image || "img/logom.png";
        foto.alt = k.title || "Foto barang";

        // pengambil barang
        $("pgbNama").textContent = teksAtauStrip(k.nama);
        $("pgbEmail").textContent = teksAtauStrip(k.email);
        $("pgbWa").textContent = teksAtauStrip(k.wa);

        // tombol laporkan kendala -> WhatsApp admin dengan pesan siap kirim
        const pesan = "Halo admin Losn't, ada kendala saat serah terima barang " + k.item_id +
            " (" + (k.title || "-") + "), nomor pengajuan " + k.no + ".";
        $("pgbKendala").href = "https://wa.me/" + WA_ADMIN + "?text=" + encodeURIComponent(pesan);

        // sudah pernah diselesaikan
        if (k.waktu_ambil) {
            tampilSelesai(k.foto_ambil || "", k.waktu_ambil, k.catatan_ambil);
            return;
        }

        // jam berjalan sampai serah terima selesai
        $("pgbWaktu").textContent = waktuTampil();
        clearInterval(jamTimer);
        jamTimer = setInterval(function () {
            $("pgbWaktu").textContent = waktuTampil();
        }, 30000);

        cekSiap();
    }

    // ---------- validasi: tombol selesai aktif kalau semua lengkap ----------
    function cekSiap() {
        const fotoOk = !!fotoFile;
        const cekOk = $("pgbCek").checked;

        const kurang = [];
        if (!fotoOk) kurang.push("foto bukti");
        if (!cekOk) kurang.push("centang pernyataan");
        $("pgbHint").textContent = kurang.length
            ? "Masih perlu: " + kurang.join(", ") + "."
            : "Semua sudah lengkap.";

        $("pgbSelesaiBtn").disabled = kurang.length > 0;
    }

    // ---------- foto ----------
    function pilihFoto(file) {
        if (!file) return;
        if (file.type !== "image/jpeg" && file.type !== "image/png") {
            toast("Foto harus berformat JPG atau PNG.");
            $("pgbFoto").value = "";
            return;
        }
        if (file.size > MAKS_MB * 1024 * 1024) {
            toast("Ukuran foto maksimal " + MAKS_MB + " MB.");
            $("pgbFoto").value = "";
            return;
        }

        if (fotoUrl) URL.revokeObjectURL(fotoUrl);
        fotoFile = file;
        fotoUrl = URL.createObjectURL(file);

        const prev = $("pgbPreview");
        prev.src = fotoUrl;
        prev.hidden = false;
        $("pgbDrop").classList.add("is-filled");
        $("pgbDropTeks").textContent = file.name;
        $("pgbDropBtn").textContent = "Ganti Foto";
        cekSiap();
    }

    // ---------- hasil selesai ----------
    function tampilSelesai(foto, waktu, catatan) {
        clearInterval(jamTimer);
        $("pgbForm").hidden = true;
        $("pgbSelesai").hidden = false;

        $("pgbSelesaiKode").textContent = "#" + klaim.item_id;
        $("pgbSelesaiWaktu").textContent = waktuTampil(waktu);
        const img = $("pgbSelesaiFoto");
        img.hidden = !foto;
        if (foto) img.src = foto;
        const cat = $("pgbSelesaiCatatan");
        cat.hidden = !catatan;
        cat.textContent = catatan ? "Catatan: " + catatan : "";

        // tahapan, lencana, dan status barang ikut berubah
        $("pgbStep4").classList.remove("is-active");
        $("pgbStep4").classList.add("is-done");
        $("pgbDot4").textContent = "✓";
        $("pgbStep4Label").textContent = "TAHAP 4 • SELESAI";
        $("pgbPill").textContent = "Serah Terima Selesai";
        $("pgbStatusChip").textContent = "Sudah Diambil";
        $("pgbWaktu").textContent = waktuTampil(waktu);
    }

    // ---------- kirim ----------
    function kirim() {
        const tombol = $("pgbSelesaiBtn");
        if (tombol.disabled) return;
        const teksAsli = tombol.textContent;
        tombol.disabled = true;
        tombol.textContent = "Menyimpan...";

        const data = new FormData();
        data.append("no", klaim.no);
        data.append("foto", fotoFile);
        data.append("catatan", $("pgbCatatan").value.trim());

        getJson("api/claims/ambil.php", { method: "POST", body: data })
            .then(function (hasil) {
                if (hasil && hasil.success) {
                    toast(hasil.message || "Serah terima selesai.");
                    tampilSelesai(hasil.foto_ambil || fotoUrl, hasil.waktu_ambil, $("pgbCatatan").value.trim());
                    window.scrollTo({ top: 0, behavior: "smooth" });
                } else {
                    toast((hasil && hasil.message) || "Gagal menyimpan serah terima.");
                    $("pgbHint").textContent = (hasil && hasil.message) || "Gagal menyimpan serah terima.";
                    tombol.textContent = teksAsli;
                    tombol.disabled = false;
                }
            })
            .catch(function () {
                toast("Gagal menyimpan serah terima. Coba lagi.");
                tombol.textContent = teksAsli;
                cekSiap();
            });
    }

    // ---------- ambil data ----------
    function muat() {
        if (!no) {
            tampilPesan("Nomor pengajuan tidak ada di alamat halaman.");
            return;
        }
        getJson("api/claims/detail.php?no=" + encodeURIComponent(no))
            .then(function (data) {
                if (!data || !data.success) {
                    tampilPesan((data && data.message) || "Pengajuan tidak ditemukan, atau bukan untuk laporan milikmu.");
                    return;
                }
                render(data.pengajuan);
            })
            .catch(function () {
                tampilPesan("Gagal terhubung ke server. Pastikan Apache dan MySQL di XAMPP menyala.");
            });
    }

    // ---------- event ----------
    $("pgbCek").addEventListener("change", cekSiap);
    $("pgbFoto").addEventListener("change", function () {
        pilihFoto(this.files && this.files[0]);
    });
    $("pgbSelesaiBtn").addEventListener("click", kirim);

    muat();
})();
