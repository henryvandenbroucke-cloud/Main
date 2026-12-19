// lib/blue.js — shared bits for the blue-light shots: word times, small props (tags, stamps, badges, paint pots, leaf,
// apple, greens, crate, law book, comment box, confetti, warning sign).
import { E, clamp, lerp, ease, prog, alpha, shade, mix, rr, linGrad, radGrad, glow, rng } from '/engine/core.js';
import { INK } from './bean.js';
import { outlinedText, card, popK } from './ui.js';
import { JP } from '../sets/street.js';

// word start times (s) from timeline/words.json
export const W = {
  green: 1.80, BLUE: 3.60, look: 4.76, japans: 5.98, strange: 7.68, bluegreen: 8.20, ao1: 10.78, word1: 11.50, blue1: 11.90,
  why: 12.58, used: 15.34, ONE: 15.84, ao2: 17.10, blue2: 17.60, AND: 17.94, green2: 18.38, fresh: 19.36, aoba: 20.42,
  apples: 20.94, aoringo: 22.14, leafy: 23.06, aona: 24.26, all: 25.16, blueAll: 25.72, when: 26.10, first: 27.24,
  arrived: 28.58, tokyo: 29.08, y1930: 29.68, plain: 31.08, green3: 31.38, people: 32.24, blue3: 32.96, anyway: 33.20,
  y1947: 34.34, became: 35.72, law: 36.06, go: 36.98, ao3: 37.92, Blue4: 38.56, one: 39.70, problem: 40.04, around: 41.04,
  world: 41.44, go2: 42.30, green4: 43.40, y1973: 44.70, japan3: 46.14, sneaky: 47.04, fix: 47.42, keep: 48.46,
  green5: 49.02, but: 49.70, BLUEST: 50.56, possible: 51.52, tech: 53.28, offic: 54.64, everybody: 55.42, wins: 56.14,
  tell: 57.28, what: 57.94, color: 58.14, YOU: 58.58, comment: 59.80, word2: 60.22, bet: 61.10, agree: 61.88, just: 62.74, remember: 62.92,
};
export const rel = (info, w) => w - info.shot.start;
export const u01 = (t, info) => clamp(t / info.dur);

