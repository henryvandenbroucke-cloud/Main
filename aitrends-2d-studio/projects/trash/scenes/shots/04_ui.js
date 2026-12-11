// Graphic shots: s03 globe → Japan, s06 tourist-survey podium, s10 memorial (13 candles), s11 people grid,
// s14 X-ray of a closed bin, s28 YES/NO comment buttons, s29 toon Tokyo map with "?" pins.
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, shade, mix, rr, linGrad, radGrad, glow, rng, FONTS } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { INK } from '../lib/bean.js';
import { outlinedText, popK, popAt, card, sunburst } from '../lib/ui.js';
import { candle, chrysanthemum, binIcon, magnifier, trashItem } from '../lib/ui2.js';
import { JP } from '../sets/street.js';

const W = () => E.W, H = () => E.H;
const D2R = Math.PI / 180;

// ---------------------------------------------------------------- globe data (very simplified lon/lat outlines)
const LAND_RAW = [
  // Asia + Europe east (one blob)
  [[105, 10], [109, 12], [109, 18], [110.5, 20.5], [113, 22], [117, 23.5], [119.5, 26], [121.5, 28.5], [122, 31], [121, 32.5], [120, 34.5], [119.2, 35], [120.5, 36.5], [122.5, 37.3], [121, 37.8], [118, 38], [117.6, 39], [119, 39.5], [121.5, 40.8], [122.5, 40], [124.3, 39.9], [125.2, 38.5], [126.6, 37.5], [126.4, 35], [126.8, 34.5], [128.5, 35], [129.4, 35.5], [129.5, 36.8], [128.4, 38.6], [127.5, 39.8], [129.7, 40.8], [130.7, 42.3], [133, 42.8], [135.5, 43.8], [138.5, 47], [140.5, 50], [141.4, 53], [137, 54], [135.5, 54.5], [140, 57], [145, 59.5], [150, 59.5], [155, 59], [156, 57], [156.5, 51], [158.5, 52.5], [162, 56], [163, 59], [165, 62], [170, 60], [178, 63], [180, 66], [180, 72], [140, 72], [110, 76], [80, 73], [60, 70], [40, 67], [30, 70], [28, 60], [28, 46], [36, 42], [40, 40], [36, 36.5], [36, 33], [48, 30], [50, 26.5], [51, 24.5], [56.5, 26], [59.5, 22.5], [57, 25.5], [61, 25], [65, 25], [67, 24], [72, 21], [73, 16], [77, 8], [80, 10], [80, 15], [85, 20], [90, 22], [92, 21], [94, 17], [97, 16], [98, 9], [100, 13], [103, 8.5], [105, 10]],
  // Arabia
  [[36, 33], [35, 28], [39, 22], [43, 13], [45, 12.8], [52, 16], [59.5, 22.5], [56.5, 26], [51, 24.5], [50, 26.5], [48, 30]],
  // Africa
  [[-17, 21], [-16, 12], [-12, 6], [-5, 5], [5, 4.5], [9, 4], [9.5, 1], [12, -5], [13.5, -12], [12, -17], [15, -27], [18, -34.5], [20, -34.8], [25.5, -34], [33, -26], [35.5, -24], [35, -18], [40, -15], [40.5, -10.5], [39, -6], [41, -1.5], [47, 4], [51, 11.8], [43.5, 11.5], [39, 16], [37, 21], [34, 27], [32.5, 30], [29, 31], [20, 32], [10, 34], [10, 37], [3, 36.8], [-6, 35.8], [-10, 30], [-13, 27]],
  [[44, -25], [47, -25], [50.4, -15.5], [49.5, -12], [47.5, -14.5], [44, -17]],                       // Madagascar
  [[80, 6], [81.8, 7.5], [81, 9.6], [79.8, 8.2]],                                                     // Sri Lanka
  [[114, -22], [114, -26], [115, -34], [118, -35], [123, -34], [129, -31.5], [131, -31.5], [135, -34.5], [138, -35.5], [140, -38], [144, -38.5], [147, -38], [150, -37.5], [153, -32], [153.5, -28], [153, -25], [149, -21], [146, -18.5], [145.5, -15], [143.5, -14], [142.5, -10.7], [141.5, -13], [141.5, -16.5], [139.5, -17.5], [136, -15], [137, -12], [136, -12], [132, -11.3], [130, -13], [129.5, -15], [127, -14], [125, -15], [122, -17.5], [121, -19.5], [117, -20.5]],
  [[145, -41], [148, -41], [148, -43.2], [146.5, -43.6], [145, -42.5]],                               // Tasmania
  [[166.5, -46], [172.7, -40.5], [174.5, -41.3], [171, -44.5], [169, -46.6]],                          // NZ south
  [[172.7, -34.5], [178.5, -37.7], [175.3, -41.6], [173.8, -39.3]],                                   // NZ north
  [[109, 1.5], [110, -1.5], [111, -3], [114, -3.8], [116, -3.5], [116.5, -1], [117.8, 1], [119, 5], [117, 7], [115.5, 5], [113, 3.3], [111, 1.8]], // Borneo
  [[95.3, 5.5], [97.5, 5.2], [100.5, 2], [104, -1], [106, -3.5], [105.8, -5.8], [104.5, -5.8], [102, -4], [100, -1], [98.5, 1.5]],             // Sumatra
  [[105.2, -6.8], [106, -6], [108, -6.3], [111, -6.4], [114.5, -7.7], [114.3, -8.6], [111, -8.2], [108, -7.8], [106, -7.4]],                    // Java
  [[119.5, -5.5], [120.5, 0.8], [124.5, 1.5], [121.5, -0.8], [123.3, -4.3], [121.5, -4.6], [120.5, -2]],                                        // Sulawesi
  [[131, -1], [134, -0.8], [136, -2.3], [138, -1.7], [141, -2.6], [145, -4.2], [147.5, -6], [150, -10.5], [147, -10], [146, -8.2], [144, -7.7], [141, -9], [138.5, -8.4], [137.5, -5], [135, -4.5], [132.5, -3.9], [132, -2.6]], // New Guinea
  [[120, 18.5], [122.2, 18.5], [122, 16.5], [121.5, 14.3], [124, 13], [123.5, 12.5], [121, 13.6], [120.5, 14.5], [119.8, 16.3]],             // Luzon
  [[122, 7], [124, 6], [126.2, 6.3], [126.5, 9], [125.2, 9.8], [123.5, 8.5], [122.2, 7.8]],                                                    // Mindanao
  [[142, 46], [143.5, 46.5], [143, 49.5], [144.5, 49], [143, 53], [142.7, 54.3], [142, 53.5], [142, 51], [141.8, 48.5]],                       // Sakhalin
  [[120.1, 23], [121, 25.2], [122, 25], [121.5, 23.5], [120.8, 22]],                                                                           // Taiwan
  [[108.7, 19], [110.5, 20.1], [111, 19.6], [110, 18.2], [109, 18.4]],                                                                         // Hainan
  [[-168, 65.5], [-165, 68.5], [-156, 71.3], [-141, 69.6], [-125, 70], [-110, 68], [-110, 50], [-124, 48], [-124, 40], [-117, 32.5], [-110, 23], [-105, 20], [-110, 30], [-115, 30], [-118, 34], [-123, 38], [-125, 50], [-130, 55], [-134, 58], [-138, 59], [-141, 60], [-148, 60], [-152, 59], [-158, 57], [-162, 55], [-157, 58.5], [-162, 59.5], [-165, 61], [-164, 63.5], [-161, 64.5]], // west N. America
];
const JAPAN_RAW = [
  [[130.9, 34.0], [131.5, 34.6], [132.5, 35.4], [133.5, 35.5], [135.2, 35.7], [136.0, 36.3], [136.8, 37.2], [137.3, 36.8], [138.5, 37.4], [139.5, 38.2], [139.9, 39.5], [140.0, 40.5], [140.3, 41.2], [141.2, 41.2], [141.5, 40.5], [142.0, 39.5], [141.5, 38.3], [141.0, 37.5], [140.9, 36.8], [140.6, 35.7], [140.0, 35.0], [139.7, 35.3], [139.2, 35.2], [138.8, 34.6], [138.2, 34.6], [137.0, 34.6], [136.8, 34.3], [136.0, 33.5], [135.2, 33.8], [135.1, 34.4], [134.2, 34.6], [133.0, 34.3], [132.0, 33.9], [131.0, 33.9]],
  [[140.0, 41.5], [140.0, 42.4], [139.8, 42.6], [140.5, 43.2], [141.4, 43.4], [141.7, 44.3], [141.8, 45.3], [142.5, 45.3], [143.8, 44.2], [145.3, 44.3], [145.2, 43.3], [144.0, 42.9], [143.2, 41.9], [141.8, 42.6], [141.0, 41.8]],
  [[129.8, 33.2], [130.2, 33.9], [131.0, 33.9], [131.9, 33.3], [131.7, 32.4], [131.3, 31.4], [130.7, 31.0], [130.2, 31.3], [130.3, 32.2], [129.8, 32.7]],
  [[132.5, 33.0], [132.7, 33.9], [133.6, 34.2], [134.6, 34.2], [134.7, 33.8], [134.2, 33.2], [133.2, 33.3], [132.9, 32.8]],
  [[127.6, 26.1], [128.3, 26.9], [128.0, 26.6]],
];
function densify(poly, step = 1.5) {
  const out = [];
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let k = 0; k < n; k++) out.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); }
  return out;
}
const LAND = LAND_RAW.map(p => densify(p, 2));
const JAPAN = JAPAN_RAW.map(p => densify(p, 0.6));

