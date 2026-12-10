// Places: office tower (s06), train (s07), class (s08), parliament (s09), late night at the office (s11), home (s23),
// the sleep-tracker phone (s24), the canteen tray (s25).
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, shade, rr, glow, linGrad, radGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, blinkAt, INK } from '../lib/bean.js';
import { P } from '../lib/p3.js';
import { popK, popAt, outlinedText, card, sunburst } from '../lib/ui.js';
import { SP, zzz, medal, tag, L, doze, withDy, wallClock, mug, yen } from '../lib/sl.js';
import { office, officeCam, seated, OF } from '../sets/office.js';
import { X, headAt, deskFront } from './01_meeting.js';
import { jpText, moonIcon } from './02_cards.js';
import { TANAKA, SAM, COMMUTER, STUDENT, MP, AYA, KEN } from '../cast.js';

const dozer = (ch, t, seed, side = 1, o = {}) => { const dz = doze(t, side, 1, seed); return { char: ch, pose: withDy(o.pose || SP.sitFold, dz.dy), headTilt: dz.headTilt, expr: 'sleepyClosed', talk: 0.12, t, ...o, pose: withDy(o.pose || SP.sitFold, dz.dy) }; };

// ---------------- s06 "So people nod off everywhere" — a tower at dusk, Zzz from the windows ----------------
registerShot('s06', { draw(g, t, info) {
  const tn = L(info, 12.98), te = L(info, 13.46), tilt = ease.inOut(prog(t, 0, info.dur)) * 260;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#3a3f7a', '#ff8a5c', '#ffd08a']); g.fillRect(0, 0, E.W, E.H);
  FX.sun(g, E.W * 0.82, E.H * 0.62 + tilt * 0.3, 70, '#fff1d0', '#ffb36a', 3);
  g.save(); g.translate(0, tilt - 120);
  // background towers
  for (const [x, w, h, col] of [[-40, 260, 1300, '#5a4a7a'], [820, 320, 1500, '#5e4f80'], [700, 200, 1000, '#6a5888']]) { g.fillStyle = col; g.fillRect(x, E.H + 200 - h, w, h + 400);
    g.fillStyle = alpha('#ffd59a', 0.35); for (let yy = E.H + 240 - h; yy < E.H + 400; yy += 60) for (let xx = x + 20; xx < x + w - 30; xx += 50) g.fillRect(xx, yy, 24, 30); }
  // the main tower
  const tx = 180, tw = 720, top = 120;
  g.fillStyle = linGrad(g, tx, 0, tx + tw, 0, ['#3d4466', '#4a5278', '#363c5c']); g.fillRect(tx, top, tw, E.H + 600); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(tx, top, tw, E.H + 600);
  rr(g, tx + 40, top - 60, tw - 80, 70, 10); g.fillStyle = '#2b3050'; g.fill(); g.stroke();
  const cols = 4, ww = 130, wh = 150, gx = (tw - cols * ww) / (cols + 1);
  let n = 0;
  for (let r = 0; r < 9; r++) for (let cI = 0; cI < cols; cI++) {
    const x = tx + gx + cI * (ww + gx), y = top + 70 + r * (wh + 50);
    g.fillStyle = '#ffe2a0'; g.fillRect(x, y, ww, wh); g.lineWidth = 6; g.strokeStyle = '#2b3050'; g.strokeRect(x, y, ww, wh);
    const idx = (r * 7 + cI * 3) % 5; if (idx > 2) continue; n++;
    const t0 = tn - 0.2 + ((r * 5 + cI * 3) % 9) * 0.09, k = popK(t, t0, 0.3);
    if (k <= 0) continue;
    g.save(); g.beginPath(); g.rect(x, y, ww, wh); g.clip();
    bigBean(g, x + ww / 2, y + wh * 0.5 + (1 - k) * wh, 34, { ...dozer([TANAKA, AYA, KEN, SAM][(r + cI) % 4], t + r + cI, r + cI, (r + cI) % 2 ? 1 : -1) });
    g.fillStyle = '#c8955a'; g.fillRect(x, y + wh * 0.8, ww, wh * 0.2); g.restore();
    zzz(g, t + r * 0.3 + cI, x + ww * 0.7, y + 20, 0.6, k);
  }
  g.restore();
  tag(g, E.W / 2, 240, popK(t, te - 0.1, 0.3), 'EVERYWHERE', { fill: '#ffd23f', size: 88, rot: -0.04 });
} });

