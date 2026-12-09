/* Bomb Timer v3 motion layer (GSAP). Draws only: timer state lives in app.js.
   Every public hook is safe to call when GSAP is missing. */
(function () {
  'use strict';
  var FX = window.BombFX = {};
  var g = window.gsap;
  if (!g) return;

  var reduceMq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var E = {}, P = {}, on = true, lite = false, getState = function () { return {}; };
  var idle = [], heatT = [], blinkCall = null, tapCall = null, boomTl = null, introTl = null, curHeat = 'calm';
  var pupX = null, pupY = null, layerQ = [];

  function q(sel) { return E.charEl ? E.charEl.querySelector(sel) : null; }
  function killList(list) { while (list.length) { var t = list.pop(); if (t && t.kill) t.kill(); } }
  function motionOn() { return on && !reduceMq.matches; }

  /* ---------- binding ---------- */
  function bindChar() {
    P.svg = q('svg');
    P.root = q('.c-root') || P.svg;
    P.upper = q('.c-upper') || P.root;
    P.armL = q('.c-arm-l'); P.armR = q('.c-arm-r');
    P.eyes = q('.c-eyes'); P.pupils = q('.c-pupils');
    P.footR = q('.c-foot-r');
    P.sparkB = q('.spark-b');
    P.readout = q('.readout');
    P.shadow = q('.c-shadow');
    pupX = pupY = null;
    if (P.pupils) {
      pupX = g.quickTo(P.pupils, 'x', { duration: 0.35, ease: 'power3' });
      pupY = g.quickTo(P.pupils, 'y', { duration: 0.35, ease: 'power3' });
    }
  }
  function armOrigin(el) { return el ? el.getAttribute('data-sx') + ' ' + el.getAttribute('data-sy') : '0 0'; }
  function bindWorld() {
    layerQ = [];
    Array.prototype.forEach.call(E.worldEl.querySelectorAll('.layer'), function (el) {
      var d = parseFloat(el.getAttribute('data-depth')) || 0;
      if (!d) return;
      layerQ.push({ d: d, x: g.quickTo(el, 'x', { duration: 0.8, ease: 'power3' }), y: g.quickTo(el, 'y', { duration: 0.8, ease: 'power3' }) });
    });
  }

  /* ---------- idle life ---------- */
  function stopIdle() {
    killList(idle);
    if (blinkCall) { blinkCall.kill(); blinkCall = null; }
    if (tapCall) { tapCall.kill(); tapCall = null; }
  }
  function scheduleBlink() {
    blinkCall = g.delayedCall(2 + Math.random() * 4, function () {
      if (P.eyes) g.to(P.eyes, { scaleY: 0.08, transformOrigin: '50% 50%', duration: 0.07, yoyo: true, repeat: 1, ease: 'power1.inOut' });
      scheduleBlink();
    });
  }
  function scheduleTap() {
    tapCall = g.delayedCall(8, function () {
      var s = getState();
      if (P.footR && s.phase === 'idle') {
        var fx = +P.footR.getAttribute('data-fx'), fy = +P.footR.getAttribute('data-fy');
        g.to(P.footR, { rotation: -16, svgOrigin: (fx - 30) + ' ' + (fy + 14), duration: 0.12, yoyo: true, repeat: 5, ease: 'power1.inOut' });
      }
      scheduleTap();
    });
  }
  function startIdle() {
    stopIdle();
    if (P.eyes) scheduleBlink();
    if (!motionOn()) return;
    if (P.upper && P.upper !== P.root) idle.push(g.to(P.upper, { scaleY: 1.022, scaleX: 0.992, transformOrigin: '50% 100%', duration: 1.5, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
    scheduleTap();
  }

  /* ---------- heat (calm / mid / hot) ---------- */
  function armsTo(l, r, dur) {
    if (P.armL) g.to(P.armL, { rotation: l, svgOrigin: armOrigin(P.armL), duration: dur, ease: 'power2.out', overwrite: 'auto' });
    if (P.armR) g.to(P.armR, { rotation: r, svgOrigin: armOrigin(P.armR), duration: dur, ease: 'power2.out', overwrite: 'auto' });
  }
  FX.onHeat = function (heat, hidden) {
    curHeat = heat;
    killList(heatT);
    var m = motionOn();
    if (heat === 'calm') {
      armsTo(0, 0, 0.3);
      g.to(E.tint, { autoAlpha: 0, duration: 0.4 });
      g.to(E.vignette, { autoAlpha: 0, duration: 0.3 });
      if (P.upper) g.to(P.upper, { rotation: 0, duration: 0.3 });
      return;
    }
    if (hidden) { armsTo(38, -38, m ? 0.4 : 0); return; }
    if (heat === 'mid') {
      armsTo(42, -42, m ? 0.4 : 0);
      g.to(E.tint, { autoAlpha: 0.12, duration: m ? 0.4 : 0 });
      if (m && P.upper) heatT.push(g.fromTo(P.upper, { rotation: -1.6 }, { rotation: 1.6, transformOrigin: '50% 100%', duration: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
    } else {
      g.to(E.tint, { autoAlpha: 0.14, duration: 0.2 });
      if (m) {
        armsTo(150, -150, 0.25);
        if (P.armL) heatT.push(g.to(P.armL, { rotation: 128, svgOrigin: armOrigin(P.armL), duration: 0.16, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 0.25 }));
        if (P.armR) heatT.push(g.to(P.armR, { rotation: -128, svgOrigin: armOrigin(P.armR), duration: 0.16, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 0.33 }));
        heatT.push(g.to(P.root, { x: 'random(-4,4)', y: 'random(-3,1)', duration: 0.06, repeat: -1, repeatRefresh: true, ease: 'none' }));
      } else armsTo(150, -150, 0);
    }
  };

  /* ---------- per second ---------- */
  FX.onSecond = function (left, hidden) {
    if (hidden) return;
    var m = motionOn();
    if (P.readout) g.fromTo(P.readout, { scale: 1.08 }, { scale: 1, transformOrigin: '50% 50%', duration: 0.18, ease: 'power2.out' });
    if (curHeat === 'hot') {
      if (m) g.to(P.root, { scale: 1 + 0.12 * (1 - Math.max(0, left - 1) / 9), transformOrigin: '50% 100%', duration: 0.6, ease: 'power2.out' });
      g.fromTo(E.vignette, { autoAlpha: 0.85 }, { autoAlpha: 0.35, duration: 0.6, ease: 'power2.out' });
    }
    if (left >= 1 && left <= 5 && E.count5) {
      E.count5.textContent = left;
      if (m) g.fromTo(E.count5, { scale: 1.6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.22, ease: 'back.out(2)', onComplete: function () { g.to(E.count5, { autoAlpha: 0, duration: 0.2, delay: 0.25 }); } });
      else g.fromTo(E.count5, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, yoyo: true, repeat: 1, repeatDelay: 0.3 });
    }
  };

  /* ---------- actions ---------- */
  FX.intro = function () {
    if (introTl) introTl.kill();
    if (!P.root) return;
    g.set(E.charEl, { autoAlpha: 1 });
    if (!motionOn() || document.hidden) { startIdle(); return; }
    introTl = g.timeline({ onComplete: startIdle })
      .from(P.root, { y: -170, duration: 0.38, ease: 'power2.in' })
      .from(P.shadow, { scale: 0.3, transformOrigin: '50% 50%', autoAlpha: 0, duration: 0.38, ease: 'power2.in' }, 0)
      .to(P.root, { scaleY: 0.86, scaleX: 1.1, transformOrigin: '50% 100%', duration: 0.09, ease: 'power2.out' })
      .to(P.root, { scaleY: 1, scaleX: 1, duration: 0.32, ease: 'back.out(3)' });
  };
  function clearPose() {
    killList(heatT);
    if (P.root) g.set([P.root, P.upper], { clearProps: 'transform' });
    if (P.armL) g.set([P.armL, P.armR], { clearProps: 'transform' });
    g.set([E.tint, E.vignette], { autoAlpha: 0 });
    curHeat = 'calm';
  }
  FX.onStart = function (fromDone) {
    if (fromDone) { resetBoomVisuals(); clearPose(); FX.intro(); }
    if (!motionOn()) return;
    if (P.root && !fromDone) g.timeline().to(P.root, { scaleY: 0.9, scaleX: 1.06, transformOrigin: '50% 100%', duration: 0.08 }).to(P.root, { scaleY: 1, scaleX: 1, duration: 0.3, ease: 'back.out(3)' });
    if (P.sparkB) g.fromTo(P.sparkB, { scale: 0.2 }, { scale: 1, transformOrigin: '50% 50%', duration: 0.35, ease: 'back.out(3)' });
  };
  FX.onPause = function () { idle.concat(heatT).forEach(function (t) { t.pause(); }); };
  FX.onResume = function () { idle.concat(heatT).forEach(function (t) { t.resume(); }); };
  FX.onAdjust = function (d) {
    if (E.floatText) {
      E.floatText.textContent = (d > 0 ? '+' : '−') + Math.abs(d) + ' s';
      if (motionOn()) g.fromTo(E.floatText, { y: 0, autoAlpha: 1 }, { y: -60, autoAlpha: 0, duration: 0.8, ease: 'power2.out' });
      else g.fromTo(E.floatText, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.8 });
    }
    if (motionOn() && P.root) g.timeline().to(P.root, { y: -28, duration: 0.16, ease: 'power2.out' }).to(P.root, { y: 0, duration: 0.2, ease: 'power2.in' })
      .to(P.root, { scaleY: 0.92, scaleX: 1.05, transformOrigin: '50% 100%', duration: 0.06 }).to(P.root, { scaleY: 1, scaleX: 1, duration: 0.18, ease: 'back.out(3)' });
  };
  function resetBoomVisuals() {
    if (boomTl) { boomTl.kill(); boomTl = null; }
    g.set([E.boomWord, E.flash, E.count5], { autoAlpha: 0 });
    g.to(E.scorch, { autoAlpha: 0, duration: 0.3 });
    g.set([E.worldEl, E.stage], { x: 0, y: 0 });
    Array.prototype.forEach.call(E.stage.querySelectorAll('.puff'), function (p) { p.remove(); });
    if (shoot && shoot.reset) shoot.reset();
    if (E.ctx) E.ctx.clearRect(0, 0, E.canvas.width, E.canvas.height);
  }
  FX.onReset = function () {
    resetBoomVisuals();
    clearPose();
    g.set(E.charEl, { autoAlpha: 1 });
    startIdle();
  };

  /* ---------- explosion ---------- */
  var SHAPES = {
    rect: function (c, s) { c.fillRect(-s / 2, -s / 4, s, s / 2); c.strokeRect(-s / 2, -s / 4, s, s / 2); },
    strip: function (c, s) { c.fillRect(-s, -s / 8, s * 2, s / 4); },
    circle: function (c, s) { c.beginPath(); c.arc(0, 0, s / 2, 0, 7); c.fill(); c.stroke(); },
    star: function (c, s) { c.beginPath(); for (var i = 0; i < 10; i++) { var r = i % 2 ? s / 4 : s / 2, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke(); },
    drop: function (c, s) { c.beginPath(); c.moveTo(0, -s / 2); c.quadraticCurveTo(s / 2, s / 4, 0, s / 2); c.quadraticCurveTo(-s / 2, s / 4, 0, -s / 2); c.fill(); c.stroke(); },
    hex: function (c, s) { c.beginPath(); for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; c.lineTo(Math.cos(a) * s / 2, Math.sin(a) * s / 2); } c.closePath(); c.fill(); c.stroke(); },
    flake: function (c, s) { c.lineWidth = 2; for (var i = 0; i < 3; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(-s / 2, 0); c.lineTo(s / 2, 0); c.stroke(); } },
    fry: function (c, s) { c.fillRect(-s / 6, -s * 0.7, s / 3, s * 1.4); c.strokeRect(-s / 6, -s * 0.7, s / 3, s * 1.4); },
    seed: function (c, s) { c.beginPath(); c.ellipse(0, 0, s / 4, s / 2, 0, 0, 7); c.fill(); c.stroke(); }
  };
  function debris(colors, shapes, cx, cy, w, h) {
    var ctx = E.ctx; if (!ctx) return;
    var n = lite ? 45 : 160, sc = Math.max(0.6, w / 700), parts = [];
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = (4 + Math.random() * 12) * sc;
      parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 5 * sc, s: (8 + Math.random() * 14) * sc, c: colors[i % colors.length],
        f: SHAPES[shapes[i % shapes.length]] || SHAPES.rect, r: Math.random() * 6, vr: Math.random() * 0.5 - 0.25, life: 1 });
    }
    var ring = 0, t0 = performance.now(), last = t0;
    (function step(now) {
      var dt = Math.min(2.5, (now - last) / 16.7); last = now;
      ctx.clearRect(0, 0, w, h);
      ring += 22 * sc * dt;
      if (ring < Math.max(w, h)) {
        ctx.globalAlpha = Math.max(0, 1 - ring / Math.max(w, h)); ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = 10 * sc;
        ctx.beginPath(); ctx.arc(cx, cy, ring, 0, 7); ctx.stroke();
      }
      var alive = false;
      ctx.strokeStyle = '#1D1A39'; ctx.lineWidth = 2;
      for (var j = 0; j < parts.length; j++) {
        var p = parts[j]; if (p.life <= 0) continue; alive = true;
        p.vy += 0.34 * sc * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life -= 0.01 * dt;
        ctx.globalAlpha = Math.min(1, p.life * 2.5); ctx.fillStyle = p.c; ctx.strokeStyle = p.f === SHAPES.flake ? p.c : '#1D1A39';
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); p.f(ctx, p.s); ctx.restore();
      }
      ctx.globalAlpha = 1;
      if (alive && now - t0 < 3600 && boomTl) requestAnimationFrame(step); else ctx.clearRect(0, 0, w, h);
    })(t0);
  }
  function puffs(cx, cy, n) {
    for (var i = 0; i < n; i++) {
      var p = document.createElement('span'); p.className = 'puff'; E.stage.appendChild(p);
      var sz = 50 + Math.random() * 60;
      g.set(p, { width: sz, height: sz, left: cx - sz / 2 + (Math.random() - 0.5) * 120, top: cy - sz / 2 + (Math.random() - 0.5) * 40 });
      g.fromTo(p, { scale: 0.4, autoAlpha: 0.95 }, { scale: 1.5, y: -120 - Math.random() * 120, x: (Math.random() - 0.5) * 140, autoAlpha: 0, duration: 1.3 + Math.random() * 0.5, ease: 'power2.out', delay: Math.random() * 0.15, onComplete: function () { this.targets()[0].remove(); } });
    }
  }
  /* canvas-confetti 1.9.4 (ISC, catdad/canvas-confetti): one burst from the bomb, then two side cannons.
     Falls back to the hand-drawn debris if the library is missing. */
  var shoot = null;
  function blast(colors, shapes, cx, cy, w, h) {
    if (!window.confetti || !E.canvas) { debris(colors, shapes, cx, cy, w, h); return; }
    if (!shoot) shoot = window.confetti.create(E.canvas, { resize: true, useWorker: false, disableForReducedMotion: true });
    var kinds = []; (shapes || []).forEach(function (s) { var k = s === 'star' ? 'star' : s === 'circle' || s === 'seed' || s === 'drop' ? 'circle' : 'square'; if (kinds.indexOf(k) < 0) kinds.push(k); });
    if (!kinds.length) kinds = ['square', 'circle'];
    var n = lite ? 70 : 180, ox = cx / w, oy = cy / h;
    shoot({ particleCount: n, spread: 360, startVelocity: 48, ticks: 240, gravity: 0.9, scalar: 1.3, origin: { x: ox, y: oy }, colors: colors, shapes: kinds });
    shoot({ particleCount: Math.round(n / 3), spread: 70, startVelocity: 62, ticks: 260, scalar: 1.1, angle: 90, origin: { x: ox, y: oy }, colors: colors, shapes: kinds });
    g.delayedCall(0.3, function () {
      shoot({ particleCount: Math.round(n / 3), angle: 60, spread: 55, startVelocity: 58, origin: { x: 0, y: 0.95 }, colors: colors, shapes: kinds });
      shoot({ particleCount: Math.round(n / 3), angle: 120, spread: 55, startVelocity: 58, origin: { x: 1, y: 0.95 }, colors: colors, shapes: kinds });
    });
  }
  FX.boom = function (o) {
    killList(heatT); stopIdle();
    if (boomTl) boomTl.kill();
    var m = motionOn();
    if (o.late) { g.set([E.charEl, E.tint, E.vignette], { autoAlpha: 0 }); return; }
    var sr = E.stage.getBoundingClientRect(), br = E.charEl.getBoundingClientRect();
    var cx = br.left - sr.left + br.width / 2, cy = br.top - sr.top + br.height * 0.58;
    if (E.canvas && !window.confetti) {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      E.canvas.width = sr.width * dpr; E.canvas.height = sr.height * dpr;
      E.ctx = E.canvas.getContext('2d'); E.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    boomTl = g.timeline();
    if (!m) {
      boomTl.set(E.charEl, { autoAlpha: 0 }, 0).set([E.tint, E.vignette], { autoAlpha: 0 }, 0)
        .fromTo(E.boomWord, { autoAlpha: 0, scale: 1, rotation: -6 }, { autoAlpha: 1, duration: 0.3 }, 0)
        .to(E.boomWord, { autoAlpha: 0, duration: 0.3 }, 1.6);
      return;
    }
    boomTl.addLabel('hold', 0)
      .to(P.root, { scale: 1.25, transformOrigin: '50% 100%', duration: 0.08, ease: 'power2.out' }, 'hold')
      .addLabel('flash', 0.08)
      .fromTo(E.flash, { autoAlpha: 1, backgroundColor: '#FFFFFF' }, { backgroundColor: '#FFD23F', duration: 0.06 }, 'flash')
      .to(E.flash, { autoAlpha: 0, duration: 0.4, ease: 'power2.out' }, 'flash+=0.06');
    var amp = lite ? 8 : 16;
    for (var i = 0; i < 9; i++) {
      var a = amp * (1 - i / 9);
      boomTl.to([E.worldEl, E.stage], { x: (i % 2 ? -1 : 1) * a, y: (i % 3 - 1) * a * 0.6, duration: 0.05, ease: 'none' }, 0.08 + i * 0.05);
    }
    boomTl.to([E.worldEl, E.stage], { x: 0, y: 0, duration: 0.08 }, 0.55)
      .addLabel('burst', 0.12)
      .set(E.charEl, { autoAlpha: 0 }, 'burst')
      .set(P.root, { scale: 1 }, 'burst')
      .call(function () { blast(o.colors, o.debris, cx, cy, sr.width, sr.height); }, null, 0.1)
      .addLabel('word', 0.15)
      .fromTo(E.boomWord, { autoAlpha: 1, scale: 0, rotation: -24 }, { scale: 1.15, rotation: -6, duration: 0.22, ease: 'back.out(2.2)' }, 'word')
      .to(E.boomWord, { scale: 1, duration: 0.2, ease: 'power2.out' }, 'word+=0.22')
      .addLabel('smoke', 0.25)
      .call(function () { puffs(cx, cy + br.height * 0.2, lite ? 4 : 8); }, null, 'smoke')
      .fromTo(E.scorch, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 0.85, scale: 1, duration: 0.3, ease: 'power2.out' }, 'smoke')
      .addLabel('settle', 1.6)
      .to([E.tint, E.vignette], { autoAlpha: 0, duration: 0.6, ease: 'power1.out' }, 'smoke')
      .to(E.boomWord, { scale: 0.6, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, 'settle');
  };

  /* ---------- world and character changes ---------- */
  FX.onCharChange = function () { if (introTl) introTl.kill(); stopIdle(); killList(heatT); bindChar(); FX.intro(); };
  FX.onWorldChange = function (first) { bindWorld(); if (!first && motionOn()) g.from(E.worldEl, { autoAlpha: 0, duration: 0.3, ease: 'power1.out' }); };
  FX.setMotion = function (o) {
    on = !!o.motion; lite = !!o.lite;
    var s = getState();
    if (s.phase === 'idle') startIdle();
    if (!motionOn() || lite) layerQ.forEach(function (l) { l.x(0); l.y(0); });
  };

  /* ---------- init ---------- */
  FX.init = function (o) {
    E = o; getState = o.getState || getState;
    E.tint = o.scene.querySelector('.tint'); E.vignette = o.scene.querySelector('.vignette'); E.flash = o.scene.querySelector('.flash');
    E.boomWord = document.getElementById('boomWord'); E.count5 = document.getElementById('count5'); E.floatText = document.getElementById('floatText');
    E.scorch = document.getElementById('scorch');
    g.set([E.tint, E.vignette, E.flash, E.boomWord, E.count5, E.scorch], { autoAlpha: 0 });
    o.scene.addEventListener('pointermove', function (e) {
      if (!motionOn()) return;
      var r = o.scene.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * 2 - 1, py = (e.clientY - r.top) / r.height * 2 - 1;
      if (!lite) layerQ.forEach(function (l) { l.x(-px * l.d * 24); l.y(-py * l.d * 10); });
      if (pupX && P.svg) {
        var b = P.svg.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height * 0.45);
        var len = Math.max(1, Math.hypot(dx, dy)), k = Math.min(1, len / 300) * 5;
        pupX(dx / len * k); pupY(dy / len * k);
      }
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { if (document.hidden) g.globalTimeline.pause(); else g.globalTimeline.resume(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var vis = en[0].isIntersecting;
        idle.forEach(function (t) { vis ? t.resume() : t.pause(); });
      }).observe(o.scene);
    }
  };
})();
