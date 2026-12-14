/* =========================================================
   Big Dawg Tree Service · Concept V2 "The Good Dawg"
   Vanilla JS: WAAPI + IntersectionObserver + rAF. No libraries.
   ========================================================= */
(function () {
  'use strict';
  var d = document, root = d.documentElement, w = window;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var mqReduce = w.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = mqReduce.matches;
  var canAnimate = typeof Element.prototype.animate === 'function';
  var hasIO = 'IntersectionObserver' in w;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  root.classList.add('js', 'ready');
  if (!(w.CSS && CSS.supports && CSS.supports('animation-timeline: view()'))) root.classList.add('no-sda');

  var PHONE = '+16786737839';
  var SMS = 'sms:' + PHONE + '?&body=';
  var STORM_BODY = 'Hi Big Dawg, storm emergency: tree down at my place. Photo attached. My town: ';
  var TEXT_BODY = "Hi Big Dawg, I'd like a free estimate. ";

  if (mqReduce.addEventListener) {
    mqReduce.addEventListener('change', function (e) {
      reduce = e.matches;
      if (reduce) $$('video').forEach(function (v) { v.pause(); });
    });
  }

  /* ---------------------------------------------------------
     Particles: sawdust + leaves (fixed layer, WAAPI)
     --------------------------------------------------------- */
  var fx = $('#fx');
  var LEAF = ['#6E9F4F', '#2F7A3B', '#A8C981', '#F2B32B'];
  var DUST = ['#E7C48B', '#D9A964', '#F3D79E', '#C98F4E'];
  function burst(x, y, o) {
    o = o || {};
    if (reduce || !fx || !canAnimate) return;
    if (fx.childElementCount > 140) return;
    var n = o.n || 22;
    for (var i = 0; i < n; i++) {
      var p = d.createElement('i');
      p.className = 'p';
      var leaf = o.kind === 'leaf' ? true : o.kind === 'dust' ? false : Math.random() < 0.45;
      var s = leaf ? 9 + Math.random() * 8 : 3 + Math.random() * 5;
      p.style.width = s + 'px';
      p.style.height = (leaf ? s * 0.62 : s) + 'px';
      p.style.background = (leaf ? LEAF : DUST)[i % 4];
      p.style.borderRadius = leaf ? '0 100% 0 100%' : '2px';
      if (leaf) p.style.border = '1.5px solid #1E211B';
      fx.appendChild(p);
      var a = o.dir != null ? o.dir + (Math.random() - 0.5) * 1.6 * (o.spread || 1) : Math.random() * Math.PI * 2;
      var v = (o.power || 260) * (0.45 + Math.random() * 0.75);
      var vx = Math.cos(a) * v, vy = Math.sin(a) * v - (o.lift == null ? 120 : o.lift);
      var g = o.g || 900, T = (o.life || 900) + Math.random() * 400, r = (Math.random() - 0.5) * 1000;
      var kf = [];
      for (var k = 0; k <= 6; k++) {
        var t = (k / 6) * (T / 1000);
        kf.push({
          transform: 'translate(' + (x + vx * t).toFixed(1) + 'px,' + (y + vy * t + 0.5 * g * t * t).toFixed(1) + 'px) rotate(' + (r * t).toFixed(0) + 'deg)',
          opacity: k < 4 ? 1 : 1 - (k - 3) / 3
        });
      }
      p.animate(kf, { duration: T, easing: 'linear' }).onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.burst');
    if (!b) return;
    var r = b.getBoundingClientRect();
    var x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
    burst(x, y, { n: 24, power: 300 });
  });

  /* ---------------------------------------------------------
     Bark: the dog's signature move (WAAPI)
     --------------------------------------------------------- */
  function bark(dawg, bubble, o) {
    o = o || {};
    if (!dawg) return;
    var head = $('.head', dawg), body = $('.body', dawg);
    if (bubble) { bubble.classList.remove('show'); void bubble.offsetWidth; bubble.classList.add('show'); }
    if (reduce || !canAnimate) return;
    var k = o.big ? 1.45 : 1;
    head.animate([
      { transform: 'rotate(0deg) translate(0,0) scale(1)' },
      { transform: 'rotate(' + (-10 * k) + 'deg) translate(-2%,3%) scale(.97)', offset: 0.22 },
      { transform: 'rotate(' + (9 * k) + 'deg) translate(4%,-5%) scale(' + (1 + 0.06 * k) + ')', offset: 0.38 },
      { transform: 'rotate(-3deg) translate(0,-1%) scale(1)', offset: 0.62 },
      { transform: 'rotate(1deg) translate(0,0) scale(1)', offset: 0.8 },
      { transform: 'rotate(0deg) translate(0,0) scale(1)' }
    ], { duration: 720, easing: 'cubic-bezier(.3,.7,.4,1)' });
    body.animate([
      { transform: 'none' },
      { transform: 'scaleY(.95) translateY(3%)', offset: 0.22 },
      { transform: 'scaleY(1.04) translateY(-3%)', offset: 0.4 },
      { transform: 'none' }
    ], { duration: 720, easing: 'ease-out' });
    dawg.animate([
      { transform: 'translateY(0)' },
      { transform: 'translateY(0)', offset: 0.3 },
      { transform: 'translateY(' + (-8 * k) + '%)', offset: 0.5 },
      { transform: 'translateY(0)', offset: 0.72 },
      { transform: 'translateY(-2%)', offset: 0.85 },
      { transform: 'translateY(0)' }
    ], { duration: 760, easing: 'ease-out' });
    if (bubble) {
      bubble.animate([
        { transform: 'scale(.1) rotate(-25deg)', opacity: 0 },
        { transform: 'scale(1.22) rotate(5deg)', opacity: 1, offset: 0.55 },
        { transform: 'scale(.96) rotate(-2deg)', opacity: 1, offset: 0.8 },
        { transform: 'scale(1) rotate(0deg)', opacity: 1 }
      ], { duration: 520, delay: 170, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'backwards' });
      $$('.woof-l', bubble).forEach(function (l, i) {
        l.animate([
          { transform: 'translateY(70%) scale(.3)', opacity: 0 },
          { transform: 'translateY(-45%) scale(1.35)', opacity: 1, offset: 0.6 },
          { transform: 'none', opacity: 1 }
        ], { duration: 440, delay: 250 + i * 60, easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'backwards' });
      });
    }
  }
  function waves(el, delay) {
    if (!el || reduce || !canAnimate) return;
    el.animate([
      { opacity: 0, transform: 'scale(.4) translateX(0)' },
      { opacity: 1, transform: 'scale(1) translateX(6px)', offset: 0.35 },
      { opacity: 0, transform: 'scale(1.5) translateX(22px)' }
    ], { duration: 640, delay: delay || 200, easing: 'ease-out' });
  }

  /* ---------------------------------------------------------
     Guide dog: peeks in from the edge at each section
     --------------------------------------------------------- */
  var guideSay = function () {};
  (function initGuide() {
    var g = $('#guide'), txt = $('#guideText');
    if (!g || !txt) return;
    var btn = $('.guide-dog', g), timer = 0, busy = false, flip = false;
    var wide = w.matchMedia('(min-width: 900px)');
    var formFocused = function () { var a = d.activeElement; return a && a.closest && a.closest('#qform'); };
    function hide() {
      g.classList.remove('on');
      clearTimeout(timer);
      timer = setTimeout(function () { busy = false; }, 650);
    }
    function say(msg, force) {
      if (!force && (busy || formFocused())) return;
      clearTimeout(timer);
      busy = true;
      txt.textContent = msg;
      if (!g.classList.contains('on')) { flip = !flip; g.classList.toggle('left', wide.matches && flip); }
      requestAnimationFrame(function () { g.classList.add('on'); });
      timer = setTimeout(hide, 4300);
    }
    guideSay = say;
    btn.addEventListener('click', function () {
      txt.textContent = 'WOOF!';
      if (!reduce && canAnimate) {
        btn.animate([{ transform: 'translateX(26%) rotate(-10deg)' }, { transform: 'translateX(18%) rotate(-22deg) scale(1.1)' }, { transform: 'translateX(26%) rotate(-10deg)' }], { duration: 380 });
        var r = btn.getBoundingClientRect();
        burst(r.left + r.width * 0.3, r.top + r.height * 0.4, { kind: 'leaf', n: 10, power: 220 });
      }
      clearTimeout(timer);
      timer = setTimeout(hide, 900);
    });
    if (!hasIO) return;
    var seen = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id;
        if (seen[id]) return;
        seen[id] = 1;
        say(e.target.getAttribute('data-quip'));
      });
    }, { threshold: 0.3 });
    $$('[data-quip]').forEach(function (s) { io.observe(s); });
  })();

  /* ---------------------------------------------------------
     Storm mode: swaps hero CTA to "Text a photo now"
     --------------------------------------------------------- */
  (function initStorm() {
    var btn = $('#stormToggle');
    var abText = $('.ab-text');
    function set(on, user) {
      root.setAttribute('data-mode', on ? 'storm' : 'normal');
      if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (abText) abText.href = SMS + encodeURIComponent(on ? STORM_BODY : TEXT_BODY);
      try { sessionStorage.setItem('bd-storm', on ? '1' : '0'); } catch (e) { /* private mode */ }
      if (user && on) guideSay('Stay clear of the tree and any wires. Text us a photo. We pick up 24/7.', true);
      if (user && !on) guideSay('Storm mode off. Sunny dawg again.', true);
    }
    var start = false;
    try { start = sessionStorage.getItem('bd-storm') === '1'; } catch (e) { /* noop */ }
    if (/[?&]storm\b|#storm\b/.test(location.search + location.hash)) start = true;
    set(start, false);
    if (btn) btn.addEventListener('click', function () {
      var on = root.getAttribute('data-mode') !== 'storm';
      set(on, true);
      var r = btn.getBoundingClientRect();
      burst(r.left + 20, r.bottom, { kind: 'leaf', n: 14, power: 240, dir: Math.PI / 2, spread: 1.4, lift: 0 });
      if (on && w.scrollY < 600 && !reduce) {
        var cta = $('.hero .btn--rust');
        if (cta && canAnimate) cta.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.06) rotate(-1deg)' }, { transform: 'scale(1)' }], { duration: 500, delay: 100, iterations: 2 });
      }
    });
  })();

  /* ---------------------------------------------------------
     Header state, action bar, ring-growing progress menu
     --------------------------------------------------------- */
  var header = $('#siteHeader');
  var onScroll = function () { if (header) header.classList.toggle('is-scrolled', w.scrollY > 8); };
  w.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var bar = $('#actionbar');
  var isField = function (el) { return el && el.matches && el.matches('input[type=text],input[type=tel],input[type=email],textarea'); };
  d.addEventListener('focusin', function (e) { if (bar && isField(e.target)) bar.classList.add('is-hidden'); });
  d.addEventListener('focusout', function () {
    setTimeout(function () { if (bar && !isField(d.activeElement)) bar.classList.remove('is-hidden'); }, 60);
  });

  (function initRings() {
    var menu = $('#ringMenu');
    if (!menu) return;
    var rings = $$('.ring .rg'), links = $$('.ringmenu-panel a'), label = $('#ringTxt'), summary = $('summary', menu);
    var maxRing = 0, cur = 0;
    function paint(grew) {
      rings.forEach(function (r, i) {
        r.classList.toggle('on', i < maxRing);
        r.classList.toggle('now', i === cur - 1);
      });
      links.forEach(function (a, i) {
        a.classList.toggle('now', i === cur - 1);
        if (i === cur - 1) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
      if (label) label.textContent = maxRing ? 'Ring ' + maxRing + '/9' : 'Menu';
      if (grew && !reduce && canAnimate && summary) {
        summary.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18) rotate(-12deg)' }, { transform: 'scale(1)' }], { duration: 480, easing: 'cubic-bezier(.3,1.5,.5,1)' });
      }
    }
    links.forEach(function (a) { a.addEventListener('click', function () { menu.open = false; }); });
    d.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; summary.focus(); } });
    if (!hasIO) { maxRing = 9; paint(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        cur = +(e.target.getAttribute('data-ring') || 0);
        var grew = cur > maxRing;
        maxRing = Math.max(maxRing, cur);
        paint(grew);
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('[data-ring]').forEach(function (s) { io.observe(s); });
    var hero = $('#top');
    if (hero) io.observe(hero);
    paint();
  })();

  /* ---------------------------------------------------------
     Videos: lazy sources, play only when visible, never under reduced motion
     --------------------------------------------------------- */
  (function initVideos() {
    var vids = $$('video[data-auto]');
    var hero = $('.hero video');
    if (hero && w.matchMedia('(min-width: 900px)').matches) hero.preload = 'auto';
    function load(v) {
      var srcs = $$('source[data-src]', v);
      if (!srcs.length) return;
      srcs.forEach(function (s) { s.src = s.getAttribute('data-src'); s.removeAttribute('data-src'); });
      v.preload = 'metadata';
      v.load();
    }
    function play(v) { if (reduce) return; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    if (!hasIO) { vids.forEach(function (v) { load(v); play(v); }); return; }
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { load(e.target); near.unobserve(e.target); } });
    }, { rootMargin: '400px 0px' });
    var vis = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        e.target._vis = e.isIntersecting;
        if (e.isIntersecting) play(e.target); else if (!e.target.paused) e.target.pause();
      });
    }, { threshold: 0.2 });
    vids.forEach(function (v) { if (v.hasAttribute('data-lazy')) near.observe(v); vis.observe(v); });
    d.addEventListener('visibilitychange', function () {
      vids.forEach(function (v) { if (d.hidden) v.pause(); else if (v._vis) play(v); });
    });
  })();

  /* ---------------------------------------------------------
     Counters (real facts only) + reveal fallback
     --------------------------------------------------------- */
  function countUp(el) {
    var to = +el.getAttribute('data-count');
    if (reduce || !to) return;
    var t0 = performance.now(), D = 1100 + to * 12;
    el.textContent = '0';
    (function step(now) {
      var k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
      el.textContent = String(Math.round(to * e));
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  if (hasIO) {
    var factIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        $$('[data-count]', e.target).forEach(countUp);
        e.target.classList.add('in');
        factIO.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    $$('.fact').forEach(function (f) { factIO.observe(f); });
    if (root.classList.contains('no-sda')) {
      var revIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      $$('.reveal').forEach(function (r) { revIO.observe(r); });
    }
  } else {
    $$('.fact,.reveal').forEach(function (r) { r.classList.add('in'); });
  }

  /* ---------------------------------------------------------
     Hero dog + form dog
     --------------------------------------------------------- */
  (function initDogs() {
    var heroDawg = $('.hero-dawg .dawg'), heroWoof = $('.hero-dawg .woof');
    if (heroDawg) {
      var hb = $('.dawg-btn', heroDawg);
      if (hb) hb.addEventListener('click', function () {
        bark(heroDawg, heroWoof);
        var r = heroWoof.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, { kind: 'leaf', n: 10, power: 220 });
      });
      setTimeout(function () { bark(heroDawg, heroWoof); }, 1500);
    }
  })();

  /* ---------------------------------------------------------
     TIMBER! scroll-scrubbed cut scene (WAAPI timeline + rAF)
     --------------------------------------------------------- */
  (function initTimber() {
    var sec = $('#timber'), card = $('#scene');
    if (!sec || !card) return;
    var svg = $('.scene-svg', card);
    var word = $$('.timber-word span', card);
    var wrap = $('.t-dawg-wrap', sec), tDawg = $('#tDawg', sec);
    var bigW = $('.woof--big', wrap), echoW = $('.woof--echo', wrap), wv = $('.woof-waves', wrap);
    var replay = $('#timberReplay'), dawgBtn = tDawg && $('.dawg-btn', tDawg);
    var userPlay = false;

    if (dawgBtn) dawgBtn.addEventListener('click', function () {
      bark(tDawg, bigW, { big: true });
      waves(wv, 220);
      if (navigator.vibrate) { try { navigator.vibrate([25, 50, 40]); } catch (e) { /* noop */ } }
    });

    if (reduce || !canAnimate) {
      /* Static, motion-free version: end state, button swaps before/after */
      bigW.classList.add('show');
      if (replay) replay.addEventListener('click', function () {
        card.classList.remove('is-end');
        bigW.classList.remove('show');
        setTimeout(function () { card.classList.add('is-end'); bigW.classList.add('show'); }, 1100);
      });
      return;
    }

    sec.classList.add('is-scrub');
    card.classList.remove('is-end');
    bigW.classList.remove('show');

    var D = 1000, anims = [];
    var q = function (s) { return $(s, svg); };
    function K(el, frames) {
      if (!el) return;
      var kf = frames.map(function (f) {
        var o = { offset: f[0] / D };
        for (var p in f[1]) o[p] = f[1][p];
        o.easing = f[2] || 'linear';
        return o;
      });
      var a = el.animate(kf, { duration: D, fill: 'both' });
      a.pause();
      a.currentTime = 0;
      anims.push(a);
    }
    var T = function (x, y, r) { return { transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + (r || 0) + 'deg)' }; };
    function jitter(x0, y0, x1, y1, r, t0, t1, n) {
      var out = [];
      for (var k = 0; k <= n; k++) {
        var f = k / n, j = k % 2 ? 2.4 : -2.4;
        out.push([t0 + (t1 - t0) * f, T((x0 + (x1 - x0) * f + j).toFixed(1), (y0 + (y1 - y0) * f + j * 0.4).toFixed(1), r)]);
      }
      return out;
    }

    /* 1. The plan: paw prints walk the drop zone, X marks the spot */
    $$('.t-paw', svg).forEach(function (p, i) {
      var s = 30 + i * 12;
      K(p, [[0, { opacity: 0, transform: 'scale(0)' }], [s, { opacity: 0, transform: 'scale(0)' }, 'cubic-bezier(.3,1.6,.5,1)'], [s + 20, { opacity: 1, transform: 'scale(1)' }], [D, { opacity: 1, transform: 'scale(1)' }]]);
    });
    K(q('.t-x'), [[0, { opacity: 0, transform: 'scale(0) rotate(-30deg)' }], [135, { opacity: 0, transform: 'scale(0) rotate(-30deg)' }, 'cubic-bezier(.3,1.7,.5,1)'], [170, { opacity: 1, transform: 'scale(1) rotate(0deg)' }], [D, { opacity: 1, transform: 'scale(1) rotate(0deg)' }]]);

    /* 2. Notch: saw comes in from the right, top cut then bottom cut */
    K(q('.t-sawR'), [[0, T(720, 380, -53)], [150, T(720, 380, -53), 'cubic-bezier(.2,.8,.3,1)'], [205, T(322, 390, -53)]]
      .concat(jitter(316, 398, 302, 416, -53, 215, 290, 10))
      .concat([[300, T(320, 394, -53)], [315, T(322, 418.5, 0)]])
      .concat(jitter(316, 418.5, 302, 418.5, 0, 320, 370, 8))
      .concat([[380, T(326, 418, 0), 'cubic-bezier(.5,0,.9,.4)'], [440, T(720, 412, 0)], [D, T(720, 412, 0)]]));
    K(q('.t-wedge'), [
      [0, { transform: 'translate(0px,0px) rotate(0deg)', strokeOpacity: 0 }],
      [215, { transform: 'translate(0px,0px) rotate(0deg)', strokeOpacity: 0 }],
      [300, { transform: 'translate(0px,0px) rotate(0deg)', strokeOpacity: 1 }],
      [372, { transform: 'translate(0px,0px) rotate(0deg)', strokeOpacity: 1 }, 'cubic-bezier(.5,0,1,.5)'],
      [410, { transform: 'translate(16px,9px) rotate(60deg)', strokeOpacity: 1 }, 'ease-out'],
      [425, { transform: 'translate(19px,5px) rotate(72deg)', strokeOpacity: 1 }, 'ease-in'],
      [440, { transform: 'translate(20px,8px) rotate(80deg)', strokeOpacity: 1 }],
      [D, { transform: 'translate(20px,8px) rotate(80deg)', strokeOpacity: 1 }]
    ]);
    K(q('.t-dust'), [[0, { transform: 'scale(0)' }], [215, { transform: 'scale(0)' }], [370, { transform: 'scale(.65)' }], [480, { transform: 'scale(.65)' }], [600, { transform: 'scale(1)' }], [D, { transform: 'scale(1)' }]]);

    /* 3. Back cut from the left */
    K(q('.t-sawL'), [[0, T(-160, 416)], [440, T(-160, 416), 'cubic-bezier(.2,.8,.3,1)'], [478, T(280, 416)]]
      .concat(jitter(284, 416, 298, 416, 0, 485, 600, 12))
      .concat([[612, T(282, 416), 'cubic-bezier(.5,0,.9,.4)'], [660, T(-160, 416)], [D, T(-160, 416)]]));
    K(q('.t-backcut'), [[0, { strokeDashoffset: '1' }], [485, { strokeDashoffset: '1' }], [600, { strokeDashoffset: '0' }], [D, { strokeDashoffset: '0' }]]);

    /* 4. Creak + the birds bail */
    K(q('.t-creak'), [[0, { opacity: 0 }], [655, { opacity: 0 }], [675, { opacity: 1 }], [765, { opacity: 1 }], [800, { opacity: 0 }], [D, { opacity: 0 }]]);
    K(q('.t-bird1'), [[0, { transform: 'translate(0px,0px) rotate(0deg)', opacity: 1 }], [665, { transform: 'translate(0px,0px) rotate(0deg)', opacity: 1 }, 'ease-out'], [690, { transform: 'translate(6px,-16px) rotate(-12deg)', opacity: 1 }, 'ease-in'], [790, { transform: 'translate(130px,-210px) rotate(-20deg)', opacity: 1 }], [805, { transform: 'translate(140px,-225px) rotate(-20deg)', opacity: 0 }], [D, { transform: 'translate(140px,-225px) rotate(-20deg)', opacity: 0 }]]);
    K(q('.t-bird2'), [[0, { transform: 'translate(0px,0px) rotate(0deg)', opacity: 1 }], [672, { transform: 'translate(0px,0px) rotate(0deg)', opacity: 1 }, 'ease-out'], [695, { transform: 'translate(-6px,-18px) rotate(10deg)', opacity: 1 }, 'ease-in'], [800, { transform: 'translate(-150px,-190px) rotate(18deg)', opacity: 1 }], [815, { transform: 'translate(-160px,-200px) rotate(18deg)', opacity: 0 }], [D, { transform: 'translate(-160px,-200px) rotate(18deg)', opacity: 0 }]]);

    /* 5. Wobble... and TIMBER */
    K(q('.t-tree'), [
      [0, { transform: 'rotate(0deg)' }], [640, { transform: 'rotate(0deg)' }, 'ease-in-out'],
      [660, { transform: 'rotate(1.4deg)' }, 'ease-in-out'], [676, { transform: 'rotate(-.6deg)' }, 'ease-in-out'],
      [696, { transform: 'rotate(2.6deg)' }, 'ease-in-out'], [716, { transform: 'rotate(1.8deg)' }, 'cubic-bezier(.55,0,.95,.5)'],
      [895, { transform: 'rotate(90deg)' }, 'ease-out'], [915, { transform: 'rotate(85.5deg)' }, 'ease-in'],
      [935, { transform: 'rotate(90deg)' }, 'ease-out'], [950, { transform: 'rotate(88.8deg)' }, 'ease-in'],
      [962, { transform: 'rotate(90deg)' }], [D, { transform: 'rotate(90deg)' }]
    ]);
    K(q('.t-stumptop'), [[0, { opacity: 0 }], [718, { opacity: 0 }], [740, { opacity: 1 }], [D, { opacity: 1 }]]);
    /* The dog watches it go */
    K($('.head', tDawg), [[0, { transform: 'rotate(0deg)' }], [620, { transform: 'rotate(0deg)' }, 'ease-in-out'], [760, { transform: 'rotate(-9deg)' }, 'ease-in-out'], [885, { transform: 'rotate(5deg)' }, 'ease-out'], [D, { transform: 'rotate(0deg)' }]]);

    /* --- state + events --- */
    var t = 0, target = 0, last = 0, hit = false, token = 0, mode = 'scroll', inView = false, raf = 0;
    var notchPt = q('.t-notchpt'), backPt = q('.t-backpt'), landPt = q('.t-landpt');
    var stage = $('.timber-stage', sec);

    function center(el) { var r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
    function dust(el, dir, n) {
      var c = center(el);
      burst(c[0], c[1], { kind: 'dust', n: n, dir: dir, spread: 0.55, power: 170, lift: 50, life: 520, g: 700 });
    }
    function bigBark(my) {
      bark(tDawg, bigW, { big: true });
      waves(wv, 220);
      if (userPlay && navigator.vibrate) { try { navigator.vibrate([30, 60, 50]); } catch (e) { /* noop */ } }
      setTimeout(function () {
        if (my !== token) return;
        var c = center(bigW);
        burst(c[0], c[1], { kind: 'leaf', n: 14, power: 280 });
      }, 330);
      setTimeout(function () { if (my !== token) return; bark(tDawg, echoW); waves(wv, 120); }, 1050);
    }
    function impact(silent) {
      hit = true;
      var my = ++token;
      card.classList.add('hit');
      if (silent) { bigW.classList.add('show'); return; }
      word.forEach(function (s, i) {
        s.animate([
          { transform: 'translateY(-70%) scale(2.6) rotate(-14deg)', opacity: 0 },
          { transform: 'translateY(6%) scale(.9) rotate(3deg)', opacity: 1, offset: 0.6 },
          { transform: 'none', opacity: 1 }
        ], { duration: 440, delay: i * 55, easing: 'cubic-bezier(.2,.9,.3,1.3)', fill: 'backwards' });
      });
      card.animate([
        { transform: 'translate(0,0)' }, { transform: 'translate(-6px,8px) rotate(-.7deg)' },
        { transform: 'translate(5px,-5px) rotate(.5deg)' }, { transform: 'translate(-3px,3px)' },
        { transform: 'translate(2px,-1px)' }, { transform: 'none' }
      ], { duration: 540, easing: 'ease-out' });
      var c = center(landPt);
      burst(c[0], c[1], { kind: 'dust', n: 26, dir: -Math.PI / 2, spread: 2.2, power: 300, lift: 30, life: 700 });
      burst(c[0] + 40, c[1] - 20, { kind: 'leaf', n: 16, dir: -Math.PI / 2, spread: 1.6, power: 360 });
      setTimeout(function () { if (my === token) bigBark(my); }, 360);
    }
    function unhit() {
      hit = false;
      token++;
      card.classList.remove('hit');
      bigW.classList.remove('show');
      echoW.classList.remove('show');
    }
    function seek(v, silent) {
      for (var i = 0; i < anims.length; i++) anims[i].currentTime = v;
      card.classList.toggle('cutting', (v > 215 && v < 370) || (v > 485 && v < 600));
      card.classList.toggle('birds-off', v > 665 && v < 820);
      card.classList.toggle('done', v >= 960);
      if (v >= 900 && !hit) impact(silent);
      else if (v < 880 && hit) unhit();
      if (!silent && v > last + 0.6) {
        var n = Math.min(4, Math.ceil((v - last) / 4));
        if (v > 215 && v < 370) dust(notchPt, -0.45, n);
        else if (v > 485 && v < 600) dust(backPt, Math.PI + 0.45, n);
      }
      last = v;
    }
    function scrollTarget() {
      var r = sec.getBoundingClientRect();
      var top = header ? header.getBoundingClientRect().height : 0;
      var total = r.height - stage.offsetHeight;
      if (total <= 0) return 0;
      var p = clamp((top - r.top) / total, 0, 1);
      return clamp(p / 0.84, 0, 1) * D;
    }
    function loop() {
      raf = 0;
      if (mode !== 'scroll') return;
      target = scrollTarget();
      if (!inView) { if (t !== target) { t = target; seek(t, true); } return; }
      var dt = target - t;
      t = Math.abs(dt) < 0.4 ? target : t + dt * 0.16;
      seek(t, false);
      if (Math.abs(target - t) > 0.4) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    w.addEventListener('scroll', kick, { passive: true });
    w.addEventListener('resize', kick);

    t = target = scrollTarget();
    last = t;
    seek(t, true);

    if (hasIO) {
      new IntersectionObserver(function (es) {
        inView = es[0].isIntersecting;
        if (!inView && mode === 'play') { mode = 'scroll'; userPlay = false; }
        kick();
      }).observe(sec);
    } else { inView = true; }

    function play() {
      mode = 'play';
      userPlay = true;
      unhit();
      t = 0; last = 0;
      seek(0, true);
      var t0 = performance.now(), DUR = 5600;
      (function step(now) {
        if (mode !== 'play') return;
        var k = Math.min(1, (now - t0) / DUR);
        t = k * D;
        seek(t, false);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }
    if (replay) replay.addEventListener('click', play);
  })();

  /* ---------------------------------------------------------
     Video reel: a swipeable stack of phone frames
     --------------------------------------------------------- */
  var deckGoTo = function () {};
  (function initDeck() {
    var deck = $('#deck');
    if (!deck) return;
    var cards = $$('.phone', deck);
    var order = cards.map(function (c, i) { return i; });
    var dots = $$('#reelDots button'), idxEl = $('#reelIdx'), titleEl = $('#reelTitle'), linesEl = $('#reelLines');
    var userPaused = false, visible = false, busy = false;

    cards.forEach(function (c, i) {
      var v = $('video', c), scr = $('.phone-screen', c);
      v.controls = false;
      v.removeAttribute('controls');
      v.addEventListener('play', function () { c.classList.add('is-playing'); });
      v.addEventListener('pause', function () { c.classList.remove('is-playing'); });
      scr.setAttribute('role', 'button');
      scr.setAttribute('aria-label', 'Play or pause video ' + (i + 1) + ': ' + c.getAttribute('data-title'));
      scr.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(c); }
      });
    });

    function sync() {
      cards.forEach(function (c, i) {
        var v = $('video', c), top = i === order[0];
        if (top && visible && !reduce && !userPaused) {
          if (v.preload === 'none') v.preload = 'metadata';
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else if (!v.paused) v.pause();
      });
    }
    function layout() {
      order.forEach(function (ci, pos) {
        var c = cards[ci], top = pos === 0;
        c.setAttribute('data-pos', pos);
        c.setAttribute('aria-hidden', top ? 'false' : 'true');
        c.inert = !top;
        $('.phone-screen', c).tabIndex = top ? 0 : -1;
      });
      var ci = order[0];
      dots.forEach(function (b, i) { b.setAttribute('aria-current', i === ci ? 'true' : 'false'); });
      if (idxEl) idxEl.textContent = ci + 1;
      if (titleEl) titleEl.textContent = cards[ci].getAttribute('data-title');
      if (linesEl) linesEl.textContent = cards[ci].getAttribute('data-lines');
      sync();
    }
    function toggle(c) {
      var v = $('video', c);
      if (v.paused) {
        userPaused = false;
        if (v.preload === 'none') v.preload = 'metadata';
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else { userPaused = true; v.pause(); }
    }
    function next(dir) {
      if (busy) return;
      busy = true;
      var top = cards[order[0]];
      top.style.transform = '';
      top.classList.add(dir === 'r' ? 'fly-r' : 'fly-l');
      setTimeout(function () {
        order.push(order.shift());
        top.classList.remove('fly-l', 'fly-r');
        layout();
        setTimeout(function () { busy = false; }, 200);
      }, reduce ? 0 : 260);
    }
    function prev() {
      if (busy) return;
      busy = true;
      var ci = order.pop();
      order.unshift(ci);
      var c = cards[ci];
      c.classList.add('no-anim', 'fly-l');
      void c.offsetWidth;
      c.classList.remove('no-anim');
      requestAnimationFrame(function () {
        c.classList.remove('fly-l');
        layout();
        setTimeout(function () { busy = false; }, 260);
      });
    }
    function goTo(i) {
      if (order[0] === i) return;
      while (order[0] !== i) order.push(order.shift());
      userPaused = false;
      layout();
    }
    deckGoTo = goTo;

    var nextBtn = $('#reelNext'), prevBtn = $('#reelPrev');
    if (nextBtn) nextBtn.addEventListener('click', function () { next('l'); });
    if (prevBtn) prevBtn.addEventListener('click', prev);
    dots.forEach(function (b, i) { b.addEventListener('click', function () { goTo(i); }); });
    deck.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); next('l'); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
    });

    /* drag / swipe */
    var drag = null;
    deck.addEventListener('pointerdown', function (e) {
      var c = e.target.closest('.phone');
      if (!c || c.getAttribute('data-pos') !== '0' || busy) return;
      drag = { c: c, x0: e.clientX, y0: e.clientY, dx: 0, moved: false, id: e.pointerId };
    });
    deck.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dx = e.clientX - drag.x0;
      var dy = e.clientY - drag.y0;
      if (!drag.moved && Math.abs(drag.dx) > 8 && Math.abs(drag.dx) > Math.abs(dy)) {
        drag.moved = true;
        drag.c.classList.add('is-drag');
        try { drag.c.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      }
      if (drag.moved) drag.c.style.transform = 'translateX(' + drag.dx + 'px) rotate(' + (drag.dx / 14).toFixed(2) + 'deg)';
    });
    function end(e) {
      if (!drag) return;
      var c = drag.c, dx = drag.dx, moved = drag.moved;
      drag = null;
      c.classList.remove('is-drag');
      if (moved) {
        if (Math.abs(dx) > 70) next(dx < 0 ? 'l' : 'r');
        else c.style.transform = '';
      } else if (e.type === 'pointerup') toggle(c);
    }
    deck.addEventListener('pointerup', end);
    deck.addEventListener('pointercancel', end);

    if (hasIO) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; sync(); }, { threshold: 0.45 }).observe(deck);
    }
    layout();

    $$('[data-show-video]').forEach(function (b) {
      b.addEventListener('click', function () {
        goTo(+b.getAttribute('data-show-video'));
        var sec = $('#videos');
        if (sec) sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    });
  })();

  /* ---------------------------------------------------------
     Before / after slider
     --------------------------------------------------------- */
  (function initBA() {
    // Pointer-driven compare slider. One CSS variable (--pos) drives both the clip-path of the
    // "after" layer and the handle's transform, written once per animation frame. No layout reads
    // while dragging: the box is measured on pointerdown and on resize only.
    var ba = $('#ba');
    if (!ba) return;
    var handle = $('.ba-handle', ba);
    var pos = 50, pending = null, raf = 0, rect = null, dragId = null, intro = false;
    function paint() {
      raf = 0;
      if (pending === null) return;
      pos = pending; pending = null;
      ba.style.setProperty('--pos', pos.toFixed(2) + '%');
      var r = Math.round(pos);
      handle.setAttribute('aria-valuenow', r);
      handle.setAttribute('aria-valuetext', r + '% before');
    }
    function set(v) {
      pending = clamp(v, 0, 100);
      if (!raf) raf = requestAnimationFrame(paint);
    }
    function measure() { rect = ba.getBoundingClientRect(); }
    function fromX(x) { if (!rect || !rect.width) measure(); set((x - rect.left) / rect.width * 100); }
    ba.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      intro = false;
      measure();
      dragId = e.pointerId;
      try { ba.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
      ba.classList.add('is-drag');
      fromX(e.clientX); // a click or tap anywhere jumps the handle there
      if (e.pointerType === 'mouse') e.preventDefault(); // no text/image selection drag
    });
    ba.addEventListener('pointermove', function (e) {
      if (dragId === null || e.pointerId !== dragId) return;
      // use coalesced events when the browser batches high-rate trackpad/mouse moves
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
      fromX(evs && evs.length ? evs[evs.length - 1].clientX : e.clientX);
    });
    function end(e) {
      if (dragId === null || (e && e.pointerId !== dragId)) return;
      try { ba.releasePointerCapture(dragId); } catch (err) { /* noop */ }
      dragId = null;
      ba.classList.remove('is-drag');
    }
    ba.addEventListener('pointerup', end);
    ba.addEventListener('pointercancel', end);
    ba.addEventListener('lostpointercapture', end);
    ba.addEventListener('dragstart', function (e) { e.preventDefault(); });
    handle.addEventListener('keydown', function (e) {
      var step = e.shiftKey ? 10 : 2, v = null;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = pos - step;
      else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = pos + step;
      else if (e.key === 'Home') v = 0;
      else if (e.key === 'End') v = 100;
      if (v === null) return;
      e.preventDefault(); intro = false; set(v);
    });
    w.addEventListener('resize', function () { rect = null; });
    if (!hasIO || reduce) return;
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      intro = true;
      var t0 = performance.now(), D = 1900;
      (function step(now) {
        if (!intro || dragId !== null) return;
        var k = Math.min(1, (now - t0) / D);
        set(50 + Math.sin(k * Math.PI * 2) * 30 * (1 - k * 0.3) * (k < 1 ? 1 : 0));
        if (k < 1) requestAnimationFrame(step); else set(50);
      })(t0);
    }, { threshold: 0.6 });
    io.observe(ba);
  })();

  /* ---------------------------------------------------------
     Service-area map
     --------------------------------------------------------- */
  (function initMap() {
    var btns = $$('.town');
    if (!btns.length) return;
    var dog = $('#mapDog'), say = $('#townSay'), name = $('#townName'), cta = $('#townCta'), pins = $$('.mpin');
    var lines = {
      'Senoia': ['Senoia?', ' That’s home base. Free estimate?'],
      'Newnan': ['Newnan?', ' Yep, we work there. Free estimate?'],
      'Sharpsburg': ['Sharpsburg?', ' Yep, right down the road. Free estimate?'],
      'Peachtree City': ['Peachtree City?', ' Yep, we come over. Free estimate?'],
      'Grantville': ['Grantville?', ' Yep, we work there. Free estimate?'],
      'Hogansville': ['Hogansville?', ' Yep, we head down there. Free estimate?'],
      'Elsewhere in Coweta County': ['Somewhere else in Coweta?', ' All of the county is our backyard.']
    };
    function pick(b, quiet) {
      var t = b.getAttribute('data-town');
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      pins.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-town') === t); });
      if (dog) {
        dog.style.setProperty('--x', b.getAttribute('data-x') + '%');
        dog.style.setProperty('--y', b.getAttribute('data-y') + '%');
        dog.classList.remove('hop'); void dog.offsetWidth; dog.classList.add('hop');
      }
      if (say && lines[t]) {
        say.textContent = '';
        var bEl = d.createElement('b'); bEl.textContent = lines[t][0];
        say.appendChild(bEl);
        say.appendChild(d.createTextNode(lines[t][1]));
      }
      if (name) name.textContent = t === 'Elsewhere in Coweta County' ? 'Coweta County' : t;
      if (cta) cta.setAttribute('data-town', t);
      if (!quiet && !reduce && dog) {
        setTimeout(function () {
          var r = dog.getBoundingClientRect();
          burst(r.left + r.width / 2, r.bottom, { kind: 'leaf', n: 8, power: 160 });
        }, 700);
      }
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { pick(b); }); });
    pick(btns[0], true);
  })();

  /* ---------------------------------------------------------
     3-step estimate form (PREVIEW ONLY: nothing is sent)
     --------------------------------------------------------- */
  (function initForm() {
    var f = $('#qform');
    if (!f) return;
    var steps = $$('.qstep', f), prog = $$('.qprog li', f), status = $('#qStatus'), done = $('#qdone');
    var formDawg = $('#formDawg'), formWoof = $('.form-dawg .woof');
    var name = $('#q-name'), phone = $('#q-phone'), email = $('#q-email'), emailOpt = $('#emailOpt');
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var cur = 1;
    var headerH = function () { return header ? header.getBoundingClientRect().height : 0; };

    function show(n, focus) {
      cur = n;
      steps.forEach(function (s) { s.classList.toggle('is-current', +s.getAttribute('data-step') === n); });
      prog.forEach(function (li, i) { li.classList.toggle('on', i === n - 1); li.classList.toggle('done', i < n - 1); });
      if (status) status.textContent = 'Step ' + n + ' of 3';
      var st = steps[n - 1];
      if (!reduce && canAnimate && focus !== false) st.animate([{ opacity: 0, transform: 'translateX(26px)' }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.8,.2,1)' });
      if (focus !== false) {
        var top = f.getBoundingClientRect().top;
        if (top < headerH() || top > w.innerHeight * 0.6) w.scrollTo({ top: w.scrollY + top - headerH() - 16, behavior: reduce ? 'auto' : 'smooth' });
        $('legend', st).focus({ preventScroll: true });
      }
    }
    function setErr(input, errId, bad, msg) {
      var e = $('#' + errId);
      if (input) { if (bad) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid'); }
      if (e) { if (msg) e.textContent = msg; e.hidden = !bad; }
    }
    function radioCheck(nameAttr, errId, group) {
      var ok = !!f.querySelector('input[name="' + nameAttr + '"]:checked');
      setErr(null, errId, !ok);
      var g = $(group, f);
      if (g) g.classList.toggle('is-invalid', !ok);
      return ok ? null : f.querySelector('input[name="' + nameAttr + '"]');
    }
    function checkName() { var bad = name.value.trim().length < 2; setErr(name, 'err-name', bad); return bad ? name : null; }
    function digits() { return phone.value.replace(/\D/g, ''); }
    function checkPhone() {
      var dg = digits(), ok = dg.length === 10 || (dg.length === 11 && dg.charAt(0) === '1');
      setErr(phone, 'err-phone', !ok);
      return ok ? null : phone;
    }
    function pref() { var p = f.querySelector('input[name="contact"]:checked'); return p ? p.value : 'Text'; }
    function checkEmail() {
      var v = email.value.trim(), needs = pref() === 'Email';
      if (needs && !v) { setErr(email, 'err-email', true, 'Add your email so we can reply, or pick Text or Call above.'); return email; }
      if (v && !EMAIL_RE.test(v)) { setErr(email, 'err-email', true, 'That email doesn’t look quite right. Double-check it?'); return email; }
      setErr(email, 'err-email', false);
      return null;
    }
    function validate(n) {
      if (n === 1) return radioCheck('service', 'err-service', '.tiles--svc');
      if (n === 2) return radioCheck('town', 'err-town', '.tiles--town');
      return validate3All();
    }
    function validate3All() { var a = checkName(), b = checkPhone(), c = checkEmail(); return a || b || c; }
    function nudge(el) {
      el.focus();
      if (reduce || !canAnimate) return;
      var box = el.closest('.tiles') || el;
      box.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], { duration: 360 });
    }

    $$('.js-next', f).forEach(function (b) {
      b.addEventListener('click', function () {
        var bad = validate(cur);
        if (bad) { nudge(bad); return; }
        bark(formDawg, null);
        var r = b.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top, { kind: 'leaf', n: 10, power: 200 });
        show(cur + 1);
      });
    });
    $$('.js-back', f).forEach(function (b) { b.addEventListener('click', function () { show(Math.max(1, cur - 1)); }); });

    /* tap a job tile → hop to step 2 (pointer only, so keyboard arrows don't jump) */
    $$('.tiles--svc .tile', f).forEach(function (t) {
      t.addEventListener('click', function (e) {
        if (!e.detail) return;
        setTimeout(function () { if (cur === 1 && f.querySelector('input[name="service"]:checked')) { radioCheck('service', 'err-service', '.tiles--svc'); bark(formDawg, null); show(2); } }, 260);
      });
    });
    f.addEventListener('change', function (e) {
      var n = e.target.name;
      if (n === 'service') radioCheck('service', 'err-service', '.tiles--svc');
      if (n === 'town') radioCheck('town', 'err-town', '.tiles--town');
      if (n === 'contact') {
        var needs = pref() === 'Email';
        email.required = needs;
        if (emailOpt) emailOpt.textContent = needs ? '(needed for email replies)' : '(optional)';
        if (!$('#err-email').hidden || needs) checkEmail();
      }
    });
    name.addEventListener('blur', function () { if (name.value) checkName(); });
    phone.addEventListener('blur', function () { if (phone.value) checkPhone(); });
    email.addEventListener('blur', function () { if (email.value) checkEmail(); });
    [name, phone, email].forEach(function (el) {
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') (el === name ? checkName : el === phone ? checkPhone : checkEmail)(); });
    });
    phone.addEventListener('input', function (e) {
      if (e.inputType && e.inputType.indexOf('delete') === 0) return;
      if (phone.selectionStart !== phone.value.length) return;
      var dg = digits();
      if (dg.length === 11 && dg.charAt(0) === '1') dg = dg.slice(1);
      if (dg.length > 10) return;
      var out = dg;
      if (dg.length > 6) out = '(' + dg.slice(0, 3) + ') ' + dg.slice(3, 6) + '-' + dg.slice(6);
      else if (dg.length > 3) out = '(' + dg.slice(0, 3) + ') ' + dg.slice(3);
      phone.value = out;
    });

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var b1 = validate(1);
      if (b1) { show(1); nudge(b1); return; }
      var b2 = validate(2);
      if (b2) { show(2); nudge(b2); return; }
      var b3 = validate3All();
      if (b3) { if (cur !== 3) show(3); nudge(b3); return; }
      var fd = new FormData(f), notes = (fd.get('notes') || '').toString().trim(), em = (fd.get('email') || '').toString().trim();
      var body = 'Hi Big Dawg! Free estimate request:\n' +
        'Job: ' + fd.get('service') + '\n' +
        'Where: ' + fd.get('town') + '\n' +
        'Name: ' + name.value.trim() + '\n' +
        'Phone: ' + phone.value.trim() + '\n' +
        'Best way to reach me: ' + fd.get('contact') +
        (em ? '\nEmail: ' + em : '') +
        (notes ? '\nNotes: ' + notes : '');
      var t = $('#qdoneText');
      if (t) t.href = SMS + encodeURIComponent(body);
      f.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
      var top = done.getBoundingClientRect().top;
      if (top < headerH() || top > w.innerHeight * 0.5) w.scrollTo({ top: w.scrollY + top - headerH() - 120, behavior: reduce ? 'auto' : 'smooth' });
      setTimeout(function () {
        bark(formDawg, formWoof, { big: true });
        var r = done.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + 40, { n: 34, power: 380 });
      }, reduce ? 0 : 350);
    });
    var reset = $('#qReset');
    if (reset) reset.addEventListener('click', function () {
      f.reset();
      $$('.err', f).forEach(function (er) { er.hidden = true; });
      $$('[aria-invalid]', f).forEach(function (el) { el.removeAttribute('aria-invalid'); });
      $$('.tiles', f).forEach(function (t) { t.classList.remove('is-invalid'); });
      if (emailOpt) emailOpt.textContent = '(optional)';
      if (formWoof) formWoof.classList.remove('show');
      done.hidden = true;
      f.hidden = false;
      show(1);
    });

    /* "Free estimate for X" buttons preselect the form */
    d.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href="#quote"]');
      if (!a) return;
      var svc = a.getAttribute('data-service'), town = a.getAttribute('data-town');
      if (f.hidden) { f.hidden = false; done.hidden = true; }
      if (svc) f.elements.service.value = svc;
      if (town) f.elements.town.value = town;
      var hasS = !!f.querySelector('input[name="service"]:checked'), hasT = !!f.querySelector('input[name="town"]:checked');
      var stepN = !hasS ? 1 : !hasT ? 2 : 3;
      if (svc) radioCheck('service', 'err-service', '.tiles--svc');
      if (town) radioCheck('town', 'err-town', '.tiles--town');
      show(stepN, false);
      setTimeout(function () { $('legend', steps[stepN - 1]).focus({ preventScroll: true }); }, reduce ? 50 : 750);
    });

    show(1, false);
  })();
})();
