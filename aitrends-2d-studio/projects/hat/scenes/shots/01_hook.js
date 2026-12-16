// s01–s05: the hook (crash push into the lining: the tiny red duty ticket; magnifier slams over it), the hanging threat
// (forger's desk, noose shadow, ink drop), the calendar to 1784, the brick-tax callback, and the hat getting TAXED.
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { bigBean, BP, blinkAt, INK } from '../lib/bean.js';
import { outlinedText, popK, popAt, card, focusLines, sunburst } from '../lib/ui.js';
import { calendar, magnifier } from '../lib/ui2.js';
import { parchment } from '../lib/wt.js';
import { hatInside, dutyTicket, topHat, taxedMark, dustBurst, crown } from '../lib/hat.js';
import { hatShop, shopCam } from '../sets/shop.js';
import { forgerDesk, withCam } from '../sets/attic.js';
import { SAM, SAM_BARE, TAXMAN } from '../cast.js';

// ---------------------------------------------------------------- shared hook composition (also the end of s32 -> loop)
export const HOOK = { cx: 540, headY: 470, R: 175, hatX: 540, hatY: 1040, rx: 215, ry: 84 };
export const TICKET = [HOOK.hatX, HOOK.hatY + 6];
export const HOLD = { head: [0, -210], sh: [0, -176], hip: [0, -100], eF: [46, -112], hF: [52, -86], eB: [-46, -112], hB: [-52, -86], kF: [8, -50], fF: [10, 0], kB: [-8, -50], fB: [-10, 0] };
// the background shop, softly out of focus
export function hookBack(g, t) {
  hatShop(g, shopCam({ x: 0.2, y: 2.3, z: -0.6, f: 1250, cy: E.H * 0.38 }), t, { counter: false });
  g.fillStyle = alpha('#1a0c08', 0.45); g.fillRect(0, 0, E.W, E.H);
  g.fillStyle = radGrad(g, HOOK.hatX, HOOK.hatY, 60, 900, [alpha('#ffcf8a', 0.22), alpha('#ffcf8a', 0)]); g.fillRect(0, 0, E.W, E.H);
}
// Sam holding his hat upside down at his chest, looking in. o: { expr, look, glowA, blink, bob }
export function hookSam(g, t, o = {}) {
  const { expr = 'surprised', look = [0, 0.7], glowA = 0.5, blink = false, bob = 0 } = o, H = HOOK;
  g.fillStyle = radGrad(g, H.cx, 1500, 50, 520, [alpha('#000', 0.3), alpha('#000', 0)]); g.fillRect(0, 1100, E.W, 800);
  bigBean(g, H.cx, H.headY + bob, H.R, { char: SAM_BARE, pose: HOLD, expr, look, blink, t, headTilt: 0.06 });
  // hat crown hanging below the opening (we look down into it)
  const y = H.hatY + bob * 0.6;
  g.fillStyle = linGrad(g, H.hatX - H.rx, 0, H.hatX + H.rx, 0, ['#2e2836', '#1e1a24', '#141018']);
  g.beginPath(); g.moveTo(H.hatX - H.rx * 0.98, y); g.lineTo(H.hatX - H.rx * 0.86, y + 270); g.quadraticCurveTo(H.hatX, y + 300, H.hatX + H.rx * 0.86, y + 270); g.lineTo(H.hatX + H.rx * 0.98, y); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
  g.fillStyle = '#8a2a3a'; g.beginPath(); g.moveTo(H.hatX - H.rx * 0.95, y + 40); g.lineTo(H.hatX + H.rx * 0.95, y + 40); g.lineTo(H.hatX + H.rx * 0.94, y + 78); g.lineTo(H.hatX - H.rx * 0.94, y + 78); g.closePath(); g.fill(); g.stroke();
  hatInside(g, H.hatX, y, H.rx, H.ry, { ticketGlow: glowA, ticketW: H.rx * 0.6 });
  // hands gripping the brim
  for (const sx of [-1, 1]) { g.fillStyle = INK; g.beginPath(); g.ellipse(H.hatX + sx * H.rx * 1.36, y + 8, 26, 20, sx * 0.3, 0, 7); g.fill(); }
}
// zoom the whole composition z around the ticket, sliding the ticket toward (tx, ty)
export function hookZoom(g, z, u, fn, tx = E.W / 2, ty = 940) {
  const fx = lerp(TICKET[0], tx, u), fy = lerp(TICKET[1], ty, u);
  g.save(); g.translate(fx, fy); g.scale(z, z); g.translate(-TICKET[0], -TICKET[1]); fn(g); g.restore();
}

