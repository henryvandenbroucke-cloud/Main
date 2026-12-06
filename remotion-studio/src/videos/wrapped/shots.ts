// The shots of "Why millions advertise Spotify for free" (the Wrapped short). Same machinery as the pointing short:
// every shot starts on a word of the voice take and every reaction inside it is keyed to a word too (words.json =
// the take's word timings), so nothing is stretched. Each shot is a pure function of its local frame u.
// Sets are the pointing short's (street at dusk, the test room, the Japanese platform); the new props live in ./draw.
import * as THREE from "three";
import { Pen, bodyFront, FrontOpts, Outfit, SKIN, SKINS, INK, KID, PARENT, fxBurst, fxNote, Expr } from "../pointing/toon";
import { SU } from "../pointing/cards";
import { TONE } from "../pointing/shade";
import { fxSpark, fxPop, fxHeart, fxGlow, fxDrop, fxCoin, bubble } from "../water/draw";
import { Sets, TRAIN_NOSE, STACK, CUBE } from "../point/sets";
import { LightName } from "../point/look";
import { fxBrain, BrainMood, fxBadge, BadgeKind, fxQ, fxShout, fxDot } from "../point/draw";
import { cardPhone, micProp, mugProp, fxCard, fxPhone, fxPile, fxPiggy, fxPie, fxCoins, fxReply, fxTune, PALS } from "./draw";
import WORDS from "./words.json";

export const FPS = 30;
export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll?: number };
export type Place = { key: string; draw: (p: Pen) => void; at: V3; scale?: number; mirror?: boolean; roll?: number; yaw?: number; shadow?: number; shadowY?: number };
export type FxP = { key: string; cw: number; ch: number; draw: (p: Pen) => void; at: V3; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; yaw?: number };
export type Out = { cam: Cam; cInf: number; focus?: V3; places: Place[]; fx: FxP[]; flash?: number };
export type Shot = { name: string; a: number; b: number; set: keyof Sets; light: LightName; az?: number; el?: number; shadowR?: number; shadowAt?: V3; run: (u: number, S: Sets) => Out };

// ---------------- word clock ----------------
type Wd = { w: string; s: number; e: number };
const WD = WORDS as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const STREAM = (() => { let s = ""; const st: number[] = [], en: number[] = []; for (const w of WD) { st.push(s.length); s += norm(w.w); en.push(s.length); } return { s, st, en }; })();
const atCache = new Map<string, number>();
/** time in seconds of the n-th occurrence of a phrase (whole words; "on time" also matches "on-time").
 *  A "|" marks the word to time inside the phrase: "must |point" = the start of "point" after "must". */
export const at = (phrase: string, n = 1, end = false) => {
  const ck = `${phrase}|${n}|${end}`, hit = atCache.get(ck);
  if (hit !== undefined) return hit;
  const parts = phrase.split("|"), off = parts.length > 1 ? parts[0].trim().split(/\s+/).filter(Boolean).length : 0;
  const q = norm(parts.join(" "));
  let from = 0, k = 0;
  for (;;) {
    const i = STREAM.s.indexOf(q, from);
    if (i < 0) throw new Error(`wrapped/shots: phrase not in the take: "${phrase}" #${n}`);
    const wi = STREAM.st.indexOf(i), we = STREAM.en.lastIndexOf(i + q.length);
    if (wi >= 0 && we >= 0 && ++k === n) { const t = end ? WD[we].e : WD[wi + off].s; atCache.set(ck, t); return t; }
    from = i + 1;
  }
};
export const TOTAL = Math.round((WD[WD.length - 1].e + 0.8) * FPS);

// ---------------- helpers ----------------
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const l3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const span = (u: number, a: number, b: number) => c01((u - a) / (b - a));
const eo = (x: number) => 1 - (1 - c01(x)) ** 3;
const sm = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); };
const kick = (u: number, at0: number, amp = 1, dur = 7) => { const t = u - at0; return t >= 0 && t < dur ? amp * (1 - t / dur) * (t % 2 ? -1 : 1) : 0; };
const pop = (u: number, at0: number, dur = 7) => { const t = (u - at0) / dur; return t <= 0 ? 0 : t >= 1 ? 1 : eo(t) * (1 + 0.35 * (1 - t)); };
const blink = (f: number, seed = 0) => ((f + seed * 23) % 71 < 4 ? 1 : 0);
const q = (v: number, n = 20) => Math.round(v * n) / n;
const lc = (a: Cam, b: Cam, t: number): Cam => ({ pos: l3(a.pos, b.pos, t), look: l3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll ?? 0, b.roll ?? 0, t) });
const glide = (u: number, A: Cam, B: Cam, dur = 22, creep = 0.0014): Cam => {
  const c = lc(A, B, eo(u / dur));
  c.pos = l3(c.pos, c.look, creep * Math.max(0, u));
  return c;
};
const bump = (c: Cam, dy: number): Cam => ({ ...c, look: [c.look[0], c.look[1] + dy, c.look[2]] });
/** snap toward a new value over 3 frames with a small decaying wobble (pointing arm) */
const snap = (u: number, at0: number, from: number, to: number) => {
  const t = u - at0;
  if (t <= 0) return from;
  return lerp(from, to, 1 - (1 - c01(t / 3)) ** 3 + 0.1 * Math.exp(-0.45 * t) * Math.sin(1.5 * t));
};

let LA = -0.96;
export const setLightAngle = (a: number) => { LA = a; };
const keyOf = (o: Record<string, unknown>) => Object.entries(o).map(([k, v]) => k + ":" + (typeof v === "number" ? q(v) : Array.isArray(v) ? v.map((x) => (typeof x === "number" ? q(x, 4) : x)).join("_") : String(v))).join(",");
type WhoOpt = FrontOpts & { hk?: string; clipY?: number };
const who = (id: string, fit: Outfit, at0: V3, opt: WhoOpt, ex: Partial<Place> = {}): Place => {
  const { hk, hold, clipY, ...rest } = opt;
  const draw = (p: Pen) => {
    if (clipY) { p.g.save(); p.g.beginPath(); p.g.rect(-50, -50, 700, clipY + 50); p.g.clip(); }
    bodyFront(p, fit, { light: LA, ...rest, hold });
    if (clipY) p.g.restore();
  };
  return { key: `${id}|${hk ?? ""}|${clipY ?? ""}|${keyOf(rest)}|${q(LA)}`, at: at0, draw, ...ex };
};
/** world point on a standing card (design units dx from the centre line, dy above the soles), as the card faces the camera */
const onCard = (at0: V3, cam: Cam, dx: number, dy: number, s = 1, mirror = false): V3 => {
  const yaw = Math.atan2(cam.pos[0] - at0[0], cam.pos[2] - at0[2]), rx = Math.cos(yaw), rz = -Math.sin(yaw), k = (mirror ? -1 : 1) * dx * SU * s;
  return [at0[0] + rx * k, at0[1] + dy * SU * s, at0[2] + rz * k];
};
/** fingertip of the pointing arm (bodyFront point, adult build) */
const tipOf = (at0: V3, cam: Cam, ang: number, s = 1, mirror = false) => { const a = THREE.MathUtils.degToRad(ang); return onCard(at0, cam, 83 + 222 * Math.cos(a), 528 + 222 * Math.sin(a), s, mirror); };
/** a point pulled toward the camera so a sprite sits in front of the card it belongs to */
const fwd = (p: V3, cam: Cam, d = 0.25): V3 => { const v = new THREE.Vector3(cam.pos[0] - p[0], cam.pos[1] - p[1], cam.pos[2] - p[2]).normalize(); return [p[0] + v.x * d, p[1] + v.y * d, p[2] + v.z * d]; };

