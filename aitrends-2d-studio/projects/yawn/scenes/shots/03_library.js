// s08–s10 — the library: reading about yawning; three of four readers yawn; the fourth fights the urge.
import { E, registerShot, ease, prog, key, lerp, clamp, shake, blurLayer, veil, alpha, rr, glow } from '/engine/core.js';
import { drawBean, bigBean, BP, posesB, breatheB, blinkAt, yawnK, INK, drawHead } from '../lib/bean.js';
import { cam3, P, beanS, box3, boxCols } from '../lib/p3.js';
import { libraryRoom, readingTable, bankerLamp, book, TOP } from '../sets/library.js';
import { outlinedText, popK, popAt, card, sunburst } from '../lib/ui.js';
import { SUBJECTS } from '../cast.js';

const READ = { ...BP.sitFront, eF: [14, -128], hF: [2, -116], eB: [-14, -128], hB: [-2, -116] };
const READERS = [SUBJECTS[2], SUBJECTS[4], SUBJECTS[3], SUBJECTS[0]];
// a reader behind the table holding a book; book drawn in screen space over the hands
function reader(c, X, Z, ch, o, t) {
  const [x, y] = P(c, X, 0, Z), s = beanS(c, Z);
  return { z: Z, draw: (g) => {
    drawBean(g, { x, y, s, char: ch, pose: breatheB(o.yawn > 0.2 ? BP.sitFrontStretch : READ, t, 1, X), front: true, facing: 1, shadow: false, yawn: o.yawn, stretch: 'sitFrontStretch', expr: o.expr || 'neutral', look: o.look || [0, 0.5], blink: o.blink, t });
    if ((o.yawn || 0) < 0.2) { const bw = 78 * s; book(g, x, y - 108 * s, bw, { open: o.open ?? 1, color: o.bookColor || '#3d7be0' }); g.fillStyle = INK; for (const sx of [-1, 1]) { g.beginPath(); g.arc(x + sx * bw * 0.5, y - 104 * s, 6 * s, 0, 7); g.fill(); } }
  } };
}
registerShot('s08', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0.05, y: 1.1, z: 2.25 + 0.2 * p, f: 1150, cy: E.H * 0.44 });
  const Z = 3.75, open = ease.inOut(prog(t, 1.15, 1.6)), m = ease.inOut(prog(t, 0.95, 1.4));
  // book: held up beside the face (cover to camera), then brought down in front and opened
  const HOLD = { ...READ, eF: [34, -168], hF: [38, -206] }, RD = READ;
  const pose = m <= 0 ? HOLD : m >= 1 ? RD : Object.fromEntries(Object.keys(RD).map(k => [k, [lerp(HOLD[k][0], RD[k][0], m), lerp(HOLD[k][1], RD[k][1], m)]]));
  libraryRoom(g, c, t, { items: [
    { z: Z + 0.6, draw: (g) => { box3(g, c, { x0: -0.3, x1: 0.3, y0: 0.42, y1: 1.05, z0: Z + 0.28, z1: Z + 0.34 }, boxCols('#6a3a1e')); } },
    { z: Z, draw: (g) => { const [x, y] = P(c, 0, 0, Z), s = beanS(c, Z); const sleepy = prog(t, 1.95, 2.3);
      drawBean(g, { x, y, s, char: SUBJECTS[0], pose: breatheB(pose, t), front: true, shadow: false, expr: sleepy > 0.5 ? 'sleepy' : t < 1.0 ? 'happy' : 'neutral', look: t < 1.2 ? [0.3, 0] : [0, 0.7], blink: blinkAt(t, 2.6, 0.4), t });
      const bx = lerp(x + 82 * s, x, m), by = lerp(y - 214 * s, y - 108 * s, m), bw = lerp(105, 78, m) * s;
      book(g, bx, by, bw, { open, color: '#3d7be0', rot: lerp(0.12, 0, m) }); g.fillStyle = INK;
      if (m < 0.5) { g.beginPath(); g.arc(bx - bw * 0.42, by + bw * 0.45, 6 * s, 0, 7); g.fill(); } else for (const sx of [-1, 1]) { g.beginPath(); g.arc(x + sx * bw * (open > 0.5 ? 0.5 : 0.48), by + 4 * s, 6 * s, 0, 7); g.fill(); } } },
    { z: Z - 0.35, draw: (g) => { readingTable(g, c, -1.3, 1.3, Z - 1.1, Z - 0.05); bankerLamp(g, c, 0.47, TOP, Z - 0.32); tableProps(g, c, Z, t); } },
  ] });
} });

