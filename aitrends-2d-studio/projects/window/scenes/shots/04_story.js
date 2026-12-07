// s17–s24: dark stuffy room (serious), "a tax on light and air" newspaper, Dickens speaks out, 150+ years timeline,
// 1851 repeal (bricks burst, light floods in), PLOT TWIST, not every bricked window was the tax, blind windows for symmetry.
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { cam3, P } from '../lib/p3.js';
import { georgianStreet, GF, HW, winRect } from '../sets/georgian.js';
import { outlinedText, popK, popAt, card, focusLines, sunburst } from '../lib/ui.js';
import { calendar, candle, magnifier } from '../lib/ui2.js';
import { stamp, bill } from '../lib/wt.js';
import { bricksHook, HOOK_BRICKS } from './01_hook.js';
import { brickIcon } from './02_tax.js';
import { SAM, DICKENS, TOWNS } from '../cast.js';

// simple screen-space brick infill
export function brickWall(g, x, y, w, h, bh = 34, o = {}) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = o.mortar || '#5a4a40'; g.fillRect(x, y, w, h);
  const bw = bh * 2.2, rows = Math.ceil(h / bh); const cols = ['#9a4a34', '#8a4030', '#a8573c', '#93462f'];
  for (let r = 0; r < rows; r++) for (let i = -1; i < w / bw + 1; i++) { if (o.gap && o.gap(r, i)) continue; const bx = x + i * bw + (r % 2 ? bw / 2 : 0), by = y + r * bh;
    g.fillStyle = cols[(r * 3 + i * 7 + 40) % 4]; rr(g, bx + 3, by + 3, bw - 6, bh - 6, 3); g.fill(); }
  g.restore();
}

