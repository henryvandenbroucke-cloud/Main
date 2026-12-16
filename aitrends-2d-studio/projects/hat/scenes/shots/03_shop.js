// s06–s11: the hat shop. The Hatter licks a duty ticket; insert of the ticket pressed into the lining; hats grow fancier
// with bigger tax tags; the licence drops onto the wall and gets sealed; the shop front at dusk in the rain; the sign's
// words paint in one by one.
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { P, cam3 } from '../lib/p3.js';
import { bean } from '../lib/wt.js';
import { outlinedText, popK, popAt, card, sunburst } from '../lib/ui.js';
import { hatShop, shopCam, BACK } from '../sets/shop.js';
import { georgianStreet, GF, HW } from '../sets/georgian.js';
import { dutyTicket, hatInside, topHat, clothCap, taxTag, shopSign, anyHat } from '../lib/hat.js';
import { HATTER } from '../cast.js';

const rel = (info, w) => w - info.shot.start;

// Hatter behind the counter, holding a little duty ticket in his near hand
export function hatterAt(c, t, o = {}) {
  const { X = 0.2, Z = 2.4, pose = BP.stand, expr = 'happy', ticket = 0, look = [0, 0], scale = 1.25, blink = blinkAt(t, 2.7), front = true, facing = 1, sweat = 0, headTilt = 0 } = o;
  return bean(c, X, Z, { scale, char: HATTER, facing, front, pose: breatheB(pose, t, 0.8, 1), expr, look, blink, t, sweat, headTilt,
    prop: ticket > 0 ? (g, hf) => { g.save(); g.translate(hf[0], hf[1] - 10); dutyTicket(g, 0, 0, 58, -0.2, { a: clamp(ticket), glowA: 0.4 }); g.restore(); } : null });
}
const LICK = { head: [0, -208], sh: [0, -174], hip: [0, -100], eF: [34, -150], hF: [8, -186], eB: [-30, -138], hB: [-26, -104], kF: [8, -50], fF: [10, 0], kB: [-8, -50], fB: [-10, 0] };
const SHOW = { head: [0, -210], sh: [0, -174], hip: [0, -100], eF: [40, -170], hF: [44, -214], eB: [-30, -138], hB: [-26, -104], kF: [8, -50], fF: [10, 0], kB: [-8, -50], fB: [-10, 0] };

// ---------------------------------------------------------------- s06 "Every new hat needed a paper stamp,"
registerShot('s06', { draw(g, t, info) {
  const c = shopCam({ z: lerp(-2.6, -1.3, ease.inOut(prog(t, 0, info.dur))), y: lerp(2.0, 2.25, ease.inOut(prog(t, 0, info.dur))), x: lerp(-0.2, 0.25, ease.inOut(prog(t, 0, info.dur))) });
  const lick = rel(info, 12.92) - 0.1, show = 0.35;
  const pose = posesB(t, [[0, BP.stand], [show, SHOW], [lick, LICK]], 0.28);
  hatShop(g, c, t, { items: [hatterAt(c, t, { pose, ticket: prog(t, show, show + 0.25), expr: t > lick ? 'happy' : 'smile', look: t > show && t < lick ? [0.5, -0.5] : [0, 0] })] });
  // ticket sparkle as he shows it
  const sk = prog(t, show + 0.15, show + 0.8); if (sk > 0 && sk < 1) { const [x, y, k] = P(c, 0.2 + 0.36, 2.55, 2.4); FX.sparkle(g, x, y, 0.25 * k * Math.sin(sk * Math.PI), '#fff4c8', 0.9); }
  // lick: a little tongue + "SHLP" swoosh lines
  const lk = prog(t, lick + 0.05, lick + 0.45);
  if (lk > 0 && lk < 1) { const [x, y, k] = P(c, 0.2 + 0.05, 2.02, 2.4); g.fillStyle = '#ff7d8c'; g.beginPath(); g.ellipse(x + 0.02 * k, y + 0.02 * k, 0.05 * k, 0.035 * k * Math.sin(lk * Math.PI), 0, 0, 7); g.fill();
    g.strokeStyle = alpha('#ffffff', 0.8 * Math.sin(lk * Math.PI)); g.lineWidth = 0.012 * k; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x, y, (0.18 + i * 0.06) * k, -0.9, -0.3); g.stroke(); } }
} });

