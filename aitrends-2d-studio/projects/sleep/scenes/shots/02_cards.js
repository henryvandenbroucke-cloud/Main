// Cards: 居眠り title (s03), the kanji split (s04), the 33-country chart (s05), the rulebook (s15), YES / NO (s27).
import { E, registerShot, ease, prog, lerp, clamp, alpha, shade, rr, glow, linGrad, radGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, blinkAt, INK } from '../lib/bean.js';
import { popK, popAt, outlinedText, card, sunburst } from '../lib/ui.js';
import { SP, zzz, ruleCard, tag, L, doze, withDy } from '../lib/sl.js';
import { deskFront } from './01_meeting.js';
import { TANAKA, SAM } from '../cast.js';

export const JP = '"WenQuanYi Zen Hei", "IPAGothic", sans-serif';
export function jpText(g, str, x, y, size, color = INK, o = {}) {
  g.save(); g.font = `700 ${size}px ${JP}`; g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.sw || size * 0.12; g.strokeText(str, x, y); }
  g.fillStyle = color; g.fillText(str, x, y); g.restore();
}
// slow zoom around the frame centre for card shots
function zoomAround(g, k, fn, cx = E.W / 2, cy = E.H / 2) { g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy); fn(g); g.restore(); }
// a small sleepy head + Zzz icon
function sleepyHead(g, x, y, R, t, ch = TANAKA, zx = 0.7, noZ = false) {
  const dz = doze(t, -1, 0.8, 0.4);
  g.save(); g.beginPath(); g.arc(x, y + R * 0.4, R * 1.9, 0, 7); g.clip();
  bigBean(g, x, y, R, { char: ch, pose: withDy(SP.sitFold, dz.dy), headTilt: dz.headTilt, expr: 'sleepyClosed', talk: 0.12, t });
  g.restore(); if (!noZ) zzz(g, t, x + R * zx, y - R * 0.9, R / 70);
}

// ---------------- s03 "It's called inemuri" ----------------
registerShot('s03', { draw(g, t, info) {
  sunburst(g, t, '#4a2f86', '#5a3c9c', E.W / 2, E.H * 0.42, 16);
  FX.stars(g, t, { count: 50, area: [0, 0, E.W, E.H], color: '#ffffff', seed: 3 });
  zoomAround(g, 1 + 0.06 * t, (g) => {
    const cy = E.H * 0.38, chars = ['居', '眠', 'り'];
    const k0 = popK(t, 0.0, 0.3);
    popAt(g, E.W / 2, cy, k0, (g) => card(g, 70, cy - 230, E.W - 140, 460, { r: 60, fill: '#ffffff', lw: 10, shadowY: 16 }));
    chars.forEach((ch, i) => { const k = popK(t, 0.08 + i * 0.12, 0.3), x = E.W / 2 + (i - 1) * 290; popAt(g, x, cy, k, (g) => jpText(g, ch, x, cy + 6, 270, INK)); });
    const ti = L(info, 5.40);
    tag(g, E.W / 2, cy + 330, popK(t, ti - 0.12, 0.3), 'INEMURI', { fill: '#ffd23f', size: 92, rot: -0.04 });
    const hk = popK(t, 0.6, 0.35);
    if (hk > 0) popAt(g, E.W / 2, E.H * 0.8, hk, (g) => sleepyHead(g, E.W / 2, E.H * 0.8, 150, t));
  });
} });

