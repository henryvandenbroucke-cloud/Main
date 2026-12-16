// s18–s23: one problem (go should be green everywhere), the 1973 Official's sneaky fix, the hue slider pushed to the
// bluest legal green, "technically green / officially blue" (gauge + 青 seal, no caption-duplicating text), high-five.
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, mix, rr, glow, linGrad, radGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { bigBean, BP, breatheB, blinkAt, INK } from '../lib/bean.js';
import { POSES } from '/engine/rig2d.js';
import { outlinedText, popK, popAt, card, bulb, qmark } from '../lib/ui.js';
import { bean } from '../lib/wt.js';
import { P } from '../lib/p3.js';
import { GO, lamp, carSignal, hueSlider, sliderCol, globe } from '../lib/light.js';
import { W, rel, u01, studioBack, badge, tick, aoStamp, warnSign, confetti } from '../lib/blue.js';
import { crossing, crossCam } from '../sets/crossing.js';
import { office, officeCam } from '../sets/office.js';
import { SAM, KENJI, OFFICIAL } from '../cast.js';

const LIMIT = 0.62;   // where the legal green range ends on the slider
const blendPose = (a, b, k) => { const o = {}; for (const key in a) o[key] = [lerp(a[key][0], b[key][0], k), lerp(a[key][1], b[key][1], k)]; return o; };

// ---------------------------------------------------------------- s18 "One problem." Kenji's smile drops, a warning sign pops
registerShot('s18', { draw(g, t, info) {
  const u = u01(t, info), pr = rel(info, W.problem);
  const c = crossCam({ x: lerp(0.05, 0.2, u), y: 2.0, z: lerp(0.7, 1.1, ease.inOut(u)), f: 1150, cy: E.H * 0.55 });
  crossing(g, c, t, { tod: 0.66, state: 'go', goCol: GO.ao, ped: false });
  g.fillStyle = linGrad(g, 0, E.H * 0.35, 0, E.H, [alpha('#120c28', 0), alpha('#120c28', 0.55)]); g.fillRect(0, 0, E.W, E.H);
  const [sx, sy] = shake(t, 8 * (t > pr ? 1 - prog(t, pr + 0.05, pr + 0.3) : 0), 20, 6);
  g.save(); g.translate(sx, sy);
  bigBean(g, 400, 930, 170, { char: KENJI, pose: BP.stand, expr: t < pr ? 'smile' : 'worried', look: t < pr ? [0.1, 0] : [0.7, -0.4], t, talk: t > 0.1 && t < 0.4 ? 1 : 0, blink: blinkAt(t + 1.1) });
  g.restore();
  warnSign(g, 800, 520, 130, prog(t, pr - 0.06, pr + 0.3), 0.08);
} });

// ---------------------------------------------------------------- s19 around the world "go" is green — Japan's dot is aqua
const WORLD = [[-100, 40], [-102, 22], [-98, 56], [-50, -10], [-70, -33], [-2, 53], [2, 46], [12, 50], [24, 55], [30, 27], [37, 0], [18, -30], [60, 55], [78, 22], [104, 14], [110, 34], [128, 36], [135, -25], [174, -41]];
const JAPAN = [139, 36];
registerShot('s19', { draw(g, t, info) {
  const u = u01(t, info), wd = rel(info, W.world), gr = rel(info, W.green4);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0c1430', '#1a2450', '#0c1430']); g.fillRect(0, 0, E.W, E.H);
  FX.stars(g, t, { count: 70, area: [0, 0, E.W, E.H], color: alpha('#ffffff', 0.6) });
  const rot = lerp(0.04, -0.36, ease.inOut(u)), z = lerp(0.96, 1.06, ease.inOut(u));
  g.save(); g.translate(540, 760); g.scale(z, z); g.translate(-540, -760);
  const dots = WORLD.map(([lo, la], i) => [lo, la, GO.green]).filter((d, i) => t > wd - 0.1 + i * 0.07);
  const jp = popK(t, gr - 0.6, 0.3); if (jp > 0) dots.push([JAPAN[0], JAPAN[1], GO.ao]);
  globe(g, 540, 760, 400, rot, dots, t);
  // ring around Japan on "green"
  if (t > gr) { const a = JAPAN[0] * Math.PI / 180 + rot * Math.PI * 2, b = JAPAN[1] * Math.PI / 180, px = 540 + Math.sin(a) * Math.cos(b) * 400, py = 760 - Math.sin(b) * 400;
    if (Math.cos(a) > 0) { FX.rings(g, px, py, t - gr, { count: 2, r0: 30, r1: 130, color: '#bff6ff', a: 0.8, speed: 1.3, w: 5 });
      const k = popK(t, gr + 0.15, 0.3); if (k > 0) popAt(g, px + 120, py - 150, k, (g) => qmark(g, px + 120, py - 150, 0.55, 0.15)); } }
  g.restore();
  // a green "GO" lamp floats at the top as the world rule
  const kl = popK(t, rel(info, W.go2) - 0.05, 0.3); if (kl > 0) popAt(g, 540, 220, kl, (g) => { card(g, 400, 120, 280, 200, { r: 40 }); lamp(g, 540, 220, 64, GO.green, 1, { noGlow: true }); });
} });

