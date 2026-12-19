// s01, s02, s26: the hook (Vespasian holds a gold coin under his son Titus's nose), the public latrine ("toilet tax"),
// and the ending, which pulls back and pushes into the exact first frame again (loop).
import { E, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, blinkAt, INK } from '../lib/bean.js';
import { popK, popAt, focusLines } from '../lib/ui.js';
import { shot } from '../lib/beard.js';
import { aureus, stink } from '../lib/rome.js';
import { palace, latrine, zoomAt, HY } from '../sets/rome.js';
import { VESP, TITUS, FULLERS } from '../cast.js';

// ---------------------------------------------------------------- shared two-shot
export const HK = { vx: 300, vy: 760, vR: 175, tx: 815, ty: 650, tR: 140, coin: [665, 712], coinR: 82, low: [470, 1060] };
export const HOOK_Z0 = 1.0, HOOK_FOC = [620, 800];
// o: { k (coin travel 0 = low by Vespasian, 1 = under Titus's nose), vExpr, tExpr, lean (Titus leans back 0..1), stinkA, shine, vTalk, tTalk, tLook, green }
export function hookFrame(g, t, z, o = {}) {
  const H = HK, k = o.k ?? 1, lean = o.lean ?? 1;
  zoomAt(g, HOOK_FOC[0], HOOK_FOC[1], z, (g) => {
    palace(g, { x: 0, y: 60, z: 1.05, cy: 900 }, t);
    g.fillStyle = alpha('#1a0c20', 0.3); g.fillRect(-1400, -1400, E.W + 2800, E.H + 2800);
    const [cx0, cy0] = [lerp(H.low[0], H.coin[0], ease.inOut(k)), lerp(H.low[1], H.coin[1], ease.inOut(k)) - Math.sin(k * Math.PI) * 60];
    g.fillStyle = radGrad(g, cx0, cy0, 60, 820, [alpha('#ffe08a', 0.32), alpha('#ffe08a', 0)]); g.fillRect(-1400, -1400, E.W + 2800, E.H + 2800);
    // Titus (right), leaning back from the coin
    const tl = lean * 0.16;
    bigBean(g, H.tx + lean * 25, H.ty - lean * 6, H.tR, { char: TITUS, facing: -1, pose: { ...BP.stand, head: [3 - lean * 14, -208] }, expr: o.tExpr || 'suppress', look: o.tLook || [-0.7, 0.5], t, blink: blinkAt(t, 3.4, 0.8), talk: o.tTalk || 0, headTilt: tl });
    if ((o.green ?? lean) > 0) { const gr = o.green ?? lean; g.fillStyle = alpha('#8ad04a', 0.2 * gr); g.beginPath(); g.ellipse(H.tx + lean * 22 - 10, H.ty + 40, H.tR * 0.8, H.tR * 0.55, 0, 0, 7); g.fill(); }
    // Vespasian (left), near arm reaching out to the coin
    const s = H.vR / 44, head = BP.stand.head, L = (X, Y) => [(X - H.vx) / s + head[0], (Y - H.vy) / s + head[1] - 14];
    const hand = [cx0 - H.coinR * 0.55, cy0 + H.coinR * 0.75];
    const pose = { ...BP.stand, hF: L(hand[0] - 20 * s, hand[1]), eF: L(lerp(H.vx + 150, hand[0] - 120, 0.5) - 20 * s, lerp(1000, hand[1] + 120, 0.6)) };
    bigBean(g, H.vx, H.vy, H.vR, { char: VESP, facing: 1, pose, expr: o.vExpr || 'smirk', look: o.vLook || [1, -0.1], t, blink: blinkAt(t, 2.9, 0.2), talk: o.vTalk || 0, headTilt: 0.05 });
    // the coin pinched in his fingers
    glow(g, cx0, cy0, H.coinR * 2.2, '#ffd86a', 0.4);
    aureus(g, cx0, cy0, H.coinR, { shine: o.shine || 0, rot: -0.12 + Math.sin(t * 2) * 0.04 });
    g.fillStyle = INK; g.beginPath(); g.ellipse(hand[0] + 8, hand[1] - 6, 30, 24, -0.5, 0, 7); g.fill();
    g.beginPath(); g.ellipse(hand[0] + 34, hand[1] - 34, 13, 22, -0.7, 0, 7); g.fill();
    stink(g, cx0 + 20, cy0 - H.coinR - 10, 1.25, t, o.stinkA ?? 1);
  });
}