function ortho(lon, lat, o) {
  const l = lon * D2R, p = lat * D2R, l0 = o.lon * D2R, p0 = o.lat * D2R, cp = Math.cos(p), dl = l - l0;
  let x = cp * Math.sin(dl), y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * cp * Math.cos(dl);
  const z = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * cp * Math.cos(dl);
  if (z < 0) { const m = Math.hypot(x, y) || 1; x /= m; y /= m; }
  return [o.cx + x * o.R, o.cy - y * o.R, z];
}
function polyPath(g, poly, o) {
  let vis = false; g.beginPath();
  poly.forEach((q, i) => { const [x, y, z] = ortho(q[0], q[1], o); if (z > 0) vis = true; i ? g.lineTo(x, y) : g.moveTo(x, y); });
  g.closePath(); return vis;
}
function graticule(g, o) {
  g.strokeStyle = alpha('#ffffff', 0.13); g.lineWidth = Math.max(1, o.R * 0.003);
  const line = (pts) => { let on = false; g.beginPath(); for (const [lo, la] of pts) { const [x, y, z] = ortho(lo, la, o); if (z > 0.02) { on ? g.lineTo(x, y) : g.moveTo(x, y); on = true; } else on = false; } g.stroke(); };
  for (let lo = -180; lo < 180; lo += 20) line(Array.from({ length: 61 }, (_, i) => [lo, -90 + i * 3]));
  for (let la = -60; la <= 60; la += 20) line(Array.from({ length: 121 }, (_, i) => [-180 + i * 3, la]));
}
function globe(g, t, o, jK) {
  const { cx, cy, R } = o;
  glow(g, cx, cy, R * 1.35, '#5fb8ff', 0.35);
  // ocean
  g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = radGrad(g, cx - R * 0.35, cy - R * 0.4, R * 0.05, R * 1.25, ['#7fd6ff', '#2f8ff0', '#1a4fb8', '#0f2f7a']); g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
  graticule(g, o);
  const lw = Math.max(2, R * 0.006);
  g.lineJoin = 'round';
  for (const p of LAND) { if (!polyPath(g, p, o)) continue; g.fillStyle = '#7ed957'; g.fill(); g.lineWidth = lw; g.strokeStyle = shade('#2f7a3a', -0.1); g.stroke(); }
  for (const p of JAPAN) { if (!polyPath(g, p, o)) continue; g.fillStyle = mix('#7ed957', '#ff5d73', jK); g.fill(); g.lineWidth = lw * (1 + jK * 0.6); g.strokeStyle = jK > 0.5 ? '#ffffff' : '#2f7a3a'; g.stroke(); }
  // drifting cloud wisps
  const rn = rng(17);
  for (let i = 0; i < 16; i++) { const lo = rn() * 360 - 180 + t * 6, la = rn() * 120 - 60, [x, y, z] = ortho(lo, la, o); if (z < 0.15) continue;
    const s = R * (0.05 + rn() * 0.06); g.fillStyle = alpha('#ffffff', 0.55 * z); g.beginPath(); g.ellipse(x, y, s * 1.8, s * 0.55 * z + s * 0.1, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + s * 0.8, y - s * 0.25, s, s * 0.45 * z + s * 0.08, 0, 0, 7); g.fill(); }
  // sphere shading (lit from top-left) + rim
  g.fillStyle = radGrad(g, cx - R * 0.4, cy - R * 0.45, R * 0.1, R * 1.5, ['rgba(255,255,255,.18)', 'rgba(255,255,255,0)', 'rgba(8,10,40,.45)']); g.fillRect(cx - R, cy - R, R * 2, R * 2);
  g.restore();
  g.beginPath(); g.arc(cx, cy, R, 0, 7); g.lineWidth = Math.max(4, R * 0.014); g.strokeStyle = INK; g.stroke();
  g.lineWidth = Math.max(2, R * 0.008); g.strokeStyle = alpha('#bfe8ff', 0.7); g.beginPath(); g.arc(cx, cy, R * 0.985, Math.PI * 1.05, Math.PI * 1.6); g.stroke();
}
// map pin with a Japanese flag (tip at x,y)
function flagPin(g, x, y, s) {
  g.save(); g.translate(x, y); g.lineJoin = 'round';
  g.fillStyle = alpha('#000', 0.3); g.beginPath(); g.ellipse(0, 0, s * 0.22, s * 0.07, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-s * 0.18, -s * 0.35, -s * 0.42, -s * 0.55, -s * 0.42, -s * 0.85); g.arc(0, -s * 0.85, s * 0.42, Math.PI, 0); g.bezierCurveTo(s * 0.42, -s * 0.55, s * 0.18, -s * 0.35, 0, 0); g.closePath();
  g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = s * 0.07; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#e8343a'; g.beginPath(); g.arc(0, -s * 0.85, s * 0.2, 0, 7); g.fill();
  g.restore();
}
function ribbon(g, x, y, w, h, label, fill, k = 1) {
  popAt(g, x, y, k, (g) => {
    g.lineJoin = 'round';
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(x + sd * (w / 2 - 20), y - h * 0.3); g.lineTo(x + sd * (w / 2 + 70), y - h * 0.3); g.lineTo(x + sd * (w / 2 + 40), y + h * 0.12); g.lineTo(x + sd * (w / 2 + 70), y + h * 0.55); g.lineTo(x + sd * (w / 2 - 20), y + h * 0.55); g.closePath(); g.fillStyle = shade(fill, -0.25); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
    card(g, x - w / 2, y - h / 2, w, h, { fill, r: 22, lw: 8 });
    outlinedText(g, label, x, y + 4, { size: h * 0.6, color: '#ffffff', sw: h * 0.13 });
  });
}

