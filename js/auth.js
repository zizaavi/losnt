// AUTH.JS : Menghubungkan halaman login.html & register.html ke API PHP (api/auth/login.php & api/auth/register.php)

// LIHAT / SEMBUNYIKAN KATA SANDI
document.querySelectorAll(".toggle-pass").forEach((btn) => {
    btn.addEventListener("click", () => {
        const input = btn.parentElement.querySelector("input");
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.classList.toggle("on", show);
        btn.setAttribute("aria-label", show ? "Sembunyikan kata sandi" : "Lihat kata sandi");
    });
});

(function () {
    const form = document.getElementById("authForm");
    if (!form) return;

    const alertBox = document.getElementById("authAlert");
    const submitBtn = form.querySelector('button[type="submit"]');
    const isRegister = Boolean(form.querySelector("#confirm"));
    const params = new URLSearchParams(window.location.search);

    function showAlert(message, type) {
        if (!alertBox) {
            alert(message);
            return;
        }
        alertBox.textContent = message;
        alertBox.className = "auth-alert " + (type === "success" ? "is-success" : "is-error");
        alertBox.hidden = false;
    }

    function clearAlert() {
        if (alertBox) {
            alertBox.hidden = true;
            alertBox.textContent = "";
        }
    }

    function getSafeRedirect() {
        const kembali = params.get("redirect");
        if (kembali && /^[a-z0-9-]+\.html(\?[a-z0-9=&%_.+-]*)?$/i.test(kembali)) {
            return kembali;
        }
        return null;
    }

    // Sudah login? Tidak perlu melihat halaman login/register lagi, langsung ke tujuan
    fetch("api/auth/me.php", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } })
        .then(function (res) { return res.ok ? res.json() : null; })
        .then(function (data) {
            if (data && data.success && data.user) {
                window.location.replace(getSafeRedirect() || "beranda.html");
            }
        })
        .catch(function () {});

    // Jika datang dari index.html#daftar, isi nama & email otomatis
    if (isRegister) {
        const namaInput = form.querySelector("#nama");
        const emailInput = form.querySelector("#email");
        if (namaInput && params.get("name")) namaInput.value = params.get("name");
        if (emailInput && params.get("email")) emailInput.value = params.get("email");
    } else if (params.get("registered") === "1") {
        showAlert("Registrasi berhasil! Silakan masuk menggunakan email dan kata sandi kamu.", "success");
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        clearAlert();

        const emailInput = form.querySelector("#email");
        const passInput = form.querySelector("#password");
        const nameInput = form.querySelector("#nama");
        const confirmInput = form.querySelector("#confirm");
        const phoneInput = form.querySelector("#phone");
        const areaInput = form.querySelector("#campus_area");

        const email = emailInput ? emailInput.value.trim() : "";
        const password = passInput ? passInput.value : "";

        if (isRegister) {
            const name = nameInput ? nameInput.value.trim() : "";
            const confirmPassword = confirmInput ? confirmInput.value : "";

            if (name.length < 2) {
                showAlert("Nama lengkap minimal 2 karakter.", "error");
                if (nameInput) nameInput.focus();
                return;
            }
            const phone = phoneInput ? phoneInput.value.trim() : "";
            const digits = phone.replace(/\D+/g, "");
            if (!/^[0-9+\-\s()]{8,30}$/.test(phone) || digits.length < 8 || digits.length > 15) {
                showAlert("Nomor WhatsApp tidak valid (8-15 digit angka).", "error");
                if (phoneInput) phoneInput.focus();
                return;
            }
            if (areaInput && !areaInput.value) {
                showAlert("Pilih area kampus dulu.", "error");
                areaInput.focus();
                return;
            }
            if (password.length < 8) {
                showAlert("Kata sandi minimal 8 karakter.", "error");
                if (passInput) passInput.focus();
                return;
            }
            if (password !== confirmPassword) {
                showAlert("Kata sandi dan konfirmasinya belum sama.", "error");
                if (confirmInput) confirmInput.focus();
                return;
            }
        }

        const originalText = submitBtn ? submitBtn.textContent : "";
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = isRegister ? "Mendaftar..." : "Memproses...";
        }

        try {
            const endpoint = isRegister ? "api/auth/register.php" : "api/auth/login.php";
            const payload = isRegister
                ? {
                    name: nameInput.value.trim(),
                    email,
                    phone: phoneInput.value.trim(),
                    campus_area: areaInput.value,
                    password,
                    confirm_password: confirmInput.value
                }
                : { email, password };

            const res = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },
                credentials: "same-origin",
                body: JSON.stringify(payload)
            });

            const data = await res.json().catch(() => null);
            if (!res.ok || !data || !data.success) {
                const msg = (data && data.message) || "Terjadi kesalahan. Silakan coba lagi.";
                showAlert(msg, "error");
                return;
            }

            // Bersihkan sisa sesi/profil dummy lama di localStorage agar tidak bentrok antar akun
            try {
                localStorage.removeItem("LOSNT_AUTH_SESSION");
                localStorage.removeItem("LOSNT_USER_PROFILE");
            } catch (err) { }

            if (isRegister) {
                window.location.href = getSafeRedirect() || "beranda.html";

            } else {
                const tujuan = getSafeRedirect() || form.dataset.next || "beranda.html";
                window.location.href = tujuan;
            }
        } catch (err) {
            showAlert("Gagal terhubung ke server. Pastikan Apache & MySQL di XAMPP berjalan.", "error");
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
            }
        }
    });
})();