registerShot('s01', { draw(g, t, info) {
  // crash push from frame 0: linear start + cubic acceleration, slam at 0.5 s
  const u = prog(t, 0, 0.5), fly = 0.35 * u + 0.65 * u * u * u;
  const z = lerp(1.1, 4.6, fly) * (1 + 0.1 * ease.inOut(prog(t, 0.55, info.dur)));
  const [sx, sy] = shake(t, 26 * (1 - prog(t, 0.5, 0.85)) * (t > 0.5 ? 1 : 0), 24, 4);
  const [mx, my] = shake(t, 18 * (1 - prog(t, 0.9, 1.15)) * (t > 0.9 ? 1 : 0), 30, 8);
  g.save(); g.translate(sx + mx, sy + my);
  hookZoom(g, z, ease.out(u), (g) => { hookBack(g, t); hookSam(g, t, { glowA: 0.4 + 0.5 * ease.out(prog(t, 0.45, 0.7)) + 0.12 * Math.sin(t * 7), blink: blinkAt(t, 2.6) }); });
  if (t < 0.55) FX.speedLines(g, t, { cx: E.W / 2, cy: 940, count: 80, color: '#fff2d8', a: 0.4 * ease.in(prog(t, 0, 0.45)), inner: 260 });
  focusLines(g, E.W / 2, 940, 0.55 * (1 - ease.in(prog(t, 0.5, 1.0))) * (t > 0.5 ? 1 : 0), 7, 470);
  // magnifier slams over the ticket on "stamp"
  const mk = prog(t, 0.78, 0.98);
  if (mk > 0) { const land = ease.out(mk), mxp = lerp(1350, 560, land) + Math.sin(t * 1.3) * 10 * prog(t, 1, 2), myp = lerp(300, 930, land) + Math.cos(t * 1.1) * 8 * prog(t, 1, 2), sc = lerp(1.4, 1, land);
    g.save(); g.translate(mxp, myp); g.scale(sc, sc);
    magnifier(g, 0, 0, 255, 0.75, (g) => { g.fillStyle = '#efe2c4'; g.fillRect(-300, -300, 600, 600); dutyTicket(g, 0, 0, 470, -0.12, { glowA: 0.6 + 0.2 * Math.sin(t * 6) }); });
    g.restore(); }
  g.restore();
  // dark vignette
  g.fillStyle = radGrad(g, E.W / 2, 940, 300, 1250, [alpha('#000', 0), alpha('#000', 0.55)]); g.fillRect(0, 0, E.W, E.H);
} });

// ---------------------------------------------------------------- s02 "and Britain could hang you for it."
registerShot('s02', { draw(g, t, info) {
  const hang = 3.68 - info.shot.start;
  const sway = Math.sin((t - hang) * 3.2) * 0.35 * Math.exp(-Math.max(0, t - hang) * 0.6);
  const nooseA = ease.out(prog(t, hang - 0.25, hang + 0.15));
  const nx = lerp(-260, 560, ease.out(prog(t, hang - 0.35, hang + 0.45)));
  withCam(g, { z: lerp(1.12, 1.24, ease.inOut(prog(t, 0, info.dur))), x: lerp(0, -30, prog(t, 0, info.dur)), y: lerp(0, -40, prog(t, 0, info.dur)), rot: lerp(0.02, -0.01, prog(t, 0, info.dur)) }, (g) => {
    forgerDesk(g, t, { copy: 0.55 + 0.15 * prog(t, 0, hang), quillAt: [860, 930], quillShake: t < hang ? 2 : 0, inkDrop: prog(t, hang + 0.45, hang + 1.05), cold: lerp(0.35, 0.8, ease.out(prog(t, hang - 0.2, hang + 0.3))),
      noose: { x: nx, y: 330, s: 1.8, a: 0.8 * nooseA, sway } });
  });
  // cold flash on "hang"
  const fl = prog(t, hang, hang + 0.35); if (fl > 0 && fl < 1) { g.fillStyle = alpha('#c8d8ff', 0.25 * (1 - fl)); g.fillRect(0, 0, E.W, E.H); }
} });

