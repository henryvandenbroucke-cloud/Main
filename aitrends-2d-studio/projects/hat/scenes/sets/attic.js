// sets/attic.js — the forger's attic: cold navy, one candle, moonlit round window, sloped beams.
// Two views in screen space: forgerDesk() = top-down close-up of the desk; attic() = the room with the hooded forger at work.
// cam = { x, y, z (zoom), rot } applied around the frame centre by the caller via withCam().
import { E, clamp, lerp, ease, alpha, shade, mix, rr, linGrad, radGrad, glow, rng, FONTS } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { INK } from '../lib/bean.js';
import { dutyTicket, quill, nooseShadow, crown } from '../lib/hat.js';
import { candle } from '../lib/ui2.js';

export function withCam(g, cam, fn) {
  const { x = 0, y = 0, z = 1, rot = 0, cx = E.W / 2, cy = E.H / 2 } = cam;
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(z, z); g.translate(-cx + x, -cy + y); fn(g); g.restore();
}

// desk close-up seen from above: wood grain, papers, the real ticket (left) and the copy being drawn (right)
// o: { copy (0..1 how much of the copy is drawn), quillAt [x,y], quillShake, candleLit (0..1), noose {a, sway}, inkDrop (0..1), cold (0..1) }
export function forgerDesk(g, t, o = {}) {
  const { copy = 0.6, candleLit = 1, cold = 0.4 } = o;
  g.fillStyle = '#2a1a14'; g.fillRect(-200, -200, E.W + 400, E.H + 400);
  // planks
  for (let i = -2; i < 9; i++) { const x = i * 170; g.fillStyle = i % 2 ? '#3a2418' : '#432a1c'; g.fillRect(x, -200, 168, E.H + 400);
    g.strokeStyle = alpha('#1a0c06', 0.5); g.lineWidth = 3; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x + 20 + k * 25, -200); g.bezierCurveTo(x + 40 + k * 25, 600, x + k * 25, 1200, x + 30 + k * 25, E.H + 200); g.stroke(); } }
  // paper sheets
  const sheet = (x, y, w, h, r) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = alpha('#000', 0.35); g.fillRect(-w / 2 + 10, -h / 2 + 14, w, h); g.fillStyle = '#efe2c4'; g.fillRect(-w / 2, -h / 2, w, h); g.strokeStyle = alpha('#8a6a3a', 0.3); g.lineWidth = 3; for (let yy = -h / 2 + 60; yy < h / 2 - 30; yy += 46) { g.beginPath(); g.moveTo(-w / 2 + 40, yy); g.lineTo(w / 2 - 40, yy); g.stroke(); } g.restore(); };
  sheet(330, 760, 560, 720, -0.12); sheet(700, 1040, 640, 820, 0.06);
  // the real ticket (left) + the copy (right, drawn line by line)
  dutyTicket(g, 300, 760, 330, -0.1);
  g.save(); g.translate(720, 1000); g.rotate(0.05);
  g.beginPath(); g.rect(-260, -200, 520 * clamp(copy * 1.1), 420); g.clip();
  dutyTicket(g, 0, 0, 420, 0, { fake: true });
  g.restore();
  // inkwell
  g.fillStyle = '#141018'; g.beginPath(); g.arc(880, 560, 80, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fillStyle = '#05040a'; g.beginPath(); g.arc(880, 560, 50, 0, 7); g.fill(); g.fillStyle = alpha('#ffffff', 0.15); g.beginPath(); g.arc(860, 535, 14, 0, 7); g.fill();
  // ink drop falling from the nib + splat
  const q = o.quillAt || [860, 940];
  if (o.inkDrop > 0) { const u = clamp(o.inkDrop); if (u < 0.7) { const yy = q[1] + ease.in(u / 0.7) * 120; g.fillStyle = '#0a0812'; g.beginPath(); g.ellipse(q[0], yy, 9, 14, 0, 0, 7); g.fill(); }
    else { const s = ease.out((u - 0.7) / 0.3); g.fillStyle = '#0a0812'; g.beginPath(); g.ellipse(q[0], q[1] + 125, 30 * s, 18 * s, 0, 0, 7); g.fill(); for (let i = 0; i < 6; i++) { const a = i * 1.1; g.beginPath(); g.arc(q[0] + Math.cos(a) * 44 * s, q[1] + 125 + Math.sin(a) * 26 * s, 6 * s, 0, 7); g.fill(); } } }
  // quill in the forger's hand (sleeve from the top right)
  const sh = o.quillShake ? [Math.sin(t * 61) * o.quillShake, Math.cos(t * 47) * o.quillShake] : [0, 0];
  g.save(); g.translate(sh[0], sh[1]);
  g.strokeStyle = INK; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.moveTo(E.W + 120, 640); g.quadraticCurveTo(1000, 800, q[0] + 60, q[1] - 40); g.stroke();
  g.fillStyle = '#3a3448'; g.beginPath(); g.moveTo(E.W + 200, 520); g.quadraticCurveTo(1040, 640, 980, 800); g.lineTo(E.W + 200, 900); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  quill(g, q[0], q[1], 1.1, 0.5);
  g.fillStyle = INK; g.beginPath(); g.arc(q[0] + 50, q[1] - 40, 24, 0, 7); g.fill();
  g.restore();
  // candle (left edge) + light
  candle(g, 110, 1500, 150, candleLit, t, 3);
  if (candleLit > 0) { g.fillStyle = radGrad(g, 140, 1300, 80, 1300, [alpha('#ffb860', 0.28 * candleLit), alpha('#ffb860', 0)]); g.fillRect(0, 0, E.W, E.H); }
  // noose shadow sweeping across
  if (o.noose) nooseShadow(g, o.noose.x ?? 560, o.noose.y ?? 420, o.noose.s ?? 1.6, o.noose.a, o.noose.sway);
  // cold grade + vignette + darkness when the candle dies
  g.fillStyle = alpha('#0a1440', cold * 0.45); g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = radGrad(g, E.W * 0.45, E.H * 0.5, E.H * 0.2, E.H * 0.8, [alpha('#000', 0), alpha('#000', 0.65)]); g.fillRect(0, 0, E.W, E.H);
  if (candleLit < 1) { g.fillStyle = alpha('#02020a', (1 - candleLit) * 0.75); g.fillRect(0, 0, E.W, E.H); }
}

