// lib/light.js — Japanese traffic lights and the colour props of the blue-light short.
// Car signal: a wide flat box with three round lamps left->right (GO, YELLOW, RED) under short visors, as in Japan.
// Pedestrian signal: a tall box, red standing man on top, GO walking man below.
import { E, clamp, lerp, ease, prog, alpha, shade, mix, rr, linGrad, radGrad, glow } from '/engine/core.js';
import { INK } from './bean.js';

// the three "go" colours of the story
export const GO = {
  green: '#35d04a',   // 1930: plain green
  ao: '#10bfcf',      // today: the bluest green allowed (blue-green, leaning blue)
  blue: '#1e9bff',    // what everyone *calls* it
};
export const RED = '#ff3b3b', YEL = '#ffc21f';

// one round lamp: col = lit colour, k = brightness 0..1
export function lamp(g, x, y, r, col, k, o = {}) {
  const off = mix(shade(col, -0.62), '#2a2c36', 0.55);
  if (k > 0.02 && !o.noGlow) glow(g, x, y, r * 3.4, col, 0.55 * k);
  g.fillStyle = INK; g.beginPath(); g.arc(x, y, r * 1.08, 0, 7); g.fill();
  g.fillStyle = radGrad(g, x - r * 0.25, y - r * 0.25, r * 0.1, r, [mix(off, mix(col, '#ffffff', 0.75), k), mix(off, col, k), mix(shade(off, -0.2), shade(col, -0.25), k)]);
  g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  // LED dots
  g.fillStyle = alpha('#ffffff', 0.1 + 0.25 * k);
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { if (i * i + j * j > 5) continue; g.beginPath(); g.arc(x + i * r * 0.32, y + j * r * 0.32, r * 0.07, 0, 7); g.fill(); }
  g.fillStyle = alpha('#ffffff', 0.35 * k + 0.08); g.beginPath(); g.ellipse(x - r * 0.35, y - r * 0.45, r * 0.32, r * 0.16, -0.5, 0, 7); g.fill();
}
// car signal. x, y = centre of the box; u = lamp radius in px. o: { state: 'go'|'yellow'|'red'|'off', goCol, k (0..1 fade), arm, hood }
export function carSignal(g, x, y, u, o = {}) {
  const st = o.state ?? 'go', goCol = o.goCol || GO.ao, k = o.k ?? 1, W = u * 7.4, H = u * 2.7;
  // mounting arm from the right
  if (o.arm) { g.fillStyle = '#7d8090'; rr(g, x + W * 0.35, y - H * 0.18, o.arm, u * 0.5, u * 0.2); g.fill(); g.strokeStyle = INK; g.lineWidth = u * 0.1; g.stroke(); }
  // backplate + box
  rr(g, x - W / 2 + u * 0.08, y - H / 2 + u * 0.18, W, H, u * 0.5); g.fillStyle = alpha(INK, 0.35); g.fill();
  rr(g, x - W / 2, y - H / 2, W, H, u * 0.45); g.fillStyle = linGrad(g, 0, y - H / 2, 0, y + H / 2, ['#d9dce4', '#b8bcc8']); g.fill(); g.lineWidth = u * 0.14; g.strokeStyle = INK; g.stroke();
  rr(g, x - W / 2 + u * 0.3, y - H / 2 + u * 0.3, W - u * 0.6, H - u * 0.6, u * 0.32); g.fillStyle = '#23252e'; g.fill();
  const xs = [-2.3, 0, 2.3], cols = [goCol, YEL, RED], on = { go: 0, yellow: 1, red: 2 }[st];
  xs.forEach((dx, i) => {
    lamp(g, x + dx * u, y, u, cols[i], i === on ? k : 0);
    // visor (a short hood over the top of each lamp)
    if (o.hood !== false) { g.fillStyle = '#2c2f3a'; g.beginPath(); g.arc(x + dx * u, y, u * 1.2, Math.PI * 1.05, Math.PI * 1.95); g.arc(x + dx * u, y - u * 0.05, u * 1.02, Math.PI * 1.95, Math.PI * 1.05, true); g.closePath(); g.fill(); g.lineWidth = u * 0.08; g.strokeStyle = INK; g.stroke(); }
  });
}
// pedestrian signal (tall). x, y = centre; u = half-width of a lamp window.
export function pedSignal(g, x, y, u, o = {}) {
  const st = o.state ?? 'go', goCol = o.goCol || GO.ao, W = u * 2.6, H = u * 5;
  rr(g, x - W / 2, y - H / 2, W, H, u * 0.3); g.fillStyle = '#b8bcc8'; g.fill(); g.lineWidth = u * 0.12; g.strokeStyle = INK; g.stroke();
  for (const [i, col, man] of [[0, RED, 'stand'], [1, goCol, 'walk']]) {
    const cy = y - H / 4 + i * H / 2, lit = (st === 'red' && i === 0) || (st === 'go' && i === 1);
    rr(g, x - u, cy - u, u * 2, u * 2, u * 0.2); g.fillStyle = '#1c1e26'; g.fill();
    if (lit) glow(g, x, cy, u * 2.6, col, 0.45);
    g.fillStyle = lit ? mix(col, '#ffffff', 0.25) : mix(col, '#1c1e26', 0.78);
    personGlyph(g, x, cy, u * 0.85, man);
  }
}
function personGlyph(g, x, y, s, man) {
  g.beginPath(); g.arc(x, y - s * 0.72, s * 0.2, 0, 7); g.fill();
  g.save(); g.lineCap = 'round'; g.strokeStyle = g.fillStyle; g.lineWidth = s * 0.24;
  g.beginPath(); g.moveTo(x, y - s * 0.45); g.lineTo(x, y + s * 0.15);
  if (man === 'walk') { g.moveTo(x, y + s * 0.15); g.lineTo(x + s * 0.35, y + s * 0.8); g.moveTo(x, y + s * 0.15); g.lineTo(x - s * 0.3, y + s * 0.8); g.moveTo(x, y - s * 0.35); g.lineTo(x + s * 0.4, y); g.moveTo(x, y - s * 0.35); g.lineTo(x - s * 0.35, y - s * 0.05); }
  else { g.moveTo(x - s * 0.12, y + s * 0.15); g.lineTo(x - s * 0.12, y + s * 0.8); g.moveTo(x + s * 0.12, y + s * 0.15); g.lineTo(x + s * 0.12, y + s * 0.8); g.moveTo(x - s * 0.25, y - s * 0.38); g.lineTo(x - s * 0.25, y + s * 0.1); g.moveTo(x + s * 0.25, y - s * 0.38); g.lineTo(x + s * 0.25, y + s * 0.1); }
  g.stroke(); g.restore();
}
// paint swatch card with a colour chip and a label
export function swatch(g, x, y, w, col, label, o = {}) {
  const h = w * 1.25; g.save(); g.translate(x, y); g.rotate(o.rot || 0);
  rr(g, -w / 2 + 6, -h / 2 + 10, w, h, w * 0.08); g.fillStyle = alpha(INK, 0.3); g.fill();
  rr(g, -w / 2, -h / 2, w, h, w * 0.08); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = Math.max(3, w * 0.035); g.strokeStyle = INK; g.stroke();
  rr(g, -w * 0.4, -h * 0.42, w * 0.8, w * 0.8, w * 0.05); g.fillStyle = col; g.fill(); g.stroke();
  if (label) { g.fillStyle = INK; g.font = `700 ${w * 0.16}px Fredoka`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 0, h * 0.34); }
  g.restore();
}
// GREEN -> BLUE slider. u = knob position 0..1 along the bar; limit = where the green range ends (0..1)
export function hueSlider(g, x, y, w, u, o = {}) {
  const h = o.h || 70, limit = o.limit ?? 0.62;
  rr(g, x - w / 2 + 5, y - h / 2 + 9, w, h, h / 2); g.fillStyle = alpha(INK, 0.3); g.fill();
  rr(g, x - w / 2, y - h / 2, w, h, h / 2); g.fillStyle = linGrad(g, x - w / 2, 0, x + w / 2, 0, [GO.green, '#22cf86', GO.ao, '#1aa8e8', GO.blue]); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  // the legal limit line
  const lx = x - w / 2 + w * limit; g.save(); g.setLineDash([14, 10]); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.beginPath(); g.moveTo(lx, y - h * 1.1); g.lineTo(lx, y + h * 1.1); g.stroke(); g.restore();
  // knob
  const kx = x - w / 2 + w * clamp(u), col = sliderCol(u);
  g.fillStyle = alpha(INK, 0.3); g.beginPath(); g.arc(kx + 4, y + 8, h * 0.78, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(kx, y, h * 0.78, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(kx, y, h * 0.5, 0, 7); g.fill();
}
export function sliderCol(u) {
  const st = [GO.green, '#22cf86', GO.ao, '#1aa8e8', GO.blue], f = clamp(u) * (st.length - 1), i = Math.min(st.length - 2, Math.floor(f));
  return mix(st[i], st[i + 1], f - i);
}
// a cartoon globe: x, y centre, r radius, rot 0..1 spins the continents. dots: [[lon, lat, col]] lit lights on the surface
export function globe(g, x, y, r, rot, dots = [], t = 0) {
  glow(g, x, y, r * 1.6, '#8fd0ff', 0.25);
  g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip();
  g.fillStyle = radGrad(g, x - r * 0.35, y - r * 0.35, r * 0.1, r * 1.2, ['#6fc4ff', '#2f86e0', '#1d4f9e']); g.fillRect(x - r, y - r, r * 2, r * 2);
  // blobby continents (lon in degrees, lat in degrees, size)
  const LAND = [[-100, 45, 0.42], [-60, -15, 0.34], [15, 50, 0.3], [20, 5, 0.36], [90, 45, 0.48], [135, -25, 0.26], [138, 37, 0.1]];
  g.fillStyle = '#5fcf6a'; g.strokeStyle = INK; g.lineWidth = r * 0.02;
  for (const [lon, lat, sz] of LAND) { const p = sphereP(lon, lat, rot); if (p.z < -0.15) continue;
    g.beginPath(); g.ellipse(x + p.x * r, y - p.y * r, sz * r * Math.max(0.15, p.z) * 1.1, sz * r * 0.8, 0, 0, 7); g.fill(); g.stroke(); }
  for (const [lon, lat, col] of dots) { const p = sphereP(lon, lat, rot); if (p.z < 0.05) continue; const px = x + p.x * r, py = y - p.y * r;
    glow(g, px, py, r * 0.14, col, 0.7); g.fillStyle = col; g.beginPath(); g.arc(px, py, r * 0.045, 0, 7); g.fill(); g.lineWidth = r * 0.012; g.stroke(); }
  g.fillStyle = radGrad(g, x + r * 0.3, y + r * 0.35, r * 0.3, r * 1.1, [alpha('#000', 0), alpha('#000', 0.35)]); g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
  g.lineWidth = r * 0.04; g.strokeStyle = INK; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
}
export function sphereP(lon, lat, rot) {
  const a = (lon * Math.PI) / 180 + rot * Math.PI * 2, b = (lat * Math.PI) / 180;
  return { x: Math.sin(a) * Math.cos(b), y: Math.sin(b), z: Math.cos(a) * Math.cos(b) };
}
// speech bubble with a word: x, y = centre; tail toward (tx, ty)
export function bubble(g, x, y, text, size, o = {}) {
  g.save(); g.font = `700 ${size}px ${o.font || 'Fredoka'}`; const w = g.measureText(text).width + size * 0.9, h = size * 1.5;
  const tx = o.tx ?? x - w * 0.2, ty = o.ty ?? y + h;
  g.fillStyle = o.fill || '#ffffff'; g.strokeStyle = INK; g.lineWidth = Math.max(4, size * 0.08); g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x - w * 0.1, y + h / 2 - 2); g.lineTo(tx, ty); g.lineTo(x + w * 0.12, y + h / 2 - 2); g.closePath(); g.fill(); g.stroke();
  rr(g, x - w / 2, y - h / 2, w, h, h * 0.45); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(x - w * 0.1 + 3, y + h / 2 - 2); g.lineTo(x + w * 0.12 - 3, y + h / 2 - 2); g.strokeStyle = o.fill || '#ffffff'; g.lineWidth = Math.max(5, size * 0.1); g.stroke();
  g.fillStyle = o.color || INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + size * 0.04); g.restore();
}
