// s18–s25: the trick. The Hatter taps his nose; a comic pause, then he hooks the HATS board off the shelf with his cane;
// the same top hats get new labels (CAPS, BONNETS, HEAD COVERINGS); a crossed-out HAT sticker; calendar to 1804; the
// Taxman rewrites the law; TAXED lands on every kind of headwear; "Nice try" — the Taxman tips his tricorn.
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { P } from '../lib/p3.js';
import { bean, parchment } from '../lib/wt.js';
import { outlinedText, popK, popAt, card, sunburst, focusLines } from '../lib/ui.js';
import { calendar } from '../lib/ui2.js';
import { hatShop, shopCam } from '../sets/shop.js';
import { anyHat, topHat, tagLabel, crossedWord, lawBook, quill, taxedMark, dustBurst } from '../lib/hat.js';
import { HATTER, TAXMAN } from '../cast.js';
import { hookBack, yearBadge } from './01_hook.js';
import { hatterAt } from './03_shop.js';

const rel = (info, w) => w - info.shot.start;
const u01 = (t, info) => ease.inOut(prog(t, 0, info.dur));
// soft, out-of-focus shop behind close-ups
function softShop(g, t, dark = 0.45) { hookBack(g, t); if (dark > 0.45) { g.fillStyle = alpha('#1a0c08', dark - 0.45); g.fillRect(0, 0, E.W, E.H); } }

// ---------------------------------------------------------------- s18 "So hat makers tried a trick." nose tap + wink
const NOSE = { head: [0, -210], sh: [0, -176], hip: [0, -100], eF: [26, -150], hF: [-6, -214], eB: [-30, -138], hB: [-26, -104], kF: [8, -50], fF: [10, 0], kB: [-8, -50], fB: [-10, 0] };
registerShot('s18', { draw(g, t, info) {
  const tried = rel(info, 33.62) - 0.25, trick = rel(info, 34.18) - 0.06, u = u01(t, info);
  softShop(g, t);
  const z = lerp(1.0, 1.08, u); g.save(); g.translate(540, 640); g.scale(z, z); g.translate(-540, -640);
  const tap = t > tried + 0.3 ? Math.max(0, Math.sin((t - tried - 0.3) * 18)) * 5 * (t < trick + 0.2 ? 1 : 0) : 0;
  const pose = posesB(t, [[0, BP.stand], [tried, { ...NOSE, hF: [NOSE.hF[0], NOSE.hF[1] + tap] }]], 0.25);
  bigBean(g, 540, 640, 290, { char: HATTER, pose: breatheB(pose, t, 0.7), expr: t > trick ? 'wink' : t > tried ? 'smirk' : 'smile', look: t < tried ? [0.3, 0] : [0, 0], t, blink: t < tried && blinkAt(t, 2.4), headTilt: t > trick ? 0.1 * ease.out(prog(t, trick, trick + 0.2)) : 0 });
  g.restore();
  const sk = prog(t, trick, trick + 0.7); if (sk > 0 && sk < 1) { FX.sparkle(g, 740, 520, 60 * Math.sin(sk * Math.PI), '#fff4c8', 0.95); FX.sparkle(g, 810, 450, 30 * Math.sin(sk * Math.PI), '#fff4c8', 0.8); }
} });

