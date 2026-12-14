/* Comet Trail Cycles — concept interactions.
   1) Mobile nav toggle. 2) "Open now" from regular hours (America/New_York).
   3) Two motion moments (hero comet line, trail-map ride) via GSAP;
      calm static version under prefers-reduced-motion. */
(function () {
  "use strict";

  /* --- Mobile nav --- */
  var toggle = document.querySelector(".nav-toggle");
  var navList = document.getElementById("nav-list");
  if (toggle && navList) {
    toggle.addEventListener("click", function () {
      var open = navList.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    navList.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        navList.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navList.classList.contains("is-open")) {
        navList.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* --- Open now, based on regular hours ---
     Mon 10:00-17:00; Tue-Sun 10:00-18:00 (shop-local time). */
  var statusEl = document.getElementById("open-status");
  if (statusEl) {
    try {
      var now = new Date();
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York", weekday: "short",
        hour: "numeric", minute: "numeric", hour12: false
      }).formatToParts(now);
      var weekday = "", hour = 0, minute = 0;
      parts.forEach(function (p) {
        if (p.type === "weekday") weekday = p.value;
        if (p.type === "hour") hour = parseInt(p.value, 10) % 24;
        if (p.type === "minute") minute = parseInt(p.value, 10);
      });
      var closeHour = weekday === "Mon" ? 17 : 18;
      var t = hour + minute / 60;
      var isOpen = t >= 10 && t < closeHour;
      statusEl.textContent = isOpen
        ? "Open now · based on regular hours"
        : "Closed now · based on regular hours";
      statusEl.hidden = false;
    } catch (e) { /* leave hidden; the hours table still tells the story */ }
  }

  /* --- Motion (GSAP), honoring prefers-reduced-motion --- */
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var heroPath = document.getElementById("heroTrailPath");
  var heroDot = document.getElementById("heroComet");
  var mapPath = document.getElementById("trailMapPath");
  var mapDot = document.getElementById("trailComet");

  function placeDot(path, dot, progress) {
    if (!path || !dot) return;
    var len = path.getTotalLength();
    var pt = path.getPointAtLength(len * progress);
    dot.setAttribute("cx", pt.x);
    dot.setAttribute("cy", pt.y);
  }
  function prepStroke(path) {
    if (!path) return 0;
    var len = path.getTotalLength();
    path.style.strokeDasharray = String(len);
    path.style.strokeDashoffset = String(len);
    return len;
  }

  if (!reduced && window.gsap && heroPath) {
    /* Hero signature: comet line draws in once, dot rides to the end. */
    var heroLen = prepStroke(heroPath);
    placeDot(heroPath, heroDot, 0);
    var heroTl = gsap.timeline({ defaults: { ease: "power2.out" }, delay: 0.25 });
    var heroState = { p: 0 };
    heroTl.to(heroState, {
      p: 1, duration: 1.8,
      onUpdate: function () {
        heroPath.style.strokeDashoffset = String(heroLen * (1 - heroState.p));
        placeDot(heroPath, heroDot, heroState.p);
      }
    });
  } else {
    placeDot(heroPath, heroDot, 1);
    placeDot(mapPath, mapDot, 0);
  }

  if (!reduced && window.gsap && window.ScrollTrigger && mapPath) {
    /* Trail map: dot rides the trail as the section scrolls through. */
    gsap.registerPlugin(ScrollTrigger);
    var mapLen = prepStroke(mapPath);
    placeDot(mapPath, mapDot, 0);
    var mapState = { p: 0 };
    gsap.to(mapState, {
      p: 1, ease: "none",
      onUpdate: function () {
        mapPath.style.strokeDashoffset = String(mapLen * (1 - mapState.p));
        placeDot(mapPath, mapDot, mapState.p);
      },
      scrollTrigger: {
        trigger: ".trail-map",
        start: "top 82%",
        end: "bottom 45%",
        scrub: 0.6
      }
    });
  }
})();
