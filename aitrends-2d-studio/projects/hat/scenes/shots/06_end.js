// s26–s32: the ending. 27-year timeline; the HAT TAX page torn out and Sam throws his hat in 1811; Sam asks the viewer;
// YES / NO; Sam flips his hat to look inside and the camera lands on the exact first frame of s01 (seamless loop).
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { P, cam3 } from '../lib/p3.js';
import { bean, parchment } from '../lib/wt.js';
import { outlinedText, popK, popAt, card, sunburst, qmark } from '../lib/ui.js';
import { GF } from '../sets/georgian.js';
import { topHat, taxTag, lawBook, dustBurst, hatInside, bonnet, tricornProp } from '../lib/hat.js';
import { SAM, SAM_BARE, TOWNS } from '../cast.js';
import { HOOK, HOLD, hookBack, hookSam, hookZoom, yearBadge } from './01_hook.js';
import { goldenStreet } from './04_rules.js';

const rel = (info, w) => w - info.shot.start;
const u01 = (t, info) => ease.inOut(prog(t, 0, info.dur));

// Sam close-up with his top hat drawn as a prop (so it can come off). hat: { lift, tilt, dx, off }
export function samClose(g, t, cx, cy, R, o = {}) {
  const { hat = {}, ...rest } = o;
  bigBean(g, cx, cy, R, { char: SAM_BARE, t, ...rest });
  if (hat.off) return;
  const tilt = (hat.tilt || 0) + (rest.headTilt || 0), hx = cx + R * 0.06 + (hat.dx || 0) * R, hy = cy - R * 0.62 - (hat.lift || 0) * R;
  topHat(g, hx, hy, R * 1.05 / 66, { h: 0.85, rot: tilt });
}
function warmBack(g, t, cy = 800) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#f6c27a', '#e88a4a', '#a8502a']); g.fillRect(0, 0, E.W, E.H);
  g.save(); g.globalAlpha = 0.22; sunburst(g, t, '#ffd8a0', '#f0a060', E.W / 2, cy, 20); g.restore();
  const r = rng(7); for (let i = 0; i < 14; i++) { const x = r() * E.W, y = r() * E.H, s = 30 + r() * 80; glow(g, x + Math.sin(t * 0.5 + i) * 10, y, s, '#fff0c8', 0.18); }
}
function confetti(g, t, t0, o = {}) {
  if (t < t0) return; const r = rng(o.seed || 3), n = o.n || 90, dt = t - t0;
  for (let i = 0; i < n; i++) { const x0 = r() * E.W, vy = 300 + r() * 500, vx = (r() - 0.5) * 300, spin = r() * 10, col = ['#ffd23f', '#ff5a6a', '#4ab0ff', '#5fd068', '#ffffff', '#c86aff'][i % 6];
    const x = x0 + vx * dt + Math.sin(dt * 3 + i) * 30, y = -60 - r() * 600 + vy * dt; if (y > E.H + 40) continue;
    g.save(); g.translate(x, y); g.rotate(spin * dt + i); g.scale(1, Math.cos(dt * 8 + i)); g.fillStyle = col; g.fillRect(-11, -6, 22, 12); g.restore(); }
}