shot('s01', (g, t, info) => {
  const u = prog(t, 0, 0.42), fly = 0.4 * u + 0.6 * u * u * u;
  const z = lerp(HOOK_Z0, 1.3, fly) * (1 + 0.05 * ease.inOut(prog(t, 0.45, info.dur)));
  const [sx, sy] = shake(t, 22 * (1 - prog(t, 0.0, 0.5)), 26, 3);
  g.save(); g.translate(sx, sy);
  hookFrame(g, t, z, { shine: prog(t, 0.3, 1.2), vTalk: 0, tExpr: t > 2.1 ? 'worried' : 'suppress' });
  g.restore();
  focusLines(g, HOOK_FOC[0], HOOK_FOC[1], 0.6 * (1 - ease.in(prog(t, 0.05, 0.6))), 5, 430);
  g.fillStyle = radGrad(g, E.W / 2, 800, 340, 1250, [alpha('#000', 0), alpha('#000', 0.45)]); g.fillRect(0, 0, E.W, E.H);
});

// ---------------------------------------------------------------- s02 "...because it came from a toilet tax."
// Whip pan into a Roman public latrine: a marble bench with openings, two Romans sitting side by side chatting.
// On "tax", a big gold coin pops up above the bench.
shot('s02', (g, t, info) => {
  const T0 = info.shot.start, toilet = 4.72 - T0, tax = 5.06 - T0;
  const whip = ease.out(prog(t, 0, 0.32));
  const cam = { x: lerp(520, 0, whip), y: 0, z: lerp(1.22, 1.34, ease.inOut(prog(t, 0.2, info.dur))), cy: 1000 };
  latrine(g, cam, t, { after: (g) => {
    const sit = { ...BP.sit };
    drawBean(g, { x: 300, y: 1122, s: 1.5, facing: 1, char: FULLERS[2], pose: sit, expr: 'happy', look: [1, 0], t, talk: Math.max(0, Math.sin(t * 9)) * 0.6 });
    drawBean(g, { x: 760, y: 1122, s: 1.5, facing: -1, char: FULLERS[1], pose: BP.sitRead, expr: t > toilet ? 'surprised' : 'smile', look: [-1, -0.2], t, blink: blinkAt(t, 2.7) });
  } });
  if (whip < 1) FX.speedLines(g, t, { cx: E.W / 2, cy: 900, count: 70, a: 0.4 * (1 - whip), inner: 200 });
  const ck = popK(t, tax, 0.34);
  if (ck > 0) { const y = 700 - 30 * Math.sin(prog(t, tax, tax + 1.5) * Math.PI);
    popAt(g, 540, y, ck, (g) => { glow(g, 540, y, 260, '#ffd86a', 0.55); aureus(g, 540, y, 120, { spin: Math.sin(t * 3) * 0.5, shine: prog(t, tax, tax + 0.7) }); });
    if (t > tax) FX.rings(g, 540, y, t - tax, { count: 2, r0: 120, r1: 300, color: '#ffe08a', a: 0.6 * (1 - prog(t, tax, tax + 1)), w: 6, speed: 1.2 }); }
});

// ---------------------------------------------------------------- s26 "So next time someone says money doesn't stink... remember the emperor who made his son check."
// Wider in the palace: Vespasian flips the coin; on "remember" the camera pushes in and the coin rises to Titus's nose.
shot('s26', (g, t, info) => {
  const T0 = info.shot.start, end = info.dur - 1 / 30, remember = 62.86 - T0, check = 64.52 - T0;
  const push = ease.inOut(prog(t, 0, end));
  const z = lerp(0.8, HOOK_Z0, push);
  const k = ease.inOut(prog(t, remember - 0.3, check + 0.05));
  const flip = t < remember - 0.3 ? Math.sin(t * 9) * 1.2 : 0;
  const lean = ease.out(prog(t, check - 0.6, check + 0.1));
  hookFrame(g, t, z, { k, lean, stinkA: prog(t, check - 0.8, check), tExpr: lean > 0.5 ? 'suppress' : 'neutral', tLook: lean > 0.3 ? [-0.7, 0.5] : [-1, 0], green: lean, vTalk: 0 });
  if (flip) { /* coin wobble handled via rotation in hookFrame */ }
});
