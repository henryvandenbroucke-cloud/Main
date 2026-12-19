// Street shots: s04 no bins anywhere, s05 tourists stuck with trash, s07 magnifier "where did they go?",
// s19 puzzled Sam, s20 Ken carries his trash home, s24 sad Sam + rain cloud, s25 vending-machine recycling box,
// s26 "be honest", s27 trash tower from morning to night, s30 pull-back into the opening frame (loop).
import { E, registerShot, ease, prog, lerp, clamp, shake, blurLayer, alpha, shade, rr, linGrad, radGrad, glow, rng, FONTS } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { walkPose } from '/engine/rig2d.js';
import { drawBean, bigBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { cam3, P, beanS } from '../lib/p3.js';
import { tokyoStreet, vending, recycleBox, bottle, JP } from '../sets/street.js';
import { outlinedText, popK, popAt, card, qmark, focusLines, sunburst } from '../lib/ui.js';
import { binIcon, magnifier, trashItem } from '../lib/ui2.js';
import { SAM, KEN, TOURISTS } from '../cast.js';
import { SAMZ, holdBottle, BP_SHOW, hookCam, samSearch } from './01_hook.js';

const person = (c, X, Z, o, Y = 0) => ({ z: Z, draw: (g) => { const [x, y] = P(c, X, Y, Z); drawBean(g, { x, y, s: beanS(c, Z), ...o }); } });
const holdItem = (kind, sz = 44, rot = 0.1) => (g, h) => trashItem(g, h[0] + 4, h[1] - sz * 0.3, sz, kind, rot);

// thought bubble (screen space): small dots from (fx, fy) up to a cloud centred at (x, y)
function thought(g, x, y, w, h, fx, fy, inner) {
  g.lineJoin = 'round';
  for (const [u, r] of [[0.25, 10], [0.55, 16]]) { g.beginPath(); g.arc(lerp(fx, x, u), lerp(fy, y + h * 0.4, u), r, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  g.beginPath(); const n = 9;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, px = x + Math.cos(a) * w * 0.5, py = y + Math.sin(a) * h * 0.5, a2 = ((i + 0.5) / n) * Math.PI * 2;
    if (i === 0) g.moveTo(px, py); else g.quadraticCurveTo(x + Math.cos(a2 - Math.PI / n) * w * 0.66, y + Math.sin(a2 - Math.PI / n) * h * 0.66, px, py); }
  g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  if (inner) inner(g);
}
function house(g, x, y, s) {
  g.lineJoin = 'round'; g.lineWidth = s * 0.06; g.strokeStyle = INK;
  rr(g, x - s * 0.36, y - s * 0.55, s * 0.72, s * 0.55, s * 0.04); g.fillStyle = '#fff3d6'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - s * 0.5, y - s * 0.5); g.lineTo(x, y - s * 0.95); g.lineTo(x + s * 0.5, y - s * 0.5); g.closePath(); g.fillStyle = '#ef4b4b'; g.fill(); g.stroke();
  rr(g, x - s * 0.1, y - s * 0.3, s * 0.2, s * 0.3, s * 0.03); g.fillStyle = '#8a5a3a'; g.fill(); g.stroke();
  rr(g, x + s * 0.14, y - s * 0.42, s * 0.14, s * 0.14, s * 0.02); g.fillStyle = '#ffd98a'; g.fill(); g.stroke();
}
// small knotted plastic bag with trash inside (local units, hand at h)
function trashBag(g, h, sz = 42) {
  const x = h[0] + 2, y = h[1] + sz * 0.55; g.lineJoin = 'round'; g.lineWidth = Math.max(1.5, sz * 0.06); g.strokeStyle = INK;
  g.beginPath(); g.moveTo(x - sz * 0.12, h[1] + 2); g.lineTo(x - sz * 0.32, y - sz * 0.2); g.quadraticCurveTo(x - sz * 0.5, y + sz * 0.5, x, y + sz * 0.5); g.quadraticCurveTo(x + sz * 0.5, y + sz * 0.5, x + sz * 0.32, y - sz * 0.2); g.lineTo(x + sz * 0.12, h[1] + 2); g.closePath();
  g.fillStyle = 'rgba(245,248,255,.9)'; g.fill(); g.stroke();
  g.save(); g.globalAlpha *= 0.55; trashItem(g, x - sz * 0.1, y + sz * 0.12, sz * 0.5, 'can', -0.3); trashItem(g, x + sz * 0.14, y + sz * 0.18, sz * 0.45, 'wrapper', 0.4); g.restore();
  g.beginPath(); g.ellipse(x, h[1] + 2, sz * 0.14, sz * 0.08, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.stroke();
}

// ---------------------------------------------------------------- s04 "...and it has almost no public bins"
const GHOSTS = [[-2.95, 7.5], [2.95, 8], [-2.95, 11.5], [2.95, 12], [-2.95, 16], [2.95, 17], [-2.95, 22], [2.95, 23]];
function ghostBin(g, x, y, k, t, stamp) {
  const w = 0.55 * k, h = 0.85 * k; g.save(); g.lineJoin = 'round';
  glow(g, x, y - h * 0.5, h, '#bfe6ff', 0.18);
  g.setLineDash([k * 0.08, k * 0.06]); g.lineDashOffset = -t * k * 0.3; g.lineWidth = Math.max(2, k * 0.035); g.strokeStyle = alpha('#ffffff', 0.9);
  g.beginPath(); g.moveTo(x - w / 2, y - h * 0.85); g.lineTo(x + w / 2, y - h * 0.85); g.lineTo(x + w * 0.4, y); g.lineTo(x - w * 0.4, y); g.closePath(); g.fillStyle = alpha('#ffffff', 0.12); g.fill(); g.stroke();
  rr(g, x - w * 0.6, y - h, w * 1.2, h * 0.15, k * 0.03); g.stroke(); g.setLineDash([]);
  if (stamp > 0) { const s = k * 0.42 * (1 + 1.2 * (1 - stamp)); g.save(); g.globalAlpha *= clamp(stamp * 2); g.translate(x, y - h * 0.5); g.rotate(-0.12); g.lineCap = 'round';
    for (const [lw, col] of [[s * 0.42, INK], [s * 0.26, '#ff3b3b']]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); g.moveTo(-s, -s); g.lineTo(s, s); g.moveTo(s, -s); g.lineTo(-s, s); g.stroke(); }
    g.restore(); }
  g.restore();
}
registerShot('s04', { draw(g, t, info) {
  const p = t / info.dur, SX = lerp(-1.5, 1.4, p), ph = t * 6.6;
  const c = cam3({ x: SX - 0.12 + 0.1 * Math.sin(t * 1.5), y: 1.05, z: 1.5, f: 1100, cy: E.H * 0.52 });
  const ghosts = GHOSTS.map(([X, Z], i) => ({ z: Z, draw: (g) => { const [x, y, k] = P(c, X, 0.12, Z); if (x < -300 || x > E.W + 300) return; const t0 = 0.89 + i * 0.11; ghostBin(g, x, y, k, t, ease.outBack(prog(t, t0, t0 + 0.2))); } }));
  const look = t < 0.9 ? [-0.6, 0] : t < 1.6 ? [0.7, 0] : [0, 0];
  tokyoStreet(g, c, t + 6, { items: [...ghosts, person(c, SX, 4.6, { char: SAM, facing: 1, pose: walkPose(ph), expr: t < 1.6 ? 'suspicious' : 'worried', look, t, prop: holdBottle(40, 0.2) })] });
  // clean-floor glints
  const rn = rng(44);
  for (let i = 0; i < 14; i++) { const X = -3.5 + rn() * 7, Z = 3 + rn() * 12, ph2 = rn() * 6, a = Math.max(0, Math.sin(t * 4 + ph2)); const [x, y, k] = P(c, X, 0.13, Z); if (a > 0.2) FX.sparkle(g, x, y, k * 0.12 * a + 6, '#ffffff', a * 0.8); }
  popAt(g, 540, 225, popK(t, 1.79, 0.3), (g) => { card(g, 540 - 280, 170, 560, 110, { r: 55 }); outlinedText(g, 'BINS FOUND:', 500, 228, { size: 56, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); outlinedText(g, '0', 742, 228, { size: 76, color: '#ff3b3b', sw: 12 }); });
} });

// ---------------------------------------------------------------- s05 tourists holding trash + SURVEY clipboard
function clipboard(g, x, y, w, h, t) {
  g.save(); g.translate(x, y); g.rotate(-0.05); g.lineJoin = 'round';
  rr(g, -w / 2 + 8, -h / 2 + 14, w, h, 26); g.fillStyle = alpha(INK, 0.3); g.fill();
  rr(g, -w / 2, -h / 2, w, h, 26); g.fillStyle = '#c98a4e'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  rr(g, -w / 2 + 26, -h / 2 + 46, w - 52, h - 70, 10); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.stroke();
  rr(g, -90, -h / 2 - 22, 180, 62, 16); g.fillStyle = '#c9cdd8'; g.fill(); g.stroke();
  outlinedText(g, 'SURVEY', 0, -h / 2 + 100, { size: 54, color: INK, sw: 0.01, shadow: false, stroke: '#fff' });
  const rows = ['TRASH BINS', '', ''];
  rows.forEach((lab, i) => { const ry = -h / 2 + 175 + i * 72; rr(g, -w / 2 + 60, ry - 24, 48, 48, 8); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    if (lab) outlinedText(g, lab, -w / 2 + 130, ry + 2, { size: 40, color: INK, sw: 0.01, align: 'left', shadow: false, stroke: '#fff' });
    else { g.lineWidth = 8; g.strokeStyle = '#d6d9e2'; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w / 2 + 130, ry); g.lineTo(w / 2 - 80 - i * 40, ry); g.stroke(); } });
  const ck = ease.out(prog(t, 1.5, 1.72));
  if (ck > 0) { const bx = -w / 2 + 84, by = -h / 2 + 175; g.lineCap = 'round'; g.lineWidth = 14; g.strokeStyle = '#e8343a'; g.beginPath(); g.moveTo(bx - 22, by); g.lineTo(bx - 4, by + 20); if (ck > 0.4) { const u = (ck - 0.4) / 0.6; g.lineTo(bx - 4 + 46 * u, by + 20 - 62 * u); } g.stroke(); }
  g.restore();
}
registerShot('s05', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur), c = cam3({ x: lerp(-0.25, 0.15, p), y: 1.3, z: lerp(0.4, 1.3, p), f: 1150, cy: E.H * 0.47 });
  const Z = 5.2, kinds = ['cup', 'can', 'wrapper'];
  const items = TOURISTS.map((ch, i) => { const X = (i - 1) * 0.85, off = i * 0.37;
    const lk = Math.sin(t * 2.6 + off * 5) > 0 ? [0.7, 0.1] : [-0.7, 0.1];
    return person(c, X, Z + (i === 1 ? 0.3 : 0), { char: ch, front: true, facing: i === 0 ? -1 : 1, pose: breatheB(BP_SHOW, t, 1.2, i), expr: i === 1 ? 'shocked' : 'worried', look: lk, headTilt: Math.sin(t * 2.6 + off * 5) * 0.08, sweat: 0.6 + 0.3 * Math.sin(t * 3 + i), blink: blinkAt(t, 2.7, i), t, prop: holdItem(kinds[i], 44, 0.1 * (i - 1)) }); });
  tokyoStreet(g, c, t + 8, { items });
  // little "?" over each head, staggered
  TOURISTS.forEach((_, i) => { const k = popK(t, 0.9 + i * 0.12, 0.25); if (k <= 0) return; const X = (i - 1) * 0.85, [x, y, kk] = P(c, X, 2.05, Z + (i === 1 ? 0.3 : 0)); qmark(g, x + (i - 1) * 20, y - 20 + Math.sin(t * 6 + i) * 6, 0.42 * k, (i - 1) * 0.25, ['#ff6fa8', '#ffd23f', '#3de0ff'][i]); });
  popAt(g, 540, 380, popK(t, 0.36, 0.32), (g) => clipboard(g, 540, 380, 560, 420, t));
} });

