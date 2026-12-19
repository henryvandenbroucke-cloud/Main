// The shots of "Why Japanese Train Drivers Point at Nothing". Every shot starts on a word of the voice take and
// every reaction inside it is keyed to a word too (words.json = the take's word timings), so a new take lines the
// picture up by itself: nothing is stretched. Each shot is a pure function of its local frame u.
// Camera grammar from the skill: ease-out glide at the start, every hold creeps in, small flip kicks on impacts,
// rolls of a few degrees that settle. Reactions land 0-3 frames before their word.
import * as THREE from "three";
import { Pen, bodyFront, FrontOpts, Outfit, SKIN, SKINS, INK, KID, PARENT, fxBurst, fxNote, Expr } from "../pointing/toon";
import { SU } from "../pointing/cards";
import { TONE } from "../pointing/shade";
import { phoneProp, fxSpark, fxPop, fxHeart, fxGlow, fxDrop } from "../water/draw";
import { Sets, TRAIN_NOSE, SIGNAL, CLOCK, LOCK, CAR_DOOR, STACK, CUBE, NCUBES, BOARD, WINDOW } from "./sets";
import { LightName } from "./look";
import { fxBrain, BrainMood, fxDaydream, fxEye, fxBadge, BadgeKind, fxQ, fxShout, fxTumble, fxDot, fxCheck, keyProp } from "./draw";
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
    if (i < 0) throw new Error(`point/shots: phrase not in the take: "${phrase}" #${n}`);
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

