// sets/shop.js — the Georgian hat shop at night: green striped wallpaper, wood wainscot, shelves of hats either side of an
// arched window onto the rainy street, a brass lantern, a wooden counter in front. Warm candlelight, rain outside.
// World: X right, Y up, Z into the screen (metres). Back wall at Z = BACK. Counter front face at Z = CZ0.
import { E, clamp, lerp, ease, alpha, shade, mix, rr, linGrad, radGrad, glow, rng, FONTS } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, quad3, line3, box3, boxCols, path3 } from '../lib/p3.js';
import { INK } from '../lib/bean.js';
import { anyHat, licence, crossedWord } from '../lib/hat.js';
import { outlinedText } from '../lib/ui.js';
import { candle } from '../lib/ui2.js';

export const BACK = 6, RW = 4.6, RH = 4.6, CZ0 = 1.2, CZ1 = 1.9, CH = 0.95;
export const WIN = { x0: -1.0, x1: 1.0, y0: 1.25, y1: 3.45 };
export const SHELF_Y = [1.25, 2.1, 2.95];
const KINDS = [
  ['top', 'tricorn', 'top'], ['bonnet', 'top', 'cap'], ['top', 'night', 'top'],
  ['tricorn', 'top', 'bonnet'], ['top', 'cap', 'top'], ['bonnet', 'top', 'tricorn'],
];
const COLS = { top: ['#1e1a24', '#3a2a4a', '#5a3a2a', '#2a3a5a', '#1e1a24', '#6a2a3a'], tricorn: ['#2a2238', '#3a2a1a'], bonnet: ['#f2c8d8', '#f6e2a8', '#cfe2f6'], cap: ['#8a7a5a', '#5a6a7a'], night: ['#f4f1ec'] };
// 18 hat slots: side -1 (left) / 1 (right), row 0..2 (bottom..top), i 0..2
export function shelfSlots() {
  const out = []; let n = 0;
  for (const side of [-1, 1]) for (let row = 0; row < 3; row++) for (let i = 0; i < 3; i++) {
    const kind = KINDS[(side < 0 ? 0 : 3) + row][i], X = side * (1.95 + i * 0.85), Y = SHELF_Y[row] + 0.04;
    out.push({ side, row, i, X, Y, Z: BACK - 0.28, kind, col: COLS[kind][n++ % COLS[kind].length] });
  }
  return out;
}
export const SLOTS = shelfSlots();
const HS = 0.4 / 132;   // hat units -> metres

