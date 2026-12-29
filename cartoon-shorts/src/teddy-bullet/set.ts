// Set for "The Teddy Bear Man Was Shot": a toy theatre at night. Wooden stage, red curtains, a cut-out Milwaukee with lit windows,
// soft spotlights on deep teal. Also the paper bear, Roosevelt with the folded speech in his pocket, and the props of the story.
import * as THREE from "three";
import { Art, cardMesh, Person, SU } from "../lib/cards";
import { untone } from "../lib/shade";
import { bodyFront, FrontOpts, headBlob, INK, Outfit, Pen, shade, SideOpts } from "../lib/toon";
import { rnd } from "../emu-war/world";
import { smooth, text } from "../emu-war-long/props";
import { Prop } from "../war-of-the-bucket/war";

type P2 = [number, number];
const P = Math.PI;
const cv = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep?: [number, number]) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; };
/** hex of the linear value that lands on the given colour after the film's tone map */
const hex = (c: string) => "#" + untone(c).getHexString();
const std = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 1 });
const slab = (w: number, h: number, d: number, c: string, x: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };

/** a standing paper flat in the set (not turned to the camera); its bottom edge is at y */
export const flat = (w: number, h: number, k: number, draw: (p: Pen) => void, x: number, y: number, z: number) => {
  const a = new Art(w, h, k); a.draw("x", draw);
  const m = cardMesh(new THREE.PlaneGeometry(w * SU, h * SU), a.mat); m.position.set(x, y + (h * SU) / 2, z); return m;
};

// ---------------------------------------------------------------- scenery drawings (design units, origin top left)
const LIT = ["#ffd35e", "#ffe29a", "#ffc24a"], DARKW = ["#1f3f4c", "#264a58"];
export const skyline = (w: number, h: number, seed: number, pal: string[], lit: number, lo: number, hi: number, ol = 8) => (p: Pen) => {
  p.ol = ol; let x = -20, i = 0;
  while (x < w) {
    const r = (k: number) => rnd(seed * 50 + i, k), bw = 260 + 320 * r(1), bh = lo + (hi - lo) * r(2), col = pal[Math.floor(r(3) * pal.length)], top = h - bh, roof = Math.floor(r(4) * 4);
    p.poly([[x, h + 30], [x, top], [x + bw, top], [x + bw, h + 30]], col);
    if (roof === 0) p.poly([[x - 12, top], [x + bw + 12, top], [x + bw + 12, top - 34], [x - 12, top - 34]], shade(col, 0.8));
    else if (roof === 1) p.poly([[x - 8, top], [x + bw / 2, top - 120 - 60 * r(5)], [x + bw + 8, top]], shade(col, 0.72));
    else if (roof === 2) { p.poly([[x + bw * 0.3, top], [x + bw * 0.3, top - 160], [x + bw * 0.7, top - 160], [x + bw * 0.7, top]], col); p.poly([[x + bw * 0.25, top - 160], [x + bw * 0.5, top - 290], [x + bw * 0.75, top - 160]], "#2e6b72"); }
    else for (const c of [0.25, 0.7]) p.poly([[x + bw * c, top], [x + bw * c, top - 90], [x + bw * c + 44, top - 90], [x + bw * c + 44, top]], shade(col, 0.7), 6);
    const nc = Math.max(1, Math.floor((bw - 50) / 82)), nr = Math.max(0, Math.floor((bh - 70) / 112)), gx = (bw - 40) / nc;
    for (let a = 0; a < nc; a++) for (let b = 0; b < nr; b++) {
      const wx = x + 30 + a * gx, wy = top + 40 + b * 112, on = rnd(seed * 7 + i * 13 + a * 3 + b, 9) < lit;
      p.poly([[wx, wy], [wx + 42, wy], [wx + 42, wy + 62], [wx, wy + 62]], on ? LIT[(a + b) % 3] : DARKW[(a + b) % 2], 4);
    }
    x += bw + 6 + 24 * r(6); i++;
  }
};
const shops = (w: number, h: number) => (p: Pen) => {
  skyline(w, h, 9, ["#d3a574", "#c68a56", "#9a6a52", "#b58a72"], 0.85, 380, 760, 8)(p);
  for (const x of [380, 1750, 3100, 4500]) { p.line([[x, h + 10], [x, h - 540]], "#2a2430", 14); p.ell(x, h - 590, 44, 54, "#fff2b0", 8); p.poly([[x - 38, h - 640], [x + 38, h - 640], [x, h - 690]], "#2a2430", 6); }
};
export const hall = (w: number, h: number) => (p: Pen) => {
  p.poly([[0, 0], [w, 0], [w, h], [0, h]], "#0f5560", 0);
  p.poly([[0, h * 0.62], [w, h * 0.62], [w, h], [0, h]], "#6b4630", 0); p.stroke([[0, h * 0.62], [w, h * 0.62]], 22, "#e9d3a0");
  for (let i = 0; i < 5; i++) {
    const x = 560 + i * 1130, r = 150, y0 = 520, y1 = 1280, pts: P2[] = [[x - r, y1], [x - r, y0]];
    for (let j = 0; j <= 16; j++) pts.push([x + r * -Math.cos((j / 16) * P), y0 - r * Math.sin((j / 16) * P)]); pts.push([x + r, y1]);
    p.poly(pts, "#ffd78a", 12); p.stroke([[x, y0 - r], [x, y1]], 8, "#5a3a2a"); p.stroke([[x - r, 900], [x + r, 900]], 8, "#5a3a2a"); p.stroke([[x - r, y0], [x + r, y0]], 8, "#5a3a2a");
  }
  const col = ["#d8342c", "#ffd23f", "#fbf1d8", "#2f8a8a"];
  for (let j = 0; j < 62; j++) { const x = 30 + j * 92, u = (x % 1380) / 1380, y = 120 + 190 * Math.sin(u * P); p.poly([[x - 34, y], [x + 34, y], [x, y + 92]], col[j % 4], 6); }
  for (const x of [1120, 2250, 3380, 4500]) { p.line([[x, 0], [x, 330]], "#2a2430", 10); p.ell(x, 400, 66, 74, "#fff2b0", 9); }
};
const folds = (w: number, h: number, base: string, dark: string, lite: string, n: number) => (p: Pen) => {
  p.poly([[0, 0], [w, 0], [w, h], [0, h]], base, 0);
  for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * w; p.stroke(Array.from({ length: 12 }, (_, j) => [x + 22 * Math.sin(j * 0.9 + i), (j / 11) * h] as P2), 46, dark); p.stroke(Array.from({ length: 12 }, (_, j) => [x + 50 + 22 * Math.sin(j * 0.9 + i), (j / 11) * h] as P2), 16, lite); }
  p.stroke([[0, h - 140], [w, h - 140]], 18, "#e8c45a");
};
const drape = (w: number, h: number, side: number) => (p: Pen) => {
  const X = (x: number) => (side < 0 ? x : w - x), shape = ([[0, 0], [w, 0], [w * 0.96, h * 0.22], [w * 0.6, h * 0.5], [w * 0.8, h * 0.78], [w, h], [0, h]] as P2[]).map(([x, y]) => [X(x), y] as P2);
  p.poly(shape, "#a81d2c", 12);
  p.clip(shape, () => { for (let k = 1; k < 7; k++) { const x = (w * k) / 7; p.stroke(Array.from({ length: 14 }, (_, j) => [X(x + 18 * Math.sin(j * 0.8 + k)), (j / 13) * h] as P2), 30, "#85151f"); p.stroke(Array.from({ length: 14 }, (_, j) => [X(x + 40 + 18 * Math.sin(j * 0.8 + k)), (j / 13) * h] as P2), 12, "#c8374a"); } });
  p.poly(shape, null, 12); p.stroke([[X(w * 0.45), h * 0.5], [X(w * 0.85), h * 0.56]], 14, "#e8c45a"); p.ell(X(w * 0.86), h * 0.6, 22, 40, "#e8c45a", 7);
};
const valance = (w: number, h: number) => (p: Pen) => {
  const n = 16, pts: P2[] = [[0, 0], [w, 0]]; for (let i = n; i > 0; i--) for (let j = 0; j <= 8; j++) { const a = (j / 8) * P; pts.push([(i - 0.5) * (w / n) + (w / n / 2) * Math.cos(a), h * 0.55 + h * 0.4 * Math.sin(a)]); }
  p.poly(pts, "#a81d2c", 12); p.stroke([[0, h * 0.14], [w, h * 0.14]], 16, "#e8c45a");
  for (let i = 0; i <= n; i++) p.ell(i * (w / n), h * 0.58, 10, 22, "#e8c45a", 5);
};

