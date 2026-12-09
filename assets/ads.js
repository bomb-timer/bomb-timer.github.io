/* Adsterra ad slots for Bomb Timer.
   - Nothing loads until the page has finished loading and the browser is idle, so the timer always comes first.
   - Content slots load when they come near the screen; dialog and end-screen slots load when they open (BombAds.show).
   - Banners load one at a time because each Adsterra banner reads the global atOptions when its script runs.
   - No ads are placed inside the timer scene itself. */
(function () {
  'use strict';
  var HOST = 'https://bauval.org';
  var UNITS = {
    rect: { key: '377855b9a835a8713f3ef93f232e95b1', w: 300, h: 250 },
    lead: { key: 'f585c2051bba07a6436dda2822361d29', w: 728, h: 90 },
    mob: { key: '09151d67162a0f4ef611770810a313ec', w: 320, h: 50 },
    sky: { key: 'c856e185a5634ed96413d6f7c9e488e8', w: 160, h: 600 }
  };
  var NATIVE = '4fc42b3460a26d7da432f46c7a9d849c';
  var queue = [], busy = false, ready = false, waiting = [], io = null, nativeUsed = false;

  function unitFor(el) {
    var t = el.getAttribute('data-ad');
    if (t === 'lead') return el.clientWidth >= UNITS.lead.w ? UNITS.lead : UNITS.mob;
    return UNITS[t] || null;
  }
  function next() {
    if (busy || !queue.length) return;
    var el = queue.shift(), t = el.getAttribute('data-ad'), finished = false;
    var done = function () { if (finished) return; finished = true; busy = false; setTimeout(next, 80); };
    busy = true;
    var box = document.createElement('div'); box.className = 'ad-in'; el.appendChild(box);
    var s = document.createElement('script'); s.setAttribute('data-cfasync', 'false');
    if (t === 'native') {
      if (nativeUsed) { el.hidden = true; done(); return; }
      nativeUsed = true;
      var c = document.createElement('div'); c.id = 'container-' + NATIVE;
      s.async = true; s.src = HOST + '/21/' + NATIVE;
      box.appendChild(s); box.appendChild(c); el.classList.add('ad-on'); done(); return;
    }
    var u = unitFor(el);
    if (!u || el.clientWidth < u.w - 2) { el.hidden = true; done(); return; }
    box.style.minHeight = u.h + 'px';
    window.atOptions = { key: u.key, format: 'iframe', height: u.h, width: u.w, params: {} };
    s.src = HOST + '/22/' + u.key; s.onload = s.onerror = done;
    box.appendChild(s); el.classList.add('ad-on');
    setTimeout(done, 5000);
  }
  function load(el) {
    if (!el || el.getAttribute('data-ad-on')) return;
    el.setAttribute('data-ad-on', '1'); queue.push(el); next();
  }
  function start() {
    ready = true;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } });
      }, { rootMargin: '300px 0px' });
    }
    Array.prototype.forEach.call(document.querySelectorAll('.ad[data-ad]:not([data-manual])'), function (el) { if (io) io.observe(el); else load(el); });
    waiting.splice(0).forEach(load);
  }
  window.BombAds = {
    /* Load a slot that lives in a dialog or the end screen, once it is on screen. */
    show: function (el) { if (!el) return; if (ready) load(el); else if (waiting.indexOf(el) < 0) waiting.push(el); }
  };
  function idle() { (window.requestIdleCallback || function (f) { setTimeout(f, 1200); })(start, { timeout: 3000 }); }
  if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle);
})();