// ---------------------------------------------------------------- s26 "The tax lasted twenty-seven years,"
registerShot('s26', { draw(g, t, info) {
  const fill0 = rel(info, 49.4) - 0.1, n27 = rel(info, 49.88), yrs = rel(info, 50.48) - 0.05, u = u01(t, info);
  parchment(g, t);
  g.save(); g.globalAlpha = 0.18; sunburst(g, t, '#f3e3c0', '#e0c490', E.W / 2, 900, 20); g.restore();
  const z = lerp(1.0, 1.06, u); g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
  const f = ease.inOut(prog(t, fill0, n27 + 0.35)), x0 = 150, x1 = 930, y = 1000;
  // bar
  rr(g, x0 - 10, y - 38, x1 - x0 + 20, 76, 38); g.fillStyle = '#e8d4a8'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  if (f > 0) { g.save(); rr(g, x0 - 10, y - 38, x1 - x0 + 20, 76, 38); g.clip(); g.fillStyle = linGrad(g, 0, y - 38, 0, y + 38, ['#ff6a4a', '#d8302a']); g.fillRect(x0 - 10, y - 38, (x1 - x0 + 20) * f, 76); g.restore(); rr(g, x0 - 10, y - 38, x1 - x0 + 20, 76, 38); g.strokeStyle = INK; g.stroke(); }
  // a little top hat riding the bar
  topHat(g, lerp(x0, x1, f), y - 40, 0.9, { h: 0.9 });
  yearBadge(g, '1784', popK(t, 0.0, 0.3), x0 + 40, y + 120);
  yearBadge(g, '1811', popK(t, n27 + 0.3, 0.3), x1 - 40, y + 120);
  // counter: climbs with the bar, lands on 27 on "twenty-seven"
  const n = Math.round(27 * clamp(prog(t, fill0, n27 + 0.1)));
  if (t > fill0 - 0.1) { const k = t > n27 + 0.1 ? 1 + 0.12 * Math.sin((t - n27 - 0.1) * 20) * Math.exp(-(t - n27 - 0.1) * 6) : 1;
    popAt(g, 540, 620, k, (g) => outlinedText(g, String(n), 540, 620, { size: 300, color: '#d8302a', sw: 30 })); }
  popAt(g, 540, 800, popK(t, yrs, 0.3), (g) => outlinedText(g, 'YEARS', 540, 800, { size: 110, color: '#ffffff', sw: 18 }));
  g.restore();
} });

