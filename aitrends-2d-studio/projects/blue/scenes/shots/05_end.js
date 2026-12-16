// s24–s26: "what color do YOU see?" (Sam turns to camera), the comment box types three different answers while the
// comment bubbles argue, then "Just remember..." pushes back to the exact hook frame so the video loops.
import { E, registerShot, ease, prog, lerp, clamp, shake, alpha, mix, rr, glow, linGrad, radGrad } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { bigBean, BP, breatheB, blinkAt, INK } from '../lib/bean.js';
import { popK, popAt } from '../lib/ui.js';
import { carSignal, bubble, GO } from '../lib/light.js';
import { W, rel, u01, studioBack, commentBox } from '../lib/blue.js';
import { JP } from '../sets/street.js';
import { SAM } from '../cast.js';
import { hookFrame, HOOK_Z0 } from './01_hook.js';

function nightSky(g, t) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1a1440', '#3a2060', '#120c28']); g.fillRect(0, 0, E.W, E.H);
  FX.stars(g, t, { count: 40, area: [0, 0, E.W, 1100], color: alpha('#ffffff', 0.5) });
}

// ---------------------------------------------------------------- s24 the lamp glows; on "YOU" Sam turns to camera, head tilted
registerShot('s24', { draw(g, t, info) {
  const u = u01(t, info), yo = rel(info, W.YOU), wh = rel(info, W.what);
  nightSky(g, t);
  const z = lerp(1.0, 1.07, ease.inOut(u)); g.save(); g.translate(540, 900); g.scale(z, z); g.translate(-540, -900);
  g.fillStyle = '#8d8fa0'; rr(g, 780, 400, 420, 36, 14); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  const pulse = 0.5 + 0.5 * Math.sin(prog(t, wh - 0.1, wh + 0.6) * Math.PI);
  glow(g, 540 - 2.3 * 80, 440, 520, GO.ao, 0.35 + 0.25 * pulse);
  carSignal(g, 540, 440, 80, { state: 'go', goCol: GO.ao, k: 1 });
  g.restore();
  const turn = ease.inOut(prog(t, yo - 0.25, yo + 0.05));
  const look = [lerp(-0.3, 0, turn), lerp(-0.9, 0.05, turn)];
  bigBean(g, 540, 1020, 200, { char: SAM, pose: breatheB(BP.stand, t, 0.6), expr: turn > 0.5 ? 'smirk' : 'surprised', look, t,
    headTilt: lerp(0, -0.16, turn), talk: t > yo - 0.1 && t < yo + 0.4 ? 1 : 0, blink: blinkAt(t + 0.3) });
  glow(g, 600, 960, 320, GO.ao, 0.12 + 0.08 * pulse);
} });

// ---------------------------------------------------------------- s25 the comment box: BLUE… GREEN… TEAL? and the bubbles argue
registerShot('s25', { draw(g, t, info) {
  const u = u01(t, info), cm = rel(info, W.comment), w2 = rel(info, W.word2), bt = rel(info, W.bet), ag = rel(info, W.agree);
  studioBack(g, t, '#eaf2ff', '#a8c4e6', 620);
  const z = lerp(1.0, 1.06, ease.inOut(u)); g.save(); g.translate(540, 620); g.scale(z, z); g.translate(-540, -620);
  const lines = [[cm, 'BLUE'], [w2 + 0.3, 'GREEN'], [bt + 0.2, 'TEAL?']];
  const colFor = (s) => (s.startsWith('B') ? '#1e78d8' : s.startsWith('G') ? '#1f9a3a' : s.startsWith('T') ? '#0fa8a0' : INK);
  const kb = popK(t, 0, 0.3); if (kb > 0) popAt(g, 540, 620, kb, (g) => commentBox(g, 540, 620, 900, t, lines, { color: colFor }));
  // argue bubbles fly up around the box from "bet"
  const B = [['blue!', 250, 300, -0.12, '#1e78d8'], ['GREEN!!', 820, 270, 0.1, '#1f9a3a'], ['青!', 190, 950, 0.08, '#1e78d8'], ['it\'s teal', 860, 960, -0.08, '#0fa8a0'], ['no, blue', 560, 180, 0.04, '#1e78d8'], ['green.', 520, 1040, -0.06, '#1f9a3a']];
  B.forEach(([s, x, y, r, c], i) => { const t0 = bt + 0.05 + i * 0.14, k = popK(t, t0, 0.28); if (k <= 0) return;
    const bob = Math.sin((t - t0) * 6 + i) * 6, sh = t > ag && t < ag + 0.6 ? Math.sin((t - ag) * 40 + i) * 5 : 0;
    g.save(); g.translate(x + sh, y + bob); g.rotate(r);
    popAt(g, 0, 0, k, (g) => bubble(g, 0, 0, s, 58, { tx: (540 - x) * 0.25, ty: 120 * Math.sign(620 - y), font: s === '青!' ? JP : 'Fredoka', color: c })); g.restore(); });
  g.restore();
} });

// ---------------------------------------------------------------- s26 "Just remember..." pull back to the exact hook frame (loop)
registerShot('s26', { draw(g, t, info) {
  const end = info.dur - 1 / 30, tt = t - end;            // tt == 0 on the last frame == s01's t = 0
  const z = lerp(HOOK_Z0 + 0.14, HOOK_Z0, ease.inOut(prog(t, 0, end)));
  hookFrame(g, tt, z, { expr: 'surprised', glow: 0.25 * (1 - prog(t, 0, end)) });
} });