// ---------------------------------------------------------------- s03 "In 1784," calendar flip
export function yearBadge(g, year, k = 1, x = 170, y = 170) {
  if (k <= 0) return; popAt(g, x, y, k, (g) => { card(g, x - 125, y - 52, 250, 104, { r: 52, fill: '#e8343a', lw: 7 }); outlinedText(g, year, x, y + 3, { size: 62, color: '#ffffff', sw: 10, shadow: false }); });
}
registerShot('s03', { draw(g, t, info) {
  parchment(g, t);
  g.save(); g.globalAlpha = 0.18; sunburst(g, t, '#f3e3c0', '#e0c490', E.W / 2, 860, 20); g.restore();
  const z = lerp(1.18, 1.0, ease.out(prog(t, 0, 0.45))) * (1 + 0.05 * prog(t, 0.45, info.dur)), r = lerp(-0.08, 0, ease.out(prog(t, 0, 0.45)));
  g.save(); g.translate(E.W / 2, 860); g.rotate(r); g.scale(z, z); g.translate(-E.W / 2, -860);
  calendar(g, E.W / 2, 520, 640, '2026', 'YEAR', { flip: ease.inOut(prog(t, 0.12, 0.5)), next: '1784' });
  const k = popK(t, 0.5, 0.3); popAt(g, E.W / 2, 1300 + 20, k, (g) => { outlinedText(g, 'GEORGIAN BRITAIN', E.W / 2, 1320, { size: 60, color: '#8a5a2a', sw: 0.01, shadow: false, stroke: '#f3e3c0' }); });
  g.restore();
  // sepia wash flash on the flip
  const s = prog(t, 0.3, 0.7); if (s > 0 && s < 1) { g.fillStyle = alpha('#c89a5a', 0.3 * Math.sin(s * Math.PI)); g.fillRect(0, 0, E.W, E.H); }
} });

