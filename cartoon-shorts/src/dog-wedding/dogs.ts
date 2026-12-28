// Dogs in wedding clothes: sitting (front view, for acting) and walking (side view, for processions), in the ink style of toon.ts.
import * as THREE from "three";
import { Art, cardGeo, cardMesh, stand } from "../lib/cards";
import { INK, Pen, shade } from "../lib/toon";

type P2 = [number, number];
const GOLD = "#f0bd3a";
export type DogOpts = {
  fur?: string; coat?: string; trim?: string; veil?: string; turban?: string; bracelets?: boolean; necklace?: boolean; tikka?: boolean;
  mood?: "happy" | "calm" | "smug" | "sad" | "shock"; blink?: boolean; tongue?: boolean; tilt?: number; wag?: number; look?: number; phone?: boolean;
};
const rotated = (p: Pen, deg: number, cx: number, cy: number, fn: () => void) => { p.g.save(); p.g.translate(cx, cy); p.g.rotate((deg * Math.PI) / 180); p.g.translate(-cx, -cy); fn(); p.g.restore(); };
const flowers = (p: Pen, x0: number, x1: number, y0: number, y1: number, col: string, step = 52) => { for (let y = y0, r = 0; y < y1; y += step * 0.8, r++) for (let x = x0 + (r % 2) * step * 0.5; x < x1; x += step) { for (let i = 0; i < 4; i++) p.dot(x + 8 * Math.cos(i * 1.571), y + 8 * Math.sin(i * 1.571), 6, col); p.dot(x, y, 4, "#fff3d0"); } };

