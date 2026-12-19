// sets/living.js — bright family living room: big sunny window on the left wall, teal sofa against the back wall,
// bookshelf + floor lamp on the right, wooden floor, rug. Draw props and characters through `items` so depth sorts.
import { E, alpha, shade, mix, rr, linGrad, radGrad, glow, text, FONTS } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, cam3, room, quad3, box3, boxCols, line3, window3, sunPatch, shadow3, path3, vgrad } from '../lib/p3.js';

export const LR = { w: 7.2, h: 3.0, d: 5.6, sofaZ: 4.55, seat: 0.45 };
const SOFA = '#2fa6b8', WALL = '#f7e4c6', WALL2 = '#f2d2a6', FLOOR = '#c9874f';

export function sofa(g, c, x0 = -1.6, x1 = 1.6, z0 = 4.15, col = SOFA) {
  const z1 = z0 + 0.95, cs = boxCols(col);
  shadow3(g, c, (x0 + x1) / 2, z0 + 0.4, (x1 - x0) * 0.6, 0.6, 0.25);
  box3(g, c, { x0, x1, y0: 0.45, y1: 1.0, z0: z1 - 0.28, z1 }, cs);                    // backrest
  for (const [a, b] of [[x0 + 0.06, (x0 + x1) / 2 - 0.03], [(x0 + x1) / 2 + 0.03, x1 - 0.06]]) box3(g, c, { x0: a, x1: b, y0: 0.62, y1: 0.98, z0: z1 - 0.42, z1: z1 - 0.26 }, boxCols(shade(col, 0.08)));
  box3(g, c, { x0, x1, y0: 0.08, y1: 0.45, z0, z1 }, cs);                               // base
  box3(g, c, { x0: x0 + 0.05, x1: (x0 + x1) / 2 - 0.02, y0: 0.45, y1: 0.55, z0: z0 + 0.02, z1: z1 - 0.3 }, boxCols(shade(col, 0.1)));
  box3(g, c, { x0: (x0 + x1) / 2 + 0.02, x1: x1 - 0.05, y0: 0.45, y1: 0.55, z0: z0 + 0.02, z1: z1 - 0.3 }, boxCols(shade(col, 0.1)));
  box3(g, c, { x0: x0 - 0.22, x1: x0, y0: 0.08, y1: 0.7, z0, z1 }, cs);                // arms
  box3(g, c, { x0: x1, x1: x1 + 0.22, y0: 0.08, y1: 0.7, z0, z1 }, cs);
  // cushions
  box3(g, c, { x0: x0 + 0.15, x1: x0 + 0.6, y0: 0.55, y1: 0.95, z0: z1 - 0.45, z1: z1 - 0.3 }, boxCols('#ffd23f'));
  box3(g, c, { x0: x1 - 0.6, x1: x1 - 0.15, y0: 0.55, y1: 0.95, z0: z1 - 0.45, z1: z1 - 0.3 }, boxCols('#ff6f61'));
}
function shelf(g, c, x, z0, z1) {
  const col = '#ffffff'; box3(g, c, { x0: x - 0.35, x1: x, y0: 0, y1: 2.1, z0, z1 }, boxCols('#e9dcc8'));
  const books = ['#ff6f61', '#ffd23f', '#3d7be0', '#3fbf5f', '#8a5ad6', '#ff9f43', '#22b8e0', '#ef4b4b'];
  for (let sIdx = 0; sIdx < 4; sIdx++) { const y = 0.12 + sIdx * 0.5; let z = z0 + 0.06, i = sIdx * 3;
    while (z < z1 - 0.12) { const w = 0.07 + ((i * 7) % 5) * 0.015, h = 0.3 + ((i * 3) % 4) * 0.03; quad3(g, c, [[x - 0.36, y, z], [x - 0.36, y, z + w], [x - 0.36, y + h, z + w], [x - 0.36, y + h, z]], books[i % books.length]); z += w + 0.01; i++; }
    line3(g, c, [x - 0.36, y, z0], [x - 0.36, y, z1], 3, '#cdbca2'); }
}
export function plant(g, c, X, Z, s = 1) {
  const [x, y, k] = P(c, X, 0, Z); const u = k * s;
  shadow3(g, c, X, Z, 0.3 * s, 0.3, 0.25);
  g.fillStyle = '#e8734a'; g.beginPath(); g.moveTo(x - 0.17 * u, y - 0.36 * u); g.lineTo(x + 0.17 * u, y - 0.36 * u); g.lineTo(x + 0.13 * u, y); g.lineTo(x - 0.13 * u, y); g.closePath(); g.fill();
  g.fillStyle = '#c95a36'; g.fillRect(x - 0.18 * u, y - 0.4 * u, 0.36 * u, 0.07 * u);
  const leaf = (a, L, col) => { g.save(); g.translate(x, y - 0.38 * u); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(0.14 * u, -L * u * 0.5, 0, -L * u); g.quadraticCurveTo(-0.14 * u, -L * u * 0.5, 0, 0); g.fill(); g.strokeStyle = alpha('#1f5a2a', 0.5); g.lineWidth = Math.max(1, u * 0.008); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * u * 0.9); g.stroke(); g.restore(); };
  [[-0.9, 0.62, '#2f9a48'], [0.8, 0.6, '#2f9a48'], [-0.45, 0.8, '#3fbf5f'], [0.4, 0.82, '#3fbf5f'], [0.05, 0.95, '#4fd06c'], [-1.2, 0.45, '#2a8a40'], [1.15, 0.46, '#2a8a40']].forEach(([a, L, col]) => leaf(a, L, col));
}
export function lamp(g, c, X, Z, t = 0) {
  const [x, yb, k] = P(c, X, 0, Z), [, yt] = P(c, X, 1.75, Z);
  shadow3(g, c, X, Z, 0.25, 0.25, 0.2);
  g.strokeStyle = '#3a3346'; g.lineWidth = Math.max(2, 0.035 * k); g.beginPath(); g.moveTo(x, yb); g.lineTo(x, yt); g.stroke();
  g.fillStyle = '#3a3346'; g.beginPath(); g.ellipse(x, yb, 0.18 * k, 0.04 * k, 0, 0, 7); g.fill();
  glow(g, x, yt + 0.05 * k, 0.9 * k, '#ffd77a', 0.35);
  g.fillStyle = '#fff3d0'; g.beginPath(); g.moveTo(x - 0.14 * k, yt - 0.26 * k); g.lineTo(x + 0.14 * k, yt - 0.26 * k); g.lineTo(x + 0.24 * k, yt + 0.02 * k); g.lineTo(x - 0.24 * k, yt + 0.02 * k); g.closePath(); g.fill();
}
export function coffeeTable(g, c, X, Z) {
  shadow3(g, c, X, Z + 0.3, 0.8, 0.5, 0.22);
  box3(g, c, { x0: X - 0.7, x1: X + 0.7, y0: 0.36, y1: 0.42, z0: Z, z1: Z + 0.6 }, boxCols('#a8643a'));
  for (const [dx, dz] of [[-0.62, 0.05], [0.58, 0.05]]) box3(g, c, { x0: X + dx, x1: X + dx + 0.05, y0: 0, y1: 0.36, z0: Z + dz, z1: Z + dz + 0.05 }, boxCols('#8a4e2c'));
  // mug + book on top
  box3(g, c, { x0: X - 0.4, x1: X - 0.05, y0: 0.42, y1: 0.47, z0: Z + 0.15, z1: Z + 0.4 }, boxCols('#3d7be0'));
  box3(g, c, { x0: X + 0.25, x1: X + 0.36, y0: 0.42, y1: 0.55, z0: Z + 0.2, z1: Z + 0.3 }, boxCols('#ffffff'));
}
// the room; items: [{ z, draw(g) }] (characters etc.) merged with the furniture by depth
export function livingRoom(g, c, t, o = {}) {
  const W = LR.w / 2, D = LR.d, H = LR.h;
  room(g, c, { w: LR.w, h: H, d: D, back: vgrad(g, c, H, 0, D, ['#fbeed6', WALL]), left: '#f0d7b2', right: '#f3dcbc', floor: FLOOR, ceil: '#fbf6ee', floorKind: 'planks', plank: 0.24 });
  // floor gradient (darker toward the camera)
  g.save(); if (path3(g, c, [[-W, 0, c.z + 0.1], [W, 0, c.z + 0.1], [W, 0, D], [-W, 0, D]])) { g.clip(); const a = P(c, 0, 0, D), b = P(c, 0, 0, c.z + 1.2); g.fillStyle = linGrad(g, 0, a[1], 0, b[1], ['rgba(255,240,210,.18)', 'rgba(90,40,10,.18)']); g.fillRect(-E.W, a[1], E.W * 3, E.H * 2); } g.restore();
  // wainscot on back + right wall
  quad3(g, c, [[-W, 0, D], [W, 0, D], [W, 0.9, D], [-W, 0.9, D]], WALL2);
  line3(g, c, [-W, 0.9, D], [W, 0.9, D], 4, '#ffffff');
  quad3(g, c, [[W, 0, c.z + 0.1], [W, 0, D], [W, 0.9, D], [W, 0.9, c.z + 0.1]], shade(WALL2, -0.04));
  line3(g, c, [W, 0.9, c.z + 0.1], [W, 0.9, D], 4, '#ffffff');
  // big window on the left wall + sun on the floor
  const win = { wall: 'left', x: -W, z0: 0.8, z1: 3.6, y0: 0.85, y1: 2.55, cols: 3, rows: 1, view: 'trees', frame: '#ffffff', fw: 0.07 };
  window3(g, c, win, t);
  box3(g, c, { x0: -W, x1: -W + 0.14, y0: 0.78, y1: 0.85, z0: 0.7, z1: 3.7 }, boxCols('#ffffff'));
  sunPatch(g, c, { x: -W, z0: 0.8, z1: 3.6, dir: 1, a: 0.22, reach: 1.1 });
  // picture frame + wall clock on the back wall
  quad3(g, c, [[-1.0, 1.45, D], [0.4, 1.45, D], [0.4, 2.35, D], [-1.0, 2.35, D]], '#ffffff');
  quad3(g, c, [[-0.94, 1.51, D], [0.34, 1.51, D], [0.34, 2.29, D], [-0.94, 2.29, D]], '#ffb347');
  quad3(g, c, [[-0.94, 1.51, D], [0.34, 1.51, D], [0.34, 1.8, D], [-0.94, 1.8, D]], '#ff7a59');
  { const [sx, sy, k] = P(c, -0.2, 2.05, D); g.fillStyle = '#fff1b8'; g.beginPath(); g.arc(sx, sy, 0.14 * k, 0, 7); g.fill(); }
  { const [sx, sy, k] = P(c, 1.35, 2.1, D); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx, sy, 0.26 * k, 0, 7); g.fill(); g.strokeStyle = '#3a3346'; g.lineWidth = 0.04 * k; g.stroke();
    g.lineCap = 'round'; g.lineWidth = 0.03 * k; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, sy - 0.17 * k); g.moveTo(sx, sy); g.lineTo(sx + 0.12 * k, sy + 0.04 * k); g.stroke(); }
  // ceiling pendant
  { const [sx, sy, k] = P(c, 0.2, H, 2.6), [, ly] = P(c, 0.2, H - 0.6, 2.6); g.strokeStyle = '#3a3346'; g.lineWidth = Math.max(1.5, 0.015 * k); g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, ly); g.stroke();
    g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(sx - 0.26 * k, ly + 0.2 * k); g.quadraticCurveTo(sx, ly - 0.16 * k, sx + 0.26 * k, ly + 0.2 * k); g.closePath(); g.fill(); glow(g, sx, ly + 0.25 * k, 0.6 * k, '#ffe7a0', 0.3); }
  // rug
  quad3(g, c, [[-1.6, 0.005, 1.6], [1.8, 0.005, 1.6], [1.8, 0.005, 4.0], [-1.6, 0.005, 4.0]], '#ff8f6b');
  quad3(g, c, [[-1.45, 0.006, 1.75], [1.65, 0.006, 1.75], [1.65, 0.006, 3.85], [-1.45, 0.006, 3.85]], '#ffb38f');
  // furniture + characters sorted far -> near
  const items = [
    { z: D - 0.01, draw: (g) => shelf(g, c, W, 2.6, 4.6) },
    { z: 5.2, draw: (g) => sofa(g, c, -1.5, 1.5, LR.sofaZ - 0.4) },
    { z: 4.9, draw: (g) => lamp(g, c, 2.65, 4.9, t) },
    { z: 4.95, draw: (g) => plant(g, c, -2.95, 4.9, 1.3) },
    ...(o.table === false ? [] : [{ z: 2.6, draw: (g) => coffeeTable(g, c, 0.1, 2.3) }]),
    ...(o.items || []),
  ].sort((a, b) => b.z - a.z);
  items.forEach(it => it.draw(g));
  // sunbeam haze + dust
  FX.godRays(g, P(c, -W, 2.4, 1.2)[0], P(c, -W, 2.4, 1.2)[1], { angle: 0.55, spread: 0.6, len: E.H * 0.9, color: '#fff3c8', a: 0.07, t, count: 6 });
  FX.dust(g, t, { count: 26, color: '#fff3d6', a: 0.35, size: 2.2, speed: 8, seed: 4 });
}
