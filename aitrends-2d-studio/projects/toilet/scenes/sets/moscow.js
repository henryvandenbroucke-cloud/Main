// sets/moscow.js — winter Moscow, 1698–1705, as flat parallax layers: a peach dawn sky, colourful onion domes on the
// horizon, the red city wall with a gate tower (tented green roof, eagle spire, arched passage), snowy ground with
// sledge ruts, log izbas with carved window frames on both sides, a fence and snowbanks in front, falling snow.
// cam = { x, y, z, cy }: layers move by their depth d (0 = sky, 1 = foreground). Feet stand on GY.
import { E, clamp, lerp, ease, alpha, shade, rr, linGrad, radGrad, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { INK } from '../lib/bean.js';

export const GY = 1250, GATE_X = 540;
export function layer(g, cam, d, fn) {
  const cx = E.W / 2, cy = cam.cy ?? E.H * 0.5, z = 1 + ((cam.z ?? 1) - 1) * d;
  g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx - (cam.x || 0) * d, -cy - (cam.y || 0) * d); fn(g); g.restore();
}
// whole-frame zoom around a point (for push-ins on top of the parallax camera)
export function zoomAt(g, x, y, z, fn, tx = x, ty = y) { g.save(); g.translate(tx, ty); g.scale(z, z); g.translate(-x, -y); fn(g); g.restore(); }