// ---------------------------------------------------------------- s03 "Japan is one of the cleanest countries on Earth"
registerShot('s03', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0a0e2e', '#1b1550', '#2a1a5e', '#0a0e2e']); g.fillRect(0, 0, E.W, E.H);
  FX.stars(g, t, { count: 180, area: [0, 0, E.W, E.H], seed: 12 });
  const spin = ease.out(prog(t, 0, 1.0)), zoom = ease.inOut(prog(t, 0.9, info.dur + 0.25));
  const o = { lon: lerp(62, 138, spin), lat: lerp(8, 36, spin), cx: E.W / 2, cy: lerp(830, 800, zoom), R: lerp(420, 1500, zoom) * (1 + 0.04 * prog(t, 0, 0.9)) };
  const jK = ease.out(prog(t, 0.14, 0.45));
  globe(g, t, o, jK);
  // shine sweep on "cleanest"
  const sw = prog(t, 0.72, 1.12);
  if (sw > 0 && sw < 1) { g.save(); g.beginPath(); g.arc(o.cx, o.cy, o.R, 0, 7); g.clip(); g.translate(o.cx + lerp(-1.4, 1.4, ease.inOut(sw)) * o.R, o.cy); g.rotate(0.5); g.globalCompositeOperation = 'lighter';
    g.fillStyle = linGrad(g, -o.R * 0.22, 0, o.R * 0.22, 0, ['rgba(255,255,255,0)', 'rgba(255,255,255,.55)', 'rgba(255,255,255,0)']); g.fillRect(-o.R * 0.22, -o.R * 2, o.R * 0.44, o.R * 4); g.restore(); }
  // Tokyo pin
  const [tx, ty, tz] = ortho(139.7, 35.7, o), pk = popK(t, 0.16, 0.3);
  if (tz > 0 && pk > 0) popAt(g, tx, ty, pk, (g) => flagPin(g, tx, ty, 150));
  // sparkles around Japan
  const rn = rng(5);
  for (let i = 0; i < 12; i++) { const t0 = 0.78 + i * 0.09, u = prog(t, t0, t0 + 0.45); const a = rn() * 6.28, d = 160 + rn() * 220;
    if (u > 0 && u < 1) FX.sparkle(g, tx + Math.cos(a) * d, ty - 90 + Math.sin(a) * d * 0.8, 26 + 40 * Math.sin(u * Math.PI), '#ffffff', Math.sin(u * Math.PI)); }
  // badge
  ribbon(g, E.W / 2, 250, 560, 120, 'SPOTLESS', '#3fbf5f', popK(t, 0.76, 0.32));
} });

