// s12–s17: the rules bite. The Taxman bursts into the shop and finds an unstamped hat; a huge FINE scroll for the Hatter;
// out on the street Sam gets a small fine too and his hat jumps; the forger copies the stamp in the attic; DEATH stamp,
// noose shadow, the candle goes out.
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { P, cam3 } from '../lib/p3.js';
import { bean, bill, stamp } from '../lib/wt.js';
import { outlinedText, popK, popAt, focusLines } from '../lib/ui.js';
import { magnifier, candle } from '../lib/ui2.js';
import { hatShop, shopCam } from '../sets/shop.js';
import { georgianStreet, GF } from '../sets/georgian.js';
import { attic, forgerDesk, withCam } from '../sets/attic.js';
import { hatInside, topHat, dutyTicket, quill, dustBurst } from '../lib/hat.js';
import { HATTER, TAXMAN, SAM, FORGER } from '../cast.js';
import { hatterAt } from './03_shop.js';

const rel = (info, w) => w - info.shot.start;
const u01 = (t, info) => ease.inOut(prog(t, 0, info.dur));

// a simple walk cycle built from the stand pose
export function walkPose(t, speed = 7, amt = 1) {
  const s = Math.sin(t * speed), c = Math.cos(t * speed), b = Math.abs(c) * 4 * amt, p = BP.stand;
  return { ...p, head: [p.head[0] + 3, p.head[1] - b], sh: [p.sh[0] + 2, p.sh[1] - b], hip: [0, -100 - b],
    kF: [6 + 14 * s * amt, -50], fF: [3 + 26 * s * amt, -4 * Math.max(0, c) * amt], kB: [-6 - 14 * s * amt, -50], fB: [-11 - 26 * s * amt, -4 * Math.max(0, -c) * amt],
    eF: [p.eF[0] - 10 * s * amt, p.eF[1]], hF: [p.hF[0] - 18 * s * amt, p.hF[1]], eB: [p.eB[0] + 10 * s * amt, p.eB[1]], hB: [p.hB[0] + 18 * s * amt, p.hB[1]] };
}

// ---------------------------------------------------------------- s12 "Sell a hat without a stamp?"
const GRAB = { head: [6, -208], sh: [2, -174], hip: [0, -100], eF: [34, -160], hF: [52, -176], eB: [-8, -136], hB: [-10, -102], kF: [8, -50], fF: [12, 0], kB: [-8, -50], fB: [-16, 0] };
registerShot('s12', { draw(g, t, info) {
  const u = u01(t, info), flip = rel(info, 24.14) - 0.12, peek = rel(info, 24.82) - 0.22;
  const c = shopCam({ z: lerp(-2.45, -2.05, u), x: lerp(-0.55, -0.4, u), y: 2.05 });
  const [sx, sy] = shake(t, 10 * (1 - prog(t, peek + 0.18, peek + 0.45)) * (t > peek + 0.18 ? 1 : 0), 30, 9); g.save(); g.translate(sx, sy);
  const inK = ease.out(prog(t, 0, 0.32)), X = lerp(-4.2, -0.95, inK), stopT = 0.32;
  const fk = ease.inOut(prog(t, flip, flip + 0.3));
  const pose = t < stopT ? walkPose(t, 16, 1.2) : posesB(t, [[stopT, BP.stand], [stopT + 0.05, GRAB]], 0.2);
  const taxman = bean(c, X, 0.55, { scale: 1.18, char: TAXMAN, facing: 1, pose: breatheB(pose, t, 0.6, 2), expr: t > peek ? 'suspicious' : 'determined', look: t > flip ? [0.6, 0.9] : [1, 0], t, blink: blinkAt(t, 2.3),
    prop: (g, hf) => { g.save(); g.translate(hf[0] + 6, hf[1] - 4); topHat(g, 0, 0, 0.62, { rot: Math.PI * fk + 0.15 * (1 - fk), col: '#2a3a5a', h: 0.9 }); g.restore(); } });
  const hatter = hatterAt(c, t, { X: 0.85, pose: t > peek + 0.1 ? BP.handsOnHead : BP.stand, expr: t > peek + 0.1 ? 'shocked' : 'worried', look: [-1, 0], sweat: prog(t, peek, peek + 0.6), facing: -1, front: true });
  hatShop(g, c, t, { items: [taxman, hatter] });
  // door slam: dust + speed streaks as he bursts in
  if (t < 0.4) FX.speedLines(g, t, { cx: 200, cy: 1150, count: 40, color: '#fff0d0', a: 0.35 * (1 - prog(t, 0.2, 0.4)), inner: 180 });
  { const [x, y] = P(c, X, 0, 0.55); dustBurst(g, x, y, prog(t, stopT - 0.04, stopT + 0.6), 0.9, '#c8a070'); }
  // magnifier slams over the lining: empty, no stamp
  const mk = prog(t, peek, peek + 0.18);
  if (mk > 0) { const land = ease.out(mk), mx = lerp(1250, 640, land), my = lerp(260, 640, land);
    g.save(); g.translate(mx, my); g.scale(lerp(1.35, 1, land), lerp(1.35, 1, land));
    magnifier(g, 0, 0, 235, 0.75, (g) => { g.fillStyle = '#1a1420'; g.fillRect(-300, -300, 600, 600); hatInside(g, 0, 10, 190, 120, { col: '#2a3a5a', empty: true });
      outlinedText(g, '?', 0, 10, { size: 150 * popK(t, peek + 0.12, 0.25), color: '#ff4a3a', sw: 18, shadow: false }); });
    g.restore(); }
  g.restore();
} });

