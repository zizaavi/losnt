// KONFIRMASI-PENEMUAN-BARANG.JS : form konfirmasi penemuan untuk barang hilang (api/claims/create.php)
(function () {
    const { getJson, esc, hariIni } = window.LosntUtil;
    const $ = (id) => document.getElementById(id);
    const id = new URLSearchParams(window.location.search).get("id") || "";
    const form = $("formKonfirmasi");
    const tombolKirim = $("kirimKonfirmasi");

    // pilihan fakultas, gedung, area dari js/bersama.js (sama dengan form lapor)
    window.LosntLokasi.pasang($("kFakultas"), $("kGedung"), $("kArea"));
    $("kTanggal").max = hariIni();
    $("kTanggal").value = hariIni();

    function alertForm(pesan) {
        const el = $("konfAlert");
        el.textContent = pesan;
        el.className = "alert-box is-error";
        el.hidden = false;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    function tutupForm(html) {
        $("konfIsi").hidden = true;
        $("konfState").hidden = false;
        $("konfState").innerHTML = html;
    }

    const dUrl = "detail-barang.html?id=" + encodeURIComponent(id);
    $("backToDetail").href = dUrl;
    $("cancelKonfirmasi").href = dUrl;

    getJson("api/items/detail.php?id=" + encodeURIComponent(id)).then(function (item) {
        if (!item || item.success === false) {
            tutupForm(esc((item && item.message) || "Barang tidak ditemukan.") + '<br><a href="jelajah-barang.html">Kembali ke Jelajah Barang</a>');
            return;
        }
        if (item.jenis !== "hilang") {
            window.location.replace("ajukan-klaim-kepemilikan.html?id=" + encodeURIComponent(id));
            return;
        }
        const kembali = '<br><a href="' + dUrl + '">Kembali ke detail barang</a>';
        if (item.milikku) return tutupForm("Ini laporan kehilanganmu sendiri." + kembali);
        if (item.status === "diklaim") return tutupForm("Barang ini sudah dinyatakan ditemukan." + kembali);
        if (item.pengajuanku && item.pengajuanku.status === "menunggu verifikasi") {
            return tutupForm('Kamu sudah melaporkan penemuan barang ini.<br><a href="progres-klaim.html?id=' + encodeURIComponent(id) + '">Lihat progresnya</a>');
        }
        if (item.ada_pengajuan_menunggu) return tutupForm("Ada laporan penemuan lain yang sedang diperiksa pemilik. Coba lagi nanti." + kembali);
        if (item.jumlah_ditolak >= item.batas_pengajuan) return tutupForm("Laporan penemuanmu untuk barang ini sudah ditolak " + item.batas_pengajuan + " kali." + kembali);

        $("kCat").textContent = item.category;
        $("kCode").textContent = "#" + item.id;
        $("kTitle").textContent = item.title;
        $("kMeta").textContent = "Lokasi terakhir: " + item.location + " • " + item.time;
        if (item.image) $("kImg").style.backgroundImage = 'url("' + item.image.replace(/"/g, "") + '")';
    });

    if (window.LosntAuthGuard) {
        window.LosntAuthGuard.fetchCurrentUser().then(function (u) {
            if (!$("kWa").value) $("kWa").value = u.phone || "";
            if (!$("kEmail").value) $("kEmail").value = u.email || "";
        }).catch(function () {});
    }

    // posisi barang: kolom lokasi penitipan hanya untuk "dititipkan"
    document.querySelectorAll('input[name="kPosisi"]').forEach(function (r) {
        r.addEventListener("change", function () {
            const posko = r.value === "posko" && r.checked;
            $("kPoskoWrap").hidden = !posko;
            $("kLokasiPenitipan").required = posko;
        });
    });

    const fotoInput = $("kFoto");
    fotoInput.addEventListener("change", function () {
        const file = fotoInput.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            alertForm("Ukuran foto maksimal 2 MB.");
            fotoInput.value = "";
            return;
        }
        $("kFotoLabel").textContent = "File dipilih: " + file.name;
        $("kFotoPreview").src = URL.createObjectURL(file);
        $("kFotoPreview").classList.add("show");
    });

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.reportValidity()) return;

        const isi = (el) => $(el).value.trim();
        const posisi = document.querySelector('input[name="kPosisi"]:checked').value;
        const tempat = posisi === "posko" ? "Dititipkan di " + isi("kLokasiPenitipan") + "." : "Masih dipegang penemu.";
        const data = new FormData();
        data.append("item_id", id);
        data.append("alasan", "Ditemukan di " + isi("kFakultas") + ", " + isi("kGedung") + " (" + isi("kArea") + ") pada " +
            isi("kTanggal") + " " + isi("kWaktu") + " WIB. " + tempat);
        data.append("ciri", isi("kKondisi"));
        data.append("wa", isi("kWa"));
        data.append("email", isi("kEmail"));
        data.append("foto", fotoInput.files[0]);

        tombolKirim.disabled = true;
        tombolKirim.textContent = "Mengirim...";
        getJson("api/claims/create.php", { method: "POST", body: data })
            .then(function (hasil) {
                if (hasil.success) {
                    window.location.href = "sukses.html?tipe=penemuan&id=" + encodeURIComponent(id);
                } else {
                    alertForm(hasil.message || "Laporan penemuan gagal dikirim.");
                }
            })
            .catch(function () { alertForm("Gagal terhubung ke server. Coba lagi."); })
            .finally(function () {
                tombolKirim.disabled = false;
                tombolKirim.textContent = "Laporkan Penemuan";
            });
    });
})();