// stacks of books + a mug on the long table, near the camera
function tableProps(g, c, Z, t, wide) {
  const stack = (X, Zs, n, seed) => { for (let i = 0; i < n; i++) { const col = ['#e0403a', '#3d7be0', '#ffd23f', '#3fbf5f', '#8a5ad6'][(i + seed) % 5]; const off = ((i * 37 + seed) % 7 - 3) * 0.012; box3(g, c, { x0: X - 0.16 + off, x1: X + 0.16 + off, y0: TOP + i * 0.055, y1: TOP + (i + 1) * 0.055, z0: Zs, z1: Zs + 0.22 }, boxCols(col)); box3(g, c, { x0: X - 0.15 + off, x1: X + 0.155 + off, y0: TOP + i * 0.055 + 0.008, y1: TOP + (i + 1) * 0.055 - 0.008, z0: Zs - 0.004, z1: Zs + 0.2 }, boxCols('#fffaf0')); } };
  if (wide) { stack(-0.62, Z - 1.25, 4, 1); stack(0.7, Z - 1.1, 3, 3); mug(g, c, 0.27, Z - 1.4, t); return; }
  stack(-0.46, Z - 0.55, 4, 1); stack(-0.5, Z - 0.75, 2, 3);
  mug(g, c, 0.27, Z - 0.68, t);
}
// coffee mug drawn flat at its projected spot on the table
function mug(g, c, X, Z, t) {
  const [x, y, k] = P(c, X, TOP, Z), w = 0.085 * k, h = 0.1 * k, lw = Math.min(7, 0.006 * k);
  g.save(); g.lineJoin = 'round'; g.strokeStyle = INK;
  g.fillStyle = 'rgba(40,20,10,.25)'; g.beginPath(); g.ellipse(x + w * 0.1, y, w * 0.7, w * 0.16, 0, 0, 7); g.fill();
  g.lineWidth = lw * 3.2; g.beginPath(); g.arc(x + w * 0.5, y - h * 0.52, h * 0.24, -1.3, 1.3); g.stroke();
  g.lineWidth = lw * 1.4; g.strokeStyle = '#ffffff'; g.stroke(); g.strokeStyle = INK;
  rr(g, x - w / 2, y - h, w, h, w * 0.18); g.fillStyle = '#ffffff'; g.fill();
  g.save(); g.clip(); g.fillStyle = '#ff7a2a'; g.fillRect(x - w / 2, y - h * 0.62, w, h * 0.2); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(x + w * 0.18, y - h, w * 0.32, h); g.restore();
  g.lineWidth = lw; rr(g, x - w / 2, y - h, w, h, w * 0.18); g.stroke();
  g.beginPath(); g.ellipse(x, y - h, w / 2, w * 0.13, 0, 0, 7); g.fillStyle = '#6b3d22'; g.fill(); g.stroke();
  g.globalAlpha = 0.55; g.strokeStyle = '#ffffff'; g.lineWidth = lw * 1.3; g.lineCap = 'round';
  for (const o of [-0.18, 0.18]) { g.beginPath(); for (let i = 0; i <= 12; i++) { const v = i / 12; const px = x + o * w + Math.sin(v * 6 + t * 3 + o * 9) * w * 0.12, py = y - h * 1.15 - v * h * 0.9; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); }
  g.restore();
}
const YAWN_AT = [0.12, 0.5, 0.88];
// s09: a 2x2 split screen, one reader per panel (all four sit at the same table); a tally counts the yawns.
registerShot('s09', { draw(g, t, info) {
  const c = cam3({ x: 0, y: 1.1, z: 1.5, f: 1100, cy: E.H * 0.47 });
  const Z = 3.9, xs = [-0.93, -0.31, 0.31, 0.93];
  const items = xs.map((X, i) => reader(c, X, Z, READERS[i], { yawn: i < 3 ? yawnK(t, YAWN_AT[i], 1.45) : 0, expr: i === 3 ? (t > 0.9 ? 'suppress' : 'neutral') : 'neutral', bookColor: ['#e0403a', '#3fbf5f', '#ffd23f', '#3d7be0'][i] }, t));
  items.push({ z: Z - 0.35, draw: (g) => readingTable(g, c, -1.6, 1.6, Z - 1.8, Z - 0.05) });
  sunburst(g, t, '#ffd23f', '#ffc21f', E.W / 2, 830, 18);
  const PW = 500, PH = 520, X0 = 30, Y0 = 350, GAP = 20, s = beanS(c, Z), zoom = 1.45;
  for (let i = 0; i < 4; i++) {
    const px = X0 + (i % 2) * (PW + GAP), py = Y0 + (i >> 1) * (PH + GAP);
    const k = popK(t, i * 0.05, 0.28); if (k <= 0) continue;
    const [hx, fy] = P(c, xs[i], 0, Z), hy = fy - 192 * s;
    const bump = i < 3 ? 1 + 0.05 * Math.max(0, 1 - Math.abs(t - YAWN_AT[i] - 0.3) * 4) : 1;
    const [sx, sy] = i === 3 && t > 0.9 ? shake(t, 5, 40, 3) : [0, 0];
    popAt(g, px + PW / 2, py + PH / 2, k * bump, (g) => {
      g.save(); g.translate(sx, sy);
      g.fillStyle = 'rgba(27,26,34,.35)'; rr(g, px + 4, py + 14, PW, PH, 32); g.fill();
      g.save(); rr(g, px, py, PW, PH, 32); g.clip();
      g.translate(px + PW / 2, py + PH * 0.36); g.scale(zoom, zoom); g.translate(-hx, -hy);
      libraryRoom(g, c, t, { items });
      g.restore();
      rr(g, px, py, PW, PH, 32); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
      // tag: YAWNED (green) once they yawn; the fourth reader gets FIGHTING IT
      const tagAt = i < 3 ? YAWN_AT[i] + 0.3 : 0.95, tk = popK(t, tagAt, 0.25);
      if (tk > 0) popAt(g, px + 30 + 105, py + 52, tk, (g) => { const txt = i < 3 ? 'YAWNED' : 'FIGHTING IT', w = i < 3 ? 210 : 270;
        rr(g, px + 26, py + 24, w, 56, 28); g.fillStyle = i < 3 ? '#3fbf5f' : '#e0403a'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
        outlinedText(g, txt, px + 26 + w / 2, py + 53, { size: 36, color: '#ffffff', sw: 8, shadow: false }); });
      g.restore();
    });
  }
  // tally at the top: 1/4, 2/4, 3/4 as each yawn lands, then 75%
  const n = YAWN_AT.filter(a => t > a + 0.3).length, pct = t > 1.4;
  if (n > 0) { const kk = popK(t, pct ? 1.4 : YAWN_AT[n - 1] + 0.3, 0.25);
    popAt(g, E.W / 2, 185, kk, (g) => outlinedText(g, pct ? '75%' : `${n}/4`, E.W / 2, 190, { size: 190, color: pct ? '#ffffff' : '#ffffff', sw: 30 })); }
} });

registerShot('s10', { draw(g, t, info) {
  const c = cam3({ x: 0.9, y: 1.3, z: 1.2, f: 1000, cy: E.H * 0.3 });
  blurLayer(g, 6, (g) => libraryRoom(g, c, t + 3, {}));
  const z = 1 + 0.1 * ease.out(t / info.dur);
  const [sx, sy] = shake(t, 5 + 6 * prog(t, 0.2, 1.0), 40, 2);
  g.save(); g.translate(E.W / 2 + sx, 980 + sy); g.scale(z, z); g.translate(-E.W / 2, -980);
  bigBean(g, E.W / 2, 860, 340, { char: READERS[3], expr: 'suppress', t, pose: breatheB(BP.stand, t, 1.5) });
  g.restore();
  // strain marks
  g.strokeStyle = INK; g.lineWidth = 9; g.lineCap = 'round';
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const a = -0.5 + i * 0.4, r0 = 420 + (Math.sin(t * 30 + i) * 10), x = E.W / 2 + sd * Math.cos(a) * r0, y = 860 + Math.sin(a) * r0; g.beginPath(); g.moveTo(x, y); g.lineTo(x + sd * Math.cos(a) * 60, y + Math.sin(a) * 60); g.stroke(); }
} });
