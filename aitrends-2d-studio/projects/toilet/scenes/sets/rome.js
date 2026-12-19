// sets/rome.js — Rome around AD 70 as flat parallax layers, plus a modern street for the Paris/Italy coda.
// cam = { x, y, z, cy }: layers move by depth d (0 = sky, 1 = foreground). Feet stand on GY.
import { E, clamp, lerp, ease, alpha, shade, rr, linGrad, radGrad, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { INK } from '../lib/bean.js';
import { eiffel } from '../lib/rome.js';

export const GY = 1250;
export function layer(g, cam, d, fn) {
  const cx = E.W / 2, cy = cam.cy ?? E.H * 0.5, z = 1 + ((cam.z ?? 1) - 1) * d;
  g.save(); g.translate(cx, cy); g.scale(z, z); g.translate(-cx - (cam.x || 0) * d, -cy - (cam.y || 0) * d); fn(g); g.restore();
}
export function zoomAt(g, x, y, z, fn, tx = x, ty = y) { g.save(); g.translate(tx, ty); g.scale(z, z); g.translate(-x, -y); fn(g); g.restore(); }
const BIG = (g, fill) => { g.fillStyle = fill; g.fillRect(-1600, -1600, E.W + 3200, E.H + 3200); };

// ---------- pieces ----------
export function column(g, x, yTop, yBot, w, o = {}) {
  const c = o.color || '#efe6d4';
  g.fillStyle = linGrad(g, x - w / 2, 0, x + w / 2, 0, [shade(c, -0.18), shade(c, 0.12), c, shade(c, -0.25)]); g.fillRect(x - w / 2, yTop, w, yBot - yTop);
  g.strokeStyle = alpha(INK, 0.22); g.lineWidth = Math.max(2, w * 0.04); for (const k of [-0.25, 0, 0.25]) { g.beginPath(); g.moveTo(x + k * w, yTop + w * 0.3); g.lineTo(x + k * w, yBot - w * 0.3); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = Math.max(3, w * 0.06); g.strokeRect(x - w / 2, yTop, w, yBot - yTop);
  g.fillStyle = shade(c, 0.05); for (const [yy, dir] of [[yTop, -1], [yBot, 1]]) { rr(g, x - w * 0.72, yy + (dir < 0 ? -w * 0.32 : 0), w * 1.44, w * 0.32, w * 0.08); g.fill(); g.stroke(); }
}
function roofTiles(g, x, y, w, h, col = '#c0502e') {
  g.beginPath(); g.moveTo(x - 18, y + h); g.lineTo(x + w * 0.08, y); g.lineTo(x + w * 0.92, y); g.lineTo(x + w + 18, y + h); g.closePath();
  g.fillStyle = linGrad(g, 0, y, 0, y + h, [shade(col, 0.15), col, shade(col, -0.2)]); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha(INK, 0.3); g.lineWidth = 3; for (let xx = x + 10; xx < x + w; xx += 22) { g.beginPath(); g.moveTo(xx, y + 4); g.lineTo(xx + (xx - x - w / 2) * 0.12, y + h - 3); g.stroke(); }
}
export function insula(g, x, w, h, col, o = {}) {   // apartment block standing on GY
  const y = GY - h;
  g.fillStyle = linGrad(g, x, 0, x + w, 0, [shade(col, 0.1), col, shade(col, -0.15)]); g.fillRect(x, y, w, h); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(x, y, w, h);
  roofTiles(g, x, y - 46, w, 46, o.roof);
  const r = rng(o.seed || 1), rows = Math.floor((h - 160) / 130);
  for (let i = 0; i < rows; i++) for (let j = 0; j < Math.floor(w / 110); j++) { const wx = x + 40 + j * 110, wy = y + 50 + i * 130;
    rr(g, wx, wy, 54, 70, 26); g.fillStyle = '#3a2430'; g.fill(); g.lineWidth = 4; g.stroke();
    if (r() > 0.55) { g.fillStyle = '#5a9a3a'; g.beginPath(); g.ellipse(wx + 27, wy + 70, 34, 14, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c0502e'; g.fillRect(wx - 6, wy + 70, 66, 12); g.strokeRect(wx - 6, wy + 70, 66, 12); } }
  // shop arch at street level
  if (o.shop) { rr(g, x + w * 0.2, GY - 170, w * 0.6, 170, 60); g.fillStyle = '#2a1a20'; g.fill(); g.stroke();
    g.fillStyle = o.awning || '#d8402e'; g.beginPath(); g.moveTo(x + w * 0.12, GY - 190); g.lineTo(x + w * 0.88, GY - 190); g.lineTo(x + w * 0.95, GY - 140); g.lineTo(x + w * 0.05, GY - 140); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f4efe2'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + w * (0.12 + k * 0.19), GY - 190); g.lineTo(x + w * (0.215 + k * 0.19), GY - 190); g.lineTo(x + w * (0.24 + k * 0.2), GY - 140); g.lineTo(x + w * (0.145 + k * 0.2), GY - 140); g.closePath(); g.fill(); } }
}
export function temple(g, x, y, w, h) {   // front of a temple with 6 columns and a pediment, base at y
  const cw = w / 10;
  g.fillStyle = '#e8dcc4'; g.fillRect(x - w / 2, y - 40, w, 40); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(x - w / 2, y - 40, w, 40);
  g.fillStyle = shade('#e8dcc4', -0.3); g.fillRect(x - w / 2 + cw, y - 40 - h, w - cw * 2, h);
  for (let i = 0; i < 6; i++) column(g, x - w / 2 + cw * 1.2 + i * (w - cw * 2.4) / 5, y - 40 - h, y - 40, cw * 0.8);
  g.fillStyle = '#efe6d4'; g.fillRect(x - w / 2 + cw * 0.3, y - 40 - h - 50, w - cw * 0.6, 50); g.strokeRect(x - w / 2 + cw * 0.3, y - 40 - h - 50, w - cw * 0.6, 50);
  g.beginPath(); g.moveTo(x - w / 2, y - 40 - h - 50); g.lineTo(x, y - 40 - h - 50 - h * 0.42); g.lineTo(x + w / 2, y - 40 - h - 50); g.closePath(); g.fillStyle = '#f4ecda'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - w / 2 + 40, y - 40 - h - 62); g.lineTo(x, y - 40 - h - 50 - h * 0.42 + 26); g.lineTo(x + w / 2 - 40, y - 40 - h - 62); g.closePath(); g.fillStyle = shade('#e8dcc4', -0.12); g.fill(); g.lineWidth = 3; g.stroke();
}
function cypress(g, x, y, h) { g.fillStyle = '#3a6a3a'; g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + h * 0.16, y - h * 0.5, x + h * 0.08, y); g.lineTo(x - h * 0.08, y); g.quadraticCurveTo(x - h * 0.16, y - h * 0.5, x, y - h); g.fill(); g.lineWidth = 3; g.strokeStyle = alpha(INK, 0.6); g.stroke(); }

// ---------- Roman street ----------
export function romeSky(g, t) {
  BIG(g, linGrad(g, 0, -400, 0, 1300, ['#4a8ad8', '#8ec4ee', '#ffe2b0']));
  FX.sun(g, 820, 300, 80);
  FX.clouds(g, { seed: 4, count: 5, y: 160, h: 360, color: '#ffffff', a: 0.85 });
}
export function romeStreet(g, cam, t, o = {}) {
  layer(g, cam, 0, (g) => romeSky(g, t));
  layer(g, cam, 0.15, (g) => { g.fillStyle = '#9ab88a'; g.beginPath(); g.moveTo(-800, 980); g.quadraticCurveTo(200, 760, 560, 900); g.quadraticCurveTo(900, 780, 1900, 960); g.lineTo(1900, 1300); g.lineTo(-800, 1300); g.fill();
    for (const [x, h] of [[-120, 220], [60, 170], [780, 200], [1010, 240], [1180, 180]]) cypress(g, x, 990, h); });
  layer(g, cam, 0.35, (g) => {
    if (o.colosseum !== false) { g.fillStyle = '#d8c8a8'; g.beginPath(); g.ellipse(560, 1010, 360, 120, 0, Math.PI, 0); g.fill(); g.fillRect(200, 1000, 720, 140); g.lineWidth = 5; g.strokeStyle = alpha(INK, 0.7); g.stroke();
      g.fillStyle = alpha('#6a5a4a', 0.7); for (let row = 0; row < 3; row++) for (let i = 0; i < 12; i++) { rr(g, 222 + i * 58, 940 + row * 62, 30, 44, 14); g.fill(); } }
    temple(g, -40, 1180, 420, 300);
  });
  layer(g, cam, 0.7, (g) => {
    insula(g, -260, 380, 760, '#e8a868', { seed: 2, shop: true, awning: '#3a7a5a' });
    insula(g, 760, 440, 820, '#e8c08a', { seed: 5, shop: true, awning: '#d8402e' });
  });
  layer(g, cam, 1, (g) => {
    g.fillStyle = linGrad(g, 0, GY - 20, 0, E.H + 600, ['#c8b090', '#b09878', '#8a7458']); g.fillRect(-1600, GY - 20, E.W + 3200, E.H + 1200);
    g.strokeStyle = alpha(INK, 0.18); g.lineWidth = 3; const r = rng(9);
    for (let row = 0; row < 14; row++) { const y = GY + row * row * 7 + row * 18; for (let i = -16; i < 30; i++) { const w = 70 + row * 14; const x = i * w + (row % 2) * w / 2 - 300; g.beginPath(); g.ellipse(x, y, w * 0.42, 10 + row * 2.5, 0, 0, 7); g.stroke(); } }
    if (o.after) o.after(g);
  });
  FX.dust && FX.dust(g, t, { count: 22, color: '#fff2d0' });
}

// ---------- palace hall ----------
export const HY = 1260;
export function palace(g, cam, t, o = {}) {
  layer(g, cam, 0.25, (g) => {
    BIG(g, linGrad(g, 0, -300, 0, HY, ['#e8dcc8', '#f4ead6', '#e0d0b4']));
    // big arch window with sky and pines
    g.save(); rr(g, 330, 260, 420, 640, 210); g.clip(); g.fillStyle = linGrad(g, 0, 260, 0, 900, ['#5a9ae0', '#bfe0f4', '#ffe8c0']); g.fillRect(330, 260, 420, 640);
    g.fillStyle = '#8aa878'; g.beginPath(); g.ellipse(540, 920, 340, 140, 0, 0, 7); g.fill(); cypress(g, 430, 860, 200); cypress(g, 660, 870, 240); g.restore();
    rr(g, 330, 260, 420, 640, 210); g.lineWidth = 14; g.strokeStyle = '#c8b89a'; g.stroke(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    glow(g, 540, 560, 520, '#fff2c8', 0.35);
    // pilasters + frieze
    for (const x of [140, 940]) column(g, x, 150, HY - 30, 110, { color: '#e8dcc8' });
    g.fillStyle = '#7a2f8e'; g.fillRect(-400, 70, E.W + 800, 60); g.fillStyle = '#e8c062'; for (let x = -400; x < E.W + 400; x += 60) { g.beginPath(); g.moveTo(x, 130); g.lineTo(x + 30, 100); g.lineTo(x + 60, 130); g.fill(); }
    g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(-400, 70, E.W + 800, 60);
    // purple drapes
    for (const sx of [-1, 1]) { const x0 = sx < 0 ? -60 : E.W + 60; g.fillStyle = linGrad(g, x0, 0, x0 - sx * 260, 0, ['#4a1a5a', '#7a2f8e', '#5a2270']);
      g.beginPath(); g.moveTo(x0, 130); g.lineTo(x0 - sx * 300, 130); g.quadraticCurveTo(x0 - sx * 160, 600, x0 - sx * 240, 1100); g.lineTo(x0, 1100); g.closePath(); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
      g.fillStyle = '#e8c062'; g.beginPath(); g.ellipse(x0 - sx * 170, 620, 40, 14, sx * 0.3, 0, 7); g.fill(); g.stroke(); }
  });
  layer(g, cam, 1, (g) => {
    // mosaic floor
    g.fillStyle = linGrad(g, 0, HY - 30, 0, E.H + 400, ['#d8c4a0', '#c8b088', '#a89068']); g.fillRect(-1600, HY - 30, E.W + 3200, E.H + 1400);
    g.save(); g.beginPath(); g.rect(-1600, HY - 30, E.W + 3200, E.H + 1400); g.clip();
    for (let row = 0; row < 10; row++) { const y0 = HY - 30 + row * row * 9 + row * 24, h = 18 + row * 18 + 24; for (let i = -14; i < 26; i++) { const w = 80 + row * 22, x = i * w - 400 + (row % 2) * w / 2;
      if ((i + row) % 2) { g.fillStyle = '#9a4a2e'; g.beginPath(); g.moveTo(x, y0 + h / 2); g.lineTo(x + w / 2, y0); g.lineTo(x + w, y0 + h / 2); g.lineTo(x + w / 2, y0 + h); g.closePath(); g.fill(); } } }
    g.restore();
    g.fillStyle = alpha('#000', 0.15); g.fillRect(-1600, HY - 30, E.W + 3200, 14);
    if (o.after) o.after(g);
  });
  FX.dust && FX.dust(g, t, { count: 18, color: '#fff2d0' });
}

// ---------- public latrine ----------
export function latrine(g, cam, t, o = {}) {
  layer(g, cam, 0.4, (g) => {
    BIG(g, '#efe2c8');
    g.fillStyle = '#b8402e'; g.fillRect(-1600, 820, E.W + 3200, 900);                 // red lower wall
    g.fillStyle = '#3a6a4a'; g.fillRect(-1600, 800, E.W + 3200, 26);
    for (let i = -2; i < 5; i++) { const x = i * 380 + 40; rr(g, x, 180, 260, 500, 130); g.fillStyle = linGrad(g, 0, 180, 0, 680, ['#7ab8e8', '#cfe8f6']); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
      glow(g, x + 130, 420, 300, '#fff6d8', 0.3); column(g, x + 320, 160, 820, 70); }
  });
  layer(g, cam, 1, (g) => {
    // marble bench with keyhole openings along the back wall
    const by = 1010, bh = 120;
    g.fillStyle = linGrad(g, 0, by, 0, by + bh, ['#f8f4ec', '#e2dacb']); g.fillRect(-1600, by, E.W + 3200, 40); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-1600, by, E.W + 3200, 40);
    g.fillStyle = linGrad(g, 0, by + 40, 0, by + bh + 60, ['#ece6da', '#d4ccbc']); g.fillRect(-1600, by + 40, E.W + 3200, bh + 20); g.strokeRect(-1600, by + 40, E.W + 3200, bh + 20);
    for (let i = -6; i < 12; i++) { const x = i * 190 + 60; g.fillStyle = '#2a2024'; g.beginPath(); g.ellipse(x, by + 16, 40, 11, 0, 0, 7); g.fill(); rr(g, x - 13, by + 30, 26, 62, 13); g.fill(); g.strokeStyle = alpha(INK, 0.25); g.lineWidth = 3; g.beginPath(); g.moveTo(x + 95, by + 44); g.lineTo(x + 95, by + bh + 58); g.stroke(); }
    // water channel in front + floor
    g.fillStyle = '#c8b898'; g.fillRect(-1600, by + bh + 60, E.W + 3200, E.H + 1000);
    g.fillStyle = linGrad(g, 0, by + bh + 70, 0, by + bh + 120, ['#5aa0c8', '#3a7aa8']); g.fillRect(-1600, by + bh + 76, E.W + 3200, 40); g.strokeRect(-1600, by + bh + 76, E.W + 3200, 40);
    g.strokeStyle = alpha('#ffffff', 0.5); g.lineWidth = 3; for (let x = -1600 + ((t * 120) % 80); x < E.W + 1600; x += 80) { g.beginPath(); g.moveTo(x, by + bh + 96); g.quadraticCurveTo(x + 20, by + bh + 88, x + 40, by + bh + 96); g.stroke(); }
    g.strokeStyle = alpha(INK, 0.15); g.lineWidth = 3; for (let row = 0; row < 8; row++) { const y = by + bh + 140 + row * row * 8 + row * 30; g.beginPath(); g.moveTo(-1600, y); g.lineTo(E.W + 1600, y); g.stroke(); }
    for (let i = -12; i <= 12; i++) { g.beginPath(); g.moveTo(540 + i * 90, by + bh + 116); g.lineTo(540 + i * 260, E.H + 400); g.stroke(); }
    if (o.after) o.after(g);
  });
}

// ---------- fullonica (laundry courtyard) ----------
export function fullonica(g, cam, t, o = {}) {
  layer(g, cam, 0.3, (g) => {
    BIG(g, linGrad(g, 0, -300, 0, 900, ['#7ab8e8', '#cfe6f4', '#ffe8c4']));
    g.fillStyle = '#e8c49a'; g.fillRect(-1600, 520, E.W + 3200, 900); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(-1600, 520, E.W + 3200, 900);
    roofTiles(g, -300, 474, E.W + 600, 46);
    for (let i = -2; i < 6; i++) column(g, i * 300 + 90, 520, 1120, 64, { color: '#e8dcc4' });
    // clothes lines with drying cloth
    g.strokeStyle = '#6a4a2a'; g.lineWidth = 4; for (const y of [640, 760]) { g.beginPath(); g.moveTo(-400, y); g.quadraticCurveTo(540, y + 50, E.W + 400, y); g.stroke(); }
    const cols = ['#f4efe2', '#d8402e', '#f4efe2', '#3a7a5a', '#f4efe2', '#e8c062'];
    for (let i = 0; i < 9; i++) { const x = -100 + i * 160, y = (i % 2 ? 760 : 640) + 22 * Math.sin((x + 400) / (E.W + 800) * Math.PI); g.fillStyle = cols[i % cols.length];
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + 100, y + 4); g.lineTo(x + 96 + Math.sin(t * 1.4 + i) * 6, y + 110); g.lineTo(x + 4, y + 104); g.closePath(); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
  });
  layer(g, cam, 1, (g) => {
    g.fillStyle = linGrad(g, 0, 1120, 0, E.H + 400, ['#c8b494', '#b09a78']); g.fillRect(-1600, 1120, E.W + 3200, E.H + 1400);
    g.strokeStyle = alpha(INK, 0.14); g.lineWidth = 3; for (let row = 0; row < 8; row++) { const y = 1150 + row * row * 9 + row * 30; g.beginPath(); g.moveTo(-1600, y); g.lineTo(E.W + 1600, y); g.stroke(); }
    if (o.after) o.after(g);
  });
}

// ---------- modern street (Paris or Italy) ----------
export function modernStreet(g, cam, t, o = {}) {
  const italy = !!o.italy;
  layer(g, cam, 0, (g) => { BIG(g, linGrad(g, 0, -300, 0, 1200, italy ? ['#4a90e0', '#9cd0f4', '#ffe6b8'] : ['#6a9ad8', '#b8d4ee', '#f4e4cc'])); FX.clouds(g, { seed: italy ? 8 : 6, count: 4, y: 140, h: 300, color: '#ffffff', a: 0.8 }); });
  layer(g, cam, 0.2, (g) => { if (!italy) eiffel(g, 820, 1000, 1.05, '#8a7a9a'); });
  layer(g, cam, 0.6, (g) => {
    const facade = italy ? ['#e8a060', '#d8784a', '#f0c070'] : ['#efe2c8', '#e8dcc0', '#f2e8d4'];
    for (let i = -2; i < 4; i++) { const x = i * 420 - 60, h = 820 + (i % 2) * 60, y = GY - h, c = facade[(i + 3) % 3];
      g.fillStyle = c; g.fillRect(x, y, 420, h); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(x, y, 420, h);
      if (!italy) { g.fillStyle = '#6a7a8a'; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + 40, y - 120); g.lineTo(x + 380, y - 120); g.lineTo(x + 430, y); g.closePath(); g.fill(); g.stroke(); }
      else { g.fillStyle = '#c0502e'; g.fillRect(x - 10, y - 30, 440, 30); g.strokeRect(x - 10, y - 30, 440, 30); }
      for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const wx = x + 50 + k * 125, wy = y + 70 + r * 170; g.fillStyle = '#3a4a5a'; g.fillRect(wx, wy, 70, 110); g.lineWidth = 4; g.strokeRect(wx, wy, 70, 110);
        if (italy) { g.fillStyle = '#3a7a4a'; g.fillRect(wx - 26, wy, 24, 110); g.fillRect(wx + 72, wy, 24, 110); g.strokeRect(wx - 26, wy, 24, 110); g.strokeRect(wx + 72, wy, 24, 110); }
        else { g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); for (let b = 0; b < 6; b++) { g.moveTo(wx - 10 + b * 18, wy + 110); g.lineTo(wx - 10 + b * 18, wy + 140); } g.moveTo(wx - 14, wy + 112); g.lineTo(wx + 84, wy + 112); g.moveTo(wx - 14, wy + 140); g.lineTo(wx + 84, wy + 140); g.stroke(); } } }
  });
  layer(g, cam, 1, (g) => {
    g.fillStyle = '#b8b4ac'; g.fillRect(-1600, GY - 20, E.W + 3200, 120); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(-1600, GY - 20, E.W + 3200, 120);
    g.fillStyle = '#5a5a62'; g.fillRect(-1600, GY + 100, E.W + 3200, E.H + 1200);
    g.fillStyle = '#e8e4dc'; for (let x = -1600; x < E.W + 1600; x += 260) g.fillRect(x, GY + 320, 140, 16);
    if (o.after) o.after(g);
  });
}