// ---------------------------------------------------------------- s20 1973: the Official in his office, 1973 badge, sly hand rub + idea bulb
registerShot('s20', { draw(g, t, info) {
  const u = u01(t, info), yr = rel(info, W.y1973), sn = rel(info, W.sneaky), fx = rel(info, W.fix);
  const c = officeCam({ x: lerp(-0.2, -0.45, u), y: 1.5, z: lerp(-0.9, -0.2, ease.inOut(u)), f: 1150, cy: E.H * 0.47 });
  const rub = t > sn - 0.2, w = Math.sin(t * 22) * 6;
  const RUB = { head: [8, -204], sh: [2, -172], hip: [0, -100], eF: [22, -150], hF: [12 + w, -172], eB: [-14, -150], hB: [0 - w, -172], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] };
  const pose = rub ? blendPose(POSES.stand, RUB, ease.inOut(prog(t, sn - 0.2, sn + 0.1))) : POSES.stand;
  const off = bean(c, -0.6, 2.3, { char: OFFICIAL, pose: breatheB(pose, t, 0.6), expr: rub ? 'smirk' : 'neutral', look: rub ? [0.5, 0.1] : [0.2, 0], t, facing: 1, talk: 0, blink: blinkAt(t + 0.5) });
  office(g, c, t, { items: [off], deskX: 1.0, deskZ: 2.6 });
  badge(g, 540, 200, '1973', prog(t, yr - 0.06, yr + 0.25), { fill: '#e8343a', size: 84, rot: -0.04 });
  const [hx, hy, hk] = P(c, -0.6, 2.0, 2.3);
  const kb = popK(t, fx - 0.05, 0.3); if (kb > 0) popAt(g, hx + 0.75 * hk, hy - 0.1 * hk, kb, (g) => bulb(g, hx + 0.75 * hk, hy - 0.1 * hk, 1.0, 1, t));
} });

// ---------------------------------------------------------------- s21 the slider: keep it green… then push to the bluest green at the legal limit
registerShot('s21', { draw(g, t, info) {
  const u = u01(t, info), kp = rel(info, W.keep), g5 = rel(info, W.green5), bl = rel(info, W.BLUEST);
  studioBack(g, t, '#eaf2ff', '#a8c4e6', 520);
  const push = ease.inOut(prog(t, bl - 0.3, bl + 0.45)), wig = 0.05 * Math.sin(prog(t, g5, g5 + 0.6) * Math.PI * 2);
  const knob = clamp(wig + LIMIT * push + 0.02 * Math.sin(prog(t, bl + 0.45, bl + 0.75) * Math.PI) * -1);
  const hit = prog(t, bl + 0.4, bl + 0.45) * (1 - prog(t, bl + 0.45, bl + 0.8));
  const [sx, sy] = shake(t, 10 * hit, 24, 7); g.save(); g.translate(sx, sy);
  const z = lerp(1.0, 1.06, ease.inOut(u)); g.save(); g.translate(540, 760); g.scale(z, z); g.translate(-540, -760);
  // the lamp updates live
  g.fillStyle = '#2a2c36'; rr(g, 300, 260, 480, 480, 70); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  lamp(g, 540, 500, 190, sliderCol(knob), 1);
  const ks = popK(t, kp - 0.1, 0.35); if (ks > 0) popAt(g, 540, 990, ks, (g) => {
    hueSlider(g, 540, 990, 860, knob, { h: 76, limit: LIMIT });
    // colour ends (no words: the captions say them)
    const lx = 540 - 430 + 860 * LIMIT; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(lx, 900); g.lineTo(lx - 22, 862); g.lineTo(lx + 22, 862); g.closePath(); g.fill(); g.stroke();
  });
  if (t > bl + 0.42) FX.rings(g, 540 - 430 + 860 * LIMIT, 990, t - bl - 0.42, { count: 2, r0: 50, r1: 220, color: '#ffffff', a: 0.7, speed: 1.6, w: 6 });
  g.restore(); g.restore();
} });

