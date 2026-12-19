// sets/lab.js — the bright test lab: white walls, blue carpet tiles, ceiling light panels, big wall TV on the back wall,
// window wall with city view on the right, lab counter with glowing beakers on the left.
import { E, alpha, shade, mix, rr, linGrad, radGrad, glow, text, FONTS, clamp, ease, prog } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, room, quad3, box3, boxCols, line3, window3, shadow3, path3, vgrad } from '../lib/p3.js';
import { drawHead, INK, yawnK } from '../lib/bean.js';
import { plant } from './living.js';

export const LAB = { w: 7.4, h: 3.1, d: 6.2, tv: { x0: -1.35, x1: 1.35, y0: 0.95, y1: 2.45 } };
const WALL = '#eef3fa', CARPET = '#3d6fd6';

export function beaker(g, c, X, Y, Z, s, col, t, seed = 0) {
  const [x, y, k] = P(c, X, Y, Z); const u = k * s;
  const w = 0.09 * u, h = 0.2 * u;
  g.save(); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x - w * 0.45, y - h); g.lineTo(x - w * 0.45, y - h * 0.55); g.lineTo(x - w, y); g.lineTo(x + w, y); g.lineTo(x + w * 0.45, y - h * 0.55); g.lineTo(x + w * 0.45, y - h); g.closePath();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fill(); g.save(); g.clip(); g.fillStyle = col; g.fillRect(x - w, y - h * 0.42, w * 2, h * 0.42); g.restore();
  g.lineWidth = Math.max(1.5, 0.012 * u); g.strokeStyle = alpha(INK, 0.8); g.stroke();
  glow(g, x, y - h * 0.2, w * 2.2, col, 0.35);
  for (let i = 0; i < 4; i++) { const ph = ((t * 0.9 + i * 0.27 + seed * 0.13) % 1); g.fillStyle = alpha('#ffffff', 0.85 * (1 - ph)); g.beginPath(); g.arc(x + Math.sin(i * 2.1 + t * 3) * w * 0.25, y - h * 0.2 - ph * h * 1.3, w * 0.12 * (1 - ph * 0.5), 0, 7); g.fill(); }
  g.restore();
}
// TV picture: light-blue studio with a person yawning on a loop. loopT = time inside the loop, on = 0..1 power
export function tvPicture(g, x, y, w, h, loopT, o = {}) {
  g.fillStyle = linGrad(g, 0, y, 0, y + h, ['#9fd6ff', '#5fb0f0']); g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 6; i++) g.fillRect(x + i * w / 6 + w * 0.04, y, w * 0.06, h);
  const r = h * 0.3, cx = x + w / 2, cy = y + h * 0.5;
  // shoulders
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = o.shirt || '#ff6fa8'; g.beginPath(); g.ellipse(cx, y + h * 1.02, r * 1.35, r * 0.75, 0, Math.PI, 0); g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(2, r * 0.04); g.stroke();
  const per = o.period || 1.6, lt = loopT % per;
  g.save(); g.translate(cx, cy); drawHead(g, r, o.char || { hair: 'bun', hairColor: '#e8c060' }, { front: true, yawn: yawnK(lt, 0.05, per * 0.95), expr: 'neutral' }); g.restore();
  g.restore();
  // play bar
  g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + h - h * 0.07, w, h * 0.07); g.fillStyle = '#ff4d4d'; g.fillRect(x, y + h - h * 0.07, w * ((loopT % per) / per), h * 0.07);
}
function chair(g, c, X, Z, col, facing = 1) { // simple stool-chair; facing +1 = sitter faces +z (back to camera)
  shadow3(g, c, X, Z, 0.32, 0.3, 0.22);
  box3(g, c, { x0: X - 0.03, x1: X + 0.03, y0: 0, y1: 0.4, z0: Z - 0.03, z1: Z + 0.03 }, boxCols('#5a5f6e'));
  box3(g, c, { x0: X - 0.28, x1: X + 0.28, y0: 0.4, y1: 0.47, z0: Z - 0.25, z1: Z + 0.25 }, boxCols(col));
}
export { chair as labChair };
// lab room. o = { tv: bool, tvT, tvOn (0..1), items, counter: bool, window: bool }
export function labRoom(g, c, t, o = {}) {
  const W = LAB.w / 2, D = LAB.d, H = LAB.h;
  room(g, c, { w: LAB.w, h: H, d: D, back: vgrad(g, c, H, 0, D, ['#ffffff', WALL]), left: '#e3ebf6', right: '#e8eef8', floor: CARPET, ceil: '#f7f9fc', floorKind: 'tiles', tile: 0.62, lineCol: 'rgba(0,0,30,.18)', ceilKind: 'tiles', ctile: 0.62 });
  // floor sheen toward the window
  g.save(); if (path3(g, c, [[-W, 0, c.z + 0.1], [W, 0, c.z + 0.1], [W, 0, D], [-W, 0, D]])) { g.clip(); const a = P(c, W, 0, 3), b = P(c, -W, 0, 3); g.fillStyle = linGrad(g, a[0], 0, b[0], 0, ['rgba(255,255,255,.22)', 'rgba(255,255,255,0)']); g.fillRect(-E.W, -E.H, E.W * 3, E.H * 3); } g.restore();
  // ceiling light panels
  for (const z of [0.6, 2.4, 4.2]) for (const x of [-1.6, 1.0]) { quad3(g, c, [[x, H - 0.001, z], [x + 0.62, H - 0.001, z], [x + 0.62, H - 0.001, z + 1.0], [x, H - 0.001, z + 1.0]], '#ffffff'); const [sx, sy, k] = P(c, x + 0.31, H, z + 0.5); glow(g, sx, sy, 0.9 * k, '#ffffff', 0.35); }
  // skirting
  quad3(g, c, [[-W, 0, D], [W, 0, D], [W, 0.12, D], [-W, 0.12, D]], '#c9d4e6');
  // right wall: windows with city view
  if (o.window !== false) for (const [z0, z1] of [[0.4, 2.2], [2.5, 4.3]]) window3(g, c, { wall: 'right', x: W, z0, z1, y0: 0.9, y1: 2.6, cols: 2, view: 'city', frame: '#ffffff', fw: 0.06 }, t);
  // back wall: whiteboard (left) + shelves with beakers (right) + TV
  quad3(g, c, [[-3.3, 1.0, D], [-1.7, 1.0, D], [-1.7, 2.2, D], [-3.3, 2.2, D]], '#ffffff');
  line3(g, c, [-3.3, 1.0, D], [-1.7, 1.0, D], 5, '#9aa4b8'); line3(g, c, [-3.3, 2.2, D], [-1.7, 2.2, D], 5, '#9aa4b8');
  { const pts = [[-3.15, 1.2], [-2.8, 1.55], [-2.5, 1.4], [-2.15, 1.9], [-1.85, 1.75]]; g.strokeStyle = '#ff4d4d'; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => { const [sx, sy] = P(c, x, y, D); i ? g.lineTo(sx, sy) : g.moveTo(sx, sy); }); g.stroke();
    for (let i = 0; i < 3; i++) { const [sx, sy, k] = P(c, -3.1 + i * 0.25, 2.05, D); g.fillStyle = '#3d7be0'; g.fillRect(sx, sy, 0.18 * k, 0.03 * k); } }
  for (const y of [1.3, 1.85]) { box3(g, c, { x0: 1.8, x1: 3.3, y0: y - 0.04, y1: y, z0: D - 0.3, z1: D }, boxCols('#ffffff'));
    ['#3fbf5f', '#ff6fa8', '#ffd23f', '#22b8e0'].forEach((col, i) => beaker(g, c, 1.95 + i * 0.37, y, D - 0.15, 1.0, col, t, i + y)); }
  if (o.tv !== false) {
    const T = LAB.tv; box3(g, c, { x0: T.x0 - 0.08, x1: T.x1 + 0.08, y0: T.y0 - 0.08, y1: T.y1 + 0.08, z0: D - 0.12, z1: D }, boxCols('#23262f'));
    const a = P(c, T.x0, T.y1, D - 0.121), b = P(c, T.x1, T.y0, D - 0.121);
    const on = o.tvOn ?? 1, x = a[0], y = a[1], w = b[0] - a[0], h = b[1] - a[1];
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#10131a'; g.fillRect(x, y, w, h);
    if (on > 0) { const sh = on >= 1 ? 1 : Math.max(0.006, ease.in(on)); g.save(); g.translate(0, y + h / 2); g.scale(1, sh); g.translate(0, -(y + h / 2)); tvPicture(g, x, y, w, h, o.tvT ?? t, o.tvPic || {}); g.restore();
      if (on < 1) { g.fillStyle = alpha('#ffffff', 1 - on); g.fillRect(x, y + h / 2 - h * sh / 2, w, h * sh); } }
    g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.moveTo(x + w * 0.55, y); g.lineTo(x + w * 0.75, y); g.lineTo(x + w * 0.5, y + h); g.lineTo(x + w * 0.3, y + h); g.closePath(); g.fill();
    g.restore();
    if (on > 0.9) glow(g, x + w / 2, y + h / 2, w * 0.9, '#8fd0ff', 0.25);
  }
  const items = [
    { z: D - 0.2, draw: (g) => plant(g, c, -3.25, D - 0.45, 1.3) },
    ...(o.counter === false ? [] : [{ z: 3.2, draw: (g) => { box3(g, c, { x0: -W, x1: -W + 0.7, y0: 0, y1: 0.92, z0: 1.4, z1: 4.6 }, boxCols('#ffffff')); box3(g, c, { x0: -W, x1: -W + 0.74, y0: 0.92, y1: 0.98, z0: 1.38, z1: 4.62 }, boxCols('#2b2f3a'));
      ['#ff6fa8', '#3fbf5f', '#22b8e0', '#ffd23f', '#9b6bff'].forEach((col, i) => beaker(g, c, -W + 0.35, 0.98, 1.7 + i * 0.6, 1.2, col, t, i)); } }]),
    ...(o.items || []),
  ].sort((a, b) => b.z - a.z);
  items.forEach(it => it.draw(g));
  FX.dust(g, t, { count: 18, color: '#ffffff', a: 0.3, size: 2, speed: 6, seed: 7 });
}
