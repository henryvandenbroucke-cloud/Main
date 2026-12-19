// lib/sl.js — helpers for the sleeping-at-work short: seated poses, the dozing head-bob, Zzz letters, the sleep demon,
// coffee mug, medal, yen coin, rule card, local-time helper.
import { E, clamp, lerp, ease, prog, alpha, shade, rr, linGrad, radGrad, glow } from '/engine/core.js';
import { INK, BP } from './bean.js';
import { outlinedText, card, popAt, popK } from './ui.js';

// local shot time of an absolute voice time
export const L = (info, at) => at - info.shot.start;

// ---- poses (bean units, feet on y = 0) ----
const LEGS_SF = { kF: [10, -64], fF: [12, 0], kB: [-10, -64], fB: [-12, 0] };
export const SP = {
  sitFront: BP.sitFront,
  sitFold: { head: [0, -182], sh: [0, -148], hip: [0, -72], eF: [10, -108], hF: [-14, -110], eB: [-10, -108], hB: [14, -112], ...LEGS_SF },
  sitCupUp: { head: [0, -182], sh: [0, -148], hip: [0, -72], eF: [20, -112], hF: [6, -150], eB: [-8, -112], hB: [-10, -90], ...LEGS_SF },
  sitCupDown: { head: [0, -182], sh: [0, -148], hip: [0, -72], eF: [22, -110], hF: [18, -118], eB: [-8, -112], hB: [-10, -90], ...LEGS_SF },
  sitShrug: { head: [0, -184], sh: [0, -150], hip: [0, -72], eF: [36, -136], hF: [52, -166], eB: [-36, -136], hB: [-52, -166], ...LEGS_SF },
  sitDesk: { head: [0, -176], sh: [0, -146], hip: [0, -72], eF: [24, -108], hF: [16, -122], eB: [-24, -108], hB: [-16, -122], ...LEGS_SF },
  sitWrite: { head: [2, -176], sh: [0, -146], hip: [0, -72], eF: [26, -106], hF: [10, -118], eB: [-24, -110], hB: [-8, -120], ...LEGS_SF },
  sitPoint: { head: [0, -182], sh: [0, -148], hip: [0, -72], eF: [30, -150], hF: [40, -196], eB: [-10, -108], hB: [-10, -92], ...LEGS_SF },
  point: { head: [4, -208], sh: [1, -174], hip: [0, -100], eF: [34, -170], hF: [64, -196], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] },
  lean: { head: [14, -202], sh: [6, -170], hip: [0, -100], eF: [26, -140], hF: [20, -110], eB: [-20, -140], hB: [-14, -110], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] },
};
// dozing: head lolls to one side and bobs; returns { headTilt, dy }
export function doze(t, side = 1, amt = 1, seed = 0) {
  const nod = Math.sin(t * 1.3 + seed) * 0.5 + 0.5, jerk = Math.max(0, Math.sin(t * 0.55 + seed * 2)) ** 18;
  return { headTilt: side * (0.18 + 0.08 * nod - 0.2 * jerk) * amt, dy: (4 + 4 * nod - 6 * jerk) * amt };
}
export const withDy = (p, dy) => ({ ...p, head: [p.head[0], p.head[1] + dy] });