// ---- pieces ----
export function onionDome(g, x, y, w, col, o = {}) {   // y = base of the drum
  const h = w * 1.25, drum = w * 0.9;
  g.fillStyle = o.drum || '#f2e6d0'; g.fillRect(x - w * 0.36, y - drum, w * 0.72, drum); g.strokeStyle = INK; g.lineWidth = Math.max(2, w * 0.05); g.strokeRect(x - w * 0.36, y - drum, w * 0.72, drum);
  if (o.windows !== false) { g.fillStyle = '#3a2a3a'; for (const dx of [-0.16, 0.16]) { rr(g, x + dx * w - w * 0.06, y - drum * 0.75, w * 0.12, drum * 0.4, w * 0.06); g.fill(); } }
  const by = y - drum;
  g.beginPath(); g.moveTo(x - w * 0.4, by); g.bezierCurveTo(x - w * 0.75, by - h * 0.35, x - w * 0.45, by - h * 0.7, x, by - h); g.bezierCurveTo(x + w * 0.45, by - h * 0.7, x + w * 0.75, by - h * 0.35, x + w * 0.4, by); g.closePath();
  g.fillStyle = linGrad(g, x - w * 0.6, 0, x + w * 0.6, 0, [shade(col, 0.25), col, shade(col, -0.3)]); g.fill(); g.stroke();
  if (o.stripes) { g.save(); g.clip(); g.strokeStyle = o.stripes; g.lineWidth = w * 0.12; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(x + i * w * 0.22 - w * 0.4, by); g.quadraticCurveTo(x + i * w * 0.1, by - h * 0.5, x + w * 0.05, by - h); g.stroke(); } g.restore(); g.beginPath(); g.moveTo(x - w * 0.4, by); g.bezierCurveTo(x - w * 0.75, by - h * 0.35, x - w * 0.45, by - h * 0.7, x, by - h); g.bezierCurveTo(x + w * 0.45, by - h * 0.7, x + w * 0.75, by - h * 0.35, x + w * 0.4, by); g.closePath(); g.stroke(); }
  // cross
  g.strokeStyle = '#e8c062'; g.lineWidth = Math.max(2, w * 0.06); g.beginPath(); g.moveTo(x, by - h); g.lineTo(x, by - h - w * 0.45); g.moveTo(x - w * 0.14, by - h - w * 0.3); g.lineTo(x + w * 0.14, by - h - w * 0.3); g.stroke();
  // snow cap
  g.fillStyle = alpha('#ffffff', 0.85); g.beginPath(); g.ellipse(x - w * 0.05, by - h * 0.82, w * 0.18, w * 0.07, -0.4, 0, 7); g.fill();
}
function izba(g, x, y, w, h, o = {}) {      // log house front, gable roof with snow; x = centre, y = ground
  const wall = o.wall || '#8a5a34', logs = Math.round(h / 34);
  g.fillStyle = wall; g.fillRect(x - w / 2, y - h, w, h);
  for (let i = 0; i < logs; i++) { const yy = y - h + (i + 0.5) * (h / logs); g.fillStyle = shade(wall, (i % 2 ? -0.06 : 0.05)); g.fillRect(x - w / 2, yy - h / logs / 2, w, h / logs);
    g.strokeStyle = alpha('#2a1408', 0.5); g.lineWidth = 3; g.beginPath(); g.moveTo(x - w / 2, yy + h / logs / 2); g.lineTo(x + w / 2, yy + h / logs / 2); g.stroke();
    for (const sx of [-1, 1]) { g.fillStyle = shade(wall, 0.12); g.beginPath(); g.arc(x + sx * (w / 2 + 6), yy, h / logs * 0.5, 0, 7); g.fill(); g.strokeStyle = alpha('#2a1408', 0.6); g.lineWidth = 2.5; g.stroke(); } }
  g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(x - w / 2, y - h, w, h);
  // window with carved frame + warm light
  const ww = w * 0.26, wh = h * 0.36, wy = y - h * 0.68;
  g.fillStyle = o.lit ? '#ffcf7a' : '#3a3048'; g.fillRect(x - ww / 2, wy, ww, wh); if (o.lit) glow(g, x, wy + wh / 2, ww * 1.6, '#ffb860', 0.35);
  g.strokeStyle = '#f4efe2'; g.lineWidth = 6; g.strokeRect(x - ww / 2, wy, ww, wh); g.beginPath(); g.moveTo(x, wy); g.lineTo(x, wy + wh); g.stroke();
  g.fillStyle = o.trim || '#3a8aa8'; g.beginPath(); g.moveTo(x - ww * 0.75, wy - 4); g.lineTo(x, wy - ww * 0.5); g.lineTo(x + ww * 0.75, wy - 4); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  g.fillStyle = o.trim || '#3a8aa8'; g.fillRect(x - ww * 0.7, wy + wh, ww * 1.4, 12); g.strokeRect(x - ww * 0.7, wy + wh, ww * 1.4, 12);
  // roof
  const rh = w * 0.42;
  g.fillStyle = '#5a3a24'; g.beginPath(); g.moveTo(x - w / 2 - 30, y - h + 6); g.lineTo(x, y - h - rh); g.lineTo(x + w / 2 + 30, y - h + 6); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
  g.fillStyle = '#f6f8ff'; g.beginPath(); g.moveTo(x - w / 2 - 34, y - h + 2); g.lineTo(x, y - h - rh - 8); g.lineTo(x + w / 2 + 34, y - h + 2); g.lineTo(x + w / 2 + 10, y - h + 14); g.quadraticCurveTo(x + w / 4, y - h - rh * 0.4, x, y - h - rh + 22); g.quadraticCurveTo(x - w / 4, y - h - rh * 0.4, x - w / 2 - 10, y - h + 14); g.closePath(); g.fill(); g.strokeStyle = alpha(INK, 0.6); g.lineWidth = 3; g.stroke();
  // gable carving
  g.fillStyle = o.trim || '#3a8aa8'; g.beginPath(); g.arc(x, y - h - rh * 0.45, w * 0.06, 0, 7); g.fill();
  // chimney smoke
  if (o.smoke != null) { const t = o.smoke; for (let i = 0; i < 5; i++) { const ph = (t * 0.25 + i / 5) % 1; g.fillStyle = alpha('#e8e4f0', 0.35 * (1 - ph)); g.beginPath(); g.arc(x + w * 0.25 + Math.sin(ph * 6 + i) * 18 + ph * 40, y - h - rh * 0.7 - ph * 260, 18 + ph * 40, 0, 7); g.fill(); } }
}
function wallSeg(g, x0, x1, y, h) {      // red brick city wall with swallowtail merlons
  g.fillStyle = linGrad(g, 0, y - h, 0, y, ['#c8503e', '#a83a2c']); g.fillRect(x0, y - h, x1 - x0, h);
  g.strokeStyle = alpha('#6a1e14', 0.35); g.lineWidth = 2; for (let yy = y - h + 18; yy < y; yy += 18) { g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke(); }
  for (let x = x0; x < x1; x += 46) { g.fillStyle = '#c8503e'; g.beginPath(); g.moveTo(x + 6, y - h); g.lineTo(x + 6, y - h - 34); g.lineTo(x + 16, y - h - 24); g.lineTo(x + 26, y - h - 34); g.lineTo(x + 26, y - h); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#f6f8ff'; g.fillRect(x + 6, y - h - 36, 20, 5); }
  g.fillStyle = '#f6f8ff'; g.fillRect(x0, y - h - 4, x1 - x0, 6);
  g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x0, y - h, x1 - x0, h);
}
export function gateTower(g, x, y, s = 1, o = {}) {      // x centre, y ground
  const w = 300 * s, h = 420 * s;
  g.save();
  // body
  g.fillStyle = linGrad(g, x - w / 2, 0, x + w / 2, 0, ['#d05a44', '#c04a36', '#a03828']); g.fillRect(x - w / 2, y - h, w, h);
  g.strokeStyle = alpha('#6a1e14', 0.3); g.lineWidth = 2; for (let yy = y - h + 20 * s; yy < y; yy += 20 * s) { g.beginPath(); g.moveTo(x - w / 2, yy); g.lineTo(x + w / 2, yy); g.stroke(); }
  // white stone trims
  g.fillStyle = '#f4efe2'; for (const yy of [y - h * 0.62, y - h + 8 * s]) g.fillRect(x - w / 2 - 10 * s, yy, w + 20 * s, 14 * s);
  // icon niche + clock-ish disc
  g.fillStyle = '#2a4a7a'; g.beginPath(); g.arc(x, y - h * 0.8, 42 * s, 0, 7); g.fill(); g.strokeStyle = '#e8c062'; g.lineWidth = 6 * s; g.stroke(); g.fillStyle = '#e8c062'; g.beginPath(); g.arc(x, y - h * 0.8, 8 * s, 0, 7); g.fill();
  // arched passage (dark, with a hint of the street beyond)
  const aw = 150 * s, ah = 220 * s;
  g.beginPath(); g.moveTo(x - aw / 2, y); g.lineTo(x - aw / 2, y - ah + aw / 2); g.arc(x, y - ah + aw / 2, aw / 2, Math.PI, 0); g.lineTo(x + aw / 2, y); g.closePath();
  g.fillStyle = linGrad(g, 0, y - ah, 0, y, ['#2a1e2a', '#5a4a5a']); g.fill(); g.strokeStyle = '#f4efe2'; g.lineWidth = 12 * s; g.stroke(); g.strokeStyle = INK; g.lineWidth = 4 * s; g.stroke();
  g.fillStyle = alpha('#ffd8a0', 0.25); g.fillRect(x - aw / 2, y - 40 * s, aw, 40 * s);
  g.strokeStyle = INK; g.lineWidth = 5 * s; g.strokeRect(x - w / 2, y - h, w, h);
  // tented green-tile roof
  const ry = y - h, rh = 330 * s;
  g.beginPath(); g.moveTo(x - w / 2 - 14 * s, ry); g.lineTo(x - 26 * s, ry - rh); g.lineTo(x + 26 * s, ry - rh); g.lineTo(x + w / 2 + 14 * s, ry); g.closePath();
  g.fillStyle = linGrad(g, x - w / 2, 0, x + w / 2, 0, ['#4aa070', '#2e8055', '#1e5a3a']); g.fill(); g.strokeStyle = INK; g.lineWidth = 5 * s; g.stroke();
  g.save(); g.clip(); g.strokeStyle = alpha('#163a26', 0.45); g.lineWidth = 2.5 * s; for (let i = 1; i < 9; i++) { const yy = ry - (rh * i) / 9; g.beginPath(); g.moveTo(x - w, yy); g.lineTo(x + w, yy); g.stroke(); }
  g.fillStyle = alpha('#ffffff', 0.85); for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(x - w * 0.3 + i * w * 0.12, ry - rh * (0.12 + i * 0.17), 22 * s, 7 * s, -0.5, 0, 7); g.fill(); } g.restore();
  // spire + double-headed eagle
  g.strokeStyle = INK; g.lineWidth = 5 * s; g.fillStyle = '#e8c062'; g.beginPath(); g.moveTo(x - 10 * s, ry - rh); g.lineTo(x, ry - rh - 90 * s); g.lineTo(x + 10 * s, ry - rh); g.closePath(); g.fill(); g.stroke();
  const ey = ry - rh - 110 * s; g.fillStyle = '#e8c062'; g.beginPath(); g.moveTo(x, ey + 26 * s); for (const sx of [-1, 1]) { g.lineTo(x + sx * 34 * s, ey - 12 * s); g.lineTo(x + sx * 18 * s, ey + 6 * s); g.lineTo(x + sx * 8 * s, ey - 16 * s); g.lineTo(x, ey + 26 * s); } g.closePath(); g.fill(); g.lineWidth = 3 * s; g.stroke();
  glow(g, x, ey, 60 * s, '#ffe08a', 0.35);
  g.restore();
}

