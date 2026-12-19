// s15–s21: Titus finds it disgusting; Suetonius writes it down; the coin under Titus's nose ("Does it smell?" "No."
// "Yet it comes from urine."); the later phrase "pecunia non olet" on a plaque.
import { E, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, blinkAt, INK } from '../lib/bean.js';
import { popK, popAt, qmark, focusLines } from '../lib/ui.js';
import { candle } from '../lib/ui2.js';
import { shot } from '../lib/beard.js';
import { aureus, stink, scroll, plaque, hourglass } from '../lib/rome.js';
import { palace, zoomAt, HY } from '../sets/rome.js';
import { hookFrame, HK } from './01_hook.js';
import { STUDY } from './03_pee.js';
import { VESP, TITUS, SUET } from '../cast.js';

// ---------------------------------------------------------------- s15 "But his son Titus thought the whole thing was disgusting."
shot('s15', (g, t, info) => {
  const T0 = info.shot.start, titus = 34.10 - T0, disg = 35.56 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  palace(g, { x: lerp(40, -20, u), y: 40, z: lerp(1.2, 1.32, u), cy: 1100 }, t, { after: (g) => {
    // Vespasian in the back at a table, happily stacking coins
    g.fillStyle = '#7a4a26'; rr(g, 120, HY - 40, 360, 34, 8); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); for (const lx of [150, 450]) { g.fillRect(lx - 9, HY - 6, 18, 100); g.strokeRect(lx - 9, HY - 6, 18, 100); }
    drawBean(g, { x: 260, y: HY + 60, s: 1.25, facing: 1, char: VESP, pose: BP.holdFront, expr: 'happy', look: [1, 0.5], t, blink: blinkAt(t, 2.7) });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3 + i % 2; j++) aureus(g, 360 + i * 30, HY - 52 - j * 12, 18, { spin: 1.45 });
    stink(g, 400, HY - 110, 0.9, t, 0.8);
    const gross = t > disg;
    drawBean(g, { x: 760, y: HY + 200, s: 2.3, facing: -1, char: TITUS, pose: gross ? BP.facepalm : BP.crossArms, expr: gross ? 'suppress' : 'suspicious', look: [-1, 0.2], t, blink: blinkAt(t, 3.4), headTilt: gross ? 0.12 : 0 });
    if (gross) { const k = prog(t, disg, disg + 0.4); g.fillStyle = alpha('#8ad04a', 0.25 * k); g.beginPath(); g.ellipse(755, HY - 315, 100, 70, 0, 0, 7); g.fill(); }
  } });
  if (t > titus) { const k = popK(t, titus, 0.3); g.save(); g.globalAlpha *= clamp(2 - prog(t, titus, titus + 1.2) * 2); g.strokeStyle = '#ffd23f'; g.lineWidth = 12; g.beginPath(); g.ellipse(760, 780, 170 * k, 190 * k, 0, 0, 7); g.stroke(); g.restore(); }
});

// ---------------------------------------------------------------- s16 "So, according to the Roman writer Suetonius,"
shot('s16', (g, t, info) => {
  const T0 = info.shot.start, writer = 38.20 - T0, suet = 38.54 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  zoomAt(g, 540, 1000, lerp(1.08, 1.22, u), (g) => {
    STUDY(g, t);
    // desk with a scroll and a candle
    g.fillStyle = '#7a4a26'; rr(g, 380, 1060, 660, 44, 8); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillRect(400, 1104, 24, 200); g.strokeRect(400, 1104, 24, 200); g.fillRect(990, 1104, 24, 200); g.strokeRect(990, 1104, 24, 200);
    candle(g, 960, 1060, 1.3, 1, t, 2);
    const look = t > suet;
    drawBean(g, { x: 300, y: HY + 140, s: 2.05, facing: 1, char: SUET, pose: look ? BP.talk : BP.read, expr: look ? 'smirk' : 'neutral', look: look ? [0, 0] : [1, 0.6], front: look, t, blink: blinkAt(t, 3.1) });
    scroll(g, 690, 1000, 360, 120, 1, { seed: 5 });
    // quill scratching
    const qx = 640 + ((t * 120) % 200), qy = 960;
    if (!look) { g.save(); g.translate(qx, qy); g.rotate(-0.6 + Math.sin(t * 20) * 0.05); g.fillStyle = '#f4efe2'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(30, -90, 10, -170); g.quadraticCurveTo(-10, -90, 0, 0); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore(); }
  });
  if (t > writer) { const k = popK(t, writer, 0.3); FX.sparkle(g, 360, 470, 50 * k, '#fff6c0', 0.9); }
});

