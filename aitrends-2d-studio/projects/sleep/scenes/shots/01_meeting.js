// Meeting-room shots: hook (s01, s02), the shrug (s10), admiring colleagues (s12), "not asleep" (s13), the sleep demon (s14),
// rules 1–3 (s16–s18), the new guy (s19), the fakers (s20, s21), paid to sleep (s22), "be honest" (s26), the boss (s28), loop (s29).
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, beanHead, BP, blinkAt, INK } from '../lib/bean.js';
import { P, beanS } from '../lib/p3.js';
import { office, officeCam, seated, OF } from '../sets/office.js';
import { qmark, popK, popAt, focusLines, outlinedText, card, sunburst } from '../lib/ui.js';
import { poof, calendar } from '../lib/ui2.js';
import { SP, doze, withDy, zzz, mug, medal, demon, ruleCard, tag, yen, L } from '../lib/sl.js';
import { SAM, TANAKA, BOSS, AYA, KEN } from '../cast.js';

export const X = { aya: -2.15, tanaka: -0.8, sam: 0.7, ken: 2.15 };
export const BOSSP = [1.9, 8.3];
const mugProp = (rot = 0) => (g, h) => mug(g, h[0] + 6, h[1] + 16, 30, rot);

// options for each person by mode; o = overrides
export function tanakaO(t, mode = 'doze', o = {}) {
  const dz = doze(t, -1, 1, 0.4);
  if (mode === 'doze') return { char: TANAKA, pose: withDy(SP.sitFold, dz.dy), headTilt: dz.headTilt, expr: 'sleepyClosed', talk: 0.15, t, ...o };
  if (mode === 'upright') return { char: TANAKA, pose: SP.sitFold, headTilt: 0, expr: 'sleepyClosed', t, ...o };
  return { char: TANAKA, pose: SP.sitFold, expr: 'neutral', blink: blinkAt(t, 3.1), t, ...o };
}
export function samO(t, mode = 'cup', o = {}) {
  if (mode === 'cup') return { char: SAM, pose: SP.sitCupUp, expr: 'shocked', look: [-0.9, 0.1], prop: mugProp(0.1), t, ...o };
  if (mode === 'cupDown') return { char: SAM, pose: SP.sitCupDown, expr: 'neutral', look: [-0.5, 0], blink: blinkAt(t, 2.7), prop: mugProp(0), t, ...o };
  if (mode === 'shrug') return { char: SAM, pose: SP.sitShrug, expr: 'worried', t, ...o };
  if (mode === 'doze') { const dz = doze(t, 1, 1, 1.3); return { char: SAM, pose: withDy(SP.sitFold, dz.dy), headTilt: dz.headTilt, expr: 'sleepyClosed', talk: 0.12, t, ...o }; }
  return { char: SAM, pose: SP.sitFront, expr: 'neutral', blink: blinkAt(t, 2.9), t, ...o };
}
export const ayaO = (t, o = {}) => ({ char: AYA, pose: SP.sitDesk, expr: 'neutral', look: [0.6, 0], blink: blinkAt(t, 3.4, 1), t, ...o });
export const kenO = (t, o = {}) => ({ char: KEN, pose: SP.sitDesk, expr: 'neutral', look: [-0.7, 0], blink: blinkAt(t, 2.6, 2), t, ...o });
export const bossO = (t, o = {}) => ({ char: BOSS, pose: SP.point, facing: 1, front: true, expr: 'neutral', look: [-0.7, 0.1], blink: blinkAt(t, 3.6, 0.7), t, ...o });

