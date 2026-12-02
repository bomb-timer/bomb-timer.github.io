// Writes static SVGs used for first paint and galleries:
//   assets/pre/char-<id>.svg   (calm face, empty display, no animation)
//   assets/pre/world-<id>.svg  (all layers flattened)
// Run from the repo root:  node src/prerender.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['assets/art-legacy.js', 'assets/art.js']) {
  const p = path.join(root, f);
  if (fs.existsSync(p)) new Function(fs.readFileSync(p, 'utf8'))();
}
const A = globalThis.BombArt;
if (!A) throw new Error('BombArt not found');
const out = path.join(root, 'assets/pre');
fs.mkdirSync(out, { recursive: true });

const HIDE = '<style>.x-n,.x-p,.x-np,.sparkpos{display:none}.readout,.readout-ghost{display:none}</style>';
const strip = s => s.replace(/ class="(tw|flk|drift-x|drift-s|drift-w|spin|spin-sec|tick60|swing|fall|steam|bob|sway|roll|flap|blink-led)[^"]*"/g, '');

let n = 0;
for (const id of A.CHAR_ORDER) {
  const c = A.CHARS[id];
  const vb = c.vb || '0 0 400 440';
  const [, , w, h] = vb.split(' ').map(Number);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${HIDE}${strip(c.svg())}</svg>\n`;
  fs.writeFileSync(path.join(out, `char-${id}.svg`), svg); n++;
}
for (const id of A.WORLD_ORDER) {
  const wd = A.WORLDS[id];
  const vb = wd.vb || '0 0 1600 900';
  const [, , w, h] = vb.split(' ').map(Number);
  const inner = wd.layers().map((l, i) => `<g>${strip(l.svg).replace(/id="([^"]+)"/g, `id="l${i}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#l${i}-$1)`)}</g>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax slice">${inner}</svg>\n`;
  fs.writeFileSync(path.join(out, `world-${id}.svg`), svg); n++;
}
console.log(`wrote ${n} files to assets/pre`);
