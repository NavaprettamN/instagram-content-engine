// Set for "Someone Took Einstein's Brain": a chalkboard world with moving chalk formulas, a back room in Kansas, a desert road. And the brain.
import * as THREE from "three";
import { untone } from "../lib/shade";
import { INK, Pen } from "../lib/toon";
import { rnd } from "../emu-war/world";
import { text } from "../emu-war-long/props";
import { flat } from "../teddy-bullet/set";

type P2 = [number, number];
const hex = (c: string) => "#" + untone(c).getHexString();
const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export type Mood = "happy" | "scared" | "sleepy" | "cool" | "sad";
/** the brain: a pink cartoon character, 600 x 560, with little legs */
export const brain = (mood: Mood, step = 0) => (p: Pen) => {
  p.ol = 13; const A = "#f4a3b4", B = "#d9788e";
  for (const s of [-1, 1]) { const d = s * step * 22; p.line([[300 + s * 60, 400], [300 + s * 66 + d, 500]], INK, 16); p.ell(300 + s * 76 + d, 508, 34, 18, INK); }
  const lob: [number, number, number][] = [[150, 260, 95], [200, 160, 92], [300, 125, 92], [400, 160, 92], [450, 260, 95], [390, 340, 90], [210, 340, 90], [300, 350, 90]];
  for (const [x, y, r] of lob) p.ell(x, y, r, r, A, 13); for (const [x, y, r] of lob) p.ell(x, y, r - 2, r - 2, A, 0); p.ell(300, 250, 150, 130, A, 0);
  p.stroke([[300, 45], [292, 85], [308, 125], [298, 165]], 11, B);
  for (const s of [-1, 1]) { p.arc(300 + s * 90, 130, 48, 36, 190, 350, 11, B); p.arc(300 + s * 150, 195, 40, 34, 160, 330, 11, B); p.arc(300 + s * 172, 300, 40, 36, 20, 170, 11, B); }
  for (const s of [-1, 1]) {
    const x = 300 + s * 58;
    if (mood === "sleepy") p.arc(x, 250, 28, 16, 10, 170, 9);
    else if (mood === "cool") { p.poly([[x - 50, 222], [x + 50, 222], [x + 38, 284], [x - 38, 284]], INK, 6); p.stroke([[x - 28, 236], [x - 8, 262]], 7, "#8fa0c0"); }
    else { p.ell(x, 250, 36, mood === "scared" ? 46 : 40, "#fff", 9); p.dot(x, mood === "scared" ? 256 : 248, mood === "scared" ? 12 : 18); if (mood === "sad") p.stroke([[x - s * 30, 188], [x + s * 30, 206]], 10); }
  }
  if (mood === "cool") p.stroke([[290, 230], [310, 230]], 12);
  if (mood === "scared") p.ell(300, 335, 20, 26, "#7a2a3a", 8); else if (mood === "sad") p.arc(300, 350, 32, 24, 200, 340, 9); else p.arc(300, 312, 38, 32, 15, 165, 9);
};
/** a glass jar with a small brain piece that has eyes; 300 x 420 */
export const jar = (look: number) => (p: Pen) => {
  p.ol = 11; p.poly([[40, 100], [260, 100], [270, 390], [30, 390]], "#cfeaf0"); p.poly([[34, 200], [266, 200], [270, 390], [30, 390]], "#f3dc9a", 0); p.poly([[40, 100], [260, 100], [270, 390], [30, 390]], null, 11);
  for (const [x, y, r] of [[115, 300, 48], [185, 300, 48], [150, 262, 46]]) p.ell(x, y, r, r, "#f4a3b4", 8); p.ell(150, 292, 58, 42, "#f4a3b4", 0); for (const s of [-1, 1]) { p.ell(150 + s * 26, 288, 17, 19, "#fff", 6); p.dot(150 + s * 26 + look * 5, 290, 8); }
  p.poly([[30, 50], [270, 50], [270, 105], [30, 105]], "#c8a24a"); p.stroke([[62, 130], [62, 340]], 11, "#fff");
};
export const crate = (p: Pen) => { p.ol = 13; p.poly([[30, 40], [670, 40], [670, 400], [30, 400]], "#c98f52"); for (const y of [130, 310]) p.stroke([[34, y], [666, y]], 8, "#8a5a30"); p.poly([[130, 145], [570, 145], [570, 295], [130, 295]], "#f6e3b0", 8); text(p, "CIDER", 350, 262, 120, "#b3202e"); };
export const cooler = (p: Pen) => { p.ol = 13; p.poly([[40, 130], [660, 130], [640, 430], [60, 430]], "#d8342c"); p.poly([[20, 60], [680, 60], [680, 140], [20, 140]], "#fbf6ea"); p.stroke([[110, 180], [110, 380]], 16, "#f07a6a"); p.poly([[200, 200], [500, 200], [500, 350], [200, 350]], "#fbf6ea", 8); text(p, "BEER", 350, 316, 110, INK); };
export const car = (open: boolean) => (p: Pen) => {
  p.ol = 12; p.poly([[60, 330], [70, 220], [230, 205], [330, 100], [610, 100], [700, 205], [880, 225], [900, 330], [880, 380], [80, 380]], "#8a4a5a");
  p.poly([[275, 205], [345, 125], [460, 125], [460, 205]], "#bfe2ee", 8); p.poly([[485, 205], [485, 125], [595, 125], [665, 205]], "#bfe2ee", 8); p.stroke([[80, 290], [890, 290]], 7, "#e8c45a"); p.ell(884, 262, 22, 28, "#fff2b0", 7);
  if (open) { p.poly([[72, 222], [226, 206], [226, 236], [76, 252]], INK, 0); p.poly([[230, 205], [120, 60], [96, 78], [205, 214]], "#8a4a5a"); }
  for (const x of [230, 720]) { p.ell(x, 388, 72, 72, "#2b2f3a"); p.ell(x, 388, 34, 34, "#d8d4cc", 8); }
};
export const museum = (p: Pen) => { p.ol = 12; p.poly([[50, 200], [300, 60], [550, 200]], "#f0e2c4"); for (let i = 0; i < 4; i++) p.poly([[90 + i * 115, 210], [150 + i * 115, 210], [150 + i * 115, 420], [90 + i * 115, 420]], "#fbf1d8", 9); p.poly([[40, 420], [560, 420], [560, 470], [40, 470]], "#d9c49a"); text(p, "MUSEUM", 300, 180, 58); };
export const bank = (p: Pen) => { p.ol = 13; p.poly([[60, 60], [540, 60], [540, 460], [60, 460]], "#8fa0b0"); p.ell(300, 260, 160, 160, "#c4d0da"); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; p.stroke([[300 - 105 * Math.cos(a), 260 - 105 * Math.sin(a)], [300 + 105 * Math.cos(a), 260 + 105 * Math.sin(a)]], 14, "#5a6a7a"); } p.ell(300, 260, 40, 40, "#e8c45a", 9); };
export const cross = (p: Pen) => { p.line([[110, 110], [490, 490]], "#d8342c", 80); p.line([[490, 110], [110, 490]], "#d8342c", 80); };
/** Einstein's hair: a white cloud that stands behind his head; 560 x 420 */
export const hairCloud = (p: Pen) => { const pts: P2[] = Array.from({ length: 44 }, (_, i) => { const a = (i / 44) * 2 * Math.PI, r = i % 2 ? 0.8 : 1 + 0.08 * rnd(i, 2); return [280 + 255 * r * Math.cos(a), 220 + 185 * r * Math.sin(a)] as P2; }); p.poly(pts, "#f4f1ea", 12); };