// warm studio backdrop with a soft sunburst
export function studioBack(g, t, c1 = '#ffe7b8', c2 = '#f6b97a', cy = E.H * 0.42) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, [c1, c2]); g.fillRect(-60, -60, E.W + 120, E.H + 120);
  g.save(); g.globalAlpha = 0.22; g.translate(E.W / 2, cy); g.rotate(t * 0.08);
  for (let i = 0; i < 20; i++) { g.rotate(Math.PI / 10); g.fillStyle = i % 2 ? '#ffffff' : alpha('#ffffff', 0); g.beginPath(); g.moveTo(0, 0); g.lineTo(2400, -190); g.lineTo(2400, 190); g.closePath(); g.fill(); }
  g.restore();
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.5, E.H * 0.3, E.H * 0.85, [alpha('#000', 0), alpha('#5a2a10', 0.25)]); g.fillRect(0, 0, E.W, E.H);
}
// pill badge (years, places)
export function badge(g, x, y, text, k, o = {}) {
  if (k <= 0) return; const s = ease.outBack(clamp(k)), size = o.size || 74;
  g.save(); g.translate(x, y); g.rotate(o.rot ?? -0.05); g.scale(s, s);
  g.font = `700 ${size}px Fredoka`; const w = g.measureText(text).width + size * 0.9;
  card(g, -w / 2, -size * 0.75, w, size * 1.5, { r: size * 0.75, fill: o.fill || '#e8343a', lw: 7 });
  outlinedText(g, text, 0, size * 0.04, { size, color: '#ffffff', sw: size * 0.14, shadow: false });
  g.restore();
}
// paper tag with a string hole (labels for words)
export function tag(g, x, y, text, k, o = {}) {
  if (k <= 0) return; const s = ease.outBack(clamp(k)), size = o.size || 64;
  g.save(); g.translate(x, y); g.rotate(o.rot ?? -0.06); g.scale(s, s);
  g.font = `700 ${size}px Fredoka`; const w = g.measureText(text).width + size * 1.3, h = size * 1.45;
  g.fillStyle = alpha(INK, 0.3); g.beginPath(); g.moveTo(-w / 2 + 6, -h / 2 + 10); g.lineTo(w / 2 + 6, -h / 2 + 10); g.lineTo(w / 2 + 6, h / 2 + 10); g.lineTo(-w / 2 + 6, h / 2 + 10); g.lineTo(-w / 2 - size * 0.4 + 6, 10); g.closePath(); g.fill();
  g.fillStyle = o.fill || '#fff6de'; g.beginPath(); g.moveTo(-w / 2, -h / 2); g.lineTo(w / 2, -h / 2); g.lineTo(w / 2, h / 2); g.lineTo(-w / 2, h / 2); g.lineTo(-w / 2 - size * 0.4, 0); g.closePath(); g.fill();
  g.lineWidth = 6; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.arc(-w / 2 + size * 0.05, 0, size * 0.12, 0, 7); g.fillStyle = INK; g.fill();
  outlinedText(g, text, size * 0.25, size * 0.04, { size, color: o.color || '#1e78d8', stroke: '#ffffff', sw: size * 0.12, shadow: false });
  g.restore();
}
// round rubber stamp with 青 (ao); k 0..1 slam progress
export function aoStamp(g, x, y, k, r = 110, rot = -0.2, col = '#1e78d8') {
  if (k <= 0) return; const s = lerp(2.3, 1, ease.out(clamp(k))), a = clamp(k * 3);
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = alpha('#ffffff', 0.85); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.strokeStyle = col; g.lineWidth = r * 0.1; g.beginPath(); g.arc(0, 0, r * 0.92, 0, 7); g.stroke(); g.lineWidth = r * 0.04; g.beginPath(); g.arc(0, 0, r * 0.74, 0, 7); g.stroke();
  g.fillStyle = col; g.font = `700 ${r * 0.95}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('青', 0, r * 0.04);
  g.restore();
}
// rectangular rubber stamp (word), slams from big
export function wordStamp(g, x, y, k, text, col = '#d8302a', rot = -0.14, size = 100, sub = null) {
  if (k <= 0) return; const s = lerp(2.2, 1, ease.out(clamp(k))), a = clamp(k * 3);
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.font = `700 ${size}px Fredoka`; const w = g.measureText(text).width + size * 0.7, h = size * (sub ? 1.85 : 1.35);
  g.fillStyle = alpha('#ffffff', 0.9); rr(g, -w / 2, -h / 2, w, h, size * 0.18); g.fill();
  g.strokeStyle = col; g.lineWidth = size * 0.1; rr(g, -w / 2, -h / 2, w, h, size * 0.18); g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, sub ? -size * 0.2 : size * 0.05);
  if (sub) { g.font = `700 ${size * 0.42}px Fredoka`; g.fillText(sub, 0, size * 0.55); }
  g.restore();
}
// green tick in a circle
export function tick(g, x, y, r, k, rot = 0) {
  if (k <= 0) return; const s = ease.outBack(clamp(k));
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = alpha(INK, 0.3); g.beginPath(); g.arc(5, 9, r, 0, 7); g.fill();
  g.fillStyle = '#3fbf4f'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.lineWidth = r * 0.1; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = r * 0.2; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-r * 0.45, 0); g.lineTo(-r * 0.12, r * 0.35); g.lineTo(r * 0.48, -r * 0.35); g.stroke();
  g.restore();
}
// red cross
export function cross(g, x, y, r, k) {
  if (k <= 0) return; const u = ease.out(clamp(k)); g.save(); g.strokeStyle = '#e8343a'; g.lineCap = 'round'; g.lineWidth = r * 0.24;
  g.shadowColor = alpha(INK, 0.4); g.shadowOffsetY = 6;
  g.beginPath(); g.moveTo(x - r, y - r); g.lineTo(x - r + 2 * r * clamp(u * 2), y - r + 2 * r * clamp(u * 2)); g.stroke();
  if (u > 0.5) { g.beginPath(); g.moveTo(x + r, y - r); g.lineTo(x + r - 2 * r * clamp(u * 2 - 1), y - r + 2 * r * clamp(u * 2 - 1)); g.stroke(); }
  g.restore();
}
// paint pot (tin can) tilted by `tilt` radians around its rim; pour 0..1 draws a paint stream to (tx, ty)
export function paintPot(g, x, y, s, col, label, tilt = 0, pour = 0, tx = 0, ty = 0) {
  if (pour > 0) { const lx = x + Math.cos(tilt) * s * 0.55 * Math.sign(tilt || 1), ly = y - s * 0.55;
    g.strokeStyle = col; g.lineCap = 'round'; g.lineWidth = s * 0.16 * Math.min(1, pour * 3); g.beginPath(); g.moveTo(lx, ly); g.quadraticCurveTo(lerp(lx, tx, 0.3), ly - s * 0.1, lerp(lx, tx, 1), lerp(ly, ty, clamp(pour * 1.6))); g.stroke(); }
  g.save(); g.translate(x, y); g.rotate(tilt);
  const w = s, h = s * 1.05;
  rr(g, -w / 2, -h / 2, w, h, s * 0.08); g.fillStyle = linGrad(g, -w / 2, 0, w / 2, 0, ['#e8ecf2', '#c4cad6', '#9aa2b2']); g.fill(); g.lineWidth = s * 0.05; g.strokeStyle = INK; g.stroke();
  g.fillStyle = col; rr(g, -w / 2 + s * 0.02, -h * 0.12, w - s * 0.04, h * 0.48, 4); g.fill();
  if (label) outlinedText(g, label, 0, h * 0.12, { size: s * 0.24, color: '#ffffff', sw: s * 0.05, shadow: false });
  g.fillStyle = col; g.beginPath(); g.ellipse(0, -h / 2, w / 2, s * 0.12, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = shade(col, -0.2); g.beginPath(); g.ellipse(0, -h / 2, w * 0.4, s * 0.08, 0, 0, 7); g.fill();
  // drips
  g.fillStyle = col; for (const dx of [-0.3, 0.12]) { rr(g, dx * w, -h / 2, s * 0.08, s * 0.22, s * 0.04); g.fill(); }
  g.restore();
}
// bucket labelled 青 with a fill level 0..1 and colour
export function bucket(g, x, y, s, fill, col) {
  const w = s * 1.3, h = s * 1.1;
  g.fillStyle = alpha(INK, 0.25); g.beginPath(); g.ellipse(x + 8, y + h / 2 + 14, w * 0.6, s * 0.12, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(x - w / 2, y - h / 2); g.lineTo(x + w / 2, y - h / 2); g.lineTo(x + w * 0.4, y + h / 2); g.lineTo(x - w * 0.4, y + h / 2); g.closePath();
  g.fillStyle = linGrad(g, x - w / 2, 0, x + w / 2, 0, ['#f4f6fa', '#d0d6e2', '#a8b0c0']); g.fill(); g.lineWidth = s * 0.05; g.strokeStyle = INK; g.stroke();
  // paint surface
  g.fillStyle = col; g.beginPath(); g.ellipse(x, y - h / 2, w / 2, s * 0.16, 0, 0, 7); g.fill(); g.stroke();
  if (fill > 0) { g.fillStyle = shade(col, 0.15); g.beginPath(); g.ellipse(x, y - h / 2, w * 0.45 * clamp(fill), s * 0.12 * clamp(fill), 0, 0, 7); g.fill(); }
  g.fillStyle = INK; g.font = `700 ${s * 0.62}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('青', x, y + h * 0.1);
  // handle
  g.strokeStyle = INK; g.lineWidth = s * 0.05; g.beginPath(); g.arc(x, y - h / 2, w * 0.58, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
}
export function leaf(g, x, y, s, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.strokeStyle = INK; g.lineWidth = s * 0.04; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-s * 0.7, 0); g.quadraticCurveTo(-s * 0.1, -s * 0.55, s * 0.6, -s * 0.05); g.quadraticCurveTo(-s * 0.05, s * 0.5, -s * 0.7, 0); g.closePath();
  g.fillStyle = linGrad(g, -s * 0.6, -s * 0.4, s * 0.5, s * 0.4, ['#7ee06a', '#3fb54a', '#2a8a3a']); g.fill(); g.stroke();
  g.strokeStyle = alpha('#1f6a2a', 0.8); g.lineWidth = s * 0.025; g.beginPath(); g.moveTo(-s * 0.85, s * 0.05); g.lineTo(s * 0.5, -s * 0.04); g.stroke();
  for (const u of [-0.4, -0.1, 0.2]) { g.beginPath(); g.moveTo(u * s, 0); g.lineTo(u * s + s * 0.18, -s * 0.2); g.moveTo(u * s, 0); g.lineTo(u * s + s * 0.18, s * 0.18); g.stroke(); }
  g.fillStyle = alpha('#ffffff', 0.3); g.beginPath(); g.ellipse(-s * 0.15, -s * 0.16, s * 0.25, s * 0.06, -0.3, 0, 7); g.fill();
  g.restore();
}
export function apple(g, x, y, s, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = INK; g.lineWidth = s * 0.04;
  g.beginPath(); g.moveTo(0, -s * 0.32); g.bezierCurveTo(s * 0.35, -s * 0.6, s * 0.75, -s * 0.2, s * 0.5, s * 0.3); g.bezierCurveTo(s * 0.35, s * 0.6, s * 0.1, s * 0.5, 0, s * 0.45);
  g.bezierCurveTo(-s * 0.1, s * 0.5, -s * 0.35, s * 0.6, -s * 0.5, s * 0.3); g.bezierCurveTo(-s * 0.75, -s * 0.2, -s * 0.35, -s * 0.6, 0, -s * 0.32); g.closePath();
  g.fillStyle = radGrad(g, -s * 0.2, -s * 0.15, s * 0.05, s * 0.7, ['#d6ff8a', '#8ad63a', '#4a9a22']); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(0, -s * 0.3); g.quadraticCurveTo(s * 0.02, -s * 0.5, s * 0.1, -s * 0.6); g.lineWidth = s * 0.05; g.stroke();
  g.fillStyle = '#3fb54a'; g.beginPath(); g.ellipse(s * 0.2, -s * 0.5, s * 0.16, s * 0.07, -0.5, 0, 7); g.fill(); g.lineWidth = s * 0.03; g.stroke();
  g.fillStyle = alpha('#ffffff', 0.45); g.beginPath(); g.ellipse(-s * 0.28, -s * 0.12, s * 0.08, s * 0.14, 0.4, 0, 7); g.fill();
  g.restore();
}
export function greens(g, x, y, s, rot = 0) {   // a bunch of leafy greens (komatsuna) tied with a band
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = INK; g.lineWidth = s * 0.035;
  for (const [a, l, c] of [[-0.45, 0.9, '#3fa84a'], [0.4, 0.95, '#4fbf52'], [-0.15, 1.05, '#5fd060'], [0.15, 1.0, '#48b04c']]) {
    g.save(); g.rotate(a); g.fillStyle = '#e8f6d0'; rr(g, -s * 0.05, -s * 0.1, s * 0.1, s * 0.6, s * 0.04); g.fill(); g.stroke();
    g.fillStyle = c; g.beginPath(); g.ellipse(0, -s * 0.1 - s * l * 0.42, s * 0.24, s * l * 0.42, 0, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = alpha('#1f6a2a', 0.7); g.beginPath(); g.moveTo(0, -s * 0.1); g.lineTo(0, -s * 0.1 - s * l * 0.75); g.stroke(); g.strokeStyle = INK; g.restore(); }
  g.fillStyle = '#e8343a'; rr(g, -s * 0.2, s * 0.14, s * 0.4, s * 0.1, s * 0.03); g.fill(); g.stroke();
  g.restore();
}
// wooden shipping crate; lid 0..1 lifts off and flips away
export function crate(g, x, y, w, h, lid, label = 'U.S.A.') {
  g.fillStyle = alpha(INK, 0.3); g.beginPath(); g.ellipse(x + 10, y + h / 2 + 10, w * 0.6, w * 0.08, 0, 0, 7); g.fill();
  rr(g, x - w / 2, y - h / 2, w, h, 8); g.fillStyle = linGrad(g, x - w / 2, 0, x + w / 2, 0, ['#d8a868', '#c08a48', '#a8743a']); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha('#6a4420', 0.6); g.lineWidth = 3; for (let i = 1; i < 5; i++) { const yy = y - h / 2 + (h * i) / 5; g.beginPath(); g.moveTo(x - w / 2 + 6, yy); g.lineTo(x + w / 2 - 6, yy); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(x - w / 2, y - h / 2); g.lineTo(x + w / 2, y + h / 2); g.stroke();
  g.save(); g.translate(x, y + h * 0.05); g.rotate(-0.06); g.font = `700 ${w * 0.17}px Fredoka`; { const lw = g.measureText(label).width + w * 0.12; rr(g, -lw / 2, -w * 0.12, lw, w * 0.24, 10); g.fillStyle = '#f3e2bc'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); } g.fillStyle = alpha('#1b3a7a', 0.9); g.font = `700 ${w * 0.17}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, 0); g.restore();
  // lid
  const u = ease.out(clamp(lid)); if (u > 0.98) return; g.save(); g.globalAlpha *= 1 - clamp((u - 0.6) / 0.38); g.translate(x + w * 0.9 * u, y - h / 2 - 14 - h * 0.7 * u); g.rotate(0.35 * u);
  rr(g, -w / 2 - 10, -16, w + 20, 32, 8); g.fillStyle = '#c99858'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.restore();
}
// open law book seen from above; page writes progressively. o.title, o.write (0..1)
export function lawBook(g, x, y, w, o = {}) {
  const h = w * 0.66;
  g.fillStyle = alpha(INK, 0.35); rr(g, x - w / 2 + 10, y - h / 2 + 16, w, h, 18); g.fill();
  rr(g, x - w / 2 - 14, y - h / 2 - 10, w + 28, h + 22, 20); g.fillStyle = '#7a2a2a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(x, y - h / 2); g.lineTo(x + sx * w / 2, y - h / 2 + 6); g.lineTo(x + sx * w / 2, y + h / 2); g.lineTo(x, y + h / 2 - 6); g.closePath(); g.fillStyle = sx < 0 ? '#f7efd8' : '#fbf5e4'; g.fill(); g.lineWidth = 5; g.stroke(); }
  g.strokeStyle = alpha('#8a6a3a', 0.45); g.lineWidth = 3;
  for (let i = 0; i < 9; i++) { const yy = y - h / 2 + h * 0.24 + i * h * 0.08; g.beginPath(); g.moveTo(x - w * 0.44, yy); g.lineTo(x - w * 0.06 - (i % 3) * 18, yy); g.stroke(); }
  g.fillStyle = '#5a3a1a'; g.font = `700 ${w * 0.05}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(o.title || '道路交通取締法', x - w * 0.25, y - h / 2 + h * 0.12);
  g.font = `700 ${w * 0.035}px Fredoka`; g.fillText(o.sub || 'ROAD TRAFFIC LAW · 1947', x - w * 0.25, y - h / 2 + h * 0.2);
  // right page: big 青 = GO written stroke by stroke (clip reveal left->right)
  const wr = clamp(o.write ?? 1); if (wr > 0) { g.save(); g.beginPath(); g.rect(x + w * 0.04, y - h / 2, w * 0.44 * wr, h); g.clip();
    g.fillStyle = '#1b1a22'; g.font = `700 ${w * 0.17}px ${JP}`; g.fillText('青', x + w * 0.14, y - h * 0.05);
    g.font = `700 ${w * 0.085}px Fredoka`; g.fillText('= GO', x + w * 0.34, y - h * 0.04); g.restore(); }
}
// comment box with typing (screen space). lines: [[t0, text], ...] — text types in, then is deleted before the next one
export function commentBox(g, x, y, w, t, lines, o = {}) {
  const h = 150; card(g, x - w / 2, y - h / 2, w, h, { r: 40, lw: 7 });
  g.beginPath(); g.arc(x - w / 2 + 80, y, 44, 0, 7); g.fillStyle = '#ff7a2a'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  let txt = '', cur = null;
  for (let i = 0; i < lines.length; i++) { const [t0, s] = lines[i], tn = i + 1 < lines.length ? lines[i + 1][0] : 1e9; if (t < t0) break; cur = [t0, s, tn]; }
  if (cur) { const [t0, s, tn] = cur, typed = Math.floor(clamp((t - t0) / (0.09 * s.length)) * s.length), del = tn < 1e8 ? Math.floor(clamp((t - (tn - 0.25)) / 0.25) * s.length) : 0; txt = s.slice(0, Math.max(0, typed - del)); }
  g.save(); g.font = '700 70px Fredoka'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = o.color ? o.color(txt) : INK;
  const tx = x - w / 2 + 150; g.fillText(txt || '', tx, y + 4);
  if (Math.floor(t * 2.4) % 2 === 0) { const cw = g.measureText(txt).width; g.fillStyle = INK; g.fillRect(tx + cw + 6, y - 34, 6, 70); }
  if (!txt) { g.fillStyle = alpha(INK, 0.35); g.fillText('Add a comment...', tx + 20, y + 4); }
  g.restore();
}
export function confetti(g, t, t0, o = {}) {
  if (t < t0) return; const r = rng(o.seed || 3), n = o.n || 90, dt = t - t0;
  for (let i = 0; i < n; i++) { const x0 = r() * E.W, vy = 300 + r() * 500, vx = (r() - 0.5) * 300, spin = r() * 10, col = ['#ffd23f', '#ff5a6a', '#4ab0ff', '#5fd068', '#ffffff', '#14c9c0'][i % 6];
    const x = x0 + vx * dt + Math.sin(dt * 3 + i) * 30, y = -60 - r() * 600 + vy * dt; if (y > E.H + 40) continue;
    g.save(); g.translate(x, y); g.rotate(spin * dt + i); g.scale(1, Math.cos(dt * 8 + i)); g.fillStyle = col; g.fillRect(-11, -6, 22, 12); g.restore(); }
}
// yellow warning triangle with !
export function warnSign(g, x, y, s, k, rot = 0) {
  if (k <= 0) return; const sc = ease.outBack(clamp(k)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  g.lineJoin = 'round'; g.fillStyle = alpha(INK, 0.3); g.beginPath(); g.moveTo(8, -s + 12); g.lineTo(s * 1.1 + 8, s * 0.8 + 12); g.lineTo(-s * 1.1 + 8, s * 0.8 + 12); g.closePath(); g.fill();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 1.1, s * 0.8); g.lineTo(-s * 1.1, s * 0.8); g.closePath(); g.fill(); g.lineWidth = s * 0.1; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; rr(g, -s * 0.09, -s * 0.45, s * 0.18, s * 0.75, s * 0.08); g.fill(); g.beginPath(); g.arc(0, s * 0.52, s * 0.11, 0, 7); g.fill();
  g.restore();
}
// eyedropper tool, tip at (x, y)
export function eyedropper(g, x, y, s, rot = -0.75, col = null) {
  g.save(); g.translate(x, y); g.rotate(rot); g.lineWidth = s * 0.06; g.strokeStyle = INK; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 0.12, -s * 0.08); g.lineTo(s * 0.9, -s * 0.08); g.lineTo(s * 0.9, s * 0.08); g.lineTo(s * 0.12, s * 0.08); g.closePath(); g.fillStyle = col || '#eaf6ff'; g.fill(); g.stroke();
  rr(g, s * 0.85, -s * 0.15, s * 0.16, s * 0.3, s * 0.04); g.fillStyle = '#8a94a0'; g.fill(); g.stroke();
  rr(g, s * 1.0, -s * 0.2, s * 0.6, s * 0.4, s * 0.18); g.fillStyle = '#3a3a48'; g.fill(); g.stroke();
  g.restore();
}
