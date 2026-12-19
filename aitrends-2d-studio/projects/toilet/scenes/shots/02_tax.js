// s03–s08: Rome AD 70, the empty treasury, "a LOT of cash", the Taxman's new taxes, the public urinals, Sam's question.
import { E, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, beanHead, BP, blinkAt, INK } from '../lib/bean.js';
import { popK, popAt, qmark, focusLines } from '../lib/ui.js';
import { shot } from '../lib/beard.js';
import { aureus, treasury, waxTablet, stink } from '../lib/rome.js';
import { romeStreet, palace, latrine, zoomAt, GY, HY } from '../sets/rome.js';
import { VESP, SAM, TAXMAN, FULLERS } from '../cast.js';

export function moth(g, x, y, s, t) { g.save(); g.translate(x, y); g.scale(s, s); const f = Math.sin(t * 40) * 0.6 + 0.4;
  g.fillStyle = '#efe6d4'; g.strokeStyle = INK; g.lineWidth = 3; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 18, -4, 20, 14 * f + 3, sx * 0.4, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = '#5a4a3a'; g.beginPath(); g.ellipse(0, 0, 6, 14, 0, 0, 7); g.fill(); g.restore(); }
const walk = (t, sp = 7) => { const a = Math.sin(t * sp); return { ...BP.stand, kF: [8 + a * 10, -50], fF: [10 + a * 22, a > 0 ? -6 * a : 0], kB: [-8 - a * 10, -50], fB: [-10 - a * 22, a < 0 ? 6 * a : 0], hF: [10 - a * 14, -100], hB: [-9 + a * 14, -100] }; };
export const WALK = walk;

// ---------------------------------------------------------------- s03 "Rome, around 70 AD."
shot('s03', (g, t, info) => {
  const u = ease.inOut(prog(t, 0, info.dur));
  const cam = { x: lerp(-60, 40, u), y: lerp(-260, -40, ease.out(prog(t, 0, info.dur))), z: lerp(1.0, 1.12, u), cy: 1000 };
  romeStreet(g, cam, t, { after: (g) => {
    drawBean(g, { x: lerp(120, 330, prog(t, 0, info.dur)), y: GY + 40, s: 1.35, facing: 1, char: FULLERS[0], pose: walk(t), expr: 'happy', t, blink: blinkAt(t, 2.8) });
    drawBean(g, { x: lerp(980, 760, prog(t, 0, info.dur)), y: GY + 70, s: 1.45, facing: -1, char: SAM, pose: walk(t + 0.4), expr: 'smile', look: [-1, 0], t });
    drawBean(g, { x: 560, y: GY + 10, s: 1.1, facing: 1, char: FULLERS[2], pose: BP.talk, expr: 'happy', t, talk: Math.max(0, Math.sin(t * 8)) * 0.5 });
  } });
});

// ---------------------------------------------------------------- s04 "Emperor Vespasian needs cash."
shot('s04', (g, t, info) => {
  const T0 = info.shot.start, needs = 9.40 - T0, cash = 9.72 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  palace(g, { x: lerp(-30, 20, u), y: 40, z: lerp(1.12, 1.24, u), cy: 1100 }, t, { after: (g) => {
    const open = ease.out(prog(t, needs - 0.3, needs + 0.15));
    drawBean(g, { x: 330, y: HY + 120, s: 2.0, facing: 1, char: VESP, pose: open > 0.5 ? BP.handsOnHead : BP.reach, expr: open > 0.5 ? 'shocked' : 'happy', look: [1, 0.4], t, blink: blinkAt(t, 3) });
    treasury(g, 730, HY + 130, 330, open);
    if (open > 0.5) { const p = prog(t, needs + 0.1, needs + 1.6); FX.dust(g, t, { count: 10, color: '#d8c8a8' });
      g.fillStyle = alpha('#c8b8a0', 0.5 * (1 - p)); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(730 + (i - 2.5) * 40 * (1 + p), HY - 90 - p * 140 - i * 8, 30 + p * 40, 0, 7); g.fill(); }
      moth(g, 730 + Math.sin(t * 5) * 60 * p, HY - 80 - p * 420, 2.2, t); }
  } });
});

// ---------------------------------------------------------------- s05 "A LOT of cash."
shot('s05', (g, t, info) => {
  const T0 = info.shot.start, lot = 10.84 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  palace(g, { x: 0, y: 40, z: 1.3, cy: 1000 }, t);
  g.fillStyle = alpha('#2a1040', 0.35); g.fillRect(0, 0, E.W, E.H);
  bigBean(g, 300, lerp(1030, 1000, u), 200, { char: VESP, facing: 1, expr: 'happy', look: [0.6, -0.8], t, blink: false });
  const bk = popK(t, lot - 0.12, 0.35);
  popAt(g, 700, 620, bk, (g) => {
    for (const [x, y, r] of [[440, 980, 22], [480, 900, 34]]) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
    g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.arc(700 + Math.cos(a) * 250, 620 + Math.sin(a) * 200, 90, a - 0.9, a + 0.9); } g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    // a growing mountain of gold coins
    const grow = ease.out(prog(t, lot, lot + 1.2)), r = rng(3);
    g.save(); g.beginPath(); g.ellipse(700, 620, 300, 250, 0, 0, 7); g.clip();
    for (let i = 0; i < Math.floor(70 * grow); i++) { const row = Math.floor(Math.sqrt(i)), x = 700 + (r() - 0.5) * (420 - row * 40), y = 800 - row * 38 - r() * 20; aureus(g, x, y, 30, { spin: r() * 3 }); }
    g.restore();
  });
  for (let i = 0; i < 8; i++) { const p = ((t - lot) * 0.9 + i * 0.13) % 1; if (t < lot) break; aureus(g, 80 + i * 130, -60 + p * 1500, 36, { spin: t * 4 + i }); }
});