// ---------------- s07 "On trains." ----------------
function trainBg(g, t, sway) {
  g.fillStyle = '#dfe6e3'; g.fillRect(-50, -50, E.W + 100, E.H + 100);
  // window band with the city sliding past
  const wy0 = 330, wy1 = 900;
  g.save(); rr(g, 40, wy0, E.W - 80, wy1 - wy0, 40); g.clip();
  g.fillStyle = linGrad(g, 0, wy0, 0, wy1, ['#ff9a66', '#ffc58a', '#ffe2b0']); g.fillRect(0, wy0, E.W, wy1 - wy0);
  const off = (t * 1400) % 2400;
  for (let i = 0; i < 16; i++) { const x = ((i * 170 - off) % 2400 + 2400) % 2400 - 300, h = 180 + ((i * 53) % 7) * 45;
    g.fillStyle = ['#7a6aa0', '#8a78ac', '#6e5e94'][i % 3]; g.fillRect(x, wy1 - h, 150, h); g.fillStyle = alpha('#fff1c4', 0.6); for (let yy = wy1 - h + 20; yy < wy1 - 20; yy += 36) for (let xx = x + 16; xx < x + 130; xx += 34) g.fillRect(xx, yy, 14, 18); }
  for (let i = 0; i < 5; i++) { const x = ((i * 520 - t * 3600) % 2600 + 2600) % 2600 - 300; g.fillStyle = '#4a3f60'; g.fillRect(x, wy0, 26, wy1 - wy0); }
  g.restore();
  g.lineWidth = 14; g.strokeStyle = '#9aa6a8'; rr(g, 40, wy0, E.W - 80, wy1 - wy0, 40); g.stroke(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  // grab bar + hanging straps
  g.fillStyle = '#b8c2c4'; g.fillRect(-20, 220, E.W + 40, 22); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(-20, 220, E.W + 40, 22);
  for (let i = 0; i < 5; i++) { const x = 120 + i * 210, a = Math.sin(t * 2.2 + i * 0.4) * 0.12 + sway * 0.004; g.save(); g.translate(x, 240); g.rotate(a);
    g.fillStyle = '#e8eeec'; g.fillRect(-10, 0, 20, 120); g.lineWidth = 12; g.strokeStyle = '#f2c94c'; g.beginPath(); g.arc(0, 160, 40, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); g.arc(0, 160, 47, 0, 7); g.stroke(); g.restore(); }
  // the long bench seat
  rr(g, -40, 1240, E.W + 80, 140, 30); g.fillStyle = '#3d6fb8'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  rr(g, -40, 1000, E.W + 80, 250, 30); g.fillStyle = '#4a80c8'; g.fill(); g.stroke();
  g.fillStyle = '#8a95a0'; g.fillRect(-40, 1380, E.W + 80, E.H); g.fillStyle = alpha(INK, 0.3); g.fillRect(-40, 1380, E.W + 80, 10);
}
registerShot('s07', { draw(g, t, info) {
  const sway = Math.sin(t * 7) * 6, [sx, sy] = shake(t, 4, 18, 2);
  g.save(); g.translate(sx + sway, sy); g.translate(E.W / 2, E.H / 2); g.scale(1 + 0.05 * t, 1 + 0.05 * t); g.translate(-E.W / 2, -E.H / 2);
  trainBg(g, t, sway);
  drawBean(g, { x: 230, y: 1430, s: 2.2, front: true, ...dozer(AYA, t, 2.1, -1) });
  const o = dozer(COMMUTER, t, 0.6, 1, { pose: SP.sitFold }); drawBean(g, { x: 560, y: 1440, s: 2.5, front: true, ...o });
  drawBean(g, { x: 880, y: 1430, s: 2.2, front: true, ...dozer(KEN, t, 1.7, -1) });
  zzz(g, t, 610, 860, 1.6); zzz(g, t + 0.5, 930, 950, 1.2, 1, 2);
  g.restore();
  tag(g, E.W / 2, 150, popK(t, 0.05, 0.25), 'ON TRAINS', { fill: '#ffd23f', size: 84, rot: -0.04 });
} });

// ---------------- s08 "In class." ----------------
registerShot('s08', { draw(g, t, info) {
  g.save(); g.translate(E.W / 2, E.H / 2); const z = 1.02 + 0.06 * t; g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  g.fillStyle = '#f1e6cf'; g.fillRect(-50, -50, E.W + 100, E.H + 100);
  // chalkboard
  rr(g, 60, 260, E.W - 120, 560, 18); g.fillStyle = '#2f5a46'; g.fill(); g.lineWidth = 16; g.strokeStyle = '#b8864e'; g.stroke();
  jpText(g, '数学', 230, 360, 90, '#f4f1e6');
  outlinedText(g, 'x² + 2x = 15', 560, 490, { size: 74, color: '#f4f1e6', sw: 0.01, stroke: '#2f5a46', shadow: false });
  outlinedText(g, 'x = 3', 470, 620, { size: 74, color: '#f4f1e6', sw: 0.01, stroke: '#2f5a46', shadow: false });
  g.fillStyle = '#c9a476'; g.fillRect(60, 820, E.W - 120, 20);
  g.fillStyle = '#fff'; g.fillRect(200, 806, 50, 14);
  // student at a desk, textbook propped up
  const o = dozer(STUDENT, t, 0.9, 1); bigBean(g, E.W / 2, 1050, 150, o);
  zzz(g, t, E.W / 2 + 110, 900, 1.4);
  // the textbook (open, standing up), then the desk
  g.save(); g.translate(E.W / 2 + 230, 1290); g.rotate(0.06); card(g, -160, -170, 320, 200, { r: 10, fill: '#e04a3a', lw: 7, shadowY: 6 }); outlinedText(g, 'MATH', 0, -70, { size: 60, color: '#ffffff', sw: 10 }); g.restore();
  g.fillStyle = linGrad(g, 0, 1290, 0, E.H, ['#e7c48d', '#c99a62']); g.fillRect(-40, 1290, E.W + 80, E.H); g.fillStyle = INK; g.fillRect(-40, 1287, E.W + 80, 7);
  g.fillStyle = '#9aa3ae'; g.fillRect(-40, 1350, E.W + 80, E.H);
  g.restore();
  tag(g, E.W / 2, 150, popK(t, 0.02, 0.25), 'IN CLASS', { fill: '#ffd23f', size: 84, rot: 0.03 });
} });

// ---------------- s09 "Even in parliament." ----------------
registerShot('s09', { draw(g, t, info) {
  const p = t / info.dur;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#4a2f24', '#6b4430', '#7a4e36']); g.fillRect(0, 0, E.W, E.H);
  // wood panelling + a gold crest-free emblem
  for (let x = 0; x < E.W; x += 120) { g.fillStyle = alpha('#2a1a12', 0.25); g.fillRect(x, 0, 6, 640); }
  g.fillStyle = '#c99a3a'; g.fillRect(0, 630, E.W, 14);
  // tiers of curved benches with lawmakers (back to front)
  const cx = E.W / 2, zoom = 1 + 0.08 * p;
  g.save(); g.translate(cx, E.H * 0.6); g.scale(zoom, zoom); g.translate(-cx, -E.H * 0.6);
  for (let r = 0; r < 5; r++) {
    const y = 560 + r * 170, rad = 1500 - r * 110, s = 0.55 + r * 0.17;
    for (let i = -6; i <= 6; i++) { const a = i * 0.075, x = cx + Math.sin(a) * rad, yy = y + (1 - Math.cos(a)) * rad * 0.6;
      if (r === 4 && Math.abs(i) < 2) continue;
      const ch = { ...MP, color: ['#3b3f4a', '#4a4e5a', '#2f3440', '#55596a'][(i + r + 12) % 4], hairColor: ['#cfcbd4', '#2d2220', '#6a6670', '#1f1a18'][(i * 3 + r + 12) % 4], glasses: (i + r) % 3 === 0 };
      const sleeping = ((i + 7) * 3 + r) % 7 === 0;
      drawBean(g, { x, y: yy + 120 * s, s, front: true, char: ch, pose: sleeping ? withDy(SP.sitFold, doze(t, 1, 1, i).dy) : SP.sitDesk, headTilt: sleeping ? doze(t, i % 2 ? 1 : -1, 1, i).headTilt : 0, expr: sleeping ? 'sleepyClosed' : 'neutral', blink: blinkAt(t, 3 + (i % 3) * 0.4, i + r), t });
      if (sleeping) zzz(g, t + i, x + 30 * s, yy - 80 * s, s * 0.8);
    }
    // bench front
    g.beginPath(); for (let i = -40; i <= 40; i++) { const a = i * 0.012, x = cx + Math.sin(a) * rad, yy = y + (1 - Math.cos(a)) * rad * 0.6 + 50 * s; i === -40 ? g.moveTo(x, yy) : g.lineTo(x, yy); }
    g.lineTo(E.W + 100, E.H + 200); g.lineTo(-100, E.H + 200); g.closePath(); g.fillStyle = shade('#8a5a3a', -0.05 * r); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  }
  g.restore();
  // the front-row lawmaker, big, fast asleep, with a microphone
  const o = dozer(MP, t, 0.3, -1); bigBean(g, E.W / 2, 1180, 140, o);
  g.fillStyle = linGrad(g, 0, 1400, 0, E.H, ['#9a6a44', '#6b4430']); g.fillRect(-20, 1400, E.W + 40, E.H); g.fillStyle = INK; g.fillRect(-20, 1397, E.W + 40, 7);
  g.save(); g.strokeStyle = '#2a2a30'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(E.W / 2 + 200, 1400); g.quadraticCurveTo(E.W / 2 + 210, 1250, E.W / 2 + 140, 1200); g.stroke();
  g.fillStyle = '#2a2a30'; g.beginPath(); g.ellipse(E.W / 2 + 130, 1192, 26, 16, -0.5, 0, 7); g.fill(); g.restore();
  zzz(g, t, E.W / 2 + 100, 1030, 1.5);
  tag(g, E.W / 2, 160, popK(t, 0.05, 0.28), 'EVEN IN PARLIAMENT', { fill: '#ffd23f', size: 70, rot: -0.03 });
} });

// ---------------- s11 "You see, in Japan, working yourself to exhaustion is a badge of honor." ----------------
registerShot('s11', { draw(g, t, info) {
  const p = t / info.dur, tb = L(info, 22.86), th = L(info, 23.22);
  const c = officeCam({ x: lerp(-0.7, -0.8, p), y: 1.25, z: lerp(2.3, 3.1, ease.inOut(p)), f: 1250, cy: E.H * 0.47 });
  const tired = prog(t, 1.0, 2.6), clockH = 21 + 5 * ease.inOut(prog(t, 0.2, 2.8));
  const tan = { char: TANAKA, pose: t < 2.6 ? SP.sitWrite : withDy(SP.sitWrite, 6), expr: t < 1.2 ? 'determined' : t < 2.4 ? 'worried' : 'sleepy', sweat: tired * 0.6, headTilt: Math.sin(t * 9) * 0.02 * (t < 2.4 ? 1 : 0) - 0.06 * tired, blink: blinkAt(t, 1.6), t };
  office(g, c, t + 60, { night: true, lamp: [-1.75, 4.9], clockH, stack: [[-1.75, 9], [0.15, 7]], items: [...seated(c, X.tanaka, tan)] });
  const [hx, hy, hr] = headAt(c, X.tanaka, tan);
  // big clock top-left, spinning to 2 AM
  card(g, 70, 150, 330, 330, { r: 165, fill: '#2a2c40', lw: 8 }); wallClock(g, 235, 315, 140, clockH);
  outlinedText(g, clockH >= 25.9 ? '2:00 AM' : clockH >= 24 ? 'MIDNIGHT' : 'LATE', 235, 535, { size: 56, color: '#ffd23f', sw: 10 });
  // badge of honor: the medal lands on his chest and shines
  const k = popK(t, tb - 0.1, 0.35);
  if (t > th) { g.save(); g.globalAlpha = 0.25 * prog(t, th, th + 0.3); g.translate(hx, hy + hr * 1.5); g.rotate(t * 0.6); g.fillStyle = '#ffd23f';
    for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(-hr * 0.5, -hr * 5); g.lineTo(hr * 0.5, -hr * 5); g.closePath(); g.fill(); } g.restore(); }
  if (k > 0) medal(g, hx + hr * 0.1, hy + hr * 1.5, hr * 0.8 * k, 'HARD WORKER', -0.1, prog(t, th, th + 0.6));
  tag(g, E.W / 2, E.H * 0.82, popK(t, tb, 0.3), 'BADGE OF HONOR', { fill: '#ffd23f', size: 76, rot: -0.03 });
} });

