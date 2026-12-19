// sets/outdoor.js — bright outdoor sets: city street (colourful facades) and a sunny park (grass, trees, bench).
import { E, alpha, shade, rr, linGrad, radGrad, glow, rng, lerp } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, quad3, box3, boxCols, line3, shadow3, path3 } from '../lib/p3.js';
import { INK } from '../lib/bean.js';

export function sky(g, c, t, o = {}) {
  const hz = P(c, 0, 0, 1e4)[1];
  g.fillStyle = linGrad(g, 0, hz - E.H * 0.9, 0, hz, o.sky || ['#2f86ee', '#6db4f7', '#c9e6ff']); g.fillRect(-E.W, -E.H, E.W * 3, hz + E.H + 4);
  // sun + clouds (far, slight parallax)
  const sx = E.W * (o.sunX ?? 0.82) - c.x * 20, sy = hz - E.H * (o.sunY ?? 0.42);
  glow(g, sx, sy, 360, '#fff6c8', 0.55); g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(sx, sy, 62, 0, 7); g.fill();
  const r = rng(o.seed || 5);
  for (let i = 0; i < 6; i++) { const cx = ((r() * 1.4 - 0.2) * E.W + t * 8 * (0.5 + r()) - c.x * 40) % (E.W * 1.4), cy = hz - E.H * (0.25 + r() * 0.4), w = 110 + r() * 120;
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(cx, cy, w, w * 0.34, 0, 0, 7); g.ellipse(cx - w * 0.5, cy + w * 0.1, w * 0.55, w * 0.26, 0, 0, 7); g.ellipse(cx + w * 0.45, cy - w * 0.06, w * 0.6, w * 0.36, 0, 0, 7); g.ellipse(cx + w * 0.1, cy - w * 0.25, w * 0.45, w * 0.32, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(160,190,230,.35)'; g.beginPath(); g.ellipse(cx, cy + w * 0.2, w * 1.1, w * 0.12, 0, 0, 7); g.fill(); }
  return hz;
}
export function treeB(g, c, X, Z, s = 1, col = '#3fae4f') { // round toon tree (billboard)
  const [x, y, k] = P(c, X, 0, Z); const u = k * s;
  shadow3(g, c, X, Z, 0.9 * s, 0.7, 0.25);
  g.fillStyle = '#8a5230'; rr(g, x - 0.09 * u, y - 1.3 * u, 0.18 * u, 1.3 * u, 0.06 * u); g.fill();
  const blobs = [[0, -2.0, 0.75], [-0.55, -1.65, 0.55], [0.55, -1.7, 0.58], [-0.25, -2.45, 0.5], [0.3, -2.4, 0.52]];
  for (const [dx, dy, r] of blobs) { g.fillStyle = shade(col, -0.18); g.beginPath(); g.arc(x + dx * u, y + dy * u + 0.06 * u, r * u, 0, 7); g.fill(); }
  for (const [dx, dy, r] of blobs) { g.fillStyle = col; g.beginPath(); g.arc(x + dx * u - 0.04 * u, y + dy * u, r * u * 0.94, 0, 7); g.fill(); }
  g.fillStyle = alpha('#ffffff', 0.18); g.beginPath(); g.arc(x - 0.3 * u, y - 2.3 * u, 0.32 * u, 0, 7); g.fill();
}
export function bush(g, c, X, Z, s = 1, col = '#4fbf5a', flowers = '#ff6fa8') {
  const [x, y, k] = P(c, X, 0, Z); const u = k * s;
  for (const [dx, dy, r] of [[-0.3, -0.25, 0.3], [0.3, -0.25, 0.32], [0, -0.42, 0.36]]) { g.fillStyle = col; g.beginPath(); g.arc(x + dx * u, y + dy * u, r * u, 0, 7); g.fill(); }
  if (flowers) { const r = rng(Math.round(X * 10 + Z)); for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? flowers : '#ffffff'; g.beginPath(); g.arc(x + (r() - 0.5) * 0.8 * u, y - (0.2 + r() * 0.45) * u, 0.05 * u, 0, 7); g.fill(); } }
}
export function bench(g, c, x0, x1, Z, col = '#d9773f') {
  shadow3(g, c, (x0 + x1) / 2, Z + 0.25, (x1 - x0) * 0.6, 0.35, 0.25);
  for (const x of [x0 + 0.12, x1 - 0.18]) { box3(g, c, { x0: x, x1: x + 0.06, y0: 0, y1: 0.45, z0: Z, z1: Z + 0.06 }, boxCols('#3a3346')); box3(g, c, { x0: x, x1: x + 0.06, y0: 0, y1: 0.9, z0: Z + 0.42, z1: Z + 0.48 }, boxCols('#3a3346')); }
  for (let i = 0; i < 3; i++) box3(g, c, { x0, x1, y0: 0.42, y1: 0.47, z0: Z + i * 0.15, z1: Z + i * 0.15 + 0.12 }, boxCols(col));
  for (let i = 0; i < 2; i++) box3(g, c, { x0, x1, y0: 0.58 + i * 0.16, y1: 0.7 + i * 0.16, z0: Z + 0.48, z1: Z + 0.52 }, boxCols(col));
}
export function park(g, c, t, o = {}) {
  const hz = sky(g, c, t, { sunX: 0.2, sunY: 0.5 });
  // far hills + tree line
  g.fillStyle = '#8fd27a'; g.beginPath(); g.moveTo(-E.W, hz + 2); for (let x = -E.W; x <= E.W * 2; x += 20) g.lineTo(x, hz - 40 - Math.sin(x * 0.004 + 1) * 34 - Math.sin(x * 0.011) * 12); g.lineTo(E.W * 2, hz + 2); g.closePath(); g.fill();
  // grass plane with mowing stripes
  quad3(g, c, [[-40, 0, c.z + 0.1], [40, 0, c.z + 0.1], [40, 0, 80], [-40, 0, 80]], '#6cc95a');
  g.save(); if (path3(g, c, [[-40, 0, c.z + 0.1], [40, 0, c.z + 0.1], [40, 0, 80], [-40, 0, 80]])) { g.clip(); for (let x = -20; x < 20; x += 1.6) quad3(g, c, [[x, 0.001, c.z + 0.1], [x + 0.8, 0.001, c.z + 0.1], [x + 0.8, 0.001, 80], [x, 0.001, 80]], 'rgba(255,255,255,.07)'); } g.restore();
  // path
  quad3(g, c, [[-0.9, 0.002, c.z + 0.1], [0.9, 0.002, c.z + 0.1], [3.5, 0.002, 30], [1.9, 0.002, 30]], '#f0d9a8');
  const items = [];
  for (const [X, Z, s, col] of [[-7, 18, 1.6, '#3fae4f'], [-3.5, 22, 1.8, '#4fbf5a'], [3.8, 20, 1.7, '#3a9e48'], [8, 16, 1.6, '#4fbf5a'], [-9, 10, 1.4, '#3a9e48'], [6.5, 9, 1.3, '#3fae4f']]) items.push({ z: Z, draw: (g) => treeB(g, c, X, Z, s, col) });
  for (const [X, Z] of [[-2.6, 6.5], [2.9, 6.0], [-4.2, 4.5]]) items.push({ z: Z, draw: (g) => bush(g, c, X, Z, 1.1) });
  (o.items || []).forEach(it => items.push(it));
  items.sort((a, b) => b.z - a.z).forEach(it => it.draw(g));
  FX.dust(g, t, { count: 14, color: '#ffffff', a: 0.4, size: 2, speed: 5, seed: 3 });
}
// city street: sidewalk + colourful shop facades behind
export function street(g, c, t, o = {}) {
  const hz = sky(g, c, t, { sunX: 0.85, sunY: 0.62, seed: 9 });
  const D = o.d || 7;
  // road in front of the camera + sidewalk + facades at z = D
  quad3(g, c, [[-30, 0, c.z + 0.1], [30, 0, c.z + 0.1], [30, 0, D], [-30, 0, D]], '#d9d2c8');
  g.save(); if (path3(g, c, [[-30, 0, c.z + 0.1], [30, 0, c.z + 0.1], [30, 0, D], [-30, 0, D]])) { g.clip(); for (let x = -12; x < 12; x += 0.9) line3(g, c, [x, 0, c.z + 0.1], [x, 0, D], 1.5, 'rgba(0,0,0,.1)'); for (let z = D; z > c.z; z -= 0.9) line3(g, c, [-30, 0, z], [30, 0, z], 1.5, 'rgba(0,0,0,.1)'); } g.restore();
  const cols = ['#ff8a5c', '#ffd23f', '#4fc3e8', '#ff6fa8', '#8fd27a', '#b48cff', '#ffb35c'];
  for (let i = -4; i <= 4; i++) { const x0 = i * 2.6 - 1.3, x1 = x0 + 2.55, h = 4.2 + ((i + 9) * 37 % 10) / 6, col = cols[(i + 10) % cols.length];
    box3(g, c, { x0, x1, y0: 0, y1: h, z0: D, z1: D + 3 }, boxCols(col));
    box3(g, c, { x0: x0 - 0.05, x1: x1 + 0.05, y0: h, y1: h + 0.18, z0: D - 0.05, z1: D + 3 }, boxCols(shade(col, -0.2)));
    for (let r2 = 0; r2 < 2; r2++) for (let k2 = 0; k2 < 2; k2++) { const wx = x0 + 0.35 + k2 * 1.1, wy = 2.4 + r2 * 1.2; if (wy + 0.8 > h) continue; quad3(g, c, [[wx, wy, D - 0.01], [wx + 0.75, wy, D - 0.01], [wx + 0.75, wy + 0.8, D - 0.01], [wx, wy + 0.8, D - 0.01]], '#bfe4ff'); line3(g, c, [wx + 0.375, wy, D - 0.02], [wx + 0.375, wy + 0.8, D - 0.02], 3, '#ffffff'); }
    // shop front + awning
    quad3(g, c, [[x0 + 0.25, 0, D - 0.01], [x1 - 0.25, 0, D - 0.01], [x1 - 0.25, 1.7, D - 0.01], [x0 + 0.25, 1.7, D - 0.01]], '#9fd6ff');
    for (let a = 0; a < 6; a++) quad3(g, c, [[x0 + 0.15 + a * 0.375, 1.85, D - 0.02], [x0 + 0.15 + (a + 1) * 0.375, 1.85, D - 0.02], [x0 + 0.15 + (a + 1) * 0.375, 2.2, D - 0.4], [x0 + 0.15 + a * 0.375, 2.2, D - 0.4]], a % 2 ? '#ffffff' : shade(col, -0.25));
  }
  const items = [];
  for (const X of [-5.2, 5.6]) items.push({ z: D - 0.6, draw: (g) => treeB(g, c, X, D - 0.6, 0.9, '#3fae4f') });
  (o.items || []).forEach(it => items.push(it));
  items.sort((a, b) => b.z - a.z).forEach(it => it.draw(g));
}
