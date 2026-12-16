// lib/hat.js — props for the hat-tax short: hats of every kind (side view), the view down into a hat's lining,
// the red duty ticket, paper labels, wax seal, quill, hanging shop sign, price tag, noose shadow, licence and law book.
// All drawn in screen space; s = scale (1 ≈ a hat 110 px wide).
import { E, clamp, lerp, ease, prog, alpha, shade, mix, rr, linGrad, radGrad, glow, rng, FONTS } from '/engine/core.js';
import { INK } from './bean.js';
import { outlinedText, card } from './ui.js';

const LW = (s) => Math.max(2.5, 6 * s);

// ---------- crown emblem ----------
export function crown(g, x, y, s, col = '#c0281e') {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = col;
  g.beginPath(); g.moveTo(-26, 12); g.lineTo(-30, -14); g.lineTo(-15, -2); g.lineTo(0, -20); g.lineTo(15, -2); g.lineTo(30, -14); g.lineTo(26, 12); g.closePath(); g.fill();
  for (const [cx, cy] of [[-30, -16], [0, -22], [30, -16]]) { g.beginPath(); g.arc(cx, cy, 4.5, 0, 7); g.fill(); }
  g.fillRect(-27, 14, 54, 6); g.restore();
}
// ---------- the duty ticket: a little paper stamp with a crown, GR and DUTY ----------
export function dutyTicket(g, x, y, w, rot = 0, o = {}) {
  const h = w * 0.72, { glowA = 0, a = 1, fake = false } = o;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot);
  if (glowA > 0) glow(g, 0, 0, w * 1.6, '#ff6a4a', 0.45 * glowA);
  g.fillStyle = alpha('#000', 0.22); rr(g, -w / 2 + w * 0.03, -h / 2 + w * 0.05, w, h, w * 0.05); g.fill();
  g.fillStyle = fake ? '#f6eedb' : '#fbf3de'; rr(g, -w / 2, -h / 2, w, h, w * 0.05); g.fill();
  // perforated edge
  g.fillStyle = alpha('#c9b48a', 0.9); for (let i = 0; i <= 10; i++) for (const yy of [-h / 2, h / 2]) { g.beginPath(); g.arc(-w / 2 + (i / 10) * w, yy, w * 0.022, 0, 7); g.fill(); }
  g.strokeStyle = '#c0281e'; g.lineWidth = w * 0.045; rr(g, -w * 0.42, -h * 0.4, w * 0.84, h * 0.8, w * 0.04); g.stroke();
  g.lineWidth = w * 0.016; rr(g, -w * 0.37, -h * 0.33, w * 0.74, h * 0.66, w * 0.03); g.stroke();
  crown(g, 0, -h * 0.12, w * 0.0065, '#c0281e');
  g.fillStyle = '#c0281e'; g.font = `700 ${w * 0.13}px "${FONTS.serif}"`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('HAT DUTY', 0, h * 0.2);
  g.restore();
}

