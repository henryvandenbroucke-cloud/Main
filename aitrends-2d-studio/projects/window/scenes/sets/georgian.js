// sets/georgian.js — a golden-hour Georgian terrace seen from the cobbled street: red-brick fronts parallel to the screen
// (sash windows, fanlight doors, stone lintels, iron railings, chimneys), a warm sky, a lamp post and drifting dust.
// World: X right, Y up, Z into the screen; the house fronts stand at Z = GF. House i is centred at X = i * HW.
// Windows are addressed (house, floor, col): floor 0 ground, 1 first, 2 second; col -1, 0, 1. Door sits at col -1 on floor 0.
import { E, clamp, lerp, alpha, shade, mix, rr, linGrad, radGrad, glow, rng } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { P, quad3, line3, box3, boxCols } from '../lib/p3.js';
import { INK } from '../lib/bean.js';

export const GF = 8, HW = 5.6, PARAPET = 10.4;
export const FLOORS = [{ y0: 1.05, y1: 2.95 }, { y0: 4.0, y1: 6.5 }, { y0: 7.35, y1: 9.05 }];
export const COLX = [-1.75, 0, 1.75], WW = 1.05;
export const winRect = (h, f, col) => { const x = h * HW + COLX[col + 1], F = FLOORS[f]; return { x0: x - WW / 2, x1: x + WW / 2, y0: F.y0, y1: F.y1 }; };
export const BRICK = ['#b8563c', '#a94b33', '#c46446', '#9c4630', '#b25a40'];