// all the people as depth items; S = { tanaka, sam, aya, ken, boss } option objects (null = leave out)
export function people(c, S) {
  const it = [];
  if (S.aya) it.push(...seated(c, X.aya, S.aya));
  if (S.tanaka) it.push(...seated(c, X.tanaka, S.tanaka));
  if (S.sam) it.push(...seated(c, X.sam, S.sam));
  if (S.ken) it.push(...seated(c, X.ken, S.ken));
  if (S.boss) { const [bx, bz] = S.boss.at || BOSSP; it.push({ z: bz, draw: (g) => { const [x, y] = P(c, bx, 0, bz); drawBean(g, { x, y, s: beanS(c, bz), ...S.boss }); } }); }
  return it;
}
// screen head centre + radius of a seated person
export function headAt(c, Xp, opts, Z = OF.seat) { const [x, y] = P(c, Xp, 0, Z); return beanHead({ x, y, s: beanS(c, Z), char: opts.char, pose: opts.pose, facing: opts.facing ?? 1 }); }
export function bossHead(c, opts) { const [bx, bz] = opts.at || BOSSP; const [x, y] = P(c, bx, 0, bz); return beanHead({ x, y, s: beanS(c, bz), char: BOSS, pose: opts.pose, facing: opts.facing ?? 1 }); }
// glasses glint
export function glint(g, x, y, s, k) { if (k <= 0) return; FX.sparkle(g, x, y, 60 * s * k, '#ffffff', 0.95 * k); }
// speech bubble (screen space)
export function bubble(g, x, y, k, str, o = {}) {
  if (k <= 0) return; const { size = 56, tail = [-60, 90], fill = '#ffffff' } = o;
  g.save(); g.font = `700 ${size}px Fredoka`; const w = g.measureText(str).width + size * 1.2, h = size * 1.9; g.restore();
  popAt(g, x, y, k, (g) => {
    g.beginPath(); g.moveTo(x - 30, y + h / 2 - 8); g.lineTo(x + tail[0], y + tail[1]); g.lineTo(x + 30, y + h / 2 - 8); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    card(g, x - w / 2, y - h / 2, w, h, { r: h / 2, fill, shadowY: 6 });
    g.beginPath(); g.rect(x - 34, y + h / 2 - 14, 68, 12); g.fillStyle = fill; g.fill();
    outlinedText(g, str, x, y + 2, { size, color: INK, sw: 0.01, shadow: false, stroke: fill });
  });
}

// close-up foreground: the meeting table edge across the bottom of the frame (covers the body below the chest)
export function deskFront(g, y, t, o = {}) {
  g.fillStyle = linGrad(g, 0, y, 0, y + 70, ['#e0ad6e', '#c8955a']); g.fillRect(-20, y, E.W + 40, 70);
  g.fillStyle = linGrad(g, 0, y + 70, 0, E.H, ['#a8743f', '#7d5530']); g.fillRect(-20, y + 70, E.W + 40, E.H);
  g.fillStyle = INK; g.fillRect(-20, y - 4, E.W + 40, 7); g.fillStyle = alpha(INK, 0.35); g.fillRect(-20, y + 68, E.W + 40, 6);
  if (o.paper !== false) { g.save(); g.translate(E.W * 0.3, y + 34); g.rotate(-0.06); g.fillStyle = '#ffffff'; g.fillRect(-120, -22, 240, 44); g.fillStyle = '#c9ced8'; for (let i = 0; i < 3; i++) g.fillRect(-100, -12 + i * 11, 150 - i * 30, 4); g.restore(); }
  if (o.mug !== false) mug(g, E.W * 0.8, y + 52, 62, 0, 1, t);
}

// ---------------- s01 hook: boom + fly-in onto Tanaka asleep; Sam frozen mid-sip ----------------
export const hookCam = (t) => officeCam(hookParams(t));
export function hookParams(t) {
  const u = prog(t, 0, 0.5), fly = 0.35 * u + 0.65 * u * u * u;
  const [sx, sy] = shake(t, 0.05 * (1 - prog(t, 0.5, 0.95)) * (t > 0.5 ? 1 : 0), 22, 4);
  return ({ x: lerp(0.0, -0.1, fly) + sx, y: lerp(1.6, 1.3, fly) + sy, z: lerp(-4.5, 1.9, fly) + 0.25 * ease.inOut(prog(t, 0.55, 2.5)), f: 1250, cy: E.H * 0.44 });
}
registerShot('s01', { draw(g, t, info) {
  const c = hookCam(t);
  const tan = tanakaO(t), sam = samO(t, 'cup');
  office(g, c, t, { items: people(c, { aya: ayaO(t), tanaka: tan, sam, ken: kenO(t), boss: bossO(t) }) });
  const [hx, hy, hr] = headAt(c, X.tanaka, tan);
  zzz(g, t, hx + hr * 0.6, hy - hr * 0.9, hr / 60, clamp(t * 3));
  if (t < 0.5) FX.speedLines(g, t, { cx: E.W / 2, cy: E.H * 0.45, count: 70, color: '#ffffff', a: 0.35 * ease.in(prog(t, 0.05, 0.45)), inner: 300 });
  focusLines(g, hx, hy, 0.6 * (1 - ease.in(prog(t, 0.5, 1.0))) * (t > 0.5 ? 1 : 0), 7, 420);
  tag(g, hx - hr * 0.2, hy - hr * 2.4, popK(t, L(info, 1.4), 0.3), 'ASLEEP?!', { fill: '#ffd23f', size: 62 });
} });

