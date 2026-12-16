// sets/street.js (from the trash short; + o.noTower/noSigns/noRoadText/noZebra for 1930) — a Tokyo side street at dusk: buildings on both sides, vertical neon signs with real Japanese
// shop words, red paper lanterns, utility poles + sagging wires, a crosswalk, and Tokyo Tower at the vanishing point.
// World: X right, Y up, Z down the street. Road |X| < 2.6, sidewalks to |X| = 4.2 (the facades).
// Draw characters through o.items so they depth-sort with the signs, poles and lanterns.
import { E, clamp, lerp, alpha, shade, mix, rr, linGrad, radGrad, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, cam3, quad3, box3, boxCols, line3, shadow3, path3 } from '../lib/p3.js';
import { INK } from '../lib/bean.js';

export const ST = { road: 2.6, walk: 4.2, far: 95 };
export const JP = '"WenQuanYi Zen Hei", "IPAGothic", sans-serif';

// time of day: 0 = morning, 0.55 = dusk (default), 1 = night
function skyStops(tod) {
  const day = ['#4f9cf0', '#8cc4f7', '#d9efff'], dusk = ['#2b2463', '#8a3f8f', '#ff9a62'], night = ['#0d0f2a', '#1d1f4d', '#3b2f6b'];
  const a = tod < 0.55 ? day : dusk, b = tod < 0.55 ? dusk : night, k = tod < 0.55 ? tod / 0.55 : (tod - 0.55) / 0.45;
  return a.map((c, i) => mix(c, b[i], clamp(k)));
}
export const neonOn = (tod) => clamp((tod - 0.3) / 0.3);

// deterministic building list along one side
function buildings(side) {
  const r = rng(side > 0 ? 71 : 37), out = []; let z = -4;
  const cols = ['#c9a7a0', '#9aa3c4', '#d8c3a5', '#a58fb8', '#b8c4c9', '#e0b48f', '#8f8aa8', '#c4a9c9'];
  while (z < ST.far) { const w = 5 + r() * 7, h = 7 + r() * 16; out.push({ z0: z, z1: z + w, h, col: cols[Math.floor(r() * cols.length)], seed: Math.floor(r() * 1000), win: r() }); z += w + 0.05; }
  return out;
}
const B = { L: buildings(-1), R: buildings(1) };

const SIGNS = [
  { side: 1, z: 9, y0: 3.0, y1: 7.6, txt: 'ラーメン', col: '#ff3d6e' },
  { side: -1, z: 13, y0: 3.2, y1: 7.4, txt: 'カラオケ', col: '#3de0ff' },
  { side: 1, z: 20, y0: 3.4, y1: 6.8, txt: '居酒屋', col: '#ffd23f' },
  { side: -1, z: 24, y0: 3.0, y1: 6.4, txt: '寿司', col: '#ff7a2a' },
  { side: 1, z: 31, y0: 3.2, y1: 7.2, txt: 'カフェ', col: '#7dff8a' },
  { side: -1, z: 36, y0: 3.4, y1: 7.6, txt: '焼肉', col: '#ff4dd2' },
  { side: 1, z: 44, y0: 3.0, y1: 6.2, txt: '薬', col: '#3de0ff' },
  { side: -1, z: 52, y0: 3.2, y1: 6.6, txt: 'ホテル', col: '#ffd23f' },
  { side: 1, z: 60, y0: 3.0, y1: 6.0, txt: '書店', col: '#ff3d6e' },
];
const LANTERNS = [[1, 6.2], [1, 7.4], [-1, 16.5], [-1, 17.7], [1, 27.5], [-1, 40], [1, 48]];
const POLES = [[-1, 4.5], [1, 18], [-1, 31], [1, 44], [-1, 57], [1, 70], [-1, 83]];

