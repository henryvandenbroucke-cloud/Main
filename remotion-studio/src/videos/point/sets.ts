// The four sets of the pointing short, made the way the skill builds its town: merged static batches, every lit
// material two-tone, unlit faces only for lamps, lit windows and signs. Each set is its own group; only the set of the
// current shot is visible. Floor / platform top = y 0.
//   station : the Japanese commuter platform from the preview (no mountain), train stopped with its nose at z = -4
//             facing +z, the empty track running on toward +z
//   street  : a house front at dusk (door with knob and deadbolt at x 0, z 0), driveway with the car on the right
//   test    : the 1994 test room: desk with a button panel, a stack of red "mistake" blocks
//   subway  : a New York platform (edge x = 0, wall x = -7), silver train on the track, the zebra board opposite the
//             conductor's window (z = 0)
import * as THREE from "three";
import { V, lam, boxGeo, quad, Batch } from "../pointing/geo";
import { twoTone } from "../pointing/shade";
import { grassHD, rep, ctex } from "../pointing/paint";
import { Pen } from "../pointing/toon";
import { platformTex, tactileTex, ballastTex, concreteTex, trainSideTex, trainFrontTex, towerTex, wallTex, vendingTex, clockTex } from "../pointing/textures";
import { tileTex } from "../water/tex";
import * as T from "./tex";
import { signArt } from "./draw";

const col = (key: string, c: string) => lam("p_" + key, () => ({ color: c }));
const tex = (key: string, map: () => THREE.Texture) => lam("p_" + key, () => ({ map: map() }));
const steel = (c: string) => twoTone(new THREE.MeshPhongMaterial({ color: c, specular: "#9a9a9a", shininess: 50 }), 0.15);
const unlit = (map: THREE.Texture | null, color: THREE.ColorRepresentation = "#ffffff", side: THREE.Side = THREE.FrontSide) => new THREE.MeshBasicMaterial({ map, color, fog: false, side });
const C = (r: number, g: number, b: number) => new THREE.Color(r, g, b);

class Kit {
  b = new Batch();
  box(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, tile = 0, bottom = false) { this.b.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile, bottom), m); }
  cyl(x: number, y0: number, y1: number, z: number, r0: number, r1: number, m: THREE.Material, seg = 24) {
    this.b.add(new THREE.CylinderGeometry(r1, r0, y1 - y0, seg), m, new THREE.Matrix4().makeTranslation(x, (y0 + y1) / 2, z));
  }
  ball(x: number, y: number, z: number, r: number, m: THREE.Material, sy = 1, detail = 2) {
    this.b.add(new THREE.IcosahedronGeometry(r, detail), m, new THREE.Matrix4().makeScale(1, sy, 1).setPosition(x, y, z));
  }
  floor(x0: number, x1: number, z0: number, z1: number, y: number, m: THREE.Material, u = 1, v = 1) { this.b.add(quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), u, v), m); }
  /** wall facing +z */
  wallZ(x0: number, x1: number, y0: number, y1: number, z: number, m: THREE.Material, u = 1, v = 1) { this.b.add(quad(V(x0, y0, z), V(x1, y0, z), V(x1, y1, z), V(x0, y1, z), u, v), m); }
  /** wall facing +x */
  wallX(z0: number, z1: number, y0: number, y1: number, x: number, m: THREE.Material, u = 1, v = 1) { this.b.add(quad(V(x, y0, z1), V(x, y0, z0), V(x, y1, z0), V(x, y1, z1), u, v), m); }
  /** wall facing -x */
  wallXn(z0: number, z1: number, y0: number, y1: number, x: number, m: THREE.Material, u = 1, v = 1) { this.b.add(quad(V(x, y0, z0), V(x, y0, z1), V(x, y1, z1), V(x, y1, z0), u, v), m); }
  tree(x: number, z: number, h: number, m: THREE.Material, y = 0) { this.box(x - 0.17, y, z - 0.17, x + 0.17, y + h * 0.5, z + 0.17, col("bark", "#8a5a3c")); this.ball(x, y + h * 0.72, z, h * 0.42, m, 1.12); }
  build(g: THREE.Group, cast = true) { this.b.build(g, cast); }
}
const plane = (w: number, h: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => {
  const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(x, y, z); me.rotation.y = ry; return me;
};
const lampDisc = (r: number, c: THREE.Color, x: number, y: number, z: number, ry = 0) => {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), unlit(null, c)); m.position.set(x, y, z); m.rotation.y = ry; return m;
};
const LEAF = () => col("leaf", "#6a9f62"), LEAF2 = () => col("leaf2", "#548a5c"), WHITE = () => col("white", "#f4f1ea"), DARK = () => col("dark", "#2a2c3a");
const BRASS = () => steel("#d9a93a");

