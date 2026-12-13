// CEK-PROFIL.JS : dipasang di halaman lapor dan klaim.
// Kalau NIM, No. WA, atau Area Kampus belum diisi, arahkan ke Edit Profil lalu kembali ke halaman ini setelah disimpan.
fetch("api/items/status_profil.php", { cache: "no-store", credentials: "same-origin" })
    .then(function (response) {
        return response.json();
    })
    .then(function (hasil) {
        if (hasil && hasil.lengkap === false) {
            const sini = (window.location.pathname.split("/").pop() || "beranda.html") + window.location.search;
            window.location.replace("edit-profil.html?lengkapi=1&kembali=" + encodeURIComponent(sini));
        }
    })
    .catch(function () {});
