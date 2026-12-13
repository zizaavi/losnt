// FORM-LAPORAN.JS : form lapor kehilangan dan form lapor temuan (satu file untuk keduanya)
// Laporan baru  : form-lapor-kehilangan.html  /  form-lapor-temuan.html          -> api/items/create.php
// Edit laporan  : form-lapor-kehilangan.html?edit=ID  /  form-lapor-temuan.html?edit=ID -> api/items/update.php
// (dulu ada file edit-laporan-*.html yang isinya kembar; sekarang cukup memakai ?edit=)
(function () {
    const { getJson, hariIni } = window.LosntUtil;
    const $ = (id) => document.getElementById(id);
    const form = document.querySelector("form[data-jenis]");
    if (!form) return;

    const jenis = form.dataset.jenis; // "hilang" atau "temuan"
    const TEMUAN = jenis === "temuan";

    // id elemen untuk tiap jenis form
    const F = TEMUAN
        ? { nama: "namaTemuan", kategori: "kategoriTemuan", fakultas: "fakultasTemuan", gedung: "gedungTemuan", area: "areaTemuan",
            lokasi: "lokasiTemuan", tanggal: "tanggalTemuan", jam: "waktuTemuan", deskripsi: "deskripsiTemuan", foto: "fotoTemuan",
            labelFoto: "labelFotoTemuan", preview: "previewTemuan", ciri: "ciriTemuan", wa: "waTemuan", email: "emailTemuan" }
        : { nama: "namaBarang", kategori: "kategoriBarang", fakultas: "fakultas", gedung: "gedung", area: "area",
            lokasi: "lokasiTerakhir", tanggal: "tanggalHilang", jam: "waktuHilang", deskripsi: "deskripsiUmum", foto: "fotoHilang",
            labelFoto: "labelFotoHilang", preview: "previewHilang", ciri: "ciriKhusus", wa: "waHilang", email: "emailHilang" };

    const editId = new URLSearchParams(window.location.search).get("edit");
    const tombolKirim = $("formKirim");
    const teksKirim = editId ? "Simpan Perubahan" : tombolKirim.textContent;
    const isiGedung = window.LosntLokasi.pasang($(F.fakultas), $(F.gedung), $(F.area));
    $(F.tanggal).max = hariIni();

    function alertForm(pesan, jenisPesan) {
        const el = $("formAlert");
        el.textContent = pesan;
        el.className = "alert-box " + (jenisPesan === "info" ? "is-info" : "is-error");
        el.hidden = false;
        if (jenisPesan !== "info") el.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    // ---------- posisi barang temuan ----------
    function aturPosisi() {
        if (!TEMUAN) return;
        const posko = document.querySelector('input[name="posisiTemuan"]:checked').value === "posko";
        $("poskoSubGrid").hidden = !posko;
        $("namaPosko").required = posko;
    }
    if (TEMUAN) {
        document.querySelectorAll('input[name="posisiTemuan"]').forEach((r) => r.addEventListener("change", aturPosisi));
        aturPosisi();
    }

    // ---------- foto ----------
    const fotoInput = $(F.foto);
    fotoInput.addEventListener("change", function () {
        const file = fotoInput.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            alertForm("Ukuran foto maksimal 2 MB.");
            fotoInput.value = "";
            return;
        }
        $(F.labelFoto).textContent = "File dipilih: " + file.name;
        $(F.preview).src = URL.createObjectURL(file);
        $(F.preview).classList.add("show");
    });

    // ---------- isi otomatis kontak dari profil (laporan baru) ----------
    if (!editId && window.LosntAuthGuard) {
        window.LosntAuthGuard.fetchCurrentUser().then(function (u) {
            if (!$(F.wa).value) $(F.wa).value = u.phone || "";
            if (!$(F.email).value) $(F.email).value = u.email || "";
        }).catch(function () {});
    }

    // ---------- mode edit ----------
    if (editId) {
        document.title = (TEMUAN ? "Edit Laporan Temuan" : "Edit Laporan Kehilangan") + " - Losn't";
        $("formJudul").textContent = TEMUAN ? "Edit Laporan Temuan" : "Edit Laporan Kehilangan";
        $("formSub").textContent = "Ubah data laporan #" + editId + ". Foto lama tetap dipakai kalau kamu tidak mengunggah foto baru.";
        $("formBack").href = "profil-riwayat-laporanku.html";
        $("formBack").textContent = "← Kembali ke Laporanku";
        $("formBatal").href = "profil-riwayat-laporanku.html";
        tombolKirim.textContent = teksKirim;
        fotoInput.required = false;
        $("fotoNote").textContent = "Opsional • JPG/PNG maks. 2 MB";
        $("fotoNote").classList.remove("is-required");

        getJson("api/items/mine.php").then(function (daftar) {
            const rep = Array.isArray(daftar) ? daftar.find((r) => r.id === editId) : null;
            if (!rep) {
                alertForm("Laporan #" + editId + " tidak ditemukan di akunmu.");
                tombolKirim.disabled = true;
                return;
            }
            if (rep.jenis !== jenis) {
                window.location.replace((rep.jenis === "temuan" ? "form-lapor-temuan.html" : "form-lapor-kehilangan.html") + "?edit=" + encodeURIComponent(editId));
                return;
            }
            if (rep.status === "diklaim" || rep.klaim_menunggu > 0) {
                alertForm(rep.status === "diklaim"
                    ? "Laporan ini sudah selesai sehingga tidak bisa diubah."
                    : "Ada pengajuan yang menunggu verifikasimu. Putuskan dulu di Laporanku sebelum mengubah laporan.");
                tombolKirim.disabled = true;
            }

            const set = (id, nilai) => { $(id).value = nilai || ""; };
            const bagian = String(rep.location || "").split(" • "); // fakultas • gedung • lokasi
            const waktu = String(rep.time || "").split(", ");        // tanggal, jam WIB

            window.LosntLokasi.pilih($(F.fakultas), bagian[0]);
            isiGedung();
            window.LosntLokasi.pilih($(F.gedung), bagian[1]);
            if (rep.area) window.LosntLokasi.pilih($(F.area), rep.area);
            set(F.nama, rep.title);
            set(F.kategori, rep.category);
            set(F.lokasi, bagian.slice(2).join(" • "));
            // tanggal lama dari data contoh bisa berbentuk "7 Des 2026"; kalau bukan YYYY-MM-DD, biarkan kosong
            set(F.tanggal, /^\d{4}-\d{2}-\d{2}$/.test(waktu[0]) ? waktu[0] : "");
            set(F.jam, (waktu[1] || "").replace(" WIB", ""));
            set(F.deskripsi, rep.description);
            set(F.ciri, rep.ciriKhusus);
            set(F.wa, rep.wa);
            set(F.email, rep.email);

            if (TEMUAN) {
                set("pertanyaanVerifikasi", rep.pertanyaan);
                const dipegang = rep.poskoDetail === "Barang masih dipegang penemu";
                document.querySelector('input[name="posisiTemuan"][value="' + (dipegang ? "pegang" : "posko") + '"]').checked = true;
                // isi posko lama utuh di kolom nama posko supaya tidak terduplikasi saat disimpan
                set("namaPosko", dipegang ? "" : rep.poskoDetail);
                set("poskoFakultas", "");
                set("poskoGedung", "");
                aturPosisi();
            }
        });
    }

    // ---------- kirim ----------
    form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.reportValidity()) return;

        const nilai = (id) => $(id).value.trim();
        const data = new FormData();
        data.append("jenis", jenis);
        data.append("title", nilai(F.nama));
        data.append("category", nilai(F.kategori));
        data.append("faculty", nilai(F.fakultas));
        data.append("gedung", nilai(F.gedung));
        data.append("area", nilai(F.area));
        data.append("lokasi", nilai(F.lokasi));
        data.append("tanggal", nilai(F.tanggal));
        data.append("jam", nilai(F.jam));
        data.append("description", nilai(F.deskripsi));
        data.append("ciri", nilai(F.ciri));
        data.append("wa", nilai(F.wa));
        data.append("email", nilai(F.email));
        if (TEMUAN) {
            data.append("pertanyaan", nilai("pertanyaanVerifikasi"));
            data.append("posisi", document.querySelector('input[name="posisiTemuan"]:checked').value);
            data.append("namaPosko", nilai("namaPosko"));
            data.append("poskoFakultas", nilai("poskoFakultas"));
            data.append("poskoGedung", nilai("poskoGedung"));
        }
        if (fotoInput.files[0]) data.append("foto", fotoInput.files[0]);
        if (editId) data.append("id", editId);

        tombolKirim.disabled = true;
        tombolKirim.textContent = "Menyimpan...";
        getJson(editId ? "api/items/update.php" : "api/items/create.php", { method: "POST", body: data })
            .then(function (hasil) {
                if (hasil.success) {
                    window.location.href = editId
                        ? "profil-riwayat-laporanku.html?edited=1"
                        : "sukses.html?tipe=" + (TEMUAN ? "laporan-temuan" : "laporan-hilang") + "&id=" + encodeURIComponent(hasil.id);
                    return;
                }
                alertForm(hasil.message || "Laporan gagal disimpan.");
                tombolKirim.disabled = false;
                tombolKirim.textContent = teksKirim;
            })
            .catch(function () {
                alertForm("Gagal terhubung ke server. Pastikan Apache dan MySQL di XAMPP menyala.");
                tombolKirim.disabled = false;
                tombolKirim.textContent = teksKirim;
            });
    });
})();
