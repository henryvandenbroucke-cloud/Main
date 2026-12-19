// lib/bean.js — the bright "bean" character (from the yawn short; + masks, caps, sailor tops, sweat drops): white round head with a thin dark outline,
// coloured bean-shaped body, thin dark stick limbs. Built on the engine's POSES (same 11 points).
// Local space: feet on y=0, up is -y, the figure faces +x. Height ≈ 266 units at s = 1.
import { clamp, lerp, ease, mixVal, alpha, shade, mix, rr, radGrad, linGrad } from '/engine/core.js';
import { POSES } from '/engine/rig2d.js';

export const INK = '#1b1a22';
const MOUTH = '#5a1424', TONGUE = '#ff7d8c', TEETH = '#ffffff', BLUSH = '#ff8a9a', TEAR = '#8fd4ff';

// ---------- timing helpers ----------
// yawn curve 0..1: slow open (inhale), hold with a little tremble, quicker close
export function yawnK(t, t0, dur = 1.8, peak = 1) {
  const u = (t - t0) / dur; if (u <= 0 || u >= 1) return 0;
  if (u < 0.45) return peak * ease.inOut(u / 0.45);
  if (u < 0.8) return peak * (0.97 + 0.03 * Math.sin((u - 0.45) * 60));
  return peak * (1 - ease.inOut((u - 0.8) / 0.2));
}
export const blinkAt = (t, period = 3.3, off = 0) => ((t + off) % period) > period - 0.12;

// extra poses for this video
export const BP = {
  ...POSES,
  stretch: { head: [-2, -212], sh: [0, -176], hip: [0, -100], eF: [30, -214], hF: [10, -256], eB: [-28, -212], hB: [-8, -256], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] },
  armsUpWide: { head: [0, -210], sh: [0, -176], hip: [0, -100], eF: [36, -200], hF: [46, -240], eB: [-36, -200], hB: [-46, -240], kF: [8, -50], fF: [10, 0], kB: [-8, -50], fB: [-10, 0] },
  wag: { head: [4, -209], sh: [1, -174], hip: [0, -100], eF: [26, -170], hF: [30, -214], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] },
  pointDown: { head: [6, -206], sh: [1, -174], hip: [0, -100], eF: [30, -140], hF: [46, -104], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] },
  hipsHands: { head: [3, -208], sh: [0, -174], hip: [0, -100], eF: [30, -140], hF: [14, -112], eB: [-30, -140], hB: [-14, -112], kF: [8, -50], fF: [10, 0], kB: [-8, -50], fB: [-10, 0] },
  read: { head: [8, -204], sh: [1, -172], hip: [0, -100], eF: [20, -136], hF: [34, -150], eB: [14, -136], hB: [28, -152], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] },
  sitRead: { head: [8, -178], sh: [1, -146], hip: [0, -72], eF: [22, -110], hF: [38, -124], eB: [16, -110], hB: [32, -126], kF: [44, -74], fF: [46, 0], kB: [40, -72], fB: [38, 0] },
  sitHands: { head: [4, -180], sh: [1, -146], hip: [0, -72], eF: [18, -106], hF: [30, -80], eB: [12, -106], hB: [24, -80], kF: [44, -74], fF: [46, 0], kB: [40, -72], fB: [38, 0] },
  sitStretch: { head: [-2, -184], sh: [0, -148], hip: [0, -72], eF: [30, -188], hF: [12, -228], eB: [-28, -186], hB: [-10, -228], kF: [44, -74], fF: [46, 0], kB: [40, -72], fB: [38, 0] },
  leanIn: { head: [16, -200], sh: [8, -168], hip: [0, -100], eF: [26, -150], hF: [40, -176], eB: [-8, -136], hB: [-10, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] },
  sitFront: { head: [0, -182], sh: [0, -148], hip: [0, -72], eF: [6, -112], hF: [8, -78], eB: [-6, -112], hB: [-8, -78], kF: [10, -64], fF: [12, 0], kB: [-10, -64], fB: [-12, 0] },
  sitFrontStretch: { head: [0, -186], sh: [0, -150], hip: [0, -72], eF: [36, -176], hF: [46, -216], eB: [-36, -176], hB: [-46, -216], kF: [10, -64], fF: [12, 0], kB: [-10, -64], fB: [-12, 0] },
  fold: { head: [3, -208], sh: [0, -174], hip: [0, -100], eF: [8, -132], hF: [-14, -134], eB: [-8, -132], hB: [14, -136], kF: [8, -50], fF: [10, 0], kB: [-8, -50], fB: [-10, 0] },
  fingerUp: { head: [5, -208], sh: [1, -174], hip: [0, -100], eF: [24, -150], hF: [30, -196], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] },
};
export const bpose = (n) => (typeof n === 'string' ? BP[n] || BP.stand : n);
export function posesB(t, keys, blend = 0.3) {
  let cur = bpose(keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    const [ti, pi] = keys[i]; if (t < ti) break;
    const k = clamp((t - ti) / blend); cur = k >= 1 ? bpose(pi) : mixVal(cur, bpose(pi), ease.inOut(k));
    if (k < 1) return cur;
  }
  return cur;
}
export function breatheB(p, t, amt = 1, seed = 0) {
  const b = Math.sin(t * 2.2 + seed) * 1.8 * amt, sw = Math.sin(t * 0.9 + seed * 2) * 1.3 * amt;
  const q = { ...p }; for (const k of ['head', 'sh', 'eF', 'hF', 'eB', 'hB']) q[k] = [p[k][0] + sw * (k === 'head' ? 1.2 : 0.6), p[k][1] + b]; return q;
}