// ---------------------------------------------------------------- s13 "Huge fine."
registerShot('s13', { draw(g, t, info) {
  const huge = rel(info, 25.6) - 0.08, fine = rel(info, 25.9) - 0.04, u = u01(t, info);
  const c = shopCam({ x: 0.75, y: 2.05, z: lerp(-0.75, -0.45, u), f: 1450, cy: E.H * 0.31 });
  const gulp = prog(t, fine + 0.35, fine + 0.7), dip = Math.sin(gulp * Math.PI) * 6;
  const [sx, sy] = shake(t, 22 * (1 - prog(t, huge + 0.12, huge + 0.45)) * (t > huge + 0.12 ? 1 : 0), 30, 4);
  g.save(); g.translate(sx, sy);
  hatShop(g, c, t, { items: [hatterAt(c, t, { X: 0.85, pose: { ...BP.stand, head: [0, -208 + dip] }, expr: t > fine ? 'shocked' : 'worried', look: [0, 0.8], sweat: 0.3 + 0.7 * prog(t, fine, fine + 0.5), front: true })] });
  // the scroll: slams down rolled, then unrolls toward us off the bottom of frame
  const cx = 540, cy = 1080;
  const drop = ease.in(prog(t, huge - 0.15, huge + 0.12)), y0 = lerp(-300, cy - 30, drop), un = ease.out(prog(t, fine, fine + 0.55));
  if (t > huge - 0.15) {
    const w = 640, h = 60 + un * 1400;
    bill(g, cx, y0, w, h, { title: 'FINE', rot: -0.03, lines: 12 });
    if (un > 0.2) { const k = popK(t, fine + 0.12, 0.3); popAt(g, cx, y0 + 150, k, (g) => outlinedText(g, '£££££', cx, y0 + 150, { size: 130, color: '#c0281e', sw: 16, shadow: false, stroke: '#fbf0d6' })); }
    dustBurst(g, cx, y0 + 20, prog(t, huge + 0.12, huge + 0.7), 1.1, '#e8d0a0');
  }
  g.restore();
} });