// ---------------------------------------------------------------- s27 "until it was finally scrapped in 1811." page ripped out -> street party
registerShot('s27', { draw(g, t, info) {
  const scr = rel(info, 52.24) - 0.12, cut = rel(info, 52.78) - 0.12, yr = rel(info, 52.94) - 0.04, u = u01(t, info);
  const wipe = ease.inOut(prog(t, cut, cut + 0.18));
  if (wipe < 1) {   // part A: the law book; the HAT TAX page tears out and flies off crumpling
    g.save(); g.translate(-wipe * E.W * 0.9, 0);
    g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#2a1a2a', '#3a2418']); g.fillRect(-100, 0, E.W + 200, E.H); glow(g, 540, 700, 700, '#ffb860', 0.22);
    const z = lerp(1.0, 1.1, prog(t, 0, cut)); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
    const tear = prog(t, scr, scr + 0.5), tk = ease.in(tear);
    lawBook(g, 540, 900, 900, { title: tear > 0 ? '' : 'HAT TAX', scribble: 1 });
    if (tear > 0) { g.fillStyle = alpha('#6a4a2a', 0.35); g.fillRect(540 - 450 + 10, 900 - 270, 420, 540); }
    // the torn page: lifts, spins up and out, crumpling
    { const px = 540 - 225 + tk * 300, py = 900 - tk * 900, rot = -tk * 2.2, cr = 1 - 0.55 * tk;
      g.save(); g.translate(px, py); g.rotate(rot); g.scale(cr, cr * (1 - 0.3 * tk));
      g.fillStyle = '#fbf0d6'; g.beginPath(); const r = rng(9); const W = 420, H = 540;
      g.moveTo(-W / 2, -H / 2); for (let i = 0; i <= 10; i++) g.lineTo(-W / 2 + (W * i) / 10, -H / 2 + (r() - 0.5) * 40 * tk); for (let i = 0; i <= 10; i++) g.lineTo(W / 2 + (r() - 0.5) * 40 * tk, -H / 2 + (H * i) / 10);
      for (let i = 10; i >= 0; i--) g.lineTo(-W / 2 + (W * i) / 10, H / 2 + (r() - 0.5) * 40 * tk); g.lineTo(-W / 2 + (r() * 30 + 10) * (tear > 0 ? 1 : 0), 0); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
      outlinedText(g, 'HAT TAX', 0, -H * 0.32, { size: 64, color: '#6a1e1e', sw: 0.01, shadow: false, stroke: '#fbf0d6' });
      g.strokeStyle = alpha('#6a4a2a', 0.5); g.lineWidth = 3; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-W * 0.4, -H * 0.15 + i * H * 0.1); g.lineTo(W * 0.3, -H * 0.15 + i * H * 0.1); g.stroke(); }
      if (tk > 0.1) { g.strokeStyle = alpha(INK, 0.4 * tk); g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-W / 2 + r() * W, -H / 2 + r() * H); g.lineTo(-W / 2 + r() * W, -H / 2 + r() * H); g.stroke(); } }
      g.restore(); }
    if (tear > 0 && tear < 1) { const r = rng(4); g.fillStyle = '#fbf0d6'; for (let i = 0; i < 10; i++) { const a = r() * 6.28, d = 60 + 300 * tear * r(); g.fillRect(320 + Math.cos(a) * d, 760 + Math.sin(a) * d - 200 * tear, 18, 12); } }
    g.restore();
    if (wipe > 0) { g.fillStyle = alpha('#ffffff', 0.25 * Math.sin(wipe * Math.PI)); g.fillRect(0, 0, E.W, E.H); }
  }
  if (wipe > 0) {   // part B: golden street, everyone throws their hats; 1811
    g.save(); g.translate((1 - wipe) * E.W * 0.9, 0);
    const tb = t - cut, c = cam3({ x: 0.1, y: 1.05, z: GF - 6.0 - 0.25 * prog(tb, 0, 1.2), f: 1250, cy: E.H * 0.53 });
    const thr = 0.12, fly = Math.max(0, tb - thr);
    const pose = tb < thr ? BP.holdFront : BP.cheer;
    const sam = bean(c, 0.15, 5.0, { scale: 1.1, char: SAM_BARE, facing: 1, front: true, pose: breatheB(pose, t, 1), expr: 'happy', look: [0, -0.8], t });
    const t1 = bean(c, -1.25, 5.6, { scale: 1.0, char: TOWNS[0], front: true, pose: tb > thr + 0.1 ? BP.cheer : BP.stand, expr: 'happy', look: [0.3, -0.8], t });
    const t2 = bean(c, 1.3, 5.6, { scale: 1.05, char: { ...TOWNS[1], hat: null }, front: true, facing: -1, pose: tb > thr + 0.05 ? BP.cheer : BP.stand, expr: 'happy', look: [-0.3, -0.8], t });
    goldenStreet(g, c, t, [sam, t1, t2]);
    // hats in the air
    const hats = [[0.15, 5.0, 0, '#1e1a24', 'top'], [-1.25, 5.6, 0.1, '#f2c8d8', 'bonnet'], [1.3, 5.6, 0.05, '#2a2238', 'tricorn']];
    for (const [X, Z, d, col, kind] of hats) { const tt = fly - d; if (tb < thr) continue; const tc = Math.max(0, tt), Y = 2.0 + 3.4 * tc - 2.6 * tc * tc; const [x, y, k] = P(c, X + tc * 0.3 * (X > 0 ? 1 : -1), Y, Z);
      g.save(); g.translate(x, y); g.rotate(tc * (X > 0.5 ? 6 : -6)); if (kind === 'top') topHat(g, 0, 0, k * 0.0034, { h: 0.85, col }); else if (kind === 'bonnet') bonnet(g, 0, 0, k * 0.0034, { col }); else tricornProp(g, 0, 0, k * 0.0034, { col }); g.restore(); }
    confetti(g, t, cut + 0.1, { n: 110 });
    g.restore();
    yearBadge(g, '1811', popK(t, yr, 0.3), 540, 300);
  }
} });

// ---------------------------------------------------------------- s28 "Now be honest." Sam leans in to camera
registerShot('s28', { draw(g, t, info) {
  const hon = rel(info, 54.44) - 0.1, u = u01(t, info);
  warmBack(g, t, 700);
  const lean = ease.out(prog(t, 0, 0.6)), R = lerp(230, 262, lean);
  samClose(g, t, 540, lerp(760, 730, lean), R, { pose: breatheB({ ...BP.stand, head: [0, -210] }, t, 0.6), expr: t > hon ? 'suspicious' : 'smirk', look: [0, 0], blink: blinkAt(t, 2.2), headTilt: lerp(0, 0.07, lean) });
} });