/** facade material with its own repeat for a block of w x d x h metres (one image = 18 x 24 m) */
const rep4cache = new Map<string, THREE.Material>();
function rep4(base: THREE.MeshLambertMaterial, w: number, d: number, h: number) {
  const key = `${base.uuid}|${w}|${h}`;
  let m = rep4cache.get(key);
  if (!m) { m = twoTone(new THREE.MeshLambertMaterial({ map: rep(base.map!, Math.max(1, Math.round(((w + d) / 2 / 18) * 2) / 2), h / 24) })); rep4cache.set(key, m); }
  return m;
}

// ---------------- 1. the Japanese station ----------------
export const TB = -1.1;
export const TRAIN_NOSE = -4.0;
export const SIGNAL: [number, number, number] = [-0.4, 4.6, 44];   // lamp centre (green), just past the platform end
export const CLOCK: [number, number, number] = [-2.6, 2.75, 3.0];   // on a pole on the near platform, facing the driver (-z)
export function buildStation() {
  const g = new THREE.Group(), k = new Kit();
  const M = {
    platform: lam("stPlatform", () => ({ map: platformTex() })), tactile: lam("stTactile", () => ({ map: tactileTex() })), line: lam("stLine", () => ({ color: "#f6f2e6" })),
    concrete: lam("stConcrete", () => ({ map: concreteTex() })), ballast: lam("stBallast", () => ({ map: ballastTex() })), sleeper: lam("stSleeper", () => ({ color: "#5b4a40" })),
    ground: lam("stGround", () => ({ color: "#8fa66a" })), asphalt: lam("stAsphalt", () => ({ color: "#8d8791" })), wall: lam("stWall", () => ({ map: wallTex() })),
    roof: lam("stRoof", () => ({ color: "#4f7f8c" })), post: lam("stPost", () => ({ color: "#e9e3d2" })), bench: lam("stBench", () => ({ color: "#3f73b8" })),
    roofcap: lam("stRoofcap", () => ({ color: "#b9b2a8" })), vendR: lam("stVendR", () => ({ map: vendingTex("#d8362f") })), vendB: lam("stVendB", () => ({ map: vendingTex("#3f73b8") })),
    vendSide: lam("stVendSide", () => ({ color: "#c9c4bb" })),
    rail: twoTone(new THREE.MeshPhongMaterial({ color: "#8a8f9c", specular: "#c8c8c8", shininess: 60 }), 0.15),
    iron: twoTone(new THREE.MeshPhongMaterial({ color: "#4a5262", specular: "#8a8a8a", shininess: 50 }), 0.15),
  };
  const b = k.b, box = k.box.bind(k);
  // ground, ballast bed (runs on far past the platform end toward +z: the "empty track")
  b.add(quad(V(-500, TB - 0.02, 600), V(500, TB - 0.02, 600), V(500, TB - 0.02, -600), V(-500, TB - 0.02, -600), 1, 1), M.ground);
  b.add(quad(V(-0.2, TB, 300), V(7.2, TB, 300), V(7.2, TB, -260), V(-0.2, TB, -260), 3, 230), M.ballast);
  for (const [x0, x1, e] of [[-9, 0, 0], [7, 12.5, 7]] as const) {
    box(x0, TB, -120, x1, 0, 40, M.concrete, 3);
    b.add(quad(V(x0, 0.004, 40), V(x1, 0.004, 40), V(x1, 0.004, -120), V(x0, 0.004, -120), (x1 - x0) / 2.4, 160 / 2.4), M.platform);
    const s = e === 0 ? -1 : 1;
    const strip = (a: number, c: number, m: THREE.Material, u: number, v: number) => {
      const xa = e + s * a, xb = e + s * c, lo = Math.min(xa, xb), hi = Math.max(xa, xb);
      b.add(quad(V(lo, 0.009, 40), V(hi, 0.009, 40), V(hi, 0.009, -120), V(lo, 0.009, -120), u, v), m);
    };
    strip(0.08, 0.2, M.line, 1, 1); strip(0.55, 0.95, M.tactile, 1, 400);
  }
  for (const cx of [1.75, 5.25]) {
    for (const s of [-1, 1]) box(cx + s * 0.535 - 0.04, TB + 0.06, -260, cx + s * 0.535 + 0.04, TB + 0.2, 300, M.rail);
    for (let z = -110; z < 230; z += 0.65) box(cx - 1.1, TB, z, cx + 1.1, TB + 0.08, z + 0.24, M.sleeper);
  }
  // catenary masts on the far side, arms over both tracks, contact wires
  for (let z = 218.7; z > -200; z -= 25) {
    box(7.3, z > 40 ? TB : 0, z - 0.1, 7.5, 7.0, z + 0.1, M.iron);
    box(0.9, 6.3, z - 0.06, 7.5, 6.44, z + 0.06, M.iron);
    for (const cx of [1.75, 5.25]) box(cx - 0.035, 5.6, z - 0.035, cx + 0.035, 6.3, z + 0.035, M.iron);
  }
  for (const cx of [1.75, 5.25]) box(cx - 0.02, 5.56, -220, cx + 0.02, 5.6, 280, M.iron);
  // the signal for the near track, past the platform end: post between the tracks, head facing the train (-z)
  const SX = SIGNAL[0];
  box(SX - 0.08, TB, SIGNAL[2] + 0.05, SX + 0.08, SIGNAL[1] - 0.45, SIGNAL[2] + 0.21, M.iron);
  box(SX - 0.32, SIGNAL[1] - 0.95, SIGNAL[2] + 0.02, SX + 0.32, SIGNAL[1] + 0.42, SIGNAL[2] + 0.2, M.iron);
  box(SX - 0.38, SIGNAL[1] + 0.36, SIGNAL[2] - 0.12, SX + 0.38, SIGNAL[1] + 0.44, SIGNAL[2] + 0.2, M.iron);
  // far platform: wall, canopy, benches, vending machines
  box(12.3, 0, -120, 12.5, 2.7, 40, M.wall, 4);
  box(7.6, 3.25, -90, 12.9, 3.45, 18, M.roof); box(7.5, 3.1, -90, 7.7, 3.25, 18, M.post);
  for (let z = 14; z > -90; z -= 8) box(10.5, 0, z - 0.11, 10.72, 3.25, z + 0.11, M.post);
  for (const z of [3, -13, -29]) { box(11.2, 0.38, z - 1.1, 11.75, 0.5, z + 1.1, M.bench); box(11.68, 0.5, z - 1.1, 11.78, 0.95, z + 1.1, M.bench); for (const dz of [-0.9, 0.9]) box(11.3, 0, z + dz - 0.04, 11.38, 0.38, z + dz + 0.04, M.iron); }
  const vend = (x: number, z: number, m: THREE.Material) => {
    box(x, 0, z - 0.55, x + 0.75, 1.85, z + 0.55, M.vendSide);
    b.add(quad(V(x - 0.005, 0.04, z - 0.5), V(x - 0.005, 0.04, z + 0.5), V(x - 0.005, 1.8, z + 0.5), V(x - 0.005, 1.8, z - 0.5), 1, 1), m);
  };
  vend(11.5, -6, M.vendR); vend(11.5, -7.3, M.vendB); vend(11.5, -21, M.vendR);
  // near platform: canopy from z -9 back, posts; a canopy over the front end too, with a hanging clock-free beam
  box(-8.6, 3.25, -90, -0.7, 3.45, -9, M.roof);
  for (let z = -10; z > -90; z -= 8) box(-2.6, 0, z - 0.11, -2.38, 3.25, z + 0.11, M.post);
  box(-9, 0, -120, -8.8, 1.1, 40, M.post);                                                    // fence along the back
  // city blocks on both sides and ahead, a green belt of round trees
  const towers: [number, number, number, number, number, number][] = [
    [20, -12, 8, 8, 5, 2], [20, -22, 8, 7, 6.5, 0], [20, -31, 8, 8, 4.6, 1], [20, -41, 8, 8, 6.8, 2], [20, -51, 8, 9, 5.4, 0], [20, -62, 8, 9, 7, 1],
    [20, 2, 8, 8, 6, 0], [20, 12, 8, 8, 4.8, 1], [20, 24, 8, 9, 6.2, 2],
    [26, -86, 14, 14, 30, 1], [42, -100, 14, 16, 24, 0], [64, -74, 16, 18, 34, 2], [58, -42, 16, 16, 27, 1], [30, -128, 18, 16, 36, 0],
    [-22, -40, 16, 16, 18, 1], [-30, -74, 18, 18, 30, 0], [-20, -110, 16, 16, 22, 2], [-24, 2, 14, 14, 16, 2], [-26, 30, 14, 14, 12, 0],
    [-34, 110, 18, 16, 28, 1], [36, 120, 16, 18, 34, 2], [-30, 170, 16, 16, 22, 0], [30, 190, 18, 18, 26, 1], [-6, 330, 24, 20, 40, 0], [24, 300, 18, 18, 30, 2],
  ];
  const pal = [
    lam("stTw0", () => ({ map: towerTex("0", "#e3d6bd", "#5f7fae", "#ffe9a8") })),
    lam("stTw1", () => ({ map: towerTex("1", "#b9c6d6", "#4f6d99", "#ffe9a8") })),
    lam("stTw2", () => ({ map: towerTex("2", "#d7a98c", "#6a86ad", "#fff0c0") })),
  ];
  for (const [x, z, w, d, h, p] of towers) {
    b.add(boxGeo(V(x - w / 2, TB, z - d / 2), V(x + w / 2, h, z + d / 2), 0), rep4(pal[p] as THREE.MeshLambertMaterial, w, d, h));
    box(x - w / 2 - 0.3, h, z - d / 2 - 0.3, x + w / 2 + 0.3, h + 0.7, z + d / 2 + 0.3, M.roofcap);
    box(x - 2, h + 0.7, z - 1.5, x + 1, h + 2.6, z + 1.5, M.roofcap);
  }
  for (let i = 0; i < 9; i++) k.tree(14.2 + (i % 2) * 0.9, 9 - i * 13, 3.6 + (i % 3) * 0.5, i % 2 ? LEAF() : LEAF2(), TB);
  for (let i = 0; i < 8; i++) k.tree(-11 - (i % 2) * 2, -14 - i * 12, 5.5 + (i % 3), i % 2 ? LEAF2() : LEAF(), TB);
  for (let i = 0; i < 16; i++) k.tree(i % 2 ? 11 + (i % 3) : -6.5 - (i % 3) * 1.4, 46 + i * 10, 4.2 + (i % 4) * 0.7, i % 3 ? LEAF() : LEAF2(), TB);
  box(13.2, TB, -160, 18.5, TB + 0.25, 260, M.asphalt);
  k.build(g);
  // unlit clock and signal lamps
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), new THREE.MeshBasicMaterial({ map: clockTex() }));
  const clockG = new THREE.Group(); g.add(clockG);
  clock.position.set(...CLOCK); clock.rotation.y = Math.PI; clockG.add(clock);
  const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.14, 40), M.iron);
  cb.rotation.set(Math.PI / 2, Math.PI, 0, "YXZ"); cb.position.set(CLOCK[0], CLOCK[1], CLOCK[2] + 0.075); cb.castShadow = true; clockG.add(cb);
  const pole = new THREE.Mesh(new THREE.BoxGeometry(0.09, CLOCK[1] - 0.4, 0.09), M.iron); pole.position.set(CLOCK[0], (CLOCK[1] - 0.4) / 2, CLOCK[2] + 0.1); pole.castShadow = true; clockG.add(pole);
  const green = lampDisc(0.17, C(0.25, 3.4, 1.3), SIGNAL[0], SIGNAL[1], SIGNAL[2] - 0.005, Math.PI);
  g.add(green, lampDisc(0.17, C(0.16, 0.05, 0.05), SIGNAL[0], SIGNAL[1] - 0.52, SIGNAL[2] - 0.005, Math.PI));
  // the train (3 cars), nose at local z = 0 facing +z, parked at TRAIN_NOSE
  const train = new THREE.Group(), tk = new Kit(), X0 = 0.28, X1 = 3.22, Y0 = -0.1, Y1 = 2.75;
  const side = lam("stTrainSide", () => ({ map: trainSideTex() })), front = lam("stTrainFront", () => ({ map: trainFrontTex() }));
  const under = lam("stUnder", () => ({ color: "#3a3a46" })), troof = lam("stTrainRoof", () => ({ color: "#c9c4bb" }));
  for (let c = 0; c < 3; c++) {
    const z1 = -c * 20.5, z0 = z1 - 20;
    tk.b.add(quad(V(X0, Y0, z0), V(X0, Y0, z1), V(X0, Y1, z1), V(X0, Y1, z0), 1, 1), side);
    tk.b.add(quad(V(X1, Y0, z1), V(X1, Y0, z0), V(X1, Y1, z0), V(X1, Y1, z1), 1, 1), side);
    tk.b.add(quad(V(X0, Y0, z1), V(X1, Y0, z1), V(X1, Y1, z1), V(X0, Y1, z1), 1, 1), c ? under : front);
    tk.b.add(quad(V(X1, Y0, z0), V(X0, Y0, z0), V(X0, Y1, z0), V(X1, Y1, z0), 1, 1), under);
    tk.box(X0 + 0.16, Y1, z0 + 0.1, X1 - 0.16, Y1 + 0.2, z1 - 0.1, troof);
    tk.box(X0 + 0.5, Y1 + 0.2, z0 + 3, X1 - 0.5, Y1 + 0.48, z0 + 7.5, troof);
    tk.box(X0 + 0.5, Y1 + 0.2, z1 - 8, X1 - 0.5, Y1 + 0.48, z1 - 4, troof);
    tk.box(X0 + 0.2, TB + 0.25, z0 + 0.3, X1 - 0.2, Y0, z1 - 0.3, under, 0, true);
  }
  tk.box(1.2, Y1 + 0.2, -11.2, 2.3, Y1 + 0.3, -9.8, M.iron);
  const bar = (a: THREE.Vector3, c: THREE.Vector3) => {
    const geo = new THREE.BoxGeometry(0.06, a.distanceTo(c), 0.06);
    geo.applyMatrix4(new THREE.Matrix4().compose(a.clone().add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), c.clone().sub(a).normalize()), V(1, 1, 1)));
    tk.b.add(geo, M.iron);
  };
  bar(V(1.75, Y1 + 0.3, -9.9), V(1.75, 4.0, -11.3)); bar(V(1.75, 4.0, -11.3), V(1.75, 4.84, -10.2));
  tk.box(1.1, 4.8, -10.26, 2.4, 4.86, -10.14, M.iron);
  tk.build(train);
  for (const x of [X0 + 2.94 * (66 / 512), X0 + 2.94 * (446 / 512)]) train.add(lampDisc(0.15, C(4.2, 3.6, 2.2), x, Y1 - 2.85 * (363 / 512), 0.012));
  train.position.z = TRAIN_NOSE; g.add(train);
  return { g, train, green, clock: clockG };
}