// ---------------------------------------------------------------- s17 "Fewer windows meant darker, stuffier homes." — gloomy room (serious)
registerShot('s17', { draw(g, t, info) {
  const z = lerp(1.0, 1.12, ease.inOut(prog(t, 0, info.dur)));
  g.save(); g.translate(E.W / 2, E.H * 0.55); g.scale(z, z); g.translate(-E.W / 2, -E.H * 0.55);
  // wall + wainscot + floor
  g.fillStyle = linGrad(g, 0, 0, 0, 1500, ['#3e4a52', '#2e383f']); g.fillRect(-100, -100, E.W + 200, 1600);
  g.fillStyle = alpha('#000', 0.08); for (let x = -100; x < E.W + 100; x += 70) g.fillRect(x, -100, 26, 1600);
  g.fillStyle = '#3a2a22'; g.fillRect(-100, 1130, E.W + 200, 370); g.fillStyle = '#4a362a'; g.fillRect(-100, 1130, E.W + 200, 18);
  g.fillStyle = linGrad(g, 0, 1500, 0, E.H + 100, ['#4a3426', '#2a1c14']); g.fillRect(-100, 1500, E.W + 200, E.H);
  g.strokeStyle = alpha('#000', 0.3); g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(-100 + i * 160, 1500); g.lineTo(-400 + i * 230, E.H + 100); g.stroke(); }
  // the bricked-up window: stone frame, bricks, one missing brick lets a thin beam in
  const wx = 150, wy = 330, ww = 380, wh = 640;
  g.fillStyle = '#c9bca4'; g.fillRect(wx - 34, wy - 40, ww + 68, 44); g.fillRect(wx - 44, wy + wh, ww + 88, 40);
  brickWall(g, wx, wy, ww, wh, 40, { gap: (r, i) => r === 0 && i === 2 });
  g.fillStyle = alpha('#000', 0.35); g.fillRect(wx, wy, 16, wh); g.fillRect(wx, wy, ww, 12);
  const gx = wx + 2 * 88 + 44, gy = wy + 20;
  // light beam (dims on "darker")
  const dark = ease.inOut(prog(t, 1.2, 1.9)), beamA = lerp(0.32, 0.2, dark);
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, gx, gy, 760, 1700, [alpha('#ffe2a0', beamA), alpha('#ffe2a0', 0)]);
  g.beginPath(); g.moveTo(gx - 30, gy); g.lineTo(gx + 30, gy); g.lineTo(900, 1720); g.lineTo(600, 1760); g.closePath(); g.fill(); g.restore();
  g.fillStyle = alpha('#ffe9b8', 0.9); g.fillRect(gx - 40, wy + 4, 80, 32);
  FX.dust(g, t, { seed: 6, count: 28, color: '#ffe8b8', area: [gx, gy, 500, 1300], size: 2.4, speed: 10, a: 0.55 * (1 - dark * 0.4) });
  // table + candle
  g.fillStyle = '#5a3a26'; rr(g, 120, 1440, 300, 30, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.fillRect(150, 1470, 22, 210); g.fillRect(368, 1470, 22, 210);
  candle(g, 270, 1440, 90, 1, t, 2);
  // Sam on a chair, gloomy, fanning himself as the air gets stuffy
  const stuffy = prog(t, 2.1, 2.6);
  g.fillStyle = '#4a3020'; rr(g, 600, 1100, 220, 320, 16); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  const fan = stuffy > 0 ? Math.sin(t * 16) : 0;
  drawBean(g, { x: 710, y: 1690, s: 2.3, char: SAM, front: true, pose: stuffy > 0 ? { ...BP.sitFront, eF: [44, -150], hF: [40 + fan * 14, -196], eB: [-22, -110], hB: [-16, -86] } : BP.sitFront, expr: 'worried', look: [-0.5, -0.4], blink: blinkAt(t, 2.0), t,
    prop: stuffy > 0 ? (g, hF) => { g.save(); g.translate(hF[0], hF[1]); g.rotate(-0.5 + fan * 0.3); g.fillStyle = '#f3e2bc'; rr(g, -8, -60, 46, 64, 6); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); g.restore(); } : null });
  // stale air: slow grey-green wavy lines rising
  if (stuffy > 0) { g.save(); g.strokeStyle = alpha('#b8c8a0', 0.4 * stuffy); g.lineWidth = 8; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const x0 = 520 + i * 110, y0 = 1100 - ((t * 80 + i * 90) % 400); g.beginPath(); for (let k = 0; k <= 12; k++) { const yy = y0 - k * 18, xx = x0 + Math.sin(k * 0.8 + t * 3 + i) * 16; k ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); } g.restore(); }
  g.restore();
  // darkness grade + vignette
  g.fillStyle = alpha('#0a0c14', lerp(0.18, 0.42, dark)); g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = radGrad(g, E.W * 0.45, E.H * 0.55, E.H * 0.25, E.H * 0.75, ['rgba(0,0,0,0)', 'rgba(0,0,0,.6)']); g.fillRect(0, 0, E.W, E.H);
} });

