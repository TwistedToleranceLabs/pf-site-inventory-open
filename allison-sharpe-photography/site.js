/* Allison Sharpe Photography — site behaviour. Vanilla JS, no dependencies.
   Needs sprite.js + doodles.js (for burst/replayDraw), both loaded with defer before this file. */
(function () {
  'use strict';
  var d = document, body = d.body;
  var reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || d.documentElement.getAttribute('data-motion') === 'off';
  var hasIO = 'IntersectionObserver' in window;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || d).querySelectorAll(s)); }
  function focusables(el) {
    return $$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])', el)
      .filter(function (x) { return x.getClientRects().length > 0; });
  }

  /* ---------- Header state ---------- */
  var top = $('.top');
  function onScroll() { if (top) top.classList.toggle('scrolled', window.scrollY > 8); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Mobile menu sheet ---------- */
  var mb = $('.menu-btn'), sheet = $('#sheet');
  if (mb && sheet) {
    var label = $('.t', mb);
    var setMenu = function (open) {
      mb.setAttribute('aria-expanded', String(open));
      sheet.classList.toggle('open', open);
      body.classList.toggle('locked', open);
      if (label) label.textContent = open ? 'Close' : 'Menu';
      if (open) { var f = $('a', sheet); if (f) setTimeout(function () { f.focus(); }, 60); }
    };
    mb.addEventListener('click', function () { setMenu(mb.getAttribute('aria-expanded') !== 'true'); });
    sheet.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) {
      if (!sheet.classList.contains('open')) return;
      if (e.key === 'Escape') { setMenu(false); mb.focus(); return; }
      if (e.key === 'Tab') { /* keep focus inside menu button + sheet */
        var list = [mb].concat(focusables(sheet)), i = list.indexOf(d.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); list[list.length - 1].focus(); }
        else if (!e.shiftKey && i === list.length - 1) { e.preventDefault(); list[0].focus(); }
      }
    });
    var mq = matchMedia('(min-width: 960px)');
    var onMq = function (e) { if (e.matches) setMenu(false); };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  }


  /* ---------- Motion toggle (persists; also honours prefers-reduced-motion) ---------- */
  var root = d.documentElement;
  $$('[data-motion-toggle]').forEach(function (b) {
    var sync = function () { var off = root.getAttribute('data-motion') === 'off'; b.setAttribute('aria-pressed', String(off)); b.textContent = off ? 'Turn motion on' : 'Reduce motion'; };
    sync();
    b.addEventListener('click', function () {
      var off = root.getAttribute('data-motion') !== 'off';
      if (off) root.setAttribute('data-motion', 'off'); else root.removeAttribute('data-motion');
      try { localStorage.setItem('as-motion', off ? 'off' : 'on'); } catch (e) {}
      if (off) { $$('.rv,.rv-clip').forEach(function (el) { el.classList.add('in'); }); $$('[data-lm]').forEach(function (h) { h.classList.add('lm-in'); }); }
      sync();
    });
  });

  /* ---------- Line-mask headline reveals (section headings only; text nodes split into masked words, staggered per line) ---------- */
  var heads = $$('h2.h-lg');
  if (heads.length && hasIO && !reduce) {
    heads.forEach(function (h) {
      var walk = d.createTreeWalker(h, NodeFilter.SHOW_TEXT, null), nodes = [], n;
      while ((n = walk.nextNode())) if (n.nodeValue.trim() && !(n.parentNode.closest && n.parentNode.closest('svg'))) nodes.push(n);
      nodes.forEach(function (t) {
        var frag = d.createDocumentFragment();
        t.nodeValue.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(d.createTextNode(w)); return; }
          var o = d.createElement('span'), i = d.createElement('span'); o.className = 'lm'; i.textContent = w; o.appendChild(i); frag.appendChild(o);
        });
        t.parentNode.replaceChild(frag, t);
      });
      var tops = [], ws = $$('.lm', h);
      ws.forEach(function (w) { var tp = Math.round(w.offsetTop); if (tops.indexOf(tp) < 0) tops.push(tp); w.style.setProperty('--l', tops.indexOf(tp)); });
      h.setAttribute('data-lm', '');
    });
    var lio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('lm-in'); lio.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.2 });
    heads.forEach(function (h) { lio.observe(h); });
  }

  /* ---------- Reveal on scroll ---------- */
  var rvs = $$('.rv,.rv-clip');
  if (hasIO && !reduce) {
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { rio.observe(el); });
  } else { rvs.forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- Sticky mobile action bar ---------- */
  var bar = $('#mbar');
  if (bar && hasIO) {
    var start = $('[data-bar-start]'), near = new Set(), past = !start;
    var upd = function () { bar.classList.toggle('show', past && near.size === 0); };
    if (start) new IntersectionObserver(function (es) {
      es.forEach(function (e) { past = !e.isIntersecting && e.boundingClientRect.top < 0; }); upd();
    }).observe(start);
    var hio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) near.add(e.target); else near.delete(e.target); }); upd();
    }, { rootMargin: '0px 0px 160px 0px' });
    $$('[data-hide-bar]').forEach(function (el) { hio.observe(el); });
    upd();
  } else if (bar) { bar.classList.add('show'); }

  /* ---------- Forms: friendly validation + honest review (nothing is sent anywhere; no fake success) ---------- */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function fallbackCopy(txt, box, done) {
    try {
      var r = d.createRange(); r.selectNodeContents(box);
      var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
      done(d.execCommand && d.execCommand('copy'));
    } catch (e) { done(false); }
  }
  function initForm(form) {
    var tried = false;
    var els = $$('input,select,textarea', form).filter(function (el) { return el.type !== 'hidden'; });
    function check(el) {
      var v = (el.value || '').trim(), msg = '';
      if (el.type === 'checkbox') { if (el.required && !el.checked) msg = el.getAttribute('data-msg'); }
      else if (el.required && !v) msg = el.getAttribute('data-msg') || 'Please fill this in.';
      else if (v && el.type === 'email' && !EMAIL.test(v)) msg = 'That email looks a little off. Mind double-checking it?';
      else if (v && el.type === 'tel' && v.replace(/\D/g, '').length < 10) msg = 'Please include the full number with the area code.';
      var err = d.getElementById(el.id + '-err');
      if (err) err.textContent = msg || '';
      if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
      return !msg;
    }
    els.forEach(function (el) {
      var isPick = el.tagName === 'SELECT' || el.type === 'checkbox';
      el.addEventListener(isPick ? 'change' : 'blur', function () { if (tried || (el.value && !isPick)) check(el); });
      el.addEventListener('input', function () { if (el.hasAttribute('aria-invalid')) check(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault(); tried = true;
      var bad = els.filter(function (el) { return !check(el); });
      if (bad.length) { bad[0].focus(); return; }
      /* No form endpoint exists yet (launch gate: Systems Admin). Nothing is sent anywhere.
         Honest path: show the visitor their note as text with a copy button; never a "sent" message. */
      var ok = d.getElementById(form.getAttribute('data-success'));
      if (!ok) return;
      var lines = [];
      els.forEach(function (el) {
        if (el.type === 'checkbox' && !el.checked) return;
        if (el.tagName === 'SELECT' && !el.value) return;
        var v = el.type === 'checkbox' ? 'Yes' : (el.value || '').trim();
        if (!v) return;
        var lab = el.id && d.querySelector('label[for="' + el.id + '"]');
        var t = lab ? lab.textContent.replace(/\s*\(optional\)\s*/i, '').trim() : (el.name || '');
        lines.push(t + ': ' + v);
      });
      var box = $('[data-copy-text]', ok); if (box) box.textContent = lines.join('\n');
      var nameEl = $('[data-first-name]', form), first = nameEl ? nameEl.value.trim().split(/\s+/)[0] : '';
      var slot = $('[data-name]', ok); if (slot) slot.textContent = first ? ', ' + first : '';
      var st = $('[data-copy-status]', ok); if (st) st.textContent = '';
      form.hidden = true; ok.hidden = false;
      ok.focus({ preventScroll: true });
      ok.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    });
    var okEl = d.getElementById(form.getAttribute('data-success'));
    if (okEl) {
      var copyBtn = $('[data-copy]', okEl), box2 = $('[data-copy-text]', okEl), st2 = $('[data-copy-status]', okEl);
      if (copyBtn && box2) copyBtn.addEventListener('click', function () {
        var txt = box2.textContent;
        var done = function (good) { if (st2) st2.textContent = good ? 'Copied. Paste it into your Instagram message to Allison.' : 'Couldn\'t copy automatically. Press and hold the note above to select it, then copy.'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { fallbackCopy(txt, box2, done); });
        else fallbackCopy(txt, box2, done);
      });
      var edit = $('[data-edit]', okEl);
      if (edit) edit.addEventListener('click', function () { okEl.hidden = true; form.hidden = false; var f0 = $('input,select,textarea', form); if (f0) f0.focus(); });
    }
  }
  $$('form[data-endpoint]').forEach(initForm);

  /* Package buttons prefill the inquiry note */
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-pkg]'); if (!a) return;
    var msg = $('#f-message'), sel = $('#f-session'), pkg = a.getAttribute('data-pkg'), ses = a.getAttribute('data-session');
    if (msg && !msg.value.trim()) msg.value = "I'm interested in " + pkg + '. ';
    if (sel && ses && !sel.value) sel.value = ses;
  });

  /* ---------- Portfolio filters ---------- */
  var gal = $('#gallery');
  if (gal) {
    var chips = $$('.chip'), items = $$('li', gal), count = $('#gal-count');
    items.forEach(function (li, i) { li.style.viewTransitionName = 'g' + i; });
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-filter');
        var run = function () {
          var n = 0;
          chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
          items.forEach(function (li) {
            var show = f === 'all' || li.getAttribute('data-cat') === f;
            li.hidden = !show;
            if (show) { n++; $$('.rv', li).concat(li.classList.contains('rv') ? [li] : []).forEach(function (x) { x.classList.add('in'); }); }
          });
          if (count) count.textContent = 'Showing ' + n + ' photograph' + (n === 1 ? '' : 's');
        };
        if (d.startViewTransition && !reduce) d.startViewTransition(run); else run();
      });
    });
  }

  /* ---------- Lightbox (portfolio + rep prints) ---------- */
  var groups = $$('[data-lb-group]');
  if (groups.length && window.HTMLDialogElement) {
    var ICON = function (p) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + p + '"/></svg>'; };
    var dlg = d.createElement('dialog');
    dlg.className = 'lb'; dlg.setAttribute('aria-label', 'Photo viewer');
    dlg.innerHTML =
      '<div class="lb-top"><p class="lb-count" aria-live="polite"></p>' +
      '<button class="lb-btn lb-close" type="button" aria-label="Close photo viewer">' + ICON('M6 6l12 12M18 6L6 18') + '</button></div>' +
      '<div class="lb-stage"></div>' +
      '<div class="lb-bot"><button class="lb-btn lb-prev" type="button" aria-label="Previous photo">' + ICON('M15 5l-7 7 7 7') + '</button>' +
      '<p class="lb-cap"></p>' +
      '<button class="lb-btn lb-next" type="button" aria-label="Next photo">' + ICON('M9 5l7 7-7 7') + '</button></div>' +
      '<div class="lb-pre" aria-hidden="true"></div>';
    body.appendChild(dlg);
    var stage = $('.lb-stage', dlg), cap = $('.lb-cap', dlg), cnt = $('.lb-count', dlg), pre = $('.lb-pre', dlg);
    var list = [], idx = 0, opener = null;

    var picture = function (a, cls) {
      var s = 'media/' + a.getAttribute('data-slug') + '-1200', img = $('img', a);
      return '<picture><source type="image/avif" srcset="' + s + '.avif"><source type="image/webp" srcset="' + s + '.webp">' +
        '<img class="' + (cls || '') + '" src="' + s + '.jpg" width="' + a.getAttribute('data-w') + '" height="' + a.getAttribute('data-h') +
        '" alt="' + (img ? img.alt.replace(/"/g, '&quot;') : '') + '" decoding="async"></picture>';
    };
    var show = function (i, dir) {
      idx = (i + list.length) % list.length;
      var a = list[idx], img = $('img', a);
      stage.innerHTML = picture(a);
      var el = $('img', stage);
      if (!reduce && dir) {
        el.style.setProperty('--dx', (dir * 40) + 'px'); el.classList.add('out');
        requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove('out'); }); });
      }
      cap.textContent = img ? img.alt : '';
      cnt.textContent = (idx + 1) + ' / ' + list.length;
      pre.innerHTML = list.length > 1 ? picture(list[(idx + 1) % list.length]) + picture(list[(idx - 1 + list.length) % list.length]) : '';
    };
    var open = function (group, a) {
      list = $$('a[data-slug]', group).filter(function (x) { return !x.closest('[hidden]'); });
      opener = a; body.classList.add('locked');
      dlg.showModal(); show(list.indexOf(a), 0);
      $('.lb-close', dlg).focus();
    };
    groups.forEach(function (g) {
      g.addEventListener('click', function (e) {
        var a = e.target.closest('a[data-slug]');
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault(); open(g, a);
      });
    });
    $('.lb-close', dlg).addEventListener('click', function () { dlg.close(); });
    $('.lb-prev', dlg).addEventListener('click', function () { show(idx - 1, -1); });
    $('.lb-next', dlg).addEventListener('click', function () { show(idx + 1, 1); });
    stage.addEventListener('click', function (e) { if (e.target === stage) dlg.close(); });
    dlg.addEventListener('close', function () {
      body.classList.remove('locked'); stage.innerHTML = ''; pre.innerHTML = '';
      if (opener) opener.focus({ preventScroll: true });
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1, 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1, -1); }
      else if (e.key === 'Tab') { /* trap focus among the dialog's buttons */
        var f = focusables(dlg), i = f.indexOf(d.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    var tx = 0, ty = 0, tracking = false;
    stage.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { tracking = false; return; }
      tracking = true; tx = e.touches[0].clientX; ty = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (!tracking) return; tracking = false;
      var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) dlg.close(); /* swipe down to close */
    }, { passive: true });
  }

  /* ---------- Rep Team: prints on a table straighten as they scroll into place ---------- */
  var table = $('.prints');
  if (table && hasIO && !reduce) {
    var cells = $$('li', table), prints = cells.map(function (li) { return $('.print', li); });
    var active = false, ticking = false;
    var tick = function () {
      ticking = false;
      var vh = window.innerHeight, ps = cells.map(function (li) { /* read all first, then write */
        var t = (vh - li.getBoundingClientRect().top) / (vh * 0.7);
        t = Math.max(0, Math.min(1, t));
        return 1 - Math.pow(1 - t, 3);
      });
      prints.forEach(function (p, i) { p.style.setProperty('--p', ps[i].toFixed(3)); });
    };
    var req = function () { if (active && !ticking) { ticking = true; requestAnimationFrame(tick); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    new IntersectionObserver(function (es) { active = es[0].isIntersecting; if (active) req(); }, { rootMargin: '200px 0px' }).observe(table);
    tick();
  }
})();