// ---------------- 2. the street at dusk ----------------
export const DOOR: [number, number, number] = [0, 0.2, 0];           // door centre bottom (on the porch step)
export const LOCK: [number, number, number] = [0.33, 1.36, 0.07];    // the deadbolt
export const CAR_DOOR: [number, number, number] = [4.5, 0, 3.4];     // where you stand to get in
export function buildStreet() {
  const g = new THREE.Group(), k = new Kit();
  k.floor(-300, 300, -300, 300, -0.02, lam("p_stGrass", () => ({ map: grassHD(), color: "#8fa07c" })), 100, 100);
  k.floor(-200, 200, 6.6, 13, 0.0, tex("stRoad", () => rep(T.asphaltTex(), 1, 1)), 80, 2);
  for (let x = -190; x < 190; x += 7) k.floor(x, x + 3, 9.7, 9.9, 0.006, col("stDash", "#f4f1ea"));
  k.box(-200, 0, 5.0, 200, 0.12, 6.6, tex("stWalk", () => concreteTex()), 1); k.box(-200, 0, 6.48, 200, 0.16, 6.62, col("stCurb", "#c9c4bb"));
  // the hero's house: siding front at z 0, gable roof, door + frame, two lit windows, porch, porch light
  const siding = tex("stSiding", () => T.sidingTex("#e9d6a8"));
  k.box(-5.2, 0, -8, 4.2, 3.3, 0, siding, 2.4);
  k.box(-5.5, 3.3, -8.4, 4.5, 3.42, 0.45, WHITE());
  const roof = new THREE.CylinderGeometry(5.7, 5.7, 10.4, 3, 1); roof.rotateZ(Math.PI / 2); roof.rotateX(Math.PI / 6 + Math.PI);
  k.b.add(roof, col("stRoof", "#7a4a5a"), new THREE.Matrix4().makeScale(1, 0.42, 1).setPosition(-0.5, 3.42 + 5.7 * 0.42 * 0.5, -3.95));
  k.wallZ(DOOR[0] - 0.5, DOOR[0] + 0.5, 0.2, 2.3, 0.015, tex("stDoor", () => T.doorTex("#2f6f8f")));
  for (const [x0, y0, x1, y1] of [[-0.64, 0.2, -0.5, 2.44], [0.5, 0.2, 0.64, 2.44], [-0.64, 2.3, 0.64, 2.44]]) k.box(x0, y0, 0, x1, y1, 0.08, WHITE());
  for (const x of [-3.0, 2.2]) {
    k.box(x - 0.95, 0.88, 0, x + 0.95, 0.98, 0.16, WHITE()); k.box(x - 0.88, 0.98, 0, x + 0.88, 2.42, 0.05, WHITE());
    k.box(x - 1.18, 0.98, 0, x - 0.9, 2.42, 0.07, col("stShutter", "#3f6f63")); k.box(x + 0.9, 0.98, 0, x + 1.18, 2.42, 0.07, col("stShutter", "#3f6f63"));
  }
  k.box(-1.5, 0, 0, 1.5, 0.2, 1.4, tex("stPorch", () => concreteTex()), 1);
  k.box(0.85, 2.05, 0, 1.05, 2.4, 0.14, DARK());
  // knob and deadbolt (round brass plate facing the street, dark key slot)
  k.ball(0.33, 1.05, 0.07, 0.05, BRASS(), 1, 2);
  const rose = new THREE.CylinderGeometry(0.045, 0.05, 0.02, 24); rose.rotateX(Math.PI / 2); k.b.add(rose, BRASS(), new THREE.Matrix4().makeTranslation(0.33, 1.05, 0.025));
  const bolt = new THREE.CylinderGeometry(0.055, 0.062, 0.045, 28); bolt.rotateX(Math.PI / 2); k.b.add(bolt, BRASS(), new THREE.Matrix4().makeTranslation(LOCK[0], LOCK[1], 0.035));
  k.box(LOCK[0] - 0.005, LOCK[1] - 0.022, 0.057, LOCK[0] + 0.005, LOCK[1] + 0.022, 0.06, DARK());
  // path, driveway, hedge, mailbox, trees, streetlamp
  k.floor(-0.6, 0.6, 1.4, 5.0, 0.01, tex("stPath", () => concreteTex()), 1, 3);
  k.floor(3.6, 7.6, 0, 5.0, 0.012, tex("stDrive", () => concreteTex()), 2, 3);
  k.box(-5.2, 0, 0.4, -1.4, 0.7, 1.0, LEAF2()); k.box(-7.5, 0, 4.2, -1.0, 0.55, 4.7, LEAF());
  k.box(-0.99, 0, 4.96, -0.91, 1.0, 5.04, DARK()); k.box(-1.11, 1.0, 4.84, -0.79, 1.25, 5.16, col("stMail", "#3f73b8"));
  k.tree(-7.5, -1.5, 5.6, LEAF()); k.tree(9.5, -2, 6.2, LEAF2()); k.tree(-13, 3.5, 5.0, LEAF2()); k.tree(14, 3.8, 5.4, LEAF());
  k.box(-2.06, 0, 5.3, -1.94, 4.6, 5.42, DARK()); k.box(-2.06, 4.5, 5.3, -1.1, 4.6, 5.42, DARK()); k.box(-1.3, 4.25, 5.22, -0.9, 4.5, 5.5, DARK());
  // neighbours on both sides and across the street
  const nb: [number, number, number, number, string, string][] = [[-15, -2, 8, 3.4, "#c7d6e6", "#5d6f8a"], [12, -3, 7, 3.6, "#e6b8a2", "#6a4a5a"], [-8, 22, 8, 3.4, "#d8e6c7", "#5d6a5a"], [4, 22, 8, 3.8, "#efe0b6", "#7a4a5a"], [16, 22, 8, 3.2, "#c7d6e6", "#4a5a7a"]];
  nb.forEach(([x, z, w, h, wall, rf], i) => {
    const front = z > 10 ? z - 4 : z;
    k.box(x - w / 2, 0, front - 7, x + w / 2, h, front, tex("stNb" + i, () => T.sidingTex(wall)), 2.4);
    const r2 = new THREE.CylinderGeometry(w * 0.56, w * 0.56, 7.6, 3, 1); r2.rotateZ(Math.PI / 2); r2.rotateX(Math.PI / 6 + Math.PI);
    k.b.add(r2, col("stNbRoof" + i, rf), new THREE.Matrix4().makeScale(1, 0.42, 1).setPosition(x, h + w * 0.56 * 0.42 * 0.5, front - 3.5));
  });
  k.build(g);
  // the car, nose to the street
  const car = new THREE.Group(), ck = new Kit(), red = steel("#d9453c"), glassM = steel("#2b3a55"), tyre = col("stTyre", "#22222a");
  ck.box(-0.9, 0.32, -2.2, 0.9, 1.0, 2.2, red); ck.box(-0.8, 1.0, -1.25, 0.8, 1.6, 0.85, red);
  ck.box(-0.81, 1.08, -1.15, 0.81, 1.52, 0.75, glassM); ck.box(-0.72, 1.06, 0.84, 0.72, 1.52, 0.92, glassM); ck.box(-0.72, 1.06, -1.33, 0.72, 1.52, -1.24, glassM);
  ck.box(-0.92, 0.3, 2.12, 0.92, 0.5, 2.3, DARK()); ck.box(-0.92, 0.3, -2.3, 0.92, 0.5, -2.12, DARK());
  for (const [x, z] of [[-0.86, -1.4], [0.86, -1.4], [-0.86, 1.4], [0.86, 1.4]]) { const w = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 24); w.rotateZ(Math.PI / 2); ck.b.add(w, tyre, new THREE.Matrix4().makeTranslation(x, 0.36, z)); }
  ck.build(car);
  for (const x of [-0.6, 0.6]) car.add(lampDisc(0.13, C(2.2, 2.0, 1.5), x, 0.78, 2.205));
  car.position.set(5.7, 0, 2.6); g.add(car);
  // lamps (HDR warm, they bloom at dusk) and the two lit windows
  g.add(lampDisc(0.09, C(3.2, 2.4, 1.2), 0.95, 2.2, 0.145), lampDisc(0.16, C(3.0, 2.4, 1.3), -1.1, 4.24, 5.36));
  const lamp2 = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), unlit(null, C(3.0, 2.4, 1.3))); lamp2.rotation.x = Math.PI / 2; lamp2.position.set(-1.1, 4.24, 5.36); g.add(lamp2);
  for (const x of [-3.0, 2.2]) g.add(plane(1.74, 1.42, unlit(T.houseWinTex(), C(1.25, 1.2, 1.1)), x, 1.7, 0.052));
  // the key in the deadbolt (hidden unless a shot shows it); rotation.z turns it
  const key = new THREE.Group(), km = steel("#e0b040");
  key.position.set(LOCK[0], LOCK[1], 0.058);
  const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.022, 0.07), km); shaft.position.z = 0.035;
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 10, 24), km); bow.rotation.y = Math.PI / 2; bow.position.z = 0.1;
  const fob = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.05, 0.035), steel("#e2453c")); fob.position.set(0, -0.055, 0.115);
  for (const m of [shaft, bow, fob]) { m.castShadow = true; key.add(m); }
  key.visible = false; g.add(key);
  return { g, car, key };
}

