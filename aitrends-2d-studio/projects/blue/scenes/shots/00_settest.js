// temporary set check (removed once the real shots exist)
import { E, registerShot } from '/engine/core.js';
import { bean } from '../lib/wt.js';
import { BP, INK } from '../lib/bean.js';
import { crossing, crossCam } from '../sets/crossing.js';
import { classroom } from '../sets/school.js';
import { office, officeCam } from '../sets/office.js';
import { globe, hueSlider, swatch, pedSignal, carSignal, bubble, GO } from '../lib/light.js';
import { P, cam3 } from '../lib/p3.js';
import { JP } from '../sets/street.js';
import { SAM, KENJI, TEACHER, OFFICIAL, TOWNS } from '../cast.js';

registerShot('t1', { draw(g, t) { const c = crossCam(); crossing(g, c, t, { items: [bean(c, -1.3, 1.2, { char: SAM, pose: BP.stand, expr: 'surprised', look: [0.4, -0.8], t, facing: 1 }), bean(c, 1.0, 3.0, { char: KENJI, pose: BP.stand, expr: 'smile', t, facing: -1 })] }); } });
registerShot('t2', { draw(g, t) { const c = crossCam(); crossing(g, c, t, { era: 1930, items: TOWNS.map((ch, i) => bean(c, -1.6 + i * 0.9, 2.2 + (i % 2) * 0.6, { char: ch, pose: BP.point, expr: 'happy', t, facing: 1 })) }); } });
registerShot('t3', { draw(g, t) { const c = cam3({ x: 0, y: 1.5, z: 3.5, f: 1100, cy: E.H * 0.5 }); classroom(g, c, t, { board: (g, a, b, k) => { g.fillStyle = '#f4f4ea'; g.font = `700 ${0.9 * k}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('青', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }, items: [bean(c, -1.2, 8.0, { char: TEACHER, pose: BP.point, expr: 'happy', t, facing: 1 })] }); } });
registerShot('t4', { draw(g, t) { const c = officeCam(); office(g, c, t, { items: [bean(c, 0, 3.1, { char: OFFICIAL, pose: BP.stand, expr: 'smirk', t, front: true })] }); } });
registerShot('t5', { draw(g, t) { g.fillStyle = '#ffe7b8'; g.fillRect(0, 0, E.W, E.H); globe(g, 540, 420, 260, 0.1, [[-100, 40, GO.green], [10, 50, GO.green], [138, 37, GO.ao]], t); hueSlider(g, 540, 900, 820, 0.6); swatch(g, 300, 1250, 220, GO.green, 'GREEN'); swatch(g, 760, 1250, 220, GO.ao, 'AO'); carSignal(g, 540, 1620, 60, { state: 'go' }); bubble(g, 760, 760, 'AO!', 70, { font: 'Fredoka' }); pedSignal(g, 140, 1600, 50, {}); } });