// ---- the whole street ----  o: { gate (true), t, square (market stalls instead of the gate), dim }
export function moscow(g, cam, t, o = {}) {
  const { gate = true, square = false } = o;
  // sky
  layer(g, cam, 0.04, (g) => {
    g.fillStyle = linGrad(g, 0, -400, 0, GY, ['#7fa6d8', '#b8c8e8', '#f6d2b0', '#ffc890']); g.fillRect(-1400, -1600, E.W + 2800, GY + 1700);
    FX.sun(g, 860, 760, 46, '#fff6e0', '#ffcf9a', 4);
    FX.clouds(g, { seed: 4, count: 6, y: 250, h: 260, color: '#ffffff', a: 0.4 });
  });
  // far domes (St Basil-like cluster) + distant roofs
  layer(g, cam, 0.18, (g) => {
    g.fillStyle = '#c8b8c8'; for (let i = -4; i < 14; i++) { const x = i * 120, h = 70 + ((i * 37) % 5) * 18; g.fillRect(x, 1060 - h, 110, h + 200); }
    const cl = square ? [[170, 1040, 120, '#2f8fd6', '#f4efe2'], [330, 1000, 150, '#e8343a', '#2e8a4a'], [500, 1050, 110, '#2e9a5a', '#ffd23f'], [650, 990, 170, '#ffb020', '#c0282e'], [800, 1040, 120, '#7a4ab0', '#ffd23f'], [930, 1060, 100, '#2f8fd6', '#e8343a']]
      : [[90, 1060, 90, '#2f8fd6', null], [230, 1040, 110, '#e8343a', '#2e8a4a'], [360, 1050, 95, '#2e9a5a', '#ffd23f'], [760, 1030, 120, '#ffb020', '#c0282e'], [900, 1055, 95, '#7a4ab0', null], [1010, 1060, 85, '#2f8fd6', '#f4efe2']];
    for (const [x, y, w, c, st] of cl) { g.fillStyle = '#e8dcc8'; g.fillRect(x - w * 0.55, y, w * 1.1, 240); g.strokeStyle = alpha(INK, 0.6); g.lineWidth = 3; g.strokeRect(x - w * 0.55, y, w * 1.1, 240); onionDome(g, x, y, w, c, { stripes: st }); }
    g.fillStyle = alpha('#ffd8b0', 0.28); g.fillRect(-600, 700, E.W + 1200, 600);
  });
  // city wall + gate tower
  if (gate) layer(g, cam, 0.45, (g) => {
    wallSeg(g, -700, GATE_X - 140, 1170, 190); wallSeg(g, GATE_X + 140, E.W + 700, 1170, 190);
    for (const tx of [-250, 1330]) { g.fillStyle = '#b84a36'; g.fillRect(tx - 70, 870, 140, 300); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(tx - 70, 870, 140, 300); g.fillStyle = '#2e8055'; g.beginPath(); g.moveTo(tx - 84, 870); g.lineTo(tx, 700); g.lineTo(tx + 84, 870); g.closePath(); g.fill(); g.stroke(); }
    gateTower(g, GATE_X, 1180, 1);
  });
  if (square) layer(g, cam, 0.45, (g) => {   // market stalls with striped awnings
    for (let i = -2; i < 8; i++) { const x = i * 220 + 40, c = ['#c0282e', '#2f8fd6', '#e8a020', '#2e8a4a'][((i % 4) + 4) % 4];
      g.fillStyle = '#7a4a2a'; g.fillRect(x, 1050, 180, 130); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x, 1050, 180, 130);
      for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#f4efe2' : c; g.beginPath(); g.moveTo(x - 14 + k * 35, 1050); g.lineTo(x - 14 + (k + 1) * 35, 1050); g.lineTo(x - 14 + (k + 1) * 35, 1085); g.quadraticCurveTo(x - 14 + (k + 0.5) * 35, 1100, x - 14 + k * 35, 1085); g.closePath(); g.fill(); }
      g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x - 14, 1018, 210, 34); g.fillStyle = c; g.fillRect(x - 14, 1018, 210, 34); g.strokeRect(x - 14, 1018, 210, 34);
      g.fillStyle = '#f6f8ff'; g.fillRect(x - 16, 1012, 214, 8); }
  });
  // snowy ground
  layer(g, cam, 0.7, (g) => {
    g.fillStyle = linGrad(g, 0, 1160, 0, 2100, ['#e8eef8', '#f6f8ff', '#d8e0f0']); g.fillRect(-1400, 1160, E.W + 2800, 2400);
    g.strokeStyle = alpha('#9aa8c8', 0.55); g.lineWidth = 8; for (const dx of [-60, 60]) { g.beginPath(); g.moveTo(GATE_X + dx * 0.6, 1180); g.quadraticCurveTo(GATE_X + dx * 2, 1500, GATE_X + dx * 5, 2100); g.stroke(); }
    g.fillStyle = alpha('#ffd8a8', 0.25); g.beginPath(); g.ellipse(700, 1260, 600, 90, 0, 0, 7); g.fill();
  });
  // izbas left and right
  layer(g, cam, 0.8, (g) => {
    izba(g, -60, 1235, 300, 300, { lit: true, trim: '#3a8aa8', smoke: t });
    izba(g, 1150, 1235, 320, 320, { lit: true, trim: '#c0282e', wall: '#7a4a2a', smoke: t + 2 });
    // snow piles along the bases
    g.fillStyle = '#f6f8ff'; for (const [x, w] of [[-60, 380], [1150, 400]]) { g.beginPath(); g.ellipse(x, 1238, w / 2, 26, 0, Math.PI, 0); g.fill(); }
  });
  if (o.after) layer(g, cam, 0.85, (g) => o.after(g));
  // foreground fence + snowbank
  layer(g, cam, 1.0, (g) => {
    if (o.fence) { for (let i = -3; i < 6; i++) { const x = -90 + i * 46; g.fillStyle = '#6a4228'; rr(g, x, 1300, 30, 230, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.fillStyle = '#f6f8ff'; g.beginPath(); g.ellipse(x + 15, 1302, 18, 8, 0, 0, 7); g.fill(); }
      g.fillStyle = '#f6f8ff'; g.beginPath(); g.ellipse(-20, 1560, 360, 90, 0, Math.PI, 0); g.fill(); }
  });
  FX.snow(g, t, { seed: 9, count: 120, color: '#ffffff', speed: 70 });
  // warm grade + vignette
  g.fillStyle = radGrad(g, E.W / 2, E.H * 0.45, E.H * 0.25, E.H * 0.85, [alpha('#2a1830', 0), alpha('#2a1830', 0.4)]); g.fillRect(-E.W * 2, -E.H * 2, E.W * 5, E.H * 5);
}
