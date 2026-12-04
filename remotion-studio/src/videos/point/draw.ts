// 2D drawings for the pointing short, made with the skill's Pen (toon.ts): the cartoon brain, the daydream bubble,
// the big eye, icon badges, the prank sign, effect sprites and hand props. Same construction rules as the skill's
// cast: squircle / bean shapes, plum ink with a thick-thin ring away from the light, soft painted crescents, no text.
import { Pen, INK, mul, blobPts, thickAngle } from "../pointing/toon";

type P2 = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const LIGHT = rad(-55);
const sq = (cx: number, cy: number, a: number, b: number, n = 4.5, seed = 1, r = 0): P2[] =>
  blobPts(cx, cy, { a, b, nTop: n, nBot: n, egg: 0, asym: 0, rot: r, noise: 0.004, seed });
const curve = (a: P2, k: P2, b: P2, n = 12): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, s = 1 - t; out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]); }
  return out;
};
const arcPts = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n = 24): P2[] => {
  const o: P2[] = []; for (let i = 0; i <= n; i++) { const a = rad(a0 + ((a1 - a0) * i) / n); o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return o;
};
const RED = "#e2453c", PINK = "#f6a9bb", PINK_SH = "#d97f98", FOLD = "#c4607d", SKY = "#8fd3f5", SAND = "#f3d79a", GREEN = "#3f9c62";

export const heart = (p: Pen, cx: number, cy: number, s: number, col = RED, ol = 9) => {
  const pts: P2[] = [];
  for (let i = 0; i < 40; i++) { const t = (i / 40) * Math.PI * 2; pts.push([cx + s * 16 * Math.sin(t) ** 3, cy - s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]); }
  p.poly(pts, col, ol);
};

// ---------------- the brain ----------------
export type BrainMood = "sleep" | "relax" | "shock" | "awake" | "happy";
/** cartoon brain centred at (cx, cy), s = 1 is 420 x 330 units; t drives the sleep bubble; look -1..1 */
export const brainAt = (p: Pen, cx: number, cy: number, s: number, mood: BrainMood, t = 0, look = 0, rotDeg = 0) => {
  p.rot = rotDeg ? [rad(rotDeg), cx, cy] : null;
  const pts: P2[] = [];
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2, bump = 1 + 0.055 * Math.sin(9 * a + 0.4) + 0.02 * Math.sin(17 * a);
    const ry = Math.sin(a) > 0 ? 150 : 165; // flatter underside
    pts.push([cx + 210 * s * Math.cos(a) * bump, cy + ry * s * Math.sin(a) * bump]);
  }
  p.shadedFill(pts, PINK, PINK_SH, LIGHT, 190 * s);
  p.clip(pts, () => {
    const f = (q: P2[]) => p.stroke(q.map(([x, y]) => [cx + x * s, cy + y * s] as P2), 10 * s, FOLD);
    f(curve([-150, -80], [-110, -120], [-60, -90])); f(curve([-170, 10], [-120, -30], [-80, 10])); f(curve([-140, 90], [-90, 60], [-40, 100]));
    f(curve([60, -100], [110, -130], [160, -70])); f(curve([80, 0], [130, -40], [180, 20])); f(curve([40, 100], [100, 70], [150, 110]));
    f(curve([0, -150], [-14, -60], [6, 30])); f(curve([-60, -20], [-30, 40], [-70, 70])); f(curve([30, -40], [60, 20], [20, 60]));
  });
  p.inkRing(pts, 12 * s, thickAngle(LIGHT));
  // face
  const ex = 62 * s, ey = cy + 20 * s, lx = 10 * s * look;
  if (mood === "sleep") {
    for (const sd of [-1, 1]) p.arc(cx + sd * ex, ey, 26 * s, 16 * s, 20, 160, 9 * s);
    p.ell(cx + 6 * s, ey + 62 * s, 14 * s, 10 * s, "#5a1e28", 6 * s);
    const r = (16 + 30 * Math.sin(t * 0.18) ** 2) * s;                         // sleep bubble from the mouth corner
    p.g.globalAlpha = 0.75; p.ell(cx + 34 * s + r * 0.8, ey + 56 * s - r * 0.3, r, r, "#cfeeff", 5 * s); p.g.globalAlpha = 1;
    // night cap
    const cap: P2[] = [[cx - 150 * s, cy - 110 * s], [cx + 40 * s, cy - 175 * s], [cx + 220 * s, cy - 230 * s], [cx + 120 * s, cy - 120 * s]];
    p.poly(curve(cap[0], [cx - 20 * s, cy - 220 * s], cap[2]).concat(curve(cap[2], [cx + 90 * s, cy - 150 * s], cap[3])), "#3f73b8", 10 * s);
    p.band([[cx - 160 * s, cy - 104 * s], [cx + 130 * s, cy - 118 * s]], "#fbf8f0", 26 * s, 5 * s, "round");
    p.ell(cx + 222 * s, cy - 232 * s, 26 * s, 26 * s, "#fbf8f0", 8 * s);
  } else if (mood === "relax") {
    for (const sd of [-1, 1]) p.poly(sq(cx + sd * ex, ey - 4 * s, 44 * s, 26 * s, 3, 5 + sd), "#1f2233", 7 * s);
    p.stroke([[cx - 20 * s, ey - 8 * s], [cx + 20 * s, ey - 8 * s]], 8 * s);
    p.arc(cx + 4 * s, ey + 42 * s, 40 * s, 22 * s, 20, 160, 9 * s);
  } else {
    const wide = mood === "shock";
    for (const sd of [-1, 1]) {
      p.ell(cx + sd * ex, ey, (wide ? 36 : 30) * s, (wide ? 42 : 34) * s, "#ffffff", 8 * s);
      p.dot(cx + sd * ex + lx, ey + (wide ? 0 : 4) * s, (wide ? 9 : 14) * s);
      if (mood === "awake") p.band([[cx + sd * ex - 34 * s, ey - 52 * s + (sd > 0 ? -6 : 6) * s], [cx + sd * ex + 30 * s, ey - 52 * s + (sd > 0 ? 6 : -6) * s]], INK, 9 * s, 0, "round");
    }
    if (wide) { p.ell(cx + 4 * s, ey + 70 * s, 22 * s, 26 * s, "#5a1e28", 7 * s); for (const k of [0, 1]) p.ell(cx + (150 + 24 * k) * s, cy - (60 - 40 * k) * s, 14 * s, 20 * s, "#bfe8ff", 5 * s); }
    else if (mood === "happy") p.ell(cx + 4 * s, ey + 52 * s, 42 * s, 30 * s, "#5a1e28", 8 * s, 0, 180);
    else { p.ell(cx + 4 * s, ey + 54 * s, 40 * s, 24 * s, "#5a1e28", 8 * s, 0, 180); p.ell(cx + 4 * s, ey + 66 * s, 20 * s, 8 * s, "#e86e78", 0); }
  }
  p.rot = null;
};
/** brain sprite on a 560 x 520 canvas (room above for the night cap) */
export const fxBrain = (p: Pen, mood: BrainMood, t = 0, look = 0) => brainAt(p, 270, 300, 1, mood, t, look);