// ---------------------------------------------------------------- s04 / s05 brick, then the hat on the brick gets TAXED
function bigBrick(g, x, y, w, o = {}) {   // (x, y) = centre of the bottom edge
  const h = w * 0.34, d = w * 0.22, top = y - h;
  g.fillStyle = alpha('#000', 0.3); g.beginPath(); g.ellipse(x + 20, y + 10, w * 0.62, 34, 0, 0, 7); g.fill();
  g.fillStyle = '#c4644a'; g.beginPath(); g.moveTo(x - w / 2, top); g.lineTo(x - w / 2 + d, top - d * 0.6); g.lineTo(x + w / 2 + d, top - d * 0.6); g.lineTo(x + w / 2, top); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.stroke();
  g.fillStyle = '#8a3a26'; g.beginPath(); g.moveTo(x + w / 2, top); g.lineTo(x + w / 2 + d, top - d * 0.6); g.lineTo(x + w / 2 + d, y - d * 0.6); g.lineTo(x + w / 2, y); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = linGrad(g, 0, top, 0, y, ['#b8563c', '#9c4630']); rr(g, x - w / 2, top, w, h, 6); g.fill(); g.stroke();
  // frog (indent) + speckles
  g.fillStyle = '#9a4430'; g.beginPath(); g.moveTo(x - w * 0.22 + d * 0.5, top - d * 0.3); g.lineTo(x + w * 0.22 + d * 0.5, top - d * 0.3); g.lineTo(x + w * 0.18 + d * 0.5, top - d * 0.18); g.lineTo(x - w * 0.18 + d * 0.5, top - d * 0.18); g.closePath(); g.fill();
  const r = rng(4); g.fillStyle = alpha('#5a1e10', 0.35); for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(x - w / 2 + 20 + r() * (w - 40), top + 16 + r() * (h - 32), 3 + r() * 5, 0, 7); g.fill(); }
  g.fillStyle = alpha('#ffffff', 0.12); g.fillRect(x - w / 2 + 10, top + 10, w - 20, 12);
}
function swingTag(g, x, y, text, k, t, t0, col = '#d8302a') {
  if (k <= 0) return; const sw = Math.sin((t - t0) * 7) * 0.5 * Math.exp(-(t - t0) * 2.4);
  g.save(); g.translate(x, y); g.rotate(sw); g.scale(ease.outBack(clamp(k)), ease.outBack(clamp(k)));
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 70); g.stroke();
  g.translate(0, 70); const w = 330, h = 120; g.fillStyle = '#fbf3de'; g.beginPath(); g.moveTo(-w / 2 + 26, 0); g.lineTo(w / 2 - 26, 0); g.lineTo(w / 2, 26); g.lineTo(w / 2, h); g.lineTo(-w / 2, h); g.lineTo(-w / 2, 26); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(0, 22, 9, 0, 7); g.fill();
  outlinedText(g, text, 0, h * 0.62, { size: 62, color: col, sw: 0.01, shadow: false, stroke: '#fbf3de' });
  g.restore();
}
function brickStage(g, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#ffe7b8', '#f6b97a']); g.fillRect(0, 0, E.W, E.H);
  g.save(); g.globalAlpha = 0.35; sunburst(g, t, '#ffe0a0', '#f8c888', E.W / 2, 900, 20); g.restore();
  g.fillStyle = '#d89a62'; g.fillRect(0, 1180, E.W, E.H); g.fillStyle = alpha('#ffffff', 0.25); g.fillRect(0, 1180, E.W, 8);
}
registerShot('s04', { draw(g, t, info) {
  const land = 0.42, z = 1 + 0.06 * ease.inOut(prog(t, land, info.dur));
  const [sx, sy] = shake(t, 22 * (1 - prog(t, land, land + 0.35)) * (t > land ? 1 : 0), 30, 2);
  g.save(); g.translate(E.W / 2 + sx, 1000 + sy); g.scale(z, z); g.translate(-E.W / 2, -1000);
  brickStage(g, t);
  const fall = ease.in(prog(t, 0, land)), by = lerp(-300, 1180, fall), sq = t > land ? 1 + 0.12 * Math.sin((t - land) * 22) * Math.exp(-(t - land) * 7) : 1;
  g.save(); g.translate(E.W / 2, by); g.scale(1 + (sq - 1), 1 / sq); bigBrick(g, 0, 0, 640); g.restore();
  dustBurst(g, E.W / 2, 1180, prog(t, land, land + 0.7), 1.6, '#f0d8b0');
  swingTag(g, E.W / 2 + 280, 1180 - 250, 'TAXED', popK(t, 0.8, 0.3), t, 0.8);
  g.restore();
  yearBadge(g, '1784', 1);
} });
registerShot('s05', { draw(g, t, info) {
  const land = 0.5, stampT = 10.36 - info.shot.start - 0.06;
  const z = lerp(1.0, 1.14, ease.inOut(prog(t, 0, info.dur)));
  const [sx, sy] = shake(t, 18 * (1 - prog(t, stampT, stampT + 0.3)) * (t > stampT ? 1 : 0), 30, 5);
  g.save(); g.translate(E.W / 2 + sx, 1000 + sy); g.scale(z, z); g.translate(-E.W / 2, -1000 - 60 * prog(t, 0, info.dur));
  brickStage(g, t);
  bigBrick(g, E.W / 2, 1180, 640);
  swingTag(g, E.W / 2 + 280, 930, 'TAXED', 1, t + 3, 0);
  // the hat drops onto the brick
  const fall = ease.in(prog(t, 0.1, land)), hy = lerp(-200, 1180 - 218 - 8, fall), sq = t > land ? 1 + 0.18 * Math.sin((t - land) * 20) * Math.exp(-(t - land) * 6) : 1;
  g.save(); g.translate(E.W / 2 - 40, hy); g.scale(sq, 1 / sq); topHat(g, 0, 0, 2.2, {}); g.restore();
  // the Taxman leans in from the right and thumps the stamp on the hat
  const inK = ease.out(prog(t, 0.75, 1.15));
  const reach = prog(t, stampT - 0.3, stampT), hit = t > stampT;
  bigBean(g, lerp(1350, 900, inK), 560, 170, { char: TAXMAN, facing: -1, front: false, expr: hit ? 'smirk' : 'determined', look: [-0.6, 0.4], t, blink: blinkAt(t, 2.1),
    pose: { ...BP.stand, eF: [40, -150], hF: [lerp(60, 110, ease.inOut(reach)), lerp(-190, -120, ease.in(reach))], eB: [-30, -120], hB: [-20, -90] } });
  taxedMark(g, E.W / 2 - 40, 1180 - 218 - 150, 1.6, prog(t, stampT, stampT + 0.16), -0.18);
  g.restore();
  yearBadge(g, '1784', 1);
} });
