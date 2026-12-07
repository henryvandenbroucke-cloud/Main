// s03–s07 — the lab: scientist, volunteers watching a yawn video on loop, more than half yawn, the TV switches off.
import { E, registerShot, ease, prog, key, lerp, clamp, shake, blurLayer, veil, alpha, rr, glow } from '/engine/core.js';
import { drawBean, bigBean, BP, posesB, breatheB, blinkAt, yawnK, INK } from '../lib/bean.js';
import { cam3, P, beanS, box3, boxCols, shadow3 } from '../lib/p3.js';
import { labRoom, LAB, tvPicture, beaker, labChair } from '../sets/lab.js';
import { percentBar, outlinedText, eyeIcon, loopIcon, popK, popAt, card } from '../lib/ui.js';
import { DOC, SUBJECTS } from '../cast.js';

const clip = (g, h, s) => { // clipboard in the hand
  g.save(); g.translate(h[0] + 4, h[1] - 6); g.rotate(-0.12);
  rr(g, -4, -40, 36, 48, 4); g.fillStyle = '#b07a45'; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(0, -34, 28, 38); g.fillStyle = '#9aa4b8'; for (let i = 0; i < 4; i++) g.fillRect(4, -28 + i * 8, 18, 2.5);
  g.fillStyle = '#5a5f6e'; g.fillRect(8, -44, 14, 7); g.restore();
};

registerShot('s03', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: -0.15 + 0.2 * p, y: 1.25, z: 1.75 + 0.3 * p, f: 1150, cy: E.H * 0.41 });
  const Z = 3.6, [x, y] = P(c, 0.15, 0, Z), s = beanS(c, Z);
  labRoom(g, c, t, { tv: false, items: [{ z: Z, draw: (g) => drawBean(g, { x, y, s, char: DOC, pose: breatheB(BP.holdFront, t), facing: -1, front: false, expr: t > 0.45 ? 'happy' : 'smile', blink: blinkAt(t, 3.1), look: [-0.4, 0.4], prop: (g, h) => clip(g, h, s), t }) }] });
  // big green tick pops beside the clipboard on "tested"
  const k = popK(t, 0.42, 0.3);
  popAt(g, E.W * 0.22, E.H * 0.36, k, (g) => { g.save(); g.translate(E.W * 0.22, E.H * 0.36); g.beginPath(); g.arc(0, 0, 92, 0, 7); g.fillStyle = '#3fbf5f'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 24; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-40, 2); g.lineTo(-10, 32); g.lineTo(44, -30); g.stroke(); g.restore(); });
  // blurred beakers in the foreground
  blurLayer(g, 6, (g) => { ['#ff6fa8', '#22b8e0', '#ffd23f'].forEach((col, i) => beaker(g, c, -0.72 + i * 0.16, 0.62, c.z + 0.85, 0.9, col, t, i)); });
} });

// volunteers seen from behind, watching the TV on the back wall
function tvRoom(g, t, info, o = {}) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0.08 - 0.16 * p, y: 1.5, z: 0.85 + (o.push ?? 0.4) * p, f: 1120, cy: E.H * 0.31 });
  const Z = 3.05; const xs = [-1.4, -0.47, 0.47, 1.4];
  const items = xs.map((X, i) => { const [x, y] = P(c, X, 0, Z), s = beanS(c, Z);
    return { z: Z, draw: (g) => { labChair(g, c, X, Z + 0.05, '#ff9f43'); drawBean(g, { x, y, s, char: SUBJECTS[i + (i > 1 ? 1 : 0)], pose: breatheB(BP.sitFront, t, 1, i), back: true, facing: 1, shadow: false, yawn: o.yawns ? o.yawns(t, i) : 0, stretch: 'sitFrontStretch' }); } }; });
  labRoom(g, c, t, { tvT: o.tvT ?? t, tvOn: o.tvOn ? o.tvOn(t) : 1, counter: false, items });
  return c;
}
registerShot('s04', { draw(g, t, info) { tvRoom(g, t, info, { tvT: t + 0.2 }); } });

