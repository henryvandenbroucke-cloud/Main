// s09–s13: the decree + seal, the merchant's tall stack, the courtier's smaller stack, the peasant's kopeck at the gate
// (three entries, three flicks), and paying up: the guard hands over the token, which spins up toward the camera.
import { E, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, beanHead, bigBean, BP, blinkAt, INK } from '../lib/bean.js';
import { outlinedText, popK, popAt, focusLines } from '../lib/ui.js';
import { candle } from '../lib/ui2.js';
import { shot, decree, waxSeal, rubleStack, silverCoin, kopeck, token } from '../lib/beard.js';
import { moscow, zoomAt } from '../sets/moscow.js';
import { MERCHANT, COURTIER, PEASANT, GUARD } from '../cast.js';

// ---------------------------------------------------------------- s09 "Then came the tax."
function desk(g, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#3a2216', '#5a3420', '#3a2014']); g.fillRect(-400, -400, E.W + 800, E.H + 800);
  g.strokeStyle = alpha('#2a1408', 0.5); g.lineWidth = 4; for (let y = -300; y < E.H + 300; y += 90) { g.beginPath(); g.moveTo(-400, y); g.bezierCurveTo(200, y + 20, 700, y - 20, E.W + 400, y + 10); g.stroke(); }
  candle(g, 140, 560, 130, 1, t, 1);
  g.fillStyle = '#1a1a2a'; rr(g, 860, 1180, 120, 90, 20); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();   // inkwell
  g.strokeStyle = '#f4efe2'; g.lineWidth = 6; g.beginPath(); g.moveTo(920, 1180); g.quadraticCurveTo(960, 1000, 1040, 900); g.stroke();
}
shot('s09', (g, t, info) => {
  const T0 = info.shot.start, tax = 17.84 - T0;
  const z = lerp(1.0, 1.12, ease.out(prog(t, 0, info.dur))) + 0.05 * ease.out(prog(t, tax, tax + 0.2));
  const [sx, sy] = shake(t, 20 * prog(t, tax, tax + 0.05) * (1 - prog(t, tax + 0.05, tax + 0.4)), 30, 4);
  g.save(); g.translate(sx, sy);
  zoomAt(g, 540, 820, z, (g) => {
    desk(g, t);
    decree(g, 540, 800, 620, { rot: -0.04, lines: prog(t, 0, tax - 0.05) });
    // seal stamp comes down
    const d = prog(t, tax - 0.35, tax), up = prog(t, tax + 0.15, tax + 0.6);
    if (t > tax) waxSeal(g, 690, 1090, 82, prog(t, tax, tax + 0.18));
    if (d > 0 && up < 1) { const y = lerp(380, 1010, ease.in(d)) - lerp(0, 700, ease.inOut(up));
      g.save(); g.translate(690, y); g.fillStyle = '#c8922e'; rr(g, -70, -40, 140, 50, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
      g.fillStyle = '#5a3420'; rr(g, -22, -260, 44, 230, 18); g.fill(); g.stroke(); g.beginPath(); g.arc(0, -270, 42, 0, 7); g.fill(); g.stroke(); g.restore(); }
    if (t > tax) { const k = prog(t, tax, tax + 0.5); g.strokeStyle = alpha('#ffffff', 1 - k); g.lineWidth = 8; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.beginPath(); g.moveTo(690 + Math.cos(a) * (100 + k * 60), 1090 + Math.sin(a) * (100 + k * 60)); g.lineTo(690 + Math.cos(a) * (130 + k * 110), 1090 + Math.sin(a) * (130 + k * 110)); g.stroke(); } }
  });
  g.restore();
  g.fillStyle = radGrad(g, 540, 820, 300, 1100, [alpha('#000', 0), alpha('#000', 0.55)]); g.fillRect(0, 0, E.W, E.H);
});

