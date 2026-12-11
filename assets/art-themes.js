/* Themed bombs for the event and activity pages (viewBox 0 0 300 330), drawn with the same shell as the
   other characters so they get the LED, faces, fuse and explosion. Loaded after art-legacy.js, before art.js. */
(function (root) {
  'use strict';
  var L = root.BombArtLegacy; if (!L || !L.kit) return;
  var shell = L.kit.shell, SPARK = L.kit.SPARK, C = L.CHARS;

  C.disco = {
    name: 'Disco Ball', home: 'newyear', colors: ['#c9ced8', '#ffd35a', '#ff5fa2', '#6ee7ff', '#ffffff'],
    svg: function () {
      var g = '';
      for (var y = 120; y <= 300; y += 22) g += '<path d="M40 ' + y + 'H260" stroke="#7d8594" stroke-width="2" opacity=".55"/>';
      for (var x = 62; x <= 240; x += 22) g += '<path d="M' + x + ' 100 Q' + (150 + (x - 150) * 1.25) + ' 210 ' + x + ' 320" fill="none" stroke="#7d8594" stroke-width="2" opacity=".55"/>';
      return shell(SPARK + '<radialGradient id="cD" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#c9ced8"/><stop offset="1" stop-color="#6b7280"/></radialGradient>' +
        '<clipPath id="cDc"><circle cx="150" cy="210" r="100"/></clipPath>',
        '<rect x="132" y="88" width="36" height="26" rx="5" fill="#adb5bd" stroke="#495057" stroke-width="3"/>' +
        '<circle cx="150" cy="210" r="100" fill="url(#cD)" stroke="#3f4550" stroke-width="3"/>' +
        '<g clip-path="url(#cDc)">' + g +
        '<g fill="#ff5fa2" opacity=".55"><rect x="216" y="140" width="20" height="20"/><rect x="66" y="252" width="20" height="20"/></g>' +
        '<g fill="#6ee7ff" opacity=".55"><rect x="60" y="164" width="20" height="20"/><rect x="214" y="248" width="20" height="20"/></g>' +
        '<g fill="#ffd35a" opacity=".6"><rect x="236" y="196" width="18" height="18"/><rect x="104" y="292" width="20" height="16"/></g></g>' +
        '<path class="tw" d="M86 128l5 13 13 5-13 5-5 13-5-13-13-5 13-5z" fill="#fff"/>' +
        '<path class="tw" style="animation-delay:1.1s" d="M232 282l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#fff"/>',
        150, 90, { ey: 160, my: 254, ink: '#1f2329' }, 184);
    }
  };

  C.dice = {
    name: 'Dice Bomb', home: 'gameroom', colors: ['#ffffff', '#e03131', '#1c1c28', '#ffd35a', '#4dabf7'],
    svg: function () {
      return shell(SPARK + '<linearGradient id="cX" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#eef0f6"/><stop offset="1" stop-color="#c7cbd6"/></linearGradient>',
        '<rect x="136" y="92" width="28" height="22" rx="5" fill="#e03131" stroke="#7a1414" stroke-width="3"/>' +
        '<rect x="50" y="110" width="200" height="200" rx="40" fill="url(#cX)" stroke="#1c1c28" stroke-width="4"/>' +
        '<path d="M66 132 q0 -16 16 -16 h40" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>' +
        '<g fill="#e03131" stroke="#7a1414" stroke-width="2"><circle cx="76" cy="136" r="11"/><circle cx="224" cy="136" r="11"/><circle cx="76" cy="284" r="11"/><circle cx="224" cy="284" r="11"/></g>',
        150, 94, { ey: 162, my: 256, ink: '#1c1c28' }, 186);
    }
  };

  C.snowball = {
    name: 'Snowball', home: 'snowy', colors: ['#ffffff', '#d0ebff', '#e03131', '#74c0fc', '#ffd35a'],
    svg: function () {
      return shell(SPARK + '<radialGradient id="cS" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#e7f5ff"/><stop offset="1" stop-color="#a5d8ff"/></radialGradient>',
        '<circle cx="150" cy="214" r="98" fill="url(#cS)" stroke="#4a6f94" stroke-width="3"/>' +
        '<g fill="#a5d8ff" opacity=".7"><circle cx="86" cy="250" r="6"/><circle cx="222" cy="232" r="5"/><circle cx="200" cy="290" r="7"/><circle cx="96" cy="196" r="4"/></g>' +
        '<path d="M88 132 C 96 92 204 92 212 132 Z" fill="#e03131" stroke="#7a1414" stroke-width="3"/>' +
        '<path d="M112 104 v26 M132 96 v34 M150 94 v36 M168 96 v34 M188 104 v26" stroke="#b3201f" stroke-width="3" opacity=".6"/>' +
        '<rect x="80" y="124" width="140" height="20" rx="10" fill="#ffffff" stroke="#7a1414" stroke-width="3"/>' +
        '<circle cx="150" cy="86" r="14" fill="#ffffff" stroke="#7a1414" stroke-width="3"/>',
        150, 74, { ey: 172, my: 266, ink: '#1f3550' }, 196);
    }
  };

  C.egg = {
    name: 'Egg Bomb', home: 'kitchen', colors: ['#fff6e0', '#ffd35a', '#ff922b', '#ffffff', '#c9a26b'],
    svg: function () {
      return shell(SPARK + '<radialGradient id="cE" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#fff3dc"/><stop offset="1" stop-color="#e8c99a"/></radialGradient>',
        '<rect x="138" y="84" width="24" height="18" rx="4" fill="#c9a26b" stroke="#7a5a2a" stroke-width="3"/>' +
        '<path d="M150 96 C 222 96 252 200 250 238 C 248 288 206 314 150 314 C 94 314 52 288 50 238 C 48 200 78 96 150 96 Z" fill="url(#cE)" stroke="#9a7a48" stroke-width="3"/>' +
        '<g fill="#d9b98a" opacity=".7"><circle cx="96" cy="150" r="4"/><circle cx="214" cy="178" r="5"/><circle cx="208" cy="282" r="4"/><circle cx="84" cy="268" r="5"/><circle cx="230" cy="236" r="3"/></g>' +
        '<path d="M188 120 l8 12 -10 8 9 11" fill="none" stroke="#9a7a48" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<ellipse cx="104" cy="142" rx="24" ry="12" transform="rotate(-50 104 142)" fill="#fff" opacity=".6"/>',
        150, 86, { ey: 168, my: 262, ink: '#4a3412' }, 192);
    }
  };

  C.clock = {
    name: 'Alarm Clock', home: 'lab', colors: ['#e03131', '#ffd35a', '#ffffff', '#1c1c28', '#ff922b'],
    svg: function () {
      var ticks = '';
      for (var i = 0; i < 12; i++) {
        var a = i / 12 * Math.PI * 2, r1 = 84, r2 = i % 3 === 0 ? 70 : 76;
        ticks += '<path d="M' + (150 + r1 * Math.sin(a)).toFixed(1) + ' ' + (214 - r1 * Math.cos(a)).toFixed(1) + 'L' + (150 + r2 * Math.sin(a)).toFixed(1) + ' ' + (214 - r2 * Math.cos(a)).toFixed(1) + '" stroke="#7a1414" stroke-width="' + (i % 3 === 0 ? 5 : 3) + '" stroke-linecap="round"/>';
      }
      return shell(SPARK + '<radialGradient id="cK" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".6" stop-color="#e03131"/><stop offset="1" stop-color="#8e1616"/></radialGradient>' +
        '<linearGradient id="cKg" x1="0" x2="1"><stop offset="0" stop-color="#b8892d"/><stop offset=".5" stop-color="#ffe08a"/><stop offset="1" stop-color="#b8892d"/></linearGradient>',
        '<path d="M100 296 l-18 22 M200 296 l18 22" stroke="#1c1c28" stroke-width="9" stroke-linecap="round"/>' +
        '<circle cx="82" cy="124" r="30" fill="url(#cKg)" stroke="#7a5a12" stroke-width="3"/><circle cx="218" cy="124" r="30" fill="url(#cKg)" stroke="#7a5a12" stroke-width="3"/>' +
        '<rect x="140" y="96" width="20" height="26" rx="4" fill="#1c1c28"/>' +
        '<circle cx="150" cy="214" r="98" fill="url(#cK)" stroke="#5e0b0b" stroke-width="3"/>' +
        '<circle cx="150" cy="214" r="88" fill="#fff8ee" stroke="#5e0b0b" stroke-width="3"/>' + ticks +
        '<ellipse cx="104" cy="152" rx="22" ry="10" transform="rotate(-40 104 152)" fill="#fff" opacity=".5"/>',
        150, 98, { ey: 168, my: 262, ink: '#3d0b0b', dx: 34 }, 190);
    }
  };

  C.tooth = {
    name: 'Tooth Bomb', home: 'bathroom', colors: ['#ffffff', '#74c0fc', '#d0ebff', '#ffd35a', '#a5d8ff'],
    svg: function () {
      return shell(SPARK + '<linearGradient id="cT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#f1f8ff"/><stop offset="1" stop-color="#c5dcf2"/></linearGradient>',
        '<rect x="138" y="104" width="24" height="18" rx="4" fill="#74c0fc" stroke="#1c5c8c" stroke-width="3"/>' +
        '<path d="M92 112 C 58 112 46 152 50 194 C 54 244 70 268 82 300 C 90 320 114 318 120 296 L 132 260 C 138 246 162 246 168 260 L 180 296 C 186 318 210 320 218 300 C 230 268 246 244 250 194 C 254 152 242 112 208 112 C 184 112 172 126 150 126 C 128 126 116 112 92 112 Z" fill="url(#cT)" stroke="#5b7a99" stroke-width="3"/>' +
        '<path d="M72 150 q4 -24 26 -26" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>' +
        '<path class="tw" d="M236 118l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" fill="#74c0fc"/>',
        150, 108, { ey: 158, my: 242, ink: '#1f3550', dx: 40 }, 182);
    }
  };

  C.kettlebell = {
    name: 'Kettlebell', home: 'gym', colors: ['#495057', '#ffd35a', '#ff6b6b', '#ffffff', '#212529'],
    svg: function () {
      return shell(SPARK + '<radialGradient id="cW" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#6c757d"/><stop offset=".6" stop-color="#343a40"/><stop offset="1" stop-color="#16181b"/></radialGradient>',
        '<path d="M92 178 C 58 44 242 44 208 178" fill="none" stroke="#0d0f12" stroke-width="36" stroke-linecap="round"/>' +
        '<path d="M92 178 C 58 44 242 44 208 178" fill="none" stroke="#5c636a" stroke-width="24" stroke-linecap="round"/>' +
        '<path d="M104 120 C 112 84 150 74 176 80" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".25"/>' +
        '<path d="M48 210 C 48 148 100 128 150 128 C 200 128 252 148 252 210 C 252 268 222 300 196 312 H 104 C 78 300 48 268 48 210 Z" fill="url(#cW)" stroke="#0d0f12" stroke-width="3"/>' +
        '<rect x="112" y="286" width="76" height="20" rx="6" fill="#ffd35a" stroke="#0d0f12" stroke-width="3"/>' +
        '<text x="150" y="301" text-anchor="middle" font-family="Arial Black,Impact,sans-serif" font-size="13" fill="#212529">16 KG</text>' +
        '<ellipse cx="96" cy="168" rx="26" ry="11" transform="rotate(-35 96 168)" fill="#fff" opacity=".16"/>',
        150, 64, { ey: 172, my: 258, ink: '#0d0f12', dx: 40 }, 196);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
