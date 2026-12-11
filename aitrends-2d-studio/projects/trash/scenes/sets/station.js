// sets/station.js — a Tokyo subway platform seen along its length: tiled wall with a line-colour stripe on the left,
// square tiled pillars, yellow tactile strip at the edge, the track pit and a silver train on the right,
// fluorescent strips on the ceiling and a hanging yellow 出口 (exit) sign. o.muted = 0..1 drains it to a cold
// 1995 look (apply muteFrame() after drawing characters too).  Station bins via stationBin().
import { E, clamp, lerp, alpha, shade, mix, rr, linGrad, radGrad, glow } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, quad3, box3, boxCols, line3, shadow3, path3 } from '../lib/p3.js';
import { INK } from '../lib/bean.js';
import { JP } from './street.js';

export const SP = { wall: -2.4, edge: 1.5, pit: 1.15, far: 70, ceil: 3.3, trainX0: 1.75, trainX1: 4.6, line: '#00a3d9' };
export const PILLARS = [4, 10, 16, 22, 28, 34, 40, 46, 52, 58, 64];
const PX = -0.55;

function tileWall(g, c, x, z0, z1, y0, y1, col, line) {
  quad3(g, c, [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col);
  for (let y = y0 + 0.3; y < y1; y += 0.3) line3(g, c, [x, y, z0], [x, y, z1], 1, line);
}
export function pillar(g, c, z, o = {}) {
  const w = 0.32; const b = { x0: PX - w, x1: PX + w, y0: 0, y1: SP.ceil, z0: z - w, z1: z + w };
  shadow3(g, c, PX, z, 0.5, 0.4, 0.2);
  box3(g, c, b, { front: '#e9edf2', side: '#d3d9e2', sideL: '#dfe4ec', sideR: '#c6cdd8' });
  // line-colour band + small station-number plate
  box3(g, c, { ...b, x0: b.x0 - 0.005, x1: b.x1 + 0.005, z0: b.z0 - 0.005, y0: 2.05, y1: 2.3 }, boxCols(SP.line));
}
// station bin (box with three slots). see: 0 = solid metal, 1 = see-through frame with a clear bag. taped: 0..1 'X' tape
export function stationBin(g, c, X, Z, o = {}) {
  const { see = 0, tape = 0, lift = 0, scale = 1 } = o; const [x, y, k0] = P(c, X, lift, Z); const k = k0 * scale; if (k < 2) return;
  const w = 0.9 * k, h = 1.0 * k, d = 0.12 * k;
  g.save(); g.fillStyle = alpha('#000', 0.22 * (1 - clamp(lift))); g.beginPath(); g.ellipse(x, P(c, X, 0, Z)[1], w * 0.6, d * 0.9, 0, 0, 7); g.fill();
  // body
  rr(g, x - w / 2, y - h, w, h, w * 0.05); g.fillStyle = mix('#8f9aa8', 'rgba(220,240,255,0.25)', see); g.fill();
  if (see > 0) { // clear bag + visible bottles/cans inside
    g.save(); rr(g, x - w / 2, y - h, w, h, w * 0.05); g.clip();
    const items = [['#3d7be0', -0.3, 0.28, 0.4], ['#ef4b4b', 0.05, 0.22, -0.3], ['#ffd23f', 0.3, 0.3, 0.9], ['#3fbf5f', -0.1, 0.12, 1.4], ['#ffffff', 0.22, 0.12, -1.1]];
    for (const [col, ix, iy, rot] of items) { g.save(); g.translate(x + ix * w, y - iy * h); g.rotate(rot); rr(g, -w * 0.06, -h * 0.13, w * 0.12, h * 0.26, w * 0.03); g.fillStyle = alpha(col, see); g.fill(); g.lineWidth = Math.max(1, k * 0.01); g.strokeStyle = alpha(INK, see); g.stroke(); g.restore(); }
    g.fillStyle = alpha('#ffffff', 0.25 * see); g.fillRect(x - w / 2, y - h, w, h); g.restore();
  }
  g.lineWidth = Math.max(1.5, k * 0.025); g.strokeStyle = INK; rr(g, x - w / 2, y - h, w, h, w * 0.05); g.stroke();
  // top with three openings + labels
  rr(g, x - w / 2 - w * 0.02, y - h - h * 0.1, w * 1.04, h * 0.12, w * 0.03); g.fillStyle = '#5a6474'; g.fill(); g.stroke();
  const lab = ['#3d7be0', '#ff9f1a', '#3fbf5f'];
  for (let i = 0; i < 3; i++) { const cx = x - w / 3 + i * w / 3; g.fillStyle = INK; g.beginPath(); g.ellipse(cx, y - h - h * 0.045, w * 0.1, h * 0.035, 0, 0, 7); g.fill();
    rr(g, cx - w * 0.13, y - h * 0.82, w * 0.26, h * 0.16, w * 0.03); g.fillStyle = lab[i]; g.fill(); g.lineWidth = Math.max(1, k * 0.012); g.stroke(); }
  // dividers
  g.strokeStyle = alpha(INK, 0.5); g.lineWidth = Math.max(1, k * 0.012); for (const dx of [-1 / 6, 1 / 6]) { g.beginPath(); g.moveTo(x + dx * w, y - h); g.lineTo(x + dx * w, y); g.stroke(); }
  if (tape > 0) { // yellow-black CLOSED tape slapped across in an X
    for (const [i, sgn] of [[0, 1], [1, -1]]) { const u = clamp(tape * 2 - i); if (u <= 0) continue; g.save(); g.translate(x, y - h * 0.55); g.rotate(sgn * 0.62); g.scale(lerp(1.4, 1, u), 1); g.globalAlpha *= clamp(u * 3);
      const L = w * 1.35, T = h * 0.17; g.fillStyle = '#ffd23f'; g.fillRect(-L / 2, -T / 2, L, T); g.save(); g.beginPath(); g.rect(-L / 2, -T / 2, L, T); g.clip(); g.fillStyle = INK; for (let s = -L; s < L; s += T * 1.4) { g.beginPath(); g.moveTo(s, T / 2); g.lineTo(s + T * 0.7, -T / 2); g.lineTo(s + T * 1.2, -T / 2); g.lineTo(s + T * 0.5, T / 2); g.closePath(); g.fill(); } g.restore();
      g.lineWidth = Math.max(1, k * 0.012); g.strokeStyle = INK; g.strokeRect(-L / 2, -T / 2, L, T); g.restore(); }
  }
  g.restore();
}
function bench(g, c, z) {
  const X = SP.wall + 0.45; shadow3(g, c, X + 0.2, z + 0.8, 0.5, 1.0, 0.18);
  box3(g, c, { x0: X - 0.05, x1: X + 0.4, y0: 0.42, y1: 0.5, z0: z, z1: z + 1.6 }, boxCols('#ff9f1a'));
  box3(g, c, { x0: X - 0.08, x1: X, y0: 0.5, y1: 0.95, z0: z, z1: z + 1.6 }, boxCols('#ff9f1a'));
  for (const dz of [0.1, 1.45]) box3(g, c, { x0: X + 0.05, x1: X + 0.35, y0: 0, y1: 0.42, z0: z + dz, z1: z + dz + 0.05 }, boxCols('#6b7280'));
}
function train(g, c, z0, z1, muted) {
  const X = SP.trainX0, top = 3.05, base = 0.05; const body = '#dfe4ec';
  quad3(g, c, [[X, base, z0], [X, base, z1], [X, top, z1], [X, top, z0]], body);
  quad3(g, c, [[X, 0.95, z0], [X, 0.95, z1], [X, 1.15, z1], [X, 1.15, z0]], SP.line);
  quad3(g, c, [[X, 2.55, z0], [X, 2.55, z1], [X, 2.7, z1], [X, 2.7, z0]], SP.line);
  // car joints, doors and windows every car (20 m)
  for (let cz = z0; cz < z1; cz += 20) {
    for (let d = 0; d < 4; d++) { const dz = cz + 2.5 + d * 4.6; if (dz > z1 - 1) break;
      quad3(g, c, [[X - 0.01, 0.2, dz], [X - 0.01, 0.2, dz + 1.3], [X - 0.01, 2.3, dz + 1.3], [X - 0.01, 2.3, dz]], '#c6ccd6');
      quad3(g, c, [[X - 0.02, 1.25, dz + 0.12], [X - 0.02, 1.25, dz + 0.6], [X - 0.02, 2.15, dz + 0.6], [X - 0.02, 2.15, dz + 0.12]], '#9fc7e8');
      quad3(g, c, [[X - 0.02, 1.25, dz + 0.7], [X - 0.02, 1.25, dz + 1.18], [X - 0.02, 2.15, dz + 1.18], [X - 0.02, 2.15, dz + 0.7]], '#9fc7e8');
      const wz = dz + 1.6; if (wz + 2.4 < Math.min(cz + 20, z1)) quad3(g, c, [[X - 0.02, 1.3, wz], [X - 0.02, 1.3, wz + 2.4], [X - 0.02, 2.3, wz + 2.4], [X - 0.02, 2.3, wz]], '#a9d2f0'); }
    line3(g, c, [X - 0.02, base, cz], [X - 0.02, top, cz], 2.5, alpha(INK, 0.6));
  }
  // front face (if the nose is in view)
  if (z0 > 0) { quad3(g, c, [[X, base, z0], [SP.trainX1, base, z0], [SP.trainX1, top, z0], [X, top, z0]], '#c9d0da');
    quad3(g, c, [[X + 0.3, 1.5, z0 - 0.01], [SP.trainX1 - 0.3, 1.5, z0 - 0.01], [SP.trainX1 - 0.3, 2.5, z0 - 0.01], [X + 0.3, 2.5, z0 - 0.01]], '#3a4250');
    for (const lx of [X + 0.5, SP.trainX1 - 0.5]) { const [x, y, k] = P(c, lx, 0.8, z0 - 0.02); glow(g, x, y, 0.8 * k, '#fff6d8', 0.5 * (1 - muted)); g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(x, y, 0.1 * k, 0, 7); g.fill(); } }
}
function exitSign(g, c, z) {
  const [x0, y0, k] = P(c, -0.9, 3.05, z), [x1, y1] = P(c, 0.9, 2.65, z); if (k < 3) return;
  line3(g, c, [-0.6, SP.ceil, z], [-0.6, 3.05, z], 1.5, '#555'); line3(g, c, [0.6, SP.ceil, z], [0.6, 3.05, z], 1.5, '#555');
  rr(g, x0, y0, x1 - x0, y1 - y0, k * 0.03); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = Math.max(1, k * 0.02); g.strokeStyle = INK; g.stroke();
  g.save(); g.fillStyle = INK; g.font = `700 ${(y1 - y0) * 0.62}px ${JP}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('出口', x0 + (x1 - x0) * 0.08, (y0 + y1) / 2);
  g.font = `700 ${(y1 - y0) * 0.7}px Fredoka`; g.textAlign = 'right'; g.fillText('EXIT ➜', x1 - (x1 - x0) * 0.05, (y0 + y1) / 2); g.restore();
}

// o = { items, train: {z0, z1} | null, muted 0..1, bins: false }
export function station(g, c, t, o = {}) {
  const zn = c.z + 0.12, F = SP.far, W = SP.wall, E1 = SP.edge, H = SP.ceil;
  g.fillStyle = '#20242e'; g.fillRect(-50, -50, E.W + 100, E.H + 100);
  // far tunnel mouth glow
  { const [x, y, k] = P(c, 1.5, 1.6, F); glow(g, x, y, 260, '#fff2cf', 0.25); }
  // ceiling
  quad3(g, c, [[W, H, zn], [6, H, zn], [6, H, F], [W, H, F]], '#cfd5de');
  for (const lx of [-1.2, 0.6]) for (let z = Math.ceil(zn / 3) * 3; z < F; z += 3) { quad3(g, c, [[lx - 0.08, H - 0.01, z], [lx + 0.08, H - 0.01, z], [lx + 0.08, H - 0.01, z + 2.2], [lx - 0.08, H - 0.01, z + 2.2]], '#fffef6'); }
  // left tiled wall + line stripe + posters
  tileWall(g, c, W, zn, F, 0, H, '#eef1f4', alpha('#000', 0.05));
  quad3(g, c, [[W + 0.005, 1.55, zn], [W + 0.005, 1.55, F], [W + 0.005, 1.85, F], [W + 0.005, 1.85, zn]], SP.line);
  for (let z = 6; z < 60; z += 9) { quad3(g, c, [[W + 0.01, 0.9, z], [W + 0.01, 0.9, z + 1.5], [W + 0.01, 1.5, z + 1.5], [W + 0.01, 1.5, z]], ['#ffd2e0', '#d8f0ff', '#fff1c9', '#e0ffd8'][(z / 9 | 0) % 4]); }
  // far wall across the tracks
  tileWall(g, c, 6, zn, F, -1.2, H, '#e4e8ee', alpha('#000', 0.05));
  quad3(g, c, [[5.99, 1.5, zn], [5.99, 1.5, F], [5.99, 1.8, F], [5.99, 1.8, zn]], SP.line);
  // track pit
  quad3(g, c, [[E1, -1.2, zn], [6, -1.2, zn], [6, -1.2, F], [E1, -1.2, F]], '#3a3632');
  for (const rx of [2.6, 4.1]) line3(g, c, [rx, -1.05, zn + 0.5], [rx, -1.05, F], 0.08, '#b8bcc4', true);
  quad3(g, c, [[E1, -1.2, zn], [E1, 0, zn], [E1, 0, F], [E1, -1.2, F]], '#55524e');
  // platform floor + tactile strip + white edge line
  quad3(g, c, [[W, 0, zn], [E1, 0, zn], [E1, 0, F], [W, 0, F]], '#aaa294');
  for (let z = Math.ceil(zn); z < F; z += 1) line3(g, c, [W, 0.001, z], [E1, 0.001, z], 1, alpha('#000', 0.06));
  quad3(g, c, [[E1 - 0.65, 0.002, zn], [E1 - 0.35, 0.002, zn], [E1 - 0.35, 0.002, F], [E1 - 0.65, 0.002, F]], '#ffd23f');
  quad3(g, c, [[E1 - 0.12, 0.002, zn], [E1, 0.002, zn], [E1, 0.002, F], [E1 - 0.12, 0.002, F]], '#ffffff');
  if (o.train) train(g, c, o.train.z0, o.train.z1, o.muted || 0);
  const items = [
    ...PILLARS.filter(z => z > c.z + 0.8).map(z => ({ z, draw: (g) => pillar(g, c, z) })),
    ...[7, 25, 43].filter(z => z > c.z + 0.6).map(z => ({ z: z + 0.8, draw: (g) => bench(g, c, z) })),
    ...[13, 31, 49].filter(z => z > c.z + 0.6).map(z => ({ z, draw: (g) => exitSign(g, c, z) })),
    ...(o.items || []),
  ].sort((a, b) => b.z - a.z);
  items.forEach(it => it.draw(g));
  // cool light falloff toward the far end
  const hz = P(c, 0, c.y, F)[1]; g.fillStyle = radGrad(g, E.W / 2, hz, 50, E.H * 0.8, ['rgba(255,250,235,.18)', 'rgba(255,250,235,0)']); g.fillRect(0, 0, E.W, E.H);
  // depth: cool vignette at the frame edges
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.48, E.H * 0.25, E.H * 0.85, ['rgba(20,30,60,0)', 'rgba(20,30,60,.38)']); g.fillRect(0, 0, E.W, E.H);
}

// drain colour to a cold, quiet blue (the 1995 section). k 0..1
export function muteFrame(g, k) {
  if (k <= 0) return; g.save();
  g.globalCompositeOperation = 'saturation'; g.fillStyle = alpha('#808080', 0.85 * k); g.fillRect(0, 0, E.W, E.H);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = alpha('#7f93b8', 0.55 * k); g.fillRect(0, 0, E.W, E.H);
  g.globalCompositeOperation = 'source-over'; g.fillStyle = radGrad(g, E.W / 2, E.H * 0.45, E.H * 0.25, E.H * 0.8, ['rgba(10,14,28,0)', alpha('#0a0e1c', 0.55 * k)]); g.fillRect(0, 0, E.W, E.H);
  g.restore();
}
