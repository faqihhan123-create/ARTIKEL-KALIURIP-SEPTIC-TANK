/* =========================================================
   SCRIPT — Artikel Kolam Ikan & Limbah Toilet (Desa Kaliurip)
   Fitur: mode terang/gelap, menu HP, progress baca, animasi
   muncul, parallax abstrak, daftar isi aktif, foto polaroid
   (otomatis tampil saat file foto tersedia) & lightbox.
   ========================================================= */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Mode terang / gelap ---------- */
  var THEME_KEY = "kaliurip-theme";
  var themeBtn = $("#themeToggle");
  var metaTheme = $('meta[name="theme-color"]');

  function applyTheme(theme) {
    doc.setAttribute("data-theme", theme);
    if (metaTheme) metaTheme.setAttribute("content", theme === "dark" ? "#0e0f11" : "#e6e7e9");
  }
  applyTheme(doc.getAttribute("data-theme") || "light");

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = doc.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  /* ---------- 2. Menu HP ---------- */
  var menuBtn = $("#menuToggle");
  var nav = $("#nav");

  function closeMenu() {
    if (!nav || !menuBtn) return;
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Buka menu");
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    });
    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target) && !menuBtn.contains(e.target)) closeMenu();
    });
  }

  /* ---------- 3. Scroll halus untuk tautan # ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (!id || id.length < 2) return;
      var target = document.getElementById(id.slice(1));
      if (!target) return;
      e.preventDefault();
      closeMenu();
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  });

  /* ---------- 4. Scroll: progress, header, tombol atas, parallax ---------- */
  var bar = $("#progressBar");
  var header = $("#siteHeader");
  var toTop = $("#toTop");
  var parallaxEls = $$(".px");
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || doc.scrollTop;
    var max = doc.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (toTop) toTop.classList.toggle("is-visible", y > 600);
    if (!reduceMotion) {
      parallaxEls.forEach(function (el) {
        var speed = parseFloat(el.getAttribute("data-speed")) || 0;
        el.style.translate = "0 " + (y * speed).toFixed(1) + "px";
      });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- 5. Animasi muncul saat di-scroll ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- 6. Daftar isi & menu aktif sesuai posisi ---------- */
  var spyLinks = $$("[data-spy]");
  var navLinks = $$("#nav a");
  var sections = ["permasalahan", "bahaya", "penanganan", "dokumentasi", "kesimpulan"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function setActive(id) {
    spyLinks.concat(navLinks).forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("href") === "#" + id);
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- 7. Foto polaroid ----------
     Foto otomatis tampil di dalam bingkai polaroid begitu file
     JPEG tersedia di folder "images/". Jika belum ada, bingkai
     tetap tampil rapi sebagai tempat foto. */
  var photos = $$("[data-photo]");

  photos.forEach(function (fig) {
    var img = $("img", fig);
    if (!img) return;

    function ok() { fig.classList.remove("is-empty"); }
    function fail() { fig.classList.add("is-empty"); }

    img.addEventListener("load", function () { if (img.naturalWidth > 0) ok(); else fail(); });
    img.addEventListener("error", fail);
    if (img.complete) { if (img.naturalWidth > 0) ok(); else fail(); }
  });

  /* ---------- 8. Lightbox ---------- */
  var lb = $("#lightbox");
  var lbImg = $("#lightboxImg");
  var lbCap = $("#lightboxCap");
  var lbClose = $("#lightboxClose");
  var lastFocus = null;

  function openLightbox(fig) {
    var img = $("img", fig);
    var cap = $("figcaption", fig);
    if (!img || fig.classList.contains("is-empty")) return;
    lastFocus = document.activeElement;
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt || "";
    lbCap.textContent = cap ? cap.textContent : "";
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lbClose.focus();
  }

  function closeLightbox() {
    lb.hidden = true;
    lbImg.src = "";
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (lb) {
    photos.forEach(function (fig) {
      fig.addEventListener("click", function () { openLightbox(fig); });
    });
    lbClose.addEventListener("click", closeLightbox);
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { if (!lb.hidden) closeLightbox(); closeMenu(); }
    });
  }

  /* ---------- 9. Tahun di footer ---------- */
  var year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