// ---------------------------------------------------------------- s07 "So where did they all go?" — magnifier eye
function giantEye(g, x, y, r, t) {
  const look = Math.sin(t * 5) > 0 ? 1 : -1, lx = look * r * 0.28 * ease.inOut(Math.abs(Math.sin(t * 5))), blink = ((t + 0.3) % 1.4) > 1.32;
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, r * 0.78, r * 0.62, 0, 0, 7); g.fill(); g.lineWidth = r * 0.06; g.strokeStyle = INK; g.stroke();
  if (blink) { g.fillStyle = '#ffe9dc'; g.beginPath(); g.ellipse(x, y, r * 0.8, r * 0.64, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - r * 0.7, y); g.quadraticCurveTo(x, y + r * 0.25, x + r * 0.7, y); g.stroke(); return; }
  g.fillStyle = '#5a3420'; g.beginPath(); g.arc(x + lx, y, r * 0.34, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(x + lx, y, r * 0.18, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + lx - r * 0.1, y - r * 0.12, r * 0.08, 0, 7); g.fill(); g.beginPath(); g.arc(x + lx + r * 0.1, y + r * 0.08, r * 0.04, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = r * 0.07; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - r * 0.5, y - r * 0.78); g.quadraticCurveTo(x, y - r * 0.98, x + r * 0.55, y - r * 0.82); g.stroke();
}
registerShot('s07', { draw(g, t, info) {
  const c = cam3({ x: 0.3, y: 1.5, z: 1.0, f: 1150, cy: E.H * 0.45 });
  blurLayer(g, 7, (g) => tokyoStreet(g, c, t + 12, {}));
  const R = lerp(230, 262, ease.out(prog(t, 0, info.dur))), cx = 500, cy = 860;
  // magnifier over his (screen-right) eye, handle runs down to his hand
  const ex = cx + 0.36 * R, ey = cy - 0.02 * R, lr = R * 0.5, rot = 1.05 + Math.sin(t * 4) * 0.03;
  const hx = ex + Math.cos(rot) * lr * 2.1, hy = ey + Math.sin(rot) * lr * 2.1;
  const s = R / 44, p0 = BP.stand, bx = cx - p0.head[0] * s, by = cy - (p0.head[1] - 14) * s;
  const hl = [(hx - bx) / s - 20, (hy - by) / s], pose = { ...p0, hF: hl, eF: [(hl[0] + 19) / 2 + 40, (hl[1] - 162) / 2 + 30] };
  bigBean(g, cx, cy, R, { char: SAM, pose, expr: 'suspicious', look: [0.3, 0], t });
  const mk = ease.outBack(prog(t, 0, 0.3));
  popAt(g, ex, ey, mk, (g) => magnifier(g, ex, ey, lr, rot, (g) => { g.fillStyle = '#fff0e6'; g.fillRect(-lr, -lr, lr * 2, lr * 2); giantEye(g, 0, 0, lr * 0.95, t); }));
  if (mk > 0.9) { g.fillStyle = INK; g.beginPath(); g.arc(hx, hy, R * 0.09, 0, 7); g.fill(); }
  focusLines(g, cx, cy, 0.35, 3, 560);
  const q1 = popK(t, 0.3, 0.25), q2 = popK(t, 0.85, 0.25);
  if (q1 > 0) qmark(g, 170, 420, 0.95 * q1, -0.25, '#ffd23f');
  if (q2 > 0) qmark(g, 930, 380, 1.15 * q2, 0.25, '#ff6fa8');
} });