// ---------- hats (side view). (x, y) = centre of the brim's underside. ----------
export function topHat(g, x, y, s, o = {}) {
  const { col = '#1e1a24', band = '#8a2a3a', rot = 0, h = 1, w = 1, plume = 0, gold = 0, alpha: a = 1 } = o;
  const H = 120 * h, Wc = 46 * w, Wt = 50 * w, B = 66 * w;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = 'round';
  if (plume > 0) { g.save(); g.translate(Wc * 0.5, -H * 0.55); g.rotate(0.5); for (let i = 0; i < 3; i++) { g.fillStyle = ['#ffffff', '#ff6a8a', '#ffd23f'][i]; g.beginPath(); g.ellipse(18 + i * 6, -40 * plume - i * 10, 16, 58 * plume, 0.25 - i * 0.25, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); } g.restore(); }
  g.fillStyle = linGrad(g, -Wt, 0, Wt, 0, [shade(col, 0.25), col, shade(col, -0.2)]);
  g.beginPath(); g.moveTo(-Wc, -6); g.lineTo(-Wt, -H); g.quadraticCurveTo(0, -H - 10, Wt, -H); g.lineTo(Wc, -6); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.fillStyle = alpha('#ffffff', 0.13); g.beginPath(); g.moveTo(-Wc * 0.62, -10); g.lineTo(-Wt * 0.7, -H + 8); g.lineTo(-Wt * 0.4, -H + 6); g.lineTo(-Wc * 0.34, -10); g.closePath(); g.fill();
  g.fillStyle = band; g.fillRect(-Wc - 1, -34, Wc * 2 + 2, 18); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-Wc - 1, -34, Wc * 2 + 2, 18);
  if (gold > 0) { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(Wc * 0.55, -25, 9, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = shade(col, 0.1); g.beginPath(); g.ellipse(0, -4, B, 12, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.restore();
}
export function clothCap(g, x, y, s, o = {}) {
  const { col = '#8a7a5a', rot = 0 } = o;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = 'round';
  g.fillStyle = linGrad(g, -50, -40, 50, 0, [shade(col, 0.2), col, shade(col, -0.2)]);
  g.beginPath(); g.moveTo(-50, -4); g.quadraticCurveTo(-52, -46, 0, -48); g.quadraticCurveTo(46, -46, 52, -10); g.lineTo(84, -2); g.quadraticCurveTo(60, 6, 30, 2); g.lineTo(-50, -4); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.strokeStyle = alpha(INK, 0.35); g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -46); g.quadraticCurveTo(4, -20, 30, 0); g.stroke();
  g.fillStyle = shade(col, -0.1); g.beginPath(); g.arc(0, -47, 6, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  g.restore();
}
export function bonnet(g, x, y, s, o = {}) {
  const { col = '#f2c8d8', ribbon = '#d6455a', rot = 0 } = o;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = 'round';
  g.fillStyle = linGrad(g, -60, -80, 60, 0, [shade(col, 0.25), col, shade(col, -0.15)]);
  g.beginPath(); g.moveTo(-40, 0); g.quadraticCurveTo(-60, -70, 0, -84); g.quadraticCurveTo(70, -84, 74, -10); g.quadraticCurveTo(40, -20, 30, 0); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.strokeStyle = alpha(INK, 0.3); g.lineWidth = 3; for (const k of [0.35, 0.6, 0.85]) { g.beginPath(); g.moveTo(-40 + 70 * k, -2); g.quadraticCurveTo(-30 + 80 * k, -60, 10 + 64 * k, -78 + 60 * k * k); g.stroke(); }
  g.fillStyle = ribbon; g.beginPath(); g.moveTo(-34, -14); g.quadraticCurveTo(0, -4, 34, -8); g.lineTo(30, 2); g.quadraticCurveTo(0, 6, -36, -2); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.moveTo(-30, -4); g.quadraticCurveTo(-46, 30, -34, 50); g.lineTo(-24, 48); g.quadraticCurveTo(-32, 24, -22, -2); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(-28, -6, 9, 0, 7); g.fill(); g.stroke();
  g.restore();
}
export function nightcap(g, x, y, s, o = {}) {
  const { col = '#f4f1ec', stripe = '#4a7ad6', rot = 0, t = 0 } = o;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = 'round';
  const flop = Math.sin(t * 3) * 6;
  g.fillStyle = col; g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(-40, -80, 30 + flop, -96); g.quadraticCurveTo(70 + flop, -90, 70 + flop, -50); g.quadraticCurveTo(40, -70, 46, 0); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.save(); g.clip(); g.strokeStyle = alpha(stripe, 0.8); g.lineWidth = 9; for (let i = -3; i < 5; i++) { g.beginPath(); g.moveTo(-60 + i * 30, 10); g.lineTo(-10 + i * 30, -110); g.stroke(); } g.restore();
  g.fillStyle = shade(col, -0.08); rr(g, -50, -16, 100, 18, 9); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#ff6a6a'; g.beginPath(); g.arc(70 + flop, -44, 14, 0, 7); g.fill(); g.stroke();
  g.restore();
}
export function tricornProp(g, x, y, s, o = {}) {
  const { col = '#2a2238', trim = '#e8c062', rot = 0 } = o;
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = 'round';
  g.fillStyle = shade(col, -0.12); g.beginPath(); g.ellipse(0, -30, 40, 30, 0, Math.PI, Math.PI * 2); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.fillStyle = col; g.beginPath(); g.moveTo(-80, -30); g.quadraticCurveTo(-40, 4, 0, 6); g.quadraticCurveTo(40, 4, 80, -30); g.quadraticCurveTo(50, -22, 32, -44); g.quadraticCurveTo(0, -20, -32, -44); g.quadraticCurveTo(-50, -22, -80, -30); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = trim; g.lineWidth = 5; g.beginPath(); g.moveTo(-72, -28); g.quadraticCurveTo(-36, 0, 0, 1); g.quadraticCurveTo(36, 0, 72, -28); g.stroke();
  g.restore();
}
// dispatch by kind
export function anyHat(g, kind, x, y, s, o = {}) {
  if (kind === 'top') return topHat(g, x, y, s, o);
  if (kind === 'cap') return clothCap(g, x, y, s, o);
  if (kind === 'bonnet') return bonnet(g, x, y, s, o);
  if (kind === 'night') return nightcap(g, x, y, s, o);
  if (kind === 'tricorn') return tricornProp(g, x, y, s, o);
}

// ---------- looking down into a hat (crown up-side down): ellipse rim, silk lining, the ticket inside ----------
// (cx, cy) centre of the opening, rx/ry radii. o: { col, ticket (0..1 visible), ticketGlow, empty, fake, press (thumb 0..1) }
export function hatInside(g, cx, cy, rx, ry, o = {}) {
  const { col = '#1e1a24', ticket = 1, ticketGlow = 0, lining = '#efe2c4', ticketRot = -0.12, ticketW = rx * 0.62, tdx = 0, tdy = 0 } = o;
  // outer felt: wide brim ring + crown wall
  g.fillStyle = shade(col, 0.08); g.beginPath(); g.ellipse(cx, cy, rx * 1.45, ry * 1.45, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(3, rx * 0.025); g.stroke();
  g.fillStyle = alpha('#ffffff', 0.08); g.beginPath(); g.ellipse(cx - rx * 0.4, cy - ry * 0.95, rx * 0.7, ry * 0.18, -0.1, 0, 7); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy, rx * 1.04, ry * 1.04, 0, 0, 7); g.fill();
  // lining: silk, radial shading toward the deep middle
  g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.clip();
  g.fillStyle = radGrad(g, cx, cy + ry * 0.2, rx * 0.05, rx * 1.1, [shade(lining, 0.1), lining, shade(lining, -0.35)]); g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  g.strokeStyle = alpha('#8a6a3a', 0.22); g.lineWidth = Math.max(1.5, rx * 0.012);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * rx * 0.25, cy + Math.sin(a) * ry * 0.25); g.quadraticCurveTo(cx + Math.cos(a + 0.2) * rx * 0.6, cy + Math.sin(a + 0.2) * ry * 0.6, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); g.stroke(); }
  // inner shadow from the rim
  g.fillStyle = radGrad(g, cx, cy, rx * 0.6, rx * 1.02, [alpha('#000', 0), alpha('#000', 0.45)]); g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
  // leather sweatband
  g.strokeStyle = '#7a4a2a'; g.lineWidth = rx * 0.1; g.beginPath(); g.ellipse(cx, cy, rx * 0.95, ry * 0.95, 0, 0, 7); g.stroke();
  if (ticket > 0 && !o.empty) { g.save(); g.translate(cx + tdx * rx, cy + tdy * ry); g.scale(1, ry / rx * 1.25); dutyTicket(g, 0, 0, ticketW, ticketRot, { glowA: ticketGlow, a: clamp(ticket), fake: o.fake }); g.restore(); }
  g.restore();
  g.strokeStyle = INK; g.lineWidth = Math.max(3, rx * 0.03); g.beginPath(); g.ellipse(cx, cy, rx * 1.04, ry * 1.04, 0, 0, 7); g.stroke();
}

