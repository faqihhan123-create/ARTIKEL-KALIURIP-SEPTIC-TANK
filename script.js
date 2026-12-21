/* =========================================================
   Sanitasi Desa Kaliurip — script.js
   - Menu mobile, progress baca, animasi scroll
   - Sistem foto polaroid (otomatis memuat dari folder images/)
   - Panduan foto + penghitung foto yang sudah tersedia
   ========================================================= */

document.documentElement.classList.add("js");

/* ---------- DAFTAR 6 FOTO YANG DIBUTUHKAN ----------
   Cukup simpan foto di folder "images/" dengan nama file di bawah.
   Ekstensi boleh: jpg, jpeg, png, webp. */
const PHOTOS = [
  {
    no: 1,
    title: "Foto Sampul",
    file: "01-sampul",
    shoot: "Foto lebar suasana kolam di permukiman Desa Kaliurip yang menampilkan kolam, rumah/toilet di sekitarnya, dan lingkungan desa.",
    why: "Menjadi wajah artikel & langsung menjelaskan lokasi kejadian.",
    where: "Tampil di: bagian Sampul (paling atas)",
  },
  {
    no: 2,
    title: "Foto Kondisi Kolam",
    file: "02-kondisi-kolam",
    shoot: "Kolam yang dipakai menampung limbah toilet: warna air keruh/kehijauan, permukaan kotor, dan jarak kolam ke rumah.",
    why: "Membuktikan masalah pada bagian 'Permasalahan' dan bahan bukti kondisi lapangan.",
    where: "Tampil di: 01 Permasalahan",
  },
  {
    no: 3,
    title: "Foto Saluran Pipa",
    file: "03-saluran-pipa",
    shoot: "Pipa dari toilet yang langsung mengalir ke kolam (ambil dari dekat, tampak ujung pipa di kolam / tidak ada septic tank).",
    why: "Menunjukkan cara limbah dibuang langsung ke kolam.",
    where: "Tampil di: 01 Permasalahan",
  },
  {
    no: 4,
    title: "Foto Ikan Lele",
    file: "04-ikan-lele",
    shoot: "Ikan lele yang dipelihara di kolam tersebut. Bisa foto close-up ikan atau saat ikan berada di air kolam.",
    why: "Mendukung poin 'risiko kesehatan' bila ikan dikonsumsi.",
    where: "Tampil di: 02 Bahaya",
  },
  {
    no: 5,
    title: "Foto Perbandingan 1: Kolam",
    file: "05-kolam-pembanding",
    shoot: "Kolam pembuangan limbah dari sudut yang jelas (boleh memakai foto yang mirip Foto 2, tetapi dengan sudut berbeda) untuk dibandingkan.",
    why: "Sisi 'sebelum/tidak layak' dalam perbandingan.",
    where: "Tampil di: 03 Penanganan (Perbandingan, kiri)",
  },
  {
    no: 6,
    title: "Foto Perbandingan 2: Septic Tank SNI",
    file: "06-septic-tank-sni",
    shoot: "Septic tank yang sesuai SNI: foto septic tank terpasang (tampak penutup/manhole) atau gambar/denah septic tank standar SNI.",
    why: "Sisi 'solusi/layak' dalam perbandingan.",
    where: "Tampil di: 03 Penanganan (Perbandingan, kanan)",
  },
  ...[1, 2, 3, 4, 5].map((n) => ({
    no: 6 + n,
    title: `Foto Survei Kolam ${n}`,
    file: `${String(6 + n).padStart(2, "0")}-survei-kolam-${n}`,
    shoot:
      n === 4
        ? "Kolam warga ke-4 yang disurvei, atau kegiatan survei/wawancara bersama warga (wajah tidak wajib terlihat)."
        : `Kolam warga ke-${n} yang disurvei: tampak keseluruhan kolam, kondisi air, dan lingkungan sekitarnya.`,
    why: "Dokumentasi hasil survei lapangan yang menguatkan bagian 'Permasalahan'.",
    where: "Tampil di: 01 Permasalahan (galeri Survei Kolam)",
  })),
];

const EXTENSIONS = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG"];
const availability = new Map(); // no -> boolean

/* ---------- Ikon kamera ---------- */
const CAMERA_SVG = `
<svg viewBox="0 0 24 24" aria-hidden="true">
  <path d="M4 8h3l1.6-2.4h6.8L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
  <circle cx="12" cy="13" r="3.6" />
</svg>`;

/* ---------- Utilitas ---------- */
function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

function tryLoad(base, index = 0) {
  return new Promise((resolve) => {
    if (index >= EXTENSIONS.length) return resolve(null);
    const url = `${base}.${EXTENSIONS[index]}`;
    const img = new Image();
    img.onload = () => resolve(url);
    img.onerror = () => resolve(tryLoad(base, index + 1));
    img.src = url;
  });
}

