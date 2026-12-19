// lib/map.js — a simple cartoon map of Great Britain (lon/lat outline), plus a drop pin.
import { E, ease, prog, lerp, clamp, alpha, rr, linGrad, radGrad } from '/engine/core.js';
import { INK } from './bean.js';
import { outlinedText, card } from './ui.js';

// rough coastline, clockwise from Thurso (lon, lat)
const GB = [[-3.5, 58.6], [-3.0, 58.65], [-3.1, 58.3], [-3.8, 58.0], [-4.1, 57.6], [-3.4, 57.7], [-2.0, 57.7], [-1.8, 57.5], [-2.1, 57.15], [-2.5, 56.7],
  [-2.8, 56.45], [-2.6, 56.3], [-3.1, 56.1], [-2.5, 56.0], [-2.0, 55.8], [-1.6, 55.4], [-1.4, 54.95], [-1.2, 54.6], [-0.6, 54.5], [-0.2, 54.1],
  [0.1, 53.6], [0.3, 53.2], [0.05, 52.9], [0.5, 52.95], [1.0, 52.95], [1.75, 52.6], [1.7, 52.1], [1.0, 51.8], [0.6, 51.5], [1.4, 51.35],
  [1.4, 51.1], [0.9, 50.95], [0.2, 50.75], [-0.8, 50.75], [-1.3, 50.82], [-2.0, 50.6], [-2.5, 50.6], [-3.4, 50.6], [-3.6, 50.25], [-4.2, 50.35],
  [-5.0, 50.0], [-5.7, 50.05], [-5.0, 50.55], [-4.5, 50.9], [-4.2, 51.2], [-3.4, 51.2], [-3.0, 51.35], [-2.65, 51.6], [-3.2, 51.45], [-3.9, 51.55],
  [-4.3, 51.62], [-5.2, 51.75], [-4.6, 52.1], [-4.1, 52.5], [-4.1, 52.9], [-4.75, 52.8], [-4.3, 53.1], [-4.6, 53.4], [-3.8, 53.3], [-3.1, 53.3],
  [-3.0, 53.45], [-3.0, 53.75], [-2.9, 54.1], [-3.5, 54.5], [-3.4, 54.9], [-3.9, 54.8], [-4.9, 54.65], [-5.1, 55.0], [-4.65, 55.45], [-4.9, 55.9],
  [-5.6, 55.3], [-5.6, 56.0], [-6.2, 56.7], [-5.7, 57.0], [-5.8, 57.6], [-5.2, 58.2], [-5.0, 58.6], [-4.4, 58.55]];
const ISLES = [[-6.5, 58.1, 0.45, 0.35, -0.5], [-6.2, 57.3, 0.3, 0.22, 0.3], [-4.5, 54.22, 0.2, 0.13, 0.6], [-1.3, 50.67, 0.22, 0.08, 0], [-6.0, 55.8, 0.18, 0.15, 0], [-6.1, 56.45, 0.3, 0.18, 0.2]];
const LON0 = -2.2, LAT0 = 54.4, KX = 0.588;
// map projection: (lon, lat) -> screen, map centred on (cx, cy) with s px per degree of latitude
export const proj = (lon, lat, cx, cy, s) => [cx + (lon - LON0) * KX * s, cy - (lat - LAT0) * s];
export const LUDLOW = [-2.72, 52.37];

export function sea(g, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#8fd0e8', '#5aa8d0']); g.fillRect(0, 0, E.W, E.H);
  g.strokeStyle = alpha('#ffffff', 0.35); g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const x = (i * 397) % E.W + Math.sin(t * 1.5 + i) * 12, y = (i * 211) % E.H; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 22, y - 12, x + 44, y); g.quadraticCurveTo(x + 66, y + 12, x + 88, y); g.stroke(); }
}
function path(g, pts) {
  const n = pts.length; g.beginPath();
  for (let i = 0; i <= n; i++) { const a = pts[i % n], b = pts[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; i ? g.quadraticCurveTo(a[0], a[1], m[0], m[1]) : g.moveTo(m[0], m[1]); }
  g.closePath();
}
export function drawGB(g, cx, cy, s, o = {}) {
  const pts = GB.map(([lo, la]) => proj(lo, la, cx, cy, s)), land = o.land || '#8cc96a';
  // drop shadow + shallow-water halo
  g.save(); g.translate(s * 0.04, s * 0.07); path(g, pts); g.fillStyle = alpha('#1a3a5a', 0.3); g.fill(); g.restore();
  path(g, pts); g.strokeStyle = alpha('#ffffff', 0.45); g.lineWidth = s * 0.18; g.lineJoin = 'round'; g.stroke();
  path(g, pts); g.fillStyle = linGrad(g, 0, cy - 4.5 * s, 0, cy + 4.5 * s, [o.land2 || '#a8d880', land]); g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(4, s * 0.045); g.stroke();
  for (const [lo, la, rx, ry, r] of ISLES) { const [x, y] = proj(lo, la, cx, cy, s); g.beginPath(); g.ellipse(x, y, rx * KX * s, ry * s, r, 0, 7); g.fillStyle = land; g.fill(); g.stroke(); }
  // a few hills for texture
  g.fillStyle = alpha('#5a9a48', 0.5);
  for (const [lo, la] of [[-4.5, 57.0], [-3.6, 56.6], [-3.2, 54.5], [-2.1, 54.2], [-3.8, 52.6], [-3.6, 53.0], [-1.8, 53.3]]) { const [x, y] = proj(lo, la, cx, cy, s); g.beginPath(); g.moveTo(x - s * 0.25, y); g.quadraticCurveTo(x, y - s * 0.35, x + s * 0.25, y); g.closePath(); g.fill(); }
}
// map pin dropping from above with a bounce; k = 0..1 drop progress
export function pin(g, x, y, k, size = 70, col = '#e8302a', label = null) {
  if (k <= 0) return; const drop = ease.outBack(clamp(k)), yy = lerp(y - 500, y, drop), sq = 1 + 0.15 * Math.sin(clamp(k) * Math.PI) * (k > 0.7 ? 1 : 0);
  g.save(); g.fillStyle = alpha('#000', 0.3 * drop); g.beginPath(); g.ellipse(x, y, size * 0.35, size * 0.12, 0, 0, 7); g.fill();
  g.translate(x, yy); g.scale(1 / sq, sq);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-size * 0.25, -size * 0.55, -size * 0.55, -size * 0.8, -size * 0.55, -size * 1.1); g.arc(0, -size * 1.1, size * 0.55, Math.PI, 0); g.bezierCurveTo(size * 0.55, -size * 0.8, size * 0.25, -size * 0.55, 0, 0); g.closePath();
  g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = size * 0.09; g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, -size * 1.1, size * 0.22, 0, 7); g.fill(); g.stroke();
  if (label) outlinedText(g, label, 0, -size * 1.1, { size: size * 0.5, color: INK, sw: 0.01, shadow: false, stroke: '#fff' });
  g.restore();
}