const wood = () => {
  const c = cv(2048, 768), g = c.getContext("2d")!, cols = ["#b9814f", "#c58d58", "#ad7747", "#bf8651", "#b07a4a"], n = 8, ph = 768 / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[i % 5]; g.fillRect(0, i * ph, 2048, ph);
    for (let j = 0; j < 14; j++) { g.strokeStyle = rnd(i * 20 + j, 1) > 0.5 ? "rgba(90,52,28,0.18)" : "rgba(255,225,170,0.14)"; g.lineWidth = 2 + 3 * rnd(i * 20 + j, 2); const y = i * ph + ph * rnd(i * 20 + j, 3); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(600, y + 8 * (rnd(j, 4) - 0.5), 1300, y - 8 * (rnd(j, 5) - 0.5), 2048, y); g.stroke(); }
    g.fillStyle = "#4e2f1c"; g.fillRect(0, i * ph, 2048, 4); g.fillRect(2048 * rnd(i, 9), i * ph, 4, ph);
  }
  return tex(c, [4, 4]);
};

/** which backdrop a shot shows: "city" (default), "hall" or "curtain" (a closed red curtain) */
export class Toy {
  root = new THREE.Group(); sets: Record<string, THREE.Group> = {}; sun = new THREE.DirectionalLight("#fff0d8", 3); pool: THREE.Mesh; cone: THREE.Mesh;
  constructor(scene: THREE.Scene, public shots: { set?: string }[]) {
    scene.background = untone("#0c5a64");
    const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; s.shadow.radius = 5;
    const c = s.shadow.camera; c.left = c.bottom = -9; c.right = c.top = 9; c.near = 1; c.far = 45; s.position.set(-2, 12, 7); s.target.position.set(0, 0, 0);
    this.root.add(s, s.target, new THREE.HemisphereLight("#bfe8e4", "#b0733f", 1.15));
    // deep teal night sky with paper stars
    const sk = cv(1024, 1024), g = sk.getContext("2d")!, gr = g.createLinearGradient(0, 0, 0, 1024);
    gr.addColorStop(0, hex("#083f4a")); gr.addColorStop(0.5, hex("#0d5864")); gr.addColorStop(1, hex("#17808c")); g.fillStyle = gr; g.fillRect(0, 0, 1024, 1024); g.fillStyle = hex("#fff0b8");
    for (let i = 0; i < 70; i++) { const x = rnd(i, 1) * 1024, y = rnd(i, 2) * 560, r = 5 + 7 * rnd(i, 3); g.beginPath(); for (let j = 0; j < 8; j++) { const a = (j / 8) * 2 * P, k = j % 2 ? r * 0.3 : r; g.lineTo(x + k * Math.cos(a), y + k * Math.sin(a)); } g.fill(); }
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(44, 28), new THREE.MeshBasicMaterial({ map: tex(sk), fog: false })); sky.position.set(0, 8, -11);
    const mk = (name: string) => { const gp = new THREE.Group(); this.sets[name] = gp; this.root.add(gp); return gp; };
    const city = mk("city"), hl = mk("hall"), cur = mk("curtain");
    city.add(sky, flat(5600, 2300, 0.4, skyline(5600, 2300, 1, ["#1b6772", "#1f6f7c", "#17606b"], 0.2, 900, 2000, 8), 0, -0.2, -6.6),
      flat(5600, 2000, 0.5, skyline(5600, 2000, 2, ["#a24a3a", "#b8654a", "#85402f", "#c9855a", "#6f4a52"], 0.62, 700, 1700, 9), 0.4, 0, -4.4), flat(5600, 1000, 0.5, shops(5600, 1000), -0.3, 0, -2.7));
    const moon = new Art(420, 420, 0.8); moon.draw("m", (p) => { p.ell(210, 210, 170, 170, "#fff3c4", 12); for (const [x, y, r] of [[150, 170, 34], [260, 250, 42], [240, 140, 22]]) p.ell(x, y, r, r, "#f0dc9a", 0); });
    const mm = cardMesh(new THREE.PlaneGeometry(420 * SU, 420 * SU), moon.mat); mm.position.set(1.1, 3.9, -6); city.add(mm);
    hl.add(sky.clone(), flat(5600, 2300, 0.5, hall(5600, 2300), 0, 0, -3.2), slab(6.4, 0.45, 1.1, "#8a5a34", 0, 0.225, -1.9)); hl.children[0].position.copy(sky.position);
    cur.add(flat(5600, 2300, 0.4, folds(5600, 2300, "#9b1b2b", "#7d1421", "#b8283a", 28), 0, 0, -3.4));
    // always: floor, lip, footlights, side curtains, valance
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 9.6), new THREE.MeshStandardMaterial({ map: wood(), roughness: 1 })); floor.rotation.x = -P / 2; floor.position.set(0, 0, -1.2); floor.receiveShadow = true;
    const lip = slab(26, 1, 0.3, "#7a4a2c", 0, -0.5, 3.6), bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 1.1) }), 13), M = new THREE.Matrix4();
    for (let i = 0; i < 13; i++) bulbs.setMatrixAt(i, M.makeTranslation((i - 6) * 0.6, 0.1, 3.4));
    this.root.add(floor, lip, bulbs);
    for (const sd of [-1, 1]) { const m = flat(900, 2222, 0.5, drape(900, 2222, sd), sd * 2.17, 0, -1.4); this.root.add(m); }
    this.root.add(flat(7000, 520, 0.4, valance(7000, 520), 0, 3.35, -1.5));
    // the spotlight: a pool on the boards and a faint cone of light
    this.pool = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: "#fff3c8", transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false })); this.pool.rotation.x = -P / 2; this.pool.renderOrder = 2;
    this.cone = new THREE.Mesh(new THREE.ConeGeometry(1.4, 5, 40, 1, true), new THREE.MeshBasicMaterial({ color: "#fff1c9", transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); this.cone.renderOrder = 2;
    this.root.add(this.pool, this.cone); scene.add(this.root);
  }
  /** a shot can move the spotlight to its subject: x, z, radius */
  spot(x: number, z = 0, r = 1.4) { this.pool.position.set(x, 0.013, z); this.pool.scale.set(r, r * 0.7, 1); this.cone.position.set(x, 2.5, z - 0.3); this.cone.scale.set(r / 1.4, 1, r / 1.4); }
  update(_f: number, i: number, _L: number) { const s = this.shots[i].set ?? "city"; for (const k in this.sets) this.sets[k].visible = k === s; this.spot(0.2, 0, 1.5); }
}