// ---------- paper label that thumps on (k 0..1: drop + squash) ----------
export function tagLabel(g, x, y, text, k, o = {}) {
  if (k <= 0) return;
  const { size = 56, fill = '#fbf3de', col = INK, rot = -0.06, string = true } = o;
  const d = ease.out(clamp(k * 1.4)), sq = k < 0.75 ? 1 : 1 + 0.12 * Math.sin((k - 0.75) * 4 * Math.PI) * (1 - k);
  g.save(); g.translate(x, y - (1 - d) * 160); g.rotate(rot); g.scale(sq, 1 / sq); g.globalAlpha *= clamp(k * 4);
  g.font = `700 ${size}px "${FONTS.title}"`; const w = g.measureText(text).width + size * 0.9, h = size * 1.45;
  card(g, -w / 2, -h / 2, w, h, { r: size * 0.25, fill, lw: Math.max(4, size * 0.09), shadowY: size * 0.12 });
  g.fillStyle = INK; g.beginPath(); g.arc(-w / 2 + size * 0.34, 0, size * 0.1, 0, 7); g.fill();
  outlinedText(g, text, size * 0.12, size * 0.04, { size, color: col, sw: 0.01, shadow: false, stroke: fill });
  g.restore();
}
// big sticker with a red X through it
export function crossedWord(g, x, y, text, k, x2 = 1, o = {}) {
  if (k <= 0) return; const { size = 170 } = o, s = ease.outBack(clamp(k));
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.06);
  g.font = `700 ${size}px "${FONTS.title}"`; const w = g.measureText(text).width + size * 0.6, h = size * 1.3;
  card(g, -w / 2, -h / 2, w, h, { r: size * 0.2, fill: '#ffffff', lw: 10 });
  outlinedText(g, text, 0, size * 0.05, { size, color: INK, sw: 0.01, shadow: false, stroke: '#fff' });
  if (x2 > 0) { g.lineCap = 'round'; const L = (u) => [-w * 0.42 + w * 0.84 * u, -h * 0.4 + h * 0.8 * u], M = (u) => [w * 0.42 - w * 0.84 * u, -h * 0.4 + h * 0.8 * u];
    for (const [f, k2] of [[L, clamp(x2 * 2)], [M, clamp(x2 * 2 - 1)]]) { if (k2 <= 0) continue; const a = f(0), b = f(k2); g.strokeStyle = INK; g.lineWidth = size * 0.2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.strokeStyle = '#ff3a3a'; g.lineWidth = size * 0.12; g.stroke(); } }
  g.restore();
}

