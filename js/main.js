/* Align Yoga — vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header compact + progress + to-top */
  var hd = $('#hd'), prog = $('#prog'), toTop = $('#toTop'), tick = false;
  function onScroll() {
    var y = window.scrollY || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    if (hd) hd.classList.toggle('is-compact', y > 60);
    if (prog) prog.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    tick = false;
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* desktop dropdowns: click toggle (touch laptops) + Esc */
  var tops = $$('.nav > li.has-drop');
  tops.forEach(function (li) {
    var b = $('button', li);
    b.addEventListener('click', function (e) { e.stopPropagation(); var o = !li.classList.contains('is-open'); tops.forEach(function (x) { x.classList.remove('is-open'); $('button', x).setAttribute('aria-expanded', 'false'); }); li.classList.toggle('is-open', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); });
  });
  document.addEventListener('click', function () { tops.forEach(function (x) { x.classList.remove('is-open'); $('button', x).setAttribute('aria-expanded', 'false'); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { tops.forEach(function (x) { x.classList.remove('is-open'); }); setDrawer(false); } });

  /* drawer */
  var drawer = $('#drawer'), veil = $('#veil'), burger = $('#burger');
  function setDrawer(o) {
    if (!drawer) return;
    drawer.classList.toggle('is-open', o); veil.classList.toggle('is-on', o); document.body.classList.toggle('nav-open', o);
    if (burger) burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  }
  if (burger) burger.addEventListener('click', function () { setDrawer(true); });
  if (veil) veil.addEventListener('click', function () { setDrawer(false); });
  $$('[data-drawer-close]').forEach(function (b) { b.addEventListener('click', function () { setDrawer(false); }); });
  $$('a', drawer || document.createElement('div')).forEach(function (a) { a.addEventListener('click', function () { setDrawer(false); }); });

  /* reveal */
  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } }); }, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('is-visible'); }); }

  /* hero slider */
  var slides = $$('.slide'), hdots = $$('.hero__dots button');
  if (slides.length) {
    var si = 0, st, hero = $('.hero');
    var show = function (i) {
      si = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === si); });
      hdots.forEach(function (d, k) { d.classList.toggle('is-on', k === si); });
      clearTimeout(st); if (!reduce) st = setTimeout(function () { show(si + 1); }, 6500);
    };
    hdots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
    var pv = $('#hPrev'), nx = $('#hNext');
    if (pv) pv.addEventListener('click', function () { show(si - 1); });
    if (nx) nx.addEventListener('click', function () { show(si + 1); });
    if (hero) { var sx = 0; hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true }); hero.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(si + (d < 0 ? 1 : -1)); }, { passive: true }); }
    show(0);
  }

  /* schedule + next class */
  var S = window.AY_SCHEDULE;
  if (S) {
    var dayNames = S.days, now = new Date(), jsDay = now.getDay(); /* 0 Sun */
    var todayIdx = jsDay === 0 ? -1 : jsDay - 1;
    var nextEl = $('#nextClass');
    if (nextEl) {
      var best = null, mins = now.getHours() * 60 + now.getMinutes();
      for (var add = 0; add < 7 && !best; add++) {
        var di = ((todayIdx < 0 ? 0 : todayIdx) + add + (todayIdx < 0 ? 0 : 0)) % 6;
        if (todayIdx < 0 && add === 0) di = 0;
        S.sessions.filter(function (s) { return s.d === di && s.s && !/Soon|Consult/.test(s.n); }).sort(function (a, b) { return a.m - b.m; }).some(function (s) {
          var isToday = todayIdx >= 0 && di === todayIdx && add === 0;
          if (isToday && s.m <= mins) return false;
          best = { s: s, today: isToday, tomorrow: (todayIdx >= 0 && add === 1 && di === (todayIdx + 1) % 6) }; return true;
        });
      }
      if (best) nextEl.innerHTML = 'Next class: <b>' + (best.today ? 'Today' : best.tomorrow ? 'Tomorrow' : dayNames[best.s.d]) + ' ' + best.s.s + '</b> · ' + best.s.n;
    }
    var list = $('#schList');
    if (list) {
      var dayBtns = $$('.day'), chips = $$('.fchip'), cur = todayIdx < 0 ? 0 : todayIdx, type = 'all', none = $('#schNone');
      var render = function () {
        var items = S.sessions.filter(function (s) { return s.d === cur; }).sort(function (a, b) { return a.m - b.m; }), shown = 0;
        list.innerHTML = items.map(function (s) {
          var k = /Soon/.test(s.n) ? 'Soon' : s.n.split(' ')[0], vis = type === 'all' || s.n.indexOf(type) === 0;
          if (vis) shown++;
          return '<div class="ses ses--' + k + '"' + (vis ? '' : ' hidden') + '><time>' + (s.t || '—') + '</time><div><b>' + s.n + '</b><small>with ' + s.by + '</small></div></div>';
        }).join('');
        none.style.display = shown ? 'none' : 'block';
        dayBtns.forEach(function (b, i) { b.classList.toggle('is-on', i === cur); b.setAttribute('aria-selected', i === cur ? 'true' : 'false'); });
      };
      dayBtns.forEach(function (b, i) { b.addEventListener('click', function () { cur = i; render(); }); });
      chips.forEach(function (c) { c.addEventListener('click', function () { type = c.getAttribute('data-t'); chips.forEach(function (x) { x.classList.toggle('is-on', x === c); }); render(); }); });
      render();
    }
  }

  /* gallery filter */
  var gfig = $$('.gal figure[data-c]');
  if (gfig.length) {
    var gch = $$('.fchip[data-g]');
    gch.forEach(function (c) { c.addEventListener('click', function () { var k = c.getAttribute('data-g'); gch.forEach(function (x) { x.classList.toggle('is-on', x === c); }); gfig.forEach(function (f) { f.hidden = !(k === 'all' || f.getAttribute('data-c') === k); }); }); });
  }

  /* lightbox */
  var lb = $('#lb'), lbImg = $('#lbImg'), lbC = $('#lbC'), grp = [], gi = 0;
  if (lb) {
    var rd = function () { var im = grp[gi]; lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt || ''; lbC.textContent = (gi + 1) + ' / ' + grp.length; lb.classList.toggle('single', grp.length < 2); };
    var step = function (d) { gi = (gi + d + grp.length) % grp.length; rd(); };
    document.addEventListener('click', function (e) {
      var img = e.target.closest('img[data-zoom]');
      if (img) { var g = img.getAttribute('data-g'); grp = g ? $$('img[data-zoom][data-g="' + g + '"]').filter(function (x) { return !x.closest('[hidden]'); }) : [img]; gi = Math.max(0, grp.indexOf(img)); rd(); if (lb.showModal) lb.showModal(); return; }
      if (e.target === lb || e.target.closest('[data-close]')) lb.close();
      if (e.target.closest('[data-prev]')) step(-1);
      if (e.target.closest('[data-next]')) step(1);
    });
    document.addEventListener('keydown', function (e) { if (!lb.open) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  }

  /* forms -> mailto */
  $$('form[data-mail]').forEach(function (form) {
    var st = $('.form__status', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var ok = true;
      $$('.field', form).forEach(function (f) {
        var i = $('input,textarea', f), bad = i.hasAttribute('required') && !i.value.trim();
        if (!bad && i.type === 'email' && i.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) bad = true;
        f.classList.toggle('has-error', bad); if (bad) ok = false;
      });
      if (!ok) { if (st) st.textContent = ''; return; }
      var v = function (k) { return form.elements[k] ? form.elements[k].value.trim() : ''; };
      var msg = 'Name: ' + v('name') + '\nContact: ' + v('phone') + '\nEmail: ' + v('email') + '\n\n' + v('comment');
      window.location.href = 'mailto:alignyoga@gmail.com?subject=' + encodeURIComponent(v('subject') || 'Enquiry from website') + '&body=' + encodeURIComponent(msg);
      if (st) st.textContent = 'Opening your email app…';
    });
  });
})();
