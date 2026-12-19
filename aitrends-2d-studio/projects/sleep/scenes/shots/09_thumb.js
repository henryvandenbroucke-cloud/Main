// Thumbnail frame only (shot "thumb" is added to shots.json just for the still, then removed): Tanaka asleep with the
// HARD WORKER medal, Sam shocked beside him. The title text is added by sleep-short/post/thumb.mjs.
import { E, registerShot, alpha } from '/engine/core.js';
import { bigBean } from '../lib/bean.js';
import { office, officeCam } from '../sets/office.js';
import { SP, zzz, medal, mug } from '../lib/sl.js';
import { deskFront, people, bossO } from './01_meeting.js';
import { TANAKA, SAM } from '../cast.js';
registerShot('thumb', { draw(g, t) {
  const c = officeCam({ x: -0.3, y: 1.5, z: 3.2, f: 1100, cy: E.H * 0.4 });
  office(g, c, 4, { items: people(c, { boss: bossO(0) }) });
  g.fillStyle = alpha('#2a2440', 0.25); g.fillRect(0, 0, E.W, E.H);
  bigBean(g, 860, E.H * 0.52, 150, { char: SAM, pose: SP.sitCupUp, expr: 'shocked', look: [-1, 0.1], t: 0, prop: (g, h) => mug(g, h[0] + 6, h[1] + 16, 30, 0.1) });
  bigBean(g, 420, E.H * 0.56, 270, { char: TANAKA, pose: SP.sitFold, headTilt: -0.12, expr: 'sleepyClosed', talk: 0.2, t: 0 });
  zzz(g, 0.35, 560, E.H * 0.56 - 300, 2.2);
  deskFront(g, E.H * 0.8, 0, { paper: false, mug: false });
  medal(g, 440, E.H * 0.8 - 40, 175, 'HARD WORKER', -0.12, 0.6);
} });
