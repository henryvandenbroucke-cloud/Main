// sets/crossing.js — the Tokyo crossing of the blue-light short: the trash short's street + a Japanese car signal hanging
// over the road from an arm on the right-hand pole, and a pedestrian signal on the same pole.
// 1930 mode (o.era = 1930): no neon / Tokyo Tower / road text, daylight, everything sepia except the lamp.
import { E, clamp, lerp, alpha, mix, rr, linGrad, radGrad, glow } from '/engine/core.js';
import { P, cam3, line3, shadow3 } from '../lib/p3.js';
import { carSignal, pedSignal, GO } from '../lib/light.js';
import { tokyoStreet, ST } from './street.js';

export const SIG = { X: 0.9, Y: 5.0, Z: 6.2, poleX: ST.road + 0.35 };
export const crossCam = (o = {}) => cam3({ x: -0.9, y: 1.55, z: -2.6, f: 1150, cy: E.H * 0.52, ...o });
// screen position + lamp radius of the car signal for this camera
export function sigAt(c) { const [x, y, k] = P(c, SIG.X, SIG.Y, SIG.Z); return { x, y, u: 0.2 * k, k }; }

function signalPole(c, o) {
  return { z: SIG.Z, draw: (g) => {
    const X = SIG.poleX; shadow3(g, c, X, SIG.Z, 0.3, 0.3, 0.3);
    line3(g, c, [X, 0, SIG.Z], [X, 6.0, SIG.Z], 0.24, o.era === 1930 ? '#6a5a48' : '#9a9cab', true);
    line3(g, c, [X - 0.06, 0, SIG.Z], [X - 0.06, 6.0, SIG.Z], 0.06, alpha('#ffffff', 0.3), true);
    line3(g, c, [X, 5.55, SIG.Z], [SIG.X + 0.9, 5.55, SIG.Z], 0.13, o.era === 1930 ? '#6a5a48' : '#8d8fa0', true);
    line3(g, c, [X, 5.2, SIG.Z], [X - 1.1, 5.55, SIG.Z], 0.07, '#8d8fa0', true);
    const s = sigAt(c);
    if (o.era === 1930) oldSignal(g, s.x, s.y, s.u, o);
    else carSignal(g, s.x, s.y, s.u, { state: o.state ?? 'go', goCol: o.goCol || GO.ao, k: o.lampK ?? 1 });
    if (o.ped !== false && o.era !== 1930) { const [px, py, pk] = P(c, X - 0.05, 2.9, SIG.Z - 0.2); pedSignal(g, px, py, 0.13 * pk, { state: o.pedState ?? (o.state === 'red' ? 'red' : 'go'), goCol: o.goCol || GO.ao }); }
  } };
}
// 1930 signal: a tall cast-iron housing with three lamps stacked (imported from the US), green on the bottom
export function oldSignal(g, x, y, u, o = {}) {
  const W = u * 2.9, H = u * 7.8, k = o.lampK ?? 1;
  rr(g, x - W / 2, y - H / 2, W, H, u * 0.5); g.fillStyle = '#3a3a30'; g.fill(); g.lineWidth = u * 0.14; g.strokeStyle = '#1b1a22'; g.stroke();
  const L = [['#ff3b3b', -2.4], ['#ffc21f', 0], [o.goCol || GO.green, 2.4]];
  L.forEach(([col, dy], i) => { const on = i === 2 ? k : 0, cy = y + dy * u;
    if (on > 0.02) glow(g, x, cy, u * 3.6, col, 0.6 * on);
    g.fillStyle = '#1b1a22'; g.beginPath(); g.arc(x, cy, u * 1.02, 0, 7); g.fill();
    g.fillStyle = radGrad(g, x - u * 0.3, cy - u * 0.3, u * 0.1, u, [mix('#3a3a34', mix(col, '#ffffff', 0.7), on), mix('#2a2a26', col, on)]);
    g.beginPath(); g.arc(x, cy, u * 0.9, 0, 7); g.fill();
    g.fillStyle = '#2a2a24'; g.beginPath(); g.arc(x, cy, u * 1.15, Math.PI * 1.05, Math.PI * 1.95); g.arc(x, cy - u * 0.1, u * 0.95, Math.PI * 1.95, Math.PI * 1.05, true); g.closePath(); g.fill(); });
}
// o: { tod, state, goCol, lampK, era, items, sepia (0..1), ped }
export function crossing(g, c, t, o = {}) {
  const old = o.era === 1930;
  const items = [signalPole(c, o), ...(o.items || [])];
  if (!old) { tokyoStreet(g, c, t, { tod: o.tod ?? 0.62, items }); return; }
  // 1930: daylight street, no neon; draw the world, sepia-grade it, then repaint the lamp in colour on top
  tokyoStreet(g, c, t, { tod: 0.2, noTower: true, noSigns: true, noRoadText: true, noZebra: true, items });
  const sp = o.sepia ?? 1;
  g.save(); g.globalCompositeOperation = 'saturation'; g.fillStyle = alpha('#808080', sp); g.fillRect(0, 0, E.W, E.H); g.restore();
  g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = alpha('#e8c48c', sp); g.fillRect(0, 0, E.W, E.H); g.restore();
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.45, E.H * 0.25, E.H * 0.8, [alpha('#3a2410', 0), alpha('#3a2410', 0.45 * sp)]); g.fillRect(0, 0, E.W, E.H);
  // film scratches
  g.strokeStyle = alpha('#fff4dc', 0.25 * sp); g.lineWidth = 2; for (let i = 0; i < 3; i++) { const sx = ((Math.sin(Math.floor(t * 12) * 12.9898 + i * 78.233) * 43758.5453) % 1 + 1) % 1 * E.W; g.beginPath(); g.moveTo(sx, 0); g.lineTo(sx + 6, E.H); g.stroke(); }
  const s = sigAt(c); oldSignal(g, s.x, s.y, s.u, o);
}
