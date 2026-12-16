// lib/beard.js — props for the beard-tax short: the series badge, the copper beard token (both faces + edge), silver
// ruble stacks, the kopeck, Peter's razor, the decree + wax seal, the treasury chest, the Europe map and Peter's portrait.
import { E, registerShot, clamp, lerp, ease, prog, alpha, shade, rr, linGrad, radGrad, glow, rng } from '/engine/core.js';
import { INK, beardShape } from './bean.js';
import { outlinedText, card } from './ui.js';

export const CYR = 'DejaVu Serif';          // Cyrillic-capable serif for the coin lettering
export const COPPER = ['#f6b37a', '#d47a3e', '#9a4a22', '#6a2e14'];

// ---------------------------------------------------------------- series badge (every frame, top-left)
export function seriesBadge(g) {
  const x = 40, y = 150, h = 66, txt = 'WEIRD TAXES', num = '#3';
  g.save(); g.font = '700 40px Fredoka'; const w1 = g.measureText(txt).width; g.font = '700 44px Fredoka'; const w2 = g.measureText(num).width;
  const w = 26 + 34 + 14 + w1 + 18 + w2 + 26;
  rr(g, x + 3, y + 6, w, h, h / 2); g.fillStyle = alpha('#000', 0.3); g.fill();
  rr(g, x, y, w, h, h / 2); g.fillStyle = '#1b1a22'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.stroke();
  // tiny coin icon
  const cx = x + 26 + 17, cy = y + h / 2; g.fillStyle = '#ffc93a'; g.beginPath(); g.arc(cx, cy, 17, 0, 7); g.fill(); g.strokeStyle = '#b87a10'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 11, 0, 7); g.stroke();
  g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.font = '700 40px Fredoka'; g.fillText(txt, cx + 17 + 14, cy + 2);
  g.fillStyle = '#ffd23f'; g.font = '700 44px Fredoka'; g.fillText(num, cx + 17 + 14 + w1 + 18, cy + 2);
  g.restore();
}
// registerShot wrapper that always paints the badge on top
export function shot(id, draw) { registerShot(id, { draw(g, t, info) { draw(g, t, info); seriesBadge(g); } }); }