/** 760 x 960, soles at y = 925, centre x = 380 */
export const dogSit = (p: Pen, o: DogOpts) => {
  const F = o.fur ?? "#e0a552", D = shade(F, 0.78), L = "#f8e3bd", m = o.mood ?? "happy", w = o.wag ?? 0; p.ol = 11;
  p.line([[500, 830], [600, 800 + 10 * w], [650 + 22 * w, 690]], F, 44); // tail
  if (o.veil) p.poly([[230, 150], [530, 150], [610, 480], [650, 860], [110, 860], [150, 480]], o.veil, 12);
  p.ell(238, 830, 92, 88, F); p.ell(522, 830, 92, 88, F);
  const body: P2[] = [[250, 420], [510, 420], [560, 620], [545, 860], [215, 860], [200, 620]];
  p.poly(body, F, 12); p.ell(380, 590, 92, 130, L, 0);
  if (o.coat) { const c: P2[] = [[240, 470], [320, 520], [440, 520], [520, 470], [570, 640], [560, 800], [200, 800], [190, 640]]; p.poly(c, o.coat, 12); p.clip(c, () => { flowers(p, 180, 590, 560, 770, o.trim ?? GOLD); p.g.fillStyle = o.trim ?? GOLD; p.g.fillRect(180, 772, 400, 30); p.g.fillRect(366, 500, 28, 300); }); p.poly(c, null, 12); }
  for (const s of [-1, 1]) { p.line([[380 + s * 66, 690], [380 + s * 70, 890]], F, 62); p.ell(380 + s * 74, 900, 52, 28, L, 10); for (const d of [-16, 14]) p.stroke([[380 + s * 74 + d, 892], [380 + s * 74 + d, 912]], 6); if (o.bracelets) { p.band([[380 + s * 70 - 40, 806], [380 + s * 70 + 40, 806]], GOLD, 26, 7); p.band([[380 + s * 70 - 40, 848], [380 + s * 70 + 40, 848]], GOLD, 18, 6); } }
  if (o.necklace) { for (let i = 0; i <= 10; i++) { const a = Math.PI * (i / 10); p.ell(380 + 142 * Math.cos(a), 442 + 108 * Math.sin(a), 16, 16, GOLD, 6); } p.ell(380, 572, 28, 32, "#c8342f", 9); }
  rotated(p, o.tilt ?? 0, 380, 420, () => {
    const lx = (o.look ?? 0) * 14;
    p.ell(380, 290, 172, 158, F, 13);
    p.poly([[372, 140], [420, 150], [404, 250], [380, 272], [356, 250], [340, 150]], shade(F, 1.12), 0);
    for (const s of [-1, 1]) p.poly([[380 + s * 116, 172], [380 + s * 196, 190], [380 + s * 226, 310], [380 + s * 200, 414], [380 + s * 158, 392], [380 + s * 146, 280]], D, 12);
    p.ell(380 + lx, 356, 98, 74, L, 10);
    if (o.tongue) { p.poly([[352 + lx, 396], [410 + lx, 396], [408 + lx, 458], [381 + lx, 478], [354 + lx, 458]], "#ee7f86", 9); p.stroke([[381 + lx, 402], [381 + lx, 448]], 5, "#c8545e"); }
    if (m === "sad") p.arc(380 + lx, 412, 34, 20, 200, 340, 9); else { p.arc(352 + lx, 372, 29, 26, 10, 170, 9); p.arc(409 + lx, 372, 29, 26, 10, 170, 9); }
    p.ell(380 + lx, 326, 33, 24, INK, 0); p.ell(371 + lx, 317, 9, 5, "#8a7a88", 0);
    for (const s of [-1, 1]) { const x = 380 + s * 74 + lx, y = 262;
      if (o.blink || (m === "happy" && o.tongue && o.blink !== false && false)) p.arc(x, y - 4, 25, 17, 20, 160, 10);
      else { p.ell(x, y, 27, m === "shock" ? 33 : 29, "#fffaf0", 8); p.dot(x + lx * 0.5, y + 2, m === "shock" ? 11 : 20); p.dot(x + lx * 0.5 - 7, y - 7, 7, "#fff"); if (m === "smug" || m === "calm") { p.g.fillStyle = F; p.g.fillRect(x - 33, y - 36, 66, m === "smug" ? 34 : 22); p.stroke([[x - 30, y - (m === "smug" ? 2 : 14)], [x + 30, y - (m === "smug" ? 2 : 14)]], 9); } }
      const by = m === "sad" ? [-52, -36] : m === "shock" ? [-66, -66] : [-46, -52]; p.stroke([[x - s * 18, 262 + by[0]], [x + s * 22, 262 + by[1]]], 10, shade(F, 0.55)); }
    if (o.veil) { p.poly([[196, 330], [176, 190], [250, 96], [380, 70], [510, 96], [584, 190], [564, 330], [528, 214], [464, 160], [380, 146], [296, 160], [232, 214]], o.veil, 12); p.stroke([[206, 312], [236, 218], [298, 166], [380, 152], [462, 166], [524, 218], [554, 312]], 13, GOLD); }
    if (o.tikka) { p.stroke([[380, 150], [380, 196]], 7, GOLD); p.ell(380, 210, 19, 21, GOLD, 7); p.ell(380, 210, 8, 9, "#c8342f", 0); }
    if (o.turban) { const T: P2[] = [[212, 186], [196, 116], [262, 50], [380, 26], [498, 50], [564, 116], [548, 186], [464, 152], [380, 142], [296, 152]]; p.poly(T, o.turban, 12); p.clip(T, () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) p.stroke([[380 + d * 180, 150 - i * 34], [380 + d * 80, 110 - i * 30], [380 - d * 20, 96 - i * 30]], 7, shade(o.turban!, 0.6)); }); p.poly([[372, 92], [346, 10], [380, -36], [410, 6], [390, 92]], "#fff6e0", 9); p.ell(380, 100, 24, 24, GOLD, 8); p.ell(380, 100, 11, 11, "#2f8a6a", 0); }
  });
  if (o.phone) { p.line([[446, 700], [560, 560], [586, 440]], F, 54); rotated(p, 14, 600, 350, () => { p.line([[600, 260], [600, 440]], "#2b2a33", 34); p.ell(590, 254, 40, 34, "#2b2a33", 9); p.ell(590, 446, 40, 34, "#2b2a33", 9); }); }
};

