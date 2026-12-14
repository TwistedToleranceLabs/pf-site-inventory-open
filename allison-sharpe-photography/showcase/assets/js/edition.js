/* ==========================================================================
   The Edition · motion layer
   - Base behaviour (works with motion off): folio, progress, season colours,
     look switching, print lifting, motion toggle.
   - Motion (gsap.matchMedia, fully revertible): intro, cover expansion,
     SplitText line masks, curtain + "developing" reveals, ONE pinned
     horizontal season strip (desktop only), prints drift/parallax, ticker,
     DrawSVG doodles + signature, contextual cursor (fine pointers only).
   Animated properties: transform + opacity (DrawSVG strokes excepted).
   ========================================================================== */
(() => {
  'use strict';
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const mqReduce = matchMedia('(prefers-reduced-motion: reduce)');
  const phoneMQ = matchMedia('(max-width: 899.98px)'); // minor polish #2

  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    root.classList.remove('motion');
    return;
  }
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, Flip);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const motionOn = () => root.dataset.motion !== 'off' && (!mqReduce.matches || root.dataset.motion === 'force');
  let pinned = false;      // desktop horizontal seasons active?
  let mm = null;           // motion matchMedia
  let base = [];           // base ScrollTriggers

  /* ----------------------------------------------------------------------
     Folio (press bar), progress, seasons colour
     ---------------------------------------------------------------------- */
  const folioEl = $('.press__sec');
  let folioNow = folioEl.textContent;
  function setFolio(text) {
    if (!text || text === folioNow) return;
    folioNow = text;
    folioEl.textContent = text;
    if (motionOn()) gsap.fromTo(folioEl, { yPercent: 70, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .5, ease: 'power3.out', overwrite: true });
  }

  const prog = $('.press__prog i');
  const seasonsEl = $('.seasons');
  const bgLayers = $$('.seasons__bg i');
  const bgWrap = $('.seasons__bg');
  const roll = $('.seasons__now-roll');
  let seasonNow = -1;
  function setSeason(i) {
    if (i === seasonNow) return;
    seasonNow = i;
    bgWrap.classList.add('is-set');
    bgLayers.forEach((l, k) => l.classList.toggle('is-on', k === i));
    seasonsEl.classList.toggle('is-dark', i === 2);
    if (roll) gsap.to(roll, { yPercent: -20 * i, duration: motionOn() ? .7 : 0, ease: 'expo.out', overwrite: true });
  }

  /* ----------------------------------------------------------------------
     Meet the look: active portrait
     ---------------------------------------------------------------------- */
  const lookBtns = $$('.look');
  const lookImgs = $$('.look-img');
  const lookRoll = $('.looks__count-roll');
  function setLook(i) {
    lookBtns.forEach((b, k) => { b.classList.toggle('is-on', k === i); b.setAttribute('aria-pressed', k === i); });
    lookImgs.forEach((f, k) => f.classList.toggle('is-on', k === i));
    if (lookRoll) lookRoll.style.setProperty('--i', i);
    $$('span', lookRoll).forEach(s => s.style.setProperty('--i', i));
  }
  lookBtns.forEach((b, i) => {
    b.setAttribute('aria-pressed', i === 0);
    b.addEventListener('click', () => setLook(i));
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') setLook(i); });
    b.addEventListener('focus', () => setLook(i));
  });

  function buildBase() {
    base.forEach(t => t.kill());
    base = [];
    const desk = innerWidth >= 1024;
    // page progress hairline
    base.push(ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { prog.style.transform = `scaleX(${s.progress.toFixed(4)})`; } }));
    // section folios
    $$('main > section[data-folio], .foot').forEach(sec => base.push(ScrollTrigger.create({
      trigger: sec, start: 'top 50%', end: 'bottom 50%',
      onToggle: s => { if (s.isActive && !(pinned && sec === seasonsEl)) setFolio(sec.dataset.folio); }
    })));
    // season chapters (vertical layouts only; the pinned strip drives its own)
    if (!pinned) {
      $$('.chapter').forEach((ch, i) => base.push(ScrollTrigger.create({
        trigger: ch, start: 'top 72%', end: 'bottom 72%',
        onToggle: s => { if (s.isActive) { setSeason(i); setFolio(ch.dataset.folio); } }
      })));
    }
    // looks follow scroll position
    $$('.looks__list li').forEach((li, i) => base.push(ScrollTrigger.create({
      trigger: li, start: desk ? 'top 58%' : 'top 82%', end: desk ? 'bottom 58%' : 'bottom 82%',
      onToggle: s => { if (s.isActive) setLook(i); }
    })));
  }

  /* ----------------------------------------------------------------------
     Prints table: pick a print up (GSAP Flip.fit; instant when motion off)
     ---------------------------------------------------------------------- */
  const liftLayer = $('.lift');
  d.body.append(liftLayer);
  const liftClose = $('.lift__close', liftLayer);
  let lifted = null;

  function openPrint(btn) {
    if (lifted) return;
    const paper = $('.print__paper', btn);
    const card = d.createElement('div');
    card.className = 'lift__card';
    const clone = paper.cloneNode(true);
    $$('source, img', clone).forEach(n => n.setAttribute('sizes', '(min-width: 1024px) 40vw, 86vw'));
    const cimg = $('img', clone);
    if (cimg) { cimg.loading = 'eager'; cimg.alt = $('img', paper).alt; }
    const cap = $('.print__cap', btn).cloneNode(true);
    clone.append(cap);
    card.append(clone);

    const ar = paper.offsetHeight / paper.offsetWidth;
    const bar = parseFloat(getComputedStyle(root).getPropertyValue('--bar')) || 56;
    const maxW = innerWidth < 1024 ? innerWidth * .86 : Math.min(innerWidth * .42, 640);
    const maxH = (innerHeight - bar) * .8;
    const W = Math.min(maxW, maxH / ar);
    card.style.width = W + 'px';
    card.style.left = (innerWidth - W) / 2 + 'px';
    card.style.top = Math.max(60, (innerHeight - bar - W * ar) / 2) + 'px';

    liftLayer.append(card);
    liftLayer.hidden = false;
    btn.classList.add('is-out');
    btn.setAttribute('aria-expanded', 'true');
    $$('main, .nav, .press, .foot').forEach(n => { n.inert = true; });
    root.style.overflow = 'hidden';
    lifted = { btn, paper, card };
    liftClose.focus({ preventScroll: true });

    if (motionOn()) {
      gsap.fromTo(liftLayer, { opacity: 0 }, { opacity: 1, duration: .5, ease: 'power2.out' });
      Flip.fit(card, paper, { scale: true });
      gsap.to(card, { x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, duration: .9, ease: 'expo.out' });
      gsap.from(liftClose, { autoAlpha: 0, y: -10, duration: .5, delay: .25 });
    }
  }
  function closePrint() {
    if (!lifted) return;
    const { btn, paper, card } = lifted;
    const done = () => {
      card.remove();
      liftLayer.hidden = true;
      gsap.set(liftLayer, { clearProps: 'opacity' });
      btn.classList.remove('is-out');
      btn.setAttribute('aria-expanded', 'false');
      $$('main, .nav, .press, .foot').forEach(n => { n.inert = false; });
      root.style.overflow = '';
      btn.focus({ preventScroll: true });
      lifted = null;
    };
    if (motionOn()) {
      gsap.to(liftLayer, { opacity: 0, duration: .55, ease: 'power2.inOut' });
      Flip.fit(card, paper, { scale: true, duration: .65, ease: 'power3.inOut', onComplete: done });
    } else done();
  }
  $$('.print').forEach(btn => {
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => openPrint(btn));
  });
  liftLayer.addEventListener('click', closePrint);
  d.addEventListener('keydown', e => { if (e.key === 'Escape') closePrint(); });

  // developing overlays live inside the picture so they cover the photo only
  $$('.dev').forEach(fig => { const pic = $('picture', fig); $$('.dev__mono, .dev__dim', fig).forEach(o => pic.append(o)); });

  /* ----------------------------------------------------------------------
     MOTION
     ---------------------------------------------------------------------- */
  const prefersFine = '(hover: hover) and (pointer: fine)';

  /* Cover entrance: never hides content. The H1, the edition/place line and the CTA are
     painted by HTML/CSS from the first paint; motion only animates AROUND them
     (photo zoom-settle, the big 2028 drifting up, a gold rule drawing under the edition line). */
  function coverIn(delay, cleanups) {
    gsap.timeline({ delay })
      .from('.cover__inner img', { scale: 1.12, duration: 1.6, ease: 'expo.out' }, 0)
      .from('.cover__num', { yPercent: 10, duration: 1.4, ease: 'expo.out' }, 0)
      .from('.cover__edition .rule', { scaleX: 0, duration: .9, ease: 'expo.out' }, .15);
  }

  function coverScroll(cleanups) {
    const cover = $('.cover'), stage = $('.cover__stage'), win = $('.cover__window'), inner = $('.cover__inner'), plate = $('.cover__plate');
    let g;
    const measure = () => {
      const W = stage.clientWidth, H = stage.clientHeight, pw = plate.offsetWidth, ph = plate.offsetHeight;
      const sx = pw / W, sy = ph / H;
      g = { W, H, sx, sy, tx: plate.offsetLeft + pw / 2 - W / 2, ty: plate.offsetTop + ph / 2 - H / 2, s0: Math.max(sx, sy) * 1.06 };
    };
    const state = { p: 0 };
    const render = () => {
      const e = state.p;
      const csx = g.sx + (1 - g.sx) * e, csy = g.sy + (1 - g.sy) * e, cs = g.s0 + (1 - g.s0) * e;
      win.style.transform = `translate3d(${(g.tx * (1 - e)).toFixed(2)}px,${(g.ty * (1 - e)).toFixed(2)}px,0) scale(${csx.toFixed(5)},${csy.toFixed(5)})`;
      inner.style.transform = `scale(${(cs / csx).toFixed(5)},${(cs / csy).toFixed(5)})`;
      // Minor polish #2 (phones): lay the photo out at the plate's own aspect at rest, so object-fit:cover
      // shows the full width of the portrait group shot (all seven seniors). As the plate opens, the box
      // grows with the window, keeping the picture exactly window-sized (no bars), and ends full-bleed.
      if (phoneMQ.matches) {
        cover.style.setProperty('--picw', (g.W * csx / cs).toFixed(2) + 'px');
        cover.style.setProperty('--pich', (g.H * csy / cs).toFixed(2) + 'px');
      } else {
        cover.style.removeProperty('--picw'); cover.style.removeProperty('--pich');
      }
    };
    measure(); render();
    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: cover, start: 'top top', end: 'bottom bottom', scrub: .9, onRefresh: () => { measure(); render(); } }
    })
      .to(state, { p: 1, duration: .6, ease: 'power2.inOut', onUpdate: render }, 0)
      .to('.cover__title', { yPercent: -70, autoAlpha: 0, duration: .3, ease: 'power1.in' }, 0)
      .to('.cover__kicker, .cover__foot, .cover__scroll', { autoAlpha: 0, y: 26, duration: .18 }, 0)
      .to('.cover__n--a', { xPercent: -24, duration: .5, ease: 'power1.in' }, 0)
      .to('.cover__n--b', { xPercent: 24, duration: .5, ease: 'power1.in' }, 0)
      .to('.cover__shade', { opacity: 1, duration: .25 }, .4)
      .from('.cover__word i', { yPercent: 108, duration: .24, stagger: .06, ease: 'power3.out' }, .58)
      .to('.cover__plate-cap', { opacity: 1, duration: .14 }, .64)
      .to('.cover__inner img', { scale: 1.06, duration: .4 }, .6);
    cleanups.push(() => { win.style.transform = ''; inner.style.transform = ''; cover.style.removeProperty('--picw'); cover.style.removeProperty('--pich'); });
  }

  function headlines() {
    $$('.split').forEach(el => SplitText.create(el, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: self => gsap.from(self.lines, {
        yPercent: 112, duration: 1.15, ease: 'expo.out', stagger: .09,
        scrollTrigger: { trigger: el, start: 'top 86%', toggleActions: 'play none none none' }
      })
    }));
  }

  function curtainReveal(pic, cleanups, st) {
    const c = d.createElement('i');
    c.className = 'curtain';
    pic.append(c);
    cleanups.push(() => c.remove());
    const img = $('img', pic);
    gsap.timeline({ scrollTrigger: Object.assign({ trigger: pic, start: 'top 88%', toggleActions: 'play none none none' }, st) })
      .to(c, { scaleY: 0, duration: 1.25, ease: 'expo.inOut' })
      .from(img, { scale: 1.22, duration: 1.8, ease: 'expo.out' }, .05);
  }

  function reveals(cleanups, desk) {
    $$('.reveal picture').forEach(pic => { if (!(desk && pic.closest('.seasons'))) curtainReveal(pic, cleanups); });
    $$('.dev').forEach(fig => {
      const mono = $('.dev__mono', fig), dim = $('.dev__dim', fig);
      gsap.set(mono, { opacity: 1 }); gsap.set(dim, { opacity: .5 });
      gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 72%', toggleActions: 'play none none none' } })
        .to(dim, { opacity: 0, duration: 1.8, ease: 'power2.out' }, .5)
        .to(mono, { opacity: 0, duration: 2.8, ease: 'power1.inOut' }, .5);
    });
  }

  function drawDoodle(svg, st) {
    gsap.from($$('path', svg), {
      drawSVG: 0, duration: 1.3, stagger: .1, ease: 'power2.inOut',
      scrollTrigger: Object.assign({ trigger: svg, start: 'top 86%', toggleActions: 'play none none none' }, st)
    });
  }

  function doodlesAndSig(desk) {
    $$('main .doodle').forEach(svg => { if (!(desk && svg.closest('.seasons'))) drawDoodle(svg); });
    const sig = $('.sig');
    if (sig) {
      gsap.set('.sig__stroke', { opacity: 1 });
      gsap.timeline({ scrollTrigger: { trigger: sig, start: 'top 82%', toggleActions: 'play none none none' } })
        .from('.sig__stroke path', { drawSVG: 0, duration: .9, stagger: .11, ease: 'power1.inOut' }, 0)
        .from('.sig__fill', { opacity: 0, duration: 1.1, ease: 'power2.out' }, 1.3)
        .to('.sig__stroke', { opacity: 0, duration: .9 }, 1.9);
    }
  }

  function seasonsPinned() {
    pinned = true;
    const row = $('.seasons__pin'), track = $('.seasons__track'), chapters = $$('.chapter'), bar = $('.seasons__bar i');
    let lefts = [];
    const dist = () => row.scrollWidth - innerWidth;
    const measure = () => { lefts = chapters.map(c => track.offsetLeft + c.offsetLeft); };
    const tween = gsap.to(row, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: seasonsEl, pin: true, start: 'top top', end: () => '+=' + dist(), scrub: .8,
        invalidateOnRefresh: true, anticipatePin: 1, onRefresh: measure,
        onUpdate: s => {
          bar.style.transform = `scaleX(${s.progress.toFixed(4)})`;
          const center = s.progress * dist() + innerWidth * .55;
          let i = -1;
          lefts.forEach((l, k) => { if (center >= l) i = k; });
          setSeason(Math.max(0, i));
          setFolio(i < 0 ? seasonsEl.dataset.folio : chapters[i].dataset.folio);
        }
      }
    });
    measure();
    chapters.forEach(ch => {
      const st = { trigger: ch, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true };
      const num = $('.chapter__num', ch), a = $('.chapter__a', ch), b = $('.chapter__b', ch), text = $('.chapter__text', ch);
      gsap.fromTo(num, { xPercent: 40 }, { xPercent: -40, ease: 'none', scrollTrigger: st });
      if (a) gsap.fromTo(a, { x: () => innerWidth * .04 }, { x: () => -innerWidth * .04, ease: 'none', scrollTrigger: Object.assign({}, st) });
      if (b) gsap.fromTo(b, { x: () => innerWidth * .12 }, { x: () => -innerWidth * .1, ease: 'none', scrollTrigger: Object.assign({}, st) });
      gsap.from(text, { autoAlpha: 0, x: 60, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: ch, containerAnimation: tween, start: 'left 70%', toggleActions: 'play none none reverse' } });
      $$('.reveal picture', ch).forEach(pic => curtainReveal(pic, cleanupsRef, { containerAnimation: tween, start: 'left 88%' }));
      $$('.doodle', ch).forEach(svg => drawDoodle(svg, { containerAnimation: tween, start: 'left 75%' }));
    });
    return () => { pinned = false; };
  }
  let cleanupsRef = [];

  function seasonsVertical() {
    $$('.chapter').forEach(ch => {
      const b = $('.chapter__b', ch), num = $('.chapter__num', ch);
      if (b) gsap.fromTo(b, { y: 50 }, { y: -40, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: true } });
      gsap.fromTo(num, { yPercent: 20 }, { yPercent: -20, ease: 'none', scrollTrigger: { trigger: ch, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }

  function printsMotion(desk, fine) {
    $$('.print').forEach((p, i) => {
      const depth = parseFloat(p.style.getPropertyValue('--depth')) || 1;
      gsap.from(p, { y: 160 * depth, rotation: (desk ? '+=' : '+=') + (i % 2 ? 16 : -16), autoAlpha: 0, duration: 1.4, ease: 'expo.out',
        scrollTrigger: { trigger: p, start: 'top 96%', toggleActions: 'play none none none' } });
      gsap.fromTo(p, { yPercent: 14 * depth }, { yPercent: -14 * depth, ease: 'none',
        scrollTrigger: { trigger: '.prints__surface', start: 'top bottom', end: 'bottom top', scrub: true } });
      if (fine) {
        const r = parseFloat(p.style.getPropertyValue(desk ? '--dr' : '--r')) || 0;
        const enter = () => gsap.to(p, { rotation: 0, scale: 1.05, duration: .6, ease: 'expo.out', overwrite: 'auto' });
        const leave = () => gsap.to(p, { rotation: r, scale: 1, duration: .8, ease: 'expo.out', overwrite: 'auto' });
        p.addEventListener('pointerenter', enter); p.addEventListener('pointerleave', leave);
        cleanupsRef.push(() => { p.removeEventListener('pointerenter', enter); p.removeEventListener('pointerleave', leave); });
      }
    });
    gsap.fromTo('.prints__ghost', { xPercent: desk ? -42 : -50, yPercent: -50 }, { xPercent: desk ? -58 : -50, yPercent: desk ? -50 : -62, ease: 'none',
      scrollTrigger: { trigger: '.prints__surface', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  function restMotion() {
    gsap.to('.ticker__row', { xPercent: -25, ease: 'none', scrollTrigger: { trigger: '.ticker', start: 'top bottom', end: 'bottom top', scrub: .6 } });
    gsap.fromTo('.apply__img', { scale: 1.22, yPercent: -4 }, { scale: 1.1, yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.apply', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.apply__line i', { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.apply__word', start: 'top 88%' } });
    gsap.from('.apply__note, .apply__dek, .apply__ctas, .apply__ig', { autoAlpha: 0, y: 24, duration: 1, ease: 'power3.out', stagger: .08, scrollTrigger: { trigger: '.apply__word', start: 'top 80%' } });
    gsap.from('.invite__copy > p', { autoAlpha: 0, y: 30, duration: 1.1, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.invite__copy', start: 'top 85%' } });
    gsap.from('.pillars li', { autoAlpha: 0, y: 30, duration: 1.1, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.pillars', start: 'top 85%' } });
    gsap.from('.qa', { autoAlpha: 0, y: 24, duration: 1, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: '.faq__list', start: 'top 88%' } });
    gsap.from('.foot__word', { yPercent: 60, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });
    gsap.from('.look__name', { yPercent: 40, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: .06, scrollTrigger: { trigger: '.looks__list', start: 'top 85%' } });
  }

  function cursor(cleanups) {
    const cur = $('.cursor'), label = $('.cursor__label');
    root.classList.add('has-cursor');
    const xTo = gsap.quickTo(cur, 'x', { duration: .55, ease: 'power3' });
    const yTo = gsap.quickTo(cur, 'y', { duration: .55, ease: 'power3' });
    const move = e => { xTo(e.clientX); yTo(e.clientY); };
    const over = e => {
      const t = e.target.closest && e.target.closest('[data-cursor]');
      if (t) { label.textContent = t.dataset.cursor; cur.classList.add('is-on'); } else cur.classList.remove('is-on');
    };
    addEventListener('pointermove', move, { passive: true });
    d.addEventListener('pointerover', over);
    cleanups.push(() => {
      removeEventListener('pointermove', move); d.removeEventListener('pointerover', over);
      root.classList.remove('has-cursor'); cur.classList.remove('is-on');
    });
  }

  let firstRun = true;
  function startMotion() {
    mm = gsap.matchMedia();
    // "any" keeps the callback alive on touch phones (matchMedia only fires when ≥1 condition matches)
    mm.add({ any: 'all', desk: '(min-width: 1024px)', fine: prefersFine }, ctx => {
      const { desk, fine } = ctx.conditions;
      const cleanups = [];
      cleanupsRef = cleanups;
      if (firstRun) coverIn(0, cleanups);
      coverScroll(cleanups);
      headlines();
      reveals(cleanups, desk);
      doodlesAndSig(desk);
      if (desk) cleanups.push(seasonsPinned()); else seasonsVertical();
      printsMotion(desk, fine);
      restMotion();
      if (fine) cursor(cleanups);
      buildBase();
      return () => { cleanups.forEach(f => f()); pinned = false; };
    });
    firstRun = false;
  }
  function stopMotion() {
    if (mm) { mm.revert(); mm = null; }
    pinned = false;
  }

  /* ----------------------------------------------------------------------
     Motion toggle (visible, persisted) + OS preference
     ---------------------------------------------------------------------- */
  const motionBtns = $$('.motion-btn');
  function syncButtons() {
    const on = motionOn();
    motionBtns.forEach(b => { b.setAttribute('aria-pressed', String(on)); $('.motion-btn__state', b).textContent = on ? 'On' : 'Off'; });
  }
  function currentSection() {
    const secs = $$('main > section, .foot');
    return secs.find(s => { const r = s.getBoundingClientRect(); return r.top <= innerHeight * .4 && r.bottom > innerHeight * .4; });
  }
  function applyMotion(turnOn) {
    const anchor = currentSection();
    stopMotion();
    root.dataset.motion = turnOn ? (mqReduce.matches ? 'force' : 'on') : 'off';
    root.classList.toggle('motion', motionOn());
    if (motionOn()) startMotion(); else buildBase();
    ScrollTrigger.refresh();
    if (anchor && anchor.id !== 'top') anchor.scrollIntoView({ block: 'start' });
    syncButtons();
  }
  motionBtns.forEach(b => b.addEventListener('click', () => {
    const turnOn = !motionOn();
    try { localStorage.setItem('asp-motion', turnOn ? 'on' : 'off'); } catch (e) { /* ignore */ }
    if (d.startViewTransition && !mqReduce.matches) d.startViewTransition(() => applyMotion(turnOn));
    else applyMotion(turnOn);
  }));
  mqReduce.addEventListener('change', () => applyMotion(!mqReduce.matches && root.dataset.motion !== 'off'));

  /* ---------------------------------------------------------------------- */
  if (motionOn()) startMotion(); else { root.classList.remove('motion'); buildBase(); }
  syncButtons();
  setSeason(0);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
