/* Bayrak Tel — main.js (vanilla, bağımlılıksız) */
(function () {
  'use strict';
  var WA = '905347009718';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Yıl */
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* Header gölge */
  var header = $('.header');
  var onScroll = function () { header.classList.toggle('is-stuck', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobil menü */
  var burger = $('#burger'), nav = $('#nav');
  var setMenu = function (open) {
    if (open) nav.style.setProperty('--navtop', Math.round(header.getBoundingClientRect().bottom) + 'px');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    burger.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false); });

  /* Aktif menü */
  var links = $$('.nav a[href^="#"]').filter(function (a) { return a.getAttribute('href').length > 1 && a.getAttribute('href') !== '#top' && !a.classList.contains('nav__cta-m'); });
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section[id]').forEach(function (s) { secObs.observe(s); });
  }

  /* Sistem filtreleri */
  var filters = $$('.filter'), cards = $$('#cards .card');
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.dataset.f;
      filters.forEach(function (x) { var on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', String(on)); });
      cards.forEach(function (c) { c.hidden = !(f === 'all' || c.dataset.c.split(' ').indexOf(f) > -1); });
    });
  });

  /* "Keşif İste" → formda sistemi seç */
  var sel = $('#f-sis');
  $$('[data-sys]').forEach(function (a) {
    a.addEventListener('click', function () {
      var v = a.dataset.sys;
      $$('option', sel).forEach(function (o) { if (o.textContent === v) sel.value = o.value || o.textContent; });
    });
  });

  /* Yorum kaydırıcı */
  var rev = $('#reviews');
  $$('.slider__nav .rnd').forEach(function (b) {
    b.addEventListener('click', function () {
      var card = rev.querySelector('.rev');
      var step = card ? card.getBoundingClientRect().width + 24 : 320;
      rev.scrollBy({ left: step * Number(b.dataset.dir), behavior: 'smooth' });
    });
  });

  /* Lightbox */
  var lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  var items = $$('#gallery .bento__it'), cur = 0;
  var show = function (i) {
    cur = (i + items.length) % items.length;
    var it = items[cur], im = it.querySelector('img');
    lbImg.src = it.dataset.src; lbImg.alt = im.alt;
    lbCap.textContent = it.querySelector('span').textContent;
  };
  if (lb && typeof lb.showModal === 'function') {
    items.forEach(function (it, i) { it.addEventListener('click', function () { show(i); lb.showModal(); }); });
    $('#lbClose').addEventListener('click', function () { lb.close(); });
    $('#lbPrev').addEventListener('click', function () { show(cur - 1); });
    $('#lbNext').addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  } else {
    items.forEach(function (it) { it.addEventListener('click', function () { window.open(it.dataset.src, '_blank'); }); });
  }

  /* Görünür olunca belirme */
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var targets = $$('.sec__head, .card, .step, .ref, .rev, .bento__it, .stat, .about__main, .regions__txt, .qa');
    targets.forEach(function (t) { t.classList.add('rv'); });
    var ro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    targets.forEach(function (t) { ro.observe(t); });
  }

  /* Form */
  var form = $('#form'), msg = $('#formMsg');
  var val = function (n) { var el = form.elements[n]; return el ? el.value.trim() : ''; };
  var setErr = function (id, text) {
    var fld = $('#' + id).closest('.fld'); var e = fld.querySelector('.err');
    fld.classList.toggle('is-bad', !!text); e.textContent = text || '';
  };
  var validate = function (needKvkk) {
    var ok = true;
    if (val('ad').length < 3) { setErr('f-ad', 'Lütfen adınızı ve soyadınızı yazın.'); ok = false; } else setErr('f-ad');
    var tel = val('telefon').replace(/\D/g, '');
    if (tel.length < 10 || tel.length > 13) { setErr('f-tel', 'Geçerli bir telefon numarası yazın (05xx xxx xx xx).'); ok = false; } else setErr('f-tel');
    if (!val('bolge')) { setErr('f-ilce', 'İlçe veya bölgenizi yazın.'); ok = false; } else setErr('f-ilce');
    var kv = $('.err--kvkk');
    if (needKvkk && !$('#f-kvkk').checked) { kv.textContent = 'Devam etmek için KVKK onayını işaretleyin.'; ok = false; } else kv.textContent = '';
    if (!ok) { var bad = form.querySelector('.is-bad input'); if (bad) bad.focus(); }
    return ok;
  };
  var waText = function () {
    var t = 'Merhaba Bayrak Tel, ücretsiz keşif ve fiyat teklifi almak istiyorum.\n' +
      '• Ad Soyad: ' + val('ad') + '\n• Telefon: ' + val('telefon') + '\n• Bölge: ' + val('bolge') +
      (val('sistem') ? '\n• Sistem: ' + val('sistem') : '') +
      (val('metraj') ? '\n• Tahmini metraj: ' + val('metraj') + ' m' : '') +
      (val('not') ? '\n• Not: ' + val('not') : '');
    return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
  };
  var setMsg = function (t, cls, waHref, waLabel) {
    msg.className = 'form__msg ' + (cls || '');
    msg.textContent = t;
    if (waHref) {
      var a = document.createElement('a');
      a.href = waHref; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = ' ' + (waLabel || 'Bilgilerinizi WhatsApp\'a aktarmak için tıklayın.');
      a.style.textDecoration = 'underline';
      msg.appendChild(a);
    }
  };

  $('#toWa').addEventListener('click', function () {
    if (!validate(false)) return;
    window.open(waText(), '_blank', 'noopener');
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(true)) return;
    var btn = form.querySelector('[type=submit]');
    btn.disabled = true; setMsg('Gönderiliyor…');
    var body = new URLSearchParams(new FormData(form)).toString();
    var wa = waText();
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        setMsg('Teşekkürler! Talebiniz alındı, en kısa sürede sizi arayacağız.', 'ok', wa, 'Daha hızlı dönüş için WhatsApp\'tan da iletebilirsiniz.');
      })
      .catch(function () {
        /* Sunucu formu desteklemiyorsa (ör. yerel önizleme) WhatsApp'a yönlendir */
        setMsg('Form şu an iletilemedi.', 'bad', wa, 'Talebinizi WhatsApp\'tan göndermek için tıklayın.');
      })
      .then(function () { btn.disabled = false; });
  });
})();
