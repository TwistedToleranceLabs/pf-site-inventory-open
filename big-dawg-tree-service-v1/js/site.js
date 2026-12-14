/* Big Dawg Tree Service — Concept V1 "Showcase"
   No libraries. Native CSS scroll-driven animations do most of the motion;
   this file adds fallbacks, the TIMBER! scrub (WAAPI), the dogs, the reel,
   the map, the lightbox and the preview-only form. */
(function () {
  'use strict';
  var d = document, html = d.documentElement, W = window;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mq(q) { return W.matchMedia ? W.matchMedia(q) : { matches: false }; }

  var reduce = mq('(prefers-reduced-motion: reduce)').matches;
  var saveData = !!(navigator.connection && navigator.connection.saveData);
  var SDA = !!(W.CSS && CSS.supports && CSS.supports('animation-timeline: view()'));
  var desktop = mq('(min-width: 960px)');
  var fine = mq('(hover: hover) and (pointer: fine)');
  var hasIO = 'IntersectionObserver' in W;
  if (!SDA) html.classList.add('no-sda');

  function tryPlay(v) {
    if (!v) return;
    try { var p = v.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
  }
  function buzz(ms) {
    var ua = navigator.userActivation;
    if (ua && !ua.hasBeenActive) return; // vibration needs a prior tap; skip the console warning
    try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
  }
  // run when the main thread is free (Safari has no requestIdleCallback: plain timeout)
  function idle(fn, ms) {
    if ('requestIdleCallback' in W) W.requestIdleCallback(fn, { timeout: ms || 1200 });
    else setTimeout(fn, ms || 1200);
  }
  function afterLoad(fn) {
    if (d.readyState === 'complete') fn(); else W.addEventListener('load', fn, { once: true });
  }

  /* ---------- one rAF-throttled scroll loop: geometry is read once at the top of
     the frame, before any subscriber writes styles, so nothing forces a sync layout ---------- */
  var subs = [], ticking = false, lastY = W.scrollY || 0, vel = 0, vh = W.innerHeight;
  var hero = $('#hero'), timberEl = $('#timber');
  var heroPinJS = !!(hero && !SDA && !reduce), timberPinned = false;
  var R = { hero: null, timber: null };
  function frame() {
    ticking = false;
    var y = W.scrollY || 0;
    vel = y - lastY; lastY = y;
    if (heroPinJS) R.hero = hero.getBoundingClientRect();
    if (timberEl) R.timber = timberEl.getBoundingClientRect();
    for (var i = 0; i < subs.length; i++) subs[i](y, vel);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  W.addEventListener('scroll', onScroll, { passive: true });
  W.addEventListener('resize', function () { vh = W.innerHeight; onScroll(); }, { passive: true });

  /* ---------- in-page jumps: render every section first so the target lands exactly
     (below-the-fold sections use content-visibility:auto until then) ---------- */
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href').length > 1) html.classList.add('cv-off');
  }, true);

  /* ---------- header ---------- */
  var hdr = $('.hdr'), menuOpen = false;
  subs.push(function (y, v) {
    hdr.classList.toggle('solid', y > 30 || menuOpen);
    if (menuOpen) return;
    if (y > 900 && v > 6) hdr.classList.add('tuck');
    else if (v < -4 || y < 300) hdr.classList.remove('tuck');
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = $('.hdr-menu'), menu = $('#menu'), main = $('#main'), foot = $('.foot');
  function setMenu(open) {
    menuOpen = open;
    menuBtn.setAttribute('aria-expanded', String(open));
    html.classList.toggle('menu-open', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(function () { requestAnimationFrame(function () { menu.classList.add('open'); }); });
      if (main) main.inert = true; if (foot) foot.inert = true;
      hdr.classList.remove('tuck'); hdr.classList.add('solid');
      var first = $('a', menu); if (first) setTimeout(function () { first.focus(); }, 60);
    } else {
      menu.classList.remove('open');
      if (main) main.inert = false; if (foot) foot.inert = false;
      setTimeout(function () { if (!menuOpen) menu.hidden = true; }, reduce ? 0 : 450);
      onScroll();
    }
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () { setMenu(!menuOpen); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) { setMenu(false); menuBtn.focus(); } });
  }

  /* ---------- hero: JS fallback for the scroll-driven mask zoom ---------- */
  if (heroPinJS) {
    hero.classList.add('js-pin');
    subs.push(function () {
      var r = R.hero;
      if (r.bottom < -50 || r.top > vh) return;
      var total = r.height - vh;
      var p = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
      hero.style.setProperty('--hp', p.toFixed(4));
    });
  }

  /* ---------- looping motion runs only on screen: .is-on un-pauses the CSS loops ---------- */
  var motionEls = $$('[data-dog], .hero-eyebrow, .hero-cue, .limb, #scene, .map');
  if (hasIO) {
    var mio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target._vis = e.isIntersecting; e.target.classList.toggle('is-on', e.isIntersecting); });
    }, { rootMargin: '40px 0px' });
    motionEls.forEach(function (el) { mio.observe(el); });
  } else motionEls.forEach(function (el) { el._vis = true; el.classList.add('is-on'); });

  /* ---------- video: play only when on screen, never with reduced motion / Save-Data.
     Hero footage (data-src) gets its sources only after load + idle; until then the poster is the fill. ---------- */
  var mediaOK = !reduce && !saveData, idleReady = false, vio = null;
  function attach(v) {
    var base = v.getAttribute('data-src');
    if (!base || v._src) return;
    v._src = true;
    ['webm', 'mp4'].forEach(function (ext) {
      var s = d.createElement('source'); s.src = base + '.' + ext; s.type = 'video/' + ext; v.appendChild(s);
    });
    v.preload = 'auto';
    v.load();
  }
  function wake(v) {
    if (!mediaOK) return;
    if (v.hasAttribute('data-src')) { if (!idleReady) return; attach(v); }
    tryPlay(v);
  }
  function watchVideo(v) {
    var wrap = v.closest('.vid');
    v.addEventListener('playing', function () { if (wrap) wrap.classList.add('playing'); });
    if (v.classList.contains('hv')) v.addEventListener('playing', function () { var hm = v.closest('.hero-media'); if (hm) hm.classList.add('is-playing'); }, { once: true });
    if (vio) vio.observe(v);
  }
  if (hasIO) {
    vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        v._vis = e.isIntersecting;
        if (e.isIntersecting) wake(v);
        else if (!v.paused) v.pause();
      });
    }, { rootMargin: '120px 0px' });
  }
  $$('.hero-media video, video[data-autoplay]').forEach(watchVideo);

  /* ---------- hero: desktop triptych (three of the owner's clips side by side) ---------- */
  var heroMedia = $('.hero-media');
  if (heroMedia && desktop.matches && W.innerWidth >= 1100 && mediaOK) {
    $$('.hv-slot', heroMedia).forEach(function (slot) {
      var n = slot.getAttribute('data-hv');
      var v = d.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true;
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
      v.preload = 'none'; v.poster = 'assets/video/' + n + '-poster.webp';
      v.width = 540; v.height = 960;
      v.setAttribute('data-src', 'assets/video/' + n);
      slot.appendChild(v);
      watchVideo(v);
    });
    heroMedia.classList.add('tri');
  }
  afterLoad(function () {
    idle(function () {
      idleReady = true;
      $$('.hero-media video').forEach(function (v) { if (v._vis) wake(v); });
    }, 1200);
  });

  /* ---------- the dogs: blink, bark, follow pointer + scroll ---------- */
  var dogs = $$('[data-dog]');
  function bark(dog) {
    if (!dog) return;
    dog.classList.remove('bark'); void dog.offsetWidth; dog.classList.add('bark');
    clearTimeout(dog._bt);
    dog._bt = setTimeout(function () { dog.classList.remove('bark'); }, 1200);
  }
  // the class is always gone (220 ms) before the next blink (>= 260 ms), so no forced reflow is needed to restart it
  function blink(dog) {
    dog.classList.add('blink');
    setTimeout(function () { dog.classList.remove('blink'); }, 220);
  }
  dogs.forEach(function (dog) {
    dog.addEventListener('click', function (e) { e.stopPropagation(); bark(dog); buzz(25); });
  });
  if (!reduce) afterLoad(function () {
    (function loop() {
      setTimeout(function () {
        dogs.forEach(function (dg, i) {
          if (!dg._vis) return; // only dogs on screen blink
          setTimeout(function () { blink(dg); if (Math.random() < .25) setTimeout(function () { blink(dg); }, 260); }, i * 140 + Math.random() * 500);
        });
        loop();
      }, 2400 + Math.random() * 3200);
    })();
  });
  var followers = $$('[data-follow]');
  function setLook(dog) {
    var v = clamp((dog._pv || 0) + (dog._sv || 0), -10, 10);
    if (v === dog._lv) return;
    dog._lv = v;
    dog.style.setProperty('--look', v.toFixed(2) + 'deg');
  }
  if (!reduce) {
    if (fine.matches) {
      var px = 0, py = 0, pq = false;
      var look = function () {
        pq = false;
        // read every rect first, then write
        var rs = followers.map(function (dog) { return dog._vis ? dog.getBoundingClientRect() : null; });
        followers.forEach(function (dog, i) {
          var r = rs[i];
          if (!r) return;
          var cx = r.left + r.width * .482, cy = r.top + r.height * .30;
          var dy = py - cy, dx = px - cx;
          // the dog faces left: pointer below = nose down (+), pointer to the right = a curious tilt back
          dog._pv = clamp(dy / 28, -9, 9) + (dx > 0 ? clamp(-dx / 120, -4, 0) : 0);
          setLook(dog);
        });
      };
      W.addEventListener('pointermove', function (e) {
        px = e.clientX; py = e.clientY;
        if (!pq) { pq = true; requestAnimationFrame(look); }
      }, { passive: true });
    }
    var settle;
    subs.push(function (y, v) {
      if (!v) return;
      followers.forEach(function (dog) { if (dog._vis) { dog._sv = clamp(v * .35, -8, 8); setLook(dog); } });
      clearTimeout(settle);
      settle = setTimeout(function () { followers.forEach(function (dog) { dog._sv = 0; setLook(dog); }); }, 180);
    });
  }

  /* ---------- sticky action bar + its little dog buddy ---------- */
  var bar = $('#actionbar'), buddy = $('.ab-buddy'), buddyT;
  if (bar) {
    subs.push(function (y, v) {
      var show = y > vh * .55;
      var inTimber = false;
      if (timberPinned && R.timber) {
        var r = R.timber;
        inTimber = r.top < 10 && r.bottom > vh - 10;
      }
      bar.classList.toggle('on', show);
      bar.classList.toggle('hide', inTimber);
      if (buddy && !reduce && show && v) {
        buddy.style.setProperty('--br', clamp(v * .8, -16, 16).toFixed(1) + 'deg');
        buddy.style.setProperty('--by', (Math.abs(v) > 12 ? -8 : 0) + 'px');
        clearTimeout(buddyT);
        buddyT = setTimeout(function () { buddy.style.setProperty('--br', '0deg'); buddy.style.setProperty('--by', '0px'); }, 200);
      }
    });
  }

  /* ---------- services: floating footage preview on desktop hover ---------- */
  var svcList = $('[data-svc-list]');
  if (svcList && desktop.matches && fine.matches) {
    html.classList.add('svc-float');
    var lastX = 0;
    $$('.svc', svcList).forEach(function (row) {
      var media = $('.svc-media', row), vid = $('video', row);
      if (vid && vio) vio.unobserve(vid); // the floating preview plays on hover only
      function on() { row.classList.add('hot'); if (vid && !reduce) tryPlay(vid); }
      function off() { row.classList.remove('hot'); if (vid) vid.pause(); }
      row.addEventListener('mouseenter', on);
      row.addEventListener('mouseleave', off);
      row.addEventListener('focusin', function () {
        var r = row.getBoundingClientRect();
        media.style.setProperty('--mx', (r.width * .8) + 'px'); media.style.setProperty('--my', (r.height / 2) + 'px');
        on();
      });
      row.addEventListener('focusout', function (e) { if (!row.contains(e.relatedTarget)) off(); });
      row.addEventListener('mousemove', function (e) {
        var r = row.getBoundingClientRect();
        var dx = e.clientX - lastX; lastX = e.clientX;
        media.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        media.style.setProperty('--my', (e.clientY - r.top) + 'px');
        media.style.setProperty('--mr', clamp(dx * .7, -12, 12).toFixed(1) + 'deg');
      });
    });
  }

  /* ---------- "free estimate for X" links preselect the service ---------- */
  var svcSelect = $('#q-service');
  $$('a[data-service]').forEach(function (a) {
    a.addEventListener('click', function () {
      var want = a.getAttribute('data-service');
      if (!svcSelect || !want) return;
      for (var i = 0; i < svcSelect.options.length; i++) {
        if (svcSelect.options[i].text === want) { svcSelect.selectedIndex = i; svcSelect.removeAttribute('aria-invalid'); var er = $('#q-service-e'); if (er) er.textContent = ''; break; }
      }
    });
  });

  /* ---------- TIMBER! scroll-scrubbed scene (WAAPI, paused + currentTime).
     The pin (layout) is set now; the ~60 animations are only built when the
     scene is about 1.5 screens away, so none of that work happens at load. ---------- */
  var scene = $('#scene');
  if (timberEl && scene && 'animate' in Element.prototype) {
    if (!reduce) { timberEl.classList.add('pin'); timberPinned = true; }
    var timberBuilt = false;
    var buildTimberOnce = function () { if (!timberBuilt) { timberBuilt = true; buildTimber(); } };
    if (hasIO) {
      var tio = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { tio.disconnect(); idle(buildTimberOnce, 250); }
      }, { rootMargin: '150% 0px' });
      tio.observe(timberEl);
    } else buildTimberOnce();
  }
  function buildTimber() {
    var D = 1000, anims = [];
    var NS = 'http://www.w3.org/2000/svg';
    function kf(steps) {
      var out = [];
      if (steps[0][0] > 0) out.push(Object.assign({ offset: 0 }, steps[0][1]));
      steps.forEach(function (s) { var o = Object.assign({ offset: s[0] }, s[1]); if (s[2]) o.easing = s[2]; out.push(o); });
      var last = steps[steps.length - 1];
      if (last[0] < 1) out.push(Object.assign({ offset: 1 }, last[1]));
      return out;
    }
    function add(el, steps) {
      if (!el) return;
      var a = el.animate(kf(steps), { duration: D, fill: 'both', easing: 'linear' });
      a.pause(); anims.push(a);
    }
    function T(x, y) { return 'translate(' + x + 'px,' + y + 'px)'; }
    function TR(y, r) { return 'translateY(' + y + 'px) rotate(' + r + 'deg)'; }
    var tree = $('#tree'), notch = $('#notch'), back = $('#backcut'), sawR = $('#sawR'), sawL = $('#sawL');
    var stump = $('#stumptop'), stamp = $('#stamp'), world = $('#world'), far = $('#far'), near = $('#near'), dz = $('#dz');
    var sdog = $('.scene-dog', scene), shead = sdog && $('.dog-head', sdog), woof = $('.scene-woof', scene);
    var chipsG = $('#chips'), fxG = $('#fx');
    var out = 'cubic-bezier(.2,.8,.2,1)';

    // saw 1: notch from the right (fall side)
    add(sawR, [[0, { transform: T(1200, 818) }], [.02, { transform: T(1200, 818) }, out], [.12, { transform: T(338, 818) }], [.27, { transform: T(338, 818) }, 'ease-in'], [.33, { transform: T(1200, 818) }]]);
    add(notch, [[0, { transform: 'scale(0)' }], [.12, { transform: 'scale(0)' }], [.27, { transform: 'scale(1)' }]]);
    // saw 2: back cut from the left
    add(sawL, [[0, { transform: T(-300, 829) }], [.33, { transform: T(-300, 829) }, out], [.41, { transform: T(298, 829) }], [.50, { transform: T(336, 829) }, 'ease-in'], [.56, { transform: T(-300, 829) }]]);
    add(back, [[0, { transform: 'scaleX(0)' }], [.41, { transform: 'scaleX(0)' }], [.50, { transform: 'scaleX(1)' }]]);
    // saw vibration while cutting
    function jitter(el, a, b) {
      var st = [[0, { transform: 'translate(0px,0px)' }], [a, { transform: 'translate(0px,0px)' }]], k = 0;
      for (var t = a + .006; t < b; t += .006) { k++; st.push([t, { transform: 'translate(' + (k % 2 ? 1.5 : -1) + 'px,' + (k % 2 ? -2.5 : 2) + 'px)' }]); }
      st.push([b, { transform: 'translate(0px,0px)' }]);
      add(el, st);
    }
    jitter($('.jit', sawR), .12, .27);
    jitter($('.jit', sawL), .41, .50);
    // wood chips
    function chips(n, ox, oy, dir, a, b) {
      for (var i = 0; i < n; i++) {
        var r = d.createElementNS(NS, 'rect');
        var w = 7 + (i % 3) * 3;
        r.setAttribute('x', ox - w / 2); r.setAttribute('y', oy - 3); r.setAttribute('width', w); r.setAttribute('height', 5 + (i % 2) * 2); r.setAttribute('rx', 1.5);
        r.setAttribute('fill', ['#f6dba8', '#d9a964', '#8a5a2a', '#f1cf94'][i % 4]);
        chipsG.appendChild(r);
        var t0 = a + (b - a - .05) * (i / n), dx = dir * (50 + ((i * 37) % 170)), up = -(40 + ((i * 53) % 130)), spin = (i % 2 ? 1 : -1) * (200 + i * 40);
        add(r, [[0, { opacity: 0, transform: 'translate(0px,0px) rotate(0deg)' }], [t0, { opacity: 0, transform: 'translate(0px,0px) rotate(0deg)' }],
          [t0 + .005, { opacity: 1, transform: 'translate(0px,0px) rotate(0deg)' }, 'ease-out'],
          [t0 + .03, { opacity: 1, transform: 'translate(' + dx * .6 + 'px,' + up + 'px) rotate(' + spin / 2 + 'deg)' }, 'ease-in'],
          [t0 + .06, { opacity: 0, transform: 'translate(' + dx + 'px,' + (60 + (i % 4) * 12) + 'px) rotate(' + spin + 'deg)' }]]);
      }
    }
    if (chipsG) { chips(16, 352, 818, 1, .12, .27); chips(12, 300, 829, -1, .41, .50); }
    // creak, fall, bounce
    add(tree, [[0, { transform: TR(0, 0) }], [.53, { transform: TR(0, 0) }], [.555, { transform: TR(0, 1.4) }], [.57, { transform: TR(0, -.4) }],
      [.59, { transform: TR(0, 2) }, 'cubic-bezier(.55,0,.95,.45)'], [.79, { transform: TR(14, 90) }, 'ease-out'],
      [.82, { transform: TR(14, 86) }, 'ease-in-out'], [.85, { transform: TR(14, 88.5) }]]);
    add(stump, [[0, { opacity: 0 }], [.59, { opacity: 0 }], [.6, { opacity: 1 }]]);
    add(dz, [[0, { opacity: .55 }], [.53, { opacity: .55 }], [.56, { opacity: 1 }], [.58, { opacity: .5 }], [.6, { opacity: 1 }], [.82, { opacity: 1 }], [.92, { opacity: .55 }]]);
    add(far, [[0, { transform: 'translateX(14px)' }], [1, { transform: 'translateX(-14px)' }]]);
    add(near, [[0, { transform: 'translateX(30px)' }], [1, { transform: 'translateX(-30px)' }]]);
    // impact
    add(world, [[0, { transform: T(0, 0) }], [.79, { transform: T(0, 0) }], [.8, { transform: T(-4, 12) }], [.815, { transform: T(5, -7) }], [.83, { transform: T(-3, 5) }], [.85, { transform: T(0, 0) }]]);
    add(stamp, [[0, { opacity: 0, transform: 'scale(2.6)' }], [.795, { opacity: 0, transform: 'scale(2.6)' }, 'cubic-bezier(.5,0,.9,.6)'], [.825, { opacity: 1, transform: 'scale(.9)' }, 'ease-out'], [.85, { opacity: 1, transform: 'scale(1)' }]]);
    if (fxG) {
      for (var i = 0; i < 9; i++) {
        var c = d.createElementNS(NS, 'circle');
        c.setAttribute('cx', 540 + i * 55); c.setAttribute('cy', 858); c.setAttribute('r', 22 + (i % 3) * 7); c.setAttribute('fill', '#cdbf9a');
        fxG.appendChild(c);
        var dx = (i - 4) * 14, dy = -(40 + (i % 3) * 18), t0 = .795 + (i % 4) * .004;
        add(c, [[0, { opacity: 0, transform: 'translate(0px,0px) scale(.3)' }], [t0, { opacity: 0, transform: 'translate(0px,0px) scale(.3)' }],
          [t0 + .005, { opacity: .85, transform: 'translate(0px,0px) scale(.5)' }, 'ease-out'], [t0 + .13, { opacity: 0, transform: T(dx, dy) + ' scale(1.8)' }]]);
      }
      for (var j = 0; j < 12; j++) {
        var lf = d.createElementNS(NS, 'path');
        var lx = 740 + j * 20, ly = 800 - (j % 3) * 20;
        lf.setAttribute('d', 'M' + lx + ' ' + ly + 'q8 -9 16 0q-8 9 -16 0z');
        lf.setAttribute('fill', j % 2 ? '#2b8f34' : '#56c450'); lf.setAttribute('stroke', '#0a3a0b'); lf.setAttribute('stroke-width', '2');
        fxG.appendChild(lf);
        var ldx = (j % 2 ? 1 : -1) * (30 + j * 9), lup = -(110 + (j * 29) % 120);
        add(lf, [[0, { opacity: 0, transform: 'translate(0px,0px) rotate(0deg)' }], [.795, { opacity: 0, transform: 'translate(0px,0px) rotate(0deg)' }],
          [.8, { opacity: 1, transform: 'translate(0px,0px) rotate(0deg)' }, 'ease-out'],
          [.87, { opacity: 1, transform: 'translate(' + ldx * .6 + 'px,' + lup + 'px) rotate(' + (j * 60) + 'deg)' }, 'ease-in'],
          [.97, { opacity: 0, transform: 'translate(' + ldx + 'px,40px) rotate(' + (j * 140) + 'deg)' }]]);
      }
    }
    // the dog watches it all, then barks
    add(shead, [[0, { transform: 'rotate(0deg)' }], [.08, { transform: 'rotate(-5deg)' }], [.6, { transform: 'rotate(-5deg)' }, 'ease-in'], [.79, { transform: 'rotate(7deg)' }, 'ease-out'], [.95, { transform: 'rotate(0deg)' }]]);
    add(woof, [[0, { opacity: 0, transform: 'scale(.3) rotate(-14deg)' }], [.81, { opacity: 0, transform: 'scale(.3) rotate(-14deg)' }], [.84, { opacity: 1, transform: 'scale(1.12) rotate(-5deg)' }], [.86, { opacity: 1, transform: 'scale(1) rotate(-7deg)' }]]);

    var replay = $('#timber-replay'), replayLabel = replay && $('span', replay);
    var shown = 0, target = 0, auto = false, autoStart = 0, AUTO = 4600, raf = 0, armed = true;
    function setT(p) {
      var t = p * D;
      for (var k = 0; k < anims.length; k++) anims[k].currentTime = t;
      scene.style.setProperty('--tp', p.toFixed(3));
      if (p >= .8 && armed) { armed = false; if (!reduce) { bark(sdog); buzz([20, 40, 30]); } }
      if (p < .7) armed = true;
    }
    function measure(r) {
      r = r || timberEl.getBoundingClientRect();
      var total = r.height - vh;
      if (total <= 0) return r.top < vh * .4 ? 1 : 0;
      return clamp((-r.top / total) / .88, 0, 1);
    }
    function tick(now) {
      raf = 0;
      if (auto) {
        var k = clamp((now - autoStart) / AUTO, 0, 1);
        shown = target = k;
        if (k >= 1) auto = false;
      } else {
        shown += (target - shown) * .14;
        if (Math.abs(target - shown) < .0006) shown = target;
      }
      setT(shown);
      if (auto || shown !== target) raf = requestAnimationFrame(tick);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(tick); }

    if (reduce) {
      shown = 1; setT(1);
      if (replayLabel) replayLabel.textContent = 'Stand it back up';
      replay && replay.addEventListener('click', function () {
        shown = shown > .5 ? 0 : 1; setT(shown);
        replayLabel.textContent = shown ? 'Stand it back up' : 'Drop it';
      });
    } else {
      var lastMeasure = -1;
      subs.push(function () {
        var r = R.timber;
        if (!r || r.bottom < -100 || r.top > vh + 100) return;
        var m = measure(r);
        if (auto) { lastMeasure = m; return; }
        if (lastMeasure === -1 || Math.abs(m - lastMeasure) > .0005) { target = m; lastMeasure = m; kick(); }
      });
      target = shown = measure(); setT(shown);
      var play = function () { auto = true; autoStart = performance.now(); armed = true; kick(); };
      replay && replay.addEventListener('click', play);
      scene.addEventListener('click', play);
    }
  }

  /* ---------- video reel ---------- */
  var track = $('[data-reel]');
  if (track) {
    var phones = $$('.phone', track);
    phones.forEach(function (btn) {
      var v = $('video', btn), bar2 = $('.clip-bar i', btn), title = $('.clip-t', btn.closest('.clip')).textContent;
      v.addEventListener('playing', function () {
        btn.classList.add('playing', 'started'); btn.setAttribute('aria-pressed', 'true'); btn.setAttribute('aria-label', 'Pause clip: ' + title);
      });
      v.addEventListener('pause', function () {
        btn.classList.remove('playing'); btn.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-label', 'Play clip: ' + title);
      });
      v.addEventListener('timeupdate', function () { if (v.duration) bar2.style.transform = 'scaleX(' + (v.currentTime / v.duration).toFixed(3) + ')'; });
      btn.addEventListener('click', function () {
        if (v.paused) { phones.forEach(function (o) { if (o !== btn) $('video', o).pause(); }); btn._userPaused = false; tryPlay(v); }
        else { v.pause(); btn._userPaused = true; }
      });
      if (fine.matches) {
        btn.addEventListener('mouseenter', function () { if (!reduce && !btn._userPaused) tryPlay(v); });
        btn.addEventListener('mouseleave', function () { if (!btn._sticky) v.pause(); });
        btn.addEventListener('click', function () { btn._sticky = !v.paused || btn._sticky; });
      }
    });
    if (hasIO && !reduce && !saveData && !mq('(min-width: 1200px)').matches) {
      var rio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var btn = e.target, v = $('video', btn);
          if (e.intersectionRatio >= .75) {
            if (!btn._userPaused) { phones.forEach(function (o) { if (o !== btn) $('video', o).pause(); }); tryPlay(v); }
          } else v.pause();
        });
      }, { threshold: [0, .75] });
      phones.forEach(function (p) { rio.observe(p); });
    }
    $$('.reel-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = $('.clip', track), step = c ? c.getBoundingClientRect().width + 18 : 300;
        track.scrollBy({ left: step * Number(b.getAttribute('data-dir')), behavior: reduce ? 'auto' : 'smooth' });
      });
    });
  }

  /* ---------- photo lightbox ---------- */
  var lb = $('#lb'), items = $$('.pw-btn'), cur = 0;
  if (lb && lb.showModal && items.length) {
    var big = $('.lb-img', lb), cap = $('.lb-cap', lb);
    function largest(srcset) { if (!srcset) return ''; var parts = srcset.split(','); return parts[parts.length - 1].trim().split(/\s+/)[0]; }
    function show(i) {
      cur = (i + items.length) % items.length;
      var it = items[cur], img = $('img', it), webp = $('source[type="image/webp"]', it);
      big.width = img.width ? img.getAttribute('width') : 1200; big.height = img.getAttribute('height') || 1600;
      big.src = largest(webp ? webp.getAttribute('srcset') : img.getAttribute('srcset')) || img.currentSrc || img.src;
      big.alt = img.alt; cap.textContent = img.alt + '  ·  ' + (cur + 1) + ' / ' + items.length;
      if (!lb.open) lb.showModal();
    }
    items.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    $('.lb-x', lb).addEventListener('click', function () { lb.close(); });
    $('.lb-prev', lb).addEventListener('click', function () { show(cur - 1); });
    $('.lb-next', lb).addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
    lb.addEventListener('close', function () { items[cur].focus(); });
    var sx = 0;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
  }

  /* ---------- service area map ---------- */
  var chips = $$('.chip'), say = $('.area-say'), towns = $$('.map .town'), county = $('.map .county');
  var NAMES = { senoia: 'Senoia: home base.', newnan: 'Newnan: yes, we work here.', sharpsburg: 'Sharpsburg: yes, we work here.', ptc: 'Peachtree City: yes, we work here.', grantville: 'Grantville: yes, we work here.', hogansville: 'Hogansville: yes, we work here.', county: 'All of Coweta County: yes, the whole county.' };
  function pick(key) {
    chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c.getAttribute('data-town') === key)); });
    towns.forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-town') === key); });
    if (county) county.classList.toggle('on', key === 'county');
    if (say) {
      say.textContent = NAMES[key] + ' Call or text ';
      var a = d.createElement('a'); a.href = 'tel:+16786737839'; a.textContent = '(678) 673-7839';
      say.appendChild(a); say.appendChild(d.createTextNode('.'));
    }
  }
  chips.forEach(function (c) { c.addEventListener('click', function () { pick(c.getAttribute('data-town')); }); });
  towns.forEach(function (t) { t.addEventListener('click', function () { pick(t.getAttribute('data-town')); }); });

  /* ---------- quote form (PREVIEW ONLY: never sends anything) ---------- */
  var form = $('#quote'), done = $('#quote-done');
  if (form && done) {
    var F = function (n) { return form.elements.namedItem(n); };
    function digits(s) { return (s || '').replace(/\D/g, ''); }
    function ten(s) { var n = digits(s); if (n.length === 11 && n.charAt(0) === '1') n = n.slice(1); return n; }
    function fmt(s) { var n = ten(s); return n.length === 10 ? '(' + n.slice(0, 3) + ') ' + n.slice(3, 6) + '-' + n.slice(6) : s; }
    var emailPick = $('#q-c-email');
    var rules = {
      name: function (v) { return v.trim().length < 2 ? 'Add your name so we know who to ask for.' : ''; },
      phone: function (v) { return ten(v).length !== 10 ? 'Add a 10-digit phone number, area code first.' : ''; },
      town: function (v) { return v ? '' : 'Pick your town, or "Somewhere else".'; },
      service: function (v) { return v ? '' : 'Pick a service, or "Not sure".'; },
      email: function (v) { if (!emailPick.checked) return ''; return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Add your email so we can reply, or pick Text or Call.'; }
    };
    function check(n, showIt) {
      var el = F(n), msg = rules[n](el.value), err = $('#' + el.id + '-e');
      if (showIt) {
        if (err) err.textContent = msg;
        if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
      }
      return !msg;
    }
    Object.keys(rules).forEach(function (n) {
      var el = F(n);
      el.addEventListener('blur', function () {
        if (n === 'phone' && el.value) el.value = fmt(el.value);
        if (el.value || el.getAttribute('data-touched')) check(n, true);
        el.setAttribute('data-touched', '1');
      });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) check(n, true); });
      el.addEventListener('change', function () { if (el.tagName === 'SELECT') check(n, true); });
    });
    $$('input[name="contact"]', form).forEach(function (r) { r.addEventListener('change', function () { if (!emailPick.checked) { F('email').removeAttribute('aria-invalid'); $('#q-email-e').textContent = ''; } }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      Object.keys(rules).forEach(function (n) { if (!check(n, true) && !first) first = F(n); });
      if (first) { first.focus(); return; }
      var name = F('name').value.trim().split(/\s+/)[0];
      var how = (form.querySelector('input[name="contact"]:checked') || {}).value || 'Text';
      var phone = fmt(F('phone').value), svc = F('service').value, town = F('town').value;
      var what = svc === 'Not sure' ? 'your job' : svc.toLowerCase();
      var where = town === 'Somewhere else' ? 'your area' : town === 'Elsewhere in Coweta County' ? 'Coweta County' : town;
      var reach = how === 'Email' ? 'email you at ' + F('email').value.trim() : (how === 'Call' ? 'call you at ' : 'text you at ') + phone;
      $('#done-sum').textContent = 'Thanks, ' + name + '. On the live site, Big Dawg would ' + reach + ' about ' + what + ' in ' + where + '.';
      form.hidden = true; done.hidden = false;
      done.focus({ preventScroll: true });
      done.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      setTimeout(function () { bark($('.done-dog', done)); }, 450);
    });
    $('#quote-again').addEventListener('click', function () { done.hidden = true; form.hidden = false; F('name').focus(); });
    if (bar) {
      form.addEventListener('focusin', function (e) { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) bar.classList.add('kb'); });
      form.addEventListener('focusout', function () { setTimeout(function () { if (!form.contains(d.activeElement)) bar.classList.remove('kb'); }, 50); });
    }
  }

  /* ---------- reveal fallback when CSS scroll-driven animations are missing ---------- */
  if (!SDA) {
    var rvs = $$('.rv');
    if (hasIO && !reduce) {
      var ro = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } });
      }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
      rvs.forEach(function (el) { ro.observe(el); });
    } else rvs.forEach(function (el) { el.classList.add('in'); });
  }

  requestAnimationFrame(frame);
})();