// ---------------------------------------------------------------- s17 "Vespasian held a coin from the first payment under Titus's nose."
shot('s17', (g, t, info) => {
  const T0 = info.shot.start, held = 40.16 - T0, first = 41.40 - T0, nose = 42.92 - T0;
  const z = lerp(1.02, 1.12, ease.inOut(prog(t, 0, info.dur)));
  const k = ease.inOut(prog(t, held - 0.2, nose));
  const lean = ease.out(prog(t, nose - 0.4, nose + 0.2));
  hookFrame(g, t, z, { k, lean, shine: prog(t, first, first + 0.8), stinkA: prog(t, nose - 0.8, nose), tExpr: lean > 0.5 ? 'suppress' : 'suspicious', tLook: lean > 0.3 ? [-0.7, 0.5] : [-1, 0.1], green: lean });
});

// ---------------------------------------------------------------- s18 "Does it smell?"  (tight on the coin and Titus)
shot('s18', (g, t, info) => {
  const z = lerp(1.7, 1.8, ease.inOut(prog(t, 0, info.dur)));
  g.save(); zoomAt(g, 0, 0, 1, () => {}); g.restore();
  g.save(); g.translate(-(740 - 540) * (z - 1) / z * 0.0, 0);
  zoomAt(g, 560, 760, z / 1.0, (g) => hookFrame(g, t, 1.0, { k: 1, lean: 1, stinkA: 1, vTalk: Math.max(0, Math.sin(t * 18)) * 0.6, tExpr: 'suppress' }), 540, 760);
  g.restore();
});

// ---------------------------------------------------------------- s19 "No."  (Titus sniffs, shakes his head)
shot('s19', (g, t, info) => {
  const z = 1.85, shakeH = Math.sin(t * 16) * 0.12 * (1 - prog(t, 0.15, info.dur));
  zoomAt(g, 760, 700, z, (g) => hookFrame(g, t, 1.0, { k: 1, lean: 0.7, stinkA: 0.7, tExpr: 'neutral', tLook: [-0.4, 0.6], green: 0.3, tTalk: t < 0.35 ? 0.6 : 0 }), 560, 760);
  // head-shake squiggles
  g.save(); g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round'; g.globalAlpha *= clamp(1 - prog(t, 0.3, 0.7));
  for (const sx of [-1, 1]) { g.beginPath(); g.arc(560 + sx * 330, 560, 60, sx > 0 ? -0.6 : Math.PI - 0.6, sx > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); } g.restore();
  void shakeH;
});

// ---------------------------------------------------------------- s20 "Yet it comes from urine."
shot('s20', (g, t, info) => {
  const T0 = info.shot.start, urine = 46.30 - T0;
  const pan = ease.inOut(prog(t, urine - 0.25, urine + 0.1));
  const fx = lerp(330, 720, pan), fy = lerp(760, 700, pan);
  const [sx, sy] = shake(t, 14 * (t > urine ? 1 - prog(t, urine, urine + 0.5) : 0), 30, 4);
  g.save(); g.translate(sx, sy);
  zoomAt(g, fx, fy, 1.6, (g) => hookFrame(g, t, 1.0, { k: 1, lean: t > urine ? 1 : 0.6, stinkA: t > urine ? 1.4 : 0.6, vExpr: 'smirk', vTalk: t < urine + 0.3 ? Math.max(0, Math.sin(t * 16)) * 0.55 : 0, tExpr: t > urine ? 'shocked' : 'neutral', green: t > urine ? 1 : 0.3 }), 540, 760);
  g.restore();
  if (t > urine) focusLines(g, 540, 760, 0.5 * (1 - prog(t, urine, urine + 0.6)), 7, 380);
});

// ---------------------------------------------------------------- s21 "That's where 'money doesn't stink' comes from. Even though those exact words came later."
shot('s21', (g, t, info) => {
  const T0 = info.shot.start, where = 47.52 - T0, exact = 50.32 - T0, later = 51.30 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  palace(g, { x: 0, y: 40, z: 1.5, cy: 800 }, t);
  g.fillStyle = alpha('#1a0c20', 0.45); g.fillRect(0, 0, E.W, E.H);
  const pk = popK(t, where - 0.2, 0.4);
  const slide = ease.inOut(prog(t, exact - 0.1, later + 0.1));
  popAt(g, 540, 700, pk, (g) => { plaque(g, lerp(540, 470, slide), lerp(700, 640, slide), 820, 360, ['PECUNIA', 'NON OLET'], { size: 100, rot: lerp(0, -0.04, slide) }); });
  FX.sparkle(g, 860, 560, 40 * pk * (1 - prog(t, where, where + 1.4)), '#ffffff', 0.9);
  const hk = popK(t, exact, 0.35);
  if (hk > 0) popAt(g, 820, 960, hk, (g) => hourglass(g, 820, 960, 0.95, ease.inOut(prog(t, later - 0.1, later + 0.5)) * Math.PI, t));
  void u;
});