/** his moustache, 200 x 90 */
export const stache = (p: Pen) => { for (const s of [-1, 1]) p.poly([[100, 26], [100 + s * 40, 20], [100 + s * 78, 40], [100 + s * 88, 66], [100 + s * 50, 68], [100, 56]], "#d8d4cc", 6); };

const chalk = (w: number, h: number) => (p: Pen) => {
  p.poly([[0, 0], [w, 0], [w, h], [0, h]], "#24594c", 0); const g = p.g; g.fillStyle = "rgba(235,245,235,0.62)"; g.textAlign = "left";
  const F = ["E = mc²", "∫ f(x) dx", "x² + y²", "Δt = γτ", "a² + b² = c²", "F = ma", "π r²", "√2", "hν"]; for (let r = 0; r < 8; r++) for (let i = 0; i < 9; i++) { g.save(); g.translate(60 + i * 640 + 260 * rnd(r, 1), 200 + r * 270); g.rotate(0.12 * (rnd(r * 9 + i, 2) - 0.5)); g.font = `700 ${76 + 50 * rnd(r * 9 + i, 3)}px "Comic Sans MS", "Chalkboard", Arial`; g.fillText(F[(r * 4 + i * 5) % F.length], 0, 0); g.restore(); }
  p.poly([[0, h - 150], [w, h - 150], [w, h - 90], [0, h - 90]], "#a8703c", 10);
};
const room = (w: number, h: number) => (p: Pen) => {
  p.poly([[0, 0], [w, 0], [w, h], [0, h]], "#e2b26a", 0); for (let i = 0; i < 28; i++) p.poly([[i * 200, 0], [i * 200 + 90, 0], [i * 200 + 90, h], [i * 200, h]], "#d9a558", 0);
  p.poly([[0, h * 0.72], [w, h * 0.72], [w, h], [0, h]], "#7a5238", 0); p.stroke([[0, h * 0.72], [w, h * 0.72]], 20, "#f4e0b4");
  for (let i = 0; i < 5; i++) { const x = 200 + i * 1130; p.poly([[x, 900], [x + 520, 900], [x + 520, 950], [x, 950]], "#7a5238", 10); for (let j = 0; j < 4; j++) p.poly([[x + 40 + j * 120, 900], [x + 40 + j * 120, 740 - 60 * rnd(i * 4 + j, 1)], [x + 120 + j * 120, 740 - 60 * rnd(i * 4 + j, 1)], [x + 120 + j * 120, 900]], ["#5a8a8a", "#b85a4a", "#f0e0b8", "#6a5a8a"][(i + j) % 4], 9); }
};
const mesas = (w: number, h: number) => (p: Pen) => { for (let i = 0; i < 7; i++) { const x = i * 860 + 200 * rnd(i, 1), t = h - 420 - 420 * rnd(i, 2); p.poly([[x, h + 20], [x + 90, t], [x + 520, t], [x + 640, h + 20]], i % 2 ? "#c9663f" : "#b5543a", 10); p.stroke([[x + 70, t + 110], [x + 545, t + 110]], 14, "#e08a58"); } };

