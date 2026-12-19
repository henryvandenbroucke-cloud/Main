// s09–s14: why old pee was useful (stale urine -> ammonia), fullers stomping togas clean, who paid? nobody wrote it down.
import { E, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, blinkAt, INK } from '../lib/bean.js';
import { popK, popAt, qmark, sunburst } from '../lib/ui.js';
import { magnifier } from '../lib/ui2.js';
import { shot } from '../lib/beard.js';
import { jar, nh3, stink, tub, hangingToga, waxTablet, scroll, PEE } from '../lib/rome.js';
import { romeStreet, fullonica, palace, column, zoomAt, layer, GY, HY } from '../sets/rome.js';
import { SAM, TAXMAN, SUET, WRITER2, FULLERS } from '../cast.js';

// ---------------------------------------------------------------- s09 "Because old pee was useful."
shot('s09', (g, t, info) => {
  const T0 = info.shot.start, pee = 19.82 - T0, useful = 20.46 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  fullonica(g, { x: 0, y: 0, z: lerp(1.35, 1.45, u), cy: 1000 }, t, { after: (g) => {
    g.fillStyle = '#8a5a2a'; rr(g, 470, 1060, 420, 40, 8); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); for (const lx of [500, 860]) { g.fillRect(lx - 10, 1100, 20, 150); g.strokeRect(lx - 10, 1100, 20, 150); }
    const jk = popK(t, pee - 0.15, 0.3);
    popAt(g, 680, 1060, jk, (g) => jar(g, 680, 1060, 1.35, { bubbles: true, t }));
    stink(g, 680, 790, 1.4, t, jk * 0.9);
    drawBean(g, { x: 260, y: 1250, s: 1.9, facing: 1, char: SAM, pose: t > useful ? BP.point : BP.facepalm, expr: t > useful ? 'surprised' : 'suppress', look: [1, 0], t, blink: blinkAt(t, 3) });
  } });
  const sk = popK(t, useful, 0.3);
  if (sk > 0) { FX.sparkle(g, 820, 560, 70 * sk, '#fff6c0', 1); FX.sparkle(g, 560, 620, 40 * sk, '#ffffff', 0.9); FX.rings(g, 700, 640, t - useful, { count: 2, r0: 80, r1: 260, color: '#fff1a8', a: 0.6 * (1 - prog(t, useful, useful + 1)), w: 6 }); }
});