// ---------------------------------------------------------------- s19 "So what do people do with their trash?"
registerShot('s19', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur), c = cam3({ x: lerp(-0.45, 0.25, p), y: 1.45, z: lerp(1.15, 1.6, p), f: 1150, cy: E.H * 0.47 });
  const kp = lerp(-3.5, 3.5, t / info.dur);
  tokyoStreet(g, c, t + 20, { items: [
    person(c, 0, SAMZ, { char: SAM, front: true, pose: breatheB(posesB(t, [[0, BP_SHOW], [1.3, 'shrug']], 0.3), t), expr: t < 1.3 ? 'suspicious' : 'worried', look: [-0.4, -0.2], headTilt: t < 1.3 ? -0.08 : 0.1, blink: blinkAt(t, 3, 1), t, prop: holdBottle(46, 0.15) }),
    person(c, kp, 10, { char: KEN, facing: 1, pose: walkPose(t * 6.4), expr: 'smile', t, prop: (g, h) => trashBag(g, h, 38) }),
  ] });
  const [hx, hy] = P(c, 0, 1.9, SAMZ);
  const k = popK(t, 0.35, 0.3);
  popAt(g, hx - 230, hy - 220, k, (g) => thought(g, hx - 250, hy - 260, 300, 220, hx - 60, hy - 40, (g) => { bottle(g, hx - 300, hy - 260, 120, -0.3); outlinedText(g, '→', hx - 245, hy - 255, { size: 60, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); outlinedText(g, '?', hx - 175, hy - 255, { size: 110, color: '#ff4d8a', sw: 16, shadow: false }); }));
  const q = popK(t, 1.43, 0.25); if (q > 0) qmark(g, hx + 260, hy - 160, 1.1 * q, 0.25, '#ffd23f');
} });

