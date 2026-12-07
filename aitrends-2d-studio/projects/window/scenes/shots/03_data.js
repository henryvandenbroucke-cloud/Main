// s09–s16: the Ludlow data (map pin, one-in-five houses, 9 vs 10 bar chart, why nine?, the tax line at 10), then 1797: ×3 and the war with France.
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { bigBean, BP, blinkAt, INK } from '../lib/bean.js';
import { flatHouse } from '../sets/georgian.js';
import { outlinedText, popK, popAt, card, focusLines, qmark } from '../lib/ui.js';
import { poof } from '../lib/ui2.js';
import { coin, bill, stamp, parchment } from '../lib/wt.js';
import { sea, drawGB, proj, pin, LUDLOW } from '../lib/map.js';
import { yearRoll } from './02_tax.js';
import { SAM, TAXMAN } from '../cast.js';

// ---------------------------------------------------------------- s09 "In one English town," — map of Britain, pin drops on Ludlow
registerShot('s09', { draw(g, t, info) {
  sea(g, t);
  const e = ease.inOut(prog(t, 0, info.dur)), z = lerp(1.0, 1.75, e), S = 150, cx = 540, cy = 900;
  const [lx, ly] = proj(LUDLOW[0], LUDLOW[1], cx, cy, S), tx = lerp(lx, 540, e), ty = lerp(ly, 860, e);
  const k0 = ease.outBack(prog(t, 0, 0.3));
  g.save(); g.translate(tx, ty); g.scale(z * lerp(0.85, 1, k0), z * lerp(0.85, 1, k0)); g.translate(-lx, -ly);
  drawGB(g, cx, cy, S);
  g.restore();
  pin(g, tx, ty, prog(t, 0.35, 0.75), 80);
  popAt(g, tx, ty - 230, popK(t, 0.7, 0.3), (g) => { card(g, tx - 160, ty - 300, 320, 105, { r: 50, fill: '#ffffff' }); outlinedText(g, 'LUDLOW', tx, ty - 246, { size: 60, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
  popAt(g, E.W / 2, 220, popK(t, 0.15, 0.3), (g) => { card(g, E.W / 2 - 230, 165, 460, 110, { r: 55, fill: '#ffd23f' }); outlinedText(g, '1747–1757', E.W / 2, 222, { size: 62, color: INK, sw: 0.01, shadow: false, stroke: '#ffd23f' }); });
} });

// ---------------------------------------------------------------- s10 "almost one in five houses" — five houses, the 9-window one lights up
const ROW = [{ c: 2, f: 2 }, { c: 3, f: 2 }, { c: 3, f: 3, star: true }, { c: 2, f: 3 }, { c: 2, f: 2 }];
export function warmBg(g, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#6fa6dc', '#f6d6a6', '#ffc98a']); g.fillRect(0, 0, E.W, E.H);
  FX.clouds(g, { seed: 3, count: 5, y: E.H * 0.18, h: 110, color: '#ffffff', a: 0.35 });
}
registerShot('s10', { draw(g, t, info) {
  warmBg(g, t);
  const ppm = 40, gap = 14, base = 1250, hi = ease.outBack(prog(t, 0.78, 1.1)), dim = ease.out(prog(t, 0.78, 1.0));
  g.fillStyle = '#8a7a66'; g.fillRect(0, base, E.W, 40); g.fillStyle = '#c9b89a'; g.fillRect(0, base + 40, E.W, E.H); g.fillStyle = INK; g.fillRect(0, base, E.W, 6);
  const ws = ROW.map(h => h.c * 1.75 * ppm + 0.6 * ppm), tot = ws.reduce((a, b) => a + b, 0) + gap * (ROW.length - 1);
  let x = (E.W - tot) / 2; const zoom = 1 + 0.06 * ease.inOut(prog(t, 0, info.dur));
  g.save(); g.translate(E.W / 2, base); g.scale(zoom, zoom); g.translate(-E.W / 2, -base);
  ROW.forEach((h, i) => { const H = h.f * 2.9 * ppm + 0.8 * ppm, w = ws[i], k = popK(t, 0.05 + i * 0.09, 0.3), hx = x + w / 2;
    const s = h.star ? 1 + 0.28 * hi : 1;
    if (k > 0) { g.save(); g.translate(hx, base); g.scale(k * s, k * s); g.translate(-hx, -base);
      if (h.star && hi > 0) glow(g, hx, base - H / 2, H * 0.9, '#ffe27a', 0.6 * clamp(hi));
      flatHouse(g, x, base - H, h.c, h.f, ppm, { t, glow: h.star ? () => 0.35 * clamp(hi) : null });
      g.restore();
      if (!h.star && dim > 0) { g.fillStyle = alpha('#2a2030', 0.45 * dim); g.fillRect(x - 6, base - H - 1.7 * ppm, w + 12, H + 1.7 * ppm); } }
    if (h.star) popAt(g, hx, base - H * s - 120, popK(t, 0.85, 0.3), (g) => { card(g, hx - 170, base - H * s - 175, 340, 100, { r: 50, fill: '#ffd23f' }); outlinedText(g, '9 WINDOWS', hx, base - H * s - 123, { size: 52, color: INK, sw: 0.01, shadow: false, stroke: '#ffd23f' }); });
    x += w + gap; });
  g.restore();
  popAt(g, E.W / 2, 300, popK(t, 0.08, 0.3), (g) => { outlinedText(g, 'ALMOST', E.W / 2, 250, { size: 70, color: '#ffffff', sw: 14 }); outlinedText(g, '1 IN 5', E.W / 2, 360, { size: 140, color: '#ffd23f', sw: 22 }); });
} });

// ---------------------------------------------------------------- s11 / s13 bar chart: 9 windows (18.4%) vs 10 windows (4.6%)
const BASE = 1130, PXP = 37;   // px per percentage point
function chart(g, t, o) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#fbf3e0', '#f0e0bc']); g.fillRect(0, 0, E.W, E.H);
  g.strokeStyle = alpha('#8a5a2a', 0.15); g.lineWidth = 3; for (let y = BASE; y > 250; y -= PXP * 5) { g.beginPath(); g.moveTo(90, y); g.lineTo(990, y); g.stroke(); }
  // tax / no-tax zones (s13)
  if (o.tax > 0) { const a = clamp(o.tax); g.fillStyle = alpha('#e8302a', 0.14 * a); g.fillRect(540, 300, 450, BASE - 300); g.fillStyle = alpha('#3aa860', 0.12 * clamp(o.free || 0)); g.fillRect(90, 300, 450, BASE - 300); }
  card(g, E.W / 2 - 290, 160, 580, 105, { r: 52, fill: '#ffffff' }); outlinedText(g, 'LUDLOW 1747–1757', E.W / 2, 214, { size: 54, color: INK, sw: 0.01, shadow: false, stroke: '#fff' });
  const bars = [{ x: 310, v: 18.4, k: o.g9, col: '#ffc93a', lab: '9 WINDOWS', bounce: o.bounce || 0 }, { x: 770, v: 4.6, k: o.g10, col: '#9aa6b8', lab: '10 WINDOWS' }];
  for (const b of bars) {
    const h = b.v * PXP * ease.outBack(clamp(b.k)), w = 250, jump = Math.sin(clamp(b.bounce || 0) * Math.PI) * 40;
    if (b.k > 0) { g.save(); g.translate(0, -jump); rr(g, b.x - w / 2, BASE - h, w, h + 8, 18); g.fillStyle = b.col; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
      g.fillStyle = alpha('#ffffff', 0.35); rr(g, b.x - w / 2 + 18, BASE - h + 16, 26, Math.max(0, h - 30), 13); g.fill();
      if (b.k > 0.6) outlinedText(g, b.v.toFixed(1) + '%', b.x, BASE - h - 62, { size: 86, color: b.col === '#ffc93a' ? '#ffd23f' : '#ffffff', sw: 16, a: prog(b.k, 0.6, 1) });
      g.restore(); }
    outlinedText(g, b.lab, b.x, BASE + 60, { size: 50, color: INK, sw: 0.01, shadow: false, stroke: '#fff' });
  }
  g.fillStyle = INK; g.fillRect(70, BASE, 940, 10);
}
registerShot('s11', { draw(g, t, info) {
  const z = 1 + 0.04 * ease.inOut(prog(t, 0, info.dur)); g.save(); g.translate(E.W / 2, BASE); g.scale(z, z); g.translate(-E.W / 2, -BASE);
  chart(g, t, { g9: prog(t, 0.5, 1.15), g10: prog(t, 1.15, 1.6) });
  g.restore();
} });
registerShot('s13', { draw(g, t, info) {
  const z = 1.04 + 0.03 * ease.inOut(prog(t, 0, info.dur)), sh = shake(t, 9 * (1 - prog(t, 0.55, 0.9)) * (t > 0.55 ? 1 : 0), 30, 2);
  g.save(); g.translate(E.W / 2 + sh[0], BASE + sh[1]); g.scale(z, z); g.translate(-E.W / 2, -BASE);
  const drop = ease.in(prog(t, 0.3, 0.55)), free = prog(t, 1.1, 1.4);
  chart(g, t, { g9: 1, g10: 1, tax: prog(t, 0.55, 0.8), free, bounce: prog(t, 1.1, 1.45) });
  // red dashed TAX line slams down between 9 and 10
  if (drop > 0) { g.save(); g.strokeStyle = '#e8302a'; g.lineWidth = 14; g.setLineDash([34, 22]); g.beginPath(); g.moveTo(540, 290); g.lineTo(540, lerp(290, BASE, drop)); g.stroke(); g.restore(); }
  g.restore();
  popAt(g, 790, 640, popK(t, 0.55, 0.3), (g) => { g.save(); g.translate(790, 640); g.rotate(0.06); card(g, -210, -60, 420, 120, { r: 34, fill: '#e8302a' }); outlinedText(g, 'TAX FROM 10', 0, 2, { size: 56, color: '#ffffff', sw: 0.01, shadow: false, stroke: '#e8302a' }); g.restore(); });
  popAt(g, 300, 720, popK(t, 1.1, 0.3), (g) => { g.save(); g.translate(300, 720); g.rotate(-0.06); card(g, -170, -60, 340, 120, { r: 34, fill: '#3aa860' }); outlinedText(g, 'NO TAX', 0, 2, { size: 60, color: '#ffffff', sw: 0.01, shadow: false, stroke: '#3aa860' }); g.restore(); });
} });

// ---------------------------------------------------------------- s12 "Why nine?" — Sam, puzzled, question marks
registerShot('s12', { draw(g, t, info) {
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.45, 100, E.H * 0.75, ['#ffe7b0', '#f0a860']); g.fillRect(0, 0, E.W, E.H);
  focusLines(g, E.W / 2, E.H * 0.46, 0.35, 3, 560);
  const z = lerp(1.0, 1.08, ease.out(prog(t, 0, info.dur)));
  g.save(); g.translate(E.W / 2, E.H * 0.55); g.scale(z, z); g.translate(-E.W / 2, -E.H * 0.55);
  bigBean(g, E.W / 2, 1080, 330, { char: SAM, expr: 'suspicious', look: [0.35, -0.35], blink: blinkAt(t, 0.6), t, headTilt: 0.12, pose: { ...BP.stand, eF: [40, -150], hF: [20, -196], eB: [-30, -110], hB: [-12, -96] } });
  g.restore();
  qmark(g, 950, 560, 0.7 * popK(t, 0.05, 0.25), 0.25); qmark(g, 160, 540, 0.65 * popK(t, 0.2, 0.25), -0.3, '#ffffff');
  popAt(g, 790, 330, popK(t, 0.3, 0.25), (g) => { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(790, 330, 95, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke(); outlinedText(g, '9', 790, 337, { size: 100, color: INK, sw: 0.01, shadow: false, stroke: '#ffd23f' }); });
} });

// ---------------------------------------------------------------- s14 "In 1797," — calendar fast-forwards
function ffwd(g, t, a) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round';
  for (const dx of [0, 70]) { g.beginPath(); g.moveTo(860 + dx, 170); g.lineTo(790 + dx, 125); g.lineTo(790 + dx, 215); g.closePath(); g.fill(); g.stroke(); }
  for (let i = 0; i < 6; i++) { const y = E.H - ((i * 337 + t * 2400) % (E.H + 200)) + 100; g.fillStyle = alpha('#ffffff', 0.2); g.fillRect(0, y, E.W, 6 + (i % 3) * 5); }
  g.restore();
}
registerShot('s14', { draw(g, t, info) {
  parchment(g, t, { c1: '#efd6a8', c2: '#d8b07a' });
  FX.clock(g, E.W / 2, 1180, 230, t * 70, {});
  yearRoll(g, t, 1747, 1797, 0.05, 0.85, { y: 300, label: 'YEAR', band: '#5b2f73' });
  ffwd(g, t, 1 - prog(t, 0.8, 0.95));
} });

// ---------------------------------------------------------------- s15 "it tripled," — one bill becomes three, ×3 stamp slams
registerShot('s15', { draw(g, t, info) {
  parchment(g, t, { c1: '#f6e2b8', c2: '#e6c690' });
  const sh = shake(t, 14 * (1 - prog(t, 0.2, 0.55)) * (t > 0.2 ? 1 : 0), 34, 2);
  g.save(); g.translate(sh[0], sh[1]);
  const fan = ease.outBack(prog(t, 0.05, 0.35));
  for (const [i, rot, dx] of [[0, -0.22, -250], [2, 0.22, 250], [1, 0, 0]]) { const d = i === 1 ? 0 : fan; if (i !== 1 && d <= 0) continue;
    bill(g, E.W / 2 + dx * d, 520 + Math.abs(dx) * 0.12 * d, 330, 560, { title: 'WINDOW TAX', total: '£££', rot: rot * d, lines: 6 }); }
  stamp(g, E.W / 2, 800, prog(t, 0.12, 0.3), '×3', '#d8302a', -0.16, 190);
  g.restore();
  const cb = prog(t, 0.22, 0.9); if (cb > 0 && cb < 1) { const rn = rng(7); for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (rn() - 0.5) * 2.4, v = 900 + rn() * 600; const x = E.W / 2 + Math.cos(a) * v * cb, y = 800 + Math.sin(a) * v * cb + 1600 * cb * cb; coin(g, x, y, 44, t * 14 + i); } }
  bigBean(g, 880, 1800, 190, { char: TAXMAN, expr: 'happy', look: [-0.5, -0.6], t, blink: blinkAt(t, 0.7) });
} });

// ---------------------------------------------------------------- s16 "to help pay for a war with France." — ships at sea, tax coins pour in
function unionFlag1606(g, w, h) {
  g.fillStyle = '#1f3a8a'; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  g.strokeStyle = '#ffffff'; g.lineWidth = h * 0.22; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(w * 0.5 - h * 0.17, 0, h * 0.34, h); g.fillRect(0, h * 0.33, w, h * 0.34);
  g.fillStyle = '#d8302a'; g.fillRect(w * 0.5 - h * 0.1, 0, h * 0.2, h); g.fillRect(0, h * 0.4, w, h * 0.2); g.restore();
}
function tricolour(g, w, h) { g.fillStyle = '#1f3a8a'; g.fillRect(0, 0, w / 3, h); g.fillStyle = '#ffffff'; g.fillRect(w / 3, 0, w / 3, h); g.fillStyle = '#d8302a'; g.fillRect(w * 2 / 3, 0, w / 3, h); }
function ship(g, x, y, s, dir, flag, t, fire) {
  g.save(); g.translate(x, y + Math.sin(t * 2.2 + x) * 6 * s); g.rotate(Math.sin(t * 1.8 + x) * 0.03); g.scale(s * dir, s); g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = 6;
  for (const [mx, mh] of [[-90, 300], [20, 360], [130, 280]]) {
    g.fillStyle = '#3a2416'; g.fillRect(mx - 6, -40 - mh, 12, mh); g.strokeRect(mx - 6, -40 - mh, 12, mh);
    for (const [sy, sw, sh] of [[-40 - mh * 0.42, mh * 0.5, mh * 0.34], [-40 - mh * 0.8, mh * 0.38, mh * 0.24]]) {
      g.fillStyle = '#f6ecd4'; g.beginPath(); g.moveTo(mx - sw / 2, sy - sh / 2); g.lineTo(mx + sw / 2, sy - sh / 2); g.quadraticCurveTo(mx + sw / 2 + 16, sy, mx + sw / 2, sy + sh / 2); g.lineTo(mx - sw / 2, sy + sh / 2); g.quadraticCurveTo(mx - sw / 2 + 16, sy, mx - sw / 2, sy - sh / 2); g.closePath(); g.fill(); g.stroke(); }
  }
  // stern flag on its pole
  g.fillStyle = '#3a2416'; g.fillRect(-212, -200, 8, 130);
  g.save(); g.translate(-212, -196); g.scale(-1, 1); const fw = 110, fh = 70; flag(g, fw, fh); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(0, 0, fw, fh); g.restore();
  // hull
  g.fillStyle = '#6a3a22'; g.beginPath(); g.moveTo(-215, -70); g.lineTo(-140, -50); g.lineTo(235, -45); g.quadraticCurveTo(210, 40, 150, 62); g.lineTo(-160, 62); g.quadraticCurveTo(-215, 20, -215, -70); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e8c062'; g.fillRect(-200, -22, 420, 14);
  for (let i = 0; i < 7; i++) { g.fillStyle = INK; g.fillRect(-150 + i * 50, 8, 20, 16); }
  g.restore();
  // cannon smoke from the gun ports
  if (fire > 0 && fire < 1) for (let i = 0; i < 3; i++) poof(g, x + dir * s * (230 + 10 * i) , y + 16 * s, 70 * s, clamp(fire * 1.2 - i * 0.1), 11 + i);
}
registerShot('s16', { draw(g, t, info) {
  const z = 1 + 0.06 * ease.inOut(prog(t, 0, info.dur));
  g.save(); g.translate(E.W / 2, 1100); g.scale(z, z); g.translate(-E.W / 2, -1100);
  g.fillStyle = linGrad(g, 0, 0, 0, 1100, ['#7aa0d8', '#f6c890', '#ffb070']); g.fillRect(-100, -100, E.W + 200, 1200);
  FX.clouds(g, { seed: 9, count: 5, y: 380, h: 120, color: '#ffffff', a: 0.4 });
  g.fillStyle = linGrad(g, 0, 1060, 0, E.H, ['#3f86b8', '#1e4a78']); g.fillRect(-100, 1060, E.W + 200, E.H);
  g.strokeStyle = alpha('#ffffff', 0.4); g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 18; i++) { const y = 1090 + (i % 6) * 120 + Math.floor(i / 6) * 40, x = ((i * 263 + t * 40) % (E.W + 200)) - 100; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 14, x + 60, y); g.stroke(); }
  const fire = prog(t, 0.55, 1.4);
  ship(g, 820, 1080, 0.62, -1, tricolour, t, prog(t, 0.75, 1.55));
  ship(g, 330, 1200, 0.95, 1, unionFlag1606, t, fire);
  g.restore();
  // money sack on the left with tax coins arcing to the British ship
  const k = popK(t, 0.05, 0.3); popAt(g, 150, 1700, k, (g) => { g.fillStyle = '#b08850'; g.beginPath(); g.ellipse(150, 1700, 130, 115, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.fillStyle = '#9a7440'; g.fillRect(105, 1570, 90, 30); g.strokeRect(105, 1570, 90, 30); outlinedText(g, 'TAX', 150, 1715, { size: 64, color: '#ffffff', sw: 12 }); });
  for (let i = 0; i < 7; i++) { const u = prog(t, 0.2 + i * 0.13, 0.75 + i * 0.13); if (u <= 0 || u >= 1) continue; const x = lerp(170, 340, u), y = lerp(1590, 1090, u) - Math.sin(u * Math.PI) * 260; coin(g, x, y, 38, t * 12 + i); }
  popAt(g, E.W / 2, 230, popK(t, 0.95, 0.3), (g) => { card(g, E.W / 2 - 300, 175, 600, 110, { r: 55, fill: '#ffffff' }); outlinedText(g, 'WAR WITH FRANCE', E.W / 2, 232, { size: 62, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
} });
