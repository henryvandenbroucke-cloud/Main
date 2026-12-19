// s18–s21 — little kids don't catch yawns until about four; 21 of 29 dogs caught a human's yawn.
import { E, registerShot, ease, prog, key, lerp, clamp, blurLayer, alpha, rr, glow, shade } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, beanHead, BP, breatheB, blinkAt, yawnK, INK, drawDog } from '../lib/bean.js';
import { cam3, P, beanS, box3, boxCols, shadow3 } from '../lib/p3.js';
import { livingRoom, coffeeTable } from '../sets/living.js';
import { park, bench } from '../sets/outdoor.js';
import { outlinedText, popK, popAt, card, sunburst } from '../lib/ui.js';
import { SAM, MOM, DAD, KID } from '../cast.js';

const sit = (c, X, Z, ch, o, t) => { const [x, y] = P(c, X, 0, Z), s = beanS(c, Z); return { z: Z, draw: (g) => drawBean(g, { x, y, s, char: ch, pose: breatheB(BP.sitFront, t, 1, X * 3), front: true, facing: 1, shadow: false, stretch: 'sitFrontStretch', t, ...o }) }; };
function ball(g, x, y, r, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#ff4d4d'; g.fill(); g.save(); g.clip(); g.fillStyle = '#ffd23f'; g.fillRect(-r, -r * 0.25, r * 2, r * 0.5); g.fillStyle = '#3d7be0'; g.fillRect(-r * 0.25, -r, r * 0.5, r * 2); g.restore(); g.lineWidth = Math.max(2, r * 0.08); g.strokeStyle = INK; g.stroke(); g.restore(); }

registerShot('s18', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0, y: 1.0, z: 1.75 + 0.3 * p, f: 1150, cy: E.H * 0.5 });
  const Z = 4.22, KZ = 3.35;
  const hop = Math.abs(Math.sin(t * 6.5)) * 0.12;
  livingRoom(g, c, t, { table: false, items: [
    sit(c, -0.62, Z, MOM, { yawn: yawnK(t, -0.25, 1.9) }, t),
    sit(c, 0.62, Z, DAD, { yawn: yawnK(t, 0.05, 1.7) }, t),
    { z: KZ, draw: (g) => { const [x, y] = P(c, 0, 0, KZ), [, yh] = P(c, 0, hop, KZ), s = beanS(c, KZ); g.fillStyle = 'rgba(30,20,40,.2)'; g.beginPath(); g.ellipse(x, y + 2, 34 * s * (1 - hop), 7 * s, 0, 0, 7); g.fill();
      drawBean(g, { x, y: yh, s, char: KID, pose: breatheB(BP.cheer, t, 1.5), front: true, shadow: false, expr: 'awake', blink: blinkAt(t, 2.2), t }); ball(g, x + 70 * s, yh - 200 * s + Math.sin(t * 6.5) * 20 * s, 22 * s, t * 4); } },
  ] });
} });

