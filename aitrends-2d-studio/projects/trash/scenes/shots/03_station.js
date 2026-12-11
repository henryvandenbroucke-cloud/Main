// s08–s18 on the subway platform: rewind to 1995, the attack (muted, quiet), bins sealed + carried off,
// X-ray is in 04_ui.js; bins come back, see-through, the pandemic, and bins vanish again.
import { E, registerShot, ease, prog, key, lerp, clamp, shake, blurLayer, alpha, rr, glow } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { walkPose } from '/engine/rig2d.js';
import { drawBean, bigBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { cam3, P, beanS } from '../lib/p3.js';
import { station, stationBin, muteFrame, PILLARS, SP } from '../sets/station.js';
import { JP } from '../sets/street.js';
import { outlinedText, popK, popAt, card, focusLines } from '../lib/ui.js';
import { calendar, virus, poof } from '../lib/ui2.js';
import { SAM, KEN, STAFF, STAFF2, TOURISTS } from '../cast.js';

const bean = (c, X, Z, o) => ({ z: Z, draw: (g) => { const [x, y] = P(c, X, 0, Z); drawBean(g, { x, y, s: beanS(c, Z), ...o }); } });
const binItem = (c, X, Z, o) => ({ z: Z, draw: (g) => stationBin(g, c, X, Z, o) });
const BINX = 0.2;

// rewind streaks (VHS look) while years count back
function rewindFX(g, t, a) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a;
  for (let i = 0; i < 6; i++) { const y = ((i * 337 + t * 2400) % (E.H + 200)) - 100; g.fillStyle = alpha('#ffffff', 0.18); g.fillRect(0, y, E.W, 6 + (i % 3) * 5); }
  // ◀◀ icon
  g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round';
  for (const dx of [0, 70]) { g.beginPath(); g.moveTo(150 + dx, 170); g.lineTo(220 + dx, 125); g.lineTo(220 + dx, 215); g.closePath(); g.fill(); g.stroke(); }
  g.restore();
}
registerShot('s08', { draw(g, t, info) {
  const m = ease.inOut(prog(t, 0.0, 1.0));
  const c = cam3({ x: -0.3, y: 1.5, z: lerp(-2, -0.8, ease.inOut(t / info.dur)), f: 1100, cy: E.H * 0.5 });
  blurLayer(g, 5, (g) => station(g, c, t, { train: { z0: 18, z1: 90 }, muted: m }));
  const e = ease.out(prog(t, 0.05, 0.95)), yv = lerp(2026, 1995, e), cur = Math.ceil(yv - 1e-6), frac = cur - yv;
  const landed = t > 0.95, z = lerp(0.9, 1, ease.outBack(prog(t, 0, 0.25))) * (1 + 0.06 * ease.out(prog(t, 0.95, 1.2))) * (1 + 0.03 * prog(t, 1.2, info.dur));
  popAt(g, E.W / 2, 700, z, (g) => calendar(g, E.W / 2, 400, 560, String(landed ? 1995 : cur), landed ? 'MARCH 20' : 'YEAR', { flip: landed ? 0 : frac, next: landed ? null : String(cur - 1) }));
  muteFrame(g, m);
  rewindFX(g, t, 1 - prog(t, 0.85, 1.0));
} });

