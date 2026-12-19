// sets/library.js — cosy library reading room: wall-to-wall bookshelves, tall warm window on the right,
// long wooden reading table with green banker's lamps, dark wood floor.
import { E, alpha, shade, rr, linGrad, radGrad, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, room, quad3, box3, boxCols, line3, window3, shadow3, path3, vgrad, sunPatch } from '../lib/p3.js';
import { INK } from '../lib/bean.js';
import { plant } from './living.js';

export const LIB = { w: 7.6, h: 3.6, d: 6.4 };
const BOOKS = ['#e0403a', '#3d7be0', '#ffd23f', '#3fbf5f', '#8a5ad6', '#ff9f43', '#22b8e0', '#ff6fa8', '#f2f0e8', '#2f6f5a'];
// bookshelf on the back wall between x0..x1
function shelfBack(g, c, x0, x1, y1, z, seed) {
  const r = rng(seed); box3(g, c, { x0, x1, y0: 0, y1, z0: z - 0.35, z1: z }, boxCols('#8a5230'));
  quad3(g, c, [[x0 + 0.06, 0.1, z - 0.36], [x1 - 0.06, 0.1, z - 0.36], [x1 - 0.06, y1 - 0.08, z - 0.36], [x0 + 0.06, y1 - 0.08, z - 0.36]], '#5a3018');
  for (let y = 0.14; y < y1 - 0.4; y += 0.46) { let x = x0 + 0.08;
    while (x < x1 - 0.14) { const w = 0.05 + r() * 0.06, h = 0.26 + r() * 0.12, lean = r() < 0.06; const col = BOOKS[Math.floor(r() * BOOKS.length)];
      quad3(g, c, [[x, y, z - 0.37], [x + w, y, z - 0.37], [x + w + (lean ? 0.06 : 0), y + h, z - 0.37], [x + (lean ? 0.06 : 0), y + h, z - 0.37]], col);
      line3(g, c, [x + w * 0.2, y + h * 0.75, z - 0.371], [x + w * 0.8, y + h * 0.75, z - 0.371], 2, alpha('#ffffff', 0.5)); x += w + 0.008 + (r() < 0.05 ? 0.12 : 0); }
    box3(g, c, { x0: x0 + 0.04, x1: x1 - 0.04, y0: y - 0.04, y1: y, z0: z - 0.4, z1: z - 0.05 }, boxCols('#a8683e')); }
}
function shelfSide(g, c, X, z0, z1, y1, seed, dir) {
  const r = rng(seed); box3(g, c, { x0: dir < 0 ? X : X - 0.35, x1: dir < 0 ? X + 0.35 : X, y0: 0, y1, z0, z1 }, boxCols('#8a5230'));
  const fx = dir < 0 ? X + 0.36 : X - 0.36;
  for (let y = 0.14; y < y1 - 0.4; y += 0.46) { let z = z0 + 0.06;
    while (z < z1 - 0.1) { const w = 0.05 + r() * 0.06, h = 0.26 + r() * 0.12; quad3(g, c, [[fx, y, z], [fx, y, z + w], [fx, y + h, z + w], [fx, y + h, z]], BOOKS[Math.floor(r() * BOOKS.length)]); z += w + 0.008; }
    line3(g, c, [fx, y, z0], [fx, y, z1], 4, '#a8683e'); }
}
export function bankerLamp(g, c, X, Y, Z, on = 1) {
  const [x, y, k] = P(c, X, Y, Z);
  g.fillStyle = '#c9a04a'; g.beginPath(); g.ellipse(x, y, 0.1 * k, 0.025 * k, 0, 0, 7); g.fill();
  g.strokeStyle = '#c9a04a'; g.lineWidth = Math.max(2, 0.018 * k); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 0.3 * k); g.stroke();
  g.fillStyle = '#1f8a5a'; g.beginPath(); g.moveTo(x - 0.17 * k, y - 0.26 * k); g.quadraticCurveTo(x, y - 0.42 * k, x + 0.17 * k, y - 0.26 * k); g.lineTo(x + 0.19 * k, y - 0.22 * k); g.lineTo(x - 0.19 * k, y - 0.22 * k); g.closePath(); g.fill();
  if (on) { glow(g, x, y - 0.1 * k, 0.55 * k, '#ffe29a', 0.45 * on); }
}
// long reading table; top at y = TOP
export const TOP = 0.5;
export function readingTable(g, c, x0, x1, z0, z1) {
  shadow3(g, c, (x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) * 0.55, 0.7, 0.3);
  for (const x of [x0 + 0.1, x1 - 0.16]) box3(g, c, { x0: x, x1: x + 0.06, y0: 0, y1: TOP - 0.04, z0: z0 + 0.08, z1: z0 + 0.14 }, boxCols('#6a3a1e'));
  box3(g, c, { x0, x1, y0: TOP - 0.08, y1: TOP, z0, z1 }, boxCols('#a8643a', 1.2));
  box3(g, c, { x0: x0 + 0.04, x1: x1 - 0.04, y0: TOP - 0.2, y1: TOP - 0.08, z0: z0 + 0.02, z1: z1 - 0.02 }, boxCols('#8a4e2c'));
}
export function libraryRoom(g, c, t, o = {}) {
  const W = LIB.w / 2, D = LIB.d, H = LIB.h;
  room(g, c, { w: LIB.w, h: H, d: D, back: '#7a4428', left: '#83492c', right: '#f2dcc0', floor: '#8a4a2a', ceil: '#f0e2cc', floorKind: 'planks', plank: 0.2, lineCol: 'rgba(40,15,5,.35)' });
  for (let i = -3; i < 3; i++) shelfBack(g, c, i * 1.25 + 0.02, i * 1.25 + 1.23, 3.1, D, 11 + i);
  // right wall: tall window with warm afternoon light
  window3(g, c, { wall: 'right', x: W, z0: 1.4, z1: 4.4, y0: 0.9, y1: 3.1, cols: 2, rows: 2, view: 'trees', sky: ['#5aa8f4', '#9fd0fa', '#ffe9c4'], frame: '#ffffff', fw: 0.07 }, t);
  sunPatch(g, c, { x: W, z0: 1.4, z1: 4.4, dir: -1, a: 0.2, reach: 1.0 });
  shelfSide(g, c, -W, c.z + 0.3, D - 0.4, 3.1, 31, -1);
  // warm ceiling lights
  for (const z of [1.5, 3.8]) { const [sx, sy, k] = P(c, 0, H, z), [, ly] = P(c, 0, H - 0.5, z); g.strokeStyle = '#3a2a22'; g.lineWidth = Math.max(1.5, 0.012 * k); g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, ly); g.stroke(); g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(sx, ly + 0.08 * k, 0.12 * k, 0, 7); g.fill(); glow(g, sx, ly + 0.08 * k, 1.1 * k, '#ffd98a', 0.4); }
  const items = [{ z: D - 0.5, draw: (g) => plant(g, c, W - 0.4, D - 0.6, 1.4) }, ...(o.items || [])].sort((a, b) => b.z - a.z);
  items.forEach(it => it.draw(g));
  FX.godRays(g, P(c, W, 3.0, 1.6)[0], P(c, W, 3.0, 1.6)[1], { angle: Math.PI - 0.6, spread: 0.55, len: E.H, color: '#fff1c8', a: 0.08, t, count: 6 });
  FX.dust(g, t, { count: 30, color: '#fff1d0', a: 0.4, size: 2.2, speed: 7, seed: 9 });
}
// a book in screen space: closed (cover with title) -> open (pages). open 0..1
export function book(g, x, y, w, o = {}) {
  const { open = 0, color = '#3d7be0', title = 'YAWNING', rot = 0 } = o; const h = w * 1.3;
  g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = 'round';
  const lw = Math.max(2, w * 0.025);
  if (open < 0.5) {
    const sx = 1 - open * 2; g.save(); g.scale(Math.max(0.02, sx), 1);
    rr(g, -w / 2, -h / 2, w, h, w * 0.06); g.fillStyle = color; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
    g.fillStyle = shade(color, -0.2); g.fillRect(-w / 2, -h / 2, w * 0.1, h);
    // cover art: a yawning face
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w * 0.05, -h * 0.08, w * 0.27, 0, 7); g.fill(); g.lineWidth = lw * 0.8; g.stroke();
    g.fillStyle = '#5a1424'; g.beginPath(); g.ellipse(w * 0.05, -h * 0.0, w * 0.09, w * 0.13, 0, 0, 7); g.fill();
    g.strokeStyle = INK; g.lineWidth = lw * 0.8; for (const sx2 of [-1, 1]) { g.beginPath(); g.moveTo(w * 0.05 + sx2 * w * 0.12, -h * 0.13); g.lineTo(w * 0.05 + sx2 * w * 0.05, -h * 0.11); g.stroke(); }
    g.fillStyle = '#ffd23f'; g.font = `700 ${w * 0.17}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = w * 0.035; g.strokeStyle = INK; g.strokeText(title, w * 0.05, h * 0.3); g.fillText(title, w * 0.05, h * 0.3);
    g.restore();
  } else {
    const k = (open - 0.5) * 2;
    for (const sd of [-1, 1]) { g.save(); g.scale(sd * (sd < 0 ? k : 1), 1); g.beginPath(); g.moveTo(0, -h / 2); g.quadraticCurveTo(w * 0.25, -h / 2 - w * 0.06, w * 0.5, -h / 2); g.lineTo(w * 0.5, h / 2); g.quadraticCurveTo(w * 0.25, h / 2 - w * 0.06, 0, h / 2); g.closePath(); g.fillStyle = color; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.moveTo(0, -h / 2 + w * 0.04); g.quadraticCurveTo(w * 0.24, -h / 2 - w * 0.02, w * 0.46, -h / 2 + w * 0.04); g.lineTo(w * 0.46, h / 2 - w * 0.04); g.quadraticCurveTo(w * 0.24, h / 2 - w * 0.1, 0, h / 2 - w * 0.04); g.closePath(); g.fillStyle = '#fffaf0'; g.fill();
      g.fillStyle = alpha('#9a8a70', 0.8); for (let i = 0; i < 7; i++) g.fillRect(w * 0.08, -h * 0.34 + i * h * 0.1, w * (i % 3 === 2 ? 0.22 : 0.32), Math.max(1.5, h * 0.018)); g.restore(); }
  }
  g.restore();
}
