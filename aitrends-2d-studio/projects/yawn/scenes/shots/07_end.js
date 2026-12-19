// s22–s28 — the clenched-teeth trick, "did you yawn?", comment YES, and a rewind back to the opening frame (seamless loop).
import { E, registerShot, ease, prog, key, lerp, clamp, shake, blurLayer, veil, alpha, rr, glow, rng } from '/engine/core.js';
import { drawBean, bigBean, beanHead, BP, breatheB, blinkAt, yawnK, INK, drawHead } from '../lib/bean.js';
import { cam3, P, beanS } from '../lib/p3.js';
import { livingRoom } from '../sets/living.js';
import { outlinedText, popK, popAt, card, bulb, focusLines, qmark, percentBar } from '../lib/ui.js';
import { hookFrame } from './01_hook.js';
import { SAM } from '../cast.js';

const bg = (g, t, o = {}) => { const c = cam3({ x: o.x ?? 0.5, y: 1.3, z: o.z ?? 0.9, f: 1000, cy: E.H * 0.3 }); blurLayer(g, o.blur ?? 4.5, (g) => livingRoom(g, c, t + 20, { table: false })); };

registerShot('s22', { draw(g, t, info) {
  bg(g, t, { x: 0.2 });
  const z = lerp(0.92, 1.05, ease.out(prog(t, 0, 0.45)));
  g.save(); g.translate(E.W / 2, 1000); g.scale(z, z); g.translate(-E.W / 2, -1000);
  const pose = { ...BP.fingerUp, eF: [30, -160], hF: [40, -214] };
  bigBean(g, E.W / 2 - 40, 860, 270, { char: SAM, pose: breatheB(pose, t, 1.2), expr: 'smirk', t, blink: false,
    prop: (g, h) => { g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 3.6; g.beginPath(); g.moveTo(h[0], h[1]); g.lineTo(h[0] + 1, h[1] - 16); g.stroke(); } });
  g.restore();
  const k = popK(t, 0.12, 0.3);
  popAt(g, 830, 470, k, (g) => bulb(g, 830, 470, 1.25, 1, t));
} });

registerShot('s23', { draw(g, t, info) {
  bg(g, t, { x: 0.8 });
  const clamped = t > 1.24; const k = clamped ? 0 : yawnK(t, 0.28, 1.9);
  const hit = clamped ? 1 - prog(t, 1.24, 1.6) : 0;
  const [sx, sy] = shake(t, 22 * hit, 30, 4);
  const z = lerp(1.0, 1.08, ease.inOut(t / info.dur)) * (1 + 0.08 * ease.out(prog(t, 1.24, 1.34)));
  g.save(); g.translate(E.W / 2 + sx, 980 + sy); g.scale(z, z); g.translate(-E.W / 2, -980);
  bigBean(g, E.W / 2, 860, 340, { char: SAM, yawn: k, expr: clamped ? 'stuck' : 'neutral', t, stretch: 'armsUpWide', pose: breatheB(BP.stand, t, 1.3) });
  g.restore();
  focusLines(g, E.W / 2, 1000, 0.8 * hit, 7, 520);
} });

registerShot('s24', { draw(g, t, info) {
  bg(g, t, { x: 0.8, blur: 6 });
  const [sx, sy] = shake(t, 5, 45, 8);
  const z = 1.1 + 0.08 * ease.inOut(t / info.dur);
  g.save(); g.translate(E.W / 2 + sx, 980 + sy); g.scale(z, z); g.translate(-E.W / 2, -980);
  const P2 = { ...BP.armsUpWide, eF: [34, -196], hF: [40, -232], eB: [-34, -196], hB: [-40, -232] };
  bigBean(g, E.W / 2, 860, 340, { char: SAM, expr: 'stuck', t, pose: P2 });
  g.restore();
  // stuck progress bar: "YAWNING..." stops at 50 %
  percentBar(g, t, { t0: 0.05, dur: 0.5, to: 0.5, label: 'YAWNING...', y: 160, color: '#ffd23f' });
  // sweat drops
  for (let i = 0; i < 2; i++) { const ph = (t * 0.9 + i * 0.5) % 1; g.fillStyle = '#8fd4ff'; g.strokeStyle = INK; g.lineWidth = 5; const x = i ? 860 : 220, y = 640 + ph * 260; g.beginPath(); g.moveTo(x, y - 34); g.quadraticCurveTo(x + 22, y, x, y + 14); g.quadraticCurveTo(x - 22, y, x, y - 34); g.fill(); g.stroke(); }
} });

registerShot('s25', { draw(g, t, info) {
  bg(g, t, { x: 0.3 });
  const tq = 1.2;   // "yawn?"
  const z = lerp(1.0, 1.1, ease.inOut(prog(t, 0, tq))) * (1 + 0.12 * ease.out(prog(t, tq, tq + 0.14)));
  g.save(); g.translate(E.W / 2, 900); g.scale(z, z); g.translate(-E.W / 2, -900);
  bigBean(g, E.W / 2, 860, 330, { char: SAM, expr: 'suspicious', look: t < tq ? [-0.35, 0] : [0, 0], t, pose: breatheB(BP.hipsHands, t, 1.2), headTilt: t < tq ? -0.06 : 0.04, blink: false });
  g.restore();
  focusLines(g, E.W / 2, 860, 0.7 * (1 - prog(t, tq, tq + 0.45)) * (t > tq ? 1 : 0), 5, 470);
  const k = popK(t, tq, 0.3); popAt(g, 860, 360, k, (g) => qmark(g, 860, 360, 1.1, 0.2));
} });