// ---------------------------------------------------------------- s20 "They carry it home." — Ken bags his trash and walks off
registerShot('s20', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur), c = cam3({ x: lerp(0.15, 0.6, p), y: 1.4, z: lerp(1.3, 1.7, p), f: 1150, cy: E.H * 0.47 });
  const walk = prog(t, 0.45, info.dur), KX = lerp(0.25, 2.2, ease.in(walk) * 0.4 + walk * 0.6);
  const kp = t < 0.45 ? breatheB(posesB(t, [[0, 'holdFront'], [0.2, { ...BP.stand, eF: [24, -150], hF: [36, -170] }]], 0.2), t) : walkPose((t - 0.45) * 6.6);
  tokyoStreet(g, c, t + 24, { items: [
    person(c, KX, 4.4, { char: KEN, front: t < 0.45, facing: 1, pose: kp, expr: t > 0.3 ? 'happy' : 'smile', t, prop: (g, h) => trashBag(g, h, 40) }),
    person(c, -1.35, 5.4, { char: SAM, front: true, facing: 1, pose: breatheB(BP_SHOW, t), expr: 'surprised', look: [0.8, 0], t, prop: holdBottle(44, 0.2) }),
  ] });
  const [hx, hy] = P(c, 0.25, 1.95, 4.4), k = popK(t, 0.32, 0.3) * (1 - ease.in(prog(t, 0.95, 1.2)));
  popAt(g, hx + 150, hy - 200, k, (g) => thought(g, hx + 170, hy - 230, 260, 210, hx + 40, hy - 40, (g) => { house(g, hx + 170, hy - 175, 140); g.fillStyle = '#ff4d8a'; g.font = `700 60px "${FONTS.title}"`; g.textAlign = 'center'; g.fillText('♥', hx + 250, hy - 290); }));
} });