// the attic room: forger at a small desk under a round moonlit window. o: { forger(g, x, y, s), candleLit, noose }
export function attic(g, t, o = {}) {
  const { candleLit = 1 } = o;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0c1028', '#161a3a', '#1e1a30']); g.fillRect(-200, -200, E.W + 400, E.H + 400);
  // sloped roof beams
  g.fillStyle = '#0a0c1e'; g.beginPath(); g.moveTo(-200, 700); g.lineTo(E.W / 2, -150); g.lineTo(E.W + 200, 700); g.lineTo(E.W + 200, -300); g.lineTo(-200, -300); g.closePath(); g.fill();
  g.strokeStyle = '#2a2034'; g.lineWidth = 46; g.beginPath(); g.moveTo(-200, 720); g.lineTo(E.W / 2, -130); g.lineTo(E.W + 200, 720); g.stroke();
  g.lineWidth = 30; for (const x of [140, 940]) { g.beginPath(); g.moveTo(x, x < 500 ? 470 : 470); g.lineTo(x, E.H + 100); g.stroke(); }
  // round window + moon + rain
  const wx = E.W / 2, wy = 520, wr = 170;
  g.fillStyle = '#26304e'; g.beginPath(); g.arc(wx, wy, wr + 30, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(wx, wy, wr, 0, 7); g.clip(); g.fillStyle = linGrad(g, 0, wy - wr, 0, wy + wr, ['#1a2a5a', '#3a4a8a']); g.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
  FX.moon(g, wx + 60, wy - 50, 46, '#eef2ff'); FX.rain(g, t, { area: [wx - wr - 20, wy - wr - 20, wr * 2 + 40, wr * 2 + 40], count: 50, len: 26, a: 0.4, speed: 1100 }); g.restore();
  g.strokeStyle = '#3a3048'; g.lineWidth = 14; g.beginPath(); g.arc(wx, wy, wr, 0, 7); g.moveTo(wx - wr, wy); g.lineTo(wx + wr, wy); g.moveTo(wx, wy - wr); g.lineTo(wx, wy + wr); g.stroke();
  // moonbeam
  g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, wx, wy, wx - 100, 1500, [alpha('#8aa0ff', 0.14), alpha('#8aa0ff', 0)]); g.beginPath(); g.moveTo(wx - 120, wy + 60); g.lineTo(wx + 120, wy - 60); g.lineTo(wx + 140, 1500); g.lineTo(wx - 420, 1500); g.closePath(); g.fill(); g.restore();
  // floor
  g.fillStyle = '#1a1420'; g.fillRect(-200, 1380, E.W + 400, E.H);
  // forger (behind the desk)
  if (o.forger) o.forger(g);
  // desk
  g.fillStyle = '#3a2418'; rr(g, 120, 1240, 840, 70, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#2a1a10'; g.fillRect(170, 1310, 40, 280); g.fillRect(870, 1310, 40, 280);
  g.fillStyle = '#efe2c4'; g.save(); g.translate(560, 1236); g.scale(1, 0.32); g.fillRect(-150, -120, 300, 220); g.restore();
  dutyTicket(g, 600, 1228, 120, 0.05);
  candle(g, 260, 1240, 90, candleLit, t, 5);
  if (candleLit > 0) glow(g, 260, 1110, 520, '#ffb860', 0.35 * candleLit);
  if (o.noose) nooseShadow(g, o.noose.x ?? 760, o.noose.y ?? 300, o.noose.s ?? 1.2, o.noose.a, o.noose.sway);
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.55, E.H * 0.25, E.H * 0.8, [alpha('#000', 0), alpha('#000', 0.6)]); g.fillRect(0, 0, E.W, E.H);
  if (candleLit < 1) { g.fillStyle = alpha('#02020a', (1 - candleLit) * 0.7); g.fillRect(0, 0, E.W, E.H); }
}
