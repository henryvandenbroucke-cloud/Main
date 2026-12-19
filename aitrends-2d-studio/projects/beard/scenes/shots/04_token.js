// s14–s16: the token macro (copper shine, the beard emblem, ДЕНГИ ВЗЯТЫ underlined), the turn to edge-on, and the
// edge lettering БОРОДА ЛИШНЯЯ ТЯГОТА crawling past while the merchant reads it, offended.
import { E, ease, prog, lerp, clamp, shake, alpha, rr, glow, linGrad, radGrad, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { bigBean, BP, blinkAt, INK } from '../lib/bean.js';
import { popK, focusLines } from '../lib/ui.js';
import { shot, token, tokenEdge } from '../lib/beard.js';
import { zoomAt } from '../sets/moscow.js';
import { MERCHANT } from '../cast.js';

// dark red velvet with a warm spotlight
export function velvet(g, t, cx = 540, cy = 780) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#2a0e14', '#4a1620', '#2a0c12']); g.fillRect(-600, -600, E.W + 1200, E.H + 1200);
  g.strokeStyle = alpha('#000', 0.18); g.lineWidth = 30; for (let x = -600; x < E.W + 600; x += 120) { g.beginPath(); g.moveTo(x, -600); g.quadraticCurveTo(x + 40, E.H / 2, x - 20, E.H + 600); g.stroke(); }
  g.fillStyle = radGrad(g, cx, cy, 60, 900, [alpha('#ffcf8a', 0.42), alpha('#ffcf8a', 0.1), alpha('#ffcf8a', 0)]); g.fillRect(-600, -600, E.W + 1200, E.H + 1200);
  FX.dust(g, t, { count: 50, color: '#ffd8a0' });
}
const CX = 540, CY = 780, R = 330;
// ---------------------------------------------------------------- s14 "a copper beard token, stamped "money taken.""
shot('s14', (g, t, info) => {
  const T0 = info.shot.start, copper = 28.34 - T0, beard = 28.72 - T0, stamped = 29.48 - T0, money = 29.96 - T0;
  // push toward the letters on "stamped"
  const push = ease.inOut(prog(t, stamped - 0.2, money + 0.3));
  const z = lerp(1.0, 1.06, prog(t, 0, stamped)) + push * 0.55, fy = lerp(CY, CY - R * 0.5, push);
  const [sx, sy] = shake(t, 12 * prog(t, stamped, stamped + 0.05) * (1 - prog(t, stamped + 0.05, stamped + 0.35)), 30, 2);
  g.save(); g.translate(sx, sy);
  zoomAt(g, CX, fy, z, (g) => {
    velvet(g, t);
    glow(g, CX, CY, R * 1.8, '#ffb870', 0.35);
    token(g, CX, CY, R, { face: 'beard', rot: Math.sin(t * 1.3) * 0.04, shine: prog(t, copper - 0.1, copper + 0.9), underline: ease.out(prog(t, money, money + 0.55)) });
    // ring on the beard emblem on "beard"
    const bk = popK(t, beard, 0.3), fade = 1 - prog(t, beard + 0.7, beard + 1.1);
    if (bk > 0 && fade > 0) { g.save(); g.globalAlpha *= fade; g.strokeStyle = '#ffd23f'; g.lineWidth = 12; g.beginPath(); g.ellipse(CX, CY + R * 0.4, R * 0.5 * bk, R * 0.46 * bk, 0, 0, 7); g.stroke(); g.restore(); }
    // stamp flash on "stamped"
    const fl = prog(t, stamped, stamped + 0.35); if (fl > 0 && fl < 1) { g.save(); g.globalCompositeOperation = 'lighter'; glow(g, CX, CY - R * 0.5, R * 1.2, '#fff3d0', 0.6 * (1 - fl)); g.restore(); }
  }, CX, fy);
  g.restore();
  g.fillStyle = radGrad(g, CX, CY, 400, 1200, [alpha('#000', 0), alpha('#000', 0.5)]); g.fillRect(0, 0, E.W, E.H);
});
// ---------------------------------------------------------------- s15 "One version even had a message on the edge:"
shot('s15', (g, t, info) => {
  const T0 = info.shot.start, edge = 33.72 - T0;
  const turn = ease.inOut(prog(t, 0.25, edge));
  const z = lerp(1.0, 1.25, ease.inOut(prog(t, 0, info.dur)));
  zoomAt(g, CX, CY, z, (g) => {
    velvet(g, t);
    glow(g, CX, CY, R * 1.6, '#ffb870', 0.3);
    // the "other version": the token turns to show its year side, then edge-on
    token(g, CX, CY, R, { face: 'beard', spin: turn * (Math.PI / 2 - 0.04), shine: prog(t, 0, 0.8) });
    // glint along the edge on "edge"
    const gk = prog(t, edge, edge + 0.5); if (gk > 0 && gk < 1) { const y = lerp(CY - R, CY + R, gk); FX.sparkle(g, CX, y, 70, '#ffffff', Math.sin(gk * Math.PI)); }
  });
  g.fillStyle = radGrad(g, CX, CY, 400, 1200, [alpha('#000', 0), alpha('#000', 0.5)]); g.fillRect(0, 0, E.W, E.H);
});
// ---------------------------------------------------------------- s16 ""The beard is an unnecessary burden.""
// The edge, now lying flat across the frame, scrolls its lettering; the merchant reads it from below, offended.
shot('s16', (g, t, info) => {
  const T0 = info.shot.start, burden = 35.88 - T0, unnec = 35.32 - T0;
  velvet(g, t, 540, 560);
  const z = lerp(1.08, 1.0, ease.out(prog(t, 0, 0.5)));
  zoomAt(g, 540, 560, z, (g) => { tokenEdge(g, 540, 560, 1500, 190, t * 260 + 300); });
  // merchant reading it
  const angry = t > unnec;
  bigBean(g, 540, 1010, 150, { char: MERCHANT, pose: angry ? BP.hipsHands : BP.stand, expr: t > burden ? 'determined' : angry ? 'shocked' : 'surprised', look: [0, -1], t, blink: blinkAt(t, 2.6, 0.8), headTilt: angry ? Math.sin(t * 30) * 0.03 * (1 - prog(t, unnec, unnec + 0.5)) : 0 });
  // steam puffs from the hat on "burden"
  const sk = prog(t, burden, info.dur); if (sk > 0) for (let i = 0; i < 6; i++) { const ph = (sk * 1.6 + i / 6) % 1, sd = i % 2 ? 1 : -1; g.fillStyle = alpha('#ffffff', 0.7 * (1 - ph)); g.beginPath(); g.arc(540 + sd * (150 + ph * 120), 820 - ph * 160, 26 + ph * 30, 0, 7); g.fill(); }
  g.fillStyle = radGrad(g, 540, 700, 400, 1200, [alpha('#000', 0), alpha('#000', 0.45)]); g.fillRect(0, 0, E.W, E.H);
});
