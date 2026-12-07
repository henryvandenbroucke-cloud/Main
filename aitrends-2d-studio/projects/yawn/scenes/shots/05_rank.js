// s14–s17 — who you catch it from: family (sofa) > friends (park bench) > barely known (elevator) > strangers (metro).
import { E, registerShot, ease, prog, key, lerp, clamp, blurLayer, alpha } from '/engine/core.js';
import { drawBean, beanHead, BP, breatheB, blinkAt, yawnK, INK } from '../lib/bean.js';
import { cam3, P, beanS } from '../lib/p3.js';
import { livingRoom, LR } from '../sets/living.js';
import { park, bench } from '../sets/outdoor.js';
import { elevator, metro } from '../sets/rooms.js';
import { rankList } from '../lib/ui.js';
import { SAM, MOM, JO, PAT, STRANGER } from '../cast.js';

export const RANK = [{ label: 'FAMILY', color: '#ff6f61' }, { label: 'FRIENDS', color: '#3fbf5f' }, { label: 'BARELY KNOW', color: '#8a5ad6' }, { label: 'STRANGERS', color: '#7d8596' }];
const ranks = (g, t, n, popAt) => rankList(g, t, { rows: RANK.slice(0, n + 1), active: n, appear: RANK.slice(0, n + 1).map((_, i) => (i === n ? popAt : null)), y: 120 });
const seated = (c, X, Z, ch, o, t, Y = 0) => { const [x, y] = P(c, X, Y, Z), s = beanS(c, Z); return { z: Z, draw: (g) => drawBean(g, { x, y, s, char: ch, pose: breatheB(o.pose || BP.sitFront, t, 1, X * 3), front: true, facing: 1, shadow: false, stretch: 'sitFrontStretch', t, ...o }) }; };

registerShot('s14', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0, y: 1.0, z: 2.25 + 0.2 * p, f: 1150, cy: E.H * 0.52 });
  const Z = 4.22;
  livingRoom(g, c, t, { table: false, items: [
    seated(c, -0.5, Z, MOM, { yawn: yawnK(t, 0.3, 1.45), look: [0, 0], blink: blinkAt(t, 3, 1) }, t),
    seated(c, 0.5, Z, SAM, { yawn: yawnK(t, 0.72, 1.35), look: t < 0.72 ? [-0.9, 0] : [0, 0], expr: 'neutral', blink: blinkAt(t, 2.8) }, t),
  ] });
  ranks(g, t, 0, 0.1);
} });
registerShot('s15', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0.1, y: 1.0, z: 1.2 + 0.2 * p, f: 1150, cy: E.H * 0.5 });
  const Z = 3.2;
  park(g, c, t, { items: [
    { z: Z + 0.2, draw: (g) => bench(g, c, -1.0, 1.0, Z - 0.05) },
    seated(c, -0.45, Z + 0.05, JO, { yawn: yawnK(t, -0.35, 1.15), blink: blinkAt(t, 3) }, t),
    seated(c, 0.45, Z + 0.05, SAM, { yawn: yawnK(t, 0.32, 1.1), look: t < 0.35 ? [-0.9, 0] : [0, 0] }, t),
  ] });
  ranks(g, t, 1, 0.0);
} });
registerShot('s16', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0.05, y: 1.15, z: -0.5 + 0.15 * p, f: 1150, cy: E.H * 0.49 });
  const Z = 1.25;
  elevator(g, c, t, { items: [
    { z: Z, draw: (g) => { const [x, y] = P(c, -0.42, 0, Z), s = beanS(c, Z); drawBean(g, { x, y, s, char: PAT, pose: breatheB(BP.stand, t, 1, 2), front: true, yawn: yawnK(t, 0.05, 1.3), stretch: 'armsUpWide', blink: blinkAt(t, 3.1), t }); } },
    { z: Z, draw: (g) => { const [x, y] = P(c, 0.42, 0, Z), s = beanS(c, Z); drawBean(g, { x, y, s, char: SAM, pose: breatheB(BP.stand, t, 1, 5), front: true, yawn: yawnK(t, 0.75, 0.85, 0.45), expr: t < 0.75 ? 'suspicious' : 'neutral', look: t < 0.8 ? [-0.9, 0] : [0, 0], t }); } },
  ] });
  ranks(g, t, 2, 0.05);
} });
registerShot('s17', { draw(g, t, info) {
  const p = ease.inOut(t / info.dur);
  const c = cam3({ x: 0.08 - 0.12 * p, y: 1.05, z: -0.15 + 0.12 * p, f: 1150, cy: E.H * 0.52 });
  const Z = 2.0;
  metro(g, c, t, { poles: [-1.45, 1.55], items: [
    seated(c, -0.6, Z, SAM, { look: t < 0.5 ? [0.9, 0] : t < 1.0 ? [0.9, 0] : [0, 0], yawn: yawnK(t, 0.95, 0.6, 0.22), expr: 'neutral', blink: blinkAt(t, 2.4, 0.6) }, t),
    seated(c, 0.62, Z, STRANGER, { yawn: yawnK(t, 0.02, 1.3), blink: blinkAt(t, 3.4), look: [0, 0] }, t),
  ] });
  ranks(g, t, 3, 0.05);
} });
