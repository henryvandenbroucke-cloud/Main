// s01 hook — Sam's face fills the frame and yawns huge; crash push-in + focus lines on "yawn".  s02 — "Don't fight it."
import { E, registerShot, ease, prog, key, lerp, clamp, shake, blurLayer, veil } from '/engine/core.js';
import { drawBean, bigBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { cam3, P, beanS } from '../lib/p3.js';
import { livingRoom, LR } from '../sets/living.js';
import { focusLines } from '../lib/ui.js';
import { SAM } from '../cast.js';

export function hookYawn(t) { return t < 0.66 ? key(t, [[0, 0.16], [0.36, 0.34], [0.66, 1]], ease.inOut) : t < 1.75 ? 0.97 + 0.03 * Math.sin(t * 38) : key(t, [[1.75, 1], [2.08, 0]], ease.inOut); }
export function hookFrame(g, t) {
  const punch = ease.out(prog(t, 0.62, 0.74));
  const settle = ease.inOut(prog(t, 1.85, 2.3));
  const z = lerp(0.84, 1.0, ease.out(prog(t, 0, 0.6))) * (1 + 0.28 * punch) * (1 + 0.05 * prog(t, 0.74, 1.85)) * (1 - 0.2 * settle);
  const amp = 26 * (1 - prog(t, 0.64, 1.15)) * (t > 0.62 ? 1 : 0); const [sx, sy] = shake(t, amp, 26, 5);
  const bz = 1 + (z - 1) * 0.35;
  const bc = cam3({ x: 0.6, y: 1.35, z: 0.9, f: 1000, cy: E.H * 0.3 });
  blurLayer(g, 4.5, (g) => { g.save(); g.translate(E.W / 2 + sx * 0.4, E.H * 0.5 + sy * 0.4); g.scale(bz, bz); g.translate(-E.W / 2, -E.H * 0.5); livingRoom(g, bc, t + 6, { table: false }); g.restore(); });
  const k = hookYawn(t);
  g.save(); g.translate(E.W / 2 + sx, 1010 + sy); g.scale(z, z); g.translate(-E.W / 2, -1010);
  bigBean(g, E.W / 2, 860, 350, { char: SAM, yawn: k, stretch: 'armsUpWide', expr: t > 2.05 ? 'smirk' : 'neutral', look: [0, 0], t, pose: breatheB(BP.stand, t, 1.5) });
  g.restore();
  focusLines(g, E.W / 2, 1010, 0.85 * (1 - ease.in(prog(t, 0.66, 1.2))) * (t > 0.62 ? 1 : 0), 3, 470);
}
registerShot('s01', { draw(g, t) { hookFrame(g, t); } });

registerShot('s02', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0.12 - 0.16 * p, y: 1.2, z: 2.0 + 0.2 * p - 0.3 * (1 - ease.out(prog(t, 0, 0.3))), f: 1150, cy: E.H * 0.44 });
  const Z = 3.35, [x, y] = P(c, 0, 0, Z), s = beanS(c, Z);
  const wag = Math.sin(t * 15) * 10 * clamp(prog(t, 0.05, 0.25));
  const pose = posesB(t, [[0, 'stand'], [0.02, { ...BP.wag, hF: [BP.wag.hF[0] + wag, BP.wag.hF[1]], eF: [BP.wag.eF[0] + wag * 0.4, BP.wag.eF[1]] }]], 0.18);
  livingRoom(g, c, t, { table: false, items: [{ z: Z, draw: (g) => drawBean(g, { x, y, s, char: SAM, pose: breatheB(pose, t), facing: 1, front: true, expr: 'smirk', blink: blinkAt(t, 2.9, 0.5),
    prop: (g, h) => { g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = Math.min(5.6, 18 / s) * 0.85; g.beginPath(); g.moveTo(h[0], h[1]); g.lineTo(h[0] + 1, h[1] - 20); g.stroke(); } }) }] });
} });