// ---------------------------------------------------------------- Roosevelt: stout, glasses, moustache, top hat, gold chain, the speech in his pocket
export const ROOSE: Outfit = { jacket: "#34384c", pants: "#2c2f40", boots: INK, hat: "tophat", tie: "#b3202e", buttons: "#e8c45a", moustache: "#6a4426", build: "stout", glasses: true };
export const OLD: Outfit = { ...ROOSE, hat: "hair", hair: "#e6e2da", moustache: "#d8d4cc", jacket: "#6b4a3a", pants: "#4a4048" };
const SEED = 3, HH = 2 * 118 * (0.94 + 0.05 * rnd(SEED, 1)), TB = 975 - 1.32 * HH, CHIN = TB - 1.15 * HH, HIP = TB - 0.12 * HH;
export const POCKET: P2 = [352, CHIN + 0.3 * HH], HOLE: P2 = [334, CHIN + 0.62 * HH];
type Deco = { hole?: boolean; papers?: number; chain?: boolean };
const deco = (p: Pen, a: number, d: Deco, jacket: string) => {
  p.rot = a ? [(a * P) / 180, 300, HIP] : null;
  if (d.chain !== false) { const c: P2[] = [[262, CHIN + 0.78 * HH], [280, CHIN + 0.92 * HH], [320, CHIN + 0.96 * HH], [346, CHIN + 0.82 * HH]]; p.stroke(c, 12, INK); p.stroke(c, 6, "#e8c45a"); p.ell(300, CHIN + 1.02 * HH, 16, 16, "#e8c45a", 6); }
  const [x, y] = POCKET, o = d.papers ?? 1;
  if (o > 0) {
    p.poly([[x - 34, y + 8], [x - 30, y - 50 * o], [x + 6, y - 58 * o], [x + 10, y + 8]], "#fbf1d8", 6); p.poly([[x - 10, y + 8], [x - 2, y - 66 * o], [x + 34, y - 52 * o], [x + 36, y + 8]], "#efe2c0", 6);
    p.stroke([[x - 26, y - 22 * o], [x + 2, y - 26 * o]], 4, "#b9ab90"); p.stroke([[x + 4, y - 30 * o], [x + 30, y - 22 * o]], 4, "#b9ab90");
  }
  p.poly([[x - 42, y], [x + 44, y - 8], [x + 46, y + 22], [x - 40, y + 30]], shade(jacket, 0.78), 7);
  if (d.hole) { p.ell(HOLE[0], HOLE[1], 19, 19, "#8a8fa8", 0); p.ell(HOLE[0], HOLE[1], 13, 13, INK, 0); }
  p.rot = null;
};
/** the big walrus moustache, drawn over the thin one of the face */
const walrus = (p: Pen, f: FrontOpts, col: string) => {
  const H = headBlob(SEED, 118, 0), u = (2 * H.a) / 100, chin = f.mode === "sit" ? 975 - 1.35 * HH : CHIN, y = chin - H.b, lean = (f.tilt ?? 0) + (f.lean ?? 0), x = 300 + 8 * u * (f.facing ?? 0);
  p.rot = lean ? [(lean * P) / 180, 300, HIP] : f.headTilt ? [(f.headTilt * P) / 180, 300, chin] : null;
  for (const s of [-1, 1]) p.poly(smooth([[x + s * 0.4 * u, y + 9.5 * u], [x + s * 9 * u, y + 8.5 * u], [x + s * 18 * u, y + 11.5 * u], [x + s * 24 * u, y + 19 * u], [x + s * 17 * u, y + 19.5 * u], [x + s * 8 * u, y + 17.5 * u], [x + s * 0.4 * u, y + 15.5 * u]] as P2[], 3), col, 2 * u);
  p.rot = null;
};
export class Roosevelt {
  person: Person; x = 0; y = 0; z = 0; s = 1;
  constructor(g: THREE.Object3D, public o: Outfit = ROOSE) { this.person = new Person(g, o); }
  show(f: FrontOpts, d: Deco = {}) { this.person.art.draw("r" + JSON.stringify([f, d]), (p) => { bodyFront(p, this.o, { seed: SEED, ...f }); p.rot = null; if (f.mode !== "sit") deco(p, (f.tilt ?? 0) + (f.lean ?? 0), d, this.o.jacket); walrus(p, f, this.o.moustache!); }); return this; }
  side(s: SideOpts) { this.person.side({ seed: SEED, ...s }); return this; }
  at(x: number, y: number, z: number, cam: THREE.Camera, s = 1, flip = false, roll = 0) { this.x = x; this.y = y; this.z = z; this.s = s; this.person.at(x, y, z, cam, s, flip, roll); return this; }
  /** the world position of a point of the drawing (design units) */
  pt(dx: number, dy: number): [number, number, number] { return [this.x + (dx - 300) * SU * this.s, this.y + (975 - dy) * SU * this.s, this.z]; }
}