// ---- brick pattern (one tile, re-scaled per frame) ----
let TILE = null; const TPM = 400;            // tile pixels per metre
function brickTile() {
  if (TILE) return TILE;
  const bw = 0.225 * TPM, bh = 0.075 * TPM, W = Math.round(bw * 4), H = Math.round(bh * 4), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'), r = rng(7); g.fillStyle = '#d9c4a8'; g.fillRect(0, 0, W, H);
  for (let row = 0; row < 4; row++) for (let i = -1; i < 5; i++) { const x = i * bw + (row % 2 ? bw / 2 : 0), y = row * bh;
    g.fillStyle = shade(BRICK[Math.floor(r() * BRICK.length)], (r() - 0.5) * 0.12); g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
    g.fillStyle = alpha('#ffffff', 0.06); g.fillRect(x + 2, y + 2, bw - 4, 3); }
  TILE = cv; return cv;
}
export function brickFill(g, c, Z, x0, y0, x1, y1, tint = 0) {
  const a = P(c, x0, y1, Z), b = P(c, x1, y0, Z), k = a[2], o = P(c, 0, 0, Z);
  const pat = g.createPattern(brickTile(), 'repeat'); pat.setTransform(new DOMMatrix().translate(o[0], o[1]).scale(k / TPM));
  g.fillStyle = pat; g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
  if (tint) { g.fillStyle = tint > 0 ? alpha('#ffffff', tint) : alpha('#1a0c08', -tint); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
}

// ---- one sash window (or its bricked-up version) on the front plane ----
export function sash(g, c, Z, w, o = {}) {
  const { bricked = 0, t = 0, glowA = 0, sky = ['#7fb2e6', '#f6c98a'] } = o;
  const a = P(c, w.x0, w.y1, Z), b = P(c, w.x1, w.y0, Z), k = a[2], W = b[0] - a[0], H = b[1] - a[1];
  if (W < 2) return;
  // lintel (flat stone arch) + sill
  g.fillStyle = '#efe3cc'; g.beginPath(); g.moveTo(a[0] - 0.1 * k, a[1]); g.lineTo(b[0] + 0.1 * k, a[1]); g.lineTo(b[0] + 0.2 * k, a[1] - 0.26 * k); g.lineTo(a[0] - 0.2 * k, a[1] - 0.26 * k); g.closePath(); g.fill();
  g.strokeStyle = alpha('#8a6a4a', 0.5); g.lineWidth = Math.max(1, 0.012 * k); for (let i = 1; i < 7; i++) { const u = i / 7, x = lerp(a[0] - 0.15 * k, b[0] + 0.15 * k, u); g.beginPath(); g.moveTo(lerp(a[0], b[0], u), a[1]); g.lineTo(x + (u - 0.5) * 0.1 * k, a[1] - 0.26 * k); g.stroke(); }
  g.fillStyle = '#e8dcc4'; g.fillRect(a[0] - 0.12 * k, b[1], W + 0.24 * k, 0.09 * k); g.fillStyle = alpha('#000', 0.2); g.fillRect(a[0] - 0.12 * k, b[1] + 0.09 * k, W + 0.24 * k, 0.04 * k);
  if (bricked >= 1) {
    brickFill(g, c, Z - 0.001, w.x0, w.y0, w.x1, w.y1, 0);
    g.fillStyle = alpha('#5a1a10', 0.32); g.fillRect(a[0], a[1], W, H);
    g.fillStyle = alpha('#000', 0.38); g.fillRect(a[0], a[1], W, 0.09 * k); g.fillRect(a[0], a[1], 0.08 * k, H);
    g.fillStyle = alpha('#ffe0c0', 0.35); g.fillRect(a[0], b[1] - 0.04 * k, W, 0.04 * k); g.fillRect(b[0] - 0.04 * k, a[1], 0.04 * k, H);
    g.strokeStyle = alpha('#2a0a06', 0.6); g.lineWidth = Math.max(1, 0.02 * k); g.strokeRect(a[0], a[1], W, H);
    return;
  }
  if (bricked > 0) {   // part-filled: glass first, then brick courses up to the fill line
    sash(g, c, Z, w, { ...o, bricked: 0 });
    const yf = lerp(w.y0, w.y1, bricked); brickFill(g, c, Z - 0.002, w.x0, w.y0, w.x1, yf, 0);
    const f0 = P(c, w.x0, yf, Z); g.fillStyle = alpha('#5a1a10', 0.32); g.fillRect(a[0], f0[1], W, b[1] - f0[1]);
    g.fillStyle = '#d9c4a8'; g.fillRect(a[0], f0[1] - 0.02 * k, W, 0.03 * k);
    return;
  }
  // reveal + glass
  g.fillStyle = '#3a2a28'; g.fillRect(a[0], a[1], W, H);
  const p = 0.07 * k; g.fillStyle = linGrad(g, 0, a[1], 0, b[1], [sky[0], mix(sky[0], sky[1], 0.5), sky[1]]); g.fillRect(a[0] + p, a[1] + p, W - 2 * p, H - 2 * p);
  g.fillStyle = alpha('#2a1e30', 0.35); g.fillRect(a[0] + p, a[1] + p + (H - 2 * p) * 0.52, W - 2 * p, (H - 2 * p) * 0.48);
  if (glowA > 0) { g.fillStyle = alpha('#ffd27a', glowA); g.fillRect(a[0] + p, a[1] + p, W - 2 * p, H - 2 * p); }
  // diagonal shine
  g.save(); g.beginPath(); g.rect(a[0] + p, a[1] + p, W - 2 * p, H - 2 * p); g.clip(); g.fillStyle = alpha('#ffffff', 0.28);
  const sx = a[0] + ((t * 0.15 + (w.x0 * 0.37)) % 1.6 - 0.3) * W * 1.5; g.beginPath(); g.moveTo(sx, a[1]); g.lineTo(sx + W * 0.25, a[1]); g.lineTo(sx - W * 0.35, b[1]); g.lineTo(sx - W * 0.6, b[1]); g.closePath(); g.fill(); g.restore();
  // white frame + glazing bars (6 over 6)
  g.strokeStyle = '#f7f3ea'; g.lineWidth = Math.max(1.5, 0.055 * k); g.strokeRect(a[0] + p * 0.6, a[1] + p * 0.6, W - 1.2 * p, H - 1.2 * p);
  g.lineWidth = Math.max(1.5, 0.07 * k); g.beginPath(); g.moveTo(a[0], (a[1] + b[1]) / 2); g.lineTo(b[0], (a[1] + b[1]) / 2); g.stroke();
  g.lineWidth = Math.max(1, 0.03 * k); g.beginPath();
  for (const u of [1 / 3, 2 / 3]) { g.moveTo(lerp(a[0], b[0], u), a[1]); g.lineTo(lerp(a[0], b[0], u), b[1]); }
  for (const v of [0.25, 0.75]) { g.moveTo(a[0], lerp(a[1], b[1], v)); g.lineTo(b[0], lerp(a[1], b[1], v)); } g.stroke();
}

function door(g, c, Z, X, col) {
  const a = P(c, X - 0.6, 2.55, Z), b = P(c, X + 0.6, 0.35, Z), k = a[2], W = b[0] - a[0], H = b[1] - a[1], cx = (a[0] + b[0]) / 2;
  // stone surround + fanlight
  g.fillStyle = '#efe3cc'; rr(g, a[0] - 0.22 * k, a[1] - 0.85 * k, W + 0.44 * k, H + 0.85 * k, 0.05 * k); g.fill();
  g.fillStyle = '#2a2232'; g.beginPath(); g.arc(cx, a[1], W / 2, Math.PI, 0); g.closePath(); g.fill();
  g.fillStyle = linGrad(g, 0, a[1] - W / 2, 0, a[1], ['#f6d28a', '#c9884a']); g.beginPath(); g.arc(cx, a[1], W / 2 - 0.05 * k, Math.PI, 0); g.closePath(); g.fill();
  g.strokeStyle = '#f7f3ea'; g.lineWidth = Math.max(1, 0.025 * k); for (let i = 0; i <= 6; i++) { const an = Math.PI + (i / 6) * Math.PI; g.beginPath(); g.moveTo(cx, a[1]); g.lineTo(cx + Math.cos(an) * W / 2, a[1] + Math.sin(an) * W / 2); g.stroke(); }
  // the door: six panels
  g.fillStyle = col; g.fillRect(a[0], a[1], W, H);
  g.strokeStyle = shade(col, -0.35); g.lineWidth = Math.max(1, 0.02 * k);
  for (let r = 0; r < 3; r++) for (let s = 0; s < 2; s++) g.strokeRect(a[0] + (0.1 + s * 0.52) * W / 1.12 * 1.0 + 0.04 * k, a[1] + (0.05 + r * 0.32) * H, W * 0.36, H * 0.26);
  g.fillStyle = '#e8c062'; g.beginPath(); g.arc(cx, a[1] + H * 0.42, 0.06 * k, 0, 7); g.fill(); g.beginPath(); g.arc(b[0] - 0.12 * k, a[1] + H * 0.55, 0.035 * k, 0, 7); g.fill();
  g.fillStyle = alpha('#000', 0.25); g.fillRect(a[0], a[1], W, 0.06 * k);
  // steps
  for (let i = 0; i < 2; i++) { const s0 = P(c, X - 0.85 - i * 0.12, 0.35 - i * 0.17, Z - 0.05), s1 = P(c, X + 0.85 + i * 0.12, 0.18 - i * 0.17, Z - 0.05); g.fillStyle = shade('#d8ccb6', -0.08 * i); g.fillRect(s0[0], s0[1], s1[0] - s0[0], s1[1] - s0[1]); }
}

function lampPost(g, c, X, Z, t) {
  line3(g, c, [X, 0, Z], [X, 3.4, Z], 0.09, '#1d1a22', true);
  const [x, y, k] = P(c, X, 3.65, Z);
  glow(g, x, y, 0.9 * k, '#ffcf7a', 0.35 + 0.05 * Math.sin(t * 6));
  g.fillStyle = '#1d1a22'; g.beginPath(); g.moveTo(x - 0.2 * k, y - 0.3 * k); g.lineTo(x + 0.2 * k, y - 0.3 * k); g.lineTo(x + 0.14 * k, y + 0.28 * k); g.lineTo(x - 0.14 * k, y + 0.28 * k); g.closePath(); g.fill();
  g.fillStyle = '#ffe2a0'; g.fillRect(x - 0.12 * k, y - 0.22 * k, 0.24 * k, 0.44 * k);
  g.fillStyle = '#1d1a22'; g.beginPath(); g.moveTo(x - 0.26 * k, y - 0.3 * k); g.lineTo(x, y - 0.5 * k); g.lineTo(x + 0.26 * k, y - 0.3 * k); g.closePath(); g.fill();
}

// o: { items:[{z,draw}], bricked(h,f,col)->0..1, overlay(g,h,f,col,rect), houses:[i0,i1], tod (0 day .. 1 dusk), doors:[colours], dim }
export function georgianStreet(g, c, t, o = {}) {
  const tod = o.tod ?? 0.35, houses = o.houses || [-4, 4];
  // sky
  const top = mix('#3f74c0', '#2a3478', tod), mid = mix('#f0c79a', '#e8805a', tod), low = mix('#ffdca0', '#ffa860', tod);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, [top, mid, low, low]); g.fillRect(-50, -50, E.W + 100, E.H + 100);
  const [sunx, suny] = P(c, 22, 14, 60); glow(g, sunx, suny, 520, '#fff0c8', 0.5); glow(g, sunx, suny, 160, '#ffffff', 0.6);
  FX.clouds(g, { seed: 12, count: 5, y: E.H * 0.12, h: 110, color: '#fff4e0', a: 0.22 });
  // far rooftops beyond the terrace
  { const r = rng(4); for (let i = -14; i < 14; i++) { const X = i * 3.1, h = 12 + r() * 4; quad3(g, c, [[X, 0, GF + 14], [X + 3.0, 0, GF + 14], [X + 3.0, h, GF + 14], [X, h, GF + 14]], mix('#c89a8a', '#9a6a7a', tod)); if (r() > 0.5) box3(g, c, { x0: X + 0.8, x1: X + 1.4, y0: h, y1: h + 1.4, z0: GF + 13.6, z1: GF + 14 }, boxCols(mix('#b88a7a', '#8a5a6a', tod))); } }
  // the terrace front
  const XL = houses[0] * HW - HW / 2, XR = houses[1] * HW + HW / 2;
  brickFill(g, c, GF, XL, 0, XR, PARAPET);
  // light: warm wash from the right, darker toward the ground
  { const a = P(c, XL, PARAPET, GF), b = P(c, XR, 0, GF); g.fillStyle = linGrad(g, 0, a[1], 0, b[1], [alpha('#ffcf8a', 0.16), alpha('#ffcf8a', 0.05), alpha('#2a1020', 0.2)]); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    const s0 = P(c, 6, 0, GF); g.fillStyle = linGrad(g, s0[0] - 900, 0, s0[0] + 600, 0, [alpha('#3a1830', 0.16), alpha('#ffd08a', 0), alpha('#ffd08a', 0.14)]); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
  // stone band + parapet cornice + roof + chimneys
  quad3(g, c, [[XL, 3.45, GF - 0.01], [XR, 3.45, GF - 0.01], [XR, 3.65, GF - 0.01], [XL, 3.65, GF - 0.01]], '#efe3cc');
  box3(g, c, { x0: XL, x1: XR, y0: PARAPET, y1: PARAPET + 0.35, z0: GF - 0.2, z1: GF + 0.1 }, boxCols('#efe3cc'));
  quad3(g, c, [[XL, PARAPET + 0.35, GF + 0.1], [XR, PARAPET + 0.35, GF + 0.1], [XR, PARAPET + 2.2, GF + 3.5], [XL, PARAPET + 2.2, GF + 3.5]], mix('#4a5468', '#3a3048', tod));
  for (let h = houses[0]; h <= houses[1] + 1; h++) { const X = h * HW - HW / 2; box3(g, c, { x0: X - 0.45, x1: X + 0.45, y0: PARAPET + 1.0, y1: PARAPET + 2.9, z0: GF + 1.6, z1: GF + 2.4 }, boxCols('#a94b33'));
    for (const dx of [-0.22, 0.22]) box3(g, c, { x0: X + dx - 0.09, x1: X + dx + 0.09, y0: PARAPET + 2.9, y1: PARAPET + 3.25, z0: GF + 1.9, z1: GF + 2.1 }, boxCols('#c8784a')); }
  // party-wall pilasters between houses
  for (let h = houses[0]; h <= houses[1] + 1; h++) { const X = h * HW - HW / 2; quad3(g, c, [[X - 0.06, 0, GF - 0.01], [X + 0.06, 0, GF - 0.01], [X + 0.06, PARAPET, GF - 0.01], [X - 0.06, PARAPET, GF - 0.01]], alpha('#5a2418', 0.35)); }
  // windows + doors
  const doors = o.doors || ['#1d2a4a', '#2a5a3a', '#7a1f2a', '#1a1a1a', '#2a4a7a', '#5a2a5a'];
  for (let h = houses[0]; h <= houses[1]; h++) {
    for (let f = 0; f < 3; f++) for (let col = -1; col <= 1; col++) {
      if (f === 0 && col === -1) { door(g, c, GF - 0.005, h * HW + COLX[0], doors[((h % doors.length) + doors.length) % doors.length]); continue; }
      const w = winRect(h, f, col), bk = o.bricked ? o.bricked(h, f, col) : 0;
      sash(g, c, GF - 0.005, w, { bricked: bk, t, glowA: o.glow ? o.glow(h, f, col) : 0, sky: [mix('#8ab8e8', '#5a6aa8', tod), mix('#f6d8a0', '#ff9a5a', tod)] });
      if (o.overlay) o.overlay(g, h, f, col, w);
    }
  }
  // basement area: railings + pavement + kerb + cobbles
  const ZR = GF - 1.6;
  quad3(g, c, [[XL - 20, 0, ZR], [XR + 20, 0, ZR], [XR + 20, 0, GF], [XL - 20, 0, GF]], '#5a4a48');                     // area (sunken, dark)
  quad3(g, c, [[XL - 20, 0, ZR - 2.4], [XR + 20, 0, ZR - 2.4], [XR + 20, 0, ZR], [XL - 20, 0, ZR]], '#cbbfa8');           // pavement
  for (let z = ZR - 2.4; z < ZR; z += 0.6) line3(g, c, [XL - 20, 0.001, z], [XR + 20, 0.001, z], 1.2, alpha('#8a7a64', 0.5));
  quad3(g, c, [[XL - 20, 0, Math.min(ZR - 2.4, c.z + 0.3)], [XR + 20, 0, Math.min(ZR - 2.4, c.z + 0.3)], [XR + 20, 0, ZR - 2.4], [XL - 20, 0, ZR - 2.4]], '#7a6a62'); // road
  { const TONES = ['#8a7a70', '#7a6a62', '#968478', '#6e5e58', '#84746a'];
    for (let z = ZR - 2.55, row = 0; z > c.z + 0.35; z -= 0.2, row++) {
      const d = z - c.z, k = c.f / d, cw = 0.2 * k; if (cw < 2.5) continue;
      const xs = c.x - (c.cx + 40) / k, xe = c.x + (E.W - c.cx + 40) / k, off = row % 2 ? 0.1 : 0;
      for (let X = Math.floor((xs - off) / 0.2) * 0.2 + off; X < xe; X += 0.2) { const p0 = P(c, X + 0.012, 0, z), p1 = P(c, X + 0.188, 0, z - 0.17); const h = Math.abs(p1[1] - p0[1]); if (h < 1) continue;
        g.fillStyle = TONES[(((Math.round(X * 5) * 7 + row * 3) % 5) + 5) % 5]; rr(g, p0[0], p0[1], p1[0] - p0[0], h, Math.min(h, p1[0] - p0[0]) * 0.35); g.fill(); } } }
  line3(g, c, [XL - 20, 0.01, ZR - 2.4], [XR + 20, 0.01, ZR - 2.4], 3, '#efe6d4');
  // iron railings (skip in front of each door: the steps bridge the area)
  const rl = [];
  for (let X = XL; X <= XR; X += 0.16) { const hh = Math.round((X - XL) / HW + houses[0]); if (Math.abs(X - (hh * HW + COLX[0])) < 0.9 || Math.abs(X - ((hh - 1) * HW + COLX[0])) < 0.9 && false) continue; rl.push(X); }
  for (const X of rl) { line3(g, c, [X, 0, ZR], [X, 1.05, ZR], 0.022, '#1d1a22', true); const [x, y, k] = P(c, X, 1.1, ZR); g.fillStyle = '#1d1a22'; g.beginPath(); g.moveTo(x, y - 0.07 * k); g.lineTo(x + 0.03 * k, y); g.lineTo(x - 0.03 * k, y); g.closePath(); g.fill(); }
  line3(g, c, [XL, 0.95, ZR], [XR, 0.95, ZR], 0.03, '#1d1a22', true); line3(g, c, [XL, 0.15, ZR], [XR, 0.15, ZR], 0.03, '#1d1a22', true);
  // lamp posts + characters/props, depth-sorted
  const items = [...(o.items || [])];
  for (const X of o.lamps || [-4.5, 6.6]) items.push({ z: ZR - 2.2, draw: (g) => lampPost(g, c, X, ZR - 2.2, t) });
  items.sort((a, b) => b.z - a.z).forEach(it => it.draw(g));
  // warm low sun haze + dust
  g.fillStyle = linGrad(g, 0, E.H * 0.4, 0, E.H, [alpha('#ffb870', 0), alpha('#ffb870', 0.12)]); g.fillRect(0, 0, E.W, E.H);
  FX.dust(g, t, { count: 26, color: '#fff0c8', a: 0.3, size: 2.2, speed: 5, seed: 31 });
  if (o.dim) { g.fillStyle = alpha('#140c18', o.dim); g.fillRect(0, 0, E.W, E.H); }
}

// flat house front in screen space: top-left (x, y), width w, cols x floors of sash windows, ppm = pixels per metre
export function flatHouse(g, x, y, cols, floors, ppm, o = {}) {
  const bayW = 1.75, fh = 2.9, W = cols * bayW * ppm + 0.6 * ppm, H = floors * fh * ppm + 0.8 * ppm;
  const pat = g.createPattern(brickTile(), 'repeat'); pat.setTransform(new DOMMatrix().translate(x, y).scale(ppm / TPM)); g.fillStyle = pat; g.fillRect(x, y, W, H);
  g.fillStyle = '#efe3cc'; g.fillRect(x - 0.1 * ppm, y - 0.3 * ppm, W + 0.2 * ppm, 0.32 * ppm);
  g.fillStyle = '#4a5468'; g.beginPath(); g.moveTo(x - 0.1 * ppm, y - 0.3 * ppm); g.lineTo(x + 0.6 * ppm, y - 1.6 * ppm); g.lineTo(x + W - 0.6 * ppm, y - 1.6 * ppm); g.lineTo(x + W + 0.1 * ppm, y - 0.3 * ppm); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = Math.max(2, 0.05 * ppm); g.strokeRect(x, y, W, H);
  // flat camera so sash() can draw in screen space at this scale
  const c = { x: 0, y: 0, z: 0, f: ppm, cx: x, cy: y + H }, Zf = 1;
  for (let f = 0; f < floors; f++) for (let i = 0; i < cols; i++) {
    const X = 0.3 + bayW * i + bayW / 2, Y0 = 0.5 + f * fh + 0.45;
    if (f === 0 && i === (o.doorCol ?? -1)) { g.fillStyle = o.door || '#1d2a4a'; const a = P(c, X - 0.5, Y0 + 1.6, Zf), b = P(c, X + 0.5, 0.3, Zf); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); continue; }
    const w = { x0: X - 0.5, x1: X + 0.5, y0: Y0, y1: Y0 + 1.75 };
    sash(g, c, Zf, w, { bricked: o.bricked ? o.bricked(f, i) : 0, t: o.t || 0, glowA: o.glow ? o.glow(f, i) : 0 });
    if (o.overlay) o.overlay(g, f, i, P(c, X, Y0 + 0.88, Zf));
  }
  return { W, H };
}
