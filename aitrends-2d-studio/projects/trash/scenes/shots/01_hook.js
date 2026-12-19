// s01 hook — the camera rockets down a neon Tokyo street and slams onto Sam holding up an empty bottle (boom + shake);
// he looks left, right: no bin anywhere.  s02 "Good luck." — high wide shot, Sam alone, a tumbleweed rolls by.
import { E, registerShot, ease, prog, key, lerp, clamp, shake, alpha, rr } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { cam3, P, beanS } from '../lib/p3.js';
import { tokyoStreet, bottle } from '../sets/street.js';
import { qmark, popK, focusLines } from '../lib/ui.js';
import { SAM } from '../cast.js';

export const SAMZ = 4.2;
export const holdBottle = (sz = 46, rot = 0.12) => (g, h) => bottle(g, h[0] + 4, h[1] - sz * 0.32, sz, rot);
// raise the bottle toward the camera
export const BP_SHOW = { ...BP.stand, eF: [24, -150], hF: [40, -176], head: [4, -208] };

export function hookCam(t) {
  const u = prog(t, 0, 0.55), fly = 0.35 * u + 0.65 * u * u * u;
  const [sx, sy] = shake(t, 0.05 * (1 - prog(t, 0.55, 1.0)) * (t > 0.55 ? 1 : 0), 22, 4);
  return cam3({ x: lerp(0.2, 0.05, fly) + sx, y: lerp(1.75, 1.42, fly) + sy, z: lerp(-14, SAMZ - 1.25, fly) + 0.12 * ease.inOut(prog(t, 0.6, 2.4)), f: 1150, cy: E.H * lerp(0.6, 0.47, ease.inOut(u)) });
}
export function samSearch(g, c, t, o = {}) {
  const [x, y] = P(c, 0, 0.0, SAMZ), s = beanS(c, SAMZ);
  const look = t < 0.85 ? [0, 0] : t < 1.35 ? [-0.75, 0] : t < 1.85 ? [0.75, 0] : [0, 0.1];
  const tilt = t < 0.85 ? 0 : t < 1.35 ? -0.1 : t < 1.85 ? 0.1 : 0;
  drawBean(g, { x, y, s, char: SAM, front: true, facing: 1, pose: breatheB(posesB(t, [[0, 'stand'], [0.45, BP_SHOW]], 0.2), t, 1.2),
    expr: t > 1.9 ? 'worried' : 'surprised', look, headTilt: tilt, blink: blinkAt(t, 3.1, 0.4), sweat: clamp((t - 1.95) * 3), t,
    prop: holdBottle(), ...o });
}
registerShot('s01', { draw(g, t) {
  const c = hookCam(t);
  tokyoStreet(g, c, t, { items: [{ z: SAMZ, draw: (g) => samSearch(g, c, t) }] });
  if (t < 0.6) FX.speedLines(g, t, { cx: E.W / 2, cy: E.H * 0.5, count: 70, color: '#ffffff', a: 0.35 * ease.in(prog(t, 0.05, 0.5)), inner: 300 });
  focusLines(g, E.W / 2, E.H * 0.42, 0.7 * (1 - ease.in(prog(t, 0.58, 1.05))) * (t > 0.55 ? 1 : 0), 7, 520);
  // question marks on the look-left / look-right beats
  const [hx, hy] = P(c, 0, 1.75, SAMZ);
  const q1 = popK(t, 0.9, 0.28), q2 = popK(t, 1.4, 0.28);
  if (q1 > 0) qmark(g, hx - 330, hy - 120, 0.9 * q1, -0.25);
  if (q2 > 0) qmark(g, hx + 330, hy - 170, 1.05 * q2, 0.25, '#ff6fa8');
} });

// tumbleweed (screen space)
function tumbleweed(g, x, y, r, rot) {
  g.save(); g.translate(x, y); g.fillStyle = alpha('#000', 0.25); g.beginPath(); g.ellipse(0, r * 1.02, r * 0.9, r * 0.16, 0, 0, 7); g.fill(); g.rotate(rot);
  g.strokeStyle = '#a8743a'; g.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const a = i * 2.39, b = a + 2.1; g.lineWidth = Math.max(1, r * 0.09); g.beginPath(); g.ellipse(0, 0, r * (0.55 + (i % 4) * 0.13), r * (0.4 + (i % 3) * 0.2), a, 0, Math.PI * 1.6); g.stroke(); }
  g.strokeStyle = '#7a4f22'; g.lineWidth = Math.max(1, r * 0.06); g.beginPath(); g.arc(0, 0, r * 0.95, 0, 7); g.stroke();
  g.restore();
}
registerShot('s02', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0.2, y: lerp(3.4, 4.3, p), z: lerp(-2.6, -3.4, p), f: 1100, cy: E.H * 0.36 });
  const Z = 4.6;
  tokyoStreet(g, c, t + 3, { items: [
    { z: Z, draw: (g) => { const [x, y] = P(c, 0, 0, Z), s = beanS(c, Z); drawBean(g, { x, y, s, char: SAM, front: true, pose: breatheB({ ...BP.stand, eF: [16, -142], hF: [22, -150] }, t), expr: 'worried', look: [0.5, 0.2], t, sweat: 0.5, prop: holdBottle(44, 0.2) }); } },
    { z: 2.2, draw: (g) => { const u = prog(t, 0.0, info.dur); const X = lerp(-3.4, 3.6, u), bounce = Math.abs(Math.sin(u * Math.PI * 2.5)) * 0.4; const [x, y, k] = P(c, X, 0.32 + bounce, 2.2); tumbleweed(g, x, y, 0.32 * k, u * 12); } },
  ] });
} });