// s09 — the attack: quiet, muted platform, a pale haze creeping along the floor. No characters in distress.
registerShot('s09', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0.7, y: 1.5, z: lerp(4.4, 5.3, p), f: 1100, cy: E.H * 0.5 });
  station(g, c, t, { train: { z0: -6, z1: 95 }, muted: 1, items: [
    bean(c, 0.5, 8.6, { char: KEN, facing: -1, pose: breatheB(BP.read, t), t }),
    bean(c, -0.2, 12.8, { char: TOURISTS[0], facing: 1, pose: breatheB(BP.stand, t, 1, 2), t }),
    bean(c, 0.75, 18, { char: TOURISTS[1], facing: -1, pose: breatheB(BP.phone, t, 1, 4), t }),
  ] });
  // haze: soft pale bands drifting along the floor, growing after "poison gas"
  const hz = ease.inOut(prog(t, 1.2, 2.6));
  if (hz > 0) { g.save(); g.globalAlpha *= 0.85 * hz; for (let i = 0; i < 5; i++) { const y = P(c, 0, 0.25 + i * 0.18, 6 + i * 4)[1], w = E.W * (1.2 + i * 0.2), dx = Math.sin(t * 0.7 + i) * 60;
    g.fillStyle = radGrad2(g, E.W / 2 + dx, y, w * 0.5); g.save(); g.translate(E.W / 2 + dx, y); g.scale(1, 0.16); g.beginPath(); g.arc(0, 0, w * 0.5, 0, 7); g.restore(); g.fill(); } g.restore(); }
  muteFrame(g, 1);
  // hazard sign + place label (top, clear of captions)
  const k = popK(t, 1.3, 0.3); popAt(g, E.W / 2, 260, k, (g) => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(E.W / 2, 170); g.lineTo(E.W / 2 + 105, 350); g.lineTo(E.W / 2 - 105, 350); g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); outlinedText(g, '!', E.W / 2, 290, { size: 120, color: INK, sw: 0.01, shadow: false, stroke: '#ffd23f' }); });
  const k2 = popK(t, 2.45, 0.3); popAt(g, E.W / 2, 440, k2, (g) => { card(g, E.W / 2 - 290, 400, 580, 92, { r: 46, fill: '#ffffff' }); outlinedText(g, 'TOKYO SUBWAY · 1995', E.W / 2, 448, { size: 50, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
} });
function radGrad2(g, x, y, r) { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(214,226,200,.9)'); gr.addColorStop(1, 'rgba(214,226,200,0)'); return gr; }

// s12 — a station worker tapes the bin shut on "sealed"
registerShot('s12', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur), Z = 10 - 0.9;
  const c = cam3({ x: lerp(0.05, -0.15, p), y: 1.25, z: lerp(6.0, 6.5, p), f: 1150, cy: E.H * 0.47 });
  const tape = prog(t, 1.38, 1.75), sign = popK(t, 1.75, 0.28);
  const arm = t > 1.25 && t < 1.8 ? { ...BP.reach, hF: [60, -150 + Math.sin(t * 30) * 6] } : BP.stand;
  station(g, c, t, { muted: lerp(0.65, 0.5, p), items: [
    binItem(c, BINX, Z, { tape }),
    bean(c, -1.15, Z + 0.05, { char: STAFF, facing: 1, pose: breatheB(posesB(t, [[0, BP.stand], [1.1, arm], [1.85, BP.hipsHands]], 0.2), t), expr: t > 1.9 ? 'determined' : 'neutral', t, blink: blinkAt(t, 2.7) }),
  ] });
  // paper sign 使用中止 ("out of use") on the bin
  if (sign > 0) { const [x, y, k] = P(c, BINX, 0.55, Z - 0.02); popAt(g, x, y, sign, (g) => { g.save(); g.translate(x, y); g.rotate(-0.05); g.fillStyle = '#ffffff'; g.fillRect(-0.3 * k, -0.2 * k, 0.6 * k, 0.4 * k); g.lineWidth = 0.012 * k; g.strokeStyle = INK; g.strokeRect(-0.3 * k, -0.2 * k, 0.6 * k, 0.4 * k);
    g.fillStyle = '#e8343a'; g.font = `700 ${0.11 * k}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('使用中止', 0, 0); g.restore(); }); }
  muteFrame(g, lerp(0.65, 0.5, p));
} });

// s13 — two workers carry the taped bin away (quick, light)
registerShot('s13', { draw(g, t, info) {
  const Z = 10 - 0.9, u = ease.inOut(prog(t, 0.08, info.dur)), X = lerp(BINX, -4.2, u), lift = 0.3 * clamp(t / 0.12);
  const c = cam3({ x: lerp(-0.15, -2.0, u), y: 1.25, z: 6.5, f: 1150, cy: E.H * 0.47 });
  const wp = walkPose(t * 2.2);
  station(g, c, t, { muted: 0.5, items: [
    binItem(c, X, Z, { tape: 1, lift }),
    bean(c, X - 0.75, Z + 0.06, { char: STAFF, facing: -1, pose: { ...wp, eF: [24, -150], hF: [-30, -140], eB: [-20, -150], hB: [-40, -140] }, expr: 'determined', t }),
    bean(c, X + 0.75, Z + 0.06, { char: STAFF2, facing: -1, pose: { ...walkPose(t * 2.2 + 0.5), eF: [30, -150], hF: [40, -140], eB: [16, -150], hB: [30, -140] }, expr: 'determined', t }),
  ] });
  muteFrame(g, 0.5);
} });

// s15 — years later: colour returns, calendar flips to 2005, bins pop back up by every pillar
registerShot('s15', { draw(g, t, info) {
  const m = lerp(0.5, 0, ease.inOut(prog(t, 0, 0.8))), p = ease.inOut(t / info.dur);
  const c = cam3({ x: lerp(-0.2, 0.1, p), y: 1.55, z: lerp(4.4, 5.0, p), f: 1100, cy: E.H * 0.47 });
  const items = PILLARS.slice(1, 7).map((pz, i) => { const k = popK(t, 1.15 + i * 0.06, 0.3); return { z: pz - 0.9, draw: (g) => { if (k <= 0) return; stationBin(g, c, BINX, pz - 0.9, { scale: k }); if (t < 1.15 + i * 0.06 + 0.5) { const [x, y, kk] = P(c, BINX, 1.2, pz - 0.9); FX.sparkle(g, x + 0.5 * kk, y - 0.2 * kk, 0.25 * kk, '#ffffff', 0.9 * (1 - prog(t, 1.05 + i * 0.06, 1.55 + i * 0.06))); } } }; });
  station(g, c, t, { muted: m, items: [...items, bean(c, -0.8, 7.6, { char: KEN, facing: 1, front: true, pose: breatheB(t > 1.3 ? BP.cheer : BP.stand, t), expr: t > 1.3 ? 'happy' : 'neutral', look: [0.6, 0], t }), bean(c, 0.7, 11.5, { char: TOURISTS[1], facing: -1, pose: breatheB(BP.phone, t, 1, 3), expr: 'neutral', t })] });
  muteFrame(g, m);
  const e = ease.inOut(prog(t, 0.1, 0.8)), yv = lerp(1995, 2005, e), cur = Math.floor(yv + 1e-6), frac = yv - cur, done = e >= 1;
  popAt(g, 830, 300, popK(t, 0, 0.25), (g) => calendar(g, 830, 170, 300, String(done ? 2005 : cur), 'YEAR', { flip: done ? 0 : frac, next: done ? null : String(cur + 1) }));
} });

// s16 — see-through bin close-up; the worker peeks through it. punch-in on "See-through".
registerShot('s16', { draw(g, t, info) {
  const Z = 10 - 0.9; const punch = 1 + 0.1 * ease.out(prog(t, 0.08, 0.22)) + 0.04 * prog(t, 0.22, info.dur);
  const c = cam3({ x: 0.25, y: 0.95, z: Z - 2.15, f: 1100 * punch, cy: E.H * 0.5 });
  station(g, c, t, { muted: 0, items: [
    bean(c, BINX + 0.05, Z + 0.55, { char: STAFF, facing: 1, front: true, pose: breatheB({ ...BP.crouch }, t), expr: 'surprised', look: [0, 0.2], t, blink: blinkAt(t, 2.2) }),
    binItem(c, BINX, Z, { see: 1 }),
  ] });
  const [x, y, k] = P(c, BINX, 0.6, Z);
  for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4, d = 0.75 * k; FX.sparkle(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9, (0.14 + 0.05 * Math.sin(t * 9 + i)) * k, '#ffffff', 0.9 * popK(t, 0.12 + i * 0.07, 0.3)); }
  const k2 = popK(t, 0.15, 0.3); popAt(g, E.W / 2, 300, k2, (g) => { card(g, E.W / 2 - 220, 250, 440, 110, { r: 55, fill: '#ffd23f' }); outlinedText(g, 'SINCE 2005', E.W / 2, 306, { size: 62, color: INK, sw: 0.01, shadow: false, stroke: '#ffd23f' }); });
} });

// s17 — the pandemic: masks pop on, cute virus blobs float in, 2020 badge
registerShot('s17', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0.15, y: 1.45, z: lerp(4.3, 4.8, p), f: 1100, cy: E.H * 0.5 });
  const who = [[KEN, -0.95, 8.1, 1, 0.42], [TOURISTS[0], 0.75, 9.3, -1, 0.5], [TOURISTS[2], -1.5, 11.5, 1, 0.58], [SAM, 0.55, 7.0, -1, 0.66]];
  station(g, c, t, { muted: 0, items: [
    ...who.map(([ch, X, Z, f, tm]) => bean(c, X, Z, { char: ch, facing: f, front: true, pose: breatheB(BP.stand, t, 1, X), mask: ease.outBack(prog(t, tm, tm + 0.22)), expr: t > tm ? 'worried' : 'neutral', t, blink: blinkAt(t, 3, X) })),
    ...[16, 22].map(z => binItem(c, BINX, z - 0.9, { see: 1 })),
  ] });
  for (let i = 0; i < 6; i++) { const k = popK(t, 0.3 + i * 0.08, 0.3); if (k <= 0) continue; const x = [120, 960, 230, 880, 520, 360][i] + Math.sin(t * 1.5 + i) * 20, y = [520, 640, 980, 1060, 380, 1500][i] + Math.cos(t * 1.2 + i) * 20; g.save(); g.translate(x, y); g.scale(k, k); virus(g, 0, 0, [46, 38, 30, 42, 26, 34][i], t + i); g.restore(); }
  const k3 = popK(t, 0.05, 0.3); popAt(g, E.W / 2, 230, k3, (g) => { card(g, E.W / 2 - 150, 175, 300, 110, { r: 55, fill: '#ff6f61' }); outlinedText(g, '2020', E.W / 2, 232, { size: 80, color: '#ffffff', sw: 14 }); });
} });

// s18 — the bins poof away one by one; Sam (masked) facepalms
registerShot('s18', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: lerp(0.4, 0.2, p), y: 1.5, z: lerp(-0.6, 0.2, p), f: 1100, cy: E.H * 0.48 });
  const bins = PILLARS.slice(0, 6).map((pz, i) => { const tp = 0.85 + i * 0.13; return { z: pz - 0.9, draw: (g) => { const u = prog(t, tp, tp + 0.5); if (t < tp) stationBin(g, c, BINX, pz - 0.9, { see: 1 }); else if (t < tp + 0.08) stationBin(g, c, BINX, pz - 0.9, { see: 1, scale: 1 - (t - tp) / 0.08 }); const [x, y, k] = P(c, BINX, 0.5, pz - 0.9); poof(g, x, y, 1.1 * k, u, i + 3); } }; });
  station(g, c, t, { muted: 0, items: [...bins,
    bean(c, 1.0, 2.6, { char: SAM, facing: -1, front: true, pose: breatheB(posesB(t, [[0, BP.stand], [1.45, 'facepalm']], 0.2), t), mask: 1, expr: t > 1.45 ? 'worried' : 'surprised', look: [-0.6, 0], t }),
  ] });
} });