/* ---------- Sistem foto polaroid ---------- */
function showImage(photoEl, url, alt) {
  photoEl.innerHTML = "";
  const img = document.createElement("img");
  img.src = url;
  img.alt = alt;
  img.loading = "lazy";
  img.decoding = "async";
  photoEl.appendChild(img);
}

function buildPlaceholder(fig, photoEl, input) {
  const no = fig.dataset.no;
  const title = fig.dataset.title;
  const hint = fig.dataset.hint;
  const meta = PHOTOS.find((p) => String(p.no) === no);
  const fileName = meta ? `images/${meta.file}.jpg` : "";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "ph";
  btn.setAttribute("aria-label", `Tempat ${title}. Klik untuk pratinjau foto dari perangkat.`);
  btn.innerHTML = `
    <span class="ph__num">${escapeHtml(no)}</span>
    ${CAMERA_SVG}
    <span class="ph__title">${escapeHtml(title)}</span>
    <span class="ph__hint">${escapeHtml(hint)}</span>
    <span class="ph__file">${escapeHtml(fileName)}</span>
    <span class="ph__preview">Klik untuk pratinjau foto</span>`;
  btn.addEventListener("click", () => input.click());
  photoEl.innerHTML = "";
  photoEl.appendChild(btn);
}

function initPolaroids() {
  document.querySelectorAll(".polaroid").forEach(async (fig) => {
    const photoEl = fig.querySelector(".polaroid__photo");
    const no = Number(fig.dataset.no);
    const caption = fig.querySelector("figcaption")?.textContent.trim() || fig.dataset.title;

    // input file untuk pratinjau lokal (tidak diunggah ke mana pun)
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.hidden = true;
    fig.appendChild(input);
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;
      showImage(photoEl, URL.createObjectURL(file), caption);
    });

    buildPlaceholder(fig, photoEl, input);

    const found = await tryLoad(fig.dataset.src);
    if (found) {
      showImage(photoEl, found, caption);
      availability.set(no, true);
    } else {
      availability.set(no, false);
    }
    updateGuide();
  });
}

/* ---------- Panduan foto ---------- */
function renderGuide() {
  const list = document.getElementById("guide");
  if (!list) return;
  list.innerHTML = PHOTOS.map(
    (p) => `
    <li class="guide__item reveal" data-guide="${p.no}">
      <div class="guide__top">
        <span class="guide__no">${p.no}</span>
        <h3>${escapeHtml(p.title)}</h3>
        <span class="guide__status" data-status="${p.no}">Belum ada</span>
      </div>
      <p><strong>Yang difoto:</strong> ${escapeHtml(p.shoot)}</p>
      <p><strong>Fungsi:</strong> ${escapeHtml(p.why)}</p>
      <code class="guide__file">images/${escapeHtml(p.file)}.jpg</code>
      <p class="guide__where">${escapeHtml(p.where)}</p>
    </li>`
  ).join("");
  observeReveal(list.querySelectorAll(".reveal"));
}

function updateGuide() {
  let ready = 0;
  PHOTOS.forEach((p) => {
    const ok = availability.get(p.no) === true;
    if (ok) ready++;
    const s = document.querySelector(`[data-status="${p.no}"]`);
    if (s) {
      s.textContent = ok ? "✓ Sudah ada" : "Belum ada";
      s.classList.toggle("is-ok", ok);
    }
  });
  const bar = document.getElementById("photoBar");
  const count = document.getElementById("photoCount");
  if (bar) bar.style.width = `${(ready / PHOTOS.length) * 100}%`;
  if (count) count.textContent = `${ready} dari ${PHOTOS.length} foto sudah tersedia`;
}

/* ---------- Animasi muncul saat scroll ---------- */
let revealObserver;
function observeReveal(nodes) {
  if (!("IntersectionObserver" in window)) {
    nodes.forEach((n) => n.classList.add("is-visible"));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
  }
  nodes.forEach((n) => revealObserver.observe(n));
}

/* ---------- Navigasi ---------- */
function initNav() {
  const nav = document.getElementById("nav");
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("navMenu");
  const progress = document.getElementById("progress");
  const links = [...menu.querySelectorAll("a")];

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    menu.classList.toggle("is-open", open);
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  links.forEach((a) => a.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
  document.addEventListener("click", (e) => {
    if (!nav.contains(e.target)) setOpen(false);
  });

  const sections = links
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
    nav.classList.toggle("is-scrolled", y > 8);

    let current = null;
    sections.forEach((sec) => {
      if (sec.getBoundingClientRect().top <= 140) current = sec.id;
    });
    links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${current}`));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ---------- Mulai ---------- */
renderGuide();
initPolaroids();
initNav();
observeReveal(document.querySelectorAll(".reveal"));
updateGuide();