/** daydream: a thought cloud on a 760 x 660 canvas, tail to the lower left; inside, the brain on a sun lounger */
export const fxDaydream = (p: Pen, t = 0) => {
  const cloud: P2[] = [];
  for (let i = 0; i < 120; i++) {
    const a = (i / 120) * Math.PI * 2, bump = 1 + 0.07 * Math.abs(Math.sin(7 * a));
    cloud.push([400 + 330 * Math.cos(a) * bump, 270 + 238 * Math.sin(a) * bump]);
  }
  for (const [x, y, r] of [[120, 560, 40], [60, 626, 24]] as const) p.ell(x, y, r, r * 0.86, "#ffffff", 9);
  p.poly(cloud, "#ffffff", 12);
  const inner: P2[] = cloud.map(([x, y]) => [400 + (x - 400) * 0.9, 270 + (y - 270) * 0.88]);
  p.clip(inner, () => {
    const g = p.g, gr = g.createLinearGradient(0, 40, 0, 330); gr.addColorStop(0, "#5cc0f2"); gr.addColorStop(1, SKY);
    g.fillStyle = gr; g.fillRect(0, 0, 800, 700);
    p.ell(610, 120, 52, 52, "#ffe27a", 0);
    p.poly([[0, 300], [800, 280], [800, 340], [0, 350]], "#3aa0e8", 0);
    for (const x of [120, 300, 520, 680]) p.stroke([[x, 312], [x + 40, 310]], 5, "#bfe8ff");
    p.poly([[0, 340], [800, 330], [800, 700], [0, 700]], SAND, 0);
    // umbrella
    p.stroke([[220, 470], [250, 170]], 9, INK);
    const um = arcPts(250, 200, 150, 90, 180, 360);
    p.poly(um.concat([[400, 200], [100, 200]]), "#ffffff", 9);
    p.clip(um.concat([[400, 200], [100, 200]]), () => { for (let k = 0; k < 5; k += 2) p.poly([[250, 112], [100 + k * 60, 210], [160 + k * 60, 210]], RED, 0); });
    p.poly(um.concat([[400, 200], [100, 200]]), null, 9);
    // lounger (striped), brain reclining with sunglasses, drink
    const lg: P2[] = [[200, 440], [470, 440], [560, 360], [586, 374], [492, 466], [200, 466]];
    p.poly(lg, "#fbf8f0", 9);
    p.clip(lg, () => { for (let k = 0; k < 12; k++) p.stroke([[190 + k * 36, 470], [230 + k * 36, 340]], 14, "#f2a640"); });
    p.poly(lg, null, 9);
    for (const x of [230, 450]) p.stroke([[x, 466], [x - 10, 520]], 9);
    brainAt(p, 430, 384, 0.4, "relax", t, 0, -16);
    p.poly([[560, 470], [600, 470], [592, 530], [568, 530]], "#ff9aa8", 7);
    p.stroke([[585, 470], [600, 430]], 6, RED);
  });
  p.poly(cloud, null, 12);
};