// ---------------------------------------------------------------- s18 "Critics called it a tax on light and air." — newspaper spins in
function sunIcon(g, x, y, r, t) { g.save(); g.translate(x, y); g.rotate(t * 1.5); g.fillStyle = '#ffb020'; for (let i = 0; i < 10; i++) { g.rotate(Math.PI / 5); g.beginPath(); g.moveTo(-r * 0.18, -r * 1.05); g.lineTo(0, -r * 1.5); g.lineTo(r * 0.18, -r * 1.05); g.fill(); } g.restore(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.12; g.stroke(); }
function windIcon(g, x, y, r, t) { g.save(); g.strokeStyle = '#4aa8e8'; g.lineWidth = r * 0.22; g.lineCap = 'round'; const s = Math.sin(t * 4) * r * 0.1;
  for (const [dy, len] of [[-r * 0.6, 1.4], [0, 1.8], [r * 0.6, 1.1]]) { g.beginPath(); g.moveTo(x - r * 1.1 + s, y + dy); g.lineTo(x - r * 1.1 + r * len + s, y + dy); g.arc(x - r * 1.1 + r * len + s, y + dy - r * 0.3, r * 0.3, Math.PI / 2, -Math.PI, true); g.stroke(); } g.restore(); }
registerShot('s18', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#3a2a3a', '#1e1622']); g.fillRect(0, 0, E.W, E.H);
  g.save(); g.globalAlpha = 0.25; sunburst(g, t, '#5a3a5a', '#3a2a3a', E.W / 2, E.H * 0.42, 16); g.restore();
  const k = ease.out(prog(t, 0, 0.45)), rot = lerp(Math.PI * 4, -0.04, k), sc = lerp(0.1, 1, k) * (1 + 0.06 * ease.inOut(prog(t, 0.45, info.dur)));
  if (k <= 0) return;
  g.save(); g.translate(E.W / 2, 860); g.rotate(rot); g.scale(sc, sc);
  const W = 880, H = 1180; g.fillStyle = alpha('#000', 0.4); g.fillRect(-W / 2 + 16, -H / 2 + 22, W, H);
  g.fillStyle = linGrad(g, 0, -H / 2, 0, H / 2, ['#f4eedd', '#e6dcc2']); g.fillRect(-W / 2, -H / 2, W, H); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(-W / 2, -H / 2, W, H);
  g.fillStyle = INK; g.font = '700 108px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE NEWS', 0, -H / 2 + 95);
  g.fillRect(-W / 2 + 40, -H / 2 + 160, W - 80, 6); g.fillRect(-W / 2 + 40, -H / 2 + 175, W - 80, 2);
  const hl = prog(t, 1.38, 1.55), ha = prog(t, 1.92, 2.1);
  if (hl > 0) { g.fillStyle = alpha('#ffd23f', 0.9 * hl); rr(g, -260, -205, 520 * hl, 150, 20); g.fill(); }
  if (ha > 0) { g.fillStyle = alpha('#9fd8ff', 0.9 * ha); rr(g, -330, -40, 660 * ha, 150, 20); g.fill(); }
  g.fillStyle = INK; g.font = '700 96px Fredoka'; g.fillText('A TAX ON', 0, -290); g.font = '700 150px Fredoka'; g.fillText('LIGHT', 0, -125); g.fillText('AND AIR!', 0, 38);
  // picture box + text columns
  g.fillStyle = '#d8ceb4'; g.fillRect(-W / 2 + 50, 160, 380, 330); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-W / 2 + 50, 160, 380, 330);
  brickWall(g, -W / 2 + 140, 200, 200, 250, 26, { mortar: '#6a5a50' }); g.strokeRect(-W / 2 + 140, 200, 200, 250);
  g.fillStyle = alpha(INK, 0.35); for (let i = 0; i < 11; i++) { g.fillRect(-W / 2 + 470, 170 + i * 30, 360 - (i % 4) * 30, 12); } for (let i = 0; i < 2; i++) g.fillRect(-W / 2 + 50, 520 + i * 30, W - 100 - i * 140, 12);
  g.restore();
  if (hl > 0) popAt(g, 880, 690, popK(t, 1.4, 0.3), (g) => sunIcon(g, 880, 690, 62, t));
  if (ha > 0) popAt(g, 950, 905, popK(t, 1.95, 0.3), (g) => windIcon(g, 950, 905, 58, t));
} });