// ---------------------------------------------------------------- the beard token
// face: 'beard' (nose + moustache + beard, ДЕНГИ ВЗЯТЫ) | 'eagle' (double-headed eagle, 1705)
// spin: rotation about the vertical axis (0 = facing us). Past ±90° the other face shows.
export function token(g, x, y, r, o = {}) {
  const { spin = 0, face = 'beard', rot = 0, shine = 0, underline = 0, a = 1, edgeText = 0 } = o;
  const c = Math.cos(spin), sx = Math.abs(c), showFace = c >= 0 ? face : (face === 'beard' ? 'eagle' : 'beard');
  const th = r * 0.16;                                  // coin thickness (screen px when edge-on)
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot);
  // edge band (visible when turned): back rim ellipse at -d, a band between, the face at +d
  const d = th * 0.5 * Math.sin(spin);
  if (Math.abs(d) > 0.3) {
    const eg = linGrad(g, 0, -r, 0, r, [COPPER[1], COPPER[2], COPPER[3], COPPER[2]]);
    g.fillStyle = eg; g.beginPath(); g.ellipse(-d, 0, Math.max(0.5, r * sx), r, 0, 0, 7); g.fill(); g.fillRect(Math.min(-d, d), -r, Math.abs(2 * d), 2 * r);
    g.strokeStyle = alpha(COPPER[3], 0.6); g.lineWidth = Math.max(1, r * 0.012); for (let i = -14; i <= 14; i++) { const yy = (i / 14) * r * 0.97; g.beginPath(); g.moveTo(-d, yy); g.lineTo(d, yy); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = r * 0.03; g.beginPath(); g.ellipse(-d, 0, Math.max(0.5, r * sx), r, 0, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-d, -r); g.lineTo(d, -r); g.moveTo(-d, r); g.lineTo(d, r); g.stroke();
    g.translate(d, 0); }
  if (sx > 0.02) {
    g.save(); g.scale(sx, 1);
    // body
    g.fillStyle = radGrad(g, -r * 0.35, -r * 0.4, r * 0.1, r * 1.3, [COPPER[0], COPPER[1], COPPER[2]]); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.lineWidth = r * 0.05; g.strokeStyle = INK; g.stroke();
    // raised rim + beaded border
    g.strokeStyle = shade(COPPER[1], 0.2); g.lineWidth = r * 0.06; g.beginPath(); g.arc(0, 0, r * 0.9, 0, 7); g.stroke();
    g.fillStyle = shade(COPPER[2], -0.1); for (let i = 0; i < 44; i++) { const ang = (i / 44) * Math.PI * 2; g.beginPath(); g.arc(Math.cos(ang) * r * 0.82, Math.sin(ang) * r * 0.82, r * 0.022, 0, 7); g.fill(); }
    const emb = (fn) => { g.save(); g.translate(r * 0.012, r * 0.018); g.fillStyle = alpha(COPPER[3], 0.75); g.strokeStyle = alpha(COPPER[3], 0.75); fn(true); g.restore(); g.fillStyle = shade(COPPER[1], 0.1); g.strokeStyle = shade(COPPER[0], 0.1); fn(false); };
    if (showFace === 'beard') {
      // nose + curled moustache + long pointed beard emblem
      emb((dark) => { g.lineCap = 'round'; g.lineJoin = 'round';
        // nose
        g.beginPath(); g.moveTo(-r * 0.04, -r * 0.2); g.quadraticCurveTo(r * 0.02, -r * 0.1, r * 0.08, -r * 0.0); g.quadraticCurveTo(r * 0.02, r * 0.05, -r * 0.08, r * 0.01); g.quadraticCurveTo(-r * 0.02, -r * 0.08, -r * 0.04, -r * 0.2); g.closePath(); g.fill();
        // beard: wavy pointed shape
        g.beginPath(); g.moveTo(-r * 0.36, r * 0.08); g.quadraticCurveTo(-r * 0.42, r * 0.42, -r * 0.16, r * 0.62); g.quadraticCurveTo(-r * 0.04, r * 0.7, 0, r * 0.78); g.quadraticCurveTo(r * 0.04, r * 0.7, r * 0.16, r * 0.62); g.quadraticCurveTo(r * 0.42, r * 0.42, r * 0.36, r * 0.08); g.quadraticCurveTo(r * 0.18, r * 0.26, 0, r * 0.24); g.quadraticCurveTo(-r * 0.18, r * 0.26, -r * 0.36, r * 0.08); g.closePath(); g.fill();
        // moustache: two curls
        for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, r * 0.08); g.quadraticCurveTo(s * r * 0.2, r * 0.02, s * r * 0.34, r * 0.12); g.quadraticCurveTo(s * r * 0.44, r * 0.06, s * r * 0.42, -r * 0.02); g.quadraticCurveTo(s * r * 0.5, r * 0.12, s * r * 0.34, r * 0.19); g.quadraticCurveTo(s * r * 0.18, r * 0.2, 0, r * 0.15); g.closePath(); g.fill(); }
        if (!dark) { g.strokeStyle = alpha(COPPER[3], 0.55); g.lineWidth = r * 0.018;
          for (let i = -3; i <= 3; i++) { const x0 = i * r * 0.085; g.beginPath(); g.moveTo(x0, r * 0.3); g.quadraticCurveTo(x0 + r * 0.04 * Math.sign(i || 1), r * 0.45, x0 * 0.45, r * (0.62 + 0.03 * (3 - Math.abs(i)))); g.stroke(); }
          g.beginPath(); g.moveTo(0, r * 0.08); g.lineTo(0, r * 0.15); g.stroke(); } });
      // ДЕНГИ / ВЗЯТЫ
      emb(() => { g.font = `700 ${r * 0.2}px "${CYR}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ДЕНГИ', 0, -r * 0.6); g.fillText('ВЗЯТЫ', 0, -r * 0.38); });
      if (underline > 0) { const w = r * 0.62 * clamp(underline); g.strokeStyle = '#ffd23f'; g.lineWidth = r * 0.04; g.lineCap = 'round';
        for (const yy of [-r * 0.49, -r * 0.27]) { g.beginPath(); g.moveTo(-r * 0.31, yy); g.lineTo(-r * 0.31 + w, yy); g.stroke(); } }
    } else {
      // double-headed eagle + 1705
      emb((dark) => { g.lineWidth = r * 0.03; g.lineJoin = 'round';
        g.beginPath(); g.moveTo(0, -r * 0.05); for (const s of [-1, 1]) { g.lineTo(s * r * 0.48, -r * 0.3); g.lineTo(s * r * 0.42, -r * 0.08); g.lineTo(s * r * 0.5, r * 0.02); g.lineTo(s * r * 0.3, r * 0.06); g.lineTo(s * r * 0.36, r * 0.18); g.lineTo(s * r * 0.12, r * 0.12); g.lineTo(0, r * 0.38); } g.closePath(); g.fill();
        for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * 0.14, -r * 0.24, r * 0.07, 0, 7); g.fill(); g.beginPath(); g.moveTo(s * r * 0.2, -r * 0.26); g.lineTo(s * r * 0.28, -r * 0.22); g.lineTo(s * r * 0.19, -r * 0.2); g.fill(); }
        g.beginPath(); g.moveTo(-r * 0.1, -r * 0.36); g.lineTo(-r * 0.06, -r * 0.46); g.lineTo(0, -r * 0.38); g.lineTo(r * 0.06, -r * 0.46); g.lineTo(r * 0.1, -r * 0.36); g.closePath(); g.fill(); });
      emb(() => { g.font = `700 ${r * 0.2}px "${CYR}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1705', 0, r * 0.56); });
    }
    // light sweep
    if (shine > 0) { g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); g.globalCompositeOperation = 'lighter'; const px = lerp(-r * 1.6, r * 1.6, shine);
      g.fillStyle = linGrad(g, px - r * 0.3, -r, px + r * 0.3, r, [alpha('#fff3d0', 0), alpha('#fff3d0', 0.55), alpha('#fff3d0', 0)]); g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
    g.fillStyle = alpha('#ffffff', 0.18); g.beginPath(); g.ellipse(-r * 0.35, -r * 0.45, r * 0.32, r * 0.16, -0.6, 0, 7); g.fill();
    g.restore();
  }
  g.restore();
}
// the coin seen exactly edge-on, as a long copper band with lettering scrolling along it. off: scroll in px
export function tokenEdge(g, x, y, len, h, off = 0, text = 'БОРОДА ЛИШНЯЯ ТЯГОТА', o = {}) {
  g.save(); g.translate(x, y);
  rr(g, -len / 2, -h / 2, len, h, h * 0.25); g.fillStyle = linGrad(g, 0, -h / 2, 0, h / 2, [COPPER[0], COPPER[1], COPPER[2], COPPER[3]]); g.fill();
  g.save(); rr(g, -len / 2, -h / 2, len, h, h * 0.25); g.clip();
  g.font = `700 ${h * 0.56}px "${CYR}"`; g.textAlign = 'left'; g.textBaseline = 'middle'; const unit = text + '  ✦  ', uw = g.measureText(unit).width;
  for (let k = -1; k < Math.ceil(len / uw) + 2; k++) { const xx = -len / 2 + k * uw - (off % uw);
    g.fillStyle = alpha(COPPER[3], 0.85); g.fillText(unit, xx + h * 0.025, h * 0.04); g.fillStyle = shade(COPPER[0], 0.15); g.fillText(unit, xx, 0); }
  // cylinder shading toward the ends
  g.fillStyle = linGrad(g, -len / 2, 0, len / 2, 0, [alpha('#1a0c06', 0.75), alpha('#1a0c06', 0), [0.2, alpha('#1a0c06', 0)], [0.8, alpha('#1a0c06', 0)], alpha('#1a0c06', 0.75)]); g.fillRect(-len / 2, -h / 2, len, h);
  g.fillStyle = alpha('#ffffff', 0.2); g.fillRect(-len / 2, -h / 2 + h * 0.12, len, h * 0.08);
  g.restore();
  rr(g, -len / 2, -h / 2, len, h, h * 0.25); g.strokeStyle = INK; g.lineWidth = Math.max(4, h * 0.05); g.stroke();
  g.restore();
}