// ---------------------------------------------------------------- the bear: a paper toy, 700 x 600 design units, feet at y 566
export type BearO = { wave?: number; tilt?: number; eyes?: "open" | "wide" | "shut" | "x" | "up" | "sleep"; mouth?: "smile" | "o" | "flat" | "wow"; sign?: string[]; muffs?: boolean; flag?: string; grab?: boolean; look?: number; both?: number };
const FUR = "#b87a45", MUZ = "#efc896", PINK = "#e8a08a";
const limb = (p: Pen, side: number, a: number) => { const sx = 350 + side * 120, L = 150, cx = sx + side * 0.5 * L * Math.sin(a), cy = 350 + 0.5 * L * Math.cos(a); p.ell(cx, cy, 40, L / 2 + 14, FUR, 10, 0, 360, (-side * a * 180) / P); p.ell(sx + side * L * Math.sin(a), 350 + L * Math.cos(a), 24, 22, MUZ, 0); };
export const bear = (o: BearO = {}) => (p: Pen) => {
  p.ol = 10; const tilt = ((o.tilt ?? 0) * P) / 180, w = o.wave ?? 0;
  for (const s of [-1, 1]) { p.ell(350 + s * 78, 520, 66, 46, FUR); p.ell(350 + s * 80, 534, 32, 22, MUZ, 0); }
  p.ell(350, 400, 128, 140, FUR); p.ell(350, 425, 82, 100, "#e6b883", 0);
  if (o.flag) p.line([[570, 330], [590, 40]], "#8a6244", 12);
  const both = o.both ?? 0, up = o.muffs ? 2.55 : 0.32, al = o.sign ? -1 : up + both * (2.3 - up), ar = o.sign ? -1 : o.flag ? 2.35 : o.grab ? 3.0 : o.muffs ? 2.55 : 0.32 + Math.max(w, both) * (2.3 - 0.32);
  if (al >= 0) limb(p, -1, al); if (ar >= 0) limb(p, 1, ar);
  if (o.flag) p.poly([[590, 44], [690, 78], [590, 132]], o.flag, 9);
  p.rot = [tilt, 350, 310];
  for (const s of [-1, 1]) { p.ell(350 + s * 85, 135, 40, 40, FUR); p.ell(350 + s * 85, 138, 20, 20, PINK, 0); }
  p.ell(350, 215, 108, 95, FUR); p.ell(285, 246, 20, 13, PINK, 0); p.ell(415, 246, 20, 13, PINK, 0); p.ell(350, 248, 50, 38, MUZ, 8); p.ell(350, 232, 20, 13, INK, 0);
  const m = o.mouth ?? "smile";
  if (m === "smile") { p.stroke([[350, 244], [350, 258]], 6); p.arc(335, 258, 15, 10, 10, 170, 6); p.arc(365, 258, 15, 10, 10, 170, 6); } else if (m === "flat") p.stroke([[330, 264], [370, 264]], 6);
  else p.ell(350, 270, m === "wow" ? 17 : 12, m === "wow" ? 22 : 16, "#5a2a2a", 6);
  const e = o.eyes ?? "open", lk = (o.look ?? 0) * 5;
  for (const x of [305, 395]) {
    if (e === "open") { p.dot(x + lk, 195, 13); p.dot(x - 4 + lk, 190, 4, "#fff"); } else if (e === "wide") { p.ell(x, 195, 22, 24, "#fff", 6); p.dot(x + lk * 2, 198, 9); } else if (e === "up") { p.ell(x, 195, 19, 21, "#fff", 6); p.dot(x, 187, 8); }
    else if (e === "shut") p.arc(x, 200, 15, 9, 200, 340, 6); else if (e === "sleep") p.arc(x, 192, 15, 9, 20, 160, 6); else { p.stroke([[x - 11, 184], [x + 11, 206]], 7); p.stroke([[x + 11, 184], [x - 11, 206]], 7); }
  }
  if (o.muffs) { p.arc(350, 215, 125, 115, 195, 345, 26, INK); p.arc(350, 215, 125, 115, 195, 345, 16, "#d8342c"); for (const s of [-1, 1]) { p.ell(350 + s * 112, 215, 46, 54, "#d8342c", 9); p.ell(350 + s * 112, 215, 28, 34, "#f06a5a", 0); } }
  p.rot = null;
  p.poly([[350, 322], [304, 298], [304, 346]], "#b3202e", 7); p.poly([[350, 322], [396, 298], [396, 346]], "#b3202e", 7); p.ell(350, 322, 11, 11, "#8e1823", 5);
  if (o.sign) {
    const n = o.sign.length, h = 40 + 92 * n; for (const s of [-1, 1]) p.line([[350 + s * 105, 372], [350 + s * 180, 468]], FUR, 54);
    p.poly([[160, 345], [540, 345], [540, 345 + h], [160, 345 + h]], "#fbf1d8", 10); o.sign.forEach((l, i) => text(p, l, 350, 345 + 40 + 92 * i + 50, Math.min(100, 340 / (l.length * 0.66))));
    for (const s of [-1, 1]) p.ell(350 + s * 186, 470, 34, 38, FUR, 9);
  }
};
export class Bear {
  prop: Prop;
  constructor(g: THREE.Object3D) { this.prop = new Prop(g, 700, 600, undefined, 1.1); }
  show(o: BearO = {}) { this.prop.art.draw(JSON.stringify(o), bear(o)); return this; }
  /** feet on footY */
  at(x: number, footY: number, z: number, cam: THREE.Camera, s = 1, roll = 0) { this.prop.at(x, footY + 0.575 * s, z, cam, s, roll); return this; }
}

