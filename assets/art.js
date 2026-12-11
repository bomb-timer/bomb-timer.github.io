/* Bomb Timer v3 art: one shared character rig, layered worlds.
   Characters: viewBox 0 0 400 440, feet baseline y=420.
   Worlds: viewBox 0 0 1600 900, floor from y=540; phone-safe column x 540-1060. */
(function (root) {
  'use strict';
  var INK = '#1D1A39', PAPER = '#F7F5FF';
  var L = root.BombArtLegacy || { CHARS: {}, WORLDS: {} };

  /* ---------------- shared rig parts ---------------- */
  function fuseD(x, y) {
    return 'M' + x + ' ' + y + ' C ' + (x + 5) + ' ' + (y - 42) + ', ' + (x + 40) + ' ' + (y - 57) + ', ' + (x + 62) + ' ' + (y - 46) +
      ' S ' + (x + 100) + ' ' + (y - 32) + ', ' + (x + 118) + ' ' + (y - 78);
  }
  function spark() {
    return '<g class="sparkpos"><g class="spark-b"><g class="spark"><circle r="30" fill="url(#gSpark)"/>' +
      '<path d="M0-17 4-4 17 0 4 4 0 17-4 4-17 0-4-4Z" fill="#FFF7CC" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/></g></g></g>';
  }
  var SPARK_DEF = '<radialGradient id="gSpark"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#FFD23F"/><stop offset="1" stop-color="#FF5A36" stop-opacity="0"/></radialGradient>';

  function arm(side, sx, sy, color, hand) {
    var d = side === 'l' ? -1 : 1, hx = sx + d * 26, hy = sy + 78;
    var path = 'M' + sx + ' ' + sy + ' Q ' + (sx + d * 30) + ' ' + (sy + 30) + ' ' + hx + ' ' + hy;
    return '<g class="c-arm c-arm-' + side + '" data-sx="' + sx + '" data-sy="' + sy + '">' +
      '<path d="' + path + '" fill="none" stroke="' + INK + '" stroke-width="22" stroke-linecap="round"/>' +
      '<path d="' + path + '" fill="none" stroke="' + color + '" stroke-width="11" stroke-linecap="round"/>' +
      '<circle cx="' + hx + '" cy="' + (hy + 6) + '" r="21" fill="' + hand + '" stroke="' + INK + '" stroke-width="5"/>' +
      '<ellipse cx="' + (hx - d * 16) + '" cy="' + (hy - 2) + '" rx="9" ry="7" fill="' + hand + '" stroke="' + INK + '" stroke-width="4"/></g>';
  }
  function foot(side, fx, fy, shoe, sole) {
    var d = side === 'l' ? -1 : 1;
    return '<g class="c-foot c-foot-' + side + '" data-fx="' + fx + '" data-fy="' + fy + '">' +
      '<path d="M' + (fx - d * 4) + ' ' + (fy - 34) + ' V ' + (fy - 8) + '" stroke="' + INK + '" stroke-width="18" stroke-linecap="round"/>' +
      '<path d="M' + (fx - 34 + d * 6) + ' ' + (fy + 14) + ' Q ' + (fx - 34 + d * 6) + ' ' + (fy - 18) + ' ' + (fx + d * 6) + ' ' + (fy - 18) +
      ' Q ' + (fx + 38 + d * 6) + ' ' + (fy - 18) + ' ' + (fx + 38 + d * 6) + ' ' + (fy + 14) + ' Z" fill="' + shoe + '" stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M' + (fx - 30 + d * 6) + ' ' + (fy + 6) + ' H ' + (fx + 34 + d * 6) + '" stroke="' + sole + '" stroke-width="6" stroke-linecap="round"/></g>';
  }
  function led(x, y, w, h) {
    var cx = x + w / 2, ty = y + h / 2 + 15;
    return '<g class="c-led"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="13" fill="#0B0A14" stroke="' + INK + '" stroke-width="6"/>' +
      '<rect x="' + (x + 7) + '" y="' + (y + 7) + '" width="' + (w - 14) + '" height="' + (h - 14) + '" rx="8" fill="none" stroke="#2A2646" stroke-width="2"/>' +
      '<text class="readout-ghost" x="' + cx + '" y="' + ty + '">88:88</text>' +
      '<text class="readout" x="' + cx + '" y="' + ty + '">0:30</text></g>';
  }
  function face(o) {
    var ey = o.ey, dx = o.dx || 50, cx = 200, Lx = cx - dx, Rx = cx + dx, rx = o.erx || 29, ry = o.ery || 33, my = o.my, k = INK;
    function eye(x) {
      return '<g class="c-eye"><ellipse cx="' + x + '" cy="' + ey + '" rx="' + rx + '" ry="' + ry + '" fill="#FFFFFF" stroke="' + k + '" stroke-width="5.5"/></g>';
    }
    return '<g class="c-face">' +
      '<g class="x-c"><ellipse cx="' + (Lx - 34) + '" cy="' + (my - 12) + '" rx="18" ry="10" fill="#FF8FA3" opacity=".75"/><ellipse cx="' + (Rx + 34) + '" cy="' + (my - 12) + '" rx="18" ry="10" fill="#FF8FA3" opacity=".75"/></g>' +
      '<g class="c-eyes">' + eye(Lx) + eye(Rx) +
      '<g class="c-pupils"><g class="x-cn"><circle cx="' + (Lx + 4) + '" cy="' + (ey + 5) + '" r="12.5" fill="' + k + '"/><circle cx="' + (Rx - 4) + '" cy="' + (ey + 5) + '" r="12.5" fill="' + k + '"/>' +
      '<circle cx="' + (Lx + 8) + '" cy="' + (ey) + '" r="4" fill="#fff"/><circle cx="' + (Rx) + '" cy="' + (ey) + '" r="4" fill="#fff"/></g>' +
      '<g class="x-p"><circle cx="' + Lx + '" cy="' + ey + '" r="6.5" fill="' + k + '"/><circle cx="' + Rx + '" cy="' + ey + '" r="6.5" fill="' + k + '"/></g></g></g>' +
      '<g class="x-n" fill="none" stroke="' + k + '" stroke-width="7" stroke-linecap="round"><path d="M' + (Lx - 24) + ' ' + (ey - ry - 2) + ' Q' + (Lx - 4) + ' ' + (ey - ry - 14) + ' ' + (Lx + 22) + ' ' + (ey - ry - 18) + '"/><path d="M' + (Rx + 24) + ' ' + (ey - ry - 2) + ' Q' + (Rx + 4) + ' ' + (ey - ry - 14) + ' ' + (Rx - 22) + ' ' + (ey - ry - 18) + '"/></g>' +
      '<g class="x-p" fill="none" stroke="' + k + '" stroke-width="7" stroke-linecap="round"><path d="M' + (Lx - 22) + ' ' + (ey - ry - 10) + ' L' + (Lx + 20) + ' ' + (ey - ry - 26) + '"/><path d="M' + (Rx + 22) + ' ' + (ey - ry - 10) + ' L' + (Rx - 20) + ' ' + (ey - ry - 26) + '"/></g>' +
      '<path class="x-c" d="M' + (cx - 34) + ' ' + (my - 6) + ' Q' + cx + ' ' + (my + 30) + ' ' + (cx + 34) + ' ' + (my - 6) + ' Q' + cx + ' ' + (my + 8) + ' ' + (cx - 34) + ' ' + (my - 6) + 'Z" fill="' + k + '" stroke="' + k + '" stroke-width="6" stroke-linejoin="round"/>' +
      '<path class="x-c" d="M' + (cx - 14) + ' ' + (my + 9) + ' Q' + cx + ' ' + (my + 2) + ' ' + (cx + 14) + ' ' + (my + 9) + ' Q' + cx + ' ' + (my + 16) + ' ' + (cx - 14) + ' ' + (my + 9) + 'Z" fill="#FF6F7D"/>' +
      '<path class="x-n" d="M' + (cx - 30) + ' ' + (my + 4) + ' q10 -10 20 0 t20 0 t20 0" fill="none" stroke="' + k + '" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g class="x-p"><ellipse cx="' + cx + '" cy="' + (my + 6) + '" rx="22" ry="26" fill="' + k + '"/><ellipse cx="' + cx + '" cy="' + (my + 18) + '" rx="13" ry="9" fill="#FF6F7D"/></g>' +
      '<path class="x-np sweat" d="M' + (Rx + 46) + ' ' + (ey - 44) + ' q-13 20 0 28 q13 -8 0 -28z" fill="#8FE3FF" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<path class="x-p sweat s2" d="M' + (Lx - 48) + ' ' + (ey - 26) + ' q-11 17 0 24 q11 -7 0 -24z" fill="#8FE3FF" stroke="' + k + '" stroke-width="4" stroke-linejoin="round"/>' +
      '</g>';
  }
  /* o: defs, body, cap, fuse:[x,y], arms:[[lx,ly],[rx,ry]], armColor, hand, feet:[[x,y],[x,y]], shoe, sole, led:[x,y,w,h], face:{...} */
  function rig(o) {
    var f = o.fuse;
    return '<defs>' + SPARK_DEF + (o.defs || '') + '</defs>' +
      '<ellipse class="c-shadow" cx="200" cy="426" rx="132" ry="13" fill="' + INK + '" opacity=".22"/>' +
      '<g class="c-root">' +
      '<g class="c-legs">' + foot('l', o.feet[0][0], o.feet[0][1], o.shoe, o.sole) + foot('r', o.feet[1][0], o.feet[1][1], o.shoe, o.sole) + '</g>' +
      '<g class="c-upper">' +
      '<g class="c-arms">' + arm('l', o.arms[0][0], o.arms[0][1], o.armColor, o.hand) + arm('r', o.arms[1][0], o.arms[1][1], o.armColor, o.hand) + '</g>' +
      '<g class="c-body">' + o.body + '</g>' +
      '<path class="fuse-ol" d="' + fuseD(f[0], f[1]) + '" fill="none" stroke="' + INK + '" stroke-width="16" stroke-linecap="round"/>' +
      '<path class="fuse" d="' + fuseD(f[0], f[1]) + '" fill="none" stroke="#F2C879" stroke-width="7" stroke-linecap="round"/>' +
      '<g class="c-cap">' + (o.cap || '') + '</g>' +
      led(o.led[0], o.led[1], o.led[2], o.led[3]) + face(o.face) + spark() +
      '</g></g>';
  }

  /* ---------------- characters ---------------- */
  var CHARS = {};
  Object.keys(L.CHARS).forEach(function (id) {
    var c = L.CHARS[id];
    CHARS[id] = { name: c.name, home: c.home, colors: c.colors, vb: '0 0 300 330', legacy: true, svg: c.svg, debris: ['rect', 'circle'] };
  });

  CHARS.classic = {
    name: 'Classic Bomb', home: 'night', vb: '0 0 400 440', boom: 1,
    colors: ['#FF5A36', '#FFD23F', '#F7F5FF', '#19B5A5', '#6C4AB6'], debris: ['rect', 'star', 'circle', 'strip'],
    svg: function () {
      return rig({
        defs: '<clipPath id="cbClip"><circle cx="200" cy="262" r="128"/></clipPath>',
        body: '<g clip-path="url(#cbClip)"><rect x="60" y="120" width="290" height="290" fill="#262A3B"/><circle cx="186" cy="246" r="124" fill="#3D4257"/></g>' +
          '<circle cx="200" cy="262" r="128" fill="none" stroke="' + INK + '" stroke-width="6.5"/>' +
          '<ellipse cx="132" cy="190" rx="38" ry="20" transform="rotate(-38 132 190)" fill="#5E6683"/>' +
          '<ellipse cx="118" cy="178" rx="11" ry="7" transform="rotate(-38 118 178)" fill="#F7F5FF"/>',
        cap: '<rect x="164" y="108" width="72" height="42" rx="9" fill="#A3AAC0" stroke="' + INK + '" stroke-width="6"/>' +
          '<rect x="167" y="121" width="66" height="9" fill="#7C8299"/>',
        fuse: [200, 110],
        arms: [[82, 262], [318, 262]], armColor: '#3D4257', hand: PAPER,
        feet: [[148, 404], [252, 404]], shoe: '#FF5A36', sole: PAPER,
        led: [124, 248, 152, 62],
        face: { ey: 200, my: 338 }
      });
    }
  };
  var CHAR_ORDER = ['classic', 'dynamite', 'potato', 'pumpkin', 'ornament', 'cherry', 'robo', 'beach', 'disco', 'dice', 'snowball', 'egg', 'clock', 'tooth', 'kettlebell'];

  /* ---------------- worlds ---------------- */
  var WORLDS = {};
  var LEG_SKY = { night: ['#2A0F14', '#0E0A12'], plain: ['#2B2F3A', '#1E2129'], space: ['#1B2150', '#05060F'], kitchen: ['#E3F6F2', '#E3F6F2'],
    haunted: ['#140B26', '#3B1F5C'], snowy: ['#0F2445', '#2C568C'], party: ['#1A1030', '#1A1030'], beach: ['#74C0FC', '#D0EBFF'], canyon: ['#FF9F43', '#FFE3B3'], classroom: ['#F4E7C9', '#F4E7C9'] };
  Object.keys(L.WORLDS).forEach(function (id) {
    var w = L.WORLDS[id];
    WORLDS[id] = { name: w.name, dark: w.dark, vb: '0 0 800 450', stand: 392, legacy: true, sky: LEG_SKY[id] || ['#222', '#111'], layers: function () { return [{ depth: 0, svg: w.svg() }]; } };
  });

  var O = ' stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"';
  WORLDS.classroom = {
    name: 'Classroom', dark: false, vb: '0 0 1600 900', stand: 610, sky: ['#CFEFEA', '#E9A96B'],
    layers: function () {
      var flags = '', cols = ['#FF5A36', '#FFD23F', '#19B5A5', '#6C4AB6', '#F7F5FF'];
      for (var i = 0; i < 20; i++) {
        var x = i * 84 - 10, y = 26 + Math.round(Math.sin(i / 3) * 10);
        flags += '<path d="M' + x + ' ' + y + ' l60 4 -26 56z" fill="' + cols[i % 5] + '"' + O + '/>';
      }
      var books = '', bc = ['#FF5A36', '#19B5A5', '#FFD23F', '#6C4AB6', '#F7F5FF', '#FF8FA3'], bx = 84;
      for (i = 0; i < 11; i++) { var w = 18 + (i * 7 % 13), h = 62 + (i * 11 % 26); books += '<rect x="' + bx + '" y="' + (468 - h) + '" width="' + w + '" height="' + h + '" rx="3" fill="' + bc[i % 6] + '" stroke="' + INK + '" stroke-width="4"/>'; bx += w + 4; }
      var planks = '';
      for (i = 0; i < 6; i++) planks += '<path d="M0 ' + (600 + i * 60) + ' H1600" stroke="#C97C3D" stroke-width="4"/>';
      for (i = 0; i < 14; i++) planks += '<path d="M' + ((i * 197 + (i % 2) * 90) % 1600) + ' ' + (540 + (i % 6) * 60) + ' v60" stroke="#C97C3D" stroke-width="4"/>';
      return [
        { depth: 0, svg: '<rect width="1600" height="900" fill="#CFEFEA"/>' +
          '<path d="M0 90 H1600" stroke="#B5E2DA" stroke-width="2"/>' +
          '<rect y="430" width="1600" height="110" fill="#19B5A5"/><rect y="424" width="1600" height="14" fill="#13998B"' + O + '/>' },
        { depth: 0.15, svg: flags +
          '<rect x="548" y="96" width="504" height="236" rx="12" fill="#A9B4C2"' + O + '/><rect x="566" y="112" width="468" height="204" rx="6" fill="#FFFFFF" stroke="' + INK + '" stroke-width="3"/>' +
          '<text x="600" y="176" font-family="Lilita One,Arial Rounded MT Bold,sans-serif" font-size="46" fill="#6C4AB6">Quiz at 2:00!</text>' +
          '<path d="M604 214 q30 -26 60 0 t60 0 t60 0" fill="none" stroke="#19B5A5" stroke-width="7" stroke-linecap="round"/>' +
          '<path d="M926 150 l14 28 31 4 -22 22 5 31 -28 -15 -28 15 5 -31 -22 -22 31 -4z" fill="#FFD23F" stroke="#FF5A36" stroke-width="5" stroke-linejoin="round"/>' +
          '<path d="M604 262 h150 M604 288 h96" stroke="' + INK + '" stroke-width="6" stroke-linecap="round" opacity=".55"/>' +
          '<rect x="548" y="330" width="504" height="16" rx="6" fill="#8793A3"' + O + '/><rect x="840" y="320" width="46" height="12" rx="4" fill="#FF5A36"' + O + '/>' +
          '<circle cx="380" cy="196" r="70" fill="#FFFFFF" stroke="' + INK + '" stroke-width="9"/><circle cx="380" cy="196" r="7" fill="' + INK + '"/>' +
          '<path d="M380 196 V146 M380 196 H414" stroke="' + INK + '" stroke-width="8" stroke-linecap="round"/>' +
          '<path class="tick60" d="M380 206 V138" stroke="#FF5A36" stroke-width="4" stroke-linecap="round" style="transform-origin:380px 196px"/>' +
          '<rect x="1160" y="96" width="250" height="250" rx="10" fill="#8EDCFF"' + O + '/>' +
          '<g class="drift-w"><ellipse cx="1230" cy="170" rx="44" ry="18" fill="#FFFFFF"/><ellipse cx="1256" cy="158" rx="26" ry="18" fill="#FFFFFF"/></g>' +
          '<path d="M1285 96 V346 M1160 221 H1410" stroke="#F7F5FF" stroke-width="12"/><rect x="1160" y="96" width="250" height="250" rx="10" fill="none"' + O + '/>' +
          '<rect x="1144" y="338" width="282" height="18" rx="6" fill="#F7F5FF"' + O + '/>' },
        { depth: 0.35, svg:
          '<rect x="66" y="356" width="300" height="236" rx="8" fill="#C46A2B"' + O + '/><rect x="80" y="370" width="272" height="98" fill="#8A4A1E"/><rect x="80" y="482" width="272" height="96" fill="#8A4A1E"/>' + books +
          '<g transform="translate(0 112)">' + books + '</g>' +
          '<rect x="1150" y="470" width="400" height="34" rx="8" fill="#C46A2B"' + O + '/><rect x="1174" y="504" width="26" height="110" fill="#8A4A1E"' + O + '/><rect x="1500" y="504" width="26" height="110" fill="#8A4A1E"' + O + '/>' +
          '<circle cx="1260" cy="420" r="38" fill="#19B5A5"' + O + '/><path d="M1232 404 q20 -14 30 6 t26 10 M1240 440 q14 -4 22 6" fill="none" stroke="#7BD88F" stroke-width="10" stroke-linecap="round"/>' +
          '<path d="M1260 458 v12 M1236 470 h48" stroke="' + INK + '" stroke-width="7" stroke-linecap="round"/>' +
          '<rect x="1400" y="414" width="60" height="58" rx="6" fill="#FF5A36"' + O + '/><path d="M1408 414 l8 -26 h28 l8 26" fill="#FFD23F"' + O + '/>' },
        { depth: 0, svg: '<rect y="540" width="1600" height="360" fill="#E9A96B"/>' + planks +
          '<path d="M0 540 H1600" stroke="' + INK + '" stroke-width="6"/>' +
          '<rect x="500" y="556" width="600" height="124" rx="62" fill="#6C4AB6"' + O + '/><rect x="524" y="572" width="552" height="92" rx="46" fill="none" stroke="#FFD23F" stroke-width="6" stroke-dasharray="18 14"/>' },
        { depth: 0.6, svg:
          '<path d="M-20 900 V700 q60 -40 110 0 q40 -70 90 -10 q60 -30 80 40 V900z" fill="#2F9E62"' + O + '/><rect x="40" y="760" width="150" height="140" rx="12" fill="#FF5A36"' + O + '/>' +
          '<path d="M1450 900 V700 q0 -50 60 -50 h40 q60 0 60 50 V900z" fill="#6C4AB6"' + O + '/><rect x="1478" y="732" width="100" height="70" rx="14" fill="#8E6FD6"' + O + '/><path d="M1490 662 q40 -46 82 0" fill="none" stroke="' + INK + '" stroke-width="8"/>' }
      ];
    }
  };
  if (root.BombWorlds) Object.keys(root.BombWorlds).forEach(function (id) { WORLDS[id] = root.BombWorlds[id]; });
  var WORLD_ORDER = ['night', 'classroom', 'space', 'kitchen', 'haunted', 'snowy', 'party', 'beach', 'canyon', 'plain', 'newyear', 'gameroom', 'gym', 'bathroom', 'lab'];

  root.BombArt = { CHARS: CHARS, CHAR_ORDER: CHAR_ORDER, WORLDS: WORLDS, WORLD_ORDER: WORLD_ORDER, INK: INK };
})(typeof window !== 'undefined' ? window : globalThis);