function facade(g, c, b, side, tod, t) {
  const X = side * ST.walk, D = 12, on = neonOn(tod);
  // front face (visible above shorter, nearer buildings)
  quad3(g, c, [[X, 0, b.z0], [X + side * D, 0, b.z0], [X + side * D, b.h, b.z0], [X, b.h, b.z0]], shade(b.col, -0.32 + 0.1 * (1 - tod)));
  // side facade facing the street
  const pts = [[X, 0, b.z0], [X, 0, b.z1], [X, b.h, b.z1], [X, b.h, b.z0]];
  quad3(g, c, pts, shade(b.col, -0.08 - 0.25 * clamp(tod - 0.4)));
  // roof cornice
  if (b.z1 > c.z + 1.5) line3(g, c, [X, b.h, Math.max(b.z0, c.z + 1.5)], [X, b.h, b.z1], 0.18, shade(b.col, -0.45), true);
  // window grid (warm or cool, some dark)
  const r = rng(b.seed), wz = 1.1, wy = 1.25;
  for (let y = 3.4; y < b.h - 0.8; y += wy) for (let z = b.z0 + 0.5; z < b.z1 - 0.9; z += wz) {
    const lit = r() < 0.55 + 0.3 * b.win, warm = r() < 0.7; if (!lit && on < 0.2) continue;
    const colOn = warm ? '#ffd98a' : '#bfe6ff', colOff = mix(b.col, '#5a6a8a', 0.5);
    const col = lit ? mix(colOff, colOn, 0.25 + 0.75 * on) : shade(b.col, -0.3);
    quad3(g, c, [[X - side * 0.01, y, z], [X - side * 0.01, y, z + 0.6], [X - side * 0.01, y + 0.75, z + 0.6], [X - side * 0.01, y + 0.75, z]], col);
  }
  // ground-floor shopfront: lit glass + short noren curtain
  const s0 = b.z0 + 0.4, s1 = b.z1 - 0.4; if (s1 - s0 > 1.2) {
    const shop = ['#fff1c9', '#ffe0b5', '#e6f6ff', '#ffd2e0'][b.seed % 4];
    quad3(g, c, [[X - side * 0.01, 0.15, s0], [X - side * 0.01, 0.15, s1], [X - side * 0.01, 2.6, s1], [X - side * 0.01, 2.6, s0]], mix('#3a3450', shop, 0.35 + 0.65 * on));
    const nc = ['#2b3a8f', '#8f2b3a', '#2b6b4f', '#5a2b8f'][b.seed % 4];
    for (let z = s0 + 0.05; z < s1 - 0.3; z += 0.42) quad3(g, c, [[X - side * 0.02, 2.0, z], [X - side * 0.02, 2.0, z + 0.36], [X - side * 0.02, 2.6, z + 0.36], [X - side * 0.02, 2.6, z]], nc);
    // awning strip
    quad3(g, c, [[X, 2.6, s0 - 0.2], [X - side * 0.7, 2.75, s0 - 0.2], [X - side * 0.7, 2.75, s1 + 0.2], [X, 2.6, s1 + 0.2]], shade(b.col, -0.2));
  }
}