// ---------- head ----------
function hairBack(g, r, ch, side) {
  const c = ch.hairColor || '#3a2a22';
  g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = r * 0.045;
  if (ch.hair === 'bob') { g.beginPath(); g.moveTo(-r * 1.08, -r * 0.1); g.quadraticCurveTo(-r * 1.2, r * 0.62, -r * 0.62, r * 0.66); g.lineTo(r * 0.62, r * 0.66); g.quadraticCurveTo(r * 1.2, r * 0.62, r * 1.08, -r * 0.1); g.closePath(); g.fill(); g.stroke(); }
  if (ch.hair === 'pony') { g.beginPath(); g.moveTo(-r * 0.7, -r * 0.6); g.quadraticCurveTo(-r * 1.7, -r * 0.3, -r * 1.25, r * 0.7); g.quadraticCurveTo(-r * 1.05, r * 0.1, -r * 0.6, -r * 0.2); g.closePath(); g.fill(); g.stroke(); }
  if (ch.hair === 'long') { g.beginPath(); g.moveTo(-r * 1.05, -r * 0.2); g.quadraticCurveTo(-r * 1.25, r * 0.9, -r * 0.8, r * 1.15); g.lineTo(r * 0.8, r * 1.15); g.quadraticCurveTo(r * 1.25, r * 0.9, r * 1.05, -r * 0.2); g.closePath(); g.fill(); g.stroke(); }
}
function hairFront(g, r, ch, sh) {
  const c = ch.hairColor || '#3a2a22', hi = shade(c, 0.3), lw = r * 0.045;
  const cap = (fr) => { // fr: fringe points along the bottom edge, from right to left
    g.beginPath(); g.arc(sh, 0, r * 1.035, Math.PI * 1.0 + 0.12, Math.PI * 2 - 0.12);
    for (const [x, y] of fr) g.lineTo(sh + x * r, y * r);
    g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
    g.strokeStyle = alpha(hi, 0.8); g.lineWidth = r * 0.06; g.lineCap = 'round'; g.beginPath(); g.arc(sh - r * 0.1, -r * 0.1, r * 0.72, Math.PI * 1.22, Math.PI * 1.45); g.stroke();
  };
  switch (ch.hair) {
    case 'side': cap([[0.98, -0.2], [0.75, -0.42], [0.35, -0.5], [0.05, -0.62], [-0.2, -0.42], [-0.6, -0.36], [-0.95, -0.12]]); break;
    case 'short': cap([[0.98, -0.25], [0.7, -0.5], [0.45, -0.44], [0.2, -0.52], [-0.05, -0.45], [-0.3, -0.53], [-0.6, -0.45], [-0.97, -0.22]]); break;
    case 'bob': cap([[1.0, 0.05], [0.8, -0.3], [0.4, -0.42], [0.0, -0.4], [-0.4, -0.42], [-0.8, -0.3], [-1.0, 0.05]]); break;
    case 'pony': cap([[0.98, -0.18], [0.6, -0.45], [0.15, -0.5], [-0.3, -0.48], [-0.98, -0.15]]); break;
    case 'long': cap([[1.0, 0.1], [0.82, -0.28], [0.3, -0.55], [-0.1, -0.4], [-0.6, -0.36], [-1.0, 0.1]]); break;
    case 'bun': cap([[0.98, -0.2], [0.6, -0.48], [0.0, -0.55], [-0.6, -0.48], [-0.98, -0.2]]);
      g.fillStyle = c; g.beginPath(); g.arc(sh - r * 0.1, -r * 1.12, r * 0.36, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); break;
    case 'curly': { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = lw;
      const pts = []; for (let i = 0; i <= 9; i++) { const a = Math.PI * (1.0 + i / 9); pts.push([sh + Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95 - r * 0.02]); }
      for (const [x, y] of pts) { g.beginPath(); g.arc(x, y, r * 0.3, 0, Math.PI * 2); g.fill(); g.stroke(); }
      g.beginPath(); g.arc(sh, -r * 0.1, r * 0.92, Math.PI * 1.05, Math.PI * 1.95); g.lineTo(sh + r * 0.7, -r * 0.45); g.lineTo(sh - r * 0.7, -r * 0.45); g.closePath(); g.fill(); break; }
    case 'spiky': { g.fillStyle = c; g.beginPath(); g.moveTo(sh + r * 0.98, -r * 0.2);
      const n = 7; for (let i = 0; i <= n; i++) { const a = Math.PI * (1.95 - (0.9 * i) / n); const rr2 = i % 2 ? r * 1.28 : r * 1.0; g.lineTo(sh + Math.cos(a) * rr2, Math.sin(a) * rr2); }
      g.lineTo(sh - r * 0.98, -r * 0.2); g.lineTo(sh - r * 0.5, -r * 0.5); g.lineTo(sh, -r * 0.42); g.lineTo(sh + r * 0.5, -r * 0.52); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); break; }
    case 'messy': { // scientist: wild grey tufts on the sides, bald top
      g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = lw;
      for (const sx of [-1, 1]) { g.beginPath(); const bx = sh + sx * r * 0.86, by = -r * 0.2; g.moveTo(bx, by - r * 0.42);
        for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * Math.PI; const rr2 = i % 2 ? r * 0.44 : r * 0.3; g.lineTo(bx + sx * Math.cos(a) * rr2, by + Math.sin(a) * rr2); }
        g.closePath(); g.fill(); g.stroke(); }
      break; }
  }
  if (ch.hat === 'cap') { const hc = ch.hatColor || '#26335c';  // station-staff cap: crown + stiff visor + gold badge
    g.fillStyle = hc; g.strokeStyle = INK; g.lineWidth = lw;
    g.beginPath(); g.moveTo(sh - r * 1.02, -r * 0.3); g.quadraticCurveTo(sh - r * 1.05, -r * 1.25, sh, -r * 1.22); g.quadraticCurveTo(sh + r * 1.08, -r * 1.25, sh + r * 1.04, -r * 0.3); g.closePath(); g.fill(); g.stroke();
    rr(g, sh - r * 1.06, -r * 0.48, r * 2.12, r * 0.22, r * 0.08); g.fillStyle = shade(hc, -0.25); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(sh + r * 0.1, -r * 0.3); g.quadraticCurveTo(sh + r * 0.9, -r * 0.28, sh + r * 1.25, -r * 0.12); g.lineTo(sh + r * 0.1, -r * 0.18); g.closePath(); g.fillStyle = INK; g.fill();
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(sh + r * 0.05, -r * 0.82, r * 0.14, 0, 7); g.fill(); g.lineWidth = lw * 0.7; g.stroke(); }
  if (ch.hat === 'tricorn') { const hc = ch.hatColor || '#2a2238', y0 = -r * 0.62;  // Georgian three-cornered hat, seen from the front
    g.fillStyle = shade(hc, -0.15); g.strokeStyle = INK; g.lineWidth = lw;
    g.beginPath(); g.arc(sh, y0 - r * 0.2, r * 0.66, Math.PI, Math.PI * 2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = hc; g.beginPath(); g.moveTo(sh - r * 1.38, y0 - r * 0.42);
    g.quadraticCurveTo(sh - r * 0.7, y0 + r * 0.05, sh, y0 + r * 0.22); g.quadraticCurveTo(sh + r * 0.7, y0 + r * 0.05, sh + r * 1.38, y0 - r * 0.42);
    g.quadraticCurveTo(sh + r * 0.9, y0 - r * 0.36, sh + r * 0.55, y0 - r * 0.62); g.quadraticCurveTo(sh, y0 - r * 0.2, sh - r * 0.55, y0 - r * 0.62);
    g.quadraticCurveTo(sh - r * 0.9, y0 - r * 0.36, sh - r * 1.38, y0 - r * 0.42); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#e8c062'; g.lineWidth = lw * 1.3; g.beginPath(); g.moveTo(sh - r * 1.25, y0 - r * 0.36); g.quadraticCurveTo(sh - r * 0.65, y0 + r * 0.04, sh, y0 + r * 0.15); g.quadraticCurveTo(sh + r * 0.65, y0 + r * 0.04, sh + r * 1.25, y0 - r * 0.36); g.stroke(); }
  if (ch.hat === 'tophat') { const hc = ch.hatColor || '#1e1a24', y0 = -r * 0.66;
    g.fillStyle = hc; g.strokeStyle = INK; g.lineWidth = lw;
    g.beginPath(); g.moveTo(sh - r * 0.6, y0); g.lineTo(sh - r * 0.66, y0 - r * 1.15); g.quadraticCurveTo(sh, y0 - r * 1.25, sh + r * 0.66, y0 - r * 1.15); g.lineTo(sh + r * 0.6, y0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = ch.bandColor || '#8a2a3a'; g.fillRect(sh - r * 0.6, y0 - r * 0.32, r * 1.2, r * 0.2);
    g.fillStyle = hc; g.beginPath(); g.ellipse(sh, y0, r * 1.05, r * 0.16, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  if (ch.hat === 'boyar') { const hc = ch.hatColor || '#5a3a24', y0 = -r * 0.45, top = -r * 1.72;  // tall fur gorlatnaya hat: velvet crown + fluffy fur walls
    g.fillStyle = ch.hatTop || '#b8282e'; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.ellipse(sh, top + r * 0.02, r * 0.9, r * 0.42, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = alpha('#ffffff', 0.3); g.lineWidth = r * 0.06; g.beginPath(); g.ellipse(sh - r * 0.2, top - r * 0.12, r * 0.45, r * 0.18, 0, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
    const fur = linGrad(g, sh - r, 0, sh + r, 0, [shade(hc, 0.3), shade(hc, 0.1), shade(hc, -0.2)]);
    g.beginPath(); g.moveTo(sh - r * 1.0, y0);
    for (let i = 0; i <= 8; i++) { const yy = lerp(y0, top, i / 8); g.quadraticCurveTo(sh - r * (1.12 + 0.06 * (i / 8)) - r * 0.08, yy - r * 0.08, sh - r * (1.05 + 0.08 * (i / 8)), yy - r * 0.16); }
    for (let i = 0; i <= 10; i++) { const x = lerp(-1.13, 1.13, i / 10); g.quadraticCurveTo(sh + (x - 0.06) * r, top - r * 0.2, sh + (x + 0.05) * r, top - r * 0.06 * (i % 2)); }
    for (let i = 8; i >= 0; i--) { const yy = lerp(y0, top, i / 8); g.quadraticCurveTo(sh + r * (1.12 + 0.06 * (i / 8)) + r * 0.08, yy + r * 0.04, sh + r * (1.05 + 0.08 * (i / 8)), yy); }
    g.quadraticCurveTo(sh, y0 + r * 0.16, sh - r * 1.0, y0); g.closePath(); g.fillStyle = fur; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
    g.strokeStyle = alpha(shade(hc, -0.45), 0.5); g.lineWidth = r * 0.04; g.lineCap = 'round';
    for (let i = 0; i < 16; i++) { const u = ((i * 0.618) % 1), v = ((i * 0.37) % 1), x = sh + lerp(-0.85, 0.85, u) * r, yy = lerp(y0 - r * 0.1, top + r * 0.1, v); g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + r * 0.08, yy - r * 0.08, x + r * 0.04, yy - r * 0.2); g.stroke(); }
    g.strokeStyle = alpha('#ffffff', 0.22); g.lineWidth = r * 0.09; g.beginPath(); g.moveTo(sh - r * 0.7, y0 - r * 0.15); g.lineTo(sh - r * 0.75, top + r * 0.15); g.stroke(); }
  if (ch.hat === 'kolpak' || ch.hat === 'guard') { const hc = ch.hatColor || '#8a6a4a', fur = ch.furColor || '#5a3a24', y0 = -r * 0.42;  // soft felt cap (peasant) / tall red guard cap, both with a fur band
    const tall = ch.hat === 'guard' ? 1.55 : 1.25;
    g.fillStyle = hc; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.moveTo(sh - r * 0.98, y0);
    g.quadraticCurveTo(sh - r * 1.0, -r * tall, sh + r * 0.15, -r * (tall + 0.12)); g.quadraticCurveTo(sh + r * 0.75, -r * (tall + 0.05), sh + r * 0.98, y0); g.closePath(); g.fill(); g.stroke();
    if (ch.hat === 'kolpak') { g.beginPath(); g.moveTo(sh + r * 0.1, -r * (tall + 0.1)); g.quadraticCurveTo(sh + r * 0.75, -r * (tall + 0.25), sh + r * 0.85, -r * (tall - 0.35)); g.quadraticCurveTo(sh + r * 0.55, -r * (tall - 0.1), sh + r * 0.3, -r * (tall - 0.05)); g.closePath(); g.fillStyle = shade(hc, -0.12); g.fill(); g.stroke(); }
    rr(g, sh - r * 1.1, y0 - r * 0.3, r * 2.2, r * 0.42, r * 0.2); g.fillStyle = fur; g.fill(); g.stroke();
    g.strokeStyle = alpha(shade(fur, -0.45), 0.6); g.lineWidth = r * 0.03; for (let i = 0; i < 12; i++) { const x = sh - r * 1.0 + i * r * 0.18; g.beginPath(); g.moveTo(x, y0 - r * 0.22); g.lineTo(x + r * 0.05, y0 + r * 0.04); g.stroke(); } }
  if (ch.hat === 'laurel') { const y0 = -r * 0.5, lc = ch.hatColor || '#4f9a3a';  // Roman laurel wreath (front view): a band across the brow, leaves fanning out to both sides
    g.strokeStyle = shade(lc, -0.4); g.lineWidth = lw * 1.1; g.beginPath(); for (let i = 0; i <= 20; i++) { const x = -1 + i / 10, yy = y0 + r * 0.1 * x * x; i ? g.lineTo(sh + x * r * 0.98, yy) : g.moveTo(sh + x * r * 0.98, yy); } g.stroke();
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) { const x = side * (0.16 + i * 0.17), yy = y0 + r * 0.1 * x * x;
      for (const up of [1, -1]) { const th = side * (up > 0 ? 1.0 : 1.95); g.save(); g.translate(sh + x * r * 0.98, yy + (up > 0 ? -r * 0.02 : r * 0.03)); g.rotate(th);
        g.fillStyle = (i + (up > 0 ? 0 : 1)) % 2 ? shade(lc, 0.2) : lc; g.strokeStyle = INK; g.lineWidth = lw * 0.6;
        g.beginPath(); g.ellipse(0, -r * 0.11, r * 0.06, r * 0.13, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); } }
    g.fillStyle = shade(lc, -0.1); g.strokeStyle = INK; g.lineWidth = lw * 0.6; g.beginPath(); g.arc(sh, y0 - r * 0.02, r * 0.07, 0, Math.PI * 2); g.fill(); g.stroke(); }
  if (ch.hat === 'beanie') { const hc = ch.hatColor || '#e0403a';
    g.fillStyle = hc; g.beginPath(); g.arc(sh, -r * 0.18, r * 1.06, Math.PI, Math.PI * 2); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
    rr(g, sh - r * 1.1, -r * 0.4, r * 2.2, r * 0.32, r * 0.14); g.fillStyle = shade(hc, -0.15); g.fill(); g.stroke();
    g.beginPath(); g.arc(sh, -r * 1.3, r * 0.2, 0, Math.PI * 2); g.fillStyle = shade(hc, 0.25); g.fill(); g.stroke(); }
}
function eyesAndBrows(g, r, o, fx, front) {
  const ex = o.expr || 'neutral', k = o.yawn || 0, look = o.look || [0, 0];
  const sep = front ? 0.25 : 0.22, ey = -r * 0.02;
  const X = [fx - r * sep, fx + r * sep];
  const sz = front ? [1, 1] : [0.86, 1];
  g.lineCap = 'round'; g.lineJoin = 'round';
  const lw = r * 0.055;
  // brow offsets per expression: [dyInner, dyOuter] (+ = down)
  let brow = null, browUp = 0;
  const closed = o.blink || ['happy', 'sleepyClosed'].includes(ex) || k > 0.45;
  X.forEach((x, i) => {
    const s = sz[i], side = i === 0 ? -1 : 1;
    if (k > 0.45) { // squeezed shut, like > <
      g.strokeStyle = INK; g.lineWidth = lw * 1.1; g.beginPath();
      g.moveTo(x - side * r * 0.1 * s, ey - r * 0.06); g.quadraticCurveTo(x + side * r * 0.02, ey + r * 0.01, x - side * r * 0.1 * s, ey + r * 0.07); g.stroke();
      // crease at the outer corner
      g.lineWidth = lw * 0.6; g.beginPath(); g.moveTo(x + side * r * 0.12, ey - r * 0.08); g.lineTo(x + side * r * 0.2, ey - r * 0.12); g.moveTo(x + side * r * 0.13, ey + r * 0.06); g.lineTo(x + side * r * 0.21, ey + r * 0.1); g.stroke();
      if (k > 0.85) { g.fillStyle = TEAR; g.beginPath(); g.ellipse(x + side * r * 0.16, ey + r * 0.16, r * 0.035, r * 0.055, 0, 0, Math.PI * 2); g.fill(); }
      return;
    }
    if (o.blink || ex === 'happy' || ex === 'sleepyClosed') { g.strokeStyle = INK; g.lineWidth = lw; g.beginPath();
      if (ex === 'happy') g.arc(x, ey + r * 0.05, r * 0.085 * s, Math.PI * 1.15, Math.PI * 1.85); else { g.arc(x, ey - r * 0.02, r * 0.085 * s, Math.PI * 0.15, Math.PI * 0.85); }
      g.stroke(); return; }
    const lx = x + look[0] * r * 0.05, ly = ey + look[1] * r * 0.05;
    switch (ex) {
      case 'shocked': case 'stuck': { // ring eyes with tiny pupils
        const R = r * (ex === 'stuck' ? 0.15 : 0.13) * s;
        g.fillStyle = '#fff'; g.beginPath(); g.arc(x, ey, R, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.8; g.stroke();
        g.fillStyle = INK; g.beginPath(); g.arc(lx, ly, R * 0.36, 0, Math.PI * 2); g.fill(); break; }
      case 'sleepy': case 'suspicious': case 'suppress': { // lidded
        const lid = ex === 'sleepy' ? 0.55 : ex === 'suspicious' ? 0.5 : 0.35;
        g.save(); g.beginPath(); g.rect(x - r * 0.2, ey - r * 0.12 + r * 0.22 * lid, r * 0.4, r * 0.4); g.clip();
        g.fillStyle = INK; g.beginPath(); g.ellipse(lx, ly, r * 0.075 * s, r * 0.11, 0, 0, Math.PI * 2); g.fill(); g.restore();
        g.strokeStyle = INK; g.lineWidth = lw * 0.9; g.beginPath(); g.moveTo(x - r * 0.11 * s, ey - r * 0.12 + r * 0.22 * lid); g.lineTo(x + r * 0.11 * s, ey - r * 0.12 + r * 0.22 * lid + (ex === 'suspicious' ? side * r * 0.02 : 0)); g.stroke();
        if (ex === 'suppress') { g.fillStyle = alpha(TEAR, 0.9); g.beginPath(); g.ellipse(x + side * r * 0.1, ey + r * 0.1, r * 0.03, r * 0.045, 0, 0, Math.PI * 2); g.fill(); }
        break; }
      case 'awake': { // big sparkly kid eyes
        g.fillStyle = INK; g.beginPath(); g.ellipse(lx, ly, r * 0.1 * s, r * 0.135, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(lx - r * 0.03, ly - r * 0.05, r * 0.04, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(lx + r * 0.035, ly + r * 0.04, r * 0.018, 0, Math.PI * 2); g.fill(); break; }
      default: {
        const ry = r * 0.105 * (1 - clamp(k * 1.6, 0, 0.75)), big = ex === 'surprised' ? 1.25 : 1;
        g.fillStyle = INK; g.beginPath(); g.ellipse(lx, ly + (r * 0.105 - ry) * 0.6, r * 0.072 * s * big, ry * big, 0, 0, Math.PI * 2); g.fill();
        if (ry > r * 0.05) { g.fillStyle = '#fff'; g.beginPath(); g.arc(lx - r * 0.022, ly - r * 0.035, r * 0.026 * big, 0, Math.PI * 2); g.fill(); }
      }
    }
  });
  // brows
  const by = ey - r * 0.22;
  const B = { neutral: [0, 0], smile: [0, 0], happy: [-0.03, 0], surprised: [-0.08, -0.08], shocked: [-0.1, -0.1], stuck: [-0.1, -0.06], sleepy: [0.02, 0.05], suspicious: [0.06, -0.02],
    suppress: [-0.06, 0.04], worried: [-0.07, 0.04], smirk: [0.04, -0.05], awake: [-0.06, -0.06], determined: [0.06, -0.02], thinking: [-0.04, -0.06], wink: [0, -0.04] }[ex] || [0, 0];
  const yb = [B[0] - 0.09 * k, B[1] - 0.06 * k];
  g.strokeStyle = INK; g.lineWidth = lw * 0.95;
  X.forEach((x, i) => {
    const side = i === 0 ? -1 : 1; let a = yb, d = 0;
    if (ex === 'smirk' || ex === 'suspicious') { a = i === 1 ? [-0.08, -0.1] : [0.05, 0.02]; }
    g.beginPath(); g.moveTo(x - side * r * 0.08, by + a[0] * r); g.quadraticCurveTo(x + side * r * 0.02, by + Math.min(a[0], a[1]) * r - r * 0.03, x + side * r * 0.12, by + a[1] * r); g.stroke();
  });
}
function mouth(g, r, o, fx) {
  const ex = o.expr || 'neutral', k = o.yawn || 0, talk = o.talk || 0;
  const mx = fx * 1.08, my = r * 0.36; const lw = r * 0.05;
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK;
  const openOval = (w, h, cy = my) => {
    g.save(); g.beginPath(); g.ellipse(mx, cy, w, h, 0, 0, Math.PI * 2); g.fillStyle = MOUTH; g.fill(); g.clip();
    g.fillStyle = TONGUE; g.beginPath(); g.ellipse(mx, cy + h * 0.78, w * 0.72, h * 0.5, 0, 0, Math.PI * 2); g.fill();
    if (h > r * 0.12) { g.fillStyle = TEETH; g.fillRect(mx - w, cy - h, w * 2, h * 0.16); }
    g.restore(); g.lineWidth = lw; g.beginPath(); g.ellipse(mx, cy, w, h, 0, 0, Math.PI * 2); g.stroke();
  };
  if (ex !== 'stuck' && k > 0.02) { openOval(r * (0.13 + 0.12 * k), r * (0.05 + 0.36 * k), my + r * 0.08 * k); return; }
  if (talk > 0.05) { openOval(r * 0.13, r * (0.04 + 0.1 * talk)); return; }
  switch (ex) {
    case 'smile': g.lineWidth = lw; g.beginPath(); g.arc(mx, my - r * 0.14, r * 0.17, 0.35, Math.PI - 0.35); g.stroke(); break;
    case 'happy': case 'awake': { g.save(); g.beginPath(); g.moveTo(mx - r * 0.2, my - r * 0.04); g.quadraticCurveTo(mx, my + r * 0.32, mx + r * 0.2, my - r * 0.04); g.closePath(); g.fillStyle = MOUTH; g.fill(); g.clip();
      g.fillStyle = TONGUE; g.beginPath(); g.ellipse(mx, my + r * 0.18, r * 0.12, r * 0.08, 0, 0, Math.PI * 2); g.fill(); g.restore();
      g.lineWidth = lw; g.beginPath(); g.moveTo(mx - r * 0.2, my - r * 0.04); g.quadraticCurveTo(mx, my + r * 0.32, mx + r * 0.2, my - r * 0.04); g.closePath(); g.stroke(); break; }
    case 'surprised': openOval(r * 0.07, r * 0.09); break;
    case 'shocked': openOval(r * 0.12, r * 0.16); break;
    case 'smirk': g.lineWidth = lw; g.beginPath(); g.moveTo(mx - r * 0.14, my + r * 0.02); g.quadraticCurveTo(mx + r * 0.04, my + r * 0.08, mx + r * 0.18, my - r * 0.06); g.stroke(); break;
    case 'suspicious': case 'determined': g.lineWidth = lw; g.beginPath(); g.moveTo(mx - r * 0.1, my + r * 0.02); g.lineTo(mx + r * 0.12, my - r * 0.01); g.stroke(); break;
    case 'sleepy': g.lineWidth = lw; g.beginPath(); g.moveTo(mx - r * 0.08, my + r * 0.02); g.quadraticCurveTo(mx, my + r * 0.05, mx + r * 0.08, my + r * 0.02); g.stroke(); break;
    case 'worried': g.lineWidth = lw; g.beginPath(); g.arc(mx, my + r * 0.12, r * 0.12, Math.PI + 0.6, Math.PI * 2 - 0.6); g.stroke(); break;
    case 'suppress': { // lips pressed together, wobbling, cheeks puffed
      const wob = o.t ? Math.sin(o.t * 40) * r * 0.012 : 0;
      g.fillStyle = alpha(BLUSH, 0.55); for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(mx + sx * r * 0.27, my - r * 0.05, r * 0.11, r * 0.08, 0, 0, Math.PI * 2); g.fill(); }
      g.lineWidth = lw * 1.1; g.beginPath(); for (let i = 0; i <= 12; i++) { const u = i / 12; const x = mx - r * 0.15 + u * r * 0.3, y = my + Math.sin(u * Math.PI * 3) * r * 0.025 + wob; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); break; }
    case 'stuck': { // clenched teeth, mouth stretched wide (stuck mid-yawn)
      const w = r * 0.3, h = r * 0.2, cy = my + r * 0.04;
      rr(g, mx - w, cy - h, w * 2, h * 2, h * 0.7); g.fillStyle = TEETH; g.fill();
      g.save(); rr(g, mx - w, cy - h, w * 2, h * 2, h * 0.7); g.clip(); g.strokeStyle = alpha(INK, 0.85); g.lineWidth = lw * 0.6;
      g.beginPath(); g.moveTo(mx - w, cy); g.lineTo(mx + w, cy); for (let i = 1; i < 6; i++) { const x = mx - w + (2 * w * i) / 6; g.moveTo(x, cy - h); g.lineTo(x, cy + h); } g.stroke(); g.restore();
      g.strokeStyle = INK; g.lineWidth = lw; rr(g, mx - w, cy - h, w * 2, h * 2, h * 0.7); g.stroke();
      g.lineWidth = lw * 0.6; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(mx + sx * (w + r * 0.05), cy - r * 0.08); g.lineTo(mx + sx * (w + r * 0.12), cy - r * 0.12); g.moveTo(mx + sx * (w + r * 0.06), cy + r * 0.06); g.lineTo(mx + sx * (w + r * 0.13), cy + r * 0.1); g.stroke(); }
      break; }
    case 'wink': case 'neutral': default: g.lineWidth = lw; g.beginPath(); g.arc(mx, my - r * 0.1, r * 0.11, 0.45, Math.PI - 0.45); g.stroke();
  }
}
// long Muscovite beard hanging from the cheeks (local head space, radius r, face centre fx). len 1 ≈ down to 2.3 r.
export function beardShape(g, r, fx, len = 1, col = '#6a4428', lw = r * 0.05) {
  const B = r * (1.0 + 1.3 * len), w = r * (0.86 + 0.12 * len);
  g.save(); g.fillStyle = linGrad(g, fx - w, 0, fx + w, 0, [shade(col, 0.12), col, shade(col, -0.18)]); g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(fx - r * 0.84, -r * 0.02);
  g.quadraticCurveTo(fx - w * 1.05, B * 0.55, fx - w * 0.55, B * 0.86); g.lineTo(fx - w * 0.32, B * 0.8); g.lineTo(fx - w * 0.2, B * 0.97); g.lineTo(fx, B * 0.9); g.lineTo(fx + w * 0.2, B * 0.99); g.lineTo(fx + w * 0.34, B * 0.82); g.lineTo(fx + w * 0.55, B * 0.88);
  g.quadraticCurveTo(fx + w * 1.05, B * 0.55, fx + r * 0.84, -r * 0.02);
  g.quadraticCurveTo(fx + r * 0.6, r * 0.42, fx + r * 0.3, r * 0.5); g.quadraticCurveTo(fx, r * 0.6, fx - r * 0.3, r * 0.5); g.quadraticCurveTo(fx - r * 0.6, r * 0.42, fx - r * 0.84, -r * 0.02);
  g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = alpha(shade(col, -0.45), 0.55); g.lineWidth = r * 0.035; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, x0 = fx + lerp(-0.62, 0.62, u) * w, y0 = r * (0.62 + 0.2 * Math.abs(u - 0.5)); g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + (u - 0.5) * r * 0.3, (y0 + B * 0.8) / 2, x0 + (u - 0.5) * r * 0.15, B * (0.72 + 0.1 * ((i * 3) % 2))); g.stroke(); }
  g.strokeStyle = alpha('#ffffff', 0.16); g.lineWidth = r * 0.06; g.beginPath(); g.moveTo(fx - w * 0.6, r * 0.5); g.quadraticCurveTo(fx - w * 0.75, B * 0.45, fx - w * 0.45, B * 0.75); g.stroke();
  g.restore();
}
// head at the local origin. o = { expr, yawn, look, blink, talk, front, t, blush }
export function drawHead(g, r, ch, o = {}) {
  if (o.back) return drawHeadBack(g, r, ch, o);
  const front = !!o.front, fx = front ? 0 : r * 0.2, hs = front ? 0 : -r * 0.06, k = o.yawn || 0;
  g.save();
  const lw = Math.min(r * 0.05, o.maxLine || 1e9);
  if (ch.hood) { g.fillStyle = shade(ch.hood, -0.2); g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.moveTo(-r * 1.25, r * 1.05); g.quadraticCurveTo(-r * 1.5, -r * 1.2, hs + r * 0.05, -r * 1.42); g.quadraticCurveTo(r * 1.5, -r * 1.2, r * 1.25, r * 1.05); g.closePath(); g.fill(); g.stroke(); }
  else hairBack(g, r, ch, hs);
  g.save(); g.scale(1, 1 + 0.04 * k);
  g.fillStyle = radGrad(g, -r * 0.35, -r * 0.4, r * 0.1, r * 1.15, ['#ffffff', '#fbfaf7', '#e4e1ea']);
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
  g.restore();
  if (o.blush || ['happy', 'awake', 'smile'].includes(o.expr)) { g.fillStyle = alpha(BLUSH, 0.35); for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(fx + sx * r * (front ? 0.42 : 0.38) - (front ? 0 : r * 0.04), r * 0.17, r * 0.1, r * 0.06, 0, 0, Math.PI * 2); g.fill(); } }
  if (ch.beard === 'big') beardShape(g, r, fx, ch.beardLen || 1, ch.beardColor || ch.hairColor || '#6a4428', lw);
  else if (ch.beard) { g.fillStyle = ch.hairColor || INK; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.moveTo(fx - r * 0.78, r * 0.05);
    g.quadraticCurveTo(fx - r * 0.72, r * 0.85, fx, r * 1.22); g.quadraticCurveTo(fx + r * 0.72, r * 0.85, fx + r * 0.78, r * 0.05);
    g.quadraticCurveTo(fx + r * 0.45, r * 0.5, fx, r * 0.52); g.quadraticCurveTo(fx - r * 0.45, r * 0.5, fx - r * 0.78, r * 0.05); g.closePath(); g.fill(); g.stroke(); }
  if (ch.eyeMask) { const sep = front ? 0.25 : 0.22; g.fillStyle = '#1a1424'; rr(g, fx - r * 0.72, -r * 0.24, r * 1.44, r * 0.36, r * 0.16); g.fill();
    g.fillStyle = '#ffffff'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(fx + sx * r * sep, -r * 0.04, r * 0.14, r * 0.12, 0, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = '#1a1424'; g.lineWidth = r * 0.07; g.beginPath(); g.moveTo(fx + r * 0.7, -r * 0.1); g.quadraticCurveTo(fx + r * 1.0, -r * 0.05, fx + r * 1.05, r * 0.25); g.stroke(); }
  eyesAndBrows(g, r, o, fx, front);
  mouth(g, r, o, fx);
  if (ch.hood) { g.fillStyle = ch.hood; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.arc(hs, 0, r * 1.14, Math.PI * 0.82, Math.PI * 2.18); g.lineTo(r * 0.9, r * 0.35); g.quadraticCurveTo(r * 0.98, -r * 0.42, hs + r * 0.05, -r * 0.5); g.quadraticCurveTo(-r * 0.98, -r * 0.42, -r * 0.9, r * 0.35); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = alpha('#ffffff', 0.12); g.lineWidth = r * 0.06; g.beginPath(); g.arc(hs, -r * 0.1, r * 0.95, Math.PI * 1.2, Math.PI * 1.5); g.stroke(); }
  else if (ch.hat && (o.hatLift || o.hatTilt || o.hatOff)) { hairFront(g, r, { ...ch, hat: null }, hs);
    if (!o.hatOff) { g.save(); g.translate(hs + (o.hatDx || 0) * r, -(o.hatLift || 0) * r - r * 0.6); g.rotate(o.hatTilt || 0); g.translate(-hs, r * 0.6); hairFront(g, r, { ...ch, hair: 'none' }, hs); g.restore(); } }
  else hairFront(g, r, ch, hs);
  if (ch.glasses) { g.strokeStyle = INK; g.lineWidth = r * 0.045; const sep = front ? 0.25 : 0.22; for (const sx of [-1, 1]) { g.beginPath(); g.arc(fx + sx * r * sep, -r * 0.02, r * 0.15, 0, Math.PI * 2); g.stroke(); } g.beginPath(); g.moveTo(fx - r * (sep - 0.15), -r * 0.04); g.lineTo(fx + r * (sep - 0.15), -r * 0.04); g.stroke(); }
  if (o.mask > 0) { const m = o.mask, mx = fx * 1.05, my = r * 0.3;  // white face mask, pops on with scale m
    g.save(); g.translate(mx, my); g.scale(m, m);
    g.strokeStyle = '#e8e6ee'; g.lineWidth = r * 0.04; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(sx * r * 0.42, -r * 0.12); g.quadraticCurveTo(sx * r * 0.8, -r * 0.3, sx * r * 0.92, -r * 0.08); g.stroke(); }
    rr(g, -r * 0.46, -r * 0.24, r * 0.92, r * 0.5, r * 0.18); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
    g.strokeStyle = alpha(INK, 0.25); g.lineWidth = lw * 0.6; for (const y of [-0.06, 0.06]) { g.beginPath(); g.moveTo(-r * 0.36, y * r); g.lineTo(r * 0.36, y * r); g.stroke(); }
    g.restore(); }
  if (o.sweat > 0) { const sx = fx + r * (front ? 0.62 : 0.66), sy = -r * 0.42 + o.sweat * r * 0.12; g.save(); g.globalAlpha *= Math.min(1, o.sweat * 3);
    g.fillStyle = '#8fd4ff'; g.beginPath(); g.moveTo(sx, sy - r * 0.2); g.quadraticCurveTo(sx + r * 0.12, sy, sx, sy + r * 0.07); g.quadraticCurveTo(sx - r * 0.12, sy, sx, sy - r * 0.2); g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.7; g.stroke(); g.restore(); }
  if (ch.beard === 'big') { const bc = ch.beardColor || ch.hairColor || '#6a4428'; g.fillStyle = shade(bc, -0.08); g.strokeStyle = INK; g.lineWidth = lw * 0.8;
    for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(fx * 1.08, r * 0.2); g.quadraticCurveTo(fx * 1.08 + sx * r * 0.2, r * 0.12, fx * 1.08 + sx * r * 0.36, r * 0.34); g.quadraticCurveTo(fx * 1.08 + sx * r * 0.18, r * 0.3, fx * 1.08, r * 0.3); g.closePath(); g.fill(); g.stroke(); } }
  else if (ch.mustache) { g.fillStyle = ch.hairColor || INK; g.beginPath(); g.ellipse(fx * 1.08 - r * 0.07, r * 0.23, r * 0.1, r * 0.045, -0.2, 0, Math.PI * 2); g.ellipse(fx * 1.08 + r * 0.07, r * 0.23, r * 0.1, r * 0.045, 0.2, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

// head seen from behind: white head, hair covers the top and back
function drawHeadBack(g, r, ch, o) {
  const c = ch.hairColor || '#3a2a22', lw = Math.min(r * 0.05, o.maxLine || 1e9);
  g.save();
  g.fillStyle = radGrad(g, -r * 0.35, -r * 0.4, r * 0.1, r * 1.15, ['#ffffff', '#f4f2f0', '#dcd8e2']); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
  if (ch.hood) { g.fillStyle = ch.hood; g.beginPath(); g.moveTo(-r * 1.25, r * 1.05); g.quadraticCurveTo(-r * 1.5, -r * 1.2, 0, -r * 1.42); g.quadraticCurveTo(r * 1.5, -r * 1.2, r * 1.25, r * 1.05); g.closePath(); g.fill(); g.stroke(); g.restore(); return; }
  if (ch.hair && !['messy', 'bald'].includes(ch.hair)) {
    const low = { bob: 0.62, long: 1.1, pony: 0.25, bun: 0.2, curly: 0.3, spiky: 0.15, short: 0.1, side: 0.12 }[ch.hair] ?? 0.15;
    g.beginPath(); g.arc(0, 0, r * 1.035, Math.PI * 0.92, Math.PI * 2.08); g.quadraticCurveTo(r * 0.6, r * low + r * 0.1, 0, r * low + r * 0.15); g.quadraticCurveTo(-r * 0.6, r * low + r * 0.1, -r * 1.03, r * 0.1); g.closePath();
    g.fillStyle = c; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
    g.strokeStyle = alpha(shade(c, 0.3), 0.8); g.lineWidth = r * 0.06; g.lineCap = 'round'; g.beginPath(); g.arc(-r * 0.1, -r * 0.1, r * 0.72, Math.PI * 1.22, Math.PI * 1.5); g.stroke();
    if (ch.hair === 'bun') { g.fillStyle = c; g.beginPath(); g.arc(0, -r * 1.1, r * 0.36, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); }
    if (ch.hair === 'pony') { g.fillStyle = c; g.beginPath(); g.ellipse(0, r * 0.5, r * 0.2, r * 0.5, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); }
  } else if (ch.hair === 'messy') hairFront(g, r, ch, 0);
  if (ch.hat === 'beanie') hairFront(g, r, { ...ch, hair: 'none' }, 0);
  g.restore();
}

// ---------- body ----------
function limb(g, pts, w) { g.strokeStyle = INK; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); }
function bodyShape(g, L, wt, wb) { g.beginPath(); g.moveTo(-wt, 22); g.arc(0, 22, wt, Math.PI, 0); g.lineTo(wb, L - 6); g.quadraticCurveTo(wb + 1, L + 18, 0, L + 18); g.quadraticCurveTo(-wb - 1, L + 18, -wb, L - 6); g.closePath(); }
function torso(g, p, ch, lw, back = false) {
  const [sx, sy] = p.sh, [hx, hy] = p.hip, L = Math.hypot(hx - sx, hy - sy) + 6, ang = Math.atan2(hy - sy, hx - sx) - Math.PI / 2;
  const col = ch.top === 'lab' ? '#f4f6fa' : ch.color, wd = ch.wide || 1, wt = (ch.kid ? 24 : 26) * (0.5 + 0.5 * wd), wb = (ch.kid ? 29 : 32) * wd;
  g.save(); g.translate(sx, sy - 12); g.rotate(ang);
  bodyShape(g, L, wt, wb);
  g.fillStyle = linGrad(g, -wb, 0, wb, 0, [shade(col, 0.22), col, shade(col, -0.16)]); g.fill();
  g.save(); bodyShape(g, L, wt, wb); g.clip();
  // soft top-left highlight + floor bounce shadow
  g.fillStyle = alpha('#ffffff', 0.18); g.beginPath(); g.ellipse(-wt * 0.45, 26, wt * 0.32, L * 0.32, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = alpha('#000000', 0.08); g.fillRect(-wb - 2, L + 4, wb * 2 + 4, 20);
  const d = shade(col, -0.28);
  switch (back ? (ch.top === 'stripes' ? 'stripes' : 'none') : ch.top) {
    case 'hoodie': g.fillStyle = d; rr(g, -wb * 0.55, L - 22, wb * 1.1, 24, 8); g.fill(); g.strokeStyle = shade(col, 0.5); g.lineWidth = 2.4; for (const x of [-6, 6]) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x * 1.2, 34); g.stroke(); } g.fillStyle = d; g.beginPath(); g.ellipse(0, 4, wt * 0.9, 9, 0, 0, Math.PI * 2); g.fill(); break;
    case 'shirt': g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-14, 2); g.lineTo(0, 16); g.lineTo(14, 2); g.lineTo(9, -2); g.lineTo(0, 6); g.lineTo(-9, -2); g.closePath(); g.fill(); g.fillStyle = ch.tie || '#e04a3a'; g.beginPath(); g.moveTo(-4, 12); g.lineTo(4, 12); g.lineTo(6, 46); g.lineTo(0, 54); g.lineTo(-6, 46); g.closePath(); g.fill(); break;
    case 'lab': g.fillStyle = ch.color; g.beginPath(); g.moveTo(-10, -2); g.lineTo(0, 24); g.lineTo(10, -2); g.closePath(); g.fill(); g.strokeStyle = '#c9cdd8'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(-12, 0); g.lineTo(-2, 40); g.lineTo(-2, L + 18); g.moveTo(12, 0); g.lineTo(2, 40); g.stroke(); g.fillStyle = '#dfe3ec'; g.fillRect(wb * 0.25, 40, 14, 12); g.fillStyle = '#3d7be0'; g.fillRect(wb * 0.25 + 3, 34, 3, 12); break;
    case 'sailor': g.fillStyle = ch.color2 || '#26335c'; g.beginPath(); g.moveTo(-wt * 0.95, 2); g.lineTo(wt * 0.95, 2); g.lineTo(wt * 0.7, 26); g.lineTo(0, 34); g.lineTo(-wt * 0.7, 26); g.closePath(); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-wt * 0.8, 8); g.lineTo(-wt * 0.55, 24); g.moveTo(wt * 0.8, 8); g.lineTo(wt * 0.55, 24); g.stroke();
      g.fillStyle = '#e8343a'; g.beginPath(); g.moveTo(0, 30); g.lineTo(-9, 24); g.lineTo(-9, 38); g.closePath(); g.moveTo(0, 30); g.lineTo(9, 24); g.lineTo(9, 38); g.closePath(); g.fill(); g.beginPath(); g.arc(0, 30, 3.5, 0, 7); g.fill();
      if (ch.skirt) { g.fillStyle = ch.color2 || '#26335c'; g.fillRect(-wb - 2, L - 6, wb * 2 + 4, 30); } break;
    case 'jersey': g.fillStyle = ch.color2 || '#ffffff'; g.beginPath(); g.moveTo(-9, 0); g.lineTo(0, 12); g.lineTo(9, 0); g.closePath(); g.fill();
      if (ch.number) { g.font = '700 26px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch.number, 0, 44); } break;
    case 'stripes': g.fillStyle = ch.color2 || '#ffffff'; for (let y = 18; y < L + 18; y += 22) g.fillRect(-wb - 2, y, wb * 2 + 4, 8); break;
    case 'coat': g.fillStyle = d; for (const y of [24, 40, 56]) { g.beginPath(); g.arc(-7, y, 2.6, 0, 7); g.arc(7, y, 2.6, 0, 7); g.fill(); } g.fillRect(-wb - 2, L - 10, wb * 2 + 4, 7); break;
    case 'dress': g.fillStyle = ch.color2 || '#ffffff'; g.beginPath(); g.ellipse(0, 6, 14, 7, 0, 0, Math.PI * 2); g.fill(); break;
    case 'waistcoat': { g.fillStyle = ch.color2 || '#f4efe2'; g.beginPath(); g.moveTo(-wt * 0.75, -2); g.lineTo(0, 46); g.lineTo(wt * 0.75, -2); g.closePath(); g.fill();
      g.fillStyle = '#8a2a3a'; g.beginPath(); g.moveTo(-8, 4); g.lineTo(0, 12); g.lineTo(8, 4); g.lineTo(0, 20); g.closePath(); g.fill();
      g.fillStyle = d; for (const y of [54, 68, 82]) { g.beginPath(); g.arc(0, y, 3, 0, 7); g.fill(); }
      g.strokeStyle = '#e8c062'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(2, 62); g.quadraticCurveTo(wb * 0.5, 80, wb * 0.75, 64); g.stroke();
      g.strokeStyle = '#c9cdd8'; g.lineWidth = 2; for (const [x, y, a] of [[-wb * 0.55, 40, -0.5], [-wb * 0.45, 52, -0.2], [-wb * 0.6, 60, -0.8]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); g.stroke(); g.fillStyle = '#e84a5a'; g.beginPath(); g.arc(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 2.6, 0, 7); g.fill(); }
      break; }
    case 'kimono': { // crossed white collar (left over right) + wide obi sash in color2
      g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-15, 2); g.lineTo(9, L * 0.5); g.moveTo(15, 2); g.lineTo(-2, L * 0.3); g.stroke();
      g.strokeStyle = shade(col, -0.35); g.lineWidth = 2; g.beginPath(); g.moveTo(-15, 8); g.lineTo(12, L * 0.62); g.stroke();
      g.fillStyle = ch.color2 || '#e8c062'; g.fillRect(-wb - 2, L * 0.52, wb * 2 + 4, 22); g.fillStyle = alpha('#000', 0.18); g.fillRect(-wb - 2, L * 0.52 + 16, wb * 2 + 4, 6); break; }
    case 'kaftan': { // long Muscovite coat: gold edging down the front + braided frogs across the chest
      g.fillStyle = ch.color2 || '#e8c062'; g.fillRect(-3.5, 0, 7, L + 18);
      g.strokeStyle = ch.color2 || '#e8c062'; g.lineWidth = 3.4; for (const y of [14, 28, 42, 56]) { g.beginPath(); g.moveTo(-wt * 0.7, y); g.lineTo(wt * 0.7, y); g.stroke(); g.fillStyle = shade(ch.color2 || '#e8c062', -0.3); g.beginPath(); g.arc(0, y, 3.2, 0, 7); g.fill(); }
      g.fillStyle = ch.color3 || shade(col, -0.35); g.fillRect(-wb - 2, L - 2, wb * 2 + 4, 14); g.fillStyle = ch.color2 || '#e8c062'; g.fillRect(-wb - 2, L - 2, wb * 2 + 4, 3); break; }
    case 'uniform': { // Peter's green coat: red lapels, gold buttons, sash
      g.fillStyle = ch.color2 || '#c0282e'; g.beginPath(); g.moveTo(-14, -2); g.lineTo(-4, 52); g.lineTo(-10, 52); g.lineTo(-20, 4); g.closePath(); g.fill(); g.beginPath(); g.moveTo(14, -2); g.lineTo(4, 52); g.lineTo(10, 52); g.lineTo(20, 4); g.closePath(); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-8, -2); g.lineTo(0, 14); g.lineTo(8, -2); g.closePath(); g.fill();
      g.fillStyle = '#ffd23f'; for (const y of [18, 32, 46]) { g.beginPath(); g.arc(-12, y, 2.8, 0, 7); g.arc(12, y, 2.8, 0, 7); g.fill(); }
      g.fillStyle = shade(col, -0.3); g.fillRect(-wb - 2, L - 10, wb * 2 + 4, 7); break; }
    case 'toga': { // draped toga over a tunic: diagonal sash from the far shoulder to the near hip, folds, border stripe in color2
      const tc = ch.togaColor || '#f4efe2';
      g.fillStyle = ch.tunic || shade(col, -0.1); g.fillRect(-wb - 2, -4, wb * 2 + 4, L + 26);
      g.fillStyle = tc; g.beginPath(); g.moveTo(-wt * 1.1, -2); g.lineTo(wt * 0.2, -4); g.quadraticCurveTo(wb * 0.6, L * 0.4, wb + 4, L * 0.78); g.lineTo(wb + 4, L + 22); g.lineTo(-wb * 0.2, L + 22); g.quadraticCurveTo(-wb * 0.1, L * 0.55, -wt * 1.1, 12); g.closePath(); g.fill();
      g.strokeStyle = ch.color2 || '#7a2a8a'; g.lineWidth = 7; g.beginPath(); g.moveTo(wt * 0.2, -4); g.quadraticCurveTo(wb * 0.6, L * 0.4, wb + 4, L * 0.78); g.stroke();
      g.strokeStyle = alpha(INK, 0.22); g.lineWidth = 2.2; for (const k of [0.35, 0.55, 0.75]) { g.beginPath(); g.moveTo(-wt * (1.1 - k), 6 + k * 20); g.quadraticCurveTo(wb * (k - 0.2), L * (0.3 + k * 0.5), wb * (0.2 + k), L + 10); g.stroke(); }
      if (ch.belt) { g.fillStyle = ch.belt; g.fillRect(-wb - 2, L * 0.62, wb * 2 + 4, 7); }
      break; }
    case 'tunic': { // short belted tunic with a round neck
      g.fillStyle = d; g.beginPath(); g.ellipse(0, 2, wt * 0.62, 8, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = ch.belt || '#6a4a2a'; g.fillRect(-wb - 2, L * 0.55, wb * 2 + 4, 8);
      g.strokeStyle = alpha(INK, 0.2); g.lineWidth = 2; for (const x of [-12, 0, 12]) { g.beginPath(); g.moveTo(x, L * 0.62 + 8); g.lineTo(x * 1.3, L + 14); g.stroke(); }
      break; }
    case 'overalls': g.fillStyle = ch.color2 || '#3d6fd6'; rr(g, -wb * 0.7, L * 0.45, wb * 1.4, L, 8); g.fill(); g.fillRect(-wb * 0.55, 10, 5, L * 0.5); g.fillRect(wb * 0.55 - 5, 10, 5, L * 0.5); break;
  }
  if (ch.tape && !back) { for (const sx of [-1, 1]) { g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(sx * 10, -4); g.quadraticCurveTo(sx * 20, 30, sx * 14 + sx * 2, 74); g.lineTo(sx * 14 - sx * 9, 74); g.quadraticCurveTo(sx * 10, 30, sx * 1, -4); g.closePath(); g.fill();
      g.strokeStyle = alpha(INK, 0.55); g.lineWidth = 1.4; for (let y = 6; y < 72; y += 7) { const x = sx * (6 + y * 0.12); g.beginPath(); g.moveTo(x, y); g.lineTo(x + sx * 4, y); g.stroke(); } } }
  g.restore();
  bodyShape(g, L, wt, wb); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
  g.restore();
}
// drawBean(g, { x, y, s, facing, pose, char, expr, yawn, look, blink, talk, front, alpha, shadow, t, headTilt, maxLine })
export function drawBean(g, o) {
  const ch = o.char, kid = !!ch.kid, s = (o.s ?? 1) * (kid ? 0.66 : 1), f = o.facing ?? 1;
  let p = o.pose || BP.stand; const k = o.yawn || 0;
  if (o.stretch && k > 0) p = mixVal(p, BP[o.stretch === true ? 'stretch' : o.stretch], clamp(k * 1.25));
  g.save(); if (o.alpha != null) g.globalAlpha *= o.alpha;
  if (o.shadow !== false) { g.fillStyle = 'rgba(30,20,40,.22)'; g.beginPath(); g.ellipse(o.x, o.y + 2, 46 * s, 9 * s, 0, 0, Math.PI * 2); g.fill(); }
  g.translate(o.x, o.y); g.scale(f * s, s);
  const lw = Math.min(2.4, 9 / s), limbW = Math.min(5.6, 18 / s) * (kid ? 1.1 : 1);
  const off = (pt, dx, dy = 0) => [pt[0] + dx, pt[1] + dy];
  const shB = off(p.sh, -18, 12), shF = off(p.sh, 18, 12);
  // far limbs (behind the body)
  limb(g, [off(p.hip, -10, 12), off(p.kB, -9), off(p.fB, -9)], limbW);
  g.fillStyle = INK; g.beginPath(); g.ellipse(p.fB[0] - 9 + 6, p.fB[1] - 3, 11, 6, 0, 0, Math.PI * 2); g.fill();
  limb(g, [shB, off(p.eB, -20), off(p.hB, -20)], limbW);
  g.fillStyle = INK; g.beginPath(); g.arc(p.hB[0] - 20, p.hB[1], limbW * 1.05, 0, Math.PI * 2); g.fill();
  limb(g, [off(p.hip, 10, 12), off(p.kF, 9), off(p.fF, 9)], limbW);
  g.fillStyle = INK; g.beginPath(); g.ellipse(p.fF[0] + 9 + 6, p.fF[1] - 3, 11.5, 6.5, 0, 0, Math.PI * 2); g.fill();
  torso(g, p, ch, lw, o.back);
  // near arm over the body
  limb(g, [shF, off(p.eF, 20), off(p.hF, 20)], limbW);
  g.fillStyle = INK; g.beginPath(); g.arc(p.hF[0] + 20, p.hF[1], limbW * 1.05, 0, Math.PI * 2); g.fill();
  if (o.prop) o.prop(g, off(p.hF, 20), off(p.hB, -20), p);
  // head
  const hr = kid ? 52 : 44; const [hx, hy] = p.head;
  g.save(); g.translate(hx, hy - (kid ? 22 : 14)); if (o.headTilt || k) g.rotate((o.headTilt || 0) - 0.16 * k);
  drawHead(g, hr, ch, { expr: o.expr, yawn: k, look: o.look, blink: o.blink, talk: o.talk, front: o.front, t: o.t, blush: o.blush, back: o.back, mask: o.mask, sweat: o.sweat, hatLift: o.hatLift, hatTilt: o.hatTilt, hatDx: o.hatDx, hatOff: o.hatOff, maxLine: 9 / s });
  g.restore();
  g.restore();
}
// world-space centre and radius of the head (for bubbles, labels, rings)
export function beanHead(o) { const ch = o.char, kid = !!ch.kid, s = (o.s ?? 1) * (kid ? 0.66 : 1), f = o.facing ?? 1, p = o.pose || BP.stand; return [o.x + p.head[0] * f * s, o.y + (p.head[1] - (kid ? 22 : 14)) * s, (kid ? 52 : 44) * s]; }