// ---------------- 3. the test room ----------------
export const STACK: [number, number, number] = [1.75, 0, -0.9];
export const CUBE = 0.3, NCUBES = 13;
export function buildTest() {
  const g = new THREE.Group(), k = new Kit();
  k.floor(-200, 200, -200, 200, -0.03, col("tsGround", "#b9c9b0"));
  k.floor(-6, 6, -4, 7, 0, tex("tsFloor", () => tileTex("#efe9dc", "#dfe4e8", "ts")), 6, 5.5);
  const wall = tex("tsWall", () => T.labWallTex());
  k.wallZ(-6, 6, 0, 7.5, -4, wall, 2, 1.6); k.wallX(-4, 7, 0, 7.5, -6, wall, 2, 1.6); k.wallXn(-4, 7, 0, 7.5, 6, wall, 2, 1.6);
  k.box(-6, 0, -4, 6, 0.16, -3.92, WHITE()); k.box(-6, 1.0, -4, 6, 1.06, -3.94, col("tsRail", "#8fb8a6"));
  // desk + angled button panel, stool, wall clock-free shelf with binders, a pot plant, a ceiling-free lamp arm
  k.box(-2.4, 0, -1.25, 0.6, 0.76, -0.35, col("tsDesk", "#e9dcc6")); k.box(-2.55, 0.76, -1.35, 0.75, 0.84, -0.25, col("tsTop", "#b07a4c"));
  const pan = new THREE.BoxGeometry(2.2, 0.06, 0.62); pan.rotateX(0.5);
  k.b.add(pan, lam("p_tsPanel", () => ({ map: T.panelTex() })), new THREE.Matrix4().makeTranslation(-0.9, 1.0, -0.72));
  k.box(-2.0, 0.84, -1.2, -1.95, 1.2, -1.15, DARK());
  k.box(-5.9, 2.2, -3.6, -4.2, 2.26, -1.4, col("tsShelf", "#8a5a3c"));
  ["#e2453c", "#3f73b8", "#f2bd2a", "#3f9c62", "#7b5ac9"].forEach((c, i) => k.box(-5.85, 2.26, -3.4 + i * 0.36, -5.4, 2.26 + 0.42 + 0.05 * (i % 2), -3.16 + i * 0.36, col("tsBinder" + i, c)));
  k.cyl(4.8, 0, 0.55, -3.0, 0.22, 0.3, col("tsPot", "#c9653f")); k.ball(4.8, 1.2, -3.0, 0.66, LEAF(), 1.25);
  k.box(-4.2, 0, -3.9, -3.0, 2.0, -3.3, col("tsCab", "#c9d0da")); for (const y of [0.66, 1.33]) k.box(-4.2, y, -3.31, -3.0, y + 0.03, -3.29, DARK());
  k.box(STACK[0] - 0.42, 0, STACK[2] - 0.42, STACK[0] + 0.42, 0.06, STACK[2] + 0.42, DARK());
  k.build(g);
  // the stack of mistake blocks: separate meshes so they can pop away one by one
  const cm = lam("p_tsCube", () => ({ map: T.mistakeTex() }));
  const cubes: THREE.Mesh[] = [];
  for (let i = 0; i < NCUBES; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(CUBE * 0.96, CUBE * 0.96, CUBE * 0.96), cm);
    m.castShadow = true; m.receiveShadow = true; g.add(m); cubes.push(m);
  }
  return { g, cubes };
}