function cake(g, x, y, w, lit, t) {
  const h = w * 0.42;
  g.fillStyle = 'rgba(30,20,40,.2)'; g.beginPath(); g.ellipse(x, y + 8, w * 0.62, w * 0.1, 0, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, y, w * 0.62, w * 0.12, 0, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  // body
  g.fillStyle = '#ff9fc0'; g.beginPath(); g.ellipse(x, y - 10, w * 0.5, w * 0.1, 0, 0, Math.PI); g.lineTo(x - w * 0.5, y - 10 - h); g.ellipse(x, y - 10 - h, w * 0.5, w * 0.1, 0, Math.PI, 0, true); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffe3ef'; g.beginPath(); g.ellipse(x, y - 10 - h, w * 0.5, w * 0.1, 0, 0, 7); g.fill(); g.stroke();
  // drips + sprinkles
  g.fillStyle = '#ffe3ef'; for (let i = 0; i < 7; i++) { const dx = -w * 0.42 + i * w * 0.14; g.beginPath(); g.ellipse(x + dx, y - 10 - h + w * 0.07 + (i % 2) * 10, w * 0.04, w * 0.06 + (i % 3) * 6, 0, 0, 7); g.fill(); }
  ['#3d7be0', '#ffd23f', '#3fbf5f', '#ff4d4d'].forEach((col, i) => { for (let j = 0; j < 3; j++) { g.fillStyle = col; g.fillRect(x - w * 0.35 + ((i * 3 + j) * 47) % (w * 0.7), y - 10 - h - w * 0.04 + ((i + j * 2) % 3) * w * 0.025, 10, 4); } });
  // candle "4"
  const cx = x, cb = y - 10 - h, ch = w * 0.36;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = w * 0.075; g.beginPath(); g.moveTo(cx + w * 0.06, cb); g.lineTo(cx + w * 0.06, cb - ch); g.lineTo(cx - w * 0.11, cb - ch * 0.35); g.lineTo(cx + w * 0.12, cb - ch * 0.35); g.stroke();
  g.strokeStyle = '#ffd23f'; g.lineWidth = w * 0.045; g.stroke(); g.restore();
  if (lit > 0) { const fx = cx + w * 0.06, fy = cb - ch - w * 0.07; glow(g, fx, fy, w * 0.5 * lit, '#ffd77a', 0.7); g.save(); g.translate(fx, fy); g.scale(lit, lit * (1 + Math.sin(t * 20) * 0.06)); g.fillStyle = '#ff9f1c'; g.beginPath(); g.moveTo(0, -w * 0.09); g.quadraticCurveTo(w * 0.05, 0, 0, w * 0.04); g.quadraticCurveTo(-w * 0.05, 0, 0, -w * 0.09); g.fill(); g.fillStyle = '#fff2a8'; g.beginPath(); g.ellipse(0, w * 0.01, w * 0.018, w * 0.03, 0, 0, 7); g.fill(); g.restore(); }
}
registerShot('s19', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0.1, y: 1.0, z: 1.3 + 0.3 * p, f: 1150, cy: E.H * 0.38 });
  const KZ = 3.3;
  livingRoom(g, c, t, { table: false, items: [
    sit(c, -0.8, 4.22, MOM, { yawn: yawnK(t, 0.25, 1.6) }, t),
    { z: KZ, draw: (g) => { const [x, y] = P(c, 0, 0, KZ), s = beanS(c, KZ); const o = { x, y, s, char: KID, pose: breatheB(BP.stand, t, 1.3), front: true, expr: 'awake', yawn: yawnK(t, 0.82, 1.0), look: t < 0.8 ? [0, 0.5] : [0, 0], blink: blinkAt(t, 2.0), t };
      drawBean(g, o); const [hx, hy, hr] = beanHead(o); // party hat
      g.save(); g.translate(hx + hr * 0.15, hy - hr * 0.8); g.rotate(0.15); g.beginPath(); g.moveTo(-hr * 0.42, 0); g.lineTo(hr * 0.42, 0); g.lineTo(0, -hr * 1.1); g.closePath(); g.fillStyle = '#3d7be0'; g.fill(); g.lineWidth = Math.max(3, hr * 0.05); g.strokeStyle = INK; g.stroke();
      g.save(); g.clip(); g.fillStyle = '#ffd23f'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(-hr * 0.2 + i * hr * 0.15, -hr * (0.15 + i * 0.2), hr * 0.07, 0, 7); g.fill(); } g.restore(); g.fillStyle = '#ff4d4d'; g.beginPath(); g.arc(0, -hr * 1.1, hr * 0.13, 0, 7); g.fill(); g.stroke(); g.restore(); } },
  ] });
  // cake in the foreground with the 4 candle lighting on "four"
  const lit = ease.outBack(prog(t, 0.7, 0.9));
  cake(g, E.W / 2, 1880, 560, lit, t);
  if (lit > 0) FX.sparkle(g, E.W / 2 + 34, 1540, 60 * lit, '#ffffff', 0.9);
  const kb = popK(t, 0.72, 0.3);
  popAt(g, E.W / 2, 300, kb, (g) => { card(g, E.W / 2 - 230, 190, 460, 220, { fill: '#ff6f61', r: 60 }); outlinedText(g, 'AGE 4', E.W / 2, 306, { size: 150, color: '#ffffff', sw: 24 }); });
} });