function sign(g, c, s, tod, t) {
  const on = neonOn(tod), X0 = s.side * (ST.walk - 0.95), X1 = s.side * ST.walk, z = s.z;
  const box = s.side > 0 ? { x0: X0, x1: X1 } : { x0: X1, x1: X0 };
  box3(g, c, { ...box, y0: s.y0, y1: s.y1, z0: z, z1: z + 0.22 }, boxCols('#1c1830'));
  const a = P(c, box.x0, s.y1, z), b = P(c, box.x1, s.y0, z); const w = b[0] - a[0], h = b[1] - a[1]; if (w < 1.5) return;
  const flick = 0.92 + 0.08 * Math.sin(t * 9 + z);
  if (on > 0) glow(g, a[0] + w / 2, a[1] + h / 2, Math.max(w, h) * 0.9, s.col, 0.35 * on * flick);
  rr(g, a[0] + w * 0.08, a[1] + w * 0.08, w * 0.84, h - w * 0.16, w * 0.12); g.lineWidth = Math.max(1, w * 0.07); g.strokeStyle = mix('#6a6480', s.col, on); g.stroke();
  const n = [...s.txt].length, fs = Math.min(w * 0.62, (h - w * 0.4) / n * 0.92);
  g.save(); g.font = `700 ${fs}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  if (on > 0) { g.shadowColor = s.col; g.shadowBlur = fs * 0.5 * on; }
  g.fillStyle = mix('#8a84a0', mix(s.col, '#ffffff', 0.45), on);
  [...s.txt].forEach((ch, i) => g.fillText(ch, a[0] + w / 2, a[1] + w * 0.2 + fs * (i + 0.55) * 1.04 + (h - w * 0.4 - fs * n * 1.04) / 2));
  g.restore();
}

function lantern(g, c, side, z, t, tod) {
  const X = side * (ST.walk - 0.55), Y = 2.35; const [x, y, k] = P(c, X, Y, z); const r = 0.22 * k; if (r < 1) return;
  const sw = Math.sin(t * 1.4 + z) * 0.04; g.save(); g.translate(x, y); g.rotate(sw);
  glow(g, 0, 0, r * 4, '#ff6a3d', 0.35 * (0.3 + 0.7 * neonOn(tod)));
  g.strokeStyle = INK; g.lineWidth = Math.max(1, r * 0.06); g.beginPath(); g.moveTo(0, -r * 1.7); g.lineTo(0, -r * 1.2); g.stroke();
  g.fillStyle = radGrad(g, -r * 0.3, -r * 0.3, r * 0.1, r * 1.3, ['#ff8a5c', '#e8343a', '#a81e2a']); g.beginPath(); g.ellipse(0, 0, r, r * 1.25, 0, 0, 7); g.fill();
  g.strokeStyle = alpha('#5a0f18', 0.5); g.lineWidth = Math.max(1, r * 0.05); for (const yy of [-0.6, -0.2, 0.2, 0.6]) { g.beginPath(); g.ellipse(0, yy * r * 1.25, r * Math.sqrt(1 - yy * yy) * 0.98, r * 0.12, 0, 0, 7); g.stroke(); }
  g.fillStyle = INK; rr(g, -r * 0.55, -r * 1.35, r * 1.1, r * 0.22, r * 0.05); g.fill(); rr(g, -r * 0.55, r * 1.13, r * 1.1, r * 0.22, r * 0.05); g.fill();
  g.restore();
}

function pole(g, c, side, z, tod) {
  const X = side * (ST.road + 0.35);
  shadow3(g, c, X, z, 0.25, 0.25, 0.25);
  line3(g, c, [X, 0, z], [X, 8.2, z], 0.26, '#8d8aa0', true);
  line3(g, c, [X - side * 0.05, 0, z], [X - side * 0.05, 8.2, z], 0.08, alpha('#ffffff', 0.25), true);
  line3(g, c, [X - 0.7, 7.6, z], [X + 0.7, 7.6, z], 0.12, '#6f6c82', true);
  line3(g, c, [X - 0.5, 6.9, z], [X + 0.5, 6.9, z], 0.1, '#6f6c82', true);
  // transformer can
  const [tx, ty, k] = P(c, X + side * 0.35, 6.3, z); rr(g, tx - 0.22 * k, ty - 0.4 * k, 0.44 * k, 0.8 * k, 0.08 * k); g.fillStyle = '#7b7890'; g.fill();
  // street lamp
  const [lx, ly, lk] = P(c, X - side * 0.9, 5.2, z); line3(g, c, [X, 5.4, z], [X - side * 0.9, 5.3, z], 0.07, '#6f6c82', true);
  glow(g, lx, ly, 2.2 * lk, '#ffe3a8', (0.25 + 0.35 * neonOn(tod)) * clamp(lk / 70)); g.fillStyle = '#fff4d6'; g.beginPath(); g.ellipse(lx, ly, 0.18 * lk, 0.07 * lk, 0, 0, 7); g.fill();
}
function wires(g, c) {
  g.strokeStyle = alpha('#1c1830', 0.85); g.lineCap = 'round';
  for (let i = 0; i < POLES.length - 1; i++) { const [s0, z0] = POLES[i], [s1, z1] = POLES[i + 1];
    for (const [dx, y] of [[-0.6, 7.6], [0.6, 7.6], [0, 6.9]]) {
      const a = P(c, s0 * (ST.road + 0.35) + dx, y, z0), b = P(c, s1 * (ST.road + 0.35) + dx, y, z1), m = P(c, (s0 + s1) / 2 * (ST.road + 0.35) + dx, y - 0.7, (z0 + z1) / 2);
      g.lineWidth = Math.max(0.8, 0.03 * (a[2] + b[2]) / 2); g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2, b[0], b[1]); g.stroke(); } }
}

// Tokyo Tower silhouette at the end of the street (lit red-orange at dusk/night)
function tower(g, c, tod) {
  const Z = 520, X = 2; const base = P(c, X, 0, Z), top = P(c, X, 333, Z); const k = base[2], H = base[1] - top[1]; if (H < 10) return;
  const lit = neonOn(tod), col = mix('#e05a3a', '#ff6a3d', lit), x = base[0];
  glow(g, x, base[1] - H * 0.45, H * 0.55, '#ff7a4a', 0.18 * lit);
  const wAt = (u) => lerp(48, 2.2, Math.pow(u, 0.62)) * k; // half-width along height (metres -> px)
  g.fillStyle = col; g.beginPath(); g.moveTo(x - wAt(0), base[1]);
  for (let i = 0; i <= 20; i++) { const u = i / 20; g.lineTo(x - wAt(u), base[1] - H * u); } for (let i = 20; i >= 0; i--) { const u = i / 20; g.lineTo(x + wAt(u), base[1] - H * u); } g.closePath(); g.fill();
  // lattice + white bands
  g.strokeStyle = alpha('#fff2e0', 0.55); g.lineWidth = Math.max(0.6, 0.35 * k);
  for (let i = 1; i < 14; i++) { const u0 = i / 14, u1 = (i + 1) / 14; g.beginPath(); g.moveTo(x - wAt(u0), base[1] - H * u0); g.lineTo(x + wAt(u1), base[1] - H * u1); g.moveTo(x + wAt(u0), base[1] - H * u0); g.lineTo(x - wAt(u1), base[1] - H * u1); g.stroke(); }
  for (const u of [0.4, 0.65]) { g.fillStyle = '#fff2e6'; g.fillRect(x - wAt(u) * 1.25, base[1] - H * u - H * 0.012, wAt(u) * 2.5, H * 0.025); }
  g.fillStyle = mix('#ffffff', '#ffe3c0', 0.5); g.fillRect(x - wAt(0.5) * 1.6, base[1] - H * 0.5, wAt(0.5) * 3.2, H * 0.035);
  // beacon
  if (lit > 0.3) glow(g, x, top[1], 6 * Math.max(1, k * 4), '#ff4040', 0.6);
}

// text painted flat on the road: chars run from far (first) to near, each one a w x l (metres) cell
export function roadText(g, c, str, X, Z, w, l, col) {
  [...str].forEach((ch, i) => { const z1 = Z + (str.length - i) * l, z0 = z1 - l * 0.92;
    if (z0 < c.z + 0.5) return; const a = P(c, X - w / 2, 0, z1), b = P(c, X + w / 2, 0, z1), d = P(c, X - w / 2, 0, z0);
    g.save(); g.setTransform(g.getTransform().multiply(new DOMMatrix([(b[0] - a[0]), (b[1] - a[1]), (d[0] - a[0]), (d[1] - a[1]), a[0], a[1]])));
    g.fillStyle = col; g.font = `700 1px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 0.5, 0.52); g.restore(); });
}
export function tokyoStreet(g, c, t, o = {}) {
  const tod = o.tod ?? 0.55, on = neonOn(tod);
  // sky
  const hz = P(c, 0, c.y, 2000)[1];
  g.fillStyle = linGrad(g, 0, hz - E.H * 0.9, 0, hz + 30, skyStops(tod)); g.fillRect(-50, -50, E.W + 100, E.H + 100);
  if (tod > 0.6) FX.stars(g, t, { count: 60, area: [0, 0, E.W, hz - 300], color: alpha('#ffffff', clamp((tod - 0.6) * 2.5)) });
  if (tod < 0.5) FX.clouds(g, { count: 5, y: hz - 700, h: 160, color: '#ffffff', a: 0.5 * (1 - tod / 0.5), seed: 12 });
  if (!o.noTower) tower(g, c, tod);
  // far city haze band
  g.fillStyle = linGrad(g, 0, hz - 220, 0, hz + 10, [alpha(skyStops(tod)[2], 0), alpha(skyStops(tod)[2], 0.55)]); g.fillRect(-50, hz - 220, E.W + 100, 240);
  // road + sidewalks
  const zn = c.z + 0.12, F = ST.far + 10;
  quad3(g, c, [[-ST.road, 0, zn], [ST.road, 0, zn], [ST.road, 0, F], [-ST.road, 0, F]], mix('#4a4660', '#2a2640', clamp(tod)));
  for (const sd of [-1, 1]) {
    quad3(g, c, [[sd * ST.road, 0.12, zn], [sd * ST.walk, 0.12, zn], [sd * ST.walk, 0.12, F], [sd * ST.road, 0.12, F]], mix('#a89cb4', '#5c5470', clamp(tod)));
    quad3(g, c, [[sd * ST.road, 0, zn], [sd * ST.road, 0.12, zn], [sd * ST.road, 0.12, F], [sd * ST.road, 0, F]], mix('#d8d0e0', '#8a84a0', clamp(tod)));
    for (let z = Math.ceil(zn); z < 60; z += 1.2) line3(g, c, [sd * ST.road, 0.121, z], [sd * ST.walk, 0.121, z], 1.2, alpha('#000000', 0.08));
    // white edge line (dashed far)
    for (let z = Math.ceil((c.z + 1.2) / 3) * 3; z < F; z += 3) line3(g, c, [sd * (ST.road - 0.25), 0.005, z], [sd * (ST.road - 0.25), 0.005, z + 2], 0.12, alpha('#f4f0ff', 0.75), true);
  }
  // crosswalk stripes near the camera
  if (!o.noZebra) for (let x = -ST.road + 0.3; x < ST.road - 0.2; x += 0.9) quad3(g, c, [[x, 0.006, 5.5], [x + 0.5, 0.006, 5.5], [x + 0.5, 0.006, 8.0], [x, 0.006, 8.0]], alpha('#f4f0ff', 0.85));
  // 止まれ ("stop") painted on the road before the crosswalk, read far -> near
  if (!o.noRoadText) roadText(g, c, '止まれ', -1.3, 8.6, 1.5, 1.7, alpha('#f4f0ff', 0.8));
  // neon reflections on the road
  if (on > 0 && !o.noSigns) { g.save(); g.globalCompositeOperation = 'lighter'; for (const s of SIGNS) { const [x, y, k] = P(c, s.side * (ST.road - 0.6), 0, s.z + 1.5); if (k < 4) continue;
    g.fillStyle = radGrad(g, x, y, 0, 1.6 * k, [alpha(s.col, 0.22 * on), alpha(s.col, 0)]); g.save(); g.translate(x, y); g.scale(0.5, 1.6); g.translate(-x, -y); g.beginPath(); g.arc(x, y, 1.6 * k, 0, 7); g.fill(); g.restore(); } g.restore(); }
  // buildings far -> near
  const bl = [...B.L.map(b => ({ b, side: -1 })), ...B.R.map(b => ({ b, side: 1 }))].filter(x => x.b.z1 > c.z).sort((a, b) => b.b.z0 - a.b.z0);
  bl.forEach(({ b, side }) => facade(g, c, b, side, tod, t));
  // depth haze toward the horizon
  const hf = P(c, 0, 0, 60)[1]; g.fillStyle = linGrad(g, 0, hz - 300, 0, hf, [alpha(skyStops(tod)[2], 0), alpha(skyStops(tod)[2], 0.0)]);
  wires(g, c);
  const items = [
    ...(o.noSigns ? [] : SIGNS).filter(s => s.z > c.z + 0.5).map(s => ({ z: s.z, draw: (g) => sign(g, c, s, tod, t) })),
    ...LANTERNS.filter(([, z]) => z > c.z + 0.5).map(([sd, z]) => ({ z, draw: (g) => lantern(g, c, sd, z, t, tod) })),
    ...POLES.filter(([, z]) => z > c.z + 0.6).map(([sd, z]) => ({ z, draw: (g) => pole(g, c, sd, z, tod) })),
    ...(o.items || []),
  ].sort((a, b) => b.z - a.z);
  items.forEach(it => it.draw(g));
  FX.dust(g, t, { count: 18, color: on > 0.5 ? '#ffd6f0' : '#ffffff', a: 0.25, size: 2, speed: 6, seed: 9 });
}

