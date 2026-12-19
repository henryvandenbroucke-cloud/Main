// Painted textures for the pointing short's new sets (Canvas2D through the skill's ctex cache). No text anywhere.
import { ctex, jit } from "../pointing/paint";

const INKL = "rgba(40,30,44,0.7)";
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r);
  g.quadraticCurveTo(x, y, x + r, y); g.closePath();
};

/** white subway wall tiles in a running bond: 8 x 16 tiles per 512 x 512 image (image = 1.2 x 1.2 m) */
export const subwayTileTex = () => ctex("pSubTile", 512, 512, (g, r) => {
  g.fillStyle = "#c9cfc6"; g.fillRect(0, 0, 512, 512);
  for (let j = 0; j < 16; j++) for (let i = -1; i < 9; i++) {
    const x = i * 64 + (j % 2 ? 32 : 0), y = j * 32;
    rr(g, x + 2, y + 2, 60, 28, 5); g.fillStyle = jit(r, "#f3f1e8", 0.025, 2, 0.05); g.fill();
    g.fillStyle = "rgba(255,255,255,0.55)"; g.fillRect(x + 8, y + 6, 30, 4);
  }
});

/** the coloured mosaic band along the wall: maroon with a cream key pattern, 1024 x 128 (= 2.4 x 0.3 m) */
export const bandTex = (base = "#8c2f3a") => ctex("pBand" + base, 1024, 128, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 1024, 128);
  g.fillStyle = "#efe3c4"; g.fillRect(0, 0, 1024, 12); g.fillRect(0, 116, 1024, 12);
  for (let x = 0; x < 1024; x += 64) {
    g.fillStyle = jit(r, "#efe3c4", 0.03); g.fillRect(x + 10, 30, 14, 68); g.fillRect(x + 10, 30, 44, 14); g.fillRect(x + 40, 30, 14, 40);
    g.fillStyle = jit(r, "#d9b25a", 0.04); g.fillRect(x + 28, 78, 10, 10);
  }
});

/** the zebra board: thick black and white vertical stripes with a black rim, 512 x 256 */
export const zebraTex = () => ctex("pZebra", 512, 256, (g) => {
  g.fillStyle = "#1b1a20"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 5; i++) { g.fillStyle = "#f6f4ee"; g.fillRect(28 + i * 98, 22, 50, 212); }
});

/** stainless subway car side, one 20 m car per image (2048 x 320 = 20 x 3.1 m): ribbed panels, 4 door pairs,
 *  windows, a purple belt, the conductor's window (dark opening) in the middle */
export const subwayCarTex = () => ctex("pSubCar", 2048, 320, (g, r) => {
  const steel = g.createLinearGradient(0, 0, 0, 320);
  steel.addColorStop(0, "#e9edf1"); steel.addColorStop(0.5, "#c7ced6"); steel.addColorStop(1, "#aeb6c0");
  g.fillStyle = steel; g.fillRect(0, 0, 2048, 320);
  g.strokeStyle = "rgba(90,100,115,0.25)"; g.lineWidth = 3;
  for (let y = 210; y < 310; y += 12) { g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); }
  g.fillStyle = "#7b4fae"; g.fillRect(0, 188, 2048, 16);
  const glass = (x: number, y: number, w: number, h: number) => { rr(g, x, y, w, h, 10); g.fillStyle = "#2b3446"; g.fill(); g.fillStyle = "rgba(170,210,240,0.35)"; g.fillRect(x + 8, y + 8, w * 0.3, h - 16); };
  for (const x of [150, 650, 1150, 1650]) {
    for (const dx of [0, 110]) { g.fillStyle = jit(r, "#d6dce3", 0.02); g.fillRect(x + dx, 40, 104, 272); glass(x + dx + 18, 64, 68, 104); }
    g.strokeStyle = INKL; g.lineWidth = 6; g.strokeRect(x, 40, 214, 272);
  }
  for (const x of [400, 900, 1400, 1900]) glass(x - 70, 60, 140, 100);
  for (const x of [40]) glass(x, 60, 80, 100);
  rr(g, 980, 54, 88, 112, 10); g.fillStyle = "#151821"; g.fill();             // the conductor's open window
  g.strokeStyle = INKL; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 30); g.lineTo(2048, 30); g.stroke();
});

/** clapboard siding for the house front, 512 x 512 (= 2.4 x 2.4 m) */
export const sidingTex = (base: string) => ctex("pSiding" + base, 512, 512, (g, r) => {
  for (let j = 0; j < 16; j++) {
    g.fillStyle = jit(r, base, 0.025, 2, 0.05); g.fillRect(0, j * 32, 512, 32);
    g.fillStyle = "rgba(40,30,60,0.22)"; g.fillRect(0, j * 32 + 26, 512, 6);
    g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(0, j * 32, 512, 3);
  }
});

