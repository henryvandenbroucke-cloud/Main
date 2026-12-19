// s03–s08: Peter comes home from Europe (map), squints at the boyars' beards, the welcome-home party, the razor, the
// shaving, and "Himself."
import { E, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, beanHead, bigBean, BP, blinkAt, INK, drawHead } from '../lib/bean.js';
import { outlinedText, popK, popAt, focusLines, qmark } from '../lib/ui.js';
import { shot, europeMap, mapXY, CITIES, razor, fallingBeard } from '../lib/beard.js';
import { moscow, layer, zoomAt } from '../sets/moscow.js';
import { hall, HY } from '../sets/hall.js';
import { PETER, PETER_BARE, BOYARS, shaven, COURTIER } from '../cast.js';

const W = (w) => w;  // word times are absolute (timeline/words.json); shots subtract info.shot.start
// small gold year badge, top-right
export function yearBadge(g, year, k, x = 900, y = 300) {
  if (k <= 0) return; popAt(g, x, y, k, (g) => {
    g.save(); g.translate(x, y); g.rotate(0.06);
    rr(g, -150 + 6, -66 + 10, 300, 132, 30); g.fillStyle = alpha('#000', 0.3); g.fill();
    rr(g, -150, -66, 300, 132, 30); g.fillStyle = '#f6e6c0'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#c0282e'; g.fillRect(-146, -62, 292, 30);
    outlinedText(g, year, 0, 18, { size: 84, color: '#c0282e', sw: 0.01, stroke: '#f6e6c0', shadow: false });
    g.restore(); });
}
function carriage(g, x, y, s, t, o = {}) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const bob = Math.sin(t * 18) * 3;
  // horse (simple, side view, facing +x)
  g.save(); g.translate(130, bob * 0.5); g.fillStyle = '#f4efe2'; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.ellipse(0, -60, 55, 30, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(36, -78); g.lineTo(62, -122); g.lineTo(92, -112); g.lineTo(70, -70); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(78, -112, 4, 0, 7); g.fill();
  const leg = Math.sin(t * 18) * 14; g.lineWidth = 9; g.strokeStyle = INK; g.lineCap = 'round'; for (const [lx, ph] of [[-35, 1], [-20, -1], [25, -1], [40, 1]]) { g.beginPath(); g.moveTo(lx, -40); g.lineTo(lx + leg * ph, 0); g.stroke(); }
  g.fillStyle = '#5a3a24'; g.beginPath(); g.moveTo(40, -84); g.quadraticCurveTo(10, -96, 0, -84); g.lineTo(30, -80); g.closePath(); g.fill();
  g.restore();
  // shafts
  g.strokeStyle = '#5a3a24'; g.lineWidth = 7; g.beginPath(); g.moveTo(40, -50); g.lineTo(110, -60); g.stroke();
  // coach box
  g.save(); g.translate(0, bob);
  rr(g, -90, -160, 150, 120, 18); g.fillStyle = linGrad(g, 0, -160, 0, -40, ['#2e6e45', '#1e4a2e']); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = '#e8c062'; g.lineWidth = 5; rr(g, -80, -150, 130, 100, 12); g.stroke();
  // window with Peter
  g.save(); rr(g, -55, -140, 80, 62, 10); g.fillStyle = '#f6e6c0'; g.fill(); g.clip(); g.translate(-15, -100); drawHead(g, 30, PETER, { expr: o.expr || 'happy', front: false, t }); g.restore();
  rr(g, -55, -140, 80, 62, 10); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#e8c062'; g.beginPath(); g.moveTo(-60, -160); g.lineTo(-15, -182); g.lineTo(30, -160); g.closePath(); g.fill(); g.stroke();
  g.restore();
  // wheels
  for (const wx of [-60, 40]) { g.save(); g.translate(wx, -26); g.rotate(t * 8); g.fillStyle = '#c0282e'; g.beginPath(); g.arc(0, 0, 28, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.lineWidth = 4; for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; g.beginPath(); g.moveTo(Math.cos(a) * 26, Math.sin(a) * 26); g.lineTo(-Math.cos(a) * 26, -Math.sin(a) * 26); g.stroke(); } g.restore(); }
  g.restore();
}
function crownIcon(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-60, 30); g.lineTo(-70, -30); g.lineTo(-32, 0); g.lineTo(0, -46); g.lineTo(32, 0); g.lineTo(70, -30); g.lineTo(60, 30); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#c0282e'; for (const [cx2, cy2] of [[-70, -30], [0, -46], [70, -30]]) { g.beginPath(); g.arc(cx2, cy2, 10, 0, 7); g.fill(); g.stroke(); } g.restore(); }