// ---------------------------------------------------------------- s06 podium: tourists' #1 problem = no bins
function crowdIcon(g, x, y, s) {
  const cols = ['#ff6fa8', '#22b8e0', '#9ad13a', '#ffd23f', '#a58bff'];
  const pos = [[-0.62, 0.0, 0.8], [0.62, 0.0, 0.8], [-0.32, 0.05, 0.92], [0.32, 0.05, 0.92], [0, 0.1, 1.05]];
  pos.forEach(([dx, dy, sc], i) => { const px = x + dx * s, py = y + dy * s, k = s * sc * 0.55; g.lineWidth = s * 0.035; g.strokeStyle = INK;
    rr(g, px - k * 0.5, py - k * 0.95, k, k * 0.95, k * 0.4); g.fillStyle = cols[i]; g.fill(); g.stroke();
    g.beginPath(); g.arc(px, py - k * 1.25, k * 0.36, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.stroke();
    g.fillStyle = INK; for (const ex of [-0.12, 0.12]) { g.beginPath(); g.arc(px + ex * k, py - k * 1.26, k * 0.045, 0, 7); g.fill(); } });
}
function speechBubble(g, x, y, s, txt = '?!') {
  g.lineJoin = 'round'; g.beginPath(); g.ellipse(x, y - s * 0.62, s * 0.62, s * 0.44, 0, 0, 7); g.moveTo(x - s * 0.2, y - s * 0.25); g.lineTo(x - s * 0.36, y); g.lineTo(x - s * 0.02, y - s * 0.2);
  g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = s * 0.05; g.strokeStyle = INK; g.stroke();
  outlinedText(g, txt, x, y - s * 0.6, { size: s * 0.45, color: '#e8343a', sw: s * 0.06, shadow: false });
}
function noBin(g, x, y, s) {
  binIcon(g, x, y, s, { col: '#c9d2de', lid: '#8f9aa8' });
  const cy = y - s * 0.5, r = s * 0.66; g.lineCap = 'round';
  for (const [w, col] of [[s * 0.15, INK], [s * 0.09, '#ef3b3b']]) { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.arc(x, cy, r, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x - r * 0.7, cy - r * 0.7); g.lineTo(x + r * 0.7, cy + r * 0.7); g.stroke(); }
}
function podiumBlock(g, x, w, top, base, col, num) {
  g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x + 14, top - 34); g.lineTo(x + w - 14, top - 34); g.lineTo(x + w, top); g.lineTo(x, top); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = linGrad(g, 0, top, 0, base, ['#f1f3f8', '#d7dce6']); g.fillRect(x, top, w, base - top); g.strokeRect(x, top, w, base - top);
  g.beginPath(); g.arc(x + w / 2, top + 95, 62, 0, 7); g.fillStyle = col; g.fill(); g.lineWidth = 8; g.stroke();
  g.beginPath(); g.arc(x + w / 2, top + 95, 46, 0, 7); g.lineWidth = 4; g.strokeStyle = alpha('#ffffff', 0.6); g.stroke();
  outlinedText(g, num, x + w / 2, top + 98, { size: 78, color: '#ffffff', sw: 13, shadow: false });
}
registerShot('s06', { draw(g, t, info) {
  const imp = prog(t, 0.46, 0.85), [sx, sy] = t > 0.46 ? shake(t, 22 * (1 - imp), 34, 2) : [0, 0];
  const z = 1 + 0.06 * ease.inOut(t / info.dur);
  g.save(); g.translate(E.W / 2 + sx, 900 + sy); g.scale(z, z); g.translate(-E.W / 2, -900);
  sunburst(g, t, '#3d7be0', '#356fd2', E.W / 2, 760, 20);
  // header
  popAt(g, E.W / 2, 190, popK(t, 0, 0.3), (g) => { card(g, E.W / 2 - 340, 140, 680, 104, { r: 52 }); outlinedText(g, 'TOURIST SURVEY', E.W / 2, 194, { size: 60, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
  const base = 1800, rise = (t0) => ease.outBack(prog(t, t0, t0 + 0.28));
  const cols = [['#c0c7d4', '2', 90, 1110, 0.04], ['#ffc21f', '1', 390, 990, 0.1], ['#d98a4a', '3', 690, 1170, 0.0]];
  for (const [col, n, x, top, t0] of cols) { const tp = lerp(base + 40, top, rise(t0)); podiumBlock(g, x, 300, tp, base, col, n); }
  // #3 crowds, #2 talking to staff
  const k3 = popK(t, 0.12, 0.3), k2 = popK(t, 0.24, 0.3);
  popAt(g, 840, 1180, k3, (g) => crowdIcon(g, 840, 1172, 175));
  popAt(g, 240, 1110, k2, (g) => speechBubble(g, 250, 1110, 215));
  // labels + shares (JTA survey 2025-26), below the caption band
  const lab = (x, l1, l2, pct, k, col) => { if (k <= 0) return; const a = clamp(k); outlinedText(g, l1, x, 1450, { size: 40, color: INK, sw: 0.01, shadow: false, stroke: '#fff', a }); if (l2) outlinedText(g, l2, x, 1496, { size: 40, color: INK, sw: 0.01, shadow: false, stroke: '#fff', a }); outlinedText(g, pct, x, l2 ? 1570 : 1524, { size: 58, color: col, sw: 10, a }); };
  lab(840, 'CROWDS', '', '12.9%', k3, '#d98a4a');
  lab(240, 'TALKING', 'TO STAFF', '15.4%', k2, '#9aa3b8');
  lab(540, 'TOO FEW', 'BINS', '17.2%', popK(t, 0.5, 0.3), '#ef3b3b');
  // #1 slams down
  const fall = ease.in(prog(t, 0.26, 0.46)), by = lerp(-500, 975, fall);
  if (t > 0.26) {
    if (t > 0.46) { const sq = 1 - 0.18 * Math.sin(Math.PI * prog(t, 0.46, 0.62)); g.save(); g.translate(540, 975); g.scale(2 - sq, sq); g.translate(-540, -975); noBin(g, 540, 975, 300); g.restore(); }
    else noBin(g, 540, by, 300);
  }
  // impact: dust + burst lines
  const u = prog(t, 0.46, 0.9);
  if (u > 0 && u < 1) { g.save(); g.globalAlpha *= 1 - u; g.strokeStyle = '#ffffff'; g.lineCap = 'round'; g.lineWidth = 12;
    for (let i = 0; i < 10; i++) { const a = Math.PI + (i / 9) * Math.PI, r0 = 200 + 160 * ease.out(u), r1 = r0 + 90; g.beginPath(); g.moveTo(540 + Math.cos(a) * r0, 860 + Math.sin(a) * r0 * 0.8); g.lineTo(540 + Math.cos(a) * r1, 860 + Math.sin(a) * r1 * 0.8); g.stroke(); }
    for (let i = 0; i < 7; i++) { const dx = (i - 3) * 60 * (0.6 + ease.out(u)); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(540 + dx, 975 - 10 - 30 * ease.out(u) * (1 - Math.abs(i - 3) / 4), 30 * (1 - u * 0.6), 0, 7); g.fill(); }
    g.restore(); }
  ribbon(g, 540, 560, 540, 118, '#1 PROBLEM', '#ef3b3b', popK(t, 0.5, 0.3));
  // confetti
  if (t > 0.48) { const rn = rng(8); for (let i = 0; i < 46; i++) { const x0 = rn() * E.W, v = 500 + rn() * 500, ph = rn() * 6, tt = t - 0.48, y = -40 + tt * v - 200 * rn(), x = x0 + Math.sin(tt * 4 + ph) * 40;
    g.save(); g.translate(x, y); g.rotate(tt * 6 + ph); g.fillStyle = ['#ffd23f', '#ff6fa8', '#3fdf6f', '#ffffff', '#ff7a2a'][i % 5]; g.fillRect(-10, -6, 20, 12); g.restore(); } }
  g.restore();
} });

// ---------------------------------------------------------------- s10 memorial (respectful: no SFX, slow push, soft light)
registerShot('s10', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0b1222', '#141d33', '#0d1426']); g.fillRect(0, 0, E.W, E.H);
  const z = 1 + 0.05 * ease.inOut(t / info.dur);
  g.save(); g.translate(E.W / 2, 860); g.scale(z, z); g.translate(-E.W / 2, -860);
  glow(g, 540, 640, 520, '#8fa6d0', 0.16);
  // table surface
  g.fillStyle = linGrad(g, 0, 1040, 0, 1500, ['#1d2640', '#0e1424']); g.fillRect(-100, 1040, E.W + 200, 600);
  g.fillStyle = alpha('#9fb4d8', 0.12); g.fillRect(-100, 1040, E.W + 200, 4);
  // vase + flower
  chrysanthemum(g, 540, 600, 118, lerp(0.88, 1, ease.out(prog(t, 0, 1.4))));
  g.fillStyle = linGrad(g, 490, 0, 590, 0, ['rgba(200,220,240,.28)', 'rgba(230,240,255,.42)', 'rgba(170,190,220,.22)']); rr(g, 495, 880, 90, 180, 30); g.fill(); g.lineWidth = 3; g.strokeStyle = alpha('#dfe8f8', 0.5); g.stroke();
  // 13 candles in a shallow arc, lit one by one
  const order = Array.from({ length: 13 }, (_, i) => i).sort((a, b) => Math.abs(b - 6) - Math.abs(a - 6));
  for (const i of order) { const d = Math.abs(i - 6), x = 540 + (i - 6) * 76, y = 1215 - d * d * 2.6, s = 74 * (1 - d * 0.025);
    const lit = ease.out(prog(t, 0.12 + i * 0.095, 0.32 + i * 0.095)); candle(g, x, y, s, lit, t, i); }
  // "13"
  const a = ease.out(prog(t, 0.05, 0.6));
  g.save(); g.globalAlpha *= a; g.fillStyle = '#eef2fa'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 190px "${FONTS.title}"`; g.fillText('13', 540, 250 + 10 * (1 - a));
  g.globalAlpha *= ease.out(prog(t, 0.35, 0.9)); g.font = `600 52px "${FONTS.title}"`; g.fillStyle = '#9fb4d8'; g.fillText('LIVES LOST', 540, 372); g.restore();
  g.restore();
  FX.dust(g, t, { count: 26, color: '#ffe2a8', a: 0.2, size: 2, speed: 6, seed: 3 });
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.45, E.H * 0.3, E.H * 0.8, ['rgba(0,0,0,0)', 'rgba(0,0,0,.55)']); g.fillRect(0, 0, E.W, E.H);
} });

// ---------------------------------------------------------------- s11 "Thousands were hurt" — icons fill a grid, counter to 5,800+
function softPerson(g, x, y, s, col) {
  g.fillStyle = col; g.beginPath(); g.arc(x, y - s * 0.66, s * 0.22, 0, 7); g.fill();
  rr(g, x - s * 0.3, y - s * 0.4, s * 0.6, s * 0.48, s * 0.22); g.fill();
}
registerShot('s11', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#0d1426', '#16203a', '#0d1426']); g.fillRect(0, 0, E.W, E.H);
  const z = 1.02 + 0.05 * ease.inOut(t / info.dur);
  g.save(); g.translate(E.W / 2, 820); g.scale(z, z); g.translate(-E.W / 2, -820);
  const cols = 10, rows = 8, sp = 98, x0 = E.W / 2 - (cols - 1) * sp / 2 - sp / 4, y0 = 500;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const dx = c - (cols - 1) / 2, dy = r - (rows - 1) / 2, d = Math.hypot(dx, dy * 1.1) / 7.5, t0 = 0.08 + d * 0.62 + ((r * 7 + c * 13) % 5) * 0.012;
    const k = ease.outBack(prog(t, t0, t0 + 0.22)); if (k <= 0) continue;
    const x = x0 + c * sp + (r % 2) * sp / 2, y = y0 + r * sp + 40, col = mix('#c7d4ea', '#8fa6d0', ((r * 3 + c * 5) % 7) / 7);
    g.save(); g.translate(x, y); g.scale(k, k); softPerson(g, 0, 0, 74, col); g.restore();
  }
  // soft fade at the grid edges
  g.restore();
  g.fillStyle = linGrad(g, 0, 1150, 0, 1330, ['rgba(13,20,38,0)', 'rgba(13,20,38,1)']); g.fillRect(0, 1150, E.W, 800);
  const n = Math.round(5800 * ease.out(prog(t, 0.1, 0.95)) / 100) * 100;
  g.save(); g.fillStyle = '#eef2fa'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 150px "${FONTS.title}"`;
  g.fillText(n.toLocaleString('en-US') + (t > 0.95 ? '+' : ''), 540, 250);
  g.font = `600 54px "${FONTS.title}"`; g.fillStyle = '#9fb4d8'; g.globalAlpha *= ease.out(prog(t, 0.2, 0.6)); g.fillText('INJURED', 540, 372); g.restore();
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.45, E.H * 0.3, E.H * 0.85, ['rgba(0,0,0,0)', 'rgba(0,0,0,.5)']); g.fillRect(0, 0, E.W, E.H);
} });

// ---------------------------------------------------------------- s14 X-ray scan of a closed bin
const XR = '#7fe8ff';
function bigBin(g, x, y, w, h, xray) {
  const L = x - w / 2, T = y - h; g.lineJoin = 'round';
  if (!xray) {
    g.fillStyle = alpha('#000', 0.35); g.beginPath(); g.ellipse(x, y + 8, w * 0.6, 26, 0, 0, 7); g.fill();
    rr(g, L, T, w, h, 34); g.fillStyle = linGrad(g, L, 0, L + w, 0, ['#9aa6b8', '#c9d2de', '#8d98ab']); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
    rr(g, L - 20, T - 40, w + 40, 70, 24); g.fillStyle = '#5a6474'; g.fill(); g.stroke();
    // three closed slots
    for (const [i, lab] of [[-1, 'CANS'], [0, 'PAPER'], [1, 'OTHER']]) { const sx = x + i * w * 0.31; rr(g, sx - 55, T - 22, 110, 26, 13); g.fillStyle = '#2a2f3a'; g.fill(); g.lineWidth = 6; g.stroke();
      rr(g, sx - 70, T + 60, 140, 58, 14); g.fillStyle = ['#3d7be0', '#3fbf5f', '#ef4b4b'][i + 1]; g.fill(); g.lineWidth = 6; g.stroke(); outlinedText(g, lab, sx, T + 90, { size: 30, color: '#ffffff', sw: 6, shadow: false }); }
    g.strokeStyle = alpha(INK, 0.3); g.lineWidth = 5; for (const dx of [-0.16, 0.16]) { g.beginPath(); g.moveTo(x + dx * w, T + 160); g.lineTo(x + dx * w, y - 40); g.stroke(); }
    return;
  }
  // x-ray version
  g.strokeStyle = XR; g.lineWidth = 6; g.fillStyle = alpha(XR, 0.08);
  rr(g, L, T, w, h, 34); g.fill(); g.stroke(); rr(g, L - 20, T - 40, w + 40, 70, 24); g.stroke();
  g.lineWidth = 3; g.strokeStyle = alpha(XR, 0.35); for (const dx of [-1 / 3, 1 / 3]) { g.beginPath(); g.moveTo(x + dx * w, T + 40); g.lineTo(x + dx * w, y - 10); g.stroke(); }
}
function xrayItems(g, x, y, t, warn) {
  const st = (lw = 5, a = 0.16) => { g.lineWidth = lw; g.strokeStyle = XR; g.fillStyle = alpha(XR, a); g.fill(); g.stroke(); };
  g.lineJoin = 'round';
  // left: cans stacked
  for (const [dx, dy, r] of [[-200, -80, 0.1], [-150, -170, -0.3], [-215, -250, 0.4]]) { g.save(); g.translate(x + dx, y + dy); g.rotate(r); rr(g, -32, -55, 64, 110, 14); st(); g.beginPath(); g.ellipse(0, -55, 30, 9, 0, 0, 7); g.stroke(); g.restore(); }
  // middle: crumpled paper + cup
  g.save(); g.translate(x - 10, y - 110); g.rotate(-0.2); g.beginPath(); g.moveTo(-60, -30); g.lineTo(-20, -60); g.lineTo(40, -40); g.lineTo(65, 10); g.lineTo(20, 50); g.lineTo(-50, 35); g.closePath(); st(4); g.restore();
  g.save(); g.translate(x + 10, y - 260); g.rotate(0.25); g.beginPath(); g.moveTo(-45, -60); g.lineTo(45, -60); g.lineTo(32, 60); g.lineTo(-32, 60); g.closePath(); st(); g.restore();
  // right: a bottle lying down
  g.save(); g.translate(x + 190, y - 90); g.rotate(1.25); g.beginPath(); g.moveTo(-30, 80); g.lineTo(-30, -20); g.quadraticCurveTo(-30, -50, -12, -60); g.lineTo(-12, -80); g.lineTo(12, -80); g.lineTo(12, -60); g.quadraticCurveTo(30, -50, 30, -20); g.lineTo(30, 80); g.closePath(); st(); g.restore();
  // the mystery box
  const pul = 1 + 0.04 * Math.sin(t * 14), col = warn ? '#ff4d4d' : '#ffd23f';
  g.save(); g.translate(x + 150, y - 300); g.scale(pul, pul); g.rotate(-0.12);
  if (warn) glow(g, 0, 0, 220, '#ff3b3b', 0.5 * warn);
  rr(g, -80, -70, 160, 140, 12); g.lineWidth = 7; g.strokeStyle = col; g.fillStyle = alpha(col, 0.18); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-80, -20); g.lineTo(80, -20); g.stroke();
  outlinedText(g, '?', 0, 22, { size: 110, color: col, sw: 0.01, shadow: false, stroke: col });
  g.restore();
}
registerShot('s14', { draw(g, t, info) {
  const z = 1 + 0.07 * ease.inOut(t / info.dur);
  g.fillStyle = '#081a33'; g.fillRect(0, 0, E.W, E.H);
  g.save(); g.translate(E.W / 2, 850); g.scale(z, z); g.translate(-E.W / 2, -850);
  g.strokeStyle = alpha('#2a6aa8', 0.35); g.lineWidth = 2; for (let x = -60; x < E.W + 60; x += 60) { g.beginPath(); g.moveTo(x, -100); g.lineTo(x, E.H + 100); g.stroke(); } for (let y = -60; y < E.H + 60; y += 60) { g.beginPath(); g.moveTo(-100, y); g.lineTo(E.W + 100, y); g.stroke(); }
  const bx = 540, by = 1220, bw = 640, bh = 720, top = by - bh - 60, scanY = lerp(top - 20, by + 30, ease.inOut(prog(t, 0.1, 1.3)));
  const warn = ease.out(prog(t, 1.68, 1.9));
  // un-scanned part (below the line): the real bin
  g.save(); g.beginPath(); g.rect(-200, scanY, E.W + 400, E.H); g.clip(); bigBin(g, bx, by, bw, bh, false); g.restore();
  // scanned part: x-ray view
  g.save(); g.beginPath(); g.rect(-200, -200, E.W + 400, scanY + 200); g.clip(); bigBin(g, bx, by, bw, bh, true); g.save(); g.translate(bx, by - 20); g.scale(1.22, 1.22); g.translate(-bx, -(by - 20)); xrayItems(g, bx, by - 20, t, warn); g.restore(); g.restore();
  // scan bar
  if (t < 1.42) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = linGrad(g, 0, scanY - 60, 0, scanY + 8, ['rgba(127,232,255,0)', 'rgba(127,232,255,.45)', 'rgba(255,255,255,.9)']); g.fillRect(bx - bw * 0.75, scanY - 60, bw * 1.5, 68); g.restore();
    rr(g, bx - bw * 0.8, scanY - 8, bw * 1.6, 16, 8); g.fillStyle = '#e9fbff'; g.fill(); }
  g.restore();
  // chips
  const k1 = popK(t, 0.05, 0.3) * (1 - ease.in(prog(t, 1.55, 1.7)));
  popAt(g, 540, 230, k1, (g) => { card(g, 540 - 230, 182, 460, 96, { r: 48, fill: '#0f2b4d' }); outlinedText(g, 'X-RAY', 540, 232, { size: 58, color: XR, sw: 10, shadow: false }); });
  const k2 = popK(t, 1.68, 0.3);
  popAt(g, 540, 250, k2, (g) => { g.lineJoin = 'round'; g.beginPath(); g.moveTo(540, 130); g.lineTo(660, 330); g.lineTo(420, 330); g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); outlinedText(g, '!', 540, 262, { size: 130, color: INK, sw: 0.01, shadow: false, stroke: '#ffd23f' }); });
  if (warn > 0) { const fl = 0.5 + 0.5 * Math.sin((t - 1.68) * 18); g.save(); g.globalAlpha *= warn * (0.35 + 0.35 * fl); g.lineWidth = 40; g.strokeStyle = '#ff3b3b'; g.strokeRect(0, 0, E.W, E.H); g.restore(); }
} });