// ---------------------------------------------------------------- s19 "Even Charles Dickens spoke out against it." — Dickens at a lectern
registerShot('s19', { draw(g, t, info) {
  const z = lerp(1.0, 1.1, ease.inOut(prog(t, 0, info.dur)));
  g.save(); g.translate(E.W / 2, 1200); g.scale(z, z); g.translate(-E.W / 2, -1200);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#6a3a2a', '#3a2018']); g.fillRect(-100, -100, E.W + 200, E.H + 200);
  g.fillStyle = alpha('#000', 0.12); for (let x = -100; x < E.W + 100; x += 120) g.fillRect(x, -100, 8, E.H + 200);
  g.fillStyle = radGrad(g, E.W / 2, 800, 50, 700, ['rgba(255,214,150,.45)', 'rgba(255,214,150,0)']); g.fillRect(0, 0, E.W, E.H);
  // curtains
  for (const sd of [-1, 1]) { const x0 = sd < 0 ? -100 : E.W - 140; g.fillStyle = linGrad(g, x0, 0, x0 + 240, 0, ['#8a1a24', '#c02a34', '#7a1620']); g.fillRect(x0, -100, 240, E.H + 200);
    g.strokeStyle = alpha('#000', 0.25); g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x0 + 30 + i * 55, -100); g.lineTo(x0 + 30 + i * 55, E.H + 100); g.stroke(); } }
  const speak = t > 0.9, gest = speak ? Math.sin(t * 7) : 0;
  drawBean(g, { x: 540, y: 1580, s: 3.4, char: DICKENS, front: true, pose: speak ? { ...BP.fingerUp, hF: [34, -200 + gest * 10] } : BP.stand, expr: 'determined', look: [0, 0.1], blink: blinkAt(t, 1.6), t });
  // lectern
  g.fillStyle = linGrad(g, 380, 0, 700, 0, ['#5a3420', '#7a4a2a', '#4a2a18']); g.beginPath(); g.moveTo(370, 1180); g.lineTo(710, 1180); g.lineTo(670, 1560); g.lineTo(410, 1560); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
  g.fillStyle = '#8a5a32'; g.beginPath(); g.moveTo(340, 1150); g.lineTo(740, 1150); g.lineTo(720, 1195); g.lineTo(360, 1195); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#f3e2bc'; g.save(); g.translate(540, 1150); g.rotate(-0.05); g.fillRect(-90, -16, 180, 14); g.restore();
  // audience heads
  const rn = rng(5); for (let i = 0; i < 9; i++) { const x = 40 + i * 125 + rn() * 30, y = 1800 + (i % 2) * 40, bob = Math.sin(t * 3 + i) * 6; g.fillStyle = '#1a1018'; g.beginPath(); g.arc(x, y + bob, 85, 0, 7); g.fill(); g.fillRect(x - 110, y + 60 + bob, 220, 200); }
  g.restore();
  popAt(g, E.W / 2, 260, popK(t, 0.5, 0.3), (g) => { card(g, E.W / 2 - 300, 205, 600, 110, { r: 55, fill: '#ffffff' }); outlinedText(g, 'CHARLES DICKENS', E.W / 2, 262, { size: 60, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
  // speech bubble: a window with a crossed-out "TAX"
  popAt(g, 830, 560, popK(t, 1.0, 0.3), (g) => {
    card(g, 690, 440, 290, 240, { r: 60, fill: '#ffffff' }); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(720, 650); g.lineTo(660, 740); g.lineTo(780, 668); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(720, 676); g.lineTo(660, 740); g.lineTo(780, 676); g.stroke();
    outlinedText(g, 'TAX', 835, 560, { size: 84, color: INK, sw: 0.01, shadow: false, stroke: '#fff' });
    const x = prog(t, 1.25, 1.45); if (x > 0) { g.strokeStyle = '#e8302a'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(735, 490); g.lineTo(lerp(735, 935, x), lerp(490, 630, x)); g.stroke(); if (x > 0.5) { const y2 = prog(x, 0.5, 1); g.beginPath(); g.moveTo(935, 490); g.lineTo(lerp(935, 735, y2), lerp(490, 630, y2)); g.stroke(); } }
  });
} });

// ---------------------------------------------------------------- s20 "After more than 150 years," — timeline fills, years count up
registerShot('s20', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#f6e8c8', '#e8cf9c']); g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.45, E.H * 0.2, E.H * 0.8, ['rgba(120,70,20,0)', 'rgba(120,70,20,.3)']); g.fillRect(0, 0, E.W, E.H);
  // falling calendar pages
  const rn = rng(12); for (let i = 0; i < 10; i++) { const x = rn() * E.W, sp = 200 + rn() * 200, y = ((rn() * E.H + t * sp) % (E.H + 200)) - 100, r = t * (rn() - 0.5) * 4; g.save(); g.translate(x, y); g.rotate(r); g.globalAlpha = 0.35; g.fillStyle = '#ffffff'; g.fillRect(-40, -50, 80, 100); g.fillStyle = '#c0281e'; g.fillRect(-40, -50, 80, 22); g.restore(); }
  const x0 = 130, x1 = 950, Y = 1000, f = ease.inOut(prog(t, 0.25, 2.3)), yrs = Math.round(155 * f);
  g.lineCap = 'round'; g.strokeStyle = alpha(INK, 0.25); g.lineWidth = 26; g.beginPath(); g.moveTo(x0, Y); g.lineTo(x1, Y); g.stroke();
  g.strokeStyle = '#c0281e'; g.lineWidth = 26; if (f > 0) { g.beginPath(); g.moveTo(x0, Y); g.lineTo(lerp(x0, x1, f), Y); g.stroke(); }
  const marks = [[x0, '1696', 0], [x0 + (101 / 155) * (x1 - x0), '1797', 101 / 155], [x1, '???', 1]];
  for (const [x, lab, at] of marks) { const on = f >= at - 0.001; g.fillStyle = on ? '#ffd23f' : '#ffffff'; g.beginPath(); g.arc(x, Y, 34, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
    outlinedText(g, lab, x, Y + 90, { size: 56, color: on ? INK : alpha(INK, 0.5), sw: 0.01, shadow: false, stroke: '#f6e8c8' }); }
  // a little house rides the tip of the line
  const hx = lerp(x0, x1, f); g.save(); g.translate(hx, Y - 70 + Math.abs(Math.sin(t * 9)) * -10);
  g.fillStyle = '#b8583c'; g.fillRect(-40, -40, 80, 60); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-40, -40, 80, 60); g.fillStyle = '#4a5468'; g.beginPath(); g.moveTo(-50, -40); g.lineTo(0, -80); g.lineTo(50, -40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#9a4a34'; g.fillRect(-26, -28, 20, 22); g.fillRect(6, -28, 20, 22); g.restore();
  popAt(g, E.W / 2, 560, popK(t, 0.1, 0.3), (g) => { outlinedText(g, String(yrs), E.W / 2, 520, { size: 260, color: '#ffd23f', sw: 30 }); outlinedText(g, 'YEARS', E.W / 2, 710, { size: 90, color: '#ffffff', sw: 18 }); });
  if (yrs >= 150) popAt(g, E.W / 2, 330, popK(t, 1.9, 0.3), (g) => { g.save(); g.translate(E.W / 2, 300); g.rotate(-0.05); card(g, -170, -50, 340, 100, { r: 50, fill: '#c0281e' }); outlinedText(g, '150+', 0, 2, { size: 64, color: '#ffffff', sw: 0.01, shadow: false, stroke: '#c0281e' }); g.restore(); });
} });

// ---------------------------------------------------------------- s21 "it was finally scrapped in 1851." — REPEALED, the bricks burst out, light floods in
const HERO_W = winRect(0, 1, 1);
registerShot('s21', { draw(g, t, info) {
  const burst = 1.12, b = prog(t, burst, burst + 0.6);
  const sh = shake(t, 0.05 * (1 - prog(t, burst, burst + 0.5)) * (t > burst ? 1 : 0) + 0.02 * (1 - prog(t, 0.12, 0.4)) * (t > 0.12 ? 1 : 0), 30, 2);
  const hx = (HERO_W.x0 + HERO_W.x1) / 2, hy = (HERO_W.y0 + HERO_W.y1) / 2;
  const c = cam3({ x: hx + sh[0], y: hy - 0.5 + sh[1], z: lerp(3.6, 3.9, ease.inOut(prog(t, 0, info.dur))) - 0.25 * ease.out(b), f: 1150, cy: E.H * 0.5 });
  georgianStreet(g, c, t + 20, { tod: 0.35, houses: [-1, 1], bricked: (h, f, col) => h === 0 && f === 1 && col === 1 ? (t < burst ? 1 : 0) : bricksHook(h, f, col), glow: (h, f, col) => h === 0 && f === 1 && col === 1 ? 0.9 * b * (1 - 0.4 * prog(t, burst + 0.6, info.dur)) : 0 });
  const [wx, wy, k] = P(c, hx, hy, GF - 0.1);
  if (t > burst) {
    FX.godRays(g, wx, wy - 80, { count: 12, angle: Math.PI / 2, spread: Math.PI * 2, len: 1500, color: '#ffe6a0', a: 0.28 * (1 - 0.5 * prog(t, burst + 0.4, info.dur)), t, width: 0.09 });
    g.fillStyle = alpha('#fff6d8', 0.75 * (1 - prog(t, burst, burst + 0.25))); g.fillRect(0, 0, E.W, E.H);
    const rn = rng(21); for (let i = 0; i < 16; i++) { const a = rn() * Math.PI * 2, v = 900 + rn() * 900, u = prog(t, burst, burst + 0.9); if (u >= 1) continue; const x = wx + Math.cos(a) * v * u, y = wy + Math.sin(a) * v * u + 1400 * u * u; brickIcon(g, x, y, 70 * (1 + u), a + u * 8 * (rn() - 0.5)); }
  }
  stamp(g, wx, wy, prog(t, 0.1, 0.3) * (1 - prog(t, burst - 0.08, burst)), 'REPEALED', '#d8302a', -0.2, 120);
  // calendar 1851 pops top-left
  popAt(g, 250, 330, popK(t, 0.72, 0.3), (g) => calendar(g, 250, 200, 300, '1851', 'YEAR', { band: '#2f6a3a' }));
  // Sam cheers from the bottom corner once the light floods in
  const up = ease.outBack(prog(t, burst + 0.1, burst + 0.45)); if (up > 0) bigBean(g, 840, lerp(E.H + 380, 1700, up), 230, { char: SAM, expr: 'happy', look: [-0.4, -0.6], t, pose: BP.cheer });
} });

// ---------------------------------------------------------------- s22 "Here's the twist." — PLOT TWIST
registerShot('s22', { draw(g, t, info) {
  g.save(); g.translate(E.W / 2, E.H * 0.45); g.rotate(t * 1.2); g.translate(-E.W / 2, -E.H * 0.45); sunburst(g, t, '#6a2a9a', '#8a3ac0', E.W / 2, E.H * 0.45, 20); g.restore();
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.45, 100, E.H * 0.7, ['rgba(0,0,0,0)', 'rgba(20,0,40,.55)']); g.fillRect(0, 0, E.W, E.H);
  for (const [word, y, t0, col] of [['PLOT', 640, 0.0, '#ffffff'], ['TWIST', 860, 0.35, '#ffd23f']]) { const k = ease.outBack(prog(t, t0, t0 + 0.35)); if (k <= 0) continue;
    g.save(); g.translate(E.W / 2, y); g.rotate(lerp(-Math.PI, 0, clamp(k)) * 0.6 + Math.sin(t * 6) * 0.03); g.scale(k, k); outlinedText(g, word, 0, 0, { size: 230, color: col, sw: 34 }); g.restore(); }
  const up = ease.outBack(prog(t, 0.25, 0.6)); if (up > 0) bigBean(g, E.W / 2, lerp(E.H + 400, 1620, up), 260, { char: SAM, expr: 'shocked', look: [0, -0.5], t });
} });

