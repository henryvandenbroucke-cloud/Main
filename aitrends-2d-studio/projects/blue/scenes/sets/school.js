// sets/school.js (from the trash short; + o.board(g, a, b, k) to draw your own chalkboard) — a sunny Japanese classroom at cleaning time: big windows on the left (trees + sky), sun patches on a
// honey plank floor, chalkboard reading そうじ on the back wall, cubbies + notice board on the right, desks pushed to the back.
// World: X right, Y up, Z into the room; floor y = 0; back wall at Z = SC.d. Draw kids through o.items.
import { E, clamp, lerp, alpha, shade, mix, rr, linGrad, radGrad, glow } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, quad3, box3, boxCols, line3, room, window3, sunPatch } from '../lib/p3.js';
import { INK } from '../lib/bean.js';
import { JP } from './street.js';

export const SC = { w: 9, h: 3.2, d: 12 };
const WINS = [[1.4, 4.9], [5.5, 9.0]];

function desk(g, c, X, Z) {
  for (const [dx, dz] of [[-0.27, -0.2], [0.27, -0.2], [-0.27, 0.2], [0.27, 0.2]]) line3(g, c, [X + dx, 0, Z + dz], [X + dx, 0.7, Z + dz], 0.035, '#8a929e', true);
  box3(g, c, { x0: X - 0.32, x1: X + 0.32, y0: 0.7, y1: 0.74, z0: Z - 0.24, z1: Z + 0.24 }, boxCols('#e7c48d'));
  box3(g, c, { x0: X - 0.3, x1: X + 0.3, y0: 0.56, y1: 0.68, z0: Z - 0.22, z1: Z + 0.22 }, boxCols('#a8b0bc'));
  // chair flipped on top
  box3(g, c, { x0: X - 0.2, x1: X + 0.2, y0: 0.74, y1: 0.78, z0: Z - 0.2, z1: Z + 0.2 }, boxCols('#d8b47e'));
  for (const dx of [-0.17, 0.17]) line3(g, c, [X + dx, 0.78, Z - 0.17], [X + dx, 1.2, Z - 0.17], 0.03, '#8a929e', true);
}
export function classroom(g, c, t, o = {}) {
  const W = SC.w / 2, H = SC.h, D = SC.d;
  g.fillStyle = '#f3ead8'; g.fillRect(-50, -50, E.W + 100, E.H + 100);
  room(g, c, { w: SC.w, h: H, d: D, ceil: '#f6f1e6', back: '#f1e6cf', left: '#efe3c8', right: '#eadcbd', floor: '#d9a866', floorKind: 'planks', plank: 0.28, lineCol: 'rgba(120,70,20,.22)', ceilKind: 'tiles', ctile: 0.6 });
  // wainscot
  quad3(g, c, [[-W, 0, D - 0.001], [W, 0, D - 0.001], [W, 0.9, D - 0.001], [-W, 0.9, D - 0.001]], '#c99a62');
  quad3(g, c, [[W - 0.001, 0, c.z + 0.2], [W - 0.001, 0, D], [W - 0.001, 0.9, D], [W - 0.001, 0.9, c.z + 0.2]], '#c4945c');
  // ceiling lights
  for (const lx of [-1.6, 1.6]) for (const z of [2.5, 6, 9.5]) quad3(g, c, [[lx - 0.12, H - 0.01, z], [lx + 0.12, H - 0.01, z], [lx + 0.12, H - 0.01, z + 1.6], [lx - 0.12, H - 0.01, z + 1.6]], '#ffffff');
  // windows (left wall) + curtains
  for (const [z0, z1] of WINS) {
    window3(g, c, { wall: 'left', x: -W + 0.005, z0, z1, y0: 0.95, y1: 2.75, cols: 3, rows: 2, view: 'trees', frame: '#f4efe2', fw: 0.07, sky: ['#3f9bf2', '#7fc0f8', '#d6efff'] }, t);
    for (const [za, zb] of [[z0 - 0.35, z0 + 0.05], [z1 - 0.05, z1 + 0.35]]) quad3(g, c, [[-W + 0.03, 0.85, za], [-W + 0.03, 0.85, zb], [-W + 0.03, 2.9, zb], [-W + 0.03, 2.9, za]], '#fff3d0');
  }
  // chalkboard on the back wall (parallel to the screen: draw in screen space)
  { const a = P(c, -2.6, 2.45, D - 0.01), b = P(c, 2.6, 0.98, D - 0.01), k = a[2];
    rr(g, a[0] - 0.08 * k, a[1] - 0.08 * k, b[0] - a[0] + 0.16 * k, b[1] - a[1] + 0.16 * k, 0.04 * k); g.fillStyle = '#a8794a'; g.fill();
    g.fillStyle = linGrad(g, 0, a[1], 0, b[1], ['#2f6b4a', '#285c40']); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    if (o.board) { o.board(g, a, b, k); } else {
    g.save(); g.fillStyle = alpha('#f4f4ea', 0.92); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 ${0.62 * k}px ${JP}`; g.fillText('そうじ', lerp(a[0], b[0], 0.36), lerp(a[1], b[1], 0.42));
    g.font = `700 ${0.26 * k}px ${JP}`; g.fillText('きれいに！', lerp(a[0], b[0], 0.36), lerp(a[1], b[1], 0.8));
    g.strokeStyle = alpha('#ffe08a', 0.9); g.lineWidth = 0.035 * k; g.lineCap = 'round'; const sx = lerp(a[0], b[0], 0.78), sy = lerp(a[1], b[1], 0.45), r = 0.32 * k;
    for (let i = 0; i < 4; i++) { const an = i * Math.PI / 4; g.beginPath(); g.moveTo(sx - Math.cos(an) * r, sy - Math.sin(an) * r); g.lineTo(sx + Math.cos(an) * r, sy + Math.sin(an) * r); g.stroke(); }
    g.font = `700 ${0.18 * k}px ${JP}`; g.fillStyle = alpha('#f4f4ea', 0.8); g.fillText('日直', lerp(a[0], b[0], 0.93), lerp(a[1], b[1], 0.2));
    g.restore(); }
    rr(g, a[0], b[1] + 0.02 * k, b[0] - a[0], 0.06 * k, 0.02 * k); g.fillStyle = '#8a6038'; g.fill();
    FX.clock(g, lerp(a[0], b[0], 0.5), a[1] - 0.38 * k, 0.2 * k, 37 + t * 0.2, {});
  }
  // right wall: cubbies with bags + notice board
  quad3(g, c, [[W - 0.01, 0, 2], [W - 0.01, 0, 10], [W - 0.01, 1.35, 10], [W - 0.01, 1.35, 2]], '#e3c08a');
  for (let z = 2; z < 10; z += 0.8) for (const y of [0.1, 0.55, 0.95]) quad3(g, c, [[W - 0.02, y, z + 0.06], [W - 0.02, y, z + 0.74], [W - 0.02, y + 0.36, z + 0.74], [W - 0.02, y + 0.36, z + 0.06]], ['#7a5a3a', '#ef6f6f', '#5fa8e8', '#ffd23f', '#7fcf6a'][Math.floor(z * 3 + y * 7) % 5]);
  quad3(g, c, [[W - 0.01, 1.6, 3], [W - 0.01, 1.6, 7.5], [W - 0.01, 2.6, 7.5], [W - 0.01, 2.6, 3]], '#c98f5a');
  for (const [z, y, col] of [[3.3, 1.8, '#ffffff'], [4.4, 2.0, '#ffe3ef'], [5.5, 1.75, '#e3f3ff'], [6.5, 2.05, '#fff6cf']]) quad3(g, c, [[W - 0.02, y, z], [W - 0.02, y, z + 0.8], [W - 0.02, y + 0.5, z + 0.8], [W - 0.02, y + 0.5, z]], col);
  // sun patches on the floor
  for (const [z0, z1] of WINS) sunPatch(g, c, { x: -W, z0, z1, dir: 1, a: 0.32, reach: 1.7 });
  // desks pushed to the back + items, depth-sorted
  const items = [];
  for (const Z of [9.7, 10.6, 11.4]) for (let X = -3.6; X <= 3.6; X += 0.9) items.push({ z: Z, draw: (g) => desk(g, c, X + (Z === 10.6 ? 0.45 : 0), Z) });
  items.push(...(o.items || []));
  items.sort((a, b) => b.z - a.z).forEach(it => it.draw(g));
  // sunbeams from the windows + floating dust
  for (const [z0, z1] of WINS) { const [x, y] = P(c, -W, 2.6, (z0 + z1) / 2); FX.godRays(g, x, y, { angle: 0.75, spread: 0.5, len: 1500, color: '#fff1c4', a: 0.08, t, count: 5 }); }
  FX.dust(g, t, { count: 30, color: '#fff3d0', a: 0.35, size: 2.2, speed: 6, seed: 21 });
}
