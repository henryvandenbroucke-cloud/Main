// Props and effect sprites for the Wrapped short, in the skill's flat ink style (INK outlines, two-tone fills).
// No logos, no letters: the "cards" are bright abstract colour cards, the piles are stacks of them.
import { Pen, INK } from "../pointing/toon";

type P2 = [number, number];
type Hold = (p: Pen, hx: number, hy: number, u: number) => void;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/** card palettes: background gradient top/bottom + two accent shapes */
export const PALS: [string, string, string, string][] = [
  ["#ff5fa2", "#7b3fe4", "#ffe14d", "#2ee6c5"],
  ["#1ed760", "#0f7a63", "#ffef5a", "#ff6ad5"],
  ["#ff8a3d", "#e8264f", "#fff3c4", "#3ad1ff"],
  ["#4d7cff", "#2b2a8f", "#ff5fa2", "#b8ff5a"],
  ["#ffd23f", "#ff6b35", "#7b3fe4", "#ffffff"],
  ["#2ee6c5", "#3b5bdb", "#ffe14d", "#ff5fa2"],
];

const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

/** the abstract card art inside a box (no outline) */
const cardArt = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, pal: number, bunny = false) => {
  const [a, b, c, d] = PALS[pal % PALS.length];
  g.save();
  rr(g, x, y, w, h, r); g.clip();
  const gr = g.createLinearGradient(x, y, x + w * 0.4, y + h);
  gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(x, y, w, h);
  // big circle, a wave band, three bars: reads as "a stats card" without any letters
  g.fillStyle = c; g.beginPath(); g.arc(x + w * 0.72, y + h * 0.26, w * 0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = d; g.beginPath(); g.moveTo(x, y + h * 0.62);
  for (let i = 0; i <= 12; i++) g.lineTo(x + (w * i) / 12, y + h * 0.6 + Math.sin(i * 1.1 + pal) * h * 0.04);
  g.lineTo(x + w, y + h * 0.72); g.lineTo(x, y + h * 0.74); g.closePath(); g.fill();
  g.fillStyle = "rgba(255,255,255,0.92)";
  [0.62, 0.45, 0.3].forEach((k, i) => { rr(g, x + w * 0.12, y + h * (0.8 + i * 0.065), w * 0.76 * k + w * 0.1, h * 0.035, h * 0.02); g.fill(); });
  if (bunny) bunnyFace(g, x + w * 0.36, y + h * 0.33, w * 0.28);
  g.restore();
};

/** a cartoon bunny head with grumpy brows and shades ("bad" bunny); centre cx,cy, size s */
const bunnyFace = (g: CanvasRenderingContext2D, cx: number, cy: number, s: number) => {
  g.save(); g.lineWidth = s * 0.07; g.strokeStyle = INK; g.lineJoin = "round";
  for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(cx + sd * s * 0.32, cy - s * 0.85, s * 0.18, s * 0.5, sd * 0.18, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(cx + sd * s * 0.32, cy - s * 0.82, s * 0.08, s * 0.34, sd * 0.18, 0, Math.PI * 2); g.fillStyle = "#ffb3c8"; g.fill(); }
  g.beginPath(); g.ellipse(cx, cy, s * 0.62, s * 0.55, 0, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); g.stroke();
  g.fillStyle = INK; rr(g, cx - s * 0.5, cy - s * 0.16, s * 0.42, s * 0.2, s * 0.06); g.fill(); rr(g, cx + s * 0.08, cy - s * 0.16, s * 0.42, s * 0.2, s * 0.06); g.fill();
  g.fillRect(cx - s * 0.1, cy - s * 0.12, s * 0.2, s * 0.05);
  g.beginPath(); g.moveTo(cx - s * 0.5, cy - s * 0.3); g.lineTo(cx - s * 0.1, cy - s * 0.2); g.moveTo(cx + s * 0.5, cy - s * 0.3); g.lineTo(cx + s * 0.1, cy - s * 0.2); g.stroke();
  g.fillStyle = "#ff7aa0"; g.beginPath(); g.ellipse(cx, cy + s * 0.14, s * 0.08, s * 0.06, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(cx - s * 0.16, cy + s * 0.34); g.quadraticCurveTo(cx, cy + s * 0.26, cx + s * 0.16, cy + s * 0.34); g.stroke();
  g.restore();
};

/** a phone held up with a lit colour card on screen (hold prop) */
export const cardPhone = (pal: number, bunny = false, big = 1): Hold => (p, hx, hy, u) => {
  const g = p.g, w = 30 * u * big, h = 52 * u * big, x = hx - w * 0.3, y = hy - h * 0.86;
  g.save(); g.translate(hx, hy); g.rotate(-0.08); g.translate(-hx, -hy);
  rr(g, x, y, w, h, 6 * u * big); g.fillStyle = "#1f2336"; g.fill(); g.lineWidth = 2.8 * u; g.strokeStyle = INK; g.stroke();
  cardArt(g, x + 2.6 * u * big, y + 3 * u * big, w - 5.2 * u * big, h - 6 * u * big, 4 * u * big, pal, bunny);
  g.restore();
};

/** a microphone held near the mouth */
export const micProp: Hold = (p, hx, hy, u) => {
  p.line([[hx, hy + 6 * u], [hx + 3 * u, hy - 14 * u]], "#3a3f55", 6 * u);
  p.ell(hx + 4 * u, hy - 22 * u, 10 * u, 11 * u, "#c9ced8", 2.6 * u);
  for (const k of [-1, 0, 1]) p.stroke([[hx + 4 * u - 7 * u, hy - 22 * u + k * 4 * u], [hx + 4 * u + 7 * u, hy - 22 * u + k * 4 * u]], 1.4 * u, "#8a90a0");
};

/** a coffee mug (the smug boss) */
export const mugProp: Hold = (p, hx, hy, u) => {
  p.arc(hx + 14 * u, hy - 12 * u, 7 * u, 8 * u, -90, 90, 4 * u, INK);
  p.poly([[hx - 12 * u, hy - 26 * u], [hx + 12 * u, hy - 26 * u], [hx + 10 * u, hy + 2 * u], [hx - 10 * u, hy + 2 * u]], "#1ed760", 2.8 * u);
  p.stroke([[hx - 8 * u, hy - 32 * u], [hx - 6 * u, hy - 40 * u]], 2 * u, "#ffffff");
  p.stroke([[hx + 2 * u, hy - 32 * u], [hx + 4 * u, hy - 42 * u]], 2 * u, "#ffffff");
};

/** a standalone card on a 300 x 420 canvas */
export const fxCard = (p: Pen, pal: number, bunny = false) => {
  const g = p.g;
  rr(g, 20, 20, 260, 380, 30); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  cardArt(g, 32, 32, 236, 356, 22, pal, bunny);
};

/** a standalone phone with a card on a 260 x 460 canvas */
export const fxPhone = (p: Pen, pal: number) => {
  const g = p.g;
  rr(g, 18, 18, 224, 424, 38); g.fillStyle = "#1f2336"; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  cardArt(g, 34, 40, 192, 380, 22, pal);
  g.fillStyle = "#1f2336"; rr(g, 100, 26, 60, 12, 6); g.fill();
};

/** a pile of n cards (0..1 fill of 16 rows) on a 360 x 900 canvas, slightly messy, palette shift sh */
export const fxPile = (p: Pen, fill: number, sh = 0, grey = false) => {
  const g = p.g, rows = Math.round(16 * cl(fill));
  for (let r = 0; r < rows; r++) {
    const y = 860 - r * 52, x = 40 + Math.sin(r * 2.7 + sh) * 14, rot = Math.sin(r * 1.9 + sh) * 0.06;
    g.save(); g.translate(x + 140, y + 22); g.rotate(rot); g.translate(-(x + 140), -(y + 22));
    rr(g, x, y - 20, 280, 62, 12); g.fillStyle = "#ffffff"; g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
    const [a, b] = PALS[(r + sh) % PALS.length];
    const gr = g.createLinearGradient(x, y, x + 280, y);
    gr.addColorStop(0, grey ? "#b9bdc9" : a); gr.addColorStop(1, grey ? "#8d92a3" : b);
    rr(g, x + 8, y - 13, 264, 48, 8); g.fillStyle = gr; g.fill();
    g.restore();
  }
};

/** a pink piggy bank on a 420 x 340 canvas, coin slot on top */
export const fxPiggy = (p: Pen, squish = 0) => {
  const sy = 1 - 0.06 * squish;
  for (const x of [130, 200, 260, 320]) p.poly([[x - 16, 250], [x + 16, 250], [x + 14, 312], [x - 14, 312]], "#f58fb0", 10);
  p.ell(220, 200 + 6 * squish, 170, 112 * sy, "#ff9fc0", 12);
  p.ell(372, 200, 34, 40, "#ff8ab2", 10); p.dot(362, 190, 7); p.dot(382, 190, 7);
  p.poly([[300, 104], [334, 60], [348, 116]], "#ff8ab2", 10);
  p.dot(316, 160, 10);
  p.poly([[190, 96], [250, 96], [250, 108], [190, 108]], INK, 0);
  p.arc(56, 196, 18, 18, 80, 330, 8, INK);
  p.arc(220, 230, 120, 40, 20, 160, 6, "rgba(255,255,255,0.55)");
};

/** a coin pie on a 400 x 400 canvas: the 17 % wedge slides out by t */
export const fxPie = (p: Pen, t: number) => {
  const g = p.g, a0 = -Math.PI / 2, a1 = a0 + 0.17 * Math.PI * 2, off = 46 * cl(t), mid = (a0 + a1) / 2;
  const slice = (s: number, e: number, dx: number, dy: number, col: string) => {
    g.beginPath(); g.moveTo(200 + dx, 200 + dy); g.arc(200 + dx, 200 + dy, 150, s, e); g.closePath();
    g.fillStyle = col; g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
  };
  slice(a1, a0 + Math.PI * 2, 0, 0, "#f2bd2a");
  g.beginPath(); g.arc(200, 200, 104, a1 + 0.1, a0 + Math.PI * 2 - 0.1); g.lineWidth = 8; g.strokeStyle = "#ffd75a"; g.stroke();
  slice(a0, a1, Math.cos(mid) * off, Math.sin(mid) * off, "#ffd75a");
};

/** a heap of gold coins on a 420 x 260 canvas; n of 15 coins shown */
export const fxCoins = (p: Pen, n: number) => {
  const pos: P2[] = [[110, 220], [170, 224], [230, 222], [290, 220], [350, 218], [140, 190], [200, 192], [260, 190], [320, 188], [170, 160], [230, 162], [290, 158], [200, 130], [260, 128], [230, 100]];
  pos.slice(0, Math.round(n)).forEach(([x, y]) => { p.ell(x, y, 40, 22, "#f2bd2a", 9); p.ell(x, y - 2, 26, 12, "#ffd75a", 0); });
};

/** headphones over a head, on a 320 x 300 canvas (band top, cups at the sides at y 200) */
export const fxPhones = (p: Pen, col = "#ff5fa2") => {
  p.arc(160, 190, 124, 150, 196, 344, 22, INK);
  p.arc(160, 190, 124, 150, 196, 344, 12, col);
  for (const sd of [-1, 1]) { p.poly([[160 + sd * 112, 160], [160 + sd * 150, 168], [160 + sd * 150, 262], [160 + sd * 112, 270]], col, 11); p.ell(160 + sd * 116, 215, 18, 50, "#2a2c3a", 0); }
};

/** a white speech bubble with a reply squiggle (no letters), 400 x 320, tail bottom-left */
export const fxReply = (p: Pen) => {
  p.poly([[110, 230], [70, 300], [170, 238]], "#ffffff", 11);
  p.poly([[40, 40], [360, 40], [360, 236], [40, 236]].map(([x, y]) => [x, y] as P2), "#ffffff", 11);
  p.poly([[112, 226], [80, 286], [164, 232]], "#ffffff", 0);
  p.stroke([[86, 110], [314, 110]], 16, "#9aa3b5"); p.stroke([[86, 166], [250, 166]], 16, "#9aa3b5");
  p.dot(300, 166, 12, "#9aa3b5");
};

/** a glowing music note (two kinds) on a 200 x 220 canvas */
export const fxTune = (p: Pen, kind: number, col = "#ffffff") => {
  if (kind % 2) { p.line([[70, 170], [70, 50], [150, 34], [150, 150]], col, 12); p.ell(56, 172, 28, 22, col, 9, 0, 360, -0.4); p.ell(136, 154, 28, 22, col, 9, 0, 360, -0.4); }
  else { p.line([[110, 170], [110, 40], [160, 70]], col, 12); p.ell(94, 174, 30, 23, col, 9, 0, 360, -0.4); }
};
