// BERANDA.JS : daftar barang + panel detail

// amankan teks dari database sebelum dimasukkan ke innerHTML (judul/deskripsi diisi pengguna)
function esc(t) {
    return String(t === null || t === undefined ? "" : t).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
}

let items = document.querySelectorAll(".list-item");
const chips = document.querySelectorAll(".chip");

function tampilkan(item) {
    items.forEach((i) => i.classList.toggle("active", i === item));
    document.getElementById("pTitle").textContent = item.dataset.title;
    document.getElementById("pDesc").textContent = item.dataset.desc;
    document.getElementById("pPlace").textContent = "📍 " + item.dataset.place;
    const tag = document.getElementById("pTag");
    const hilang = item.dataset.status === "hilang";
    tag.textContent = hilang ? "Hilang" : item.dataset.status === "diklaim" ? "Diklaim" : "Ditemukan";
    tag.className = "tag " + (hilang ? "tag-lost" : "tag-found");

    // foto & tombol detail ikut barang yang dipilih
    const pic = document.querySelector("#detail .pic");
    const thumb = item.querySelector(".list-thumb");
    pic.style.backgroundImage = thumb ? 'url("' + thumb.getAttribute("src") + '")' : "";
    pic.setAttribute("aria-label", "Foto " + item.dataset.title);
    document.getElementById("pLink").href = "detail-barang.html?id=" + encodeURIComponent(item.dataset.id);
}

// isi daftar dengan 4 laporan terbaru dari database
const daftar = document.querySelector(".browse .list");
daftar.innerHTML = ""; // buang contoh tulisan tangan

fetch("api/items/list.php")
    .then(function (response) {
        return response.json();
    })
    .then(function (data) {
        data.slice(0, 4).forEach(function (barang) {
            const tombol = document.createElement("button");
            tombol.type = "button";
            tombol.className = "list-item";
            tombol.setAttribute("aria-controls", "detail");
            Object.assign(tombol.dataset, {
                id: barang.id, status: barang.status, title: barang.title,
                desc: barang.description, place: barang.location
            });
            const label = { hilang: "Hilang", ditemukan: "Ditemukan", diklaim: "Diklaim" };
            tombol.innerHTML = `
                <img src="${esc(barang.image || "img/logom.png")}" alt="" class="list-thumb">
                <span class="list-text">
                    <small>${label[barang.status] || ""}</small><strong>${esc(barang.title)}</strong><small>${esc(barang.location)}</small>
                </span>`;
            tombol.addEventListener("click", () => tampilkan(tombol));
            daftar.appendChild(tombol);
        });
        items = daftar.querySelectorAll(".list-item");
        if (items[0]) tampilkan(items[0]);
    });

chips.forEach((chip) => {
    chip.addEventListener("click", () => {
        chips.forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        const filter = chip.dataset.filter;
        let pertama = null;

        items.forEach((item) => {
            const cocok = filter === "semua" || item.dataset.status === filter;
            item.classList.toggle("hide", !cocok);
            if (cocok && !pertama) pertama = item;
        });

        if (pertama) tampilkan(pertama);
    });
});

// TITIK NAVIGASI CAROUSEL
document.querySelectorAll(".dots").forEach((dots) => {
    const track = dots.closest("section").querySelector(".track");
    const slides = track.querySelectorAll(".slide");
    slides.forEach(() => dots.appendChild(document.createElement("span")));
    const titik = dots.querySelectorAll("span");

    function perbarui() {
        const lebar = slides[0].offsetWidth + 16;
        const index = Math.round(track.scrollLeft / lebar);
        titik.forEach((t, i) => t.classList.toggle("active", i === index));
    }

    track.addEventListener("scroll", perbarui);
    perbarui();
});

// BERITA KEHILANGAN TERBARU + waktu "... lalu"
(function () {
    const track = document.querySelector("#berita .track");
    if (!track) return;

    // ubah "7 Des 2026, 10:45 WIB" atau "2026-12-08, 10:00 WIB" jadi tanggal
    function keTanggal(teks) {
        let [tanggal, jam] = teks.replace(" WIB", "").split(", ");
        if (!tanggal.includes("-")) {
            const bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
            const [h, b, t] = tanggal.split(" ");
            tanggal = t + "-" + String(bulan.indexOf(b) + 1).padStart(2, "0") + "-" + h.padStart(2, "0");
        }
        return new Date(tanggal + "T" + jam + ":00+07:00");
    }

    function lalu(waktu) {
        const menit = Math.floor((Date.now() - waktu) / 60000);
        if (menit < 1) return "baru saja";
        if (menit < 60) return menit + " menit lalu";
        if (menit < 1440) return Math.floor(menit / 60) + " jam lalu";
        return Math.floor(menit / 1440) + " hari lalu";
    }

    // perbarui semua tulisan waktu
    function perbaruiWaktu() {
        document.querySelectorAll("time[data-waktu]").forEach(function (el) {
            el.textContent = lalu(Number(el.dataset.waktu));
        });
    }

    fetch("api/items/list.php")
        .then(function (response) {
            return response.json();
        })
        .then(function (data) {
            const hilang = data
                .filter((b) => b.status === "hilang")
                .sort((a, b) => keTanggal(b.time) - keTanggal(a.time))
                .slice(0, 4);
            if (!hilang.length) return;

            track.innerHTML = hilang.map((b) => `
                <article class="slide paper news-card">
                    <div class="thumb" role="img" aria-label="Foto ${esc(b.title)}" style="background-image: url('${esc(b.image || "img/logom.png")}')"></div>
                    <header class="card-meta">
                        <span class="tag tag-lost">Hilang</span>
                        <time data-waktu="${keTanggal(b.time).getTime()}"></time>
                    </header>
                    <h3>${esc(b.title)}</h3>
                    <p>${esc(b.description)}</p>
                    <footer class="news-foot">
                        <small><span aria-hidden="true">📍</span> ${esc(b.location)}</small>
                        <a href="detail-barang.html?id=${encodeURIComponent(b.id)}" class="go" aria-label="Lihat detail ${esc(b.title)}">→</a>
                    </footer>
                </article>`).join("");

            // kartu kecil di atas foto magpie = laporan hilang paling baru
            const kartu = document.querySelector(".float-card");
            if (kartu) {
                const waktu = kartu.querySelector("time");
                waktu.dataset.waktu = keTanggal(hilang[0].time).getTime();
                kartu.querySelector("strong").textContent = hilang[0].title;
                kartu.querySelector("p").textContent = "Hilang di " + hilang[0].location;
            }

            // titik navigasi mengikuti jumlah kartu yang baru
            const dots = track.closest("section").querySelector(".dots");
            if (dots) {
                dots.innerHTML = "<span></span>".repeat(hilang.length);
                const titik = dots.querySelectorAll("span");
                const tandai = function () {
                    const lebar = track.querySelector(".slide").offsetWidth + 16;
                    const index = Math.round(track.scrollLeft / lebar);
                    titik.forEach((t, i) => t.classList.toggle("active", i === index));
                };
                track.addEventListener("scroll", tandai);
                tandai();
            }

            perbaruiWaktu();
            setInterval(perbaruiWaktu, 60000); // hitung ulang tiap 1 menit
        });
})();