// tiny dog head icon (front view)
function dogIcon(g, x, y, r, lit, yawn, t) {
  g.save(); g.translate(x, y); g.globalAlpha *= lit ? 1 : 0.5; const fur = lit ? '#e0a85e' : '#c9c4cf', ear = lit ? '#a8642e' : '#a9a3b0';
  g.lineWidth = Math.max(3, r * 0.08); g.strokeStyle = INK;
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * r * 0.82, r * 0.05, r * 0.3, r * 0.62, sd * 0.35, 0, 7); g.fillStyle = ear; g.fill(); g.stroke(); }
  g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = fur; g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, r * 0.38, r * 0.5, r * 0.36, 0, 0, 7); g.fillStyle = '#f6e0bf'; g.fill();
  if (yawn) { g.beginPath(); g.ellipse(0, r * 0.52, r * 0.24, r * 0.3, 0, 0, 7); g.fillStyle = '#5a1424'; g.fill(); g.stroke(); g.fillStyle = '#ff7d8c'; g.beginPath(); g.ellipse(0, r * 0.68, r * 0.16, r * 0.1, 0, 0, 7); g.fill();
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * r * 0.46, -r * 0.18); g.lineTo(sd * r * 0.24, -r * 0.1); g.stroke(); } }
  else { g.fillStyle = INK; for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * r * 0.34, -r * 0.12, r * 0.11, 0, 7); g.fill(); } }
  g.fillStyle = INK; g.beginPath(); g.ellipse(0, r * (yawn ? 0.18 : 0.26), r * 0.15, r * 0.11, 0, 0, 7); g.fill();
  g.restore();
}
registerShot('s20', { draw(g, t, info) {
  sunburst(g, t, '#ffd23f', '#ffc61f', E.W / 2, 800);
  const n = Math.floor(clamp((t - 0.92) / 0.72) * 21 + 0.0001), cols = 5;
  for (let i = 0; i < 29; i++) { const r = Math.floor(i / cols), cI = i % cols; const x = 160 + cI * 190, y = 480 + r * 126 + (cI % 2) * 12;
    const lit = i < n, pk = lit ? 1 + 0.25 * clamp(1 - (t - (0.92 + (i / 21) * 0.72)) * 6) : 1; const ap = popK(t, i * 0.01, 0.22);
    popAt(g, x, y, ap * pk, (g) => dogIcon(g, x, y, 56, lit, lit, t)); }
  const k = popK(t, 0.9, 0.25);
  popAt(g, E.W / 2, 300, k, (g) => { const tot = t > 2.02 ? ' / 29' : ''; outlinedText(g, `${n}${tot}`, E.W / 2, 300, { size: 190, color: '#ffffff', sw: 28 }); });
  const k0 = popK(t, 0.25, 0.3);
  popAt(g, E.W / 2, 140, k0, (g) => { card(g, E.W / 2 - 200, 92, 400, 96, { fill: '#3d7be0', r: 48 }); outlinedText(g, 'ONE STUDY', E.W / 2, 142, { size: 56, color: '#ffffff', sw: 10 }); });
} });

registerShot('s21', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0.02 + 0.06 * p, y: 0.95, z: 0.95 + 0.3 * p, f: 1150, cy: E.H * 0.5 });
  const Z = 3.1;
  park(g, c, t, { items: [
    { z: Z + 0.2, draw: (g) => bench(g, c, -1.4, 0.4, Z - 0.05) },
    sit(c, -0.44, Z + 0.05, SAM, { yawn: yawnK(t, 0.05, 1.15), look: t > 1.15 ? [0.8, 0.6] : [0, 0], expr: t > 1.2 ? 'happy' : 'neutral' }, t),
    { z: Z - 0.5, draw: (g) => { const [x, y] = P(c, 0.58, 0, Z - 0.35), s = beanS(c, Z - 0.35); drawDog(g, { x, y, s: s * 0.9, facing: -1, t, yawn: yawnK(t, 0.62, 1.0), look: t < 0.6 ? [0, -1] : [0, 0], blink: blinkAt(t, 2.6) }); } },
  ] });
} });
