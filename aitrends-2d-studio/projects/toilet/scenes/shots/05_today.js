// s22–s25: and today? Rome -> Paris on the map; Paris "vespasiennes"; Italy "vespasiani"; named after him.
import { E, ease, prog, lerp, clamp, alpha, rr, glow } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { drawBean, bigBean, BP, blinkAt, INK } from '../lib/bean.js';
import { popK, popAt, outlinedText } from '../lib/ui.js';
import { shot, europeMap, mapXY, portraitFrame } from '../lib/beard.js';
import { vespasienne } from '../lib/rome.js';
import { modernStreet, zoomAt, GY } from '../sets/rome.js';
import { VESP, SAM_NOW } from '../cast.js';

const ROME = [12.5, 41.9], PARIS = [2.35, 48.85];

// ---------------------------------------------------------------- s22 "And today?"  (map: Rome -> Paris)
shot('s22', (g, t, info) => {
  const ppd = 50, u = ease.inOut(prog(t, 0.05, info.dur));
  const [rx, ry] = mapXY(...ROME, ppd), [px, py] = mapXY(...PARIS, ppd);
  const fx = lerp(rx, px, u), fy = lerp(ry, py, u);
  g.save(); g.translate(540 - fx, 640 - fy);
  europeMap(g, 0, 0, ppd);
  // dotted path drawn as we pan
  g.setLineDash([18, 16]); g.lineWidth = 9; g.strokeStyle = '#b8282e'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(rx, ry); const mx = (rx + px) / 2 + 120, my = (ry + py) / 2;
  const q = (s) => [(1 - s) ** 2 * rx + 2 * (1 - s) * s * mx + s * s * px, (1 - s) ** 2 * ry + 2 * (1 - s) * s * my + s * s * py];
  for (let s = 0; s <= u; s += 0.02) g.lineTo(...q(s)); g.stroke(); g.setLineDash([]);
  for (const [x, y, on] of [[rx, ry, 1], [px, py, u > 0.95]]) if (on) { g.fillStyle = '#b8282e'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  g.restore();
  g.fillStyle = alpha('#000', 0.12); g.fillRect(0, 0, E.W, E.H);
});

// shared Paris/Italy street with a vespasienne
function street(g, t, info, o) {
  const T0 = info.shot.start, ring = o.ring - T0, u = ease.inOut(prog(t, 0, info.dur));
  modernStreet(g, { x: lerp(-30, 30, u), y: 0, z: lerp(1.08, 1.18, u), cy: 1100 }, t, { italy: o.italy, after: (g) => {
    vespasienne(g, 700, GY + 60, 1.45, { color: o.italy ? '#4a6a5a' : '#2f5a3a', feet: true });
    const look = t > ring - 0.3;
    drawBean(g, { x: 270, y: GY + 210, s: 2.0, facing: 1, char: SAM_NOW, pose: look ? BP.point : BP.phone, expr: look ? 'surprised' : 'neutral', look: look ? [1, -0.2] : [0.3, 0.8], t, blink: blinkAt(t, 2.9) });
  } });
  if (t > ring) { const k = popK(t, ring, 0.3); g.save(); g.globalAlpha *= clamp(2.2 - prog(t, ring, ring + 1.4) * 2); g.strokeStyle = '#ffd23f'; g.lineWidth = 12; g.beginPath(); g.ellipse(735, 860, 260 * k, 330 * k, 0, 0, 7); g.stroke(); g.restore(); FX.rings(g, 735, 860, t, { count: 2, r0: 280, r1: 420, color: '#ffffff', a: 0.4 * (1 - prog(t, ring, ring + 1.2)), w: 5 }); }
}

// ---------------------------------------------------------------- s23 "In France, old street urinals are called vespasiennes."
shot('s23', (g, t, info) => street(g, t, info, { ring: 55.22, italy: false }));
// ---------------------------------------------------------------- s24 "In Italy, vespasiani."
shot('s24', (g, t, info) => street(g, t, info, { ring: 57.26, italy: true }));

// ---------------------------------------------------------------- s25 "Named after him."
shot('s25', (g, t, info) => {
  const T0 = info.shot.start, named = 58.62 - T0;
  const u = ease.inOut(prog(t, 0, info.dur));
  modernStreet(g, { x: 0, y: 0, z: lerp(1.25, 1.32, u), cy: 1000 }, t, { italy: true, after: (g) => vespasienne(g, 760, GY + 60, 1.45, { color: '#4a6a5a' }) });
  g.fillStyle = alpha('#000', 0.25); g.fillRect(0, 0, E.W, E.H);
  const k = popK(t, named - 0.1, 0.35);
  popAt(g, 380, 700, k, (g) => portraitFrame(g, 380, 700, 230, (g) => {
    bigBean(g, 0, 60, 150, { char: VESP, facing: 1, pose: BP.stand, expr: 'smirk', look: [0.6, 0.1], t, blink: blinkAt(t, 3.0) });
  }, {}));
  if (k > 0.9) FX.sparkle(g, 560, 480, 40, '#fff6c0', 0.9 * (1 - prog(t, named + 0.3, named + 1)));
});