// ---------------------------------------------------------------- s24 "Stuck with an empty bottle?"
function rainCloud(g, x, y, s, t) {
  g.save(); g.strokeStyle = alpha('#7fc4ff', 0.9); g.lineWidth = s * 0.05; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const dx = (i - 4) * s * 0.17, ph = ((t * 2.4 + i * 0.37) % 1); g.beginPath(); g.moveTo(x + dx, y + s * 0.2 + ph * s * 1.4); g.lineTo(x + dx - s * 0.04, y + s * 0.38 + ph * s * 1.4); g.stroke(); }
  for (const [dx, dy, r] of [[-0.42, 0.06, 0.3], [0, -0.1, 0.42], [0.42, 0.04, 0.32], [0.2, 0.14, 0.28], [-0.2, 0.14, 0.28]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, 7); g.fillStyle = '#9aa3b8'; g.fill(); g.lineWidth = s * 0.05; g.strokeStyle = INK; g.stroke(); }
  for (const [dx, dy, r] of [[-0.42, 0.06, 0.3], [0, -0.1, 0.42], [0.42, 0.04, 0.32], [0.2, 0.14, 0.28], [-0.2, 0.14, 0.28]]) { g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s - s * 0.03, 0, 7); g.fillStyle = '#9aa3b8'; g.fill(); }
  g.restore();
}
registerShot('s24', { draw(g, t, info) {
  const c = cam3({ x: -0.2, y: 1.5, z: 1.4, f: 1150, cy: E.H * 0.45 });
  blurLayer(g, 7, (g) => tokyoStreet(g, c, t + 30, { tod: 0.72 }));
  g.fillStyle = alpha('#1a2050', 0.25); g.fillRect(0, 0, E.W, E.H);
  const R = lerp(225, 250, ease.inOut(t / info.dur)), cx = 470, cy = 900 + Math.sin(t * 2) * 4;
  bigBean(g, cx, cy, R, { char: SAM, pose: breatheB({ ...BP.stand, eF: [30, -150], hF: [42, -178] }, t), expr: 'worried', look: [0.4, 0.3], headTilt: -0.08, sweat: 0.7, blink: blinkAt(t, 2.2, 0.5), t, prop: holdBottle(46, 0.25) });
  const ck = ease.outBack(prog(t, 0, 0.35)); popAt(g, cx, cy - R - 150, ck, (g) => rainCloud(g, cx, cy - R - 150, 210, t));
  // "empty" sparkle-less bottle callout
  const k = popK(t, 0.76, 0.3); popAt(g, 860, 600, k, (g) => { card(g, 860 - 150, 560, 300, 86, { r: 43 }); outlinedText(g, 'EMPTY', 860, 605, { size: 52, color: '#3d7be0', sw: 0.01, shadow: false, stroke: '#fff' }); });
} });

