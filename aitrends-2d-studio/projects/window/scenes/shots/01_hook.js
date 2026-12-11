// s01 hook — the camera rockets down the cobbled street and slams onto a Georgian terrace (boom + shake); on "bricks" a red
// ring draws round the bricked-up window and the camera punches in.  s02 "Blame the taxman." — the taxman pops up, smug.
import { E, registerShot, ease, prog, key, lerp, clamp, shake, alpha, rr, glow } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { cam3, P, beanS } from '../lib/p3.js';
import { walkPose } from '/engine/rig2d.js';
import { bean } from '../lib/wt.js';
import { georgianStreet, GF, winRect } from '../sets/georgian.js';
import { qmark, popK, focusLines, outlinedText, card, popAt, sunburst } from '../lib/ui.js';
import { SAM, TAXMAN, TOWNS } from '../cast.js';

// the hook's bricked windows (the "hero" one is house 0, first floor, right column)
export const HOOK_BRICKS = new Set(['0:1:1', '-1:2:0', '1:1:-1', '1:2:1', '-1:1:-1', '2:2:0']);
export const bricksHook = (h, f, col) => HOOK_BRICKS.has(`${h}:${f}:${col}`) ? 1 : 0;
export const HERO = winRect(0, 1, 1);

export function hookCam(t) {
  const u = prog(t, 0, 0.55), fly = 0.35 * u + 0.65 * u * u * u;
  const [sx, sy] = shake(t, 0.06 * (1 - prog(t, 0.55, 1.0)) * (t > 0.55 ? 1 : 0), 22, 4);
  const punch = ease.inOut(prog(t, 2.3, 2.75));
  const hx = (HERO.x0 + HERO.x1) / 2, hy = (HERO.y0 + HERO.y1) / 2;
  return cam3({ x: lerp(lerp(0.6, 0.35, fly), hx, punch * 0.75) + sx, y: lerp(lerp(2.0, 3.6, fly), hy, punch * 0.7) + sy, z: lerp(-16, -3.2, fly) + 0.25 * ease.inOut(prog(t, 0.6, 2.3)) + 4.2 * punch, f: 1150, cy: E.H * lerp(0.62, 0.45, ease.inOut(u)) });
}
// red marker ring that draws itself around the hero window
export function heroRing(g, c, k0) {
  if (k0 <= 0) return;
  const a = P(c, HERO.x0 - 0.35, HERO.y1 + 0.45, GF - 0.1), b = P(c, HERO.x1 + 0.35, HERO.y0 - 0.3, GF - 0.1), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, rx = (b[0] - a[0]) / 2 * 1.1, ry = (b[1] - a[1]) / 2 * 1.05;
  g.save(); g.strokeStyle = '#ff2a2a'; g.lineCap = 'round'; g.lineWidth = Math.max(8, rx * 0.06); g.shadowColor = alpha('#000', 0.35); g.shadowBlur = 8;
  g.beginPath(); for (let i = 0; i <= 60 * k0; i++) { const an = -2.0 + (i / 60) * Math.PI * 2.15, wob = 1 + 0.03 * Math.sin(i * 0.7); const x = cx + Math.cos(an) * rx * wob, y = cy + Math.sin(an) * ry * wob; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
}
// Sam on the pavement looking up at his bricked window; two neighbours stroll past
export function hookPeople(c, t) {
  return [
    bean(c, -1.0, 5.3, { char: SAM, back: true, pose: BP.stand, t }),
    bean(c, lerp(-6.5, -1.2, t / 3.4), 4.7, { char: TOWNS[0], facing: 1, pose: walkPose(t * 6.2), expr: 'smile', t }),
    bean(c, lerp(7.5, 3.6, t / 3.4), 4.2, { char: TOWNS[1], facing: -1, pose: walkPose(t * 6.0 + 1), expr: 'neutral', t }),
  ];
}
registerShot('s01', { draw(g, t, info) {
  const c = hookCam(t);
  georgianStreet(g, c, t, { bricked: bricksHook, tod: 0.35, items: hookPeople(c, t) });
  if (t < 0.6) FX.speedLines(g, t, { cx: E.W / 2, cy: E.H * 0.45, count: 70, color: '#ffffff', a: 0.35 * ease.in(prog(t, 0.05, 0.5)), inner: 300 });
  focusLines(g, E.W / 2, E.H * 0.42, 0.6 * (1 - ease.in(prog(t, 0.58, 1.05))) * (t > 0.55 ? 1 : 0), 7, 520);
  heroRing(g, c, ease.out(prog(t, 2.3, 2.75)));
  // "BRICKS?!" tag pops by the ring
  const k = popK(t, 2.55, 0.3); if (k > 0) { const [x, y] = P(c, HERO.x1 + 0.2, HERO.y1 + 0.55, GF - 0.1); popAt(g, x, y, k, (g) => { g.save(); g.translate(x, y); g.rotate(-0.08); card(g, -150, -55, 300, 110, { r: 30, fill: '#ffd23f' }); outlinedText(g, 'BRICKS?!', 0, 2, { size: 62, color: INK, sw: 0.01, shadow: false, stroke: '#ffd23f' }); g.restore(); }); }
} });

registerShot('s02', { draw(g, t, info) {
  // blurred terrace behind, taxman pops up from below into a big close-up
  const c = cam3({ x: 0.3, y: 2.2, z: 1.2 + 0.2 * t, f: 1150, cy: E.H * 0.5 });
  georgianStreet(g, c, t + 3, { bricked: bricksHook, tod: 0.4 });
  g.fillStyle = alpha('#1a0c18', 0.25); g.fillRect(0, 0, E.W, E.H);
  g.save(); g.globalAlpha = 0.4 * ease.out(prog(t, 0.0, 0.25)); sunburst(g, t, '#ffd23f', '#ffbf1f', E.W / 2, E.H * 0.47, 18); g.restore();
  const up = ease.outBack(prog(t, 0.0, 0.32)), R = 250;
  const cx = E.W / 2, cy = lerp(E.H + 300, E.H * 0.47, up);
  bigBean(g, cx, cy, R, { char: TAXMAN, expr: t > 0.3 ? 'smirk' : 'surprised', look: [0.25, 0], blink: blinkAt(t, 1.0), t, pose: { ...BP.stand, eF: [30, -110], hF: [8, -128 + 6 * Math.sin(t * 14)], eB: [-30, -110], hB: [-8, -126 - 6 * Math.sin(t * 14)] } });
  // a gold coin flips up from his hand
  const ct = prog(t, 0.4, 1.2); if (ct > 0 && ct < 1) { const x = cx + 300, y = cy - 120 - Math.sin(ct * Math.PI) * 420, sx = Math.abs(Math.cos(ct * 18)); g.save(); g.translate(x, y); g.scale(Math.max(0.12, sx), 1); g.fillStyle = '#ffc93a'; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fillStyle = '#e8a020'; g.font = '700 60px Fredoka'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('£', 0, 2); g.restore(); }
  const k = popK(t, 0.35, 0.3); popAt(g, E.W / 2, 280, k, (g) => { card(g, E.W / 2 - 230, 225, 460, 110, { r: 55, fill: '#ffffff' }); outlinedText(g, 'THE TAXMAN', E.W / 2, 282, { size: 64, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
} });