// ---------------- s02 the boss nods; HARD WORKER medal stamps onto Tanaka ----------------
registerShot('s02', { draw(g, t, info) {
  const p = t / info.dur, c = officeCam({ x: lerp(0.35, 0.15, ease.inOut(p)), y: 1.45, z: lerp(0.3, 1.1, ease.inOut(p)), f: 1250, cy: E.H * 0.42 });
  const tm = L(info, 3.98), nod = t > 0.35 && t < 1.4 ? Math.sin((t - 0.35) * 9) * 0.14 * (1 - prog(t, 1.0, 1.4)) : 0;
  const tan = tanakaO(t), boss = bossO(t, { pose: BP.stand, headTilt: nod, expr: t > 0.4 ? 'smile' : 'neutral', look: [-0.9, 0.3] });
  const sam = samO(t, 'cup', { expr: t > tm ? 'shocked' : 'surprised', look: [-0.9, 0.1] });
  const [sx, sy] = shake(t, 9 * (1 - prog(t, tm, tm + 0.35)) * (t > tm ? 1 : 0), 30, 5);
  g.save(); g.translate(sx, sy);
  office(g, c, t + 2.5, { items: people(c, { aya: ayaO(t), tanaka: tan, sam, ken: kenO(t), boss }) });
  const [hx, hy, hr] = headAt(c, X.tanaka, tan);
  zzz(g, t + 2.5, hx + hr * 0.6, hy - hr * 0.9, hr / 60);
  // medal flies in and stamps on his chest
  const k = prog(t, tm - 0.25, tm);
  if (k > 0) { const cx = hx + hr * 0.15, cy = hy + hr * 1.45, s = lerp(4, 1, ease.in(k)); medal(g, cx, cy, hr * 0.8 * s, 'HARD WORKER', -0.12, prog(t, tm + 0.1, tm + 0.7)); if (t > tm && t < tm + 0.45) FX.rings ? null : 0; }
  if (t > tm) { const u = prog(t, tm, tm + 0.4); g.save(); g.globalAlpha = 1 - u; g.strokeStyle = '#ffd23f'; g.lineWidth = 10; g.beginPath(); g.arc(hx + hr * 0.15, hy + hr * 1.45, hr * (0.8 + 2 * u), 0, 7); g.stroke(); g.restore(); }
  g.restore();
  // boss head check-mark when he nods
  const [bx, by, br] = bossHead(c, boss); tag(g, bx + br * 1.8, by - br * 1.4, popK(t, 0.55, 0.3) * (1 - prog(t, 1.7, 1.9)), 'GOOD!', { fill: '#7fd06a', size: 44, rot: 0.08 });
} });

// ---------------- s10 "So why doesn't anyone get in trouble?" Sam shrugs to camera ----------------
registerShot('s10', { draw(g, t, info) {
  const p = t / info.dur, c = officeCam({ x: lerp(0.45, 0.6, p), y: 1.2, z: lerp(2.7, 3.1, ease.inOut(p)), f: 1250, cy: E.H * 0.42 });
  const sam = samO(t, t < 0.25 ? 'cupDown' : 'shrug', { look: [0, 0.05] });
  office(g, c, t + 10, { items: people(c, { aya: ayaO(t), tanaka: tanakaO(t + 5), sam, ken: kenO(t), boss: bossO(t, { pose: BP.stand, expr: 'smile' }) }) });
  const [hx, hy, hr] = headAt(c, X.sam, sam);
  const t1 = L(info, 17.68), t2 = L(info, 18.86);
  const q1 = popK(t, t1, 0.28), q2 = popK(t, t2, 0.28);
  if (q1 > 0) qmark(g, hx - hr * 2.4, hy - hr * 1.6, 0.8 * q1, -0.25);
  if (q2 > 0) qmark(g, hx + hr * 2.3, hy - hr * 1.9, 0.95 * q2, 0.25, '#ff6fa8');
  const [tx, ty, tr] = headAt(c, X.tanaka, tanakaO(t + 5)); zzz(g, t + 5, tx + tr * 0.6, ty - tr * 0.9, tr / 60);
} });

