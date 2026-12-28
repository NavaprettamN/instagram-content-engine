// Set for the Great Hedge: a green plain, a table with an old map of India, a 3D thorn hedge that can grow, and paper props.
import * as THREE from "three";
import { INK, Pen } from "../lib/toon";
import { rnd, World, box } from "../emu-war/world";
import { smooth, text } from "../emu-war-long/props";

type P2 = [number, number];
const mat = (c: string, flat = false) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: flat });

/** outdoors by default; shots with set "table" get a wooden table in a dark room instead */
export class Land {
  root: THREE.Group; w: World; out: THREE.Object3D[]; table = new THREE.Group();
  constructor(scene: THREE.Scene, public shots: { set?: string }[]) {
    this.w = new World(scene); this.root = this.w.root; this.out = this.root.children.filter((o) => !(o as THREE.Light).isLight && o !== this.w.sun.target);
    const a = new THREE.Color("#7fa04a"), b = new THREE.Color("#b9bf62"), t = new THREE.Color();
    for (const o of this.out) { const m = o as THREE.Mesh, c = m.geometry?.attributes.color; if (!c) continue; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); t.copy(a).lerp(b, 0.5 + 0.3 * Math.sin(x * 0.2 + Math.sin(z * 0.12) * 2) + 0.2 * rnd(i)); c.setXYZ(i, t.r, t.g, t.b); } c.needsUpdate = true; }
    const top = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mat("#7a4a2e")); top.rotation.x = -Math.PI / 2; top.position.y = -0.03; top.receiveShadow = true; this.table.add(top);
    for (let i = 0; i < 22; i++) this.table.add(box(0.05, 0.012, 80, "#5c3522", (i - 11) * 1.7, -0.022, 0));
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), mat("#3d5a5c")); wall.position.set(0, 10, -26); this.table.add(wall);
    this.table.visible = false; this.root.add(this.table);
  }
  update(f: number, i: number, L: number) { const on = this.shots[i].set === "table"; this.table.visible = on; for (const o of this.out) o.visible = !on; this.w.update(f, new THREE.Vector3(0, 0, -1), L); const st = this.shots[i].set === "storm"; this.w.fog.color.set(on ? "#3d5a5c" : st ? "#6f8088" : L > 0.5 ? "#d9c7a0" : "#cfe3b8"); if (st) { this.w.skyU.top.value.set("#26323c"); this.w.skyU.bot.value.set("#6f8088"); this.w.sun.intensity = 1.5; this.w.sun.color.set("#c4d6e6"); } }
}

const GREENS = ["#3f7a3a", "#4f8f3f", "#2f6636", "#6aa548", "#3a7044"].map((c) => new THREE.Color(c)), DRY = ["#a8824a", "#8f6b3c", "#c09a5a"].map((c) => new THREE.Color(c));
/** a hedge along x, centred on the origin; grow(k) sets its height at each place along it (0 to 1) */
export class Hedge {
  g = new THREE.Group(); leaf: THREE.InstancedMesh; thorn: THREE.InstancedMesh; key = "";
  constructor(parent: THREE.Object3D, public len: number, public h: number, public d: number, public n: number, public r = 0.36, dry = false, thorns = 1.2) {
    this.leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat("#ffffff", true), n); this.thorn = new THREE.InstancedMesh(new THREE.ConeGeometry(0.09, 1, 5), mat("#f7ecc8"), Math.round(n * thorns));
    for (let i = 0; i < n; i++) this.leaf.setColorAt(i, (dry ? DRY : GREENS)[Math.floor(rnd(i, 4) * (dry ? 3 : 5))]);
    for (const m of [this.leaf, this.thorn]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.g.add(m); }
    parent.add(this.g); this.grow(() => 1, "1");
  }
  grow(k: (u: number, i: number) => number, key: string) {
    if (key === this.key) return this; this.key = key;
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), { len, h, d, r } = this, up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < this.n; i++) { const u = rnd(i, 1), v = rnd(i, 2), q = Math.max(0, k(u, i)), s = r * (0.75 + 0.6 * rnd(i, 5)) * Math.min(1, q * 1.4), nz = (rnd(i, 3) - 0.5) * (1 - 0.35 * v); this.leaf.setMatrixAt(i, M.compose(new THREE.Vector3((u - 0.5) * len, (r * 0.4 + v * (h - r)) * q, nz * d), Q.setFromEuler(E.set(i, i * 2, i * 3)), new THREE.Vector3(s, s, s))); }
    for (let i = 0; i < this.thorn.count; i++) { const u = rnd(i, 11), v = rnd(i, 12), q = Math.max(0, k(u, i)), side = i % 3 === 0 ? 0 : i % 2 ? 1 : -1, dir = side ? new THREE.Vector3((rnd(i, 13) - 0.5) * 1.2, (rnd(i, 14) - 0.3) * 1.1, side) : new THREE.Vector3((rnd(i, 13) - 0.5) * 1.3, 1, (rnd(i, 14) - 0.5) * 1.3), s = r * Math.min(1, q);
      const p = side ? new THREE.Vector3((u - 0.5) * len, (r + v * (h - r)) * q, side * (d * 0.5 * (1 - 0.35 * v) + r * 0.75)) : new THREE.Vector3((u - 0.5) * len, (h + r * 0.5) * q, (rnd(i, 15) - 0.5) * d * 0.6); this.thorn.setMatrixAt(i, M.compose(p, Q.setFromUnitVectors(up, dir.normalize()), new THREE.Vector3(s, s * 1.25, s))); }
    this.leaf.instanceMatrix.needsUpdate = this.thorn.instanceMatrix.needsUpdate = true; return this;
  }
  at(x: number, y: number, z: number, ry = 0) { this.g.position.set(x, y, z); this.g.rotation.y = ry; return this; }
}