// ---------------------------------------------------------------- s19 "They just... stopped calling them hats." cane hooks the sign off
const LOOKUP = { head: [4, -210], sh: [0, -176], hip: [0, -100], eF: [30, -150], hF: [40, -180], eB: [-30, -138], hB: [-26, -104], kF: [8, -50], fF: [10, 0], kB: [-8, -50], fB: [-10, 0] };
const YANK = { head: [-6, -206], sh: [-4, -172], hip: [0, -100], eF: [24, -150], hF: [20, -130], eB: [-30, -138], hB: [-26, -104], kF: [10, -50], fF: [16, 0], kB: [-8, -50], fB: [-16, 0] };
registerShot('s19', { draw(g, t, info) {
  const stopped = rel(info, 35.75), hats = rel(info, 36.6) - 0.1, u = u01(t, info);
  const c = shopCam({ x: lerp(1.25, 1.45, u), y: 2.35, z: lerp(2.15, 2.35, u), f: 1100, cy: E.H * 0.36 });
  const peel = ease.in(prog(t, hats, hats + 0.55));
  const lift = t < stopped ? 0 : ease.inOut(prog(t, stopped, stopped + 0.4));
  const pose = t < stopped ? BP.stand : posesB(t, [[stopped, BP.stand], [stopped + 0.02, LOOKUP], [hats - 0.05, YANK]], 0.18);
  // the comic pause: he freezes, eyes dart left/right, then he turns to the sign
  const dart = t < stopped ? (Math.floor(prog(t, 0.45, stopped) * 3) % 2 ? [-0.8, 0] : [0.8, 0]) : [0.6, -1];
  const hatter = bean(c, 1.05, 4.35, { scale: 1.25, char: HATTER, facing: 1, front: t < stopped, pose: breatheB(pose, t, t < stopped ? 0.2 : 0.8), expr: t < stopped ? 'suspicious' : t > hats ? 'happy' : 'determined', look: t < 0.45 ? [0, 0] : dart, t, blink: false,
    prop: lift > 0 ? (g, hf, hb, p) => { // cane from his hand up to the sign's bottom edge
      const [bx, by] = P(c, 2.35 - 0.6, 3.77 + ease.in(prog(t, hats, hats + 0.55)) * -2.5, 5.7), [hx, hy] = P(c, 1.05, 0, 4.35);
      const s = (c.f / (4.35 - c.z)) * 1.55 * 1.25 / 266, lx = (bx - hx) / s, ly = (by - hy) / s, tx = lerp(hf[0], lx, lift), ty = lerp(hf[1] - 40, ly, lift);
      g.strokeStyle = '#3a2418'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(hf[0] - (tx - hf[0]) * 0.12, hf[1] - (ty - hf[1]) * 0.12); g.lineTo(tx, ty); g.stroke();
      g.beginPath(); g.arc(tx - 7, ty, 9, 0, Math.PI, true); g.stroke(); g.fillStyle = '#e8c062'; g.beginPath(); g.arc(hf[0] - (tx - hf[0]) * 0.12, hf[1] - (ty - hf[1]) * 0.12, 6, 0, 7); g.fill(); } : null });
  const [sx, sy] = shake(t, 12 * (1 - prog(t, hats + 0.5, hats + 0.8)) * (t > hats + 0.5 ? 1 : 0), 30, 3);
  g.save(); g.translate(sx, sy);
  hatShop(g, c, t, { items: [hatter], counter: false, signPeel: peel });
  if (t > hats + 0.45) { const [x, y] = P(c, 2.2, 0, 5.2); dustBurst(g, x, y, prog(t, hats + 0.45, hats + 1.1), 1.0, '#c8a070'); }
  g.restore();
} });

// ---------------------------------------------------------------- s20 "Caps. Bonnets. Head coverings." same top hats, new labels
const SHELF = [{ x: 300, y: 560, label: 'CAPS', w: 'Caps.', ly: 640 }, { x: 790, y: 560, label: 'BONNETS', w: 'Bonnets.', ly: 640 }, { x: 540, y: 950, label: 'HEAD COVERINGS', w: 'Head', ly: 1030 }];
registerShot('s20', { draw(g, t, info) {
  const T = [37.51, 38.27, 39.13].map(w => rel(info, w) - 0.06), u = u01(t, info);
  softShop(g, t, 0.55);
  const z = lerp(1.0, 1.06, u); g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
  // two shelves
  for (const [y, x0, x1] of [[570, 90, 1000], [960, 250, 830]]) { g.fillStyle = '#8a5530'; rr(g, x0, y, x1 - x0, 30, 6); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fillStyle = alpha('#000', 0.25); g.fillRect(x0 + 10, y + 30, x1 - x0 - 20, 14); }
  SHELF.forEach((h, i) => {
    const bump = t > T[i] ? 1 + 0.08 * Math.sin((t - T[i]) * 26) * Math.exp(-(t - T[i]) * 6) : 1;
    g.save(); g.translate(h.x, h.y); g.scale(bump, 1 / bump); topHat(g, 0, 0, 2.0, { col: ['#1e1a24', '#2a3a5a', '#3a2a4a'][i], band: '#8a2a3a', h: 0.9 }); g.restore();
    tagLabel(g, h.x, h.ly + 34, h.label, prog(t, T[i], T[i] + 0.3), { size: i === 2 ? 58 : 62, rot: [-0.06, 0.05, -0.03][i] });
    if (t > T[i] + 0.15) dustBurst(g, h.x, h.ly + 60, prog(t, T[i] + 0.15, T[i] + 0.6), 0.5, '#f0e0c0');
  });
  g.restore();
} });