/* ---------- wood ribbons: two live-edge veneer "caution tapes" blowing across and weaving.
   Built once as SVG, then each frame only rewrites path data + offsets (no layout outside the SVG).
   Weave: ribbon A is drawn under B, then A is drawn again on top, clipped to every other crossing,
   so A goes over at one crossing and under at the next. Runs only while on screen; static frame (still woven)
   with reduced motion. ---------- */
(function () {
  'use strict';
  var d = document, W = window, host = d.querySelector('[data-ribbons]');
  if (!host) return;
  var svg = host.querySelector('svg'), NS = 'http://www.w3.org/2000/svg';
  var reduce = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TXT = [
    'Tree removal \u2736 Trimming & pruning \u2736 Storm & emergency 24/7 \u2736 Land & lot clearing \u2736 Haul-off & clean-up \u2736 ',
    'Senoia \u2736 Newnan \u2736 Sharpsburg \u2736 Peachtree City \u2736 Grantville \u2736 Hogansville \u2736 All of Coweta County \u2736 Storm calls 24/7 \u2736 Free on-site estimates \u2736 '
  ];
  function el(n, a, p) {
    var e = d.createElementNS(NS, n);
    for (var k in a) e.setAttribute(k, a[k]);
    if (p) p.appendChild(e);
    return e;
  }
  var defs = el('defs', {}, svg);
  // fine fibre texture (4 KB webp), one pattern per ribbon so they don't look cloned
  var pats = [0, 1].map(function (i) {
    var pt = el('pattern', { id: 'rbw' + i, patternUnits: 'userSpaceOnUse', width: 512, height: 128 }, defs);
    el('image', { width: 512, height: 128, preserveAspectRatio: 'none' }, pt); // href set when the ribbons first come into view
    return pt;
  });
  var blur = el('filter', { id: 'rbsh', x: '-5%', y: '-40%', width: '110%', height: '180%' }, defs);
  el('feGaussianBlur', { stdDeviation: 4 }, blur);
  // light/dark rolling across the twists of the tape
  var shades = [0, 1].map(function (i) {
    var g = el('linearGradient', { id: 'rbs' + i, gradientUnits: 'userSpaceOnUse', spreadMethod: 'repeat', x1: 0, y1: 0, x2: 600, y2: 0 }, defs);
    [[0, '#fff3d6', .2], [.25, '#fff3d6', 0], [.5, '#1a0c03', .22], [.75, '#1a0c03', 0], [1, '#fff3d6', .2]].forEach(function (s) {
      el('stop', { offset: s[0], 'stop-color': s[1], 'stop-opacity': s[2] }, g);
    });
    return g;
  });
  var clip = el('clipPath', { id: 'rbclip' }, defs), clipP = el('path', {}, clip);

  var GRAIN = [ // offset across width (-1..1), colour, opacity, stroke width, dash pattern
    [-.5, '#6e3b14', .7, 1.3, '220 14 90 6 340 22'], [-.3, '#a8692f', .6, .9, '120 30 260 10'],
    [-.14, '#5e3210', .55, 1.6, '400 18 60 9 150 12'], [.02, '#e2b07a', .7, .8, '90 20 300 14'],
    [.18, '#6e3b14', .6, 1.2, '260 12 120 26'], [.32, '#5e3210', .5, 1.8, '500 30 80 8'], [.44, '#e2b07a', .5, .7, '160 40 220 20']
  ];
  var shG = el('g', {}, svg), layers = [];
  var R = [0, 1].map(function (i) {
    var g = el('g', { id: 'rb' + i }), r = { g: g };
    layers.push(g);
    r.shadow = el('path', { id: 'rsh' + i, fill: '#000', 'fill-opacity': .5, filter: 'url(#rbsh)' }, shG);
    r.bark = el('path', { id: 'rbo' + i, fill: '#3b2213' }, g);
    el('use', { href: '#rbo' + i }, el('clipPath', { id: 'rco' + i }, defs));
    r.barkHi = el('path', { fill: 'none', stroke: '#6b4428', 'stroke-width': 1, 'stroke-dasharray': '3 5 1 7', 'stroke-opacity': .8 }, g);
    r.wood = el('path', { fill: 'url(#rbw' + i + ')' }, g);
    r.tint = el('path', { fill: i ? '#a45f24' : '#c88a48', 'fill-opacity': i ? .2 : .08 }, g);
    r.shade = el('path', { fill: 'url(#rbs' + i + ')' }, g);
    r.grain = GRAIN.map(function (q) {
      return el('path', { fill: 'none', stroke: q[1], 'stroke-opacity': q[2], 'stroke-width': q[3], 'stroke-dasharray': q[4], 'stroke-linecap': 'round' }, g);
    });
    r.sap = el('path', { fill: 'none', stroke: '#f0cf98', 'stroke-opacity': .75, 'stroke-width': 1.4 }, g);
    r.hzB = el('path', { fill: 'none', stroke: '#141007' }, g);
    r.hzY = el('path', { fill: 'none', stroke: '#ffc543' }, g);
    r.base = el('path', { id: 'rbp' + i, fill: 'none' }, g);
    r.text = el('text', { 'class': 'rb-txt' }, g);
    r.tp = el('textPath', { href: '#rbp' + i }, r.text);
    return r;
  });
  // stack: shadows | A | B's shadow on A | B | (every other crossing) A's shadow on B + A again.
  // Only unfiltered paint is duplicated across the crossing clip, so no seam where it starts.
  svg.appendChild(layers[0]);
  el('use', { href: '#rsh1', 'clip-path': 'url(#rco0)' }, svg);
  svg.appendChild(layers[1]);
  var top = el('g', { 'clip-path': 'url(#rbclip)' }, svg);
  el('use', { href: '#rsh0', 'clip-path': 'url(#rco1)' }, top);
  el('use', { href: '#rb0' }, top);

  var Wd, H, w0, A, Bv, k, lam, fs, hz, unit = [600, 600], N, step = 6, xs;
  function layout() {
    Wd = svg.clientWidth; H = svg.clientHeight;
    if (!Wd || !H) return false;
    w0 = Math.max(38, Math.min(66, H * .225));
    A = w0 * .9; Bv = w0 * .22;
    lam = Math.max(340, Math.min(760, Wd * .44)); k = 2 * Math.PI / lam;
    fs = Math.round(w0 * .4); hz = Math.max(3.5, w0 * .085);
    xs = []; for (var x = -60; x <= Wd + 60; x += step) xs.push(x);
    N = xs.length;
    R.forEach(function (r, i) {
      r.text.setAttribute('font-size', fs);
      r.text.setAttribute('stroke-width', Math.max(1, fs * .07));
      r.hzB.setAttribute('stroke-width', hz);
      r.hzY.setAttribute('stroke-width', hz * .62);
      r.hzY.setAttribute('stroke-dasharray', (hz * 1.5).toFixed(1) + ' ' + (hz * 1.5).toFixed(1));
      var ph = w0 * 2.3;  // fibre texture scaled to the ribbon
      pats[i].setAttribute('width', ph * 4); pats[i].setAttribute('height', ph);
      pats[i].firstChild.setAttribute('width', ph * 4); pats[i].firstChild.setAttribute('height', ph);
      shades[i].setAttribute('x2', lam);
      // one copy of the copy, measured, then repeated enough to always cover the path
      r.tp.textContent = TXT[i];
      var u = 0; try { u = r.text.getComputedTextLength(); } catch (e) {}
      unit[i] = u > 50 ? u : TXT[i].length * fs * .62;
      var n = Math.ceil((Wd + 400) / unit[i]) + 2, t = '';
      for (var j = 0; j < n; j++) t += TXT[i];
      r.tp.textContent = t;
    });
    return true;
  }
  function edge(u) { return 3.4 * Math.sin(u / 31) + 2 * Math.sin(u / 11.3 + 1.3) + 1.1 * Math.sin(u / 4.1 + 2.1) + .6 * Math.sin(u / 1.7) + 2.2 * Math.max(0, Math.sin(u / 57 + 4)) * Math.sin(u / 3.3); }
  function barkT(u) { return Math.max(1.5, w0 * .1 + 2.2 * Math.sin(u / 17 + .5) + 1.2 * Math.sin(u / 6.3) + .7 * Math.sin(u / 2.3)); }
  function mod(a, b) { return ((a % b) + b) % b; }
  function f1(v) { return Math.round(v * 10) / 10; }
  function line(pts, off, sx, sy) {
    var s = '';
    for (var j = 0; j < N; j++) { var q = pts[j]; s += (j ? 'L' : 'M') + f1(q.x + q.nx * off(j) + (sx || 0)) + ' ' + f1(q.y + q.ny * off(j) + (sy || 0)); }
    return s;
  }
  function draw(t) {
    var wt = t * 2 * Math.PI / 7.5;           // wave phase (one gust cycle ~7.5 s)
    var sc = [t * 46, -t * 38];               // text + wood travel along each ribbon (px/s), opposite ways
    for (var i = 0; i < 2; i++) {
      var r = R[i], s = i ? -1 : 1, pts = [], S = 0, j, q;
      for (j = 0; j < N; j++) {
        var x = xs[j];
        var c = H / 2 - 4 + Bv * Math.sin(.55 * k * x + .4 * wt) + A * .12 * Math.sin(2.1 * k * x + 1.7 * wt); // shared flutter keeps the crossings put
        var am = A * (1 + .16 * Math.sin(.37 * k * x + .6 * wt));
        pts.push({ x: x, y: c + s * am * Math.sin(k * x - wt) });
      }
      for (j = 0; j < N; j++) {
        q = pts[j];
        var a = pts[Math.max(0, j - 1)], b = pts[Math.min(N - 1, j + 1)];
        var tx = b.x - a.x, ty = b.y - a.y, L = Math.sqrt(tx * tx + ty * ty) || 1;
        q.nx = -ty / L; q.ny = tx / L;             // points "down" the ribbon (toward the clean edge)
        if (j) { var dx = q.x - pts[j - 1].x, dy = q.y - pts[j - 1].y; S += Math.sqrt(dx * dx + dy * dy); }
        q.s = S;
        var u = S + sc[i] + i * 977;               // material coordinate: the live edge travels with the wood
        q.h = w0 / 2 * (.9 + .1 * Math.cos(1.3 * k * q.x - 1.1 * wt + i * 2)); // slight twist as it blows
        q.top = -(q.h + edge(u) * w0 / 62);     // live edge (irregular)
        q.bk = barkT(u);
      }
      var half = w0 / 2;
      var top = function (j) { return pts[j].top; };
      var inner = function (j) { return pts[j].top + pts[j].bk; };
      var bot = function (j) { return pts[j].h; };
      var back = function (fn) { var s2 = ''; for (var j = N - 1; j >= 0; j--) { var q = pts[j]; s2 += 'L' + f1(q.x + q.nx * fn(j)) + ' ' + f1(q.y + q.ny * fn(j)); } return s2; };
      var outline = line(pts, top) + back(bot) + 'Z';
      var woodD = line(pts, inner) + back(bot) + 'Z';
      r.shadow.setAttribute('d', line(pts, top, 2, w0 * .2) + (function () { var s2 = ''; for (var j = N - 1; j >= 0; j--) { var q = pts[j]; s2 += 'L' + f1(q.x + q.nx * q.h + 2) + ' ' + f1(q.y + q.ny * q.h + w0 * .2); } return s2; })() + 'Z');
      r.bark.setAttribute('d', outline);
      r.barkHi.setAttribute('d', line(pts, function (j) { return pts[j].top + pts[j].bk * .45; }));
      r.wood.setAttribute('d', woodD);
      r.tint.setAttribute('d', woodD);
      r.shade.setAttribute('d', woodD);
      r.sap.setAttribute('d', line(pts, function (j) { return inner(j) + .7; }));
      var hzo = half - hz / 2 - .5;
      var hzD = line(pts, function (j) { return pts[j].h - hz / 2 - .5; });
      r.hzB.setAttribute('d', hzD); r.hzY.setAttribute('d', hzD);
      r.hzY.setAttribute('stroke-dashoffset', f1(sc[i]));
      var avail = half - hz - 1, inTop = -half + w0 * .1;
      r.grain.forEach(function (gp, gi) {
        var o = GRAIN[gi][0] * half * .92;
        if (o < inTop + 3) o = inTop + 3; if (o > avail - 2) o = avail - 2;
        gp.setAttribute('d', line(pts, function (j) { return o * pts[j].h / half; }));
        gp.setAttribute('stroke-dashoffset', f1(sc[i] + gi * 131));
      });
      // text baseline: offset so glyphs sit centred in the wood between bark and hazard band
      var tb = (inTop + avail) / 2 + fs * .36;
      r.base.setAttribute('d', line(pts, function (j) { return (tb - fs * .36) * pts[j].h / half + fs * .36; }));
      r.tp.setAttribute('startOffset', f1(-mod(sc[i], unit[i])));
      pats[i].setAttribute('patternTransform', 'translate(' + f1(-mod(sc[i] * (i ? -1 : 1), 2048)) + ' ' + (i * 37) + ')');
      shades[i].setAttribute('gradientTransform', 'translate(' + f1(wt / k + i * lam / 2) + ' 0)');
    }
    // crossings where sin(kx - wt) = 0  ->  x = (n*pi + wt)/k ; ribbon A goes over at even n
    var cd = '', q4 = lam / 4, n0 = Math.floor((-80 * k - wt) / Math.PI), n1 = Math.ceil(((Wd + 80) * k - wt) / Math.PI);
    for (var n = n0; n <= n1; n++) {
      if (mod(n, 2)) continue;
      var xc = (n * Math.PI + wt) / k;
      var xl = Math.round(xc - q4), xr = Math.round(xc + q4); // whole pixels: no anti-aliased seam where the copy starts
      cd += 'M' + xl + ' -60H' + xr + 'V' + (H + 60) + 'H' + xl + 'Z';
    }
    clipP.setAttribute('d', cd || 'M0 0Z');
  }
  var on = false, raf = 0, t0 = 0, tAcc = 2.2, last = 0;
  function tick(now) {
    raf = 0;
    if (!on) return;
    if (last) tAcc += Math.min(.05, (now - last) / 1000);
    last = now;
    draw(tAcc);
    raf = requestAnimationFrame(tick);
  }
  function start() { if (reduce || raf) return; last = 0; raf = requestAnimationFrame(tick); }
  var built = false;
  function build() { // first approach only: measure, texture, first frame (keeps this work off the page-load path)
    if (built) return true;
    if (!layout()) return false;
    built = true; rw = svg.clientWidth;
    pats.forEach(function (pt) { pt.firstChild.setAttribute('href', 'assets/wood-grain.webp'); });
    draw(tAcc);
    return true;
  }
  function init() {
    if ('IntersectionObserver' in W) {
      new IntersectionObserver(function (es) {
        var vis = es[0].isIntersecting;
        if (vis && !build()) return;
        on = vis && !reduce;
        host.classList.toggle('is-on', on);
        if (on) start();
      }, { rootMargin: '300px 0px' }).observe(host);
    } else if (build()) { on = !reduce; start(); }
  }
  var rw = 0;
  W.addEventListener('resize', function () {
    if (!built || svg.clientWidth === rw) return;
    rw = svg.clientWidth;
    if (layout()) draw(tAcc);
  });
  // measure text after the slab font is ready so the repeat unit is exact
  if (d.fonts && d.fonts.load) d.fonts.load('400 20px "Alfa Slab One"').then(init, init); else init();
})();
