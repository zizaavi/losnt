// AJUKAN-KLAIM-KEPEMILIKAN.JS : form klaim untuk barang temuan (api/claims/create.php)
(function () {
    const { getJson, esc } = window.LosntUtil;
    const $ = (id) => document.getElementById(id);
    const id = new URLSearchParams(window.location.search).get("id") || "";
    const form = $("formKlaim");
    const tombolKirim = $("kirimKlaim");

    function alertForm(pesan, jenis) {
        const el = $("klaimAlert");
        el.textContent = pesan;
        el.className = "alert-box " + (jenis === "ok" ? "is-success" : "is-error");
        el.hidden = false;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function tutupForm(pesanHtml) {
        $("klaimIsi").hidden = true;
        const st = $("klaimState");
        st.hidden = false;
        st.innerHTML = pesanHtml;
    }

    const dUrl = "detail-barang.html?id=" + encodeURIComponent(id);
    $("backToDetail").href = dUrl;
    $("cancelKlaim").href = dUrl;

    // data barang + cek apakah masih boleh diklaim
    getJson("api/items/detail.php?id=" + encodeURIComponent(id)).then(function (item) {
        if (!item || item.success === false) {
            tutupForm(esc((item && item.message) || "Barang tidak ditemukan.") + '<br><a href="jelajah-barang.html">Kembali ke Jelajah Barang</a>');
            return;
        }
        if (item.jenis !== "temuan") {
            window.location.replace("konfirmasi-penemuan-barang.html?id=" + encodeURIComponent(id));
            return;
        }
        const kembali = '<br><a href="' + dUrl + '">Kembali ke detail barang</a>';
        if (item.milikku) return tutupForm("Ini laporanmu sendiri, jadi tidak bisa kamu klaim." + kembali);
        if (item.status === "diklaim") return tutupForm("Kasus barang ini sudah selesai." + kembali);
        if (item.pengajuanku && item.pengajuanku.status === "menunggu verifikasi") {
            return tutupForm('Kamu sudah mengajukan klaim untuk barang ini.<br><a href="progres-klaim.html?id=' + encodeURIComponent(id) + '">Lihat progres pengajuanmu</a>');
        }
        if (item.ada_pengajuan_menunggu) return tutupForm("Ada pengajuan lain yang sedang diverifikasi untuk barang ini. Coba lagi nanti." + kembali);
        if (item.jumlah_ditolak >= item.batas_pengajuan) {
            return tutupForm("Pengajuanmu untuk barang ini sudah ditolak " + item.batas_pengajuan + " kali. Hubungi admin lewat WhatsApp kalau kamu yakin ini barangmu." + kembali);
        }

        $("sideCode").textContent = "#" + item.id;
        $("sideTitle").textContent = item.title;
        $("sidePlace").textContent = item.currentStatus + (item.poskoDetail && item.poskoDetail !== "Barang masih dipegang penemu" ? " • " + item.poskoDetail : "");
        if (item.image) $("sideImg").style.backgroundImage = 'url("' + item.image.replace(/"/g, "") + '")';

        // pertanyaan verifikasi dari penemu ditampilkan di atas kolom jawaban
        if (item.pertanyaan) {
            $("pertanyaanBox").hidden = false;
            $("pertanyaanTeks").textContent = item.pertanyaan;
            $("labelCiri").textContent = "Jawabanmu untuk pertanyaan di atas *";
            $("ciriPemilik").placeholder = "Jawab sejelas mungkin. Penemu akan mencocokkan jawabanmu dengan catatannya.";
        }
        if (item.jumlah_ditolak > 0) {
            alertForm("Pengajuanmu sebelumnya ditolak. Ini kesempatan ke-" + (item.jumlah_ditolak + 1) + " dari " + item.batas_pengajuan + ". Baca alasan penolakan di halaman Progres Klaim sebelum mengirim ulang.", "error");
        }
    });

    // isi otomatis WA dan email dari profil
    if (window.LosntAuthGuard) {
        window.LosntAuthGuard.fetchCurrentUser().then(function (u) {
            if (!$("waKlaim").value) $("waKlaim").value = u.phone || "";
            if (!$("emailKlaim").value) $("emailKlaim").value = u.email || "";
        }).catch(function () {});
    }

    // pratinjau bukti
    const bukti = $("buktiKlaim");
    bukti.addEventListener("change", function () {
        const file = bukti.files[0];
        const prev = $("previewBukti");
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            alertForm("Ukuran foto bukti maksimal 2 MB.");
            bukti.value = "";
            return;
        }
        $("labelBukti").textContent = "File dipilih: " + file.name;
        prev.src = URL.createObjectURL(file);
        prev.classList.add("show");
    });

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.reportValidity()) return;

        const isi = (el) => $(el).value.trim();
        const data = new FormData();
        data.append("item_id", id);
        data.append("alasan", isi("alasanKlaim"));
        data.append("ciri", isi("ciriPemilik"));
        data.append("wa", isi("waKlaim"));
        data.append("email", isi("emailKlaim"));
        if (bukti.files[0]) data.append("foto", bukti.files[0]);

        tombolKirim.disabled = true;
        tombolKirim.textContent = "Mengirim...";
        getJson("api/claims/create.php", { method: "POST", body: data })
            .then(function (hasil) {
                if (hasil.success) {
                    window.location.href = "sukses.html?tipe=klaim&id=" + encodeURIComponent(id);
                } else {
                    alertForm(hasil.message || "Pengajuan gagal dikirim.");
                }
            })
            .catch(function () {
                alertForm("Gagal terhubung ke server. Coba lagi.");
            })
            .finally(function () {
                tombolKirim.disabled = false;
                tombolKirim.textContent = "Kirim Pengajuan Klaim →";
            });
    });
})();