// ---- the old map: coast only, no borders. Units: 30 per degree
const pt = (lon: number, lat: number): P2 => [(lon - 60) * 30, (38 - lat) * 33];
const COAST: P2[] = ([[59, 25.4], [63, 25.2], [66.7, 24.9], [68.2, 23.6], [70, 22.9], [69, 22.2], [70.4, 20.9], [71.6, 21.1], [72.5, 22], [72.8, 20], [73.2, 17.2], [74.1, 14.8], [75, 12.4], [76.2, 10], [77.5, 8.1], [78.3, 9], [79.6, 10.4], [79.9, 12], [80.2, 13.6], [80.1, 15.3], [81.8, 16.2], [84.4, 18.7], [86.6, 20.1], [87.1, 21.5], [89, 21.7], [90.8, 22.4], [92, 21.6], [93.8, 19.4], [94.4, 16.2], [96.6, 16.8], [98, 14], [99, 10], [101, 8]] as P2[]).map(([a, b]) => pt(a, b));
const ROUTE: P2[] = ([[72.6, 34], [71.2, 32], [71.6, 30.2], [74, 30.4], [76, 29.1], [77.2, 28.3], [78.2, 27.1], [79, 26.4], [78.6, 25.2], [78.2, 23.8], [77.6, 22.6], [76.6, 21.4], [78.6, 20.8], [80.6, 20.9], [82.4, 21.2], [84.2, 20.9]] as P2[]).map(([a, b]) => pt(a, b));
export const MAPW = 1200, MAPH = 1056, MS = 0.0075;
const toWorld = ([x, y]: P2) => new THREE.Vector3((x - MAPW / 2) * MS, 0, (y - MAPH / 2) * MS);
export const mapTable = (g: THREE.Object3D) => {
  const cv = document.createElement("canvas"); cv.width = 2400; cv.height = 2112; const c = cv.getContext("2d")!; c.scale(2, 2); const p = new Pen(c); p.ol = 6;
  p.poly([[0, 0], [MAPW, 0], [MAPW, MAPH], [0, MAPH]], "#9ec7c4", 0); p.poly([[-20, -20], ...COAST, [1230, -20]], "#f0d9a0", 9);
  for (let i = 0; i < 15; i++) { const [x, y] = pt(74 + i * 1.6, 34.2 - 6.6 * Math.sin(Math.min(1, i / 9) * 1.4) + 0.4 * (i % 2)); p.poly([[x - 26, y + 24], [x, y - 24], [x + 26, y + 24]], "#d3b98a", 6); p.poly([[x - 9, y - 6], [x, y - 24], [x + 9, y - 6]], "#ffffff", 0); }
  for (const [a, b] of [[64, 16], [90, 13], [66, 10]]) { const [x, y] = pt(a, b); p.stroke([[x, y], [x + 20, y - 12], [x + 40, y], [x + 60, y - 12], [x + 80, y]], 5, "#5f9a98"); }
  p.poly([[14, 14], [MAPW - 14, 14], [MAPW - 14, MAPH - 14], [14, MAPH - 14]], null, 10);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(MAPW * MS, MAPH * MS), new THREE.MeshStandardMaterial({ map: tex, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.y = 0.01; m.receiveShadow = true; g.add(m);
};
/** the hedge on the map, up to share k of the way */
export class MapHedge {
  curve = new THREE.CatmullRomCurve3(ROUTE.map(toWorld)); m: THREE.InstancedMesh;
  constructor(g: THREE.Object3D, public n = 420) { this.m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), mat("#ffffff", true), n); this.m.castShadow = true; this.m.frustumCulled = false; for (let i = 0; i < n; i++) this.m.setColorAt(i, GREENS[i % 5]); g.add(this.m); }
  grow(k: number) { const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); for (let i = 0; i < this.n; i++) { const u = i / this.n, p = this.curve.getPointAt(u), s = 0.14 * (0.8 + 0.5 * rnd(i)) * Math.max(0.0001, Math.min(1, (k - u) * 14)); this.m.setMatrixAt(i, M.compose(new THREE.Vector3(p.x + (rnd(i, 1) - 0.5) * 0.16, s * 0.9 + 0.12 * rnd(i, 2) * Math.min(1, s * 9), p.z + (rnd(i, 3) - 0.5) * 0.16), q.setFromEuler(e.set(i, i, i)), new THREE.Vector3(s, s * 1.2, s))); } this.m.instanceMatrix.needsUpdate = true; return this.curve.getPointAt(Math.max(0, Math.min(1, k))); }
}