// ---------------------------------------------------------------- money
export function silverCoin(g, x, y, r, o = {}) {
  g.save(); g.translate(x, y); g.fillStyle = radGrad(g, -r * 0.3, -r * 0.3, r * 0.1, r * 1.2, ['#ffffff', '#d4d8e2', '#8a90a0']); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = r * 0.08; g.stroke(); g.strokeStyle = '#9aa0b0'; g.lineWidth = r * 0.05; g.beginPath(); g.arc(0, 0, r * 0.74, 0, 7); g.stroke();
  g.fillStyle = '#9aa0b0'; g.font = `700 ${r * 0.8}px "${CYR}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('₽', 0, r * 0.05);
  g.restore();
}
// a stack of n silver rubles seen slightly from above; n may be fractional while it grows (top coin drops in)
export function rubleStack(g, x, y, r, n, o = {}) {
  const th = r * 0.2, full = Math.floor(n), part = n - full;
  g.save(); g.fillStyle = alpha('#000', 0.28); g.beginPath(); g.ellipse(x, y + th * 0.5, r * 1.25, r * 0.42, 0, 0, 7); g.fill();
  const disc = (yy, k = 1) => { g.fillStyle = linGrad(g, x - r, 0, x + r, 0, ['#9aa0b0', '#e8ecf4', '#b8bec8', '#7a8090']); g.beginPath(); g.ellipse(x, yy, r, r * 0.36, 0, 0, Math.PI); g.lineTo(x - r, yy - th); g.ellipse(x, yy - th, r, r * 0.36, 0, Math.PI, 0, true); g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke();
    g.fillStyle = linGrad(g, x - r, yy - th, x + r, yy - th, ['#f4f6fa', '#c8ccd6']); g.beginPath(); g.ellipse(x, yy - th, r, r * 0.36, 0, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = alpha('#8a90a0', 0.8); g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, yy - th, r * 0.72, r * 0.26, 0, 0, 7); g.stroke(); };
  for (let i = 0; i < full; i++) disc(y - i * th);
  if (part > 0.001) disc(y - full * th - (1 - ease.out(part)) * r * 3);
  g.restore();
  return y - n * th;   // top y
}
export function kopeck(g, x, y, r, spin = 0) {
  const sx = Math.max(0.1, Math.abs(Math.cos(spin))); g.save(); g.translate(x, y); g.scale(sx, 1);
  g.fillStyle = radGrad(g, -r * 0.3, -r * 0.3, r * 0.1, r * 1.2, [COPPER[0], COPPER[1], COPPER[2]]); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = Math.max(2, r * 0.1); g.stroke();
  g.strokeStyle = shade(COPPER[2], -0.1); g.lineWidth = r * 0.06; g.beginPath(); g.arc(0, 0, r * 0.72, 0, 7); g.stroke();
  g.restore();
}

// ---------------------------------------------------------------- Peter's razor (straight razor). open 0..1 swings the blade out
export function razor(g, x, y, s, rot = 0, open = 1, gleam = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = 'round';
  // handle (scales)
  rr(g, -150, -16, 160, 32, 16); g.fillStyle = linGrad(g, 0, -16, 0, 16, ['#5a3a24', '#3a2416']); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#e8c062'; for (const px of [-130, -10]) { g.beginPath(); g.arc(px, 0, 6, 0, 7); g.fill(); }
  // blade pivoting at (0,0)
  g.save(); g.rotate(-Math.PI * (1 - open));
  g.beginPath(); g.moveTo(0, -12); g.lineTo(170, -18); g.quadraticCurveTo(200, -14, 196, 8); g.lineTo(10, 16); g.closePath();
  g.fillStyle = linGrad(g, 0, -18, 0, 16, ['#ffffff', '#cfd6e2', '#8a94a6']); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha('#ffffff', 0.9); g.lineWidth = 3; g.beginPath(); g.moveTo(14, 10); g.lineTo(190, 4); g.stroke();
  if (gleam > 0) { const gx = lerp(10, 190, gleam); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, gx, -2, 70, '#ffffff', 0.9 * Math.sin(Math.PI * gleam));
    g.strokeStyle = alpha('#ffffff', Math.sin(Math.PI * gleam)); g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(gx - 44, -2); g.lineTo(gx + 44, -2); g.moveTo(gx, -46); g.lineTo(gx, 42); g.stroke(); g.restore(); }
  g.restore();
  g.restore();
}

// ---------------------------------------------------------------- the decree (parchment with fake Cyrillic lines) + wax seal
export function decree(g, x, y, w, o = {}) {
  const { rot = 0, lines = 1, title = 'УКАЗ' } = o, h = w * 1.3;
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = alpha('#000', 0.3); rr(g, -w / 2 + 12, -h / 2 + 16, w, h, 12); g.fill();
  g.fillStyle = linGrad(g, -w / 2, 0, w / 2, 0, ['#ead6a8', '#f8ecd0', '#e6cf9c']); rr(g, -w / 2, -h / 2, w, h, 12); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#6a3a1a'; g.font = `700 ${w * 0.13}px "${CYR}"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, 0, -h / 2 + w * 0.15);
  g.strokeStyle = alpha('#6a3a1a', 0.5); g.lineWidth = w * 0.014; g.lineCap = 'round';
  const n = 9, shown = Math.floor(n * clamp(lines));
  for (let i = 0; i < shown; i++) { const yy = -h / 2 + w * 0.32 + i * w * 0.085, len = w * (0.62 + 0.14 * ((i * 5) % 3) / 2) * (i === n - 1 ? 0.5 : 1);
    g.beginPath(); let xx = -w * 0.36; g.moveTo(xx, yy); while (xx < -w * 0.36 + len) { xx += w * 0.04; g.lineTo(xx, yy + Math.sin(xx * 0.3 + i) * w * 0.006); } g.stroke(); }
  g.restore();
}
export function waxSeal(g, x, y, r, k = 1, col = '#b8202a') {
  if (k <= 0) return; const s = lerp(2.4, 1, ease.out(clamp(k))), a = clamp(k * 4);
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(s, s);
  g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 20; i++) { const ang = (i / 20) * Math.PI * 2, rr2 = r * (1 + 0.08 * Math.sin(i * 2.7)); i ? g.lineTo(Math.cos(ang) * rr2, Math.sin(ang) * rr2) : g.moveTo(Math.cos(ang) * rr2, Math.sin(ang) * rr2); } g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = r * 0.07; g.stroke();
  g.fillStyle = shade(col, -0.25); g.beginPath(); g.arc(0, 0, r * 0.68, 0, 7); g.fill();
  // little double-eagle silhouette
  g.fillStyle = shade(col, 0.25); g.beginPath(); g.moveTo(0, -r * 0.05); for (const s2 of [-1, 1]) { g.lineTo(s2 * r * 0.45, -r * 0.32); g.lineTo(s2 * r * 0.38, -r * 0.02); g.lineTo(s2 * r * 0.18, r * 0.12); g.lineTo(0, r * 0.4); } g.closePath(); g.fill();
  g.fillStyle = alpha('#ffffff', 0.25); g.beginPath(); g.ellipse(-r * 0.35, -r * 0.4, r * 0.25, r * 0.12, -0.6, 0, 7); g.fill();
  g.restore();
}

