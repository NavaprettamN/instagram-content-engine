// St. Louis, 1904: a dusty country road, an orchard, and the stadium. Builds on the sky, lawn, hills and trees of Town.
import * as THREE from "three";
import { Art, cardMesh, SU } from "../lib/cards";
import { INK, Pen } from "../lib/toon";
import { box, cyl, grp, rnd } from "../emu-war/world";
import { Town } from "../dancing-plague/town";

export type Place = "road" | "orchard" | "stadium";
const flat = (w: number, d: number, c: string, y: number, z = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color: c, roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(0, y, z); m.receiveShadow = true; return m; };
const ball = (r: number, c: string, x: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 })); m.position.set(x, y, z); m.castShadow = true; return m; };
const appleTree = (i: number) => { const g = grp(cyl(0.16, 0.24, 1.7, "#7a5238", 0, 0.85, 0, 9)); for (let j = 0; j < 5; j++) g.add(ball(0.85 + 0.25 * rnd(i, j), j % 2 ? "#5f8f48" : "#6f9f50", (rnd(i, j + 5) - 0.5) * 1.7, 2.3 + 0.9 * rnd(i, j + 9), (rnd(i, j + 13) - 0.5) * 1.2)); for (let j = 0; j < 14; j++) g.add(ball(0.11, "#d8362e", (rnd(i, j + 20) - 0.5) * 2.6, 1.9 + 1.5 * rnd(i, j + 40), 0.85 + 0.35 * rnd(i, j + 60))); return g; };
export const STEP = { n: 7, h: 0.75, d: 1.15, z: -7 };

export class Fair extends Town {
  constructor(scene: THREE.Scene, names: Place[]) {
    super(scene, names);
    const road = new THREE.Group(), orch = new THREE.Group(), stad = new THREE.Group();
    road.add(flat(400, 5.6, "#d3b184", 0.02)); for (const z of [-1.2, 1.2]) road.add(flat(400, 0.45, "#bd996c", 0.03, z));
    for (let i = -14; i <= 14; i++) road.add(cyl(0.07, 0.08, 1.15, "#8a6a4a", i * 2.4, 0.57, -4.2, 8)); for (const y of [0.5, 0.95]) road.add(box(70, 0.09, 0.05, "#a3805a", 0, y, -4.2));
    for (let i = 0; i < 7; i++) { const t = appleTree(i); t.position.set((i - 3) * 3.3 + 0.5 * rnd(i), 0, -2.8 - (i % 2) * 2.6); orch.add(t); }
    stad.add(flat(200, 60, "#c98f68", 0.02)); for (let i = 0; i < 5; i++) stad.add(flat(200, 0.07, "#fff4e0", 0.03, -4 + i * 2));
    for (let r = 0; r < STEP.n; r++) stad.add(box(46, STEP.h * (r + 1), STEP.d, r % 2 ? "#a97f58" : "#b98d62", 0, (STEP.h * (r + 1)) / 2, STEP.z - r * STEP.d));
    stad.add(box(46, 0.9, 0.12, "#f3ead2", 0, 0.45, STEP.z + 0.75)); for (let i = 0; i < 24; i++) stad.add(box(0.95, 0.5, 0.05, ["#c0353a", "#f6ead0", "#3a5a9a"][i % 3], (i - 11.5) * 1.9, 0.5, STEP.z + 0.84));
    for (let i = 0; i < 9; i++) { const x = (i - 4) * 4.4, z = STEP.z - STEP.n * STEP.d; stad.add(cyl(0.07, 0.07, 9, "#e9dcc0", x, 4.5, z, 8), box(1.5, 0.85, 0.05, ["#c0353a", "#e8b53a", "#3a5a9a"][i % 3], x + 0.78, 8.5, z)); }
    Object.assign(this.sets, { road, orchard: orch, stadium: stad }); this.root.add(road, orch, stad);
  }
  update(f: number, i: number, L: number) { super.update(f, i, L); this.sets.country.visible = this.names[i] !== "stadium"; }
}

/** an open 1904 motor car, nose toward +x; riders stand at y RIDE behind its side panel */
export const RIDE = 0.3;
export const car = (c = "#a8323a") => {
  const g = new THREE.Group(), body = new THREE.Group(), wheels: THREE.Object3D[] = [], brass = "#d9a83a";
  body.add(box(2.5, 0.75, 1.3, c, -0.35, 0.85, 0.1), box(1.15, 0.6, 1.1, c, 1.35, 0.8, 0.1), box(0.1, 0.62, 0.95, brass, 1.95, 0.82, 0.1), box(3.9, 0.12, 1.4, "#3a2f33", 0.1, 0.45, 0.1), box(2.5, 0.08, 0.06, brass, -0.35, 1.2, 0.77));
  const back = box(0.2, 0.75, 1.3, "#4a2a2c", -1.6, 1.4, 0.1); body.add(back);
  const st = cyl(0.03, 0.03, 0.75, brass, 0.95, 1.4, 0.1, 8); st.rotation.z = 0.6; const wh = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.04, 8, 24), new THREE.MeshStandardMaterial({ color: "#3a2f33" })); wh.position.set(0.72, 1.68, 0.1); wh.rotation.set(0, Math.PI / 2, 0); body.add(st, wh);
  for (const z of [-0.35, 0.55]) { const l = cyl(0.15, 0.12, 0.2, "#ffe9a8", 2.08, 1.15, z); l.rotation.z = Math.PI / 2; body.add(l); }
  for (const x of [-1.25, 1.35]) for (const z of [-0.65, 0.88]) { const w = new THREE.Group(), t = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.08, 10, 30), new THREE.MeshStandardMaterial({ color: "#f0e6d0", roughness: 1 })); t.castShadow = true; w.add(t); for (let k = 0; k < 5; k++) { const s = box(0.88, 0.05, 0.05, brass); s.rotation.z = (k * Math.PI) / 5; w.add(s); } w.position.set(x, 0.53, z); wheels.push(w); g.add(w); }
  g.add(body); g.userData = { body, wheels }; return g;
};

