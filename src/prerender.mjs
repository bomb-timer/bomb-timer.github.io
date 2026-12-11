// Writes static SVGs used for first paint and galleries:
//   assets/pre/char-<id>.svg   (calm face, empty display, no animation)
//   assets/pre/world-<id>.svg  (all layers flattened)
// Run from the repo root:  node src/prerender.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
for (const f of ['assets/art-legacy.js', 'assets/art-themes.js', 'assets/worlds.js', 'assets/worlds-themes.js', 'assets/art.js']) {
  const p = path.join(root, f);
  if (fs.existsSync(p)) new Function(fs.readFileSync(p, 'utf8'))();
}
const A = globalThis.BombArt;
if (!A) throw new Error('BombArt not found');
const out = path.join(root, 'assets/pre');
fs.mkdirSync(out, { recursive: true });

const HIDE = '<style>.x-n,.x-p,.x-np,.sparkpos{display:none}.readout,.readout-ghost{display:none}</style>';
const strip = s => s.replace(/ class="(tw|flk|drift-x|drift-s|drift-w|spin|spin-sec|tick60|swing|fall|steam|bob|sway|roll|flap|blink-led)[^"]*"/g, '');

let k = 0;
const inlineProps = svg => svg.replace(/<image href="\/assets\/props\/([a-z0-9-]+)\.svg" x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"[^>]*\/>/g, (m, name, x, y, w, h) => {
  const src = fs.readFileSync(path.join(root, 'assets/props', name + '.svg'), 'utf8');
  const inner = src.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  k++;
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 32 32">${inner.replace(/id="([^"]+)"/g, `id="p${k}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#p${k}-$1)`)}</svg>`;
});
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
  const inner = wd.layers().map((l, i) => `<g>${inlineProps(strip(l.svg)).replace(/id="([^"]+)"/g, `id="l${i}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#l${i}-$1)`)}</g>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax slice">${inner}</svg>\n`;
  fs.writeFileSync(path.join(out, `world-${id}.svg`), svg); n++;
}
console.log(`wrote ${n} files to assets/pre`);