// ---------------- s23 "At home." ----------------
registerShot('s23', { draw(g, t, info) {
  g.save(); g.translate(E.W / 2, E.H / 2); const z = 1.08 - 0.06 * t; g.scale(z, z); g.translate(-E.W / 2, -E.H / 2);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#232a52', '#2e3563']); g.fillRect(-50, -50, E.W + 100, E.H + 100);
  // window with the moon
  rr(g, 300, 250, 480, 420, 20); g.fillStyle = linGrad(g, 0, 250, 0, 670, ['#0f1738', '#1d2a5c']); g.fill(); g.lineWidth = 18; g.strokeStyle = '#4a5280'; g.stroke();
  g.save(); rr(g, 300, 250, 480, 420, 20); g.clip(); FX.stars(g, t, { count: 30, area: [300, 250, 480, 420], seed: 4 }); FX.moon(g, 640, 360, 46); g.restore();
  g.fillStyle = '#4a5280'; g.fillRect(532, 250, 16, 420); g.fillRect(300, 452, 480, 16);
  // moonlight pool
  FX.pool(g, E.W / 2, 1350, 520, 160, '#cfd8ff', 0.12);
  // the bed (seen from the foot end): headboard, pillow, Sam, blanket
  rr(g, 150, 760, E.W - 300, 380, 40); g.fillStyle = '#7a5a3a'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  rr(g, 300, 930, E.W - 600, 190, 70); g.fillStyle = '#e8e4f4'; g.fill(); g.stroke();
  const o = { char: SAM, pose: SP.sitFold, expr: 'sleepyClosed', talk: 0.12, headTilt: 0.25 + Math.sin(t * 1.5) * 0.02, t }; bigBean(g, E.W / 2, 1010, 115, o);
  rr(g, 120, 1110, E.W - 240, 520, 50); g.fillStyle = linGrad(g, 0, 1110, 0, 1630, ['#5a6ad0', '#4252b0']); g.fill(); g.lineWidth = 8; g.stroke();
  g.fillStyle = '#e8e4f4'; rr(g, 120, 1110, E.W - 240, 70, 30); g.fill(); g.stroke();
  g.fillStyle = '#3a2a20'; g.fillRect(150, 1620, 60, 160); g.fillRect(E.W - 210, 1620, 60, 160);
  zzz(g, t, E.W / 2 + 90, 900, 1.6);
  g.restore();
  // little house icon + label
  tag(g, E.W / 2, 160, popK(t, 0.02, 0.25), 'AT HOME', { fill: '#ffd23f', size: 88, rot: -0.03 });
} });

