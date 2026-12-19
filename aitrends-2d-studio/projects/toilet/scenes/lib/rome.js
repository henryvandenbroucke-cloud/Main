// lib/rome.js — props for the Roman toilet-tax short: the gold aureus, stink lines, a clay jar of stale urine,
// the ammonia molecule, a fuller's tub, a toga on a line, a wax tablet, a scroll, a marble plaque, an hourglass,
// a Paris street urinal (vespasienne) and a tiny Eiffel tower.
import { E, clamp, lerp, ease, alpha, shade, rr, linGrad, radGrad, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { INK } from './bean.js';

export const GOLD = ['#fff0a8', '#ffcf3a', '#d89a1a', '#8a5a0a'];
export const PEE = '#e8c83a';

// gold coin with a laureate profile (no lettering). o: { spin, shine, rot, a }
export function aureus(g, x, y, r, o = {}) {
  const sx = Math.max(0.1, Math.abs(Math.cos(o.spin || 0)));
  g.save(); g.globalAlpha *= o.a ?? 1; g.translate(x, y); g.rotate(o.rot || 0);
  if (sx < 0.98) { g.fillStyle = GOLD[3]; g.beginPath(); g.ellipse(r * 0.07 * Math.sign(Math.sin(o.spin || 0)), 0, r * sx, r, 0, 0, 7); g.fill(); }
  g.scale(sx, 1);
  g.fillStyle = radGrad(g, -r * 0.35, -r * 0.4, r * 0.1, r * 1.3, [GOLD[0], GOLD[1], GOLD[2]]); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.lineWidth = Math.max(3, r * 0.07); g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha(GOLD[3], 0.7); g.lineWidth = r * 0.035; g.beginPath(); g.arc(0, 0, r * 0.84, 0, 7); g.stroke();
  g.fillStyle = alpha(GOLD[3], 0.6); for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92, r * 0.025, 0, 7); g.fill(); }
  if (sx > 0.35) {   // embossed profile facing right: round head, nose bump, laurel ties, neck
    g.save(); g.translate(-r * 0.04, -r * 0.04);
    const hl = alpha('#fff6c8', 0.75), sd = alpha(GOLD[3], 0.85);
    const head = () => { g.beginPath(); g.moveTo(-r * 0.2, r * 0.5); g.lineTo(-r * 0.22, r * 0.2); g.bezierCurveTo(-r * 0.5, r * 0.1, -r * 0.5, -r * 0.5, -r * 0.05, -r * 0.55); g.bezierCurveTo(r * 0.3, -r * 0.56, r * 0.42, -r * 0.3, r * 0.38, -r * 0.08);
      g.lineTo(r * 0.47, r * 0.02); g.lineTo(r * 0.36, r * 0.07); g.quadraticCurveTo(r * 0.38, r * 0.2, r * 0.3, r * 0.26); g.quadraticCurveTo(r * 0.12, r * 0.3, r * 0.14, r * 0.5); g.closePath(); };
    head(); g.fillStyle = alpha(GOLD[2], 0.55); g.fill(); g.lineWidth = r * 0.04; g.strokeStyle = sd; g.stroke();
    g.save(); g.translate(-r * 0.02, -r * 0.02); head(); g.strokeStyle = hl; g.lineWidth = r * 0.02; g.stroke(); g.restore();
    g.fillStyle = alpha('#5a8a2a', 0.0); g.strokeStyle = sd; g.lineWidth = r * 0.03;
    for (let i = 0; i < 6; i++) { const a = Math.PI * (1.05 + i * 0.13); g.save(); g.translate(Math.cos(a) * r * 0.38, -r * 0.12 + Math.sin(a) * r * 0.38); g.rotate(a + 1.4); g.beginPath(); g.ellipse(0, 0, r * 0.05, r * 0.11, 0, 0, 7); g.fillStyle = alpha(GOLD[0], 0.6); g.fill(); g.stroke(); g.restore(); }
    g.beginPath(); g.moveTo(-r * 0.4, -r * 0.05); g.quadraticCurveTo(-r * 0.55, r * 0.12, -r * 0.5, r * 0.28); g.stroke();
    g.restore();
  }
  if (o.shine > 0) { g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); const sx2 = lerp(-r * 1.8, r * 1.8, clamp(o.shine));
    g.fillStyle = linGrad(g, sx2 - r * 0.4, 0, sx2 + r * 0.4, 0, [alpha('#ffffff', 0), alpha('#ffffff', 0.75), alpha('#ffffff', 0)]); g.rotate(-0.5); g.fillRect(sx2 - r * 0.5, -r * 2, r, r * 4); g.restore(); }
  g.restore();
}

