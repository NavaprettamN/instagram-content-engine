// Modena and Bologna, 1325: an open field, a walled city, a castle on a hill, and the town hall room of today. Builds on Town's sky and light.
import * as THREE from "three";
import { Art, cardGeo, cardMesh, stand, SU } from "../lib/cards";
import { bodyFront, FrontOpts, INK, Outfit, Pen, shade } from "../lib/toon";
import { box, cyl, grp, rnd } from "../emu-war/world";
import { Town } from "../dancing-plague/town";

export type Place = "field" | "wall" | "castle" | "hall";
const std = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 1 });
const land = () => {
  const g = new THREE.Group(), l = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std("#9ab564")); l.rotation.x = -Math.PI / 2; l.position.y = 0.02; l.receiveShadow = true; g.add(l);
  for (let i = 0; i < 9; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), std(["#86a55a", "#7b9a5e", "#95b066"][i % 3])); h.position.set((i - 4) * 17, -2, -66 - 14 * rnd(i)); h.scale.set(19, 9 + 8 * rnd(i, 1), 12); g.add(h); }
  for (let i = 0; i < 26; i++) { const x = (rnd(i, 1) - 0.5) * 90, z = -34 - 18 * rnd(i, 2), t = grp(cyl(0.12, 0.16, 0.8, "#6a4a32", 0, 0.4, 0, 8)); const c = new THREE.Mesh(new THREE.ConeGeometry(0.7, 5, 9), std(i % 2 ? "#4f7a4a" : "#466e46")); c.position.y = 3.2; c.castShadow = true; t.add(c); t.position.set(x, 0, z); t.scale.setScalar(0.8 + 0.6 * rnd(i, 3)); g.add(t); } // cypresses
  return g;
};
const BRICK = "#cf8f6c", DARK = "#a86a50";
const merlons = (w: number, y: number, z: number, d = 0.35) => { const g = new THREE.Group(), n = Math.floor(w / 1.1); for (let i = 0; i < n; i++) g.add(box(0.62, 0.62, d, BRICK, (i - (n - 1) / 2) * 1.1, y + 0.31, z)); return g; };
const tower = (w: number, h: number) => { const g = grp(box(w, h, w, BRICK, 0, h / 2, 0), box(w + 0.3, 0.5, w + 0.3, DARK, 0, h, 0), box(0.4, 1, 0.1, "#3a2a33", 0, h * 0.62, w / 2 + 0.02)); const m = merlons(w + 0.3, h + 0.25, w / 2); g.add(m); return g; };
/** the front of the city wall is at z WALL.z + 0.75; people behind the parapet stand at y WALL.walk */
export const WALL = { z: -7, h: 5, walk: 4.15 };
const cityWall = () => {
  const g = new THREE.Group(), z = WALL.z;
  for (const s of [-1, 1]) { g.add(box(18, WALL.h, 1.5, BRICK, s * 10.7, WALL.h / 2, z), box(18, 0.25, 1.6, DARK, s * 10.7, WALL.h - 0.9, z)); const m = merlons(18, WALL.h, z + 0.6); m.position.x = s * 10.7; g.add(m); const t = tower(2.2, 7.4); t.position.set(s * 2.8, 0, z); g.add(t); }
  g.add(box(3.6, 1.7, 1.5, BRICK, 0, WALL.h - 0.6, z), box(3.4, 4, 0.1, "#2c1f2b", 0, 2, z - 0.7)); g.add(merlons(3.4, WALL.h + 0.25, z + 0.6));
  const road = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 60), std("#d8bc8c")); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, z + 30); road.receiveShadow = true; g.add(road);
  for (let i = 0; i < 9; i++) { const h = grp(box(3, 3, 2, "#e8b98a", 0, 5, 0), box(3.3, 0.5, 2.4, "#b4553a", 0, 6.6, 0)); h.position.set((i - 4) * 4, rnd(i) * 1.2 - 1, z - 6); g.add(h); }
  for (const [x, h] of [[-6.5, 15], [-4.4, 11]]) g.add(box(1.5, h, 1.5, "#b8775a", x, h / 2, z - 9)); // Bologna's two leaning towers
  return g;
};
export const flag = (c1: string, c2: string, h = 3) => { const g = grp(cyl(0.05, 0.05, h, "#7a5238", 0, h / 2, 0, 8), box(1.3, 0.42, 0.05, c1, 0.67, h - 0.25, 0), box(1.3, 0.42, 0.05, c2, 0.67, h - 0.67, 0)); return g; };
const castle = () => { const g = new THREE.Group(), hill = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), std("#8aa95a")); hill.scale.set(11, 3.4, 7); hill.position.set(0, -0.4, -11); hill.receiveShadow = true; g.add(hill);
  const k = grp(box(6, 3, 2.6, BRICK, 0, 1.5, 0), box(1.3, 1.9, 0.1, "#3a2a33", 0, 0.95, 1.33)); k.add(merlons(6, 3, 1.15)); for (const s of [-1, 1]) { const t = tower(1.6, 4.4); t.position.x = s * 3; k.add(t); } const c = tower(2, 6); c.position.z = -0.8; k.add(c); k.position.set(0, 2.7, -10.5); g.add(k); return g; };