// ---------------------------------------------------------------- s28 "Comment yes or no"
function hand(g, x, y, s, press = 0) {
  g.save(); g.translate(x, y); g.rotate(-0.35); g.scale(s * (1 - press * 0.12), s * (1 - press * 0.12)); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = '#ffd9b8';
  rr(g, -18, -10, 36, 96, 18); g.fill(); g.stroke();               // index finger (tip at 0,-10)
  rr(g, -46, 50, 100, 100, 34); g.fill(); g.stroke();              // fist
  for (const dy of [72, 100, 126]) { g.beginPath(); g.moveTo(20, dy); g.lineTo(52, dy); g.stroke(); }
  rr(g, -40, 140, 88, 50, 10); g.fillStyle = '#3d7be0'; g.fill(); g.stroke(); // sleeve
  g.restore();
}
function voteButton(g, x, y, w, h, label, col, icon, count, press) {
  const s = 1 - press * 0.05;
  popAt(g, x, y, s, (g) => {
    rr(g, x - w / 2 + 6, y - h / 2 + 14, w, h, h / 2); g.fillStyle = shade(col, -0.35); g.fill();
    rr(g, x - w / 2, y - h / 2 + press * 8, w, h, h / 2); g.fillStyle = col; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    g.beginPath(); g.arc(x - w / 2 + h / 2 + 6, y + press * 8, h * 0.34, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 7; g.stroke();
    g.lineCap = 'round'; g.lineWidth = 14; g.strokeStyle = col; const ix = x - w / 2 + h / 2 + 6, iy = y + press * 8;
    g.beginPath(); if (icon === 'check') { g.moveTo(ix - 26, iy + 2); g.lineTo(ix - 6, iy + 22); g.lineTo(ix + 28, iy - 20); } else { g.moveTo(ix - 22, iy - 22); g.lineTo(ix + 22, iy + 22); g.moveTo(ix + 22, iy - 22); g.lineTo(ix - 22, iy + 22); } g.stroke();
    outlinedText(g, label, x + 30, y + 4 + press * 8, { size: h * 0.5, color: '#ffffff', sw: h * 0.1, shadow: false });
    outlinedText(g, count, x + w / 2 - 40, y + 6 + press * 8, { size: h * 0.24, color: '#ffffff', sw: h * 0.05, shadow: false, align: 'right' });
  });
}
registerShot('s28', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, E.W, E.H, ['#ffb3d1', '#c7a8ff', '#8fc8ff']); g.fillRect(0, 0, E.W, E.H);
  g.save(); g.globalAlpha *= 0.18; g.fillStyle = '#ffffff'; for (let i = -6; i < 16; i++) { const x = i * 140 + (t * 120) % 140; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 60, 0); g.lineTo(x + 60 - 700, E.H); g.lineTo(x - 700, E.H); g.closePath(); g.fill(); } g.restore();
  const z = 1 + 0.05 * ease.inOut(t / info.dur);
  g.save(); g.translate(E.W / 2, 800); g.scale(z, z); g.translate(-E.W / 2, -800);
  // header: the question
  popAt(g, 540, 330, popK(t, 0, 0.3), (g) => { card(g, 110, 230, 860, 200, { r: 44 });
    g.beginPath(); g.moveTo(200, 425); g.lineTo(170, 490); g.lineTo(270, 425); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.fillRect(190, 415, 90, 12);
    outlinedText(g, 'CARRY YOUR TRASH', 540, 300, { size: 62, color: INK, sw: 0.01, shadow: false, stroke: '#fff' });
    outlinedText(g, 'ALL DAY?', 540, 370, { size: 62, color: '#ff4d8a', sw: 0.01, shadow: false, stroke: '#fff' }); });
  // taps
  const tapY = prog(t, 0.5, 0.62), tapN = prog(t, 1.08, 1.2);
  const pY = Math.sin(Math.PI * tapY), pN = Math.sin(Math.PI * tapN);
  const cY = 1240 + Math.floor(80 * ease.out(prog(t, 0.55, 1.4))), cN = 870 + Math.floor(40 * ease.out(prog(t, 1.12, 1.4)));
  const kY = popK(t, 0.34, 0.3), kN = popK(t, 0.92, 0.3);
  popAt(g, 540, 680, kY, (g) => voteButton(g, 540, 680, 780, 190, 'YES', '#2fbf5a', 'check', `${(cY / 1000).toFixed(1)}K`, pY));
  popAt(g, 540, 960, kN, (g) => voteButton(g, 540, 960, 780, 190, 'NO', '#ef3b4b', 'x', `${cN}`, pN));
  // ripples
  for (const [t0, x, y] of [[0.56, 750, 690], [1.14, 755, 970]]) { const u = prog(t, t0, t0 + 0.4); if (u > 0 && u < 1) { g.lineWidth = 10 * (1 - u); g.strokeStyle = alpha('#ffffff', 1 - u); g.beginPath(); g.arc(x, y, 30 + 140 * ease.out(u), 0, 7); g.stroke(); } }
  // +1 floats
  for (const [t0, x, y] of [[0.58, 900, 590], [1.16, 900, 870]]) { const u = prog(t, t0, t0 + 0.6); if (u > 0 && u < 1) outlinedText(g, '+1', x, y - 120 * ease.out(u), { size: 70, color: '#ffd23f', sw: 12, a: 1 - ease.in(u) }); }
  // the finger
  const hx = t < 0.9 ? lerp(980, 760, ease.out(prog(t, 0.3, 0.5))) : lerp(760, 765, ease.inOut(prog(t, 0.9, 1.06))), hy = t < 0.9 ? lerp(1250, 705, ease.out(prog(t, 0.3, 0.5))) : lerp(705, 985, ease.inOut(prog(t, 0.86, 1.06)));
  if (t > 0.28) hand(g, hx + 4, hy + 10, 1.4, Math.max(pY, pN));
  g.restore();
} });

