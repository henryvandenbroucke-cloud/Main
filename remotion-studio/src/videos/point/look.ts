// Light presets for the pointing short. "day" is the skill's day preset unchanged; the others reuse its structure
// (two-tone lit / shade colours, character tint, sky stops, fog): a warm evening street, a lit test room and
// New York's fluorescent subway.
import { LIGHTS, LOOK, LightPreset, WorldLook } from "../pointing/lights";

export type LightName = "day" | "dusk" | "room" | "subway";
export type Preset = { L: LightPreset; K: WorldLook; clouds: boolean; az: number; el: number; gain: number; stars: boolean };
const D = LIGHTS.day, KD = LOOK.day;
const sky = (c: string[], e = [0, 3, 8, 16, 40]): WorldLook => ({ ...KD, sky: { c, e } });

export const PRE: Record<LightName, Preset> = {
  day: { L: D, K: KD, clouds: true, az: 112, el: 46, gain: 1.03, stars: false },
  // low warm sun from the side, violet shade, peach-to-indigo sky: "walking to the car after dinner"
  dusk: {
    L: { ...D, lit: [1.62, 1.18, 0.86], shade: [0.3, 0.27, 0.48], lift: [0.04, 0.03, 0.09], charTint: [1.0, 0.9, 0.84], charShade: 0.86, sideTint: [0.92, 0.86, 1.0],
      fog: "#d99a8a", fogNear: 40, fogFar: 380 },
    K: { ...sky(["#f6b98a", "#e89a86", "#b783a6", "#6f6aa8", "#3e4a8a"], [0, 4, 10, 20, 46]), sat: 1.04 }, clouds: true, az: 70, el: 14, gain: 1.0, stars: false,
  },
  room: {
    L: { ...D, lit: [1.52, 1.42, 1.26], shade: [0.46, 0.43, 0.54], lift: [0.05, 0.05, 0.09], charShade: 0.9 },
    K: KD, clouds: true, az: 150, el: 40, gain: 1.03, stars: false,
  },
  // cool-white tubes overhead, green-grey shade, dark tunnel fog
  subway: {
    L: { ...D, lit: [1.36, 1.42, 1.3], shade: [0.3, 0.34, 0.36], lift: [0.04, 0.05, 0.05], charTint: [0.97, 1.0, 0.97], charShade: 0.88, sideTint: [0.9, 0.97, 0.95],
      fog: "#1d2422", fogNear: 14, fogFar: 70 },
    K: sky(["#1d2422", "#1b2220", "#181e1d", "#151a19", "#111514"]), clouds: false, az: 150, el: 70, gain: 1.0, stars: false,
  },
};