// ---------------------------------------------------------------- props (paper cards)
const outline = (p: Pen, s: string, x: number, y: number, size: number, fill: string, w = 16) => { const g = p.g; g.font = `900 ${size}px Inter, Arial`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = w; g.strokeStyle = INK; g.strokeText(s, x, y); g.fillStyle = fill; g.fillText(s, x, y); };
/** a sign hung from a rod on two ropes; the card is 700 wide and tagH(lines) tall */
export const tagH = (n: number) => 150 + 120 * n + 40;
export const tag = (lines: string[], bg = "#f3dfae", col = INK) => (p: Pen) => {
  const n = lines.length, h = 120 * n + 10;
  p.poly([[40, 20], [660, 20], [660, 56], [40, 56]], "#8a6244", 9); for (const x of [40, 660]) p.ell(x, 38, 14, 20, "#e8c45a", 6);
  p.stroke([[170, 56], [170, 156]], 9, "#c9a45a"); p.stroke([[530, 56], [530, 156]], 9, "#c9a45a");
  p.poly([[30, 150], [670, 150], [670, 150 + h], [30, 150 + h]], bg, 14);
  lines.forEach((l, i) => text(p, l, 350, 150 + 120 * i + 95, Math.min(n > 1 ? 112 : 130, 590 / (l.length * 0.68)), col));
};
export const tagProp = (g: THREE.Object3D, lines: string[], bg?: string, col?: string) => new Prop(g, 700, tagH(lines.length), tag(lines, bg, col), 1.2);
/** y of the centre of a tag card whose sign face has its bottom at yb (world metres), scale s */
export const tagY = (n: number, yb: number, s: number) => yb + (65 + 60 * n) * SU * s;
export const bang = (p: Pen) => {
  p.ol = 14; const n = 28, pts = (k: number): P2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * P, r = (i % 2 ? 170 : 330 - 30 * rnd(i, 2)) * k; return [350 + r * Math.cos(a), 350 + r * Math.sin(a)] as P2; });
  p.poly(pts(1), "#ffe27a"); p.poly(pts(0.66), "#ffb347", 0); p.g.save(); p.g.translate(350, 380); p.g.rotate(-0.12); outline(p, "BANG", 0, 0, 150, "#fff", 18); p.g.restore();
};
export const lectern = (p: Pen) => {
  p.ol = 11; p.poly([[90, 215], [410, 215], [440, 560], [60, 560]], "#9a6034"); p.poly([[112, 245], [388, 245], [408, 520], [92, 520]], "#b57a46", 7);
  p.poly([[20, 120], [480, 120], [425, 215], [75, 215]], "#b57a46"); p.stroke([[40, 136], [460, 136]], 9, "#e8c45a");
};
export const clockFace = (a: number) => (p: Pen) => {
  p.ol = 12; p.ell(250, 250, 200, 200, "#fbf1d8");
  for (let i = 0; i < 12; i++) { const q = (i / 12) * 2 * P; p.stroke([[250 + 160 * Math.sin(q), 250 - 160 * Math.cos(q)], [250 + 182 * Math.sin(q), 250 - 182 * Math.cos(q)]], 9); }
  p.stroke([[250, 250], [250 + 95 * Math.sin(a / 12), 250 - 95 * Math.cos(a / 12)]], 18); p.stroke([[250, 250], [250 + 150 * Math.sin(a), 250 - 150 * Math.cos(a)]], 12); p.dot(250, 250, 16);
};
export const hotel = (p: Pen) => {
  p.ol = 12; p.poly([[60, 1560], [60, 230], [2040, 230], [2040, 1560]], "#e3c99a"); p.poly([[30, 230], [30, 160], [2070, 160], [2070, 230]], "#b8774a"); p.poly([[600, 50], [1500, 50], [1500, 168], [600, 168]], "#8c2a35"); text(p, "HOTEL", 1050, 148, 110, "#fbf1d8");
  for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) { const x = 150 + c * 270, y = 300 + r * 290, on = rnd(r * 7 + c, 4) < 0.8; p.poly([[x, y], [x + 150, y], [x + 150, y + 210], [x, y + 210]], on ? LIT[(r + c) % 3] : DARKW[0], 9); p.stroke([[x + 75, y], [x + 75, y + 210]], 6); p.poly([[x - 12, y + 210], [x + 162, y + 210], [x + 162, y + 232], [x - 12, y + 232]], "#b8774a", 6); }
  p.poly([[900, 1560], [900, 1210], [1200, 1210], [1200, 1560]], "#5a3a2a"); p.poly([[930, 1560], [930, 1240], [1170, 1240], [1170, 1560]], "#ffd66b", 7);
  p.poly([[780, 1150], [1320, 1150], [1380, 1250], [720, 1250]], "#fbf1d8"); for (let i = 0; i < 6; i += 2) p.poly([[780 + i * 90, 1150], [870 + i * 90, 1150], [850 + i * 100, 1250], [750 + i * 100, 1250]], "#c0353a", 0);
};
export const car = (p: Pen) => {
  p.ol = 11; p.poly([[90, 330], [90, 230], [300, 215], [360, 130], [560, 130], [600, 215], [800, 230], [830, 330], [820, 380], [100, 380]], "#2f6b58");
  p.poly([[600, 215], [760, 215], [760, 150], [620, 150]], "#7a3a2a"); p.poly([[360, 140], [380, 215], [560, 215], [545, 140]], "#cfe9ee", 8); p.stroke([[100, 300], [820, 300]], 7, "#e8c45a");
  p.poly([[240, 380], [700, 380], [700, 410], [240, 410]], "#2b2f3a"); p.ell(850, 270, 26, 34, "#e8c45a", 8);
  for (const x of [240, 680]) { p.ell(x, 405, 96, 96, "#2b2f3a"); p.ell(x, 405, 56, 56, "#e8c45a", 8); for (let i = 0; i < 6; i++) p.stroke([[x, 405], [x + 54 * Math.cos((i / 6) * P), 405 + 54 * Math.sin((i / 6) * P)]], 5); }
};
/** the shooter: a black cut-out with a hat and a question mark for a face (no gun, no aiming) */
export const silhouette = (k: number, hat = true) => (p: Pen) => {
  const C = "#17121c"; p.ol = 0; p.poly([[150, 260], [350, 260], [385, 620], [115, 620]], C); p.stroke([[165, 275], [128, 500]], 38, C); p.stroke([[335, 275], [376, 500]], 38, C);
  p.stroke([[205, 600], [195 - 30 * (k ? 1 : -1), 850]], 46, C); p.stroke([[295, 600], [305 + 30 * (k ? 1 : -1), 850]], 46, C); p.ell(250, 185, 72, 76, C);
  if (hat) { p.poly([[170, 130], [182, 62], [318, 62], [330, 130]], C); p.ell(250, 134, 112, 18, C); }
  outline(p, "?", 250, 222, 120, "#ffd23f", 0);
};
export const hat = (p: Pen) => { p.ol = 0; p.poly([[60, 150], [72, 70], [228, 70], [240, 150]], "#17121c"); p.ell(150, 152, 130, 22, "#17121c"); p.stroke([[75, 130], [225, 130]], 14, "#555065"); };
export const palm = (p: Pen) => {
  p.ol = 12; const S = "#f2c9a0";
  p.poly([[190, 560], [410, 560], [440, 700], [160, 700]], "#34384c");
  for (let i = 0; i < 4; i++) p.line([[200 + i * 68, 380], [175 + i * 80 + (i - 1.5) * 12, 120 - (i === 1 || i === 2 ? 50 : 0)]], S, 58);
  p.line([[140, 450], [50, 330]], S, 58); p.ell(300, 460, 160, 140, S); p.stroke([[220, 440], [300, 470], [380, 440]], 6, "#d9a577");
};
export const caseCard = (p: Pen) => {
  p.ol = 12; p.poly([[40, 70], [660, 70], [680, 350], [20, 350]], "#9fb0bd"); p.poly([[20, 230], [680, 230], [680, 350], [20, 350]], "#8497a6", 0); p.poly([[40, 70], [660, 70], [680, 350], [20, 350]], null, 12);
  p.stroke([[60, 230], [640, 230]], 8); p.stroke([[110, 110], [300, 100]], 14, "#e8f0f6"); p.ell(350, 232, 20, 12, "#e8c45a", 6);
  p.ell(470, 170, 50, 50, INK, 0); p.g.save(); p.g.globalCompositeOperation = "destination-out"; p.g.beginPath(); p.g.arc(470, 170, 34, 0, 2 * P); p.g.fill(); p.g.restore();
};
export const stamp = (p: Pen) => { p.g.save(); p.g.translate(300, 150); p.g.rotate(-0.14); p.ol = 12; p.poly([[-270, -95], [270, -95], [270, 95], [-270, 95]], "#e5f5e7"); outline(p, "HELPED", 0, 40, 130, "#1f8a4c", 0); p.g.restore(); };
export const cross = (p: Pen) => { p.line([[110, 110], [490, 490]], "#d8342c", 90); p.line([[490, 110], [110, 490]], "#d8342c", 90); };
export const arrow = (p: Pen) => { p.ol = 12; p.poly([[20, 160], [420, 160], [420, 60], [680, 210], [420, 360], [420, 260], [20, 260]], "#ffd23f"); outline(p, "?", 200, 250, 170, "#fff", 12); };
export const wad = (p: Pen) => {
  p.ol = 9; for (let i = 6; i >= 0; i--) p.poly([[80 + i * 8, 100 - i * 6], [420 + i * 8, 100 - i * 6], [420 + i * 8, 380 - i * 6], [80 + i * 8, 380 - i * 6]], i % 2 ? "#fbf1d8" : "#efe2c0");
  p.stroke([[250, 100], [250, 380]], 7, "#b9ab90"); for (let i = 0; i < 5; i++) p.stroke([[110, 150 + i * 44], [390 - (i % 3) * 30, 150 + i * 44]], 8, "#b9ab90");
};
export const page = (p: Pen) => {
  p.ol = 11; p.poly([[30, 30], [470, 30], [470, 610], [30, 610]], "#fbf1d8"); for (let i = 0; i < 12; i++) if (i < 3 || i > 6) p.stroke([[80, 90 + i * 44], [420 - (i % 3) * 40, 90 + i * 44]], 8, "#b9ab90");
  p.ell(250, 330, 100, 100, INK, 0); p.g.save(); p.g.globalCompositeOperation = "destination-out"; p.g.beginPath(); p.g.arc(250, 330, 86, 0, 2 * P); p.g.fill(); p.g.restore();
};
const heart = (k: number, cx: number, cy: number): P2[] => Array.from({ length: 40 }, (_, i) => { const t = (i / 40) * 2 * P; return [cx + k * 16 * Math.sin(t) ** 3, cy - k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))] as P2; });
const face = (p: Pen, x: number, y: number, s: number) => { for (const d of [-1, 1]) { p.ell(x + d * 24 * s, y, 11 * s, 13 * s, "#fff", 4); p.dot(x + d * 24 * s, y + 2, 6 * s); } p.arc(x, y + 20 * s, 22 * s, 16 * s, 15, 165, 5); };
/** an x-ray card on a rod: a chest with a small glowing bullet and a heart, both smiling. glow 0..1 */
export const xray = (glow: number) => (p: Pen) => {
  p.ol = 12; const y0 = 150; p.poly([[40, 20], [660, 20], [660, 56], [40, 56]], "#8a6244", 9); p.stroke([[120, 56], [120, y0 + 10]], 9, "#c9a45a"); p.stroke([[580, 56], [580, y0 + 10]], 9, "#c9a45a");
  p.poly([[20, y0], [680, y0], [680, y0 + 880], [20, y0 + 880]], "#fbf1d8", 14); p.poly([[60, y0 + 80], [640, y0 + 80], [640, y0 + 820], [60, y0 + 820]], "#0f4a5c", 10); text(p, "X-RAY", 350, y0 + 62, 56);
  p.line([[350, y0 + 150], [350, y0 + 760]], "#bfeaf2", 24);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) p.line([[350 + s * 14, y0 + 250 + i * 100], [350 + s * 120, y0 + 235 + i * 100], [350 + s * 230, y0 + 290 + i * 100 + i * 8]], "#bfeaf2", 18);
  for (const s of [-1, 1]) p.line([[350 + s * 14, y0 + 175], [350 + s * 150, y0 + 190], [350 + s * 250, y0 + 230]], "#bfeaf2", 18);
  const gx = 470, gy = y0 + 500, g = p.g, r = g.createRadialGradient(gx, gy, 10, gx, gy, 120 + 50 * glow); r.addColorStop(0, `rgba(255,226,122,${0.55 + 0.4 * glow})`); r.addColorStop(1, "rgba(255,226,122,0)"); g.fillStyle = r; g.fillRect(gx - 200, gy - 200, 400, 400);
  p.poly(heart(5.2, 240, y0 + 500), "#ff6f8e", 9); face(p, 240, y0 + 495, 0.8);
  p.poly([[432, gy + 110], [432, gy - 40], [450, gy - 90], [470, gy - 110], [490, gy - 90], [508, gy - 40], [508, gy + 110]], "#e8b24a", 9); p.stroke([[432, gy + 70], [508, gy + 70]], 7, "#b3202e"); face(p, 470, gy - 10, 0.75);
};
export const chairBack = (p: Pen) => { p.ol = 12; p.poly([[120, 780], [110, 200], [160, 90], [440, 90], [490, 200], [480, 780]], "#8a5a34"); for (const x of [200, 300, 400]) p.stroke([[x, 130], [x, 760]], 12, "#6a4226"); p.poly([[60, 440], [140, 420], [140, 480], [60, 500]], "#a56a3c", 9); p.poly([[460, 420], [540, 440], [540, 500], [460, 480]], "#a56a3c", 9); };
export const rockers = (p: Pen) => { p.ol = 11; for (const s of [-1, 1]) p.line([[300 + s * 150, 60], [300 + s * 150, 150]], "#6a4226", 24); p.poly([[110, 30], [490, 30], [490, 80], [110, 80]], "#a56a3c"); p.line(Array.from({ length: 21 }, (_, i) => [60 + i * 24, 140 + 90 * Math.sin((i / 20) * P)] as P2), "#6a4226", 26); };
export const bulletSide = (p: Pen) => { p.ol = 9; p.poly([[20, 40], [110, 40], [150, 60], [110, 80], [20, 80]], "#e8b24a"); p.stroke([[50, 40], [50, 80]], 8, "#b3202e"); };
export const block = (letter: string, col: string) => (p: Pen) => { p.ol = 12; p.poly([[30, 30], [370, 30], [370, 370], [30, 370]], col); p.poly([[50, 50], [350, 50], [350, 90], [50, 90]], "#ffffff22", 0); outline(p, letter, 200, 290, 250, "#fff", 18); };
export const zzz = (p: Pen) => { outline(p, "Z", 90, 200, 150, "#fff", 18); outline(p, "z", 200, 130, 110, "#fff", 14); outline(p, "z", 280, 70, 80, "#fff", 12); };
export const lens = (p: Pen) => {
  p.line([[300, 360], [90, 560]], "#7a4a2e", 46); p.ell(360, 240, 170, 170, "#e8c45a", 14); p.g.save(); p.g.globalCompositeOperation = "destination-out"; p.g.beginPath(); p.g.arc(360, 240, 136, 0, 2 * P); p.g.fill(); p.g.restore(); p.arc(360, 240, 120, 120, 200, 260, 12, "#ffffff");
};

