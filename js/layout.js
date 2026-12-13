// LAYOUT.JS : navbar dan footer bersama untuk semua halaman (kecuali beranda, login, register).
//
// Cara pakai di HTML (letakkan <script src="js/layout.js"> SEBELUM js/main.js):
//   <body data-nav="jelajah">            menu yang menyala: beranda | jelajah | laporanku | (kosong)
//   <div data-layout="navbar"></div>     diganti navbar
//   <div data-layout="footer"></div>     diganti footer (3 kolom, sama persis dengan beranda)
//   <body data-layout-variant="publik">  untuk halaman yang bisa dibuka tanpa login
//
// Isi navbar dan footer cukup diubah di file ini, semua halaman ikut berubah.

(function () {
    const MENU = [
        { kunci: "beranda", teks: "Beranda", href: "beranda.html" },
        { kunci: "jelajah", teks: "Jelajahi Barang", href: "jelajah-barang.html" },
        { kunci: "laporanku", teks: "Laporanku", href: "profil-riwayat-laporanku.html" }
    ];

    const MENU_PUBLIK = [
        { kunci: "beranda", teks: "Beranda", href: "index.html" },
        { kunci: "cara-kerja", teks: "Cara Kerja", href: "index.html#cara-kerja" },
        { kunci: "posko", teks: "Posko", href: "index.html#posko" }
    ];

    const body = document.body;
    const aktif = body.dataset.nav || "";
    const publik = body.dataset.layoutVariant === "publik";

    function navbar() {
        const daftar = publik ? MENU_PUBLIK : MENU;
        const tautan = daftar
            .map(function (m) {
                const nyala = m.kunci === aktif;
                return '<a href="' + m.href + '"' +
                    (nyala ? ' class="active" aria-current="page"' : "") + ">" + m.teks + "</a>";
            })
            .join("\n            ");

        const kanan = publik
            ? '<a href="login.html" class="btn btn-dark btn-sm">Masuk</a>'
            : '<a href="profil-riwayat-laporanku.html" class="avatar" aria-label="Profil dan laporanku" title="Profil dan laporanku"><span aria-hidden="true">👤</span></a>';

        return '' +
            '<header class="navbar">\n' +
            '        <a href="' + (publik ? "index.html" : "beranda.html") + '" class="brand"><img src="img/logom.png" alt="Losn\'t"></a>\n' +
            '        <button type="button" class="menu-toggle" aria-label="Buka menu" aria-expanded="false" aria-controls="menu">☰</button>\n' +
            '        <nav class="nav" id="menu" aria-label="Menu utama">\n            ' + tautan + "\n        </nav>\n" +
            '        <div class="nav-right">\n            ' + kanan + "\n        </div>\n" +
            "    </header>";
    }

    function footer() {
        return '' +
            '<footer class="footer">\n' +
            '        <div class="footer-top container">\n' +
            '            <div class="footer-col">\n' +
            '                <img src="img/logom.png" alt="Losn\'t" class="footer-logo">\n' +
            "                <p>Platform kampus untuk membantu barang hilang menemukan jalan pulang.</p>\n" +
            "                <h3>Hubungi Kami</h3>\n" +
            "                <address>\n" +
            '                    <p><span aria-hidden="true">📞</span> <a href="https://wa.me/6289682256314">(+62) 896-8225-6314</a></p>\n' +
            '                    <p><span aria-hidden="true">✉️</span> <a href="https://line.me/R/ti/p/@319wpvoi?oat_content=url&amp;ts=03141202">line admin</a></p>\n' +
            "                </address>\n" +
            "            </div>\n" +
            '            <nav class="footer-col" aria-label="Menu footer">\n' +
            "                <h3>Menu</h3>\n" +
            '                <a href="beranda.html">Beranda</a>\n' +
            '                <a href="jelajah-barang.html">Jelajahi Barang</a>\n' +
            '                <a href="profil-riwayat-laporanku.html">Laporanku</a>\n' +
            "            </nav>\n" +
            '            <nav class="footer-col" aria-label="Bantuan">\n' +
            "                <h3>Bantuan</h3>\n" +
            '                <a href="index.html#cara-kerja">Cara Kerja</a>\n' +
            '                <a href="kebijakan-privasi.html">Kebijakan Privasi</a>\n' +
            '                <a href="syarat-layanan.html">Syarat Layanan</a>\n' +
            "            </nav>\n" +
            "        </div>\n" +
            '        <div class="footer-bottom container">\n' +
            '            <nav class="footer-social" aria-label="Media sosial">\n' +
            '                <a href="https://www.instagram.com/upnveteranjakarta/" aria-label="Instagram">IG</a>\n' +
            '                <a href="https://wa.me/6289682256314" aria-label="WhatsApp">WA</a>\n' +
            "            </nav>\n" +
            "            <p><small>© 2026 Losn't (Lost Not). Platform Barang Hilang &amp; Temuan Kampus UPNVJ.</small></p>\n" +
            "        </div>\n" +
            "    </footer>";
    }

    document.querySelectorAll('[data-layout="navbar"]').forEach(function (el) {
        el.outerHTML = navbar();
    });
    document.querySelectorAll('[data-layout="footer"]').forEach(function (el) {
        el.outerHTML = footer();
    });

    // tombol menu mobile: perbarui aria-expanded (buka/tutupnya diatur main.js)
    const toggle = document.querySelector(".menu-toggle");
    const menu = document.getElementById("menu");
    if (toggle && menu) {
        toggle.addEventListener("click", function () {
            // main.js mengubah class .open lebih dulu atau sesudahnya; baca setelah event selesai
            setTimeout(function () {
                toggle.setAttribute("aria-expanded", menu.classList.contains("open") ? "true" : "false");
            }, 0);
        });
    }

    // menu aktif bisa diganti dari skrip halaman lain (mis. sukses.js) sebelum main.js berjalan
    window.LosntLayout = {
        setAktif: function (kunci) {
            const daftar = publik ? MENU_PUBLIK : MENU;
            document.querySelectorAll(".navbar .nav a").forEach(function (a, i) {
                const nyala = daftar[i] && daftar[i].kunci === kunci;
                a.classList.toggle("active", nyala);
                if (nyala) a.setAttribute("aria-current", "page");
                else a.removeAttribute("aria-current");
            });
        }
    };
})();
