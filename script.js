/* =========================================================
   SCRIPT: navigasi, animasi, polaroid, lightbox, salin nama file
   ========================================================= */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  var $ = function (s, ctx) { return (ctx || document).querySelector(s); };
  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(s)); };

  /* ---------- menu mobile ---------- */
  var toggle = $('#navToggle');
  var links = $('#navLinks');
  function closeMenu() {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }
  toggle.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  $$('a', links).forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* ---------- progress bar + bayangan nav ---------- */
  var bar = $('#progress');
  var nav = $('#nav');
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    nav.classList.toggle('scrolled', h.scrollTop > 10);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- link aktif sesuai bagian ---------- */
  var sections = $$('main section[id]');
  var navAnchors = $$('a', links);
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          navAnchors.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });

    /* ---------- animasi muncul ---------- */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    $$('.reveal').forEach(function (el, i) {
      el.style.transitionDelay = ((i % 4) * 70) + 'ms';
      io.observe(el);
    });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- polaroid: deteksi foto sudah ada atau belum ---------- */
  function markLoaded(fig, img) {
    fig.classList.add('has-photo');
    var ph = $('.placeholder', fig);
    if (ph) ph.style.display = 'none';
    fig._src = img.currentSrc || img.src;
  }
  $$('[data-photo]').forEach(function (fig) {
    var img = $('img', fig);
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) markLoaded(fig, img);
    img.addEventListener('load', function () { if (img.naturalWidth > 0) markLoaded(fig, img); });
    img.addEventListener('error', function () { img.style.display = 'none'; });
  });

  /* ---------- lightbox ---------- */
  var lb = $('#lightbox');
  var lbImg = $('#lbImg');
  var lbCap = $('#lbCap');
  function openLb(fig) {
    lbImg.src = fig._src;
    lbImg.alt = $('img', fig).alt;
    lbCap.textContent = $('figcaption', fig).textContent;
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeLb() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  $$('[data-photo]').forEach(function (fig) {
    fig.addEventListener('click', function () { if (fig.classList.contains('has-photo')) openLb(fig); });
  });
  $('#lbClose').addEventListener('click', closeLb);
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); });

  /* ---------- salin nama file ---------- */
  var toast = $('#toast');
  var timer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
  }
  $$('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      function done() { showToast('Disalin: ' + text + ' ✓'); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var t = document.createElement('textarea');
        t.value = text; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(t); done();
      }
    });
  });
})();
