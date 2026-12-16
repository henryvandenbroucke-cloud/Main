// s01–s05: the hook (Tokyo crossing, the go lamp already glowing blue, Sam staring), the BLUE flare, the macro look at
// the lamp + eyedropper swatch, and Kenji calling it "AO".
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, mix, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { bigBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { outlinedText, popK, popAt, card, focusLines } from '../lib/ui.js';
import { bean } from '../lib/wt.js';
import { carSignal, lamp, swatch, bubble, GO, RED, YEL } from '../lib/light.js';
import { W, rel, u01, cross, eyedropper } from '../lib/blue.js';
import { crossing, crossCam, sigAt } from '../sets/crossing.js';
import { JP } from '../sets/street.js';
import { SAM, KENJI } from '../cast.js';

// ---------------------------------------------------------------- the hook composition (s01 start == s26 end -> loop)
export const HOOK = { cam: { x: 0.35, y: 2.2, z: 0.9, f: 1250, cy: E.H * 0.58 }, sam: [360, 980, 175] };
const LOOKUP = { head: [6, -208], sh: [1, -174], hip: [0, -100], eF: [26, -142], hF: [20, -108], eB: [-24, -140], hB: [-14, -110], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] };
// z = zoom around the signal; o.expr, o.look, o.glow (extra lamp glow)
export function hookFrame(g, t, z, o = {}) {
  const c = crossCam(HOOK.cam), s = sigAt(c);
  g.save(); g.translate(s.x, s.y); g.scale(z, z); g.translate(-s.x, -s.y);
  crossing(g, c, t, { tod: 0.66, state: 'go', goCol: GO.ao, ped: false });
  if (o.glow) glow(g, s.x - 2.3 * s.u, s.y, s.u * 7, GO.ao, o.glow);
  g.restore();
  // depth: darken the street a touch so Sam pops
  g.fillStyle = linGrad(g, 0, E.H * 0.45, 0, E.H, [alpha('#120c28', 0), alpha('#120c28', 0.55)]); g.fillRect(0, 0, E.W, E.H);
  const [sx, sy, R] = HOOK.sam, zz = lerp(1, z, 0.5);
  g.save(); g.translate(540, E.H); g.scale(zz, zz); g.translate(-540, -E.H);
  bigBean(g, sx, sy, R, { char: SAM, pose: breatheB(LOOKUP, t, 0.6), expr: o.expr || 'surprised', look: o.look || [0.55, -0.85], t, blink: blinkAt(t + 0.7), headTilt: -0.08 });
  g.restore();
  // blue spill on Sam's face from the lamp
  glow(g, sx + 60, sy - 60, R * 1.6, GO.ao, 0.12 + (o.glow || 0) * 0.3);
}
// hook zoom curve (shared so s26 can land exactly on s01's first frame)
export const HOOK_Z0 = 1.0;

registerShot('s01', { draw(g, t, info) {
  const gr = rel(info, W.green);
  const z = HOOK_Z0 + 0.16 * ease.out(prog(t, 0, 0.55)) + 0.05 * prog(t, 0.55, info.dur);
  const [sx, sy] = shake(t, 10 * (1 - prog(t, 0, 0.35)), 14, 2);
  g.save(); g.translate(sx, sy); hookFrame(g, t, z, { expr: 'surprised' }); g.restore();
  if (t < 0.4) focusLines(g, 700, 500, 0.6 * (1 - t / 0.4), 3, 380);
  // the "green light" they'd expect: a small card with a green lamp, crossed out
  const k = popK(t, gr - 0.05, 0.3); if (k > 0) popAt(g, 830, 860, k, (g) => {
    card(g, 690, 760, 280, 200, { r: 40 }); lamp(g, 830, 860, 62, GO.green, 1, { noGlow: true });
    cross(g, 830, 860, 70, prog(t, gr + 0.3, gr + 0.6));
  });
} });

// s02: close on the signal; on "BLUE" the go lamp flares and the frame flashes blue; Sam's jaw drops
registerShot('s02', { draw(g, t, info) {
  const b = rel(info, W.BLUE), u = u01(t, info), fl = prog(t, b, b + 0.08) * (1 - prog(t, b + 0.08, b + 0.9));
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1a1440', '#3a2060', '#120c28']); g.fillRect(0, 0, E.W, E.H);
  FX.stars(g, t, { count: 30, area: [0, 0, E.W, 900], color: alpha('#ffffff', 0.5) });
  const z = lerp(1.0, 1.08, ease.inOut(u)) + 0.06 * fl, [sx, sy] = shake(t, 14 * fl, 20, 4);
  g.save(); g.translate(540 + sx, 560 + sy); g.scale(z, z); g.translate(-540, -560);
  // arm + pole
  g.fillStyle = '#8d8fa0'; rr(g, 820, 520, 400, 40, 14); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  carSignal(g, 520, 560, 100, { state: 'go', goCol: t < b ? mix(GO.ao, '#0a6a78', 0.35) : GO.ao, k: t < b ? 0.75 : 1 });
  if (fl > 0) { glow(g, 290, 560, 900 * fl + 200, GO.ao, 0.9 * fl); FX.rings(g, 290, 560, t - b, { count: 3, r0: 120, r1: 700, color: '#bff6ff', a: 0.6 * (1 - prog(t, b, b + 1)), speed: 1.6, w: 6 }); }
  g.restore();
  g.fillStyle = alpha('#9ff0ff', 0.45 * fl); g.fillRect(0, 0, E.W, E.H);
  // Sam below, looking up; jaw drops on BLUE
  const sb = t < b ? 0 : ease.outBack(prog(t, b, b + 0.3)) * 18;
  bigBean(g, 540, 1660 + sb, 200, { char: SAM, pose: BP.stand, expr: t < b + 0.05 ? 'surprised' : 'shocked', look: [-0.2, -1], t, headTilt: 0.04 });
  glow(g, 540, 1560, 420, GO.ao, 0.18 + 0.4 * fl);
} });