// ---------------------------------------------------------------- s29 "If your hat came with a tax..." holds the hat out, tag swings
registerShot('s29', { draw(g, t, info) {
  const hat = rel(info, 55.64) - 0.08, tax = rel(info, 56.5) - 0.08, u = u01(t, info);
  warmBack(g, t, 900);
  const z = lerp(1.0, 1.05, u); g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
  const out = ease.out(prog(t, 0, 0.35));
  samClose(g, t, 380, 560, 175, { pose: breatheB({ ...BP.stand, eF: [40, -150], hF: [lerp(30, 66, out), lerp(-140, -118, out)] }, t, 0.5), expr: t > tax ? 'suspicious' : 'smile', look: [0.7, 0.5], blink: blinkAt(t, 2.6), hat: { off: true } });
  // the hat held out toward us
  const hx = lerp(560, 700, out), hy = lerp(950, 1010, out), bob = Math.sin(t * 2.4) * 6;
  topHat(g, hx, hy + bob, lerp(2.2, 3.0, out), { h: 0.9, rot: -0.06 });
  g.fillStyle = INK; g.beginPath(); g.ellipse(hx - 150, hy + bob - 8, 30, 24, 0.3, 0, 7); g.fill();
  if (t > hat && t < hat + 0.6) FX.sparkle(g, hx + 70, hy - 230, 40 * Math.sin(prog(t, hat, hat + 0.6) * Math.PI), '#fff4c8', 0.9);
  const tk = popK(t, tax, 0.3); if (tk > 0) taxTag(g, hx + 165, hy + bob - 10, 1.9 * tk, 'TAX', Math.sin((t - tax) * 6) * 0.45 * Math.exp(-(t - tax) * 1.8), { len: 50 });
  g.restore();
} });

// ---------------------------------------------------------------- s30 "would you still wear one?" hat hovering, eyebrow up, "?"
const HOVER = { head: [0, -210], sh: [0, -176], hip: [0, -100], eF: [40, -205], hF: [30, -262], eB: [-40, -205], hB: [-30, -262], kF: [8, -50], fF: [10, 0], kB: [-8, -50], fB: [-10, 0] };
registerShot('s30', { draw(g, t, info) {
  const wear = rel(info, 57.78) - 0.1, u = u01(t, info);
  warmBack(g, t, 800);
  const z = lerp(1.0, 1.06, u); g.save(); g.translate(540, 800); g.scale(z, z); g.translate(-540, -800);
  const hv = 0.9 + Math.sin(t * 3.2) * 0.12;
  samClose(g, t, 540, 820, 200, { pose: breatheB(HOVER, t, 0.4), expr: 'suspicious', look: [0, 0], blink: blinkAt(t, 2.0), hat: { lift: hv, tilt: Math.sin(t * 2.1) * 0.05 } });
  g.restore();
  const k = popK(t, wear, 0.3); if (k > 0) { g.save(); g.translate(880, 470); g.scale(k, k); qmark(g, 0, 0, 1.3, Math.sin(t * 3) * 0.15); g.restore(); }
} });

// ---------------------------------------------------------------- s31 "YES or NO, in the comments."
function voteBtn(g, x, y, k, text, col, press) {
  if (k <= 0) return; const s = ease.outBack(clamp(k)) * (1 - 0.08 * press);
  g.save(); g.translate(x, y); g.scale(s, s);
  card(g, -190, -95 + 10 * press, 380, 190, { r: 60, fill: col, lw: 9, shadowY: 16 - 10 * press });
  outlinedText(g, text, 0, 4 + 10 * press, { size: 110, color: '#ffffff', sw: 18, shadow: false });
  g.restore();
}
registerShot('s31', { draw(g, t, info) {
  const yes = rel(info, 58.78) - 0.08, no = rel(info, 59.3) - 0.08, com = rel(info, 60.0) - 0.08, u = u01(t, info);
  warmBack(g, t, 900);
  // Sam at the top, looking down at the buttons
  samClose(g, t, 540, lerp(330, 320, u), 118, { pose: breatheB({ ...BP.stand, eF: [30, -150], hF: [40, -130] }, t, 0.5), expr: 'smile', look: [Math.sin(t * 2) * 0.6, 0.8], blink: blinkAt(t, 2.5) });
  const press = (t0) => Math.sin(clamp(prog(t, t0 + 0.35, t0 + 0.55)) * Math.PI);
  voteBtn(g, 290, 1000, prog(t, yes, yes + 0.3), 'YES', '#3ab86a', press(yes));
  voteBtn(g, 790, 1000, prog(t, no, no + 0.3), 'NO', '#e8443a', press(no));
  // comment bubble with typing dots
  const ck = popK(t, com, 0.3);
  if (ck > 0) { const bob = Math.sin((t - com) * 5) * 8 * Math.exp(-(t - com) * 1.5); popAt(g, 540, 1180, ck, (g) => { card(g, 290, 1110 + bob, 500, 150, { r: 70, fill: '#ffffff', lw: 9 }); g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(380, 1250 + bob); g.lineTo(350, 1300 + bob); g.lineTo(440, 1255 + bob); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(372, 1242 + bob, 80, 14);
    for (let i = 0; i < 3; i++) { g.fillStyle = INK; g.beginPath(); g.arc(470 + i * 70, 1185 + bob - 10 * Math.max(0, Math.sin(t * 9 - i * 0.9)), 16, 0, 7); g.fill(); } }); }
} });