// ---------------- s04 "It means sleeping while present" ----------------
registerShot('s04', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#2a2a5a', '#3c3478', '#4a3a86']); g.fillRect(0, 0, E.W, E.H);
  FX.stars(g, t, { count: 60, area: [0, 0, E.W, E.H], color: '#ffffff', seed: 9 });
  const ts = L(info, 6.86), tp = L(info, 7.80), sp = ease.inOut(prog(t, 0.05, 0.45));
  // the word splits: 居 moves up, 眠り moves down
  const yA = lerp(E.H * 0.38, E.H * 0.24, sp), yB = lerp(E.H * 0.38, E.H * 0.56, sp), xA = lerp(E.W / 2 - 290, 300, sp), xB = lerp(E.W / 2 + 145, 360, sp);
  // top tile: 居 = PRESENT
  card(g, xA - 160, yA - 160, 320, 320, { r: 50, fill: '#ffd23f', lw: 10 }); jpText(g, '居', xA, yA + 6, 230, INK);
  // bottom tile: 眠り = SLEEP
  card(g, xB - 270, yB - 160, 540, 320, { r: 50, fill: '#8fc8ff', lw: 10 }); jpText(g, '眠り', xB, yB + 6, 230, INK);
  const kS = popK(t, ts - 0.1, 0.3), kP = popK(t, tp - 0.1, 0.3);
  if (kS > 0) popAt(g, 800, yB, kS, (g) => { outlinedText(g, '= SLEEP', 820, yB - 40, { size: 72, color: '#8fc8ff', sw: 14 }); sleepyHead(g, 820, yB + 150, 85, t, TANAKA, 0, true); });
  if (kP > 0) popAt(g, 760, yA, kP, (g) => { outlinedText(g, '= PRESENT', 730, yA - 60, { size: 72, color: '#ffd23f', sw: 14 });
    // a bean raising a hand: "here!"
    g.save(); g.beginPath(); g.arc(760, yA + 130, 120, 0, 7); g.clip(); bigBean(g, 760, yA + 110, 60, { char: TANAKA, pose: BP.fingerUp, expr: 'happy', t }); g.restore();
    tag(g, 900, yA + 60, 1, 'HERE!', { fill: '#ffffff', size: 36, rot: 0.1 }); });
  // the meaning, at the bottom
  const km = popK(t, tp + 0.35, 0.3);
  tag(g, E.W / 2, E.H * 0.8, km, '"SLEEPING WHILE PRESENT"', { fill: '#ffffff', size: 50, rot: -0.03 });
} });

// ---------------- s05 "In a study of 33 countries, Japan slept the least" ----------------
export function moonIcon(g, x, y, r, col) { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.beginPath(); g.rect(x - r * 2, y - r * 2, r * 4, r * 4); g.arc(x + r * 0.45, y - r * 0.3, r * 0.85, 0, 7); g.fillStyle = col; g.fill('evenodd'); g.restore(); }
registerShot('s05', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1d2347', '#2b2f63']); g.fillRect(0, 0, E.W, E.H);
  FX.stars(g, t, { count: 50, area: [0, 0, E.W, E.H * 0.5], color: '#ffffff', seed: 5 });
  const t33 = L(info, 9.46), tj = L(info, 10.74), tl = L(info, 11.66);
  zoomAround(g, 1 + 0.03 * t, (g) => {
    tag(g, E.W / 2, 210, popK(t, t33 - 0.15, 0.3), '33 COUNTRIES', { fill: '#ffd23f', size: 76, rot: -0.03 });
    // 33 moons: 3 rows of 11, filling in; the last one is Japan
    for (let i = 0; i < 33; i++) { const r = Math.floor(i / 11), cI = i % 11, x = 105 + cI * 87, y = 360 + r * 92, k = popK(t, t33 - 0.1 + i * 0.025, 0.22);
      if (k <= 0) continue; const jp = i === 32, lit = jp && t > tl - 0.1;
      popAt(g, x, y, k * (lit ? 1 + 0.25 * Math.sin(clamp((t - tl) * 4) * Math.PI) : 1), (g) => { moonIcon(g, x, y, 30, jp ? (lit ? '#ff5a4a' : '#ffffff') : alpha('#ffe9a8', 0.85)); }); }
    if (t > tl - 0.1) { const [x, y] = [105 + 10 * 87, 360 + 2 * 92]; g.save(); g.strokeStyle = '#ff5a4a'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, 50, 0, Math.PI * 2 * ease.out(prog(t, tl - 0.1, tl + 0.2))); g.stroke(); g.restore(); }
    // the two bars
    const bx = 120, bw = E.W - 240, max = 560, gy = 760;
    const bar = (y, label, val, txt, col, t0, flag) => {
      const k = ease.out(prog(t, t0, t0 + 0.6)); if (k <= 0) return;
      outlinedText(g, label, bx, y - 62, { size: 54, color: '#ffffff', sw: 10, align: 'left', shadow: false });
      card(g, bx, y - 28, bw, 92, { r: 46, fill: alpha('#ffffff', 0.12), lw: 5, shadowY: 0 });
      const w = Math.max(92, bw * (val / max) * k); card(g, bx, y - 28, w, 92, { r: 46, fill: col, lw: 6, shadowY: 6 });
      outlinedText(g, txt, bx + w - 30, y + 18, { size: 50, color: '#ffffff', sw: 10, align: 'right', shadow: false, a: clamp(k * 2 - 1) });
      if (flag) flag(bx + w + 70, y + 18, k);
    };
    bar(gy + 140, 'USA', 528, '8h 48m', '#3d7be0', t33 + 0.25);
    bar(gy + 360, 'JAPAN', 442, '7h 22m', '#e8343a', tj - 0.1, (x, y, k) => { if (t > tl - 0.2) { const kk = popK(t, tl - 0.2, 0.3); popAt(g, x, y, kk, (g) => sleepyHead(g, x + 10, y - 10, 55, t)); } });
    tag(g, E.W / 2, gy + 600, popK(t, tl - 0.05, 0.3), 'LEAST SLEEP', { fill: '#ff5a4a', color: '#ffffff', size: 72, rot: 0.03 });
    outlinedText(g, 'avg. sleep per night · OECD 2021', E.W / 2, E.H - 150, { size: 32, color: alpha('#ffffff', 0.7), sw: 0.01, stroke: '#2b2f63', shadow: false, a: popK(t, t33, 0.3) > 0 ? 1 : 0 });
  });
} });