/** walking to the right, 1000 x 800, soles at y = 770; k = stride phase */
export const dogWalk = (p: Pen, k: number, o: DogOpts) => {
  const F = o.fur ?? "#e0a552", D = shade(F, 0.78), L = "#f8e3bd", s = Math.sin(k * 6.283), b = 8 * Math.cos(k * 12.566); p.ol = 11;
  p.line([[210, 400 + b], [130, 330], [100 + 20 * s, 230]], F, 42);
  for (const [x, d, far] of [[330, -s, 1], [650, s, 1], [270, s, 0], [600, -s, 0]] as const) p.line([[x, 520 + b], [x + 24 * d, 640], [x + 70 * d, 748 - 26 * Math.max(0, d)]], far ? D : F, 54);
  p.poly([[200, 380 + b], [300, 330 + b], [600, 330 + b], [720, 290 + b], [740, 480 + b], [640, 580 + b], [280, 570 + b], [200, 500 + b]], F, 12);
  if (o.coat) { const c: P2[] = [[270, 322 + b], [610, 318 + b], [640, 610 + b], [250, 610 + b]]; p.poly(c, o.coat, 12); p.clip(c, () => { flowers(p, 250, 650, 360 + b, 560 + b, o.trim ?? GOLD); p.g.fillStyle = o.trim ?? GOLD; p.g.fillRect(240, 578 + b, 420, 36); }); p.poly(c, null, 12); }
  p.ell(770, 230 + b, 122, 112, F, 13); p.poly([[812, 206 + b], [930, 236 + b], [936, 292 + b], [820, 318 + b]], L, 11); p.ell(930, 238 + b, 24, 20, INK, 0); p.stroke([[928, 286 + b], [846, 292 + b]], 9);
  if (o.tongue) p.poly([[850, 294 + b], [898, 290 + b], [892, 352 + b], [862, 356 + b]], "#ee7f86", 8);
  p.ell(806, 192 + b, 23, 25, "#fffaf0", 8); p.dot(812, 194 + b, 15); p.dot(806, 187 + b, 5, "#fff"); p.poly([[712, 134 + b], [764, 150 + b], [752, 300 + b], [706, 356 + b], [664, 300 + b], [672, 190 + b]], D, 12);
  if (o.turban) { const T: P2[] = [[674, 168 + b], [664, 96 + b], [760, 48 + b], [866, 88 + b], [880, 152 + b], [770, 130 + b]]; p.poly(T, o.turban, 12); p.poly([[804, 100 + b], [790, 30 + b], [818, -8 + b], [838, 30 + b], [822, 100 + b]], "#fff6e0", 8); p.ell(814, 104 + b, 19, 19, GOLD, 7); }
  if (o.necklace) p.band([[716, 344 + b], [800, 372 + b]], GOLD, 30, 7);
};

const SG = cardGeo(760, 1010, 380, 975), WG = cardGeo(1000, 810, 450, 780);
export class Dog {
  sit = new Art(760, 1010, 1.2, 0, 50); wlk = new Art(1000, 810, 1, 0, 10); mesh: THREE.Mesh;
  constructor(parent: THREE.Object3D, public o: DogOpts) { this.mesh = cardMesh(SG, this.sit.mat); parent.add(this.mesh); }
  front(x: DogOpts = {}) { const q = { ...this.o, ...x }; this.mesh.geometry = SG; this.mesh.material = this.sit.mat; this.sit.draw("s" + JSON.stringify(q), (p) => dogSit(p, q)); return this; }
  walk(f: number, x: DogOpts = {}, speed = 16) { const q = { ...this.o, ...x }, k = Math.floor(((f / speed) % 1) * 12) / 12; this.mesh.geometry = WG; this.mesh.material = this.wlk.mat; this.wlk.draw("w" + k + JSON.stringify(q), (p) => dogWalk(p, k, q)); return this; }
  at(x: number, y: number, z: number, cam: THREE.Camera, s = 0.75, flip = false, roll = 0) { this.mesh.visible = s > 0.02; stand(this.mesh, x, y, z, cam, Math.max(0.01, s), flip, roll); return this; }
}
export const COATS: DogOpts[] = [{ fur: "#e0a552", coat: "#c8342f" }, { fur: "#f1e2c8", coat: "#2f6f8a" }, { fur: "#8a5a3a", coat: "#e39a2c", trim: "#a82a4a" }, { fur: "#4a3f48", coat: "#d9588a" }, { fur: "#d9b48a", coat: "#3f8a5a" }, { fur: "#b9764a", coat: "#6a4a9a" }];
/** many sitting dogs sharing a few drawings; two frames of tail and blink each */
export class Pack {
  mats: THREE.Material[][]; meshes: THREE.Mesh[];
  constructor(parent: THREE.Object3D, n: number) {
    this.mats = COATS.map((c, j) => [0, 1, 2].map((i) => { const a = new Art(760, 1010, 0.42, 0, 50); a.draw("p", (p) => dogSit(p, { ...c, turban: j % 2 ? undefined : c.coat, tongue: i === 1 || j % 3 === 0, wag: i - 1, blink: i === 2, tilt: (j % 3) * 4 - 4 })); return a.mat; }));
    this.meshes = Array.from({ length: n }, () => { const x = cardMesh(SG, this.mats[0][0]); parent.add(x); return x; });
  }
  each(f: number, cam: THREE.Camera, fn: (i: number) => { x: number; y?: number; z: number; s?: number }) {
    this.meshes.forEach((m, i) => { const r = fn(i), h = f + i * 11, k = h % 90 > 84 ? 2 : Math.floor(h / 6) % 2; m.visible = (r.s ?? 1) > 0.02; if (m.visible) { m.material = this.mats[(i * 7 + Math.floor(i / 6)) % 6][k]; stand(m, r.x, (r.y ?? 0) + 0.03 * Math.abs(Math.sin(h * 0.2)), r.z, cam, r.s ?? 0.5); } });
  }
}
