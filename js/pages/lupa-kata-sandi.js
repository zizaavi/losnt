// LUPA-KATA-SANDI.JS : menyusun pesan WhatsApp ke admin untuk reset kata sandi
// (reset otomatis lewat email butuh server email, yang belum tersedia di XAMPP lokal)
(function () {
    const form = document.getElementById("formLupa");
    const WA_ADMIN = "6289682256314";

    // isi email otomatis kalau datang dari halaman login yang sudah diisi
    const email = new URLSearchParams(window.location.search).get("email");
    if (email) document.getElementById("lupaEmail").value = email;

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.reportValidity()) return;
        const pesan = "Halo admin Losn't, saya lupa kata sandi akun saya.\n" +
            "Email: " + document.getElementById("lupaEmail").value.trim() + "\n" +
            "No. WhatsApp: " + document.getElementById("lupaWa").value.trim() + "\n" +
            "Mohon bantuan reset kata sandi. Terima kasih.";
        window.open("https://wa.me/" + WA_ADMIN + "?text=" + encodeURIComponent(pesan), "_blank", "noopener");
    });
})();