// ---------------------------------------------------------------- s07 "glued inside the lining." insert
registerShot('s07', { draw(g, t, info) {
  const press = rel(info, 13.86) - 0.05;
  const z = lerp(1.0, 1.18, ease.inOut(prog(t, 0, info.dur)));
  g.fillStyle = '#1a0e0a'; g.fillRect(0, 0, E.W, E.H);
  g.save(); g.translate(E.W / 2, 900); g.scale(z, z); g.rotate(lerp(-0.04, 0.03, prog(t, 0, info.dur))); g.translate(-E.W / 2, -900);
  g.fillStyle = radGrad(g, E.W / 2, 900, 100, 1000, ['#5a3a24', '#1a0e0a']); g.fillRect(-200, -200, E.W + 400, E.H + 400);
  const down = ease.in(prog(t, 0, press)), up = ease.out(prog(t, press + 0.35, press + 0.8));
  const tk = 1 - up * 0;  // ticket stays
  const ty = lerp(-260, 0, down), sq = t > press ? 1 + 0.08 * Math.sin((t - press) * 30) * Math.exp(-(t - press) * 8) : 1;
  hatInside(g, E.W / 2, 900, 360, 230, { ticket: t > press ? 1 : 0, ticketW: 250, ticketRot: -0.08, ticketGlow: 0.35 * prog(t, press, press + 0.3) });
  // the ticket on its way in, under the Hatter's thumb
  if (t <= press) { g.save(); g.translate(E.W / 2, 900 + ty); g.scale(lerp(1.5, 1, down), lerp(1.5, 1, down) * 0.8); dutyTicket(g, 0, 0, 250, -0.08); g.restore(); }
  else { g.save(); g.translate(E.W / 2, 900); g.scale(sq, 1 / sq); g.restore(); }
  // the thumb (a big ink oval + cuff) pushing down, then lifting away
  const thumbY = t <= press ? 900 + ty - 40 : lerp(860, 260, up), thumbX = E.W / 2 + 90 + up * 260;
  if (up < 1) { g.save(); g.translate(thumbX, thumbY); g.rotate(-0.5); g.fillStyle = '#f4f1ec'; g.beginPath(); g.ellipse(0, 0, 70, 95, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
    g.fillStyle = alpha('#e4b8a8', 0.6); g.beginPath(); g.ellipse(0, -40, 38, 28, 0, 0, 7); g.fill();
    g.fillStyle = '#2f8a5a'; g.fillRect(-90, 70, 180, 700); g.strokeRect(-90, 70, 180, 700); g.fillStyle = '#f4efe2'; g.fillRect(-90, 70, 180, 40); g.restore(); }
  // glue shine on press
  const gs = prog(t, press, press + 0.6); if (gs > 0 && gs < 1) for (const [dx, dy] of [[-150, -60], [140, 50], [-40, 90]]) FX.sparkle(g, E.W / 2 + dx, 900 + dy, 40 * Math.sin(gs * Math.PI), '#fff8e0', 0.9);
  g.restore();
  g.fillStyle = radGrad(g, E.W / 2, 900, 380, 1200, [alpha('#000', 0), alpha('#000', 0.6)]); g.fillRect(0, 0, E.W, E.H);
} });

// ---------------------------------------------------------------- s08 "The fancier the hat, the bigger the tax."
const ROW = [
  { kind: 'cap', s: 1.5, o: { col: '#8a7a5a' }, tag: '£', x: 150 },
  { kind: 'top', s: 1.45, o: { h: 0.8 }, tag: '££', x: 400 },
  { kind: 'top', s: 1.6, o: { h: 1.1, col: '#3a2a4a', band: '#e8c062', gold: 1 }, tag: '£££', x: 660 },
  { kind: 'top', s: 1.95, o: { h: 1.45, col: '#5a1a3a', band: '#e8c062', gold: 1, plume: 1 }, tag: '££££', x: 930 },
];
registerShot('s08', { draw(g, t, info) {
  const pops = [0.1, 0.32, 0.55, 0.85].map(x => rel(info, 15.36) + x * (rel(info, 16.3) - rel(info, 15.36)) / 0.85);
  const tags = [1.48, 1.68, 1.88, 2.06].map(x => rel(info, 16.7) + (x - 1.48));
  const pan = ease.inOut(prog(t, 0, info.dur));
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#3a2416', '#5a341c']); g.fillRect(0, 0, E.W, E.H);
  g.save(); g.globalAlpha = 0.22; sunburst(g, t, '#6a4428', '#7a5030', E.W / 2, 700, 16); g.restore();
  g.save(); g.translate(lerp(60, -60, pan), 0); g.scale(1, 1);
  // velvet display steps rising left to right
  ROW.forEach((h, i) => { const top = 1180 - i * 70; g.fillStyle = linGrad(g, 0, top, 0, top + 400, ['#8a2a3a', '#5a1a26']); rr(g, h.x - 125, top, 250, 520, 14); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.fillStyle = '#e8c062'; g.fillRect(h.x - 125, top + 16, 250, 10); });
  ROW.forEach((h, i) => { const top = 1180 - i * 70, k = popK(t, pops[i], 0.3); if (k <= 0) return;
    g.save(); g.translate(h.x, top); g.scale(k, k); anyHat(g, h.kind, 0, 0, h.s, { ...h.o, t }); g.restore();
    if (i === 3 && k > 0.9) FX.sparkle(g, h.x + 40, top - 330, 26 + 6 * Math.sin(t * 9), '#fff4c8', 0.9);
    // tax tag growing with the hat
    const tk = popK(t, tags[i], 0.28); if (tk <= 0) return;
    const sw = Math.sin((t - tags[i]) * 6 + i) * 0.25 * Math.exp(-(t - tags[i]) * 2);
    taxTag(g, h.x + (h.kind === 'cap' ? 60 : 55 * h.s * (h.o.w || 1)), top - (h.kind === 'cap' ? 60 : 70 * h.s), (0.85 + i * 0.25) * tk, h.tag, sw, { len: 40 + i * 14 });
  });
  // the last tag's bill unrolls down to the floor
  const ur = ease.out(prog(t, tags[3] + 0.25, tags[3] + 0.75));
  if (ur > 0) { const x = 930 + 112, y0 = 1180 - 210 + 40; g.fillStyle = '#fbf3de'; rr(g, x - 50, y0, 100, ur * 760, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.strokeStyle = alpha('#c0281e', 0.5); g.lineWidth = 3; for (let yy = y0 + 30; yy < y0 + ur * 760 - 20; yy += 34) { g.beginPath(); g.moveTo(x - 30, yy); g.lineTo(x + 30, yy); g.stroke(); } g.fillStyle = '#e2c68e'; rr(g, x - 58, y0 + ur * 760 - 14, 116, 28, 14); g.fill(); g.stroke(); }
  g.restore();
  g.fillStyle = radGrad(g, E.W / 2, 900, 400, 1250, [alpha('#000', 0), alpha('#000', 0.5)]); g.fillRect(0, 0, E.W, E.H);
} });

// ---------------------------------------------------------------- s09 "Hat shops needed a licence,"
registerShot('s09', { draw(g, t, info) {
  const seal = rel(info, 19.18) - 0.05, u = ease.inOut(prog(t, 0.25, info.dur));
  const c = shopCam({ z: lerp(-2.6, 1.6, u), x: lerp(0, -2.0, u), y: lerp(2.0, 3.6, u), cy: E.H * lerp(0.43, 0.5, u) });
  const [sx, sy] = shake(t, 10 * (1 - prog(t, seal, seal + 0.25)) * (t > seal ? 1 : 0), 30, 3);
  g.save(); g.translate(sx, sy);
  hatShop(g, c, t, { licenceK: prog(t, 0.05, 0.5), sealK: prog(t, seal, seal + 0.16),
    items: [hatterAt(c, t, { X: 0.4, pose: BP.stand, look: [-0.5, -0.8], expr: t > seal ? 'happy' : 'smile', front: true })] });
  g.restore();
} });

// ---------------------------------------------------------------- s10 "and a sign over the door:" (exterior, dusk, rain)
export const SIGN = { X: 1.75, Y: 3.85, Z: GF - 0.25, W: 1.55 };
export function shopFront(c, t) {   // an item drawn over house 0's ground floor
  return { z: GF - 0.06, draw: (g) => {
    const a = P(c, -2.75, 3.45, GF - 0.06), b = P(c, 2.75, 0, GF - 0.06), k = a[2];
    // painted timber shopfront
    g.fillStyle = '#244a3a'; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.strokeStyle = INK; g.lineWidth = Math.max(2, 0.03 * k); g.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    // fascia board + cornice
    g.fillStyle = '#1c3a2e'; g.fillRect(a[0], a[1], b[0] - a[0], 0.42 * k); g.fillStyle = '#e8dcc0'; g.fillRect(a[0] - 0.08 * k, a[1] - 0.1 * k, b[0] - a[0] + 0.16 * k, 0.12 * k);
    g.fillStyle = '#e8c062'; g.font = `700 ${0.26 * k}px "Playfair Display"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HATTER', (a[0] + P(c, 0.9, 0, GF)[0]) / 2, a[1] + 0.22 * k);
    // big glowing window full of hats
    const w0 = P(c, -2.5, 2.75, GF - 0.07), w1 = P(c, 0.9, 0.55, GF - 0.07);
    g.fillStyle = linGrad(g, 0, w0[1], 0, w1[1], ['#ffd88a', '#ffb860']); g.fillRect(w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1]);
    glow(g, (w0[0] + w1[0]) / 2, (w0[1] + w1[1]) / 2, 2.6 * k, '#ffc060', 0.35);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const hx = lerp(w0[0], w1[0], (i + 0.5) / 5), hy = lerp(w0[1], w1[1], 0.45 + j * 0.42); g.fillStyle = '#7a3a1e'; g.fillRect(hx - 0.32 * k, hy + 0.01 * k, 0.64 * k, 0.04 * k);
      anyHat(g, ['top', 'bonnet', 'top', 'tricorn', 'top'][(i + j * 2) % 5], hx, hy, k * 0.0022, { col: ['#2a2238', '#5a2a3a', '#1e1a24'][(i + j) % 3], t: t + i }); }
    g.strokeStyle = '#efe6d4'; g.lineWidth = Math.max(2, 0.04 * k); g.strokeRect(w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1]);
    g.lineWidth = Math.max(1.5, 0.025 * k); g.beginPath(); for (let i = 1; i < 4; i++) { const x = lerp(w0[0], w1[0], i / 4); g.moveTo(x, w0[1]); g.lineTo(x, w1[1]); } const ym = lerp(w0[1], w1[1], 0.5); g.moveTo(w0[0], ym); g.lineTo(w1[0], ym); g.stroke();
    // rain streaks on the glass
    g.save(); g.beginPath(); g.rect(w0[0], w0[1], w1[0] - w0[0], w1[1] - w0[1]); g.clip(); g.fillStyle = alpha('#ffffff', 0.12); g.beginPath(); g.moveTo(w0[0] + 0.3 * k, w1[1]); g.lineTo(w0[0] + 1.2 * k, w0[1]); g.lineTo(w0[0] + 1.6 * k, w0[1]); g.lineTo(w0[0] + 0.7 * k, w1[1]); g.closePath(); g.fill(); g.restore();
    // the door with its fanlight, lit
    const d0 = P(c, 1.3, 2.45, GF - 0.07), d1 = P(c, 2.3, 0.15, GF - 0.07);
    g.fillStyle = '#1c2a24'; g.fillRect(d0[0], d0[1], d1[0] - d0[0], d1[1] - d0[1]); g.strokeStyle = INK; g.lineWidth = Math.max(2, 0.03 * k); g.strokeRect(d0[0], d0[1], d1[0] - d0[0], d1[1] - d0[1]);
    g.fillStyle = '#ffd88a'; g.fillRect(d0[0] + 0.15 * k, d0[1] + 0.15 * k, d1[0] - d0[0] - 0.3 * k, 0.7 * k); g.fillStyle = '#e8c062'; g.beginPath(); g.arc(d1[0] - 0.18 * k, (d0[1] + d1[1]) / 2 + 0.1 * k, 0.05 * k, 0, 7); g.fill();
    g.fillStyle = alpha('#ffc060', 0.2); g.fillRect(w0[0] - 0.4 * k, w1[1], w1[0] - w0[0] + 0.8 * k, 1.4 * k);
  } };
}
export function streetDusk(g, c, t, items = []) {
  georgianStreet(g, c, t, { tod: 0.95, houses: [-3, 3], dim: 0.28, items: [shopFront(c, t), ...items], doors: ['#1d2a4a', '#2a5a3a', '#7a1f2a', '#1a1a1a'],
    glow: (h, f, col) => ((h * 3 + f * 5 + col * 7) % 4 === 0 ? 0.55 : 0), lamps: [-4.5, 5.8] });
  FX.rain(g, t, { count: 220, a: 0.35, len: 44, speed: 2400, color: '#c8d4ff' });
  g.fillStyle = linGrad(g, 0, E.H * 0.6, 0, E.H, [alpha('#0a0e24', 0), alpha('#0a0e24', 0.35)]); g.fillRect(0, 0, E.W, E.H);
}
export function signAt(g, c, t, swing, kw) { const [x, y, k] = P(c, SIGN.X, SIGN.Y, SIGN.Z); shopSign(g, x, y, SIGN.W * k, swing, kw); }
registerShot('s10', { draw(g, t, info) {
  const u = ease.inOut(prog(t, 0, info.dur)), sg = rel(info, 20.16) - 0.25;
  const c = cam3({ x: lerp(0.2, 1.2, u), y: lerp(6.5, 3.3, u), z: lerp(-14, -6.5, u), f: 1150, cy: E.H * 0.5 });
  const drop = ease.outBack(prog(t, sg, sg + 0.45)), swing = (1 - drop) * -1.4 + Math.sin((t - sg) * 4.2) * 0.14 * Math.exp(-Math.max(0, t - sg) * 1.2) * (t > sg ? 1 : 0);
  streetDusk(g, c, t, [{ z: SIGN.Z, draw: (g) => signAt(g, c, t, swing, [0, 0, 0, 0, 0]) }]);
} });
// ---------------------------------------------------------------- s11 "Dealer in Hats by Retail." close on the sign
registerShot('s11', { draw(g, t, info) {
  const W = ['Dealer', 'in', 'Hats', 'by', 'Retail'].map((w, i) => rel(info, [21.64, 21.92, 22.16, 22.46, 22.78][i]) - 0.04);
  const kw = W.map(w => prog(t, w, w + 0.28));
  const u = ease.inOut(prog(t, 0, info.dur));
  const c = cam3({ x: SIGN.X + lerp(-0.15, 0.1, u), y: SIGN.Y - lerp(0.9, 1.05, u), z: SIGN.Z - lerp(3.3, 2.9, u), f: 1150, cy: E.H * 0.42 });
  streetDusk(g, c, t, [{ z: SIGN.Z, draw: (g) => signAt(g, c, t, Math.sin(t * 1.6) * 0.05, kw) }]);
} });