// wavy stink lines rising from (x, y). s scale, a alpha, n lines
export function stink(g, x, y, s, t, a = 1, col = '#7ac943', n = 3) {
  if (a <= 0) return; g.save(); g.globalAlpha *= clamp(a); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const ox = (i - (n - 1) / 2) * 34 * s, ph = t * 3 + i * 1.7, rise = ((t * 0.55 + i * 0.33) % 1);
    g.globalAlpha = clamp(a) * Math.sin(rise * Math.PI);
    for (const [w, c] of [[11 * s, INK], [6 * s, col]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath();
      for (let k = 0; k <= 12; k++) { const yy = y - k * 9 * s - rise * 40 * s, xx = x + ox + Math.sin(ph + k * 0.7) * 10 * s; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } }
  g.restore();
}

// clay jar, mouth at the top; fill = liquid visible in the mouth (0..1 bubbles)
export function jar(g, x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const c = o.color || '#c8683a';
  g.fillStyle = alpha('#000', 0.2); g.beginPath(); g.ellipse(0, 4, 70, 14, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-34, 0); g.quadraticCurveTo(-90, -60, -70, -130); g.quadraticCurveTo(-56, -170, -40, -180); g.lineTo(40, -180); g.quadraticCurveTo(56, -170, 70, -130); g.quadraticCurveTo(90, -60, 34, 0); g.closePath();
  g.fillStyle = linGrad(g, -80, 0, 80, 0, [shade(c, 0.25), c, shade(c, -0.3)]); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha(INK, 0.25); g.lineWidth = 4; g.beginPath(); g.moveTo(-74, -100); g.quadraticCurveTo(0, -84, 74, -100); g.stroke();
  rr(g, -48, -200, 96, 24, 10); g.fillStyle = shade(c, 0.1); g.fill(); g.stroke();
  g.fillStyle = o.liquid || PEE; g.beginPath(); g.ellipse(0, -194, 40, 8, 0, 0, 7); g.fill(); g.lineWidth = 3; g.stroke();
  if (o.bubbles) { g.fillStyle = alpha('#fff6c0', 0.8); for (let i = 0; i < 4; i++) { const p = (o.t * 0.8 + i * 0.27) % 1; g.beginPath(); g.arc(-20 + i * 13, -194 - p * 30, 4 + i, 0, 7); g.fill(); } }
  g.restore();
}

// ammonia molecule: blue N with three white H. k = pop 0..1
export function nh3(g, x, y, s, k = 1, rot = 0) {
  if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * k, s * k);
  const H = [[-120, 70], [120, 70], [0, -125]];
  g.strokeStyle = INK; g.lineWidth = 22; for (const [hx, hy] of H) { g.beginPath(); g.moveTo(0, 0); g.lineTo(hx, hy); g.stroke(); }
  g.strokeStyle = '#d8d4cc'; g.lineWidth = 12; for (const [hx, hy] of H) { g.beginPath(); g.moveTo(0, 0); g.lineTo(hx, hy); g.stroke(); }
  for (const [hx, hy] of H) { g.fillStyle = radGrad(g, hx - 14, hy - 14, 4, 60, ['#ffffff', '#dfe4ea', '#aab2bc']); g.beginPath(); g.arc(hx, hy, 46, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#3a4250'; g.font = '700 50px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', hx, hy + 3); }
  g.fillStyle = radGrad(g, -24, -24, 6, 100, ['#8ab8ff', '#3d6fe0', '#1f3e9a']); g.beginPath(); g.arc(0, 0, 78, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#ffffff'; g.font = '700 84px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', 0, 5);
  g.restore();
}

// fuller's stone tub (front view), rim at y; liquid tint
export function tub(g, x, y, w, o = {}) {
  const h = w * 0.42;
  g.fillStyle = alpha('#000', 0.22); g.beginPath(); g.ellipse(x, y + h + 6, w * 0.6, 18, 0, 0, 7); g.fill();
  g.fillStyle = linGrad(g, x - w / 2, 0, x + w / 2, 0, ['#d8ccb4', '#c4b496', '#a8987a']); rr(g, x - w / 2, y, w, h, 18); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha(INK, 0.18); g.lineWidth = 4; for (const dx of [-0.25, 0.25]) { g.beginPath(); g.moveTo(x + dx * w, y + 10); g.lineTo(x + dx * w, y + h - 10); g.stroke(); }
  g.fillStyle = o.liquid || '#d8c46a'; g.beginPath(); g.ellipse(x, y + 4, w / 2 - 6, 18, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke();
  if (o.slosh) { g.strokeStyle = alpha('#fff6c0', 0.8); g.lineWidth = 5; for (let i = 0; i < 3; i++) { const ph = o.t * 6 + i * 2; g.beginPath(); g.arc(x - w * 0.25 + i * w * 0.25, y + 4, 14 + 6 * Math.sin(ph), Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } }
}

// toga hanging on a line: k = 0 grey and stained, 1 bright white with sparkles
export function hangingToga(g, x, y, w, k, t) {
  const h = w * 1.05, sway = Math.sin(t * 1.6) * 0.03;
  g.save(); g.translate(x, y); g.rotate(sway);
  const col = `rgb(${Math.round(lerp(158, 252, k))},${Math.round(lerp(150, 250, k))},${Math.round(lerp(132, 244, k))})`;
  g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(w / 2, 0); g.lineTo(w / 2 + 10, h * 0.9); g.quadraticCurveTo(w * 0.25, h, 0, h * 0.94); g.quadraticCurveTo(-w * 0.25, h * 1.02, -w / 2 - 10, h * 0.9); g.closePath();
  g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.save(); g.clip(); g.strokeStyle = alpha(INK, 0.15); g.lineWidth = 5; for (const dx of [-0.3, -0.05, 0.22]) { g.beginPath(); g.moveTo(dx * w, 6); g.quadraticCurveTo(dx * w + 14, h * 0.5, dx * w - 6, h); g.stroke(); }
  g.fillStyle = alpha('#7a6a4a', 0.5 * (1 - k)); const r = rng(7); for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse((r() - 0.5) * w * 0.8, r() * h * 0.85 + 20, 18 + r() * 22, 12 + r() * 14, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = '#b8282e'; g.fillRect(-w / 2 - 12, h * 0.82, w + 24, 14);
  g.restore();
  for (const dx of [-0.38, 0.38]) { g.fillStyle = '#8a5a2a'; rr(g, dx * w - 8, -16, 16, 34, 4); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
  g.restore();
  if (k > 0.6) { const sp = (k - 0.6) / 0.4; FX.sparkle(g, x + w * 0.28, y + h * 0.3, 34 * sp, '#ffffff', sp); FX.sparkle(g, x - w * 0.3, y + h * 0.62, 26 * sp, '#ffffff', sp); FX.sparkle(g, x + w * 0.05, y + h * 0.15, 20 * sp, '#fff6c0', sp); }
}

// wax tablet (two wooden leaves, dark wax, scratched lines)
export function waxTablet(g, x, y, s, rot = 0, lines = 4) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  rr(g, -60, -80, 120, 160, 10); g.fillStyle = '#a8703a'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  rr(g, -46, -66, 92, 132, 6); g.fillStyle = '#3a2a24'; g.fill();
  g.strokeStyle = '#d8c8a8'; g.lineWidth = 4; g.lineCap = 'round'; for (let i = 0; i < lines; i++) { g.beginPath(); g.moveTo(-34, -46 + i * 26); g.lineTo(lerp(10, 32, (i * 37 % 10) / 10), -46 + i * 26); g.stroke(); }
  g.restore();
}

// horizontal scroll unrolling from the centre: open 0..1; lines of fake text unless blank
export function scroll(g, x, y, w, h, open, o = {}) {
  const ww = Math.max(20, w * clamp(open));
  g.fillStyle = alpha('#000', 0.25); rr(g, x - ww / 2 + 10, y - h / 2 + 14, ww, h, 8); g.fill();
  g.fillStyle = linGrad(g, 0, y - h / 2, 0, y + h / 2, ['#f6e8c4', '#ecd8a8', '#e0c690']); rr(g, x - ww / 2, y - h / 2, ww, h, 8); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  if (!o.blank && open > 0.3) { g.save(); g.beginPath(); g.rect(x - ww / 2 + 20, y - h / 2, ww - 40, h); g.clip(); g.strokeStyle = alpha('#5a3a1a', 0.55); g.lineWidth = 7; g.lineCap = 'round';
    const r = rng(o.seed || 3); for (let i = 0; i < Math.floor((h - 60) / 34); i++) { let xx = x - w / 2 + 50; const yy = y - h / 2 + 44 + i * 34; while (xx < x + w / 2 - 60) { const l = 20 + r() * 60; g.beginPath(); g.moveTo(xx, yy); g.lineTo(Math.min(xx + l, x + w / 2 - 60), yy); g.stroke(); xx += l + 16; } } g.restore(); }
  for (const sx of [-1, 1]) { const rx = x + sx * ww / 2; g.fillStyle = linGrad(g, rx - 20, 0, rx + 20, 0, ['#c89a5a', '#f0d29a', '#a8783a']); rr(g, rx - 20, y - h / 2 - 22, 40, h + 44, 14); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#6a3a1a'; for (const dy of [-1, 1]) { g.beginPath(); g.arc(rx, y + dy * (h / 2 + 30), 13, 0, 7); g.fill(); g.stroke(); } }
}

// marble plaque with carved capitals
export function plaque(g, x, y, w, h, lines, o = {}) {
  g.save(); g.translate(x, y); g.rotate(o.rot || 0);
  g.fillStyle = alpha('#000', 0.3); rr(g, -w / 2 + 12, -h / 2 + 16, w, h, 14); g.fill();
  g.fillStyle = linGrad(g, -w / 2, -h / 2, w / 2, h / 2, ['#f8f4ec', '#e4ddd0', '#f0ebe2', '#d4ccbe']); rr(g, -w / 2, -h / 2, w, h, 14); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha('#8a8070', 0.55); g.lineWidth = 4; rr(g, -w / 2 + 22, -h / 2 + 22, w - 44, h - 44, 8); g.stroke();
  g.strokeStyle = alpha('#9a9284', 0.35); g.lineWidth = 3; const r = rng(11); for (let i = 0; i < 6; i++) { g.beginPath(); let px = -w / 2 + r() * w, py = -h / 2 + r() * h; g.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 120; py += (r() - 0.3) * 60; g.lineTo(px, py); } g.stroke(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; const fs = o.size || 92; g.font = `700 ${fs}px 'DejaVu Serif'`;
  lines.forEach((L, i) => { const yy = (i - (lines.length - 1) / 2) * fs * 1.2; g.fillStyle = alpha('#ffffff', 0.8); g.fillText(L, 2, yy + 3); g.fillStyle = '#5a5244'; g.fillText(L, 0, yy); });
  g.restore();
}

export function hourglass(g, x, y, s, rot, t) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  for (const dy of [-1, 1]) { rr(g, -70, dy * 110 - 14, 140, 28, 8); g.fillStyle = '#8a5a2a'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  g.beginPath(); g.moveTo(-54, -96); g.quadraticCurveTo(-50, -20, -8, 0); g.quadraticCurveTo(-50, 20, -54, 96); g.lineTo(54, 96); g.quadraticCurveTo(50, 20, 8, 0); g.quadraticCurveTo(50, -20, 54, -96); g.closePath();
  g.fillStyle = alpha('#dff2ff', 0.55); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  const lvl = (t * 0.5) % 1; g.fillStyle = '#e8c062'; g.beginPath(); g.moveTo(-46 + lvl * 30, -90 + lvl * 80); g.lineTo(46 - lvl * 30, -90 + lvl * 80); g.lineTo(0, -4); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(-50, 94); g.quadraticCurveTo(0, 94 - 30 - lvl * 40, 50, 94); g.closePath(); g.fill(); g.fillRect(-2, -4, 4, 90);
  g.restore();
}

// Paris "vespasienne": round dark-green cast-iron screen on legs, a dome roof with a finial; feet visible below
export function vespasienne(g, x, y, s, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const green = o.color || '#2f5a3a', hi = shade(green, 0.3), lo = shade(green, -0.35);
  g.fillStyle = alpha('#000', 0.25); g.beginPath(); g.ellipse(0, 4, 190, 26, 0, 0, 7); g.fill();
  if (o.feet) { g.fillStyle = INK; for (const fx of [-40, 34]) { g.beginPath(); g.ellipse(fx, -6, 24, 11, 0, 0, 7); g.fill(); } g.fillRect(-44, -60, 14, 56); g.fillRect(30, -60, 14, 56); }
  // screen panels (gap at the bottom)
  g.beginPath(); g.moveTo(-170, -60); g.lineTo(-170, -330); g.quadraticCurveTo(0, -362, 170, -330); g.lineTo(170, -60); g.quadraticCurveTo(0, -34, -170, -60); g.closePath();
  g.fillStyle = linGrad(g, -170, 0, 170, 0, [lo, hi, green, lo]); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha(INK, 0.55); g.lineWidth = 5; for (const px of [-112, -38, 38, 112]) { g.beginPath(); g.moveTo(px, -330 - (px * px) / 8000); g.lineTo(px, -52); g.stroke(); }
  g.strokeStyle = alpha('#ffffff', 0.18); g.lineWidth = 8; g.beginPath(); g.moveTo(-150, -300); g.lineTo(-150, -80); g.stroke();
  // toilet pictogram plate (no text)
  g.fillStyle = '#2a6ab8'; rr(g, -46, -270, 92, 110, 12); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, -246, 11, 0, 7); g.fill(); rr(g, -16, -230, 32, 38, 8); g.fill(); g.fillRect(-14, -196, 11, 28); g.fillRect(3, -196, 11, 28);
  // decorative band + legs
  g.fillStyle = lo; rr(g, -180, -350, 360, 28, 10); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.fillStyle = lo; for (const lx of [-160, 160]) { g.fillRect(lx - 9, -62, 18, 62); g.strokeRect(lx - 9, -62, 18, 62); }
  // roof: shallow dome + post + finial
  g.fillStyle = green; g.beginPath(); g.moveTo(-200, -350); g.quadraticCurveTo(0, -470, 200, -350); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = hi; g.fillRect(-12, -500, 24, 80); g.strokeRect(-12, -500, 24, 80);
  g.beginPath(); g.arc(0, -512, 22, 0, 7); g.fill(); g.stroke();
  g.restore();
}

export function eiffel(g, x, y, s, col = '#6a5a7a') {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col;
  g.beginPath(); g.moveTo(-110, 0); g.quadraticCurveTo(-40, -120, -14, -360); g.lineTo(-6, -520); g.lineTo(6, -520); g.lineTo(14, -360); g.quadraticCurveTo(40, -120, 110, 0); g.lineTo(70, 0); g.quadraticCurveTo(0, -110, -70, 0); g.closePath(); g.fill();
  g.fillRect(-56, -170, 112, 14); g.fillRect(-30, -330, 60, 12); g.fillRect(-2, -580, 4, 70);
  g.restore();
}

// treasury chest viewed from the front, lid open by k; contents: 'empty' | 'gold'
export function treasury(g, x, y, w, open, o = {}) {
  const h = w * 0.6;
  g.fillStyle = alpha('#000', 0.25); g.beginPath(); g.ellipse(x, y + 6, w * 0.6, 20, 0, 0, 7); g.fill();
  g.fillStyle = '#2a1a14'; rr(g, x - w / 2 + 10, y - h - 6, w - 20, 30, 6); g.fill();
  if (o.gold) { g.fillStyle = '#ffcf3a'; g.beginPath(); g.ellipse(x, y - h + 6, w * 0.42, 34, 0, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  g.fillStyle = linGrad(g, x - w / 2, 0, x + w / 2, 0, ['#9a5a2a', '#7a4220', '#5a2e14']); rr(g, x - w / 2, y - h, w, h, 10); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#e8c062'; for (const dx of [-0.36, 0.36]) { g.fillRect(x + dx * w - 12, y - h, 24, h); g.strokeRect(x + dx * w - 12, y - h, 24, h); }
  rr(g, x - 26, y - h + 26, 52, 56, 8); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(x, y - h + 48, 8, 0, 7); g.fill(); g.fillRect(x - 4, y - h + 50, 8, 20);
  // lid swings up and back
  g.save(); g.translate(x, y - h); const a = lerp(0, -1.9, clamp(open)); g.scale(1, Math.cos(a));
  g.fillStyle = linGrad(g, -w / 2, 0, w / 2, 0, ['#a8683a', '#8a4e26', '#6a3818']); g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2, -h * 0.35); g.quadraticCurveTo(0, -h * 0.62, w / 2, -h * 0.35); g.lineTo(w / 2, 0); g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.restore();
}
