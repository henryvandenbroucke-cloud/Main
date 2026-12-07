// s25–s32: "daylight robbery" bandit steals the sun, the rumour, NO PROOF, "so be honest", light vs money balance,
// YES / NO comment card, map of Britain with "?" pins, and a pull-back that loops into the hook.
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { walkPose } from '/engine/rig2d.js';
import { drawBean, bigBean, BP, blinkAt, INK } from '../lib/bean.js';
import { cam3 } from '../lib/p3.js';
import { georgianStreet } from '../sets/georgian.js';
import { outlinedText, popK, popAt, card, focusLines, sunburst } from '../lib/ui.js';
import { coin, stamp } from '../lib/wt.js';
import { sea, drawGB, proj, pin } from '../lib/map.js';
import { bricksHook, hookPeople } from './01_hook.js';
import { brickWall } from './04_story.js';
import { SAM, BANDIT, TOWNS } from '../cast.js';

// ---------------------------------------------------------------- s25 "And 'daylight robbery'?" — a bandit bags the sun
let o_win = '#9fd0ff';
function roofs(g, y, dusk = 0) {
  o_win = dusk > 0.5 ? '#ffcf7a' : '#9fd0ff';
  g.fillStyle = '#3a3048'; for (let i = 0; i < 6; i++) { const x = -60 + i * 220; g.fillRect(x + 40, y - 120, 60, 130); g.fillStyle = '#8a4a34'; g.fillRect(x + 40, y - 120, 60, 22); g.fillStyle = '#3a3048'; }
  g.fillStyle = '#4a5468'; g.beginPath(); g.moveTo(-50, y + 120); g.lineTo(-50, y); g.lineTo(E.W + 50, y); g.lineTo(E.W + 50, y + 120); g.closePath(); g.fill();
  brickWall(g, -50, y + 100, E.W + 200, E.H - y, 40);
  g.fillStyle = '#efe3cc'; g.fillRect(-50, y + 100, E.W + 100, 26);
  for (const wx of [90, 400, 710, 1020]) { g.fillStyle = '#efe3cc'; g.fillRect(wx - 95, y + 200, 190, 330); g.fillStyle = o_win; g.fillRect(wx - 80, y + 215, 160, 300); g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.beginPath(); g.moveTo(wx, y + 215); g.lineTo(wx, y + 515); g.moveTo(wx - 80, y + 365); g.lineTo(wx + 80, y + 365); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-50, y); g.lineTo(E.W + 50, y); g.stroke();
}
function sack(g, x, y, s, glowA, t) {
  if (glowA > 0) glow(g, x, y - 20 * s, 160 * s, '#ffe27a', 0.5 * glowA);
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#c8a878'; g.beginPath(); g.moveTo(-30, -70); g.quadraticCurveTo(-90, -20, -70, 40); g.quadraticCurveTo(0, 80, 70, 40); g.quadraticCurveTo(90, -20, 30, -70); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#a88858'; g.fillRect(-34, -86, 68, 18); g.strokeRect(-34, -86, 68, 18);
  if (glowA > 0) { g.fillStyle = alpha('#ffd23f', glowA); g.beginPath(); g.ellipse(0, -66, 26, 8, 0, 0, 7); g.fill(); }
  g.restore();
}
registerShot('s25', { draw(g, t, info) {
  const taken = ease.inOut(prog(t, 0.35, 0.75)), dusk = ease.inOut(prog(t, 0.55, 1.3));
  g.fillStyle = linGrad(g, 0, 0, 0, 1300, [lerp(0, 1, 0) ? '#000' : (dusk < 0.5 ? '#5ca0e8' : '#2a3068'), dusk < 0.5 ? '#bfe2ff' : '#7a5a98']); g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = alpha('#141838', 0.6 * dusk); g.fillRect(0, 0, E.W, E.H);
  if (dusk > 0.3) FX.stars(g, t, { seed: 4, count: 60, area: [0, 0, E.W, 900], color: alpha('#ffffff', dusk) });
  // bandit tiptoes in from the right along the roof, bags the sun, tiptoes off to the left
  const roofY = 1260, xb = t < 0.35 ? lerp(1250, 760, ease.out(prog(t, 0, 0.35))) : t < 0.75 ? 760 : lerp(760, -260, ease.in(prog(t, 0.75, 1.4)));
  const facing = t < 0.75 ? -1 : -1, walking = t < 0.35 || t > 0.75;
  const sx = xb - 150, sy = roofY - 390;
  const sun = { x: lerp(700, sx, taken), y: lerp(470, sy - 60, taken), r: lerp(130, 20, taken) };
  if (taken < 1) { glow(g, sun.x, sun.y, sun.r * 3.5, '#fff2b0', 0.6 * (1 - taken * 0.6)); g.save(); g.translate(sun.x, sun.y); g.rotate(t * 0.8); g.fillStyle = '#ffb020'; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(-sun.r * 0.15, -sun.r * 1.05); g.lineTo(0, -sun.r * 1.35); g.lineTo(sun.r * 0.15, -sun.r * 1.05); g.fill(); } g.restore();
    g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(sun.x, sun.y, sun.r, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(3, sun.r * 0.06); g.stroke(); }
  roofs(g, roofY, dusk); g.fillStyle = alpha('#141838', 0.45 * dusk); g.fillRect(0, roofY, E.W, E.H);
  drawBean(g, { x: xb, y: roofY, s: 2.0, char: BANDIT, facing, pose: walking ? walkPose(t * 9) : { ...BP.stand, eF: [30, -150], hF: [60, -170], eB: [10, -140], hB: [40, -160] }, expr: taken > 0.5 ? 'smirk' : 'suspicious', look: [-0.6, -0.4], t });
  sack(g, sx, sy + 40 + (walking ? Math.sin(t * 18) * 8 : 0), 1.2, taken, t);
  popAt(g, E.W / 2, 280, popK(t, 0.3, 0.3), (g) => { g.save(); g.translate(E.W / 2, 280); g.rotate(-0.04); card(g, -330, -62, 660, 124, { r: 40, fill: '#ffd23f' }); outlinedText(g, 'DAYLIGHT ROBBERY?', 0, 2, { size: 62, color: INK, sw: 0.01, shadow: false, stroke: '#ffd23f' }); g.restore(); });
} });