// ---------------------------------------------------------------- s23 "Not every bricked-up window was the tax." — TAX tags; two turn into "?"
registerShot('s23', { draw(g, t, info) {
  const c = cam3({ x: lerp(4.3, 4.8, ease.inOut(prog(t, 0, info.dur))), y: 5.6, z: -1.5, f: 1150, cy: E.H * 0.47 });
  georgianStreet(g, c, t + 30, { tod: 0.4, houses: [-1, 2], bricked: bricksHook, items: [] });
  const wins = [[0, 1, 1], [1, 1, -1], [1, 2, 1]];
  wins.forEach(([h, f, col], i) => { const w = winRect(h, f, col), [x, y] = P(c, (w.x0 + w.x1) / 2, (w.y0 + w.y1) / 2, GF - 0.1);
    const k = popK(t, 0.55 + i * 0.12, 0.3), q = i > 0 && t > 1.85;
    popAt(g, x, y, k, (g) => { g.save(); g.translate(x, y); g.rotate((i - 1) * 0.08); card(g, -105, -52, 210, 104, { r: 30, fill: q ? '#ffffff' : '#ffd23f' }); outlinedText(g, q ? '?' : 'TAX', 0, 2, { size: q ? 84 : 58, color: q ? '#e8302a' : INK, sw: 0.01, shadow: false, stroke: q ? '#fff' : '#ffd23f' }); g.restore(); });
    if (i > 0) { const s = prog(t, 1.65 + (i - 1) * 0.1, 1.85 + (i - 1) * 0.1); if (s > 0 && t < 1.95 + (i - 1) * 0.1) { g.save(); g.strokeStyle = '#e8302a'; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 120, y - 70); g.lineTo(lerp(x - 120, x + 120, s), lerp(y - 70, y + 70, s)); g.stroke(); g.restore(); } } });
  popAt(g, E.W / 2, 240, popK(t, 0.05, 0.3), (g) => { card(g, E.W / 2 - 250, 185, 500, 110, { r: 55, fill: '#ffffff' }); outlinedText(g, 'NOT ALWAYS!', E.W / 2, 242, { size: 66, color: '#e8302a', sw: 0.01, shadow: false, stroke: '#fff' }); });
} });

