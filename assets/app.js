/* Bomb Timer engine. Timer truth is Date.now(); fx.js only draws.
   Depends on art.js (window.BombArt). fx.js (window.BombFX) is optional. */
(function () {
  'use strict';
  var A = window.BombArt; if (!A) return;
  var FX = window.BombFX || {};
  function fx(name) { if (typeof FX[name] === 'function') { try { return FX[name].apply(FX, Array.prototype.slice.call(arguments, 1)); } catch (e) { } } }
  var MIN = 5, MAX = 3600, LS = 'bombTimer.v2', BASE_TITLE = document.title;
  var PRESETS = [10, 30, 60, 120, 180, 300, 600];
  var RANGES = [[10, 30], [20, 60], [30, 90], [60, 180]];
  var $ = function (id) { return document.getElementById(id); };
  var cfg = document.body.dataset;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var S = {
    mode: cfg.mode === 'hidden' ? 'hidden' : 'timer', chosen: clampInt(+cfg.t, 30), min: 20, max: 60,
    bomb: A.CHARS[cfg.bomb] ? cfg.bomb : 'classic', world: null, sound: 'loud', motion: !reduce, lite: 'auto', autoFs: false, autoHide: true, tips: true, pack: 'classic',
    phase: 'idle', booming: false, total: 0, endAt: 0, left: 0, lastTick: -1, lastSec: -1, heat: null
  };
  if (cfg.min && cfg.max) { S.min = +cfg.min; S.max = +cfg.max; }

  /* ---------- locks: Classic Bomb (and the page's own bomb and world) are free; one short ad unlocks one more for 24 hours ---------- */
  var UL = 'bombTimer.unlocks', UNLOCK_MS = 24 * 3600 * 1000;
  var PACK_ORDER = ['classic', 'digital', 'kitchen', 'party', 'bells', 'spooky', 'arcade', 'whistle', 'bubbles'];
  var PACK_INFO = {
    classic: { name: 'Classic', icon: 'bomb', line: 'Tick tock and a big BOOM' },
    digital: { name: 'Digital', icon: 'robot', line: 'Beeps and an electric zap' },
    kitchen: { name: 'Kitchen ding', icon: 'cooking', line: 'Wood-block ticks and a ding ding ding' },
    party: { name: 'Party popper', icon: 'party-popper', line: 'Claps, a party horn and confetti pops' },
    bells: { name: 'Jingle bells', icon: 'bell', line: 'Sleigh-bell ticks and a chime' },
    spooky: { name: 'Spooky', icon: 'ghost', line: 'Creaky knocks and a ghostly wail' },
    arcade: { name: 'Arcade', icon: 'video-game', line: '8-bit blips and a pixel explosion' },
    whistle: { name: 'Coach whistle', icon: 'stopwatch', line: 'Beeps and a referee whistle' },
    bubbles: { name: 'Bubbles', icon: 'bubbles', line: 'Water drops and popping bubbles' }
  };
  if (PACK_ORDER.indexOf(cfg.sound) >= 0) S.pack = cfg.sound;
  var freeB = { classic: 1 }, freeW = { night: 1 }, freeS = { classic: 1 };
  if (PACK_ORDER.indexOf(cfg.sound) >= 0) freeS[cfg.sound] = 1;
  if (A.CHARS[cfg.bomb]) { freeB[cfg.bomb] = 1; freeW[A.CHARS[cfg.bomb].home] = 1; }
  if (cfg.world && A.WORLDS[cfg.world]) freeW[cfg.world] = 1;
  var unlocks = {}; try { unlocks = JSON.parse(localStorage.getItem(UL) || '{}') || {}; } catch (e) { }
  function isOpen(kind, id) { return !!(kind === 'b' ? freeB : kind === 'w' ? freeW : freeS)[id] || (unlocks[kind + ':' + id] || 0) > Date.now(); }
  function grant(kind, id) { unlocks[kind + ':' + id] = Date.now() + UNLOCK_MS; try { localStorage.setItem(UL, JSON.stringify(unlocks)); } catch (e) { } }
  var ICON_LOCK = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6" /> <path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" /> <path d="M8 11v-4a4 4 0 1 1 8 0v4" /></svg>';

  function clampInt(v, d) { return (isFinite(v) && v >= MIN && v <= MAX) ? Math.round(v) : d; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function okInt(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n; }
  function fmt(sec) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  function rangeLabel(a, b) { return (a % 60 === 0 && b % 60 === 0) ? (a / 60) + '–' + (b / 60) + ' min' : a + '–' + b + ' s'; }
  function say(t) { $('live').textContent = t; }
  function uniq(svg, p) { return svg.replace(/id="([^"]+)"/g, 'id="' + p + '$1"').replace(/url\(#([^)]+)\)/g, 'url(#' + p + '$1)'); }
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  /* ---------- settings ---------- */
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
      if (typeof d.autoHide === 'boolean') S.autoHide = d.autoHide;
      if (typeof d.tips === 'boolean') S.tips = d.tips;
      if (!cfg.force && PACK_ORDER.indexOf(d.pack) >= 0) S.pack = d.pack;
      if (!cfg.force) { if (A.CHARS[d.bomb]) S.bomb = d.bomb; if (A.WORLDS[d.world]) S.world = d.world; }
    }
    if (cfg.force && A.WORLDS[cfg.world]) S.world = cfg.world;
    try {
      var q = new URLSearchParams(location.search);
      var t = parseInt(q.get('t'), 10), mn = parseInt(q.get('min'), 10), mx = parseInt(q.get('max'), 10);
      if (t >= MIN && t <= MAX) { S.mode = 'timer'; S.chosen = t; }
      else if (mn >= MIN && mx <= MAX && mn <= mx) { S.mode = 'hidden'; S.min = mn; S.max = mx; }
      if (A.CHARS[q.get('bomb')]) { S.bomb = q.get('bomb'); freeB[S.bomb] = 1; }
      if (A.WORLDS[q.get('world')]) { S.world = q.get('world'); freeW[S.world] = 1; }
    } catch (e) { }
    if (!S.world) S.world = (cfg.world && A.WORLDS[cfg.world] && cfg.bomb === S.bomb) ? cfg.world : A.CHARS[S.bomb].home;
    /* an unlock that ran out falls back to a free bomb and world */
    if (!isOpen('b', S.bomb)) { S.bomb = A.CHARS[cfg.bomb] ? cfg.bomb : 'classic'; S.world = null; }
    if (!S.world || !isOpen('w', S.world)) S.world = isOpen('w', A.CHARS[S.bomb].home) ? A.CHARS[S.bomb].home : 'night';
    if (!isOpen('s', S.pack)) S.pack = freeS[cfg.sound] ? cfg.sound : 'classic';
  })();
  function save() {
    try { localStorage.setItem(LS, JSON.stringify({ mode: S.mode, t: S.chosen, min: S.min, max: S.max, sound: S.sound, motion: S.motion, lite: S.lite, autoFs: S.autoFs, autoHide: S.autoHide, tips: S.tips, pack: S.pack, bomb: S.bomb, world: S.world })); } catch (e) { }
  }
  function liteOn() {
    if (S.lite === 'on') return true; if (S.lite === 'off') return false;
    var c = navigator.connection;
    return (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || !!(c && c.saveData);
  }

  /* ---------- elements ---------- */
  var scene = $('app'), stage = $('stage'), bombBtn = $('bomb'), worldEl = $('world'), go = $('go'), hint = $('hint');
  var fuses = [], fuse, spark, readout, ghost, FUSE_LEN = 1, lastText = '', raf = 0, boomTimer = 0;

  function drawChar() {
    var c = A.CHARS[S.bomb];
    var pcb = $('pcBombImg'); if (pcb) pcb.src = '/assets/pre/char-' + S.bomb + '.webp';
    bombBtn.innerHTML = '<svg viewBox="' + (c.vb || '0 0 400 440') + '" aria-hidden="true" focusable="false">' + uniq(c.svg(), 'm-') + '</svg>';
    bombBtn.classList.toggle('legacy', !!c.legacy);
    fuse = bombBtn.querySelector('.fuse'); fuses = bombBtn.querySelectorAll('.fuse, .fuse-ol');
    spark = bombBtn.querySelector('.sparkpos'); readout = bombBtn.querySelector('.readout'); ghost = bombBtn.querySelector('.readout-ghost');
    FUSE_LEN = fuse.getTotalLength(); lastText = '';
    var poster = stage.querySelector('.poster'); if (poster) poster.remove();
    fx('onCharChange');
  }
  function drawWorld(first) {
    var w = A.WORLDS[S.world], html = '';
    var pcw = $('pcWorldImg'); if (pcw) pcw.src = '/assets/pre/world-' + S.world + '.svg';
    w.layers().forEach(function (l, i) {
      html += '<svg class="layer" data-depth="' + (l.depth || 0) + '" viewBox="' + (w.vb || '0 0 1600 900') + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">' + uniq(l.svg, 'w' + i + '-') + '</svg>';
    });
    worldEl.innerHTML = html;
    drawWall(w);
    scene.dataset.world = S.world;
    fitWorld();
    scene.classList.toggle('w-dark', !!w.dark);
    fx('onWorldChange', !!first);
  }
  /* Floating wallpaper over the whole scene: snowflakes, balloons, bats, stars. Deterministic positions. */
  function drawWall(w) {
    var el = $('wall'); if (!el) return;
    var out = '', seed = 7;
    var rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    (w.wall || []).forEach(function (f) {
      for (var i = 0; i < f.n; i++) {
        var size = Math.round(f.size[0] + rnd() * (f.size[1] - f.size[0]));
        var left = (4 + (i + rnd() * 0.8) / f.n * 92).toFixed(1), top = (f.top[0] + rnd() * (f.top[1] - f.top[0])).toFixed(1);
        var dur = (f.a === 'fall' ? 9 + rnd() * 7 : f.a === 'rise' ? 12 + rnd() * 8 : f.a === 'fly' ? 14 + rnd() * 8 : 2.5 + rnd() * 2).toFixed(1);
        out += '<img class="fl fl-' + f.a + '" src="/assets/props/' + f.p + '.svg" alt="" width="' + size + '" height="' + size + '" style="left:' + left + '%;top:' + top + '%;animation-duration:' + dur + 's;animation-delay:-' + (rnd() * 12).toFixed(1) + 's">';
      }
    });
    el.innerHTML = out;
  }
  /* Place the world so its stand line sits under the character's feet at any screen shape. */
  function fitWorld() {
    var w = A.WORLDS[S.world]; if (!w) return;
    var vb = (w.vb || '0 0 1600 900').split(' ').map(Number), vw = vb[2], vh = vb[3], stand = w.stand || vh * 0.84;
    var sr = scene.getBoundingClientRect(), st = stage.getBoundingClientRect();
    var W = sr.width, B = st.bottom - sr.top;
    if (!W || !B) return;
    var s = Math.max(W / vw, Math.min(W / (vw * 0.4375), B / stand));
    worldEl.style.width = (vw * s) + 'px'; worldEl.style.height = (vh * s) + 'px';
    worldEl.style.left = ((W - vw * s) / 2) + 'px'; worldEl.style.top = (B - stand * s) + 'px';
  }
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(function () { fitWorld(); }); ro.observe(scene); ro.observe(stage); } else window.addEventListener('resize', fitWorld);
  function applyMotion() {
    scene.classList.toggle('still', !S.motion || liteOn());
    scene.classList.toggle('calm-motion', !S.motion);
    fx('setMotion', { motion: S.motion, lite: liteOn() });
  }

  /* ---------- sound ---------- */
  var ac = null, master = null, sizzle = null;
  function audioInit() {
    if (!ac) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { ac = new AC(); master = ac.createGain(); master.connect(ac.destination); setVol(); } catch (e) { ac = null; return; }
    }
    if (ac.state === 'suspended') { try { ac.resume(); } catch (e) { } }
  }
  function setVol() { if (master) master.gain.value = S.sound === 'loud' ? 1 : S.sound === 'soft' ? 0.22 : 0; }
  function beep(freq, len, vol, type) {
    if (!ac || S.sound === 'off') return;
    var t = ac.currentTime, o = ac.createOscillator(), gn = ac.createGain();
    o.type = type || 'square'; o.frequency.value = freq;
    gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.005); gn.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(gn); gn.connect(master); o.start(t); o.stop(t + len + 0.02);
  }
  function classicTick(h) { beep(h === 'hot' ? 1568 : h === 'mid' ? 1175 : 880, 0.07, 0.2); }
  function tickSound(h) { (PACKS[S.pack] || PACKS.classic).tick(h); }
  function boomSound() { (PACKS[S.pack] || PACKS.classic).boom(); }
  function noiseBuf(sec) {
    var len = Math.floor(ac.sampleRate * sec), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }
  function sizzleOn(on) {
    if (!ac) return;
    if (on && !sizzle) {
      var n = ac.createBufferSource(); n.buffer = noiseBuf(2); n.loop = true;
      var f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 5200; f.Q.value = 0.9;
      var gn = ac.createGain(); gn.gain.value = 0.035;
      n.connect(f); f.connect(gn); gn.connect(master); n.start();
      sizzle = n;
    } else if (!on && sizzle) { try { sizzle.stop(); } catch (e) { } sizzle = null; }
  }
  function classicBoom() {
    if (!ac || S.sound === 'off') return;
    var low = A.CHARS[S.bomb].boom || ({ potato: 0.8, pumpkin: 0.9, robo: 1.25, beach: 1.3, cherry: 1.15 }[S.bomb] || 1);
    var t = ac.currentTime, n = ac.createBufferSource(); n.buffer = noiseBuf(2.2);
    var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(2200 * low, t); f.frequency.exponentialRampToValueAtTime(60, t + 1.8);
    var gn = ac.createGain(); gn.gain.setValueAtTime(1, t); gn.gain.exponentialRampToValueAtTime(0.001, t + 2);
    n.connect(f); f.connect(gn); gn.connect(master); n.start(t); n.stop(t + 2.2);
    var o = ac.createOscillator(), og = ac.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(120 * low, t); o.frequency.exponentialRampToValueAtTime(28, t + 1.1);
    og.gain.setValueAtTime(1, t); og.gain.exponentialRampToValueAtTime(0.001, t + 1.3);
    o.connect(og); og.connect(master); o.start(t); o.stop(t + 1.35);
    for (var i = 0; i < 7; i++) {
      var c = ac.createBufferSource(); c.buffer = noiseBuf(0.05);
      var cg = ac.createGain(), at = t + 0.25 + Math.random() * 0.9; cg.gain.setValueAtTime(0.25, at); cg.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
      c.connect(cg); cg.connect(master); c.start(at); c.stop(at + 0.06);
    }
  }

  /* ---------- sound packs: synthesised in the browser, nothing to download ---------- */
  function tone(f, at, len, vol, type, f2) {
    if (!ac || S.sound === 'off') return;
    var t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + len + 0.03);
  }
  function hiss(at, len, vol, type, freq, q) {
    if (!ac || S.sound === 'off') return;
    var t = ac.currentTime + (at || 0), n = ac.createBufferSource(); n.buffer = noiseBuf(len + 0.05);
    var f = ac.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq || 3000; f.Q.value = q || 1;
    var g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    n.connect(f); f.connect(g); g.connect(master); n.start(t); n.stop(t + len + 0.05);
  }
  function thud(at, f0, len, vol) { tone(f0, at, len, vol, 'sine', 30); hiss(at, len * 0.8, vol * 0.6, 'lowpass', 900, 0.7); }
  function warble(at, base, len, rate, depth, vol, f2) {
    if (!ac || S.sound === 'off') return;
    var t = ac.currentTime + at, o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(base, t); if (f2) { o.frequency.linearRampToValueAtTime(f2[0], t + len * 0.35); o.frequency.linearRampToValueAtTime(f2[1], t + len); }
    l.frequency.value = rate; lg.gain.value = depth; l.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.setValueAtTime(vol, t + len * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(master); o.start(t); l.start(t); o.stop(t + len + 0.03); l.stop(t + len + 0.03);
  }
  function HZ(h, a, b, c) { return h === 'hot' ? c : h === 'mid' ? b : a; }
  var PACKS = {
    classic: { tick: classicTick, boom: classicBoom },
    digital: { tick: function (h) { tone(HZ(h, 1319, 1661, 2093), 0, 0.05, 0.14, 'square'); },
      boom: function () { tone(1400, 0, 0.9, 0.25, 'sawtooth', 60); for (var i = 0; i < 4; i++) tone(2400 - i * 400, 0.15 + i * 0.12, 0.1, 0.1, 'square', 300); thud(0, 90, 0.9, 0.7); } },
    kitchen: { tick: function (h) { tone(HZ(h, 820, 950, 1100), 0, 0.05, 0.35, 'sine', 500); hiss(0, 0.02, 0.12, 'highpass', 4000); },
      boom: function () { thud(0, 140, 0.4, 0.5); [0.3, 0.75, 1.2].forEach(function (a) { tone(1568, a, 1.1, 0.35, 'sine'); tone(3136, a, 0.6, 0.08, 'sine'); tone(4704, a, 0.3, 0.03, 'sine'); }); } },
    party: { tick: function (h) { hiss(0, 0.05, HZ(h, 0.25, 0.32, 0.4), 'bandpass', 1400, 0.8); hiss(0.012, 0.05, 0.2, 'bandpass', 2200, 0.8); },
      boom: function () { thud(0, 120, 0.7, 0.7); tone(300, 0.15, 0.7, 0.2, 'sawtooth', 460); tone(304, 0.15, 0.7, 0.1, 'square', 466); for (var i = 0; i < 12; i++) hiss(0.3 + Math.random() * 1.1, 0.05, 0.3, 'bandpass', 2000 + Math.random() * 3000, 1.5); } },
    bells: { tick: function (h) { hiss(0, 0.1, HZ(h, 0.1, 0.13, 0.17), 'highpass', 7000, 0.7); tone(HZ(h, 2093, 2349, 2637), 0, 0.12, 0.05, 'triangle'); },
      boom: function () { thud(0, 110, 0.6, 0.6); [1047, 1319, 1568, 2093].forEach(function (f, i) { tone(f, 0.2 + i * 0.16, 1.4, 0.25, 'sine'); tone(f * 2.01, 0.2 + i * 0.16, 0.6, 0.06, 'sine'); }); for (var j = 0; j < 6; j++) hiss(0.2 + j * 0.12, 0.12, 0.12, 'highpass', 7500); } },
    spooky: { tick: function (h) { tone(HZ(h, 150, 180, 220), 0, 0.14, 0.45, 'sine', 80); },
      boom: function () { thud(0, 70, 1.4, 0.9); warble(0.3, 320, 1.8, 6, 18, 0.25, [620, 260]); } },
    arcade: { tick: function (h) { var f = HZ(h, 988, 1319, 1760); tone(f, 0, 0.06, 0.12, 'square', f * 1.5); },
      boom: function () { [880, 740, 622, 523, 440, 370, 311, 262, 220, 185].forEach(function (f, i) { tone(f, i * 0.06, 0.07, 0.15, 'square'); }); hiss(0, 0.9, 0.5, 'lowpass', 1200, 0.5); thud(0.05, 100, 0.6, 0.5); } },
    whistle: { tick: function (h) { tone(HZ(h, 1000, 1200, 1400), 0, 0.06, 0.16, 'sine'); },
      boom: function () { warble(0, 2900, 0.2, 32, 140, 0.28); warble(0.3, 2900, 0.65, 32, 140, 0.28); thud(1.0, 120, 0.6, 0.6); } },
    bubbles: { tick: function (h) { tone(HZ(h, 500, 650, 800), 0, 0.08, 0.28, 'sine', HZ(h, 1400, 1700, 2000)); },
      boom: function () { thud(0, 150, 0.4, 0.5); for (var i = 0; i < 14; i++) { var f = 300 + Math.random() * 500; tone(f, 0.15 + Math.random() * 1.1, 0.07, 0.25, 'sine', f * 3); } } }
  };
  var prevT = [];
  function previewPack(id) {
    audioInit(); if (!ac) return;
    if (S.sound === 'off') { toast('Sound is off. Tap the speaker button to turn it on.'); return; }
    prevT.forEach(clearTimeout); prevT = [];
    var p = PACKS[id] || PACKS.classic;
    ['calm', 'mid', 'hot'].forEach(function (h, i) { prevT.push(setTimeout(function () { p.tick(h); }, i * 280)); });
    prevT.push(setTimeout(function () { p.boom(); }, 950));
  }

  /* ---------- wake lock, full screen ---------- */
  var wl = null;
  function wake(on) {
    try {
      if (on) { if ('wakeLock' in navigator && !wl && !document.hidden) navigator.wakeLock.request('screen').then(function (l) { wl = l; l.addEventListener('release', function () { wl = null; }); }).catch(function () { }); }
      else if (wl) { wl.release().catch(function () { }); wl = null; }
    } catch (e) { }
  }
  var fsOK = !!(scene.requestFullscreen || scene.webkitRequestFullscreen) && document.fullscreenEnabled !== false;
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function enterFs() { try { var p = (scene.requestFullscreen || scene.webkitRequestFullscreen).call(scene); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
  function exitFs() { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { } }
  function toggleFs() { if (!fsOK) return; if (fsEl()) exitFs(); else enterFs(); }

  /* ---------- timer ---------- */
  function remaining() { return S.phase === 'running' ? Math.max(0, S.endAt - Date.now()) : S.left; }
  function clearBoom() { clearTimeout(boomTimer); S.booming = false; stage.classList.remove('booming'); $('end').hidden = true; }
  function start() {
    if (midAuto && S.mode === 'timer') { var sm2 = midOK(); if (sm2) S.chosen = sm2; }
    var fromDone = S.phase === 'done';
    audioInit(); clearBoom(); closeDialogs();
    S.total = S.mode === 'hidden' ? Math.round(S.min * 1000 + Math.random() * (S.max - S.min) * 1000) : S.chosen * 1000;
    S.left = S.total; S.endAt = Date.now() + S.total; S.phase = 'running'; S.lastTick = -1; S.lastSec = -1; S.heat = null;
    wake(true); if (S.autoFs && fsOK && !fsEl()) enterFs();
    sizzleOn(S.sound !== 'off');
    promoShownRun = false; say('Timer started'); render(); fx('onStart', fromDone); loop();
  }
  function pause() { S.left = remaining(); S.phase = 'paused'; wake(false); sizzleOn(false); say('Paused'); render(); fx('onPause'); }
  function resume() { audioInit(); S.endAt = Date.now() + S.left; S.phase = 'running'; wake(true); sizzleOn(S.sound !== 'off'); say('Resumed'); render(); fx('onResume'); loop(); }
  function reset() {
    cancelAnimationFrame(raf); clearBoom(); sizzleOn(false);
    var wasDone = S.phase === 'done';
    S.phase = 'idle'; S.total = S.chosen * 1000; S.left = S.total; S.heat = null; wake(false);
    render(); fx('onReset'); if (wasDone) fx('intro');
  }
  function toggle() { if (S.booming) return; if (S.phase === 'idle' || S.phase === 'done') start(); else if (S.phase === 'running') pause(); else resume(); }
  function finish(late) {
    cancelAnimationFrame(raf); S.phase = 'done'; S.left = 0; wake(false); sizzleOn(false);
    $('endSub').textContent = (S.mode === 'hidden' ? 'The fuse was ' : 'That was ') + fmt(S.total / 1000) + '.';
    say("Time's up");
    var c = A.CHARS[S.bomb];
    if (late) { S.booming = false; render(); fx('boom', { late: true }); $('end').hidden = false; fillEndNext(); return; }
    S.booming = true; stage.classList.add('booming'); boomSound();
    if (navigator.vibrate) { try { navigator.vibrate([200, 80, 300]); } catch (e) { } }
    render();
    fx('boom', { late: false, colors: c.colors, debris: c.debris || ['rect', 'circle'] });
    boomTimer = setTimeout(function () { S.booming = false; stage.classList.remove('booming'); $('end').hidden = false; fillEndNext(); render(); $('again').focus({ preventScroll: true }); }, 2200);
  }
  function adjust(delta) {
    if (S.mode === 'hidden' || S.phase === 'done') return;
    if (S.phase === 'idle') { var n = clamp(S.chosen + delta, MIN, MAX); if (n !== S.chosen) { setChosen(n); fx('onAdjust', delta); } return; }
    var left = remaining(); if (delta < 0 && left <= MIN * 1000) return;
    var nl = clamp(left + delta * 1000, MIN * 1000, MAX * 1000), d = nl - left; if (!d) return;
    S.total += d; if (S.phase === 'running') S.endAt += d; else S.left = nl;
    render(); fx('onAdjust', delta);
  }
  function setChosen(sec) { midAuto = false; S.chosen = sec; S.mode = 'timer'; save(); if (S.phase !== 'idle') reset(); else { S.total = sec * 1000; S.left = S.total; render(); } }
  function setRange(a, b) { S.min = a; S.max = b; S.mode = 'hidden'; save(); if (S.phase !== 'idle') reset(); else render(); }
  function setMode(m) { if (S.mode === m) return; S.mode = m; save(); reset(); }
  function heatOf(left) {
    if (S.mode === 'hidden') return 'mid';
    if (left <= 10000) return 'hot';
    return left / S.total <= 0.5 ? 'mid' : 'calm';
  }
  function update() {
    if (S.phase !== 'running') return;
    var left = remaining();
    if (left <= 0) { finish(Date.now() - S.endAt > 1500); return; }
    var h = heatOf(left), hid = S.mode === 'hidden', iv = hid ? 600 : h === 'hot' ? 250 : h === 'mid' ? 500 : 1000;
    var idx = Math.floor((S.total - left) / iv);
    if (idx !== S.lastTick) { S.lastTick = idx; tickSound(h); }
    var sec = Math.ceil(left / 1000);
    if (sec !== S.lastSec) {
      if (S.lastSec !== -1) { fx('onSecond', sec, hid); if (!hid && sec <= 5) beep(660 + (6 - sec) * 140, 0.12, 0.25, 'triangle'); }
      S.lastSec = sec;
    }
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
      readout.classList.toggle('q', hid);
      if (ghost) { ghost.textContent = hid ? '' : (txt.length > 4 ? '88:88' : '8:88'); }
      if (S.phase === 'running' || S.phase === 'paused') document.title = (hid ? 'Ticking…' : txt) + ' – Bomb Timer';
    }
    var idle = S.phase === 'idle';
    var frac = idle || hid ? 1 : clamp(left / S.total, 0, 1), on = frac * FUSE_LEN;
    for (var i = 0; i < fuses.length; i++) { fuses[i].style.strokeDasharray = on + ' ' + (FUSE_LEN + 20); fuses[i].style.visibility = on < 0.5 ? 'hidden' : 'visible'; }
    var p = fuse.getPointAtLength(on);
    spark.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
    var heat = idle ? 'calm' : h, ex = idle ? 'calm' : hid ? 'nervous' : (h === 'hot' ? 'panic' : h === 'mid' ? 'nervous' : 'calm');
    if (stage.dataset.heat !== heat) stage.dataset.heat = heat;
    if (stage.dataset.ex !== ex) stage.dataset.ex = ex;
    if (S.phase === 'running' && S.heat !== heat) { S.heat = heat; fx('onHeat', heat, hid); }
  }
  function chip(label, pressed, fn) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = label;
    b.setAttribute('aria-pressed', pressed ? 'true' : 'false'); b.addEventListener('click', fn); return b;
  }
  function drawChips() {
    var P = $('presets'), R = $('ranges'), isPreset = PRESETS.indexOf(S.chosen) > -1;
    P.textContent = ''; R.textContent = '';
    PRESETS.forEach(function (s) { P.appendChild(chip(fmt(s), S.chosen === s, function () { setChosen(s); })); });
    P.appendChild(chip(isPreset ? 'Custom' : 'Custom ' + fmt(S.chosen), !isPreset, function () {
      $('cMin').value = Math.floor(S.chosen / 60); $('cSec').value = S.chosen % 60; $('cMsg').textContent = '';
      openDlg('dlgCustom'); $('cMin').focus();
    }));
    var isRange = RANGES.some(function (r) { return r[0] === S.min && r[1] === S.max; });
    RANGES.forEach(function (r) { R.appendChild(chip(rangeLabel(r[0], r[1]), r[0] === S.min && r[1] === S.max, function () { setRange(r[0], r[1]); })); });
    R.appendChild(chip(isRange ? 'Custom' : 'Custom ' + S.min + '–' + S.max + ' s', !isRange, function () {
      $('rMin').value = S.min; $('rMax').value = S.max; $('rMsg').textContent = '';
      openDlg('dlgRange'); $('rMin').focus();
    }));
    requestAnimationFrame(function () {
      [P, R].forEach(function (row) {
        var sel = row.querySelector('[aria-pressed=true]');
        if (sel && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, sel.offsetLeft - row.offsetLeft - row.clientWidth / 2 + sel.offsetWidth / 2);
      });
    });
  }
  /* Tabler Icons 3.53.0 (MIT) */
  var ICON_SOUND = {
    loud: "<path d=\"M15 8a5 5 0 0 1 0 8\" /> <path d=\"M17.7 5a9 9 0 0 1 0 14\" /> <path d=\"M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5\" />",
    soft: "<path d=\"M15 8a5 5 0 0 1 0 8\" /> <path d=\"M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5\" />",
    off: "<path d=\"M6 15h-2a1 1 0 0 1 -1 -1v-4a1 1 0 0 1 1 -1h2l3.5 -4.5a.8 .8 0 0 1 1.5 .5v14a.8 .8 0 0 1 -1.5 .5l-3.5 -4.5\" /> <path d=\"M16 10l4 4m0 -4l-4 4\" />"
  };
  var ICON_PLAY = "<path d=\"M6 4v16a1 1 0 0 0 1.524 .852l13 -8a1 1 0 0 0 0 -1.704l-13 -8a1 1 0 0 0 -1.524 .852z\" />", ICON_PAUSE = "<path d=\"M9 4h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h2a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2z\" /> <path d=\"M17 4h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h2a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2z\" />";
  function render() {
    var hid = S.mode === 'hidden', ph = S.phase;
    $('mTimer').setAttribute('aria-pressed', hid ? 'false' : 'true');
    $('mHidden').setAttribute('aria-pressed', hid ? 'true' : 'false');
    $('presets').hidden = hid; $('ranges').hidden = !hid;
    drawChips();
    stage.classList.toggle('idle', ph === 'idle');
    stage.classList.toggle('run', ph === 'running' || ph === 'paused');
    stage.classList.toggle('paused', ph === 'paused');
    stage.classList.toggle('done', ph === 'done');
    $('goTx').textContent = ph === 'running' ? 'Pause' : ph === 'paused' ? 'Resume' : ph === 'done' ? 'Run again' : (hid ? 'Light the fuse' : 'Start');
    $('goIc').innerHTML = ph === 'running' ? ICON_PAUSE : ICON_PLAY;
    go.classList.toggle('pause', ph === 'running'); go.classList.toggle('pulse', ph === 'idle'); go.disabled = S.booming;
    $('minus').hidden = hid; $('plus').hidden = hid; $('dock').classList.toggle('solo', hid);
    $('minus').disabled = $('plus').disabled = ph === 'done';
    $('reset').disabled = ph === 'idle';
    bombBtn.setAttribute('aria-label', (ph === 'running' ? 'Pause' : ph === 'paused' ? 'Resume' : 'Start') + ' the timer (' + A.CHARS[S.bomb].name + ')');
    bombBtn.disabled = ph === 'done';
    hint.hidden = ph === 'running' || ph === 'done';
    hint.textContent = ph === 'paused' ? 'Paused' : hid ? 'Random fuse, ' + rangeLabel(S.min, S.max) + '. Tap me!' : 'Tap me to start';
    $('sndIc').innerHTML = ICON_SOUND[S.sound]; $('sound').setAttribute('aria-label', 'Sound: ' + S.sound); $('sndTx').textContent = S.sound.charAt(0).toUpperCase() + S.sound.slice(1);
    $('fsBtn').hidden = !fsOK; $('fsBtn').setAttribute('aria-pressed', fsEl() ? 'true' : 'false');
    uiSync();
    if (ph === 'idle') document.title = BASE_TITLE;
    if (ph === 'done') document.title = "Time's up! – Bomb Timer";
    lastText = '';
    var left = remaining();
    paint(left, ph === 'idle' || ph === 'done' ? 'calm' : heatOf(left));
    renderSettings();
  }

  /* ---------- dialogs (sheets) ---------- */
  function openDlg(id) { closeDialogs(); var d = $(id); if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); } }
  function closeDialogs() { each('dialog[open]', function (d) { if (d.close) d.close(); else d.removeAttribute('open'); }); }
  each('[data-close]', function (b) { b.addEventListener('click', closeDialogs); });
  each('dialog', function (d) { d.addEventListener('click', function (e) { if (e.target === d) closeDialogs(); }); });

  function fillPickers() {
    var cg = $('charGrid'), wg = $('worldGrid'); cg.textContent = ''; wg.textContent = '';
    A.CHAR_ORDER.forEach(function (id, i) {
      var c = A.CHARS[id], lk = !isOpen('b', id), b = document.createElement('button'); b.type = 'button'; b.className = 'pick' + (lk ? ' locked' : ''); b.setAttribute('aria-pressed', id === S.bomb ? 'true' : 'false');
      if (lk) b.setAttribute('aria-label', c.name + ', locked. Watch a short ad to unlock it for 24 hours');
      b.innerHTML = '<svg class="cth" viewBox="' + (c.vb || '0 0 400 440') + '" aria-hidden="true">' + uniq(c.svg(), 'c' + i + '-') + '</svg><span>' + c.name + '</span>' + (lk ? '<span class="lockb">' + ICON_LOCK + 'Unlock</span>' : id === S.bomb ? '<span class="usedb">\u2713 In use</span>' : '<span class="freeb">Free</span>');
      var r = b.querySelector('.readout'); if (r) r.textContent = fmt(S.chosen);
      b.addEventListener('click', function () { if (!isOpen('b', id)) { askUnlock('b', id); return; } useBomb(id); closeDialogs(); say(c.name + ' selected'); });
      cg.appendChild(b);
    });
    A.WORLD_ORDER.forEach(function (id, i) {
      var w = A.WORLDS[id], lk = !isOpen('w', id), b = document.createElement('button'); b.type = 'button'; b.className = 'pick' + (lk ? ' locked' : ''); b.setAttribute('aria-pressed', id === S.world ? 'true' : 'false');
      if (lk) b.setAttribute('aria-label', w.name + ', locked. Watch a short ad to unlock it for 24 hours');
      var inner = w.layers().map(function (l, j) { return '<g>' + uniq(l.svg, 'v' + i + '_' + j + '-') + '</g>'; }).join('');
      b.innerHTML = '<span class="th"><svg viewBox="' + (w.vb || '0 0 1600 900') + '" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + inner + '</svg></span><span>' + w.name + '</span>' + (lk ? '<span class="lockb">' + ICON_LOCK + 'Unlock</span>' : id === S.world ? '<span class="usedb">\u2713 In use</span>' : '<span class="freeb">Free</span>');
      b.addEventListener('click', function () { if (!isOpen('w', id)) { askUnlock('w', id); return; } useWorld(id); closeDialogs(); say(w.name + ' background'); });
      wg.appendChild(b);
    });
    fillSounds();
  }

  function stopNudge() { each('.pickcard.nudge', function (b) { b.classList.remove('nudge'); }); try { localStorage.setItem('bt.picked', '1'); } catch (e) { } }
  try { if (localStorage.getItem('bt.picked')) stopNudge(); } catch (e) { }
  each('[data-switch]', function (b) { b.addEventListener('click', function () { var to = b.getAttribute('data-switch'); fillPickers(); openDlg(to); }); });
  $('pickBomb').addEventListener('click', function () { stopNudge(); fillPickers(); openDlg('dlgBomb'); });
  $('pickWorld').addEventListener('click', function () { stopNudge(); fillPickers(); openDlg('dlgWorld'); });
  $('pickSound').addEventListener('click', function () { stopNudge(); fillPickers(); openDlg('dlgSound'); });
  $('packBtn').addEventListener('click', function () { fillPickers(); openDlg('dlgSound'); });

  function adSlot(id) { try { if (window.BombAds) window.BombAds.show($(id)); } catch (e) { } }
  function useBomb(id) { var c = A.CHARS[id]; S.bomb = id; if (isOpen('w', c.home)) S.world = c.home; save(); drawWorld(); drawChar(); render(); }
  function useWorld(id) { S.world = id; save(); drawWorld(); }
  function useSound(id) { S.pack = id; save(); showPack(); }
  function showPack() { var i = $('pcSoundImg'); if (i) i.src = '/assets/props/' + PACK_INFO[S.pack].icon + '.svg'; var b = $('packBtn'); if (b) b.textContent = PACK_INFO[S.pack].name; }
  function fillSounds() {
    var g = $('soundGrid'); if (!g) return; g.textContent = '';
    PACK_ORDER.forEach(function (id) {
      var p = PACK_INFO[id], lk = !isOpen('s', id), d = document.createElement('div');
      d.className = 'spick' + (lk ? ' locked' : '') + (id === S.pack ? ' on' : '');
      d.innerHTML = '<img src="/assets/props/' + p.icon + '.svg" alt="" width="44" height="44"><span class="sp-t"><b>' + p.name + '</b><small>' + p.line + '</small></span>' +
        '<button type="button" class="sp-play" aria-label="Play ' + p.name + '">\u25B6</button>' +
        '<button type="button" class="sp-use">' + (lk ? ICON_LOCK + 'Unlock' : id === S.pack ? '\u2713 In use' : 'Use') + '</button>';
      d.querySelector('.sp-play').addEventListener('click', function () { previewPack(id); });
      d.querySelector('.sp-use').addEventListener('click', function () { if (!isOpen('s', id)) { askUnlock('s', id); return; } useSound(id); fillSounds(); say(p.name + ' sound selected'); });
      g.appendChild(d);
    });
  }
  /* Unlock screen: the button is a real link, so the ad opens in a new tab and is never blocked as a pop-up.
     The item unlocks 5 seconds after the ad opens (timed with Date.now, so it also finishes while the visitor is on the ad tab). */
  var pend = null, unlT = 0;
  function askUnlock(kind, id) {
    if (kind === 's') {
      pend = { kind: kind, id: id };
      $('dlgUnlockH').textContent = 'Unlock ' + PACK_INFO[id].name;
      $('unlPrev').innerHTML = '<img class="unl-snd" src="/assets/props/' + PACK_INFO[id].icon + '.svg" alt="" width="110" height="110">';
      $('unlSub').textContent = 'Watch a short ad from our sponsor. It opens in a new tab, and the ' + PACK_INFO[id].name + ' sound unlocks on this device for 24 hours.';
      clearInterval(unlT); $('unlGo').hidden = false; $('unlWait').hidden = true;
      var alt0 = pickTool(); if (alt0) { $('unlAlt').href = toolHref(alt0, 'unlock'); $('unlAlt').textContent = 'Or unlock free: try the ' + TOOLS[alt0].name; $('unlAlt').hidden = false; } else $('unlAlt').hidden = true;
      openDlg('dlgUnlock'); adSlot('adUnlock'); return;
    }
    var isB = kind === 'b', item = isB ? A.CHARS[id] : A.WORLDS[id];
    pend = { kind: kind, id: id };
    $('dlgUnlockH').textContent = 'Unlock ' + item.name;
    if (isB) $('unlPrev').innerHTML = '<svg class="cth" viewBox="' + (item.vb || '0 0 400 440') + '">' + uniq(item.svg(), 'u-') + '</svg>';
    else $('unlPrev').innerHTML = '<span class="th"><svg viewBox="' + (item.vb || '0 0 1600 900') + '" preserveAspectRatio="xMidYMax slice">' + item.layers().map(function (l, j) { return '<g>' + uniq(l.svg, 'u' + j + '-') + '</g>'; }).join('') + '</svg></span>';
    var r = $('unlPrev').querySelector('.readout'); if (r) r.textContent = fmt(S.chosen);
    $('unlSub').textContent = 'Watch a short ad from our sponsor. It opens in a new tab, and ' + item.name + (isB ? ' and its world unlock' : ' unlocks') + ' on this device for 24 hours.';
    clearInterval(unlT); $('unlGo').hidden = false; $('unlWait').hidden = true;
    var alt = pickTool(); if (alt) { $('unlAlt').href = toolHref(alt, 'unlock'); $('unlAlt').textContent = 'Or unlock free: try the ' + TOOLS[alt].name; $('unlAlt').hidden = false; } else $('unlAlt').hidden = true;
    openDlg('dlgUnlock'); adSlot('adUnlock');
  }
  function startUnlock() {
    if (!pend) return;
    var p = pend, t0 = Date.now(); pend = null;
    $('unlGo').hidden = true; $('unlAlt').hidden = true; $('unlWait').hidden = false; $('unlWait').textContent = 'Unlocking in 5…';
    clearInterval(unlT);
    unlT = setInterval(function () {
      var left = Math.ceil((5000 - (Date.now() - t0)) / 1000);
      if (left > 0) { $('unlWait').textContent = 'Unlocking in ' + left + '…'; return; }
      clearInterval(unlT);
      if (p.kind === 'b') { grant('b', p.id); grant('w', A.CHARS[p.id].home); useBomb(p.id); }
      else if (p.kind === 'w') { grant('w', p.id); useWorld(p.id); }
      else { grant('s', p.id); useSound(p.id); }
      closeDialogs(); markGallery();
      toast((p.kind === 'b' ? A.CHARS[p.id].name : p.kind === 'w' ? A.WORLDS[p.id].name : PACK_INFO[p.id].name + ' sound') + ' unlocked for 24 hours');
    }, 250);
  }
  $('unlGo').addEventListener('click', startUnlock);
  $('unlAlt').addEventListener('click', startUnlock);
  /* lock badges on the home page gallery */
  function markGallery() {
    each('[data-pick-bomb],[data-pick-world]', function (b) {
      var isB = b.hasAttribute('data-pick-bomb'), id = b.getAttribute(isB ? 'data-pick-bomb' : 'data-pick-world'), lk = !isOpen(isB ? 'b' : 'w', id);
      b.classList.toggle('locked', lk);
      var badge = b.querySelector('.lockb');
      if (lk && !badge) b.insertAdjacentHTML('beforeend', '<span class="lockb">' + ICON_LOCK + 'Unlock</span>');
      if (!lk && badge) badge.remove();
    });
  }
  $('more').addEventListener('click', function () { renderSettings(); openDlg('dlgSet'); });
  $('menuBtn').addEventListener('click', function () { openDlg('dlgMenu'); });
  $('fsBtn').addEventListener('click', toggleFs);

  function setSwitch(el, on) { el.setAttribute('aria-checked', on ? 'true' : 'false'); }
  function renderSettings() {
    setSwitch($('swFs'), !!fsEl()); setSwitch($('swAuto'), S.autoFs); setSwitch($('swMotion'), S.motion); setSwitch($('swHide'), S.autoHide); setSwitch($('swTips'), S.tips);
    $('rowFs').hidden = !fsOK; $('rowAuto').hidden = !fsOK;
    each('#segLite button', function (b) { b.setAttribute('aria-pressed', b.dataset.v === S.lite ? 'true' : 'false'); });
    $('nativeShare').hidden = !navigator.share;
  }
  $('swFs').addEventListener('click', function () { closeDialogs(); toggleFs(); });
  $('swAuto').addEventListener('click', function () { S.autoFs = !S.autoFs; save(); renderSettings(); });
  $('swHide').addEventListener('click', function () { S.autoHide = !S.autoHide; save(); renderSettings(); render(); });
  $('swTips').addEventListener('click', function () { S.tips = !S.tips; save(); renderSettings(); if (!S.tips) promoHide(); });
  $('swMotion').addEventListener('click', function () { S.motion = !S.motion; save(); applyMotion(); renderSettings(); });
  each('#segLite button', function (b) { b.addEventListener('click', function () { S.lite = b.dataset.v; save(); applyMotion(); renderSettings(); }); });

  /* ---------- share ---------- */
  function shareUrl() { var q = S.mode === 'hidden' ? 'min=' + S.min + '&max=' + S.max : 't=' + S.chosen; return location.origin + location.pathname + '?' + q + '&bomb=' + S.bomb + '&world=' + S.world; }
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
  each('[data-share]', function (b) { b.addEventListener('click', function () { var k = b.dataset.share; if (k === 'copy') copyLink(); else if (k === 'wa') whatsapp(); else nativeShare(); }); });

  /* ---------- install (PWA) ---------- */
  var deferred = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; $('installBtn').hidden = false; $('installTip').hidden = true; });
  $('installBtn').addEventListener('click', function () { if (!deferred) return; deferred.prompt(); deferred.userChoice.then(function () { deferred = null; $('installBtn').hidden = true; }); });
  if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () { }); });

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
  $('sound').addEventListener('click', function () {
    S.sound = S.sound === 'loud' ? 'soft' : S.sound === 'soft' ? 'off' : 'loud'; save(); audioInit(); setVol();
    if (S.sound === 'off') sizzleOn(false); else { tickSound('calm'); if (S.phase === 'running') sizzleOn(true); }
    render();
  });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (e) { document.addEventListener(e, render); });
  $('customT').addEventListener('submit', function (e) {
    e.preventDefault();
    var m = parseInt($('cMin').value || '0', 10), s = parseInt($('cSec').value || '0', 10), t = m * 60 + s;
    if (isNaN(t) || m < 0 || s < 0 || s > 59 || t < MIN || t > MAX) { $('cMsg').textContent = 'Pick a time between 0:05 and 60:00, with seconds from 0 to 59.'; return; }
    closeDialogs(); setChosen(t);
  });
  $('customR').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = parseInt($('rMin').value, 10), b = parseInt($('rMax').value, 10);
    if (isNaN(a) || isNaN(b) || a < MIN || b > MAX || a > b) { $('rMsg').textContent = 'Use 5 to 3600 seconds, with the shortest no longer than the longest.'; return; }
    closeDialogs(); setRange(a, b);
  });
  each('a[data-t]', function (a) {
    if (a.pathname !== location.pathname) return;
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault(); setChosen(parseInt(a.getAttribute('data-t'), 10));
      window.scrollTo({ top: 0, behavior: S.motion ? 'smooth' : 'auto' }); go.focus({ preventScroll: true });
    });
  });
  each('[data-pick-bomb]', function (b) {
    b.addEventListener('click', function () { var id = b.getAttribute('data-pick-bomb'); if (!A.CHARS[id]) return; if (!isOpen('b', id)) { askUnlock('b', id); return; } S.bomb = id; S.world = A.CHARS[id].home; save(); reset(); drawWorld(); drawChar(); render(); window.scrollTo({ top: 0, behavior: S.motion ? 'smooth' : 'auto' }); });
  });
  each('[data-pick-world]', function (b) {
    b.addEventListener('click', function () { var id = b.getAttribute('data-pick-world'); if (!A.WORLDS[id]) return; if (!isOpen('w', id)) { askUnlock('w', id); return; } S.world = id; save(); drawWorld(); window.scrollTo({ top: 0, behavior: S.motion ? 'smooth' : 'auto' }); });
  });
  function typing(t) { return t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable); }
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || document.querySelector('dialog[open]')) return;
    if (e.code === 'Space') { if (e.target && (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') && e.target !== go && e.target !== bombBtn) return; e.preventDefault(); if (!e.repeat) toggle(); }
    else if (e.key === 'r' || e.key === 'R') reset();
    else if (e.key === 'f' || e.key === 'F') toggleFs();
  });

  /* ---------- focus mode: buttons step aside while the timer runs ---------- */
  var ctl = document.querySelector('.controls'), uiHint = $('uiHint'), uiT = 0, hintT = 0, uiHover = false, uiSwallow = false, hintDone = false, lastXY = '';
  var HIDE_MS = 2600, coarse = window.matchMedia && matchMedia('(hover: none)').matches;
  function running() { return S.phase === 'running' || S.booming; }
  function keyFocusInUi() {
    var a = document.activeElement; if (!a || a === document.body) return false;
    var inUi = ctl.contains(a) || a.closest('.topbar'); if (!inUi) return false;
    try { return a.matches(':focus-visible'); } catch (e) { return false; }
  }
  function uiHide() {
    if (!S.autoHide || S.phase !== 'running') return;
    if (uiHover || keyFocusInUi() || document.querySelector('dialog[open]')) { clearTimeout(uiT); uiT = setTimeout(uiHide, HIDE_MS); return; }
    scene.classList.add('ui-off');
    dropShow();
    if (!hintDone) {
      hintDone = true;
      uiHint.textContent = coarse ? 'Tap anywhere to show the buttons' : 'Move the mouse to show the buttons';
      uiHint.classList.add('on'); clearTimeout(hintT); hintT = setTimeout(function () { uiHint.classList.remove('on'); }, 2800);
    }
  }
  function uiShow() {
    clearTimeout(uiT);
    if (scene.classList.contains('ui-off')) { scene.classList.remove('ui-off'); uiHint.classList.remove('on'); }
    if (S.autoHide && S.phase === 'running') uiT = setTimeout(uiHide, HIDE_MS);
  }
  /* Called from render(): measure the full panel while it is showing, so the running panel keeps the same height. */
  function uiSync() {
    if (!running()) {
      scene.classList.remove('running');
      if (ctl.offsetHeight) scene.style.setProperty('--ctl-h', ctl.offsetHeight + 'px');
      clearTimeout(uiT); scene.classList.remove('ui-off'); uiHint.classList.remove('on');
      return;
    }
    scene.classList.add('running');
    if (!S.autoHide) { clearTimeout(uiT); scene.classList.remove('ui-off'); }
    else if (S.phase === 'running' && !scene.classList.contains('ui-off')) { clearTimeout(uiT); uiT = setTimeout(uiHide, HIDE_MS); }
  }
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse' || !running()) return;
    var p = e.clientX + ',' + e.clientY; if (p === lastXY) return; lastXY = p; uiShow();
  }, { passive: true });
  /* On touch, the first tap on a hidden screen only brings the buttons back; it does not pause the bomb. */
  scene.addEventListener('pointerdown', function (e) {
    if (!running()) return;
    if (e.pointerType !== 'mouse' && scene.classList.contains('ui-off')) { uiSwallow = true; setTimeout(function () { uiSwallow = false; }, 700); }
    uiShow();
  }, true);
  scene.addEventListener('click', function (e) { if (uiSwallow) { uiSwallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
  document.addEventListener('keydown', function () { if (running()) uiShow(); }, true);
  scene.addEventListener('focusin', function () { if (running()) uiShow(); });

  /* ---------- Pass and Play Games tools: end-screen cards, pill, running card with QR ----------
     Own promotions only. Links open in a new tab so the timer keeps its place. Nothing covers the bomb,
     nothing shows in the last 15 seconds, and hidden-fuse rounds get no running card (its timing would hint at the secret length). */
  var TOOLS = {}; try { TOOLS = JSON.parse($('pnpTools').textContent); } catch (e) { }
  var PAGE_TOOLS = (cfg.tools || '').split(',').filter(function (k) { return TOOLS[k]; });
  var tRot = Math.floor(Math.random() * 4), promo = $('promo'), promoT = 0, promoShownRun = false, wide = window.matchMedia && matchMedia('(min-width: 700px)');
  function pickTool() { if (!PAGE_TOOLS.length) return null; var k = PAGE_TOOLS[tRot % PAGE_TOOLS.length]; tRot++; return k; }
  function toolHref(k, where) { return TOOLS[k].url + '?utm_source=bomb-timer&utm_medium=house&utm_campaign=tools&utm_content=' + where; }
  function card(k, where) {
    var t = TOOLS[k];
    return '<a class="tcard" href="' + toolHref(k, where) + '" target="_blank" rel="noopener"><img src="/assets/props/' + t.icon + '.svg" alt="" width="40" height="40">' +
      '<span><b>' + t.name + '</b><small>' + t.line + '</small></span></a>';
  }
  function fillEndNext() {
    var el = $('endNext'); if (!el || !PAGE_TOOLS.length) return;
    var a = pickTool(), b = pickTool(); if (b === a) b = pickTool();
    el.innerHTML = '<p class="end-hook">' + TOOLS[a].hook + '</p><div class="toolcards mini">' + card(a, 'end') + (b && b !== a ? card(b, 'end') : '') + '</div>';
    el.hidden = false;
  }
  (function pill() {
    var el = $('pairPill'), k = PAGE_TOOLS[0]; if (!el || !k) return;
    el.href = toolHref(k, 'pill');
    el.innerHTML = '<img src="/assets/props/' + TOOLS[k].icon + '.svg" alt="" width="20" height="20"><span>Pair it with the free <b>' + TOOLS[k].name + '</b></span>';
    el.hidden = false;
  })();
  function promoHide() { clearTimeout(promoT); if (promo) { promo.classList.remove('on'); promo.hidden = true; } }
  function promoShow() {
    var k = pickTool(); if (!k || !promo) return;
    var t = TOOLS[k], qr = wide && wide.matches;
    promo.innerHTML = '<a class="promo-a" href="' + toolHref(k, 'running') + '" target="_blank" rel="noopener"><img class="promo-ic" src="/assets/props/' + t.icon + '.svg" alt="" width="40" height="40">' +
      '<span class="promo-t"><small>Game night tip</small><b>' + t.name + '</b><span>' + t.line + (qr ? ' · scan or click' : ' · tap to open') + '</span></span>' +
      (qr ? '<img class="promo-qr" src="/assets/qr/' + k + '.svg" alt="QR code for the ' + t.name + '" width="76" height="76">' : '') + '</a>' +
      '<button type="button" class="promo-x" aria-label="Close tip">' + '\u00d7' + '</button>';
    promo.querySelector('.promo-x').addEventListener('click', promoHide);
    promo.hidden = false; requestAnimationFrame(function () { promo.classList.add('on'); });
    try { sessionStorage.setItem('bt.promoAt', String(Date.now())); } catch (e) { }
    clearTimeout(promoT); promoT = setTimeout(promoHide, 9000);
  }
  setInterval(function () {
    if (!promo) return;
    if (S.phase !== 'running') { if (!promo.hidden) promoHide(); if (S.phase === 'idle') promoShownRun = false; return; }
    var left = remaining();
    if (!promo.hidden && left < 15000) { promoHide(); return; }
    if (promoShownRun || !S.tips || S.mode === 'hidden' || S.total < 60000 || left < 20000) return;
    if ((S.total - left) / S.total < 0.35) return;
    var last = 0; try { last = +sessionStorage.getItem('bt.promoAt') || 0; } catch (e) { }
    if (Date.now() - last < 180000) { promoShownRun = true; return; }
    promoShownRun = true; promoShow();
  }, 1000);

  /* ---------- New Year page: in the last hour before midnight, count down to 12:00 on this device's clock ---------- */
  var midAuto = cfg.midnight === '1' && !/[?&]t=/.test(location.search);
  function midOK() { var n = new Date(), m = new Date(n.getTime()); m.setHours(24, 0, 0, 0); var s = Math.round((m - n) / 1000); return s >= MIN && s <= MAX ? s : 0; }
  if (midAuto) {
    var sm0 = midOK(); if (sm0) { S.chosen = sm0; S.mode = 'timer'; }
    setInterval(function () {
      if (!midAuto || S.phase !== 'idle' || S.mode !== 'timer') return;
      var s = midOK(); if (!s) return;
      S.chosen = s; S.total = S.left = s * 1000; render(); hint.textContent = 'Counting down to midnight';
    }, 1000);
  }

  /* ---------- 'dropped bomb' sign for the Pass and Play Games bomb timer ----------
     Drops into the empty top-left sky once the buttons have hidden during a run. Never over the bomb,
     gone in the last 10 seconds and when the run ends; closing it keeps it away for this visit. */
  var drop = $('dropBomb'), dropDone = false;
  function dropOff() { try { return sessionStorage.getItem('bt.dropX') === '1'; } catch (e) { return false; } }
  function dropShow() {
    if (!drop || dropDone || dropOff() || S.phase !== 'running' || remaining() < 15000) return;
    dropDone = true; drop.hidden = false; drop.classList.remove('in'); void drop.offsetWidth; drop.classList.add('in');
  }
  function dropHide() { if (drop && !drop.hidden) { drop.classList.remove('in'); drop.hidden = true; } }
  if (drop) {
    $('dropX').addEventListener('click', function () { try { sessionStorage.setItem('bt.dropX', '1'); } catch (e) { } dropHide(); });
    setInterval(function () { if (S.phase !== 'running') { dropHide(); if (S.phase === 'idle' || S.phase === 'done') dropDone = false; return; } if (remaining() < 10000) dropHide(); }, 500);
  }

  /* ---------- boot ---------- */
  fx('init', { scene: scene, stage: stage, charEl: bombBtn, worldEl: worldEl, canvas: $('fx'), getState: function () { return { phase: S.phase, mode: S.mode }; } });
  drawWorld(true); drawChar(); applyMotion(); markGallery(); showPack();
  S.total = S.chosen * 1000; S.left = S.total;
  render();
})();