// s03: "Look closely" — macro push into the lamp until the LED dots fill the frame
registerShot('s03', { draw(g, t, info) {
  const u = ease.inOut(u01(t, info)), r = lerp(300, 620, u);
  g.fillStyle = '#16171f'; g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = radGrad(g, 540, 760, 100, 1100, ['#2a2c38', '#101118']); g.fillRect(0, 0, E.W, E.H);
  lamp(g, 540, 760, r, GO.ao, 1);
  // visor edge at the top
  g.fillStyle = '#23252e'; g.beginPath(); g.arc(540, 760, r * 1.25, Math.PI * 1.05, Math.PI * 1.95); g.arc(540, 750, r * 1.05, Math.PI * 1.95, Math.PI * 1.05, true); g.closePath(); g.fill();
  FX.dust(g, t, { count: 16, color: '#bff6ff', a: 0.35, size: 3, speed: 8, seed: 4 });
} });

// s04: an eyedropper drags across the lamp; on "strange" a half-green / half-blue swatch pops; ? on "blue-green"
registerShot('s04', { draw(g, t, info) {
  const st = rel(info, W.strange), bg = rel(info, W.bluegreen), u = u01(t, info);
  g.fillStyle = radGrad(g, 540, 700, 100, 1100, ['#2a2c38', '#101118']); g.fillRect(0, 0, E.W, E.H);
  const r = lerp(430, 400, u); lamp(g, 540, 640, r, GO.ao, 1);
  // eyedropper path: in from the right, across the lamp, then lifts away holding the colour
  const p = ease.inOut(prog(t, 0.2, st - 0.1)), ex = lerp(1180, 600, p), ey = lerp(380, 640, p) - 260 * ease.inOut(prog(t, st, st + 0.4));
  eyedropper(g, ex, ey, 300, -0.75, p > 0.95 ? GO.ao : null);
  if (p > 0.2 && p < 1 && t < st) FX.sparkle(g, ex, ey, 30, '#ffffff', 0.8);
  // the swatch: left half green, right half blue
  const k = popK(t, st, 0.35); if (k > 0) popAt(g, 540, 1080, k, (g) => {
    card(g, 260, 960, 560, 250, { r: 36 });
    g.save(); rr(g, 290, 985, 500, 200, 24); g.clip(); g.fillStyle = GO.green; g.fillRect(290, 985, 250, 200); g.fillStyle = GO.blue; g.fillRect(540, 985, 250, 200);
    g.fillStyle = linGrad(g, 470, 0, 610, 0, [alpha(GO.ao, 0), GO.ao, alpha(GO.ao, 0)]); g.fillRect(470, 985, 140, 200); g.restore();
    rr(g, 290, 985, 500, 200, 24); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  });
  const q = popK(t, bg, 0.3); if (q > 0) popAt(g, 540, 1085, q, (g) => outlinedText(g, '?', 540, 1085, { size: 170, color: '#ffffff', sw: 26 }));
} });

// s05: Kenji at the crossing points up: "AO!" on "ao"; a 青 = BLUE card on "blue"
const POINTUP = { head: [4, -208], sh: [1, -174], hip: [0, -100], eF: [30, -200], hF: [52, -244], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] };
registerShot('s05', { draw(g, t, info) {
  const a = rel(info, W.ao1), b = rel(info, W.blue1), u = u01(t, info);
  const c = crossCam({ x: lerp(-0.25, -0.05, u), y: 2.0, z: lerp(0.5, 0.9, u), f: 1150, cy: E.H * 0.55 });
  crossing(g, c, t, { tod: 0.66, state: 'go', goCol: GO.ao, ped: false });
  g.fillStyle = linGrad(g, 0, E.H * 0.4, 0, E.H, [alpha('#120c28', 0), alpha('#120c28', 0.5)]); g.fillRect(0, 0, E.W, E.H);
  const pose = posesB(t, [[0, BP.stand], [a - 0.5, POINTUP]], 0.25);
  bigBean(g, 340, 900, 150, { char: KENJI, pose: breatheB(pose, t, 0.6), expr: t > a - 0.3 ? 'happy' : 'smile', look: [0.6, -0.7], t, talk: t > a && t < a + 0.45 ? 1 : 0, blink: blinkAt(t + 1.3) });
  glow(g, 420, 820, 260, GO.ao, 0.12);
  const ka = popK(t, a - 0.05, 0.3); if (ka > 0) popAt(g, 640, 690, ka, (g) => bubble(g, 640, 690, 'AO!', 96, { tx: 470, ty: 800 }));
  // 青 = BLUE card (top left, clear of the signal)
  const kb = popK(t, b - 0.08, 0.35); if (kb > 0) popAt(g, 330, 250, kb, (g) => {
    card(g, 40, 140, 600, 220, { r: 44 });
    g.save(); g.fillStyle = INK; g.font = `700 150px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('青', 155, 258); g.restore();
    outlinedText(g, '=', 290, 250, { size: 96, color: INK, stroke: '#ffffff', sw: 4, shadow: false });
    outlinedText(g, 'BLUE', 470, 252, { size: 104, color: GO.blue, sw: 18 });
  });
} });