// insert: the TV fills the frame; the yawn loops faster and faster, counter to x30
registerShot('s05', { draw(g, t, info) {
  const p = prog(t, 0.05, info.dur - 0.15);
  const z = 1 + 0.08 * ease.inOut(t / info.dur);
  g.fillStyle = '#eef3fa'; g.fillRect(0, 0, E.W, E.H);
  blurLayer(g, 8, (g) => { const c = cam3({ x: 0, y: 1.7, z: 3.0, f: 900, cy: E.H * 0.42 }); labRoom(g, c, t, { tv: false, counter: false }); });
  g.save(); g.translate(E.W / 2, E.H * 0.43); g.scale(z, z); g.rotate(-0.025 + 0.02 * p); g.translate(-E.W / 2, -E.H * 0.43);
  const x = 50, y = 560, w = 980, h = 700;
  rr(g, x - 34 + 8, y - 34 + 14, w + 68, h + 68, 40); g.fillStyle = 'rgba(20,20,40,.3)'; g.fill();
  rr(g, x - 34, y - 34, w + 68, h + 68, 40); g.fillStyle = '#23262f'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  // loop speeds up: period 1.15 s -> 0.42 s
  let ph = 0; const N = 40; for (let i = 0; i < N; i++) { const tt = (t * (i + 0.5)) / N; ph += (t / N) / lerp(1.15, 0.42, ease.in(prog(tt, 0, info.dur))); }
  g.save(); rr(g, x, y, w, h, 12); g.clip(); tvPicture(g, x, y, w, h, (ph % 1) * 1.6, { period: 1.6 }); g.restore();
  g.restore();
  blurLayer(g, 5, (g) => { [[170, 1640, SUBJECTS[1]], [880, 1700, SUBJECTS[3]]].forEach(([x, y, ch], i) => bigBean(g, x, y, 260, { char: ch, back: true, pose: breatheB(BP.stand, t, 1, i) })); });
  const n = Math.max(1, Math.min(30, Math.round(1 + 29 * ease.in(p))));
  const k = popK(t, 0.0, 0.25);
  popAt(g, 540, 300, k, (g) => { loopIcon(g, 330, 300, 1.25, t * (3 + 8 * p)); outlinedText(g, `x${n}`, 460, 308, { size: 190, color: '#ffd23f', sw: 26, align: 'left' }); });
} });

// front view: volunteers in a row facing the TV (camera), yawns ripple, 55% bar
function frontRow(g, t, info, o) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: -0.3 + 0.45 * p, y: 1.1, z: 2.1 + 0.3 * p, f: 1100, cy: E.H * 0.47 });
  const Z = 4.3, xs = [-1.5, -0.75, 0, 0.75, 1.5];
  const items = []; xs.forEach((X, i) => { const [x, y] = P(c, X, 0, Z), s = beanS(c, Z);
    items.push({ z: Z + 0.3, draw: (g) => { labChair(g, c, X, Z, '#ff9f43'); box3(g, c, { x0: X - 0.26, x1: X + 0.26, y0: 0.47, y1: 1.0, z0: Z + 0.25, z1: Z + 0.31 }, boxCols('#ff9f43')); } });
    items.push({ z: Z, draw: (g) => drawBean(g, { x, y, s, char: SUBJECTS[i], pose: breatheB(BP.sitFront, t, 1, i * 2), front: true, facing: 1, shadow: false, yawn: o.yawns(t, i), stretch: 'sitFrontStretch', expr: o.expr(t, i), blink: blinkAt(t, 2.7 + i * 0.4, i), t }) }); });
  labRoom(g, c, t, { tv: false, items });
  glow(g, E.W / 2, E.H * 0.3, E.W * 0.9, '#bfe4ff', 0.12);
  // the back of the TV + a camera on a tripod in the foreground, out of focus
  blurLayer(g, 9, (g) => { box3(g, c, { x0: 0.78, x1: 1.02, y0: 0.82, y1: 0.98, z0: c.z + 0.8, z1: c.z + 1.0 }, boxCols('#3a3f4c'));
    const a = P(c, 0.9, 0.82, c.z + 0.9), b = P(c, 0.7, 0, c.z + 0.9), d = P(c, 1.1, 0, c.z + 0.9); g.strokeStyle = '#3a3f4c'; g.lineWidth = 16; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(a[0], a[1]); g.lineTo(d[0], d[1]); g.stroke(); });
}
const RIPPLE = [0.15, null, 0.62, 1.1, null];
registerShot('s06', { draw(g, t, info) {
  frontRow(g, t, info, { yawns: (t, i) => RIPPLE[i] == null ? 0 : yawnK(t, RIPPLE[i], 1.5), expr: (t, i) => (i === 1 ? 'sleepy' : i === 4 ? 'neutral' : 'neutral') });
  percentBar(g, t, { t0: 0.95, dur: 0.9, to: 0.55, label: 'YAWNED', y: 170 });
} });
// TV switches off; eye icon gets crossed out
registerShot('s07', { draw(g, t, info) {
  tvRoom(g, t, info, { push: 0.25, tvT: t + 1.1, tvOn: (t) => 1 - prog(t, 0.22, 0.42) });
  const k = popK(t, 0.5, 0.3);
  popAt(g, E.W / 2, E.H * 0.33, k, (g) => eyeIcon(g, E.W / 2, E.H * 0.33, 1.6, ease.out(prog(t, 0.85, 1.1))));
} });