// ---------------- s15 "But there are rules. One:" ----------------
function rulebook(g, x, y, w, h, open, t, hi) {
  // closed cover → open pages (scaleX of the cover)
  card(g, x - w / 2, y - h / 2, w, h, { r: 24, fill: '#fbf6ea', lw: 9, shadowY: 16 });
  g.strokeStyle = alpha(INK, 0.5); g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - h / 2 + 20); g.lineTo(x, y + h / 2 - 20); g.stroke();
  // page text: three rule lines on the right page, title on the left page
  outlinedText(g, 'INEMURI', x - w / 4, y - h * 0.3, { size: w * 0.07, color: '#5b3a9a', sw: 0.01, stroke: '#fbf6ea', shadow: false });
  jpText(g, '居眠り', x - w / 4, y - h * 0.08, w * 0.11, INK);
  sleepyHead(g, x - w / 4, y + h * 0.22, w * 0.07, t);
  for (let i = 0; i < 3; i++) { const yy = y - h * 0.28 + i * h * 0.26, on = hi === i + 1;
    if (on) { rr(g, x + 24, yy - h * 0.09, w / 2 - 50, h * 0.18, 16); g.fillStyle = alpha('#ffd23f', 0.8); g.fill(); }
    outlinedText(g, `${i + 1}.`, x + 70, yy, { size: w * 0.06, color: INK, sw: 0.01, stroke: '#fbf6ea', shadow: false });
    g.fillStyle = alpha(INK, 0.55); for (let j = 0; j < 2; j++) g.fillRect(x + 110, yy - 18 + j * 30, (w / 2 - 170) * (j ? 0.6 : 1), 12); }
  // the cover swinging open: it folds away to the left (width shrinks, hinged on the left edge)
  if (open < 1) { const cw = w * Math.cos(open * Math.PI * 0.5);
    card(g, x - w / 2, y - h / 2, Math.max(24, cw), h, { r: 24, fill: '#c0281e', lw: 9, shadowY: 10 });
    const sx = cw / w; if (sx > 0.35) { const cx = x - w / 2 + cw / 2; g.save(); g.translate(cx, y); g.scale(sx, 1);
      outlinedText(g, 'THE', 0, -90, { size: 80, color: '#ffd23f', sw: 12 }); outlinedText(g, 'RULES', 0, 30, { size: 150, color: '#ffd23f', sw: 18 }); jpText(g, '居眠り', 0, 170, 70, '#ffffff'); g.restore(); } }
}
registerShot('s15', { draw(g, t, info) {
  sunburst(g, t, '#26335c', '#2e3d6c', E.W / 2, E.H * 0.5, 16);
  const tr = L(info, 33.64), t1 = L(info, 33.94);
  const k = popK(t, 0, 0.35), open = ease.inOut(prog(t, tr - 0.2, tr + 0.3));
  popAt(g, E.W / 2, E.H * 0.55, k, (g) => rulebook(g, E.W / 2, E.H * 0.55, 960, 700, open, t, t > t1 ? 1 : 0));
  ruleCard(g, t, t1 - 0.05, 1, '', { y: 330 });
  if (t > t1) FX.sparkle(g, E.W / 2 + 230, E.H * 0.55 - 190, 70, '#fff6c8', 0.9 * (1 - prog(t, t1, t1 + 0.6)));
} });

