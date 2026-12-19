// s01, s02, s24: the hook (macro push onto the beard token in the Merchant's fingers), the gate where he shows it to the
// guard, and the ending, which pulls the token out again and pushes back into the exact first frame (loop).
import { E, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, blinkAt, INK } from '../lib/bean.js';
import { outlinedText, popK, popAt, focusLines } from '../lib/ui.js';
import { shot, token } from '../lib/beard.js';
import { moscow, layer, zoomAt, GY } from '../sets/moscow.js';
import { MERCHANT, GUARD } from '../cast.js';

// ---------------------------------------------------------------- shared hook composition
export const HK = { cx: 540, headY: 430, R: 140, coinX: 540, coinY: 930, coinR: 225 };
export const HOOK_Z0 = 1.0;
const HOLD = { head: [0, -210], sh: [0, -176], hip: [0, -100], eF: [40, -140], hF: [0, 0], eB: [-40, -140], hB: [0, 0], kF: [8, -50], fF: [10, 0], kB: [-8, -50], fB: [-10, 0] };
// o: { dy (coin offset below its rest spot), expr, look, shine, blink, hide (0..1 coin down at the kaftan), talk }
export function hookFrame(g, t, z, o = {}) {
  const { dy = 0, k = 1, expr = 'smirk', look = [0, 0.6], shine = 0, blink = false, talk = 0 } = o, H = HK, CR = H.coinR * k;
  zoomAt(g, H.coinX, H.coinY, z, (g) => {
    moscow(g, { x: 0, y: 40, z: 1.0, cy: 930 }, t, { fence: false });
    g.fillStyle = alpha('#1a0c14', 0.38); g.fillRect(-1200, -1200, E.W + 2400, E.H + 2600);
    g.fillStyle = radGrad(g, H.coinX, H.coinY, 80, 900, [alpha('#ffcf8a', 0.3), alpha('#ffcf8a', 0)]); g.fillRect(-1200, -1200, E.W + 2400, E.H + 2600);
    // merchant: arms reaching to the coin's lower edge (screen -> local pose coords)
    const s = H.R / 44, head = HOLD.head, cx = H.cx, cy = H.headY, cyc = H.coinY + dy;
    const L = (X, Y) => [(X - cx) / s + head[0], (Y - cy) / s + head[1] - 14];
    const gripL = [H.coinX - CR * 0.96, cyc + CR * 0.18], gripR = [H.coinX + CR * 0.96, cyc + CR * 0.18];
    const pose = { ...HOLD, hF: L(gripR[0] - 20 * s, gripR[1]), eF: L(gripR[0] + 95 * Math.max(k, 0.5) - 20 * s, cyc + CR * 0.62 + 60 * (1 - k)), hB: L(gripL[0] + 20 * s, gripL[1]), eB: L(gripL[0] - 95 * Math.max(k, 0.5) + 20 * s, cyc + CR * 0.62 + 60 * (1 - k)) };
    bigBean(g, cx, cy, H.R, { char: MERCHANT, pose, expr, look, blink, t, talk, headTilt: -0.04 });
    // the token, held toward us
    glow(g, H.coinX, cyc, CR * 1.6, '#ffb870', 0.35);
    token(g, H.coinX, cyc, CR, { face: 'beard', shine, rot: -0.06 });
    // finger tips over the edge
    for (const [gx, gy, sx] of [[...gripL, -1], [...gripR, 1]]) { g.fillStyle = INK; g.beginPath(); g.ellipse(gx + sx * 6 * k, gy, 24 * Math.max(k, 0.6), 32 * Math.max(k, 0.6), 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(gx - sx * 14 * k, gy - 34 * Math.max(k, 0.6), 14 * Math.max(k, 0.6), 22 * Math.max(k, 0.6), sx * 0.6, 0, 7); g.fill(); }
  });
}

shot('s01', (g, t, info) => {
  // boom + crash push from frame 0
  const u = prog(t, 0, 0.42), fly = 0.4 * u + 0.6 * u * u * u;
  const z = lerp(HOOK_Z0, 1.32, fly) * (1 + 0.04 * ease.inOut(prog(t, 0.45, info.dur)));
  const [sx, sy] = shake(t, 22 * (1 - prog(t, 0.0, 0.5)), 26, 3);
  g.save(); g.translate(sx, sy);
  hookFrame(g, t, z, { shine: prog(t, 0.25, 1.05), look: [0, 0.6], blink: blinkAt(t, 3.1, 1) });
  g.restore();
  focusLines(g, HK.coinX, HK.coinY, 0.6 * (1 - ease.in(prog(t, 0.05, 0.6))), 5, 430);
  g.fillStyle = radGrad(g, E.W / 2, HK.coinY, 320, 1250, [alpha('#000', 0), alpha('#000', 0.5)]); g.fillRect(0, 0, E.W, E.H);
});

// ---------------------------------------------------------------- s02 "It was a permit... for your BEARD."
// The merchant (left) holds up the token to the gate guard (right) in front of the gate tower.
shot('s02', (g, t, info) => {
  const T0 = info.shot.start, beard = 3.14 - T0, permit = 1.88 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  const cam = { x: lerp(-40, 30, u), y: lerp(-60, -20, u), z: lerp(1.18, 1.3, u), cy: 1000 };
  const bk = popK(t, beard, 0.32);
  moscow(g, cam, t, {
    after: (g) => {
      // guard with halberd on the right, merchant on the left
      const gs = 1.95, ms = 2.05;
      g.strokeStyle = '#5a3a24'; g.lineWidth = 12; g.beginPath(); g.moveTo(870, 1250); g.lineTo(840, 640); g.stroke();
      g.fillStyle = '#cfd6e2'; g.beginPath(); g.moveTo(838, 610); g.quadraticCurveTo(900, 640, 900, 720); g.lineTo(845, 700); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
      drawBean(g, { x: 800, y: 1250, s: gs, facing: -1, char: GUARD, pose: t > beard ? BP.leanIn : BP.stand, expr: t > beard ? 'surprised' : 'suspicious', look: [-1, 0], t, blink: blinkAt(t, 3, 0.5) });
      const raise = ease.out(prog(t, 0.15, 0.6));
      const p = { ...BP.stand, eF: [lerp(12, 34, raise), lerp(-136, -176, raise)], hF: [lerp(10, 64, raise), lerp(-100, -214, raise)] };
      drawBean(g, { x: 290, y: 1250, s: ms, facing: 1, char: MERCHANT, pose: p, expr: t > beard ? 'happy' : 'smirk', look: [1, -0.3], t, talk: t > permit && t < beard + 0.6 ? 0.4 + 0.4 * Math.sin(t * 20) : 0 });
      const hx = 290 + (p.hF[0] + 20) * ms, hy = 1250 + p.hF[1] * ms;
      token(g, hx + 30, hy - 50, 62, { spin: Math.sin(t * 2.2) * 0.25, shine: prog(t, beard - 0.1, beard + 0.5) });
      glow(g, hx + 30, hy - 50, 140, '#ffb870', 0.3 + 0.4 * (1 - prog(t, beard, beard + 0.8)) * (t > beard ? 1 : 0));
      // ring pop around the beard on "BEARD"
      if (bk > 0) { const bx = 290 + 24 * ms, by = 1250 - 150 * ms; g.save(); g.globalAlpha *= clamp(2 - prog(t, beard, beard + 1.2) * 2.2, 0, 1);
        g.strokeStyle = '#ffd23f'; g.lineWidth = 12; g.beginPath(); g.ellipse(bx, by, 120 * bk, 150 * bk, 0.1, 0, 7); g.stroke(); g.restore();
        FX.sparkle(g, bx + 110, by - 120, 40 * bk, '#fff6c0', 0.9); }
    },
  });
});

// ---------------------------------------------------------------- s24 "So if you kept your beard... you had to carry..."
// Wide on the merchant at the gate; he pulls the token out of his kaftan; the camera pushes into the first frame.
shot('s24', (g, t, info) => {
  const end = info.dur - 1 / 30, T0 = info.shot.start, carry = 53.34 - T0;
  const push = ease.inOut(prog(t, 0.0, end));
  const z = lerp(0.84, HOOK_Z0, push);
  const out = ease.out(prog(t, carry - 1.1, carry + 0.2));       // token comes up out of the kaftan
  const dy = lerp(70, 0, out), k = lerp(0.45, 1, out);
  hookFrame(g, t, z, { dy, k, expr: t < carry - 1.1 ? 'smile' : 'smirk', look: t < carry - 1.1 ? [0.8, -0.2] : [0, 0.6], shine: prog(t, end - 0.8, end + 0.4) * 0.0, blink: blinkAt(t, 2.9), talk: 0 });
});
