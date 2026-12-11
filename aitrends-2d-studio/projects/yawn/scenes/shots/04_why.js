// s11–s13 — the yawn spreads down a street queue; the brain-cooling theory; who you catch it from.
import { E, registerShot, ease, prog, key, lerp, clamp, shake, blurLayer, alpha, rr, glow, shade } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, beanHead, BP, breatheB, blinkAt, yawnK, INK, drawHead } from '../lib/bean.js';
import { cam3, P, beanS } from '../lib/p3.js';
import { street } from '../sets/outdoor.js';
import { outlinedText, popK, popAt, card, qmark, sunburst } from '../lib/ui.js';
import { SAM, MOM, JO, PAT, STRANGER, SUBJECTS } from '../cast.js';

const QUEUE = [SUBJECTS[3], SUBJECTS[0], SUBJECTS[1], SUBJECTS[4], SUBJECTS[2]];
registerShot('s11', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: -0.3 + 0.3 * p, y: 1.2, z: 1.3 - 0.55 * p, f: 1100, cy: E.H * 0.44 });
  const xs = [-2.0, -1.0, 0.0, 1.0, 2.0], zs = [3.9, 3.6, 3.95, 3.65, 3.9];
  const items = xs.map((X, i) => { const Z = zs[i], t0 = 0.05 + i * 0.3, k = yawnK(t, t0, 1.25);
    return { z: Z, draw: (g) => { const [x, y] = P(c, X, 0, Z), s = beanS(c, Z); const o = { x, y, s, char: QUEUE[i], pose: breatheB(BP.stand, t, 1, i), front: true, facing: 1, yawn: k, stretch: 'armsUpWide', expr: t > t0 + 1.2 ? 'sleepy' : 'neutral', look: [t < t0 ? -0.8 : 0, 0], blink: blinkAt(t, 3, i), t };
      drawBean(g, o); const [hx, hy, hr] = beanHead(o); if (t > t0 && t < t0 + 0.9) FX.rings(g, hx, hy, t - t0, { count: 2, r0: hr * 1.2, r1: hr * 2.6, color: '#ffffff', a: 0.9, speed: 1.6, w: 6 }); } }; });
  street(g, c, t, { items, d: 6.5 });
  const k = popK(t, 1.15, 0.35);
  popAt(g, E.W / 2, 400, k, (g) => qmark(g, E.W / 2, 400, 1.5, Math.sin(t * 4) * 0.08));
} });

// brain: lobes + folds
function brain(g, x, y, w, heat, t) {
  const col = heat > 0.5 ? '#ff8f8a' : '#ffb3c7', hot = '#ff5a4a', cool = '#9fd8ff';
  const fill = heat >= 0 ? (heat > 0.5 ? shade(hot, 0.25 * (1 - heat)) : '#ffb3c7') : '#ffb3c7';
  g.save(); g.translate(x, y); const s = w / 200; g.scale(s, s);
  const lobes = [[-55, -10, 52], [-15, -38, 56], [35, -30, 54], [68, 5, 44], [-60, 30, 40], [10, 20, 60], [50, 38, 38]];
  g.fillStyle = INK; for (const [lx, ly, r] of lobes) { g.beginPath(); g.arc(lx, ly, r + 7, 0, 7); g.fill(); }
  const mixc = (a, b, k) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const ch = (sh) => Math.round(((A >> sh) & 255) * (1 - k) + ((B >> sh) & 255) * k); return `rgb(${ch(16)},${ch(8)},${ch(0)})`; };
  const base = mixc('#ff6a5a', '#ffb8cc', 1 - heat);
  g.fillStyle = base; for (const [lx, ly, r] of lobes) { g.beginPath(); g.arc(lx, ly, r, 0, 7); g.fill(); }
  g.strokeStyle = alpha(INK, 0.55); g.lineWidth = 6; g.lineCap = 'round';
  const fold = (pts) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); };
  fold([[-80, -10], [-55, -25], [-40, 0], [-20, -15]]); fold([[-10, -60], [0, -35], [20, -50], [40, -40]]); fold([[30, 0], [55, -12], [75, 10]]); fold([[-50, 40], [-25, 30], [0, 45], [25, 30]]); fold([[0, 0], [5, 20]]);
  g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-30, -45, 30, 12, -0.4, 0, 7); g.fill();
  if (heat < 0.6) { g.globalAlpha = (0.6 - heat) / 0.6 * 0.5; g.fillStyle = cool; for (const [lx, ly, r] of lobes) { g.beginPath(); g.arc(lx, ly, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
  g.restore();
}
function thermo(g, x, y, h, level, col) {
  const w = 70; rr(g, x - w / 2 - 6, y - h - 6, w + 12, h + 12, w / 2 + 6); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(x, y + 20, 62, 0, 7); g.fillStyle = col; g.fill(); g.stroke();
  rr(g, x - 18, y - h * level, 36, h * level + 30, 18); g.fillStyle = col; g.fill();
  g.strokeStyle = alpha(INK, 0.5); g.lineWidth = 5; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + 24, y - (h * i) / 6); g.lineTo(x + 40, y - (h * i) / 6); g.stroke(); }
}
registerShot('s12', { draw(g, t, info) {
  sunburst(g, t, '#6fd6ff', '#5cc8f5', E.W / 2, E.H * 0.42);
  const k = yawnK(t, 1.15, 1.55), cooling = ease.inOut(prog(t, 1.55, 2.45)), heat = 1 - cooling;
  const z = 1 + 0.06 * ease.inOut(t / info.dur); g.save(); g.translate(E.W / 2, 900); g.scale(z, z); g.translate(-E.W / 2, -900);
  const cx = 470, cy = 860, R = 300;
  bigBean(g, cx, cy, R, { char: SAM, yawn: k, expr: heat > 0.6 ? 'worried' : 'happy', t, pose: breatheB(BP.stand, t, 1.2), blink: blinkAt(t, 2.5) });
  // cut-away dome in the top of the head
  g.save(); g.beginPath(); g.arc(cx, cy, R * 0.985, 0, 7); g.clip();
  g.beginPath(); g.ellipse(cx, cy - R * 0.62, R * 0.8, R * 0.52, 0, 0, 7); g.fillStyle = '#fff6f0'; g.fill();
  g.setLineDash([22, 16]); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.setLineDash([]);
  brain(g, cx, cy - R * 0.6, R * 1.05, heat, t);
  if (heat > 0.3) for (let i = 0; i < 5; i++) { const ph = (t * 1.2 + i * 0.2) % 1, x = cx - R * 0.5 + i * R * 0.25; g.strokeStyle = alpha('#ff4d2e', heat * (1 - ph)); g.lineWidth = 9; g.beginPath(); for (let j = 0; j <= 10; j++) { const yy = cy - R * 0.85 - ph * 120 - j * 9; g.lineTo(x + Math.sin(j * 0.9 + t * 8) * 10, yy); } g.stroke(); }
  g.restore();
  // cool air streaming into the mouth and up to the brain
  if (k > 0.2) { const a = clamp((k - 0.2) / 0.5); for (let i = 0; i < 26; i++) { const ph = (t * 1.4 + i / 26) % 1; const sd = i % 2 ? 1 : -1;
    const x = lerp(cx + sd * 420, cx, ph < 0.55 ? ph / 0.55 : 1), y = ph < 0.55 ? lerp(cy + 420 + (i % 5) * 20, cy + R * 0.5, ph / 0.55) : lerp(cy + R * 0.45, cy - R * 0.45, (ph - 0.55) / 0.45);
    g.fillStyle = alpha('#e8f8ff', a * 0.95); g.strokeStyle = alpha('#3d9be0', a); g.lineWidth = 4; g.beginPath(); g.arc(x + Math.sin(i + t * 6) * 12, y, 13, 0, 7); g.fill(); g.stroke(); } }
  // sparkles when cool
  if (cooling > 0.3) for (let i = 0; i < 6; i++) FX.sparkle(g, cx - R * 0.6 + i * R * 0.24, cy - R * 0.95 + Math.sin(i * 2 + t * 5) * 40, 34, '#ffffff', cooling);
  thermo(g, 900, 1060, 520, lerp(0.9, 0.28, cooling), heat > 0.5 ? '#ff4d4d' : '#3d9be0');
  g.restore();
  const k1 = popK(t, 0.45, 0.3);
  popAt(g, 250, 250, k1, (g) => { g.save(); g.translate(250, 250); g.rotate(-0.08); card(g, -190, -62, 380, 124, { fill: '#ffd23f', r: 62 }); outlinedText(g, 'THEORY', 0, 4, { size: 74, color: '#ffffff', sw: 13 }); g.restore(); });
} });