// ---------------------------------------------------------------- treasury chest. open 0..1 lifts the lid
export function chest(g, x, y, w, open = 0, o = {}) {
  const h = w * 0.55, lid = w * 0.3;
  g.save(); g.translate(x, y); g.lineJoin = 'round';
  g.fillStyle = alpha('#000', 0.35); g.beginPath(); g.ellipse(0, 6, w * 0.62, w * 0.07, 0, 0, 7); g.fill();
  // inside back (visible when open)
  if (open > 0.05) { g.fillStyle = '#1a0c06'; rr(g, -w / 2 + 10, -h - 6, w - 20, 40, 8); g.fill(); if (o.inside) o.inside(g, -h); }
  // body
  rr(g, -w / 2, -h, w, h, 14); g.fillStyle = linGrad(g, 0, -h, 0, 0, ['#8a5430', '#5a3018']); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha('#2a1408', 0.5); g.lineWidth = 3; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(-w / 2 + 8, -h + (h * i) / 4); g.lineTo(w / 2 - 8, -h + (h * i) / 4); g.stroke(); }
  for (const sx of [-0.36, 0.36]) { g.fillStyle = '#c8a050'; g.fillRect(sx * w - 14, -h, 28, h); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(sx * w - 14, -h, 28, h); }
  // lid (rotates up about the back edge, drawn as a shrinking front face)
  const lk = 1 - ease.out(clamp(open)) * 1.9; // 1 closed -> negative when open (we see the underside)
  g.save(); g.translate(0, -h); g.scale(1, Math.max(-0.9, lk) || 0.001);
  g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2, -lid * 0.55); g.quadraticCurveTo(0, -lid * 1.25, w / 2, -lid * 0.55); g.lineTo(w / 2, 0); g.closePath();
  g.fillStyle = lk > 0 ? linGrad(g, 0, -lid, 0, 0, ['#a0683c', '#6a3a1e']) : '#3a1e10'; g.fill(); g.lineWidth = 7 / Math.max(0.2, Math.abs(lk)); g.strokeStyle = INK; g.stroke();
  g.restore();
  // lock
  if (open < 0.5) { g.fillStyle = '#e8c062'; rr(g, -22, -h - 14, 44, 46, 8); g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, -h + 4, 6, 0, 7); g.fill(); }
  g.restore();
}