// ---------------------------------------------------------------- s22 technically green (gauge needle in the green zone) / officially blue (青 seal)
function gauge(g, x, y, r, v, k) {
  if (k <= 0) return; g.save(); const s = ease.outBack(clamp(k)); g.translate(x, y); g.scale(s, s);
  card(g, -r - 40, -r - 40, 2 * r + 80, r + 120, { r: 40 });
  const n = 40; for (let i = 0; i < n; i++) { const a0 = Math.PI + (i / n) * Math.PI, a1 = Math.PI + ((i + 1) / n) * Math.PI;
    g.beginPath(); g.arc(0, 30, r, a0, a1 + 0.01); g.strokeStyle = sliderCol(i / (n - 1)); g.lineWidth = 46; g.stroke(); }
  g.beginPath(); g.arc(0, 30, r + 23, Math.PI, 0); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.beginPath(); g.arc(0, 30, r - 23, Math.PI, 0); g.stroke();
  const la = Math.PI + LIMIT * Math.PI; g.save(); g.setLineDash([10, 8]); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.moveTo(Math.cos(la) * (r - 30), 30 + Math.sin(la) * (r - 30)); g.lineTo(Math.cos(la) * (r + 30), 30 + Math.sin(la) * (r + 30)); g.stroke(); g.restore();
  const na = Math.PI + v * Math.PI; g.strokeStyle = INK; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 30); g.lineTo(Math.cos(na) * (r - 40), 30 + Math.sin(na) * (r - 40)); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(0, 30, 20, 0, 7); g.fill();
  g.restore();
}
registerShot('s22', { draw(g, t, info) {
  const u = u01(t, info), te = rel(info, W.tech), of = rel(info, W.offic);
  studioBack(g, t, '#eaf2ff', '#a8c4e6', 480);
  const z = lerp(1.04, 1.0, ease.inOut(u)); g.save(); g.translate(540, 700); g.scale(z, z); g.translate(-540, -700);
  g.fillStyle = '#2a2c36'; rr(g, 340, 210, 400, 400, 60); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  lamp(g, 540, 410, 160, sliderCol(LIMIT - 0.01), 1);
  // left: gauge, needle swings into the green zone just under the limit; a tick
  const gk = prog(t, te - 0.15, te + 0.15), nv = lerp(0.1, LIMIT - 0.04, ease.outBack(prog(t, te, te + 0.5)));
  gauge(g, 285, 960, 175, nv, gk); tick(g, 420, 840, 50, prog(t, te + 0.4, te + 0.65));
  // right: an official form; the 青 seal slams on "officially"
  const fk = popK(t, of - 0.3, 0.3); if (fk > 0) popAt(g, 800, 980, fk, (g) => { card(g, 640, 790, 320, 400, { r: 26 });
    g.strokeStyle = alpha(INK, 0.3); g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(675, 850 + i * 42); g.lineTo(925 - (i % 2) * 60, 850 + i * 42); g.stroke(); } });
  const sl = prog(t, of - 0.04, of + 0.18); aoStamp(g, 800, 1060, sl, 100, -0.18);
  if (sl >= 1) { const [sx, sy] = [0, 0]; FX.rings(g, 800, 1060, t - of - 0.18, { count: 1, r0: 90, r1: 200, color: '#1e78d8', a: 0.5 * (1 - prog(t, of + 0.2, of + 0.8)), speed: 1.5, w: 5 }); }
  g.restore();
} });

// ---------------------------------------------------------------- s23 everybody wins: Sam and Kenji high-five at the crossing, confetti
registerShot('s23', { draw(g, t, info) {
  const u = u01(t, info), ev = rel(info, W.everybody), wn = rel(info, W.wins);
  const c = crossCam({ x: lerp(-0.1, 0.0, u), y: 1.3, z: lerp(-0.85, -0.55, ease.inOut(u)), f: 1150, cy: E.H * 0.46 });
  const sw = ease.inOut(prog(t, wn - 0.45, wn - 0.05));
  const UP = { head: [6, -210], sh: [1, -176], hip: [0, -100], eF: [36, -206], hF: [58, -250], eB: [-12, -138], hB: [-10, -102], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] };
  const BACK = { head: [2, -208], sh: [-2, -174], hip: [0, -100], eF: [-12, -196], hF: [-30, -236], eB: [-12, -138], hB: [-10, -102], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] };
  const pose = t < wn - 0.05 ? blendPose(BACK, UP, sw) : (t < wn + 0.6 ? UP : blendPose(UP, POSES.cheer, ease.inOut(prog(t, wn + 0.6, wn + 0.9))));
  const items = [
    bean(c, -0.42, 1.6, { char: SAM, pose: breatheB(pose, t, 0.5), expr: t > wn ? 'happy' : 'smile', look: [1, -0.3], t, facing: 1, blink: blinkAt(t) }),
    bean(c, 0.42, 1.6, { char: KENJI, pose: breatheB(pose, t + 0.5, 0.5), expr: t > wn ? 'happy' : 'smile', look: [-1, -0.3], t, facing: -1, blink: blinkAt(t + 1.4) }),
  ];
  crossing(g, c, t, { tod: 0.66, state: 'go', goCol: GO.ao, ped: false, items });
  if (t > wn - 0.05) { const [x, y] = P(c, 0, 1.95, 1.55), k = 1 - prog(t, wn, wn + 0.4); FX.sparkle(g, x, y, 90 * k + 20, '#ffffff', 0.9 * k); FX.rings(g, x, y, t - wn, { count: 2, r0: 30, r1: 260, color: '#fff6c4', a: 0.7 * k, speed: 1.8, w: 6 }); }
  confetti(g, t, wn, { n: 110, seed: 7 });
} });
