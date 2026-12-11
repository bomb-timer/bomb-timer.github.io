/* Themed worlds for the event and activity pages. Same format as worlds.js: viewBox 0 0 1600 900, stand line y=610,
   phone-visible column about x 450-1150 (the bomb covers about x 500-1100). Props: Fluent Emoji Flat (MIT). */
(function (root) {
  'use strict';
  var W = root.BombWorlds, K = root.BombWorldsKit; if (!W || !K) return;
  var P = K.P, vgrad = K.vgrad, rgrad = K.rgrad, rng = K.rng, dots = K.dots, spot = K.spot, O = K.O, INK = K.INK;

  /* a firework burst that twinkles */
  function burst(cx, cy, r, color, delay) {
    var s = '<g class="tw" style="animation-delay:' + delay + 's">';
    for (var i = 0; i < 14; i++) {
      var a = i / 14 * Math.PI * 2, x1 = cx + Math.cos(a) * r * 0.3, y1 = cy + Math.sin(a) * r * 0.3, x2 = cx + Math.cos(a) * r, y2 = cy + Math.sin(a) * r;
      s += '<path d="M' + x1.toFixed(0) + ' ' + y1.toFixed(0) + 'L' + x2.toFixed(0) + ' ' + y2.toFixed(0) + '" stroke="' + color + '" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="' + x2.toFixed(0) + '" cy="' + y2.toFixed(0) + '" r="6" fill="#fff"/>';
    }
    return s + '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.16).toFixed(0) + '" fill="' + color + '"/></g>';
  }

  W.newyear = {
    name: 'Midnight Fireworks', dark: true, vb: '0 0 1600 900', stand: 610, sky: ['#0B0A2E', '#2B1452'],
    wall: [{ p: 'sparkles', n: 7, a: 'tw', top: [2, 45], size: [22, 38] }],
    layers: function () {
      var r = rng(9), city = '';
      for (var x = -20; x < 1640;) {
        var w = 80 + r() * 120, h = 110 + r() * 210, y = 560 - h;
        city += '<rect x="' + x.toFixed(0) + '" y="' + y.toFixed(0) + '" width="' + w.toFixed(0) + '" height="' + h.toFixed(0) + '" fill="#1B1640"/>';
        for (var wy = y + 18; wy < 540; wy += 34) for (var wx = x + 14; wx < x + w - 18; wx += 28) if (r() < 0.45) city += '<rect class="flk" style="animation-delay:' + (r() * 4).toFixed(1) + 's" x="' + wx.toFixed(0) + '" y="' + wy.toFixed(0) + '" width="12" height="16" rx="2" fill="' + (r() < 0.5 ? '#FFD23F' : '#FF9FD8') + '"/>';
        x += w + 8;
      }
      var lights = '';
      for (var lx = 0; lx <= 1600; lx += 40) lights += '<circle class="tw" style="animation-delay:' + ((lx / 40) % 5 * 0.3).toFixed(1) + 's" cx="' + lx + '" cy="' + (520 + Math.sin(lx / 90) * 14).toFixed(0) + '" r="7" fill="' + ['#FFD23F', '#FF5FA2', '#6EE7FF', '#8CE99A'][lx / 40 % 4] + '"/>';
      return [
        { depth: 0, svg: '<defs>' + vgrad('nyS', [[0, '#0B0A2E'], [0.7, '#2B1452'], [1, '#4A1F6B']]) + rgrad('nyG', '#FF5FA2', 0.35) + '</defs><rect width="1600" height="900" fill="url(#nyS)"/>' + dots(70, 21, 420, '#FFFFFF', 1.2, 2.6) +
          '<circle cx="800" cy="380" r="420" fill="url(#nyG)"/>' },
        { depth: 0.15, svg: burst(260, 150, 110, '#FF5FA2', 0) + burst(1340, 130, 120, '#6EE7FF', 0.8) + burst(1060, 250, 80, '#FFD23F', 1.6) + burst(520, 260, 70, '#8CE99A', 2.2) +
          P('fireworks', 80, 260, 110, 'bob-slow') + P('fireworks', 1420, 270, 110, 'bob-slow', 1.4) + P('crescent-moon', 1180, 40, 90, 'bob-slow') },
        { depth: 0.35, svg: city +
          '<rect x="140" y="170" width="150" height="390" fill="#251D57"' + O + '/><path d="M130 170 L215 90 L300 170 Z" fill="#3A2C7A"' + O + '/>' +
          '<circle cx="215" cy="250" r="56" fill="#FFF6D6"' + O + '/><path d="M215 250 V208 M215 250 L248 250" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>' +
          '<text x="215" y="226" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-size="22" fill="' + INK + '">12</text>' +
          '<path d="M0 510' + (function () { var d = ''; for (var x2 = 0; x2 <= 1600; x2 += 80) d += ' Q' + (x2 + 40) + ' 540 ' + (x2 + 80) + ' 510'; return d; })() + '" fill="none" stroke="#FFF6D6" stroke-width="3" opacity=".6"/>' + lights },
        { depth: 0, svg: '<rect y="560" width="1600" height="340" fill="#2E1A4F"/><rect y="560" width="1600" height="16" fill="#4A2C7A"/><path d="M0 560H1600" stroke="' + INK + '" stroke-width="6"/>' +
          P('party-popper', 120, 600, 110, 'bob') + P('confetti-ball', 1380, 610, 110, 'bob', 0.7) + P('sparkler', 1240, 640, 80, 'sway') + spot('#FF5FA2', 0.22) }
      ];
    }
  };

  W.gameroom = {
    name: 'Game Night', dark: true, vb: '0 0 1600 900', stand: 610, sky: ['#2B1F4A', '#4A2E2A'],
    wall: [{ p: 'spade-suit', n: 3, a: 'fall', top: [0, 30], size: [26, 36] }, { p: 'heart-suit', n: 3, a: 'fall', top: [0, 30], size: [26, 36] }],
    layers: function () {
      var r = rng(5), boxes = '', cols = ['#FF6B6B', '#4DABF7', '#FFD23F', '#8CE99A', '#B197FC', '#FF922B'];
      [[90, 180], [1240, 180]].forEach(function (sh, k) {
        boxes += '<rect x="' + sh[0] + '" y="' + sh[1] + '" width="280" height="300" rx="10" fill="#6B3E26"' + O + '/>' +
          '<rect x="' + sh[0] + '" y="' + (sh[1] + 140) + '" width="280" height="14" fill="#4A2A18"/>';
        for (var row = 0; row < 2; row++) {
          var by = sh[1] + 128 + row * 150, bx = sh[0] + 14;
          while (bx < sh[0] + 250) { var bw = 34 + r() * 30, bh = 70 + r() * 40; boxes += '<rect x="' + bx.toFixed(0) + '" y="' + (by - bh).toFixed(0) + '" width="' + bw.toFixed(0) + '" height="' + bh.toFixed(0) + '" rx="4" fill="' + cols[Math.floor(r() * cols.length)] + '"' + O + '/>'; bx += bw + 6; }
        }
      });
      var bunting = '';
      for (var bx2 = 20; bx2 < 1600; bx2 += 60) bunting += '<circle class="tw" style="animation-delay:' + (r() * 3).toFixed(1) + 's" cx="' + bx2 + '" cy="' + (70 + Math.sin(bx2 / 120) * 18).toFixed(0) + '" r="8" fill="#FFE8A3"/>';
      return [
        { depth: 0, svg: '<defs>' + vgrad('grW', [[0, '#2B1F4A'], [1, '#43306E']]) + '</defs><rect width="1600" height="900" fill="url(#grW)"/>' +
          '<g opacity=".12" fill="#FFFFFF">' + (function () { var s = ''; for (var y = 40; y < 520; y += 90) for (var x = (y / 90 % 2) * 45; x < 1600; x += 90) s += '<rect x="' + x + '" y="' + y + '" width="22" height="22" transform="rotate(45 ' + (x + 11) + ' ' + (y + 11) + ')"/>'; return s; })() + '</g>' },
        { depth: 0.15, svg: '<path d="M0 60 Q 400 110 800 60 T 1600 60" fill="none" stroke="#1B1430" stroke-width="3"/>' + bunting + boxes +
          P('joker', 1290, 90, 80, 'sway') + P('video-game', 120, 100, 80, 'bob-slow') + P('puzzle-piece', 260, 92, 70, 'bob-slow', 0.8) + P('chess-pawn', 1420, 96, 70) },
        { depth: 0.35, svg: '<rect y="470" width="1600" height="90" fill="#7A4A2C"/><rect y="460" width="1600" height="22" rx="6" fill="#9C6238"' + O + '/>' +
          P('game-die', 210, 380, 90, 'bob') + P('flower-playing-cards', 330, 392, 80) + P('joystick', 1180, 372, 96, 'bob', 0.5) + P('pool-8-ball', 1320, 396, 70, 'roll') },
        { depth: 0, svg: '<rect y="560" width="1600" height="340" fill="#5A3A2A"/>' + (function () { var s = ''; for (var x = 0; x < 1600; x += 160) s += '<path d="M' + x + ' 560V900" stroke="#4A2E20" stroke-width="4"/>'; return s; })() +
          '<path d="M0 560H1600" stroke="' + INK + '" stroke-width="6"/><ellipse cx="800" cy="760" rx="520" ry="110" fill="#B23A48" opacity=".55"/>' + spot('#FFD23F', 0.18) }
      ];
    }
  };

  W.gym = {
    name: 'Gym', dark: false, vb: '0 0 1600 900', stand: 610, sky: ['#DDE7F2', '#3A4A5E'],
    wall: [{ p: 'sparkles', n: 3, a: 'tw', top: [4, 40], size: [22, 32] }],
    layers: function () {
      var rack = '';
      [140, 220, 300].forEach(function (x, i) { rack += '<rect x="' + (x - 6) + '" y="' + (330 - i * 10) + '" width="12" height="' + (60 + i * 10) + '" fill="#6C757D"/><circle cx="' + x + '" cy="' + (330 - i * 10) + '" r="' + (26 + i * 6) + '" fill="#212529"' + O + '/>'; });
      return [
        { depth: 0, svg: '<rect width="1600" height="900" fill="#DDE7F2"/><rect y="250" width="1600" height="70" fill="#FF6B6B"/><rect y="320" width="1600" height="16" fill="#FFD23F"/>' +
          '<text x="800" y="300" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-size="60" fill="#FFFFFF" opacity=".9" letter-spacing="14">LET&#39;S MOVE!</text>' },
        { depth: 0.15, svg: '<rect x="1120" y="60" width="360" height="190" rx="10" fill="#BFD7EA"' + O + '/><path d="M1180 70 L1260 240 M1300 70 L1380 240" stroke="#FFFFFF" stroke-width="14" opacity=".55"/>' +
          '<circle cx="230" cy="130" r="64" fill="#FFFFFF"' + O + '/><path d="M230 130 V88 M230 130 L262 146" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>' +
          P('sports-medal', 360, 80, 90, 'swing') + P('trophy', 980, 120, 90) + P('stopwatch', 1500, 300, 70, 'bob-slow') },
        { depth: 0.35, svg: '<rect x="80" y="380" width="320" height="18" rx="6" fill="#ADB5BD"' + O + '/><rect x="96" y="398" width="16" height="162" fill="#868E96"/><rect x="368" y="398" width="16" height="162" fill="#868E96"/>' + rack +
          P('basketball', 1180, 420, 100, 'bob') + P('boxing-glove', 1320, 400, 110, 'sway') + P('running-shoe', 470, 480, 90) + P('flexed-biceps', 60, 230, 90, 'bob-slow') },
        { depth: 0, svg: '<rect y="560" width="1600" height="340" fill="#3A4A5E"/>' + (function () { var s = ''; for (var x = 0; x < 1600; x += 200) s += '<rect x="' + (x + 6) + '" y="572" width="188" height="320" rx="8" fill="#465A72"/>'; return s; })() +
          '<path d="M0 560H1600" stroke="' + INK + '" stroke-width="6"/>' + spot('#1B2433', 0.35) }
      ];
    }
  };

  W.bathroom = {
    name: 'Bathroom', dark: false, vb: '0 0 1600 900', stand: 610, sky: ['#CFF4F2', '#9BD3E6'],
    wall: [{ p: 'bubbles', n: 6, a: 'rise', top: [60, 100], size: [30, 56] }],
    layers: function () {
      var tiles = '', floor = '';
      for (var x = 0; x <= 1600; x += 60) tiles += '<path d="M' + x + ' 0V560" stroke="#B5E3E8" stroke-width="3"/>';
      for (var y = 0; y <= 560; y += 60) tiles += '<path d="M0 ' + y + 'H1600" stroke="#B5E3E8" stroke-width="3"/>';
      for (var fx = 0; fx < 1600; fx += 80) for (var fy = 560; fy < 900; fy += 80) floor += '<rect x="' + fx + '" y="' + fy + '" width="80" height="80" fill="' + (((fx + fy) / 80) % 2 ? '#FFFFFF' : '#7CC7E8') + '"/>';
      return [
        { depth: 0, svg: '<rect width="1600" height="900" fill="#DFF7F5"/>' + tiles },
        { depth: 0.15, svg: '<rect x="150" y="70" width="300" height="230" rx="110" fill="#E7F5FF" stroke="#C9A227" stroke-width="12"/><path d="M220 110 q40 -20 80 0" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round" fill="none"/>' +
          P('shower', 1300, 60, 130) + '<path d="M1365 190 v40 M1395 196 v50 M1335 196 v44" stroke="#74C0FC" stroke-width="6" stroke-linecap="round" class="tw"/>' },
        { depth: 0.35, svg: '<rect x="120" y="390" width="360" height="170" rx="16" fill="#FFFFFF"' + O + '/><rect x="110" y="380" width="380" height="30" rx="10" fill="#F1F3F5"' + O + '/>' +
          P('toothbrush', 180, 300, 90, 'sway') + P('soap', 300, 330, 70) + P('lotion-bottle', 380, 296, 90) +
          P('bathtub', 1080, 330, 300) + P('duck', 1220, 300, 80, 'bob') + P('sponge', 1440, 470, 70) },
        { depth: 0, svg: '<rect y="560" width="1600" height="340" fill="#FFFFFF"/>' + floor + '<path d="M0 560H1600" stroke="' + INK + '" stroke-width="6"/>' + spot('#4DA3C7', 0.25) }
      ];
    }
  };

  W.lab = {
    name: 'Secret Lab', dark: true, vb: '0 0 1600 900', stand: 610, sky: ['#08252E', '#0F3540'],
    wall: [{ p: 'sparkles', n: 4, a: 'tw', top: [4, 45], size: [20, 30] }],
    layers: function () {
      var r = rng(13), graph = function (x, y, c) { var d = 'M' + (x + 14) + ' ' + (y + 90); for (var i = 1; i <= 10; i++) d += ' L' + (x + 14 + i * 22) + ' ' + (y + 30 + r() * 60).toFixed(0); return '<path class="flk" d="' + d + '" fill="none" stroke="' + c + '" stroke-width="5"/>'; };
      var panels = '';
      for (var x = 0; x < 1600; x += 200) panels += '<rect x="' + (x + 8) + '" y="20" width="184" height="520" rx="10" fill="#0C3440" stroke="#0A2A33" stroke-width="4"/><circle cx="' + (x + 30) + '" cy="44" r="5" fill="#1D5C6B"/><circle cx="' + (x + 170) + '" cy="44" r="5" fill="#1D5C6B"/>';
      return [
        { depth: 0, svg: '<rect width="1600" height="900" fill="#08252E"/>' + panels },
        { depth: 0.15, svg: '<rect x="110" y="100" width="270" height="170" rx="12" fill="#03161B" stroke="#4DD4C6" stroke-width="6"/>' + graph(110, 120, '#8CE99A') +
          '<rect x="1220" y="100" width="270" height="170" rx="12" fill="#03161B" stroke="#4DD4C6" stroke-width="6"/>' + graph(1220, 120, '#FF6B6B') +
          '<path d="M380 180 C 520 160 520 330 640 300 M1220 180 C 1080 160 1080 330 960 300" fill="none" stroke="#FFD23F" stroke-width="6" opacity=".7"/>' +
          P('satellite-antenna', 700, 40, 80, 'sway') + P('light-bulb', 840, 40, 70, 'flk') + P('gear', 1500, 300, 70, 'spin-slow') },
        { depth: 0.35, svg: '<rect y="460" width="1600" height="100" fill="#123E4A"/><rect y="450" width="1600" height="22" rx="6" fill="#1C5868"' + O + '/>' +
          P('microscope', 160, 340, 110) + P('alembic', 300, 352, 100, 'bob') + P('test-tube', 410, 360, 90, 'sway') +
          P('desktop-computer', 1130, 340, 120) + P('battery', 1280, 366, 80, 'flk') + P('magnet', 1380, 370, 80) },
        { depth: 0, svg: '<rect y="560" width="1600" height="340" fill="#1B2A30"/>' +
          (function () { var s = ''; for (var x = -60; x < 1660; x += 60) s += '<path d="M' + x + ' 560 l40 0 l-60 40 l-40 0 z" fill="#FFD23F"/>'; return s; })() +
          '<rect y="600" width="1600" height="8" fill="#0E1A1E"/><path d="M0 560H1600" stroke="' + INK + '" stroke-width="6"/>' + spot('#4DD4C6', 0.2) }
      ];
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