// ---------------- eye, badges, check, question mark ----------------
/** big eye on a 420 x 300 canvas; look -1..1 sideways, lid 0 open .. 1 closed */
export const fxEye = (p: Pen, look = 0, lid = 0) => {
  const almond = curve([40, 150], [210, 10], [380, 150]).concat(curve([380, 150], [210, 290], [40, 150]).slice(1));
  p.poly(almond, "#ffffff", 0);
  p.clip(almond, () => {
    p.ell(210 + 70 * look, 150, 78, 78, "#3f73b8", 8); p.ell(210 + 70 * look, 150, 52, 52, "#5a90d6", 0);
    p.dot(210 + 74 * look, 150, 34, INK);
    if (lid > 0) p.poly([[0, 0], [420, 0], [420, 20 + 270 * lid], [0, 20 + 270 * lid]], "#ffe2c2", 0);
  });
  p.poly(almond, null, 14);
  for (const [a, b] of [[[120, 74], [100, 34]], [[210, 52], [210, 10]], [[300, 74], [320, 34]]] as [P2, P2][]) p.stroke([a, b], 12);
};
export const fxCheck = (p: Pen) => {
  p.ell(100, 100, 84, 84, GREEN, 10);
  p.line([[56, 104], [88, 136], [146, 70]], "#ffffff", 22, false);
};
export type BadgeKind = "eye" | "mouth" | "ear" | "door" | "stove" | "car";
/** round white badge with an icon, on a 320 x 320 canvas; optional green tick */
export const fxBadge = (p: Pen, kind: BadgeKind, check = false) => {
  p.ell(160, 160, 136, 136, "#ffffff", 12);
  const c = 160;
  if (kind === "eye") {
    const al = curve([70, c], [c, 70], [250, c]).concat(curve([250, c], [c, 250], [70, c]).slice(1));
    p.poly(al, "#ffffff", 10); p.ell(c, c, 38, 38, "#3f73b8", 7); p.dot(c, c, 17, INK);
  } else if (kind === "mouth") {
    const lip = curve([70, 150], [160, 90], [250, 150]).concat(curve([250, 150], [160, 250], [70, 150]).slice(1));
    p.poly(lip, "#e2556a", 10);
    const inn = curve([96, 152], [160, 120], [224, 152]).concat(curve([224, 152], [160, 216], [96, 152]).slice(1));
    p.poly(inn, "#5a1e28", 0); p.ell(c, 190, 34, 14, "#e86e78", 0); p.stroke([[110, 140], [210, 140]], 10, "#ffffff");
  } else if (kind === "ear") {
    const ear = curve([150, 250], [60, 160], [170, 60]).concat(curve([170, 60], [270, 110], [200, 200]), curve([200, 200], [180, 240], [150, 250]));
    p.poly(ear, "#ffd2b0", 11);
    p.stroke(curve([160, 210], [120, 150], [175, 105]), 10, "#d99a7c"); p.stroke(curve([175, 105], [220, 125], [190, 170]), 10, "#d99a7c");
  } else if (kind === "door") {
    p.poly([[110, 60], [210, 60], [210, 262], [110, 262]], "#8a5a3c", 10);
    p.poly([[126, 78], [194, 78], [194, 150], [126, 150]], "#a8714a", 6); p.poly([[126, 166], [194, 166], [194, 244], [126, 244]], "#a8714a", 6);
    p.ell(190, 164, 9, 9, "#f2bd2a", 5);
  } else if (kind === "stove") {
    p.poly(sq(c, 190, 96, 66, 5, 3), "#f4f1ea", 10);
    for (const sd of [-1, 1]) p.ell(c + sd * 44, 128, 30, 11, "#2a2c3a", 6);
    for (const sd of [-1, 1]) for (const k of [0, 1, 2]) p.dot(c - 40 + k * 40, 210 + 0 * sd, 9, k === 1 ? RED : "#2a2c3a");
    p.poly([[c + 44 - 22, 118], [c + 44 - 10, 78], [c + 44, 100], [c + 44 + 10, 70], [c + 44 + 22, 118]], "#ff8a2c", 6);
  } else if (kind === "car") {
    p.poly([[56, 200], [70, 160], [112, 150], [140, 108], [210, 108], [240, 150], [268, 160], [270, 200]], RED, 10);
    p.poly([[150, 118], [200, 118], [222, 150], [130, 150]], "#bfe8ff", 6);
    for (const x of [104, 226]) { p.ell(x, 206, 28, 28, "#2a2c3a", 8); p.dot(x, 206, 10, "#c9d0da"); }
  }
  if (check) { p.g.save(); p.g.translate(196, 196); p.g.scale(0.62, 0.62); fxCheck(p); p.g.restore(); }
};
/** question mark on a 240 x 340 canvas (yellow, inked) */
export const fxQ = (p: Pen) => {
  p.line(curve([62, 110], [70, 30], [150, 40]).concat(curve([150, 40], [200, 80], [168, 140]), curve([168, 140], [124, 170], [122, 220])), "#ffe27a", 36);
  p.ell(122, 290, 26, 26, "#ffe27a", 11);
};