// vending machine (front view, screen space): x, y = bottom centre, s = px per metre. o.bins draws the recycling boxes.
export function vending(g, x, y, s, t, o = {}) {
  const w = 0.95 * s, h = 1.85 * s, col = o.color || '#e8343a';
  glow(g, x, y - h * 0.55, h * 0.9, '#d8f0ff', 0.35);
  g.fillStyle = alpha('#000', 0.3); g.beginPath(); g.ellipse(x, y, w * 0.7, w * 0.1, 0, 0, 7); g.fill();
  rr(g, x - w / 2, y - h, w, h, w * 0.06); g.fillStyle = col; g.fill(); g.lineWidth = Math.max(2, s * 0.02); g.strokeStyle = INK; g.stroke();
  // display window with rows of drinks
  rr(g, x - w * 0.42, y - h * 0.94, w * 0.84, h * 0.5, w * 0.03); g.fillStyle = '#eaf6ff'; g.fill(); g.stroke();
  const dc = ['#3d7be0', '#ffd23f', '#3fbf5f', '#ff7a2a', '#ffffff', '#8a5ad6', '#22b8e0', '#ef4b4b'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const bx = x - w * 0.36 + i * w * 0.144, by = y - h * 0.9 + r * h * 0.16, bw = w * 0.09, bh = h * 0.1;
    rr(g, bx, by, bw, bh, bw * 0.3); g.fillStyle = dc[(r * 3 + i * 5) % dc.length]; g.fill(); g.lineWidth = Math.max(1, s * 0.008); g.strokeStyle = INK; g.stroke();
    rr(g, bx + bw * 0.1, by + bh + h * 0.012, bw * 0.8, h * 0.02, 2); g.fillStyle = (r + i) % 3 ? '#3fdf6f' : '#ff4d4d'; g.fill(); }
  // coin slot + flap
  rr(g, x + w * 0.18, y - h * 0.4, w * 0.18, h * 0.12, w * 0.02); g.fillStyle = '#c9cdd8'; g.fill(); g.lineWidth = Math.max(1, s * 0.012); g.strokeStyle = INK; g.stroke();
  rr(g, x - w * 0.36, y - h * 0.2, w * 0.72, h * 0.12, w * 0.03); g.fillStyle = '#2a2638'; g.fill(); g.stroke();
  g.fillStyle = alpha('#ffffff', 0.18); g.beginPath(); g.moveTo(x - w * 0.42, y - h * 0.94); g.lineTo(x - w * 0.2, y - h * 0.94); g.lineTo(x - w * 0.42, y - h * 0.6); g.closePath(); g.fill();
}
// recycling box beside a vending machine (front view). label: 'かん・びん' or 'ペットボトル'
export function recycleBox(g, x, y, s, o = {}) {
  const w = 0.42 * s, h = 0.78 * s, col = o.color || '#3d7be0';
  g.fillStyle = alpha('#000', 0.3); g.beginPath(); g.ellipse(x, y, w * 0.7, w * 0.14, 0, 0, 7); g.fill();
  rr(g, x - w / 2, y - h, w, h, w * 0.12); g.fillStyle = col; g.fill(); g.lineWidth = Math.max(2, s * 0.018); g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.ellipse(x, y - h * 0.8, w * 0.2, w * 0.2, 0, 0, 7); g.fillStyle = '#1b1a22'; g.fill();
  rr(g, x - w * 0.4, y - h * 0.55, w * 0.8, h * 0.3, w * 0.06); g.fillStyle = '#ffffff'; g.fill();
  g.save(); g.fillStyle = INK; g.font = `700 ${w * 0.17}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.label || 'ペットボトル', x, y - h * 0.4); g.restore();
}
// PET bottle prop (screen space): x, y = centre, s = height in px, rot radians, crushed 0..1
export function bottle(g, x, y, s, rot = 0, o = {}) {
  g.save(); g.translate(x, y); g.rotate(rot); const w = s * 0.34, h = s, lw = Math.max(1.5, s * 0.045);
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.moveTo(-w / 2, h / 2); g.lineTo(-w / 2, -h * 0.12); g.quadraticCurveTo(-w / 2, -h * 0.3, -w * 0.18, -h * 0.36); g.lineTo(-w * 0.18, -h * 0.42); g.lineTo(w * 0.18, -h * 0.42); g.lineTo(w * 0.18, -h * 0.36); g.quadraticCurveTo(w / 2, -h * 0.3, w / 2, -h * 0.12); g.lineTo(w / 2, h / 2); g.closePath();
  g.fillStyle = 'rgba(200,235,255,.85)'; g.fill(); g.stroke();
  rr(g, -w * 0.22, -h * 0.52, w * 0.44, h * 0.12, w * 0.06); g.fillStyle = o.cap || '#3d7be0'; g.fill(); g.stroke();
  g.fillStyle = o.label || '#3fbf5f'; g.fillRect(-w / 2 + lw / 2, -h * 0.02, w - lw, h * 0.26); g.strokeRect(-w / 2 + lw / 2, -h * 0.02, w - lw, h * 0.26);
  g.fillStyle = alpha('#ffffff', 0.6); g.fillRect(-w * 0.32, -h * 0.25, w * 0.1, h * 0.2);
  g.restore();
}
