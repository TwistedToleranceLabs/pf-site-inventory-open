/* Comet Trail Cycles — design concept. Vanilla JS, no dependencies. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ---------- number + time formatting ---------- */
  function trim(n, d) { // round to d decimals, drop trailing zeros
    var s = (Math.round(n * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d);
    return s.indexOf('.') > -1 ? s.replace(/\.?0+$/, '') : s;
  }
  function fmtDuration(hours) {
    var total = Math.round(hours * 60);
    var h = Math.floor(total / 60), m = total % 60;
    if (h === 0) return m + ' min';
    return m === 0 ? h + ' h' : h + ' h ' + m + ' min';
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = $('.menu-btn'), nav = $('#site-nav');
  if (menuBtn && nav) {
    var setMenu = function (open) {
      menuBtn.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
      $('.menu-btn-label', menuBtn).textContent = open ? 'Close' : 'Menu';
    };
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
    });
  }

  /* ---------- hours: today + open status (regular hours, Eastern time) ---------- */
  (function hours() {
    var parts;
    try {
      parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    } catch (e) { return; }
    var get = function (t) { var p = parts.filter(function (x) { return x.type === t; })[0]; return p ? p.value : ''; };
    var dayIdx = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[get('weekday')];
    var h = parseInt(get('hour'), 10) % 24, m = parseInt(get('minute'), 10);
    if (dayIdx === undefined || isNaN(h) || isNaN(m)) return;
    var names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var closeH = dayIdx === 1 ? 17 : 18;            // Monday 10–5, Tue–Sun 10–6
    var mins = h * 60 + m, isOpen = mins >= 600 && mins < closeH * 60;
    var closeLabel = (closeH - 12) + ' PM';

    var row = $('.hours tr[data-day="' + dayIdx + '"]');
    if (row) row.classList.add('is-today');

    var status = $('[data-open-status]');
    if (status) {
      var msg;
      if (isOpen) msg = '<b>Open now</b> — until ' + closeLabel + ' today';
      else if (mins < 600) msg = '<b>Closed now</b> — opens today at 10 AM';
      else msg = '<b>Closed now</b> — opens tomorrow at 10 AM';
      status.innerHTML = msg + '<small>Based on regular hours. Holidays may differ — call to confirm.</small>';
      status.hidden = false;
    }
    var rail = $('[data-today-hours]');
    if (rail) rail.textContent = (isOpen ? 'Open now' : 'Closed now') + ' · ' + names[dayIdx] + ' 10 AM–' + closeLabel + ' (regular hours)';
    var dot = $('.hero-rail .status-dot');
    if (dot && isOpen) dot.classList.add('is-open');
  })();

  /* ---------- range fill ---------- */
  function paintRange(r) {
    var min = parseFloat(r.min), max = parseFloat(r.max), v = parseFloat(r.value);
    r.style.setProperty('--fill', ((v - min) / (max - min) * 100) + '%');
  }
  $$('input[type="range"]').forEach(function (r) { paintRange(r); r.addEventListener('input', function () { paintRange(r); }); });

  /* ---------- gentle reveal on scroll ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var targets = $$('.section-head, .plan-head, .lab-head, .rent-card, .steps, .planner, .visit-cards, .visit-photo, .board, .shop-photo, .about-photo, .about-copy');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (t) { t.classList.add('reveal'); io.observe(t); });
  }

  /* =========================================================
     RIDE PLANNER — out-and-back on the ~61-mile trail
     ========================================================= */
  var TRAIL_MI = 61;          // approximate, per brief
  var TH_FROM_EAST = 3;       // trailhead drawn near the eastern end (approximate)
  var planner = (function () {
    var hoursIn = $('#plHours'); if (!hoursIn) return null;
    var base = $('#tmBase'), ride = $('#tmRide'), comet = $('#tmComet'), th = $('#tmTrailhead');
    var thLabel = $('#tmThLabel'), turnLabel = $('#tmTurnLabel');
    var L = base.getTotalLength();
    var thPos = L * (TRAIL_MI - TH_FROM_EAST) / TRAIL_MI;
    var westMax = TRAIL_MI - TH_FROM_EAST;
    var thPt = base.getPointAtLength(thPos);
    th.setAttribute('transform', 'translate(' + thPt.x + ' ' + thPt.y + ')');
    thLabel.setAttribute('x', thPt.x + 12); thLabel.setAttribute('y', thPt.y - 22);
    var current = thPos, anim = null, gearMph = null, started = false;

    function paceValue() {
      var c = $('input[name="pace"]:checked');
      if (!c) return 10;
      return c.value === 'gear' ? (gearMph || 10) : parseFloat(c.value);
    }
    function drawAt(s) {
      var seg = Math.max(0, thPos - s);
      ride.style.strokeDasharray = '0 ' + s + ' ' + seg + ' ' + (L + 10);
      var p = base.getPointAtLength(s);
      comet.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
      comet.style.opacity = seg < 1 ? 0 : 1;
      turnLabel.setAttribute('x', Math.max(70, Math.min(930, p.x)));
      turnLabel.setAttribute('y', p.y - 26);
    }
    function animateTo(target) {
      if (anim) cancelAnimationFrame(anim);
      if (reduceMotion) { current = target; drawAt(current); return; }
      var from = current, t0 = null, dur = 750;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        current = from + (target - from) * e; drawAt(current);
        if (k < 1) anim = requestAnimationFrame(step);
      }
      anim = requestAnimationFrame(step);
    }
    function update() {
      var hrs = parseFloat(hoursIn.value), pace = paceValue();
      var total = pace * hrs, out = total / 2;
      $('#plHoursOut').textContent = fmtDuration(hrs);
      $('#plOut').textContent = trim(out, 2);
      $('#plBack').textContent = trim(out, 2);
      $('#plTotal').textContent = trim(total, 2);
      $('#plTurn').innerHTML = 'Turn around after <strong>' + fmtDuration(hrs / 2) + '</strong> of riding, at about <strong>' + trim(out, 2) + ' miles</strong> out.';
      var whole = TRAIL_MI / pace;
      $('#plWhole').innerHTML = out > westMax
        ? 'That turnaround is beyond the Alabama state line — out there the Chief Ladiga Trail takes over. The whole Silver Comet, one way, at this pace: about <strong>' + fmtDuration(whole) + '</strong>.'
        : 'The whole trail, one way, at this pace: about <strong>' + fmtDuration(whole) + '</strong> of riding.';
      turnLabel.textContent = out > westMax ? 'Alabama state line' : 'Turn around ≈ ' + trim(out, 1) + ' mi';
      var target = thPos - L * Math.min(out, westMax) / TRAIL_MI;
      if (started) animateTo(target); else { pendingTarget = target; }
    }
    var pendingTarget = thPos;
    hoursIn.addEventListener('input', update);
    $$('input[name="pace"]').forEach(function (r) { r.addEventListener('change', update); });

    drawAt(thPos);
    update();
    // first reveal: the comet runs out from the trailhead when the map scrolls into view
    var svg = $('.trailmap-svg');
    if ('IntersectionObserver' in window && !reduceMotion) {
      var o = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { started = true; animateTo(pendingTarget); o.disconnect(); }
      }, { threshold: 0.35 });
      o.observe(svg);
    } else { started = true; current = pendingTarget; drawAt(current); }

    return {
      setGearPace: function (mph) {
        gearMph = mph;
        var chip = $('.chip-gear'); chip.hidden = false;
        $('#paceGearVal').textContent = trim(mph, 1) + ' mph';
        var r = $('#paceGear'); r.checked = true;
        started = true;
        update();
        return r;
      }
    };
  })();

  /* =========================================================
     BIKE ANATOMY — hotspots, list, plain/shop talk
     ========================================================= */
  (function anatomy() {
    var list = $('#partsList'), stage = $('#bikeStage'), hsWrap = $('#hotspots'), bike = $('.bike');
    if (!list || !stage || !bike) return;
    var items = $$('li', list), talk = 'plain', idx = 0;
    var VB_W = 1040, VB_H = 630, VB_Y = -10;
    var hotspots = [], listBtns = [];

    items.forEach(function (li, i) {
      var name = $('.pl-name', li).textContent, n = i + 1;
      // hotspot on the drawing
      var hs = document.createElement('button');
      hs.type = 'button'; hs.className = 'hotspot'; hs.textContent = n;
      hs.style.left = (parseFloat(li.dataset.x) / VB_W * 100) + '%';
      hs.style.top = ((parseFloat(li.dataset.y) - VB_Y) / VB_H * 100) + '%';
      hs.setAttribute('aria-label', n + '. ' + name);
      hs.setAttribute('aria-pressed', 'false');
      hs.addEventListener('click', function () { select(i); });
      hsWrap.appendChild(hs); hotspots.push(hs);
      // list entry becomes a button
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'part-btn'; btn.setAttribute('aria-pressed', 'false');
      btn.appendChild($('.pl-n', li)); btn.appendChild($('.pl-name', li));
      li.insertBefore(btn, li.firstChild);
      btn.addEventListener('click', function () { select(i); });
      listBtns.push(btn);
    });

    hsWrap.addEventListener('keydown', function (e) {
      var k = e.key, next = null;
      if (k === 'ArrowRight' || k === 'ArrowDown') next = (idx + 1) % items.length;
      if (k === 'ArrowLeft' || k === 'ArrowUp') next = (idx - 1 + items.length) % items.length;
      if (k === 'Home') next = 0;
      if (k === 'End') next = items.length - 1;
      if (next !== null) { e.preventDefault(); select(next); hotspots[next].focus(); }
    });

    function render() {
      var li = items[idx];
      $('#ppGroup').textContent = li.dataset.group;
      $('#ppNum').textContent = idx + 1;
      $('#ppName').textContent = $('.pl-name', listBtns[idx]).textContent;
      $('#ppText').textContent = $(talk === 'plain' ? '.t-plain' : '.t-shop', li).textContent;
      $('#ppCount').textContent = (idx + 1) + ' / ' + items.length;
    }
    function select(i) {
      idx = i;
      var id = items[i].dataset.part;
      bike.classList.add('has-active');
      $$('.part', bike).forEach(function (g) { g.classList.toggle('is-active', g.getAttribute('data-part') === id); });
      hotspots.forEach(function (h, j) { h.setAttribute('aria-pressed', String(j === i)); });
      listBtns.forEach(function (b, j) { b.setAttribute('aria-pressed', String(j === i)); });
      render();
    }
    $('#ppPrev').addEventListener('click', function () { select((idx - 1 + items.length) % items.length); });
    $('#ppNext').addEventListener('click', function () { select((idx + 1) % items.length); });

    var talkBtns = $$('.talk-toggle button');
    function setTalk(mode, focus) {
      talk = mode;
      talkBtns.forEach(function (b) {
        var on = b.dataset.talk === mode;
        b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1;
        if (on && focus) b.focus();
      });
      render();
    }
    talkBtns.forEach(function (b) {
      b.addEventListener('click', function () { setTalk(b.dataset.talk); });
      b.addEventListener('keydown', function (e) {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) > -1) {
          e.preventDefault(); setTalk(talk === 'plain' ? 'shop' : 'plain', true);
        }
      });
    });
    setTalk('plain');
    select(0);
  })();

  /* =========================================================
     GEAR LAB — ratio, gear inches, development, speed
     ========================================================= */
  (function gearLab() {
    var ringIn = $('#gRing'); if (!ringIn) return;
    var cogIn = $('#gCog'), wheelIn = $('#gWheel'), cadIn = $('#gCad');
    var PITCH = 12.7;                       // mm, 1/2-inch chain pitch
    var C1 = { x: 150, y: 150 }, C2 = { x: 440, y: 150 }; // cog (rear), chainring (front)
    var gRing = $('#gvRing'), gCog = $('#gvCog'), chain = $('#gvChain'), chainB = $('#gvChainB');
    var aRing = 0, aCog = 0, chainOff = 0, running = !reduceMotion, visible = false, last = null, raf = null;
    var state = {};

    function pitchR(t) { return PITCH / (2 * Math.sin(Math.PI / t)); } // mm; drawn at 1 px per mm

    function geometry(T1, T2) {
      var r1 = pitchR(T1), r2 = pitchR(T2), d = C2.x - C1.x;
      var a = Math.asin((r2 - r1) / d), s = Math.sin(a), c = Math.cos(a);
      var p = function (C, r, sy) { return (C.x - r * s).toFixed(2) + ' ' + (C.y + sy * r * c).toFixed(2); };
      var largeRing = a > 0 ? 1 : 0, largeCog = a < 0 ? 1 : 0;
      var path = 'M' + p(C1, r1, -1) + ' L' + p(C2, r2, -1) +
        ' A' + r2.toFixed(2) + ' ' + r2.toFixed(2) + ' 0 ' + largeRing + ' 1 ' + p(C2, r2, 1) +
        ' L' + p(C1, r1, 1) +
        ' A' + r1.toFixed(2) + ' ' + r1.toFixed(2) + ' 0 ' + largeCog + ' 1 ' + p(C1, r1, -1) + ' Z';
      chain.setAttribute('d', path); chainB.setAttribute('d', path);
      function setRing(prefix, C, r, T) {
        var teeth = $('#' + prefix + 'Teeth'), body = $('#' + prefix + 'Body');
        var rt = r + 2.5; teeth.setAttribute('r', rt.toFixed(2));
        var tooth = (2 * Math.PI * rt) / T / 2;
        teeth.style.strokeDasharray = tooth.toFixed(3) + ' ' + tooth.toFixed(3);
        body.setAttribute('r', Math.max(4, r - 6).toFixed(2));
      }
      setRing('gvCog', C1, r1, T1); setRing('gvRing', C2, r2, T2);
      var mark = $('#gvCogMark'); mark.setAttribute('y2', (C1.y - Math.max(8, r1 - 10)).toFixed(1));
      var spokeR = Math.max(10, r2 - 14);
      $$('.gv-spider line').forEach(function (ln, i) {
        var ang = (-90 + i * 72) * Math.PI / 180;
        ln.setAttribute('x2', (C2.x + spokeR * Math.cos(ang)).toFixed(1));
        ln.setAttribute('y2', (C2.y + spokeR * Math.sin(ang)).toFixed(1));
      });
    }

    function compute() {
      var T2 = parseInt(ringIn.value, 10), T1 = parseInt(cogIn.value, 10);
      var D = parseFloat(wheelIn.value), cad = parseInt(cadIn.value, 10);
      var ratio = T2 / T1;
      var gi = ratio * D / 25.4;
      var dev = ratio * Math.PI * D / 1000;          // metres per crank revolution
      var kmh = dev * cad * 60 / 1000;
      var mph = kmh / 1.609344;
      state = { T1: T1, T2: T2, cad: cad, ratio: ratio, mph: mph };
      $('#gRingOut').textContent = T2 + 'T';
      $('#gCogOut').textContent = T1 + 'T';
      $('#gCadOut').textContent = cad + ' rpm';
      $('#roRatio').textContent = ratio.toFixed(2);
      $('#roGI').textContent = gi.toFixed(1);
      $('#roDev').textContent = dev.toFixed(2);
      $('#roCad').textContent = cad;
      $('#roMph').textContent = mph.toFixed(1);
      $('#roKph').textContent = kmh.toFixed(1);
      $('#gvCogLabel').textContent = T1 + 'T cog';
      $('#gvRingLabel').textContent = T2 + 'T chainring';
      $('#gFriendly').innerHTML = 'Every full turn of the pedals rolls you about <strong>' + (dev * 3.28084).toFixed(1) + ' feet</strong> (' + dev.toFixed(2) + ' m) down the trail.';
      geometry(T1, T2);
    }

    [ringIn, cogIn, cadIn].forEach(function (el) { el.addEventListener('input', compute); });
    wheelIn.addEventListener('change', compute);

    $$('.preset').forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.dataset.p.split(',');
        ringIn.value = p[0]; cogIn.value = p[1]; wheelIn.value = p[2]; cadIn.value = p[3];
        [ringIn, cogIn, cadIn].forEach(paintRange);
        compute();
      });
    });

    // spin at true cadence: chainring at cad rpm, cog at cad × ratio
    function frame(ts) {
      if (last === null) last = ts;
      var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      var rps = state.cad / 60;
      aRing = (aRing + 360 * rps * dt) % 360;
      aCog = (aCog + 360 * rps * state.ratio * dt) % 360;
      chainOff = (chainOff - rps * state.T2 * PITCH * dt) % 1000;
      gRing.setAttribute('transform', 'rotate(' + aRing.toFixed(2) + ' ' + C2.x + ' ' + C2.y + ')');
      gCog.setAttribute('transform', 'rotate(' + aCog.toFixed(2) + ' ' + C1.x + ' ' + C1.y + ')');
      chain.style.strokeDashoffset = chainOff.toFixed(2);
      raf = requestAnimationFrame(frame);
    }
    function sync() {
      var go = running && visible && !document.hidden;
      if (go && raf === null) { last = null; raf = requestAnimationFrame(frame); }
      if (!go && raf !== null) { cancelAnimationFrame(raf); raf = null; }
    }
    var playBtn = $('#gvPlay');
    if (reduceMotion) { playBtn.hidden = true; }
    else {
      playBtn.addEventListener('click', function () {
        running = !running;
        playBtn.textContent = running ? 'Pause spin' : 'Play spin';
        playBtn.setAttribute('aria-pressed', String(!running));
        sync();
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; sync(); }).observe($('.gear-viz'));
      } else { visible = true; sync(); }
      document.addEventListener('visibilitychange', sync);
    }

    $('#gToPlan').addEventListener('click', function () {
      if (!planner) return;
      var radio = planner.setGearPace(state.mph);
      var target = $('#plan');
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { radio.focus({ preventScroll: true }); }, reduceMotion ? 0 : 600);
    });

    compute();
  })();
})();
