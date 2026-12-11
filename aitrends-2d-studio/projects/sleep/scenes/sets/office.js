// sets/office.js — a Tokyo meeting room at dusk: big back window with the city, whiteboard with a falling chart, a long
// wooden table parallel to the screen with office chairs behind it. o.night = late-night version (lights off, desk lamp).
// World: X right, Y up, Z into the room; floor y = 0; back wall Z = OF.d. People sit behind the table at Z = OF.seat.
import { E, clamp, lerp, alpha, shade, rr, linGrad, radGrad, glow } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, quad3, box3, boxCols, line3, room, window3, shadow3, beanS } from '../lib/p3.js';
import { drawBean, INK } from '../lib/bean.js';
import { mug, wallClock } from '../lib/sl.js';

export const OF = { w: 8, h: 3.2, d: 10, tz0: 4.45, tz1: 5.55, th: 0.74, seat: 5.95 };

// 9:16 framing: every shot's f is scaled up and the horizon pushed down so the seated people fill the frame (less floor)
export const ZOOM = 1.3, CYOFF = 0.09;
export function officeCam(o = {}) { const c = { x: 0, y: 1.25, z: -0.6, f: 1300, cx: E.W / 2, cy: E.H * 0.45, ...o }; c.f *= ZOOM; c.cy += E.H * CYOFF; return c; }