// ---------------- s24 "Sleep six hours a night, and you earn" — the sleep tracker ----------------
registerShot('s24', { draw(g, t, info) {
  sunburst(g, t, '#2b2f63', '#33397a', E.W / 2, E.H * 0.45, 16);
  const t6 = L(info, 53.54), k0 = popK(t, 0, 0.35), fill = ease.inOut(prog(t, 0.1, t6 + 0.35)), hrs = 6 * fill;
  const px = E.W / 2, py = E.H * 0.46, pw = 560, ph = 1000;
  popAt(g, px, py, k0, (g) => {
    g.save(); g.translate(px, py); g.rotate(-0.04 + Math.sin(t * 1.2) * 0.01);
    card(g, -pw / 2, -ph / 2, pw, ph, { r: 80, fill: '#16182a', lw: 10, shadowY: 18 });
    rr(g, -pw / 2 + 30, -ph / 2 + 30, pw - 60, ph - 60, 56); g.fillStyle = linGrad(g, 0, -ph / 2, 0, ph / 2, ['#1f2448', '#2b2f63']); g.fill();
    rr(g, -60, -ph / 2 + 44, 120, 26, 13); g.fillStyle = '#0c0d18'; g.fill();
    outlinedText(g, 'SLEEP', 0, -ph / 2 + 150, { size: 56, color: '#bfe3ff', sw: 0.01, stroke: '#1f2448', shadow: false });
    // ring
    const R = 190, cy = -90; g.lineCap = 'round'; g.lineWidth = 46; g.strokeStyle = alpha('#ffffff', 0.12); g.beginPath(); g.arc(0, cy, R, 0, 7); g.stroke();
    g.strokeStyle = hrs >= 5.99 ? '#5fd068' : '#8fc8ff'; g.beginPath(); g.arc(0, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fill); g.stroke();
    moonIcon(g, 0, cy - 50, 44, '#ffe9a8');
    outlinedText(g, `${Math.floor(hrs)}h ${String(Math.floor((hrs % 1) * 60)).padStart(2, '0')}m`, 0, cy + 50, { size: 84, color: '#ffffff', sw: 0.01, stroke: '#1f2448', shadow: false });
    // week: 5 nights ticked
    const days = 'MTWTFSS';
    for (let i = 0; i < 7; i++) { const x = -210 + i * 70, y = 250, on = i < 5 && t > t6 + 0.2 + i * 0.12; g.fillStyle = on ? '#5fd068' : alpha('#ffffff', 0.15); g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill();
      outlinedText(g, on ? '✓' : days[i], x, y + 2, { size: 30, color: '#ffffff', sw: 0.01, stroke: on ? '#5fd068' : '#1f2448', shadow: false }); }
    outlinedText(g, '5 NIGHTS A WEEK', 0, 320, { size: 38, color: alpha('#ffffff', 0.85), sw: 0.01, stroke: '#1f2448', shadow: false, a: clamp((t - t6 - 0.2) * 3) });
    g.restore();
  });
  if (hrs >= 5.99) { const k = popK(t, t6 + 0.35, 0.3); tag(g, E.W / 2, 220, k, '6 HOURS ✓', { fill: '#5fd068', color: '#ffffff', size: 80, rot: -0.04 }); }
  // points / coins pop out on "earn"
  const te = info.dur - 0.55;
  for (let i = 0; i < 6; i++) { const u = t - (te + i * 0.06); if (u < 0) continue; const a = -Math.PI / 2 + (i - 2.5) * 0.35, d = 380 * ease.out(clamp(u * 2.5));
    yen(g, px + Math.cos(a) * d * 1.3, py - 380 + Math.sin(a) * d * 0.7, 44, u * 8 + i); }
} });