const spr = (key: string, cw: number, ch: number, draw: (p: Pen) => void, at0: V3, w: number, rot = 0, soft = false): FxP => ({ key, cw, ch, draw, at: at0, w, h: (w * ch) / cw, rot, soft });
const burst = (at0: V3, s: number, t: number, col = "#ffe27a"): FxP => spr(`burst|${q(t, 10)}|${col}`, 500, 500, (p) => fxBurst(p, c01(t), col, 10, 40, 230), at0, s);
const popfx = (at0: V3, s: number, t: number, col?: string): FxP => spr(`pop|${q(t, 10)}|${col ?? ""}`, 500, 500, (p) => fxPop(p, c01(t), col), at0, s);
const spark = (at0: V3, s: number, rot = 0, col?: string): FxP => spr("spark" + (col ?? ""), 200, 200, (p) => fxSpark(p, col), at0, s, rot);
const glow = (at0: V3, s: number, col?: string, k = 0.9): FxP => spr(`glow|${col ?? ""}|${k}`, 256, 256, (p) => fxGlow(p, col, k), at0, s, 0, true);
const shout = (at0: V3, s: number, t: number, rot = 0): FxP => spr(`shout|${q(t, 8)}`, 320, 320, (p) => fxShout(p, t), at0, s, rot);
/** sound arcs starting just right of the mouth of a standing card */
const shoutAt = (at0: V3, cam: Cam, w: number, t: number, rot = 0, mirror = false) => shout(fwd(onCard(at0, cam, 95 + (0.42 * w) / SU, 615, 1, mirror), cam, 0.2), w, t, rot + (mirror ? Math.PI : 0));
const brain = (mood: BrainMood, at0: V3, s: number, t = 0, look = 0, rot = 0): FxP => spr(`brain|${mood}|${mood === "sleep" ? Math.round(t) % 36 : 0}|${q(look, 4)}`, 560, 520, (p) => fxBrain(p, mood, t, look), at0, s, rot);
const badge = (kind: BadgeKind, at0: V3, s: number, check = false, rot = 0): FxP => spr(`badge|${kind}|${check}`, 320, 320, (p) => fxBadge(p, kind, check), at0, s, rot);
const qm = (at0: V3, s: number, rot = 0): FxP => spr("q", 240, 340, (p) => fxQ(p), at0, s, rot);
const heartF = (at0: V3, s: number, rot = 0): FxP => spr("heart", 200, 200, (p) => fxHeart(p), at0, s, rot);
const note = (at0: V3, s: number, kind: number, rot = 0): FxP => spr("note" + kind, 220, 240, (p) => fxNote(p, kind, "#1f2a44"), at0, s, rot);
const sweat = (at0: V3, s: number, rot = 0): FxP => spr("sweat", 160, 220, (p) => fxDrop(p, "#bfe8ff"), at0, s, rot);
/** a sprite that bobs and pops in at a word */
const popIn = (u: number, t0: number, f: (k: number) => FxP | null, out?: number): FxP | null => {
  const k = pop(u, t0) * (out !== undefined ? 1 - span(u, out, out + 5) : 1);
  return k > 0.01 ? f(k) : null;
};


// ---------------- wrapped helpers ----------------
const rndS = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
/** headphones over the head of a standing adult card (shots that use them keep tilt / headTilt at 0) */
const phonesOn = (p: Pen, seed: number, facing: number, col: string) => {
  const a = 118, b = a * (0.94 + 0.08 * (rndS(seed, 1) - 0.5)), uu = (2 * a) / 100, hc = 975 - 6 * b, cx = 300 + 3 * uu * facing;
  p.arc(cx, hc, a * 1.1, b * 1.16, 192, 348, 30, INK);
  p.arc(cx, hc, a * 1.1, b * 1.16, 192, 348, 15, col);
  for (const sd of [-1, 1]) p.poly([[cx + sd * a * 0.84, hc - b * 0.32], [cx + sd * a * 1.18, hc - b * 0.24], [cx + sd * a * 1.18, hc + b * 0.44], [cx + sd * a * 0.84, hc + b * 0.52]], col, 11);
};
type WhoH = WhoOpt & { phones?: string };
const whoH = (id: string, fit: Outfit, at0: V3, opt: WhoH, ex: Partial<Place> = {}): Place => {
  const { phones, ...o } = opt;
  const base = who(id, fit, at0, o, ex);
  if (!phones) return base;
  const d0 = base.draw;
  return { ...base, key: base.key + "|ph" + phones, draw: (p) => { d0(p); phonesOn(p, o.seed ?? 1, o.facing ?? 0, phones); } };
};
const cardS = (at0: V3, w: number, pal: number, bunny = false, rot = 0): FxP => spr(`card|${pal}|${bunny}`, 300, 420, (p) => fxCard(p, pal, bunny), at0, w, rot);
const phoneS = (at0: V3, w: number, pal: number, rot = 0): FxP => spr(`phoneS|${pal}`, 260, 460, (p) => fxPhone(p, pal), at0, w, rot);
const pileS = (at0: V3, w: number, fill: number, sh: number, grey = false): FxP => { const n = Math.round(16 * c01(fill)); return spr(`pile|${n}|${sh}|${grey}`, 360, 900, (p) => fxPile(p, n / 16, sh, grey), at0, w); };
const piggyS = (at0: V3, w: number, sq = 0): FxP => spr(`piggy|${q(sq, 4)}`, 420, 340, (p) => fxPiggy(p, sq), at0, w);
const coinS = (at0: V3, w: number, squash: number): FxP => spr(`coin|${q(squash, 5)}`, 200, 200, (p) => fxCoin(p, squash), at0, w);
const pieS = (at0: V3, w: number, t: number): FxP => spr(`pie|${q(t, 10)}`, 400, 400, (p) => fxPie(p, t), at0, w);
const coinsS = (at0: V3, w: number, n: number): FxP => spr(`coins|${Math.round(n)}`, 420, 260, (p) => fxCoins(p, n), at0, w);
const replyS = (at0: V3, w: number, rot = 0): FxP => spr("reply", 400, 320, (p) => fxReply(p), at0, w, rot);
const dotsS = (at0: V3, w: number): FxP => spr("dotsBubble", 400, 360, (p) => bubble(p, "dots", -1), at0, w);
const tuneS = (at0: V3, w: number, kind: number, rot = 0, col = "#ffffff"): FxP => spr(`tune|${kind}|${col}`, 200, 220, (p) => fxTune(p, kind, col), at0, w, rot);
const dotS = (at0: V3, w: number, col = "#ffe27a"): FxP => spr("dot" + col, 64, 64, (p) => fxDot(p, col), at0, w);
/** music notes rising from a point */
const tunes = (u: number, base: V3, cam: Cam, n = 3, col = "#ffffff"): FxP[] => {
  const out: FxP[] = [];
  for (let k = 0; k < n; k++) { const ph = (u * 0.028 + k / n) % 1; out.push(tuneS(fwd([base[0] + 0.32 * Math.sin(k * 2.1 + u * 0.08), base[1] + ph * 0.95, base[2]], cam, 0.1), 0.24 * (1 - ph * 0.5), k % 2, 0.3 * Math.sin(u * 0.2 + k), col)); }
  return out;
};
/** a held colour-card phone */
const hp = (pal: number, up = 0.4, bunny = false) => ({ hold: { draw: cardPhone(pal, bunny), up }, hk: `cp${pal}${bunny ? "b" : ""}${q(up, 10)}` });