// ---------------------------------------------------------------- s25 "Check next to a vending machine."
function nightWall(g, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, 1260, ['#1c1840', '#2c2558', '#3a2f68']); g.fillRect(-200, -200, E.W + 400, 1460);
  // tiled facade
  g.strokeStyle = alpha('#000000', 0.18); g.lineWidth = 3; for (let y = 140; y < 1250; y += 70) { g.beginPath(); g.moveTo(-200, y); g.lineTo(E.W + 200, y); g.stroke(); }
  for (let y = 140, r = 0; y < 1250; y += 70, r++) for (let x = -200 + (r % 2) * 70; x < E.W + 200; x += 140) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 70); g.stroke(); }
  // shop window with noren on the far left
  rr(g, -160, 420, 300, 520, 12); g.fillStyle = '#ffd98a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  for (let i = 0; i < 3; i++) { rr(g, -150 + i * 96, 420, 90, 190, 6); g.fillStyle = '#26335c'; g.fill(); g.stroke(); }
  g.save(); g.fillStyle = '#ffffff'; g.font = `700 54px ${JP}`; g.textAlign = 'center'; g.fillText('営業中', 0, 540); g.restore();
  glow(g, 0, 680, 380, '#ffcf8a', 0.25);
  // sidewalk
  g.fillStyle = linGrad(g, 0, 1250, 0, 1920, ['#5c5470', '#3a3450']); g.fillRect(-200, 1250, E.W + 400, 900);
  g.fillStyle = alpha('#ffffff', 0.12); g.fillRect(-200, 1250, E.W + 400, 6);
  g.strokeStyle = alpha('#000', 0.15); g.lineWidth = 3; for (let x = -200; x < E.W + 200; x += 160) { g.beginPath(); g.moveTo(x, 1256); g.lineTo(x - 140, 1920); g.stroke(); }
}
registerShot('s25', { draw(g, t, info) {
  const z = lerp(1.18, 1.27, ease.inOut(t / info.dur)), panX = lerp(0, -30, ease.inOut(t / info.dur));
  g.save(); g.translate(590 + panX, 1000); g.scale(z, z); g.translate(-590, -1000);
  nightWall(g, t);
  const GY = 1250, S = 400;
  // vending machine reflection
  g.save(); g.globalAlpha *= 0.25; g.translate(0, GY * 2); g.scale(1, -1); vending(g, 820, GY, S, t); g.restore();
  g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, ['rgba(58,52,80,0)', 'rgba(58,52,80,1)']); g.fillRect(-200, GY, E.W + 400, 500);
  vending(g, 820, GY, S, t);
  recycleBox(g, 1100, GY, S, { color: '#3fbf5f', label: 'かん・びん' });
  recycleBox(g, 530, GY, S, { color: '#3d7be0', label: 'ペットボトル' });
  // Sam throws the bottle
  const sx = 285, ss = 2.3;
  const pose = posesB(t, [[0, BP_SHOW], [0.55, { ...BP.stand, eF: [-10, -200], hF: [-20, -236] }], [0.86, { ...BP.point, hF: [70, -190] }], [1.2, 'cheer']], 0.22);
  drawBean(g, { x: sx, y: GY, s: ss, char: SAM, front: true, facing: 1, pose: breatheB(pose, t), expr: t < 0.55 ? 'surprised' : t < 1.15 ? 'determined' : 'happy', look: [0.7, 0], t, prop: t < 0.86 ? holdBottle(44, 0.2) : null });
  const thr = prog(t, 0.86, 1.14);
  if (thr > 0 && thr < 1) { const x0 = sx + 90 * ss, y0 = GY - 190 * ss - 15, x1 = 530, y1 = GY - S * 0.78 * 0.8; const x = lerp(x0, x1, thr), y = lerp(y0, y1, thr) - 260 * Math.sin(Math.PI * thr); bottle(g, x, y, 90, thr * 9); }
  const land = prog(t, 1.14, 1.6);
  if (land > 0 && land < 1) { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, d = 40 + 120 * ease.out(land); FX.sparkle(g, 530 + Math.cos(a) * d, GY - S * 0.62 + Math.sin(a) * d * 0.8, 30 * (1 - land) + 8, '#ffffff', 1 - land); }
    outlinedText(g, 'CLUNK!', 530, GY - S * 0.62 - 150 - 60 * ease.out(land), { size: 70, color: '#ffd23f', sw: 13, a: 1 - ease.in(land) }); }
  // bouncing arrow on "vending machine"
  const ak = popK(t, 0.62, 0.3) * (1 - prog(t, 1.12, 1.25));
  if (ak > 0) { const bob = Math.sin(t * 14) * 14; popAt(g, 530, GY - S * 0.78 - 140, ak, (g) => { const x = 530, y = GY - S * 0.78 - 130 + bob; g.beginPath(); g.moveTo(x - 34, y - 90); g.lineTo(x + 34, y - 90); g.lineTo(x + 34, y - 30); g.lineTo(x + 70, y - 30); g.lineTo(x, y + 40); g.lineTo(x - 70, y - 30); g.lineTo(x - 34, y - 30); g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); }); }
  g.restore();
} });