// ---------------- s12 colleagues admire him: thought bubbles of him working all night ----------------
function thought(g, x, y, k, r, t, seed = 0) {
  if (k <= 0) return;
  popAt(g, x, y, k, (g) => {
    for (const [dx, dy, rr2] of [[-r * 0.55, r * 1.05, r * 0.1], [-r * 0.35, r * 0.82, r * 0.15]]) { g.beginPath(); g.arc(x + dx, y + dy, rr2, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
    g.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.arc(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.58, r * 0.28, a - 0.9, a + 0.9); } g.closePath();
    g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    // inside: night window + moon, paper stack, tiny worker at desk
    g.save(); g.beginPath(); g.ellipse(x, y, r * 0.88, r * 0.62, 0, 0, 7); g.clip();
    g.fillStyle = linGrad2(g, y - r * 0.6, y + r * 0.6); g.fillRect(x - r, y - r, r * 2, r * 2);
    g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(x + r * 0.45, y - r * 0.28, r * 0.13, 0, 7); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8e4da'; g.fillRect(x - r * 0.62, y + r * 0.2 - i * r * 0.09, r * 0.38, r * 0.08); }
    drawBean(g, { x: x + r * 0.05, y: y + r * 0.62, s: r / 300, char: TANAKA, front: true, pose: SP.sitWrite, expr: 'determined', t });
    g.fillStyle = '#6b4a30'; g.fillRect(x - r * 0.8, y + r * 0.32, r * 1.6, r * 0.08);
    g.restore();
    outlinedText(g, '2 AM', x + r * 0.42, y + r * 0.2, { size: r * 0.24, color: '#ffd23f', sw: r * 0.05, shadow: false });
  });
}
function linGrad2(g, y0, y1) { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#1d2a5c'); gr.addColorStop(1, '#3a3f7a'); return gr; }
registerShot('s12', { draw(g, t, info) {
  const p = t / info.dur, c = officeCam({ x: lerp(-0.85, -0.7, p), y: 1.3, z: lerp(0.9, 1.4, ease.inOut(p)), f: 1200, cy: E.H * 0.47 });
  const tan = tanakaO(t + 3), aya = ayaO(t, { expr: 'happy', look: [0.9, 0], pose: SP.sitFold }), sam = samO(t, 'cupDown', { expr: 'smile', look: [-0.9, 0] });
  office(g, c, t + 20, { items: people(c, { aya, tanaka: tan, sam, ken: kenO(t), boss: bossO(t, { pose: BP.stand, expr: 'smile' }) }) });
  const [tx, ty, tr] = headAt(c, X.tanaka, tan); zzz(g, t + 3, tx + tr * 0.6, ty - tr * 0.9, tr / 60);
  const ta = L(info, 25.12), [ax, ay, ar] = headAt(c, X.aya, aya), [sx, sy, sr] = headAt(c, X.sam, sam);
  thought(g, 290, ay - ar * 1.4 - 330, popK(t, ta - 0.3, 0.35), 210, t, 0);
  thought(g, E.W - 290, sy - sr * 1.4 - 330, popK(t, ta + 0.05, 0.35), 210, t, 1);
} });

// ---------------- s13 close-up: "technically, you didn't fall asleep" ----------------
registerShot('s13', { draw(g, t, info) {
  const c = officeCam({ x: -0.8, y: 1.5, z: 4.6, f: 1100, cy: E.H * 0.4 });
  office(g, c, t + 30, { items: people(c, { boss: bossO(t, { pose: BP.stand }) }) });
  g.fillStyle = alpha('#2a2440', 0.35); g.fillRect(0, 0, E.W, E.H);
  const dz = doze(t, -1, 1, 0.4), R = 250 + 12 * t, cy = E.H * 0.43;
  bigBean(g, E.W / 2, cy, R, { char: TANAKA, pose: withDy(SP.sitFold, dz.dy * 0.6), headTilt: dz.headTilt * 0.7, expr: 'sleepyClosed', talk: 0.15, t });
  deskFront(g, E.H * 0.66, t);
  zzz(g, t, E.W / 2 + R * 0.7, cy - R * 0.9, 1.8);
  const tx = E.W / 2, ty = 330, td = L(info, 28.72);
  tag(g, tx, ty, popK(t, 0.15, 0.3), 'ASLEEP', { fill: '#ffffff', size: 84 });
  const k = ease.out(prog(t, td, td + 0.25)); if (k > 0) { g.save(); g.strokeStyle = '#e8343a'; g.lineCap = 'round'; g.lineWidth = 22; g.beginPath(); g.moveTo(tx - 220, ty + 40); g.lineTo(tx - 220 + 440 * k, ty - 40 * (2 * k - 1)); g.stroke(); g.restore(); }
  tag(g, tx + 120, ty + 140, popK(t, td + 0.45, 0.3), 'TECHNICALLY... NO', { fill: '#ffd23f', size: 50, rot: 0.05 });
} });

// ---------------- s14 the sleep demon bonks him with a pillow ----------------
registerShot('s14', { draw(g, t, info) {
  const ta = L(info, 31.82), ts = L(info, 31.16);
  const c = officeCam({ x: lerp(-0.55, -0.7, t / info.dur), y: 1.3, z: lerp(2.6, 3.0, t / info.dur), f: 1250, cy: E.H * 0.47 });
  const hit = t > ta;
  const tan = hit ? tanakaO(t) : tanakaO(t, 'awake', { expr: t > ta - 1.2 ? 'sleepy' : 'neutral', look: [0.6, -0.4] });
  const [sx, sy] = shake(t, 10 * (1 - prog(t, ta, ta + 0.3)) * (hit ? 1 : 0), 30, 2);
  g.save(); g.translate(sx, sy);
  office(g, c, t + 40, { items: people(c, { aya: ayaO(t), tanaka: tan, sam: samO(t, 'cupDown'), boss: bossO(t, { pose: BP.stand }) }) });
  const [hx, hy, hr] = headAt(c, X.tanaka, tan);
  // the demon flies in from the top right, hovers above-right of his head, swings the pillow down on "attacked"
  const fin = ease.outBack(prog(t, 0.1, 0.8)), dx = lerp(E.W + 200, hx + hr * 2.1, fin), dy = lerp(-200, hy - hr * 2.2, fin);
  demon(g, dx, dy, hr * 0.95, t, { swing: prog(t, ta - 0.35, ta), facing: -1, look: [-0.8, 0.5] });
  if (hit) { poof(g, hx + hr * 0.3, hy - hr * 0.6, hr * 0.9, prog(t, ta, ta + 0.6), 3); zzz(g, t, hx + hr * 0.6, hy - hr * 0.9, hr / 60, prog(t, ta + 0.3, ta + 0.6)); }
  g.restore();
  // label: 睡魔 = SLEEP DEMON
  const k = popK(t, ts - 0.1, 0.32);
  popAt(g, E.W / 2, 300, k, (g) => { card(g, E.W / 2 - 330, 220, 660, 165, { r: 50, fill: '#5b3a9a' });
    g.save(); g.fillStyle = '#ffffff'; g.font = '700 92px "WenQuanYi Zen Hei", "IPAGothic", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('睡魔', E.W / 2 - 170, 305); g.restore();
    outlinedText(g, '= SLEEP DEMON', E.W / 2 + 95, 305, { size: 54, color: '#ffffff', sw: 10, shadow: false }); });
} });

// ---------------- s16 rule 1: sit up straight ----------------
registerShot('s16', { draw(g, t, info) {
  const c = officeCam({ x: -0.75, y: 1.25, z: lerp(2.9, 3.2, t / info.dur), f: 1250, cy: E.H * 0.5 });
  const snap = ease.outBack(prog(t, 0.15, 0.4));
  const dz = doze(t, -1, 1, 0.4);
  const tan = tanakaO(t, 'upright', { pose: withDy(SP.sitFold, dz.dy * (1 - snap)), headTilt: dz.headTilt * (1 - snap) * 1.6, expr: t > 0.15 ? 'sleepyClosed' : 'sleepyClosed', talk: 0 });
  office(g, c, t + 50, { items: people(c, { aya: ayaO(t), tanaka: tan, sam: samO(t, 'cupDown', { look: [-0.9, 0] }) }) });
  const [hx, hy, hr] = headAt(c, X.tanaka, tan);
  // plumb line + level through his spine
  const k = prog(t, 0.35, 0.65);
  if (k > 0) { g.save(); g.setLineDash([18, 14]); g.strokeStyle = '#3aa36a'; g.lineWidth = 8; g.beginPath(); g.moveTo(hx, hy - hr * 1.6); g.lineTo(hx, lerp(hy - hr * 1.6, hy + hr * 4.2, ease.out(k))); g.stroke(); g.restore(); }
  const kk = popK(t, 0.7, 0.3);
  if (kk > 0) popAt(g, hx + hr * 1.9, hy - hr * 0.2, kk, (g) => { g.beginPath(); g.arc(hx + hr * 1.9, hy - hr * 0.2, hr * 0.75, 0, 7); g.fillStyle = '#3aa36a'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = hr * 0.2; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(hx + hr * 1.55, hy - hr * 0.2); g.lineTo(hx + hr * 1.8, hy + hr * 0.08); g.lineTo(hx + hr * 2.3, hy - hr * 0.5); g.stroke(); });
  tag(g, E.W / 2, 300, 1, 'RULE 1: SIT UP STRAIGHT', { fill: '#ff7a2a', color: '#ffffff', size: 54, rot: -0.03 });
} });

// ---------------- s17 rule 2: wake up when someone needs you ----------------
registerShot('s17', { draw(g, t, info) {
  const tw = L(info, 38.02), p = t / info.dur;
  const c = officeCam({ x: lerp(0.25, 0.15, p), y: 1.4, z: lerp(0.9, 1.3, ease.inOut(p)), f: 1250, cy: E.H * 0.46 });
  const woke = t > tw;
  const tan = woke ? tanakaO(t, 'awake', { expr: t < tw + 0.5 ? 'shocked' : 'determined', talk: t > tw + 0.5 && t < tw + 1.1 ? 0.6 : 0 }) : tanakaO(t, 'upright');
  const boss = bossO(t, { pose: BP.stand, at: [1.25, 7.4], look: [-0.9, 0.3], talk: t > tw - 0.75 && t < tw - 0.15 ? 0.5 : 0 });
  office(g, c, t + 60, { items: people(c, { aya: ayaO(t, { look: [0.9, 0] }), tanaka: tan, sam: samO(t, 'cupDown', { look: [-0.9, 0] }), ken: kenO(t), boss }) });
  const [hx, hy, hr] = headAt(c, X.tanaka, tan), [bx, by, br] = bossHead(c, boss);
  if (!woke) zzz(g, t, hx + hr * 0.6, hy - hr * 0.9, hr / 60);
  bubble(g, bx - br * 1.6, by - br * 2.6, popK(t, tw - 0.8, 0.28) * (1 - prog(t, tw + 1.2, tw + 1.4)), 'Tanaka?', { size: 50, tail: [60, 110] });
  if (woke) { focusLines(g, hx, hy, 0.5 * (1 - prog(t, tw, tw + 0.4)), 3, hr * 2.5); }
  bubble(g, hx + hr * 1.6, hy - hr * 2.7, popK(t, tw + 0.45, 0.28), 'Agreed!', { size: 56, tail: [-70, 120], fill: '#ffd23f' });
  tag(g, E.W / 2, 250, 1, 'RULE 2: WAKE UP WHEN NEEDED', { fill: '#3d7be0', color: '#ffffff', size: 50, rot: -0.03 });
} });

// ---------------- s18 rule 3: only if you've been there for years ----------------
registerShot('s18', { draw(g, t, info) {
  const t3 = L(info, 39.52), ty = L(info, 41.8), p = t / info.dur;
  const c = officeCam({ x: -0.8, y: 1.3, z: lerp(2.3, 2.9, ease.inOut(p)), f: 1250, cy: E.H * 0.5 });
  const tan = tanakaO(t, 'doze', { expr: 'sleepyClosed', blush: true });
  office(g, c, t + 70, { items: people(c, { aya: ayaO(t), tanaka: tan, sam: samO(t, 'cupDown', { look: [-0.9, 0] }) }) });
  const [hx, hy, hr] = headAt(c, X.tanaka, tan);
  zzz(g, t, hx + hr * 0.6, hy - hr * 0.9, hr / 60);
  // years flying by on a tear-off calendar above him, then the name plate
  const yrs = Math.min(20, Math.floor(1 + 19 * ease.inOut(prog(t, t3 + 0.5, ty))));
  const ck = popK(t, t3 + 0.3, 0.3);
  if (ck > 0) popAt(g, hx - hr * 2.6, hy - hr * 2.3, ck, (g) => calendar(g, hx - hr * 2.6, hy - hr * 3.4, hr * 2.2, String(yrs), 'YEARS', { flip: (t * 6) % 1 * (yrs < 20 ? 1 : 0), next: String(Math.min(20, yrs + 1)) }));
  // name plate on the table
  const nk = popK(t, ty - 0.1, 0.3);
  if (nk > 0) { const [px, py, k] = P(c, X.tanaka, OF.th, OF.tz0 + 0.1); popAt(g, px, py - 0.12 * k, nk, (g) => { card(g, px - 0.42 * k, py - 0.24 * k, 0.84 * k, 0.22 * k, { r: 10, fill: '#2c3e6b', lw: 5 }); outlinedText(g, 'SENIOR · 20 YRS', px, py - 0.13 * k, { size: 0.075 * k, color: '#ffd23f', sw: 0.01, shadow: false, stroke: '#2c3e6b' }); }); }
  ruleCard(g, t, t3 - 0.05, 3, t > ty - 0.6 ? "BEEN HERE FOR YEARS" : '', { y: 300 });
} });

// ---------------- s19 the new guy tries it: boss glares, Sam snaps awake ----------------
registerShot('s19', { draw(g, t, info) {
  const tw = L(info, 43.66);
  const whip = ease.inOut(prog(t, 0.6, 0.85)) * (1 - ease.inOut(prog(t, tw - 0.35, tw - 0.1)));
  const c = officeCam({ x: lerp(0.7, 1.9, whip), y: lerp(1.25, 1.65, whip), z: lerp(3.1, 5.2, whip), f: 1250, cy: E.H * 0.47 });
  const awake = t > tw - 0.1;
  const sam = awake ? samO(t, 'cup', { expr: 'awake', look: [0, 0], sweat: clamp((t - tw) * 3), pose: t > tw + 0.35 ? SP.sitCupUp : SP.sitCupDown }) : samO(t, 'doze', { expr: 'sleepyClosed' });
  const boss = bossO(t, { pose: SP.lean, at: [1.4, 7.2], look: [-0.6, 0.5], expr: 'suspicious' });
  office(g, c, t + 80, { items: people(c, { tanaka: tanakaO(t), sam, ken: kenO(t, { look: [-0.9, 0] }), boss }) });
  const [hx, hy, hr] = headAt(c, X.sam, sam);
  if (!awake) zzz(g, t, hx + hr * 0.6, hy - hr * 0.9, hr / 60, prog(t, 0.1, 0.4));
  const [bx, by, br] = bossHead(c, boss);
  glint(g, bx + br * 0.25, by - br * 0.05, br / 40, Math.sin(clamp(prog(t, 0.8, 1.2)) * Math.PI));
  if (whip > 0.5) tag(g, bx, by - br * 2.2, popK(t, 0.9, 0.25) * (whip > 0.9 ? 1 : 0), 'NEW GUY?', { fill: '#e8343a', color: '#ffffff', size: 56 });
  if (awake) focusLines(g, hx, hy, 0.55 * (1 - prog(t, tw, tw + 0.5)), 5, hr * 2.4);
  tag(g, E.W / 2, 250, whip < 0.5 ? 1 : 0, 'RULE 3', { fill: '#e04a3a', color: '#ffffff', size: 54, rot: -0.03 });
} });

// ---------------- s20 "some people even fake it" / s21 the peek ----------------
function kenClose(g, t, info, phase) {
  const c = officeCam({ x: 2.0, y: 1.4, z: 4.4, f: 1100, cy: E.H * 0.4 });
  office(g, c, t + 90, { items: people(c, { boss: bossO(t, { pose: BP.stand }) }) });
  g.fillStyle = alpha('#2a2440', 0.3); g.fillRect(0, 0, E.W, E.H);
  return c;
}
registerShot('s20', { draw(g, t, info) {
  kenClose(g, t, info);
  const R = 250 + 14 * t, cy = E.H * 0.43;
  bigBean(g, E.W / 2, cy, R, { char: KEN, pose: SP.sitFold, expr: 'sleepyClosed', headTilt: 0.06 * Math.sin(t * 1.5), t });
  deskFront(g, E.H * 0.66, t, { mug: false });
  zzz(g, t, E.W / 2 + R * 0.7, cy - R * 0.9, 1.7);
  tag(g, E.W / 2 + 160, 330, popK(t, L(info, 45.64) - 0.05, 0.3), 'FAKE?', { fill: '#ff6fa8', color: '#ffffff', size: 90, rot: 0.06 });
} });
registerShot('s21', { draw(g, t, info) {
  kenClose(g, t, info);
  const R = 290 + 10 * t, peek = t > 0.75 && t < 1.65, cy = E.H * 0.42;
  bigBean(g, E.W / 2, cy, R, { char: KEN, pose: SP.sitFold, expr: peek ? 'suspicious' : 'sleepyClosed', look: peek ? [1, 0.2] : [0, 0], sweat: peek ? 0.6 : 0, t });
  deskFront(g, E.H * 0.68, t, { mug: false });
  if (!peek) zzz(g, t, E.W / 2 + R * 0.7, cy - R * 0.9, 1.8);
  if (peek) tag(g, E.W / 2 + 260, 360, popK(t, 0.8, 0.25), 'BOSS WATCHING?', { fill: '#ffd23f', size: 48, rot: 0.08 });
  tag(g, E.W / 2, 330, popK(t, L(info, 47.78), 0.3), 'LOOK EXHAUSTED', { fill: '#ffffff', size: 56 });
} });

// ---------------- s22 one company paid its staff to sleep: yen rains on Aya ----------------
registerShot('s22', { draw(g, t, info) {
  const p = t / info.dur, c = officeCam({ x: lerp(-1.7, -1.9, p), y: 1.3, z: lerp(2.3, 2.9, ease.inOut(p)), f: 1250, cy: E.H * 0.5 });
  const dz = doze(t, 1, 1, 2.1), aya = { char: AYA, pose: withDy(SP.sitFold, dz.dy), headTilt: dz.headTilt, expr: 'sleepyClosed', blush: true, talk: 0.1, t };
  office(g, c, t + 100, { items: people(c, { aya, tanaka: tanakaO(t) }) });
  const [hx, hy, hr] = headAt(c, X.aya, aya);
  zzz(g, t, hx + hr * 0.6, hy - hr * 0.9, hr / 60);
  const tp = L(info, 50.68);
  for (let i = 0; i < 26; i++) { const t0 = tp - 0.2 + (i * 0.11) % 1.9, u = t - t0; if (u < 0) continue; const x = hx + ((i * 137) % 900 - 450) * 0.9, y = -80 + u * u * 1500 + u * 300, land = hy + hr * 2.6 + (i % 5) * 18;
    yen(g, x, Math.min(y, land), 34, u * 12 + i); }
  tag(g, E.W / 2, 300, popK(t, tp, 0.3), 'PAID TO SLEEP', { fill: '#3aa36a', color: '#ffffff', size: 70 });
  tag(g, E.W / 2, 430, popK(t, 0.2, 0.3), 'JAPANESE COMPANY · 2018', { fill: '#ffffff', size: 40, rot: 0.02 });
} });

// ---------------- s26 "So be honest." Sam leans in ----------------
registerShot('s26', { draw(g, t, info) {
  const c = officeCam({ x: 0.7, y: 1.4, z: 4.2, f: 1100, cy: E.H * 0.42 });
  office(g, c, t + 110, { items: people(c, { boss: bossO(t, { pose: BP.stand }) }) });
  g.fillStyle = alpha('#2a2440', 0.3); g.fillRect(0, 0, E.W, E.H);
  const R = lerp(230, 280, ease.out(prog(t, 0, 0.5)));
  bigBean(g, E.W / 2, E.H * 0.42, R, { char: SAM, pose: { ...SP.sitPoint }, expr: 'smirk', look: [0, 0.05], blink: blinkAt(t, 2.2, 0.5), t });
  deskFront(g, E.H * 0.68, t, { paper: false });
} });

// ---------------- s28 "And if your boss catches you" ----------------
registerShot('s28', { draw(g, t, info) {
  const p = t / info.dur, c = officeCam({ x: 0.95, y: 1.45, z: lerp(2.2, 3.0, ease.inOut(p)), f: 1250, cy: E.H * 0.47 });
  const boss = bossO(t, { pose: SP.lean, at: [1.55, 6.6], look: [-0.5, 0.6], expr: 'suspicious', facing: -1 });
  const sam = samO(t, 'doze');
  office(g, c, t + 120, { items: people(c, { tanaka: tanakaO(t), sam, boss }) });
  const [hx, hy, hr] = headAt(c, X.sam, sam);
  zzz(g, t, hx + hr * 0.6, hy - hr * 0.9, hr / 60);
  const [bx, by, br] = bossHead(c, boss);
  glint(g, bx - br * 0.25, by - br * 0.05, br / 40, Math.sin(clamp(prog(t, 0.6, 1.1)) * Math.PI));
  g.fillStyle = alpha('#1a1030', 0.25 * ease.inOut(p)); g.fillRect(0, 0, E.W, E.H);
} });

// ---------------- s29 "blame the sleep demon" — the demon waves; pull back to the hook's opening frame ----------------
registerShot('s29', { draw(g, t, info) {
  const u = ease.inOut(prog(t, 0.45, info.dur)), h0 = hookParams(0);
  const c = officeCam({ x: lerp(0.4, h0.x, u), y: lerp(1.35, h0.y, u), z: lerp(2.2, h0.z, u), f: lerp(1250, h0.f, u), cy: lerp(E.H * 0.47, h0.cy, u) });
  office(g, c, t + 130, { items: people(c, { aya: ayaO(t), tanaka: tanakaO(t), sam: samO(t, 'doze'), ken: kenO(t), boss: bossO(t) }) });
  const sam = samO(t, 'doze'), [hx, hy, hr] = headAt(c, X.sam, sam);
  zzz(g, t, hx + hr * 0.6, hy - hr * 0.9, hr / 60);
  const a = 1 - prog(t, 0.6, 1.0);
  if (a > 0) { g.save(); g.globalAlpha = a; demon(g, lerp(260, 120, prog(t, 0.6, 1.0)), lerp(520, 380, prog(t, 0.6, 1.0)), 130, t, { wave: 1, pillowOn: true, swing: -1, look: [0.3, 0.2] }); g.restore(); }
} });
