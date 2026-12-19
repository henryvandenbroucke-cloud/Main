// s17–s23: refusing to pay in the market square, the policeman's razor, "In public." (the crowd), the treasury's tiny
// pile, Peter's facepalm, the calendar to 1772, and Peter's portrait with the 1725 → 1772 timeline.
import { E, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, beanHead, bigBean, BP, blinkAt, INK, drawHead } from '../lib/bean.js';
import { outlinedText, popK, popAt, focusLines, qmark } from '../lib/ui.js';
import { calendar, magnifier } from '../lib/ui2.js';
import { shot, razor, silverCoin, kopeck, chest, portraitFrame, fallingBeard } from '../lib/beard.js';
import { moscow, zoomAt } from '../sets/moscow.js';
import { PETER, PETER_BARE, POLICE, HIDER, GUARD, PEASANT, BOYARS, MERCHANT, shaven } from '../cast.js';

// scarf the man wraps over his beard. k 0..1
function scarf(g, hx, hy, hr, f, k) {
  if (k <= 0) return; g.save(); g.translate(hx + f * hr * 0.2, hy + hr * 0.75); g.scale(1, ease.outBack(clamp(k)));
  rr(g, -hr * 1.05, -hr * 0.55, hr * 2.1, hr * 1.3, hr * 0.45); g.fillStyle = '#c0282e'; g.fill(); g.lineWidth = hr * 0.06; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = '#f4efe2'; g.lineWidth = hr * 0.1; for (const y of [-0.2, 0.2]) { g.beginPath(); g.moveTo(-hr * 1.0, y * hr); g.lineTo(hr * 1.0, y * hr); g.stroke(); }
  g.fillStyle = '#c0282e'; g.beginPath(); g.moveTo(-f * hr * 0.6, hr * 0.6); g.lineTo(-f * hr * 0.9, hr * 1.6); g.lineTo(-f * hr * 0.3, hr * 1.5); g.closePath(); g.fill(); g.lineWidth = hr * 0.06; g.strokeStyle = INK; g.stroke();
  g.restore();
}
// ---------------------------------------------------------------- s17 "Refuse to pay?"
shot('s17', (g, t, info) => {
  const u = ease.inOut(prog(t, 0, info.dur));
  const cam = { x: lerp(0, 30, u), y: -20, z: lerp(1.15, 1.25, u), cy: 1000 };
  moscow(g, cam, t, { gate: false, square: true, after: (g) => {
    // collector with an open palm
    drawBean(g, { x: 790, y: 1250, s: 1.95, facing: -1, char: GUARD, pose: { ...BP.stand, eF: [30, -150], hF: [60, -146] }, expr: t > 1.0 ? 'suspicious' : 'neutral', look: [-1, 0], t });
    const shakeH = t > 0.5 ? Math.sin(t * 14) * 0.18 * (1 - prog(t, 1.6, 2.1)) : 0;
    const P0 = { x: 330, y: 1250, s: 2.05, facing: 1, char: HIDER, pose: BP.crossArms, expr: 'determined', look: [1, 0], t, headTilt: shakeH, blink: blinkAt(t, 2.9) };
    drawBean(g, P0);
    // speech bubble: a coin with a red cross
    const k = popK(t, 0.35, 0.3); const [hx, hy] = beanHead(P0);
    popAt(g, hx + 150, hy - 210, k, (g) => { g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(hx + 150, hy - 210, 120, 95, 0, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(hx + 80, hy - 140); g.lineTo(hx + 40, hy - 90); g.lineTo(hx + 110, hy - 128); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(hx + 78, hy - 150, 40, 14);
      silverCoin(g, hx + 150, hy - 210, 55);
      g.strokeStyle = '#e8343a'; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx + 100, hy - 260); g.lineTo(hx + 200, hy - 160); g.moveTo(hx + 200, hy - 260); g.lineTo(hx + 100, hy - 160); g.stroke(); });
  } });
});
// ---------------------------------------------------------------- s18 "The police could shave you."
shot('s18', (g, t, info) => {
  const T0 = info.shot.start, shave = 39.70 - T0, police = 39.08 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  const cam = { x: lerp(20, 60, u), y: -20, z: lerp(1.22, 1.3, u), cy: 1000 };
  moscow(g, cam, t, { gate: false, square: true, after: (g) => {
    const walk = ease.out(prog(t, police - 0.6, shave - 0.1)), px = lerp(1250, 740, walk), step = walk > 0 && walk < 1 ? Math.sin(t * 16) : 0;
    const pp = { ...BP.stand, eF: [34, -170], hF: [56, -214], kF: [6 + step * 10, -50], fF: [3 + step * 22, 0], kB: [-6 - step * 10, -50], fB: [-11 - step * 22, 0] };
    drawBean(g, { x: px, y: 1250, s: 2.0, facing: -1, char: POLICE, pose: pp, expr: 'smirk', look: [-1, 0], t });
    razor(g, px - (pp.hF[0] + 20) * 2.0, 1250 + pp.hF[1] * 2.0, 1.0, Math.PI + 0.9, 1, prog(t, shave - 0.1, shave + 0.5));
    const hide = ease.out(prog(t, shave + 0.05, shave + 0.35));
    const P0 = { x: 330, y: 1250, s: 2.05, facing: 1, char: HIDER, pose: hide > 0.1 ? BP.fold : BP.crossArms, expr: t > police ? 'shocked' : 'determined', look: [1, 0], t, sweat: prog(t, shave, info.dur) };
    drawBean(g, P0); const [hx, hy, hr] = beanHead(P0); scarf(g, hx, hy, hr, 1, hide);
  } });
  const fl = prog(t, shave, shave + 0.3); if (fl > 0 && fl < 1) focusLines(g, 700, 800, 0.45 * (1 - fl), 13, 380);
});
// ---------------------------------------------------------------- s19 "In public."
shot('s19', (g, t, info) => {
  const T0 = info.shot.start, pub = 40.92 - T0;
  const u = ease.out(prog(t, 0, 0.4));
  const cam = { x: 0, y: -30, z: lerp(1.3, 1.05, u), cy: 1000 };
  const crowd = [[PEASANT, 150, 1], [BOYARS[2], 290, 1], [MERCHANT, 860, -1], [BOYARS[0], 1000, -1], [GUARD, 40, 1]];
  moscow(g, cam, t, { gate: false, square: true, after: (g) => {
    // crowd pops in behind, pointing and laughing
    crowd.forEach(([c, x, f], i) => { const k = popK(t, pub - 0.25 + i * 0.07, 0.3); if (k <= 0) return; const y = 1190 - (i === 4 ? 30 : 0);
      popAt(g, x, y, k, (g) => drawBean(g, { x, y, s: 1.5, facing: f, char: c, pose: i % 2 ? BP.point : BP.cheer, expr: 'happy', look: [f, -0.2], t, talk: 0.5 + 0.5 * Math.sin(t * 24 + i) })); });
    // the shave in the middle
    const cut = 0.25, ft = Math.max(0, t - cut);
    const P0 = { x: 470, y: 1240, s: 1.75, facing: 1, char: t > cut ? shaven(HIDER) : HIDER, pose: BP.handsOnHead, expr: 'shocked', look: [0, 0], t, front: true };
    drawBean(g, P0); const [hx, hy, hr] = beanHead(P0);
    if (t > cut) fallingBeard(g, hx + Math.min(ft, 0.4) * 160, hy + Math.min(0.5 * 2600 * ft * ft, 1240 - 60 - hy), hr / 44, Math.min(ft * 1.5, 0.5), HIDER.beardColor, HIDER.beardLen);
    const pp = { ...BP.stand, eF: [30, -170], hF: [lerp(30, 60, Math.sin(Math.min(t, 0.4) * 8) * 0.5 + 0.5), -210] };
    drawBean(g, { x: 680, y: 1240, s: 1.85, facing: -1, char: POLICE, pose: pp, expr: 'happy', t });
    razor(g, 680 - (pp.hF[0] + 20) * 1.85, 1240 + pp.hF[1] * 1.85, 0.9, Math.PI + 0.6, 1, 0);
  } });
});
// ---------------------------------------------------------------- treasury vault
function vault(g, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1e1a24', '#2e2834', '#1a1620']); g.fillRect(-600, -600, E.W + 1200, E.H + 1200);
  g.strokeStyle = alpha('#000', 0.35); g.lineWidth = 4; const r = rng(2);
  for (let y = -200; y < 1300; y += 80) for (let x = -400 + ((y / 80) % 2) * 60; x < E.W + 400; x += 120) { g.fillStyle = `rgba(${70 + r() * 20},${62 + r() * 20},${80 + r() * 20},1)`; rr(g, x + 4, y + 4, 112, 72, 10); g.fill(); g.stroke(); }
  g.fillStyle = '#3a3040'; g.fillRect(-600, 1200, E.W + 1200, 900);
  for (const x of [80, 1000]) { g.fillStyle = '#4a4050'; g.fillRect(x - 50, 200, 100, 1000); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(x - 50, 200, 100, 1000); }
  g.strokeStyle = '#4a4050'; g.lineWidth = 60; g.beginPath(); g.arc(540, 520, 460, Math.PI, 0); g.stroke(); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(540, 520, 490, Math.PI, 0); g.arc(540, 520, 430, 0, Math.PI, true); g.stroke();
  FX.godRays(g, 760, -100, { count: 5, spread: 0.5, len: 1500, color: '#ffe2a8', a: 0.08, t });
  g.fillStyle = radGrad(g, 540, 1150, 60, 700, [alpha('#ffcf8a', 0.35), alpha('#ffcf8a', 0)]); g.fillRect(-600, -600, E.W + 1200, E.H + 1200);
}
function tinyPile(g, x, y, s = 1) { kopeck(g, x - 26 * s, y, 18 * s); silverCoin(g, x + 12 * s, y - 4 * s, 20 * s); kopeck(g, x - 4 * s, y - 22 * s, 16 * s); }
// s20 "And the money? Tiny."
shot('s20', (g, t, info) => {
  const T0 = info.shot.start, money = 42.64 - T0, tiny = 43.28 - T0;
  const z = lerp(1.0, 1.08, ease.inOut(prog(t, 0, info.dur)));
  zoomAt(g, 540, 1050, z, (g) => {
    vault(g, t);
    const open = ease.out(prog(t, money - 0.2, money + 0.3));
    chest(g, 540, 1210, 560, open, { inside: (g, top) => {} });
    if (open > 0.3) { g.save(); g.translate(540, 1210 - 560 * 0.55 + 6); tinyPile(g, 0, 0, 0.6); g.restore(); glow(g, 540, 1210 - 300, 200, '#ffd88a', 0.25 * open); }
    // big empty echo: "?" over the chest on "money?"
  });
  const mk = popK(t, tiny, 0.35);
  if (mk > 0) { const mx = lerp(900, 560, ease.out(prog(t, tiny, tiny + 0.35))), my = lerp(300, 760, ease.out(prog(t, tiny, tiny + 0.35)));
    magnifier(g, mx, my, 210, -0.6, (g) => { g.fillStyle = '#1a0c06'; g.fillRect(-300, -300, 600, 600); tinyPile(g, 0, 30, 3.0); }); }
});
// s21 "A total flop."
shot('s21', (g, t, info) => {
  const T0 = info.shot.start, flop = 44.56 - T0;
  const u = ease.out(prog(t, 0, 0.4)), z = lerp(1.22, 1.15, u);
  zoomAt(g, 540, 1000, z, (g) => {
    vault(g, t);
    chest(g, 760, 1220, 380, 1, {}); g.save(); g.translate(760, 1220 - 380 * 0.55 + 6); tinyPile(g, 0, 0, 0.45); g.restore();
    const palm = ease.inOut(prog(t, flop - 0.35, flop));
    const pose = palm > 0.5 ? BP.facepalm : BP.stand;
    drawBean(g, { x: 360, y: 1230, s: 2.2, facing: 1, char: PETER, pose, expr: palm > 0.5 ? 'worried' : 'neutral', look: [1, 0.6], t, headTilt: lerp(0, 0.15, palm) });
  });
  // deflate: a little sad cloud
  const ck = popK(t, flop + 0.05, 0.35); if (ck > 0) popAt(g, 330, 420, ck, (g) => { g.fillStyle = '#8a8aa0'; for (const [dx, dy, r] of [[0, 0, 70], [-70, 20, 50], [70, 20, 55], [-30, -40, 50], [40, -36, 48]]) { g.beginPath(); g.arc(330 + dx, 420 + dy, r, 0, 7); g.fill(); }
    g.strokeStyle = '#8fd4ff'; g.lineWidth = 8; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const ph = (t * 2 + i / 4) % 1; g.beginPath(); g.moveTo(270 + i * 40, 470 + ph * 80); g.lineTo(264 + i * 40, 500 + ph * 80); g.stroke(); } });
  g.fillStyle = radGrad(g, 540, 900, 400, 1200, [alpha('#000', 0), alpha('#000', 0.45)]); g.fillRect(0, 0, E.W, E.H);
});
// ---------------------------------------------------------------- s22 "But the tax lasted until 1772,"
shot('s22', (g, t, info) => {
  const T0 = info.shot.start, y1772 = 46.74 - T0;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#2a2440', '#3a3058', '#2a2440']); g.fillRect(0, 0, E.W, E.H);
  g.save(); g.translate(540, 760); g.rotate(t * 0.2); g.fillStyle = alpha('#ffffff', 0.05); for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 1600, (i / 16) * Math.PI * 2, (i / 16 + 1 / 32) * Math.PI * 2); g.closePath(); g.fill(); } g.restore();
  // years tick from 1705 to 1772, slowing as they land on the word
  const p = ease.out(prog(t, 0.25, y1772)), yf = 1705 + p * 67, yr = Math.min(1772, Math.floor(yf)), frac = yf - Math.floor(yf);
  const k = popK(t, 0, 0.3), landed = t >= y1772;
  popAt(g, 540, 760, k, (g) => {
    calendar(g, 540, 470, 560, String(yr), 'YEAR', { flip: landed ? 0 : frac, next: landed ? null : String(Math.min(1772, yr + 1)), band: '#c0282e' });
  });
  // pages flying off
  if (!landed) for (let i = 0; i < 6; i++) { const ph = (t * 3 + i / 6) % 1; g.save(); g.translate(540 + ph * (300 + i * 60) * (i % 2 ? 1 : -1), 700 - ph * 500); g.rotate(ph * 3 * (i % 2 ? 1 : -1)); g.globalAlpha *= 1 - ph; g.fillStyle = '#ffffff'; g.fillRect(-60, -60, 120, 120); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(-60, -60, 120, 120); g.restore(); }
  if (landed) { const lk = prog(t, y1772, y1772 + 0.6); FX.rings(g, 540, 760, t, { count: 2, r0: 300, r1: 520, color: '#ffd23f', a: 0.5 * (1 - lk), w: 8 }); FX.sparkle(g, 830, 520, 50 * (1 - lk), '#fff6c0', 0.9); }
});
// ---------------------------------------------------------------- s23 "forty-seven years after Peter died."
shot('s23', (g, t, info) => {
  const T0 = info.shot.start, died = 50.24 - T0;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#3a2418', '#5a3a24', '#3a2216']); g.fillRect(0, 0, E.W, E.H);
  g.strokeStyle = alpha('#2a1408', 0.4); g.lineWidth = 3; for (let x = -20; x < E.W; x += 70) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, E.H); g.stroke(); }
  const z = lerp(1.0, 1.06, ease.inOut(prog(t, 0, info.dur)));
  zoomAt(g, 540, 640, z, (g) => {
    portraitFrame(g, 540, 600, 300, (g) => {
      g.fillStyle = linGrad(g, 0, -300, 0, 300, ['#4a5a3a', '#2a3a24']); g.fillRect(-300, -320, 600, 640);
      bigBean(g, 0, -40, 130, { char: PETER, pose: BP.stand, expr: 'smile', look: [0.2, 0], t, front: true });
    }, { ribbon: prog(t, died, died + 0.35) });
    // brass plate
    rr(g, 400, 960, 280, 70, 14); g.fillStyle = '#c8922e'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    outlinedText(g, 'PETER I', 540, 997, { size: 40, color: '#3a2010', sw: 0.01, shadow: false, stroke: '#c8922e' });
  });
  // timeline 1725 → 1772 (left: death, right: repeal)
  const x0 = 170, x1 = 910, y = 1150, fill = ease.inOut(prog(t, 0.15, died - 0.2));
  const tk = popK(t, 0.05, 0.3);
  popAt(g, 540, y, tk, (g) => {
    rr(g, x0, y - 16, x1 - x0, 32, 16); g.fillStyle = alpha('#000', 0.45); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    if (fill > 0.01) { rr(g, x0, y - 16, (x1 - x0) * fill, 32, 16); g.fillStyle = '#ffd23f'; g.fill(); }
    for (const [x, lbl, c] of [[x0, '1725', '#1b1a22'], [x1, '1772', '#c0282e']]) { g.beginPath(); g.arc(x, y, 30, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
      outlinedText(g, lbl, x, y - 70, { size: 52, color: '#ffffff', sw: 11 }); }
  });
  g.fillStyle = radGrad(g, 540, 700, 400, 1200, [alpha('#000', 0), alpha('#000', 0.45)]); g.fillRect(0, 0, E.W, E.H);
});