function wallpaper(g, c) {
  quad3(g, c, [[-RW, 0, BACK], [RW, 0, BACK], [RW, RH, BACK], [-RW, RH, BACK]], '#2f5a4a');
  for (let x = -RW; x < RW; x += 0.3) quad3(g, c, [[x, 1.0, BACK - 0.001], [x + 0.12, 1.0, BACK - 0.001], [x + 0.12, RH, BACK - 0.001], [x, RH, BACK - 0.001]], alpha('#4a7a62', 0.55));
  // little gold fleur dots between stripes
  { const r = rng(3); for (let x = -RW + 0.21; x < RW; x += 0.3) for (let y = 1.3; y < RH; y += 0.45) { const [sx, sy, k] = P(c, x, y + (Math.round(x * 10) % 2) * 0.22, BACK - 0.002); g.fillStyle = alpha('#e8c062', 0.35); g.beginPath(); g.arc(sx, sy, 0.022 * k, 0, 7); g.fill(); } }
  // wainscot + dado rail
  quad3(g, c, [[-RW, 0, BACK - 0.01], [RW, 0, BACK - 0.01], [RW, 1.0, BACK - 0.01], [-RW, 1.0, BACK - 0.01]], '#6a3f22');
  for (let x = -RW + 0.15; x < RW - 0.3; x += 0.9) { quad3(g, c, [[x, 0.15, BACK - 0.012], [x + 0.7, 0.15, BACK - 0.012], [x + 0.7, 0.85, BACK - 0.012], [x, 0.85, BACK - 0.012]], '#7a4a2a'); }
  box3(g, c, { x0: -RW, x1: RW, y0: 0.98, y1: 1.06, z0: BACK - 0.06, z1: BACK }, boxCols('#8a5a32'));
  // cornice
  box3(g, c, { x0: -RW, x1: RW, y0: RH - 0.22, y1: RH, z0: BACK - 0.12, z1: BACK }, boxCols('#e8dcc0'));
}
function rainyWindow(g, c, t) {
  const { x0, x1, y0, y1 } = WIN, ya = y1 - (x1 - x0) / 2, Z = BACK - 0.02;
  // window shape: rectangle + semicircular head
  const shape = () => { g.beginPath(); const a = P(c, x0, y0, Z), b = P(c, x1, ya, Z), m = P(c, 0, ya, Z), rad = (b[0] - a[0]) / 2; g.moveTo(a[0], a[1]); g.lineTo(a[0], b[1]); g.arc(m[0], m[1], rad, Math.PI, 0); g.lineTo(b[0], a[1]); g.closePath(); };
  const a = P(c, x0, y0, Z), b = P(c, x1, y1, Z), k = a[2], W = b[0] - a[0], H = a[1] - b[1];
  // stone surround
  g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.scale(1.16, 1.08); g.translate(-(a[0] + b[0]) / 2, -(a[1] + b[1]) / 2); shape(); g.fillStyle = '#d8ccb0'; g.fill(); g.strokeStyle = alpha(INK, 0.5); g.lineWidth = 0.02 * k; g.stroke(); g.restore();
  g.save(); shape(); g.clip();
  g.fillStyle = linGrad(g, 0, b[1], 0, a[1], ['#0e1430', '#1e2a58', '#36407a']); g.fillRect(a[0], b[1], W, H);
  // houses across the street with lit windows
  const st = a[1] - H * 0.12;
  g.fillStyle = '#141a34'; g.fillRect(a[0], st - H * 0.55, W, H * 0.6);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const lit = (i * 7 + j * 3) % 5 < 2; g.fillStyle = lit ? '#ffc86a' : '#232a4e'; g.fillRect(a[0] + W * (0.06 + i * 0.24), st - H * (0.5 - j * 0.15), W * 0.12, H * 0.09); }
  // street lamp glow + wet cobbles
  glow(g, a[0] + W * 0.8, st - H * 0.32, W * 0.5, '#ffcf7a', 0.4); g.fillStyle = '#ffe2a0'; g.fillRect(a[0] + W * 0.78, st - H * 0.36, W * 0.04, H * 0.07);
  g.fillStyle = '#2a2a44'; g.fillRect(a[0], st, W, H * 0.2); g.fillStyle = alpha('#ffcf7a', 0.25); g.fillRect(a[0] + W * 0.72, st + H * 0.02, W * 0.16, H * 0.1);
  FX.rain(g, t, { area: [a[0] - 40, b[1] - 40, W + 80, H + 80], count: 90, len: 0.12 * k, a: 0.45, w: Math.max(1, 0.008 * k), speed: 3.2 * k, color: '#b8c8ff' });
  // glass sheen + drips
  g.fillStyle = alpha('#ffffff', 0.07); g.beginPath(); g.moveTo(a[0] + W * 0.1, a[1]); g.lineTo(a[0] + W * 0.5, b[1]); g.lineTo(a[0] + W * 0.68, b[1]); g.lineTo(a[0] + W * 0.28, a[1]); g.closePath(); g.fill();
  { const r = rng(9); for (let i = 0; i < 9; i++) { const dx = a[0] + r() * W, dy = b[1] + ((r() * H + t * (20 + r() * 40) * k * 0.01) % H); g.fillStyle = alpha('#dfe8ff', 0.5); g.beginPath(); g.ellipse(dx, dy, 0.012 * k, 0.02 * k, 0, 0, 7); g.fill(); } }
  g.restore();
  // glazing bars
  g.strokeStyle = '#f2ead8'; g.lineWidth = Math.max(2, 0.04 * k); shape(); g.stroke();
  g.lineWidth = Math.max(1.5, 0.025 * k); g.beginPath(); for (const u of [1 / 3, 2 / 3]) { const p = P(c, lerp(x0, x1, u), y0, Z), q = P(c, lerp(x0, x1, u), y1, Z); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1] + (u === 0.5 ? 0 : H * 0.05)); }
  for (const v of [0.33, 0.66]) { const p = P(c, x0, lerp(y0, ya, v), Z), q = P(c, x1, lerp(y0, ya, v), Z); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } g.stroke();
  // sill
  box3(g, c, { x0: x0 - 0.15, x1: x1 + 0.15, y0: y0 - 0.1, y1: y0, z0: BACK - 0.2, z1: BACK }, boxCols('#d8ccb0'));
}
function shelves(g, c) {
  for (const side of [-1, 1]) {
    const xa = side < 0 ? -RW + 0.05 : 1.45, xb = side < 0 ? -1.45 : RW - 0.05;
    quad3(g, c, [[xa, SHELF_Y[0] - 0.1, BACK - 0.005], [xb, SHELF_Y[0] - 0.1, BACK - 0.005], [xb, 3.7, BACK - 0.005], [xa, 3.7, BACK - 0.005]], alpha('#1a0e08', 0.25));
    for (const y of [...SHELF_Y, 3.7]) box3(g, c, { x0: xa, x1: xb, y0: y - 0.07, y1: y, z0: BACK - 0.5, z1: BACK }, boxCols('#8a5530'));
    for (const x of [xa, xb]) box3(g, c, { x0: x - 0.05, x1: x + 0.05, y0: SHELF_Y[0] - 0.1, y1: 3.75, z0: BACK - 0.5, z1: BACK }, boxCols('#7a4a28'));
  }
}
// signboard on top of the right shelf: "HATS" (peel 0..1 rips it off, falling)
function hatsBoard(g, c, peel, t) {
  if (peel >= 1) return;
  const X = 2.35, Y = 3.98, Z = BACK - 0.3, [x, y, k] = P(c, X, Y, Z);
  g.save(); g.translate(x, y + ease.in(peel) * 900); g.rotate(peel * 0.9); g.globalAlpha *= 1 - peel * 0.3;
  const w = 1.55 * k, h = 0.42 * k; g.fillStyle = alpha('#000', 0.3); rr(g, -w / 2 + 6, -h / 2 + 8, w, h, h * 0.15); g.fill();
  g.fillStyle = '#2e5a46'; rr(g, -w / 2, -h / 2, w, h, h * 0.15); g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(3, 0.02 * k); g.stroke();
  g.strokeStyle = '#e8c062'; g.lineWidth = Math.max(2, 0.012 * k); rr(g, -w / 2 + h * 0.1, -h / 2 + h * 0.1, w - h * 0.2, h * 0.8, h * 0.1); g.stroke();
  g.fillStyle = '#f2c95a'; g.font = `700 ${h * 0.62}px "${FONTS.serif}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HATS', 0, h * 0.04);
  g.restore();
}
function lantern(g, c, t) {
  const X = 0, Y = 4.05, Z = 3.2; line3(g, c, [X, RH, Z], [X, Y + 0.25, Z], 0.02, '#2a2018', true);
  const [x, y, k] = P(c, X, Y, Z); glow(g, x, y, 2.6 * k, '#ffc060', 0.33 + 0.03 * Math.sin(t * 7)); glow(g, x, y, 0.6 * k, '#fff0c0', 0.5);
  g.fillStyle = '#b8862e'; g.beginPath(); g.moveTo(x - 0.16 * k, y - 0.2 * k); g.lineTo(x + 0.16 * k, y - 0.2 * k); g.lineTo(x + 0.12 * k, y + 0.2 * k); g.lineTo(x - 0.12 * k, y + 0.2 * k); g.closePath(); g.fill();
  g.fillStyle = '#ffe6a8'; g.fillRect(x - 0.09 * k, y - 0.15 * k, 0.18 * k, 0.3 * k); g.strokeStyle = '#6a4a1e'; g.lineWidth = Math.max(1.5, 0.015 * k); g.strokeRect(x - 0.09 * k, y - 0.15 * k, 0.18 * k, 0.3 * k);
  g.fillStyle = '#8a6420'; g.beginPath(); g.moveTo(x - 0.2 * k, y - 0.2 * k); g.lineTo(x, y - 0.36 * k); g.lineTo(x + 0.2 * k, y - 0.2 * k); g.closePath(); g.fill();
}
function counter(g, c, t, o) {
  const x0 = -2.7, x1 = 2.7;
  box3(g, c, { x0, x1, y0: 0, y1: CH - 0.06, z0: CZ0 + 0.06, z1: CZ1 }, boxCols('#6a3a1e'));
  box3(g, c, { x0: x0 - 0.08, x1: x1 + 0.08, y0: CH - 0.06, y1: CH, z0: CZ0, z1: CZ1 + 0.05 }, boxCols('#9a6236', 0.7));
  // front panels
  for (let x = x0 + 0.15; x < x1 - 0.4; x += 0.9) quad3(g, c, [[x, 0.15, CZ0 + 0.055], [x + 0.7, 0.15, CZ0 + 0.055], [x + 0.7, CH - 0.2, CZ0 + 0.055], [x, CH - 0.2, CZ0 + 0.055]], '#7a4626');
  // candle-light gradient on the counter front
  { const a = P(c, x0, CH, CZ0), b = P(c, x1, 0, CZ0); g.fillStyle = linGrad(g, 0, a[1], 0, b[1], [alpha('#ffb860', 0.18), alpha('#1a0a06', 0.35)]); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
  if (o.counterProps !== false) {
    const [cx, cy, k] = P(c, -2.1, CH, CZ0 + 0.3); candle(g, cx, cy, 0.22 * k, 1, t, 1); candle(g, cx + 0.14 * k, cy, 0.16 * k, 1, t, 2);
    // hat stand with a hat
    const [sx, sy, sk] = P(c, 2.15, CH, CZ0 + 0.35); g.strokeStyle = '#3a2418'; g.lineWidth = 0.05 * sk; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, sy - 0.4 * sk); g.stroke(); g.fillStyle = '#3a2418'; g.beginPath(); g.ellipse(sx, sy, 0.15 * sk, 0.04 * sk, 0, 0, 7); g.fill();
    anyHat(g, 'top', sx, sy - 0.38 * sk, sk * HS * 1.1, { col: '#4a2a3a', band: '#e8c062', gold: 1 });
  }
}
// main entry. o: { items:[{z, draw}], signPeel, signHats (bool), licenceK, labels(g, slotList, c), hatsK (slot -> visible 0..1), dim, counter }
export function hatShop(g, c, t, o = {}) {
  g.fillStyle = '#140c0a'; g.fillRect(-50, -50, E.W + 100, E.H + 100);
  // ceiling + side walls + floor
  quad3(g, c, [[-RW, RH, c.z + 0.1], [RW, RH, c.z + 0.1], [RW, RH, BACK], [-RW, RH, BACK]], '#2a1a12');
  for (let z = BACK - 0.6; z > c.z + 0.3; z -= 1.2) box3(g, c, { x0: -RW, x1: RW, y0: RH - 0.2, y1: RH, z0: z - 0.12, z1: z + 0.12 }, boxCols('#3a2416'));
  for (const sx of [-1, 1]) { quad3(g, c, [[sx * RW, 0, c.z + 0.1], [sx * RW, 0, BACK], [sx * RW, RH, BACK], [sx * RW, RH, c.z + 0.1]], sx < 0 ? '#264a3c' : '#22443a');
    quad3(g, c, [[sx * RW, 0, c.z + 0.1], [sx * RW, 0, BACK], [sx * RW, 1.0, BACK], [sx * RW, 1.0, c.z + 0.1]], '#5a341c'); }
  quad3(g, c, [[-RW, 0, c.z + 0.1], [RW, 0, c.z + 0.1], [RW, 0, BACK], [-RW, 0, BACK]], '#7a4a2a');
  for (let x = -RW; x <= RW; x += 0.24) line3(g, c, [x, 0, c.z + 0.2], [x, 0, BACK], 1.5, 'rgba(40,18,8,.35)');
  wallpaper(g, c); rainyWindow(g, c, t); shelves(g, c);
  // hats on shelves
  SLOTS.forEach((s, idx) => { const v = o.hatsK ? o.hatsK(s, idx) : 1; if (v <= 0) return; const [x, y, k] = P(c, s.X, s.Y, s.Z);
    g.save(); g.globalAlpha *= clamp(v); anyHat(g, s.kind, x, y, k * HS * (s.kind === 'top' ? 1 : 0.95), { col: s.col, band: idx % 3 ? '#8a2a3a' : '#2a5a8a', t: t + idx }); g.restore(); });
  if (o.labels) o.labels(g, c);
  if (o.signHats !== false) hatsBoard(g, c, o.signPeel || 0, t);
  // licence frame on the upper-left wall
  if (o.licenceK != null ? o.licenceK > 0 : true) { const k0 = o.licenceK ?? 1, drop = ease.outBack(clamp(k0 * 1.3)); const [x, y, k] = P(c, -2.35, lerp(5.2, 4.1, drop), BACK - 0.03); licence(g, x, y, 0.62 * k, { seal: o.sealK ?? 1, rot: (1 - drop) * 0.3 + 0.02 }); }
  lantern(g, c, t);
  // people / props behind and in front of the counter
  const items = [...(o.items || [])].sort((a, b) => b.z - a.z);
  items.filter(it => it.z > CZ0).forEach(it => it.draw(g));
  if (o.counter !== false) counter(g, c, t, o);
  items.filter(it => it.z <= CZ0).forEach(it => it.draw(g));
  // warm grade + candle dust + vignette
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.45, E.H * 0.2, E.H * 0.85, [alpha('#ffb060', 0.06), alpha('#140806', 0.45)]); g.fillRect(0, 0, E.W, E.H);
  FX.dust(g, t, { count: 22, color: '#ffe0a8', a: 0.25, size: 2, speed: 6, seed: 41 });
  if (o.dim) { g.fillStyle = alpha('#0a0608', o.dim); g.fillRect(0, 0, E.W, E.H); }
}
export const shopCam = (o = {}) => ({ x: 0, y: 2.0, z: -2.3, f: 1450, cx: E.W / 2, cy: E.H * 0.43, ...o });
