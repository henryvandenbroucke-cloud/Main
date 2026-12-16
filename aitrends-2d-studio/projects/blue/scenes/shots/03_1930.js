// s12–s17: 1930. The first electric signal comes out of a crate marked U.S.A., Hibiya in sepia, the lamp is plain green,
// the crowd calls it "ao" anyway, the calendar flips to 1947 and the law book writes 青 = GO.
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, mix, rr, glow, linGrad, radGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { BP, breatheB, blinkAt, INK } from '../lib/bean.js';
import { outlinedText, popK, popAt, card } from '../lib/ui.js';
import { calendar } from '../lib/ui2.js';
import { bean } from '../lib/wt.js';
import { P } from '../lib/p3.js';
import { GO, bubble } from '../lib/light.js';
import { W, rel, u01, studioBack, badge, tick, crate, lawBook, wordStamp } from '../lib/blue.js';
import { crossing, crossCam, oldSignal, sigAt } from '../sets/crossing.js';
import { JP } from '../sets/street.js';
import { TOWNS } from '../cast.js';

// old-film look over a whole frame (grain + flicker + scratches)
function film(g, t, a = 1) {
  const fl = 0.04 * Math.sin(t * 41) * Math.sin(t * 13.7);
  g.fillStyle = alpha('#2a1808', clamp(0.05 + fl) * a); g.fillRect(0, 0, E.W, E.H);
  g.strokeStyle = alpha('#fff4dc', 0.22 * a); g.lineWidth = 2;
  for (let i = 0; i < 2; i++) { const sx = ((Math.sin(Math.floor(t * 12) * 12.9898 + i * 78.233) * 43758.5453) % 1 + 1) % 1 * E.W; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + 5, E.H); g.stroke(); }
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.45, E.H * 0.3, E.H * 0.8, [alpha('#2a1808', 0), alpha('#2a1808', 0.5 * a)]); g.fillRect(0, 0, E.W, E.H);
}
const SEPIA = ['#f3e2c2', '#c9a474'];
const POINTUP = { head: [4, -208], sh: [1, -174], hip: [0, -100], eF: [30, -200], hF: [52, -244], eB: [-7, -136], hB: [-9, -100], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] };
const LOOKUP = { head: [6, -208], sh: [1, -174], hip: [0, -100], eF: [26, -142], hF: [20, -108], eB: [-24, -140], hB: [-14, -110], kF: [6, -50], fF: [3, 0], kB: [-6, -50], fB: [-11, 0] };
const blendPose = (a, b, k) => { const o = {}; for (const key in a) o[key] = [lerp(a[key][0], b[key][0], k), lerp(a[key][1], b[key][1], k)]; return o; };

// ---------------------------------------------------------------- s12 a crate marked U.S.A. slides in; the signal rises out and switches on
registerShot('s12', { draw(g, t, info) {
  const u = u01(t, info), fi = rel(info, W.first), open = fi + 0.15;
  studioBack(g, t, SEPIA[0], SEPIA[1], 720);
  const z = lerp(1.0, 1.08, ease.inOut(u)); g.save(); g.translate(540, 800); g.scale(z, z); g.translate(-540, -800);
  const cx = lerp(1500, 540, ease.outBack(prog(t, 0, 0.45))), lid = prog(t, open, open + 0.45);
  // signal rises out of the crate (drawn first so the crate front covers its base)
  const rise = ease.outBack(prog(t, open + 0.2, open + 0.75)), sy = lerp(1150, 600, rise);
  if (rise > 0.001) { g.save(); g.beginPath(); g.rect(0, 0, E.W, 960); g.clip();
    g.fillStyle = '#4a3a2a'; rr(g, cx - 18, sy + 150, 36, 400, 8); g.fill();
    const on = prog(t, open + 0.8, open + 0.85) * (0.6 + 0.4 * Math.sin(prog(t, open + 0.85, open + 1.15) * 20) ** 2 * (1 - prog(t, open + 0.85, open + 1.15)) + 0.4 * prog(t, open + 0.85, open + 1.15));
    oldSignal(g, cx, sy, 44, { lampK: clamp(on), goCol: GO.green }); g.restore(); }
  crate(g, cx, 1100, 560, 330, lid, 'U.S.A.');
  if (lid > 0) for (let i = 0; i < 6; i++) { const a = -1.9 + i * 0.25, d = 80 + 260 * ease.out(prog(t, open, open + 0.7)); g.fillStyle = alpha('#e8c890', 1 - prog(t, open + 0.3, open + 0.8)); g.beginPath(); g.ellipse(cx + Math.cos(a) * d, 935 + Math.sin(a) * d * 0.6, 22, 8, a, 0, 7); g.fill(); }
  g.restore();
  film(g, t, 0.8);
} });