// ---------------- cast ----------------
const DRIVER_FIT: Outfit = { jacket: "#2d4486", pants: "#263052", boots: INK, hat: "peaked", cap: "#243a78", buttons: "#e8c45a", gloves: "#ffffff", tie: "#c0353a", skin: SKIN };
const KID_FIT: Outfit = { ...KID, cap: "#f6cf3a", jacket: "#2fa3a0", pants: "#2f3e6e", skin: SKINS[1] };
const MUM: Outfit = { ...PARENT, jacket: "#d9534f", hair: "#2a201a", skin: SKINS[1] };
const TOURISTS: Outfit[] = [
  { jacket: "#f2bd2a", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#3f73b8", skin: SKINS[2] },
  { jacket: "#7b5ac9", pants: "#2d3142", boots: "#f4f1ea", hat: "hair", hair: "#b5653f", skin: SKIN, glasses: true },
  { jacket: "#3f9c62", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#2a201a", skin: SKINS[3] },
];
const HERO: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "hair", hair: "#5a3b2a", skin: SKIN };
const WORKER: Outfit = { jacket: "#f4f1ea", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#3f73b8", skin: SKINS[1], buttons: "#9aa3ad", glasses: true };
const COND: Outfit = { jacket: "#3e5c94", pants: "#1f2a44", boots: INK, hat: "cap", cap: "#1f2a44", tie: "#1f2a44", skin: SKINS[3], buttons: "#d9dde0" };
const PRANK_A: Outfit = { jacket: "#e2453c", pants: "#2d3142", boots: "#f4f1ea", hat: "cap", cap: "#1f2a44", skin: SKINS[2] };
const PRANK_B: Outfit = { jacket: "#f2bd2a", pants: "#3b5b9a", boots: "#4a3426", hat: "hair", hair: "#b5653f", skin: SKIN, glasses: true };
const RIDERS: Outfit[] = [
  { jacket: "#5a6378", pants: "#2d3142", boots: "#4a3426", hat: "hair", hair: "#2a201a", skin: SKINS[3] },
  { jacket: "#c86f4a", pants: "#3b3f52", boots: "#4a3426", hat: "hair", hair: "#5a3b2a", skin: SKIN },
];

const DRV: V3 = [-0.85, 0, -4.9];

/** every moving part of every set back to its rest state */
export function resetSets(S: Sets) {
  S.station.train.position.z = TRAIN_NOSE; S.station.clock.visible = true;
  (S.station.green.material as THREE.MeshBasicMaterial).color.setRGB(0.25, 3.4, 1.3);
  S.street.key.rotation.z = 0; S.street.key.visible = false;
  S.test.cubes.forEach((m, i) => { m.visible = false; m.position.set(STACK[0] + ((i * 37) % 7 - 3) * 0.008, 0.06 + CUBE * (i + 0.5), STACK[2]); m.rotation.set(0, ((i * 53) % 9 - 4) * 0.03, 0); m.scale.setScalar(1); });
  S.subway.train.position.z = 0; S.subway.sign.visible = false; S.subway.sign.scale.setScalar(1);
  S.subway.board.rotation.y = 0.5;
}

// ---------------- shot list ----------------
type Run = (u: number, S: Sets, W: (ph: string, n?: number) => number) => Out;
type Def = { name: string; t: number; set: keyof Sets; light: LightName; run: Run; ex: Partial<Shot> };
const DEFS: Def[] = [];
const mk = (name: string, t: number, set: keyof Sets, light: LightName, run: Run, ex: Partial<Shot> = {}) => { DEFS.push({ name, t, set, light, run, ex }); };
const LEAD = 0.1;

// ===== 1. HOOK "Japan pays its train drivers to point at nothing..." (frame 0 = thumbnail) =====
mk("hook", 0, "station", "day", (u, S, W) => {
  const nothing = W("nothing"), whip = eo(span(u, nothing - 2, nothing + 7));
  const A: Cam = { pos: [-1.75, 1.25, -1.75], look: [-0.5, 1.25, -4.9], fov: 36, roll: 3 };
  let cam = glide(u, A, { ...A, pos: [-1.68, 1.26, -2.0], roll: 1.5 }, 30, 0.0012);
  cam = lc(cam, { pos: [-1.55, 1.3, -2.6], look: [3.4, 1.1, 6.5], fov: 34, roll: -2 }, whip);
  cam = bump(cam, 0.012 * kick(u, 0) + 0.01 * kick(u, W("point") - 2));
  const ang = 8 + 2 * Math.sin(u * 0.15), shouting = u < 16 || (u > W("point") - 3 && u < nothing + 8);
  const tip = tipOf(DRV, cam, ang);
  const fx: FxP[] = [];
  if (u < 12) fx.push(burst(fwd(tip, cam, 0.1), 0.75, (u + 2) / 12));
  if (shouting) fx.push(shoutAt(DRV, cam, 0.45, (u % 10) / 10, -0.25));
  if (u >= nothing && u < nothing + 10) fx.push(popfx(fwd(tip, cam, 0.1), 0.9, (u - nothing) / 10, "#ffffff"));
  return {
    cam, cInf: 12, focus: [DRV[0], 1.45, DRV[2]], fx,
    places: [who("drv", DRIVER_FIT, DRV, { mode: "stand", expr: shouting ? "call" : "stern", point: [ang, 1], look: 1, facing: 1, seed: 3, tilt: 1.5, headTilt: 2, blink: blink(u, 1) })],
  };
}, { az: 112 });

// ===== 2. "...and shout at nobody." wide: one man, one long empty platform, one tumbleweed =====
mk("nobody", at("and shout") - LEAD, "station", "day", (u, S, W) => {
  S.station.clock.visible = false;
  const cam = glide(u, { pos: [-7.2, 3.6, 13.5], look: [-1.0, 1.0, -4.0], fov: 40, roll: -3 }, { pos: [-6.4, 3.0, 11.6], look: [-1.0, 1.0, -4.2], fov: 38, roll: -1 }, 26, 0.0016);
  const sh = W("shout"), nb = W("nobody");
  const tx = lerp(-5.8, -0.5, span(u, 0, 55)), bounce = Math.abs(Math.sin(u * 0.32)) * 0.35;
  const fx: FxP[] = [spr("tumble", 320, 320, (p) => fxTumble(p), [tx, 0.32 + bounce, 4.0], 0.65, -u * 0.22)];
  if (u >= sh - 2) fx.push(shoutAt(DRV, cam, 0.9, ((u - sh) % 10) / 10, -0.2));
  return {
    cam: bump(cam, 0.01 * kick(u, sh) + 0.012 * kick(u, nb)), cInf: 10, focus: [DRV[0], 1.2, DRV[2]], fx,
    places: [who("drv", DRIVER_FIT, DRV, { mode: "stand", expr: u >= sh - 2 ? "call" : "stern", point: [snap(u, sh - 2, -40, 14), 1], look: 1, facing: 1, seed: 3, tilt: 1.5 })],
  };
}, { az: 120 });

// ===== 3. "Watch. He points at the signal: Green!" =====
mk("signal", at("watch") - LEAD, "station", "day", (u, S, W) => {
  S.station.clock.visible = false;
  const pts = W("points"), grn = W("green");
  const cam = bump(glide(u, { pos: [-1.45, 0.95, -10.4], look: [-1.3, 1.36, -0.37], fov: 38, roll: 3 }, { pos: [-1.42, 0.97, -10.1], look: [-1.28, 1.39, -0.17], fov: 37, roll: 1 }, 24, 0.0012), 0.02 * kick(u, grn));
  const ang = snap(u, pts - 3, -50, 12), tip = tipOf(DRV, cam, ang);
  const lamp = 1 + 2.2 * Math.max(0, 1 - Math.abs(u - grn - 2) / 9);
  (S.station.green.material as THREE.MeshBasicMaterial).color.setRGB(0.25 * lamp, 3.4 * lamp, 1.3 * lamp);
  const fx: FxP[] = [];
  if (u >= pts - 3 && u < pts + 5) fx.push(burst(fwd(tip, cam, 0.1), 0.55, (u - pts + 3) / 8));
  if (u >= grn - 1 && u < grn + 11) { fx.push(burst([SIGNAL[0], SIGNAL[1], SIGNAL[2] - 0.4], 3.2, (u - grn + 1) / 12, "#9dffb0")); fx.push(shoutAt(DRV, cam, 0.5, (u - grn) / 11, -0.4)); }
  return {
    cam, cInf: 14, focus: [DRV[0], 1.5, DRV[2]], fx,
    places: [who("drv", DRIVER_FIT, DRV, { mode: "stand", expr: u >= grn - 2 && u < grn + 14 ? "call" : "stern", point: [ang, 1], look: 1, facing: 1, seed: 3, tilt: 1 + 2 * kick(u, grn, 1, 8), blink: blink(u, 2) })],
  };
}, { az: 160 });

// ===== 4. "At the clock: On time!" =====
mk("clock", at("at the clock") - LEAD, "station", "day", (u, S, W) => {
  const ot = W("on time");
  const cam = bump(glide(u, { pos: [-1.6, 1.3, -11.5], look: [-1.54, 1.72, -2.07], fov: 40, roll: -3 }, { pos: [-1.58, 1.32, -11.2], look: [-1.54, 1.74, -2.07], fov: 39, roll: -1 }, 20, 0.0013), 0.016 * kick(u, ot));
  const ang = snap(u, 0, 70, 35), tip = tipOf(DRV, cam, ang);
  const fx: FxP[] = [];
  if (u < 7) fx.push(burst(fwd(tip, cam, 0.1), 0.55, u / 7));
  if (u >= ot - 1 && u < ot + 11) { fx.push(burst(fwd(CLOCK, cam, 0.3), 1.6, (u - ot + 1) / 12)); fx.push(shoutAt(DRV, cam, 0.5, (u - ot) / 11, -0.1)); }
  return {
    cam, cInf: 14, focus: [DRV[0], 1.5, DRV[2]], fx,
    places: [who("drv", DRIVER_FIT, DRV, { mode: "stand", expr: u >= ot - 2 && u < ot + 14 ? "call" : "stern", point: [ang, 1], look: 1, facing: 1, seed: 3, tilt: 1 + 2 * kick(u, ot, 1, 8) })],
  };
}, { az: 100 });

// ===== 5. "At the empty track: Clear!" =====
mk("track", at("at the empty") - LEAD, "station", "day", (u, S, W) => {
  const cl = W("clear");
  const cam = bump(glide(u, { pos: [-0.6, 0.9, -10.6], look: [-0.33, 0.95, 0.36], fov: 42, roll: 4 }, { pos: [-0.58, 0.91, -10.3], look: [-0.33, 0.95, 0.36], fov: 41, roll: 2 }, 24, 0.0012), 0.02 * kick(u, cl));
  const ang = snap(u, 0, 20, -25), tip = tipOf(DRV, cam, ang, 1, true);
  const fx: FxP[] = [];
  if (u < 7) fx.push(burst(fwd(tip, cam, 0.1), 0.55, u / 7));
  if (u >= cl - 1 && u < cl + 12) { fx.push(popfx(fwd(tip, cam, 0.15), 1.1, (u - cl + 1) / 12)); fx.push(shoutAt(DRV, cam, 0.55, (u - cl) / 12, -0.1, true)); }
  return {
    cam, cInf: 12, focus: [DRV[0], 1.4, DRV[2]], fx,
    places: [who("drv", DRIVER_FIT, DRV, { mode: "stand", expr: u >= cl - 2 && u < cl + 16 ? "call" : "stern", point: [ang, 1], look: 1, facing: 1, seed: 3, tilt: 1 + 2.5 * kick(u, cl, 1, 8) }, { mirror: true })],
  };
}, { az: 130 });

// ===== 6. "Tourists film it like it's a dance." =====
const TOUR_AT: V3[] = [[-1.75, 0, -3.9], [-2.7, 0, -4.0], [-2.6, 0, -2.6]];
mk("tourists", at("tourists") - LEAD, "station", "day", (u, S, W) => {
  const dance = W("dance");
  const cam = glide(u, { pos: [0.2, 1.5, 3.6], look: [-1.9, 1.2, -3.6], fov: 42, roll: -3 }, { pos: [0.1, 1.5, 3.1], look: [-1.85, 1.22, -3.6], fov: 40, roll: -1 }, 24, 0.0014);
  const beat = Math.floor(Math.max(0, u - 6) / 7), angs = [30, -20, 60, -40, 20, 70, -10, 40];
  const ang = u < 6 ? 10 : snap(u, 6 + beat * 7, angs[(beat + 7) % 8], angs[beat % 8]);
  const fx: FxP[] = [];
  for (let i = 0; i < 3; i++) {
    const fl = (u + i * 11) % 23;
    if (fl < 3) fx.push(spark(fwd(onCard(TOUR_AT[i], cam, 150, 690), cam, 0.15), 0.32 * (1 - fl / 3) + 0.08, u * 0.3, "#ffffff"));
  }
  if (u >= dance - 8) for (let k = 0; k < 3; k++) { const ph = ((u - dance + 8) * 0.03 + k * 0.33) % 1; fx.push(note([DRV[0] + 0.4 * Math.sin(k * 2 + u * 0.1), 1.9 + ph * 1.2, DRV[2] + 0.3], 0.32 * (1 - ph * 0.6), k % 2, 0.3 * Math.sin(u * 0.2 + k))); }
  return {
    cam: bump(cam, 0.012 * kick(u, dance)), cInf: 11, focus: [-2.0, 1.4, -3.0], fx,
    places: [
      who("drv", DRIVER_FIT, DRV, { mode: "stand", expr: u % 14 < 7 ? "call" : "stern", point: [ang, 1], look: 1, facing: 1, seed: 3, tilt: 2 * Math.sin(u * 0.45) }),
      ...TOUR_AT.map((p, i) => who("tour" + i, TOURISTS[i], p, { mode: "stand", expr: i === 1 ? "grin" : "smile", facing: 1, look: 1, seed: 21 + i, hold: { draw: phoneProp(true), up: 0.82 }, hk: "phone", tilt: 3 * Math.sin(u * 0.3 + i), headTilt: 5 * Math.sin(u * 0.22 + i * 2), blink: blink(u, i + 4) })),
    ],
  };
}, { az: 100 });

// ===== 7. "A kid on the platform asks: Who's he talking to?" =====
const KID_P: V3 = [-2.05, 0, -1.0], MUM_P: V3 = [-1.6, 0, -2.1];
mk("kid", at("a kid") - LEAD, "station", "day", (u, S, W) => {
  const whos = W("whos");
  const cam = glide(u, { pos: [0.2, 0.95, 4.4], look: [-1.55, 1.05, -2.4], fov: 44, roll: 3 }, { pos: [0.15, 0.96, 4.15], look: [-1.55, 1.08, -2.4], fov: 43, roll: 1 }, 22, 0.0016);
  const tug = u < whos - 4 ? Math.sin(u * 0.7) : 0;
  const fx: FxP[] = [];
  const qq = popIn(u, whos - 2, (k) => qm([KID_P[0] - 0.1, 1.55 + 0.05 * Math.sin(u * 0.2), KID_P[2] + 0.15], 0.38 * k, 0.15 * Math.sin(u * 0.15)));
  if (qq) fx.push(qq);
  return {
    cam: bump(cam, 0.014 * kick(u, whos)), cInf: 12, focus: [KID_P[0], 0.9, KID_P[2]], fx,
    places: [
      who("kid", KID_FIT, KID_P, { mode: "stand", expr: u >= whos - 3 ? "nervous" : "neutral", point: u < whos - 4 ? undefined : [snap(u, whos - 4, -30, 32), 1], wave: u < whos - 4 ? 0.5 + 0.5 * tug : undefined, facing: 1, look: 1, headTilt: u >= whos - 3 ? -10 : -4, seed: 5, blink: blink(u, 3) }),
      who("mum", MUM, MUM_P, { mode: "stand", expr: u >= whos ? "smile" : "neutral", facing: 1, look: 1, headTilt: 4, seed: 7, hold: { draw: phoneProp(false), up: 0.3 }, hk: "phoneoff" }),
      who("drv", DRIVER_FIT, DRV, { mode: "stand", expr: u % 20 < 10 ? "call" : "stern", point: [u % 20 < 10 ? 20 : -15, 1], look: 1, facing: 1, seed: 3 }),
    ],
  };
}, { az: 110 });

// ===== 8. "But it's not a dance. It's a trick to beat your own brain." =====
mk("trick", at("but its not") - LEAD, "station", "day", (u, S, W) => {
  const tr = W("trick"), beat = W("beat"), br = W("brain");
  const cam = bump(glide(u, { pos: [-2.2, 1.5, -1.4], look: [-0.6, 1.75, -4.9], fov: 34, roll: -2 }, { pos: [-2.08, 1.53, -1.75], look: [-0.58, 1.8, -4.9], fov: 33, roll: 0 }, 30, 0.0016), 0.014 * kick(u, tr) + 0.016 * kick(u, beat));
  const bp: V3 = fwd([-0.3, 2.5, -4.75], cam, 0.2);
  const fx: FxP[] = [];
  const k = pop(u, tr - 2);
  if (k > 0.01) fx.push(brain(u >= beat - 2 ? "shock" : "happy", [bp[0], bp[1] + 0.03 * Math.sin(u * 0.2), bp[2]], 0.7 * k, 0, u >= beat - 2 ? -0.8 : 0, 0.06 * Math.sin(u * 0.15)));
  if (u >= beat - 2 && u < beat + 8) fx.push(popfx(bp, 1.1, (u - beat + 2) / 10));
  if (u >= br) fx.push(sweat([bp[0] + 0.3, bp[1] + 0.25 - 0.004 * (u - br), bp[2]], 0.13));
  const ang = u < beat - 3 ? -60 : snap(u, beat - 3, -60, 58);
  return {
    cam, cInf: 13, focus: [DRV[0], 1.6, DRV[2]], fx,
    places: [who("drv", DRIVER_FIT, DRV, { mode: "stand", expr: u >= beat - 3 && u < beat + 12 ? "call" : "stern", point: [ang, u < beat - 3 ? 0.3 : 1], look: 1, facing: 1, seed: 3, headTilt: u >= beat - 3 ? -5 : 2, blink: blink(u, 5) })],
  };
}, { az: 120 });

// ===== 9. "You see, your brain does boring jobs on autopilot." street at dusk =====
const PORCH: V3 = [-0.95, 0.2, 0.72];
mk("autopilot", at("you see") - LEAD, "street", "dusk", (u, S, W) => {
  const ap = W("autopilot");
  const cam = glide(u, { pos: [2.6, 1.55, 7.6], look: [-0.4, 1.55, 0.2], fov: 36, roll: 2 }, { pos: [2.1, 1.55, 6.4], look: [-0.45, 1.6, 0.2], fov: 34, roll: 0 }, 28, 0.0014);
  const bp: V3 = [PORCH[0] + 0.05, 2.62 + 0.05 * Math.sin(u * 0.12), PORCH[2] + 0.05];
  return {
    cam: bump(cam, 0.01 * kick(u, ap)), cInf: 11, focus: [PORCH[0], 1.5, PORCH[2]],
    fx: [brain("sleep", bp, 0.62, u, 0, 0.05 * Math.sin(u * 0.1))],
    places: [who("hero", HERO, PORCH, { mode: "stand", expr: "neutral", blink: 0.55, facing: 1, look: 1, headTilt: 6 + 2 * Math.sin(u * 0.08), seed: 2, hold: { draw: keyProp, up: 0.25 }, hk: "key" })],
  };
}, { az: 60, el: 16 });

// ===== 10. "Ever locked your front door," close on the deadbolt: the key turns =====
mk("lock", at("ever locked") - LEAD, "street", "dusk", (u, S, W) => {
  const lk = W("locked");
  S.street.key.visible = true; S.street.key.rotation.z = -Math.PI / 2 * eo(span(u, lk - 2, lk + 4));
  const cam = bump(glide(u, { pos: [0.7, 1.5, 1.3], look: [0.3, 1.36, 0.07], fov: 30, roll: -4 }, { pos: [0.6, 1.47, 1.05], look: [0.31, 1.36, 0.07], fov: 28, roll: -2 }, 18, 0.0016), 0.01 * kick(u, lk + 3));
  const fx: FxP[] = [];
  if (u >= lk + 2 && u < lk + 9) fx.push(spark(fwd(LOCK, cam, 0.12), 0.22 * (1 - (u - lk - 2) / 7) + 0.05, u * 0.4));
  return { cam, cInf: 16, focus: LOCK, fx, places: [] };
}, { az: 60, el: 16 });

// ===== 11. "walked to the car..." =====
mk("walk", at("walked") - LEAD, "street", "dusk", (u, S, W) => {
  const end = W("car", 1) + 6, t = span(u, 2, end);
  const pos = l3([PORCH[0] + 0.6, 0.2 * (1 - t), PORCH[2] + 0.3], [CAR_DOOR[0], 0, CAR_DOOR[2]], sm(t));
  const cam = glide(u, { pos: [-0.6, 1.6, 9.6], look: [0.6, 1.25, 1.4], fov: 40, roll: -2 }, { pos: [1.6, 1.6, 9.2], look: [3.2, 1.2, 2.4], fov: 38, roll: 0 }, Math.max(30, end), 0.0008);
  const walking = t > 0 && t < 1;
  return {
    cam, cInf: 10, focus: [pos[0], 1.2, pos[2]],
    fx: [brain("sleep", [pos[0] + 0.05, 2.6 + 0.05 * Math.sin(u * 0.15), pos[2] + 0.05], 0.62, u + 20)],
    places: [who("hero", HERO, pos, { mode: walking ? "stroll" : "stand", phase: walking ? (u * 0.045) % 1 : 0, expr: "neutral", blink: 0.55, facing: 1, look: 1, seed: 2, hold: { draw: keyProp, up: 0.1 }, hk: "key" })],
  };
}, { az: 60, el: 16 });

// ===== 12. "and had no idea if you actually locked it?" =====
const AT_CAR: V3 = [CAR_DOOR[0], 0, CAR_DOOR[2]];
mk("noidea", at("and had") - LEAD, "street", "dusk", (u, S, W) => {
  const idea = W("idea"), act = W("actually"), lk = W("locked", 2);
  const cam = bump(glide(u, { pos: [2.2, 1.6, 8.0], look: [4.4, 1.75, 3.3], fov: 34, roll: 2 }, { pos: [2.35, 1.6, 7.4], look: [4.42, 1.75, 3.3], fov: 33, roll: 0 }, 20, 0.0016), 0.016 * kick(u, idea) + 0.02 * kick(u, lk));
  const shock = u >= idea - 2, turn = u >= lk - 2;
  const bp: V3 = [AT_CAR[0] + 0.05, 2.6 + 0.04 * Math.sin(u * 0.2), AT_CAR[2] + 0.05];
  const fx: FxP[] = [brain(shock ? "shock" : "sleep", bp, 0.62 * (shock ? 1 + 0.15 * kick(u, idea, 1, 6) : 1), u, turn ? -1 : 0)];
  if (u >= idea - 2 && u < idea + 8) fx.push(popfx(bp, 1.0, (u - idea + 2) / 10));
  const qq = popIn(u, act - 2, (k) => qm([AT_CAR[0] + 0.55, 2.2 + 0.04 * Math.sin(u * 0.2), AT_CAR[2] + 0.2], 0.4 * k, 0.2));
  if (qq) fx.push(qq);
  if (turn) for (let i = 0; i < 2; i++) fx.push(sweat([AT_CAR[0] - 0.35 + 0.6 * i, 1.85 - 0.01 * ((u - lk + i * 5) % 14), AT_CAR[2] + 0.2], 0.12, (i - 0.5) * 0.6));
  return {
    cam, cInf: 12, focus: [AT_CAR[0], 1.5, AT_CAR[2]], fx,
    places: [who("hero", HERO, AT_CAR, { mode: "stand", expr: shock ? (turn ? "nervous" : "shock") : "neutral", blink: shock ? 0 : 0.55, facing: turn ? -1 : 1, look: turn ? -1 : 0, seed: 2, tilt: 3 * kick(u, idea, 1, 8), headTilt: turn ? -8 : 0, hold: { draw: keyProp, up: shock ? 0.6 : 0.1 }, hk: "key" + shock })],
  };
}, { az: 60, el: 16 });

// ===== 13. "Your eyes saw the lock." the big eye slides in on the deadbolt =====
mk("eyes", at("your eyes saw") - LEAD, "street", "dusk", (u, S, W) => {
  const lock = W("lock", 1);
  S.street.key.visible = true; S.street.key.rotation.z = -Math.PI / 2;
  const cam = glide(u, { pos: [0.6, 1.55, 2.9], look: [0.12, 1.48, 0.2], fov: 34, roll: 3 }, { pos: [0.55, 1.55, 2.6], look: [0.13, 1.48, 0.2], fov: 33, roll: 1 }, 20, 0.0014);
  const e = eo(span(u, 0, 10)), ep: V3 = l3([-0.6, 1.6, 0.6], [0.0, 1.6, 0.45], e);
  const look = u < lock - 3 ? 0 : 1;
  const fx: FxP[] = [spr(`eye|${look}|${blink(u, 2)}`, 420, 300, (p) => fxEye(p, look, blink(u, 2) ? 0.9 : 0), [ep[0], ep[1] + 0.015 * Math.sin(u * 0.2), ep[2]], 0.34, -0.05)];
  if (u >= lock - 1 && u < lock + 7) fx.push(popfx(fwd(LOCK, cam, 0.12), 0.32, (u - lock + 1) / 8, "#ffffff"));
  return { cam: bump(cam, 0.008 * kick(u, lock)), cInf: 16, focus: LOCK, fx, places: [] };
}, { az: 60, el: 16 });

// ===== 14. "Your brain wasn't there." blank stare, the brain is on a beach =====
mk("beach", at("your brain wasnt") - LEAD, "street", "dusk", (u, S, W) => {
  const there = W("there");
  const cam = glide(u, { pos: [0.4, 1.55, 4.5], look: [-0.55, 1.95, 0.7], fov: 36, roll: -2 }, { pos: [0.25, 1.6, 3.8], look: [-0.6, 2.0, 0.7], fov: 34, roll: 0 }, 24, 0.0014);
  const k = pop(u, 1, 8);
  const fx: FxP[] = [];
  if (k > 0.01) fx.push(spr(`dream|${Math.round(u / 3) % 12}`, 760, 660, (p) => fxDaydream(p, u), [PORCH[0] + 0.4, 2.55 + 0.03 * Math.sin(u * 0.12), PORCH[2] + 0.15], 1.45 * k, 0.03 * Math.sin(u * 0.1)));
  return {
    cam: bump(cam, 0.01 * kick(u, there)), cInf: 12, focus: [PORCH[0], 1.6, PORCH[2]], fx,
    places: [who("hero", HERO, PORCH, { mode: "stand", expr: "dazed", facing: 0, seed: 2, headTilt: 7, tilt: 1, hold: { draw: keyProp, up: 0.15 }, hk: "key" })],
  };
}, { az: 60, el: 16 });

// ===== 15. "Pointing drags your eyes to the exact spot." =====
const POINTER: V3 = [-0.75, 0.2, 0.95];
mk("drag", at("pointing drags") - LEAD, "street", "dusk", (u, S, W) => {
  const dr = W("drags"), spot = W("spot");
  S.street.key.visible = true; S.street.key.rotation.z = -Math.PI / 2;
  const cam = bump(glide(u, { pos: [0.5, 1.55, 5.5], look: [-0.35, 1.4, 0.5], fov: 38, roll: 2 }, { pos: [0.42, 1.55, 5.1], look: [-0.33, 1.4, 0.5], fov: 37, roll: 0 }, 22, 0.0013), 0.014 * kick(u, spot));
  const ang = snap(u, 1, -50, 2), tip = tipOf(POINTER, cam, ang);
  const head = onCard(POINTER, cam, 0, 830);
  const t = eo(span(u, dr - 2, spot - 2)), ep = l3(fwd(head, cam, 0.3), fwd(LOCK, cam, 0.18), t);
  const fx: FxP[] = [];
  if (u < 7) fx.push(burst(fwd(tip, cam, 0.08), 0.4, u / 7));
  for (let i = 1; i < 7; i++) { const tt = (i / 7) * t; if (tt > 0.02) fx.push(spr("dot", 64, 64, (p) => fxDot(p), l3(fwd(head, cam, 0.3), fwd(LOCK, cam, 0.18), tt), 0.045)); }
  fx.push(spr(`eye|${t > 0.95 ? 1 : 0.6}|0`, 420, 300, (p) => fxEye(p, t > 0.95 ? 1 : 0.6, 0), [ep[0], ep[1] + 0.1, ep[2]], 0.26 + 0.06 * t));
  if (u >= spot - 2 && u < spot + 8) fx.push(burst(fwd(LOCK, cam, 0.2), 0.55, (u - spot + 2) / 10));
  return {
    cam, cInf: 12, focus: [POINTER[0], 1.5, POINTER[2]], fx,
    places: [who("hero", HERO, POINTER, { mode: "stand", expr: u >= spot - 2 ? "smile" : "neutral", point: [ang, 1], facing: 1, look: 1, seed: 2, blink: blink(u, 2) })],
  };
}, { az: 60, el: 16 });

// ===== 16. "Saying it out loud makes your mouth and your ears check it too." =====
mk("say", at("saying it") - LEAD, "street", "dusk", (u, S, W) => {
  const loud = W("loud"), mouth = W("mouth"), ears = W("ears"), chk = W("check", 1);
  S.street.key.visible = true; S.street.key.rotation.z = -Math.PI / 2;
  const cam = bump(glide(u, { pos: [0.4, 1.7, 5.6], look: [-0.65, 1.95, 0.95], fov: 38, roll: -2 }, { pos: [0.3, 1.7, 5.15], look: [-0.66, 1.95, 0.95], fov: 37, roll: 0 }, 24, 0.0014),
    0.012 * (kick(u, mouth) + kick(u, ears)) + 0.02 * kick(u, chk));
  const call = (u >= loud - 3 && u < chk + 18);
  const fx: FxP[] = [];
  if (call) fx.push(shoutAt(POINTER, cam, 0.5, (u % 10) / 10, 0.05));
  const m = popIn(u, mouth - 2, (k) => badge("mouth", fwd([POINTER[0] - 0.42, 2.05 + 0.03 * Math.sin(u * 0.2), POINTER[2]], cam, 0.3), 0.5 * k, u >= mouth + 6, -0.12));
  const e = popIn(u, ears - 2, (k) => badge("ear", fwd([POINTER[0] + 0.7, 2.15 + 0.03 * Math.sin(u * 0.2 + 1), POINTER[2]], cam, 0.3), 0.5 * k, u >= ears + 6, 0.12));
  if (m) fx.push(m); if (e) fx.push(e);
  const bp = fwd([POINTER[0] + 0.05, 2.78, POINTER[2]], cam, 0.2);
  fx.push(brain(u >= chk - 2 ? "awake" : "sleep", [bp[0], bp[1] + 0.04 * Math.sin(u * 0.2), bp[2]], 0.62 * (1 + 0.18 * kick(u, chk, 1, 6)), u, 0));
  if (u >= chk - 2 && u < chk + 10) { fx.push(burst(bp, 1.4, (u - chk + 2) / 12)); }
  const ck = popIn(u, chk + 2, (k) => spr("check", 200, 200, (p) => fxCheck(p), fwd([POINTER[0] + 0.5, 2.55, POINTER[2]], cam, 0.35), 0.32 * k));
  if (ck) fx.push(ck);
  return {
    cam, cInf: 12, focus: [POINTER[0], 1.6, POINTER[2]], fx,
    places: [who("hero", HERO, POINTER, { mode: "stand", expr: call ? "call" : "neutral", point: [8 + 3 * Math.sin(u * 0.2), 1], facing: 1, look: 1, seed: 2, tilt: 2 * kick(u, chk, 1, 8) })],
  };
}, { az: 60, el: 16 });

// ===== 17. "In a 1994 Japanese test," the mistakes pile up =====
const WORKER_P: V3 = [-0.95, 0, -1.75];
const cubeIn = (S: Sets, u: number, t0: number, t1: number, n: number) => {
  for (let i = 0; i < n; i++) {
    const ti = lerp(t0, t1, i / Math.max(1, n - 1)), k = pop(u, ti, 5);
    const m = S.test.cubes[i]; m.visible = k > 0.01; m.scale.setScalar(Math.max(0.01, k)); m.position.y = 0.06 + CUBE * (i + 0.5) + 0.25 * (1 - c01((u - ti) / 4));
  }
};
mk("test", at("in a") - LEAD, "test", "room", (u, S, W) => {
  const ts = W("test"), end = W("doing") - 4;
  cubeIn(S, u, 4, Math.min(end, ts + 14), NCUBES);
  const cam = glide(u, { pos: [0.5, 1.9, 7.4], look: [0.5, 1.95, -1.2], fov: 40, roll: 2 }, { pos: [0.5, 1.92, 7.0], look: [0.5, 1.97, -1.2], fov: 40, roll: 0 }, 26, 0.0012);
  const press = Math.floor(u / 5) % 2;
  return {
    cam: bump(cam, 0.01 * kick(u, ts)), cInf: 10, focus: [0.3, 1.5, -1.2], fx: [],
    places: [who("wk", WORKER, WORKER_P, { mode: "stand", expr: u > 10 ? "nervous" : "neutral", wave: press ? 0.1 : 0.4, facing: 0, seed: 9, blink: blink(u, 6), headTilt: 3 * Math.sin(u * 0.2) })],
  };
}, { az: 140 });

// ===== 18. "doing both cut mistakes by almost eighty-five percent." =====
mk("cut", at("doing both") - LEAD, "test", "room", (u, S, W) => {
  const both = W("both"), cut = W("cut"), alm = W("almost");
  for (let i = 0; i < NCUBES; i++) {
    const m = S.test.cubes[i]; m.visible = true;
    if (i >= 2) {
      const ti = cut - 2 + (NCUBES - 1 - i) * 1.3, t = (u - ti) / 9;
      if (t > 0) { m.position.y += 1.6 * t; m.position.x += (i % 2 ? 1 : -1) * 0.9 * t; m.rotation.z = 3 * t * (i % 2 ? 1 : -1); m.scale.setScalar(Math.max(0.01, 1 - t)); m.visible = t < 1; }
    }
  }
  const cam = bump(glide(u, { pos: [4.8, 1.3, 3.5], look: [0.5, 1.15, -1.6], fov: 44, roll: -2 }, { pos: [4.54, 1.29, 3.19], look: [0.5, 1.15, -1.6], fov: 43, roll: 0 }, 22, 0.0008), 0.014 * kick(u, cut) + 0.012 * kick(u, alm));
  const ang = snap(u, both - 4, -50, -38), tip = tipOf(WORKER_P, cam, ang);
  const fx: FxP[] = [];
  if (u >= both - 4 && u < both + 4) fx.push(burst(fwd(tip, cam, 0.1), 0.45, (u - both + 4) / 8));
  if (u >= both - 3 && u < cut + 20) fx.push(shoutAt(WORKER_P, cam, 0.45, (u % 10) / 10, -0.1));
  for (let i = 2; i < NCUBES; i++) { const ti = cut - 2 + (NCUBES - 1 - i) * 1.3, t = u - ti; if (t >= 0 && t < 5) fx.push(popfx(fwd([STACK[0], 0.06 + CUBE * (i + 0.5), STACK[2]], cam, 0.4), 0.55, t / 5)); }
  if (u >= alm - 2) fx.push(...[0, 1, 2].map((k) => spark([STACK[0] + 0.45 * Math.cos(k * 2.1 + u * 0.08), 0.75 + 0.25 * Math.sin(k * 2.1 + u * 0.08), STACK[2] + 0.3], 0.16 + 0.04 * Math.sin(u * 0.4 + k), u * 0.1)));
  return {
    cam, cInf: 11, focus: [0.4, 1.3, -1.2], fx,
    places: [who("wk", WORKER, WORKER_P, { mode: "stand", expr: u >= both - 3 && u < cut + 20 ? "call" : u >= alm ? "grin" : "neutral", point: [ang, 1], facing: 0, seed: 9, tilt: 2 * kick(u, cut, 1, 8) })],
  };
}, { az: 140 });

// ===== 19. "So New York copied it." the train pulls in =====
const RIDER_AT: V3[] = [[-2.2, 0, -4.5], [-2.9, 0, -9.5]];
mk("newyork", at("so new york") - LEAD, "subway", "subway", (u, S, W) => {
  const stop = W("since") - 2, t = c01(u / Math.max(10, stop));
  S.subway.train.position.z = 34 * (1 - t) ** 2.2;
  const cam = glide(u, { pos: [-4.2, 1.55, 10.5], look: [-0.8, 1.3, -5.0], fov: 42, roll: -3 }, { pos: [-3.9, 1.55, 9.4], look: [-0.75, 1.33, -5.0], fov: 41, roll: -1 }, 30, 0.0012);
  return {
    cam: bump(cam, 0.01 * kick(u, W("copied"))), cInf: 10, focus: [-1.0, 1.3, -2.0], fx: [],
    places: RIDER_AT.map((p, i) => who("rider" + i, RIDERS[i], p, { mode: "stand", expr: "neutral", facing: 1, look: 1, seed: 31 + i, blink: blink(u, 7 + i) })),
  };
}, { az: 150, el: 70, shadowAt: [-1.5, 0, 0] });

// ===== 20. "Since 1996, subway conductors must point at a striped board at every stop." =====
const COND_P: V3 = [0.02, 0.06, 0.0];
const condPlace = (cam: Cam, opt: WhoOpt, id = "cond") => who(id, COND, COND_P, { mode: "stand", facing: 1, look: 1, seed: 41, clipY: 548, ...opt }, { shadow: 0, roll: -5, mirror: true });
mk("conductor", at("since") - LEAD, "subway", "subway", (u, S, W) => {
  const pt = W("must |point"), board = W("striped |board"), stop = W("stop");
  const cam = bump(glide(u, { pos: [-4.2, 1.6, 3.9], look: [-0.35, 1.75, -0.45], fov: 40, roll: 3 }, { pos: [-3.97, 1.61, 3.64], look: [-0.35, 1.78, -0.45], fov: 39, roll: 1 }, 24, 0.0006), 0.014 * kick(u, board) + 0.014 * kick(u, stop));
  const ang = u < pt - 3 ? -60 : snap(u, pt - 3, -60, 50), tip = tipOf(COND_P, cam, ang, 1, true);
  const fx: FxP[] = [];
  if (u >= pt - 3 && u < pt + 5) fx.push(burst(fwd(tip, cam, 0.1), 0.42, (u - pt + 3) / 8));
  for (const b of [board, stop]) if (u >= b - 2 && u < b + 9) fx.push(popfx(fwd(BOARD, cam, 0.15), 1.0, (u - b + 2) / 11, "#ffffff"));
  return {
    cam, cInf: 12, focus: [0.0, 1.7, 0.0], fx,
    places: [condPlace(cam, { expr: u >= pt - 3 ? (u % 24 < 12 ? "call" : "stern") : "neutral", point: [ang, u < pt - 3 ? 0.3 : 1], blink: blink(u, 8) })],
  };
}, { az: 150, el: 70, shadowAt: [-1.0, 0, 0] });

// ===== 21. "Then two New Yorkers hung signs above the board: Point here if you're dead sexy." =====
const PR_A: V3 = [-0.9, 0, 0.85], PR_B: V3 = [-1.75, 0, -0.5];
mk("prank", at("then two") - LEAD, "subway", "subway", (u, S, W) => {
  const hung = W("hung"), here = W("point here"), sexy = W("sexy");
  const k = pop(u, hung - 2, 8);
  S.subway.sign.visible = k > 0.01; S.subway.sign.scale.setScalar(Math.max(0.01, k * (1 + 0.08 * Math.max(0, Math.sin((u - here) * 0.5)) * (u > here ? 1 : 0))));
  const cam = bump(glide(u, { pos: [-1.6, 1.55, 5.8], look: [-1.4, 2.1, 0], fov: 40, roll: -3 }, { pos: [-1.59, 1.58, 5.45], look: [-1.4, 2.12, 0], fov: 39, roll: -1 }, 26, 0.0006), 0.012 * kick(u, hung) + 0.016 * kick(u, sexy));
  const pose = u >= sexy - 2;
  const fx: FxP[] = [];
  if (u >= hung - 2 && u < hung + 8) fx.push(popfx(fwd([BOARD[0], BOARD[1] + 0.66, BOARD[2]], cam, 0.2), 1.3, (u - hung + 2) / 10));
  if (pose) for (let i = 0; i < 4; i++) { const ph = ((u - sexy) * 0.04 + i * 0.25) % 1; fx.push(spark([BOARD[0] - 0.9 + 0.45 * i, 1.4 + ph * 1.4, 0.4 + 0.3 * Math.sin(i)], 0.16 * (1 - ph) + 0.04, u * 0.2 + i)); }
  return {
    cam, cInf: 12, focus: [-1.3, 1.6, 0.2], fx,
    places: [
      who("prA", PRANK_A, PR_A, { mode: "stand", expr: pose ? "grin" : "laugh", wave: pose ? 1 : 0.6 + 0.3 * Math.sin(u * 0.3), facing: 1, look: 1, seed: 51, tilt: pose ? -6 : 2 * Math.sin(u * 0.2), headTilt: pose ? 10 : 0 }),
      who("prB", PRANK_B, PR_B, { mode: "stand", expr: pose ? "smile_closed" : "grin", point: pose ? [72, 1] : [snap(u, hung - 2, -40, 66), 1], facing: 1, look: 1, seed: 52, tilt: pose ? 6 : 0, headTilt: pose ? -8 : 0 }),
    ],
  };
}, { az: 150, el: 70, shadowAt: [-1.5, 0, 0] });

// ===== 22. "[laughs] And the conductors... pointed." =====
mk("pointed", at("and the conductors") - LEAD, "subway", "subway", (u, S, W) => {
  const pd = W("pointed", 1);
  S.subway.sign.visible = true;
  const cam = bump(glide(u, { pos: [-4.6, 1.7, 4.2], look: [-0.5, 2.1, -0.4], fov: 44, roll: 2 }, { pos: [-4.35, 1.72, 3.92], look: [-0.5, 2.12, -0.4], fov: 43, roll: 0 }, 24, 0.0008), 0.02 * kick(u, pd));
  const ang = u < pd - 3 ? -60 : snap(u, pd - 3, -60, 60), tip = tipOf(COND_P, cam, ang, 1, true);
  const fx: FxP[] = [];
  if (u >= pd - 3 && u < pd + 9) fx.push(burst(fwd(tip, cam, 0.1), 0.6, (u - pd + 3) / 12, "#ffb3c6"));
  if (u >= pd) for (let i = 0; i < 4; i++) { const ph = ((u - pd) * 0.035 + i * 0.25) % 1; fx.push(heartF([BOARD[0] + 0.5 * Math.sin(i * 1.7 + u * 0.05), BOARD[1] + 0.7 + ph * 1.0, BOARD[2] + 0.25], 0.2 * (1 - ph * 0.5), 0.3 * Math.sin(i + u * 0.1))); }
  return {
    cam, cInf: 12, focus: [0.0, 1.8, 0.0], fx,
    places: [condPlace(cam, { expr: u < pd - 12 ? "shock" : u < pd - 3 ? "smile" : "grin", point: [ang, u < pd - 3 ? 0.3 : 1], headTilt: u < pd - 3 ? 6 : -4, blink: blink(u, 9) })],
  };
}, { az: 150, el: 70, shadowAt: [-1.0, 0, 0] });

// ===== 23. "So in Japan, they point at nothing to stay safe." =====
mk("japan", at("so in japan") - LEAD, "station", "day", (u, S, W) => {
  const pt = W("they |point"), safe = W("safe");
  const cam = bump(glide(u, { pos: [-4.6, 1.15, -7.0], look: [-0.6, 1.4, -4.5], fov: 40, roll: -3 }, { pos: [-4.45, 1.16, -6.88], look: [-0.6, 1.42, -4.5], fov: 39, roll: -1 }, 24, 0.0008), 0.012 * kick(u, pt));
  const ang = snap(u, pt - 3, -40, 6), tip = tipOf(DRV, cam, ang);
  const fx: FxP[] = [];
  if (u >= pt - 3 && u < pt + 5) fx.push(burst(fwd(tip, cam, 0.1), 0.5, (u - pt + 3) / 8));
  if (u >= safe - 3) fx.push(glow(fwd(onCard(DRV, cam, 0, 620), cam, -0.6), 2.6 * eo(span(u, safe - 3, safe + 6)), "200,255,215", 0.6));   // a halo behind him
  if (u >= safe - 2 && u < safe + 10) fx.push(spark(fwd(onCard(DRV, cam, 260, 900), cam, 0.3), 0.3 * (1 - (u - safe + 2) / 12), u * 0.3, "#ffffff"));
  return {
    cam, cInf: 12, focus: [DRV[0], 1.5, DRV[2]], fx,
    places: [who("drv", DRIVER_FIT, DRV, { mode: "stand", expr: u >= pt - 3 && u < pt + 12 ? "call" : u >= safe ? "smile_closed" : "stern", point: [ang, 1], look: 1, facing: 1, seed: 3 })],
  };
}, { az: 70 });

// ===== 24. "In New York, people beg to get pointed at." =====
mk("beg", at("in new york") - LEAD, "subway", "subway", (u, S, W) => {
  const beg = W("begged"), pd = W("pointed", 2);
  S.subway.sign.visible = true;
  const cam = bump(glide(u, { pos: [-1.3, 1.05, 5.2], look: [-1.1, 1.9, 0], fov: 42, roll: 3 }, { pos: [-1.29, 1.1, 4.89], look: [-1.1, 1.92, 0], fov: 41, roll: 1 }, 22, 0.0008), 0.014 * kick(u, beg) + 0.014 * kick(u, pd));
  const fx: FxP[] = [];
  for (let i = 0; i < 3; i++) { const ph = (u * 0.03 + i * 0.33) % 1; fx.push(heartF([-1.25 + 0.6 * Math.sin(i * 2 + u * 0.04), 1.9 + ph * 1.3, 0.3], 0.18 * (1 - ph * 0.5), 0.3 * Math.sin(i + u * 0.1))); }
  if (u >= pd - 2 && u < pd + 9) fx.push(burst([-1.25, 1.9, 0.4], 1.4, (u - pd + 2) / 11, "#ffb3c6"));
  const bob = Math.sin(u * 0.35);
  return {
    cam, cInf: 12, focus: [-1.25, 1.6, 0.0], fx,
    places: [
      who("prA", PRANK_A, [-0.8, 0, 0.6], { mode: "stand", expr: u >= beg - 2 ? "smile_closed" : "grin", wave: 0.8 + 0.2 * bob, facing: -1, look: 1, seed: 51, tilt: -4 + 3 * bob, headTilt: 12 }),
      who("prB", PRANK_B, [-1.7, 0, -0.6], { mode: "stand", expr: u >= pd - 2 ? "laugh" : "grin", point: [snap(u, beg - 2, -30, 70), 1], facing: -1, look: 1, seed: 52, tilt: 4 - 3 * bob, headTilt: -10 }),
    ],
  };
}, { az: 150, el: 70, shadowAt: [-2.0, 0, 0] });

// ===== 25. "Now be honest: door, stove, or car?" =====
const ASK: V3 = [1.1, 0.12, 5.6];
mk("honest", at("now be honest") - LEAD, "street", "dusk", (u, S, W) => {
  const dr = W("door", 2), st = W("stove"), car = W("car", 2);
  const cam = bump(glide(u, { pos: [1.0, 1.45, 9.9], look: [1.1, 1.75, 5.6], fov: 38, roll: -2 }, { pos: [1.05, 1.5, 9.2], look: [1.1, 1.8, 5.6], fov: 36, roll: 0 }, 22, 0.0014), 0.012 * (kick(u, dr) + kick(u, st) + kick(u, car)));
  const fx: FxP[] = [];
  const spots: [BadgeKind, number, V3, number][] = [["door", dr, [ASK[0] - 0.46, 2.3, ASK[2] + 0.2], -0.12], ["stove", st, [ASK[0], 2.62, ASK[2] + 0.2], 0], ["car", car, [ASK[0] + 0.46, 2.3, ASK[2] + 0.2], 0.12]];
  spots.forEach(([kind, t0, p0, r], i) => { const b = popIn(u, t0 - 2, (k) => badge(kind, [p0[0], p0[1] + 0.03 * Math.sin(u * 0.2 + i), p0[2]], 0.44 * k * (1 + 0.1 * kick(u, t0 + 3, 1, 6)), false, r)); if (b) fx.push(b); });
  const which = u >= car - 2 ? 1 : u >= st - 2 ? 0 : u >= dr - 2 ? -1 : 0;
  return {
    cam, cInf: 12, focus: [ASK[0], 1.6, ASK[2]], fx,
    places: [who("hero", HERO, ASK, { mode: "stand", expr: u >= dr - 2 ? "nervous" : "smile", facing: 0, look: which, seed: 2, headTilt: which * 8, blink: blink(u, 2) })],
  };
}, { az: 40, el: 14 });

// ===== 26. "What do YOU always go back to check?" =====
mk("you", at("what do you") - LEAD, "street", "dusk", (u, S, W) => {
  const you = W("what do |you"), chk = W("check", 2);
  const push = eo(span(u, you - 3, you + 5));
  let cam = glide(u, { pos: [1.15, 1.5, 9.4], look: [1.1, 1.65, 5.6], fov: 36, roll: 0 }, { pos: [1.15, 1.5, 9.2], look: [1.1, 1.65, 5.6], fov: 36, roll: 0 }, 10, 0.001);
  cam = lc(cam, { pos: [1.2, 1.62, 7.6], look: [1.1, 1.72, 5.6], fov: 34, roll: 2 }, push);
  cam = bump(cam, 0.016 * kick(u, you) + 0.012 * kick(u, chk));
  const ang = snap(u, you - 3, -50, -12), tip = tipOf(ASK, cam, ang);
  const fx: FxP[] = [];
  if (u >= you - 3 && u < you + 6) fx.push(burst(fwd(tip, cam, 0.1), 0.6, (u - you + 3) / 9));
  if (u >= chk - 2) fx.push(sweat([ASK[0] + 0.3, 2.0 - 0.006 * ((u - chk) % 20), ASK[2] + 0.25], 0.12));
  return {
    cam, cInf: 13, focus: [ASK[0], 1.6, ASK[2]], fx,
    places: [who("hero", HERO, ASK, { mode: "stand", expr: u >= chk - 3 ? "nervous" : u >= you - 3 ? "grin" : "smile", point: u >= you - 3 ? [ang, 0.55] : undefined, facing: 0, seed: 2, headTilt: u >= chk - 3 ? -6 : 0, tilt: 3 * kick(u, you, 1, 8) })],
  };
}, { az: 40, el: 14 });

// ===== 27. "Point at the comments." =====
mk("comments", at("point at the comments") - LEAD, "street", "dusk", (u, S, W) => {
  const pt = 0, com = W("comments");
  const cam = bump(glide(u, { pos: [1.0, 1.5, 8.7], look: [1.35, 1.3, 5.6], fov: 38, roll: -2 }, { pos: [1.0, 1.48, 8.4], look: [1.35, 1.28, 5.6], fov: 38, roll: 0 }, 18, 0.0014), 0.016 * kick(u, pt + 2) + 0.016 * kick(u, com));
  const ang = snap(u, pt, 20, -38) + 4 * Math.sin(u * 0.5) * (u > 8 ? 1 : 0), tip = tipOf(ASK, cam, ang);
  const sh = onCard(ASK, cam, 83, 528), dv: V3 = [tip[0] - sh[0], tip[1] - sh[1], tip[2] - sh[2]], dl = Math.hypot(...dv);
  const fx: FxP[] = [];
  if (u < 10) fx.push(popfx(fwd(tip, cam, 0.1), 0.7, u / 10, "#ffffff"));
  if (u >= com - 2 && u < com + 10) fx.push(popfx(fwd(tip, cam, 0.1), 0.9, (u - com + 2) / 12, "#ffe27a"));
  // dots stream off the fingertip toward the comment button (lower right of a Shorts screen)
  for (let i = 0; i < 4; i++) { const ph = ((u * 0.045) + i / 4) % 1, d = 0.12 + ph * 0.95; fx.push(spr("dot", 64, 64, (p) => fxDot(p), fwd([tip[0] + (dv[0] / dl) * d, tip[1] + (dv[1] / dl) * d, tip[2] + (dv[2] / dl) * d], cam, 0.12), 0.085 * (1 - ph * 0.6))); }
  return {
    cam, cInf: 12, focus: [ASK[0], 1.4, ASK[2]], fx,
    places: [who("hero", HERO, ASK, { mode: "stand", expr: u < 12 ? "call" : "grin", point: [ang, 1], facing: 0, seed: 2, tilt: 2 * Math.sin(u * 0.25), headTilt: -4, blink: blink(u, 2) })],
  };
}, { az: 40, el: 14 });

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
void TONE; void WINDOW; void (null as unknown as Expr);
