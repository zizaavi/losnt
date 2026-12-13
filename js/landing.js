// LANDING.JS : khusus index.html & landing.html (cek sesi server lewat api/auth/me.php + modal "Masuk ke Akun Losn't")

(function () {
    let cachedUser = null;
    let authChecked = false;

    function getInitials(name) {
        const cleaned = String(name || "").trim();
        if (!cleaned) return "?";
        return cleaned
            .split(/\s+/)
            .slice(0, 2)
            .map((p) => (p[0] ? p[0].toUpperCase() : ""))
            .join("") || "?";
    }

    async function cekSesiServer() {
        try {
            const res = await fetch("api/auth/me.php", {
                method: "GET",
                credentials: "same-origin",
                cache: "no-store",
                headers: { Accept: "application/json" }
            });
            if (!res.ok) {
                cachedUser = null;
                authChecked = true;
                return null;
            }
            const data = await res.json();
            cachedUser = data && data.success && data.user ? data.user : null;
            authChecked = true;
            return cachedUser;
        } catch (err) {
            cachedUser = null;
            authChecked = true;
            return null;
        }
    }

    // ---------- POPUP "MASUK KE AKUN" ----------
    function openAuthPromptModal(kembali) {
        kembali = kembali || "jelajah-barang.html";

        let dialog = document.getElementById("globalAuthPrompt");
        if (!dialog) {
            dialog = document.createElement("dialog");
            dialog.id = "globalAuthPrompt";
            dialog.className = "losnt-modal auth-prompt";
            dialog.setAttribute("aria-labelledby", "authPromptJudul");
            dialog.innerHTML = `
                <div class="auth-prompt-ico" aria-hidden="true">🔐</div>
                <h3 id="authPromptJudul">Masuk ke Akun Losn't</h3>
                <p>Silakan <strong>Login</strong> atau <strong>Register</strong> terlebih dahulu untuk mencari barang, melihat Profil, dan Riwayat Laporanku.</p>
                <div class="auth-prompt-actions">
                    <a id="authPromptLogin" href="login.html" class="btn btn-ink btn-full">Login Sekarang →</a>
                    <a id="authPromptRegister" href="register.html" class="btn btn-light btn-full">Daftar Akun Baru (Register)</a>
                </div>
                <button type="button" id="closeAuthPrompt" class="auth-prompt-close">Nanti saja</button>
            `;
            document.body.appendChild(dialog);
            dialog.querySelector("#closeAuthPrompt").addEventListener("click", () => dialog.close());
            dialog.addEventListener("click", (e) => {
                if (e.target === dialog) dialog.close();
            });
        }

        const tujuan = "?redirect=" + encodeURIComponent(kembali);
        dialog.querySelector("#authPromptLogin").href = "login.html" + tujuan;
        dialog.querySelector("#authPromptRegister").href = "register.html" + tujuan;

        if (typeof dialog.showModal === "function") {
            dialog.showModal();
        } else {
            window.location.href = "login.html" + tujuan;
        }
    }

    // Sinkronkan halaman jika user sudah login: tombol Masuk jadi Beranda, tombol Daftar disembunyikan
    cekSesiServer().then((user) => {
        if (!user) return;
        document.querySelectorAll("[data-guest-only]").forEach((el) => {
            el.hidden = true;
        });
        // elemen khusus pengguna yang sudah login (mis. tombol "Buka Beranda" di kartu ajakan bawah)
        document.querySelectorAll("[data-user-only]").forEach((el) => {
            el.hidden = false;
        });
        document.querySelectorAll("[data-user-avatar]").forEach((el) => {
            // foto profil kalau ada, kalau tidak inisial nama
            el.textContent = "";
            if (user.avatar) {
                const img = document.createElement("img");
                img.src = user.avatar;
                img.alt = "";
                el.appendChild(img);
            } else {
                el.textContent = getInitials(user.name);
            }
            el.title = user.name + " • Profil & Laporanku";
            el.setAttribute("aria-label", "Profil " + user.name);
            el.hidden = false;
        });
    });

    // Jika belum login, klik avatar atau link ke halaman dalam di landing page memunculkan modal
    document.addEventListener("click", async (e) => {
        const link = e.target.closest('a[href="beranda.html"], a[href="jelajah-barang.html"], a[href="profil-riwayat-laporanku.html"]');
        if (!link) return;
        const user = authChecked ? cachedUser : await cekSesiServer();
        if (!user) {
            e.preventDefault();
            openAuthPromptModal(link.getAttribute("href"));
        }
    });

    // ---------- PENCARIAN ----------
    const searchForm = document.getElementById("searchForm");
    if (searchForm) {
        searchForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const kata = e.currentTarget.querySelector("input[type=search]").value.trim();
            const tujuan = "jelajah-barang.html" + (kata ? "?q=" + encodeURIComponent(kata) : "");

            const user = authChecked ? cachedUser : await cekSesiServer();
            if (user) {
                window.location.href = tujuan;
            } else {
                openAuthPromptModal(tujuan);
            }
        });
    }

  // MENU AKTIF: sorot tautan navbar sesuai bagian yang sedang terlihat,
    // dan geser pil biru (.nav-pill dari main.js) ke menu itu
    const nav = document.querySelector(".nav");
    const tautanNav = document.querySelectorAll('.nav a[href^="#"]');
    if (nav && tautanNav.length && "IntersectionObserver" in window) {
        const pil = nav.querySelector(".nav-pill");

        function setAktif(link) {
            tautanNav.forEach((a) => a.classList.toggle("active", a === link));
            if (!pil) return;
            if (link) {
                pil.style.left = link.offsetLeft + "px";
                pil.style.width = link.offsetWidth + "px";
                pil.style.opacity = "1";
            } else {
                pil.style.opacity = "0"; // di bagian atas (hero) tidak ada menu aktif
            }
        }

        const bagian = [];
        tautanNav.forEach((a) => {
            const el = document.querySelector(a.getAttribute("href"));
            if (el) bagian.push(el);
        });

        const pengamat = new IntersectionObserver((daftar) => {
            daftar.forEach((entri) => {
                const link = document.querySelector('.nav a[href="#' + entri.target.id + '"]');
                if (entri.isIntersecting) {
                    setAktif(link);
                } else if (link && link.classList.contains("active")) {
                    setAktif(null);
                }
            });
        }, { rootMargin: "-40% 0px -55% 0px" });
        bagian.forEach((el) => pengamat.observe(el));

        // setelah kursor keluar dari menu, pil kembali ke menu yang aktif
        nav.addEventListener("mouseleave", () => {
            setAktif(nav.querySelector("a.active"));
        });
    }

    // CAROUSEL: sorot kartu yang paling dekat dengan tengah
    const track = document.querySelector(".track");
    if (track) {
        const slides = track.querySelectorAll(".slide");

        function sorotTengah() {
            const tengah = track.getBoundingClientRect().left + track.clientWidth / 2;
            let terdekat = null;
            let jarakMin = Infinity;
            slides.forEach((s) => {
                const r = s.getBoundingClientRect();
                const jarak = Math.abs(r.left + r.width / 2 - tengah);
                if (jarak < jarakMin) { jarakMin = jarak; terdekat = s; }
            });
            slides.forEach((s) => s.classList.toggle("is-center", s === terdekat));
        }

        track.addEventListener("scroll", sorotTengah, { passive: true });
        window.addEventListener("resize", sorotTengah);
        sorotTengah();
    }
})();