/** front door with four raised panels, 256 x 512 (= 1.0 x 2.1 m); the knob and deadbolt are 3D */
export const doorTex = (base = "#2f6f8f") => ctex("pDoor" + base, 256, 512, (g, r) => {
  g.fillStyle = jit(r, base, 0.02); g.fillRect(0, 0, 256, 512);
  for (const [x, y, w, h] of [[30, 34, 86, 170], [140, 34, 86, 170], [30, 250, 86, 220], [140, 250, 86, 220]]) {
    rr(g, x, y, w, h, 6); g.fillStyle = "rgba(255,255,255,0.12)"; g.fill(); g.lineWidth = 6; g.strokeStyle = "rgba(20,20,40,0.35)"; g.stroke();
  }
  g.lineWidth = 10; g.strokeStyle = "rgba(20,20,40,0.5)"; g.strokeRect(0, 0, 256, 512);
});

/** house window with frame and a warm lit room behind (dusk), 256 x 256 */
export const houseWinTex = () => ctex("pHouseWin", 256, 256, (g) => {
  g.fillStyle = "#fbf8f0"; g.fillRect(0, 0, 256, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#ffd98a"); gr.addColorStop(1, "#f2a95a");
  g.fillStyle = gr; g.fillRect(20, 20, 216, 216);
  g.fillStyle = "#c86f4a"; g.fillRect(20, 20, 40, 216); g.fillRect(196, 20, 40, 216);               // curtains
  g.fillStyle = "#fbf8f0"; g.fillRect(122, 20, 12, 216); g.fillRect(20, 122, 216, 12);
});

/** the test room's wall: pale green with a darker dado, 512 x 512 */
export const labWallTex = () => ctex("pLabWall", 512, 512, (g, r) => {
  g.fillStyle = "#d7e8dc"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.05 + 0.05 * r()})`; g.fillRect(r() * 512, r() * 512, 60 + r() * 80, 2); }
});

/** a "mistake" block face: red with a cream cross, 128 x 128 */
export const mistakeTex = () => ctex("pMistake", 128, 128, (g) => {
  g.fillStyle = "#e2453c"; g.fillRect(0, 0, 128, 128);
  g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, 0, 128, 14); g.fillStyle = "rgba(60,10,20,0.25)"; g.fillRect(0, 114, 128, 14);
  g.strokeStyle = "#fbefd8"; g.lineWidth = 16; g.lineCap = "round";
  g.beginPath(); g.moveTo(38, 38); g.lineTo(90, 90); g.moveTo(90, 38); g.lineTo(38, 90); g.stroke();
});

/** the control panel on the test desk: rows of coloured round buttons, 512 x 256 */
export const panelTex = () => ctex("pPanel", 512, 256, (g) => {
  g.fillStyle = "#3a4152"; g.fillRect(0, 0, 512, 256);
  const cols = ["#e2453c", "#f2bd2a", "#3f9c62", "#3f73b8"];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) {
    const x = 50 + i * 68, y = 52 + j * 76;
    g.beginPath(); g.arc(x, y, 22, 0, 6.3); g.fillStyle = "#22262f"; g.fill();
    g.beginPath(); g.arc(x, y - 3, 18, 0, 6.3); g.fillStyle = cols[(i + j * 3) % 4]; g.fill();
    g.beginPath(); g.arc(x - 6, y - 9, 5, 0, 6.3); g.fillStyle = "rgba(255,255,255,0.5)"; g.fill();
  }
});

/** subway floor: grey concrete with speckles, 512 x 512 */
export const subFloorTex = () => ctex("pSubFloor", 512, 512, (g, r) => {
  g.fillStyle = "#8d8a86"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.12)" : "rgba(20,20,30,0.14)"; g.fillRect(r() * 512, r() * 512, 3, 3); }
  g.strokeStyle = "rgba(40,40,50,0.25)"; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 256); g.lineTo(512, i * 256); g.stroke(); }
});

/** the platform-edge warning strip: yellow with raised dome rows, 256 x 256 */
export const edgeTex = () => ctex("pEdge", 256, 256, (g) => {
  g.fillStyle = "#f2c230"; g.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(16 + i * 32 + (j % 2) * 16, 16 + j * 32, 8, 0, 6.3); g.fillStyle = "#d9a51c"; g.fill(); }
});

/** asphalt street with a faint texture, 512 x 512 */
export const asphaltTex = () => ctex("pAsphalt", 512, 512, (g, r) => {
  g.fillStyle = "#6f6a78"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.08)" : "rgba(10,10,20,0.12)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
});