// ---------------- 4. the New York subway ----------------
export const WINDOW: [number, number, number] = [0.15, 1.48, 0];   // conductor's window centre (train stopped)
export const BOARD: [number, number, number] = [-1.15, 2.45, 0.0];  // zebra board centre
export function buildSubway() {
  const g = new THREE.Group(), k = new Kit(), STB = -1.1;
  const tile = tex("sbTile", () => T.subwayTileTex()), band = tex("sbBand", () => T.bandTex()), iron = steel("#2f3d38");
  // platform
  k.box(-7, STB, -70, 0, 0, 40, tex("sbConc", () => concreteTex()), 3);
  k.floor(-7, -0.62, -70, 40, 0.004, tex("sbFloor", () => T.subFloorTex()), 3, 50);
  k.floor(-0.62, -0.02, -70, 40, 0.008, tex("sbEdge", () => T.edgeTex()), 1, 180);
  k.box(-0.03, -0.05, -70, 0.03, 0.006, 40, WHITE());
  // back wall: tiles, mosaic band; far wall beyond the tracks, darker
  k.wallX(-70, 40, 0, 4.0, -7, tile, 90, 3.3);
  k.box(-6.99, 2.05, -70, -6.94, 2.35, 40, band, 0);
  k.wallXn(-70, 40, STB, 4.0, 7.2, lam("p_sbTileDark", () => ({ map: T.subwayTileTex(), color: "#8c958f" })), 90, 4.2);
  k.box(7.14, 2.05, -70, 7.19, 2.35, 40, band, 0);
  // track bed, rails, ties, third rail
  k.floor(0, 7.2, -80, 50, STB, col("sbBed", "#4a4640"));
  for (const s of [-1, 1]) k.box(1.7 + s * 0.72 - 0.04, STB + 0.06, -80, 1.7 + s * 0.72 + 0.04, STB + 0.2, 50, steel("#8a8f9c"));
  for (let z = -80; z < 50; z += 0.7) k.box(0.6, STB, z, 2.8, STB + 0.08, z + 0.22, col("sbTie", "#3b2f2a"));
  k.box(3.2, STB, -80, 3.35, STB + 0.3, 50, steel("#6a6f78"));
  // columns (I-beams) along the platform and between the tracks
  for (let z = 36; z > -70; z -= 5) {
    for (const x of [-2.4, 5.2]) { k.box(x - 0.16, x > 0 ? STB : 0, z - 0.04, x + 0.16, 3.9, z + 0.04, iron); k.box(x - 0.03, x > 0 ? STB : 0, z - 0.14, x + 0.03, 3.9, z + 0.14, iron); }
    k.box(-2.44, 0, z - 0.18, -2.36, 0.9, z + 0.18, col("sbColBase", "#f4f1ea"));
  }
  k.build(g);
  // ceiling (does not cast: the sun is the fluorescent key), beams, strip lights
  const ck = new Kit();
  ck.floor(-7, 7.2, -70, 40, 3.95, col("sbCeil", "#5a6062"));
  for (let z = 36; z > -70; z -= 5) ck.box(-7, 3.75, z - 0.12, 7.2, 3.95, z + 0.12, iron);
  ck.build(g, false);
  for (let z = 34; z > -70; z -= 3.4) for (const x of [-4.6, -1.3]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 1.5), unlit(null, C(1.9, 2.15, 2.05))); l.position.set(x, 3.72, z); g.add(l); }
  // the zebra board on a short hanger from the ceiling beam, double-sided; the prank sign above it (hidden)
  const board = new THREE.Group(); board.position.set(...BOARD);
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.48), new THREE.MeshBasicMaterial({ map: T.zebraTex(), side: THREE.DoubleSide, color: C(1.05, 1.05, 1.05) }));
  board.add(bm);
  for (const dx of [-0.36, 0.36]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.3, 0.03), iron); r.position.set(dx, 0.88, 0); board.add(r); }
  g.add(board);
  const signT = ctex("pSign", 640, 400, (cg) => signArt(new Pen(cg)));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.72), new THREE.MeshBasicMaterial({ map: signT, side: THREE.DoubleSide, transparent: true, color: C(1.05, 1.05, 1.05) }));
  sign.position.set(0, 0.66, 0.02); board.add(sign);
  // the train: two stainless cars, platform side at x = 0.15; window of car 0 at local z 0
  const train = new THREE.Group(), tk = new Kit(), X0 = 0.15, X1 = 3.25, Y0 = -0.55, Y1 = 2.55;
  const sideM = lam("p_sbCar", () => ({ map: T.subwayCarTex() })), endM = steel("#b5bdc6"), roofM = steel("#9aa2ab"), underM = col("sbUnder", "#2a2a30");
  for (let c = 0; c < 2; c++) {
    const z0 = -10 - c * 20.6, z1 = z0 + 20;
    tk.b.add(quad(V(X0, Y0, z0), V(X0, Y0, z1), V(X0, Y1, z1), V(X0, Y1, z0), 1, 1), sideM);
    tk.b.add(quad(V(X1, Y0, z1), V(X1, Y0, z0), V(X1, Y1, z0), V(X1, Y1, z1), 1, 1), sideM);
    tk.box(X0, Y0, z1 - 0.05, X1, Y1, z1, endM); tk.box(X0, Y0, z0, X1, Y1, z0 + 0.05, endM);
    tk.box(X0 + 0.05, Y1, z0 + 0.05, X1 - 0.05, Y1 + 0.22, z1 - 0.05, roofM);
    tk.box(X0 + 0.25, STB + 0.25, z0 + 0.4, X1 - 0.25, Y0, z1 - 0.4, underM, 0, true);
  }
  tk.build(train);
  for (const x of [0.7, 2.7]) train.add(lampDisc(0.12, C(3.4, 3.0, 2.2), x, 0.2, 10.002));
  g.add(train);
  return { g, train, board, sign };
}

export type Sets = { station: ReturnType<typeof buildStation>; street: ReturnType<typeof buildStreet>; test: ReturnType<typeof buildTest>; subway: ReturnType<typeof buildSubway> };
export const buildSets = (): Sets => ({ station: buildStation(), street: buildStreet(), test: buildTest(), subway: buildSubway() });
void plane;