// ---------------- s27 "Could you get away with this at your job? Comment yes or no." ----------------
function commentIcon(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -60, -45, 120, 80, 22); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.moveTo(-20, 33); g.lineTo(-34, 62); g.lineTo(4, 34); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.stroke(); g.fillStyle = INK; for (const dx of [-30, 0, 30]) { g.beginPath(); g.arc(dx, -5, 8, 0, 7); g.fill(); } g.restore(); }
registerShot('s27', { draw(g, t, info) {
  sunburst(g, t, '#ffd23f', '#ffc21a', E.W / 2, E.H * 0.42, 18);
  const tj = L(info, 58.72), tc = L(info, 59.52), ty = L(info, 59.64), tn = L(info, 60.24);
  // Sam dozing at his desk, small, in a circle
  const k0 = popK(t, 0, 0.35);
  popAt(g, E.W / 2, E.H * 0.43, k0, (g) => {
    g.save(); g.beginPath(); g.arc(E.W / 2, E.H * 0.43, 300, 0, 7); g.fillStyle = '#e9e4da'; g.fill(); g.clip();
    g.fillStyle = '#ffb37a'; g.fillRect(E.W / 2 - 300, E.H * 0.43 - 300, 600, 220);
    const dz = doze(t, 1, 1, 1.3); bigBean(g, E.W / 2, E.H * 0.41, 120, { char: SAM, pose: withDy(SP.sitFold, dz.dy), headTilt: dz.headTilt, expr: 'sleepyClosed', talk: 0.12, t });
    g.fillStyle = '#c8955a'; g.fillRect(E.W / 2 - 300, E.H * 0.53, 600, 300); g.fillStyle = INK; g.fillRect(E.W / 2 - 300, E.H * 0.53 - 3, 600, 6);
    g.restore(); g.lineWidth = 12; g.strokeStyle = INK; g.beginPath(); g.arc(E.W / 2, E.H * 0.43, 300, 0, 7); g.stroke();
    zzz(g, t, E.W / 2 + 90, E.H * 0.43 - 170, 1.4);
  });
  tag(g, E.W / 2, 230, popK(t, 0.1, 0.3), 'COULD YOU GET', { fill: '#ffffff', size: 70, rot: -0.03 });
  tag(g, E.W / 2, 370, popK(t, 0.35, 0.3), 'AWAY WITH IT?', { fill: '#ffffff', size: 70, rot: 0.02 });
  tag(g, E.W / 2 + 230, E.H * 0.43 + 250, popK(t, tj - 0.1, 0.3), 'AT YOUR JOB', { fill: '#3d7be0', color: '#ffffff', size: 48, rot: 0.08 });
  // comment icon + YES / NO (below the caption band)
  const kc = popK(t, tc - 0.15, 0.3); if (kc > 0) popAt(g, E.W / 2, 1520, kc, (g) => commentIcon(g, E.W / 2, 1520, 1.1));
  const by = 1730, wig = (t0) => Math.sin(clamp((t - t0) * 3) * Math.PI * 3) * 0.06 * (1 - clamp(t - t0));
  tag(g, 290, by, popK(t, ty - 0.08, 0.3), 'YES', { fill: '#3aa36a', color: '#ffffff', size: 96, rot: -0.05 + wig(ty) });
  tag(g, E.W - 290, by, popK(t, tn - 0.08, 0.3), 'NO', { fill: '#e8343a', color: '#ffffff', size: 96, rot: 0.05 + wig(tn) });
} });