// ---------- wax seal (k: 0..1 press) ----------
export function waxSeal(g, x, y, r, k = 1, text = 'GR', col = '#b8202a') {
  if (k <= 0) return; const s = lerp(1.6, 1, ease.out(clamp(k)));
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= clamp(k * 3);
  g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2, rr2 = r * (1 + 0.08 * Math.sin(i * 2.7)); i ? g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : g.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.07; g.stroke();
  g.strokeStyle = shade(col, -0.3); g.lineWidth = r * 0.06; g.beginPath(); g.arc(0, 0, r * 0.7, 0, 7); g.stroke();
  g.fillStyle = shade(col, 0.25); g.font = `700 ${r * 0.62}px "${FONTS.serif}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, r * 0.04);
  g.restore();
}
// ---------- quill pen: nib at (x, y) ----------
export function quill(g, x, y, s, rot = -0.6) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = 'round';
  g.fillStyle = '#f4f1ec'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-30, -120, 10, -240); g.quadraticCurveTo(40, -130, 8, -10); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  g.strokeStyle = alpha(INK, 0.35); g.lineWidth = 2; for (let i = 1; i < 9; i++) { const yy = -20 - i * 24; g.beginPath(); g.moveTo(3, yy); g.lineTo(-14 + i * 0.5, yy - 16); g.moveTo(3, yy); g.lineTo(18, yy - 14); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(4, -6); g.quadraticCurveTo(4, -130, 10, -236); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.moveTo(-3, -4); g.lineTo(0, 10); g.lineTo(5, -4); g.closePath(); g.fill();
  g.restore();
}
// ---------- noose shadow: a soft dark silhouette, swinging by `sway` (radians) from (x, y) ----------
export function nooseShadow(g, x, y, s, a = 0.5, sway = 0) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(sway); g.scale(s, s); g.filter = `blur(${Math.max(1, 6 * s)}px)`;
  g.strokeStyle = '#05040a'; g.lineCap = 'round'; g.lineWidth = 16; g.beginPath(); g.moveTo(0, -900); g.lineTo(0, 0); g.stroke();
  g.fillStyle = '#05040a'; rr(g, -15, 0, 30, 70, 12); g.fill();
  g.lineWidth = 14; g.beginPath(); g.ellipse(0, 150, 56, 78, 0, 0, 7); g.stroke();
  g.filter = 'none'; g.restore();
}
// ---------- hanging shop sign on an iron bracket. (x, y) = top centre of the board; swing in radians; words revealed by kw[i] ----------
export const SIGN_WORDS = [['DEALER', 'IN'], ['HATS'], ['BY', 'RETAIL']];
export function shopSign(g, x, y, w, swing = 0, kw = [1, 1, 1, 1, 1], o = {}) {
  const h = w * 0.62, { bracket = true } = o;
  if (bracket) { g.strokeStyle = INK; g.lineWidth = w * 0.03; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w * 0.62, y - w * 0.12); g.lineTo(x + w * 0.62, y - w * 0.12); g.stroke();
    g.lineWidth = w * 0.014; g.beginPath(); g.moveTo(x - w * 0.62, y - w * 0.12 + w * 0.25); g.quadraticCurveTo(x - w * 0.3, y - w * 0.12, x + w * 0.2, y - w * 0.12); g.stroke();
    g.fillStyle = INK; for (const dx of [-0.62, 0.62]) { g.beginPath(); g.arc(x + dx * w, y - w * 0.12, w * 0.025, 0, 7); g.fill(); } }
  g.save(); g.translate(x, y - w * 0.12); g.rotate(swing);
  g.strokeStyle = '#3a3038'; g.lineWidth = w * 0.012; for (const dx of [-0.36, 0.36]) { g.beginPath(); g.moveTo(dx * w, 0); g.lineTo(dx * w, w * 0.12); g.stroke(); }
  g.translate(0, w * 0.12);
  g.fillStyle = alpha('#000', 0.3); rr(g, -w / 2 + w * 0.02, w * 0.03, w, h, w * 0.05); g.fill();
  g.fillStyle = linGrad(g, 0, 0, 0, h, ['#2e5a46', '#234a38']); rr(g, -w / 2, 0, w, h, w * 0.05); g.fill(); g.strokeStyle = INK; g.lineWidth = w * 0.02; g.stroke();
  g.strokeStyle = '#e8c062'; g.lineWidth = w * 0.012; rr(g, -w / 2 + w * 0.04, w * 0.04, w - w * 0.08, h - w * 0.08, w * 0.03); g.stroke();
  // words (gold leaf); kw: DEALER, IN, HATS, BY, RETAIL
  const rows = [{ y: h * 0.24, words: ['DEALER', 'IN'], size: w * 0.1 }, { y: h * 0.52, words: ['HATS'], size: w * 0.2 }, { y: h * 0.8, words: ['BY', 'RETAIL'], size: w * 0.1 }];
  let i = 0; g.textBaseline = 'middle'; g.textAlign = 'left';
  for (const r of rows) { g.font = `700 ${r.size}px "${FONTS.serif}"`; const gap = r.size * 0.3, ws = r.words.map(t => g.measureText(t).width), tot = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); let xx = -tot / 2;
    r.words.forEach((t, j) => { const k = kw[i++] ?? 1; if (k > 0) { g.save(); g.globalAlpha *= clamp(k * 2); const sc = lerp(1.5, 1, ease.outBack(clamp(k))); g.translate(xx + ws[j] / 2, r.y); g.scale(sc, sc);
        if (k < 1) glow(g, 0, 0, r.size * 1.4, '#ffe08a', 0.5 * (1 - k)); g.fillStyle = '#f2c95a'; g.strokeStyle = '#5a3a10'; g.lineWidth = r.size * 0.06; g.strokeText(t, -ws[j] / 2, 0); g.fillText(t, -ws[j] / 2, 0); g.restore(); }
      xx += ws[j] + gap; }); }
  g.restore();
}
// ---------- price / tax tag on a string from (x, y); swing radians ----------
export function taxTag(g, x, y, s, text, swing = 0, o = {}) {
  const { len = 60, fill = '#fbf3de', col = '#c0281e' } = o;
  g.save(); g.translate(x, y); g.rotate(swing); g.scale(s, s);
  g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, len); g.stroke();
  g.font = `700 34px "${FONTS.title}"`; const w = Math.max(80, g.measureText(text).width + 40), h = 64;
  g.translate(0, len); g.fillStyle = fill; g.beginPath(); g.moveTo(-w / 2 + 14, 0); g.lineTo(w / 2 - 14, 0); g.lineTo(w / 2, 14); g.lineTo(w / 2, h); g.lineTo(-w / 2, h); g.lineTo(-w / 2, 14); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(0, 12, 5, 0, 7); g.fill();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, h * 0.6);
  g.restore();
}
// ---------- licence certificate (portrait parchment in a frame) ----------
export function licence(g, x, y, w, o = {}) {
  const h = w * 1.25, { seal = 1, rot = 0 } = o;
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = alpha('#000', 0.3); rr(g, -w / 2 + 8, -h / 2 + 12, w, h, 8); g.fill();
  g.fillStyle = '#6a3f22'; rr(g, -w / 2, -h / 2, w, h, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  const p = w * 0.07; g.fillStyle = linGrad(g, 0, -h / 2, 0, h / 2, ['#fbf0d6', '#eedaae']); g.fillRect(-w / 2 + p, -h / 2 + p, w - 2 * p, h - 2 * p);
  crown(g, 0, -h * 0.3, w * 0.008, '#8a5a2a');
  outlinedText(g, 'LICENCE', 0, -h * 0.12, { size: w * 0.15, color: '#8a2a1e', sw: 0.01, shadow: false, stroke: '#fbf0d6', font: FONTS.serif });
  g.fillStyle = '#8a5a2a'; g.font = `700 ${w * 0.065}px "${FONTS.serif}"`; g.textAlign = 'center'; g.fillText('to sell hats', 0, h * 0.0);
  g.strokeStyle = alpha('#8a5a2a', 0.45); g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-w * 0.3, h * (0.1 + i * 0.07)); g.lineTo(w * 0.3, h * (0.1 + i * 0.07)); g.stroke(); }
  waxSeal(g, w * 0.22, h * 0.34, w * 0.12, seal);
  g.restore();
}
// ---------- open law book with ruled pages; scribble 0..1 writes the right page ----------
export function lawBook(g, x, y, w, o = {}) {
  const h = w * 0.62, { title = 'HAT TAX', scribble = 0, t = 0, right = null } = o;
  g.save(); g.translate(x, y);
  g.fillStyle = alpha('#000', 0.3); rr(g, -w / 2 + 10, -h / 2 + 16, w, h, 14); g.fill();
  g.fillStyle = '#6a2a22'; rr(g, -w / 2 - 14, -h / 2 - 10, w + 28, h + 24, 16); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
  for (const sx of [-1, 1]) { g.fillStyle = linGrad(g, 0, 0, sx * w / 2, 0, ['#d8c49a', '#fbf0d6', '#f3e4c0']); g.beginPath(); g.moveTo(0, -h / 2 + 6); g.quadraticCurveTo(sx * w * 0.25, -h / 2 - 8, sx * w / 2, -h / 2); g.lineTo(sx * w / 2, h / 2); g.quadraticCurveTo(sx * w * 0.25, h / 2 - 12, 0, h / 2 + 4); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); }
  g.fillStyle = '#6a2a1e'; g.font = `700 ${w * 0.06}px "${FONTS.serif}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, -w / 4, -h * 0.32);
  g.strokeStyle = alpha('#6a4a2a', 0.5); g.lineWidth = 3; for (let i = 0; i < 6; i++) { const yy = -h * 0.18 + i * h * 0.1; g.beginPath(); g.moveTo(-w * 0.44, yy); g.lineTo(-w * (0.08 + 0.1 * ((i * 3) % 4) / 3), yy); g.stroke(); }
  if (right) right(g, w, h);
  else if (scribble > 0) { const r = rng(5); g.strokeStyle = '#2a1e30'; g.lineWidth = 3.5; g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const yy = -h * 0.3 + i * h * 0.095, k = clamp(scribble * 7 - i); if (k <= 0) break; g.beginPath(); const x0 = w * 0.06, x1 = x0 + (w * 0.36) * k; for (let xx = x0; xx <= x1; xx += 6) g.lineTo(xx, yy + Math.sin(xx * 0.35 + i) * 5 * r() ); g.stroke(); } }
  g.restore();
}
// ---------- tax stamp thump (round red "TAXED" stamp mark, no frame), k 0..1 ----------
export function taxedMark(g, x, y, s, k, rot = -0.2, text = 'TAXED') {
  if (k <= 0) return; const sc = lerp(2.4, 1, ease.out(clamp(k)));
  g.save(); g.globalAlpha *= clamp(k * 3); g.translate(x, y); g.rotate(rot); g.scale(s * sc, s * sc);
  g.strokeStyle = '#d8302a'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 80, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 66, 0, 7); g.stroke();
  g.fillStyle = '#d8302a'; g.font = `700 44px "${FONTS.title}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 2);
  for (const a of [-1, 1]) { g.save(); g.rotate(a * 1.15); crown(g, 0, -52, 0.32, '#d8302a'); g.restore(); }
  g.restore();
}
// ---------- dust burst puff when something heavy lands ----------
export function dustBurst(g, x, y, u, s = 1, col = '#e8d8c0') {
  if (u <= 0 || u >= 1) return; const r = rng(17);
  for (let i = 0; i < 14; i++) { const dir = r() < 0.5 ? -1 : 1, d = (60 + r() * 200) * s * ease.out(u), rad = (20 + r() * 34) * s * (0.6 + u);
    g.fillStyle = alpha(col, 0.55 * (1 - u)); g.beginPath(); g.arc(x + dir * d, y - r() * 50 * s * u - 10 * s, rad, 0, 7); g.fill(); }
}
