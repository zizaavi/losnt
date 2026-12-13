// PROFIL.JS : halaman Profil & Laporanku dan halaman Edit Profil
// Data akun   : api/auth/me.php, api/auth/update_profile.php, api/auth/update_avatar.php, api/auth/logout.php
// Laporanku   : api/items/mine.php, api/items/delete.php
// Pengajuan   : api/claims/list.php (masuk = untuk laporanku, keluar = yang kubuat)

(function () {
    const { esc, getJson, toast } = window.LosntUtil;
    const $ = (id) => document.getElementById(id);

    function inisial(nama) {
        return window.LosntAuthGuard ? window.LosntAuthGuard.getInitials(nama) : String(nama || "?").charAt(0).toUpperCase();
    }

    // foto profil (avatar siap pakai / foto unggahan) atau inisial nama
    function tampilAvatar(el, user) {
        if (window.LosntAuthGuard && window.LosntAuthGuard.pasangAvatar) window.LosntAuthGuard.pasangAvatar(el, user);
        else el.textContent = inisial(user.name);
    }

    function atauKosong(nilai) {
        const s = nilai === null || nilai === undefined ? "" : String(nilai).trim();
        return s !== "" ? s : "Belum diisi";
    }

    function ambilUser() {
        if (window.LosntAuthGuard) return window.LosntAuthGuard.fetchCurrentUser();
        return getJson("api/auth/me.php").then(function (d) {
            if (!d || !d.success) throw new Error("UNAUTHENTICATED");
            return d.user;
        });
    }

    function keLogin() {
        if (window.LosntAuthGuard) window.LosntAuthGuard.redirectToLogin();
        else window.location.replace("login.html");
    }

    function profilLengkap(u) {
        return !!(u && u.phone && u.campus_area);
    }

    // =====================================================================
    // 1. HALAMAN PROFIL & LAPORANKU
    // =====================================================================
    const headingProfil = $("heading-profil");
    if (headingProfil) {
        ambilUser()
            .then(function (user) {
                headingProfil.textContent = user.name;
                tampilAvatar($("profileAvatar"), user);
                $("profileEmail").textContent = atauKosong(user.email);
                $("profileWa").textContent = atauKosong(user.phone);
                $("profileKampus").textContent = atauKosong(user.campus_area);

                // dulu tertulis "Mahasiswa Terverifikasi" padahal NIM belum pernah diverifikasi
                const badge = $("profileBadge");
                const lengkap = profilLengkap(user);
                badge.textContent = lengkap ? "✓ Profil lengkap" : "Profil belum lengkap";
                badge.className = "badge-pill " + (lengkap ? "badge-found" : "badge-wait");
            })
            .catch(keLogin);

        const params = new URLSearchParams(window.location.search);
        if (params.get("updated") === "1") toast("Perubahan profil berhasil disimpan!");
        if (params.get("edited") === "1") toast("Perubahan laporan berhasil disimpan!");

        // ---------- logout ----------
        $("logoutBtn").addEventListener("click", function (e) {
            e.preventDefault();
            fetch("api/auth/logout.php", { method: "POST", credentials: "same-origin", headers: { Accept: "application/json" } })
                .catch(function () {})
                .finally(function () {
                    try {
                        localStorage.removeItem("LOSNT_AUTH_SESSION");
                        localStorage.removeItem("LOSNT_USER_PROFILE");
                    } catch (err) {}
                    window.location.replace("login.html");
                });
        });

        // ---------- tab ----------
        const tabs = document.querySelectorAll(".pf-tab");
        function pilihTab(tab) {
            tabs.forEach(function (t) {
                const aktif = t === tab;
                t.classList.toggle("is-active", aktif);
                t.setAttribute("aria-selected", aktif ? "true" : "false");
                $(t.dataset.panel).hidden = !aktif;
            });
        }
        tabs.forEach(function (t) {
            t.addEventListener("click", function () {
                pilihTab(t);
                history.replaceState(null, "", "#" + t.id.replace("tab-", ""));
            });
        });
        const dariHash = $("tab-" + window.location.hash.replace("#", ""));
        if (dariHash) pilihTab(dariHash);

        // ---------- kartu ----------
        function kelasStatusBarang(rep) {
            if (rep.status === "diklaim") return "chip-status is-done";
            if (rep.shortPosition === "Menunggu Verifikasi") return "chip-status";
            return "chip-status is-ok";
        }

        function gambar(src, alt) {
            return src
                ? '<img src="' + esc(src) + '" alt="' + esc(alt) + '" loading="lazy">'
                : '<span class="pf-item-ph pf-i-box" aria-hidden="true"></span>';
        }

        function kartuLaporan(rep, klaimTerbaru) {
            const hilang = rep.jenis === "hilang";
            const terkunci = rep.status === "diklaim" || rep.klaim_menunggu > 0;
            const halamanEdit = (hilang ? "form-lapor-kehilangan.html" : "form-lapor-temuan.html") + "?edit=" + encodeURIComponent(rep.id);
            const tombolEdit = terkunci
                ? '<span class="btn btn-light btn-sm is-disabled" title="' + (rep.status === "diklaim" ? "Laporan sudah selesai" : "Putuskan pengajuan yang masuk dulu") + '">Edit</span>'
                : '<a href="' + halamanEdit + '" class="btn btn-light btn-sm">Edit</a>';
            const tombolPengajuan = klaimTerbaru
                ? '<a href="verifikasi-klaim.html?no=' + encodeURIComponent(klaimTerbaru.no) + '" class="btn ' + (klaimTerbaru.status === "menunggu verifikasi" ? "btn-dark" : "btn-light") + ' btn-sm">' +
                  (klaimTerbaru.status === "menunggu verifikasi" ? "Verifikasi" : "Pengajuan") + "</a>"
                : "";

            return '<article class="pf-item">' +
                '<div class="pf-item-img">' + gambar(rep.image, rep.title) +
                    '<mark class="badge-pill ' + (hilang ? "badge-lost" : "badge-found") + '">' + (hilang ? "Laporan Hilang" : "Laporan Temuan") + "</mark>" +
                "</div>" +
                '<div class="pf-item-body">' +
                    '<div class="pf-item-top"><h3><a href="detail-barang.html?id=' + encodeURIComponent(rep.id) + '">' + esc(rep.title) + "</a></h3>" +
                    '<mark class="' + kelasStatusBarang(rep) + '">' + esc(rep.currentStatus) + "</mark></div>" +
                    '<p class="item-card-meta">#' + esc(rep.id) + " • " + esc(rep.location) + " • " + esc(rep.time) + "</p>" +
                    '<div class="pf-item-btns">' + tombolEdit +
                        '<button type="button" class="btn btn-danger btn-sm" data-delete-target="' + esc(rep.id) + '">Hapus</button>' +
                        tombolPengajuan +
                    "</div>" +
                "</div>" +
            "</article>";
        }

        function chip(k) {
            if (k.waktu_ambil) return '<mark class="chip-status is-done">sudah diambil</mark>';
            const kelas = k.status === "disetujui" ? " is-ok" : k.status === "ditolak" ? " is-no" : "";
            return '<mark class="chip-status' + kelas + '">' + esc(k.status) + "</mark>";
        }

        function kartuPengajuan(k, masuk) {
            const penemuan = k.jenis === "penemuan";
            const menunggu = k.status === "menunggu verifikasi";
            let info = "";
            let tombol = "";

            if (masuk) {
                info = '<p class="pf-item-info"><b>Dari:</b> ' + esc(k.nama) + "</p>" +
                       '<p class="pf-item-info"><b>' + (penemuan ? "Keterangan" : "Alasan") + ":</b> " + esc(k.alasan) + "</p>";
                tombol = '<a href="verifikasi-klaim.html?no=' + encodeURIComponent(k.no) + '" class="btn ' + (menunggu ? "btn-dark" : "btn-light") + ' btn-sm">' +
                         (menunggu ? "Verifikasi" : "Lihat Detail") + "</a>";
                if (k.status === "disetujui" && !k.waktu_ambil) {
                    tombol += '<a href="verifikasi-pengambilan.html?no=' + encodeURIComponent(k.no) + '" class="btn btn-ink btn-sm">Serah Terima</a>';
                }
            } else {
                info = '<p class="pf-item-info">Kode barang: #' + esc(k.item_id) + "</p>";
                if (k.status === "ditolak" && k.catatan) {
                    info += '<p class="pf-item-info is-no"><b>Alasan ditolak:</b> ' + esc(k.catatan) + "</p>";
                }
                tombol = '<a href="progres-klaim.html?id=' + encodeURIComponent(k.item_id) + '" class="btn btn-light btn-sm">Lihat Progres</a>';
            }

            return '<article class="pf-item">' +
                '<div class="pf-item-img">' + gambar(k.image, k.title) +
                    '<mark class="badge-pill ' + (penemuan ? "badge-lost" : "badge-found") + '">' + (penemuan ? "Konfirmasi Penemuan" : "Klaim Kepemilikan") + "</mark>" +
                "</div>" +
                '<div class="pf-item-body">' +
                    '<div class="pf-item-top"><h3>' + esc(k.title) + "</h3>" + chip(k) + "</div>" +
                    info +
                    '<div class="pf-item-btns">' + tombol + "</div>" +
                "</div>" +
            "</article>";
        }

        // ---------- muat semua data ----------
        function muat() {
            Promise.all([getJson("api/items/mine.php"), getJson("api/claims/list.php")])
                .then(function (hasil) {
                    const laporan = Array.isArray(hasil[0]) ? hasil[0] : [];
                    const klaim = hasil[1] && hasil[1].success ? hasil[1] : { masuk: [], keluar: [] };

                    // pengajuan terbaru untuk tiap laporanku
                    const terbaru = {};
                    klaim.masuk.forEach(function (k) {
                        if (!terbaru[k.item_id] || Number(k.no) > Number(terbaru[k.item_id].no)) terbaru[k.item_id] = k;
                    });

                    const tambah = '<a href="hub-pilihan-laporan.html" class="pf-add"><span class="pf-add-plus" aria-hidden="true">+</span>' +
                        "<strong>Laporkan Barang Lainnya</strong><span>Kehilangan atau menemukan sesuatu di sekitar kampus? Buat laporan baru sekarang.</span></a>";
                    $("myReportsContainer").innerHTML = laporan.map((r) => kartuLaporan(r, terbaru[r.id])).join("") + tambah;

                    const kosong = function (teks) { return '<p class="state-msg grid-full">' + teks + "</p>"; };
                    $("klaimMasuk").innerHTML = klaim.masuk.map((k) => kartuPengajuan(k, true)).join("") ||
                        kosong("Belum ada pengajuan untuk laporanmu.");
                    $("klaimSaya").innerHTML = klaim.keluar.map((k) => kartuPengajuan(k, false)).join("") ||
                        kosong('Kamu belum pernah mengajukan klaim. <a href="jelajah-barang.html">Jelajahi barang</a>');

                    $("report-count").textContent = laporan.length;
                    $("count-masuk").textContent = klaim.masuk.length;
                    $("count-saya").textContent = klaim.keluar.length;
                    $("statTotal").textContent = laporan.length;
                    $("statKembali").textContent = laporan.filter((r) => r.status === "diklaim").length;
                    $("statVerif").textContent = klaim.masuk.filter((k) => k.status === "menunggu verifikasi").length;
                })
                .catch(function () {
                    $("myReportsContainer").innerHTML = '<p class="state-msg grid-full">Gagal memuat laporan. Pastikan Apache dan MySQL di XAMPP menyala.</p>';
                });
        }
        muat();

        // ---------- hapus laporan ----------
        const dialog = $("deleteReportDialog");
        let targetId = null;
        document.addEventListener("click", function (e) {
            const tombol = e.target.closest("[data-delete-target]");
            if (!tombol) return;
            targetId = tombol.getAttribute("data-delete-target");
            dialog.showModal();
        });
        $("btnCancelDelete").addEventListener("click", () => dialog.close());
        $("btnConfirmDelete").addEventListener("click", function () {
            const btn = this;
            const data = new FormData();
            data.append("id", targetId);
            btn.disabled = true;
            getJson("api/items/delete.php", { method: "POST", body: data })
                .then(function (hasil) {
                    toast(hasil.message || (hasil.success ? "Laporan dihapus." : "Laporan gagal dihapus."));
                    if (hasil.success) muat();
                })
                .catch(() => toast("Gagal terhubung ke server."))
                .finally(function () {
                    btn.disabled = false;
                    dialog.close();
                });
        });
    }

    // =====================================================================
    // 2. HALAMAN EDIT PROFIL
    // =====================================================================
    const editForm = $("editProfileForm");
    if (editForm) {
        const saveBtn = $("saveProfileBtn");
        const kolom = ["input-name", "input-email", "input-wa", "input-kampus"].map($);

        function alertForm(pesan) {
            const el = $("editProfileAlert");
            el.textContent = pesan;
            el.className = "alert-box is-error";
            el.hidden = false;
        }

        // kelengkapan: 6 kolom, masing-masing sekitar 17%
        function hitungProgres() {
            const isi = kolom.filter((el) => el.value.trim() !== "").length;
            const persen = Math.round((isi / kolom.length) * 100);
            $("progressPct").textContent = persen + "%";
            $("progressFill").style.width = persen + "%";
            $("progressBar").setAttribute("aria-valuenow", persen);
            const wajibOk = ["input-wa", "input-kampus"].every((id) => $(id).value.trim() !== "");
            $("progressHint").textContent = persen === 100 ? "Profil lengkap!" : wajibOk ? "Data wajib sudah lengkap" : "WhatsApp dan Area Kampus wajib diisi";
        }
        kolom.forEach(function (el) {
            el.addEventListener("input", hitungProgres);
            el.addEventListener("change", hitungProgres);
        });

        ambilUser()
            .then(function (user) {
                $("input-name").value = user.name || "";
                tampilAvatar($("editAvatar"), user);
                tandaiPilihan(user);
                $("editNama").textContent = user.name || "";
                $("input-wa").value = user.phone || "";
                $("input-email").value = user.email || "";
                window.LosntLokasi.pilih($("input-kampus"), user.campus_area || "");
                hitungProgres();

                if (new URLSearchParams(window.location.search).get("lengkapi") === "1") {
                    const el = $("editProfileAlert");
                    el.textContent = "Lengkapi No. WhatsApp dan Area Kampus dulu supaya kamu bisa melapor atau mengklaim barang.";
                    el.className = "alert-box is-info";
                    el.hidden = false;
                }
            })
            .catch(keLogin);

        // ---------- foto profil: avatar siap pakai, foto sendiri, atau inisial ----------
        // Langsung tersimpan saat dipilih (tidak menunggu tombol Simpan Perubahan).
        const opsiAvatar = document.querySelectorAll(".pf-avatar-opsi");

        function tandaiPilihan(user) {
            opsiAvatar.forEach(function (btn) {
                const dipilih = user.avatar === "img/avatar/avatar-" + btn.dataset.pilihan + ".svg";
                btn.setAttribute("aria-pressed", dipilih ? "true" : "false");
            });
            $("hapusAvatar").disabled = !user.avatar;
        }

        function kirimAvatar(data) {
            return getJson("api/auth/update_avatar.php", { method: "POST", body: data })
                .then(function (hasil) {
                    toast(hasil.message || (hasil.success ? "Tersimpan." : "Foto profil gagal disimpan."));
                    if (!hasil.success) return;
                    tampilAvatar($("editAvatar"), hasil.user);
                    tandaiPilihan(hasil.user);
                    if (window.LosntAuthGuard) window.LosntAuthGuard.updateNavbarAvatar(hasil.user);
                })
                .catch(function () {
                    toast("Gagal terhubung ke server.");
                });
        }

        opsiAvatar.forEach(function (btn) {
            btn.addEventListener("click", function () {
                const data = new FormData();
                data.append("pilihan", btn.dataset.pilihan);
                kirimAvatar(data);
            });
        });

        $("inputAvatar").addEventListener("change", function () {
            const file = this.files[0];
            this.value = ""; // supaya file yang sama bisa dipilih lagi
            if (!file) return;
            if (file.type !== "image/jpeg" && file.type !== "image/png") {
                toast("Foto harus berformat JPG atau PNG.");
                return;
            }
            if (file.size > 2 * 1024 * 1024) {
                toast("Ukuran foto maksimal 2 MB.");
                return;
            }
            const data = new FormData();
            data.append("foto", file);
            kirimAvatar(data);
        });

        $("hapusAvatar").addEventListener("click", function () {
            const data = new FormData();
            data.append("hapus", "1");
            kirimAvatar(data);
        });

        editForm.addEventListener("submit", function (e) {
            e.preventDefault();
            $("editProfileAlert").hidden = true;
            if (!editForm.reportValidity()) return;

            const payload = {
                name: $("input-name").value.trim(),
                phone: $("input-wa").value.trim(),
                campus_area: $("input-kampus").value.trim()
            };

            const teksAsli = saveBtn.textContent;
            saveBtn.disabled = true;
            saveBtn.textContent = "Menyimpan...";
            getJson("api/auth/update_profile.php", {
                method: "POST",
                headers: { "Content-Type": "application/json", Accept: "application/json" },
                body: JSON.stringify(payload)
            })
                .then(function (data) {
                    if (!data || !data.success) {
                        alertForm((data && data.message) || "Gagal menyimpan perubahan profil.");
                        return;
                    }
                    // kembali ke halaman asal kalau datang dari form lapor/klaim
                    const kembali = new URLSearchParams(window.location.search).get("kembali");
                    window.location.href = kembali && /^[a-z0-9-]+\.html(\?[a-z0-9=&%_.+-]*)?$/i.test(kembali)
                        ? kembali
                        : "profil-riwayat-laporanku.html?updated=1";
                })
                .catch(function () {
                    alertForm("Gagal terhubung ke server. Pastikan XAMPP aktif.");
                })
                .finally(function () {
                    saveBtn.disabled = false;
                    saveBtn.textContent = teksAsli;
                });
        });
    }
})();