// ---------------------------------------------------------------- s14 "Wear one?" golden street
export const goldenStreet = (g, c, t, items) => georgianStreet(g, c, t, { tod: 0.3, houses: [-3, 3], items, doors: ['#1d2a4a', '#2a5a3a', '#7a1f2a', '#1a1a1a'], lamps: [-5.2, 6.4] });
registerShot('s14', { draw(g, t, info) {
  const u = u01(t, info), tap = rel(info, 27.1) + 0.12;
  const c = cam3({ x: lerp(-0.7, -0.35, u), y: 1.3, z: GF - 6.0, f: 1350, cy: E.H * 0.47 });
  const walking = t < tap, SX = lerp(-1.8, -0.4, ease.out(prog(t, 0, tap + 0.1)));
  const sam = bean(c, SX, 5.0, { scale: 1.05, char: SAM, facing: 1, front: !walking, pose: walking ? walkPose(t, 11, 0.9) : posesB(t, [[tap, BP.stand], [tap + 0.05, BP.stand]]), expr: t > tap ? 'surprised' : 'smile', look: t > tap ? [-1, 0] : [1, 0], t, blink: blinkAt(t, 2.8) });
  const TX = lerp(-4.2, SX - 0.85, ease.out(prog(t, 0.1, tap - 0.05)));
  const taxman = bean(c, TX, 5.35, { scale: 1.12, char: TAXMAN, facing: 1, pose: t < tap - 0.25 ? walkPose(t, 14, 1) : posesB(t, [[tap - 0.25, BP.stand], [tap - 0.18, { ...BP.reach, hF: [68, -176] }], [tap + 0.2, BP.point]], 0.12), expr: 'smirk', look: [1, 0], t });
  goldenStreet(g, c, t, [sam, taxman]);
  // tap marks on Sam's shoulder
  const tk = prog(t, tap, tap + 0.3); if (tk > 0 && tk < 1) { const [x, y, k] = P(c, SX - 0.1, 1.55, 5.0); g.strokeStyle = alpha('#ffffff', 1 - tk); g.lineWidth = 6; g.lineCap = 'round'; for (const a of [-2.4, -1.9, -1.4]) { g.beginPath(); g.moveTo(x + Math.cos(a) * (0.12 + 0.1 * tk) * k, y + Math.sin(a) * (0.12 + 0.1 * tk) * k); g.lineTo(x + Math.cos(a) * (0.22 + 0.12 * tk) * k, y + Math.sin(a) * (0.22 + 0.12 * tk) * k); g.stroke(); } }
} });

// ---------------------------------------------------------------- s15 "Also a fine." Sam close-up, hat jumps off his head
registerShot('s15', { draw(g, t, info) {
  const fine = rel(info, 28.38) - 0.06, slap = fine - 0.12, u = u01(t, info);
  goldenStreet(g, cam3({ x: lerp(0.5, 0.8, u), y: 3.4, z: GF - 4.2, f: 1250, cy: E.H * 0.42 }), t, []);
  g.fillStyle = alpha('#3a1a10', 0.22); g.fillRect(0, 0, E.W, E.H);
  const jump = t > fine ? Math.max(0, Math.sin((t - fine) * 5.2)) * 1.5 * Math.exp(-(t - fine) * 1.6) : 0;
  const [sx, sy] = shake(t, 12 * (1 - prog(t, slap, slap + 0.25)) * (t > slap ? 1 : 0), 30, 2);
  g.save(); g.translate(sx, sy);
  const z = lerp(1.0, 1.06, u); g.translate(540, 760); g.scale(z, z); g.translate(-540, -760);
  bigBean(g, 500, 600, 270, { char: SAM, pose: { ...BP.stand, eF: [34, -150], hF: [40, -150] }, expr: t > fine ? 'shocked' : 'neutral', look: t > slap ? [0.4, 0.7] : [0.5, 0], t, blink: blinkAt(t, 2.9), hatLift: jump, hatTilt: jump * 0.25 });
  // the Taxman's sleeve slaps a small FINE note into Sam's hand from the right
  const sl = ease.out(prog(t, slap - 0.25, slap)), back = ease.inOut(prog(t, slap + 0.25, slap + 0.6));
  const nx = lerp(1300, 900, sl), ny = 1080;
  if (t > slap - 0.25) { const ax = lerp(nx, 1400, back);
    bill(g, nx, ny - 40, 230, 250, { title: 'FINE', rot: -0.12, lines: 4 }); outlinedText(g, '£', nx - 25, ny + 130, { size: 76, color: '#c0281e', sw: 0.01, shadow: false, stroke: '#fbf0d6' });
    if (back < 1) { g.fillStyle = '#5b2f73'; g.strokeStyle = INK; g.lineWidth = 8; rr(g, ax + 70, ny - 10, 700, 120, 50); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(ax + 60, ny + 50, 46, 38, 0, 0, 7); g.fill(); } }
  if (t > slap) { const k = prog(t, slap, slap + 0.25); if (k < 1) { g.strokeStyle = alpha('#ffffff', 1 - k); g.lineWidth = 7; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = i * 1.05; g.beginPath(); g.moveTo(nx + Math.cos(a) * (90 + 60 * k), ny + Math.sin(a) * (90 + 60 * k)); g.lineTo(nx + Math.cos(a) * (130 + 80 * k), ny + Math.sin(a) * (130 + 80 * k)); g.stroke(); } } }
  g.restore();
} });

