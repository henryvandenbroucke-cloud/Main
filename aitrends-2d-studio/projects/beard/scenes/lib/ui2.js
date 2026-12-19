// lib/ui2.js — extra toon pieces for the trash-can short: tear-off calendar, virus blob, smoke poof, candle,
// chrysanthemum, person icon, trash-can icon, magnifying glass, tourist trash items.
import { E, clamp, lerp, ease, prog, alpha, shade, mix, rr, linGrad, radGrad, glow, rng } from '/engine/core.js';
import { INK } from './bean.js';
import { outlinedText, card } from './ui.js';

// tear-off calendar block. flip 0..1 = the top page tearing off (rotates up and away)
export function calendar(g, x, y, w, big, sub, o = {}) {
  const h = w * 1.05, { flip = 0, next = null, band = '#e8343a' } = o;
  const page = (g, str, s2) => {
    rr(g, x - w / 2, y, w, h, w * 0.06); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = w * 0.025; g.strokeStyle = INK; g.stroke();
    g.save(); rr(g, x - w / 2, y, w, h, w * 0.06); g.clip(); g.fillStyle = band; g.fillRect(x - w / 2, y, w, h * 0.24); g.restore();
    g.beginPath(); g.moveTo(x - w / 2, y + h * 0.24); g.lineTo(x + w / 2, y + h * 0.24); g.stroke();
    if (s2) outlinedText(g, s2, x, y + h * 0.13, { size: w * 0.13, color: '#ffffff', sw: w * 0.02, shadow: false });
    outlinedText(g, str, x, y + h * 0.62, { size: w * 0.36, color: INK, sw: 0.01, shadow: false, stroke: '#fff' });
  };
  // stack shadow
  rr(g, x - w / 2 + w * 0.03, y + w * 0.05, w, h, w * 0.06); g.fillStyle = alpha(INK, 0.3); g.fill();
  page(g, next ?? big, sub);
  if (flip > 0 && next != null) { g.save(); g.translate(x, y); g.scale(1, Math.cos(flip * Math.PI * 0.5)); g.rotate(-flip * 0.4); g.translate(-x, -y); g.globalAlpha *= 1 - flip * 0.6; page(g, big, sub); g.restore(); }
  // rings
  for (const dx of [-0.3, 0, 0.3]) { rr(g, x + dx * w - w * 0.03, y - w * 0.06, w * 0.06, w * 0.14, w * 0.03); g.fillStyle = '#c9cdd8'; g.fill(); g.lineWidth = w * 0.015; g.strokeStyle = INK; g.stroke(); }
}
// cute virus blob
export function virus(g, x, y, r, t, col = '#5fd068') {
  g.save(); g.translate(x, y); g.rotate(t * 0.8);
  g.strokeStyle = INK; g.lineWidth = r * 0.12; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; g.beginPath(); g.moveTo(Math.cos(a) * r, Math.sin(a) * r); g.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45); g.stroke();
    g.fillStyle = shade(col, -0.15); g.beginPath(); g.arc(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5, r * 0.2, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = radGrad(g, -r * 0.3, -r * 0.3, r * 0.1, r * 1.2, [shade(col, 0.35), col, shade(col, -0.2)]); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = r * 0.1; g.stroke();
  g.rotate(-t * 0.8); g.fillStyle = INK; for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * r * 0.32, -r * 0.1, r * 0.12, 0, 7); g.fill(); }
  g.lineWidth = r * 0.09; g.beginPath(); g.arc(0, r * 0.2, r * 0.22, 0.2, Math.PI - 0.2); g.stroke();
  g.restore();
}
// smoke poof: u 0..1 (expands + fades)
export function poof(g, x, y, r, u, seed = 1) {
  if (u <= 0 || u >= 1) return; const rn = rng(seed); g.save(); g.globalAlpha *= 1 - ease.in(u);
  for (let i = 0; i < 8; i++) { const a = rn() * Math.PI * 2, d = r * (0.3 + 0.9 * ease.out(u)) * (0.6 + rn() * 0.5), rr2 = r * (0.35 + 0.35 * rn()) * (0.6 + 0.6 * ease.out(u));
    g.fillStyle = i % 2 ? '#ffffff' : '#e6e3ee'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, rr2, 0, 7); g.fill(); g.lineWidth = r * 0.05; g.strokeStyle = alpha(INK, 0.6); g.stroke(); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, d = r * (0.8 + 1.1 * ease.out(u)); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.06 * (1 - u), 0, 7); g.fill(); }
  g.restore();
}
export function candle(g, x, y, s, lit, t, seed = 0) {
  rr(g, x - s * 0.18, y - s, s * 0.36, s, s * 0.06); g.fillStyle = linGrad(g, x - s * 0.18, 0, x + s * 0.18, 0, ['#ffffff', '#f2efe6', '#d9d4c8']); g.fill(); g.lineWidth = s * 0.04; g.strokeStyle = alpha(INK, 0.8); g.stroke();
  g.strokeStyle = INK; g.lineWidth = s * 0.03; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x, y - s * 1.1); g.stroke();
  if (lit > 0) { const f = 1 + 0.08 * Math.sin(t * 13 + seed * 3) + 0.05 * Math.sin(t * 21 + seed); g.save(); g.globalAlpha *= clamp(lit);
    glow(g, x, y - s * 1.3, s * 1.6, '#ffcf6a', 0.45);
    g.fillStyle = '#ffb02e'; g.beginPath(); g.ellipse(x, y - s * 1.28, s * 0.11 * f, s * 0.24 * f * lit, 0, 0, 7); g.fill();
    g.fillStyle = '#fff6c8'; g.beginPath(); g.ellipse(x, y - s * 1.24, s * 0.05 * f, s * 0.12 * f * lit, 0, 0, 7); g.fill(); g.restore(); }
}
// white chrysanthemum (Japanese mourning flower), centred at x,y with radius r
export function chrysanthemum(g, x, y, r, open = 1) {
  g.save(); g.translate(x, y);
  // stem + leaves
  g.strokeStyle = '#3f8a4a'; g.lineWidth = r * 0.08; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, r * 0.6); g.quadraticCurveTo(r * 0.15, r * 2, -r * 0.05, r * 3.2); g.stroke();
  g.fillStyle = '#4a9a54'; for (const [sx, yy] of [[-1, 1.6], [1, 2.3]]) { g.beginPath(); g.ellipse(sx * r * 0.35, r * yy, r * 0.38, r * 0.14, sx * 0.5, 0, 7); g.fill(); }
  for (let ring = 3; ring >= 0; ring--) { const n = 14 + ring * 4, R = r * (0.35 + ring * 0.2) * open;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + ring * 0.3; g.save(); g.rotate(a); g.fillStyle = mix('#ffffff', '#e8e4d8', ring * 0.1); g.beginPath(); g.ellipse(R * 0.6, 0, R * 0.5, r * 0.07, 0, 0, 7); g.fill(); g.strokeStyle = alpha('#9a9488', 0.6); g.lineWidth = r * 0.015; g.stroke(); g.restore(); } }
  g.fillStyle = '#f4e6a8'; g.beginPath(); g.arc(0, 0, r * 0.16 * open, 0, 7); g.fill();
  g.restore();
}
export function personIcon(g, x, y, s, col = '#ffffff') {
  g.fillStyle = col; g.beginPath(); g.arc(x, y - s * 0.62, s * 0.2, 0, 7); g.fill();
  rr(g, x - s * 0.24, y - s * 0.38, s * 0.48, s * 0.42, s * 0.18); g.fill();
}
// simple public trash-can icon (front)
export function binIcon(g, x, y, s, o = {}) {
  const { col = '#8f9aa8', lid = '#5a6474' } = o; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x - s * 0.4, y - s * 0.75); g.lineTo(x + s * 0.4, y - s * 0.75); g.lineTo(x + s * 0.32, y); g.lineTo(x - s * 0.32, y); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = s * 0.06; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha(INK, 0.5); g.lineWidth = s * 0.04; for (const dx of [-0.15, 0, 0.15]) { g.beginPath(); g.moveTo(x + dx * s, y - s * 0.62); g.lineTo(x + dx * s * 0.85, y - s * 0.12); g.stroke(); }
  rr(g, x - s * 0.48, y - s * 0.9, s * 0.96, s * 0.16, s * 0.06); g.fillStyle = lid; g.fill(); g.lineWidth = s * 0.06; g.strokeStyle = INK; g.stroke();
  rr(g, x - s * 0.12, y - s * 1.0, s * 0.24, s * 0.1, s * 0.04); g.fill(); g.stroke();
}
export function magnifier(g, x, y, r, rot = -0.7, inside = null) {
  g.save(); g.translate(x, y); g.rotate(rot);
  rr(g, r * 0.95, -r * 0.16, r * 1.2, r * 0.32, r * 0.12); g.fillStyle = '#8a4e2c'; g.fill(); g.lineWidth = r * 0.07; g.strokeStyle = INK; g.stroke();
  g.rotate(-rot);
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); g.fillStyle = 'rgba(210,240,255,.35)'; g.fillRect(-r, -r, r * 2, r * 2); if (inside) inside(g); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(-r * 0.35, -r * 0.4, r * 0.35, r * 0.18, -0.7, 0, 7); g.fill(); g.restore();
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.lineWidth = r * 0.16; g.strokeStyle = INK; g.stroke(); g.lineWidth = r * 0.09; g.strokeStyle = '#ffd23f'; g.stroke();
  g.restore();
}
// small trash items tourists hold: 'cup' | 'can' | 'wrapper' | 'bottle'
export function trashItem(g, x, y, s, kind, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = Math.max(1.2, s * 0.07);
  if (kind === 'cup') { g.beginPath(); g.moveTo(-s * 0.3, -s * 0.5); g.lineTo(s * 0.3, -s * 0.5); g.lineTo(s * 0.22, s * 0.5); g.lineTo(-s * 0.22, s * 0.5); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.stroke();
    g.fillStyle = '#3fbf5f'; g.beginPath(); g.arc(0, 0, s * 0.16, 0, 7); g.fill(); rr(g, -s * 0.34, -s * 0.62, s * 0.68, s * 0.14, s * 0.05); g.fillStyle = '#e8e4f0'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(s * 0.06, -s * 0.62); g.lineTo(s * 0.18, -s * 0.95); g.lineWidth = s * 0.08; g.strokeStyle = '#ff6fa8'; g.stroke(); }
  else if (kind === 'can') { rr(g, -s * 0.22, -s * 0.42, s * 0.44, s * 0.84, s * 0.1); g.fillStyle = '#ef4b4b'; g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(-s * 0.2, -s * 0.08, s * 0.4, s * 0.14); g.fillStyle = '#c9cdd8'; g.beginPath(); g.ellipse(0, -s * 0.42, s * 0.2, s * 0.05, 0, 0, 7); g.fill(); g.stroke(); }
  else if (kind === 'wrapper') { g.beginPath(); g.moveTo(-s * 0.4, -s * 0.2); g.lineTo(-s * 0.1, -s * 0.32); g.lineTo(s * 0.35, -s * 0.18); g.lineTo(s * 0.42, s * 0.2); g.lineTo(0, s * 0.3); g.lineTo(-s * 0.36, s * 0.18); g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.stroke(); g.fillStyle = '#ff7a2a'; g.beginPath(); g.arc(0, 0, s * 0.1, 0, 7); g.fill(); }
  g.restore();
}
