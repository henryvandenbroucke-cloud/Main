// sets/office.js — a 1973 government office: cream walls, wood wainscot, venetian-blind window onto Tokyo, steel filing
// cabinets, a big desk with papers + rotary phone, a ceiling fan, and a colour chart board on the wall.
// World: X right, Y up, Z into the room; floor y = 0; back wall at Z = OF.d. Draw people through o.items.
import { E, clamp, lerp, alpha, shade, mix, rr, linGrad, radGrad, glow } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, cam3, quad3, box3, boxCols, line3, room, window3, shadow3 } from '../lib/p3.js';
import { INK } from '../lib/bean.js';
import { JP } from './street.js';
import { GO } from '../lib/light.js';

export const OF = { w: 8, h: 3.1, d: 8 };
export const officeCam = (o = {}) => cam3({ x: 0, y: 1.5, z: -2.2, f: 1100, cy: E.H * 0.5, ...o });

function cabinet(g, c, X, Z) {
  box3(g, c, { x0: X - 0.3, x1: X + 0.3, y0: 0, y1: 1.35, z0: Z - 0.3, z1: Z + 0.3 }, boxCols('#8a94a0'));
  for (let i = 0; i < 4; i++) { const y = 0.1 + i * 0.32; const a = P(c, X - 0.25, y + 0.28, Z - 0.3), b = P(c, X + 0.25, y + 0.02, Z - 0.3);
    if (c.z < Z - 0.3) { rr(g, a[0], a[1], b[0] - a[0], b[1] - a[1], 3); g.fillStyle = '#7a8490'; g.fill(); g.strokeStyle = alpha(INK, 0.5); g.lineWidth = 1.5; g.stroke();
      const m = P(c, X, y + 0.18, Z - 0.31); rr(g, m[0] - 0.06 * m[2], m[1] - 0.015 * m[2], 0.12 * m[2], 0.03 * m[2], 2); g.fillStyle = '#d8dce4'; g.fill(); } }
}
export function desk(g, c, X, Z, t) {
  box3(g, c, { x0: X - 1.1, x1: X + 1.1, y0: 0, y1: 0.76, z0: Z - 0.45, z1: Z + 0.45 }, boxCols('#8a5a34'));
  box3(g, c, { x0: X - 1.15, x1: X + 1.15, y0: 0.76, y1: 0.81, z0: Z - 0.5, z1: Z + 0.5 }, boxCols('#a8703f'));
  // papers + phone + stamp tray on top
  const top = (dx, dz) => P(c, X + dx, 0.815, Z + dz);
  for (const [dx, dz, r] of [[-0.6, 0.0, -0.1], [-0.45, 0.1, 0.12]]) { const p = top(dx, dz); g.save(); g.translate(p[0], p[1]); g.rotate(r); g.scale(1, 0.38); g.fillStyle = '#fbf6ea'; g.fillRect(-0.22 * p[2], -0.3 * p[2], 0.44 * p[2], 0.6 * p[2]); g.strokeStyle = alpha(INK, 0.4); g.lineWidth = 2; g.strokeRect(-0.22 * p[2], -0.3 * p[2], 0.44 * p[2], 0.6 * p[2]); g.restore(); }
  const ph = top(0.7, 0.1); g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(ph[0], ph[1] - 0.05 * ph[2], 0.17 * ph[2], 0.09 * ph[2], 0, 0, 7); g.fill();
  rr(g, ph[0] - 0.19 * ph[2], ph[1] - 0.16 * ph[2], 0.38 * ph[2], 0.07 * ph[2], 0.03 * ph[2]); g.fill();
  g.fillStyle = '#d8dce4'; g.beginPath(); g.arc(ph[0], ph[1] - 0.06 * ph[2], 0.05 * ph[2], 0, 7); g.fill();
  // name block 交通 (traffic)
  const nb = P(c, X, 0.7, Z - 0.46); rr(g, nb[0] - 0.42 * nb[2], nb[1] - 0.1 * nb[2], 0.84 * nb[2], 0.2 * nb[2], 0.03 * nb[2]); g.fillStyle = '#f4efe2'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
  g.fillStyle = INK; g.font = `700 ${0.13 * nb[2]}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('交通課', nb[0], nb[1] + 0.005 * nb[2]);
}
// the colour chart on the back wall: GREEN ... BLUE chips
function chart(g, c) {
  const a = P(c, -1.9, 2.55, OF.d - 0.01), b = P(c, -0.2, 1.45, OF.d - 0.01), k = a[2];
  rr(g, a[0] - 0.05 * k, a[1] - 0.05 * k, b[0] - a[0] + 0.1 * k, b[1] - a[1] + 0.1 * k, 0.04 * k); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = INK; g.lineWidth = 0.02 * k; g.stroke();
  const cols = [GO.green, '#2fd070', '#22cf9a', GO.ao, '#1aa8e8', GO.blue], w = (b[0] - a[0]) / cols.length;
  cols.forEach((col, i) => { rr(g, a[0] + i * w + w * 0.1, a[1] + (b[1] - a[1]) * 0.12, w * 0.8, (b[1] - a[1]) * 0.6, 4); g.fillStyle = col; g.fill(); g.strokeStyle = alpha(INK, 0.6); g.lineWidth = 2; g.stroke(); });
  g.fillStyle = INK; g.font = `700 ${0.13 * k}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('GREEN', a[0] + w * 0.9, a[1] + (b[1] - a[1]) * 0.86); g.fillText('BLUE', b[0] - w * 0.8, a[1] + (b[1] - a[1]) * 0.86);
}
export function office(g, c, t, o = {}) {
  g.fillStyle = '#efe4cc'; g.fillRect(-50, -50, E.W + 100, E.H + 100);
  room(g, c, { w: OF.w, h: OF.h, d: OF.d, ceil: '#f2ead8', back: '#ece0c4', left: '#e6d8b8', right: '#e2d2b0', floor: '#7a6a58', floorKind: 'tiles', tile: 0.5, ceilKind: 'tiles', ctile: 0.6 });
  // wood wainscot on back + side walls
  const W = OF.w / 2;
  quad3(g, c, [[-W, 0, OF.d - 0.002], [W, 0, OF.d - 0.002], [W, 1.0, OF.d - 0.002], [-W, 1.0, OF.d - 0.002]], '#8a5a34');
  quad3(g, c, [[-W + 0.002, 0, c.z + 0.2], [-W + 0.002, 0, OF.d], [-W + 0.002, 1.0, OF.d], [-W + 0.002, 1.0, c.z + 0.2]], '#7e5230');
  quad3(g, c, [[W - 0.002, 0, c.z + 0.2], [W - 0.002, 0, OF.d], [W - 0.002, 1.0, OF.d], [W - 0.002, 1.0, c.z + 0.2]], '#7a4e2c');
  // window with blinds on the back wall (right half)
  window3(g, c, { wall: 'back', x0: 0.5, x1: 3.2, y0: 1.15, y1: 2.75, z: OF.d - 0.005, view: 'city', frame: '#d8d0c0', fw: 0.06, cols: 2, rows: 1, sky: ['#5fa8f0', '#9ccaf6', '#e2f2ff'] }, t);
  for (let y = 1.2; y < 2.75; y += 0.1) line3(g, c, [0.5, y, OF.d - 0.02], [3.2, y, OF.d - 0.02], 0.035, alpha('#f4efe2', 0.55), true);
  chart(g, c);
  // wall clock + calendar 1973
  { const p = P(c, 3.55, 2.45, OF.d - 0.01); FX.clock(g, p[0], p[1], 0.22 * p[2], 15 + t * 0.2, {}); }
  // ceiling fan
  { const [fx, fy, fk] = P(c, 0, OF.h - 0.35, 3.5); line3(g, c, [0, OF.h, 3.5], [0, OF.h - 0.3, 3.5], 0.04, '#3a3a40', true);
    g.save(); g.translate(fx, fy); g.scale(1, 0.18); for (let i = 0; i < 3; i++) { g.rotate(Math.PI * 2 / 3 + (i === 0 ? t * 6 : 0)); g.fillStyle = '#5a4a3a'; rr(g, 0, -0.07 * fk, 0.7 * fk, 0.14 * fk, 0.06 * fk); g.fill(); } g.restore(); }
  const items = [
    { z: 6.8, draw: (g) => cabinet(g, c, -3.3, 6.8) }, { z: 6.8, draw: (g) => cabinet(g, c, -2.62, 6.8) },
    ...(o.desk === false ? [] : [{ z: o.deskZ ?? 2.4, draw: (g) => desk(g, c, o.deskX ?? 0, o.deskZ ?? 2.4, t) }]),
    ...(o.items || []),
  ].sort((a, b) => b.z - a.z);
  items.forEach(it => it.draw(g));
  // warm light from the window + dust
  const [wx, wy] = P(c, 1.8, 2.6, OF.d); FX.godRays(g, wx, wy, { angle: 1.9, spread: 0.45, len: 1500, color: '#fff1c4', a: 0.07, t, count: 5 });
  FX.dust(g, t, { count: 24, color: '#fff3d0', a: 0.3, size: 2, speed: 5, seed: 31 });
}