// ---------------- cast ----------------
const FRIEND: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#5a3b2a", skin: SKIN };
const MOCKER: Outfit = { jacket: "#5b7f6a", pants: "#2d3142", boots: "#4a3426", hat: "hair", hair: "#2a201a", skin: SKINS[2], glasses: true };
const BOSS: Outfit = { jacket: "#2e3346", pants: "#23263a", boots: INK, hat: "hair", hair: "#3a2a20", skin: SKINS[1], tie: "#1ed760", buttons: "#d9dde0" };
const CROWD: Outfit[] = [
  { jacket: "#f2bd2a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#3f73b8", skin: SKINS[2] },
  { jacket: "#7b5ac9", pants: "#2d3142", boots: "#f4f1ea", hat: "hair", hair: "#b5653f", skin: SKIN, glasses: true },
  { jacket: "#3f9c62", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#2a201a", skin: SKINS[3] },
  { jacket: "#e2453c", pants: "#2d3142", boots: "#f4f1ea", hat: "cap", cap: "#1f2a44", skin: SKINS[1] },
  { jacket: "#3fa3d9", pants: "#3b5b9a", boots: "#4a3426", hat: "hair", hair: "#d9a441", skin: SKIN },
  { jacket: "#d9538f", pants: "#2d3142", boots: "#4a3426", hat: "hair", hair: "#5a3b2a", skin: SKINS[3] },
];
const WORKER: Outfit = { jacket: "#f4f1ea", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#3f73b8", skin: SKINS[1], buttons: "#9aa3ad", glasses: true };
const JP: Outfit = { jacket: "#2b3550", pants: "#1f2a44", boots: INK, hat: "hair", hair: "#1a1418", skin: SKINS[1], tie: "#c0353a", buttons: "#d9dde0" };
const KID_FIT: Outfit = { ...KID, cap: "#f6cf3a", jacket: "#2fa3a0", pants: "#2f3e6e", skin: SKINS[1] };
const MUM: Outfit = { ...PARENT, jacket: "#d9534f", hair: "#2a201a", skin: SKINS[1] };

/** every moving part of every set back to its rest state */
export function resetSets(S: Sets) {
  S.station.train.position.z = TRAIN_NOSE; S.station.clock.visible = true;
  (S.station.green.material as THREE.MeshBasicMaterial).color.setRGB(0.25, 3.4, 1.3);
  S.street.key.rotation.z = 0; S.street.key.visible = false;
  S.test.cubes.forEach((m, i) => { m.visible = false; m.position.set(STACK[0], 0.06 + CUBE * (i + 0.5), STACK[2]); });
  S.subway.train.position.z = 0; S.subway.sign.visible = false;
}

// ---------------- shot list ----------------
type Run = (u: number, S: Sets, W: (ph: string, n?: number) => number) => Out;
type Def = { name: string; t: number; set: keyof Sets; light: LightName; run: Run; ex: Partial<Shot> };
const DEFS: Def[] = [];
const mk = (name: string, t: number, set: keyof Sets, light: LightName, run: Run, ex: Partial<Shot> = {}) => { DEFS.push({ name, t, set, light, run, ex }); };
const LEAD = 0.1;
const DUSK = { az: 60, el: 16 };

// street positions (house front z 0, porch to z 1.4 at y 0.2, sidewalk z 5..6.6 at y 0.12)
const FR_HOOK: V3 = [0.35, 0.12, 6.0];
const CROWD_AT: V3[] = [[-1.15, 0, 4.25], [1.35, 0, 4.1], [-0.45, 0, 3.0], [0.75, 0, 2.7], [-2.1, 0, 3.4], [2.25, 0, 3.3]];
const BOSS_P: V3 = [0.75, 0.2, 0.95], PIGGY: V3 = [-0.25, 0.2, 1.05];
const FR: V3 = [-0.35, 0, 3.4], MOCK: V3 = [0.8, 0, 3.05];
const ASK: V3 = [1.1, 0.12, 5.6], MOCK2: V3 = [2.05, 0.12, 5.25];
// test room / platform
const WORKER_P: V3 = [-0.95, 0, -1.75];
const TOUR_AT: V3[] = [[-1.75, 0, -3.9], [-2.7, 0, -4.0], [-2.6, 0, -2.6]];
const KID_P: V3 = [-2.05, 0, -1.0], MUM_P: V3 = [-1.4, 0, -1.9], JP_P: V3 = [-2.0, 0, -1.2];

// ===== 1. HOOK "Every December, over 200 million people advertise for Spotify..." (frame 0 = thumbnail) =====
mk("hook", 0, "street", "dusk", (u, S, W) => {
  const adv = W("advertise");
  // the hook slam: a crash push-in from wide that lands on frame SLAM with a boom (sfx.py) and a hard shake
  const SLAM = 6, base = glide(u, { pos: [0.75, 1.5, 9.4], look: [0.2, 1.55, 3.6], fov: 40, roll: 2 }, { pos: [0.7, 1.52, 9.0], look: [0.2, 1.57, 3.6], fov: 39, roll: 0.5 }, 40, 0.0008);
  const far: Cam = { pos: [0.95, 2.0, 12.0], look: [0.2, 1.9, 3.6], fov: 54, roll: -9 };
  const moved = u < SLAM ? lc(far, base, eo(u / SLAM)) : base, sh = kick(u, SLAM, 1, 12);
  const punch = u >= SLAM && u < SLAM + 5 ? 2.5 * (1 - (u - SLAM) / 5) : 0;
  const cam: Cam = { ...bump(moved, 0.05 * sh + 0.012 * kick(u, adv)), roll: (moved.roll ?? 0) + 2.2 * sh, fov: moved.fov - punch };
  const fx: FxP[] = [];
  CROWD_AT.forEach((p, i) => { const fl = (u + i * 9) % 26; if (fl < 3) fx.push(spark(fwd(onCard(p, cam, 130, 700), cam, 0.15), 0.2 * (1 - fl / 3) + 0.06, u * 0.3, "#ffffff")); });
  if (u >= SLAM - 1 && u < SLAM + 11) fx.push(burst(fwd(onCard(FR_HOOK, cam, 190, 790), cam, 0.2), 0.8, (u - SLAM + 1) / 12, "#ffffff"));
  if (u >= adv - 2 && u < adv + 8) fx.push(popfx(fwd(onCard(FR_HOOK, cam, 120, 690), cam, 0.2), 0.7, (u - adv + 2) / 10, "#ffe27a"));
  return {
    cam, cInf: 11, focus: [FR_HOOK[0], 1.5, FR_HOOK[2]], fx,
    places: [
      ...CROWD_AT.map((p, i) => who("cr" + i, CROWD[i], p, { mode: "stand", expr: i % 2 ? "grin" : "smile", facing: 0, seed: 21 + i, ...hp(i + 1, 0.45), tilt: 2 * Math.sin(u * 0.2 + i), blink: blink(u, i + 4) })),
      who("fr", FRIEND, FR_HOOK, { mode: "stand", expr: u > adv ? "laugh" : "grin", facing: 0, seed: 2, ...hp(0, 0.45), tilt: 1.5 * Math.sin(u * 0.15), blink: blink(u, 2) }),
    ],
  };
}, DUSK);

// ===== 2. "...for free." the smug boss on the porch, coins dropping into a piggy bank =====
mk("boss", at("for free") - LEAD, "street", "dusk", (u, S, W) => {
  const fr = W("free");
  const cam = bump(glide(u, { pos: [1.7, 1.45, 4.7], look: [0.3, 1.25, 0.95], fov: 38, roll: -2 }, { pos: [1.6, 1.45, 4.4], look: [0.3, 1.27, 0.95], fov: 37, roll: 0 }, 22, 0.0012), 0.014 * kick(u, fr));
  const fx: FxP[] = [piggyS([PIGGY[0], 0.2 + 0.24, PIGGY[2]], 0.6, Math.max(0, 1 - ((u % 9) / 3)))];
  for (let k = 0; k < 3; k++) { const ph = ((u + k * 6) % 18) / 18; fx.push(coinS([PIGGY[0] + 0.02, 1.4 - ph * 0.9, PIGGY[2]], 0.16, Math.cos(u * 0.5 + k))); }
  return {
    cam, cInf: 12, focus: [BOSS_P[0], 1.4, BOSS_P[2]], fx,
    places: [who("boss", BOSS, BOSS_P, { mode: "stand", expr: u >= fr - 2 ? "smile_closed" : "smile", facing: -1, look: -1, seed: 11, hold: { draw: mugProp, up: u >= fr ? 0.95 : 0.6 }, hk: "mug" + (u >= fr), headTilt: -4, blink: blink(u, 7) })],
  };
}, DUSK);

// ===== 3. "And they love it." hearts pop off the raised phones =====
mk("love", at("and they") - LEAD, "street", "dusk", (u, S, W) => {
  const lv = W("love");
  const cam = bump(glide(u, { pos: [-0.2, 1.4, 7.4], look: [0.0, 1.5, 3.4], fov: 40, roll: -2 }, { pos: [-0.2, 1.42, 7.1], look: [0.0, 1.52, 3.4], fov: 39, roll: 0 }, 20, 0.001), 0.014 * kick(u, lv));
  const fx: FxP[] = [];
  CROWD_AT.slice(0, 4).forEach((p, i) => {
    const t0 = lv - 4 + i * 2, k = pop(u, t0);
    if (k > 0.01) { const rise = 0.006 * Math.max(0, u - t0); fx.push(heartF(fwd([onCard(p, cam, 140, 760)[0], 1.75 + rise, p[2]], cam, 0.2), 0.22 * k, 0.2 * Math.sin(u * 0.2 + i))); }
  });
  return {
    cam, cInf: 11, focus: [0, 1.4, 3.6], fx,
    places: CROWD_AT.map((p, i) => who("cr" + i, CROWD[i], p, { mode: "stand", expr: u >= lv - 2 ? (i % 2 ? "laugh" : "grin") : "smile", facing: 0, seed: 21 + i, ...hp(i + 1, 0.45), tilt: 3 * Math.sin(u * 0.3 + i), blink: blink(u, i + 4) })),
  };
}, DUSK);

// ===== 4. "This week, Wrapped dropped." cards shoot up over the whole street like fireworks =====
const LAUNCH: V3[] = [[-2.6, 0.5, 1], [-1.2, 0.5, 4], [0.6, 0.5, 5], [2.2, 0.5, 3], [3.4, 0.5, 0], [-3.2, 0.5, -3], [-0.4, 0.5, -1], [1.5, 0.5, -4], [3.0, 0.5, 6], [-1.8, 0.5, 7]];
mk("dropped", at("this week") - LEAD, "street", "dusk", (u, S, W) => {
  const dr = W("dropped");
  const cam = bump(glide(u, { pos: [-2.2, 2.2, 15.5], look: [0.5, 5.0, 2.0], fov: 46, roll: 3 }, { pos: [-2.0, 2.0, 15.0], look: [0.5, 5.6, 2.0], fov: 46, roll: 0 }, 30, 0.0008), 0.02 * kick(u, dr));
  const fx: FxP[] = [];
  LAUNCH.forEach((p, i) => {
    const t0 = dr - 16 + (i % 5) * 2, t = (u - t0) / 16;
    if (t > 0 && t < 1) { const y = p[1] + 9 * eo(t); fx.push(cardS([p[0], y, p[2]], 1.5, i, false, 0.4 * Math.sin(i + u * 0.2))); fx.push(glow([p[0], y, p[2] - 0.1], 3.2, "255,230,170", 0.5)); }
    if (t >= 1 && t < 1.9) fx.push(burst([p[0], p[1] + 9, p[2]], 5.5, (t - 1) / 0.9, ["#ff5fa2", "#1ed760", "#ffe14d", "#4d7cff", "#ff8a3d"][i % 5]));
  });
  return { cam, cInf: 9, focus: [0, 3, 2], fx, places: CROWD_AT.slice(0, 4).map((p, i) => who("cr" + i, CROWD[i], p, { mode: "stand", expr: "grin", facing: 0, seed: 21 + i, ...hp(i + 1, 0.45) })) };
}, DUSK);

// ===== 5. "In 24 hours, people shared it 635 million times, more than all of last year." =====
const PILE_A: V3 = [-0.55, 0, 3.2], PILE_B: V3 = [0.85, 0, 3.2], PILE_W = 1.1, PILE_H = (PILE_W * 900) / 360;
mk("piles", at("in 24") - LEAD, "street", "dusk", (u, S, W) => {
  const sh = W("shared"), tm = W("times"), more = W("more"), yr = W("year");
  const grow = 0.25 + 0.75 * eo(span(u, sh - 4, tm + 6)) * 0.88 + 0.12 * eo(span(u, more, yr));
  let cam = glide(u, { pos: [0.2, 1.4, 9.6], look: [0.15, 1.5, 3.4], fov: 46, roll: -2 }, { pos: [0.2, 1.5, 9.2], look: [0.15, 1.7, 3.4], fov: 46, roll: 0 }, 40, 0.0006);
  cam = lc(cam, { pos: [0.2, 1.8, 9.0], look: [0.15, 2.1, 3.4], fov: 48, roll: 1 }, sm(span(u, sh, yr)));
  cam = bump(cam, 0.016 * kick(u, tm) + 0.02 * kick(u, yr));
  const fx: FxP[] = [pileS([PILE_A[0], PILE_H / 2, PILE_A[2]], PILE_W, 0.8, 3, true), pileS([PILE_B[0], PILE_H / 2, PILE_B[2]], PILE_W, grow, 0)];
  if (u >= yr - 2 && u < yr + 12) { const top: V3 = [PILE_B[0], PILE_H * (Math.round(16 * grow) / 16) * 0.96 + 0.1, PILE_B[2] + 0.1]; fx.push(burst(fwd(top, cam, 0.2), 1.6, (u - yr + 2) / 14)); }
  if (u >= more) for (let k = 0; k < 3; k++) { const fl = (u + k * 7) % 21; if (fl < 3) fx.push(spark(fwd([PILE_B[0] + 0.5 * Math.sin(k * 2.2), 1.2 + k * 0.6, PILE_B[2]], cam, 0.3), 0.2 * (1 - fl / 3) + 0.05, u * 0.3)); }
  return {
    cam, cInf: 10, focus: [0.1, 1.6, 3.5], fx,
    places: [who("fr", FRIEND, [0.15, 0, 4.7], { mode: "stand", expr: u >= more - 2 ? "shock" : "smile", facing: 0, look: 1, seed: 2, headTilt: -8, point: u >= sh ? [snap(u, sh, -60, 62), 0.8] : undefined, blink: blink(u, 2) })],
  };
}, DUSK);

// ===== 6. "Your friend posts his: top artist: Bad Bunny." =====
mk("friend", at("your friend") - LEAD, "street", "dusk", (u, S, W) => {
  const ps = W("posts"), ta = W("top artist"), bb = W("bad");
  const cam = bump(glide(u, { pos: [0.55, 1.55, 6.8], look: [-0.2, 1.5, 3.4], fov: 36, roll: 2 }, { pos: [0.5, 1.56, 6.4], look: [-0.2, 1.52, 3.4], fov: 35, roll: 0 }, 24, 0.0012), 0.014 * kick(u, ps) + 0.016 * kick(u, bb));
  const up = u < ps - 2 ? 0.2 : 0.2 + 0.5 * eo(span(u, ps - 2, ps + 4));
  const fx: FxP[] = [];
  const cp = fwd(onCard(FR, cam, -120, 880), cam, 0.25);
  const k = pop(u, ta - 2);
  if (k > 0.01) fx.push(cardS([cp[0], cp[1] + 0.03 * Math.sin(u * 0.15), cp[2]], 0.42 * k, 0, u >= bb - 1, -0.08));
  if (u >= bb - 1 && u < bb + 10) fx.push(popfx(cp, 1.0, (u - bb + 1) / 11, "#ffffff"));
  return {
    cam, cInf: 12, focus: [FR[0], 1.5, FR[2]], fx,
    places: [who("fr", FRIEND, FR, { mode: "stand", expr: u >= bb - 2 ? "laugh" : "grin", facing: 1, look: -1, seed: 2, ...hp(0, up, u >= bb - 1), headTilt: 4, blink: blink(u, 2) })],
  };
}, DUSK);

// ===== 7. "Someone replies: nobody asked." =====
mk("nobody", at("someone replies") - LEAD, "street", "dusk", (u, S, W) => {
  const rp = W("replies"), na = W("nobody");
  const cam = bump(glide(u, { pos: [0.45, 1.55, 7.9], look: [0.3, 1.55, 3.2], fov: 40, roll: -2 }, { pos: [0.45, 1.55, 7.6], look: [0.3, 1.57, 3.2], fov: 39, roll: 0 }, 20, 0.0012), 0.016 * kick(u, na));
  const fx: FxP[] = [];
  const bp = fwd(onCard(MOCK, cam, -40, 1000), cam, 0.2);
  const k = pop(u, rp - 2);
  if (k > 0.01) fx.push(u < na - 1 ? dotsS(bp, 0.55 * k) : replyS(bp, 0.6));
  if (u >= na - 1 && u < na + 8) fx.push(popfx(bp, 0.9, (u - na + 1) / 9, "#ffffff"));
  return {
    cam, cInf: 12, focus: [0.2, 1.45, 3.2], fx,
    places: [
      who("fr", FRIEND, FR, { mode: "stand", expr: u >= na + 2 ? "nervous" : "grin", facing: 1, look: 1, seed: 2, ...hp(0, 0.7, true), headTilt: u >= na + 2 ? -6 : 4, blink: blink(u, 2) }),
      who("mock", MOCKER, MOCK, { mode: "stand", expr: u >= na - 2 ? "stern" : "neutral", facing: -1, look: u >= na ? 1 : -1, seed: 31, blink: u >= na ? 0.55 : blink(u, 3), headTilt: u >= na ? 8 : 0, ...hp(4, 0.35) }),
    ],
  };
}, DUSK);

// ===== 8. "But he posts it anyway." the card zips up into the sky =====
mk("anyway", at("but he posts") - LEAD, "street", "dusk", (u, S, W) => {
  const ps = W("but he |posts"), an = W("anyway");
  const cam = bump(glide(u, { pos: [-0.1, 1.0, 6.2], look: [-0.3, 1.85, 3.4], fov: 40, roll: 3 }, { pos: [-0.1, 1.0, 5.9], look: [-0.3, 1.9, 3.4], fov: 40, roll: 1 }, 20, 0.001), 0.018 * kick(u, ps));
  const fx: FxP[] = [];
  const st = fwd(onCard(FR, cam, 120, 640), cam, 0.25), t = span(u, ps - 1, ps + 14);
  if (t > 0 && t < 1) { fx.push(cardS([st[0] - 0.4 * t, st[1] + 2.6 * eo(t), st[2]], 0.34 * (1 - 0.4 * t), 0, true, -0.5 * t)); for (let k = 1; k < 4; k++) fx.push(spark([st[0] - 0.4 * t + 0.05 * k, st[1] + 2.6 * eo(t) - 0.22 * k, st[2]], 0.1 * (1 - k / 4), u * 0.4)); }
  if (u >= an - 2 && u < an + 9) fx.push(popfx(fwd([st[0] - 0.4, st[1] + 2.4, st[2]], cam, 0.1), 0.9, (u - an + 2) / 11));
  return {
    cam, cInf: 12, focus: [FR[0], 1.6, FR[2]], fx,
    places: [who("fr", FRIEND, FR, { mode: "stand", expr: u >= ps ? "laugh" : "grin", facing: 1, look: 1, seed: 2, ...hp(0, u >= ps - 2 ? 0.8 : 0.5, true), headTilt: -6, tilt: 3 * kick(u, ps, 1, 8), blink: blink(u, 2) })],
  };
}, DUSK);

// ===== 9. "So does everyone." Japan platform: everybody posting =====
mk("everyone", at("so does") - LEAD, "station", "day", (u, S, W) => {
  const ev = W("everyone");
  const cam = bump(glide(u, { pos: [0.4, 1.45, 3.8], look: [-1.9, 1.35, -2.8], fov: 44, roll: -3 }, { pos: [0.3, 1.45, 3.4], look: [-1.9, 1.37, -2.8], fov: 43, roll: -1 }, 20, 0.0014), 0.014 * kick(u, ev));
  const fx: FxP[] = [];
  [...TOUR_AT, KID_P, MUM_P].forEach((p, i) => {
    const t0 = 2 + i * 3, t = (u - t0) / 14, base = onCard(p, cam, 130, i === 3 ? 520 : 700);
    if (t > 0 && t < 1) fx.push(cardS(fwd([base[0], base[1] + 2.2 * eo(t), base[2]], cam, 0.2), 0.3 * (1 - 0.3 * t), i + 1, false, 0.3 * Math.sin(i + u * 0.2)));
  });
  return {
    cam, cInf: 11, focus: [-2.0, 1.3, -2.8], fx,
    places: [
      ...TOUR_AT.map((p, i) => who("tour" + i, CROWD[i], p, { mode: "stand", expr: i === 1 ? "laugh" : "grin", facing: 1, look: 1, seed: 41 + i, ...hp(i + 1, 0.55), tilt: 3 * Math.sin(u * 0.3 + i), blink: blink(u, i + 4) })),
      who("kid", KID_FIT, KID_P, { mode: "stand", expr: "laugh", facing: 1, look: 1, seed: 5, ...hp(4, 0.6) }),
      who("mum", MUM, MUM_P, { mode: "stand", expr: "grin", facing: 1, look: 1, seed: 7, ...hp(5, 0.5) }),
    ],
  };
}, { az: 110 });

// ===== 10. "You see, talking about yourself feels like a reward." test room: the mic and a glowing brain =====
mk("reward", at("you see") - LEAD, "test", "room", (u, S, W) => {
  const tk = W("talking"), rw = W("reward");
  const cam = bump(glide(u, { pos: [-0.35, 1.7, 2.9], look: [-0.92, 1.85, -1.7], fov: 40, roll: 2 }, { pos: [-0.4, 1.72, 2.55], look: [-0.92, 1.88, -1.7], fov: 39, roll: 0 }, 26, 0.0012), 0.012 * kick(u, tk) + 0.02 * kick(u, rw));
  const bp = fwd([WORKER_P[0] + 0.05, 2.5, WORKER_P[2]], cam, 0.3);
  const fx: FxP[] = [];
  const k = pop(u, tk - 2);
  if (u >= rw - 3) fx.push(glow(bp, 1.9 * eo(span(u, rw - 3, rw + 4)), "255,214,90", 0.85));
  if (k > 0.01) fx.push(brain(u >= rw - 2 ? "happy" : "awake", [bp[0], bp[1] + 0.03 * Math.sin(u * 0.2), bp[2]], 0.62 * k, 0, 0, 0.06 * Math.sin(u * 0.15)));
  if (u >= rw - 2 && u < rw + 12) fx.push(burst(bp, 1.5, (u - rw + 2) / 14, "#ffd75a"));
  if (u >= rw) for (let c = 0; c < 4; c++) { const ph = ((u - rw) * 0.06 + c / 4) % 1; fx.push(coinS([bp[0] + 0.6 * Math.cos(c * 1.6 + u * 0.05), bp[1] - 0.2 + 0.5 * Math.sin(c * 1.6 + u * 0.05), bp[2]], 0.12, Math.cos(u * 0.4 + c))); void ph; }
  const talk = u >= tk - 2 && Math.floor(u / 4) % 2 === 0;
  return {
    cam, cInf: 12, focus: [WORKER_P[0], 1.7, WORKER_P[2]], fx,
    places: [who("wk", WORKER, WORKER_P, { mode: "stand", expr: u >= rw - 2 ? "laugh" : talk ? "call" : "grin", facing: 0, seed: 9, hold: { draw: micProp, up: 0.92 }, hk: "mic", blink: blink(u, 6), headTilt: 3 * Math.sin(u * 0.15) })],
  };
}, { az: 140 });

// ===== 11. "In a Harvard study, people gave up real money just to answer questions about themselves." =====
const COINS_AT: V3 = [-1.9, 1.3, -1.4];
mk("study", at("in a harvard") - LEAD, "test", "room", (u, S, W) => {
  const gv = W("gave up"), an = W("answer"), th = W("themselves");
  const cam = bump(glide(u, { pos: [-0.1, 1.7, 3.9], look: [-1.4, 1.4, -1.0], fov: 40, roll: -2 }, { pos: [-0.15, 1.7, 3.55], look: [-1.4, 1.42, -1.0], fov: 39, roll: 0 }, 30, 0.001), 0.014 * kick(u, gv) + 0.014 * kick(u, th));
  const n = 15 - 4 * eo(span(u, gv, gv + 12));
  const fx: FxP[] = [coinsS(COINS_AT, 0.75, n)];
  for (let c = 0; c < 4; c++) { const t = span(u, gv + c * 2, gv + c * 2 + 14); if (t > 0 && t < 1) fx.push(coinS([COINS_AT[0] - 0.2 - 1.6 * t, COINS_AT[1] + 0.3 + 0.6 * Math.sin(Math.PI * t), COINS_AT[2] + 0.2], 0.13, Math.cos(u * 0.6 + c))); }
  const qs = [an - 2, an + 4, an + 10];
  qs.forEach((t0, i) => { const k = pop(u, t0); if (k > 0.01) fx.push(qm(fwd([WORKER_P[0] + 0.55 + 0.25 * i, 2.35 + 0.18 * (i % 2), WORKER_P[2]], cam, 0.2), 0.2 * k, 0.2 * (i - 1))); });
  if (u >= th - 2 && u < th + 10) fx.push(burst(fwd([WORKER_P[0], 2.2, WORKER_P[2]], cam, 0.4), 0.8, (u - th + 2) / 12));
  const talk = u >= an - 2 && Math.floor(u / 4) % 2 === 0;
  return {
    cam, cInf: 11, focus: [-0.95, 1.4, -1.2], fx,
    places: [who("wk", WORKER, WORKER_P, { mode: "stand", expr: u >= th - 2 ? "laugh" : talk ? "call" : u >= gv ? "grin" : "smile", facing: 0, seed: 9, hold: { draw: micProp, up: u >= gv ? 0.92 : 0.3 }, hk: "mic" + (u >= gv), blink: blink(u, 6), headTilt: 3 * Math.sin(u * 0.2) })],
  };
}, { az: 140 });

// ===== 12. "About 17% of the cash." the coin pie, one slice slides out =====
mk("pie", at("about 17") - LEAD, "test", "room", (u, S, W) => {
  const pc = W("17");
  const cam = bump(glide(u, { pos: [-1.05, 1.55, 2.2], look: [-1.25, 1.5, -1.2], fov: 40, roll: 3 }, { pos: [-1.06, 1.55, 1.95], look: [-1.25, 1.52, -1.2], fov: 39, roll: 1 }, 20, 0.0012), 0.02 * kick(u, pc));
  const pp: V3 = fwd([-1.42, 1.5, -0.55], cam, 0.1);
  const fx: FxP[] = [pieS(pp, 0.55, eo(span(u, pc - 2, pc + 6)))];
  if (u >= pc && u < pc + 10) fx.push(popfx(fwd([pp[0] + 0.12, pp[1] + 0.35, pp[2]], cam, 0.05), 0.8, (u - pc) / 10, "#ffffff"));
  return {
    cam, cInf: 14, focus: pp, fx,
    places: [who("wk", WORKER, WORKER_P, { mode: "stand", expr: u >= pc ? "grin" : "smile", facing: 0, seed: 9, hold: { draw: micProp, up: 0.92 }, hk: "mic", blink: blink(u, 6) })],
  };
}, { az: 140 });

// ===== 13. "Spotify turned that feeling into a card you can post." the brain prints a card =====
mk("card", at("spotify turned") - LEAD, "test", "room", (u, S, W) => {
  const fl = W("feeling"), cd = W("card"), ps = W("post");
  const cam = bump(glide(u, { pos: [-0.45, 2.0, 2.7], look: [-0.92, 2.05, -1.7], fov: 40, roll: -2 }, { pos: [-0.5, 2.02, 2.4], look: [-0.92, 2.08, -1.7], fov: 39, roll: 0 }, 26, 0.001), 0.014 * kick(u, cd) + 0.018 * kick(u, ps));
  const bp = fwd([WORKER_P[0] + 0.05, 2.62, WORKER_P[2]], cam, 0.3);
  const fx: FxP[] = [glow(bp, 1.7, "255,214,90", 0.7), brain("happy", [bp[0], bp[1] + 0.03 * Math.sin(u * 0.2), bp[2]], 0.62, 0, 0, 0.05 * Math.sin(u * 0.15))];
  const out = eo(span(u, fl - 2, cd + 2)), zip = span(u, ps - 1, ps + 12);
  if (out > 0.01 && zip < 1) {
    const cp: V3 = fwd([bp[0] + 0.55 * out + 0.6 * zip, bp[1] - 0.15 + 1.6 * eo(zip), bp[2]], cam, 0.05);
    fx.push(cardS(cp, 0.2 + 0.32 * out, 2, false, 0.15 - 0.4 * zip));
    if (zip > 0) for (let k = 1; k < 4; k++) fx.push(spark([cp[0] - 0.06 * k, cp[1] - 0.2 * k, cp[2]], 0.1 * (1 - k / 4), u * 0.4));
  }
  if (u >= cd - 1 && u < cd + 9) fx.push(popfx(fwd([bp[0] + 0.55, bp[1] - 0.15, bp[2]], cam, 0.05), 0.8, (u - cd + 1) / 10, "#ffffff"));
  return {
    cam, cInf: 12, focus: bp, fx,
    places: [who("wk", WORKER, WORKER_P, { mode: "stand", expr: u >= ps - 2 ? "laugh" : "grin", facing: 0, look: 1, seed: 9, headTilt: -8, blink: blink(u, 6) })],
  };
}, { az: 140 });

// ===== 14. "Now every app makes one." three phones pop up in a row =====
mk("every", at("now every") - LEAD, "test", "room", (u, S, W) => {
  const beats = [W("now |every"), W("app"), W("makes"), W("one")];
  const cam = bump(glide(u, { pos: [-0.85, 1.75, 3.6], look: [-0.9, 1.72, -1.4], fov: 40, roll: 2 }, { pos: [-0.85, 1.76, 3.35], look: [-0.9, 1.74, -1.4], fov: 40, roll: 0 }, 20, 0.001), 0.012 * kick(u, beats[1]) + 0.012 * kick(u, beats[3]));
  const fx: FxP[] = [];
  [-0.42, 0, 0.42].forEach((dx, i) => { const k = pop(u, beats[i] - 2); if (k > 0.01) fx.push(phoneS(fwd([-0.9 + dx, 1.72 + 0.04 * Math.sin(u * 0.2 + i), -0.25], cam, 0.05), 0.34 * k, i + 3, 0.12 * (i - 1))); });
  if (u >= beats[3] - 1 && u < beats[3] + 9) fx.push(popfx(fwd([-0.9, 1.72, -0.25], cam, 0.1), 1.6, (u - beats[3] + 1) / 10, "#ffffff"));
  return {
    cam, cInf: 13, focus: [-0.9, 1.72, -0.25], fx,
    places: [who("wk", WORKER, WORKER_P, { mode: "stand", expr: "grin", facing: 0, seed: 9, blink: blink(u, 6) })],
  };
}, { az: 140 });

// ===== 15. "And this year, it finds your audio twin." headphones, notes, a glowing arc shoots up =====
mk("twin", at("and this year") - LEAD, "street", "dusk", (u, S, W) => {
  const tw = W("audio");
  const cam = bump(glide(u, { pos: [0.55, 1.5, 6.6], look: [-0.3, 1.75, 3.4], fov: 38, roll: -2 }, { pos: [0.5, 1.52, 6.3], look: [-0.3, 1.78, 3.4], fov: 37, roll: 0 }, 22, 0.001), 0.016 * kick(u, tw));
  const bob = 0.025 * Math.abs(Math.sin(u * 0.33));
  const pos: V3 = [FR[0], bob, FR[2]];
  const fx: FxP[] = tunes(u, [FR[0] + 0.15, 2.1, FR[2]], cam, 3, "#ffffff");
  const head = onCard(pos, cam, 0, 760);
  if (u >= tw - 3) for (let k = 0; k < 9; k++) { const t = c01((u - tw + 3) / 14 - k * 0.06); if (t > 0) fx.push(dotS(fwd([head[0] - 2.2 * t, head[1] + 0.2 + 3.2 * t - 1.2 * t * t, head[2] - 2.0 * t], cam, 0.05), 0.09 * (1 - k * 0.07), "#ff9fe0")); }
  if (u >= tw - 2 && u < tw + 10) fx.push(burst(fwd([head[0], head[1] + 0.5, head[2]], cam, 0.3), 0.7, (u - tw + 2) / 12, "#ff9fe0"));
  return {
    cam, cInf: 12, focus: [FR[0], 1.6, FR[2]], fx,
    places: [whoH("frh", FRIEND, pos, { mode: "stand", expr: u >= tw - 2 ? "shock" : "smile_closed", facing: 0, seed: 2, phones: "#ff5fa2", blink: blink(u, 2) })],
  };
}, DUSK);

// ===== 16. "A stranger in another country who listens just like you." Japan: the twin, same beat =====
mk("stranger", at("a stranger") - LEAD, "station", "day", (u, S, W) => {
  const st = W("stranger"), jl = W("just like");
  const cam = bump(glide(u, { pos: [-0.75, 1.5, 2.5], look: [-2.0, 1.55, -1.2], fov: 38, roll: 3 }, { pos: [-0.8, 1.51, 2.25], look: [-2.0, 1.57, -1.2], fov: 37, roll: 1 }, 24, 0.0012), 0.016 * kick(u, st) + 0.016 * kick(u, jl));
  const bob = 0.025 * Math.abs(Math.sin(u * 0.33));
  const pos: V3 = [JP_P[0], bob, JP_P[2]];
  const head = onCard(pos, cam, 0, 760);
  const fx: FxP[] = tunes(u, [JP_P[0] + 0.15, 2.1, JP_P[2]], cam, 3, "#ffffff");
  for (let k = 0; k < 9; k++) { const t = c01(1 - (u - 2) / 14 + k * 0.06); if (t > 0 && t < 1) fx.push(dotS(fwd([head[0] + 2.2 * t, head[1] + 0.2 + 3.2 * t - 1.2 * t * t, head[2] + 1.6 * t], cam, 0.05), 0.09 * (1 - k * 0.07), "#ff9fe0")); }
  if (u >= 14 && u < 26) fx.push(burst(fwd([head[0], head[1] + 0.5, head[2]], cam, 0.3), 0.7, (u - 14) / 12, "#ff9fe0"));
  const pt = u >= jl - 3;
  if (pt) { const tip = tipOf(pos, cam, snap(u, jl - 3, -40, -8)); if (u < jl + 8) fx.push(burst(fwd(tip, cam, 0.1), 0.6, (u - jl + 3) / 11)); }
  return {
    cam, cInf: 12, focus: [JP_P[0], 1.55, JP_P[2]], fx,
    places: [whoH("jp", JP, pos, { mode: "stand", expr: pt ? "grin" : "smile_closed", facing: 0, seed: 15, phones: "#ff5fa2", point: pt ? [snap(u, jl - 3, -40, -8), 1] : undefined, blink: blink(u, 4) })],
  };
}, { az: 110 });

// ===== 17. "So Spotify didn't make an ad." the boss shrugs into his mug =====
mk("noad", at("so spotify") - LEAD, "street", "dusk", (u, S, W) => {
  const ad = W("ad");
  const cam = bump(glide(u, { pos: [1.4, 1.5, 4.2], look: [0.5, 1.4, 0.95], fov: 36, roll: 2 }, { pos: [1.3, 1.5, 3.9], look: [0.5, 1.42, 0.95], fov: 35, roll: 0 }, 22, 0.0012), 0.014 * kick(u, ad));
  const fx: FxP[] = [piggyS([PIGGY[0], 0.44, PIGGY[2]], 0.6)];
  if (u >= ad - 2) fx.push(sweat([BOSS_P[0] + 0.3, 1.95 - 0.004 * (u - ad), BOSS_P[2] + 0.2], 0.12));
  return {
    cam, cInf: 12, focus: [BOSS_P[0], 1.45, BOSS_P[2]], fx,
    places: [who("boss", BOSS, BOSS_P, { mode: "stand", expr: u >= ad - 2 ? "nervous" : "smile_closed", facing: -1, look: u >= ad - 2 ? 1 : -1, seed: 11, hold: { draw: mugProp, up: 0.6 }, hk: "mugF", headTilt: u >= ad - 2 ? 6 : -4, blink: blink(u, 7) })],
  };
}, DUSK);

// ===== 18. "You did." the friend points down the lens =====
mk("youdid", at("you did") - LEAD, "street", "dusk", (u, S, W) => {
  const cam = bump(glide(u, { pos: [1.15, 1.55, 8.3], look: [1.15, 1.6, 5.6], fov: 36, roll: -3 }, { pos: [1.15, 1.56, 8.0], look: [1.15, 1.62, 5.6], fov: 35, roll: -1 }, 14, 0.0014), 0.02 * kick(u, 2));
  const ang = snap(u, 0, -60, -14), tip = tipOf(ASK, cam, ang);
  const fx: FxP[] = [];
  if (u < 12) fx.push(burst(fwd(tip, cam, 0.1), 0.7, (u + 1) / 12));
  return {
    cam, cInf: 13, focus: [ASK[0], 1.6, ASK[2]], fx,
    places: [who("fr", FRIEND, ASK, { mode: "stand", expr: "call", point: [ang, 1], facing: 0, seed: 2, tilt: 3 * kick(u, 0, 1, 8) })],
  };
}, DUSK);

// ===== 19. "225 million of you." crane up: the whole neighbourhood glowing with cards =====
const SKY_CARDS: V3[] = Array.from({ length: 46 }, (_, i) => [((i * 37) % 23 - 11) * 0.48 + Math.sin(i * 7.1) * 0.3, 3.5 + ((i * 53) % 17) * 0.37, -2 + ((i * 29) % 19) * 0.45] as V3);
mk("millions", at("225") - LEAD, "street", "dusk", (u, S, W) => {
  const ml = W("million", 3);
  const c = sm(span(u, 0, 60));
  const cam = bump(lc({ pos: [0.4, 1.6, 10.2], look: [0.2, 2.2, 2.5], fov: 44, roll: 2 }, { pos: [0.4, 2.4, 10.6], look: [0.2, 4.6, 1.5], fov: 56, roll: 0 }, c), 0.014 * kick(u, ml));
  const fx: FxP[] = [];
  SKY_CARDS.forEach((p, i) => { const k = pop(u, (i % 12) * 2); if (k > 0.01) { const y = p[1] + 0.012 * u + 0.15 * Math.sin(u * 0.08 + i); fx.push(glow([p[0], y, p[2] - 0.1], 1.6, "255,230,170", 0.4)); fx.push(cardS([p[0], y, p[2]], 0.55 * k, i % 6, false, 0.3 * Math.sin(i * 1.7 + u * 0.03))); } });
  return {
    cam, cInf: 9, focus: [0, 2, 2.5], fx,
    places: [...CROWD_AT.map((p, i) => who("cr" + i, CROWD[i], p, { mode: "stand", expr: "grin", facing: 0, seed: 21 + i, ...hp(i + 1, 0.45) })), who("fr", FRIEND, FR_HOOK, { mode: "stand", expr: "laugh", facing: 0, seed: 2, ...hp(0, 0.45, true) })],
  };
}, DUSK);

// ===== 20. "Now comment your number one artist." (the pointing short's comment ask) =====
const commentDots = (u: number, tip: V3, sh: V3, cam: Cam) => {
  const dv: V3 = [tip[0] - sh[0], tip[1] - sh[1], tip[2] - sh[2]], dl = Math.hypot(...dv), out: FxP[] = [];
  for (let i = 0; i < 4; i++) { const ph = ((u * 0.045) + i / 4) % 1, d = 0.12 + ph * 0.95; out.push(spr("dot", 64, 64, (p) => fxDot(p), fwd([tip[0] + (dv[0] / dl) * d, tip[1] + (dv[1] / dl) * d, tip[2] + (dv[2] / dl) * d], cam, 0.12), 0.085 * (1 - ph * 0.6))); }
  return out;
};
mk("comment", at("now comment") - LEAD, "street", "dusk", (u, S, W) => {
  const cm = W("comment"), na = W("number one");
  const cam = bump(glide(u, { pos: [1.0, 1.5, 8.7], look: [1.35, 1.3, 5.6], fov: 38, roll: -2 }, { pos: [1.0, 1.48, 8.4], look: [1.35, 1.28, 5.6], fov: 38, roll: 0 }, 18, 0.0014), 0.016 * kick(u, cm) + 0.016 * kick(u, na));
  const ang = snap(u, 0, 20, -38) + 4 * Math.sin(u * 0.5) * (u > 8 ? 1 : 0), tip = tipOf(ASK, cam, ang);
  const fx: FxP[] = commentDots(u, tip, onCard(ASK, cam, 83, 528), cam);
  if (u < 10) fx.push(popfx(fwd(tip, cam, 0.1), 0.7, u / 10, "#ffffff"));
  if (u >= na - 2 && u < na + 10) fx.push(popfx(fwd(tip, cam, 0.1), 0.9, (u - na + 2) / 12, "#ffe27a"));
  return {
    cam, cInf: 12, focus: [ASK[0], 1.4, ASK[2]], fx,
    places: [who("fr", FRIEND, ASK, { mode: "stand", expr: u < 12 ? "call" : "grin", point: [ang, 1], facing: 0, seed: 2, tilt: 2 * Math.sin(u * 0.25), headTilt: -4, blink: blink(u, 2) })],
  };
}, DUSK);

// ===== 21. "Your audio twin might be in these comments." headphones on, still pointing =====
mk("twincom", at("your audio", 2) - LEAD, "street", "dusk", (u, S, W) => {
  const tw = W("twin", 2), cm = W("comments");
  const cam = bump(glide(u, { pos: [1.05, 1.52, 8.2], look: [1.3, 1.4, 5.6], fov: 37, roll: 2 }, { pos: [1.05, 1.52, 7.9], look: [1.3, 1.42, 5.6], fov: 36, roll: 0 }, 18, 0.0012), 0.016 * kick(u, tw) + 0.016 * kick(u, cm));
  const ang = -38 + 4 * Math.sin(u * 0.5), tip = tipOf(ASK, cam, ang);
  const fx: FxP[] = [...commentDots(u, tip, onCard(ASK, cam, 83, 528), cam), ...tunes(u, [ASK[0] - 0.2, 2.15, ASK[2]], cam, 2, "#ff9fe0")];
  const k = pop(u, tw - 2);
  if (k > 0.01) fx.push(heartF(fwd([ASK[0] - 0.55, 2.2 + 0.03 * Math.sin(u * 0.2), ASK[2]], cam, 0.2), 0.26 * k));
  return {
    cam, cInf: 12, focus: [ASK[0], 1.45, ASK[2]], fx,
    places: [whoH("frh", FRIEND, ASK, { mode: "stand", expr: u >= tw - 2 ? "grin" : "smile", point: [ang, 1], facing: 0, seed: 2, phones: "#ff5fa2", blink: blink(u, 2) })],
  };
}, DUSK);

// ===== 22. "And if it's Bad Bunny... we know." the mocker rolls his eyes =====
mk("weknow", at("and if") - LEAD, "street", "dusk", (u, S, W) => {
  const bb = W("bad", 2), wk = W("we know");
  const cam = bump(glide(u, { pos: [1.6, 1.5, 9.9], look: [1.6, 1.45, 5.4], fov: 42, roll: -2 }, { pos: [1.6, 1.5, 9.6], look: [1.6, 1.47, 5.4], fov: 41, roll: 0 }, 20, 0.001), 0.016 * kick(u, bb) + 0.02 * kick(u, wk));
  const fx: FxP[] = [];
  const cp = fwd(onCard(ASK, cam, -125, 860), cam, 0.25), k = pop(u, bb - 2);
  if (k > 0.01) fx.push(cardS([cp[0], cp[1] + 0.03 * Math.sin(u * 0.15), cp[2]], 0.42 * k, 0, true, -0.1));
  if (u >= wk - 2 && u < wk + 10) fx.push(popfx(fwd(onCard(MOCK2, cam, 0, 760), cam, 0.2), 0.9, (u - wk + 2) / 12, "#ffffff"));
  return {
    cam, cInf: 12, focus: [1.55, 1.45, 5.4], fx,
    places: [
      who("fr", FRIEND, ASK, { mode: "stand", expr: u >= bb - 2 ? "laugh" : "grin", facing: 1, look: 1, seed: 2, ...hp(0, 0.45, true), blink: blink(u, 2) }),
      who("mock", MOCKER, MOCK2, { mode: "stand", expr: u >= wk - 2 ? "stern" : "neutral", facing: -1, look: u >= wk - 2 ? 1 : -1, seed: 31, blink: u >= wk - 2 ? 0.6 : blink(u, 3), headTilt: u >= wk - 2 ? 10 : 0, ...hp(4, 0.35) }),
    ],
  };
}, DUSK);

// ---------------- frames ----------------
export const SHOTS: Shot[] = DEFS.map((d, i) => {
  const a = i ? Math.round(d.t * FPS) : 0;
  const W = (ph: string, n = 1) => Math.round(at(ph, n) * FPS) - a;
  return { name: d.name, a, b: 0, set: d.set, light: d.light, run: (u: number, S: Sets) => d.run(u, S, W), ...d.ex };
});
SHOTS.forEach((s, i) => { s.b = i + 1 < SHOTS.length ? SHOTS[i + 1].a : TOTAL; });
export const shotAt = (f: number) => {
  let i = 0;
  while (i + 1 < SHOTS.length && f >= SHOTS[i + 1].a) i++;
  return i;
};
void TONE; void PALS; void (null as unknown as Expr); void fxBadge; void (null as unknown as BadgeKind); void (null as unknown as BrainMood);
