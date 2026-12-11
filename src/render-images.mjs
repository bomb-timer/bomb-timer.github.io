// node src/render-images.mjs [icons|scenes|gallery|all] -- needs headless Edge on port 9333 started with --disable-gpu.
// Renders site images with headless Edge (port 9333): favicon PNG/ICO set, search thumbnails, OG image, WebP gallery thumbs.
// Every page is a real file:// HTML file in this folder (a data: page cannot load local files).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import os from 'node:os';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ART = fs.mkdtempSync(path.join(os.tmpdir(), 'bt-art-'));  // temp pages and gallery renders
const only = process.argv[2] || 'all';
const fileUrl = p => 'file:///' + p.replace(/\\/g, '/').split('/').map((s, i) => i === 0 ? s : encodeURIComponent(s)).join('/');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout ' + what)), ms))]);
const ver = await (await fetch('http://127.0.0.1:9333/json/version')).json();
const ws = new WebSocket(ver.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pend = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { const { res, rej } = pend.get(m.id); pend.delete(m.id); m.error ? rej(new Error(JSON.stringify(m.error))) : res(m.result); } });
const send = (method, params = {}, sessionId) => withTimeout(new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); }), 30000, method);
const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId: S } = await send('Target.attachToTarget', { targetId, flatten: true });
const cmd = (m, p) => send(m, p, S);
await cmd('Page.enable'); await cmd('Runtime.enable');

const FONTS = ['Lilita|lilita-one-400', 'Nunito|nunito-var', 'DSEG7|dseg7-classic-bold'].map(s => { const [n, f] = s.split('|'); return `@font-face{font-family:${n};src:url("${fileUrl(path.join(REPO, 'assets/fonts', f + '.woff2'))}") format("woff2")${n === 'Nunito' ? ';font-weight:200 1000' : ''}}`; }).join('\n');
let pageN = 0;
function page(body, w, h, css = '') {
  const f = path.join(ART, `tmp-${++pageN}.html`);
  fs.writeFileSync(f, `<!doctype html><html><head><meta charset="utf-8"><style>${FONTS}\nhtml,body{margin:0;padding:0;background:transparent;width:${w}px;height:${h}px;overflow:hidden}${css}</style></head><body>${body}
<script>Promise.all([document.fonts.load('40px DSEG7'),document.fonts.load('40px Lilita'),document.fonts.load('900 20px Nunito'),...Array.from(document.images).map(i=>i.decode().catch(()=>{}))]).then(()=>{document.title='ready'})</script></body></html>`);
  return fileUrl(f) + '?n=' + Date.now() + '-' + pageN;
}
/* A bomb as inline SVG with its LED digits showing (the prerendered files hide them for <img> use). */
let uid = 0;
function bomb(name, digits = '0:30') {
  let s = fs.readFileSync(path.join(REPO, 'assets/pre', `char-${name}.svg`), 'utf8');
  const p = `b${++uid}-`;
  s = s.replace(/id="([^"]+)"/g, `id="${p}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`).replace(/href="#([^"]+)"/g, `href="#${p}$1"`);
  const fs_ = name === 'classic' ? 38 : name === 'robo' ? 26 : 21;
  s = s.replace('.readout,.readout-ghost{display:none}', `.readout,.readout-ghost{font:400 ${fs_}px DSEG7,monospace;text-anchor:middle;fill:#3CFF8A}.readout-ghost{opacity:.12}`);
  s = s.replace(/<text class="readout"([^>]*)>[^<]*<\/text>/g, `<text class="readout"$1 style="font:400 ${fs_}px DSEG7,monospace;text-anchor:middle;fill:#3CFF8A">${digits}</text>`);
  return s.replace('<svg ', '<svg style="width:100%;height:100%;display:block;overflow:visible" ');
}