// ---------------------------------------------------------------- s29 toon map of Tokyo with "?" pins
const YAMA = Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2, r = 1 + 0.07 * Math.sin(3 * a + 0.6) + 0.04 * Math.cos(5 * a); return [300 * Math.cos(a) * r, -40 + 440 * Math.sin(a) * r]; });
const STATIONS = [['SHINJUKU', '新宿', Math.PI], ['SHIBUYA', '渋谷', Math.PI * 0.8], ['TOKYO', '東京', Math.PI * 0.06], ['UENO', '上野', -Math.PI * 0.27], ['IKEBUKURO', '池袋', -Math.PI * 0.72]];
const yamaAt = (a) => { const r = 1 + 0.07 * Math.sin(3 * a + 0.6) + 0.04 * Math.cos(5 * a); return [300 * Math.cos(a) * r, -40 + 440 * Math.sin(a) * r]; };
const PINS = [[-120, -230], [210, -60], [-470, 400], [60, 330], [-250, -560], [380, 230], [-40, 40], [150, -560], [-540, -270], [140, 620], [-180, 560], [520, -200]];
function tokyoMap(g, t) {
  g.fillStyle = '#f4ead0'; g.fillRect(-1400, -1600, 2800, 3200);
  // city blocks
  const rn = rng(31); g.fillStyle = '#eadcb8';
  for (let i = 0; i < 260; i++) { const x = -1100 + rn() * 2200, y = -1300 + rn() * 2600, w = 40 + rn() * 90, h = 30 + rn() * 70; rr(g, x, y, w, h, 8); g.fill(); }
  // bay + river
  g.fillStyle = '#7cc6f2'; g.strokeStyle = '#4a9ad0'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(1400, 120); g.bezierCurveTo(900, 200, 700, 420, 520, 520); g.bezierCurveTo(300, 640, 200, 820, -60, 900); g.bezierCurveTo(-300, 980, -500, 1150, -700, 1600); g.lineTo(1400, 1600); g.closePath(); g.fill(); g.stroke();
  g.lineCap = 'round'; g.lineJoin = 'round';
  const river = () => { g.beginPath(); g.moveTo(250, -1500); g.bezierCurveTo(500, -900, 300, -500, 470, -200); g.bezierCurveTo(600, 50, 420, 300, 520, 560); };
  river(); g.lineWidth = 64; g.strokeStyle = '#4a9ad0'; g.stroke(); river(); g.lineWidth = 50; g.strokeStyle = '#7cc6f2'; g.stroke();
  // waves in the bay
  g.strokeStyle = alpha('#ffffff', 0.7); g.lineWidth = 6; for (const [x, y] of [[700, 800], [450, 1050], [900, 600], [150, 1200]]) { const dx = Math.sin(t * 2 + x) * 10; g.beginPath(); g.moveTo(x - 40 + dx, y); g.quadraticCurveTo(x - 20 + dx, y - 14, x + dx, y); g.quadraticCurveTo(x + 20 + dx, y + 14, x + 40 + dx, y); g.stroke(); }
  outlinedText(g, 'TOKYO BAY', 330, 1130, { size: 54, color: '#ffffff', sw: 10, stroke: '#3a86c0', shadow: false });
  // parks
  for (const [x, y, w, h, lab] of [[90, -60, 170, 150, '皇居'], [-420, 120, 150, 170, ''], [150, -470, 150, 130, ''], [-60, 520, 120, 100, '']]) { rr(g, x, y, w, h, 40); g.fillStyle = '#9ad86a'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#5fae46'; g.stroke();
    for (let i = 0; i < 4; i++) { g.fillStyle = '#6fbf4f'; g.beginPath(); g.arc(x + 30 + (i % 2) * (w - 60), y + 30 + Math.floor(i / 2) * (h - 60), 18, 0, 7); g.fill(); } }
  // roads
  g.strokeStyle = '#ffffff'; g.lineWidth = 26; for (const [a, b] of [[[-1200, -200], [1200, 100]], [[-300, -1400], [200, 1400]], [[-1200, 700], [600, -1400]], [[-900, -1100], [900, 900]]]) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = 32; g.strokeStyle = '#d9c9a2'; g.stroke(); g.lineWidth = 22; g.strokeStyle = '#ffffff'; g.stroke(); }
  // Yamanote loop (green line)
  g.beginPath(); YAMA.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.lineWidth = 30; g.strokeStyle = INK; g.stroke(); g.lineWidth = 20; g.strokeStyle = '#7ac943'; g.stroke();
  g.setLineDash([20, 20]); g.lineDashOffset = -t * 60; g.lineWidth = 5; g.strokeStyle = alpha('#ffffff', 0.8); g.stroke(); g.setLineDash([]);
  for (const [en, jp, a] of STATIONS) { const [x, y] = yamaAt(a); g.beginPath(); g.arc(x, y, 22, 0, 7); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    const lx = x + (Math.cos(a) > 0.3 ? 120 : Math.cos(a) < -0.3 ? -120 : 0), ly = y + (Math.abs(Math.cos(a)) <= 0.3 ? -60 : -50);
    card(g, lx - 100, ly - 36, 200, 72, { r: 20, lw: 5, shadowY: 5 }); g.save(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 26px "${FONTS.title}"`; g.fillText(en, lx, ly - 12); g.font = `700 24px ${JP}`; g.fillText(jp, lx, ly + 16); g.restore(); }
}
function qPin(g, x, y, s, col = '#ef3b4b') {
  g.save(); g.translate(x, y); g.lineJoin = 'round';
  g.fillStyle = alpha('#000', 0.25); g.beginPath(); g.ellipse(0, 0, s * 0.25, s * 0.08, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-s * 0.18, -s * 0.35, -s * 0.42, -s * 0.55, -s * 0.42, -s * 0.85); g.arc(0, -s * 0.85, s * 0.42, Math.PI, 0); g.bezierCurveTo(s * 0.42, -s * 0.55, s * 0.18, -s * 0.35, 0, 0); g.closePath();
  g.fillStyle = col; g.fill(); g.lineWidth = s * 0.07; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(0, -s * 0.85, s * 0.26, 0, 7); g.fillStyle = '#ffffff'; g.fill();
  outlinedText(g, '?', 0, -s * 0.83, { size: s * 0.42, color: col, sw: 0.01, shadow: false, stroke: col });
  g.restore();
}
registerShot('s29', { draw(g, t, info) {
  const z = lerp(0.9, 1.02, ease.inOut(t / info.dur)), mx = lerp(30, -10, ease.inOut(t / info.dur)), my = lerp(60, 0, ease.inOut(t / info.dur));
  const M = (x, y) => [E.W / 2 + (x - mx) * z, 800 + (y - my) * z];
  g.save(); g.translate(E.W / 2, 800); g.scale(z, z); g.translate(-mx, -my); tokyoMap(g, t); g.restore();
  // pins drop in
  PINS.forEach(([px, py], i) => { const t0 = 0.22 + i * 0.1, u = prog(t, t0, t0 + 0.3); if (u <= 0) return; const [x, y] = M(px, py), drop = (1 - ease.outBack(u)) * -160, sq = 1 + 0.15 * Math.sin(Math.PI * prog(t, t0 + 0.22, t0 + 0.4));
    g.save(); g.globalAlpha *= clamp(u * 3); g.translate(x, y); g.scale(1 / sq, sq); qPin(g, 0, drop, 110); g.restore(); });
  // magnifier roams the map from "find"
  const mu = prog(t, 0.6, info.dur);
  if (mu > 0) { const path = [[1200, 500], [760, 560], [420, 380], [600, 760], [330, 980], [560, 700]], seg = mu * (path.length - 1), i = Math.min(path.length - 2, Math.floor(seg)), f = ease.inOut(seg - i);
    const x = lerp(path[i][0], path[i + 1][0], f), y = lerp(path[i][1], path[i + 1][1], f), R = 150;
    const inside = (g) => { g.save(); g.translate(0, 0); const wx = mx + (x - E.W / 2) / z, wy = my + (y - 800) / z; g.scale(z * 1.9, z * 1.9); g.translate(-wx, -wy); tokyoMap(g, t); g.restore(); };
    g.save(); g.translate(x, y); magnifier(g, 0, 0, R, -0.75 + Math.sin(t * 3) * 0.08, inside); g.restore(); }
  // title
  popAt(g, 540, 200, popK(t, 1.7, 0.32), (g) => { card(g, 540 - 300, 140, 600, 120, { r: 60 }); g.save(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 70px "${FONTS.title}"`; g.fillText('TOKYO', 450, 202); g.font = `700 62px ${JP}`; g.fillText('東京', 660, 202); g.restore(); });
} });