// ---------------------------------------------------------------- s24 "Some were built that way, just to make the house look even." — blueprint: blind window for symmetry
registerShot('s24', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1e4a8a', '#163a70']); g.fillRect(0, 0, E.W, E.H);
  g.strokeStyle = alpha('#ffffff', 0.08); g.lineWidth = 2; for (let x = 0; x < E.W; x += 54) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, E.H); g.stroke(); } for (let y = 0; y < E.H; y += 54) { g.beginPath(); g.moveTo(0, y); g.lineTo(E.W, y); g.stroke(); }
  const z = lerp(1, 1.06, ease.inOut(prog(t, 0, info.dur))); g.save(); g.translate(E.W / 2, 1000); g.scale(z, z); g.translate(-E.W / 2, -1000);
  const X0 = 110, X1 = 970, Y0 = 560, Y1 = 1330, build = ease.inOut(prog(t, 0.05, 1.0)), W = '#e8f2ff';
  g.strokeStyle = W; g.lineWidth = 6; g.lineJoin = 'round'; g.lineCap = 'round';
  // facade outline draws itself bottom-up
  const yb = lerp(Y1, Y0, build); g.beginPath(); g.moveTo(X0, Y1); g.lineTo(X0, yb); g.moveTo(X1, Y1); g.lineTo(X1, yb); g.moveTo(X0 - 40, Y1); g.lineTo(X1 + 40, Y1); g.stroke();
  if (build >= 1) { g.beginPath(); g.moveTo(X0 - 20, Y0); g.lineTo(X1 + 20, Y0); g.lineTo(X1 - 60, Y0 - 140); g.lineTo(X0 + 60, Y0 - 140); g.closePath(); g.stroke(); }
  // chimney stack on the right, its flue (dashed) runs down inside the wall behind the right-hand window column
  const cx = 890; if (build > 0.6) { g.strokeRect(cx - 40, Y0 - 260, 80, 120); g.save(); g.setLineDash([16, 12]); g.strokeStyle = alpha('#ffb0a0', 0.9 * prog(t, 1.1, 1.4)); g.lineWidth = 5; g.strokeRect(cx - 40, Y0, 80, Y1 - Y0 - 10); g.restore(); }
  // windows: 5 bays x 2 floors (+door in the middle); bay 4 on the top floor is "blind"
  const bays = [190, 345, 540, 735, 890], rows = [[640, 230], [960, 260]];
  rows.forEach(([wy, wh], r) => bays.forEach((bx, i) => { if (r === 1 && i === 2) return; const top = wy, bot = wy + wh; if (yb > bot) return;
    const blind = r === 0 && i === 4, bw = 100;
    g.strokeStyle = W; g.lineWidth = 5; g.strokeRect(bx - bw / 2, top, bw, wh);
    if (blind) { const fill = prog(t, 1.2, 1.6); g.save(); g.beginPath(); g.rect(bx - bw / 2, top, bw, wh * fill); g.clip(); g.strokeStyle = alpha('#ffb0a0', 0.9); g.lineWidth = 3; for (let yy = top; yy < bot; yy += 18) { g.beginPath(); g.moveTo(bx - bw / 2, yy); g.lineTo(bx + bw / 2, yy); g.stroke(); const o = ((yy - top) / 18) % 2 ? 0 : 25; for (let xx = bx - bw / 2 + o; xx < bx + bw / 2; xx += 50) { g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx, yy + 18); g.stroke(); } } g.restore(); }
    else { g.lineWidth = 2.5; g.beginPath(); g.moveTo(bx, top); g.lineTo(bx, bot); for (let k = 1; k < 3; k++) { g.moveTo(bx - bw / 2, top + wh * k / 3); g.lineTo(bx + bw / 2, top + wh * k / 3); } g.stroke(); }
  }));
  if (yb <= 1000) { g.lineWidth = 5; g.strokeRect(540 - 70, 1060, 140, 270); g.beginPath(); g.arc(540, 1060, 70, Math.PI, 0); g.stroke(); }
  // mirror line + matching arrows
  const m = prog(t, 1.0, 1.4); if (m > 0) { g.save(); g.setLineDash([26, 18]); g.strokeStyle = '#ffd23f'; g.lineWidth = 7; g.beginPath(); g.moveTo(540, Y0 - 200); g.lineTo(540, lerp(Y0 - 200, Y1 + 80, m)); g.stroke(); g.restore(); }
  const ar = prog(t, 1.6, 1.9); if (ar > 0) { g.strokeStyle = '#ffd23f'; g.lineWidth = 7; g.beginPath(); g.moveTo(190, 610); g.quadraticCurveTo(540, 470, lerp(190, 890, ar), 610); g.stroke(); }
  g.restore();
  popAt(g, 690, 375, popK(t, 1.55, 0.3), (g) => { card(g, 545, 330, 290, 90, { r: 45, fill: '#ffb0a0' }); outlinedText(g, 'BLIND WINDOW', 690, 376, { size: 42, color: INK, sw: 0.01, shadow: false, stroke: '#ffb0a0' }); });
  popAt(g, E.W / 2, 250, popK(t, 0.1, 0.3), (g) => { card(g, E.W / 2 - 270, 195, 540, 110, { r: 55, fill: '#ffffff' }); outlinedText(g, 'BUILT THAT WAY', E.W / 2, 252, { size: 58, color: '#1e4a8a', sw: 0.01, shadow: false, stroke: '#fff' }); });
  if (t > 2.2) popAt(g, E.W / 2, 1560, popK(t, 2.2, 0.3), (g) => { g.save(); g.translate(E.W / 2, 1560); g.rotate(-0.05); card(g, -230, -60, 460, 120, { r: 40, fill: '#3aa860' }); outlinedText(g, 'LOOKS EVEN', 0, 2, { size: 64, color: '#ffffff', sw: 0.01, shadow: false, stroke: '#3aa860' }); g.restore(); });
} });