// comment card
function comment(g, x, y, w, t, t0) {
  const h = 230; card(g, x, y, w, h, { r: 36 });
  g.save(); g.translate(x + 95, y + 92); g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.clip(); g.translate(0, 8); drawHead(g, 48, { hair: 'short', hairColor: '#3a2a22' }, { front: true, yawn: 1 }); g.restore();
  rr(g, x + 180, y + 50, 220, 26, 13); g.fillStyle = '#d9d6e2'; g.fill();
  const n = clamp(Math.floor((t - t0) * 9), 0, 3); outlinedText(g, 'YES'.slice(0, n), x + 180, y + 140, { size: 96, color: INK, sw: 0.01, shadow: false, stroke: '#fff', align: 'left' });
  if (n < 3 || (t * 2) % 1 < 0.5) { g.fillStyle = INK; const cw = n * 66; g.fillRect(x + 186 + cw, y + 100, 8, 82); }
  // like heart + count ticking up
  const likes = Math.floor(lerp(120, 9800, ease.in(prog(t, t0 + 0.3, t0 + 1.2))));
  g.save(); g.translate(x + w - 120, y + 112); g.fillStyle = '#ff4d6d'; g.beginPath(); g.moveTo(0, 26); g.bezierCurveTo(-48, -6, -26, -44, 0, -18); g.bezierCurveTo(26, -44, 48, -6, 0, 26); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.restore();
  outlinedText(g, likes >= 1000 ? (likes / 1000).toFixed(1) + 'K' : String(likes), x + w - 120, y + 180, { size: 40, color: INK, sw: 0.01, shadow: false, stroke: '#fff' });
}
registerShot('s26', { draw(g, t, info) {
  bg(g, t, { x: -0.2 });
  const z = lerp(1.0, 1.05, ease.inOut(t / info.dur));
  g.save(); g.translate(E.W / 2, 700); g.scale(z, z); g.translate(-E.W / 2, -700);
  const pose = posePointDown(t);
  bigBean(g, 470, 560, 210, { char: SAM, pose: breatheB(pose, t, 1.2), expr: 'happy', t, blink: blinkAt(t, 2.5) });
  g.restore();
  const k = popK(t, 0.1, 0.32);
  popAt(g, E.W / 2, 1110, k, (g) => comment(g, 70, 1000, 940, t, 0.2));
  // bouncing arrow pointing down at the comment
  const ay = 905 + Math.abs(Math.sin(t * 7)) * 24;
  g.save(); g.translate(840, ay); g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-26, -70); g.lineTo(26, -70); g.lineTo(26, -20); g.lineTo(54, -20); g.lineTo(0, 34); g.lineTo(-54, -20); g.lineTo(-26, -20); g.closePath(); g.fill(); g.stroke(); g.restore();
} });
function posePointDown(t) { return { ...BP.stand, eF: [36, -150], hF: [56, -118], eB: [-24, -140], hB: [-26, -104] }; }

registerShot('s27', { draw(g, t, info) {
  bg(g, t, { x: 0.6 });
  const z = lerp(1.0, 1.07, ease.inOut(t / info.dur));
  g.save(); g.translate(E.W / 2, 1000); g.scale(z, z); g.translate(-E.W / 2, -1000);
  const SHRUG = { ...BP.stand, sh: [0, -174], eF: [44, -128], hF: [76, -150], eB: [-44, -128], hB: [-76, -150] };
  bigBean(g, E.W / 2, 840, 300, { char: SAM, pose: breatheB(SHRUG, t, 1.2), expr: 'smirk', t, headTilt: 0.1 * ease.out(prog(t, 0.1, 0.5)), look: [0.25, 0] });
  g.restore();
} });

// rewind: the opening shot plays backwards under a VHS overlay and lands exactly on frame 0 of the video
function rewindIcon(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round';
  for (const dx of [0, 70]) { g.beginPath(); g.moveTo(dx, 0); g.lineTo(dx + 70, -50); g.lineTo(dx + 70, 50); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
registerShot('s28', { draw(g, t, info) {
  const T = info.dur, u = ease.in(prog(t, 0.0, T - 0.12));
  const tt = 2.29 * (1 - u);
  hookFrame(g, tt);
  const fx = 1 - prog(t, T - 0.2, T - 0.04);   // overlay fades out over the last frames -> clean frame 0
  if (fx <= 0) return;
  const r = rng(Math.floor(t * 30) + 7);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const W = g.canvas.width, H = g.canvas.height;
  for (let i = 0; i < 5; i++) { const y = Math.floor(r() * H), h = Math.floor(H * (0.01 + r() * 0.04)), dx = Math.floor((r() - 0.5) * W * 0.06 * fx); g.drawImage(g.canvas, 0, y, W, h, dx, y, W, h); }
  const by = Math.floor(((t * 1.7) % 1) * H); g.globalAlpha = 0.5 * fx; g.drawImage(g.canvas, 0, by, W, H * 0.06, W * 0.03, by, W, H * 0.06); g.globalAlpha = 1;
  g.restore();
  g.save(); g.globalAlpha *= fx;
  g.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 0; y < E.H; y += 8) g.fillRect(0, y, E.W, 2);
  for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.5})`; g.fillRect(r() * E.W, r() * E.H, 40 + r() * 200, 2 + r() * 3); }
  rewindIcon(g, 110, 220, 1.0); outlinedText(g, 'REWIND', 290, 222, { size: 64, color: '#ffffff', sw: 12, align: 'left' });
  g.restore();
} });
