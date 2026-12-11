// node src/make-qr.mjs  ->  assets/qr/<tool>.svg
// Static QR codes for the "while the timer runs" card, so projector and TV audiences can open a Pass and Play tool on their phones.
// Uses qrcode-generator 1.4.4 (MIT, Kazuhiko Arase) from src/vendor at build time only; nothing extra ships to visitors.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const qrcode = require(path.join(ROOT, 'src/vendor/qrcode.js'));
const TOOLS = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/pnp-tools.json'), 'utf8'));
fs.mkdirSync(path.join(ROOT, 'assets/qr'), { recursive: true });
for (const [key, t] of Object.entries(TOOLS.tools)) {
  const url = 'https://passandplaygames.com' + t.path + '?utm_source=bomb-timer&utm_medium=qr';
  const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
  let svg = qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true, alt: 'QR code: ' + t.name, title: t.name + ' on Pass and Play Games' });
  if (!svg.includes('xmlns=')) svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  fs.writeFileSync(path.join(ROOT, 'assets/qr', key + '.svg'), svg);
  console.log(key, url.length + ' chars', svg.length + ' bytes');
}
