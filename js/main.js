// MAIN.JS : dipakai semua halaman (menu mobile)
const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => nav.classList.toggle("open"));
    nav.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => nav.classList.remove("open"));
    });
}

// CAROUSEL (panah kiri/kanan pada section yang punya .track)
document.querySelectorAll(".arrow").forEach((btn) => {
    const track = btn.closest("section").querySelector(".track");
    if (!track) return;
    btn.addEventListener("click", () => {
        const arah = btn.dataset.arah === "kanan" ? 1 : -1;
        track.scrollBy({ left: arah * (track.clientWidth / 3 + 16), behavior: "smooth" });
    });
});
// NAVBAR: pil biru yang bergeser ke menu aktif
if (nav) {
    const navLinks = nav.querySelectorAll("a");
    const pill = document.createElement("span");
    pill.className = "nav-pill";
    nav.prepend(pill);
    nav.classList.add("has-pill");

    let aktif = nav.querySelector("a.active") || navLinks[0];

    function geserKe(link) {
        pill.style.left = link.offsetLeft + "px";
        pill.style.width = link.offsetWidth + "px";
    }

    // posisi awal (tanpa animasi)
    pill.style.transition = "none";
    geserKe(aktif);
    pill.offsetWidth;            // paksa browser menggambar dulu
    pill.style.transition = "";

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.forEach((l) => l.classList.remove("active"));
            link.classList.add("active");
            aktif = link;
            geserKe(link);
        });
        link.addEventListener("mouseenter", () => geserKe(link));
    });

    nav.addEventListener("mouseleave", () => geserKe(aktif));
    window.addEventListener("resize", () => geserKe(aktif));
}