// ---------------------------------------------------------------- s06 "So he brings in new taxes."
// The Taxman strides down the street with his wax tablet; a gold coin pops over each thing he taxes.
shot('s06', (g, t, info) => {
  const T0 = info.shot.start, marks = [12.94 - T0, 13.40 - T0, 13.62 - T0];
  const u = ease.inOut(prog(t, 0, info.dur));
  romeStreet(g, { x: lerp(-80, 60, u), y: -40, z: 1.22, cy: 1050 }, t, { colosseum: false, after: (g) => {
    // market stall, a cart, a donkey's water trough
    g.fillStyle = '#8a5a2a'; rr(g, 60, GY - 150, 260, 150, 10); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    for (let i = 0; i < 9; i++) { g.fillStyle = ['#e8402e', '#ffb02e', '#7ac943'][i % 3]; g.beginPath(); g.arc(90 + i * 26, GY - 160, 18, 0, 7); g.fill(); g.lineWidth = 3; g.stroke(); }
    g.fillStyle = '#a87a4a'; rr(g, 760, GY - 120, 240, 90, 8); g.fill(); g.lineWidth = 6; g.stroke(); for (const wx of [800, 960]) { g.fillStyle = '#6a4a2a'; g.beginPath(); g.arc(wx, GY - 20, 42, 0, 7); g.fill(); g.stroke(); }
    drawBean(g, { x: lerp(380, 600, prog(t, 0, info.dur)), y: GY + 60, s: 1.7, facing: 1, char: TAXMAN, pose: { ...walk(t, 8), eF: [30, -150], hF: [44, -176] }, expr: 'determined', look: [1, 0], t,
      prop: (g, hf) => waxTablet(g, hf[0] + 10, hf[1] - 10, 0.42, 0.2) });
  } });
  const spots = [[190, 880], [880, 960], [540, 700]];
  marks.forEach((m, i) => { const k = popK(t, m, 0.3); if (k <= 0) return; const [x, y] = spots[i];
    popAt(g, x, y, k, (g) => { glow(g, x, y, 150, '#ffd86a', 0.5); aureus(g, x, y, 70, { shine: prog(t, m, m + 0.6) }); });
    if (t > m + 0.12) FX.rings(g, x, y, t - m - 0.12, { count: 1, r0: 70, r1: 180, color: '#ffe08a', a: 0.7 * (1 - prog(t, m, m + 0.7)), w: 6 }); });
});

// ---------------------------------------------------------------- s07 "Even on the public urinals."
shot('s07', (g, t, info) => {
  const T0 = info.shot.start, urinals = 15.42 - T0;
  const zin = ease.out(prog(t, 0, 0.35));
  const [sx, sy] = shake(t, 18 * (1 - prog(t, urinals, urinals + 0.4)) * (t > urinals ? 1 : 0), 30, 2);
  g.save(); g.translate(sx, sy);
  latrine(g, { x: 0, y: 0, z: lerp(1.6, 1.25, zin), cy: 1050 }, t, { after: (g) => {
    drawBean(g, { x: 230, y: 1250, s: 1.8, facing: 1, char: TAXMAN, pose: t > urinals ? BP.point : BP.stand, expr: t > urinals ? 'smirk' : 'suspicious', look: [1, -0.3], t,
      prop: (g, hf, hb) => waxTablet(g, hb[0] - 6, hb[1] - 14, 0.42, -0.1) });
  } });
  const k = popK(t, urinals, 0.26);
  if (k > 0) { popAt(g, 640, 640, k, (g) => { glow(g, 640, 640, 260, '#ffd86a', 0.6); aureus(g, 640, 640, 140, { shine: prog(t, urinals, urinals + 0.6) }); }); }
  g.restore();
  if (zin < 1) FX.speedLines(g, t, { cx: 600, cy: 900, count: 60, a: 0.45 * (1 - zin), inner: 220 });
});

// ---------------------------------------------------------------- s08 "Wait... how do toilets make money?"
shot('s08', (g, t, info) => {
  const T0 = info.shot.start, wait = 16.44 - T0, toilets = 17.42 - T0, money = 18.12 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  latrine(g, { x: 60, y: 0, z: 1.35, cy: 1000 }, t);
  g.fillStyle = alpha('#fff6e8', 0.25); g.fillRect(0, 0, E.W, E.H);
  bigBean(g, lerp(560, 540, u), 900, 190, { char: SAM, facing: -1, pose: t > toilets ? BP.think : BP.stand, expr: t > money ? 'surprised' : 'suspicious', look: t > toilets ? [-0.6, -0.7] : [0, 0], t, blink: blinkAt(t, 3.2), headTilt: t > wait ? -0.08 : 0 });
  const q1 = popK(t, wait, 0.3), q2 = popK(t, toilets, 0.3);
  if (q1 > 0) qmark(g, 830, 560, 1.4 * q1, 0.2);
  if (q2 > 0) qmark(g, 260, 500, 1.1 * q2, -0.25);
  const ck = popK(t, money, 0.3);
  if (ck > 0) for (let i = 0; i < 3; i++) { const a = t * 2.5 + i * 2.1; aureus(g, 540 + Math.cos(a) * 280, 520 + Math.sin(a) * 70, 46 * ck, { spin: a }); }
});
