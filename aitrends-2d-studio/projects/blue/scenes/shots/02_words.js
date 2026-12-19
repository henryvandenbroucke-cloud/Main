// s06–s11: "Why?" in the classroom, blue + green paint pouring into ONE bucket labelled 青, then the three everyday
// "blue" words (aoba, ao-ringo, aona) and all three stamped 青.
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, mix, rr, glow, linGrad, radGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { bigBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { outlinedText, popK, popAt, card, qmark } from '../lib/ui.js';
import { bean } from '../lib/wt.js';
import { cam3 } from '../lib/p3.js';
import { GO } from '../lib/light.js';
import { W, rel, u01, studioBack, tag, aoStamp, paintPot, bucket, leaf, apple, greens } from '../lib/blue.js';
import { classroom } from '../sets/school.js';
import { JP } from '../sets/street.js';
import { SAM, TEACHER } from '../cast.js';

// ---------------------------------------------------------------- s06 classroom: the Teacher taps 青; "?" on "Why?"
registerShot('s06', { draw(g, t, info) {
  const u = u01(t, info), why = rel(info, W.why);
  const c = cam3({ x: lerp(-1.0, -0.9, u), y: 1.5, z: lerp(6.2, 6.8, ease.inOut(u)), f: 1150, cy: E.H * 0.42 });
  const tap = Math.max(0, Math.sin(clamp((t - 0.9) / 0.5) * Math.PI));
  const pose = { head: [6, -208], sh: [1, -174], hip: [0, -100], eF: [34, -180], hF: [62, -214 + 10 * tap], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] };
  const teacher = bean(c, -1.45, 9.15, { char: TEACHER, pose: breatheB(pose, t, 0.6), expr: 'happy', look: [0.6, -0.2], t, facing: 1, talk: t > 0.3 && t < 1.4 ? 1 : 0, blink: blinkAt(t + 0.4) });
  classroom(g, c, t, { items: [teacher], board: (g, a, b, k) => {
    g.save(); g.fillStyle = alpha('#f4f4ea', 0.95); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 ${1.05 * k}px ${JP}`; g.fillText('青', lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5));
    g.font = `700 ${0.34 * k}px Fredoka`; g.fillText('AO', lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.93)); g.restore();
    if (tap > 0.6) FX.sparkle(g, lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.35), 26 * tap, '#ffffff', 0.9);
  } });
  const k = popK(t, why - 0.05, 0.3); if (k > 0) popAt(g, 860, 300, k, (g) => qmark(g, 860, 300, 1.15, 0.12));
} });

// ---------------------------------------------------------------- s07 blue + green pour into ONE bucket labelled 青
registerShot('s07', { draw(g, t, info) {
  const u = u01(t, info), one = rel(info, W.ONE), ao = rel(info, W.ao2), bl = rel(info, W.blue2), gr = rel(info, W.green2);
  studioBack(g, t, '#e9f4ff', '#b9d6f0', 800);
  const z = lerp(1.0, 1.06, ease.inOut(u)); g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
  const BX = 540, BY = 1020, PS = 210;
  const pb = ease.inOut(prog(t, bl - 0.35, bl - 0.05)) * (1 - ease.inOut(prog(t, info.dur - 0.35, info.dur))), pg = ease.inOut(prog(t, gr - 0.35, gr - 0.05));
  const fillB = prog(t, bl, bl + 0.8), fillG = prog(t, gr, gr + 0.6);
  const col = fillG > 0 ? mix(GO.blue, GO.ao, fillG) : GO.blue;
  bucket(g, BX, BY, 250, clamp(fillB + fillG), fillB > 0 ? col : '#d8dce4');
  // pots: rest on high shelves, tilt in toward the bucket
  const pots = [[250, 560, 1, GO.blue, 'BLUE', pb, bl], [830, 560, -1, GO.green, 'GREEN', pg, gr]];
  for (const [x, y, sd, c, lab, p, tw] of pots) {
    const a = sd * 1.0 * p, lx = x + sd * 0.69 * PS * p, ly = y + 0.15 * PS * p - 0.5 * PS * (1 - p);
    const pour = prog(t, tw - 0.02, tw + 0.15) * (t < info.dur - 0.05 ? 1 : 0);
    if (pour > 0 && p > 0.9) { g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = 34 * Math.min(1, pour * 2); g.beginPath(); g.moveTo(lx, ly);
      g.quadraticCurveTo(lerp(lx, BX, 0.55), ly - 40, BX + sd * -20, lerp(ly, BY - 140, clamp(pour * 1.5))); g.stroke();
      if (pour > 0.6) for (let i = 0; i < 5; i++) { const ang = i * 1.3 + t * 9; g.fillStyle = c; g.beginPath(); g.arc(BX + Math.cos(ang) * 60, BY - 150 - Math.abs(Math.sin(ang * 2)) * 40, 9, 0, 7); g.fill(); } }
    const kk = popK(t, 0.05 + (sd > 0 ? 0 : 0.12), 0.35); if (kk > 0) popAt(g, x, y, kk, (g) => paintPot(g, x, y, PS, c, lab, a));
  }
  // "1 WORD" sticker on ONE, glow on the 青 label on "ao"
  const k1 = popK(t, one - 0.05, 0.3); if (k1 > 0) popAt(g, 540, 230, k1, (g) => { card(g, 330, 150, 420, 160, { r: 50, fill: '#ffd23f' }); outlinedText(g, '1 WORD', 540, 234, { size: 92, color: '#ffffff', sw: 16 }); });
  const kg = Math.sin(prog(t, ao - 0.1, ao + 0.5) * Math.PI); if (kg > 0) glow(g, BX, BY + 30, 260, '#ffffff', 0.5 * kg);
  g.restore();
} });

// ---------------------------------------------------------------- s08–s10: aoba / ao-ringo / aona
function wordCard(g, t, info, wTag, word, sub, draw, enter, bg) {
  const u = u01(t, info), tg = rel(info, wTag);
  studioBack(g, t, bg[0], bg[1], 720);
  const z = lerp(1.0, 1.07, ease.inOut(u)); g.save(); g.translate(540, 760); g.scale(z, z); g.translate(-540, -760);
  const e = clamp(enter(t)); g.fillStyle = alpha(INK, 0.22 * e); g.beginPath(); g.ellipse(540, 940, 260 * e, 34 * e, 0, 0, 7); g.fill();
  draw(g, t, e);
  tag(g, 540, 1060, word, popK(t, tg - 0.06, 0.32) > 0 ? prog(t, tg - 0.06, tg + 0.26) : 0, { size: 84, rot: -0.04 });
  const ks = popK(t, tg + 0.18, 0.3); if (ks > 0) popAt(g, 540, 1168, ks, (g) => { outlinedText(g, '= ' + sub, 540, 1168, { size: 50, color: '#1e9bff', sw: 9 }); });
  g.restore();
}
registerShot('s08', { draw(g, t, info) {
  wordCard(g, t, info, W.aoba, 'AOBA', 'BLUE LEAF', (g, t, e) => {
    const x = lerp(-300, 540, ease.outBack(prog(t, 0, 0.55))), r = lerp(-1.2, -0.15, ease.out(prog(t, 0, 0.6))) + Math.sin(t * 2.4) * 0.05;
    leaf(g, x, 680 + Math.sin(t * 2) * 10, 330, r);
  }, (t) => prog(t, 0.2, 0.6), ['#eaffd8', '#a8e08a']);
} });
registerShot('s09', { draw(g, t, info) {
  wordCard(g, t, info, W.aoringo, 'AO-RINGO', 'BLUE APPLE', (g, t, e) => {
    const d = prog(t, 0, 0.7), y = d < 1 ? lerp(-200, 760, ease.outBounce ? ease.outBounce(d) : ease.out(d)) : 760, sq = 1 + 0.08 * Math.sin(prog(t, 0.45, 0.75) * Math.PI);
    g.save(); g.translate(540, y + 140); g.scale(sq, 1 / sq); g.translate(-540, -y - 140); apple(g, 540, y, 330, Math.sin(t * 1.6) * 0.06); g.restore();
  }, (t) => prog(t, 0.3, 0.6), ['#f2ffd8', '#c8e88a']);
} });
registerShot('s10', { draw(g, t, info) {
  wordCard(g, t, info, W.aona, 'AONA', 'BLUE GREENS', (g, t, e) => {
    const y = lerp(-300, 800, ease.outBack(prog(t, 0, 0.55))); greens(g, 540, y, 360, Math.sin(t * 2) * 0.05);
  }, (t) => prog(t, 0.2, 0.55), ['#e2ffe8', '#9ad8a8']);
} });

// ---------------------------------------------------------------- s11 all three stamped 青; Sam squints
registerShot('s11', { draw(g, t, info) {
  const b = rel(info, W.blueAll), u = u01(t, info);
  studioBack(g, t, '#e9f4ff', '#b9d6f0', 640);
  const [sx, sy] = shake(t, 12 * (1 - prog(t, b + 0.05, b + 0.3)) * (t > b ? 1 : 0), 22, 3);
  g.save(); g.translate(sx, sy);
  const z = lerp(1.04, 1.0, u); g.save(); g.translate(540, 470); g.scale(z, z); g.translate(-540, -640);
  const items = [[200, 450, (g) => leaf(g, 200, 450, 190, -0.2)], [540, 430, (g) => apple(g, 540, 440, 210, 0)], [880, 470, (g) => greens(g, 880, 520, 230, 0.05)]];
  items.forEach(([x, y, fn], i) => { const k = popK(t, i * 0.06, 0.25); if (k > 0) popAt(g, x, y, k, fn); aoStamp(g, x + 20, y + 10, prog(t, b - 0.06 + i * 0.07, b + 0.1 + i * 0.07), 95, [-0.25, 0.12, -0.08][i]); });
  g.restore();
  bigBean(g, 540, 1020, 190, { char: SAM, pose: BP.stand, expr: t > b ? 'suspicious' : 'neutral', look: [0, -0.9], t, headTilt: t > b ? -0.12 : 0 });
  g.restore();
} });