// ---------------------------------------------------------------- s26 "So be honest."
registerShot('s26', { draw(g, t, info) {
  sunburst(g, t, '#ff9f43', '#ff8a2a', 540, 860, 20);
  const pk = ease.out(prog(t, 0, 0.22)), R = lerp(235, 275, pk) * (1 + 0.02 * Math.sin(t * 3)), cx = 540, cy = 900;
  const [sx, sy] = t < 0.25 ? shake(t, 8 * (1 - prog(t, 0, 0.25)), 30, 5) : [0, 0];
  g.save(); g.translate(sx, sy);
  focusLines(g, cx, cy, 0.5, 9, 520);
  const wag = Math.sin(t * 14) * 6;
  bigBean(g, cx, cy, R, { char: SAM, pose: { ...BP.fingerUp, hF: [34 + wag * 0.3, -200], eF: [36, -156] }, expr: 'smirk', look: [0, 0.1], headTilt: 0.08, t });
  g.restore();
} });

// ---------------------------------------------------------------- s27 "Could you carry your trash around all day?" — trash tower, morning → night
const TOWER = ['cup', 'can', 'wrapper', 'bottle', 'cup', 'bag', 'can', 'wrapper', 'bottle', 'cup', 'can', 'bag', 'wrapper', 'bottle'];
function towerItem(g, kind, x, y, s, rot) {
  if (kind === 'bottle') return bottle(g, x, y, s * 1.1, rot + Math.PI / 2);
  if (kind === 'bag') { g.save(); g.translate(x, y); g.rotate(rot); g.lineJoin = 'round'; g.beginPath(); g.ellipse(0, 0, s * 0.62, s * 0.42, 0, 0, 7); g.fillStyle = '#f5f8ff'; g.fill(); g.lineWidth = s * 0.06; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.ellipse(0, -s * 0.42, s * 0.12, s * 0.08, 0, 0, 7); g.stroke(); g.restore(); return; }
  trashItem(g, x, y, s, kind, rot + (kind === 'can' ? Math.PI / 2 : 0));
}
registerShot('s27', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur), tod = lerp(0.06, 1.0, ease.inOut(prog(t, 0.05, 2.0)));
  const c = cam3({ x: 0.15, y: 1.25, z: lerp(2.35, 2.1, p), f: 1150, cy: E.H * 0.575 });
  const Z = 4.6, bob = Math.abs(Math.sin(t * 7)) * 0.03;
  const n = Math.min(TOWER.length, Math.floor(1 + prog(t, 0.1, 1.9) * TOWER.length));
  tokyoStreet(g, c, t + 40, { tod, items: [{ z: Z, draw: (g) => {
    const [x, y] = P(c, 0, bob, Z), s = beanS(c, Z);
    const strain = prog(t, 0.6, 1.9);
    drawBean(g, { x, y, s, char: SAM, front: true, pose: breatheB({ ...BP.holdFront, eF: [42, -118], hF: [60, -150], eB: [58, -116], hB: [98, -148] }, t, 1.5), expr: strain < 0.35 ? 'happy' : strain < 0.8 ? 'worried' : 'stuck', look: [0.45, -0.45], sweat: strain, t });
    // the tower, sitting on his hands beside his head (face stays clear) and swaying more as it grows
    const bx = x + 82 * s, by = y - 158 * s, is = 38 * s;
    let cx = bx, cy = by;
    for (let i = 0; i < n; i++) { const t0 = 0.1 + (i / TOWER.length) * 1.8, d = ease.outBack(prog(t, t0, t0 + 0.14)), sway = Math.sin(t * 3.2 + 0.4) * i * i * 0.0022 + Math.sin(t * 5 + i) * 0.02;
      const isz = is * (TOWER[i] === 'bag' ? 1.1 : 0.85); cy -= isz * (TOWER[i] === 'bag' ? 0.7 : 0.62); cx = bx + Math.sin(sway * 6) * i * 9;
      g.save(); g.globalAlpha *= clamp(d * 2); towerItem(g, TOWER[i], cx, cy - (1 - d) * 140, isz, sway * 3 + (i % 2 ? 0.15 : -0.12)); g.restore(); }
  } }] });
  // clock card ticking from 8 AM to 11 PM
  const hr = Math.floor(lerp(8, 23, ease.inOut(prog(t, 0.05, 2.0)))), h12 = ((hr + 11) % 12) + 1, ap = hr < 12 ? 'AM' : 'PM';
  popAt(g, 220, 240, popK(t, 0, 0.3), (g) => { card(g, 40, 175, 360, 130, { r: 40 }); FX.clock(g, 110, 240, 46, t * 9, {}); outlinedText(g, `${h12} ${ap}`, 265, 244, { size: 62, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
} });

// ---------------------------------------------------------------- s30 "...tell me where." — shrug, then pull back into the opening frame (loop)
registerShot('s30', { draw(g, t, info) {
  const u = ease.in(prog(t, 0.32, info.dur)), a = hookCam(2.4), b = hookCam(0);
  const c = cam3({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u), f: a.f, cy: lerp(a.cy, b.cy, u) });
  const tt = t - info.dur;
  const pose = posesB(t, [[0, 'shrug'], [0.45, BP.stand]], 0.28);
  tokyoStreet(g, c, tt, { items: [{ z: SAMZ, draw: (g) => {
    if (t >= info.dur - 0.25) return samSearch(g, c, 0);
    const [x, y] = P(c, 0, 0, SAMZ), s = beanS(c, SAMZ);
    drawBean(g, { x, y, s, char: SAM, front: true, facing: 1, pose: breatheB(pose, Math.max(0, tt + 0.25), 1.2), expr: t < 0.45 ? 'smile' : 'surprised', look: [0, 0], headTilt: t < 0.45 ? 0.12 : 0, t: Math.max(0, tt + 0.25), prop: holdBottle() });
  } }] });
  const sl = Math.sin(Math.PI * prog(t, 0.45, info.dur - 0.05));
  if (sl > 0) FX.speedLines(g, t, { cx: E.W / 2, cy: E.H * 0.5, count: 60, color: '#ffffff', a: 0.25 * sl, inner: 320 });
} });