// ---------------------------------------------------------------- s10 / s11: the stacks
function stackShot(g, t, info, o) {
  const { ch, n, n0, words, ghost = 0, flip = false } = o;
  const u = ease.inOut(prog(t, 0, info.dur));
  const cam = { x: lerp(60, 90, u), y: -10, z: lerp(1.12, 1.18, u), cy: 1000 };
  moscow(g, cam, t, { gate: true, after: (g) => {
    const grow = ease.inOut(prog(t, words[0], words[1]));
    const sxp = 700, sy = 1240, r = 115;
    if (ghost > 0) { g.save(); g.globalAlpha *= 0.28; g.setLineDash([16, 14]); g.strokeStyle = '#ffffff'; g.lineWidth = 6; rr(g, sxp - r - 6, sy - ghost * r * 0.2 - r * 0.4, r * 2 + 12, ghost * r * 0.2 + r * 0.8, 20); g.stroke(); g.restore(); }
    const top = rubleStack(g, sxp, sy, r, n0 + (n - n0) * grow);
    if (grow > 0 && grow < 1) FX.sparkle(g, sxp + 60, top - 20, 40, '#ffffff', 0.8);
    const worried = grow > 0.5;
    drawBean(g, { x: 290, y: 1250, s: 2.1, facing: 1, char: ch, pose: worried ? BP.handsOnHead : BP.hipsHands, expr: worried ? 'shocked' : 'smirk', look: [1, worried ? -1 : 0], t, blink: blinkAt(t, 2.8), sweat: worried ? prog(t, words[1] - 0.3, words[1] + 0.8) : 0 });
  } });
}
shot('s10', (g, t, info) => { const T0 = info.shot.start; stackShot(g, t, info, { ch: MERCHANT, n: 26, n0: 0, words: [19.70 - T0, 20.90 - T0] }); });
shot('s11', (g, t, info) => { const T0 = info.shot.start; stackShot(g, t, info, { ch: COURTIER, n: 16, n0: 0, words: [21.75 - T0, 22.45 - T0], ghost: 26 }); });

// ---------------------------------------------------------------- s12 "Peasants: a kopeck every time they entered a town."
shot('s12', (g, t, info) => {
  const T0 = info.shot.start, flicks = [23.82, 24.64, 25.32].map((w) => w - T0);
  const u = ease.inOut(prog(t, 0, info.dur));
  const cam = { x: lerp(-10, 20, u), y: -40, z: lerp(1.16, 1.22, u), cy: 1000 };
  // each cycle: walk up (0.45 s), flick, walk into the gate, then whoosh back to the start
  const cyc = flicks.map((f) => ({ a: f - 0.5, f, b: f + 0.35 }));
  let px = 240, pa = 1, walking = false, ci = -1;
  cyc.forEach((c, i) => { if (t >= c.a - 0.15) { ci = i; } });
  if (ci >= 0) { const c = cyc[ci]; if (t < c.f) { px = lerp(240, 420, ease.out(prog(t, c.a, c.f))); walking = true; } else if (t < c.b) px = 420; else { px = lerp(420, 560, ease.in(prog(t, c.b, c.b + 0.3))); pa = 1 - prog(t, c.b + 0.15, c.b + 0.3); walking = true; } }
  moscow(g, cam, t, { gate: true, after: (g) => {
    // tally marks on the wall
    const n = flicks.filter((f) => t > f).length; g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = 290 + i * 26; g.beginPath(); g.moveTo(x, 1040); g.lineTo(x - 6, 1110); g.stroke(); }
    // guard with an open palm
    drawBean(g, { x: 760, y: 1250, s: 1.95, facing: -1, char: GUARD, pose: { ...BP.stand, eF: [30, -150], hF: [56, -146] }, expr: n > 0 ? 'happy' : 'neutral', look: [-1, 0], t });
    // peasant
    const step = walking ? Math.sin(t * 18) : 0, pose = { ...BP.stand, kF: [6 + step * 10, -50], fF: [3 + step * 22, 0], kB: [-6 - step * 10, -50], fB: [-11 - step * 22, 0] };
    const flickNow = cyc.some((c) => t > c.f - 0.1 && t < c.f + 0.2);
    if (flickNow) { pose.eF = [30, -160]; pose.hF = [50, -190]; }
    drawBean(g, { x: px, y: 1250, s: 1.85, facing: 1, char: PEASANT, pose, expr: n >= 2 ? 'worried' : 'neutral', look: [1, 0], t, alpha: pa });
    // kopeck arcs into the guard's palm
    cyc.forEach((c) => { const k = prog(t, c.f - 0.05, c.f + 0.3); if (k > 0 && k < 1) { const x = lerp(420 + 70 * 1.85, 760 - 76 * 1.95, k), y = lerp(1250 - 190 * 1.85, 1250 - 146 * 1.95, k) - Math.sin(k * Math.PI) * 160; kopeck(g, x, y, 22, t * 20); }
      if (t > c.f + 0.3 && t < c.f + 0.7) FX.sparkle(g, 760 - 76 * 1.95, 1250 - 160 * 1.95, 30, '#ffd8a0', 0.9); });
    // whoosh lines when he "goes again"
    cyc.forEach((c) => { const k = prog(t, c.b + 0.3, c.b + 0.55); if (k > 0 && k < 1 && c !== cyc[2]) { g.strokeStyle = alpha('#ffffff', 0.7 * (1 - k)); g.lineWidth = 8; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(260 + i * 50, 950 + i * 40); g.lineTo(380 + i * 50, 950 + i * 40); g.stroke(); } } });
  } });
});