/** a strip of paper that unrolls across the floor from (x, z0) toward the camera */
export class Roll {
  strip: THREE.Mesh; curl: THREE.Mesh; map: THREE.CanvasTexture;
  constructor(parent: THREE.Object3D) {
    const c = cv(256, 256), g = c.getContext("2d")!; g.fillStyle = "#fbf1d8"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#b9ab90"; for (let i = 0; i < 5; i++) g.fillRect(26, 34 + i * 44, 204 - (i % 3) * 44, 12); g.strokeStyle = "#241726"; g.lineWidth = 10; g.strokeRect(0, 0, 256, 256);
    this.map = tex(c, [1, 1]); this.strip = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ map: this.map, side: THREE.DoubleSide, color: "#d9cfb4" })); this.strip.rotation.x = P / 2;
    this.curl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.64, 20), new THREE.MeshBasicMaterial({ color: "#e4d8bb" })); this.curl.rotation.z = P / 2; parent.add(this.strip, this.curl);
  }
  set(x: number, z0: number, len: number) { len = Math.max(0.02, len); this.strip.position.set(x, 0.012, z0); this.strip.scale.set(1, len, 1); this.map.repeat.set(1, len); this.curl.position.set(x, 0.11, z0 + len); }
}

/** 50 thin pages standing in a row along x, each with the same hole; flip(i, angle) tips a page toward +x */
export class Pages {
  g = new THREE.Group(); pages: THREE.Mesh[] = []; gap = 0.02; bullet = new THREE.Group();
  constructor(parent: THREE.Object3D, public n = 50) {
    const sh = new THREE.Shape(); sh.moveTo(-0.3, 0); sh.lineTo(0.3, 0); sh.lineTo(0.3, 0.8); sh.lineTo(-0.3, 0.8); sh.closePath(); const hole = new THREE.Path(); hole.absarc(0, 0.45, 0.055, 0, 2 * P, true); sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.008, bevelEnabled: false, curveSegments: 14 }); geo.rotateY(P / 2);
    const edges = new THREE.EdgesGeometry(geo), lm = new THREE.LineBasicMaterial({ color: INK });
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: i % 2 ? "#fbf1d8" : "#e9dbb4" })); m.add(new THREE.LineSegments(edges, lm)); m.position.x = (i - (n - 1) / 2) * this.gap; this.g.add(m); this.pages.push(m); }
    const prof = [[0, -0.1], [0.034, -0.1], [0.036, 0.0], [0.03, 0.05], [0.017, 0.092], [0, 0.115]].map(([r, y]) => new THREE.Vector2(r, y)), b = new THREE.Mesh(new THREE.LatheGeometry(prof, 20), new THREE.MeshStandardMaterial({ color: "#e8b24a", roughness: 0.4 }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.009, 8, 20), new THREE.MeshStandardMaterial({ color: "#b3202e", roughness: 0.6 })); ring.rotation.x = P / 2; ring.position.y = -0.07; b.add(ring); b.rotation.z = -P / 2; this.bullet.add(b);
    this.g.add(this.bullet); this.g.scale.setScalar(1.25); parent.add(this.g);
  }
  at(x: number, y: number, z: number) { this.g.position.set(x, y, z); return this; }
  /** x of page i inside the group */
  px(i: number) { return (i - (this.n - 1) / 2) * this.gap; }
  flip(i: number, a: number) { this.pages[i].rotation.z = -a; }
}
export const pedestal = (g: THREE.Object3D, x: number, z: number) => { const m = slab(1.6, 0.3, 1.0, "#a56a3c", x, 0.15, z); g.add(m); g.add(slab(1.7, 0.04, 1.1, "#c9884f", x, 0.32, z)); return m; };