// ---------------------------------------------------------------- s03 "In 1698, Peter the Great came home from Europe..."
shot('s03', (g, t, info) => {
  const T0 = info.shot.start, yr = 4.44 - T0, peter = 5.72 - T0, home = 6.52 - T0, europe = 7.0 - T0;
  const ppd = 70, OY = -230, pt = (c) => mapXY(...CITIES[c], ppd).map((v, i) => v + (i ? OY : 0));
  const route = ['moscow', 'smolensk', 'riga', 'konigsberg', 'amsterdam', 'london', 'amsterdam', 'vienna'].map(pt);
  const [vx, vy] = pt('vienna'), [mx, my] = pt('moscow');
  const ride = ease.inOut(prog(t, peter - 0.2, info.dur - 0.1));
  const home2 = [[vx, vy], [lerp(vx, mx, 0.35), lerp(vy, my, 0.5) + 40], [lerp(vx, mx, 0.7), lerp(vy, my, 0.82)], [mx, my]];
  const along = (u) => { const n = home2.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i; return [lerp(home2[i][0], home2[i + 1][0], k), lerp(home2[i][1], home2[i + 1][1], k)]; };
  const [cx, cy] = along(ride);
  // camera: starts over western Europe, follows the coach east
  const pan = ease.inOut(prog(t, peter - 0.4, info.dur)), camX = lerp(1000, mx - 120, pan), camY = lerp(860, my + 40, pan), camZ = lerp(0.9, 1.05, ease.inOut(prog(t, 0, info.dur)));
  zoomAt(g, camX, camY, camZ, (g) => {
    europeMap(g, 0, OY, ppd, { russia: ease.out(prog(t, home - 0.2, home + 0.5)) });
    // faint embassy route (the trip abroad)
    g.save(); g.setLineDash([18, 16]); g.lineCap = 'round'; g.strokeStyle = alpha('#8a2a1e', 0.5); g.lineWidth = 7; g.beginPath(); route.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore();
    // the ride home, drawn as it happens
    if (ride > 0) { g.save(); g.lineCap = 'round'; g.strokeStyle = '#c0282e'; g.lineWidth = 12; g.beginPath(); g.moveTo(vx, vy); const N = 40; for (let i = 1; i <= N; i++) { const p = along((i / N) * ride); g.lineTo(p[0], p[1]); } g.stroke(); g.restore(); }
    // western capitals pulse on "Europe"
    const ek = popK(t, europe, 0.3);
    for (const c of ['amsterdam', 'london', 'vienna']) { const [x, y] = pt(c); g.fillStyle = '#2a4a7a'; g.beginPath(); g.arc(x, y, 14 + 8 * ek, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#fff'; g.stroke(); if (ek > 0) FX.rings(g, x, y, t, { count: 2, r0: 20, r1: 80, color: '#2a4a7a', a: 0.5, w: 4 }); }
    // Moscow star
    const hk = 1 + 0.25 * popK(t, home, 0.3) * (1 - prog(t, home + 0.3, home + 1.0));
    g.save(); g.translate(mx, my); g.scale(hk, hk); g.fillStyle = '#c0282e'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 18 : 42; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.restore();
    outlinedText(g, 'MOSCOW', mx + 10, my + 90, { size: 52, color: '#ffffff', sw: 11 });
    if (t > home) FX.rings(g, mx, my, t, { count: 3, r0: 40, r1: 150, color: '#c0282e', a: 0.55, w: 5 });
    // the coach
    const ck = popK(t, peter - 0.15, 0.3);
    if (ck > 0) { popAt(g, cx, cy, ck, (g) => carriage(g, cx - 20, cy + 10, 1.05, t));
      const crk = popK(t, peter + 0.1, 0.3); if (crk > 0) popAt(g, cx - 30, cy - 230, crk, (g) => crownIcon(g, cx - 30, cy - 230, 0.8));
      for (let i = 0; i < 4; i++) { const ph = (t * 2 + i / 4) % 1; g.fillStyle = alpha('#c8a878', 0.5 * (1 - ph)); g.beginPath(); g.arc(cx - 110 - ph * 120, cy + 4 - ph * 20, 14 + ph * 26, 0, 7); g.fill(); } }
  }, E.W / 2, 860);
  yearBadge(g, '1698', popK(t, yr, 0.35), 870, 330);
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.45, E.H * 0.3, E.H * 0.85, [alpha('#3a2010', 0), alpha('#3a2010', 0.45)]); g.fillRect(0, 0, E.W, E.H);
});

// ---------------------------------------------------------------- s04 "and decided Russian beards looked old-fashioned."
// Peter (left) squints at three boyars (right); a moth flutters out of a beard on "old-fashioned".
function moth(g, x, y, s, t) { g.save(); g.translate(x, y); g.scale(s, s); const f = Math.sin(t * 40) * 0.6 + 0.4;
  g.fillStyle = '#efe6d4'; g.strokeStyle = INK; g.lineWidth = 3; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 18, -4, 20, 14 * f + 3, sx * 0.4, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#8a7a6a'; g.beginPath(); g.arc(sx * 20, -4, 5, 0, 7); g.fill(); g.fillStyle = '#efe6d4'; }
  g.strokeStyle = INK; g.lineWidth = 2.5; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(sx * 6, -26, sx * 12, -28); g.stroke(); }
  g.fillStyle = '#5a4a3a'; g.beginPath(); g.ellipse(0, 0, 6, 14, 0, 0, 7); g.fill(); g.restore(); }
