// s21 kids race across the classroom floor with rags (zokin-gake), s22 night stadium full of blue-shirt fans,
// s23 the fans bag up every cup and the seats sparkle.
import { E, registerShot, ease, prog, lerp, clamp, alpha, shade, rr, linGrad, glow, rng, FONTS } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { walkPose } from '/engine/rig2d.js';
import { drawBean, BP, posesB, breatheB, blinkAt, INK } from '../lib/bean.js';
import { cam3, P, beanS, quad3 } from '../lib/p3.js';
import { classroom } from '../sets/school.js';
import { stadium, rowZ, rowY, STD } from '../sets/stadium.js';
import { JP } from '../sets/street.js';
import { outlinedText, popK, popAt, card } from '../lib/ui.js';
import { trashItem } from '../lib/ui2.js';
import { KIDS, FAN } from '../cast.js';

// ---------------------------------------------------------------- s21 "Kids clean their own classrooms at school."
// bent-over rag run: hands on the rag on the floor, bum up, legs running
function zokinPose(ph) {
  const w = walkPose(ph, { run: true }), sx = (p) => [p[0] - 16, p[1]];
  return { head: [92, -86 + Math.sin(ph * 2) * 2], sh: [48, -64], hip: [-16, w.hip[1] + 2], eF: [64, -34], hF: [74, -4], eB: [56, -34], hB: [66, -4], kF: sx(w.kF), fF: sx(w.fF), kB: sx(w.kB), fB: sx(w.fB) };
}
const rag = (g, hF) => { rr(g, hF[0] - 30, -9, 56, 12, 4); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); g.strokeStyle = alpha('#8fb6e0', 0.8); g.lineWidth = 2; g.beginPath(); g.moveTo(hF[0] - 22, -3); g.lineTo(hF[0] + 18, -3); g.stroke(); };
const broom = (sw) => (g, hF, hB) => { const fx = hF[0] + 40 + sw * 30; g.strokeStyle = '#b07a3a'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(hB[0], hB[1] - 20); g.lineTo(fx, -14); g.stroke();
  g.beginPath(); g.moveTo(fx - 22, 0); g.lineTo(fx - 6, -18); g.lineTo(fx + 10, -18); g.lineTo(fx + 26, 0); g.closePath(); g.fillStyle = '#e8c86a'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); };