// ---------------------------------------------------------------- s32 "And if you do... check inside for the stamp." -> lands exactly on s01 frame 0
const HATUP = { head: [0, -210], sh: [0, -176], hip: [0, -100], eF: [52, -200], hF: [26, -252], eB: [-52, -200], hB: [-26, -252], kF: [8, -50], fF: [10, 0], kB: [-8, -50], fB: [-10, 0] };
registerShot('s32', { draw(g, t, info) {
  const D = info.dur, tl = t - D;            // tl -> 0 at the cut back to s01
  const off = rel(info, 62.14) - 0.25, flipEnd = off + 0.55, xf = flipEnd + 0.12;
  const z = lerp(1.0, 1.1, ease.inOut(prog(t, 0, D)));
  const H = HOOK, f = ease.inOut(prog(t, off, flipEnd)), x = ease.inOut(prog(t, flipEnd - 0.05, xf));
  hookZoom(g, z, 0, (g) => {
    hookBack(g, tl);
    const hx = H.hatX + Math.sin(f * Math.PI) * 60, hy = lerp(H.headY - H.R * 0.62, H.hatY, f) - Math.sin(f * Math.PI) * 120, s = lerp(H.R * 1.05 / 66, 3.3, f), w = lerp(1, 1.4, f);
    if (x <= 0) {   // Sam wearing his hat, then taking it off and flipping it down to his chest
      g.fillStyle = radGrad(g, H.cx, 1500, 50, 520, [alpha('#000', 0.3), alpha('#000', 0)]); g.fillRect(0, 1100, E.W, 800);
      const pose = posesB(t, [[0, { ...BP.stand, hF: [40, -130] }], [off - 0.25, HATUP], [off + 0.1, HOLD]], 0.3);
      bigBean(g, H.cx, H.headY, H.R, { char: SAM_BARE, pose, expr: t < off ? 'smirk' : 'surprised', look: t < off ? [0, 0] : [0, 0.7], t, blink: blinkAt(t, 2.2) && t < off, headTilt: 0.06 * f });
    } else hookSam(g, tl, { glowA: 0.4 * ease.inOut(prog(t, xf, D)) + 0.12 * Math.sin(tl * 7) * ease.inOut(prog(t, xf, D)), blink: false });
    if (x < 1) { g.save(); g.globalAlpha *= 1 - x;
      topHat(g, hx, hy, s, { h: lerp(0.85, 0.82, f), w, rot: Math.PI * f });
      if (t > off - 0.3) for (const sx of [-1, 1]) { g.fillStyle = INK; g.beginPath(); g.ellipse(hx + sx * 64 * w * s, hy, 24, 18, sx * 0.3, 0, 7); g.fill(); }
      g.restore(); }
  });
  g.fillStyle = radGrad(g, E.W / 2, 940, 300, 1250, [alpha('#000', 0), alpha('#000', 0.55 * prog(t, D - 1.2, D))]); g.fillRect(0, 0, E.W, E.H);
} });
