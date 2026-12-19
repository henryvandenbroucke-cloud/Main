// sets/hall.js — the welcome-home party, evening: a warm palace reception hall (painted vaulted back wall with gold
// ornament, tall arched windows onto a snowy blue night, candle chandeliers, wall sconces), a red carpet runner on a
// chequered floor, a banquet table with goblets. Flat parallax layers (same cam/layer() as moscow.js). Feet on HY.
import { E, clamp, lerp, ease, alpha, shade, rr, linGrad, radGrad, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { INK } from '../lib/bean.js';
import { layer } from './moscow.js';

export const HY = 1260;
function chandelier(g, x, y, s, t) {
  g.strokeStyle = '#8a6a2a'; g.lineWidth = 4 * s; g.beginPath(); g.moveTo(x, y - 400); g.lineTo(x, y); g.stroke();
  g.strokeStyle = '#e8c062'; g.lineWidth = 8 * s; g.beginPath(); g.ellipse(x, y, 130 * s, 30 * s, 0, 0, 7); g.stroke(); g.strokeStyle = INK; g.lineWidth = 2.5 * s; g.stroke();
  g.fillStyle = '#e8c062'; g.beginPath(); g.arc(x, y + 12 * s, 22 * s, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2, cx = x + Math.cos(a) * 130 * s, cy = y + Math.sin(a) * 30 * s;
    g.fillStyle = '#f4efe2'; g.fillRect(cx - 5 * s, cy - 34 * s, 10 * s, 34 * s);
    const fl = 1 + 0.12 * Math.sin(t * 13 + i * 2.1); g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(cx, cy - 44 * s, 6 * s, 12 * s * fl, 0, 0, 7); g.fill();
    glow(g, cx, cy - 44 * s, 60 * s, '#ffb850', 0.5); }
  glow(g, x, y - 30 * s, 330 * s, '#ffb850', 0.22);
}
function archWindow(g, x, y, w, h) {
  g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y); g.closePath();
  g.fillStyle = linGrad(g, 0, y - h, 0, y, ['#1e2a5a', '#34508a', '#6a7ab0']); g.fill();
  g.save(); g.clip(); FX.stars(g, 0, { seed: Math.round(x), count: 18, area: [x - w / 2, y - h, w, h * 0.6] }); g.fillStyle = '#e8eef8'; g.beginPath(); g.ellipse(x, y + 10, w * 0.8, 40, 0, 0, 7); g.fill(); g.restore();
  g.strokeStyle = '#f4efe2'; g.lineWidth = 16; g.stroke(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  g.strokeStyle = '#f4efe2'; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x, y); g.moveTo(x - w / 2, y - h * 0.45); g.lineTo(x + w / 2, y - h * 0.45); g.stroke();
}
export function hall(g, cam, t, o = {}) {
  // back wall
  layer(g, cam, 0.35, (g) => {
    g.fillStyle = linGrad(g, 0, 0, 0, HY, ['#6a2a2a', '#9a3e32', '#b85a3e']); g.fillRect(-800, -600, E.W + 1600, HY + 700);
    // painted vaults
    for (let i = -3; i < 6; i++) { const x = i * 360 + 180; g.strokeStyle = '#e8c062'; g.lineWidth = 10; g.beginPath(); g.arc(x, 420, 180, Math.PI, 0); g.stroke(); g.strokeStyle = alpha(INK, 0.5); g.lineWidth = 3; g.stroke();
      g.fillStyle = alpha('#2e6a4a', 0.55); g.beginPath(); g.arc(x, 420, 165, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = '#e8c062'; for (let k = 0; k < 5; k++) { const a = Math.PI + (k + 0.5) * Math.PI / 5; g.beginPath(); g.arc(x + Math.cos(a) * 110, 420 + Math.sin(a) * 110, 12, 0, 7); g.fill(); } }
    // windows
    for (const x of [-180, 180, 900, 1260]) archWindow(g, x, 1040, 190, 470);
    // gold frieze + wainscot
    g.fillStyle = '#e8c062'; g.fillRect(-800, 470, E.W + 1600, 18); g.fillStyle = '#5a2020'; g.fillRect(-800, 1060, E.W + 1600, HY - 1060 + 10);
    g.strokeStyle = '#e8c062'; g.lineWidth = 5; for (let x = -760; x < E.W + 800; x += 150) g.strokeRect(x, 1085, 120, HY - 1110);
    // big double-eagle crest in the middle
    const cx = 540, cy = 760; g.fillStyle = '#e8c062'; g.beginPath(); g.moveTo(cx, cy + 90); for (const sx of [-1, 1]) { g.lineTo(cx + sx * 130, cy - 50); g.lineTo(cx + sx * 70, cy + 10); g.lineTo(cx + sx * 40, cy - 70); g.lineTo(cx, cy + 90); } g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    glow(g, cx, cy, 220, '#ffd88a', 0.25);
    // sconces
    for (const x of [360, 720]) { g.fillStyle = '#e8c062'; g.fillRect(x - 6, 880, 12, 60); const fl = 1 + 0.1 * Math.sin(t * 11 + x); g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(x, 862, 9, 18 * fl, 0, 0, 7); g.fill(); glow(g, x, 862, 120, '#ffb850', 0.45); }
  });
  // floor: chequer + red runner
  layer(g, cam, 0.7, (g) => {
    g.fillStyle = '#d8c09a'; g.fillRect(-900, HY - 70, E.W + 1800, 1200);
    for (let r2 = 0; r2 < 12; r2++) for (let c = -10; c < 22; c++) if ((r2 + c) % 2) { const y0 = HY - 70 + r2 * r2 * 9 + r2 * 20, y1 = HY - 70 + (r2 + 1) * (r2 + 1) * 9 + (r2 + 1) * 20, sp0 = 1 + r2 * 0.25, sp1 = 1 + (r2 + 1) * 0.25;
      g.fillStyle = '#8a6a4a'; g.beginPath(); g.moveTo(540 + (c - 6) * 90 * sp0, y0); g.lineTo(540 + (c - 5) * 90 * sp0, y0); g.lineTo(540 + (c - 5) * 90 * sp1, y1); g.lineTo(540 + (c - 6) * 90 * sp1, y1); g.closePath(); g.fill(); }
    g.fillStyle = '#b8282e'; g.beginPath(); g.moveTo(440, HY - 70); g.lineTo(640, HY - 70); g.lineTo(900, 2100); g.lineTo(180, 2100); g.closePath(); g.fill();
    g.strokeStyle = '#e8c062'; g.lineWidth = 8; g.beginPath(); g.moveTo(452, HY - 70); g.lineTo(206, 2100); g.moveTo(628, HY - 70); g.lineTo(874, 2100); g.stroke();
    g.fillStyle = radGrad(g, 540, HY, 50, 700, [alpha('#ffc870', 0.35), alpha('#ffc870', 0)]); g.fillRect(-200, HY - 300, E.W + 400, 900);
  });
  if (o.table !== false) layer(g, cam, 0.6, (g) => {   // banquet table behind the guests
    const y = HY - 120; g.fillStyle = '#f4efe2'; rr(g, -300, y - 70, 520, 70, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); rr(g, 860, y - 70, 560, 70, 10); g.fill(); g.stroke();
    for (const x of [-220, -120, -20, 100, 920, 1020, 1140, 1260]) { g.fillStyle = '#e8c062'; g.beginPath(); g.moveTo(x - 14, y - 110); g.lineTo(x + 14, y - 110); g.lineTo(x + 4, y - 86); g.lineTo(x + 4, y - 76); g.lineTo(x + 12, y - 70); g.lineTo(x - 12, y - 70); g.lineTo(x - 4, y - 76); g.lineTo(x - 4, y - 86); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke(); }
  });
  layer(g, cam, 0.55, (g) => { for (const x of [130, 540, 950]) chandelier(g, x, 330, 1, t); });
  if (o.after) layer(g, cam, 0.85, (g) => o.after(g));
  FX.dust(g, t, { count: 40, color: '#ffd8a0' });
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.5, E.H * 0.25, E.H * 0.85, [alpha('#1a0c0c', 0), alpha('#1a0c0c', 0.5)]); g.fillRect(0, 0, E.W, E.H);
}