shot('s04', (g, t, info) => {
  const T0 = info.shot.start, beards = 8.80 - T0, old = 9.50 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  const cam = { x: lerp(20, 50, u), y: -30, z: lerp(1.1, 1.18, u), cy: 1000 };
  moscow(g, cam, t, { gate: true, after: (g) => {
    const by = 1250, bs = 1.85, xs = [600, 780, 960];
    BOYARS.slice(0, 3).forEach((b, i) => { const shake2 = t > beards && t < beards + 0.5 ? Math.sin(t * 50 + i) * 3 : 0;
      drawBean(g, { x: xs[i] + shake2, y: by, s: bs, facing: -1, char: b, pose: i === 1 ? BP.crossArms : BP.stand, expr: t > old ? 'suspicious' : 'neutral', look: [-1, 0], t, blink: blinkAt(t, 2.7 + i * 0.4, i) }); });
    // moth out of the middle beard
    const mk = prog(t, old, info.dur); if (mk > 0) { const [hx, hy] = beanHead({ x: 780, y: by, s: bs, facing: -1, char: BOYARS[1], pose: BP.crossArms }); moth(g, hx - 30 - mk * 430, hy + 100 - mk * 150 + Math.sin(t * 9) * 26, 2.6, t);
      g.fillStyle = alpha('#d8c8a8', 0.6 * (1 - mk)); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(hx - 30 + Math.cos(i) * 40 * mk * 3, hy + 140 - Math.sin(i * 1.7) * 40 * mk * 3, 14, 0, 7); g.fill(); } }
    // Peter
    const ps = 2.05, pose = t > old ? BP.point : BP.hipsHands;
    drawBean(g, { x: 270, y: by, s: ps, facing: 1, char: PETER, pose, expr: t > old ? 'worried' : 'suspicious', look: [1, 0.1], t, talk: 0, headTilt: t > old ? -0.08 : 0.05 });
  } });
  // squint lines on "decided"
  focusLines(g, 790, 900, 0.3 * (prog(t, 0.1, 0.4) - prog(t, 1.0, 1.4)), 3, 520);
});