// ---------------------------------------------------------------- s16 "But fake the stamp?" attic, forger at work
const COPY = { head: [10, -200], sh: [2, -168], hip: [0, -100], eF: [30, -130], hF: [44, -112], eB: [14, -130], hB: [26, -110], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] };
registerShot('s16', { draw(g, t, info) {
  const fake = rel(info, 29.2) - 0.05, stp = rel(info, 29.82) - 0.05, u = u01(t, info);
  withCam(g, { z: lerp(1.04, 1.26, u), cy: 1130, y: lerp(0, 30, u) }, (g) => {
    attic(g, t, { forger: (g) => { const wob = Math.sin(t * 18) * 2;
      drawBean(g, { x: 560, y: 1390, s: 2.0, char: FORGER, facing: 1, front: true, pose: breatheB({ ...COPY, hF: [44 + wob, -112 + Math.cos(t * 23) * 2] }, t, 0.6), expr: 'determined', look: [0.3, 0.9], t, blink: blinkAt(t, 3.1) }); } });
    // quill in his hand, scratching
    quill(g, 690 + Math.sin(t * 18) * 5, 1222 + Math.cos(t * 23) * 3, 0.55, 0.45);
  });
  // magnifier slides in over the copy on "fake"; the fake ticket glows on "stamp"
  const mk = ease.out(prog(t, fake, fake + 0.28));
  if (mk > 0) { const mx = lerp(-260, 290, mk), my = lerp(640, 600, mk);
    magnifier(g, mx, my, 205, 0.8, (g) => { g.fillStyle = '#e8dcc0'; g.fillRect(-300, -300, 600, 600);
      g.save(); g.beginPath(); g.rect(-220, -200, 440 * clamp(0.35 + 0.65 * prog(t, fake, stp + 0.3)), 400); g.clip(); dutyTicket(g, 0, 0, 340, -0.06, { fake: true, glowA: 0.6 * prog(t, stp, stp + 0.3) }); g.restore();
      const nx = lerp(-150, 150, prog(t, fake, stp + 0.3)); quill(g, nx + Math.sin(t * 30) * 6, 40 + Math.cos(t * 26) * 8, 0.8, 0.5); });
  }
} });

// ---------------------------------------------------------------- s17 "That was a hanging crime." DEATH stamp, noose, candle out
registerShot('s17', { draw(g, t, info) {
  const hang = rel(info, 31.4) - 0.06, crime = rel(info, 31.76), out = crime + 0.32, u = u01(t, info);
  const sway = Math.sin((t - hang) * 3.0) * 0.3 * Math.exp(-Math.max(0, t - hang) * 0.5);
  const nA = ease.out(prog(t, hang - 0.2, hang + 0.2)), nx = lerp(1350, 620, ease.out(prog(t, hang - 0.3, hang + 0.6)));
  const lit = 1 - ease.in(prog(t, out, out + 0.22));
  const [sx, sy] = shake(t, 16 * (1 - prog(t, hang, hang + 0.3)) * (t > hang ? 1 : 0), 30, 6);
  g.save(); g.translate(sx, sy);
  withCam(g, { z: lerp(1.08, 1.16, u), x: lerp(40, 20, u), y: lerp(-90, -110, u), rot: lerp(-0.03, 0.0, u) }, (g) => {
    forgerDesk(g, t, { copy: 1, quillAt: [1000, 1300], quillShake: 0, candleLit: lit, cold: lerp(0.5, 0.85, ease.out(prog(t, hang - 0.1, hang + 0.3))), noose: { x: nx, y: 380, s: 1.9, a: 0.85 * nA, sway } });
    // DEATH stamp on the forged ticket
    stamp(g, 720, 1000, prog(t, hang, hang + 0.14), 'DEATH', '#d8202a', -0.2, 110);
    // smoke wisp from the dead candle
    const sm = prog(t, out, out + 1.3); if (sm > 0 && sm < 1) { g.save(); g.globalAlpha *= 0.55 * (1 - sm); g.strokeStyle = '#aab0c8'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath();
      for (let i = 0; i <= 24; i++) { const yy = 1335 - i * 18 * (0.3 + 0.9 * sm), xx = 110 + Math.sin(i * 0.5 - t * 5) * 16 * (i / 24); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.restore(); }
  });
  g.restore();
  const fl = prog(t, hang, hang + 0.3); if (fl > 0 && fl < 1) { g.fillStyle = alpha('#ff2a2a', 0.22 * (1 - fl)); g.fillRect(0, 0, E.W, E.H); }
} });
