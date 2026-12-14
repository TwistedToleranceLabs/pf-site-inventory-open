/* Allison Sharpe Photography: motion helpers shared by the site and the library.
   Needs sprite.js loaded first (it injects the doodle symbols). */
(function(){
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.getAttribute('data-motion') === 'off';

  function useSvg(id, cls){
    var s = document.createElementNS('http://www.w3.org/2000/svg','svg');
    s.setAttribute('class', cls || 'doodle');
    s.setAttribute('aria-hidden','true');
    var u = document.createElementNS('http://www.w3.org/2000/svg','use');
    u.setAttribute('href','#'+id);
    s.appendChild(u);
    return s;
  }

  /* Sketch-on: add .in when an element scrolls into view, with a safety net */
  var drawn = [].slice.call(document.querySelectorAll('.draw'));
  function revealAll(){ drawn.forEach(function(el){ el.classList.add('in'); }); }
  if ('IntersectionObserver' in window && !reduce){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    },{threshold:.35});
    drawn.forEach(function(el){ io.observe(el); });
    setTimeout(function(){ /* anything still hidden after a few seconds in view-less contexts */
      drawn.forEach(function(el){ var r = el.getBoundingClientRect(); if(r.top < innerHeight && r.bottom > 0) el.classList.add('in'); });
    }, 2500);
  } else { revealAll(); }

  /* Replay a draw-on doodle */
  window.replayDraw = function(el){
    el.classList.remove('in'); void el.getBoundingClientRect(); requestAnimationFrame(function(){ el.classList.add('in'); });
  };

  /* Burst of little doodles from a point */
  var BURST = ['heart','sparkle','star','peach','magnolia'];
  window.burst = function(x, y, opts){
    if(reduce) return;
    opts = opts || {};
    var ids = opts.ids || BURST, n = opts.count || 9;
    for(var i=0;i<n;i++){
      var el = useSvg('d-'+ids[Math.floor(Math.random()*ids.length)], 'doodle ds-pop fill');
      el.style.left = x+'px'; el.style.top = y+'px';
      var s = 18 + Math.random()*18; el.style.width = s+'px'; el.style.height = s+'px';
      document.body.appendChild(el);
      var a = Math.random()*Math.PI*2, d = 50 + Math.random()*90;
      var dx = Math.cos(a)*d, dy = Math.sin(a)*d - 40;
      var an = el.animate([
        {transform:'translate(-50%,-50%) scale(.3) rotate(0deg)',opacity:1},
        {transform:'translate('+dx+'px,'+dy+'px) scale(1) rotate('+(Math.random()*120-60)+'deg)',opacity:1,offset:.6},
        {transform:'translate('+dx*1.2+'px,'+(dy+40)+'px) scale(.8) rotate('+(Math.random()*160-80)+'deg)',opacity:0}
      ],{duration:900+Math.random()*400,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'});
      an.onfinish = (function(e){ return function(){ e.remove(); }; })(el);
    }
  };
  document.addEventListener('click', function(e){
    var t = e.target.closest && e.target.closest('[data-burst]');
    if(t){ var r = t.getBoundingClientRect(); burst(e.clientX || r.left+r.width/2, e.clientY || r.top+r.height/2); }
  });

  /* Snap + develop widget.  initSnap(el, [{src, place}, ...]) */
  window.initSnap = function(el, photos){
    var queue = [], count = 0, maxShown = 4;
    function nextPhoto(){
      if(!queue.length){ queue = photos.slice().sort(function(){ return Math.random()-.5; }); }
      return queue.pop();
    }
    el.innerHTML =
      '<div><button class="snap-cam" type="button" aria-label="Take a sample photo">' +
      '<svg class="brand" viewBox="0 0 119 96" aria-hidden="true"><use href="#b-camera"/></svg>' +
      '<span class="snap-flash"></span><svg class="doodle snap-spark fill" aria-hidden="true"><use href="#d-sparkle"/></svg></button>' +
      '<span class="snap-hint">Tap the camera</span></div>' +
      '<div class="snap-stack" aria-live="polite"></div>';
    var cam = el.querySelector('.snap-cam'), stack = el.querySelector('.snap-stack');
    function shoot(){
      var p = nextPhoto(); count++;
      cam.classList.remove('shoot'); void cam.offsetWidth; cam.classList.add('shoot');
      if(!reduce){ var r = cam.getBoundingClientRect(); burst(r.left + r.width*.62, r.top + r.height*.05, {ids:['sparkle','star'],count:5}); }
      var pol = document.createElement('div');
      pol.className = 'pol' + (reduce ? '' : ' dev');
      pol.style.setProperty('--rot', (Math.random()*10-5).toFixed(1)+'deg');
      pol.style.setProperty('--y', (Math.random()*22-11).toFixed(0)+'px');
      var img = new Image(); img.alt = p.alt || ('Senior portrait, '+p.place); img.src = p.src;
      var cap = document.createElement('span'); cap.textContent = p.place;
      pol.appendChild(img); pol.appendChild(cap);
      var kids = stack.querySelectorAll('.pol:not(.out)');
      if(kids.length >= maxShown){ var old = kids[0]; old.classList.add('out'); setTimeout(function(){ old.remove(); }, 480); }
      stack.appendChild(pol);
    }
    cam.addEventListener('click', shoot);
    shoot(); setTimeout(shoot, 700);
    return {shoot: shoot};
  };

  window.AS = {useSvg: useSvg, reduce: reduce};
})();