// ---------------------------------------------------------------- the party
const GUESTS = [  // [char, x, facing]
  [BOYARS[3], 120, 1], [BOYARS[0], 300, 1], [BOYARS[1], 790, -1], [BOYARS[2], 960, -1],
];
function guests(g, t, o = {}) {
  const { freeze = 0, cut = [], gy = HY, s = 1.7, pose = null, exprs = null } = o;
  GUESTS.forEach(([c, x, f], i) => { const cutK = cut[i] ?? -1, ch = cutK >= 0 ? shaven(c) : c, fz = freeze > 0;
    const bob = fz ? 0 : Math.sin(t * 6 + i) * 4;
    const pz = pose ? pose(i) : fz ? BP.handsOnHead : i % 2 ? BP.cheer : BP.talk;
    drawBean(g, { x, y: gy + bob, s, facing: f, char: ch, pose: pz, expr: exprs ? exprs(i) : fz ? 'shocked' : 'happy', look: [-f * 0.6, 0], t, blink: !fz && blinkAt(t, 2.5 + i * 0.3, i) }); });
}
shot('s05', (g, t, info) => {
  const u = ease.inOut(prog(t, 0, info.dur));
  const cam = { x: lerp(0, 20, u), y: -40, z: lerp(1.05, 1.14, u), cy: 1100 };
  hall(g, cam, t, { after: (g) => {
    guests(g, t);
    const walk = ease.out(prog(t, 0, 0.9)), px = lerp(540, 540, walk), py = lerp(1180, HY, walk);
    drawBean(g, { x: px, y: py, s: 2.05, facing: 1, front: true, char: PETER, pose: t > 0.5 ? BP.cheer : BP.wave, expr: 'happy', t });
    // confetti
    const r = rng(4); for (let i = 0; i < 40; i++) { const x0 = r() * E.W, sp = 200 + r() * 200, y0 = -100 + ((t * sp + r() * 1200) % 1400); g.save(); g.translate(x0 + Math.sin(t * 3 + i) * 30, y0); g.rotate(t * 4 + i);
      g.fillStyle = ['#ffd23f', '#c0282e', '#2f8fd6', '#2e9a5a', '#ffffff'][i % 5]; g.fillRect(-8, -4, 16, 8); g.restore(); }
  } });
});
// ---------------------------------------------------------------- s06 "he grabbed a blade..."
shot('s06', (g, t, info) => {
  const T0 = info.shot.start, blade = 13.18 - T0;
  const u = ease.out(prog(t, 0, 0.5));
  const cam = { x: 0, y: -40, z: lerp(1.14, 1.42, u) + 0.06 * ease.inOut(prog(t, 0.5, info.dur)), cy: 1000 };
  const [sx, sy] = shake(t, 10 * prog(t, blade, blade + 0.1) * (1 - prog(t, blade + 0.1, blade + 0.45)), 30, 2);
  g.save(); g.translate(sx, sy);
  hall(g, cam, t, { after: (g) => {
    guests(g, t, { freeze: t > blade - 0.15 ? 1 : 0 });
    const pose = { ...BP.pointUp, hF: [78, -236], eF: [52, -196] };
    const P0 = { x: 540, y: HY, s: 2.05, facing: 1, front: true, char: PETER, pose: t > 0.25 ? pose : BP.stand, expr: t > blade ? 'smirk' : 'determined', t, look: [0.4, -0.6] };
    drawBean(g, P0);
    if (t > 0.25) { const hx = 540 + (pose.hF[0] + 20) * 2.05, hy = HY + pose.hF[1] * 2.05;
      razor(g, hx, hy, 1.15, -0.75, ease.outBack(prog(t, 0.3, 0.7)), prog(t, blade - 0.1, blade + 0.5)); }
  } });
  g.restore();
  // the freeze: cold flash + focus lines on "blade"
  const fl = prog(t, blade, blade + 0.4); if (fl > 0 && fl < 1) { g.fillStyle = alpha('#ffffff', 0.35 * (1 - fl)); g.fillRect(0, 0, E.W, E.H); }
  focusLines(g, 700, 700, 0.5 * prog(t, blade - 0.05, blade + 0.1), 11, 420);
});
// ---------------------------------------------------------------- s07 "and cut off his nobles' beards."
shot('s07', (g, t, info) => {
  const T0 = info.shot.start, cuts = [13.94, 14.42, 14.88, 15.30].map((w) => w - T0);
  const order = [1, 2, 0, 3];  // guest index cut at each time
  const u = ease.inOut(prog(t, 0, info.dur));
  const cam = { x: lerp(-30, 30, u), y: -40, z: lerp(1.08, 1.12, u), cy: 1100 };
  const cutAt = []; order.forEach((gi, k) => { cutAt[gi] = t > cuts[k] ? cuts[k] : -1; });
  // Peter dashes to whoever is next
  const k = cuts.filter((c) => t > c - 0.25).length - 1, tgt = k >= 0 ? GUESTS[order[Math.min(k, 3)]] : null;
  const px = tgt ? lerp(540, tgt[1] - tgt[2] * 150, 1) : 540;
  const pxs = (() => { let x = 540; cuts.forEach((c, i) => { const gt = GUESTS[order[i]]; x = lerp(x, gt[1] + gt[2] * 165, ease.inOut(prog(t, c - 0.3, c - 0.05))); }); return x; })();
  hall(g, cam, t, { after: (g) => {
    guests(g, t, { freeze: 1, cut: cutAt, exprs: (i) => (cutAt[i] >= 0 ? 'shocked' : 'worried') });
    const near = tgt ? -tgt[2] : 1;
    // motion ghosts while dashing
    cuts.forEach((c) => { const d = prog(t, c - 0.3, c - 0.05); if (d > 0.05 && d < 0.95) { g.fillStyle = alpha('#ffffff', 0.35); for (let i = 1; i < 4; i++) { g.beginPath(); g.ellipse(pxs - near * i * 50, HY - 200, 30, 120, 0, 0, 7); g.fill(); } } });
    const swing = cuts.reduce((a, c) => a + (t > c - 0.08 && t < c + 0.2 ? Math.sin(prog(t, c - 0.08, c + 0.2) * Math.PI) : 0), 0);
    const pose = { ...BP.point, hF: [lerp(46, 70, swing), lerp(-200, -120, swing)], eF: [36, -170] };
    drawBean(g, { x: pxs, y: HY, s: 2.0, facing: near, char: PETER, pose, expr: 'determined', t });
    const hx = pxs + near * (pose.hF[0] + 20) * 2.0, hy = HY + pose.hF[1] * 2.0;
    razor(g, hx, hy, 0.95, near > 0 ? lerp(-0.9, 0.5, swing) : Math.PI - lerp(-0.9, 0.5, swing), 1, 0);
    // swoosh arcs
    cuts.forEach((c) => { const a = prog(t, c - 0.05, c + 0.25); if (a > 0 && a < 1) { g.save(); g.globalAlpha *= 1 - a; g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.arc(hx - near * 60, hy + 40, 150, -1.6 + a * 1.2, -0.2 + a * 1.2); g.stroke(); g.restore(); } });
    // falling beards
    order.forEach((gi, i) => { const c = cuts[i]; if (t <= c) return; const [ch, x, f] = GUESTS[gi]; const [hx2, hy2, hr] = beanHead({ x, y: HY, s: 1.7, facing: f, char: ch, pose: BP.handsOnHead });
      const ft = t - c, fy = Math.min(HY - 40 - hy2, 0.5 * 2600 * ft * ft), land = fy >= HY - 40 - hy2;
      fallingBeard(g, hx2 + f * hr * 0.2 + f * Math.min(ft, 0.35) * 120, hy2 + fy, hr / 44, f * Math.min(ft * 1.6, 0.45), ch.beardColor, ch.beardLen); });
  } });
});
// ---------------------------------------------------------------- s08 "Himself."
shot('s08', (g, t, info) => {
  const u = ease.out(prog(t, 0, 0.4));
  const cam = { x: 0, y: -60, z: lerp(1.3, 1.22, u), cy: 1050 };
  hall(g, cam, t, { after: (g) => {
    guests(g, t, { freeze: 1, cut: [0, 0, 0, 0], exprs: () => 'shocked', pose: (i) => (i % 2 ? BP.handsOnHead : BP.facepalm) });
    // beards on the floor
    GUESTS.forEach(([c, x, f], i) => fallingBeard(g, x + f * 50, HY - 150, 1.7, f * 0.45, c.beardColor, c.beardLen));
    const pose = { ...BP.hipsHands }, P0 = { x: 540, y: HY, s: 2.15, facing: 1, front: true, char: PETER, pose, expr: 'happy', t, headTilt: 0.08 * Math.sin(t * 3) };
    drawBean(g, P0);
    razor(g, 540 + 70 * 2.15, HY - 120 * 2.15, 0.9, -2.2, 1, prog(t, 0.2, 0.9));
    const [hx, hy] = beanHead(P0); FX.sparkle(g, hx + 120, hy - 110, 46 * popK(t, 0.1, 0.3), '#fff6c0', 0.9); FX.sparkle(g, hx - 130, hy - 60, 30 * popK(t, 0.3, 0.3), '#fff6c0', 0.8);
  } });
});