const RING = [{ ch: MOM, label: 'FAMILY', col: '#ff6f61', at: [250, 470] }, { ch: JO, label: 'FRIEND', col: '#3fbf5f', at: [830, 470] }, { ch: PAT, label: 'COWORKER', col: '#8a5ad6', at: [230, 1110] }, { ch: STRANGER, label: 'STRANGER', col: '#7d8596', at: [850, 1110] }];
registerShot('s13', { draw(g, t, info) {
  sunburst(g, t, '#ffe27a', '#ffd54a', E.W / 2, 800);
  const z = 1 + 0.05 * ease.inOut(t / info.dur); g.save(); g.translate(E.W / 2, 800); g.scale(z, z); g.translate(-E.W / 2, -800);
  const look = [Math.sin(t * 3) * 0.8, -0.2];
  RING.forEach((r, i) => { const k = popK(t, 0.15 + i * 0.22, 0.3); if (k <= 0) return; g.setLineDash([18, 16]); g.strokeStyle = alpha(INK, 0.6 * clamp(k)); g.lineWidth = 7; g.beginPath(); g.moveTo(r.at[0], r.at[1]); g.lineTo(540, 800); g.stroke(); g.setLineDash([]); });
  bigBean(g, 540, 800, 190, { char: SAM, expr: 'thinking', look, t, pose: breatheB(BP.stand, t, 1.2), blink: blinkAt(t, 2.2) });
  RING.forEach((r, i) => { const k = popK(t, 0.15 + i * 0.22, 0.3); popAt(g, r.at[0], r.at[1], k, (g) => {
    g.beginPath(); g.arc(r.at[0] + 6, r.at[1] + 10, 128, 0, 7); g.fillStyle = alpha(INK, 0.25); g.fill();
    g.beginPath(); g.arc(r.at[0], r.at[1], 128, 0, 7); g.fillStyle = r.col; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    g.save(); g.beginPath(); g.arc(r.at[0], r.at[1], 118, 0, 7); g.clip(); g.fillStyle = '#ffffff'; g.fillRect(r.at[0] - 130, r.at[1] - 130, 260, 260);
    g.fillStyle = r.ch.color; g.beginPath(); g.ellipse(r.at[0], r.at[1] + 150, 110, 80, 0, 0, 7); g.fill(); g.translate(r.at[0], r.at[1] - 6); drawHead(g, 84, r.ch, { front: true, expr: 'smile' }); g.restore();
    g.beginPath(); g.arc(r.at[0], r.at[1], 118, 0, 7); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    card(g, r.at[0] - 120, r.at[1] + 100, 240, 64, { fill: '#ffffff', r: 32, lw: 6, shadowY: 6 }); outlinedText(g, r.label, r.at[0], r.at[1] + 134, { size: 36, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); }); });
  g.restore();
} });
