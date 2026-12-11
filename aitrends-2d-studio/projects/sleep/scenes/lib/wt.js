// lib/wt.js — small helpers shared by the window-tax shots: depth-sorted bean items, coins, bills, stamps, ledgers.
import { E, ease, prog, lerp, clamp, alpha, shade, rr, linGrad, radGrad, glow } from '/engine/core.js';
import { drawBean, INK } from './bean.js';
import { P, beanS } from './p3.js';
import { outlinedText, card } from './ui.js';

export const bean = (c, X, Z, o) => ({ z: Z, draw: (g) => { const [x, y] = P(c, X, o.Y || 0, Z); drawBean(g, { x, y, s: beanS(c, Z) * (o.scale || 1), ...o }); } });

export function coin(g, x, y, r, spin = 0, a = 1) {
  const sx = Math.max(0.12, Math.abs(Math.cos(spin))); g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(sx, 1);
  g.fillStyle = '#ffc93a'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.1; g.stroke();
  g.strokeStyle = '#e8a020'; g.lineWidth = r * 0.06; g.beginPath(); g.arc(0, 0, r * 0.75, 0, 7); g.stroke();
  if (sx > 0.4) { g.fillStyle = '#d88a10'; g.font = `700 ${r * 1.05}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('£', 0, r * 0.05); }
  g.restore();
}
// parchment bill / scroll: w wide, h tall (unrolled part), with ruled lines and a total
export function bill(g, x, y, w, h, o = {}) {
  const { title = 'WINDOW TAX', total = null, rot = 0, lines = null } = o;
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = alpha('#000', 0.25); rr(g, -w / 2 + 8, 10, w, h, 10); g.fill();
  g.fillStyle = linGrad(g, -w / 2, 0, w / 2, 0, ['#f3e2bc', '#fbf0d6', '#eedaae']); rr(g, -w / 2, 0, w, h, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#8a5a2a'; g.font = `700 ${w * 0.11}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, 0, w * 0.12);
  g.strokeStyle = alpha('#8a5a2a', 0.45); g.lineWidth = 3; const n = lines ?? Math.max(1, Math.floor((h - w * 0.4) / (w * 0.1)));
  for (let i = 0; i < n; i++) { const yy = w * 0.26 + i * w * 0.1; if (yy > h - w * 0.2) break; g.beginPath(); g.moveTo(-w * 0.36, yy); g.lineTo(w * (0.1 + 0.25 * ((i * 7) % 3) / 2), yy); g.stroke(); }
  if (total != null) { g.fillStyle = '#c0281e'; g.font = `700 ${w * 0.13}px Fredoka`; g.fillText(total, 0, h - w * 0.1); }
  // rolled ends
  for (const yy of [0, h]) { g.fillStyle = '#e2c68e'; rr(g, -w / 2 - 6, yy - 12, w + 12, 24, 12); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); }
  g.restore();
}
// rubber stamp that slams down: k 0..1 (scale from big to 1), text, colour
export function stamp(g, x, y, k, text, col = '#d8302a', rot = -0.18, size = 120) {
  if (k <= 0) return; const s = lerp(2.2, 1, ease.out(clamp(k))), a = clamp(k * 3);
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.font = `700 ${size}px Fredoka`; const w = g.measureText(text).width + size * 0.6, h = size * 1.35;
  g.strokeStyle = col; g.lineWidth = size * 0.1; rr(g, -w / 2, -h / 2, w, h, size * 0.18); g.stroke();
  g.lineWidth = size * 0.04; rr(g, -w / 2 + size * 0.12, -h / 2 + size * 0.12, w - size * 0.24, h - size * 0.24, size * 0.12); g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, size * 0.05);
  g.restore();
}
// sepia/parchment full-frame backdrop
export function parchment(g, t, o = {}) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, [o.c1 || '#f3e3c0', o.c2 || '#e8d0a0']); g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.45, E.H * 0.2, E.H * 0.8, ['rgba(120,70,20,0)', 'rgba(120,70,20,.35)']); g.fillRect(0, 0, E.W, E.H);
}
