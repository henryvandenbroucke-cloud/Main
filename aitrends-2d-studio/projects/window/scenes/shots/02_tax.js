// s03–s08: rewind to 1696, the taxman counts windows, small bill vs big bill, Sam gets the idea, bricks fly in, the ledger.
import { E, registerShot, ease, prog, key, lerp, clamp, shake, blurLayer, alpha, rr, glow, linGrad, radGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { walkPose } from '/engine/rig2d.js';
import { drawBean, bigBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { cam3, P, beanS } from '../lib/p3.js';
import { georgianStreet, GF, HW, winRect, flatHouse } from '../sets/georgian.js';
import { outlinedText, popK, popAt, card, focusLines, qmark, sunburst } from '../lib/ui.js';
import { calendar, magnifier } from '../lib/ui2.js';
import { bean, coin, bill, stamp, parchment } from '../lib/wt.js';
import { SAM, SAM_BARE, TAXMAN, TOWNS } from '../cast.js';

// ---------------------------------------------------------------- s03 "In 1696," — calendar rewinds on parchment
export function rewindFX(g, t, a) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a;
  for (let i = 0; i < 6; i++) { const y = ((i * 337 + t * 2400) % (E.H + 200)) - 100; g.fillStyle = alpha('#ffffff', 0.22); g.fillRect(0, y, E.W, 6 + (i % 3) * 5); }
  g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round';
  for (const dx of [0, 70]) { g.beginPath(); g.moveTo(150 + dx, 170); g.lineTo(220 + dx, 125); g.lineTo(220 + dx, 215); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
export function yearRoll(g, t, from, to, t0, t1, o = {}) {
  const e = ease.out(prog(t, t0, t1)), yv = lerp(from, to, e), down = to < from;
  const cur = down ? Math.ceil(yv - 1e-6) : Math.floor(yv + 1e-6), frac = down ? cur - yv : yv - cur, landed = e >= 1;
  const z = lerp(0.85, 1, ease.outBack(prog(t, 0, 0.25))) * (1 + 0.07 * ease.out(prog(t, t1, t1 + 0.25)));
  popAt(g, E.W / 2, (o.y || 420) + 300, z, (g) => calendar(g, E.W / 2, o.y || 420, o.w || 560, String(landed ? to : cur), o.label || 'YEAR', { flip: landed ? 0 : frac, next: landed ? null : String(down ? cur - 1 : cur + 1), band: o.band || '#8a5a2a' }));
  return landed;
}
registerShot('s03', { draw(g, t, info) {
  parchment(g, t);
  // faint old map lines + spinning clock behind
  g.save(); g.globalAlpha = 0.18; g.strokeStyle = '#8a5a2a'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(0, 200 + i * 190 + Math.sin(i) * 40); g.bezierCurveTo(300, 120 + i * 190, 700, 300 + i * 190, E.W, 220 + i * 190); g.stroke(); } g.restore();
  FX.clock(g, E.W / 2, 1180, 230, -t * 60, {});
  const landed = yearRoll(g, t, 2026, 1696, 0.05, 1.05, { y: 300, label: 'YEAR' });
  rewindFX(g, t, 1 - prog(t, 0.95, 1.1));
  g.fillStyle = alpha('#7a4a1a', 0.12 + 0.1 * (1 - prog(t, 1.0, 1.3))); g.fillRect(0, 0, E.W, E.H);
} });

// ---------------------------------------------------------------- s04 the taxman counts windows on a house front
const COUNT_ORDER = [[2, -1], [2, 0], [2, 1], [1, -1], [1, 0], [1, 1], [0, 0], [0, 1]];
registerShot('s04', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0.2, y: 5.7, z: lerp(0.9, 1.25, p), f: 1150, cy: E.H * 0.42 });
  const nAt = (i) => 0.45 + i * 0.27;
  georgianStreet(g, c, t + 5, { tod: 0.3, houses: [-2, 2], glow: (h, f, col) => { if (h !== 0) return 0; const i = COUNT_ORDER.findIndex(([ff, cc]) => ff === f && cc === col); return i < 0 ? 0 : 0.5 * Math.max(0, 1 - (t - nAt(i)) * 2.5) * (t > nAt(i) ? 1 : 0); },
    overlay: (g, h, f, col, w) => { if (h !== 0) return; const i = COUNT_ORDER.findIndex(([ff, cc]) => ff === f && cc === col); if (i < 0) return; const k = popK(t, nAt(i), 0.25); if (k <= 0) return;
      const [x, y, kk] = P(c, (w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2, GF - 0.1); popAt(g, x, y, k, (g) => { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y, 0.36 * kk, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); outlinedText(g, String(i + 1), x, y + 3, { size: 0.42 * kk, color: INK, sw: 0.01, shadow: false, stroke: '#ffd23f' }); }); } });
  const n = COUNT_ORDER.filter((_, i) => t > nAt(i)).length;
  // the taxman in the foreground, clicking his counter
  const clickT = COUNT_ORDER.map((_, i) => nAt(i)).filter(x => x < t).pop() ?? -9, kick = Math.max(0, 1 - (t - clickT) * 6);
  bigBean(g, 200, 1730, 165, { char: TAXMAN, expr: 'smirk', look: [0.4, -0.8], blink: blinkAt(t, 2.2), t });
  // clicker in his hand
  g.save(); g.translate(395, 1700 - kick * 10); g.rotate(-0.2); rr(g, -48, -36, 96, 72, 18); g.fillStyle = '#c9ced8'; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); rr(g, -30, -20, 60, 32, 6); g.fillStyle = '#20242c'; g.fill();
  g.fillStyle = '#7dff9a'; g.font = '700 28px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n).padStart(2, '0'), 0, -3); g.fillStyle = '#e04a3a'; g.beginPath(); g.arc(0, -46 + kick * 6, 12, 0, 7); g.fill(); g.stroke(); g.restore();
  // header + tally
  popAt(g, E.W / 2, 150, popK(t, 0.05, 0.3), (g) => { card(g, E.W / 2 - 250, 95, 500, 110, { r: 55, fill: '#ffffff' }); outlinedText(g, 'WINDOW TAX', E.W / 2, 152, { size: 66, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
  if (n > 0) popAt(g, 830, 1745, popK(t, nAt(0), 0.25), (g) => { card(g, 650, 1690, 360, 110, { r: 30, fill: '#ffd23f' }); outlinedText(g, `${n} = £££`, 830, 1747, { size: 58, color: INK, sw: 0.01, shadow: false, stroke: '#ffd23f' }); });
} });

// ---------------------------------------------------------------- s05 "More windows, bigger bill." — cottage vs mansion
registerShot('s05', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#8fc0ec', '#f3d4a4']); g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = '#7aa85a'; g.fillRect(0, 905, E.W, 25); g.fillRect(0, 1835, E.W, 85);
  g.fillStyle = INK; g.fillRect(0, 955, E.W, 10);
  const pin = 1 + 0.03 * prog(t, 0, info.dur);
  // top: cottage, 2 windows, short bill
  popAt(g, 300, 700, popK(t, 0.0, 0.3) * pin, (g) => flatHouse(g, 150, 560, 2, 1, 95, { t, doorCol: -1 }));
  popAt(g, 300, 700, popK(t, 0.0, 0.3), (g) => { card(g, 120, 360, 330, 90, { r: 45, fill: '#ffffff' }); outlinedText(g, '2 WINDOWS', 285, 405, { size: 46, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
  const b1 = ease.out(prog(t, 0.2, 0.55)); if (b1 > 0) bill(g, 760, 450, 300, lerp(60, 260, b1), { title: 'TAX', total: '2s', rot: 0.06 });
  // bottom: mansion, 28 windows, bill unrolls off the bottom
  const k2 = popK(t, 0.3, 0.3);
  popAt(g, 420, 1500, k2 * pin, (g) => flatHouse(g, 30, 1085, 7, 4, 60, { t, doorCol: 3 }));
  popAt(g, 300, 1100, k2, (g) => { card(g, 60, 1010, 400, 90, { r: 45, fill: '#ffffff' }); outlinedText(g, '27 WINDOWS', 260, 1055, { size: 46, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
  const b2 = ease.inOut(prog(t, 0.55, 1.5)); if (b2 > 0) bill(g, 880, 1060, 300, lerp(60, 740, b2), { title: 'TAX', total: b2 > 0.55 ? '10s' : null, rot: -0.05, lines: 12 });
  if (t > 1.45) { const k = popK(t, 1.45, 0.3); popAt(g, 560, 1640, k, (g) => { g.save(); g.translate(560, 1640); g.rotate(-0.12); outlinedText(g, 'OUCH!', 0, 0, { size: 90, color: '#ff4a3a', sw: 14 }); g.restore(); }); }
} });

// ---------------------------------------------------------------- s06 "So people did the obvious thing." — Sam reads the bill, gets the idea
export const samCam = (t, dur) => cam3({ x: 0.75, y: 1.3, z: lerp(2.55, 2.85, ease.inOut(t / dur)), f: 1150, cy: E.H * 0.6 });
function thought(g, x, y, w, h, k, inner) {
  if (k <= 0) return; popAt(g, x, y + h / 2, k, (g) => {
    g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 7;
    for (const [dx, dy, r] of [[-w * 0.25, h * 0.62, 16], [-w * 0.33, h * 0.8, 10]]) { g.beginPath(); g.arc(x + dx, y + h / 2 + dy, r, 0, 7); g.fill(); g.stroke(); }
    rr(g, x - w / 2, y, w, h, h * 0.45); g.fill(); g.stroke(); inner(g); });
}
export function brickIcon(g, x, y, s, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = 'round';
  g.fillStyle = '#c0583c'; g.beginPath(); g.moveTo(-s, -s * 0.3); g.lineTo(s * 0.7, -s * 0.3); g.lineTo(s, -s * 0.55); g.lineTo(-s * 0.7, -s * 0.55); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = s * 0.08; g.stroke();
  g.fillStyle = '#a84a30'; g.beginPath(); g.moveTo(s * 0.7, -s * 0.3); g.lineTo(s, -s * 0.55); g.lineTo(s, s * 0.05); g.lineTo(s * 0.7, s * 0.3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d0684a'; g.fillRect(-s, -s * 0.3, s * 1.7, s * 0.6); g.strokeRect(-s, -s * 0.3, s * 1.7, s * 0.6);
  g.restore();
}
registerShot('s06', { draw(g, t, info) {
  const c = samCam(t, info.dur), Z = 5.3;
  const idea = t > 0.95;
  georgianStreet(g, c, t + 7, { tod: 0.32, houses: [-2, 2], items: [
    bean(c, 0.75, Z, { char: SAM, front: true, pose: breatheB(posesB(t, [[0, { ...BP.holdFront, eF: [48, -120], hF: [62, -160], eB: [-30, -110], hB: [-8, -128] }], [0.95, 'think']], 0.2), t), expr: idea ? 'smirk' : 'shocked', look: idea ? [0.5, -0.4] : [0, 0.5], blink: blinkAt(t, 1.6), t,
      prop: idea ? null : (g, hF, hB) => bill(g, hF[0] + 34, hF[1] - 40, 84, 96, { title: 'TAX', total: '£££', lines: 3, rot: 0.12 }) }),
  ] });
  const [hx, hy] = P(c, 0.75, 1.9, Z);
  thought(g, hx + 250, hy - 420, 300, 190, popK(t, 1.0, 0.3), (g) => { brickIcon(g, hx + 250, hy - 310, 70, -0.1); });
  if (t > 1.05) { const k = popK(t, 1.15, 0.25); popAt(g, hx + 380, hy - 450, k, (g) => { g.fillStyle = '#ffd23f'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.save(); g.translate(hx + 380, hy - 450); g.rotate(a); g.fillRect(-4, 26, 8, 26); g.restore(); } }); }
} });

// ---------------------------------------------------------------- s07 "They bricked them up." — bricks fly in, window by window
const FILL = [[1, 1], [1, 0], [2, 1], [0, 1], [2, -1], [1, -1]];
registerShot('s07', { draw(g, t, info) {
  const p = ease.out(t / info.dur);
  const c = cam3({ x: 0.3, y: lerp(3.0, 3.4, p), z: lerp(1.4, 1.0, p), f: 1150, cy: E.H * 0.5 });
  const fAt = (i) => 0.05 + i * 0.12;
  const sh = shake(t, 0.02 * (1 - prog(t, 0.1, 1.0)), 30, 3); c.x += sh[0]; c.y += sh[1];
  georgianStreet(g, c, t + 9, { tod: 0.32, houses: [-2, 2], bricked: (h, f, col) => { if (h !== 0) return 0; const i = FILL.findIndex(([ff, cc]) => ff === f && cc === col); return i < 0 ? 0 : ease.out(prog(t, fAt(i), fAt(i) + 0.32)); },
    items: [bean(c, -0.6, 5.0, { char: SAM, front: true, pose: breatheB({ ...BP.cheer }, t), expr: 'joy', t, prop: (g, hF) => { g.save(); g.translate(hF[0], hF[1] - 20); g.rotate(-0.6 + Math.sin(t * 20) * 0.3); g.fillStyle = '#c9ced8'; g.beginPath(); g.moveTo(0, 0); g.lineTo(40, -60); g.lineTo(-10, -70); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.fillStyle = '#8a5a2a'; g.fillRect(-6, 0, 12, 34); g.restore(); } })] });
  // flying bricks + dust puffs per window
  FILL.forEach(([f, col], i) => { const w = winRect(0, f, col), t0 = fAt(i); const [wx, wy, k] = P(c, (w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2, GF - 0.1);
    for (let j = 0; j < 4; j++) { const u = prog(t, t0 - 0.15 + j * 0.06, t0 + j * 0.06 + 0.12); if (u <= 0 || u >= 1) continue; const sx = wx + (j % 2 ? 700 : -700) * (1 - u), sy = wy + 400 * (1 - u) - Math.sin(u * Math.PI) * 300; brickIcon(g, sx, sy, 0.2 * k, u * 6 + j); }
    const d = prog(t, t0 + 0.3, t0 + 0.75); if (d > 0 && d < 1) for (let j = 0; j < 7; j++) { const a = j * 0.9, r = (0.3 + d * 0.9) * k; g.fillStyle = alpha('#e8d8c0', 0.6 * (1 - d)); g.beginPath(); g.arc(wx + Math.cos(a) * r * 1.2, wy + (w.y1 - w.y0) / 2 * k * 0.9 + Math.sin(a) * r * 0.35, r * 0.4, 0, 7); g.fill(); } });
} });

// ---------------------------------------------------------------- s08 "It shows up in the records." — dusty ledger thumps open
export function ledger(g, x, y, w, open, t, o = {}) {
  const h = w * 0.66, a = ease.out(open);
  g.save(); g.translate(x, y);
  g.fillStyle = alpha('#000', 0.35); g.beginPath(); g.ellipse(0, h * 0.55, w * 0.62, h * 0.12, 0, 0, 7); g.fill();
  // cover + pages
  rr(g, -w / 2 - 14, -h / 2 - 12, w + 28, h + 24, 16); g.fillStyle = '#5a2a1a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  for (const sd of [-1, 1]) { g.save(); if (sd < 0) { g.scale(1, 1); } const pw = w / 2 - 6, sk = sd > 0 ? a : 1;
    g.translate(sd * 3, 0); g.scale(sd * sk, 1); g.fillStyle = linGrad(g, 0, 0, pw, 0, ['#e6d2a8', '#f6ead0']); rr(g, 0, -h / 2, pw, h, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
    g.strokeStyle = alpha('#7a4a1a', 0.35); g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(pw * 0.08, -h * 0.36 + i * h * 0.065); g.lineTo(pw * 0.92, -h * 0.36 + i * h * 0.065); g.stroke(); } g.restore(); }
  if (open > 0.6 && o.rows) { const ta = prog(open, 0.6, 1); g.save(); g.globalAlpha *= ta; g.textBaseline = 'middle';
    if (o.title) { g.fillStyle = '#5a2a1a'; g.font = `700 ${w * 0.045}px Fredoka`; g.textAlign = 'center'; g.fillText(o.title, -w / 4, -h * 0.4); g.fillText(o.title2 || '', w / 4, -h * 0.4); }
    g.font = `600 ${w * 0.038}px Fredoka`;
    o.rows.forEach((r, i) => { const pg = i < 10 ? -1 : 1, k = i % 10, yy = -h * 0.29 + k * h * 0.065, x0 = pg < 0 ? -w / 2 + w * 0.05 : w * 0.05, x1 = pg < 0 ? -w * 0.05 : w / 2 - w * 0.05;
      g.textAlign = 'left'; g.fillStyle = '#4a2a10'; g.fillText(r[0], x0, yy); g.textAlign = 'right'; g.fillStyle = r[2] ? '#c0281e' : '#4a2a10'; g.fillText(r[1], x1, yy); });
    g.restore(); }
  g.restore();
}
export const LEDGER_ROWS = [9, 14, 9, 7, 9, 19, 9, 14, 6, 9, 11, 9, 15, 9, 8, 9, 22, 9, 14, 9].map((n, i) => [`House ${i + 1}`, String(n), n === 9 ? 1 : 0]);
registerShot('s08', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#3a2418', '#1e120c']); g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.5, 50, E.H * 0.6, ['rgba(255,200,120,.35)', 'rgba(255,200,120,0)']); g.fillRect(0, 0, E.W, E.H);
  const thump = prog(t, 0.0, 0.18), sh = shake(t, 8 * (1 - prog(t, 0.18, 0.5)) * (t > 0.18 ? 1 : 0), 30, 2);
  const zoom = 1 + 0.08 * ease.inOut(prog(t, 0.2, info.dur));
  g.save(); g.translate(E.W / 2 + sh[0], E.H * 0.52 + sh[1]); g.scale(zoom, zoom); g.translate(-E.W / 2, -E.H * 0.52);
  ledger(g, E.W / 2, lerp(E.H * 0.3, E.H * 0.46, ease.in(thump)), 980, prog(t, 0.18, 0.5), t, { rows: LEDGER_ROWS, title: 'LUDLOW', title2: '1747' });
  g.restore();
  // dust puff on landing
  const d = prog(t, 0.18, 0.9); if (d > 0 && d < 1) for (let j = 0; j < 14; j++) { const a = j * 0.45, r = 300 + d * 260; g.fillStyle = alpha('#e8d8c0', 0.45 * (1 - d)); g.beginPath(); g.arc(E.W / 2 + Math.cos(a) * r * 1.3, E.H * 0.46 + 300 + Math.sin(a) * r * 0.25, 40 + d * 40, 0, 7); g.fill(); }
  FX.dust(g, t, { count: 40, color: '#ffe8c0', a: 0.4, size: 2.5, speed: 8, seed: 4 });
  popAt(g, E.W / 2, 330, popK(t, 0.45, 0.3), (g) => { card(g, E.W / 2 - 260, 255, 520, 110, { r: 55, fill: '#f3e2bc' }); outlinedText(g, 'TAX RECORDS', E.W / 2, 312, { size: 64, color: '#5a2a1a', sw: 0.01, shadow: false, stroke: '#f3e2bc' }); });
  const m = ease.inOut(prog(t, 0.7, info.dur)); if (m > 0) magnifier(g, lerp(700, 470, m), lerp(1085, 785, m), 130, 0.6, (g) => { outlinedText(g, '9', 0, 6, { size: 170, color: '#c0281e', sw: 0.01, shadow: false, stroke: '#f6ead0' }); });
} });