export class Board {
  root = new THREE.Group(); sets: Record<string, THREE.Group> = {}; floor: THREE.MeshStandardMaterial; road: THREE.Texture;
  constructor(scene: THREE.Scene, public shots: { set?: string }[]) {
    scene.background = untone("#24594c"); const s = new THREE.DirectionalLight("#fff0d8", 3); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; s.shadow.radius = 5;
    const c = s.shadow.camera; c.left = c.bottom = -9; c.right = c.top = 9; c.near = 1; c.far = 45; s.position.set(-4, 12, 7); this.root.add(s, s.target, new THREE.HemisphereLight("#eef6ff", "#c89a70", 1.3));
    const mk = (n: string) => { const g = new THREE.Group(); this.sets[n] = g; this.root.add(g); return g; };
    mk("board").add(flat(5600, 2700, 0.5, chalk(5600, 2700), 0, -0.2, -3.6)); mk("room").add(flat(5600, 2700, 0.5, room(5600, 2700), 0, 0, -3.2));
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(44, 28), new THREE.MeshBasicMaterial({ fog: false, map: tex(64, 1024, (g) => { const q = g.createLinearGradient(0, 300, 0, 720); ["#5a4a9a", "#e0708a", "#ffb46a", "#ffe0a0"].forEach((k, i) => q.addColorStop(i / 3, hex(k))); g.fillStyle = q; g.fillRect(0, 0, 64, 1024); }) })); sky.position.set(0, 6, -11);
    mk("desert").add(sky, flat(6000, 1000, 0.45, mesas(6000, 1000), 0, 0, -6));
    this.road = tex(1024, 512, (g) => { g.fillStyle = "#e0a468"; g.fillRect(0, 0, 1024, 512); g.fillStyle = "#5a5568"; g.fillRect(0, 170, 1024, 250); g.fillStyle = "#ffe08a"; for (let i = 0; i < 4; i++) g.fillRect(i * 256, 288, 140, 14); }); this.road.wrapS = THREE.RepeatWrapping; this.road.repeat.x = 3;
    const pl = (m: THREE.Material) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), m); f.rotation.x = -Math.PI / 2; f.position.z = -0.5; f.receiveShadow = true; return f; };
    this.floor = new THREE.MeshStandardMaterial({ roughness: 1, map: tex(1024, 512, (g) => { for (let r = 0; r < 8; r++) for (let i = 0; i < 24; i++) { g.fillStyle = (r + i) % 2 ? "#f0e2c4" : "#d8bf98"; g.fillRect(i * 43, r * 64, 43, 64); } }) });
    this.sets.board.add(pl(this.floor)); this.sets.room.add(pl(this.floor)); this.sets.desert.add(pl(new THREE.MeshStandardMaterial({ roughness: 1, map: this.road }))); scene.add(this.root);
  }
  update(f: number, i: number, _L: number) { const s = this.shots[i].set ?? "board"; for (const k in this.sets) this.sets[k].visible = k === s; this.road.offset.x = f * 0.02; }
}