const hall = () => {
  const g = new THREE.Group(); for (let i = 0; i < 16; i++) g.add(box(1.2, 0.06, 20, i % 2 ? "#a87a50" : "#b5865a", (i - 7.5) * 1.22, 0.03, 0));
  g.add(box(20, 9, 0.3, "#8c3b3a", 0, 4.5, -4), box(20, 1.1, 0.4, "#6a4630", 0, 0.55, -3.95), box(20, 0.12, 0.5, "#d9a83a", 0, 1.12, -3.9)); for (const s of [-1, 1]) { g.add(box(0.7, 9, 0.5, "#e6cfa0", s * 3.6, 4.5, -3.8)); }
  return g;
};

export class Italy extends Town {
  constructor(scene: THREE.Scene, names: Place[]) {
    super(scene, names); const field = land(), wall = grp(land(), cityWall()), cas = grp(land(), castle()), hl = hall();
    Object.assign(this.sets, { field, wall, castle: cas, hall: hl }); this.root.add(field, wall, cas, hl);
  }
}

/** a wooden bucket in design units, centred on (x, y), about 170 wide at s = 1 */
export const pail = (p: Pen, x: number, y: number, s = 1, handle = true) => {
  const q = (a: number, b: number): [number, number] => [x + a * s, y + b * s];
  if (handle) p.stroke(Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (1 + i / 12); return q(82 * Math.cos(a), -72 + 85 * Math.sin(a)); }), 11 * s, INK);
  p.poly([q(-88, -75), q(88, -75), q(66, 85), q(-66, 85)], "#b9793f", 11 * s);
  for (const k of [-44, 0, 44]) p.stroke([q(k, -70), q(k * 0.77, 82)], 4 * s, "#8a5528");
  for (const [b, w] of [[-38, 82], [48, 71]]) p.line([q(-w, b), q(w, b)], "#7d8590", 15 * s);
  p.ell(x, y - 75 * s, 88 * s, 22 * s, "#5b371f", 10 * s);
};

/** a galloping horse in a cloth coat, facing screen-right; k = stride phase, 900 x 760 */
const horse = (p: Pen, k: number, c1: string, c2: string, coat: string) => {
  const s = Math.sin(k * 6.283), q = Math.cos(k * 6.283), dk = shade(coat, 0.75);
  for (const [x, d, far] of [[290, q, 1], [600, -q, 1], [250, s, 0], [640, -s, 0]] as const) { const kx = x + 50 * d, fx = x + 105 * d, fy = 722 - 55 * Math.max(0, d * (far ? s : q)); p.line([[x, 500], [kx, 615], [fx, fy - 12]], far ? dk : coat, 36); p.ell(fx + 8, fy, 28, 16, INK, 0); }
  p.line([[205, 300], [120, 290 + 20 * s], [60, 380 + 40 * s]], dk, 34);
  p.poly([[600, 330], [690, 130], [775, 105], [790, 190], [720, 300], [690, 420]], coat, 13); // neck
  p.poly([[690, 95], [770, 70], [885, 165], [872, 212], [800, 215], [715, 190]], coat, 13); p.poly([[705, 90], [712, 30], [748, 78]], coat, 10); p.ell(778, 125, 11, 14, INK, 0); p.ell(862, 178, 6, 8, INK, 0); p.stroke([[868, 202], [826, 200]], 7);
  p.poly([[700, 80], [640, 150 + 8 * s], [590, 290], [650, 270], [715, 150]], dk, 10);
  const hem: [number, number][] = Array.from({ length: 9 }, (_, i) => [705 - i * 63, 585 + (i % 2 ? 26 : 0) + 8 * Math.sin(k * 6.283 + i)]), body: [number, number][] = [[190, 290], [290, 262], [600, 262], [700, 330], ...hem, [180, 420]];
  p.poly(body, c1, 13); p.clip(body, () => { p.g.fillStyle = c2; p.g.fillRect(150, 430, 600, 60); for (const x of [270, 400, 530, 660]) p.g.fillRect(x - 28, 260, 56, 170); }); p.poly(body, null, 13);
};
const HGEO = cardGeo(900, 760, 440, 738);
/** a rider on a horse needs a Person of its own: place it at the returned seat height */
export class Horse {
  art = new Art(900, 760, 1); mesh: THREE.Mesh;
  constructor(parent: THREE.Object3D, public c1: string, public c2: string, public coat: string) { this.mesh = cardMesh(HGEO, this.art.mat); parent.add(this.mesh); }
  at(f: number, x: number, z: number, cam: THREE.Camera, s = 1.25, flip = false, speed = 15, off = 0) { const k = (((f + off) / speed) % 1 * 10 | 0) / 10; this.art.draw("h" + k, (p) => horse(p, k, this.c1, this.c2, this.coat)); const y = 0.1 * Math.abs(Math.sin(((f + off) / speed) * Math.PI)); stand(this.mesh, x, y, z, cam, s, flip, 0.05 * Math.sin(((f + off) / speed) * 6.283)); return y + 0.44 * s; }
}

