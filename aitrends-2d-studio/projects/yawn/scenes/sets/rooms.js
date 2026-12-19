// sets/rooms.js — small interiors: office elevator and a metro car (side benches facing the camera, city sliding past).
import { E, alpha, shade, rr, linGrad, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, room, quad3, box3, boxCols, line3, shadow3, path3, vgrad } from '../lib/p3.js';
import { INK } from '../lib/bean.js';

export function elevator(g, c, t, o = {}) {
  const W = 1.25, D = 2.1, H = 2.6;
  room(g, c, { w: W * 2, h: H, d: D, back: vgrad(g, c, H, 0, D, ['#e9edf3', '#b9c2d0']), left: '#c6ced9', right: '#d2d9e3', floor: '#5a5f6e', ceil: '#eef2f7', floorKind: 'tiles', tile: 0.4, lineCol: 'rgba(0,0,0,.25)' });
  // brushed metal panels
  for (let i = -2; i <= 2; i++) line3(g, c, [i * 0.5, 0, D - 0.001], [i * 0.5, H, D - 0.001], 2, 'rgba(255,255,255,.6)');
  for (const z of [0.4, 1.2]) line3(g, c, [-W + 0.001, 0, z], [-W + 0.001, H, z], 2, 'rgba(255,255,255,.5)');
  // handrail + ceiling light + mirror sheen
  box3(g, c, { x0: -W + 0.05, x1: W - 0.05, y0: 0.9, y1: 0.95, z0: D - 0.1, z1: D - 0.04 }, boxCols('#e8ecf2'));
  quad3(g, c, [[-0.7, H - 0.001, 0.4], [0.7, H - 0.001, 0.4], [0.7, H - 0.001, 1.7], [-0.7, H - 0.001, 1.7]], '#ffffff');
  { const [sx, sy, k] = P(c, 0, H, 1.0); glow(g, sx, sy, 1.6 * k, '#ffffff', 0.45); }
  // button panel on the right wall
  quad3(g, c, [[W - 0.001, 0.9, 0.35], [W - 0.001, 0.9, 0.75], [W - 0.001, 1.6, 0.75], [W - 0.001, 1.6, 0.35]], '#3a3f4c');
  for (let i = 0; i < 5; i++) { const [bx, by, k] = P(c, W - 0.01, 1.0 + i * 0.12, 0.55); g.fillStyle = i === 3 ? '#ffd23f' : '#e8ecf2'; g.beginPath(); g.arc(bx, by, 0.035 * k, 0, 7); g.fill(); }
  const items = [...(o.items || [])].sort((a, b) => b.z - a.z); items.forEach(it => it.draw(g));
  // open door frame + floor display seen from the hallway
  const fr = '#8a93a3';
  box3(g, c, { x0: -2.4, x1: -0.95, y0: 0, y1: 3.2, z0: -0.02, z1: 0.02 }, boxCols(fr)); box3(g, c, { x0: 0.95, x1: 2.4, y0: 0, y1: 3.2, z0: -0.02, z1: 0.02 }, boxCols(fr));
  box3(g, c, { x0: -2.4, x1: 2.4, y0: 2.45, y1: 3.4, z0: -0.02, z1: 0.02 }, boxCols(fr));
  const [dx, dy, k] = P(c, 0, 2.75, 0); rr(g, dx - 0.32 * k, dy - 0.13 * k, 0.64 * k, 0.26 * k, 0.05 * k); g.fillStyle = '#14171f'; g.fill();
  g.fillStyle = '#ff4d4d'; g.font = `700 ${0.2 * k}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('▲ 7', dx, dy + 0.01 * k);
  // half-open doors
  const op = o.doors ?? 1; for (const sd of [-1, 1]) { const x0 = sd < 0 ? -0.95 : 0.95 - 0.95 * (1 - op), x1 = sd < 0 ? -0.95 + 0.95 * (1 - op) : 0.95; if (x1 - x0 > 0.01) box3(g, c, { x0, x1, y0: 0, y1: 2.45, z0: -0.04, z1: 0.0 }, boxCols('#c9d1dc')); }
}
// metro car: back wall = far side of the car (windows, city sliding by), bench along it, yellow poles
export function metro(g, c, t, o = {}) {
  const W = 6, D = 2.4, H = 2.3;
  room(g, c, { w: W * 2, h: H, d: D, back: '#e6ebf2', left: '#dbe2ec', right: '#dbe2ec', floor: '#4a6fb0', ceil: '#f4f6fa', floorKind: 'tiles', tile: 0.5, lineCol: 'rgba(0,0,0,.12)' });
  // windows with the city sliding past
  for (let i = -4; i <= 4; i++) { const x0 = i * 1.4 - 0.55, x1 = x0 + 1.1, y0 = 1.05, y1 = 1.95;
    g.save(); if (path3(g, c, [[x0, y0, D], [x1, y0, D], [x1, y1, D], [x0, y1, D]])) { g.clip(); const a = P(c, x0, y1, D), b = P(c, x1, y0, D);
      g.fillStyle = linGrad(g, 0, a[1], 0, b[1], ['#5aa8f4', '#bfe4ff']); g.fillRect(a[0] - 2, a[1] - 2, b[0] - a[0] + 4, b[1] - a[1] + 4);
      const k = P(c, 0, 0, D)[2], off = (t * 9 * k) % (k * 1.6);
      for (let j = -2; j < 14; j++) { const bx = a[0] - off + j * k * 0.8 - (i * 137) % 50, bh = k * (0.4 + ((j * 7 + i * 3 + 40) % 9) / 14); g.fillStyle = ['#7aa6d8', '#9cc0e8', '#6c98cc', '#ffb35c'][(j + i + 20) % 4]; g.fillRect(bx, b[1] - bh, k * 0.62, bh); g.fillStyle = 'rgba(255,255,255,.5)'; for (let wy = b[1] - bh + 6; wy < b[1] - 5; wy += 12) g.fillRect(bx + 6, wy, k * 0.62 - 12, 3); }
    } g.restore();
    box3(g, c, { x0: x0 - 0.05, x1: x1 + 0.05, y0: y0 - 0.05, y1: y0, z0: D - 0.05, z1: D }, boxCols('#c9d1dc')); }
  // ad strip above windows
  for (let i = -4; i <= 4; i++) quad3(g, c, [[i * 1.4 - 0.55, 2.02, D - 0.002], [i * 1.4 + 0.55, 2.02, D - 0.002], [i * 1.4 + 0.55, 2.22, D - 0.002], [i * 1.4 - 0.55, 2.22, D - 0.002]], ['#ff6fa8', '#ffd23f', '#3fbf5f', '#22b8e0'][(i + 8) % 4]);
  // bench
  box3(g, c, { x0: -W, x1: W, y0: 0, y1: 0.42, z0: D - 0.55, z1: D }, boxCols('#2fa6b8'));
  box3(g, c, { x0: -W, x1: W, y0: 0.42, y1: 0.95, z0: D - 0.12, z1: D }, boxCols('#2fa6b8'));
  for (let i = -6; i <= 6; i++) line3(g, c, [i * 0.55, 0.42, D - 0.55], [i * 0.55, 0.42, D - 0.12], 2, 'rgba(0,0,0,.15)');
  const items = [...(o.items || [])].sort((a, b) => b.z - a.z); items.forEach(it => it.draw(g));
  // yellow poles + hand rail in front
  for (const X of o.poles || [-1.25, 1.35]) { const a = P(c, X, 0, 1.0), b = P(c, X, H, 1.0); g.strokeStyle = '#f2c21a'; g.lineWidth = 0.05 * a[2]; g.lineCap = 'butt'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 0.012 * a[2]; g.beginPath(); g.moveTo(a[0] - 0.012 * a[2], a[1]); g.lineTo(b[0] - 0.012 * a[2], b[1]); g.stroke(); }
  line3(g, c, [-W, 2.05, 1.0], [W, 2.05, 1.0], 0.035, '#c9d1dc', true);
}