// ---------------------------------------------------------------- s10 "Stale urine gives off ammonia."
shot('s10', (g, t, info) => {
  const T0 = info.shot.start, stale = 21.56 - T0, amm = 22.66 - T0;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1e2a4a', '#2a3a66', '#1a2240']); g.fillRect(0, 0, E.W, E.H);
  sunburst(g, t, alpha('#3a4c80', 0.5), alpha('#2a3a66', 0.5), 540, 760, 20);
  const u = ease.inOut(prog(t, 0, info.dur));
  zoomAt(g, 540, 1000, lerp(1.0, 1.1, u), (g) => {
    jar(g, 540, 1250, 1.6, { bubbles: true, t });
    // fumes rising into the molecule
    const f = prog(t, stale, amm);
    g.save(); g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const ph = t * 2 + i; g.strokeStyle = alpha('#d8f0a0', 0.55 * f); g.lineWidth = 18; g.beginPath();
      for (let k = 0; k <= 16; k++) { const y = 920 - k * 22 * f, x = 500 + i * 26 + Math.sin(ph + k * 0.5) * 30; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.restore();
    const mk = popK(t, amm, 0.4);
    glow(g, 540, 560, 360 * mk, '#8ab8ff', 0.4 * mk);
    nh3(g, 540, 560, 1.5, mk, Math.sin(t * 1.2) * 0.25);
  });
});

// ---------------------------------------------------------------- s11 "Laundry workers called fullers"
const stomp = (t, ph) => { const a = Math.sin(t * 9 + ph), up = Math.max(0, a), dn = Math.max(0, -a); return { ...BP.stand, kF: [14, -50 - up * 34], fF: [16, -up * 46], kB: [-14, -50 - dn * 34], fB: [-16, -dn * 46], eF: [30, -150], hF: [40, -120], eB: [-30, -150], hB: [-40, -120] }; };
shot('s11', (g, t, info) => {
  const T0 = info.shot.start, fullers = 24.66 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  fullonica(g, { x: lerp(-40, 40, u), y: 0, z: lerp(1.18, 1.28, u), cy: 1000 }, t, { after: (g) => {
    const tubs = [[170, FULLERS[0], 0], [540, SAM, 1.3], [910, FULLERS[1], 2.4]];
    for (const [x, ch, ph] of tubs) { const bob = Math.abs(Math.sin(t * 9 + ph)) * 10;
      drawBean(g, { x, y: 1160 - bob, s: 1.45, facing: x > 540 ? -1 : 1, char: ch, pose: stomp(t, ph), expr: ch === SAM ? (t > fullers ? 'happy' : 'determined') : 'happy', look: [0, 0], t, blink: blinkAt(t, 2.9, ph), shadow: false });
      tub(g, x, 1080, 300, { slosh: true, t }); }
  } });
  if (t > fullers) { const k = popK(t, fullers, 0.3); FX.rings(g, 540, 1000, t - fullers, { count: 2, r0: 120, r1: 300, color: '#fff1a8', a: 0.5 * k * (1 - prog(t, fullers, fullers + 1)), w: 6 }); }
});

// ---------------------------------------------------------------- s12 "used it to clean and whiten wool togas."
shot('s12', (g, t, info) => {
  const T0 = info.shot.start, clean = 25.86 - T0, whiten = 26.44 - T0, togas = 27.12 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  fullonica(g, { x: 0, y: 0, z: lerp(1.3, 1.42, u), cy: 950 }, t, { after: (g) => {
    g.strokeStyle = '#6a4a2a'; g.lineWidth = 7; g.beginPath(); g.moveTo(-200, 520); g.quadraticCurveTo(540, 580, 1280, 520); g.stroke();
    const k = ease.inOut(prog(t, clean, whiten + 0.4));
    hangingToga(g, 600, 548, 420, k, t);
    drawBean(g, { x: 210, y: 1250, s: 1.9, facing: 1, char: SAM, pose: t > togas ? BP.cheer : BP.point, expr: t > whiten ? 'happy' : 'smile', look: [1, -0.4], t, blink: blinkAt(t, 3.1) });
  } });
  if (t > whiten) { const p = prog(t, whiten, whiten + 0.5); g.fillStyle = alpha('#ffffff', 0.35 * (1 - p)); g.fillRect(0, 0, E.W, E.H); }
});

// ---------------------------------------------------------------- s13 "So who actually paid the tax?"
shot('s13', (g, t, info) => {
  const T0 = info.shot.start, who = 28.34 - T0, paid = 29.14 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  romeStreet(g, { x: 0, y: -60, z: lerp(1.25, 1.35, u), cy: 1050 }, t, { colosseum: false, after: (g) => {
    const crowd = [[150, FULLERS[0]], [330, FULLERS[2]], [760, SAM], [940, FULLERS[1]]];
    crowd.forEach(([x, ch], i) => drawBean(g, { x, y: GY + 70, s: 1.35, facing: x < 540 ? 1 : -1, char: ch, pose: BP.shrug, expr: 'worried', look: [x < 540 ? 1 : -1, 0], t, blink: blinkAt(t, 2.6, i) }));
    drawBean(g, { x: 545, y: GY + 120, s: 1.75, facing: 1, char: TAXMAN, pose: BP.think, expr: 'suspicious', look: [Math.sin(t * 2), -0.3], t, prop: (g, hf, hb) => waxTablet(g, hb[0] - 4, hb[1] - 10, 0.4, -0.1) });
  } });
  const mk = ease.out(prog(t, who - 0.1, who + 0.3));
  if (mk > 0) { const a = t * 1.6; magnifier(g, 540 + Math.cos(a) * 300, 780 + Math.sin(a * 1.3) * 90, 110 * mk, -0.7); }
  const qk = popK(t, paid, 0.3); if (qk > 0) qmark(g, 540, 470, 2.0 * qk, Math.sin(t * 3) * 0.1);
});

// ---------------------------------------------------------------- s14 "Honestly... the ancient writers never say."
function study(g, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#4a2e22', '#6a4430', '#3a2418']); g.fillRect(0, 0, E.W, E.H);
  // shelves of scrolls
  for (let r = 0; r < 4; r++) { const y = 260 + r * 190; g.fillStyle = '#2a1810'; g.fillRect(40, y + 120, 1000, 22); for (let i = 0; i < 18; i++) { const x = 70 + i * 54 + (r % 2) * 20; g.fillStyle = ['#e8d4a2', '#d8c08a', '#f0dcae'][i % 3]; g.beginPath(); g.arc(x, y + 96, 24, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#8a5a2a'; g.beginPath(); g.arc(x, y + 96, 8, 0, 7); g.fill(); } }
  glow(g, 900, 420, 500, '#ffcf8a', 0.3);
  g.fillStyle = '#5a3a24'; g.fillRect(0, HY - 10, E.W, E.H); g.fillStyle = alpha('#000', 0.2); g.fillRect(0, HY - 10, E.W, 14);
}
export const STUDY = study;
shot('s14', (g, t, info) => {
  const T0 = info.shot.start, hon = 30.82 - T0, never = 32.44 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  zoomAt(g, 540, 1000, lerp(1.05, 1.15, u), (g) => {
    study(g, t);
    const open = ease.out(prog(t, hon - 0.2, hon + 0.6));
    drawBean(g, { x: 230, y: HY + 120, s: 1.8, facing: 1, char: SUET, pose: t > never ? BP.shrug : BP.holdFront, expr: t > never ? 'worried' : 'neutral', look: [1, 0], t, blink: blinkAt(t, 3) });
    drawBean(g, { x: 850, y: HY + 120, s: 1.8, facing: -1, char: WRITER2, pose: t > never + 0.15 ? BP.shrug : BP.holdFront, expr: t > never ? 'worried' : 'neutral', look: [-1, 0], t, blink: blinkAt(t, 3.3, 1) });
    scroll(g, 540, 880, 560, 300, open, { blank: true });
  });
  const qk = popK(t, never, 0.3); if (qk > 0) qmark(g, 540, 560, 1.8 * qk, Math.sin(t * 3) * 0.12);
});