/** a standing paper prop, w x h design units */
export class Prop {
  art: Art; mesh: THREE.Mesh;
  constructor(parent: THREE.Object3D, w: number, h: number, fn?: (p: Pen) => void, k = 1.3) { this.art = new Art(w, h, k); this.mesh = cardMesh(new THREE.PlaneGeometry(w * SU, h * SU), this.art.mat); parent.add(this.mesh); if (fn) this.art.draw("x", fn); }
  at(x: number, y: number, z: number, cam: THREE.Camera, s = 1, roll = 0) { this.mesh.visible = s > 0.02; stand(this.mesh, x, y, z, cam, Math.max(0.01, s), false, roll); return this; }
}
export const text = (p: Pen, s: string, x: number, y: number, size: number, fill = INK) => { const g = p.g; g.font = `900 ${size}px Inter, Arial`; g.textAlign = "center"; g.fillStyle = fill; g.fillText(s, x, y); };
export const toyCastle = (p: Pen) => { const c = "#cf8f6c"; p.poly([[60, 380], [60, 200], [340, 200], [340, 380]], c, 12); for (const x of [30, 270]) { p.poly([[x, 385], [x, 90], [x + 100, 90], [x + 100, 385]], c, 12); for (const d of [0, 38, 76]) p.poly([[x + d, 92], [x + d, 58], [x + d + 24, 58], [x + d + 24, 92]], c, 8); p.poly([[x + 38, 190], [x + 38, 140], [x + 62, 140], [x + 62, 190]], INK, 0); } p.poly([[165, 382], [165, 300], [200, 268], [235, 300], [235, 382]], "#3a2a33", 9); };

const TOP = 160, PW = 760, N = 10, GEO = cardGeo(PW, 1000 + TOP, PW / 2, 975 + TOP);
/** many people sharing a few drawn poses; pose(k, j) = the pose at phase k of outfit j, len = frames per cycle */
export class Troop {
  mats: THREE.Material[][]; meshes: THREE.Mesh[];
  constructor(parent: THREE.Object3D, n: number, outfits: Outfit[], pose: (k: number, j: number) => FrontOpts, public len = 18, res = 0.5) {
    this.mats = outfits.map((o, j) => Array.from({ length: N }, (_, i) => { const a = new Art(PW, 1000 + TOP, res, (PW - 600) / 2, TOP); a.draw("c", (pen) => { bodyFront(pen, o, { seed: j + 2, ...pose(i / N, j) }); pen.rot = null; }); return a.mat; }));
    this.meshes = Array.from({ length: n }, () => { const x = cardMesh(GEO, this.mats[0][0]); parent.add(x); return x; });
  }
  each(f: number, cam: THREE.Camera, fn: (i: number) => { x: number; y?: number; z: number; s?: number }, hop = 0.07) {
    this.meshes.forEach((m, i) => { const r = fn(i), k = ((f + i * 7) % this.len) / this.len; m.visible = (r.s ?? 1) > 0.02; if (!m.visible) return; m.material = this.mats[i % this.mats.length][Math.floor(k * N) % N]; stand(m, r.x, (r.y ?? 0) + hop * Math.abs(Math.sin(k * 6.283)), r.z, cam, r.s ?? 0.95); });
  }
}