// ---------------------------------------------------------------- s13 Hibiya 1930 in sepia: the signal in colour; TOKYO / 1930 badges
function crowd(c, t, o = {}) {
  const P0 = o.pos || [[-1.9, 3.4], [-0.7, 2.6], [1.5, 3.0], [2.4, 4.2]];
  return TOWNS.map((ch, i) => { const [X, Z] = P0[i], walk = o.walk ? (i % 2 ? 1 : -1) * o.walk : 0;
    const pose = o.pose ? o.pose(i) : BP.stand;
    return bean(c, X + walk * t, Z, { char: ch, pose: breatheB(pose, t + i, 0.6), expr: o.expr ? o.expr(i) : 'neutral', look: o.look || [0.3, -0.8], t: t + i * 0.3, facing: X < 0.9 ? 1 : -1, talk: o.talk ? o.talk(i) : 0, blink: blinkAt(t + i * 0.7) }); });
}
registerShot('s13', { draw(g, t, info) {
  const u = u01(t, info), tk = rel(info, W.tokyo), yr = rel(info, W.y1930);
  const c = crossCam({ x: lerp(-0.6, -0.2, ease.inOut(u)), y: 1.6, z: lerp(-3.2, -2.2, ease.inOut(u)), cy: E.H * 0.56 });
  crossing(g, c, t, { era: 1930, lampK: 1, goCol: GO.green, items: crowd(c, t, { walk: 0.18, pos: [[-1.6, 4.0], [-0.4, 5.6], [1.6, 4.6], [2.1, 7.0]] }) });
  badge(g, 540, 180, 'TOKYO', popK(t, tk - 0.05, 0.3) > 0 ? prog(t, tk - 0.05, tk + 0.25) : 0, { fill: '#e8343a', size: 70, rot: -0.04 });
  badge(g, 540, 310, '1930', popK(t, yr - 0.05, 0.3) > 0 ? prog(t, yr - 0.05, yr + 0.25) : 0, { fill: '#2a2420', size: 84, rot: 0.03 });
  film(g, t, 0.5);
} });

// ---------------------------------------------------------------- s14 close on the old signal: plain green + a tick
registerShot('s14', { draw(g, t, info) {
  const u = u01(t, info), gr = rel(info, W.green3);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#e9d6b0', '#c4a070', '#8a6a44']); g.fillRect(0, 0, E.W, E.H);
  const z = lerp(1.0, 1.1, ease.inOut(u)); g.save(); g.translate(540, 720); g.scale(z, z); g.translate(-540, -720);
  g.fillStyle = '#4a3a2a'; rr(g, 560, 0, 34, 300, 6); g.fill(); rr(g, 520, 1080, 40, 900, 8); g.fill();
  const flare = Math.sin(prog(t, gr - 0.1, gr + 0.6) * Math.PI);
  oldSignal(g, 540, 700, 92, { lampK: 1 + 0.4 * flare, goCol: GO.green });
  tick(g, 860, 700 + 2.4 * 92, 92, prog(t, gr - 0.02, gr + 0.3), -0.1);
  g.restore();
  film(g, t, 0.6);
} });

