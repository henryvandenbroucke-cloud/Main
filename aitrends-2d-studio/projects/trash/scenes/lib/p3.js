// lib/p3.js — a tiny one-point-perspective projector for 2D canvas sets: real depth, real parallax on camera moves.
// World: X right, Y up, Z into the screen (metres). cam = { x, y, z, f (focal px), cx, cy (screen centre), roll }.
import { E, clamp, lerp, alpha, shade, mix, linGrad, radGrad } from '/engine/core.js';

export const cam3 = (o = {}) => ({ x: 0, y: 1.2, z: -6, f: 1500, cx: E.W / 2, cy: E.H * 0.42, ...o });
export function P(c, X, Y, Z) { const d = Math.max(0.02, Z - c.z), k = c.f / d; return [c.cx + (X - c.x) * k, c.cy - (Y - c.y) * k, k]; }
const NEAR = 0.1;
function clipNear(c, pts) {
  const zn = c.z + NEAR, out = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], ai = a[2] >= zn, bi = b[2] >= zn;
    if (ai) out.push(a);
    if (ai !== bi) { const u = (zn - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, zn]); } }
  return out;
}
export function path3(g, c, pts) { const q = clipNear(c, pts); if (q.length < 3) return false; g.beginPath(); q.forEach((p, i) => { const [x, y] = P(c, p[0], p[1], p[2]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); return true; }
export function quad3(g, c, pts, fill) { if (path3(g, c, pts)) { g.fillStyle = fill; g.fill(); } }
export function line3(g, c, a, b, w, col, scaleW = false) {
  const zn = c.z + NEAR; if (a[2] < zn && b[2] < zn) return;
  if (a[2] < zn) { const u = (zn - a[2]) / (b[2] - a[2]); a = [lerp(a[0], b[0], u), lerp(a[1], b[1], u), zn]; }
  if (b[2] < zn) { const u = (zn - b[2]) / (a[2] - b[2]); b = [lerp(b[0], a[0], u), lerp(b[1], a[1], u), zn]; }
  const p = P(c, ...a), q = P(c, ...b); g.strokeStyle = col; g.lineWidth = scaleW ? w * Math.min((p[2] + q[2]) / 2, Math.min(p[2], q[2]) * 3) : w; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
}
// axis-aligned box; cols: { front, top, side, bottom } (side used for both left/right faces)
export function box3(g, c, b, cols) {
  const { x0, x1, y0, y1, z0, z1 } = b;
  if (c.y > y1 && cols.top) quad3(g, c, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], cols.top);
  if (c.y < y0 && cols.bottom) quad3(g, c, [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], cols.bottom);
  if (c.x < x0) quad3(g, c, [[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], cols.sideL || cols.side);
  if (c.x > x1) quad3(g, c, [[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], cols.sideR || cols.side);
  if (c.z < z0) quad3(g, c, [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], cols.front);
}
export const boxCols = (col, k = 1) => ({ front: col, top: shade(col, 0.22 * k), side: shade(col, -0.16 * k), sideL: shade(col, -0.1 * k), sideR: shade(col, -0.2 * k), bottom: shade(col, -0.35 * k) });
// soft contact shadow on the floor (y = 0) or on a surface at height y
export function shadow3(g, c, X, Z, rx, rz, a = 0.22, y = 0) {
  const [sx, sy, k] = P(c, X, y, Z), ry = Math.max(1, rz * k * Math.abs(c.y - y) / Math.max(0.3, Z - c.z));
  g.save(); g.translate(sx, sy); g.scale(1, ry / Math.max(1, rx * k)); g.fillStyle = radGrad(g, 0, 0, 0, rx * k, [`rgba(30,20,40,${a})`, `rgba(30,20,40,${a * 0.6})`, 'rgba(30,20,40,0)']); g.beginPath(); g.arc(0, 0, rx * k, 0, Math.PI * 2); g.fill(); g.restore();
}
// vertical gradient between two world heights at depth Z (screen-space stops)
export function vgrad(g, c, yTop, yBot, Z, stops) { const a = P(c, 0, yTop, Z), b = P(c, 0, yBot, Z); return linGrad(g, 0, a[1], 0, b[1], stops); }

// room shell: floor, walls and ceiling. o = { w, h, d (back wall Z), back, left, right, floor, ceil, floorKind, ceilKind, plank, tile }
export function room(g, c, o) {
  const W = o.w / 2, H = o.h, D = o.d, zn = c.z + NEAR, F = [-W, 0, zn];
  const zNear = c.z + NEAR;
  // ceiling
  quad3(g, c, [[-W, H, zNear], [W, H, zNear], [W, H, D], [-W, H, D]], o.ceil);
  // back wall (gradient: lighter at top)
  quad3(g, c, [[-W, 0, D], [W, 0, D], [W, H, D], [-W, H, D]], o.back);
  quad3(g, c, [[-W, 0, zNear], [-W, 0, D], [-W, H, D], [-W, H, zNear]], o.left);
  quad3(g, c, [[W, 0, zNear], [W, 0, D], [W, H, D], [W, H, zNear]], o.right);
  // floor
  const fp = [[-W, 0, zNear], [W, 0, zNear], [W, 0, D], [-W, 0, D]];
  quad3(g, c, fp, o.floor);
  if (o.floorKind === 'planks') { g.save(); if (path3(g, c, fp)) g.clip();
    const pw = o.plank || 0.22; for (let x = -W; x <= W; x += pw) line3(g, c, [x, 0, zNear], [x, 0, D], 1.6, o.lineCol || 'rgba(60,30,10,.28)');
    let r = 7; for (let x = -W, i = 0; x < W; x += pw, i++) for (let z = D - ((i * 0.53) % 1.2); z > zNear; z -= 1.2) line3(g, c, [x, 0, z], [x + pw, 0, z], 1.4, o.lineCol || 'rgba(60,30,10,.25)');
    g.restore(); }
  if (o.floorKind === 'tiles') { g.save(); if (path3(g, c, fp)) g.clip(); const t = o.tile || 0.6;
    for (let x = -W; x <= W; x += t) line3(g, c, [x, 0, zNear], [x, 0, D], 1.5, o.lineCol || 'rgba(0,0,0,.12)');
    for (let z = D; z > zNear; z -= t) line3(g, c, [-W, 0, z], [W, 0, z], 1.5, o.lineCol || 'rgba(0,0,0,.12)');
    g.restore(); }
  if (o.ceilKind === 'tiles') { const cp = [[-W, H, zNear], [W, H, zNear], [W, H, D], [-W, H, D]]; g.save(); if (path3(g, c, cp)) g.clip(); const t = o.ctile || 0.6;
    for (let x = -W; x <= W; x += t) line3(g, c, [x, H, zNear], [x, H, D], 1.5, 'rgba(0,0,0,.08)');
    for (let z = D; z > zNear; z -= t) line3(g, c, [-W, H, z], [W, H, z], 1.5, 'rgba(0,0,0,.08)');
    g.restore(); }
  // corner shading for depth
  line3(g, c, [-W, 0, D], [-W, H, D], 3, 'rgba(0,0,0,.08)'); line3(g, c, [W, 0, D], [W, H, D], 3, 'rgba(0,0,0,.08)');
  line3(g, c, [-W, 0, D], [W, 0, D], 3, 'rgba(0,0,0,.1)');
}
// rectangle on a wall. wall: 'back' (z = D, x0..x1, y0..y1) | 'left'/'right' (x = X, z0..z1, y0..y1)
export function wallRect(o) {
  if (o.wall === 'back') return [[o.x0, o.y0, o.z], [o.x1, o.y0, o.z], [o.x1, o.y1, o.z], [o.x0, o.y1, o.z]];
  return [[o.x, o.y0, o.z0], [o.x, o.y0, o.z1], [o.x, o.y1, o.z1], [o.x, o.y1, o.z0]];
}
// window: sky inside + clouds + optional skyline, then frame + mullions + sill
export function window3(g, c, o, t = 0) {
  const R = wallRect(o); const pr = R.map(p => P(c, ...p));
  const ys = pr.map(p => p[1]), xs = pr.map(p => p[0]); const top = Math.min(...ys), bot = Math.max(...ys), lft = Math.min(...xs), rgt = Math.max(...xs);
  g.save(); if (path3(g, c, R)) g.clip();
  g.fillStyle = linGrad(g, 0, top, 0, bot, o.sky || ['#3f8ff0', '#79b8f7', '#d4ecff']); g.fillRect(lft - 10, top - 10, rgt - lft + 20, bot - top + 20);
  // view: clouds + distant hills/city drawn in screen space inside the window, with mild parallax
  const pw = rgt - lft, ph = bot - top, px = (c.x || 0) * -30;
  g.fillStyle = 'rgba(255,255,255,.92)';
  for (let i = 0; i < 4; i++) { const cx = lft + ((i * 0.31 + 0.12 + t * 0.004) % 1) * pw + px, cy = top + ph * (0.18 + (i % 2) * 0.14), w = pw * 0.16;
    g.beginPath(); g.ellipse(cx, cy, w, w * 0.32, 0, 0, Math.PI * 2); g.ellipse(cx - w * 0.45, cy + w * 0.08, w * 0.55, w * 0.25, 0, 0, Math.PI * 2); g.ellipse(cx + w * 0.4, cy - w * 0.08, w * 0.5, w * 0.3, 0, 0, Math.PI * 2); g.fill(); }
  if (o.view === 'city') { for (let i = 0; i < 14; i++) { const bw = pw * 0.09, bx = lft + px * 0.5 + i * bw * 1.05 - pw * 0.1, bh = ph * (0.25 + ((i * 37) % 10) / 22);
    g.fillStyle = ['#7aa6d8', '#8fb6e0', '#6c98cc'][i % 3]; g.fillRect(bx, bot - bh, bw, bh); g.fillStyle = 'rgba(255,255,255,.45)'; for (let wy = bot - bh + 8; wy < bot - 6; wy += 14) for (let wx = bx + 5; wx < bx + bw - 6; wx += 11) g.fillRect(wx, wy, 5, 7); } }
  if (o.view === 'trees' || o.view === 'hills') { g.fillStyle = '#7fc36a'; g.beginPath(); g.moveTo(lft - 10, bot); for (let x = lft - 10; x <= rgt + 10; x += 10) g.lineTo(x, bot - ph * 0.22 - Math.sin(x * 0.02 + 1) * ph * 0.05); g.lineTo(rgt + 10, bot); g.closePath(); g.fill();
    if (o.view === 'trees') for (let i = 0; i < 6; i++) { const tx = lft + (i + 0.3) * pw / 5.5 + px * 0.6, ty = bot - ph * 0.22; g.fillStyle = i % 2 ? '#3f9a46' : '#4fae52'; g.beginPath(); g.arc(tx, ty - ph * 0.08, ph * 0.1, 0, 7); g.arc(tx + ph * 0.07, ty - ph * 0.03, ph * 0.08, 0, 7); g.arc(tx - ph * 0.07, ty - ph * 0.03, ph * 0.08, 0, 7); g.fill(); } }
  // glass sheen
  g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(lft + pw * 0.1, bot); g.lineTo(lft + pw * 0.45, top); g.lineTo(lft + pw * 0.6, top); g.lineTo(lft + pw * 0.25, bot); g.closePath(); g.fill();
  g.restore();
  const fc = o.frame || '#ffffff', fw = o.fw || 0.06;
  const L = (a, b, w) => line3(g, c, a, b, w, fc, true);
  if (o.wall === 'back') { const { x0, x1, y0, y1, z } = o; const cols = o.cols || 2, rows = o.rows || 1;
    for (let i = 0; i <= cols; i++) { const x = lerp(x0, x1, i / cols); L([x, y0, z], [x, y1, z], fw); }
    for (let j = 0; j <= rows; j++) { const y = lerp(y0, y1, j / rows); L([x0, y, z], [x1, y, z], fw); }
  } else { const { x, z0, z1, y0, y1 } = o; const cols = o.cols || 2, rows = o.rows || 1;
    for (let i = 0; i <= cols; i++) { const z = lerp(z0, z1, i / cols); L([x, y0, z], [x, y1, z], fw); }
    for (let j = 0; j <= rows; j++) { const y = lerp(y0, y1, j / rows); L([x, y, z0], [x, y, z1], fw); } }
}
// warm light patch on the floor cast from a side-wall window (sun from the left/right)
export function sunPatch(g, c, o) {
  const { x, z0, z1, y0 = 0.9, y1 = 2.1, dir = 1, a = 0.22, color = '#fff1c4', reach = 1.4 } = o;
  const pts = [[x + dir * y0 * reach * 0.4, 0, z0 + 0.3], [x + dir * y1 * reach, 0, z0 + 0.9], [x + dir * y1 * reach, 0, z1 + 0.9], [x + dir * y0 * reach * 0.4, 0, z1 + 0.3]];
  g.save(); g.globalCompositeOperation = 'lighter'; quad3(g, c, pts, alpha(color, a)); g.restore();
}
// screen-space helper: is the world point inside the frame (+margin)?
export const onScreen = (c, X, Y, Z, m = 200) => { const [x, y] = P(c, X, Y, Z); return x > -m && x < E.W + m && y > -m && y < E.H + m; };
// scale for a bean figure standing at depth Z (bean ≈ 1.55 m tall at s = 1 → 266 units)
export const beanS = (c, Z, h = 1.55) => (c.f / Math.max(0.05, Z - c.z)) * h / 266;
