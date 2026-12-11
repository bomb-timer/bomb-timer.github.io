/* Bomb Timer v2 art, kept temporarily while v3 characters and worlds are redrawn. Loaded before art.js. */
(function (root) {
  'use strict';

  /* ---------- characters (viewBox 0 0 300 330) ---------- */
  function fuseD(x, y) {
    return 'M' + x + ' ' + y + ' C ' + (x + 12) + ' ' + (y - 40) + ', ' + (x + 50) + ' ' + (y - 54) + ', ' + (x + 70) + ' ' + (y - 34) +
      ' S ' + (x + 104) + ' ' + (y - 6) + ', ' + (x + 120) + ' ' + (y - 46);
  }

  function face(o) {
    var ink = o.ink || '#1b1b22', ey = o.ey, my = o.my, dx = o.dx || 38, cx = 150;
    var L = cx - dx, R = cx + dx;
    return '' +
      '<g class="face">' +
      '<ellipse class="x-c" cx="' + (L - 14) + '" cy="' + (my - 8) + '" rx="13" ry="7" fill="#ff7b8a" opacity=".45"/>' +
      '<ellipse class="x-c" cx="' + (R + 14) + '" cy="' + (my - 8) + '" rx="13" ry="7" fill="#ff7b8a" opacity=".45"/>' +
      '<g class="eyes">' +
      '<ellipse cx="' + L + '" cy="' + ey + '" rx="19" ry="22" fill="#fff" stroke="' + ink + '" stroke-width="3"/>' +
      '<ellipse cx="' + R + '" cy="' + ey + '" rx="19" ry="22" fill="#fff" stroke="' + ink + '" stroke-width="3"/>' +
      '<circle class="x-cn" cx="' + (L + 3) + '" cy="' + (ey + 3) + '" r="8.5" fill="' + ink + '"/>' +
      '<circle class="x-cn" cx="' + (R - 3) + '" cy="' + (ey + 3) + '" r="8.5" fill="' + ink + '"/>' +
      '<circle class="x-cn" cx="' + (L + 6) + '" cy="' + ey + '" r="2.6" fill="#fff"/>' +
      '<circle class="x-cn" cx="' + (R) + '" cy="' + ey + '" r="2.6" fill="#fff"/>' +
      '<circle class="x-p" cx="' + L + '" cy="' + ey + '" r="4.5" fill="' + ink + '"/>' +
      '<circle class="x-p" cx="' + R + '" cy="' + ey + '" r="4.5" fill="' + ink + '"/>' +
      '</g>' +
      '<path class="x-np" d="M' + (L - 18) + ' ' + (ey - 26) + ' Q' + (L - 4) + ' ' + (ey - 36) + ' ' + (L + 14) + ' ' + (ey - 34) + '" fill="none" stroke="' + ink + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path class="x-np" d="M' + (R + 18) + ' ' + (ey - 26) + ' Q' + (R + 4) + ' ' + (ey - 36) + ' ' + (R - 14) + ' ' + (ey - 34) + '" fill="none" stroke="' + ink + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path class="x-c" d="M' + (cx - 24) + ' ' + my + ' Q' + cx + ' ' + (my + 22) + ' ' + (cx + 24) + ' ' + my + '" fill="none" stroke="' + ink + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path class="x-n" d="M' + (cx - 22) + ' ' + (my + 6) + ' q11 -9 22 0 t22 0" fill="none" stroke="' + ink + '" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse class="x-p" cx="' + cx + '" cy="' + (my + 6) + '" rx="15" ry="17" fill="' + ink + '"/>' +
      '<ellipse class="x-p" cx="' + cx + '" cy="' + (my + 14) + '" rx="9" ry="6" fill="#e2566b"/>' +
      '<path class="x-np sweat" d="M' + (R + 34) + ' ' + (ey - 30) + ' q-9 15 0 21 q9 -6 0 -21z" fill="#7cc7ff" stroke="#3b8fd6" stroke-width="1.5"/>' +
      '<path class="x-p sweat s2" d="M' + (L - 36) + ' ' + (ey - 18) + ' q-8 13 0 19 q8 -6 0 -19z" fill="#7cc7ff" stroke="#3b8fd6" stroke-width="1.5"/>' +
      '</g>';
  }

  function led(y) {
    return '<rect class="led" x="92" y="' + y + '" width="116" height="46" rx="9" fill="#08090b" stroke="#3a3d46" stroke-width="3"/>' +
      '<text class="readout" x="150" y="' + (y + 33) + '">0:30</text>';
  }

  function shell(defs, body, fx, fy, faceOpts, ledY) {
    return '<defs>' + defs + '</defs>' +
      '<ellipse class="shadow" cx="150" cy="318" rx="92" ry="11" fill="#000" opacity=".28"/>' +
      '<g class="body">' + body + '</g>' +
      '<path class="fuse-ash" d="' + fuseD(fx, fy) + '" fill="none" stroke="#3a3d47" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 9" opacity=".7"/>' +
      '<path class="fuse" d="' + fuseD(fx, fy) + '" fill="none" stroke="#c9a66b" stroke-width="7" stroke-linecap="round"/>' +
      led(ledY) + face(faceOpts) +
      '<g class="sparkpos"><g class="spark"><circle r="22" fill="url(#gSpark)"/>' +
      '<path d="M0-14 3-3 14 0 3 3 0 14-3 3-14 0-3-3Z" fill="#fff6c9"/></g></g>';
  }
  var SPARK = '<radialGradient id="gSpark"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#ffd35a"/><stop offset="1" stop-color="#ff7a00" stop-opacity="0"/></radialGradient>';

  var CHARS = {
    classic: {
      name: 'Classic Bomb', home: 'night', colors: ['#ffb020', '#ff7a00', '#ffd35a', '#ffffff', '#5b5f6b'],
      svg: function () {
        return shell(SPARK + '<radialGradient id="cB" cx="36%" cy="30%" r="78%"><stop offset="0" stop-color="#5a5f6d"/><stop offset=".55" stop-color="#262830"/><stop offset="1" stop-color="#0b0c0f"/></radialGradient>',
          '<rect x="126" y="86" width="48" height="28" rx="6" fill="#6b6f7a" stroke="#2b2e37" stroke-width="3"/>' +
          '<circle cx="150" cy="208" r="100" fill="url(#cB)" stroke="#07070a" stroke-width="3"/>' +
          '<ellipse cx="98" cy="146" rx="30" ry="15" transform="rotate(-40 98 146)" fill="#fff" opacity=".14"/>',
          150, 88, { ey: 158, my: 250, ink: '#14151a' }, 182);
      }
    },
    dynamite: {
      name: 'Dynamite', home: 'canyon', colors: ['#d33a2c', '#ffb020', '#fff2c2', '#ff7a00', '#8a2a20'],
      svg: function () {
        var s = '';
        [74, 122, 170].forEach(function (x, i) {
          s += '<rect x="' + x + '" y="' + (112 + (i === 1 ? -8 : 0)) + '" width="56" height="' + (196 + (i === 1 ? 8 : 0)) + '" rx="18" fill="#d6402f" stroke="#7d1f16" stroke-width="3"/>' +
            '<rect x="' + (x + 8) + '" y="' + (122 + (i === 1 ? -8 : 0)) + '" width="12" height="170" rx="6" fill="#fff" opacity=".18"/>';
        });
        s += '<rect x="64" y="172" width="172" height="66" rx="8" fill="#ecdcab" stroke="#a88f52" stroke-width="3"/>' +
          '<rect x="64" y="262" width="172" height="20" rx="6" fill="#ecdcab" stroke="#a88f52" stroke-width="3"/>' +
          '<text x="150" y="276.5" text-anchor="middle" font-family="Impact,Arial Black,sans-serif" font-size="15" fill="#7d1f16" letter-spacing="3">TNT</text>';
        return shell(SPARK, s, 150, 104, { ey: 138, my: 240, ink: '#3a0f0a', dx: 36 }, 182);
      }
    },
    potato: {
      name: 'Hot Potato', home: 'kitchen', colors: ['#c98a4b', '#ffd35a', '#fff3d6', '#ff7a00', '#8b5a2b'],
      svg: function () {
        return shell(SPARK + '<radialGradient id="cP" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="#e3a866"/><stop offset=".6" stop-color="#c2803f"/><stop offset="1" stop-color="#8b5a2b"/></radialGradient>',
          '<rect x="138" y="90" width="24" height="18" rx="4" fill="#b89a52" stroke="#6e5a2a" stroke-width="3"/>' +
          '<path d="M150 102 C 236 96 268 160 262 222 C 256 288 206 314 150 312 C 92 310 40 282 40 216 C 40 150 76 106 150 102Z" fill="url(#cP)" stroke="#6b4320" stroke-width="3"/>' +
          '<ellipse cx="78" cy="196" rx="7" ry="5" fill="#9c6630"/><ellipse cx="232" cy="176" rx="6" ry="4" fill="#9c6630"/>' +
          '<ellipse cx="226" cy="268" rx="8" ry="5" fill="#9c6630"/><ellipse cx="88" cy="270" rx="5" ry="4" fill="#9c6630"/>' +
          '<ellipse cx="104" cy="140" rx="26" ry="13" transform="rotate(-30 104 140)" fill="#fff" opacity=".18"/>',
          150, 92, { ey: 158, my: 252, ink: '#3b230d' }, 182);
      }
    },
    pumpkin: {
      name: 'Pumpkin', home: 'haunted', colors: ['#f07d1a', '#2f9e44', '#ffd35a', '#ff4d00', '#7a3a08'],
      svg: function () {
        return shell(SPARK,
          '<path d="M142 112 q-4 -16 6 -22 l10 2 q-6 8 -2 20z" fill="#2f7d32" stroke="#1d4d1f" stroke-width="3"/>' +
          '<ellipse cx="92" cy="212" rx="62" ry="94" fill="#e06b12" stroke="#9a4208" stroke-width="3"/>' +
          '<ellipse cx="208" cy="212" rx="62" ry="94" fill="#e06b12" stroke="#9a4208" stroke-width="3"/>' +
          '<ellipse cx="150" cy="210" rx="70" ry="100" fill="#f58a26" stroke="#9a4208" stroke-width="3"/>' +
          '<path d="M118 120 q-14 90 0 182 M182 120 q14 90 0 182" fill="none" stroke="#c75a0c" stroke-width="3" opacity=".7"/>' +
          '<ellipse cx="72" cy="170" rx="12" ry="30" fill="#fff" opacity=".14"/>',
          152, 94, { ey: 160, my: 252, ink: '#3a1602' }, 184);
      }
    },
    ornament: {
      name: 'Ornament', home: 'snowy', colors: ['#d62839', '#ffd35a', '#2f9e44', '#ffffff', '#8f1022'],
      svg: function () {
        return shell(SPARK + '<radialGradient id="cO" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ff5468"/><stop offset=".55" stop-color="#cc1f33"/><stop offset="1" stop-color="#7a0c1b"/></radialGradient>' +
          '<linearGradient id="cOg" x1="0" x2="1"><stop offset="0" stop-color="#b8892d"/><stop offset=".5" stop-color="#ffe08a"/><stop offset="1" stop-color="#b8892d"/></linearGradient>',
          '<circle cx="150" cy="78" r="9" fill="none" stroke="#d9b04a" stroke-width="4"/>' +
          '<rect x="124" y="86" width="52" height="28" rx="5" fill="url(#cOg)" stroke="#8a6a1f" stroke-width="3"/>' +
          '<path d="M132 90v20M142 90v20M150 90v20M158 90v20M168 90v20" stroke="#8a6a1f" stroke-width="2" opacity=".6"/>' +
          '<circle cx="150" cy="210" r="100" fill="url(#cO)" stroke="#5c0712" stroke-width="3"/>' +
          '<path d="M56 130 q94 -24 188 0" fill="none" stroke="url(#cOg)" stroke-width="8"/>' +
          '<path d="M60 292 q90 22 180 0" fill="none" stroke="url(#cOg)" stroke-width="8"/>' +
          '<g fill="#ffe08a"><circle cx="70" cy="200" r="4"/><circle cx="230" cy="210" r="4"/><circle cx="82" cy="250" r="3"/><circle cx="222" cy="160" r="3"/></g>' +
          '<ellipse cx="100" cy="160" rx="28" ry="14" transform="rotate(-38 100 160)" fill="#fff" opacity=".2"/>',
          150, 70, { ey: 168, my: 258, ink: '#3a0510' }, 190);
      }
    },
    cherry: {
      name: 'Cherry Bomb', home: 'party', colors: ['#e0242f', '#2f9e44', '#ffd35a', '#ffffff', '#8e0f18'],
      svg: function () {
        return shell(SPARK + '<radialGradient id="cC" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#ff5a63"/><stop offset=".55" stop-color="#d81c27"/><stop offset="1" stop-color="#7d0a12"/></radialGradient>',
          '<path d="M160 104 q22 -26 52 -20 q-20 22 -52 20z" fill="#3fae4f" stroke="#1f6b2b" stroke-width="3"/>' +
          '<rect x="136" y="92" width="28" height="22" rx="5" fill="#3a7d3e" stroke="#1f4d22" stroke-width="3"/>' +
          '<path d="M150 112 q-70 -6 -96 60 q-26 96 50 132 q46 18 92 0 q76 -36 50 -132 q-26 -66 -96 -60z" fill="url(#cC)" stroke="#5e0810" stroke-width="3"/>' +
          '<path d="M150 116 q-6 30 0 50" stroke="#a3121c" stroke-width="3" fill="none" opacity=".6"/>' +
          '<ellipse cx="98" cy="160" rx="26" ry="13" transform="rotate(-40 98 160)" fill="#fff" opacity=".22"/>',
          150, 94, { ey: 162, my: 254, ink: '#3d0208' }, 184);
      }
    },
    robo: {
      name: 'Robo Bomb', home: 'space', colors: ['#9aa3ad', '#4dabf7', '#ffd35a', '#ffffff', '#495057'],
      svg: function () {
        return shell(SPARK + '<linearGradient id="cR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c3cad3"/><stop offset=".5" stop-color="#8a939e"/><stop offset="1" stop-color="#555d68"/></linearGradient>',
          '<rect x="36" y="180" width="22" height="58" rx="8" fill="#6c757d" stroke="#343a40" stroke-width="3"/>' +
          '<rect x="242" y="180" width="22" height="58" rx="8" fill="#6c757d" stroke="#343a40" stroke-width="3"/>' +
          '<rect x="134" y="90" width="32" height="24" rx="5" fill="#6c757d" stroke="#343a40" stroke-width="3"/>' +
          '<rect x="54" y="110" width="192" height="196" rx="44" fill="url(#cR)" stroke="#343a40" stroke-width="3"/>' +
          '<g fill="#495057"><circle cx="76" cy="132" r="5"/><circle cx="224" cy="132" r="5"/><circle cx="76" cy="284" r="5"/><circle cx="224" cy="284" r="5"/></g>' +
          '<rect class="blink-led" x="214" y="244" width="14" height="8" rx="3" fill="#4dabf7"/>' +
          '<rect x="70" y="122" width="40" height="12" rx="6" fill="#fff" opacity=".25"/>',
          150, 92, { ey: 160, my: 252, ink: '#212529' }, 184);
      }
    },
    beach: {
      name: 'Beach Ball', home: 'beach', colors: ['#e03131', '#1c7ed6', '#fcc419', '#ffffff', '#2b8a3e'],
      svg: function () {
        var c = ['#e03131', '#ffffff', '#1c7ed6', '#ffffff', '#fcc419', '#ffffff', '#2b8a3e', '#ffffff'], w = '';
        for (var i = 0; i < 8; i++) {
          var a0 = (i / 8) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / 8) * Math.PI * 2 - Math.PI / 2;
          w += '<path d="M150 210 L' + (150 + 120 * Math.cos(a0)).toFixed(1) + ' ' + (210 + 120 * Math.sin(a0)).toFixed(1) +
            ' A120 120 0 0 1 ' + (150 + 120 * Math.cos(a1)).toFixed(1) + ' ' + (210 + 120 * Math.sin(a1)).toFixed(1) + 'Z" fill="' + c[i] + '"/>';
        }
        return shell(SPARK + '<clipPath id="cBc"><circle cx="150" cy="210" r="100"/></clipPath>' +
          '<radialGradient id="cBs" cx="35%" cy="30%" r="85%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>',
          '<rect x="138" y="94" width="24" height="20" rx="5" fill="#f1f3f5" stroke="#868e96" stroke-width="3"/>' +
          '<g clip-path="url(#cBc)">' + w + '</g><circle cx="150" cy="210" r="100" fill="url(#cBs)" stroke="#495057" stroke-width="3"/>',
          150, 96, { ey: 160, my: 254, ink: '#212529' }, 184);
      }
    }
  };
  var CHAR_ORDER = ['classic', 'dynamite', 'potato', 'pumpkin', 'ornament', 'cherry', 'robo', 'beach'];

  /* ---------- worlds (viewBox 0 0 800 450, sliced to fill) ---------- */
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  function stars(n, seed, yMax, cls) {
    var r = rng(seed), s = '';
    for (var i = 0; i < n; i++) {
      s += '<circle class="' + (cls || 'tw') + '" style="animation-delay:' + (r() * 3).toFixed(2) + 's" cx="' + (r() * 800).toFixed(0) +
        '" cy="' + (r() * yMax).toFixed(0) + '" r="' + (0.8 + r() * 1.8).toFixed(1) + '" fill="#fff" opacity="' + (0.4 + r() * 0.6).toFixed(2) + '"/>';
    }
    return s;
  }
  function snow(n, seed) {
    var r = rng(seed), s = '';
    for (var i = 0; i < n; i++) {
      s += '<circle class="fall" style="animation-duration:' + (6 + r() * 6).toFixed(1) + 's;animation-delay:-' + (r() * 10).toFixed(1) +
        's" cx="' + (r() * 800).toFixed(0) + '" cy="-10" r="' + (1.5 + r() * 2.5).toFixed(1) + '" fill="#fff" opacity="' + (0.6 + r() * 0.4).toFixed(2) + '"/>';
    }
    return s;
  }

  var WORLDS = {
    night: {
      name: 'Night', dark: true, svg: function () {
        return '<defs><radialGradient id="wN" cx="50%" cy="62%" r="75%"><stop offset="0" stop-color="#3a1210"/><stop offset=".55" stop-color="#170a0c"/><stop offset="1" stop-color="#0a0a0d"/></radialGradient></defs>' +
          '<rect width="800" height="450" fill="url(#wN)"/>' + stars(70, 7, 300) +
          '<rect y="380" width="800" height="70" fill="#0d0d10"/><rect y="378" width="800" height="3" fill="#2a1414"/>';
      }
    },
    plain: {
      name: 'Plain', dark: true, svg: function () {
        return '<rect width="800" height="450" fill="#14161c"/><rect y="380" width="800" height="70" fill="#101217"/>';
      }
    },
    classroom: {
      name: 'Classroom', dark: false, svg: function () {
        var books = '', cols = ['#e03131', '#1c7ed6', '#fcc419', '#2b8a3e', '#7048e8', '#f76707'], r = rng(3), x = 32;
        for (var i = 0; i < 12; i++) { var w = 9 + r() * 7, h = 34 + r() * 14; books += '<rect x="' + x.toFixed(0) + '" y="' + (318 - h).toFixed(0) + '" width="' + w.toFixed(0) + '" height="' + h.toFixed(0) + '" fill="' + cols[i % 6] + '"/>'; x += w + 2; }
        return '<rect width="800" height="450" fill="#f4e7c9"/><rect y="250" width="800" height="8" fill="#d9c39a"/>' +
          '<rect x="210" y="46" width="380" height="190" rx="6" fill="#b9c3cc"/><rect x="218" y="54" width="364" height="174" fill="#fbfdff"/>' +
          '<path d="M240 92 q20 -22 40 0 t40 0 t40 0" fill="none" stroke="#1c7ed6" stroke-width="4" stroke-linecap="round"/>' +
          '<text x="248" y="150" font-family="Comic Sans MS,Chalkboard SE,cursive" font-size="30" fill="#c92a2a">Quiz at 2:00!</text>' +
          '<path d="M500 80 l9 18 20 3 -14 14 3 20 -18 -9 -18 9 3 -20 -14 -14 20 -3z" fill="none" stroke="#e8590c" stroke-width="4" stroke-linejoin="round"/>' +
          '<path d="M250 196 h90 M250 210 h60" stroke="#495057" stroke-width="4" stroke-linecap="round"/>' +
          '<rect x="210" y="236" width="380" height="8" rx="3" fill="#868e96"/>' +
          '<circle cx="110" cy="96" r="38" fill="#fff" stroke="#343a40" stroke-width="6"/><path d="M110 96 V70 M110 96 H128" stroke="#343a40" stroke-width="5" stroke-linecap="round"/>' +
          '<line class="spin-sec" x1="110" y1="96" x2="110" y2="64" stroke="#e03131" stroke-width="2"/>' +
          '<rect x="640" y="60" width="120" height="140" rx="6" fill="#a5d8ff" stroke="#f8f9fa" stroke-width="10"/><path d="M700 60v140M640 130h120" stroke="#f8f9fa" stroke-width="6"/>' +
          '<g class="drift-s"><ellipse cx="676" cy="96" rx="22" ry="10" fill="#fff"/><ellipse cx="692" cy="90" rx="14" ry="10" fill="#fff"/></g>' +
          '<rect x="24" y="262" width="150" height="62" fill="#a9733f"/>' + books +
          '<rect y="330" width="800" height="120" fill="#c98d5a"/><path d="M0 330h800M0 372h800M0 414h800" stroke="#a86f3f" stroke-width="2"/>' +
          '<path d="M120 330v42M380 372v42M600 330v42M260 414v36M700 414v36" stroke="#a86f3f" stroke-width="2"/>';
      }
    },
    space: {
      name: 'Outer Space', dark: true, svg: function () {
        return '<defs><radialGradient id="wS" cx="50%" cy="40%" r="80%"><stop offset="0" stop-color="#1b2150"/><stop offset="1" stop-color="#05060f"/></radialGradient></defs>' +
          '<rect width="800" height="450" fill="url(#wS)"/>' + stars(110, 11, 380) +
          '<circle cx="650" cy="110" r="58" fill="#7b5ea7"/><ellipse cx="650" cy="110" rx="100" ry="18" fill="none" stroke="#d0bfff" stroke-width="6" opacity=".8" transform="rotate(-16 650 110)"/>' +
          '<circle cx="630" cy="92" r="12" fill="#9775fa" opacity=".6"/>' +
          '<circle cx="120" cy="80" r="24" fill="#adb5bd"/><circle cx="112" cy="74" r="5" fill="#868e96"/>' +
          '<g class="drift-x"><g transform="translate(0 150) rotate(-12)"><path d="M0 0 h46 q20 0 30 10 q-10 10 -30 10 h-46z" fill="#f1f3f5"/><circle cx="46" cy="10" r="5" fill="#4dabf7"/><path d="M0 0 l-14 -8 v36 l14 -8z" fill="#e03131"/><path class="flk" d="M-14 4 l-22 6 22 6z" fill="#ffb020"/></g></g>' +
          '<ellipse cx="400" cy="470" rx="560" ry="110" fill="#495057"/><ellipse cx="400" cy="462" rx="560" ry="100" fill="#868e96"/>' +
          '<ellipse cx="180" cy="400" rx="36" ry="9" fill="#6c757d"/><ellipse cx="620" cy="420" rx="48" ry="11" fill="#6c757d"/>';
      }
    },
    kitchen: {
      name: 'Kitchen', dark: false, svg: function () {
        var tiles = '';
        for (var x = 0; x <= 800; x += 40) tiles += '<path d="M' + x + ' 0v300" stroke="#bfe3dc" stroke-width="2"/>';
        for (var y = 0; y <= 300; y += 40) tiles += '<path d="M0 ' + y + 'h800" stroke="#bfe3dc" stroke-width="2"/>';
        return '<rect width="800" height="450" fill="#e3f6f2"/>' + tiles +
          '<rect x="530" y="40" width="200" height="150" rx="6" fill="#a5d8ff" stroke="#fff" stroke-width="10"/><path d="M630 40v150" stroke="#fff" stroke-width="6"/>' +
          '<path d="M520 34 q30 70 0 166 h-12 v-172z M740 34 q-30 70 0 166 h12 v-172z" fill="#ff8787"/>' +
          '<path d="M60 20v40 M120 20v54" stroke="#868e96" stroke-width="3"/><circle cx="60" cy="80" r="22" fill="#495057"/><rect x="56" y="58" width="8" height="4" fill="#495057"/>' +
          '<ellipse cx="120" cy="96" rx="18" ry="24" fill="#e8590c"/>' +
          '<rect x="40" y="220" width="170" height="90" fill="#495057"/><rect x="40" y="212" width="170" height="10" fill="#343a40"/>' +
          '<rect x="70" y="170" width="110" height="44" rx="6" fill="#adb5bd" stroke="#495057" stroke-width="4"/><rect x="60" y="166" width="130" height="8" rx="4" fill="#868e96"/>' +
          '<path class="steam" d="M100 160 q-10 -16 0 -30 t0 -30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>' +
          '<path class="steam d2" d="M140 160 q10 -16 0 -30 t0 -30" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>' +
          '<rect y="300" width="800" height="22" fill="#8a5a3b"/><rect y="322" width="800" height="128" fill="#b07a4f"/>' +
          '<path d="M200 322v128M400 322v128M600 322v128" stroke="#8a5a3b" stroke-width="3"/>' +
          '<circle cx="186" cy="380" r="5" fill="#ffd43b"/><circle cx="414" cy="380" r="5" fill="#ffd43b"/><circle cx="586" cy="380" r="5" fill="#ffd43b"/>';
      }
    },
    haunted: {
      name: 'Haunted House', dark: true, svg: function () {
        return '<defs><linearGradient id="wH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140b26"/><stop offset="1" stop-color="#3b1f5c"/></linearGradient></defs>' +
          '<rect width="800" height="450" fill="url(#wH)"/>' + stars(40, 21, 200) +
          '<circle cx="640" cy="92" r="54" fill="#f5f0c8"/><circle cx="620" cy="80" r="9" fill="#e6dfa8"/><circle cx="656" cy="108" r="6" fill="#e6dfa8"/>' +
          '<path d="M60 360 V200 l70 -70 70 70 V360z M150 360V150 l40 -40 40 40v210z" fill="#120a1f"/>' +
          '<rect class="flk" x="80" y="236" width="24" height="30" fill="#ffd43b"/><rect class="flk d2" x="150" y="240" width="24" height="30" fill="#ffd43b"/><rect class="flk d3" x="180" y="170" width="20" height="26" fill="#ffd43b"/>' +
          '<path d="M690 370 c-4 -60 -10 -120 10 -180 M700 260 l40 -40 M696 300 l-36 -30 M702 220 l22 -50" stroke="#120a1f" stroke-width="10" fill="none" stroke-linecap="round"/>' +
          '<g class="drift-x"><path class="flap" d="M0 120 q12 -12 22 0 q10 -12 22 0 q-11 -4 -22 6 q-11 -10 -22 -6z" fill="#0b0613"/></g>' +
          '<g class="drift-x d2"><path class="flap" d="M0 70 q9 -9 16 0 q8 -9 16 0 q-8 -3 -16 4 q-8 -7 -16 -4z" fill="#0b0613"/></g>' +
          '<rect y="360" width="800" height="90" fill="#1a1024"/>' +
          '<path d="M300 362v-34q0-18 18-18t18 18v34z M560 362v-28q0-14 14-14t14 14v28z" fill="#4a3d5c"/>' +
          '<g class="drift-s" opacity=".35"><ellipse cx="200" cy="380" rx="160" ry="16" fill="#d0bfff"/><ellipse cx="620" cy="392" rx="180" ry="14" fill="#d0bfff"/></g>';
      }
    },
    snowy: {
      name: 'Snowy Village', dark: true, svg: function () {
        function house(x, w, h, c) {
          return '<rect x="' + x + '" y="' + (330 - h) + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>' +
            '<path d="M' + (x - 10) + ' ' + (330 - h) + ' L' + (x + w / 2) + ' ' + (300 - h) + ' L' + (x + w + 10) + ' ' + (330 - h) + 'z" fill="#f8f9fa"/>' +
            '<rect class="flk" x="' + (x + w / 2 - 10) + '" y="' + (340 - h) + '" width="20" height="18" fill="#ffd43b"/>';
        }
        function tree(x, s) {
          return '<path d="M' + x + ' ' + (330 - 90 * s) + ' l' + (34 * s) + ' ' + (60 * s) + 'h' + (-68 * s) + 'z M' + x + ' ' + (330 - 60 * s) + ' l' + (42 * s) + ' ' + (60 * s) + 'h' + (-84 * s) + 'z" fill="#1f6b3a"/>' +
            '<path d="M' + x + ' ' + (330 - 90 * s) + ' l' + (12 * s) + ' ' + (20 * s) + 'h' + (-24 * s) + 'z" fill="#fff"/>';
        }
        return '<defs><linearGradient id="wW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f2445"/><stop offset="1" stop-color="#2c568c"/></linearGradient></defs>' +
          '<rect width="800" height="450" fill="url(#wW)"/>' + stars(40, 5, 180) +
          '<ellipse cx="200" cy="380" rx="360" ry="120" fill="#c9dbf2"/><ellipse cx="640" cy="390" rx="320" ry="110" fill="#dbe7f7"/>' +
          house(40, 90, 70, '#9c3d3d') + house(620, 100, 80, '#5c4a8a') + house(700, 70, 56, '#3d6b9c') +
          tree(180, 1) + tree(230, .7) + tree(560, .9) +
          '<rect y="350" width="800" height="100" fill="#eef4fc"/>' + snow(55, 9);
      }
    },
    party: {
      name: 'Party', dark: true, svg: function () {
        var flags = '', cols = ['#e03131', '#fcc419', '#1c7ed6', '#2b8a3e', '#ae3ec9'];
        for (var i = 0; i < 16; i++) { var x = i * 52; flags += '<path d="M' + x + ' ' + (20 + Math.sin(i / 2) * 6).toFixed(0) + ' l26 0 -13 28z" fill="' + cols[i % 5] + '"/>'; }
        var conf = '', r = rng(17);
        for (i = 0; i < 40; i++) conf += '<rect class="tw" style="animation-delay:' + (r() * 3).toFixed(2) + 's" x="' + (r() * 800).toFixed(0) + '" y="' + (60 + r() * 280).toFixed(0) + '" width="6" height="10" transform="rotate(' + (r() * 90).toFixed(0) + ')" fill="' + cols[i % 5] + '" opacity=".7"/>';
        return '<rect width="800" height="450" fill="#1a1030"/>' +
          '<g style="mix-blend-mode:screen" opacity=".5"><path class="swing" d="M400 50 L250 450 H360z" fill="#ff6bcb"/><path class="swing d2" d="M400 50 L440 450 H560z" fill="#4dabf7"/><path class="swing d3" d="M400 50 L600 450 H700z" fill="#ffd43b"/></g>' +
          '<path d="M0 18 q400 30 800 0" fill="none" stroke="#dee2e6" stroke-width="2"/>' + flags + conf +
          '<line x1="400" y1="0" x2="400" y2="30" stroke="#adb5bd" stroke-width="2"/>' +
          '<g class="spin"><circle cx="400" cy="56" r="28" fill="#ced4da"/><path d="M372 56h56M376 44h48M376 68h48M400 28v56M388 30v52M412 30v52" stroke="#868e96" stroke-width="1.5"/></g>' +
          '<rect x="40" y="250" width="70" height="110" rx="6" fill="#212529"/><circle cx="75" cy="285" r="18" fill="#495057"/><circle cx="75" cy="335" r="12" fill="#495057"/>' +
          '<rect x="690" y="250" width="70" height="110" rx="6" fill="#212529"/><circle cx="725" cy="285" r="18" fill="#495057"/><circle cx="725" cy="335" r="12" fill="#495057"/>' +
          '<rect y="360" width="800" height="90" fill="#2b1d4d"/><path d="M0 360h800M0 400h800" stroke="#3d2b6b" stroke-width="2"/>';
      }
    },
    beach: {
      name: 'Beach', dark: false, svg: function () {
        return '<defs><linearGradient id="wB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#74c0fc"/><stop offset="1" stop-color="#d0ebff"/></linearGradient></defs>' +
          '<rect width="800" height="450" fill="url(#wB)"/><circle cx="660" cy="84" r="44" fill="#ffd43b"/>' +
          '<g class="drift-s"><ellipse cx="200" cy="70" rx="40" ry="14" fill="#fff"/><ellipse cx="226" cy="62" rx="24" ry="14" fill="#fff"/></g>' +
          '<g class="drift-x d3"><path d="M0 120 q10 -8 18 0 q8 -8 18 0" fill="none" stroke="#495057" stroke-width="3"/></g>' +
          '<rect y="240" width="800" height="90" fill="#1c9ad6"/>' +
          '<path class="bob" d="M0 262 q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#a5d8ff" stroke-width="4"/>' +
          '<path class="bob d2" d="M0 300 q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#a5d8ff" stroke-width="4"/>' +
          '<path d="M0 330 q400 -30 800 0 v120 H0z" fill="#f2d49b"/>' +
          '<path d="M110 360 q-10 -110 30 -200" fill="none" stroke="#8a5a3b" stroke-width="14" stroke-linecap="round"/>' +
          '<g class="sway"><path d="M140 160 q-60 -20 -100 20 q50 -10 100 -20z M140 160 q50 -40 110 -10 q-60 0 -110 10z M140 160 q-20 -50 -70 -60 q40 30 70 60z M140 160 q30 -10 60 40 q-40 -20 -60 -40z" fill="#2f9e44"/></g>' +
          '<path d="M650 360 L660 230" stroke="#495057" stroke-width="5"/><path d="M590 250 q70 -60 140 -10z" fill="#ff6b6b"/><path d="M625 238 q35 -46 70 -2" fill="#fff" opacity=".6"/>';
      }
    },
    canyon: {
      name: 'Desert Canyon', dark: false, svg: function () {
        return '<defs><linearGradient id="wC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9f43"/><stop offset="1" stop-color="#ffe3b3"/></linearGradient></defs>' +
          '<rect width="800" height="450" fill="url(#wC)"/><circle cx="140" cy="100" r="50" fill="#fff3bf"/>' +
          '<path d="M0 300 V190 h90 l20 -30 h110 l20 30 v110z" fill="#c0582b"/><path d="M520 300 V150 h70 l14 -24 h120 l16 24 h60 v150z" fill="#a0461f"/>' +
          '<path d="M300 300 V230 h60 l10 -16 h80 l12 16 v70z" fill="#d9773f" opacity=".85"/>' +
          '<rect y="300" width="800" height="150" fill="#e0a15a"/><path d="M0 330 q200 -12 400 0 t400 0" fill="none" stroke="#c98a47" stroke-width="3"/>' +
          '<g fill="#2f9e44"><rect x="660" y="250" width="22" height="90" rx="11"/><rect x="636" y="276" width="16" height="40" rx="8"/><rect x="690" y="262" width="16" height="36" rx="8"/><rect x="644" y="304" width="30" height="12" rx="6"/></g>' +
          '<g class="roll"><circle cx="0" cy="372" r="18" fill="none" stroke="#8a5a3b" stroke-width="3"/><path d="M-14 362 l28 20 M-16 376 l30 -10 M-4 356 l8 32" stroke="#8a5a3b" stroke-width="2"/></g>';
      }
    }
  };
  var WORLD_ORDER = ['night', 'classroom', 'space', 'kitchen', 'haunted', 'snowy', 'party', 'beach', 'canyon', 'plain'];

  root.BombArtLegacy = { CHARS: CHARS, CHAR_ORDER: CHAR_ORDER, WORLDS: WORLDS, WORLD_ORDER: WORLD_ORDER, kit: { shell: shell, SPARK: SPARK } };
})(typeof window !== 'undefined' ? window : globalThis);