// ---- Zzz letters drifting up from (x, y); s = size ----
export function zzz(g, t, x, y, s = 1, a = 1, seed = 0) {
  for (let i = 0; i < 3; i++) {
    const ph = ((t * 0.55 + i / 3 + seed * 0.13) % 1);
    const k = Math.sin(ph * Math.PI);
    outlinedText(g, 'Z', x + ph * 70 * s + Math.sin(ph * 6 + i) * 10 * s, y - ph * 170 * s, { size: (34 + 22 * i) * s * (0.6 + 0.4 * ph), color: '#bfe3ff', sw: 7 * s, a: a * k, shadow: false });
  }
}
// ---- coffee mug (local: bottom-centre at x, y) ----
export function mug(g, x, y, s = 30, rot = 0, steam = 0, t = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = s * 0.09;
  g.beginPath(); g.arc(s * 0.5, -s * 0.5, s * 0.26, -1.2, 1.2); g.stroke();
  rr(g, -s * 0.5, -s, s, s, s * 0.14); g.fillStyle = '#ffffff'; g.fill(); g.stroke();
  g.fillStyle = '#e04a3a'; g.fillRect(-s * 0.5 + 2, -s * 0.62, s - 4, s * 0.16);
  g.restore();
  if (steam > 0) { g.save(); g.strokeStyle = alpha('#ffffff', 0.6 * steam); g.lineWidth = s * 0.08; g.lineCap = 'round';
    for (const dx of [-0.18, 0.15]) { g.beginPath(); for (let i = 0; i <= 10; i++) { const u = i / 10, yy = y - s * 1.1 - u * s * 0.9, xx = x + dx * s + Math.sin(u * 6 + t * 4 + dx * 9) * s * 0.08; i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); }
    g.restore(); }
}
// ---- gold medal / badge ----
export function medal(g, x, y, r, text = 'HARD WORKER', rot = 0, shine = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = '#e04a3a'; g.strokeStyle = INK; g.lineWidth = r * 0.07; g.lineJoin = 'round';
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * r * 0.15, -r * 0.6); g.lineTo(sx * r * 0.62, r * 0.9); g.lineTo(sx * r * 0.38, r * 0.72); g.lineTo(sx * r * 0.2, r * 1.05); g.lineTo(sx * r * 0.0, -r * 0.4); g.closePath(); g.fill(); g.stroke(); }
  if (shine > 0) glow(g, 0, 0, r * 2.2, '#ffe066', 0.5 * shine);
  g.fillStyle = radGrad(g, -r * 0.3, -r * 0.35, r * 0.1, r * 1.1, ['#fff3a8', '#ffd23f', '#e8a020']); g.beginPath();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, rr2 = i % 2 ? r * 0.92 : r; g.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.arc(0, 0, r * 0.7, 0, 7); g.strokeStyle = alpha('#b8740c', 0.8); g.lineWidth = r * 0.05; g.stroke();
  g.fillStyle = '#b8740c'; g.font = `700 ${r * 0.62}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', 0, -r * 0.18);
  if (text) { const lines = text.split(' '); g.font = `700 ${r * 0.21}px Fredoka`; lines.forEach((l, i) => g.fillText(l, 0, r * (0.25 + i * 0.22))); }
  if (shine > 0) { g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); g.fillStyle = alpha('#ffffff', 0.55); const sx = lerp(-r * 2, r * 2, shine); g.beginPath(); g.moveTo(sx - r * 0.3, -r); g.lineTo(sx, -r); g.lineTo(sx - r * 0.6, r); g.lineTo(sx - r * 0.9, r); g.closePath(); g.fill(); g.restore(); }
  g.restore();
}
// ---- yen coin ----
export function yen(g, x, y, r, spin = 0) {
  const sx = Math.max(0.12, Math.abs(Math.cos(spin))); g.save(); g.translate(x, y); g.scale(sx, 1);
  g.fillStyle = '#ffc93a'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.1; g.stroke();
  g.strokeStyle = '#e8a020'; g.lineWidth = r * 0.06; g.beginPath(); g.arc(0, 0, r * 0.75, 0, 7); g.stroke();
  if (sx > 0.4) { g.fillStyle = '#c87a10'; g.font = `700 ${r * 1.05}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('¥', 0, r * 0.05); }
  g.restore();
}
// ---- pillow ----
export function pillow(g, x, y, w, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); const h = w * 0.62;
  g.beginPath(); g.moveTo(-w / 2, -h / 2); g.quadraticCurveTo(0, -h / 2 + h * 0.16, w / 2, -h / 2); g.quadraticCurveTo(w / 2 - w * 0.08, 0, w / 2, h / 2);
  g.quadraticCurveTo(0, h / 2 - h * 0.16, -w / 2, h / 2); g.quadraticCurveTo(-w / 2 + w * 0.08, 0, -w / 2, -h / 2); g.closePath();
  g.fillStyle = linGrad(g, 0, -h / 2, 0, h / 2, ['#ffffff', '#e9e4f6']); g.fill(); g.strokeStyle = INK; g.lineWidth = w * 0.05; g.lineJoin = 'round'; g.stroke();
  g.strokeStyle = alpha('#9a8fc0', 0.6); g.lineWidth = w * 0.025; g.beginPath(); g.moveTo(-w * 0.2, -h * 0.1); g.lineTo(w * 0.1, h * 0.12); g.stroke();
  g.restore();
}
// ---- the sleep demon: a small, round, cute purple imp with stubby horns and bat wings. swing 0..1 = pillow swing ----
export function demon(g, x, y, r, t, o = {}) {
  const { swing = -1, wave = 0, look = [0, 0], grin = 1, facing = 1, pillowOn = true } = o;
  const bob = Math.sin(t * 4.2) * r * 0.08;
  g.save(); g.translate(x, y + bob); g.scale(facing, 1); g.lineJoin = 'round'; g.lineCap = 'round';
  // wings
  const fl = Math.sin(t * 18) * 0.35;
  for (const sx of [-1, 1]) { g.save(); g.scale(sx, 1); g.rotate(-0.2 + fl * 0.6);
    g.beginPath(); g.moveTo(r * 0.7, -r * 0.15); g.quadraticCurveTo(r * 1.5, -r * 0.9, r * 1.9, -r * 0.55); g.quadraticCurveTo(r * 1.65, -r * 0.3, r * 1.75, -r * 0.05);
    g.quadraticCurveTo(r * 1.45, -r * 0.1, r * 1.42, r * 0.15); g.quadraticCurveTo(r * 1.1, 0, r * 0.75, r * 0.2); g.closePath();
    g.fillStyle = '#5b3a9a'; g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.07; g.stroke(); g.restore(); }
  // tail
  g.strokeStyle = INK; g.lineWidth = r * 0.16; g.beginPath(); g.moveTo(-r * 0.3, r * 0.8); g.quadraticCurveTo(-r * 0.9, r * 1.4, -r * 1.2, r * 1.0 + Math.sin(t * 3) * r * 0.15); g.stroke();
  g.strokeStyle = '#9a6ae0'; g.lineWidth = r * 0.08; g.stroke();
  g.fillStyle = '#9a6ae0'; g.beginPath(); g.moveTo(-r * 1.2, r * 0.85); g.lineTo(-r * 1.45, r * 1.05); g.lineTo(-r * 1.1, r * 1.2); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.06; g.stroke();
  // horns
  for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * r * 0.35, -r * 0.82); g.quadraticCurveTo(sx * r * 0.55, -r * 1.35, sx * r * 0.62, -r * 1.3); g.quadraticCurveTo(sx * r * 0.7, -r * 1.0, sx * r * 0.68, -r * 0.62); g.closePath(); g.fillStyle = '#ffd9a8'; g.fill(); g.lineWidth = r * 0.06; g.strokeStyle = INK; g.stroke(); }
  // body
  g.fillStyle = radGrad(g, -r * 0.35, -r * 0.4, r * 0.1, r * 1.2, ['#c9a6ff', '#9a6ae0', '#6f45b8']); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.07; g.stroke();
  // nightcap
  g.save(); g.rotate(0.35); g.beginPath(); g.moveTo(-r * 0.75, -r * 0.55); g.quadraticCurveTo(-r * 0.1, -r * 1.25, r * 0.75, -r * 0.62); g.quadraticCurveTo(r * 1.25, -r * 0.55, r * 1.35, r * 0.05); g.quadraticCurveTo(r * 0.9, -r * 0.5, r * 0.55, -r * 0.35); g.closePath();
  g.fillStyle = '#3a6ad6'; g.fill(); g.lineWidth = r * 0.06; g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(r * 1.35, r * 0.08, r * 0.16, 0, 7); g.fill(); g.stroke(); g.restore();
  // face
  for (const sx of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(sx * r * 0.32, -r * 0.08, r * 0.2, r * 0.24, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.05; g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(sx * r * 0.32 + look[0] * r * 0.07, -r * 0.05 + look[1] * r * 0.07, r * 0.1, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx * r * 0.32 + look[0] * r * 0.07 - r * 0.03, -r * 0.09, r * 0.035, 0, 7); g.fill(); }
  g.fillStyle = alpha('#ff8ab8', 0.55); for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * r * 0.58, r * 0.2, r * 0.13, r * 0.08, 0, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = r * 0.06; g.beginPath(); g.arc(0, r * 0.22, r * 0.28 * grin, 0.25, Math.PI - 0.25); g.stroke();
  g.fillStyle = '#ffffff'; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * r * 0.12, r * 0.47); g.lineTo(sx * r * 0.2, r * 0.6); g.lineTo(sx * r * 0.27, r * 0.44); g.closePath(); g.fill(); }
  // arms + pillow (near arm swings the pillow over its head when swing 0..1)
  g.strokeStyle = INK; g.lineWidth = r * 0.12;
  const wv = wave > 0 ? Math.sin(t * 12) * 0.5 * wave : 0;
  g.beginPath(); g.moveTo(-r * 0.85, r * 0.2); g.lineTo(-r * 1.25, r * (wave > 0 ? -0.5 : 0.5) + wv * r); g.stroke();
  if (pillowOn) {
    const a = swing < 0 ? 0.4 : lerp(-2.2, 0.9, ease.in(clamp(swing)));
    const hx = r * 0.95 + Math.cos(a - 0.6) * r * 0.5, hy = r * 0.2 + Math.sin(a - 0.6) * r * 0.5;
    g.beginPath(); g.moveTo(r * 0.85, r * 0.2); g.lineTo(hx, hy); g.stroke();
    pillow(g, hx + Math.cos(a - 0.6) * r * 0.75, hy + Math.sin(a - 0.6) * r * 0.75, r * 1.25, a);
  } else { g.beginPath(); g.moveTo(r * 0.85, r * 0.2); g.lineTo(r * 1.25, r * 0.5); g.stroke(); }
  g.restore();
}
// ---- rule card: "RULE 1" pill + a line of text ----
export function ruleCard(g, t, t0, n, txt, o = {}) {
  const { y = 330, col = ['#ff7a2a', '#3d7be0', '#e04a3a'][n - 1] } = o;
  const k = popK(t, t0, 0.32); if (k <= 0) return;
  popAt(g, E.W / 2, y, k, (g) => {
    g.save(); g.translate(E.W / 2, y); g.rotate(-0.03);
    card(g, -300, -95, 600, 190, { r: 50, fill: col, lw: 8 });
    outlinedText(g, `RULE ${n}`, 0, txt ? -28 : 0, { size: txt ? 92 : 118, color: '#ffffff', sw: 16 });
    if (txt) outlinedText(g, txt, 0, 52, { size: 46, color: '#ffffff', sw: 10, shadow: false });
    g.restore();
  });
}
// ---- pill label (screen space) ----
export function tag(g, x, y, k, str, o = {}) {
  if (k <= 0) return; const { fill = '#ffd23f', color = INK, size = 58, rot = -0.06 } = o;
  g.save(); g.font = `700 ${size}px Fredoka`; const w = g.measureText(str).width + size * 1.1; g.restore();
  popAt(g, x, y, k, (g) => { g.save(); g.translate(x, y); g.rotate(rot); card(g, -w / 2, -size * 0.9, w, size * 1.8, { r: size * 0.9, fill }); outlinedText(g, str, 0, 2, { size, color, sw: color === '#ffffff' ? size * 0.16 : 0.01, shadow: false, stroke: color === '#ffffff' ? INK : fill }); g.restore(); });
}
// ---- simple wall clock showing time h (hours, e.g. 17.5 = 5:30) ----
export function wallClock(g, x, y, r, h) {
  g.save(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.12; g.stroke();
  g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = r * 0.06; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); g.lineTo(x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85); g.stroke(); }
  const ha = (h % 12) / 12 * Math.PI * 2 - Math.PI / 2, ma = (h % 1) * Math.PI * 2 - Math.PI / 2;
  g.lineWidth = r * 0.12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ha) * r * 0.45, y + Math.sin(ha) * r * 0.45); g.stroke();
  g.lineWidth = r * 0.08; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(ma) * r * 0.7, y + Math.sin(ma) * r * 0.7); g.stroke();
  g.fillStyle = '#e04a3a'; g.beginPath(); g.arc(x, y, r * 0.09, 0, 7); g.fill(); g.restore();
}