// ---------------------------------------------------------------- s21 "Anything but 'hat'." crossed-out HAT, Hatter grins
registerShot('s21', { draw(g, t, info) {
  const any = rel(info, 40.24) - 0.1, hat = rel(info, 40.9) - 0.05, u = u01(t, info);
  softShop(g, t, 0.6);
  g.save(); g.globalAlpha = 0.25; sunburst(g, t, '#ffd28a', '#e8a860', 540, 880, 18); g.restore();
  const [sx, sy] = shake(t, 14 * (1 - prog(t, hat + 0.15, hat + 0.4)) * (t > hat + 0.15 ? 1 : 0), 30, 8);
  g.save(); g.translate(sx, sy);
  // the Hatter peeks in from the top right, grinning
  const pk = ease.outBack(prog(t, any + 0.15, any + 0.5));
  bigBean(g, lerp(1300, 880, pk), 330, 150, { char: HATTER, facing: -1, front: true, pose: { ...BP.stand, head: [-6, -210] }, expr: t > hat ? 'happy' : 'smirk', look: [-0.6, 0.6], t, headTilt: -0.15 });
  crossedWord(g, 540, 960, 'HAT', prog(t, any, any + 0.3), prog(t, hat, hat + 0.3), { size: 220 });
  g.restore();
} });

// ---------------------------------------------------------------- s22 "Until 1804," calendar flip
registerShot('s22', { draw(g, t, info) {
  const flip = rel(info, 42.04) - 0.28;
  parchment(g, t);
  g.save(); g.globalAlpha = 0.18; sunburst(g, t, '#f3e3c0', '#e0c490', E.W / 2, 860, 20); g.restore();
  const z = lerp(1.15, 1.0, ease.out(prog(t, 0, 0.4))) * (1 + 0.05 * prog(t, 0.4, info.dur)), r = lerp(0.07, 0, ease.out(prog(t, 0, 0.4)));
  g.save(); g.translate(E.W / 2, 860); g.rotate(r); g.scale(z, z); g.translate(-E.W / 2, -860);
  calendar(g, E.W / 2, 520, 640, '1784', 'YEAR', { flip: ease.inOut(prog(t, flip, flip + 0.32)), next: '1804' });
  g.restore();
  const s = prog(t, flip + 0.15, flip + 0.55); if (s > 0 && s < 1) { g.fillStyle = alpha('#c89a5a', 0.3 * Math.sin(s * Math.PI)); g.fillRect(0, 0, E.W, E.H); }
} });

// ---------------------------------------------------------------- s23 "when the government rewrote the law" Taxman scribbles
registerShot('s23', { draw(g, t, info) {
  const rew = rel(info, 43.94) - 0.2, law = rel(info, 44.68) - 0.05, u = u01(t, info);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#2a1a2a', '#3a2418']); g.fillRect(0, 0, E.W, E.H);
  glow(g, 540, 620, 700, '#ffb860', 0.25);
  const z = lerp(1.0, 1.07, u); g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
  const R = 165, hx = 540, hy = 470;
  bigBean(g, hx, hy, R, { char: TAXMAN, pose: { ...BP.stand, head: [0, -206], eF: [30, -120], hF: [30, -100], eB: [-30, -120], hB: [-30, -100] }, expr: 'determined', look: [0.2, 1], t, blink: false, headTilt: Math.sin(t * 9) * 0.03 });
  // the book on the desk in front of him
  const sc = clamp(prog(t, rew, law + 0.1));
  g.fillStyle = '#4a2a1a'; g.fillRect(-100, 1040, E.W + 200, 600); g.fillStyle = alpha('#000', 0.3); g.fillRect(-100, 1040, E.W + 200, 16);
  lawBook(g, 540, 930, 900, { title: 'HAT TAX', scribble: sc });
  // the writing hand + quill racing across the right page
  const line = Math.min(6, Math.floor(sc * 7)), lk = sc * 7 - line;
  const qx = 540 + 900 * (0.06 + 0.36 * clamp(lk)) + Math.sin(t * 40) * 6, qy = 930 - 558 * 0.3 + line * 558 * 0.095 + Math.cos(t * 33) * 4;
  const shx = hx + 70, shy = hy + 200; g.strokeStyle = INK; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(shx, shy); g.quadraticCurveTo(lerp(shx, qx, 0.5) + 60, lerp(shy, qy, 0.4), qx + 18, qy - 30); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(qx + 18, qy - 30, 22, 0, 7); g.fill();
  quill(g, qx, qy, 0.95, 0.45);
  // ink flecks
  if (sc > 0 && sc < 1) { const r = rng(Math.floor(t * 20)); g.fillStyle = '#2a1e30'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(qx + (r() - 0.5) * 90, qy + (r() - 0.3) * 50, 3 + r() * 4, 0, 7); g.fill(); } }
  // final underline on "law"
  const ul = ease.out(prog(t, law, law + 0.2)); if (ul > 0) { g.strokeStyle = '#c0281e'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(540 + 50, 930 + 170); g.lineTo(540 + 50 + 330 * ul, 930 + 165); g.stroke(); }
  g.restore();
  const [sx] = shake(t, 0, 1, 1); void sx;
} });