// ---------------------------------------------------------------- Europe map (lon/lat -> map px)
const WATER = [
  [[-40, 35], [-9, 37], [-8.8, 42], [-9, 43.2], [-2, 43.5], [-1.4, 46.2], [-4.6, 48.4], [-1.6, 49.7], [1.6, 50.9], [4, 51.6], [4.8, 53], [8.5, 53.6], [8.2, 55.5], [8.6, 57.1], [10.6, 57.7], [10.4, 55.6], [11.2, 54.4], [14, 53.9], [18.6, 54.6], [21.2, 55.3], [21, 56.9], [24, 57.2], [24.3, 58.4], [23.5, 59.3], [28, 59.6], [30.3, 60], [28.5, 60.6], [25, 60.3], [22.4, 60.3], [21.4, 61.5], [21.6, 63.5], [25.4, 65.2], [24, 66], [21, 65], [17.6, 62.6], [17.2, 61], [18.8, 59.6], [16.6, 57.2], [14.4, 56], [12.8, 55.4], [11.8, 57.8], [11, 59], [10, 59], [8, 58], [5.4, 58.8], [5, 61.8], [8.2, 63.6], [13, 66], [-40, 66]],
  [[-40, 35], [-6, 35], [-5.6, 36], [-2, 36.7], [0, 38.7], [-0.3, 39.5], [0.9, 41], [3.2, 41.9], [3.1, 43.1], [6, 43.1], [8.7, 44.4], [10.2, 43.9], [11, 42.4], [13.7, 41.2], [15.7, 40], [15.6, 38], [16.5, 38.9], [17.2, 39], [16.9, 40.4], [18.5, 40.1], [16, 41.6], [14, 42.6], [12.3, 44.3], [12.4, 45.4], [13.7, 45.7], [15, 45], [17.5, 43], [19.5, 41.8], [19.4, 40], [21, 38.4], [21.7, 36.8], [23, 37.4], [23.2, 38.2], [22.6, 38.6], [24, 38.4], [23.3, 39.6], [22.6, 40.5], [24, 40.8], [26, 40.8], [26.2, 40], [26.7, 39], [27.2, 37.6], [28, 36.6], [30.6, 36.6], [36, 36.6], [36, 35]],
  [[28, 41.3], [28, 43.4], [30.7, 46.5], [33.5, 44.6], [36.5, 45.2], [39, 47.1], [37.4, 44.6], [41.6, 41.6], [36, 41.7], [31, 41.1]],
];
const LAND = [
  [[-5.7, 50.1], [1.4, 51.2], [1.7, 52.7], [0.2, 53.5], [-0.2, 54.5], [-1.6, 55.6], [-2, 57.6], [-3, 58.6], [-5, 58.6], [-6.2, 56.5], [-4.8, 55], [-3, 54], [-4.5, 53.3], [-4.6, 52], [-5.3, 51.7], [-3, 51.4]],
  [[-6, 52.2], [-6, 54], [-7.5, 55.2], [-10, 54.2], [-10.3, 51.8]],
];
export const CITIES = { moscow: [37.6, 55.75], amsterdam: [4.9, 52.37], london: [-0.13, 51.5], vienna: [16.37, 48.2], riga: [24.1, 56.95], konigsberg: [20.5, 54.7], warsaw: [21, 52.2], smolensk: [32.04, 54.78] };
export const mapXY = (lon, lat, ppd) => [(lon + 14) * ppd * 0.64, (66 - lat) * ppd];
// draw the map with its origin at (ox, oy), ppd pixels per degree of latitude
export function europeMap(g, ox, oy, ppd, o = {}) {
  const W = 56 * ppd * 0.64, H = 31 * ppd;
  g.save(); g.translate(ox, oy);
  g.fillStyle = linGrad(g, 0, 0, W, H, ['#e8d4a2', '#f2e2b8', '#e2c88e']); g.fillRect(-W, -H, W * 3, H * 3);
  const shapeP = (pts) => { g.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = mapXY(lo, la, ppd); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };
  for (const w of WATER) { shapeP(w); g.fillStyle = '#9cc4cc'; g.fill(); }
  for (const l of LAND) { shapeP(l); g.fillStyle = '#efdcae'; g.fill(); }
  g.lineJoin = 'round'; g.strokeStyle = alpha('#3a6a74', 0.85); g.lineWidth = Math.max(2, ppd * 0.09);
  for (const w of WATER) { shapeP(w); g.stroke(); } for (const l of LAND) { shapeP(l); g.stroke(); }
  // wave hatching
  g.strokeStyle = alpha('#ffffff', 0.35); g.lineWidth = Math.max(1.5, ppd * 0.05); const r = rng(3);
  for (let i = 0; i < 30; i++) { const lo = -13 + r() * 9, la = 40 + r() * 22, [x, y] = mapXY(lo, la, ppd); g.beginPath(); g.arc(x, y, ppd * 0.5, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  // Russia tint
  if (o.russia) { const [mx, my] = mapXY(37.6, 55.75, ppd); g.fillStyle = radGrad(g, mx, my, 0, ppd * 14, [alpha('#d84a3a', 0.22 * o.russia), alpha('#d84a3a', 0)]); g.fillRect(mx - ppd * 15, my - ppd * 15, ppd * 30, ppd * 30); }
  g.restore();
  return { W, H };
}

// ---------------------------------------------------------------- Peter's portrait in a gilt oval frame (drawn by fn at the origin, radius R)
export function portraitFrame(g, x, y, R, fn, o = {}) {
  g.save(); g.translate(x, y);
  g.fillStyle = alpha('#000', 0.35); g.beginPath(); g.ellipse(14, 22, R * 0.86 + 40, R + 40, 0, 0, 7); g.fill();
  g.fillStyle = linGrad(g, -R, -R, R, R, ['#ffe08a', '#c8922e', '#ffd46a', '#a8701e']); g.beginPath(); g.ellipse(0, 0, R * 0.86 + 40, R + 40, 0, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = alpha('#7a4a10', 0.6); g.lineWidth = 4; for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * (R * 0.86 + 20), Math.sin(a) * (R + 20), 7, 0, 7); g.stroke(); }
  g.save(); g.beginPath(); g.ellipse(0, 0, R * 0.86, R, 0, 0, 7); g.clip(); fn(g); g.restore();
  g.beginPath(); g.ellipse(0, 0, R * 0.86, R, 0, 0, 7); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  if (o.ribbon > 0) { const k = ease.outBack(clamp(o.ribbon)); g.save(); g.translate(R * 0.55, -R * 0.75); g.scale(k, k); g.rotate(0.6);
    g.fillStyle = '#1b1a22'; g.fillRect(-R * 0.7, -26, R * 1.4, 52); g.strokeStyle = '#000'; g.lineWidth = 4; g.strokeRect(-R * 0.7, -26, R * 1.4, 52); g.restore(); }
  g.restore();
}
// a little "falling tuft" of beard (for the shaving scene): drawn at (x, y), rotated, scale s
export function fallingBeard(g, x, y, s, rot, col, len = 1) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); beardShape(g, 44, 0, len, col, 2.4); g.restore(); }