// close-up: head centre at (cx, cy) with radius R; the shoulders run off the bottom of the frame
export function bigBean(g, cx, cy, R, o) {
  const p = o.pose || BP.stand, s = R / (o.char.kid ? 52 : 44) / (o.char.kid ? 0.66 : 1);
  const kidS = o.char.kid ? 0.66 : 1;
  const x = cx - p.head[0] * s * kidS * (o.facing ?? 1), y = cy - (p.head[1] - (o.char.kid ? 22 : 14)) * s * kidS;
  drawBean(g, { ...o, x, y, s, shadow: false, front: o.front ?? true });
}

// ---------- dog (sitting, side view, faces +x) ----------
export function drawDog(g, o) {
  const { x, y, s = 1, facing = 1, t = 0, yawn = 0, blink = false, look = [0, 0] } = o; const k = yawn;
  const fur = o.color || '#e0a85e', dk = shade(fur, -0.25), ear = o.ear || '#a8642e', lw = Math.min(2.6, 9 / s);
  g.save(); g.fillStyle = 'rgba(30,20,40,.22)'; g.beginPath(); g.ellipse(x, y + 2, 70 * s, 11 * s, 0, 0, Math.PI * 2); g.fill();
  g.translate(x, y); g.scale(facing * s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  const st = (fill) => { g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke(); };
  // tail (wags)
  const wag = Math.sin(t * 9) * 0.5;
  g.save(); g.translate(-46, -24); g.rotate(-0.6 + wag); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-30, -10, -40, -46); g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = fur; g.stroke(); g.restore();
  // back leg (haunch) + body
  g.beginPath(); g.ellipse(-22, -36, 40, 38, 0, 0, Math.PI * 2); st(fur);
  g.beginPath(); g.moveTo(-30, -60); g.quadraticCurveTo(-20, -130, 20, -128); g.quadraticCurveTo(40, -100, 34, -10); g.lineTo(-10, -4); g.closePath(); st(fur);
  g.fillStyle = shade(fur, 0.35); g.beginPath(); g.ellipse(18, -80, 12, 34, 0.1, 0, Math.PI * 2); g.fill();
  // front legs
  for (const dx of [6, 26]) { rr(g, dx - 7, -60, 15, 60, 7); st(dx === 6 ? dk : fur); g.beginPath(); g.ellipse(dx + 3, -3, 12, 6, 0, 0, Math.PI * 2); st(fur); }
  // head
  g.save(); g.translate(28, -150); g.rotate(-0.42 * k + Math.sin(t * 1.3) * 0.03 + (o.tilt || 0));
  g.beginPath(); g.ellipse(-4, 4, 26, 30, 0.3, 0, Math.PI * 2); st(dk); // far ear
  g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); st(fur);
  // snout + jaw: hinge at (22, 10); the lower jaw swings down, dark mouth + curled tongue in the gap
  const ja = 0.8 * k, hx = 22, hy = 10, jc = Math.cos(ja), js = Math.sin(ja);
  const J = (x, y) => [hx + (x - hx) * jc - (y - hy) * js, hy + (x - hx) * js + (y - hy) * jc];
  if (k > 0.03) { const f1 = J(70, 14), f2 = J(40, 22); g.beginPath(); g.moveTo(hx, hy); g.lineTo(72, 8); g.lineTo(f1[0], f1[1]); g.lineTo(f2[0], f2[1]); g.closePath(); g.fillStyle = MOUTH; g.fill();
    const tp = J(54, 12); g.save(); g.translate(tp[0], tp[1]); g.rotate(ja * 0.6 - 0.35); g.fillStyle = TONGUE; g.beginPath(); g.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  g.save(); g.translate(hx, hy); g.rotate(ja); g.translate(-hx, -hy); g.beginPath(); g.ellipse(46, 16, 26, 9, 0, 0, Math.PI * 2); st(fur); g.restore();
  g.beginPath(); g.ellipse(46, 0, 28, 15, -0.05, 0, Math.PI * 2); st(fur); // upper snout
  g.fillStyle = INK; g.beginPath(); g.ellipse(72, -6, 9, 7, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(69, -9, 2.4, 0, 7); g.fill();
  // eye
  if (k > 0.45 || blink) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.arc(16, -12, 7, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); }
  else { g.fillStyle = INK; g.beginPath(); g.ellipse(18 + look[0] * 2, -14 + look[1] * 2, 6, 8, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, -17, 2.2, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 3.4; g.beginPath(); g.moveTo(8, -26 - 4 * k); g.lineTo(24, -30 - 6 * k); g.stroke();
  // near ear (floppy)
  g.beginPath(); g.moveTo(-14, -30); g.quadraticCurveTo(-40, -20, -34, 26); g.quadraticCurveTo(-24, 40, -8, 18); g.quadraticCurveTo(-2, -10, -14, -30); g.closePath(); st(ear);
  // collar
  g.restore();
  g.save(); g.beginPath(); g.moveTo(-4, -118); g.quadraticCurveTo(22, -104, 46, -118); g.lineWidth = 9; g.strokeStyle = o.collar || '#e0403a'; g.stroke(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(24, -106, 6, 0, 7); g.fill(); g.restore();
  g.restore();
}
