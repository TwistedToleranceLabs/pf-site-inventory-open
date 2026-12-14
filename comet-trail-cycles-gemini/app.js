/* ==========================================================================
   Comet Trail Cycles — Interactive & Motion Controller
   Zero cookies, zero tracking, zero data collection.
   Progressive enhancement: all content & links work without JS or GSAP.
   Motion budget: 1 signature hero moment + 2 deliberate scroll moments,
   fully guarded by prefers-reduced-motion.
   ========================================================================== */

(function () {
  'use strict';

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------------------
     1. Accessible Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const header = document.getElementById('site-header');
    const toggle = document.getElementById('nav-toggle');
    const drawer = document.getElementById('nav-drawer');
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      drawer.hidden = !open;
    }

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('click', (event) => {
      if (
        header &&
        toggle.getAttribute('aria-expanded') === 'true' &&
        !header.contains(event.target)
      ) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Interactive Winding Silver Comet Trail Map
     ------------------------------------------------------------------------ */
  function initTrailMap() {
    const glowPath = document.getElementById('trail-glow-path');
    const rider = document.getElementById('trail-rider');
    const caption = document.getElementById('trail-map-caption');
    const stopBtns = document.querySelectorAll('.waypoint-btn');
    const replayBtn = document.getElementById('replay-trail-btn');

    if (!glowPath || !rider || !caption) return;

    const STOPS = {
      smyrna: {
        progress: 0.02,
        html: '<strong>Smyrna Area:</strong> Eastern end of the roughly 61-mile paved Silver Comet Trail heading west.'
      },
      floyd: {
        progress: 0.365,
        html: '<strong>Floyd Road Trailhead (4342 Floyd Rd SW):</strong> Comet Trail Cycles sits right on the Silver Comet Trail &mdash; hourly and daily rentals are walk-in.'
      },
      alabama: {
        progress: 0.985,
        html: '<strong>Alabama State Line &rarr; Chief Ladiga Trail:</strong> Roughly 61 miles west from the Smyrna area, the Silver Comet Trail connects to the Chief Ladiga Trail.'
      }
    };

    const totalLen = typeof glowPath.getTotalLength === 'function' ? glowPath.getTotalLength() : 960;
    const state = { progress: STOPS.floyd.progress };
    let activeTween = null;

    function placeRider(p) {
      const clamped = Math.max(0.01, Math.min(0.99, p));
      if (typeof glowPath.getPointAtLength === 'function') {
        const pt = glowPath.getPointAtLength(clamped * totalLen);
        rider.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
      }
      glowPath.style.strokeDasharray = String(totalLen);
      glowPath.style.strokeDashoffset = String(Math.max(0, totalLen * (1 - clamped)));
    }

    function setActiveButton(stopKey) {
      stopBtns.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn.dataset.stop === stopKey));
      });
    }

    function moveToStop(stopKey, animate) {
      const stop = STOPS[stopKey];
      if (!stop) return;
      setActiveButton(stopKey);
      caption.innerHTML = stop.html;

      if (activeTween) {
        activeTween.kill();
        activeTween = null;
      }

      if (!animate || reducedMotionQuery.matches || !window.gsap) {
        state.progress = stop.progress;
        placeRider(state.progress);
        return;
      }

      const dist = Math.abs(stop.progress - state.progress);
      const duration = Math.max(0.65, Math.min(1.6, dist * 2.2));
      activeTween = window.gsap.to(state, {
        progress: stop.progress,
        duration,
        ease: 'power2.inOut',
        onUpdate: () => placeRider(state.progress)
      });
    }

    function playFullRide() {
      setActiveButton('alabama');
      caption.innerHTML = STOPS.alabama.html;

      if (activeTween) {
        activeTween.kill();
        activeTween = null;
      }

      if (reducedMotionQuery.matches || !window.gsap) {
        state.progress = STOPS.alabama.progress;
        placeRider(state.progress);
        return;
      }

      state.progress = 0.02;
      placeRider(state.progress);
      activeTween = window.gsap.to(state, {
        progress: STOPS.alabama.progress,
        duration: 2.3,
        ease: 'power2.inOut',
        onUpdate: () => placeRider(state.progress)
      });
    }

    stopBtns.forEach((btn) => {
      btn.addEventListener('click', () => moveToStop(btn.dataset.stop, true));
    });

    if (replayBtn) {
      replayBtn.addEventListener('click', playFullRide);
    }

    // Initial crisp static placement at Floyd Road Trailhead
    placeRider(STOPS.floyd.progress);

    return {
      animateOnScroll: () => {
        if (reducedMotionQuery.matches || !window.gsap) return;
        state.progress = 0.02;
        placeRider(state.progress);
        activeTween = window.gsap.to(state, {
          progress: STOPS.floyd.progress,
          duration: 1.5,
          ease: 'power2.out',
          onUpdate: () => placeRider(state.progress)
        });
      }
    };
  }

  /* ------------------------------------------------------------------------
     3. Purposeful GSAP Motion
        - Signature Hero Moment: Illustrated cyclist glide + comet streak + wheel spin
        - Scroll Moment #1: Subtle hero photo parallax
        - Scroll Moment #2: Trail Map ride glide on arrival
     ------------------------------------------------------------------------ */
  function initMotion(trailController) {
    if (!window.gsap || !window.ScrollTrigger) return;

    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Signature Hero Moment: cyclist glides into place along the comet streak
      const heroCyclist = document.getElementById('hero-cyclist');
      const heroCometArc = document.getElementById('hero-comet-arc');
      const heroSpokes = document.querySelectorAll('.hero-wheel-spokes');

      if (heroCyclist) {
        gsap.fromTo(
          heroCyclist,
          { x: -110, opacity: 0 },
          { x: 0, opacity: 1, duration: 1.2, ease: 'power3.out' }
        );
      }

      if (heroCometArc && typeof heroCometArc.getTotalLength === 'function') {
        const len = heroCometArc.getTotalLength();
        gsap.fromTo(
          heroCometArc,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 1.1, delay: 0.14, ease: 'power2.out' }
        );
      }

      if (heroSpokes.length) {
        gsap.to(heroSpokes, {
          rotation: 360,
          transformOrigin: '50% 50%',
          duration: 4.5,
          repeat: -1,
          ease: 'none'
        });
      }

      // Scroll Moment #1: subtle hero photo depth shift
      const heroPhoto = document.getElementById('hero-photo');
      if (heroPhoto) {
        gsap.to(heroPhoto, {
          yPercent: 7,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      }

      // Scroll Moment #2: Trail Map glide on arrival
      if (trailController && typeof trailController.animateOnScroll === 'function') {
        ScrollTrigger.create({
          trigger: '.trail-map',
          start: 'top 80%',
          once: true,
          onEnter: () => trailController.animateOnScroll()
        });
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    const trailController = initTrailMap();
    initMotion(trailController);
  });
})();
