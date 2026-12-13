// AUTH-GUARD.JS : Penjaga halaman sisi frontend (cek sesi ke api/auth/me.php) & sinkronisasi inisial avatar navbar

(function () {
    // Sembunyikan konten sampai sesi terverifikasi agar tidak terjadi flicker halaman terproteksi
    document.documentElement.style.visibility = "hidden";

    let userPromise = null;

    function getInitials(name) {
        const cleaned = String(name || "").trim();
        if (!cleaned) return "?";
        const parts = cleaned.split(/\s+/).slice(0, 2);
        return parts.map((p) => (p[0] ? p[0].toUpperCase() : "")).join("") || "?";
    }

    function getCurrentRelativeTarget() {
        const file = window.location.pathname.split("/").pop() || "beranda.html";
        const qs = window.location.search || "";
        return file + qs;
    }

    function redirectToLogin() {
        try {
            localStorage.removeItem("LOSNT_AUTH_SESSION");
            localStorage.removeItem("LOSNT_USER_PROFILE");
        } catch (e) {}
        const target = getCurrentRelativeTarget();
        window.location.replace("login.html?redirect=" + encodeURIComponent(target));
    }

    // Isi elemen avatar: foto profil (avatar siap pakai / foto unggahan) kalau ada, kalau tidak inisial nama
    function pasangAvatar(el, user) {
        if (!el || !user) return;
        el.textContent = "";
        if (user.avatar) {
            const img = document.createElement("img");
            img.src = user.avatar;
            img.alt = "";
            el.appendChild(img);
            el.classList.add("has-photo");
        } else {
            el.textContent = getInitials(user.name);
            el.classList.remove("has-photo");
        }
    }

    function updateNavbarAvatar(user) {
        if (!user || !user.name) return;
        document.querySelectorAll(".navbar .avatar").forEach((el) => {
            pasangAvatar(el, user);
            el.title = user.name + " • Profil & Laporanku";
            el.setAttribute("aria-label", "Profil " + user.name);
            if (el.tagName === "A") {
                el.href = "profil-riwayat-laporanku.html";
            }
        });
    }

    function fetchCurrentUser(forceRefresh) {
        if (userPromise && !forceRefresh) return userPromise;

        userPromise = fetch("api/auth/me.php", {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
            headers: { Accept: "application/json" }
        })
            .then(async (res) => {
                if (!res.ok) {
                    throw new Error("UNAUTHENTICATED");
                }
                const data = await res.json();
                if (!data || !data.success || !data.user) {
                    throw new Error("UNAUTHENTICATED");
                }
                window.LOSNT_USER = data.user;
                return data.user;
            });

        return userPromise;
    }

    function verifySession() {
        fetchCurrentUser(true)
            .then((user) => {
                document.documentElement.style.visibility = "";
                if (document.readyState === "loading") {
                    document.addEventListener("DOMContentLoaded", () => updateNavbarAvatar(user), { once: true });
                } else {
                    updateNavbarAvatar(user);
                }
            })
            .catch(() => {
                redirectToLogin();
            });
    }

    window.LosntAuthGuard = {
        getInitials,
        pasangAvatar,
        fetchCurrentUser,
        updateNavbarAvatar,
        redirectToLogin
    };

    verifySession();

    // Cek ulang jika user kembali memakai tombol Back browser (bfcache) setelah logout
    window.addEventListener("pageshow", (e) => {
        if (e.persisted) {
            document.documentElement.style.visibility = "hidden";
            verifySession();
        }
    });
})();
