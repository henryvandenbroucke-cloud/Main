// Thumbnail compositor: a rendered still of the BLUE flare (the go lamp glowing blue, Sam shocked) + title text in the
// video's own font (Fredoka 700). Renders on a canvas in headless Chromium.
// Usage (from /home/user/Main):
//   node bluelight-short/post/thumb.mjs <still.png> <out.png> [top|bottom]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const STUDIO = path.resolve(HERE, '../../aitrends-2d-studio');
const require = createRequire(path.join(STUDIO, 'package.json'));
const { chromium } = require('playwright');

const [still, out, place = 'top'] = process.argv.slice(2);  // place: 'top' or 'bottom' (title over the floor)
const b64 = (f) => fs.readFileSync(f).toString('base64');
const font = b64(path.join(STUDIO, 'node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2'));
const img = b64(still);

const exe = '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const browser = await chromium.launch(fs.existsSync(exe) ? { executablePath: exe } : {});
const page = await browser.newPage();
const png = await page.evaluate(async ({ font, img, place }) => {
  const bin = Uint8Array.from(atob(font), (c) => c.charCodeAt(0));
  const ff = new FontFace('Fredoka', bin.buffer, { weight: '700' });
  await ff.load(); document.fonts.add(ff);
  const im = new Image(); im.src = 'data:image/png;base64,' + img; await im.decode();
  // Output at the still's own size (2160x3840 is YouTube's recommended Shorts size); layout is in 1080-wide units.
  const W = im.width, H = im.height, k = W / 1080;

  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');

  // Background frame as rendered (the title sits over the sky).
  g.filter = 'saturate(1.12) contrast(1.06)';
  g.drawImage(im, 0, 0, W, H);
  g.filter = 'none';
  // Darken the top so white/yellow text pops off the focus lines.
  const bot = place === 'bottom';
  const y0 = bot ? H : 0, y1 = bot ? H - 700 * k : 640 * k;
  const top = g.createLinearGradient(0, y0, 0, y1);
  top.addColorStop(0, 'rgba(20,10,30,0.6)'); top.addColorStop(1, 'rgba(20,10,30,0)');
  g.fillStyle = top; g.fillRect(0, Math.min(y0, y1), W, Math.abs(y1 - y0));
  // Soft vignette.
  const vg = g.createRadialGradient(W / 2, H * 0.48, W * 0.45, W / 2, H * 0.48, H * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.35)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);

  // Outlined, slightly tilted title text, fitted to a max width.
  function word(str, cx, cy, size, fill, maxW, rot) {
    g.save(); g.translate(cx, cy); g.rotate(rot);
    g.font = `700 ${size}px Fredoka`;
    const w = g.measureText(str).width; if (w > maxW) { size *= maxW / w; g.font = `700 ${size}px Fredoka`; }
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    // drop shadow
    g.fillStyle = 'rgba(0,0,0,0.55)'; g.strokeStyle = 'rgba(0,0,0,0.55)'; g.lineWidth = size * 0.24;
    g.strokeText(str, size * 0.04, size * 0.07); g.fillText(str, size * 0.04, size * 0.07);
    // outline + fill
    g.strokeStyle = '#140a1e'; g.lineWidth = size * 0.2; g.strokeText(str, 0, 0);
    g.fillStyle = fill; g.fillText(str, 0, 0);
    g.restore();
  }
  // "GREEN?" crossed out with a red marker stroke, then "BLUE!" in the lamp's own aqua
  const gy = (bot ? 1460 : 140) * k, by = (bot ? 1660 : 315) * k;
  word('GREEN?', W / 2, gy, 165 * k, '#5fe06a', 800 * k, -0.035);
  g.save(); g.lineCap = 'round'; g.strokeStyle = '#140a1e'; g.lineWidth = 30 * k;
  g.beginPath(); g.moveTo(W / 2 - 340 * k, gy + 30 * k); g.lineTo(W / 2 + 340 * k, gy - 10 * k); g.stroke();
  g.strokeStyle = '#ff3b3b'; g.lineWidth = 16 * k; g.stroke(); g.restore();
  word('BLUE!', W / 2, by, 210 * k, '#2fe6f6', 900 * k, -0.035);
  return c.toDataURL('image/png');
}, { font, img, place });
fs.writeFileSync(out, Buffer.from(png.split(',')[1], 'base64'));
await browser.close();
console.log('wrote', out);