// ---- paper props (600 x 600 unless noted)
export const sack = (p: Pen) => { p.poly(smooth([[150, 520], [120, 330], [210, 190], [300, 170], [390, 190], [480, 330], [450, 520], [300, 548]]), "#d8a868", 14); p.poly([[235, 185], [215, 95], [300, 120], [385, 95], [365, 185]], "#d8a868", 13); p.stroke([[225, 188], [375, 188]], 20, "#a8683c"); text(p, "SALT", 300, 410, 104); };
export const heap = (p: Pen) => { p.poly(smooth([[30, 540], [150, 400], [240, 230], [300, 170], [370, 240], [460, 400], [570, 540], [300, 560]]), "#fbfaf4", 14); for (const [x, y] of [[250, 330], [340, 300], [220, 450], [400, 460], [310, 410]]) p.stroke([[x, y], [x + 28, y + 20]], 8, "#c9d3d6"); };
export const shaker = (p: Pen) => { p.poly([[190, 240], [410, 240], [450, 560], [150, 560]], "#eef4f6", 15); p.poly([[180, 240], [215, 120], [385, 120], [420, 240]], "#aab4bd", 14); for (const x of [255, 300, 345]) p.ell(x, 165, 10, 10, INK, 0); text(p, "SALT", 300, 520, 76); for (const x of [250, 350]) { p.ell(x, 335, 25, 31, "#ffffff", 9); p.ell(x, 342, 10, 13, INK, 0); } p.ell(300, 415, 15, 19, INK, 0); };
export const fries = (p: Pen) => { for (let i = 0; i < 9; i++) { const x = 165 + i * 32, t = 60 + 90 * rnd(i, 2), l = (i - 4) * 9; p.poly([[x - 17, 400], [x - 17 + l, t], [x + 17 + l, t], [x + 17, 400]], i % 2 ? "#ffd75a" : "#f6c23c", 10); } p.poly([[120, 300], [210, 345], [300, 355], [390, 345], [480, 300], [440, 565], [160, 565]], "#d8392e", 14); p.ell(300, 455, 52, 52, "#ffd23f", 9); };
export const ant = (k: number) => (p: Pen) => { const C = "#f6ead0"; for (let i = 0; i < 3; i++) { const s = (i + k) % 2 ? 22 : -22; p.stroke([[250 + i * 55, 360], [220 + i * 65 + s, 440], [205 + i * 70 + s * 1.6, 520]], 13); } p.ell(150, 330, 115, 82, C, 14); p.ell(300, 330, 62, 54, C, 13); p.ell(425, 300, 82, 76, "#e8b878", 14); p.stroke([[450, 235], [500, 150 + 14 * k]], 11); p.stroke([[420, 230], [440, 140 - 14 * k]], 11); p.ell(440, 285, 23, 27, "#ffffff", 8); p.ell(447, 288, 10, 12, INK, 0); p.poly([[490, 320], [560, k ? 300 : 325], [515, 345]], "#a8683c", 9); p.poly([[485, 345], [550, k ? 385 : 360], [500, 365]], "#a8683c", 9); };
export const sapling = (p: Pen) => { p.stroke([[300, 560], [300, 300]], 20, "#7a5238"); for (const [x, y, r] of [[220, 330, 70], [380, 320, 72], [300, 220, 90]]) p.ell(x, y, r, r * 0.85, "#4f8f3f", 13); };
export const book = (p: Pen) => { p.poly([[40, 150], [300, 190], [560, 150], [560, 500], [300, 540], [40, 500]], "#8c2a35", 15); p.poly([[70, 170], [300, 208], [300, 510], [70, 472]], "#fbf1d8", 9); p.poly([[530, 170], [300, 208], [300, 510], [530, 472]], "#f3e4bd", 9); };
export const lens = (p: Pen) => { p.line([[390, 390], [540, 550]], "#7a4a2e", 46); p.ell(260, 260, 170, 170, "#cfe9ee", 34); p.ell(260, 260, 170, 170, null as never, 14); p.stroke([[180, 210], [230, 160]], 16, "#ffffff"); };
export const board = (lines: string[], bg: string, col = INK) => (p: Pen) => { for (const x of [150, 450]) p.line([[x, 300], [x, 590]], "#8a6244", 34); p.poly([[30, 40], [570, 40], [570, 360], [30, 360]], bg, 16); lines.forEach((l, i) => text(p, l, 300, (lines.length > 1 ? 172 : 240) + i * 128, Math.min(130, 860 / l.length), col)); };