/** a standing paper prop: w x h design units, drawn once (or again when draw() is called with a new key) */
export class Prop {
  art: Art; mesh: THREE.Mesh;
  constructor(parent: THREE.Object3D, w: number, h: number, fn?: (p: Pen) => void, k = 1.3) { this.art = new Art(w, h, k); this.mesh = cardMesh(new THREE.PlaneGeometry(w * SU, h * SU), this.art.mat); parent.add(this.mesh); if (fn) this.art.draw("x", fn); }
  at(x: number, y: number, z: number, cam: THREE.Camera, s = 1, roll = 0) { this.mesh.visible = s > 0.02; this.mesh.position.set(x, y, z); this.mesh.rotation.set(0, Math.atan2(cam.position.x - x, cam.position.z - z), roll, "YXZ"); this.mesh.scale.setScalar(Math.max(0.01, s)); return this; }
}
export const text = (p: Pen, s: string, x: number, y: number, size: number, fill = INK, rim = 0) => { const g = p.g; g.font = `900 ${size}px Inter, Arial`; g.textAlign = "center"; g.lineJoin = "round"; if (rim) { g.lineWidth = rim; g.strokeStyle = INK; g.strokeText(s, x, y); } g.fillStyle = fill; g.fillText(s, x, y); };
export const bottle = (p: Pen) => {
  p.poly([[125, 30], [195, 30], [195, 80], [125, 80]], "#c9a06a", 11); p.poly([[135, 80], [185, 80], [188, 150], [255, 205], [255, 480], [65, 480], [65, 205], [132, 150]], "#4f8a5a", 13);
  p.poly([[78, 235], [242, 235], [242, 455], [78, 455]], "#fff4dc", 8); p.ell(160, 305, 50, 46, INK, 0); p.poly([[132, 335], [188, 335], [184, 372], [136, 372]], INK, 0); for (const s of [-1, 1]) p.ell(160 + s * 20, 306, 13, 15, "#fff4dc", 0); for (const x of [148, 160, 172]) p.stroke([[x, 350], [x, 370]], 5, "#fff4dc"); text(p, "POISON", 160, 430, 40, "#c0282a");
};
export const egg = (p: Pen) => { p.ell(120, 140, 78, 100, "#fff6e6", 12); p.ell(96, 100, 16, 26, "#ffffff", 0, 0, 360, 20); };
export const brandy = (p: Pen) => { p.poly([[110, 25], [170, 25], [170, 150], [215, 210], [215, 480], [65, 480], [65, 210], [110, 150]], "#8a4a24", 13); p.poly([[75, 270], [205, 270], [205, 410], [75, 410]], "#f6e2b0", 8); text(p, "BRANDY", 140, 355, 32); };
export const medal = (p: Pen) => { p.poly([[70, 10], [130, 10], [165, 150], [115, 150]], "#c0353a", 9); p.poly([[230, 10], [170, 10], [135, 150], [185, 150]], "#3a5a9a", 9); p.ell(150, 215, 78, 78, "#f2c02e", 12); p.ell(150, 215, 54, 54, null, 6); text(p, "1", 150, 248, 92, "#8a5a10"); };
/** a running dog facing screen-right, 420 x 300; k = stride phase */
export const dog = (p: Pen, k: number, c: string) => {
  const s = Math.sin(k * 6.283), q = Math.cos(k * 6.283);
  for (const [x, d, o] of [[125, s, 0], [285, -s, 0], [145, q, 1], [300, -q, 1]] as const) p.line([[x, 185], [x + 34 * d, 230], [x + 62 * d, 268 - 16 * Math.abs(d)]], o ? "#6a4630" : c, 19);
  p.line([[95, 150], [50, 105], [38, 60 + 14 * s]], c, 17); p.poly([[85, 135], [130, 112], [290, 112], [325, 145], [310, 200], [250, 212], [120, 205], [85, 180]], c, 11);
  p.ell(332, 105, 52, 45, c, 11); p.poly([[355, 98], [412, 104], [408, 124], [355, 130]], c, 9); p.poly([[355, 130], [402, 136 + 10 * Math.abs(s)], [388, 150 + 10 * Math.abs(s)], [350, 142]], "#8a2a2a", 7); p.ell(410, 103, 10, 9, INK, 0); p.ell(346, 92, 9, 11, INK, 0); p.poly([[300, 78], [282, 128], [312, 138], [328, 88]], "#6a4630", 9);
};