function chairBack(g, c, X, Z, col = '#2d2f3a') {
  const a = P(c, X - 0.27, 1.08, Z), b = P(c, X + 0.27, 0.5, Z), k = a[2];
  rr(g, a[0], a[1], b[0] - a[0], b[1] - a[1], 0.1 * k); g.fillStyle = linGrad(g, a[0], 0, b[0], 0, [shade(col, 0.15), col, shade(col, -0.2)]); g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(2, 0.012 * k); g.stroke();
  const s = P(c, X, 0.45, Z); g.fillStyle = shade(col, -0.25); g.fillRect(s[0] - 0.04 * k, s[1], 0.08 * k, 0.05 * k);
}
function plant(g, c, X, Z, t) {
  box3(g, c, { x0: X - 0.22, x1: X + 0.22, y0: 0, y1: 0.45, z0: Z - 0.22, z1: Z + 0.22 }, boxCols('#e8e2d6'));
  const [x, y, k] = P(c, X, 0.45, Z);
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.32 + Math.sin(t * 0.8 + i) * 0.03, L = (0.55 + (i % 3) * 0.18) * k;
    g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); g.fillStyle = i % 2 ? '#3f9a46' : '#56b65a'; g.beginPath(); g.ellipse(0, -L / 2, 0.09 * k, L / 2, 0, 0, 7); g.fill(); g.strokeStyle = alpha(INK, 0.5); g.lineWidth = Math.max(1, 0.008 * k); g.stroke(); g.restore(); }
}
// the whiteboard (screen-space content on the back wall)
function whiteboard(g, c, night) {
  const D = OF.d - 0.01, a = P(c, 0.9, 2.35, D), b = P(c, 3.5, 1.0, D), k = a[2];
  rr(g, a[0] - 0.05 * k, a[1] - 0.05 * k, b[0] - a[0] + 0.1 * k, b[1] - a[1] + 0.1 * k, 0.03 * k); g.fillStyle = '#b9bec8'; g.fill();
  g.fillStyle = night ? '#9aa3b8' : '#fbfcfe'; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
  const X = (u) => lerp(a[0], b[0], u), Y = (v) => lerp(a[1], b[1], v);
  g.strokeStyle = '#3d7be0'; g.lineWidth = 0.025 * k; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(X(0.1), Y(0.15)); g.lineTo(X(0.1), Y(0.85)); g.lineTo(X(0.9), Y(0.85)); g.stroke();
  g.strokeStyle = '#e04a3a'; g.beginPath(); [[0.12, 0.3], [0.3, 0.42], [0.45, 0.38], [0.62, 0.6], [0.78, 0.55], [0.88, 0.75]].forEach(([u, v], i) => i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v))); g.stroke();
  g.fillStyle = '#26335c'; g.font = `700 ${0.16 * k}px Fredoka`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Q3 REPORT', X(0.55), Y(0.16));
  // marker tray
  g.fillStyle = '#8f96a3'; g.fillRect(a[0], b[1] + 0.03 * k, b[0] - a[0], 0.04 * k);
}
// table + its items (papers, mugs, laptop) — returns depth-sorted items
export function tableItems(c, t, o = {}) {
  const items = [];
  items.push({ z: OF.tz0 + 0.05, draw: (g) => {
    const { tz0, tz1, th } = OF;
    box3(g, c, { x0: -3.0, x1: 3.0, y0: th - 0.06, y1: th, z0: tz0, z1: tz1 }, boxCols(o.night ? '#7a5a40' : '#c8955a'));
    box3(g, c, { x0: -2.85, x1: 2.85, y0: 0.18, y1: th - 0.06, z0: tz0 + 0.06, z1: tz0 + 0.1 }, boxCols(o.night ? '#5a4030' : '#a8743f'));
    // papers + mugs on top
    for (const [X, Z, r] of (o.papers || [[-2.1, 4.8, 0.1], [-0.8, 4.75, -0.08], [0.6, 4.8, 0.12], [2.0, 4.75, -0.1]])) {
      const pts = [[-0.2, -0.14], [0.2, -0.14], [0.2, 0.14], [-0.2, 0.14]].map(([dx, dz]) => [X + dx * Math.cos(r) - dz * Math.sin(r), th + 0.002, Z + dx * Math.sin(r) + dz * Math.cos(r)]);
      quad3(g, c, pts, '#ffffff'); }
    for (const [X, Z] of (o.mugs || [[-1.6, 4.95], [1.55, 4.95]])) { const [x, y, k] = P(c, X, th, Z); mug(g, x, y, 0.1 * k, 0); }
    if (o.stack) for (const [X, n] of o.stack) for (let i = 0; i < n; i++) box3(g, c, { x0: X - 0.2, x1: X + 0.2, y0: th + i * 0.045, y1: th + i * 0.045 + 0.04, z0: 4.7 + (i % 2) * 0.02, z1: 5.0 + (i % 2) * 0.02 }, boxCols(i % 2 ? '#ffffff' : '#f1ede4'));
  } });
  return items;
}
// seated bean behind the table (front-facing): extra = drawBean options
export function seated(c, X, extra = {}, Z = OF.seat) {
  return [{ z: Z + 0.18, draw: (g) => chairBack(g, c, X, Z + 0.18, extra.chairCol) },
    { z: Z, draw: (g) => { const [x, y] = P(c, X, 0, Z); drawBean(g, { x, y: y + (extra.dyPx || 0), s: beanS(c, Z) * (extra.scale || 1), front: true, ...extra }); } }];
}
export function office(g, c, t, o = {}) {
  const W = OF.w / 2, H = OF.h, D = OF.d, night = !!o.night;
  g.fillStyle = night ? '#1a1c2e' : '#e9e4da'; g.fillRect(-50, -50, E.W + 100, E.H + 100);
  room(g, c, { w: OF.w, h: H, d: D, ceil: night ? '#2a2c40' : '#f4f1ea', back: night ? '#33364d' : '#e6dfd2', left: night ? '#2e3046' : '#ddd5c6', right: night ? '#2b2d42' : '#d6cdbd',
    floor: night ? '#2c3348' : '#8a93a6', floorKind: 'tiles', tile: 0.5, lineCol: 'rgba(0,0,0,.08)', ceilKind: 'tiles', ctile: 0.6 });
  // ceiling light panels
  for (const lx of [-1.8, 1.8]) for (const z of [2, 5.5, 8.5]) quad3(g, c, [[lx - 0.5, H - 0.01, z], [lx + 0.5, H - 0.01, z], [lx + 0.5, H - 0.01, z + 0.8], [lx - 0.5, H - 0.01, z + 0.8]], night ? '#3a3d55' : '#ffffff');
  // big window: Tokyo at dusk / at night
  window3(g, c, { wall: 'back', x0: -3.7, x1: 0.5, y0: 0.85, y1: 2.85, z: D - 0.005, cols: 4, rows: 2, view: 'city', frame: night ? '#4a4e66' : '#f1ede4', fw: 0.06,
    sky: night ? ['#0f1738', '#1d2a5c', '#3a3f7a'] : ['#ff8a5c', '#ffb37a', '#ffe0a8'] }, t);
  if (night) { const a = P(c, -3.7, 2.85, D), b = P(c, 0.5, 0.85, D); FX.stars(g, t, { count: 40, area: [a[0], a[1], b[0] - a[0], (b[1] - a[1]) * 0.4], seed: 8 }); }
  // wall clock
  { const [x, y, k] = P(c, 2.2, 2.75, D - 0.01); wallClock(g, x, y, 0.2 * k, o.clockH ?? (17.25 + t * 0.01)); }
  whiteboard(g, c, night);
  // left wall: a poster
  quad3(g, c, [[-W + 0.01, 1.3, 6.4], [-W + 0.01, 1.3, 7.6], [-W + 0.01, 2.3, 7.6], [-W + 0.01, 2.3, 6.4]], night ? '#5a4a3a' : '#ffd23f');
  const items = [];
  items.push({ z: 8.9, draw: (g) => plant(g, c, -3.5, 8.9, t) }, { z: 8.9, draw: (g) => plant(g, c, 3.55, 8.9, t) });
  items.push(...tableItems(c, t, o), ...(o.items || []));
  items.sort((a, b) => b.z - a.z).forEach(it => it.draw(g));
  if (night) {
    g.fillStyle = alpha('#0a0c22', 0.35); g.fillRect(0, 0, E.W, E.H);
    if (o.lamp) { const [x, y, k] = P(c, o.lamp[0], OF.th + 0.5, o.lamp[1]); FX.pool(g, x, y + 0.4 * k, 1.6 * k, 0.8 * k, '#ffcf7a', 0.45); glow(g, x, y, 1.2 * k, '#ffd28a', 0.35); }
  } else {
    FX.godRays(g, E.W * 0.25, E.H * 0.1, { angle: 1.25, spread: 0.6, len: 1800, color: '#ffd9a0', a: 0.05, t, count: 5 });
    FX.dust(g, t, { count: 22, color: '#fff3d0', a: 0.3, size: 2, speed: 5, seed: 31 });
  }
}
