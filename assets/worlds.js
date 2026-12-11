/* Bomb Timer worlds (v3). viewBox 0 0 1600 900, the character stands on y=610.
   Props are Fluent Emoji Flat SVGs (MIT, Microsoft) in /assets/props/.
   Phone-visible column is about x 450-1150; the character covers about x 500-1100. */
(function (root) {
  'use strict';
  var INK = '#1D1A39', PROPS = '/assets/props/';

  function P(name, x, y, w, cls, delay) {
    return '<image href="' + PROPS + name + '.svg" x="' + x + '" y="' + y + '" width="' + w + '" height="' + w + '"' +
      (cls ? ' class="' + cls + '"' : '') + (delay ? ' style="animation-delay:' + delay + 's"' : '') + '/>';
  }
  function vgrad(id, stops) {
    return '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>'; }).join('') + '</linearGradient>';
  }
  function rgrad(id, c, o) {
    return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + c + '" stop-opacity="' + o + '"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>';
  }
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  function dots(n, seed, yMax, fill, rmin, rmax, cls) {
    var r = rng(seed), s = '';
    for (var i = 0; i < n; i++) {
      s += '<circle class="' + (cls || 'tw') + '" style="animation-delay:' + (r() * 3).toFixed(2) + 's" cx="' + (r() * 1600).toFixed(0) + '" cy="' + (r() * yMax).toFixed(0) +
        '" r="' + (rmin + r() * (rmax - rmin)).toFixed(1) + '" fill="' + fill + '" opacity="' + (0.45 + r() * 0.55).toFixed(2) + '"/>';
    }
    return s;
  }
  /* soft glow under the feet so the character always has a place to stand */
  function spot(c, o) { return '<ellipse cx="800" cy="622" rx="340" ry="44" fill="' + c + '" opacity="' + o + '"/>'; }
  var O = ' stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"';

  var W = {};

  W.night = {
    name: 'Night', dark: true, vb: '0 0 1600 900', stand: 610, sky: ['#160F3A', '#2A2152'],
    wall: [{ p: 'glowing-star', n: 6, a: 'tw', top: [2, 40], size: [22, 40] }],
    layers: function () {
      var r = rng(4), city = '', wins = '';
      for (var x = -20; x < 1640;) {
        var w = 90 + r() * 110, h = 120 + r() * 200;
        city += '<rect x="' + x.toFixed(0) + '" y="' + (560 - h).toFixed(0) + '" width="' + w.toFixed(0) + '" height="' + h.toFixed(0) + '" rx="6" fill="#2B1F5C"/>';
        for (var wy = 560 - h + 22; wy < 540; wy += 34) for (var wx = x + 16; wx < x + w - 20; wx += 30) if (r() < 0.38) wins += '<rect class="flk" style="animation-delay:' + (r() * 3).toFixed(1) + 's" x="' + wx.toFixed(0) + '" y="' + wy.toFixed(0) + '" width="12" height="16" rx="2" fill="#FFD23F" opacity=".85"/>';
        x += w + 8;
      }
      return [
        { depth: 0, svg: '<defs>' + vgrad('ns', [[0, '#160F3A'], [0.55, '#3B2A6E'], [1, '#7A3D6E']]) + rgrad('nm', '#FFE9A8', 0.45) + '</defs>' +
          '<rect width="1600" height="900" fill="url(#ns)"/>' + dots(90, 7, 470, '#FFFFFF', 1.2, 3.2) +
          '<circle cx="1300" cy="150" r="170" fill="url(#nm)"/>' + P('crescent-moon', 1210, 60, 190, 'bob-slow') },
        { depth: 0.15, svg: city + wins },
        { depth: 0.35, svg: P('cloud', 120, 120, 210, 'drift-w') + P('cloud', 1330, 300, 170, 'drift-w', -3) + P('owl', 300, 400, 140, 'sway') + P('glowing-star', 540, 90, 70, 'tw') + P('glowing-star', 990, 160, 56, 'tw', -1.4) },
        { depth: 0, svg: '<defs>' + vgrad('nf', [[0, '#3A2E6D'], [1, '#1C143D']]) + rgrad('ng', '#FFD23F', 0.5) + '</defs>' +
          '<rect y="556" width="1600" height="344" fill="url(#nf)"/><path d="M0 556H1600" stroke="#5B4A9A" stroke-width="6"/>' +
          '<path d="M0 640H1600M0 730H1600M0 820H1600" stroke="#2C2258" stroke-width="4"/>' +
          '<ellipse cx="800" cy="620" rx="360" ry="60" fill="url(#ng)"/>' }
      ];
    }
  };

  W.classroom = {
    name: 'Classroom', dark: false, vb: '0 0 1600 900', stand: 610, sky: ['#CFEFEA', '#E9A96B'],
    wall: [{ p: 'sparkles', n: 4, a: 'tw', top: [4, 40], size: [24, 36] }],
    layers: function () {
      var flags = '', cols = ['#FF5A36', '#FFD23F', '#19B5A5', '#6C4AB6', '#F7F5FF'];
      for (var i = 0; i < 20; i++) { var x = i * 84 - 10, y = 26 + Math.round(Math.sin(i / 3) * 10); flags += '<path d="M' + x + ' ' + y + ' l60 4 -26 56z" fill="' + cols[i % 5] + '"' + O + '/>'; }
      var planks = '';
      for (i = 0; i < 6; i++) planks += '<path d="M0 ' + (600 + i * 60) + ' H1600" stroke="#C97C3D" stroke-width="4"/>';
      for (i = 0; i < 14; i++) planks += '<path d="M' + ((i * 197 + (i % 2) * 90) % 1600) + ' ' + (540 + (i % 6) * 60) + ' v60" stroke="#C97C3D" stroke-width="4"/>';
      return [
        { depth: 0, svg: '<rect width="1600" height="900" fill="#CFEFEA"/><rect y="430" width="1600" height="110" fill="#19B5A5"/><rect y="424" width="1600" height="14" fill="#13998B"' + O + '/>' },
        { depth: 0.15, svg: flags +
          '<rect x="548" y="96" width="504" height="236" rx="12" fill="#A9B4C2"' + O + '/><rect x="566" y="112" width="468" height="204" rx="6" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/>' +
          '<text x="600" y="176" font-family="Lilita One,Arial Rounded MT Bold,sans-serif" font-size="46" fill="#6C4AB6">Quiz at 2:00!</text>' +
          '<path d="M604 214 q30 -26 60 0 t60 0 t60 0" fill="none" stroke="#19B5A5" stroke-width="7" stroke-linecap="round"/>' +
          P('glowing-star', 912, 140, 90, 'tw') + '<path d="M604 262 h150 M604 288 h96" stroke="' + INK + '" stroke-width="6" stroke-linecap="round" opacity=".55"/>' +
          '<rect x="548" y="330" width="504" height="16" rx="6" fill="#8793A3"' + O + '/>' +
          '<circle cx="380" cy="196" r="70" fill="#FFFFFF" stroke="' + INK + '" stroke-width="9"/><circle cx="380" cy="196" r="7" fill="' + INK + '"/>' +
          '<path d="M380 196 V146 M380 196 H414" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>' +
          '<path class="tick60" d="M380 206 V138" stroke="#FF5A36" stroke-width="4" stroke-linecap="round" style="transform-origin:380px 196px"/>' +
          '<rect x="1160" y="96" width="250" height="250" rx="10" fill="#8EDCFF"' + O + '/>' + P('cloud', 1180, 130, 120, 'drift-w') + P('sun', 1320, 110, 70, 'spin-slow') +
          '<path d="M1285 96 V346 M1160 221 H1410" stroke="#F7F5FF" stroke-width="12"/><rect x="1160" y="96" width="250" height="250" rx="10" fill="none"' + O + '/>' +
          '<rect x="1144" y="338" width="282" height="18" rx="6" fill="#F7F5FF"' + O + '/>' + P('artist-palette', 120, 90, 120, 'sway') },
        { depth: 0.35, svg:
          '<rect x="66" y="356" width="300" height="236" rx="8" fill="#C46A2B"' + O + '/><rect x="80" y="370" width="272" height="98" fill="#8A4A1E"/><rect x="80" y="482" width="272" height="96" fill="#8A4A1E"/>' +
          P('books', 92, 372, 96) + P('books', 200, 372, 96) + P('abacus', 100, 484, 92) + P('books', 230, 484, 96) +
          '<rect x="1150" y="470" width="400" height="34" rx="8" fill="#C46A2B"' + O + '/><rect x="1174" y="504" width="26" height="110" fill="#8A4A1E"' + O + '/><rect x="1500" y="504" width="26" height="110" fill="#8A4A1E"' + O + '/>' +
          P('globe', 1190, 362, 110, 'spin-slow') + P('books', 1330, 384, 90) + P('pencil', 1440, 404, 70, 'sway') },
        { depth: 0, svg: '<rect y="540" width="1600" height="360" fill="#E9A96B"/>' + planks + '<path d="M0 540 H1600" stroke="' + INK + '" stroke-width="6"/>' +
          '<rect x="500" y="556" width="600" height="124" rx="62" fill="#6C4AB6"' + O + '/><rect x="524" y="572" width="552" height="92" rx="46" fill="none" stroke="#FFD23F" stroke-width="6" stroke-dasharray="18 14"/>' },
        { depth: 0.6, svg: P('potted-plant', -20, 600, 230, 'sway') + P('backpack', 1400, 620, 200) }
      ];
    }
  };

  W.space = {
    name: 'Outer Space', dark: true, vb: '0 0 1600 900', stand: 610, sky: ['#08081F', '#4D4A86'],
    wall: [{ p: 'star', n: 8, a: 'tw', top: [2, 45], size: [16, 30] }],
    layers: function () {
      var craters = '', r = rng(12);
      for (var i = 0; i < 14; i++) craters += '<ellipse cx="' + (r() * 1600).toFixed(0) + '" cy="' + (600 + r() * 280).toFixed(0) + '" rx="' + (30 + r() * 60).toFixed(0) + '" ry="' + (8 + r() * 14).toFixed(0) + '" fill="#5E5A9A" opacity=".7"/>';
      return [
        { depth: 0, svg: '<defs>' + vgrad('ss', [[0, '#08081F'], [0.5, '#241056'], [1, '#5A1E70']]) + rgrad('sn1', '#FF5A9A', 0.28) + rgrad('sn2', '#19B5A5', 0.25) + '</defs>' +
          '<rect width="1600" height="900" fill="url(#ss)"/><ellipse cx="380" cy="260" rx="420" ry="220" fill="url(#sn1)"/><ellipse cx="1250" cy="380" rx="380" ry="200" fill="url(#sn2)"/>' +
          dots(140, 11, 560, '#FFFFFF', 1, 3) },
        { depth: 0.15, svg: P('ringed-planet', 1130, 60, 280, 'bob-slow') + P('comet', 140, 70, 180, 'drift-w') },
        { depth: 0.35, svg: P('satellite', 400, 170, 120, 'bob') + P('flying-saucer', 1380, 290, 150, 'bob', -1.5) + P('rocket', 250, 330, 170, 'bob', -0.8) },
        { depth: 0, svg: '<defs>' + vgrad('sf', [[0, '#8E8BC4'], [1, '#3F3C74']]) + '</defs>' +
          '<path d="M0 590 Q400 545 800 568 T1600 560 V900 H0z" fill="url(#sf)"/><path d="M0 590 Q400 545 800 568 T1600 560" fill="none" stroke="#B9B6E6" stroke-width="5"/>' + craters + spot('#FFFFFF', 0.12) },
        { depth: 0.6, svg: P('alien', 1300, 520, 130, 'bob', -2) }
      ];
    }
  };

  W.kitchen = {
    name: 'Kitchen', dark: false, vb: '0 0 1600 900', stand: 610, sky: ['#FFF4E6', '#E9C99A'],
    wall: [{ p: 'sparkles', n: 3, a: 'tw', top: [4, 40], size: [22, 32] }],
    layers: function () {
      var tiles = '', floor = '';
      for (var x = 0; x <= 1600; x += 50) tiles += '<path d="M' + x + ' 0V470" stroke="#F1DCC0" stroke-width="2"/>';
      for (var y = 0; y <= 470; y += 50) tiles += '<path d="M0 ' + y + 'H1600" stroke="#F1DCC0" stroke-width="2"/>';
      for (var fx = 0; fx < 1600; fx += 100) for (var fy = 560; fy < 900; fy += 100) if (((fx + fy) / 100) % 2 === 0) floor += '<rect x="' + fx + '" y="' + fy + '" width="100" height="100" fill="#E2BE8C"/>';
      return [
        { depth: 0, svg: '<rect width="1600" height="900" fill="#FFF4E6"/>' + tiles },
        { depth: 0.15, svg: '<rect x="1110" y="80" width="320" height="250" rx="12" fill="#9FE0FF"' + O + '/>' + P('sun', 1320, 110, 80, 'spin-slow') + P('cloud', 1140, 150, 120, 'drift-w') +
          '<path d="M1270 80V330M1110 205H1430" stroke="#FFFFFF" stroke-width="12"/><rect x="1110" y="80" width="320" height="250" rx="12" fill="none"' + O + '/>' +
          '<path d="M1096 72 q40 120 0 268 h-26 v-268z M1444 72 q-40 120 0 268 h26 v-268z" fill="#FF8FA3"' + O + '/>' +
          '<rect x="170" y="250" width="380" height="18" rx="6" fill="#C46A2B"' + O + '/>' + P('teapot', 190, 160, 96) + P('bread', 300, 168, 86) + P('croissant', 410, 176, 80) },
        { depth: 0.35, svg: '<rect y="470" width="1600" height="90" fill="#C97B4A"/><rect y="462" width="1600" height="20" rx="6" fill="#E09A62"' + O + '/>' +
          '<rect x="180" y="420" width="300" height="50" rx="8" fill="#5B6178"' + O + '/>' + P('cooking', 196, 330, 120) + P('pot-of-food', 340, 318, 130) +
          '<path class="steam" d="M400 316 q-14 -22 0 -42 t0 -42" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" opacity=".9"/>' +
          P('cupcake', 1160, 380, 86, 'bob') + P('carrot', 1270, 386, 80) + P('hot-pepper', 1360, 392, 72) },
        { depth: 0, svg: '<rect y="560" width="1600" height="340" fill="#F4DDB8"/>' + floor + '<path d="M0 560H1600" stroke="' + INK + '" stroke-width="6"/>' + spot('#C97B4A', 0.25) }
      ];
    }
  };

  W.haunted = {
    name: 'Haunted House', dark: true, vb: '0 0 1600 900', stand: 610, sky: ['#120A26', '#22132F'],
    wall: [{ p: 'bat', n: 3, a: 'fly', top: [6, 30], size: [34, 54] }],
    layers: function () {
      return [
        { depth: 0, svg: '<defs>' + vgrad('hs', [[0, '#120A26'], [0.55, '#3B1856'], [1, '#7B2F4D']]) + rgrad('hm', '#F7F0C8', 0.4) + '</defs>' +
          '<rect width="1600" height="900" fill="url(#hs)"/>' + dots(40, 21, 360, '#FFFFFF', 1, 2.4) + '<circle cx="1280" cy="150" r="190" fill="url(#hm)"/>' + P('crescent-moon', 1190, 50, 200, 'bob-slow') },
        { depth: 0.15, svg: '<path d="M0 560 Q200 440 420 500 T860 470 T1300 500 T1600 460 V560z" fill="#1D1233"/>' + P('derelict-house', 100, 190, 360) +
          '<path d="M1460 560 c-6 -90 -14 -170 14 -250 M1470 400 l70 -60 M1466 450 l-60 -40 M1476 340 l36 -70" stroke="#1D1233" stroke-width="16" fill="none" stroke-linecap="round"/>' },
        { depth: 0.35, svg: P('bat', 520, 110, 70, 'flap') + P('bat', 1380, 200, 84, 'flap', -0.2) + P('ghost', 1290, 300, 150, 'bob') + P('spider-web', -30, -30, 250) },
        { depth: 0, svg: '<defs>' + vgrad('hf', [[0, '#2C1842'], [1, '#140B22']]) + '</defs><rect y="556" width="1600" height="344" fill="url(#hf)"/>' +
          '<g class="drift-s" opacity=".22"><ellipse cx="300" cy="600" rx="340" ry="30" fill="#C9B6FF"/><ellipse cx="1300" cy="620" rx="360" ry="28" fill="#C9B6FF"/></g>' + spot('#FF8A3D', 0.18) +
          P('jack-o-lantern', 420, 520, 116, 'flk') + P('jack-o-lantern', 1170, 540, 96, 'flk', -1) + P('candle', 1420, 520, 76, 'flk', -0.5) }
      ];
    }
  };

  W.snowy = {
    name: 'Snowy Village', dark: true, vb: '0 0 1600 900', stand: 610, sky: ['#0D2552', '#DCE8F8'],
    wall: [{ p: 'snowflake', n: 12, a: 'fall', top: [-10, 0], size: [18, 36] }],
    layers: function () {
      return [
        { depth: 0, svg: '<defs>' + vgrad('ws', [[0, '#0D2552'], [0.6, '#2F5FA8'], [1, '#9CC2EF']]) + '</defs><rect width="1600" height="900" fill="url(#ws)"/>' + dots(40, 5, 260, '#FFFFFF', 1, 2.6) },
        { depth: 0.15, svg: P('snow-capped-mountain', 900, 140, 560) + P('snow-capped-mountain', 80, 220, 460) },
        { depth: 0.35, svg: '<path d="M0 560 Q300 500 640 540 T1300 520 T1600 540 V560z" fill="#E8F1FC"/>' +
          P('evergreen-tree', 40, 330, 190) + P('house', 220, 350, 220) + P('evergreen-tree', 1500, 340, 160) + P('christmas-tree', 1180, 290, 280, 'sway') },
        { depth: 0, svg: '<defs>' + vgrad('wf', [[0, '#F7FBFF'], [1, '#CFE0F5']]) + '</defs><rect y="556" width="1600" height="344" fill="url(#wf)"/>' +
          '<path d="M0 600 q200 -30 400 0 t400 0 t400 0 t400 0" fill="none" stroke="#BFD4EF" stroke-width="6"/>' + spot('#7FA6D9', 0.2) +
          P('snowman', 400, 400, 200, 'sway', -1) + P('wrapped-gift', 1160, 540, 84, 'bob') + P('wrapped-gift', 1270, 556, 66, 'bob', -1) }
      ];
    }
  };

  W.party = {
    name: 'Party', dark: true, vb: '0 0 1600 900', stand: 610, sky: ['#1E0B3E', '#3D1A66'],
    wall: [{ p: 'balloon', n: 4, a: 'rise', top: [100, 100], size: [44, 70] }, { p: 'sparkles', n: 4, a: 'tw', top: [4, 50], size: [26, 40] }],
    layers: function () {
      var flags = '', cols = ['#FF5A36', '#FFD23F', '#19B5A5', '#FF8FA3', '#8E6FD6'];
      for (var i = 0; i < 20; i++) { var x = i * 84 - 10, y = 22 + Math.round(Math.sin(i / 2.5) * 12); flags += '<path d="M' + x + ' ' + y + ' l60 4 -26 56z" fill="' + cols[i % 5] + '"' + O + '/>'; }
      var tiles = '', tc = ['#4A2280', '#5B2C96', '#3D1A66', '#FF5A9A', '#19B5A5', '#FFD23F'], r = rng(33);
      for (var tx = 0; tx < 1600; tx += 100) for (var ty = 560; ty < 900; ty += 85) tiles += '<rect class="' + (r() < 0.22 ? 'flk' : '') + '" style="animation-delay:' + (r() * 2).toFixed(1) + 's" x="' + tx + '" y="' + ty + '" width="98" height="83" fill="' + tc[r() < 0.75 ? Math.floor(r() * 3) : 3 + Math.floor(r() * 3)] + '" opacity=".9"/>';
      return [
        { depth: 0, svg: '<defs>' + vgrad('ps', [[0, '#1E0B3E'], [0.6, '#4A136B'], [1, '#2A0D4F']]) + '</defs><rect width="1600" height="900" fill="url(#ps)"/>' +
          '<g style="mix-blend-mode:screen" opacity=".45"><path class="swing" d="M800 40 L460 900 H640z" fill="#FF6BCB"/><path class="swing d2" d="M800 40 L780 900 H960z" fill="#4DABF7"/><path class="swing d3" d="M800 40 L1100 900 H1260z" fill="#FFD43B"/></g>' + flags },
        { depth: 0.15, svg: '<path d="M800 0 V40" stroke="#ADB5BD" stroke-width="4"/>' + P('mirror-ball', 740, 30, 120, 'spin-slow') + P('balloon', 180, 150, 140, 'bob') + P('balloon', 1330, 110, 160, 'bob', -1.2) + P('balloon', 1470, 230, 116, 'bob', -2) },
        { depth: 0.35, svg: P('party-popper', 300, 450, 124, 'sway') + '<rect x="1250" y="500" width="240" height="20" rx="6" fill="#C46A2B"' + O + '/>' + P('birthday-cake', 1300, 400, 120) + P('confetti-ball', 1120, 430, 110, 'sway', -1) },
        { depth: 0, svg: '<rect y="556" width="1600" height="344" fill="#2A0D4F"/>' + tiles + '<path d="M0 556H1600" stroke="#8E6FD6" stroke-width="6"/>' + spot('#FFD23F', 0.25) }
      ];
    }
  };

  W.beach = {
    name: 'Beach', dark: false, vb: '0 0 1600 900', stand: 610, sky: ['#4FB6F5', '#F5C978'],
    wall: [{ p: 'cloud', n: 3, a: 'fly', top: [3, 30], size: [60, 90] }],
    layers: function () {
      return [
        { depth: 0, svg: '<defs>' + vgrad('bs', [[0, '#4FB6F5'], [1, '#BDEBFF']]) + '</defs><rect width="1600" height="900" fill="url(#bs)"/>' + P('sun', 1230, 40, 190, 'spin-slow') },
        { depth: 0.15, svg: P('cloud', 180, 80, 220, 'drift-w') + P('cloud', 860, 50, 160, 'drift-w', -4) +
          '<defs>' + vgrad('bw', [[0, '#1D9BD7'], [1, '#4CC4EF']]) + '</defs><rect y="400" width="1600" height="170" fill="url(#bw)"/>' +
          '<path class="bob" d="M0 430 q40 -14 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0" fill="none" stroke="#BDEBFF" stroke-width="6"/>' +
          '<path class="bob d2" d="M0 490 q40 -14 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0" fill="none" stroke="#BDEBFF" stroke-width="6"/>' + P('tropical-fish', 320, 420, 80, 'bob', -1) },
        { depth: 0, svg: '<defs>' + vgrad('bf', [[0, '#FFE5A8'], [1, '#F0C070']]) + '</defs><path d="M0 560 Q800 520 1600 560 V900 H0z" fill="url(#bf)"/>' +
          '<path d="M0 560 Q800 520 1600 560" fill="none" stroke="#FFFFFF" stroke-width="10" opacity=".8"/>' + spot('#C98A3C', 0.22) +
          P('crab', 470, 570, 96, 'bob') + P('spiral-shell', 1110, 600, 62) },
        { depth: 0.6, svg: P('palm-tree', -40, 110, 420, 'sway') + P('umbrella-on-ground', 1240, 300, 300) }
      ];
    }
  };

  W.canyon = {
    name: 'Desert Canyon', dark: false, vb: '0 0 1600 900', stand: 610, sky: ['#FF7A3D', '#D98D45'],
    wall: [{ p: 'cloud', n: 2, a: 'fly', top: [4, 26], size: [56, 80] }],
    layers: function () {
      return [
        { depth: 0, svg: '<defs>' + vgrad('cs', [[0, '#FF7A3D'], [0.5, '#FFB35C'], [1, '#FFE0A3']]) + rgrad('csun', '#FFF3BF', 0.6) + '</defs><rect width="1600" height="900" fill="url(#cs)"/>' +
          '<circle cx="330" cy="170" r="180" fill="url(#csun)"/>' + P('sun', 250, 90, 160, 'spin-slow') },
        { depth: 0.15, svg: '<path d="M0 560 V330 h150 l30 -50 h190 l30 50 v230z" fill="#C4532A"/><path d="M1020 560 V260 h120 l24 -40 h200 l26 40 h230 v300z" fill="#A8441F"/>' +
          '<path d="M560 560 V420 h110 l16 -26 h140 l20 26 v140z" fill="#D9733F" opacity=".9"/>' + P('camel', 1110, 400, 160) },
        { depth: 0.35, svg: P('cactus', 220, 330, 230, 'sway') + P('cactus', 1380, 370, 200, 'sway', -1.5) },
        { depth: 0, svg: '<defs>' + vgrad('cf', [[0, '#F0B064'], [1, '#D98D45']]) + '</defs><rect y="556" width="1600" height="344" fill="url(#cf)"/>' +
          '<path d="M0 600 q200 -20 400 0 t400 0 t400 0 t400 0 M0 700 q200 -20 400 0 t400 0 t400 0 t400 0" fill="none" stroke="#C97B3D" stroke-width="5"/>' + spot('#8A4A1E', 0.2) +
          P('rock', 520, 560, 116) + P('rock', 1240, 576, 90) + P('lizard', 1070, 600, 104, 'bob') +
          '<g class="roll"><circle cx="0" cy="760" r="34" fill="none" stroke="#8A5A3B" stroke-width="5"/><path d="M-26 740 l52 40 M-30 768 l60 -20 M-8 728 l16 64" stroke="#8A5A3B" stroke-width="4"/></g>' }
      ];
    }
  };

  W.plain = {
    name: 'Plain', dark: true, vb: '0 0 1600 900', stand: 610, sky: ['#2D3142', '#1D2030'],
    wall: [{ p: 'sparkles', n: 5, a: 'tw', top: [4, 50], size: [20, 32] }],
    layers: function () {
      return [
        { depth: 0, svg: '<defs>' + vgrad('ls', [[0, '#2D3142'], [1, '#1D2030']]) + rgrad('lg', '#6C4AB6', 0.35) + '</defs><rect width="1600" height="900" fill="url(#ls)"/>' +
          '<ellipse cx="800" cy="420" rx="620" ry="380" fill="url(#lg)"/>' + dots(50, 3, 900, '#FFFFFF', 0.8, 1.8) },
        { depth: 0, svg: '<rect y="556" width="1600" height="344" fill="#1A1C28"/><path d="M0 556H1600" stroke="#3A3F57" stroke-width="5"/>' + spot('#FFFFFF', 0.08) }
      ];
    }
  };

  root.BombWorlds = W;
  root.BombWorldsKit = { P: P, vgrad: vgrad, rgrad: rgrad, rng: rng, dots: dots, spot: spot, O: O, INK: INK };
})(typeof window !== 'undefined' ? window : globalThis);