// ---------------------------------------------------------------- s13 "Pay up, and you got this:"
shot('s13', (g, t, info) => {
  const T0 = info.shot.start, pay = 25.80 - T0, got = 27.16 - T0, thisW = 27.36 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  const cam = { x: 20, y: -40, z: lerp(1.2, 1.3, u), cy: 1000 };
  const fly = ease.inOut(prog(t, thisW - 0.15, info.dur));
  moscow(g, cam, t, { gate: true, after: (g) => {
    const giveK = ease.inOut(prog(t, got - 0.6, got));
    drawBean(g, { x: 770, y: 1250, s: 1.95, facing: -1, char: GUARD, pose: { ...BP.stand, eF: [30, -150], hF: [lerp(40, 64, giveK), -150] }, expr: 'smile', look: [-1, 0], t });
    const payK = ease.out(prog(t, 0, 0.4)) * (1 - ease.in(prog(t, pay + 0.6, pay + 0.9)));
    drawBean(g, { x: 300, y: 1250, s: 2.05, facing: 1, char: MERCHANT, pose: { ...BP.stand, eF: [32, -150], hF: [lerp(10, 66, Math.max(payK, giveK * 0.8)), lerp(-100, -150, Math.max(payK, giveK * 0.8))] }, expr: t > got ? 'happy' : 'neutral', look: [1, 0], t, blink: blinkAt(t, 3) });
    // ruble goes from merchant to guard
    const rk = prog(t, pay + 0.1, pay + 0.6); if (rk > 0 && rk < 1) silverCoin(g, lerp(300 + 86 * 2.05, 770 - 84 * 1.95, rk), 1250 - 150 * 2.0 - Math.sin(rk * Math.PI) * 120, 26);
  } });
  // token: in the guard's hand, then spins up to the camera
  const hx0 = 770 - 84 * 1.95, hy0 = 1250 - 160 * 1.95;
  const sc = cam.z, cx0 = 540 + (hx0 - 540 - cam.x * 0.85) * (1 + (sc - 1) * 0.85), cy0 = 1000 + (hy0 - 1000 - cam.y * 0.85) * (1 + (sc - 1) * 0.85);
  if (t > got - 0.6) { const x = lerp(cx0, 540, fly), y = lerp(cy0, 780, fly), r = lerp(34, 330, ease.in(fly));
    if (fly > 0) { g.fillStyle = alpha('#1a0c14', 0.5 * fly); g.fillRect(0, 0, E.W, E.H); glow(g, x, y, r * 2, '#ffb870', 0.5 * fly); }
    token(g, x, y, r, { spin: fly * Math.PI * 2, shine: fly });
    if (fly > 0) focusLines(g, 540, 780, 0.5 * fly, 9, 400); }
});
