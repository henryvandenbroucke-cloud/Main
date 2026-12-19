// sets/stadium.js — a night football stadium seen from the pitch: LED boards, stepped stands full of blue-shirt fans,
// a roof edge, floodlight towers and a starry sky. Rows step up and back; draw people per row through o.row(r, Z, Y)
// so nearer rows hide the legs of the rows behind them.
import { E, clamp, lerp, alpha, shade, mix, rr, linGrad, radGrad, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, quad3, line3 } from '../lib/p3.js';
import { INK } from '../lib/bean.js';
import { JP } from './street.js';

export const STD = { z0: 3.0, dz: 0.85, y0: 0.6, dy: 0.45, rows: 14, seat: 0.62, board: 1.6 };
export const rowZ = (r) => STD.z0 + r * STD.dz, rowY = (r) => STD.y0 + r * STD.dy;

// cheap far-row fan (body + head + maybe raised arms)
export function tinyFan(g, x, y, k, t, seed) {
  const s = k * 0.0058, bob = Math.max(0, Math.sin(t * 7 + seed)) * 4 * s * 10;
  g.fillStyle = seed % 7 === 0 ? '#ffffff' : '#1f5fd6'; rr(g, x - 11 * s * 10 / 10 * 1.0 * 1, y - 34 * s - bob, 22 * s, 30 * s, 9 * s); g.fill();
  g.fillStyle = '#f4f1ec'; g.beginPath(); g.arc(x, y - 44 * s - bob, 10 * s, 0, 7); g.fill();
  if (seed % 3 === 0) { g.strokeStyle = INK; g.lineWidth = Math.max(1, 3 * s); g.beginPath(); g.moveTo(x - 8 * s, y - 30 * s - bob); g.lineTo(x - 14 * s, y - 56 * s - bob); g.moveTo(x + 8 * s, y - 30 * s - bob); g.lineTo(x + 14 * s, y - 56 * s - bob); g.stroke(); }
  if (seed % 11 === 0) { g.strokeStyle = '#dddddd'; g.lineWidth = Math.max(1, 1.5 * s); g.beginPath(); g.moveTo(x + 12 * s, y - 30 * s - bob); g.lineTo(x + 12 * s, y - 80 * s - bob); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(x + 12 * s, y - 80 * s - bob, 26 * s, 18 * s); g.fillStyle = '#e8343a'; g.beginPath(); g.arc(x + 25 * s, y - 71 * s - bob, 5 * s, 0, 7); g.fill(); }
}
export function stadium(g, c, t, o = {}) {
  const { trash = null, clean = 0 } = o;
  // sky + stars
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#060a24', '#0f1a4a', '#1a2a6a', '#0c1430']); g.fillRect(-50, -50, E.W + 100, E.H + 100);
  FX.stars(g, t, { count: 90, area: [0, 0, E.W, E.H * 0.35], seed: 3 });
  // roof underside (far, above the top rows)
  const rT = STD.rows, zr = rowZ(rT) + 1.5, yr = rowY(rT) + 3.2;
  quad3(g, c, [[-40, yr, zr - 6], [40, yr, zr - 6], [40, yr + 0.6, zr + 2], [-40, yr + 0.6, zr + 2]], '#1a1f36');
  for (let X = -30; X <= 30; X += 1.5) line3(g, c, [X, yr, zr - 6], [X, yr + 0.6, zr + 2], 1.5, alpha('#4a5480', 0.6));
  for (let X = -24; X <= 24; X += 4) { const [x, y, k] = P(c, X, yr - 0.05, zr - 5.5); glow(g, x, y, 22 * k / 60 + 20, '#fff6dc', 0.5); }
  // back wall behind the top row
  quad3(g, c, [[-40, rowY(rT - 1), rowZ(rT)], [40, rowY(rT - 1), rowZ(rT)], [40, yr, rowZ(rT)], [-40, yr, rowZ(rT)]], '#141a33');
  // rows: far -> near
  for (let r = rT - 1; r >= 0; r--) {
    const Z = rowZ(r), Y = rowY(r), zf = Z - STD.dz / 2, zb = Z + STD.dz / 2, Yb = r ? rowY(r - 1) : 0;
    quad3(g, c, [[-40, Y, zf], [40, Y, zf], [40, Y, zb], [-40, Y, zb]], mix('#8a93a8', '#3a4260', r / rT));          // tread
    // seat backs
    const [, , k] = P(c, 0, Y, Z); const seatCol = r % 5 === 2 ? '#ffffff' : '#2a6fe0';
    for (let X = Math.floor((c.x - 30) / STD.seat) * STD.seat; X < c.x + 30; X += STD.seat) { const a = P(c, X - 0.24, Y + 0.45, zb - 0.12); if (a[0] > E.W + 80 || a[0] < -120) continue; const b = P(c, X + 0.24, Y + 0.08, zb - 0.12);
      g.fillStyle = shade(seatCol, -0.1 - 0.35 * r / rT); rr(g, a[0], a[1], b[0] - a[0], b[1] - a[1], (b[0] - a[0]) * 0.2); g.fill(); }
    if (trash) trash(r, Z, Y);
    if (!(o.row && o.row(r, Z, Y))) for (let X = Math.floor((c.x - 30) / STD.seat) * STD.seat; X < c.x + 30; X += STD.seat) { const [x, y, kk] = P(c, X, Y, Z); if (x < -60 || x > E.W + 60) continue; tinyFan(g, x, y, kk, t, Math.round(X / STD.seat) * 31 + r * 17 & 255); }
    quad3(g, c, [[-40, Yb, zf], [40, Yb, zf], [40, Y, zf], [-40, Y, zf]], mix('#5a627a', '#262c44', r / rT));        // riser
    line3(g, c, [-40, Y, zf], [40, Y, zf], 2, alpha('#ffffff', 0.18));
  }
  // LED boards + pitch
  const zb = STD.board; quad3(g, c, [[-40, 0, zb], [40, 0, zb], [40, 0, c.z + 0.2], [-40, 0, c.z + 0.2]], '#2f8f3f');
  for (let i = -20; i < 20; i++) if (i % 2) quad3(g, c, [[i * 2, 0.001, zb], [i * 2 + 2, 0.001, zb], [i * 2 + 2, 0.001, c.z + 0.2], [i * 2, 0.001, c.z + 0.2]], '#37a048');
  const a = P(c, -40, 0.95, zb), b = P(c, 40, 0, zb);
  g.fillStyle = linGrad(g, 0, a[1], 0, b[1], ['#0d2a8a', '#1a46c8', '#0d2a8a']); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
  g.save(); g.beginPath(); g.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.clip(); const k = a[2], msg = o.board || 'がんばれ日本！　ありがとう！　';
  g.fillStyle = '#ffffff'; g.font = `700 ${0.52 * k}px ${JP}`; g.textBaseline = 'middle'; const w = g.measureText(msg).width, off = ((t * 2.2 * k) % w);
  for (let x = -off + (P(c, -6, 0, zb)[0] % w) - w; x < E.W + w; x += w) g.fillText(msg, x, (a[1] + b[1]) / 2 + 0.02 * k);
  g.restore(); g.fillStyle = alpha('#ffffff', 0.12); g.fillRect(a[0], a[1], b[0] - a[0], 0.06 * k);
  // floodlights
  for (const sx of [-1, 1]) { const X = sx * 16, [x, y, kk] = P(c, X, rowY(rT) + 7, rowZ(rT) + 2);
    g.fillStyle = '#1a1f36'; rr(g, x - 9 * kk / 40, y - 4 * kk / 40, 18 * kk / 40, 10 * kk / 40, 2); g.fill();
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const lx = x + (i - 2.5) * 2.8 * kk / 40, ly = y + (j - 1) * 2.8 * kk / 40; glow(g, lx, ly, 5 * kk / 40, '#ffffff', 0.9); }
    glow(g, x, y, 260, '#dfe8ff', 0.35); FX.godRays(g, x, y, { angle: Math.PI / 2 - sx * 0.55, spread: 0.6, len: 1800, color: '#dfe8ff', a: 0.05, t, count: 4 }); }
}