async function shoot(url, w, h, out, { format = 'png', quality, transparent = false } = {}) {
  await send('Target.activateTarget', { targetId });
  await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await cmd('Emulation.setDefaultBackgroundColorOverride', transparent ? { color: { r: 0, g: 0, b: 0, a: 0 } } : {});
  await cmd('Page.navigate', { url });
  let ok = false;
  for (let i = 0; i < 80 && !ok; i++) { await sleep(150); ok = (await cmd('Runtime.evaluate', { expression: "document.title==='ready'", returnByValue: true })).result.value; }
  if (!ok) console.error('not ready:', out);
  await sleep(200);
  const r = await cmd('Page.captureScreenshot', { format, quality, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } });
  const buf = Buffer.from(r.data, 'base64'); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, buf);
  return buf.length;
}
const favUrl = fileUrl(path.join(REPO, 'favicon.svg'));
const report = [];

if (only === 'all' || only === 'icons') {
  for (const [n, out] of [[48, path.join(ART, 'ico-48.png')], [180, path.join(REPO, 'apple-touch-icon.png')], [192, path.join(REPO, 'icons/icon-192.png')], [512, path.join(REPO, 'icons/icon-512.png')]])
    report.push([path.basename(out), n, await shoot(page(`<img src="${favUrl}" width="${n}" height="${n}" style="display:block">`, n, n), n, n, out, { transparent: true })]);
  report.push(['maskable-512.png', 512, await shoot(page(`<div style="width:512px;height:512px;background:#FFF1D2;display:grid;place-items:center"><img src="${favUrl}" width="380" height="380"></div>`, 512, 512), 512, 512, path.join(REPO, 'icons/maskable-512.png'))]);
  const png = fs.readFileSync(path.join(ART, 'ico-48.png'));
  const h = Buffer.alloc(22); h.writeUInt16LE(0, 0); h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4); h.writeUInt8(48, 6); h.writeUInt8(48, 7);
  h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12); h.writeUInt32LE(png.length, 14); h.writeUInt32LE(22, 18);
  fs.writeFileSync(path.join(REPO, 'favicon.ico'), Buffer.concat([h, png])); report.push(['favicon.ico', 48, png.length + 22]);
}