// ---------------- effects ----------------
/** three sound arcs radiating to the right on a 320 x 320 canvas; t 0..1 pushes them out */
export const fxShout = (p: Pen, t = 0) => {
  for (const k of [0, 1, 2]) {
    const r = 70 + 70 * k + 40 * cl(t), pts = arcPts(30, 160, r, r * 1.05, -38 + 4 * k, 38 - 4 * k, 16);
    p.line(pts, "#ffffff", 16 - 3 * k);
  }
};
/** tumbleweed on a 320 x 320 canvas */
export const fxTumble = (p: Pen) => {
  for (let i = 0; i < 34; i++) {
    const a = i * 2.39996, b = a + 1.9 + (i % 5) * 0.3, r1 = 118 - (i % 4) * 14, r2 = 70 + (i % 3) * 24;
    p.stroke(curve([160 + r1 * Math.cos(a), 160 + r1 * Math.sin(a)], [160 + r2 * 0.3 * Math.cos(a + 1), 160 + r2 * 0.3 * Math.sin(a + 1)], [160 + r2 * Math.cos(b), 160 + r2 * Math.sin(b)]), i % 3 ? 6 : 9, i % 2 ? "#a5794a" : "#6e4a2a");
  }
};
/** small trail dot on a 64 x 64 canvas */
export const fxDot = (p: Pen, col = "#ffe27a") => p.ell(32, 32, 20, 20, col, 7);

/** the prank sign on a 640 x 400 canvas: pink card, a white glove pointing at a bullseye with a heart */
export const signArt = (p: Pen) => {
  p.poly(sq(320, 200, 300, 180, 6, 4), "#ffd7e2", 12);
  for (const [r, c] of [[132, RED], [100, "#ffffff"], [68, RED], [40, "#ffffff"]] as const) p.ell(440, 200, r, r, c, 8);
  heart(p, 440, 204, 1.9, RED, 6);
  // glove: cuff, palm, index finger pointing right, thumb on top
  p.poly(sq(96, 230, 34, 54, 3, 7), "#e9e4dc", 8);
  p.poly(sq(160, 228, 52, 46, 2.6, 8), "#ffffff", 9);
  p.poly(sq(232, 206, 62, 17, 3, 9), "#ffffff", 9);
  p.poly(sq(170, 178, 18, 26, 2.4, 10, rad(30)), "#ffffff", 8);
  for (const y of [236, 258]) p.stroke([[150, y], [200, y]], 5, "#c9c4bb");
  for (const [x, y, s] of [[60, 70, 1], [580, 64, 0.8], [586, 336, 0.9]] as const) {
    const pts: P2[] = []; for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = (i % 2 ? 9 : 30) * s; pts.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
    p.poly(pts, "#ffe27a", 5);
  }
};

// ---------------- hand props for bodyFront({ hold }) ----------------
type Hold = (p: Pen, hx: number, hy: number, u: number) => void;
export const keyProp: Hold = (p, hx, hy, u) => {
  p.band([[hx + 4 * u, hy - 6 * u], [hx + 22 * u, hy - 30 * u]], "#e0b040", 4 * u, 1.3 * u, "round");
  p.stroke([[hx + 17 * u, hy - 23 * u], [hx + 22 * u, hy - 19 * u]], 3 * u, INK);
  p.ell(hx, hy - 2 * u, 9 * u, 9 * u, "#e0b040", 2.4 * u); p.dot(hx, hy - 2 * u, 3.4 * u, INK);
};
export { mul };
