/* Bomb Timer engine. Depends on art.js (window.BombArt). */
(function () {
  'use strict';
  var A = window.BombArt; if (!A) return;
  var MIN = 5, MAX = 3600, LS = 'bombTimer.v2', BASE_TITLE = document.title;
  var PRESETS = [10, 30, 60, 120, 180, 300, 600];
  var RANGES = [[10, 30], [20, 60], [30, 90], [60, 180]];
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body, cfg = body.dataset;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var S = {
    mode: cfg.mode === 'hidden' ? 'hidden' : 'timer', chosen: clampInt(+cfg.t, 30), min: 20, max: 60,
    bomb: A.CHARS[cfg.bomb] ? cfg.bomb : 'classic', world: null, sound: 'loud', motion: !reduce, lite: 'auto', autoFs: false,
    phase: 'idle', booming: false, total: 0, endAt: 0, left: 0, lastTick: -1, customOpen: false
  };
  if (cfg.min && cfg.max) { S.min = +cfg.min; S.max = +cfg.max; }

  function clampInt(v, d) { return (isFinite(v) && v >= MIN && v <= MAX) ? Math.round(v) : d; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function okInt(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n; }
  function fmt(sec) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  function rangeLabel(a, b) { return (a % 60 === 0 && b % 60 === 0) ? (a / 60) + '–' + (b / 60) + ' min' : a + '–' + b + ' s'; }
  function say(t) { $('live').textContent = t; }
  function uniq(svg, p) { return svg.replace(/id="([^"]+)"/g, 'id="' + p + '$1"').replace(/url\(#([^)]+)\)/g, 'url(#' + p + '$1)'); }

  /* ---------- load settings ---------- */
  (function load() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { }
    if (d) {
      if (cfg.keepTime && okInt(d.t) && d.t >= MIN && d.t <= MAX) S.chosen = d.t;
      if (cfg.keepTime && (d.mode === 'timer' || d.mode === 'hidden')) S.mode = d.mode;
      if (okInt(d.min) && okInt(d.max) && d.min >= MIN && d.max <= MAX && d.min <= d.max && !cfg.min) { S.min = d.min; S.max = d.max; }
      if (d.sound === 'loud' || d.sound === 'soft' || d.sound === 'off') S.sound = d.sound;
      if (typeof d.motion === 'boolean') S.motion = d.motion;
      if (d.lite === 'auto' || d.lite === 'on' || d.lite === 'off') S.lite = d.lite;
      S.autoFs = !!d.autoFs;
      if (!cfg.force) {
        if (A.CHARS[d.bomb]) S.bomb = d.bomb;
        if (A.WORLDS[d.world]) S.world = d.world;
      }
    }
    if (cfg.force && A.WORLDS[cfg.world]) S.world = cfg.world;
    try {
      var q = new URLSearchParams(location.search);
      var t = parseInt(q.get('t'), 10), mn = parseInt(q.get('min'), 10), mx = parseInt(q.get('max'), 10);
      if (t >= MIN && t <= MAX) { S.mode = 'timer'; S.chosen = t; }
      else if (mn >= MIN && mx <= MAX && mn <= mx) { S.mode = 'hidden'; S.min = mn; S.max = mx; }
      if (A.CHARS[q.get('bomb')]) S.bomb = q.get('bomb');
      if (A.WORLDS[q.get('world')]) S.world = q.get('world');
    } catch (e) { }
    if (!S.world) S.world = (cfg.world && A.WORLDS[cfg.world] && cfg.bomb === S.bomb) ? cfg.world : A.CHARS[S.bomb].home;
  })();
  function save() {
    try {
      localStorage.setItem(LS, JSON.stringify({ mode: S.mode, t: S.chosen, min: S.min, max: S.max, sound: S.sound, motion: S.motion, lite: S.lite, autoFs: S.autoFs, bomb: S.bomb, world: S.world }));
    } catch (e) { }
  }
  function liteOn() {
    if (S.lite === 'on') return true; if (S.lite === 'off') return false;
    var c = navigator.connection;
    return (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || !!(c && c.saveData);
  }

  /* ---------- elements ---------- */
  var stage = $('stage'), bombBtn = $('bomb'), worldEl = $('world'), go = $('go'), hint = $('hint'), app = $('app');
  var fuse, spark, readout, FUSE_LEN = 1, lastText = '', raf = 0, boomTimer = 0;

  function drawChar() {
    bombBtn.innerHTML = '<svg viewBox="0 0 300 330" aria-hidden="true" focusable="false">' + uniq(A.CHARS[S.bomb].svg(), 'm-') + '</svg>';
    fuse = bombBtn.querySelector('.fuse'); spark = bombBtn.querySelector('.sparkpos'); readout = bombBtn.querySelector('.readout');
    FUSE_LEN = fuse.getTotalLength(); lastText = '';
  }
  function drawWorld() {
    worldEl.innerHTML = '<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' + uniq(A.WORLDS[S.world].svg(), 'w-') + '</svg>';
  }
  function applyMotion() {
    stage.classList.toggle('still', !S.motion || liteOn());
    stage.classList.toggle('calm-motion', !S.motion);
  }

  /* ---------- sound ---------- */
  var ac = null, master = null;
  function audioInit() {
    if (!ac) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { ac = new AC(); master = ac.createGain(); master.connect(ac.destination); setVol(); } catch (e) { ac = null; return; }
    }
    if (ac.state === 'suspended') { try { ac.resume(); } catch (e) { } }
  }
  function setVol() { if (master) master.gain.value = S.sound === 'loud' ? 1 : S.sound === 'soft' ? 0.22 : 0; }
  function tickSound(h) {
    if (!ac || S.sound === 'off') return;
    var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'square'; o.frequency.value = h === 'hot' ? 1568 : h === 'mid' ? 1175 : 880;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.09);
  }
  function boomSound() {
    if (!ac || S.sound === 'off') return;
    var low = { potato: 0.8, pumpkin: 0.9, robo: 1.25, beach: 1.3, cherry: 1.15 }[S.bomb] || 1;
    var t = ac.currentTime, len = Math.floor(ac.sampleRate * 1.8), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var n = ac.createBufferSource(); n.buffer = buf;
    var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(1800 * low, t); f.frequency.exponentialRampToValueAtTime(70, t + 1.5);
    var g = ac.createGain(); g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.7);
    n.connect(f); f.connect(g); g.connect(master); n.start(t); n.stop(t + 1.8);
    var o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(130 * low, t); o.frequency.exponentialRampToValueAtTime(30, t + 1);
    og.gain.setValueAtTime(0.9, t); og.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
    o.connect(og); og.connect(master); o.start(t); o.stop(t + 1.25);
  }

  /* ---------- particles ---------- */
  var fx = $('fx'), fctx = fx.getContext && fx.getContext('2d'), parts = [], fxRaf = 0;
  function burst() {
    if (!fctx || !S.motion) return;
    var r = stage.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    fx.width = r.width * dpr; fx.height = r.height * dpr; fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var b = bombBtn.getBoundingClientRect(), cx = b.left - r.left + b.width / 2, cy = b.top - r.top + b.height * 0.62;
    var cols = A.CHARS[S.bomb].colors, n = liteOn() ? 45 : 160, sc = r.width / 400;
    parts = [];
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, sp = (3 + Math.random() * 9) * sc;
      parts.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3 * sc, s: (3 + Math.random() * 7) * sc, c: cols[i % cols.length], rot: Math.random() * 6, vr: Math.random() * .4 - .2, life: 1, rect: Math.random() < .5 });
    }
    var ring = 0, start = performance.now();
    cancelAnimationFrame(fxRaf);
    (function step(now) {
      var dt = Math.min(2, (now - (step.t || now)) / 16.7 || 1); step.t = now;
      fctx.clearRect(0, 0, r.width, r.height);
      ring += 14 * sc * dt;
      if (ring < r.width) { fctx.strokeStyle = 'rgba(255,210,120,' + (1 - ring / r.width).toFixed(2) + ')'; fctx.lineWidth = 6 * sc; fctx.beginPath(); fctx.arc(cx, cy, ring, 0, 7); fctx.stroke(); }
      var alive = false;
      parts.forEach(function (p) {
        if (p.life <= 0) return; alive = true;
        p.vy += 0.25 * sc * dt; p.vx *= 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.life -= 0.012 * dt;
        fctx.globalAlpha = Math.max(0, p.life); fctx.fillStyle = p.c;
        fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot);
        if (p.rect) fctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); else { fctx.beginPath(); fctx.arc(0, 0, p.s / 2, 0, 7); fctx.fill(); }
        fctx.restore();
      });
      fctx.globalAlpha = 1;
      if (alive && now - start < 3500) fxRaf = requestAnimationFrame(step); else fctx.clearRect(0, 0, r.width, r.height);
    })(start);
  }

  /* ---------- wake lock, full screen ---------- */
  var wl = null;
  function wake(on) {
    try {
      if (on) {
        if ('wakeLock' in navigator && !wl && !document.hidden) navigator.wakeLock.request('screen').then(function (l) { wl = l; l.addEventListener('release', function () { wl = null; }); }).catch(function () { });
      } else if (wl) { wl.release().catch(function () { }); wl = null; }
    } catch (e) { }
  }
  var fsOK = !!(app.requestFullscreen || app.webkitRequestFullscreen) && document.fullscreenEnabled !== false;
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function enterFs() { try { var p = (app.requestFullscreen || app.webkitRequestFullscreen).call(app); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
  function exitFs() { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { } }
  function toggleFs() { if (!fsOK) return; if (fsEl()) exitFs(); else enterFs(); }

  /* ---------- timer ---------- */
  function remaining() { return S.phase === 'running' ? Math.max(0, S.endAt - Date.now()) : S.left; }
  function clearBoom() { clearTimeout(boomTimer); S.booming = false; stage.classList.remove('booming'); $('end').hidden = true; }
  function start() {
    audioInit(); clearBoom(); closeDialogs();
    S.total = S.mode === 'hidden' ? Math.round(S.min * 1000 + Math.random() * (S.max - S.min) * 1000) : S.chosen * 1000;
    S.left = S.total; S.endAt = Date.now() + S.total; S.phase = 'running'; S.lastTick = -1; S.customOpen = false;
    wake(true); if (S.autoFs && fsOK && !fsEl()) enterFs();
    say('Timer started'); render(); loop();
  }
  function pause() { S.left = remaining(); S.phase = 'paused'; wake(false); say('Paused'); render(); }
  function resume() { audioInit(); S.endAt = Date.now() + S.left; S.phase = 'running'; wake(true); say('Resumed'); render(); loop(); }
  function reset() { cancelAnimationFrame(raf); clearBoom(); S.phase = 'idle'; S.total = S.chosen * 1000; S.left = S.total; wake(false); render(); }
  function toggle() {
    if (S.booming) return;
    if (S.phase === 'idle' || S.phase === 'done') start(); else if (S.phase === 'running') pause(); else resume();
  }
  function finish(late) {
    cancelAnimationFrame(raf); S.phase = 'done'; S.left = 0; wake(false);
    $('endSub').textContent = (S.mode === 'hidden' ? 'The fuse was ' : 'That was ') + fmt(S.total / 1000) + '.';
    say("Time's up");
    if (late) { S.booming = false; $('end').hidden = false; render(); return; }
    S.booming = true; stage.classList.add('booming'); boomSound(); burst();
    if (navigator.vibrate) { try { navigator.vibrate([200, 80, 300]); } catch (e) { } }
    render();
    boomTimer = setTimeout(function () { S.booming = false; stage.classList.remove('booming'); $('end').hidden = false; render(); $('again').focus({ preventScroll: true }); }, 2200);
  }
  function adjust(delta) {
    if (S.mode === 'hidden' || S.phase === 'done') return;
    if (S.phase === 'idle') { setChosen(clamp(S.chosen + delta, MIN, MAX)); return; }
    var left = remaining(); if (delta < 0 && left <= MIN * 1000) return;
    var nl = clamp(left + delta * 1000, MIN * 1000, MAX * 1000), d = nl - left; if (!d) return;
    S.total += d; if (S.phase === 'running') S.endAt += d; else S.left = nl;
    render();
  }
  function setChosen(sec) { S.chosen = sec; S.mode = 'timer'; save(); if (S.phase !== 'idle') reset(); else { S.total = sec * 1000; S.left = S.total; render(); } }
  function setRange(a, b) { S.min = a; S.max = b; S.mode = 'hidden'; save(); if (S.phase !== 'idle') reset(); else render(); }
  function setMode(m) { if (S.mode === m) return; S.mode = m; S.customOpen = false; save(); reset(); }
  function heatOf(left) {
    if (S.mode === 'hidden') return 'mid';
    if (left <= 10000) return 'hot';
    return left / S.total <= 0.5 ? 'mid' : 'calm';
  }
  function update() {
    if (S.phase !== 'running') return;
    var left = remaining();
    if (left <= 0) { finish(Date.now() - S.endAt > 1500); return; }
    var h = heatOf(left), iv = S.mode === 'hidden' ? 600 : h === 'hot' ? 250 : h === 'mid' ? 500 : 1000;
    var idx = Math.floor((S.total - left) / iv);
    if (idx !== S.lastTick) { S.lastTick = idx; tickSound(h); }
    paint(left, h);
  }
  function loop() { cancelAnimationFrame(raf); var f = function () { update(); if (S.phase === 'running') raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  setInterval(function () { if (S.phase === 'running') update(); }, 500);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && S.phase === 'running') { update(); if (S.phase === 'running') { loop(); wake(true); } } });

  /* ---------- drawing ---------- */
  function paint(left, h) {
    var hid = S.mode === 'hidden' && S.phase !== 'done';
    var txt = hid ? '??:??' : fmt(Math.ceil(left / 1000));
    if (txt !== lastText) {
      lastText = txt; readout.textContent = txt;
      if (S.phase === 'running' || S.phase === 'paused') document.title = (hid ? 'Ticking…' : txt) + ' – Bomb Timer';
    }
    var idle = S.phase === 'idle';
    var frac = idle || hid ? 1 : clamp(left / S.total, 0, 1), on = frac * FUSE_LEN;
    fuse.style.strokeDasharray = on + ' ' + (FUSE_LEN + 20);
    fuse.style.visibility = on < 0.5 ? 'hidden' : 'visible';
    var p = fuse.getPointAtLength(on);
    spark.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
    var heat = idle ? 'calm' : h, ex = idle ? 'calm' : hid ? 'nervous' : (h === 'hot' ? 'panic' : h === 'mid' ? 'nervous' : 'calm');
    if (stage.dataset.heat !== heat) stage.dataset.heat = heat;
    if (stage.dataset.ex !== ex) stage.dataset.ex = ex;
  }
  function chip(label, pressed, fn) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = label;
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); b.addEventListener('click', fn); return b;
  }
  function drawChips() {
    var P = $('presets'), R = $('ranges'), isPreset = PRESETS.indexOf(S.chosen) > -1;
    P.textContent = ''; R.textContent = '';
    PRESETS.forEach(function (s) { P.appendChild(chip(fmt(s), !S.customOpen && S.chosen === s, function () { S.customOpen = false; setChosen(s); })); });
    P.appendChild(chip(isPreset || S.customOpen ? 'Custom' : 'Custom ' + fmt(S.chosen), S.customOpen || !isPreset, function () {
      S.customOpen = !S.customOpen;
      if (S.customOpen) { $('cMin').value = Math.floor(S.chosen / 60); $('cSec').value = S.chosen % 60; $('cMsg').textContent = ''; }
      if (S.phase !== 'idle') reset(); else render();
      if (S.customOpen) $('cMin').focus();
    }));
    var isRange = RANGES.some(function (r) { return r[0] === S.min && r[1] === S.max; });
    RANGES.forEach(function (r) { R.appendChild(chip(rangeLabel(r[0], r[1]), !S.customOpen && r[0] === S.min && r[1] === S.max, function () { S.customOpen = false; setRange(r[0], r[1]); })); });
    R.appendChild(chip(isRange || S.customOpen ? 'Custom' : 'Custom ' + S.min + '–' + S.max + ' s', S.customOpen || !isRange, function () {
      S.customOpen = !S.customOpen;
      if (S.customOpen) { $('rMin').value = S.min; $('rMax').value = S.max; $('rMsg').textContent = ''; }
      if (S.phase !== 'idle') reset(); else render();
      if (S.customOpen) $('rMin').focus();
    }));
    requestAnimationFrame(function () {
      [P, R].forEach(function (row) {
        var sel = row.querySelector('[aria-pressed=true]');
        if (sel && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, sel.offsetLeft - row.offsetLeft - row.clientWidth / 2 + sel.offsetWidth / 2);
      });
    });
  }
  var ICON_SOUND = { loud: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', soft: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>', off: '<path d="M4 9v6h4l5 4V5L8 9z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' };
  function render() {
    var hid = S.mode === 'hidden', ph = S.phase;
    $('mTimer').setAttribute('aria-pressed', hid ? 'false' : 'true');
    $('mHidden').setAttribute('aria-pressed', hid ? 'true' : 'false');
    $('presets').hidden = hid; $('ranges').hidden = !hid;
    $('customT').hidden = hid || !S.customOpen; $('customR').hidden = !hid || !S.customOpen;
    drawChips();
    stage.classList.toggle('idle', ph === 'idle');
    stage.classList.toggle('run', ph === 'running' || ph === 'paused');
    stage.classList.toggle('paused', ph === 'paused');
    stage.classList.toggle('done', ph === 'done');
    go.textContent = ph === 'running' ? 'Pause' : ph === 'paused' ? 'Resume' : ph === 'done' ? 'Run again' : (hid ? 'Light the fuse' : 'Start');
    go.classList.toggle('pause', ph === 'running'); go.disabled = S.booming;
    $('minus').hidden = hid; $('plus').hidden = hid; $('mainRow').classList.toggle('solo', hid);
    $('minus').disabled = $('plus').disabled = ph === 'done';
    bombBtn.setAttribute('aria-label', (ph === 'running' ? 'Pause' : ph === 'paused' ? 'Resume' : 'Start') + ' the timer (' + A.CHARS[S.bomb].name + ')');
    bombBtn.disabled = ph === 'done';
    hint.hidden = ph === 'running' || ph === 'done';
    hint.textContent = ph === 'paused' ? 'Paused' : hid ? 'Random fuse, ' + rangeLabel(S.min, S.max) + '. Tap the bomb' : 'Tap the bomb to start';
    $('sndIc').innerHTML = ICON_SOUND[S.sound]; $('sndTx').textContent = S.sound.charAt(0).toUpperCase() + S.sound.slice(1); $('sound').setAttribute('aria-label', 'Sound: ' + S.sound);
    if (ph === 'idle') document.title = BASE_TITLE;
    if (ph === 'done') document.title = "Time's up! – Bomb Timer";
    lastText = '';
    var left = remaining();
    paint(left, ph === 'idle' || ph === 'done' ? 'calm' : heatOf(left));
    renderSettings();
  }

  /* ---------- dialogs ---------- */
  function openDlg(id) { var d = $(id); if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); } }
  function closeDialogs() { Array.prototype.forEach.call(document.querySelectorAll('dialog[open]'), function (d) { if (d.close) d.close(); else d.removeAttribute('open'); }); }
  Array.prototype.forEach.call(document.querySelectorAll('[data-close]'), function (b) { b.addEventListener('click', closeDialogs); });
  Array.prototype.forEach.call(document.querySelectorAll('dialog'), function (d) { d.addEventListener('click', function (e) { if (e.target === d) closeDialogs(); }); });

  function fillPickers() {
    var cg = $('charGrid'), wg = $('worldGrid'); cg.textContent = ''; wg.textContent = '';
    A.CHAR_ORDER.forEach(function (id, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pick'; b.setAttribute('aria-pressed', id === S.bomb ? 'true' : 'false');
      b.innerHTML = '<svg class="cth" viewBox="0 0 300 330" aria-hidden="true">' + uniq(A.CHARS[id].svg(), 'c' + i + '-') + '</svg><span>' + A.CHARS[id].name + '</span>';
      var r = b.querySelector('.readout'); if (r) r.textContent = fmt(S.chosen);
      b.addEventListener('click', function () { S.bomb = id; S.world = A.CHARS[id].home; save(); drawChar(); drawWorld(); render(); closeDialogs(); say(A.CHARS[id].name + ' selected'); });
      cg.appendChild(b);
    });
    A.WORLD_ORDER.forEach(function (id, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pick'; b.setAttribute('aria-pressed', id === S.world ? 'true' : 'false');
      b.innerHTML = '<span class="th"><svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + uniq(A.WORLDS[id].svg(), 'v' + i + '-').replace(/class="(tw|flk|drift-x|drift-s|spin|spin-sec|swing|fall|steam|bob|sway|roll|flap)[^"]*"/g, '') + '</svg></span><span>' + A.WORLDS[id].name + '</span>';
      b.addEventListener('click', function () { S.world = id; save(); drawWorld(); closeDialogs(); say(A.WORLDS[id].name + ' background'); });
      wg.appendChild(b);
    });
    var stage0 = cg.querySelectorAll('.cth'); Array.prototype.forEach.call(stage0, function (s) { s.setAttribute('data-ex', 'calm'); });
  }
  $('pickBomb').addEventListener('click', function () { fillPickers(); openDlg('dlgBomb'); });
  $('pickWorld').addEventListener('click', function () { fillPickers(); openDlg('dlgWorld'); });
  $('more').addEventListener('click', function () { renderSettings(); openDlg('dlgSet'); });

  function setSwitch(el, on) { el.setAttribute('aria-checked', on ? 'true' : 'false'); }
  function renderSettings() {
    setSwitch($('swFs'), !!fsEl()); setSwitch($('swAuto'), S.autoFs); setSwitch($('swMotion'), S.motion);
    $('rowFs').hidden = !fsOK; $('rowAuto').hidden = !fsOK;
    Array.prototype.forEach.call(document.querySelectorAll('#segLite button'), function (b) { b.setAttribute('aria-pressed', b.dataset.v === S.lite ? 'true' : 'false'); });
    $('nativeShare').hidden = !navigator.share;
  }
  $('swFs').addEventListener('click', function () { toggleFs(); });
  $('swAuto').addEventListener('click', function () { S.autoFs = !S.autoFs; save(); renderSettings(); });
  $('swMotion').addEventListener('click', function () { S.motion = !S.motion; save(); applyMotion(); renderSettings(); });
  Array.prototype.forEach.call(document.querySelectorAll('#segLite button'), function (b) { b.addEventListener('click', function () { S.lite = b.dataset.v; save(); applyMotion(); renderSettings(); }); });

  /* ---------- share ---------- */
  function shareUrl() {
    var q = S.mode === 'hidden' ? 'min=' + S.min + '&max=' + S.max : 't=' + S.chosen;
    return location.origin + location.pathname + '?' + q + '&bomb=' + S.bomb + '&world=' + S.world;
  }
  function shareText() { return S.mode === 'hidden' ? 'Pass the bomb! Random fuse, ' + rangeLabel(S.min, S.max) + ':' : fmt(S.chosen) + ' bomb timer:'; }
  var toastT = 0;
  function toast(t) { var el = $('toast'); el.textContent = t; el.hidden = false; say(t); clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2200); }
  function copyLink() {
    var url = shareUrl();
    var legacy = function () { try { var ta = document.createElement('textarea'); ta.value = url; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); document.body.removeChild(ta); toast(ok ? 'Link copied' : 'Copy failed'); } catch (e) { toast('Copy failed'); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast('Link copied'); }, legacy); else legacy();
  }
  function whatsapp() { window.open('https://wa.me/?text=' + encodeURIComponent(shareText() + ' ' + shareUrl()), '_blank', 'noopener'); }
  function nativeShare() { if (navigator.share) navigator.share({ title: 'Bomb Timer', text: shareText(), url: shareUrl() }).catch(function () { }); else copyLink(); }
  Array.prototype.forEach.call(document.querySelectorAll('[data-share]'), function (b) {
    b.addEventListener('click', function () { var k = b.dataset.share; if (k === 'copy') copyLink(); else if (k === 'wa') whatsapp(); else nativeShare(); });
  });

  /* ---------- install (PWA) ---------- */
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; $('installBtn').hidden = false; $('installTip').hidden = true; });
  $('installBtn').addEventListener('click', function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function () { deferred = null; $('installBtn').hidden = true; }); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () { }); });
  }

  /* ---------- controls ---------- */
  go.addEventListener('click', toggle);
  bombBtn.addEventListener('click', toggle);
  $('again').addEventListener('click', start);
  $('change').addEventListener('click', function () { reset(); var row = $(S.mode === 'hidden' ? 'ranges' : 'presets'), b = row.querySelector('[aria-pressed=true]') || row.querySelector('button'); if (b) b.focus(); });
  $('reset').addEventListener('click', reset);
  $('minus').addEventListener('click', function () { adjust(-30); });
  $('plus').addEventListener('click', function () { adjust(30); });
  $('mTimer').addEventListener('click', function () { setMode('timer'); });
  $('mHidden').addEventListener('click', function () { setMode('hidden'); });
  $('sound').addEventListener('click', function () { S.sound = S.sound === 'loud' ? 'soft' : S.sound === 'soft' ? 'off' : 'loud'; save(); audioInit(); setVol(); if (S.sound !== 'off') tickSound('calm'); render(); });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (e) { document.addEventListener(e, renderSettings); });
  $('customT').addEventListener('submit', function (e) {
    e.preventDefault();
    var m = parseInt($('cMin').value || '0', 10), s = parseInt($('cSec').value || '0', 10), t = m * 60 + s;
    if (isNaN(t) || m < 0 || s < 0 || s > 59 || t < MIN || t > MAX) { $('cMsg').textContent = 'Pick a time between 0:05 and 60:00, with seconds from 0 to 59.'; return; }
    S.customOpen = false; setChosen(t);
  });
  $('customR').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = parseInt($('rMin').value, 10), b = parseInt($('rMax').value, 10);
    if (isNaN(a) || isNaN(b) || a < MIN || b > MAX || a > b) { $('rMsg').textContent = 'Use 5 to 3600 seconds, with the shortest no longer than the longest.'; return; }
    S.customOpen = false; setRange(a, b);
  });
  Array.prototype.forEach.call(document.querySelectorAll('a[data-t]'), function (a) {
    if (a.pathname !== location.pathname) return;
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault(); S.customOpen = false; setChosen(parseInt(a.getAttribute('data-t'), 10));
      window.scrollTo({ top: 0, behavior: S.motion ? 'smooth' : 'auto' }); go.focus({ preventScroll: true });
    });
  });
  function typing(t) { return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); }
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || document.querySelector('dialog[open]')) return;
    if (e.code === 'Space') { if (e.target && e.target.tagName === 'BUTTON' && e.target !== go && e.target !== bombBtn) return; e.preventDefault(); if (!e.repeat) toggle(); }
    else if (e.key === 'r' || e.key === 'R') reset();
    else if (e.key === 'f' || e.key === 'F') toggleFs();
  });

  /* ---------- boot ---------- */
  drawWorld(); drawChar(); applyMotion();
  S.total = S.chosen * 1000; S.left = S.total;
  stage.classList.remove('nojs');
  render();
})();