const SCENE_CSS = `
.frame{position:relative;overflow:hidden;background:#FFB428}
.rays{position:absolute;inset:-50%;background:repeating-conic-gradient(from 0deg at 50% 50%,#FFD54A 0deg 9deg,#FFB62E 9deg 18deg)}
.glow{position:absolute;inset:0;background:radial-gradient(circle at var(--gx,50%) 50%,rgba(255,250,225,.95) 0,rgba(255,240,190,.55) 26%,rgba(255,170,40,0) 55%),radial-gradient(circle at 50% 50%,transparent 58%,rgba(220,70,20,.55) 100%)}
.c{position:absolute;aspect-ratio:400/440;filter:drop-shadow(0 10px 0 rgba(29,26,57,.35)) drop-shadow(0 18px 26px rgba(29,26,57,.35))}
.ttl{position:absolute;font-family:Lilita;color:#fff;letter-spacing:.01em;line-height:.95;text-shadow:0 6px 0 #1D1A39,5px 5px 0 #1D1A39,-5px 5px 0 #1D1A39,5px -5px 0 #1D1A39,-5px -5px 0 #1D1A39,6px 0 0 #1D1A39,-6px 0 0 #1D1A39,0 -6px 0 #1D1A39,0 14px 0 rgba(29,26,57,.35)}
.sub{position:absolute;font-family:Nunito;font-weight:900;color:#1D1A39;background:#fff;border:5px solid #1D1A39;border-bottom-width:11px;border-radius:999px;white-space:nowrap}
.boom{position:absolute;font-family:Lilita;color:#FFD23F;transform:rotate(-12deg);text-shadow:0 5px 0 #1D1A39,4px 4px 0 #1D1A39,-4px 4px 0 #1D1A39,4px -4px 0 #1D1A39,-4px -4px 0 #1D1A39}
.burst{position:absolute;background:#FF4D2E;clip-path:polygon(50% 0,61% 22%,85% 8%,78% 34%,100% 40%,80% 55%,96% 78%,70% 72%,64% 100%,50% 78%,36% 100%,30% 72%,4% 78%,20% 55%,0 40%,22% 34%,15% 8%,39% 22%)}`;
const C = (name, x, y, h, rot = 0, z = 1, digits) => `<div class="c" style="left:${x}px;top:${y}px;height:${h}px;transform:rotate(${rot}deg);z-index:${z}">${bomb(name, digits)}</div>`;
function scene(kind, W, H) {
  let s = `<div class="frame" style="width:${W}px;height:${H}px;${kind === 'wide' ? '--gx:72%' : ''}"><div class="rays"></div><div class="glow"></div>`;
  if (kind === 'square') {
    const ring = [['ornament', 70, 70, 300, -10, 1, '1:00'], ['robo', 830, 60, 300, 9, 1, '2:00'], ['pumpkin', 30, 470, 290, -6, 1, '5:00'], ['cherry', 880, 470, 290, 7, 1, '0:10'],
                  ['dynamite', 90, 860, 290, 8, 1, '3:00'], ['beach', 470, 900, 270, 0, 1, '0:45'], ['potato', 820, 860, 290, -8, 1, '0:15']];
    s += ring.map(r => C(...r)).join('') + C('classic', 330, 230, 660, 0, 3, '0:30');
  } else {
    const big = H * 0.86, sm = H * 0.40;
    s += `<div class="burst" style="left:${W*0.035}px;top:${H*0.06}px;width:${H*0.3}px;height:${H*0.3}px"></div><div class="boom" style="left:${W*0.052}px;top:${H*0.155}px;font-size:${H*0.075}px">BOOM!</div>`;
    s += `<div class="ttl" style="left:${W*0.05}px;top:${H*0.36}px;font-size:${H*0.2}px">Bomb<br>Timer</div>`;
    s += `<div class="sub" style="left:${W*0.05}px;top:${H*0.8}px;font-size:${H*0.046}px;padding:${H*0.016}px ${H*0.036}px">Free online countdown · 15 bombs</div>`;
    s += C('ornament', W*0.425, H*0.03, sm, -10, 1, '1:00') + C('robo', W*0.83, H*0.02, sm, 9, 1, '2:00') + C('cherry', W*0.84, H*0.55, sm*0.95, 7, 4, '0:10') + C('pumpkin', W*0.475, H*0.57, sm*0.9, -6, 1, '5:00');
    s += C('classic', W*0.53, H*0.09, big, 0, 3, '0:30');
  }
  return s + '</div>';
}
if (only === 'all' || only === 'scenes') {
  for (const [k, w, h, out, fmt, q] of [
    ['square', 1200, 1200, path.join(REPO, 'assets/img/bomb-timer-1x1.webp'), 'webp', 86],
    ['wide', 1200, 900, path.join(REPO, 'assets/img/bomb-timer-4x3.webp'), 'webp', 86],
    ['wide', 1200, 675, path.join(REPO, 'assets/img/bomb-timer-16x9.webp'), 'webp', 86],
    ['wide', 1200, 630, path.join(REPO, 'og.jpg'), 'jpeg', 86],
  ]) report.push([path.basename(out), `${w}x${h}`, await shoot(page(scene(k, w, h), w, h, SCENE_CSS), w, h, out, { format: fmt, quality: q })]);
}
const cmp = [];
if (only === 'all' || only === 'gallery') {
  // Gallery thumbnails: bombs with digits showing, worlds as-is. Keep WebP only where it beats gzipped SVG.
  for (const f of fs.readdirSync(path.join(REPO, 'assets/pre')).filter(f => f.startsWith('char-') && f.endsWith('.svg'))) {
    const isChar = f.startsWith('char-'); const w = isChar ? 320 : 640, h = isChar ? 352 : 360;
    const src = path.join(REPO, 'assets/pre', f), out = path.join(REPO, 'assets/pre', f.replace('.svg', '.webp'));
    const body = isChar ? `<div style="width:${w}px;height:${h}px">${bomb(f.slice(5, -4))}</div>` : `<img src="${fileUrl(src)}" width="${w}" height="${h}" style="display:block">`;
    const bytes = await shoot(page(body, w, h), w, h, out, { format: 'webp', quality: 82, transparent: isChar });
    cmp.push([f, zlib.gzipSync(fs.readFileSync(src)).length, bytes]);
  }
}
console.log(JSON.stringify({ report, cmp }));
for (const f of fs.readdirSync(ART).filter(f => f.startsWith('tmp-'))) fs.unlinkSync(path.join(ART, f));
await send('Target.closeTarget', { targetId }).catch(() => {});
ws.close(); process.exit(0);
