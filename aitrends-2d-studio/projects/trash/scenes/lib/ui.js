// lib/ui.js — toon UI pieces for the yawn short: chunky outlined pills, numbers, icons (thick dark outline, bright fills).
import { E, clamp, lerp, ease, prog, alpha, shade, rr, linGrad, radGrad, glow, measure, FONTS } from '/engine/core.js';
import { INK, drawHead } from './bean.js';

export function popK(t, t0, d = 0.28) { return ease.outBack(prog(t, t0, t0 + d)); }
export function outlinedText(g, str, x, y, o = {}) {
  const { size = 80, color = '#ffffff', stroke = INK, sw = size * 0.16, font = FONTS.title, weight = 700, align = 'center', base = 'middle', a = 1, shadow = true } = o;
  g.save(); g.globalAlpha *= a; g.font = `${weight} ${size}px "${font}"`; g.textAlign = align; g.textBaseline = base; g.lineJoin = 'round';
  if (shadow) { g.fillStyle = alpha(INK, 0.35); g.strokeStyle = alpha(INK, 0.35); g.lineWidth = sw; g.strokeText(str, x + size * 0.04, y + size * 0.07); }
  g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText(str, x, y); g.fillStyle = color; g.fillText(str, x, y); g.restore();
}
// rounded card with thick outline + drop shadow
export function card(g, x, y, w, h, o = {}) {
  const { fill = '#ffffff', r = Math.min(40, h / 2), lw = 7, shadowY = 10 } = o;
  rr(g, x + 4, y + shadowY, w, h, r); g.fillStyle = alpha(INK, 0.28); g.fill();
  rr(g, x, y, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
}
// scale-pop group around (cx, cy)
export function popAt(g, cx, cy, k, fn) { if (k <= 0.001) return; g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy); fn(g); g.restore(); }
// progress bar card: label + percentage
export function percentBar(g, t, o) {
  const { x = 90, y = 230, w = 900, h = 150, t0 = 0, dur = 1.2, to = 0.55, label = '', color = '#ffd23f' } = o;
  const k = popK(t, t0, 0.3); if (k <= 0) return;
  popAt(g, x + w / 2, y + h / 2, k, (g) => {
    card(g, x, y, w, h, { r: 36 });
    const p = ease.inOut(prog(t, t0 + 0.2, t0 + 0.2 + dur)) * to;
    const bx = x + 30, by = y + h - 62, bw = w - 60, bh = 36;
    rr(g, bx, by, bw, bh, bh / 2); g.fillStyle = '#e9e6f0'; g.fill();
    if (p > 0.01) { rr(g, bx, by, Math.max(bh, bw * p), bh, bh / 2); g.fillStyle = color; g.fill(); }
    rr(g, bx, by, bw, bh, bh / 2); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    outlinedText(g, `${Math.floor(p * 100 + 0.001)}%`, x + w - 34, y + 50, { size: 86, color, align: 'right', sw: 15 });
    if (label) outlinedText(g, label, x + 36, y + 52, { size: 54, color: INK, align: 'left', sw: 0.01, shadow: false, stroke: '#fff' });
  });
}
export function eyeIcon(g, x, y, s, crossed = 0) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-100, 0); g.quadraticCurveTo(0, -90, 100, 0); g.quadraticCurveTo(0, 90, -100, 0); g.closePath(); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#3d7be0'; g.beginPath(); g.arc(0, 0, 38, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-10, -12, 8, 0, 7); g.fill();
  if (crossed > 0) { const L = 130 * crossed; g.lineWidth = 34; g.strokeStyle = INK; g.beginPath(); g.moveTo(-92, -92); g.lineTo(-92 + L * 1.41, -92 + L * 1.41); g.stroke(); g.lineWidth = 20; g.strokeStyle = '#ff4d4d'; g.stroke(); }
  g.restore();
}
export function loopIcon(g, x, y, s, rot = 0) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(rot); g.lineCap = 'round';
  for (const a0 of [0, Math.PI]) { g.lineWidth = 26; g.strokeStyle = INK; g.beginPath(); g.arc(0, 0, 60, a0 + 0.35, a0 + Math.PI - 0.15); g.stroke(); g.lineWidth = 14; g.strokeStyle = '#ffd23f'; g.stroke();
    const ax = Math.cos(a0 + Math.PI - 0.15) * 60, ay = Math.sin(a0 + Math.PI - 0.15) * 60, ang = a0 + Math.PI - 0.15 + Math.PI / 2;
    g.save(); g.translate(ax, ay); g.rotate(ang); g.beginPath(); g.moveTo(-26, -10); g.lineTo(26, -10); g.lineTo(0, 22); g.closePath(); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.restore(); }
  g.restore();
}
export function bulb(g, x, y, s, on = 1, t = 0) {
  g.save(); g.translate(x, y); g.scale(s, s);
  if (on > 0) { glow(g, 0, -10, 150, '#ffe066', 0.6 * on); g.strokeStyle = alpha('#ffb300', on); g.lineWidth = 9; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.36; if (Math.abs(i - 3.5) > 3) continue; g.beginPath(); g.moveTo(Math.cos(a) * 82, -10 + Math.sin(a) * 82); g.lineTo(Math.cos(a) * 110, -10 + Math.sin(a) * 110); g.stroke(); } }
  g.beginPath(); g.arc(0, -10, 52, Math.PI * 0.8, Math.PI * 2.2); g.lineTo(22, 50); g.lineTo(-22, 50); g.closePath(); g.fillStyle = on > 0.5 ? '#ffe066' : '#f4f2ea'; g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke();
  rr(g, -24, 50, 48, 30, 8); g.fillStyle = '#9aa0ae'; g.fill(); g.stroke();
  g.restore();
}
// "buffering" spinner
export function spinner(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s); card(g, -170, -70, 340, 140, { r: 70, lw: 8 });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, ph = ((t * 1.6 - i / 8) % 1 + 1) % 1; g.fillStyle = alpha(INK, 0.15 + 0.85 * (1 - ph)); g.beginPath(); g.arc(-90 + Math.cos(a) * 34, Math.sin(a) * 34, 10, 0, 7); g.fill(); }
  g.fillStyle = INK; g.font = `700 46px "${FONTS.title}"`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('loading' + '...'.slice(0, 1 + Math.floor(t * 3) % 3), -36, 2);
  g.restore();
}
// question mark sticker
export function qmark(g, x, y, s, rot = 0, col = '#ffd23f') { g.save(); g.translate(x, y); g.rotate(rot); outlinedText(g, '?', 0, 0, { size: 200 * s, color: col, sw: 30 * s }); g.restore(); }
// comic focus lines from the frame edges toward (cx, cy)
export function focusLines(g, cx, cy, a = 1, seed = 1, inner = 420) {
  if (a <= 0) return; g.save(); g.globalAlpha *= a; g.fillStyle = INK;
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) { const ang = (i / 70) * Math.PI * 2 + rnd() * 0.05, r0 = inner + rnd() * 220, r1 = 2400, w = 0.004 + rnd() * 0.012;
    g.beginPath(); g.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); g.lineTo(cx + Math.cos(ang - w) * r1, cy + Math.sin(ang - w) * r1); g.lineTo(cx + Math.cos(ang + w) * r1, cy + Math.sin(ang + w) * r1); g.closePath(); g.fill(); }
  g.restore();
}
// rank list (#1 FAMILY ...): rows pop in; active row highlighted
export function rankList(g, t, o) {
  const { x = 70, y = 150, rows, active = 0, appear = [] } = o;
  rows.forEach((r, i) => { const k = appear[i] == null ? 1 : popK(t, appear[i], 0.3); if (k <= 0) return;
    const yy = y + i * 104, on = i === active, w = on ? 640 : 560;
    popAt(g, x + 40, yy + 42, k, (g) => {
      card(g, x, yy, w, 84, { fill: on ? r.color : '#ffffff', lw: 6, shadowY: 7, r: 42 });
      g.beginPath(); g.arc(x + 42, yy + 42, 30, 0, 7); g.fillStyle = on ? '#ffffff' : r.color; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
      outlinedText(g, String(i + 1), x + 42, yy + 44, { size: 40, color: on ? INK : '#ffffff', sw: on ? 0.01 : 8, shadow: false, stroke: on ? '#ffffff' : INK });
      outlinedText(g, r.label, x + 88, yy + 44, { size: on ? 46 : 40, color: on ? '#ffffff' : INK, sw: on ? 10 : 0.01, align: 'left', shadow: false, stroke: on ? INK : '#ffffff' });
      // contagion strength dots
      for (let d = 0; d < 4; d++) { const filled = d < 4 - i; g.beginPath(); g.arc(x + w - 150 + d * 34, yy + 42, 12, 0, 7); g.fillStyle = filled ? (on ? '#ffffff' : r.color) : '#e2dfe8'; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); }
    }); });
}
// toon background: radial sunburst
export function sunburst(g, t, c1 = '#ffd23f', c2 = '#ffbf1f', cx = E.W / 2, cy = E.H * 0.45, n = 18) {
  g.fillStyle = c1; g.fillRect(0, 0, E.W, E.H); g.save(); g.translate(cx, cy); g.rotate(t * 0.15); g.fillStyle = c2;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 2600, a, a + Math.PI / n); g.closePath(); g.fill(); }
  g.restore(); g.fillStyle = radGrad(g, cx, cy, 0, E.H * 0.9, ['rgba(255,255,255,.35)', 'rgba(255,255,255,0)']); g.fillRect(0, 0, E.W, E.H);
}
