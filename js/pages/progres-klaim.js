// PROGRES-KLAIM.JS : status pengajuan terakhirku untuk satu barang (api/claims/status.php?item_id=)
// Menampilkan: tahapan, alasan penolakan + ajukan ulang, atau kontak bila disetujui.
(function () {
    const { esc, getJson, linkWa } = window.LosntUtil;
    const $ = (id) => document.getElementById(id);
    const id = new URLSearchParams(window.location.search).get("id") || "";
    const dUrl = "detail-barang.html?id=" + encodeURIComponent(id);

    const LANGKAH = {
        klaim: [
            ["Klaim Diajukan", "Pengajuanmu sudah terkirim"],
            ["Sedang Diverifikasi", "Jawabanmu dicocokkan dengan ciri yang dicatat penemu"],
            ["Klaim Disetujui / Ditolak", "Kontak penemu muncul bila disetujui"],
            ["Barang Diambil", "Serah terima barang dengan foto bukti"]
        ],
        penemuan: [
            ["Penemuan Dilaporkan", "Laporan penemuanmu sudah terkirim"],
            ["Diperiksa Pemilik", "Pemilik mencocokkan keterangan dan foto darimu"],
            ["Disetujui / Ditolak", "Kontak pemilik muncul bila disetujui"],
            ["Barang Kembali", "Atur serah terima dengan pemilik lewat WhatsApp"]
        ]
    };

    function teks(nilai) {
        const s = nilai === null || nilai === undefined ? "" : String(nilai).trim();
        return s !== "" ? s : "-";
    }

    function waktu(nilai) {
        if (!nilai) return "-";
        const d = new Date(String(nilai).replace(" ", "T") + "+07:00");
        if (isNaN(d)) return nilai;
        return d.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) + " WIB";
    }

    function tampilPesan(html) {
        $("progIsi").hidden = true;
        $("progState").hidden = false;
        $("progState").innerHTML = html;
    }

    function render(k, riwayat) {
        const klaim = k.jenis === "klaim";
        const setuju = k.status === "disetujui";
        const tolak = k.status === "ditolak";
        const diambil = !!k.waktu_ambil;

        $("progState").hidden = true;
        $("progIsi").hidden = false;
        $("progJudul").textContent = klaim ? "Progres Klaim" : "Progres Konfirmasi Penemuan";
        $("progSub").textContent = klaim
            ? "Pantau status verifikasi klaim kepemilikan barangmu."
            : "Pantau apakah pemilik sudah mengonfirmasi barang yang kamu temukan.";

        // ringkasan barang
        $("progCode").textContent = "#" + k.item_id;
        $("progTitle").textContent = k.title;
        $("progPlace").textContent = k.currentStatus || "";
        if (k.image) $("progImg").style.backgroundImage = 'url("' + String(k.image).replace(/"/g, "") + '")';
        const chip = $("progChip");
        chip.textContent = diambil ? "sudah diambil" : k.status;
        chip.className = "chip-status" + (diambil ? " is-done" : setuju ? " is-ok" : tolak ? " is-no" : "");

        // tahapan: langkah dengan indeks < aktif sudah lewat, indeks == aktif sedang berjalan
        let aktif = 1;                                   // menunggu verifikasi
        if (tolak) aktif = 3;                            // langkah 3 ditandai ditolak
        if (setuju) aktif = !diambil ? 3 : 4;           // menunggu serah terima, atau semua selesai
        const langkah = LANGKAH[klaim ? "klaim" : "penemuan"];
        $("progStepJudul").textContent = klaim ? "Progres Verifikasi Klaim" : "Progres Konfirmasi Penemuan";
        $("progSteps").innerHTML = langkah.map(function (l, i) {
            let judul = l[0];
            if (i === 2 && setuju) judul = klaim ? "Klaim Disetujui" : "Penemuan Disetujui";
            if (i === 2 && tolak) judul = klaim ? "Klaim Ditolak" : "Penemuan Ditolak";
            const ditolakDiSini = tolak && i === 2;
            const kelas = ditolakDiSini ? "is-rejected" : i < aktif ? "is-done" : i === aktif ? "is-current" : "";
            const lingkaran = ditolakDiSini ? "✕" : i < aktif ? "✓" : String(i + 1);
            return '<li class="' + kelas + '"><span class="step-circle">' + lingkaran +
                '</span><div><strong class="step-title">' + esc(judul) + '</strong><small class="step-desc">' + esc(l[1]) + "</small></div></li>";
        }).join("");

        // ditolak
        $("boxTolak").hidden = !tolak;
        if (tolak) {
            $("tolakAlasan").textContent = teks(k.catatan);
            $("tolakDetail").href = dUrl;
            const sisa = k.batas_pengajuan - k.jumlah_ditolak;
            const ulang = $("tolakUlang");
            const bisa = sisa > 0 && k.item_status !== "diklaim" && !k.ada_menunggu;
            ulang.hidden = !bisa;
            ulang.href = (klaim ? "ajukan-klaim-kepemilikan.html" : "konfirmasi-penemuan-barang.html") + "?id=" + encodeURIComponent(k.item_id);
            if (k.item_status === "diklaim") $("tolakSisa").textContent = "Kasus barang ini sudah selesai, jadi tidak bisa diajukan ulang.";
            else if (sisa <= 0) $("tolakSisa").textContent = "Batas pengajuan ulang sudah habis. Hubungi admin lewat WhatsApp di bagian bawah halaman kalau kamu yakin ini barangmu.";
            else if (k.ada_menunggu) $("tolakSisa").textContent = "Ada pengajuan lain yang sedang diverifikasi. Kamu bisa mengajukan ulang setelah pengajuan itu diputuskan.";
            else $("tolakSisa").textContent = "Kamu masih bisa mengajukan ulang " + sisa + " kali lagi. Perbaiki jawabanmu sesuai alasan di atas.";
        }

        // disetujui
        $("boxSetuju").hidden = !setuju;
        if (setuju) {
            $("setujuJudul").textContent = klaim ? "Klaim Disetujui" : "Penemuan Dikonfirmasi Pemilik";
            $("setujuLead").textContent = klaim
                ? "Selamat, klaimmu disetujui. Hubungi penemu untuk mengatur waktu pengambilan barang."
                : "Terima kasih! Pemilik sudah mengonfirmasi barang yang kamu temukan. Hubungi pemilik untuk mengatur serah terima.";
            $("sudahAmbil").hidden = !diambil;
            if (diambil) $("sudahAmbil").textContent = "Barang sudah diserahterimakan pada " + waktu(k.waktu_ambil) + ". Kasus ditutup.";

            $("kontakNama").textContent = teks(k.kontak_nama) + (klaim ? " (penemu)" : " (pemilik)");
            $("kontakWa").textContent = teks(k.kontak_wa);
            $("kontakEmail").textContent = teks(k.kontak_email);
            const posko = k.poskoDetail && k.poskoDetail !== "Barang masih dipegang penemu" &&
                !/^Hubungi atau konfirmasi/.test(k.poskoDetail) ? k.poskoDetail : "";
            $("lokasiBaris").hidden = !(klaim && posko);
            $("kontakLokasi").textContent = posko;

            const pesan = "Halo, saya " + (klaim ? "pengaju klaim" : "penemu") + " untuk barang " + k.item_id + " (" + k.title + ") di Losn't.";
            const wa = linkWa(k.kontak_wa, pesan);
            $("btnWaKontak").hidden = !wa || diambil;
            $("btnWaKontak").href = wa || "#";
        }

        // data yang dikirim
        $("labelAlasan").textContent = klaim ? "Alasan" : "Keterangan Penemuan";
        $("labelCiri").textContent = klaim ? (k.pertanyaan ? "Jawaban untuk: " + k.pertanyaan : "Ciri Khusus") : "Kondisi Barang";
        $("myAlasan").textContent = teks(k.alasan);
        $("myCiri").textContent = teks(k.ciri);
        $("myWa").textContent = teks(k.wa);
        $("myEmail").textContent = teks(k.email);
        $("myWaktu").textContent = waktu(k.dibuat);
        if (k.foto) {
            $("myFoto").src = k.foto;
            $("myFoto").hidden = false;
        }

        // riwayat bila pernah mengajukan lebih dari sekali
        $("boxRiwayat").hidden = riwayat.length < 2;
        $("riwayatList").innerHTML = riwayat.map(function (r, i) {
            const kelas = r.status === "disetujui" ? " is-ok" : r.status === "ditolak" ? " is-no" : "";
            return "<li><span>Pengajuan ke-" + (riwayat.length - i) + " • " + esc(waktu(r.dibuat)) + '</span><mark class="chip-status' + kelas + '">' + esc(r.status) + "</mark>" +
                (r.catatan && r.status === "ditolak" ? '<small>Alasan: ' + esc(r.catatan) + "</small>" : "") + "</li>";
        }).join("");

        $("backToDetail").href = dUrl;
    }

    if (!id) {
        tampilPesan('Kode barang tidak ada di alamat halaman.<br><a href="profil-riwayat-laporanku.html#saya">Buka Pengajuan Saya</a>');
        return;
    }

    getJson("api/claims/status.php?item_id=" + encodeURIComponent(id))
        .then(function (data) {
            if (!data || data.success === false) {
                tampilPesan(esc((data && data.message) || "Gagal memuat pengajuan."));
                return;
            }
            if (!data.pengajuan) {
                tampilPesan('Kamu belum pernah mengajukan klaim atau konfirmasi untuk barang ini.<br><a href="' + dUrl + '">Lihat detail barang</a>');
                return;
            }
            render(data.pengajuan, data.riwayat || []);
        })
        .catch(function () {
            tampilPesan("Gagal terhubung ke server. Pastikan Apache dan MySQL di XAMPP menyala.");
        });
})();