// ---------------- s25 "free food at work" — the canteen tray ----------------
function bowl(g, x, y, r, fill, top) { g.beginPath(); g.ellipse(x, y, r, r * 0.35, 0, 0, Math.PI); g.lineTo(x - r, y); g.fillStyle = fill; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(x, y, r, r * 0.3, 0, 0, 7); g.fillStyle = top; g.fill(); g.stroke(); }
registerShot('s25', { draw(g, t, info) {
  sunburst(g, t, '#ff9a3c', '#ff8a2a', E.W / 2, E.H * 0.5, 18);
  const tf = L(info, 55.22), tw = L(info, 55.62), k = popK(t, 0, 0.3), cx = E.W / 2, cy = E.H * 0.55;
  popAt(g, cx, cy, k, (g) => {
    g.save(); g.translate(cx, cy); g.rotate(-0.05);
    card(g, -440, -260, 880, 560, { r: 50, fill: '#8a6a4a', lw: 10, shadowY: 20 }); rr(g, -410, -230, 820, 500, 36); g.fillStyle = '#a8845e'; g.fill();
    // rice (with steam), miso soup, grilled fish, onigiri pair, salad
    bowl(g, -230, -70, 150, '#e04a3a', '#ffffff'); g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(-300 + i * 28, -95 - (i % 2) * 10, 30, 0, 7); g.fill(); }
    bowl(g, 190, -70, 140, '#3a2a28', '#c9883a'); g.fillStyle = '#3f9a46'; for (let i = 0; i < 4; i++) g.fillRect(120 + i * 40, -82, 22, 10); g.fillStyle = '#fff5e6'; g.fillRect(150, -70, 26, 18); g.fillRect(210, -76, 26, 18);
    g.save(); g.translate(-170, 160); card(g, -150, -50, 300, 100, { r: 45, fill: '#e8e4f4', lw: 6, shadowY: 0 }); g.beginPath(); g.ellipse(0, 0, 120, 40, 0, 0, 7); g.fillStyle = '#c87a3a'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = '#6a3a1a'; g.lineWidth = 6; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 36 - 10, -28); g.lineTo(i * 36 + 10, 28); g.stroke(); } g.restore();
    for (const ox of [150, 290]) { g.save(); g.translate(ox, 160); g.beginPath(); g.moveTo(0, -70); g.quadraticCurveTo(70, 40, 0, 50); g.quadraticCurveTo(-70, 40, 0, -70); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#1f2a1f'; g.fillRect(-28, 10, 56, 40); g.restore(); }
    for (let i = 0; i < 3; i++) { g.save(); g.globalAlpha = 0.6; g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); const sx = -270 + i * 40; g.moveTo(sx, -150); g.bezierCurveTo(sx - 20, -200 - Math.sin(t * 4 + i) * 10, sx + 20, -230, sx, -280); g.stroke(); g.restore(); }
    g.restore();
  });
  tag(g, E.W / 2, 330, popK(t, tf - 0.12, 0.3), 'FREE FOOD', { fill: '#3aa36a', color: '#ffffff', size: 96, rot: -0.04 });
  tag(g, E.W / 2, 1600, popK(t, tw, 0.3), 'UP TO ¥64,000 A YEAR', { fill: '#ffffff', size: 54, rot: 0.02 });
} });