// ---------------------------------------------------------------- s24 "to cover every kind of hat, whatever you called it." TAXED on everything
const ALL = [
  { kind: 'cap', x: 190, y: 640, s: 2.2, w: 45.30, label: 'CAP' },
  { kind: 'bonnet', x: 540, y: 600, s: 2.1, w: 45.74, label: 'BONNET' },
  { kind: 'top', x: 885, y: 640, s: 1.9, w: 46.18, label: 'HAT', o: { h: 0.9 } },
  { kind: 'tricorn', x: 310, y: 1080, s: 2.2, w: 46.60, label: 'TRICORN' },
  { kind: 'night', x: 770, y: 1080, s: 2.3, w: 47.08, label: 'NIGHTCAP' },
];
registerShot('s24', { draw(g, t, info) {
  const u = u01(t, info);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#ffe7b8', '#f6b97a']); g.fillRect(0, 0, E.W, E.H);
  g.save(); g.globalAlpha = 0.3; sunburst(g, t, '#ffe0a0', '#f8c888', E.W / 2, 840, 22); g.restore();
  const T = ALL.map(h => rel(info, h.w) - 0.06);
  let sh = 0; T.forEach(s => { if (t > s) sh = Math.max(sh, 14 * (1 - prog(t, s, s + 0.25))); });
  const [sx, sy] = shake(t, sh, 30, 5);
  const z = lerp(1.0, 1.07, u); g.save(); g.translate(540 + sx, 840 + sy); g.scale(z, z); g.translate(-540, -840);
  ALL.forEach((h, i) => {
    const k = popK(t, 0.02 + i * 0.07, 0.3); if (k <= 0) return;
    g.fillStyle = alpha('#8a4a1a', 0.18); g.beginPath(); g.ellipse(h.x, h.y + 8, 170, 24, 0, 0, 7); g.fill();
    const bump = t > T[i] ? 1 - 0.12 * Math.sin(prog(t, T[i], T[i] + 0.2) * Math.PI) : 1;
    g.save(); g.translate(h.x, h.y); g.scale(k, k * bump); anyHat(g, h.kind, 0, 0, h.s, { ...(h.o || {}), t }); g.restore();
    taxedMark(g, h.x + 6, h.y - 95, i === 4 ? 1.35 : 1.15, prog(t, T[i], T[i] + 0.14), [-0.2, 0.15, -0.1, 0.18, -0.25][i]);
  });
  // labels last, so a hat's ribbon never covers its own label
  ALL.forEach((h, i) => {
    const k = popK(t, 0.02 + i * 0.07, 0.3); if (k <= 0) return;
    outlinedText(g, h.label, h.x, (h.y < 900 ? 640 : 1080) + 70, { size: 48, color: '#8a4a1a', sw: 0.01, shadow: false, stroke: '#ffe7b8', a: k });
  });
  g.restore();
} });

// ---------------------------------------------------------------- s25 "Nice try." Taxman tips his tricorn, Hatter facepalms
registerShot('s25', { draw(g, t, info) {
  const nice = rel(info, 47.97) - 0.1, tr = rel(info, 48.18), u = u01(t, info);
  const c = shopCam({ x: lerp(-0.1, 0.0, u), y: 2.0, z: lerp(-2.15, -1.95, u) });
  const tip = Math.sin(clamp(prog(t, nice, nice + 0.7)) * Math.PI);
  const taxman = bean(c, -0.3, 0.35, { scale: 1.3, char: TAXMAN, facing: 1, front: true, pose: breatheB({ ...BP.stand, eF: [30, -190], hF: [18, -236 - 10 * tip] }, t, 0.5), expr: t > tr ? 'wink' : 'smirk', look: [0, 0], t, hatLift: 0.35 * tip, hatTilt: -0.35 * tip, hatDx: 0.1 * tip });
  const hatter = hatterAt(c, t, { X: 1.05, pose: posesB(t, [[0, BP.stand], [0.25, BP.facepalm]], 0.2), expr: 'worried', look: [0, 0.6], facing: -1, front: true });
  hatShop(g, c, t, { items: [taxman, hatter] });
  const sk = prog(t, tr, tr + 0.5); if (sk > 0 && sk < 1) { const [x, y] = P(c, -0.25, 2.05, 0.35); FX.sparkle(g, x, y, 50 * Math.sin(sk * Math.PI), '#ffffff', 0.9); }
} });
