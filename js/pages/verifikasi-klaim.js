// VERIFIKASI-KLAIM.JS : halaman Verifikasi Pengajuan (verifikasi-klaim.html?no=<nomor pengajuan>)
// Data  : api/claims/detail.php?no=   (hanya pengajuan untuk laporan milik akun yang login)
// Aksi  : api/claims/decide.php       (setuju / tolak + alasan penolakan)
// Dibuka dari tombol "Verifikasi" di tab Pengajuan Masuk (Laporanku).

(function () {
    const { getJson, linkWa, toast } = window.LosntUtil;
    const no = new URLSearchParams(window.location.search).get("no") || "";
    const $ = (id) => document.getElementById(id);

    // Teks yang berbeda untuk klaim (barang temuan) dan penemuan (barang hilang)
    const TEKS = {
        klaim: {
            judul: "Verifikasi Pengajuan Klaim",
            subjudul: "Pastikan jawaban dan ciri khusus dari pengaju sesuai dengan barang temuanmu sebelum menyetujui klaim.",
            labelBukti: "Jawaban & Ciri Khusus dari Pengaju",
            labelAlasan: "Alasan Pengajuan",
            langkah1: "Klaim Diajukan",
            langkah3: "Disetujui / Ditolak",
            langkah3Setuju: "Klaim Disetujui",
            langkah3Tolak: "Klaim Ditolak",
            langkah4: "Barang Diambil",
            langkah4Desc: "Serah terima barang dengan foto bukti",
            cek: "Saya telah memeriksa dan memastikan kecocokan ciri khusus barang ini.",
            tolak: "Tolak Klaim",
            setuju: "Setujui Klaim ✓",
            dlgSetujuJudul: "Setujui klaim ini?",
            dlgSetujuIsi: "Pengaju akan melihat kontakmu. Setelah itu atur serah terima barang lewat WhatsApp.",
            dlgTolakJudul: "Tolak klaim ini?",
            dlgTolakIsi: "Pengajuan ditutup dan status barang dikembalikan seperti semula. Pengaju bisa membaca alasanmu dan mengajukan ulang (maks. 3 kesempatan per barang).",
            hasilSetuju: "Klaim ini sudah kamu setujui. Atur waktu serah terima lewat WhatsApp, lalu buka halaman Serah Terima untuk mengunggah foto bukti.",
            hasilDiambil: "Barang sudah diserahterimakan kepada pengaju. Kasus ditutup.",
            hasilTolak: "Klaim ini sudah kamu tolak. Status barang dikembalikan seperti semula."
        },
        penemuan: {
            judul: "Verifikasi Konfirmasi Penemuan",
            subjudul: "Pastikan keterangan dan foto dari penemu sesuai dengan barangmu yang hilang sebelum menyetujui.",
            labelBukti: "Kondisi Barang dari Penemu",
            labelAlasan: "Keterangan Penemuan",
            langkah1: "Penemuan Dilaporkan",
            langkah3: "Disetujui / Ditolak",
            langkah3Setuju: "Penemuan Disetujui",
            langkah3Tolak: "Penemuan Ditolak",
            langkah4: "Barang Kembali",
            langkah4Desc: "Ambil barangmu dari penemu",
            cek: "Saya telah memeriksa dan memastikan keterangan penemuan sesuai dengan barang saya.",
            tolak: "Tolak Penemuan",
            setuju: "Setujui Penemuan ✓",
            dlgSetujuJudul: "Setujui konfirmasi penemuan ini?",
            dlgSetujuIsi: "Penemu bisa melihat kontakmu. Hubungi penemu untuk mengambil barangmu, lalu selesaikan di halaman Serah Terima.",
            dlgTolakJudul: "Tolak konfirmasi penemuan ini?",
            dlgTolakIsi: "Pengajuan ditutup dan barang kembali berstatus masih dicari.",
            hasilSetuju: "Penemuan ini sudah kamu setujui. Hubungi penemu lewat WhatsApp untuk mengambil barangmu, lalu buka halaman Serah Terima untuk mengunggah foto bukti.",
            hasilDiambil: "Barang sudah kembali kepadamu. Kasus ditutup.",
            hasilTolak: "Penemuan ini sudah kamu tolak. Barang kembali berstatus masih dicari."
        }
    };

    let klaim = null;      // pengajuan yang sedang ditampilkan
    let keputusan = "";    // "setuju" atau "tolak", dipakai oleh dialog

    function teksAtauStrip(nilai) {
        const s = nilai === null || nilai === undefined ? "" : String(nilai).trim();
        return s !== "" ? s : "-";
    }

    function tampilPesan(teks) {
        $("verifCard").hidden = true;
        const el = $("verifState");
        el.hidden = false;
        el.textContent = teks;
        const a = document.createElement("a");
        a.href = "profil-riwayat-laporanku.html#masuk";
        a.textContent = "Kembali ke Pengajuan Masuk";
        el.appendChild(document.createElement("br"));
        el.appendChild(a);
    }

    // ---------- tampilkan data ----------
    function render(k) {
        klaim = k;
        const t = TEKS[k.jenis] || TEKS.klaim;
        const menunggu = k.status === "menunggu verifikasi";
        const setuju = k.status === "disetujui";
        const diambil = !!k.waktu_ambil;

        $("verifState").hidden = true;
        $("verifCard").hidden = false;

        document.title = t.judul + " - Losn't";
        $("verifJudul").textContent = t.judul;
        $("verifSubtitle").textContent = t.subjudul;
        $("verifLabelBukti").textContent = t.labelBukti;
        $("verifLabelAlasan").textContent = t.labelAlasan;
        $("stepJudul1").textContent = t.langkah1;
        $("stepJudul4").textContent = t.langkah4;
        $("stepDesc4").textContent = t.langkah4Desc;
        $("verifCekTeks").textContent = t.cek;
        $("btnTolak").textContent = t.tolak;
        $("btnSetuju").textContent = t.setuju;

        // ringkasan barang
        const foto = $("verifThumb");
        foto.src = k.image || "img/logom.png";
        foto.alt = k.title || "Foto barang";
        $("verifCode").textContent = "#" + k.item_id;
        $("verifItemTitle").textContent = k.title;
        $("verifDetailLink").href = "detail-barang.html?id=" + encodeURIComponent(k.item_id);

        const status = $("verifStatus");
        status.textContent = diambil ? "sudah diambil" : k.status;
        status.className = "vk-chip" + (setuju ? " is-ok" : "") + (k.status === "ditolak" ? " is-no" : "");
        $("verifJenis").textContent = k.jenis === "penemuan" ? "Konfirmasi penemuan barang hilang" : "Klaim kepemilikan barang temuan";

        // data dari pengaju
        $("verifNama").value = k.nama || "";
        $("verifWa").value = k.wa || "";
        $("verifEmail").value = k.email || "";
        const tautanWa = linkWa(k.wa, "Halo, saya pembuat laporan " + k.item_id + " (" + k.title + ") di Losn't.");
        $("verifWaLink").hidden = !tautanWa;
        if (tautanWa) $("verifWaLink").href = tautanWa;
        $("verifAlasan").textContent = teksAtauStrip(k.alasan);
        $("verifCiri").textContent = teksAtauStrip(k.ciri);

        // pertanyaan yang dijawab pengaju (khusus barang temuan)
        const tanya = $("verifPertanyaan");
        tanya.hidden = !(k.jenis === "klaim" && k.pertanyaan);
        tanya.textContent = k.pertanyaan ? "Pertanyaanmu: " + k.pertanyaan : "";

        // pembanding: ciri yang dicatat pemilik laporan
        const ciriAsli = String(k.ciriKhusus || "").trim();
        $("verifCiriAsli").textContent = ciriAsli !== "" ? ciriAsli : "Belum ada ciri khusus yang kamu catat di laporan ini.";

        // foto bukti dari pengaju
        $("verifBukti").hidden = !k.foto;
        if (k.foto) $("verifBuktiImg").src = k.foto;

        // progres: menunggu = tahap 2, diputuskan = tahap 3, selesai = tahap 4
        let aktif = 1;
        if (!menunggu) aktif = 2;
        if (setuju && diambil) aktif = 4;
        else if (setuju) aktif = 3;
        $("stepJudul3").textContent = setuju ? t.langkah3Setuju : k.status === "ditolak" ? t.langkah3Tolak : t.langkah3;
        $("verifTahap").textContent = aktif >= 4 ? "Selesai" : "Tahap " + (aktif + 1) + " dari 4";
        document.querySelectorAll("#verifProgress li").forEach(function (li, i) {
            li.classList.toggle("is-done", i < aktif);
            li.classList.toggle("is-current", i === aktif);
        });

        // aksi atau hasil
        $("verifAksi").hidden = !menunggu;
        $("verifHasil").hidden = menunggu;
        $("verifCek").checked = false;
        $("btnSetuju").disabled = true;

        if (!menunggu) {
            const hasil = $("verifHasil");
            hasil.classList.toggle("is-ditolak", !setuju);
            $("verifHasilTeks").textContent = !setuju ? t.hasilTolak : diambil ? t.hasilDiambil : t.hasilSetuju;
            const catatan = $("verifHasilCatatan");
            catatan.hidden = !k.catatan;
            catatan.textContent = k.catatan ? (setuju ? "Catatanmu: " : "Alasan penolakanmu: ") + k.catatan : "";

            $("btnWa").hidden = !(setuju && tautanWa && !diambil);
            if (tautanWa) $("btnWa").href = tautanWa;

            const serah = $("btnSerah");
            serah.hidden = !(setuju && !diambil);
            serah.href = "verifikasi-pengambilan.html?no=" + encodeURIComponent(k.no);
        }
    }

    // ---------- ambil data ----------
    function muat() {
        if (!no) {
            tampilPesan("Nomor pengajuan tidak ada di alamat halaman.");
            return Promise.resolve();
        }
        return getJson("api/claims/detail.php?no=" + encodeURIComponent(no))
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

    // ---------- kirim keputusan ----------
    function kirim() {
        const catatan = $("dlgCatatan").value.trim();
        if (keputusan === "tolak" && catatan.length < 5) {
            $("dlgCatatanHint").textContent = "Tuliskan alasan penolakan, minimal 5 karakter.";
            $("dlgCatatanHint").classList.add("is-error");
            $("dlgCatatan").focus();
            return;
        }

        const ya = $("dlgYa");
        ya.disabled = true;
        const data = new FormData();
        data.append("no", klaim.no);
        data.append("keputusan", keputusan);
        data.append("catatan", catatan);

        getJson("api/claims/decide.php", { method: "POST", body: data })
            .then(function (hasil) {
                $("verifDialog").close();
                toast(hasil.message || "Selesai.");
                return muat();   // tampilkan status terbaru
            })
            .catch(function () {
                $("verifDialog").close();
                toast("Gagal mengirim keputusan. Coba lagi.");
            })
            .finally(function () {
                ya.disabled = false;
            });
    }

    function bukaDialog(pilihan) {
        const t = TEKS[klaim.jenis] || TEKS.klaim;
        const tolak = pilihan === "tolak";
        keputusan = pilihan;
        $("dlgJudul").textContent = tolak ? t.dlgTolakJudul : t.dlgSetujuJudul;
        $("dlgIsi").textContent = tolak ? t.dlgTolakIsi : t.dlgSetujuIsi;
        $("dlgCatatanWrap").hidden = !tolak;
        $("dlgCatatan").value = "";
        $("dlgCatatanHint").textContent = "Minimal 5 karakter.";
        $("dlgCatatanHint").classList.remove("is-error");
        $("dlgYa").className = "btn " + (tolak ? "btn-danger" : "btn-dark");
        $("dlgYa").textContent = tolak ? "Ya, tolak" : "Ya, setujui";
        $("verifDialog").showModal();
        if (tolak) $("dlgCatatan").focus();
    }

    // ---------- event ----------
    $("verifCek").addEventListener("change", function () {
        $("btnSetuju").disabled = !this.checked;
    });
    $("btnSetuju").addEventListener("click", function () {
        if ($("verifCek").checked) bukaDialog("setuju");
    });
    $("btnTolak").addEventListener("click", function () {
        bukaDialog("tolak");
    });
    $("dlgBatal").addEventListener("click", function () {
        $("verifDialog").close();
    });
    $("dlgYa").addEventListener("click", kirim);

    muat();
})();