registerShot('s21', { draw(g, t, info) {
  const u = t / info.dur, lead = lerp(-2.7, 1.7, u);
  const c = cam3({ x: lead - 0.25, y: 0.75, z: 0.9, f: 1100, cy: E.H * 0.47 });
  const RACE = [{ ch: KIDS[0], Z: 3.4, X: lead, ph: 0 }, { ch: KIDS[1], Z: 4.6, X: lead - 0.95, ph: 1.7 }, { ch: KIDS[2], Z: 5.8, X: lead - 1.9, ph: 3.1 }];
  const items = RACE.map((k) => ({ z: k.Z, draw: (g) => {
    // shine streak behind each runner
    g.save(); g.globalCompositeOperation = 'lighter'; quad3(g, c, [[-4.4, 0.003, k.Z - 0.14], [k.X - 0.1, 0.003, k.Z - 0.14], [k.X - 0.1, 0.003, k.Z + 0.14], [-4.4, 0.003, k.Z + 0.14]], alpha('#fff6dc', 0.35)); g.restore();
    const rn = rng(Math.round(k.Z * 10)); for (let i = 0; i < 7; i++) { const X = k.X - 0.4 - rn() * 2.6, a = Math.max(0, Math.sin(t * 7 + i * 1.3)); const [x, y, kk] = P(c, X, 0.01, k.Z); if (a > 0.15) FX.sparkle(g, x, y, kk * 0.07 * a + 4, '#ffffff', a); }
    const [x, y] = P(c, k.X, 0, k.Z); drawBean(g, { x, y, s: beanS(c, k.Z), char: k.ch, facing: 1, pose: zokinPose(t * 15 + k.ph), expr: k.ph > 2 ? 'determined' : 'happy', look: [0.6, 0], t, prop: (g, hF) => rag(g, hF) });
  } }));
  const sw = Math.sin(t * 7);
  items.push({ z: 8.4, draw: (g) => { const X = lead + 0.4, [x, y] = P(c, X, 0, 8.4); drawBean(g, { x, y, s: beanS(c, 8.4), char: KIDS[3], facing: -1, pose: breatheB({ ...BP.holdFront, eF: [20, -130], hF: [30 + sw * 6, -120], eB: [10, -150], hB: [16 + sw * 6, -160] }, t), expr: 'smile', t, prop: broom(sw) }); } });
  classroom(g, c, t, { items });
  popAt(g, 540, 230, popK(t, 0.95, 0.32), (g) => { card(g, 540 - 330, 160, 660, 150, { r: 50 }); g.save(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 64px ${JP}`; g.fillText('そうじの時間', 540, 214); g.restore(); outlinedText(g, 'CLEANING TIME!', 540, 274, { size: 40, color: '#ff7a2a', sw: 0.01, shadow: false, stroke: '#fff' }); });
} });

// ---------------------------------------------------------------- shared: fans in the stands
const FLAG = (g, hF) => { g.strokeStyle = '#dddddd'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(hF[0], hF[1] + 10); g.lineTo(hF[0], hF[1] - 90); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(hF[0], hF[1] - 90, 64, 44); g.lineWidth = 2.5; g.strokeStyle = INK; g.strokeRect(hF[0], hF[1] - 90, 64, 44); g.fillStyle = '#e8343a'; g.beginPath(); g.arc(hF[0] + 32, hF[1] - 68, 12, 0, 7); g.fill(); };
const bluebag = (g, hB, sz = 46) => { const x = hB[0], y = hB[1] + sz * 0.6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - sz * 0.15, hB[1]); g.quadraticCurveTo(x - sz * 0.62, y, x - sz * 0.3, y + sz * 0.55); g.quadraticCurveTo(x, y + sz * 0.7, x + sz * 0.3, y + sz * 0.55); g.quadraticCurveTo(x + sz * 0.62, y, x + sz * 0.15, hB[1]); g.closePath(); g.fillStyle = 'rgba(80,150,255,.85)'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  g.fillStyle = alpha('#ffffff', 0.35); g.beginPath(); g.ellipse(x - sz * 0.18, y + sz * 0.05, sz * 0.08, sz * 0.22, 0.3, 0, 7); g.fill(); };
const CHEER2 = { ...BP.cheer, hF: [40, -236], hB: [-36, -236] };
function confetti(g, t, n = 60, seed = 4) {
  const rn = rng(seed); for (let i = 0; i < n; i++) { const x0 = rn() * E.W, v = 260 + rn() * 300, ph = rn() * 6, y = ((rn() * E.H + t * v) % (E.H + 100)) - 50, x = x0 + Math.sin(t * 3 + ph) * 30;
    g.save(); g.translate(x, y); g.rotate(t * 5 + ph); g.scale(1, Math.abs(Math.sin(t * 6 + ph)) + 0.15); g.fillStyle = ['#1f5fd6', '#ffffff', '#e8343a', '#ffd23f'][i % 4]; g.fillRect(-9, -6, 18, 12); g.restore(); }
}

// ---------------------------------------------------------------- s22 "And Japanese fans stay after World Cup games..."
registerShot('s22', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur), c = cam3({ x: lerp(-1.3, 1.3, p), y: 1.35, z: lerp(-1.3, -0.7, p), f: 1100, cy: E.H * 0.56 });
  stadium(g, c, t, { board: 'がんばれ日本！　　', row: (r, Z, Y) => {
    if (r > 5) return false;
    const off = (r % 2) * STD.seat / 2;
    for (let X = Math.floor((c.x - 4) / STD.seat) * STD.seat + off; X < c.x + 4; X += STD.seat) {
      const id = Math.round((X - off) / STD.seat) + r * 7, [x, y] = P(c, X, Y, Z); if (x < -150 || x > E.W + 150) continue;
      const ph = id * 1.7, jump = Math.max(0, Math.sin(t * 7 + ph)), pose = (id % 3 === 0) ? CHEER2 : (id % 3 === 1 ? BP.cheer : BP.armsUpWide);
      drawBean(g, { x, y: y - jump * 14 * beanS(c, Z), s: beanS(c, Z), char: FAN(Math.abs(id)), front: true, facing: id % 2 ? 1 : -1, pose: breatheB(pose, t, 2, id), expr: id % 4 === 0 ? 'joy' : 'happy', t, prop: id % 5 === 0 ? FLAG : null });
    }
    return true;
  } });
  confetti(g, t, 70, 4);
  popAt(g, 540, 230, popK(t, 1.5, 0.3), (g) => { card(g, 540 - 240, 175, 480, 110, { r: 55, fill: '#ffffff' }); outlinedText(g, 'FULL TIME', 540, 232, { size: 64, color: INK, sw: 0.01, shadow: false, stroke: '#fff' }); });
} });

// ---------------------------------------------------------------- s23 "...to clean the whole stadium."
const BEND = { head: [34, -150], sh: [18, -132], hip: [0, -98], eF: [40, -92], hF: [52, -40], eB: [0, -112], hB: [-6, -84], kF: [8, -50], fF: [4, 0], kB: [-6, -50], fB: [-12, 0] };
const TRASH = (() => { const rn = rng(77), out = []; for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) out.push({ r, X: -2.8 + i * 0.62 + (r % 2) * 0.31 + rn() * 0.16, kind: ['cup', 'can', 'wrapper'][Math.floor(rn() * 3)], rot: rn() * 1.2 - 0.6, t0: 0.12 + rn() * 1.0 }); return out; })();
registerShot('s23', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur), c = cam3({ x: lerp(-0.45, 0.35, p), y: 2.25, z: lerp(-0.2, 0.25, p), f: 1100, cy: E.H * 0.45 });
  const sweep = prog(t, 1.15, 1.6);
  stadium(g, c, t, { board: 'ありがとう！　THANK YOU！　',
    trash: (r, Z, Y) => { for (const it of TRASH) { if (it.r !== r) continue; const gone = ease.in(prog(t, it.t0, it.t0 + 0.16)); const [x, y, k] = P(c, it.X, Y + 0.1, Z - 0.28);
      if (gone < 1) { g.save(); g.globalAlpha *= 1 - gone * 0.7; trashItem(g, x + 30 * gone, y - 0.5 * k * gone, 0.27 * k * (1 - 0.6 * gone), it.kind, it.rot + gone * 4); g.restore(); }
      const sp = prog(t, it.t0 + 0.05, it.t0 + 0.5); if (sp > 0 && sp < 1) FX.sparkle(g, x, y - 10, 0.12 * k * Math.sin(Math.PI * sp) + 4, '#ffffff', Math.sin(Math.PI * sp)); } },
    row: (r, Z, Y) => {
      if (r > 3) return false;
      for (let i = -3; i <= 3; i++) { const X = i * 1.24 + (r % 2) * 0.62, id = i + 3 + r * 7, [x, y] = P(c, X, Y, Z); if (x < -200 || x > E.W + 200) continue;
        const ph = (t * 2.2 + id * 0.37) % 1, bend = Math.sin(Math.PI * clamp(ph * 1.6));
        const pose = { ...BP.stand }; for (const key of Object.keys(BEND)) pose[key] = [lerp(BP.stand[key][0], BEND[key][0], bend), lerp(BP.stand[key][1], BEND[key][1], bend)];
        drawBean(g, { x, y, s: beanS(c, Z), char: FAN(id), front: bend < 0.5, facing: id % 2 ? 1 : -1, pose, expr: 'happy', t, prop: (g, hF, hB) => bluebag(g, hB, 50) });
      }
      return true;
    } });
  // gleam sweeping across the clean seats
  if (sweep > 0 && sweep < 1) { g.save(); g.globalCompositeOperation = 'lighter'; g.translate(lerp(-300, E.W + 300, ease.inOut(sweep)), E.H * 0.5); g.rotate(0.35); g.fillStyle = linGrad(g, -120, 0, 120, 0, ['rgba(255,255,255,0)', 'rgba(255,255,255,.4)', 'rgba(255,255,255,0)']); g.fillRect(-120, -E.H, 240, E.H * 2); g.restore(); }
  popAt(g, 540, 240, popK(t, 1.2, 0.3), (g) => { card(g, 540 - 260, 180, 520, 118, { r: 59, fill: '#3fbf5f' }); outlinedText(g, 'ALL CLEAN!', 540, 241, { size: 70, color: '#ffffff', sw: 13, shadow: false }); });
} });