// ---------------------------------------------------------------- s26 / s27 the rumour: "DAYLIGHT ROBBERY" -> "WINDOW TAX" ... NO PROOF
function rumour(g, t, o) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#ffe0b0', '#f2a870']); g.fillRect(0, 0, E.W, E.H);
  g.save(); g.globalAlpha = 0.25; sunburst(g, t, '#ffd08a', '#f2b070', E.W / 2, 560, 18); g.restore();
  popAt(g, E.W / 2, 300, o.k1, (g) => { card(g, E.W / 2 - 330, 240, 660, 120, { r: 60, fill: '#ffffff' }); outlinedText(g, 'DAYLIGHT ROBBERY', E.W / 2, 302, { size: 64, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
  if (o.arrow > 0) { const y1 = lerp(390, 560, ease.out(o.arrow)); g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(E.W / 2, 390); g.lineTo(E.W / 2, y1); g.stroke();
    if (o.arrow >= 1) { g.beginPath(); g.moveTo(E.W / 2 - 40, 530); g.lineTo(E.W / 2, 575); g.lineTo(E.W / 2 + 40, 530); g.stroke(); }
    if (!o.noNote) outlinedText(g, 'comes from?', E.W / 2 + 200, 480, { size: 44, color: '#ffffff', sw: 10, a: clamp(o.arrow * 2) }); }
  popAt(g, E.W / 2, 670, o.k2, (g) => { card(g, E.W / 2 - 250, 610, 500, 120, { r: 60, fill: '#ffd23f' }); outlinedText(g, 'WINDOW TAX', E.W / 2, 672, { size: 66, color: INK, sw: 0.01, shadow: false, stroke: '#ffd23f' }); });
  // gossiping townsfolk with whisper bubbles
  const folk = [[200, TOWNS[0]], [540, TOWNS[2]], [880, TOWNS[3]]];
  folk.forEach(([x, ch], i) => { const up = ease.outBack(prog(t, o.t0 + i * 0.08, o.t0 + i * 0.08 + 0.35)); if (up <= 0) return;
    bigBean(g, x, lerp(E.H + 300, 1560, up), 150, { char: ch, expr: o.expr(i), look: [i === 0 ? 0.6 : i === 2 ? -0.6 : 0, -0.1], t: t + i, blink: blinkAt(t + i * 0.7, 1.3) });
    const bk = o.bubble(i); if (bk > 0) popAt(g, x + (i === 2 ? -60 : 60), 1180, bk, (g) => { const bx = x + (i === 2 ? -60 : 60); card(g, bx - 95, 1130, 190, 95, { r: 47, fill: '#ffffff' }); outlinedText(g, o.word(i), bx, 1178, { size: 44, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
  });
}
registerShot('s26', { draw(g, t, info) {
  const z = 1 + 0.04 * ease.inOut(prog(t, 0, info.dur)); g.save(); g.translate(E.W / 2, 900); g.scale(z, z); g.translate(-E.W / 2, -900);
  rumour(g, t, { t0: 0, k1: popK(t, 0.1, 0.3), arrow: prog(t, 0.85, 1.2), k2: popK(t, 1.3, 0.3), expr: (i) => i === 1 ? 'smirk' : 'smile', bubble: (i) => popK(t, 0.35 + i * 0.25, 0.25), word: () => 'PSST!' });
  g.restore();
} });
registerShot('s27', { draw(g, t, info) {
  const sh = shake(t, 12 * (1 - prog(t, 0.45, 0.8)) * (t > 0.45 ? 1 : 0), 34, 2);
  const z = 1.04 + 0.04 * ease.inOut(prog(t, 0, info.dur)); g.save(); g.translate(E.W / 2 + sh[0], 900 + sh[1]); g.scale(z, z); g.translate(-E.W / 2, -900);
  rumour(g, t, { t0: -9, noNote: true, k1: 1, arrow: 1, k2: 1, expr: (i) => t > 0.5 ? 'surprised' : (i === 1 ? 'smirk' : 'smile'), bubble: (i) => t > 0.6 ? popK(t, 0.65 + i * 0.08, 0.25) : 0, word: () => '?!' });
  stamp(g, E.W / 2, 480, prog(t, 0.3, 0.48), 'NO PROOF', '#d8302a', -0.14, 130);
  g.restore();
} });

// ---------------------------------------------------------------- s28 "So be honest." — Sam punches in close
registerShot('s28', { draw(g, t, info) {
  sunburst(g, t, '#ff9a3a', '#ffb050', E.W / 2, E.H * 0.42, 18);
  focusLines(g, E.W / 2, E.H * 0.45, 0.5 * (1 - prog(t, 0.2, 0.7)), 5, 600);
  const R = lerp(250, 340, ease.outBack(prog(t, 0, 0.25)));
  bigBean(g, E.W / 2, 1120, R, { char: SAM, expr: 'smirk', look: [0, 0], blink: false, t, pose: { ...BP.stand, eF: [36, -130], hF: [60, -150], eB: [-30, -110], hB: [-10, -96] } });
} });

// ---------------------------------------------------------------- s29 "Would you brick up a window to save money?" — light vs money on a balance
function winIcon(g, x, y, s, br) {
  g.save(); g.translate(x, y); g.fillStyle = '#efe3cc'; g.fillRect(-70 * s, -100 * s, 140 * s, 200 * s); g.strokeStyle = INK; g.lineWidth = 6; g.strokeRect(-70 * s, -100 * s, 140 * s, 200 * s);
  g.fillStyle = linGrad(g, 0, -88 * s, 0, 88 * s, ['#9fd0ff', '#ffe0a8']); g.fillRect(-58 * s, -88 * s, 116 * s, 176 * s);
  g.strokeStyle = '#ffffff'; g.lineWidth = 7 * s; g.beginPath(); g.moveTo(0, -88 * s); g.lineTo(0, 88 * s); g.moveTo(-58 * s, 0); g.lineTo(58 * s, 0); g.stroke();
  if (br > 0) brickWall(g, -58 * s, 88 * s - 176 * s * br, 116 * s, 176 * s * br, 22 * s);
  g.restore();
}
registerShot('s29', { draw(g, t, info) {
  g.fillStyle = radGrad(g, E.W / 2, 800, 100, 1300, ['#fff0c8', '#f0b070']); g.fillRect(0, 0, E.W, E.H);
  const brickIn = ease.out(prog(t, 0.4, 0.75)), cash = prog(t, 1.25, 1.75);
  const tilt = lerp(0, -0.06, brickIn) + lerp(0, 0.2, ease.outBack(cash)) + Math.sin(t * 5) * 0.01;
  const px = E.W / 2, py = 700, arm = 340;
  // post + base
  g.fillStyle = '#8a5a2a'; g.fillRect(px - 18, py, 36, 820); g.strokeStyle = INK; g.lineWidth = 7; g.strokeRect(px - 18, py, 36, 820);
  rr(g, px - 200, 1500, 400, 60, 20); g.fillStyle = '#6a4220'; g.fill(); g.stroke();
  g.save(); g.translate(px, py); g.rotate(tilt); rr(g, -arm - 20, -16, arm * 2 + 40, 32, 16); g.fillStyle = '#c08a40'; g.fill(); g.stroke(); g.restore();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(px, py, 30, 0, 7); g.fill(); g.stroke();
  for (const sd of [-1, 1]) { const ex = px + Math.cos(tilt) * arm * sd, ey = py + Math.sin(tilt) * arm * sd, panY = ey + 330;
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - 120, panY); g.moveTo(ex, ey); g.lineTo(ex + 120, panY); g.stroke();
    g.fillStyle = '#c08a40'; g.beginPath(); g.ellipse(ex, panY, 150, 34, 0, 0, Math.PI); g.fill(); g.lineWidth = 6; g.stroke(); g.beginPath(); g.moveTo(ex - 150, panY); g.lineTo(ex + 150, panY); g.stroke();
    if (sd < 0) { winIcon(g, ex, panY - 110, 1, brickIn); outlinedText(g, 'LIGHT', ex, panY + 110, { size: 64, color: '#ffffff', sw: 14 }); }
    else { const n = Math.floor(cash * 9); for (let i = 0; i < n; i++) coin(g, ex - 80 + (i % 3) * 80, panY - 28 - Math.floor(i / 3) * 34, 40, 0); const u = prog(t, 1.25, 1.75); if (u < 1 && u > 0) coin(g, ex + 30, lerp(panY - 600, panY - 60, (u * 9) % 1), 40, t * 10);
      outlinedText(g, 'MONEY', ex, panY + 110, { size: 64, color: '#ffd23f', sw: 14 }); }
  }
  if (brickIn > 0 && brickIn < 1) { /* brick thunk dust */ g.fillStyle = alpha('#e8d8c0', 0.5 * (1 - brickIn)); g.beginPath(); g.arc(px - arm, py + 200, 120 * brickIn, 0, 7); g.fill(); }
  popAt(g, E.W / 2, 260, popK(t, 0.05, 0.3), (g) => { outlinedText(g, 'WOULD YOU?', E.W / 2, 260, { size: 110, color: '#ffffff', sw: 20 }); });
} });

// ---------------------------------------------------------------- s30 "Comment yes or no." — YES / NO buttons get tapped
registerShot('s30', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#2a2a4a', '#4a3a6a']); g.fillRect(0, 0, E.W, E.H);
  const rn = rng(3); for (let i = 0; i < 9; i++) { const x = rn() * E.W, y = ((rn() * E.H - t * 120 * (0.5 + rn())) % E.H + E.H) % E.H; g.globalAlpha = 0.18; card(g, x - 70, y - 40, 140, 80, { r: 40, fill: '#ffffff', lw: 4, shadowY: 0 }); g.globalAlpha = 1; }
  const k = popK(t, 0.0, 0.3);
  popAt(g, E.W / 2, 800, k, (g) => {
    card(g, 90, 520, 900, 580, { r: 50, fill: '#ffffff' });
    g.fillStyle = '#ff7a2a'; g.beginPath(); g.arc(190, 620, 50, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    g.fillStyle = '#d0d4dc'; rr(g, 270, 590, 520, 26, 13); g.fill(); rr(g, 270, 632, 340, 22, 11); g.fill();
    outlinedText(g, 'Add a comment...', 140, 735, { size: 46, color: '#8a8fa0', sw: 0.01, shadow: false, stroke: '#fff', align: 'left' });
    g.fillStyle = '#e6e8ee'; g.fillRect(140, 775, 800, 4);
    for (const [x, lab, col, t0] of [[320, 'YES', '#3aa860', 0.35], [760, 'NO', '#e8302a', 1.0]]) { const kb = popK(t, t0, 0.3); if (kb <= 0) continue; const press = 1 - 0.08 * Math.sin(clamp(prog(t, t0 + 0.3, t0 + 0.5)) * Math.PI);
      popAt(g, x, 940, kb * press, (g) => { card(g, x - 170, 870, 340, 140, { r: 70, fill: col }); outlinedText(g, lab, x, 942, { size: 84, color: '#ffffff', sw: 0.01, shadow: false, stroke: col }); });
      const r = prog(t, t0 + 0.3, t0 + 0.7); if (r > 0 && r < 1) { g.strokeStyle = alpha('#ffffff', 0.9 * (1 - r)); g.lineWidth = 8; g.beginPath(); g.arc(x + 60, 960, 30 + r * 110, 0, 7); g.stroke(); } }
  });
  // a tapping finger moves from YES to NO
  const hx = t < 0.9 ? 380 : lerp(380, 820, ease.inOut(prog(t, 0.9, 1.2))), tap = Math.max(Math.sin(clamp(prog(t, 0.6, 0.85)) * Math.PI), Math.sin(clamp(prog(t, 1.25, 1.5)) * Math.PI));
  if (t > 0.45) { g.save(); g.translate(hx, 990 + 40 * (1 - tap)); g.fillStyle = '#ffd8b8'; g.strokeStyle = INK; g.lineWidth = 6; rr(g, -22, 0, 44, 120, 22); g.fill(); g.stroke(); rr(g, -50, 90, 130, 150, 50); g.fill(); g.stroke(); g.restore(); }
  popAt(g, E.W / 2, 330, popK(t, 0.1, 0.3), (g) => outlinedText(g, 'COMMENT!', E.W / 2, 330, { size: 120, color: '#ffd23f', sw: 22 }));
} });

// ---------------------------------------------------------------- s31 "And if there's one on your street..." — "?" pins rain onto the map
const TOWNS_LL = [[-0.13, 51.5], [-2.36, 51.38], [-1.08, 53.96], [-3.19, 55.95], [-3.18, 51.48], [-2.24, 53.48], [1.3, 52.63], [-4.14, 50.37], [-1.6, 54.97], [-4.25, 55.86], [-0.54, 53.23], [-2.59, 51.45], [-2.1, 57.15], [-4.22, 57.48], [-1.47, 52.92], [-3.0, 53.4], [0.12, 52.2], [-2.72, 52.37]];
registerShot('s31', { draw(g, t, info) {
  sea(g, t);
  const z = lerp(1.18, 1.0, ease.out(prog(t, 0, info.dur))), cx = 540, cy = 1010, S = 150;
  g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy);
  drawGB(g, cx, cy, S);
  const order = TOWNS_LL.map((p, i) => [p, i]).sort((a, b) => ((a[1] * 7) % 18) - ((b[1] * 7) % 18));
  order.forEach(([[lo, la], i], j) => { const [x, y] = proj(lo, la, cx, cy, S); pin(g, x, y, prog(t, 0.15 + j * 0.085, 0.55 + j * 0.085), 46, i % 3 === 0 ? '#e8302a' : i % 3 === 1 ? '#ff9a2a' : '#7a4ad8', '?'); });
  g.restore();
  popAt(g, E.W / 2, 220, popK(t, 0.05, 0.3), (g) => { card(g, E.W / 2 - 280, 165, 560, 115, { r: 57, fill: '#ffffff' }); outlinedText(g, 'SPOTTED ONE?', E.W / 2, 224, { size: 66, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
} });

// ---------------------------------------------------------------- s32 "...tell me where." — pull back down the street into the hook's opening frame (loop)
registerShot('s32', { draw(g, t, info) {
  const u = ease.out(prog(t, 0, info.dur));
  const c = cam3({ x: lerp(0.45, 0.6, u), y: lerp(2.8, 2.0, u), z: lerp(-9.5, -16, u), f: 1150, cy: E.H * 0.62 });
  georgianStreet(g, c, t - info.dur, { bricked: bricksHook, tod: 0.35, items: hookPeople(c, t - info.dur) });
} });