// ---------------------------------------------------------------- s15 the 1930 crowd points up and calls it AO!
registerShot('s15', { draw(g, t, info) {
  const u = u01(t, info), pe = rel(info, W.people), bl = rel(info, W.blue3);
  const c = crossCam({ x: lerp(0.1, 0.25, u), y: 1.3, z: lerp(-1.1, -0.8, ease.inOut(u)), cy: E.H * 0.5 });
  const pos = [[-1.7, 2.8], [-0.55, 2.2], [0.75, 2.45], [1.85, 3.0]];
  const ptK = (i) => ease.inOut(prog(t, pe + i * 0.12, pe + i * 0.12 + 0.3));
  crossing(g, c, t, { era: 1930, lampK: 1, goCol: GO.green, items: crowd(c, t, { pos,
    pose: (i) => blendPose(LOOKUP, POINTUP, i % 2 === 0 ? ptK(i) : 0), expr: (i) => (t > bl - 0.1 + i * 0.1 ? 'happy' : 'smile'),
    talk: (i) => (t > bl + i * 0.1 && t < bl + i * 0.1 + 0.5 ? 1 : 0), look: [0.2, -0.9] }) });
  film(g, t, 0.45);
  // bubbles above heads (the lamp is still green — they say blue)
  const words = ['AO!', '青!', 'AO!', '青!'];
  pos.forEach(([X, Z], i) => { const k = popK(t, bl - 0.08 + i * 0.1, 0.28); if (k <= 0) return; const [hx, hy] = P(c, X, 2.0, Z);
    const bx = clamp(hx + (i < 2 ? 40 : -40), 160, 920), by = hy - 140 - (i % 2) * 70;
    popAt(g, bx, by, k, (g) => bubble(g, bx, by, words[i], 70, { tx: hx, ty: hy - 30, font: i % 2 ? JP : 'Fredoka', color: '#1e78d8' })); });
} });

// ---------------------------------------------------------------- s16 the calendar flips 1930 -> 1947; sepia fades to colour
registerShot('s16', { draw(g, t, info) {
  const u = u01(t, info), yr = rel(info, W.y1947), col = prog(t, yr, yr + 0.6);
  studioBack(g, t, mix(SEPIA[0], '#e9f4ff', col), mix(SEPIA[1], '#9fc8ee', col), 760);
  const z = lerp(1.0, 1.06, ease.inOut(u)); g.save(); g.translate(540, 760); g.scale(z, z); g.translate(-540, -760);
  const k = popK(t, 0, 0.3);
  popAt(g, 540, 760, k, (g) => calendar(g, 540, 420, 560, '1930', 'TOKYO', { flip: ease.inOut(prog(t, yr - 0.15, yr + 0.2)), next: '1947', band: t > yr ? '#1e78d8' : '#8a5a2a' }));
  if (t > yr) FX.rings && FX.rings(g, 540, 740, t - yr, { count: 2, r0: 200, r1: 600, color: '#ffffff', a: 0.5 * (1 - prog(t, yr, yr + 0.8)), speed: 1.4, w: 6 });
  g.restore();
  film(g, t, 0.6 * (1 - col));
} });

// ---------------------------------------------------------------- s17 the 1947 law book writes 青 = GO; APPROVED stamp on "Blue"
registerShot('s17', { draw(g, t, info) {
  const u = u01(t, info), lw = rel(info, W.law), go = rel(info, W.go), ao = rel(info, W.ao3), bl = rel(info, W.Blue4);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#5a3a24', '#3a2414']); g.fillRect(0, 0, E.W, E.H);
  g.strokeStyle = alpha('#2a1808', 0.35); g.lineWidth = 5; for (let y = 40; y < E.H; y += 90) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + 14, 700, y - 12, E.W, y + 8); g.stroke(); }
  glow(g, 540, 720, 700, '#ffe0a0', 0.35);
  const [sx, sy] = shake(t, 12 * (t > bl ? 1 - prog(t, bl + 0.05, bl + 0.3) : 0), 22, 5);
  const z = lerp(1.0, 1.12, ease.inOut(u)); g.save(); g.translate(540 + sx, 740 + sy); g.scale(z, z); g.rotate(lerp(-0.03, 0.02, u)); g.translate(-540, -740);
  const inK = ease.outBack(prog(t, 0, 0.45)), by = lerp(1500, 740, inK);
  lawBook(g, 540, by, 900, { write: prog(t, lw - 0.1, go + 0.25) });
  // on "ao": the 青 glows aqua
  const ag = Math.sin(prog(t, ao - 0.1, ao + 0.7) * Math.PI); if (ag > 0) glow(g, 540 + 900 * 0.14, by - 594 * 0.05, 150, GO.ao, 0.7 * ag);
  wordStamp(g, 720, by + 180, prog(t, bl - 0.04, bl + 0.2), 'APPROVED', '#d8302a', -0.16, 64, '1947');
  g.restore();
} });
