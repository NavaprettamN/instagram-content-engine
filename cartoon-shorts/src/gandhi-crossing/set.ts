// Set for "What saved Gandhi from a bomb in 1934?": Pune on a warm late afternoon (pink-orange sky, dusty road, neem trees, bunting and marigolds).
// Named sets: road, hall, crossing, station (plus inside and board). 3D pieces: Gate, Car, Train, Hall. Gandhi's shawl and the paper props.
import * as THREE from "three";
import { headBlob, INK, Pen, shade } from "../lib/toon";
import { untone } from "../lib/shade";
import { box, cyl, rnd, World } from "../emu-war/world";
import { smooth, text } from "../emu-war-long/props";

type P2 = [number, number];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const mat = (c: string, rough = 0.95, flat = false) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, flatShading: flat });
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; return o; };
const strip = (w: number, d: number, c: string, x: number, y: number, z: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(c, 1)); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; return m; };
const sphere = (r: number, m: THREE.Material, x: number, y: number, z: number) => mesh(new THREE.SphereGeometry(r, 14, 10), m, x, y, z, false);

/** z of the hall front, of the road in front of it, and the platform height */
export const SITE = { hallZ: -8, roadZ: 0, plat: 1.25 };
export const RAIL = 0.41;

// ---------------------------------------------------------------- ground, trees, houses, decorations
const ground = () => {
  const geo = new THREE.PlaneGeometry(420, 420, 110, 110); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color("#dcbd8a"), b = new THREE.Color("#f0dcae"), t = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), n = 0.5 + 0.25 * Math.sin(x * 0.31 + Math.sin(z * 0.17) * 2) + 0.25 * Math.sin(z * 0.23 + x * 0.11); t.copy(a).lerp(b, n * 0.8 + 0.2 * rnd(i)); col.set([t.r, t.g, t.b], i * 3); }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); m.receiveShadow = true; return m;
};
const pebbles = (n: number, r: number) => {
  const im = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.07, 0), mat("#c9a77c", 1, true), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  for (let i = 0; i < n; i++) { const a = rnd(i, 1) * 6.28, d = 1.5 + r * Math.sqrt(rnd(i)), k = 0.5 + rnd(i, 2); im.setMatrixAt(i, M.compose(V(d * Math.cos(a), 0.02, d * Math.sin(a)), Q.setFromEuler(E.set(a, a * 2, 0)), V(k, k * 0.6, k))); }
  im.frustumCulled = false; return im;
};
const NEEM = ["#8cc04c", "#78ad40", "#9ccf58", "#6aa238"];
const neem = (i: number) => {
  const g = new THREE.Group(), h = 3 + 1.2 * rnd(i, 1), trunk = cyl(0.2, 0.34, h, "#7d5a42", 0, h / 2, 0, 8); trunk.rotation.z = 0.2 * (rnd(i, 2) - 0.5); g.add(trunk);
  for (const s of [-1, 1]) { const b = cyl(0.07, 0.13, 1.6, "#7d5a42", s * 0.5, h + 0.15, 0, 6); b.rotation.z = -s * 0.6; g.add(b); }
  for (let j = 0; j < 8; j++) { const bl = mesh(new THREE.IcosahedronGeometry(1 + 0.7 * rnd(i, j + 3), 1), mat(NEEM[(i + j) % 4], 1, true), (rnd(i, j + 9) - 0.5) * 4, h + 0.6 + 1.4 * rnd(i, j + 5), (rnd(i, j + 7) - 0.5) * 3.2); bl.scale.y = 0.72; g.add(bl); }
  return g;
};
const trees = (g: THREE.Group, n: number, x0: number, x1: number, z0: number, z1: number, seed = 0, skip?: (x: number, z: number) => boolean) => {
  for (let i = 0; i < n; i++) {
    const x = x0 + (x1 - x0) * ((i + 0.5 + 0.6 * (rnd(i, seed) - 0.5)) / n), z = z0 + (z1 - z0) * rnd(i, seed + 5); if (skip?.(x, z)) continue;
    const t = neem(i + seed * 7); t.position.set(x, 0, z); t.scale.setScalar(0.9 + 0.5 * rnd(i, seed + 9)); g.add(t);
  }
};
const HOUSE = ["#f0c9a0", "#e8ad82", "#f2dcb4", "#dd9d80", "#f6e6bc"];
const houses = (g: THREE.Group, n: number, x0: number, x1: number, z0: number, z1: number, seed = 0) => {
  for (let i = 0; i < n; i++) {
    const w = 3 + 3 * rnd(i, seed), h = 2.6 + 2 * rnd(i, seed + 1), d = 3 + 2 * rnd(i, seed + 2), c = HOUSE[i % 5], x = x0 + (x1 - x0) * (i + 0.5) / n, z = z0 + (z1 - z0) * rnd(i, seed + 3);
    g.add(box(w, h, d, c, x, h / 2, z), box(w + 0.2, 0.2, d + 0.2, shade(c, 0.8), x, h + 0.1, z), box(0.7, 1.5, 0.1, "#4a2f22", x, 0.75, z + d / 2 + 0.01), box(0.8, 0.7, 0.08, "#4a3a3a", x + w * 0.3, h * 0.65, z + d / 2 + 0.01));
  }
};
const pole = (x: number, z: number, h = 4.6) => cyl(0.06, 0.08, h, "#8a6244", x, h / 2, z, 8);

const hang = (a: THREE.Vector3, b: THREE.Vector3, sag: number, u: number) => new THREE.Vector3().lerpVectors(a, b, u).add(V(0, -sag * 4 * u * (1 - u), 0));
const PALETTE = ["#e8607a", "#f5c83c", "#2fa4b0", "#7b5ac9", "#d8453a", "#4f8fe0"]; // no saffron, white or green: no flag colours
/** a string of paper pennants hung between a and b */
export const bunting = (a: THREE.Vector3, b: THREE.Vector3, sag = 0.5, n = 16) => {
  const g = new THREE.Group(), cu = new THREE.CatmullRomCurve3(Array.from({ length: 25 }, (_, i) => hang(a, b, sag, i / 24)));
  g.add(mesh(new THREE.TubeGeometry(cu, 24, 0.012, 4), mat("#5a4636"), 0, 0, 0, false));
  const s = new THREE.Shape(); s.moveTo(-0.16, 0); s.lineTo(0.16, 0); s.lineTo(0, -0.36);
  const im = new THREE.InstancedMesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide }), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), yaw = Math.atan2(-(b.z - a.z), b.x - a.x);
  for (let i = 0; i < n; i++) { im.setMatrixAt(i, M.compose(hang(a, b, sag, (i + 0.5) / n), Q.setFromEuler(E.set(0, yaw, 0)), V(1, 1, 1))); im.setColorAt(i, new THREE.Color(PALETTE[i % PALETTE.length])); }
  im.frustumCulled = false; g.add(im); return g;
};
/** a marigold garland hung between a and b */
export const garland = (a: THREE.Vector3, b: THREE.Vector3, sag = 0.4) => {
  const n = Math.max(8, Math.round(a.distanceTo(b) * 7)), im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.085, 6, 5), mat("#ffffff", 0.9, true), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), C = ["#f5a41f", "#ffbf2e", "#f08a12", "#ffd23f"];
  for (let i = 0; i < n; i++) { const p = hang(a, b, sag, i / (n - 1)).add(V((rnd(i, 1) - 0.5) * 0.05, (rnd(i, 2) - 0.5) * 0.06, (rnd(i, 3) - 0.5) * 0.05)), k = 0.85 + 0.5 * rnd(i); im.setMatrixAt(i, M.compose(p, Q, V(k, k, k))); im.setColorAt(i, new THREE.Color(C[i % 4])); }
  im.frustumCulled = false; im.castShadow = true; return im;
};
/** a thin coloured cord from a to b (strings on the detective board) */
export const thread = (a: THREE.Vector3, b: THREE.Vector3, c = "#d8352c", r = 0.014) => {
  const d = b.clone().sub(a), m = cyl(r, r, d.length(), c, 0, 0, 0, 5); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.castShadow = false; return m;
};
const label = (s: string, w: number, h: number, bg = "#f3e3b8", fg = "#3a2a22", size = 150) => {
  const cv = document.createElement("canvas"); cv.width = 1024; cv.height = Math.round((1024 * h) / w); const c = cv.getContext("2d")!;
  c.fillStyle = "#3a2a22"; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = bg; c.fillRect(14, 14, cv.width - 28, cv.height - 28);
  c.fillStyle = fg; c.font = `900 ${size}px Inter, Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, cv.width / 2, cv.height / 2 + 6);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, color: "#d0d0d0" }));
};

// ---------------------------------------------------------------- the stone hall
/** a flat wall with n arched openings, extruded along +z from 0 to depth; x is centred on 0 */
const archWall = (W: number, H: number, n: number, depth: number, hw: number, y0: number, ys: number, c: string) => {
  const s = new THREE.Shape(), pitch = W / n; s.moveTo(0, 0); s.lineTo(W, 0); s.lineTo(W, H); s.lineTo(0, H); s.lineTo(0, 0);
  for (let k = 0; k < n; k++) { const x0 = k * pitch + (pitch - hw) / 2, x1 = x0 + hw, h = new THREE.Path(); h.moveTo(x0, y0); h.lineTo(x1, y0); h.lineTo(x1, ys); h.absarc((x0 + x1) / 2, ys, hw / 2, 0, Math.PI, false); h.lineTo(x0, y0); s.holes.push(h); }
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }); geo.translate(-W / 2, 0, 0);
  return mesh(geo, mat(c), 0, 0, 0);
};
/** stone hall with an arcade, a tower and the board "PUNE, 1934"; the front of the arcade is at z = 0 and it faces +z */
export class Hall {
  g = new THREE.Group();
  constructor(parent: THREE.Object3D, W = 14) {
    const g = this.g, stone = "#f0d4a8", dark = "#d6ac78", deep = "#b07a52", n = 5, pitch = W / n;
    g.add(box(W, 6.4, 5, stone, 0, 3.2, -4.1), box(W + 0.6, 0.4, 6, dark, 0, 0.2, -3.2), box(7, 0.2, 1.2, "#d2aa78", 0, 0.1, 0.6), box(5.8, 0.4, 0.6, "#d9b886", 0, 0.2, 0.3));
    g.add(box(W - 0.2, 4.2, 0.05, deep, 0, 2.5, -1.58));
    const arcade = archWall(W, 4.4, n, 0.5, 2.0, 0.4, 2.4, stone); arcade.position.z = -0.5; g.add(arcade);
    g.add(box(W + 0.5, 0.5, 1.1, dark, 0, 4.65, -0.3), box(W, 0.12, 0.4, dark, 0, 4.4, 0.0));
    for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * pitch; g.add(k === 2 ? box(2.0, 2.8, 0.08, "#2d1b14", x, 1.8, -1.52) : box(1.0, 1.6, 0.08, "#3a2a2a", x, 2.0, -1.52)); if (k !== 2) g.add(box(0.9, 1.3, 0.1, "#3a2a2a", x, 5.4, -1.55)); }
    for (let i = 0; i < Math.round(W * 1.2); i++) g.add(box(0.5, 0.45, 0.35, dark, (i - (Math.round(W * 1.2) - 1) / 2) * 0.8, 6.65, -1.7));
    g.add(box(4.4, 3.4, 3.2, stone, 0, 8.1, -3.3), box(4.8, 0.35, 3.6, dark, 0, 9.9, -3.3), box(0.9, 1.8, 0.1, "#3a2a2a", 0, 8.6, -1.69));
    const dome = mesh(new THREE.SphereGeometry(1.7, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat("#d9a05a", 0.8), 0, 10.05, -3.3); dome.scale.y = 0.9; g.add(dome, cyl(0.04, 0.1, 0.9, "#c9a24e", 0, 11.7, -3.3, 6));
    const sign = label("PUNE, 1934", 4.0, 1.0, "#f3e3b8", "#3a2a22", 150); sign.position.set(0, 7.3, -1.66); g.add(sign);
    for (let k = 0; k < n; k++) { const x0 = (k - (n - 1) / 2) * pitch; g.add(garland(V(x0 - 1.05, 2.6, 0.15), V(x0 + 1.05, 2.6, 0.15), 0.7)); }
    for (let k = 0; k <= n; k++) { const x = (k - n / 2) * pitch; g.add(garland(V(x, 3.4, 0.15), V(x, 1.0, 0.15), 0)); }
    for (const s of [-1, 1]) g.add(pole(s * (W / 2 + 0.4), 0.9, 5.4));
    g.add(bunting(V(-W / 2 - 0.4, 5.2, 0.9), V(W / 2 + 0.4, 5.2, 0.9), 1.0, 44));
    parent.add(g);
  }
  at(x: number, y: number, z: number) { this.g.position.set(x, y, z); return this; }
}
/** a hall room seen from the doorway: floor, back wall with tall arched windows (the pink sky shows through), garlands */
export const hallInside = (parent: THREE.Object3D) => {
  const g = new THREE.Group(), W = 16;
  for (let i = 0; i < 16; i++) g.add(box(1.0, 0.06, 14, i % 2 ? "#d2a874" : "#dcb582", (i - 7.5) * 1.0, 0.03, 3));
  const back = archWall(W, 7.2, 4, 0.4, 2.2, 0, 3.6, "#f3dbb2"); back.position.z = -4; g.add(back);
  for (const s of [-1, 1]) g.add(box(0.4, 7.2, 14, "#f0d4a8", s * 8.2, 3.6, 3), cyl(0.3, 0.34, 7, "#e6c08a", s * 5, 3.5, 0.5, 12));
  g.add(mesh(new THREE.BoxGeometry(W + 1, 0.3, 14), mat("#8f6a48"), 0, 7.3, 3, false));
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.BoxGeometry(W, 0.4, 0.35), mat("#5a3a26"), 0, 7.0, -2 + i * 3.2, false));
  g.add(garland(V(-5, 5.4, 0.5), V(5, 5.4, 0.5), 1.1), garland(V(-8, 5.8, -3.5), V(8, 5.8, -3.5), 1.2), bunting(V(-8, 6.7, -3.5), V(8, 6.7, -3.5), 0.8, 32));
  parent.add(g); return g;
};

// ---------------------------------------------------------------- railway: track, gate, train
/** ballast, sleepers and two rails along x at depth z; the top of the rails is at y = RAIL */
export const track = (z: number, len = 90) => {
  const g = new THREE.Group(); g.add(box(len, 0.14, 3.0, "#8c7e6e", 0, 0.07, z));
  const n = Math.floor(len / 0.7), im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.13, 2.3), mat("#4a3326"), n), M = new THREE.Matrix4();
  for (let i = 0; i < n; i++) im.setMatrixAt(i, M.makeTranslation(-len / 2 + i * 0.7, 0.2, z));
  im.frustumCulled = false; im.receiveShadow = true; g.add(im);
  for (const s of [-1, 1]) g.add(box(len, 0.14, 0.09, "#7d7a84", 0, 0.34, z + s * 0.72));
  return g;
};
/** a level crossing. The road runs along z, the barrier arm lies along x at z = 0 and swings up with open(0..1). Cars wait at z < 0, the rails are at z = 2.4.
 *  With rails: false only the two posts and the arm are built (a roadside pole). */
export class Gate {
  g = new THREE.Group(); arm = new THREE.Group(); lamp = new THREE.MeshStandardMaterial({ color: "#7a0f0f", emissive: "#ff2a1a", emissiveIntensity: 2, roughness: 0.6 });
  constructor(parent: THREE.Object3D, o: { half?: number; rails?: boolean } = {}) {
    const h = o.half ?? 2.3, g = this.g, len = h * 2 - 0.3, n = 9;
    for (const s of [-1, 1]) g.add(box(0.4, 0.2, 0.4, "#2c2a2b", s * h, 0.1, 0), box(0.28, 1.1, 0.28, "#f1ece0", s * h, 0.75, 0), box(0.32, 0.1, 0.32, "#c0352e", s * h, 1.35, 0));
    g.add(sphere(0.1, this.lamp, -h, 1.5, 0), box(0.06, 0.14, 0.34, "#2c2a2b", h - 0.1, 1.12, 0.12));
    this.arm.position.set(-h, 1.05, 0.22);
    for (let i = 0; i < n; i++) this.arm.add(box(len / n, 0.15, 0.1, i % 2 ? "#f6f1e6" : "#d8352c", (i + 0.5) * (len / n), 0, 0));
    this.arm.add(box(0.7, 0.13, 0.09, "#f6f1e6", -0.35, 0, 0), box(0.3, 0.42, 0.22, "#2c2a2b", -0.6, -0.12, 0), box(0.05, 0.12, 0.05, "#2c2a2b", len * 0.5, 0.12, 0), sphere(0.13, this.lamp, len * 0.5, 0.24, 0));
    g.add(this.arm);
    if (o.rails !== false) {
      const roof = mesh(new THREE.ConeGeometry(1.5, 0.8, 4), mat("#8a3a2a"), -h - 2.4, 2.5, 1.1); roof.rotation.y = Math.PI / 4; // the keeper's hut
      g.add(box(1.7, 2.1, 1.6, "#e9dcc0", -h - 2.4, 1.05, 1.1), roof, box(0.55, 1.4, 0.06, "#4a2f22", -h - 2.1, 0.7, 1.93), box(0.5, 0.45, 0.06, "#3a2a2a", -h - 2.9, 1.35, 1.93));
      g.add(track(2.4, 90), box(h * 2 + 0.5, 0.2, 3.0, "#a98a62", 0, 0.17, 2.4));
    }
    parent.add(g);
  }
  open(k: number) { this.arm.rotation.z = k * 1.5; return this; }
  /** thinner arm (a close shot) */
  thin(k: number) { this.arm.scale.set(1, k, k); return this; }
  glow(k: number) { this.lamp.emissiveIntensity = 0.4 + 2.2 * k; return this; }
  at(x: number, y: number, z: number, ry = 0) { this.g.position.set(x, y, z); this.g.rotation.y = ry; return this; }
}

const SEATS: [number, number, number][] = [[-1.45, 0.7, 0.36], [-0.95, 0.7, -0.36], [-0.12, 0.7, 0.36], [-0.12, 0.7, -0.36], [-1.2, 0.7, 0]];
/** boxy 1930s open tourer, dark green by default, nose toward +x. seat(i): 0 rear near, 1 rear far, 2 driver, 3 front passenger, 4 rear middle */
export class Car {
  g = new THREE.Group(); body = new THREE.Group(); wheels: THREE.Group[] = []; soot = new THREE.MeshBasicMaterial({ color: "#16110f", transparent: true, opacity: 0, depthWrite: false });
  constructor(parent: THREE.Object3D, o: { color?: string; roof?: boolean; screen?: boolean; nose?: boolean } = {}) {
    const C = o.color ?? "#2c5a3b", D = shade(C, 0.7), CH = "#d9d6cc", B = this.body, glass = new THREE.MeshStandardMaterial({ color: "#cfe8f0", transparent: true, opacity: 0.3, roughness: 0.1 });
    B.add(box(4.0, 0.16, 1.3, "#262527", 0, 0.5, 0), box(2.5, 0.06, 1.5, "#4a3a30", -0.55, 0.58, 0), box(0.08, 0.5, 1.64, C, -1.8, 0.82, 0), box(0.1, 0.62, 1.64, D, 0.72, 0.92, 0));
    for (const s of [-1, 1]) B.add(box(2.5, 0.5, 0.08, C, -0.55, 0.82, s * 0.78), box(2.5, 0.05, 0.12, shade(C, 1.15), -0.55, 1.09, s * 0.78), box(2.2, 0.05, 0.32, "#262527", -0.1, 0.5, s * 0.98));
    const N = new THREE.Group(); // bonnet, radiator and headlamps: left out when the lens is right behind the car
    N.add(box(1.5, 0.62, 1.22, C, 1.47, 0.97, 0), box(1.5, 0.07, 0.8, shade(C, 1.2), 1.47, 1.3, 0), box(0.12, 0.74, 0.86, CH, 2.26, 0.97, 0), box(0.1, 0.1, 1.5, CH, 2.33, 0.55, 0));
    for (const z of [-0.24, 0, 0.24]) N.add(box(0.03, 0.58, 0.05, "#3b3a3c", 2.33, 0.97, z));
    for (const s of [-1, 1]) N.add(sphere(0.14, mat(CH, 0.3), 2.12, 1.14, s * 0.58), sphere(0.1, new THREE.MeshStandardMaterial({ color: "#fff2c4", emissive: "#ffd98a", emissiveIntensity: 1.2 }), 2.22, 1.14, s * 0.58));
    B.add(box(0.5, 0.28, 1.4, "#7a4a2e", -1.3, 0.73, 0), box(0.12, 0.6, 1.4, "#6a3e26", -1.58, 1.0, 0), box(0.5, 0.28, 1.3, "#7a4a2e", -0.1, 0.73, 0), box(0.1, 0.55, 1.3, "#6a3e26", -0.38, 0.98, 0), box(0.1, 0.1, 1.4, CH, -1.87, 0.55, 0));
    if (o.nose !== false) B.add(N);
    const ws = new THREE.Group(); ws.position.set(0.74, 1.2, 0); ws.rotation.z = 0.22; ws.add(mesh(new THREE.BoxGeometry(0.03, 0.5, 1.4), glass, 0, 0.28, 0, false));
    for (const s of [-1, 1]) ws.add(cyl(0.022, 0.022, 0.56, CH, 0, 0.28, s * 0.72, 6));
    const top = cyl(0.022, 0.022, 1.46, CH, 0, 0.56, 0, 6); top.rotation.x = Math.PI / 2; ws.add(top); if (o.screen !== false) B.add(ws);
    const sw = mesh(new THREE.TorusGeometry(0.17, 0.02, 6, 18), mat("#2a2a2e"), 0.42, 1.22, 0.36, false); sw.rotation.y = Math.PI / 2; B.add(sw);
    const fen = (D2: string) => new THREE.MeshStandardMaterial({ color: D2, roughness: 0.9, side: THREE.DoubleSide });
    for (const [x, z] of [[1.35, 0.86], [1.35, -0.86], [-1.3, 0.86], [-1.3, -0.86]]) {
      const f = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.34, 18, 1, true, Math.PI / 2, Math.PI), fen(D), x, 0.4, z); f.rotation.x = Math.PI / 2; if (!(x > 0 && o.nose === false)) B.add(f);
      const w = new THREE.Group(); w.position.set(x, 0.4, z); w.add(mesh(new THREE.TorusGeometry(0.34, 0.075, 8, 22), mat("#1f1c1e"), 0, 0, 0, false));
      const disc = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 20), mat("#d8cfb8"), 0, 0, 0, false); disc.rotation.x = Math.PI / 2; w.add(disc);
      for (let k = 0; k < 3; k++) for (const zz of [-0.04, 0.04]) { const sp = mesh(new THREE.BoxGeometry(0.58, 0.03, 0.015), mat("#8a6a3a"), 0, 0, zz, false); sp.rotation.z = (k * Math.PI) / 3; w.add(sp); }
      const hub = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 10), mat(CH, 0.3), 0, 0, 0, false); hub.rotation.x = Math.PI / 2; w.add(hub);
      this.wheels.push(w); this.g.add(w);
    }
    for (const [x, y, w, d] of [[1.5, 1.345, 1.1, 0.7], [-0.55, 0.62, 0.9, 0.6]]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), this.soot); s.rotation.x = -Math.PI / 2; s.position.set(x, y, 0); s.renderOrder = 2; B.add(s); }
    if (o.roof) {
      B.add(box(2.9, 0.08, 1.7, D, -0.6, 1.95, 0), mesh(new THREE.BoxGeometry(2.4, 0.5, 0.02), glass, -0.6, 1.5, 0.8, false), mesh(new THREE.BoxGeometry(2.4, 0.5, 0.02), glass, -0.6, 1.5, -0.8, false));
      for (const x of [0.7, -1.7]) for (const s of [-1, 1]) B.add(cyl(0.04, 0.04, 0.9, D, x, 1.5, s * 0.8, 6));
    }
    this.g.add(B); parent.add(this.g);
  }
  at(x: number, y: number, z: number, ry = 0, s = 1) { this.g.position.set(x, y, z); this.g.rotation.y = ry; this.g.scale.setScalar(s); return this; }
  spin(dist: number) { for (const w of this.wheels) w.rotation.z = -dist / 0.4; return this; }
  bob(f: number, k = 1) { this.body.position.y = 0.012 * k * Math.sin(f * 1.7); this.body.rotation.z = 0.004 * k * Math.sin(f * 1.1); return this; }
  scorch(k: number) { this.soot.opacity = 0.75 * Math.max(0, Math.min(1, k)); return this; }
  /** world position where the soles of a seated Person go (the Person card is then given size about 1.1) */
  seat(i: number) {
    const [x, y, z] = SEATS[i], c = Math.cos(this.g.rotation.y), s = Math.sin(this.g.rotation.y), k = this.g.scale.x;
    return V(this.g.position.x + k * (x * c + z * s), this.g.position.y + k * y, this.g.position.z + k * (-x * s + z * c));
  }
}

/** black steam engine and tender with n coaches; the engine front is at local x = 0 and the train runs toward +x. Each coach has an open doorway on both sides. */
export class Train {
  g = new THREE.Group(); wheels: { w: THREE.Group; r: number }[] = []; rods: THREE.Mesh[] = []; puffs: THREE.Mesh[] = [];
  constructor(public parent: THREE.Object3D, public coaches = 4) {
    const g = this.g, K = "#1d1b1f", RED = "#8a2420", BR = "#b88a3a";
    const wheel = (x: number, z: number, r: number) => {
      const w = new THREE.Group(); w.position.set(x, r, z);
      const t = mesh(new THREE.CylinderGeometry(r, r, 0.12, 20), mat(K), 0, 0, 0, false), d = mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.14, 20), mat(RED), 0, 0, 0, false);
      t.rotation.x = d.rotation.x = Math.PI / 2; w.add(t, d);
      for (let k = 0; k < 4; k++) { const sp = mesh(new THREE.BoxGeometry(r * 1.55, 0.05, 0.16), mat(K), 0, 0, 0, false); sp.rotation.z = (k * Math.PI) / 4; w.add(sp); }
      this.wheels.push({ w, r }); g.add(w);
    };
    const roll = (m: THREE.Mesh) => { m.rotation.z = Math.PI / 2; return m; };
    g.add(box(5.5, 0.3, 1.5, K, -2.75, 0.85, 0), roll(mesh(new THREE.CylinderGeometry(0.62, 0.62, 3.3, 22), mat(K, 0.7), -2.2, 1.55, 0)), roll(mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.55, 22), mat("#2a272c"), -0.3, 1.55, 0)), roll(mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 22), mat("#3a373d"), 0, 1.55, 0)));
    for (const x of [-1.3, -2.3, -3.3]) g.add(roll(mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.07, 22), mat(BR, 0.5), x, 1.55, 0, false)));
    g.add(roll(mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 12), new THREE.MeshStandardMaterial({ color: "#fff2c4", emissive: "#ffeeb0", emissiveIntensity: 1.5 }), 0.05, 2.15, 0, false)));
    g.add(cyl(0.27, 0.17, 0.95, K, -0.35, 2.55, 0), cyl(0.32, 0.32, 0.1, K, -0.35, 3.04, 0), mesh(new THREE.SphereGeometry(0.38, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(BR, 0.5), -1.9, 2.15, 0), cyl(0.2, 0.24, 0.36, K, -2.9, 2.3, 0, 12));
    g.add(box(1.55, 2.3, 1.7, K, -4.65, 2.05, 0), box(1.9, 0.1, 2.0, "#2c2a2f", -4.65, 3.25, 0), box(0.25, 0.4, 1.9, RED, 0.08, 0.8, 0), box(5.4, 0.12, 0.9, "#8a8a90", -2.7, 1.02, 0));
    for (const s of [-1, 1]) g.add(box(0.5, 0.55, 0.03, "#ffd28a", -4.5, 2.6, s * 0.86), roll(mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 10), mat("#d9d6cc", 0.3), 0.28, 0.8, s * 0.7, false)));
    const cow = box(0.8, 0.1, 1.7, K, 0.5, 0.42, 0); cow.rotation.z = -0.55; g.add(cow);
    for (const x of [-1.7, -2.8, -3.9]) for (const s of [-1, 1]) wheel(x, s * 0.78, 0.62);
    for (const x of [-0.45, -1.0]) for (const s of [-1, 1]) wheel(x, s * 0.78, 0.34);
    for (const x of [-2.25, -3.35]) for (const s of [-1, 1]) { const r = box(1.1, 0.07, 0.05, "#b9b6bf", x, 0.62, s * 0.9); r.userData = { x, y: 0.62, z: s * 0.9 }; this.rods.push(r); g.add(r); }
    const coal = mesh(new THREE.IcosahedronGeometry(0.85, 1), mat("#2a2a2e", 1, true), -6.95, 2.25, 0); coal.scale.set(1.3, 0.35, 0.95);
    g.add(box(2.4, 1.2, 1.75, K, -6.95, 1.55, 0), coal, box(0.4, 0.12, 0.12, K, -5.6, 0.95, 0));
    for (const x of [-6.4, -7.5]) for (const s of [-1, 1]) wheel(x, s * 0.78, 0.5);
    const coach = (cx: number, hue: number) => {
      const c = new THREE.Group(), low = hue ? "#6b2b27" : "#34455e", up = hue ? "#cdb887" : "#c9c1a8"; c.position.x = cx;
      c.add(box(4.2, 2.3, 1.2, "#5a4030", 0, 2.05, 0), box(4.0, 0.25, 1.4, K, 0, 0.72, 0), box(4.6, 0.18, 1.95, "#8a8a86", 0, 3.3, 0), box(4.0, 0.14, 1.2, "#9a9a96", 0, 3.46, 0));
      for (const e of [-1, 1]) c.add(box(0.12, 2.5, 1.8, shade(low, 0.8), e * 2.16, 1.95, 0));
      for (const s of [-1, 1]) {
        const z = s * 0.75;
        for (const x0 of [-2.2, 0.55]) { const x = x0 + 0.825; c.add(box(1.65, 0.9, 0.3, low, x, 1.15, z), box(1.65, 1.6, 0.3, up, x, 2.4, z)); for (const wx of [-0.4, 0.4]) c.add(box(0.55, 0.8, 0.04, "#26394a", x + wx, 2.4, s * 0.91)); }
        c.add(box(1.1, 0.25, 0.3, low, 0, 0.825, z), box(1.1, 0.25, 0.3, up, 0, 3.075, z), box(0.9, 0.1, 0.4, K, 0, 0.55, s * 1.05));
      }
      return c;
    };
    for (let i = 0; i < coaches; i++) g.add(coach(this.coachX(i), i % 2));
    for (let i = 0; i < coaches; i++) for (const bx of [-1.4, 1.4]) for (const wx of [-0.45, 0.45]) for (const s of [-1, 1]) wheel(this.coachX(i) + bx + wx, s * 0.78, 0.4);
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshBasicMaterial({ color: "#eee7df", transparent: true, depthWrite: false, opacity: 0 })); m.visible = false; this.puffs.push(m); parent.add(m); }
    g.position.y = RAIL; parent.add(g);
  }
  /** local x of the middle of coach i */
  coachX(i: number) { return -(10.5 + 4.7 * i); }
  at(x: number, z: number) { this.g.position.x = x; this.g.position.z = z; return this; }
  /** x(frame) = where the engine front is on a frame; puffs are born at the chimney on earlier frames, so the trail stays behind the train */
  update(f: number, x: (f: number) => number, smoke = true) {
    const X = x(f); this.g.position.x = X;
    for (const { w, r } of this.wheels) w.rotation.z = -X / r;
    const a = -X / 0.62; for (const m of this.rods) m.position.set(m.userData.x + 0.22 * Math.cos(a), m.userData.y + 0.22 * Math.sin(a), m.userData.z);
    this.puffs.forEach((m, i) => {
      const L = 40, age = (f + (i * L) / this.puffs.length) % L, u = age / L, mt = m.material as THREE.MeshBasicMaterial;
      m.visible = smoke; if (!smoke) return;
      m.position.set(x(f - age) - 0.35 - 0.02 * age, RAIL + 3.1 + 0.06 * age, this.g.position.z + 0.2 * Math.sin(i * 2.3)); m.scale.setScalar(0.3 + 0.9 * u); mt.opacity = 0.85 * (1 - u) ** 1.2 * Math.min(1, age / 4);
    });
  }
}

// ---------------------------------------------------------------- effects: marigold petals, sun rays
export class Petals {
  im: THREE.InstancedMesh;
  constructor(parent: THREE.Object3D, public n = 90) {
    this.im = new THREE.InstancedMesh(new THREE.CircleGeometry(0.06, 6), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, color: "#ffffff" }), n);
    for (let i = 0; i < n; i++) this.im.setColorAt(i, new THREE.Color(["#f5a41f", "#ffbf2e", "#f08a12", "#ffd23f"][i % 4]));
    this.im.frustumCulled = false; this.im.visible = false; parent.add(this.im);
  }
  /** petals start falling on frame f0 around x, from y = top down to the platform */
  update(f: number, f0: number, x: number, cam: THREE.Camera, top = 5, floor = 1.3, avoid = 0, zr: [number, number] = [0.6, 3.8], mask?: (dx: number, y: number) => number) {
    this.im.visible = f >= f0; if (f < f0) return;
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Z = new THREE.Quaternion(), ax = V(0, 0, 1);
    for (let i = 0; i < this.n; i++) {
      const t = f - f0, y = Math.max(floor, top - 1.5 * rnd(i, 3) - t * (0.05 + 0.06 * rnd(i, 2))), px0 = 3.2 * (rnd(i, 1) - 0.5), px = x + Math.sign(px0 || 1) * (avoid + Math.abs(px0) * (1 - avoid / 1.6)) + 0.14 * Math.sin(t * 0.11 + i), s = 0.8 + 0.9 * rnd(i, 4);
      Q.copy(cam.quaternion).multiply(Z.setFromAxisAngle(ax, t * 0.2 * (rnd(i, 5) - 0.5) * 4 + i)); const mk = mask ? mask(px - x, y) : 1; this.im.setMatrixAt(i, M.compose(V(px, y, zr[0] + (zr[1] - zr[0]) * rnd(i, 6)), Q, V(s * mk, s * mk * (0.5 + 0.5 * Math.abs(Math.sin(t * 0.15 + i))), s * mk)));
    }
    this.im.instanceMatrix.needsUpdate = true;
  }
}
/** a low sun with a fan of pale rays; faces the camera */
export class Rays {
  g = new THREE.Group(); fan = new THREE.Group();
  constructor(parent: THREE.Object3D, n = 11, R = 30) {
    const m = new THREE.MeshBasicMaterial({ color: "#ffe1a0", transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(R * Math.cos(a - 0.07), R * Math.sin(a - 0.07)); s.lineTo(R * Math.cos(a + 0.07), R * Math.sin(a + 0.07)); this.fan.add(new THREE.Mesh(new THREE.ShapeGeometry(s), m)); }
    const sun = new THREE.Mesh(new THREE.CircleGeometry(1.6, 28), new THREE.MeshBasicMaterial({ color: "#fff3cc", transparent: true, opacity: 0.9, depthWrite: false, fog: false }));
    this.g.add(this.fan, sun); parent.add(this.g);
  }
  at(x: number, y: number, z: number) { this.g.position.set(x, y, z); return this; }
  update(f: number, cam: THREE.Camera) { this.g.quaternion.copy(cam.quaternion); this.fan.rotation.z = f * 0.004; }
}

// ---------------------------------------------------------------- the named sets
const roadSet = () => {
  const g = new THREE.Group();
  g.add(strip(420, 4.6, "#ecd9b0", 0, 0.02, 0), strip(420, 0.45, "#d9bf94", 0, 0.025, 0.9), strip(420, 0.45, "#d9bf94", 0, 0.025, -0.9));
  trees(g, 18, -30, 30, -14, -6.5, 1); trees(g, 10, -30, 30, -26, -16, 2); houses(g, 12, -34, 34, -34, -26, 3);
  for (let i = -2; i <= 2; i++) g.add(pole(i * 7, -3.4));
  for (let i = -2; i < 2; i++) g.add(bunting(V(i * 7, 4.4, -3.4), V(i * 7 + 7, 4.4, -3.4), 0.9, 15), garland(V(i * 7, 3.7, -3.4), V(i * 7 + 7, 3.7, -3.4), 0.6));
  return g;
};
const hallSet = () => {
  const g = new THREE.Group(), z = SITE.hallZ;
  g.add(strip(420, 4.6, "#ecd9b0", 0, 0.02, SITE.roadZ), strip(420, 0.45, "#d9bf94", 0, 0.025, 0.9), strip(420, 0.45, "#d9bf94", 0, 0.025, -0.9), strip(46, 5.2, "#e6cfa2", 0, 0.015, -4.9));
  new Hall(g).at(0, 0, z);
  trees(g, 5, -26, -9.5, -12, -3, 4); trees(g, 5, 9.5, 26, -12, -3, 5); trees(g, 12, -30, 30, -28, -16, 6); houses(g, 10, -34, 34, -38, -30, 7);
  for (const s of [-1, 1]) g.add(pole(s * 9, -1.6)); g.add(bunting(V(-9, 4.6, -1.6), V(9, 4.6, -1.6), 1.1, 30));
  return g;
};
const crossingSet = () => {
  const g = new THREE.Group();
  g.add(strip(4.6, 240, "#ecd9b0", 0, 0.02, 0), strip(0.45, 240, "#d9bf94", 0.9, 0.025, 0), strip(0.45, 240, "#d9bf94", -0.9, 0.025, 0));
  trees(g, 7, 3.6, 12, -20, -4, 8); trees(g, 7, -12, -3.6, -20, -4, 9); trees(g, 5, 3.8, 12, 6, 24, 10); trees(g, 5, -12, -3.8, 6, 24, 11);
  trees(g, 10, -30, 30, -34, -22, 12); houses(g, 8, -30, 30, -44, -36, 13);
  for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), mat(i % 2 ? "#b9894f" : "#a8794a", 1)); h.position.set(-120 + i * 60, -3, -120); h.scale.set(40, 14, 20); g.add(h); }
  return g;
};
const stationSet = () => {
  const g = new THREE.Group(), pl = SITE.plat, zc = 5.4;
  g.add(track(0), track(-4.4), box(70, pl, 8.2, "#b8a68a", 0, pl / 2, zc), box(70, 0.04, 8.2, "#cdbb9c", 0, pl + 0.02, zc), box(70, 0.03, 0.35, "#f0c23a", 0, pl + 0.04, 1.5));
  const roof = mesh(new THREE.BoxGeometry(70, 0.14, 4.8), mat("#6a5240"), 0, pl + 3.05, 7.2, false); roof.rotation.x = 0.06; g.add(roof, mesh(new THREE.BoxGeometry(70, 0.5, 0.1), mat("#7a4a2e"), 0, pl + 2.95, 4.9, false));
  const xs = [-28, -20, -12, -4, 4, 12, 20, 28];
  for (const x of xs) g.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.05, 8), mat("#3a2a22"), x, pl + 1.5, 4.9, false));
  for (let i = 0; i < xs.length - 1; i++) g.add(bunting(V(xs[i], pl + 2.85, 4.85), V(xs[i + 1], pl + 2.85, 4.85), 0.3, 16), garland(V(xs[i], pl + 2.65, 4.85), V(xs[i + 1], pl + 2.65, 4.85), 0.3));
  for (const x of [-8, 8]) g.add(cyl(0.06, 0.06, 2.6, "#2c2a2b", x, pl + 1.3, 2.2, 8), sphere(0.2, new THREE.MeshStandardMaterial({ color: "#fff2c4", emissive: "#ffd98a", emissiveIntensity: 1.6 }), x, pl + 2.7, 2.2));
  const sign = label("PUNE", 2.6, 0.7, "#f3e3b8", "#3a2a22", 200); sign.position.set(7, pl + 2.2, 4.8); g.add(sign);
  g.add(box(2.2, 0.12, 0.5, "#8a6244", -5.5, pl + 0.5, 8.6), box(2.2, 0.5, 0.08, "#8a6244", -5.5, pl + 0.8, 8.85));
  trees(g, 10, -30, 30, -22, -10, 14); houses(g, 8, -30, 30, -34, -26, 15);
  return g;
};
const insideSet = () => { const g = new THREE.Group(); hallInside(g); return g; };
/** soft round glow texture: warm centre fading to nothing */
const glowTex = (inner: string, mid: string) => {
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d")!, g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, inner); g.addColorStop(0.35, mid); g.addColorStop(1, "rgba(255,200,120,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
};
/** the detective's night room: a blue map board under a warm hanging lamp, with pinned papers and red yarn */
const boardSet = () => {
  const g = new THREE.Group(), cv = document.createElement("canvas"); cv.width = 1800; cv.height = 1040; const c = cv.getContext("2d")!;
  c.fillStyle = "#33487a"; c.fillRect(0, 0, 1800, 1040); c.strokeStyle = "rgba(170,196,245,0.3)"; c.lineWidth = 3;
  for (let x = 0; x <= 1800; x += 90) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1040); c.stroke(); }
  for (let y = 0; y <= 1040; y += 90) { c.beginPath(); c.moveTo(0, y); c.lineTo(1800, y); c.stroke(); }
  c.lineWidth = 4; for (let k = 0; k < 6; k++) { c.beginPath(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2, r = 120 + k * 70 + 24 * Math.sin(a * 3 + k); const x = 560 + r * 1.5 * Math.cos(a), y = 520 + r * Math.sin(a); if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); }
  c.strokeStyle = "rgba(255,214,120,0.6)"; c.lineWidth = 8; c.setLineDash([26, 20]); c.beginPath(); c.moveTo(180, 820); c.bezierCurveTo(600, 300, 1100, 900, 1650, 240); c.stroke(); c.setLineDash([]);
  const pins: [number, number][] = [];
  const paper = (x: number, y: number, w: number, h: number, rot: number, tone: string, k: number) => {
    c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = "rgba(10,14,40,0.35)"; c.fillRect(-w / 2 + 10, -h / 2 + 12, w, h); c.fillStyle = tone; c.fillRect(-w / 2, -h / 2, w, h);
    c.strokeStyle = "rgba(60,50,60,0.7)"; c.lineWidth = 4;
    for (let l = 0; l < 4 + (k % 3); l++) { c.beginPath(); c.moveTo(-w / 2 + 18, -h / 2 + 40 + l * 26); c.lineTo(w / 2 - 18 - (l % 2) * 30 - 10 * k % 20, -h / 2 + 40 + l * 26); c.stroke(); }
    if (k % 3 === 0) { c.fillStyle = "rgba(200,60,50,0.8)"; c.beginPath(); c.arc(w / 4, h / 4, 20, 0, 7); c.fill(); }
    if (k % 3 === 1) { c.strokeStyle = "rgba(60,90,160,0.8)"; c.beginPath(); c.moveTo(-w / 3, h / 3); c.lineTo(0, h / 8); c.lineTo(w / 3, h / 3); c.stroke(); }
    c.fillStyle = "#d8352c"; c.beginPath(); c.arc(0, -h / 2 + 14, 11, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,0.55)"; c.beginPath(); c.arc(-3, -h / 2 + 11, 3.5, 0, 7); c.fill();
    c.restore(); pins.push([x + Math.sin(rot) * (h / 2 - 14), y - Math.cos(rot) * (h / 2 - 14)]);
  };
  const tones = ["#f7ecc9", "#f2e0b0", "#e6efd8", "#f7d9c8"];
  [[200, 160, 230, 190, -0.08], [470, 110, 200, 160, 0.06], [170, 430, 210, 170, 0.1], [330, 800, 240, 180, -0.05], [660, 880, 200, 150, 0.08], [1290, 880, 230, 160, -0.07], [1590, 760, 230, 180, 0.07], [1630, 470, 220, 170, -0.1], [1570, 150, 240, 190, 0.05], [1300, 110, 190, 150, -0.06], [110, 640, 180, 150, 0.12], [860, 960, 190, 120, 0.03]].forEach(([x, y, w, h, r], i) => paper(x, y, w, h, r, tones[i % 4], i));
  c.strokeStyle = "#d8352c"; c.lineWidth = 5; for (let i = 0; i < pins.length - 1; i += 2) { c.beginPath(); c.moveTo(pins[i][0], pins[i][1]); c.lineTo(pins[(i + 3) % pins.length][0], pins[(i + 3) % pins.length][1]); c.stroke(); }
  const lamp = c.createRadialGradient(1380, 60, 40, 1380, 60, 1050); lamp.addColorStop(0, "rgba(255,206,120,0.75)"); lamp.addColorStop(0.5, "rgba(255,170,90,0.28)"); lamp.addColorStop(1, "rgba(255,150,80,0)"); c.fillStyle = lamp; c.fillRect(0, 0, 1800, 1040);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const wc = document.createElement("canvas"); wc.width = 512; wc.height = 256; const w2 = wc.getContext("2d")!, wg = w2.createRadialGradient(330, 40, 10, 330, 40, 300); wg.addColorStop(0, "#9a6a5a"); wg.addColorStop(0.4, "#4c3f6a"); wg.addColorStop(1, "#262d5a"); w2.fillStyle = wg; w2.fillRect(0, 0, 512, 256);
  const wt = new THREE.CanvasTexture(wc); wt.colorSpace = THREE.SRGBColorSpace;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshBasicMaterial({ map: wt })); wall.position.set(0, 10, -3.4);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.2), new THREE.MeshBasicMaterial({ map: t, color: "#e8e8f0" })); panel.position.set(0, 3.2, -3.3);
  const floor = strip(80, 40, "#6a4a46", 0, 0, 0);
  g.add(wall, panel, floor, box(9.4, 0.2, 0.2, "#8a5e40", 0, 5.9, -3.25), box(9.4, 0.2, 0.2, "#8a5e40", 0, 0.5, -3.25), box(0.2, 5.6, 0.2, "#8a5e40", -4.7, 3.2, -3.25), box(0.2, 5.6, 0.2, "#8a5e40", 4.7, 3.2, -3.25));
  // the lamp: a cord, a tin shade and a bulb over the right of the board, with a soft warm halo
  const bulb = new THREE.MeshStandardMaterial({ color: "#fff2c4", emissive: "#ffd98a", emissiveIntensity: 2.2 });
  const shadeM = mesh(new THREE.ConeGeometry(0.62, 0.5, 20, 1, true), new THREE.MeshStandardMaterial({ color: "#c8923a", roughness: 0.5, side: THREE.DoubleSide }), 2.4, 5.2, -2.7, false);
  g.add(cyl(0.012, 0.012, 1.4, "#2a2226", 2.4, 6.1, -2.7, 4), shadeM, sphere(0.16, bulb, 2.4, 4.95, -2.7));
  for (const [r, op, y] of [[3.6, 0.55, 4.7], [7.5, 0.32, 4.2]] as const) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,224,160,0.95)", "rgba(255,190,110,0.35)"), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sp.scale.set(r, r, 1); sp.position.set(2.4, y, -2.8); g.add(sp); }
  return g;
};

/** a soft cream cloud for smoke, drawn on a sprite so it fades; never grey */
export class Smoke {
  sp: THREE.Sprite[] = [];
  constructor(parent: THREE.Object3D, n = 14) {
    const tex = glowTex("rgba(255,247,232,1)", "rgba(255,236,208,0.85)");
    for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, color: i % 3 ? "#fff6e6" : "#ffe9cc" })); s.visible = false; s.renderOrder = 3; parent.add(s); this.sp.push(s); }
  }
  begin() { for (const s of this.sp) s.visible = false; }
  put(i: number, x: number, y: number, z: number, size: number, op: number) { const s = this.sp[i]; s.visible = op > 0.01; s.position.set(x, y, z); s.scale.set(size, size, 1); (s.material as THREE.SpriteMaterial).opacity = Math.min(1, op); }
}
/** a flat warm-white sheet laid right in front of the lens: fades a shot in or out */
export class Veil {
  m: THREE.Mesh;
  constructor(parent: THREE.Object3D, color = "#ffe7c4") { this.m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.3), transparent: true, depthTest: false, depthWrite: false, fog: false, opacity: 0 })); this.m.renderOrder = 30; this.m.visible = false; this.m.frustumCulled = false; parent.add(this.m); }
  set(cam: THREE.Camera, op: number) { this.m.visible = op > 0.005; if (!this.m.visible) return; const d = new THREE.Vector3(); cam.getWorldDirection(d); this.m.position.copy(cam.position).addScaledVector(d, 0.6); this.m.quaternion.copy(cam.quaternion); this.m.scale.set(4, 4, 1); (this.m.material as THREE.MeshBasicMaterial).opacity = Math.min(1, op); }
}

export type Place = "road" | "hall" | "crossing" | "station" | "inside" | "board";
/** outdoors by default; a shot's `set` picks the place. Reuses World for its lights, sky and sun, and hides its red earth and gum trees */
export class Pune {
  root: THREE.Group; w: World; sets: Record<Place, THREE.Group>; ground: THREE.Mesh;
  constructor(scene: THREE.Scene, public shots: { set?: string }[]) {
    const w = (this.w = new World(scene)); this.root = w.root;
    const keep = new Set<THREE.Object3D>([w.sky, w.sun.target, ...w.clouds]);
    for (const o of [...this.root.children]) if (!(o as THREE.Light).isLight && !keep.has(o)) o.visible = false;
    (w.clouds[0].material as THREE.MeshBasicMaterial).color.set("#ffd6c2");
    this.ground = ground(); this.ground.add(pebbles(500, 40)); this.root.add(this.ground);
    this.sets = { road: roadSet(), hall: hallSet(), crossing: crossingSet(), station: stationSet(), inside: insideSet(), board: boardSet() };
    for (const k of Object.values(this.sets)) { k.visible = false; this.root.add(k); }
  }
  update(f: number, i: number, _L: number) {
    const s = (this.shots[i].set ?? "road") as Place, night = s === "board", room = s === "inside", w = this.w;
    (Object.keys(this.sets) as Place[]).forEach((k) => (this.sets[k].visible = k === s));
    this.ground.visible = !night && !room; w.sky.visible = !night; w.clouds.forEach((c) => (c.visible = !night && !room));
    w.update(f, V(0, 0, -1), 1);
    if (night) {
      w.hemi.color.set("#c4ceff"); w.hemi.groundColor.set("#6a4a4a"); w.hemi.intensity = 1.6; w.sun.color.set("#ffe2b8"); w.sun.intensity = 1.5;
      w.fog.color.copy(untone("#262d5a")); w.fog.near = 40; w.fog.far = 110;
    } else {
      w.hemi.color.set("#fff3ea"); w.hemi.groundColor.set("#e8cba2"); w.hemi.intensity = 2.5;
      w.sun.color.set("#fff0dc"); w.sun.intensity = 2.7; w.sun.position.copy(w.sun.target.position).add(V(-9, 26, 17));
      w.skyU.top.value.copy(untone("#ee9aa8")); w.skyU.bot.value.copy(untone("#ffc08a")); w.fog.color.copy(untone("#fbc9a0")); w.fog.near = 30; w.fog.far = 170;
    }
  }
}

// ---------------------------------------------------------------- Gandhi: shawl, ears, moustache and folded hands, drawn over the Person card
export const GSKIN = "#c98d62";
/** where the joined hands go for Person.front (design px) so the drawn arms hide under the shawl: pass as handR / handL */
export const gHands = (seed: number): { R: P2; L: P2 } => { const H = headBlob(seed, 118, 0), HH = 2 * H.b, chin = 975 - 1.4 * HH - 1.1 * HH; return { R: [306, chin + 0.45 * HH], L: [294, chin + 0.45 * HH] }; };
const bez = (a: P2, c: P2, b: P2, n = 10): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]] as P2; });
/** pass as the second argument of Person.front; seed must be the seed given to front(). He wears the white shawl from the left shoulder across the chest
 *  (it covers the jacket buttons), a bare right shoulder, two ears and a thick white moustache; namaste draws both forearms and the palms pressed together. */
export const shawl = (seed: number, o: { sit?: boolean; namaste?: boolean } = {}) => (p: Pen) => {
  const H = headBlob(seed, 118, 0), HH = 2 * H.b, W = 2 * H.a, u = W / 100, Ta = (0.4 * W) / 1.06, cx = 300, hc0 = 0;
  const bot = o.sit ? 975 - 0.2 * HH : 975 - 1.4 * HH, c = bot - 1.1 * HH, hc = c - H.b, WH = "#fbf8ee", FOLD = "#d6cdb6", sk = GSKIN;
  void hc0;
  const X = (k: number): number => cx + k * Ta, Y = (k: number): number => c + k * HH;
  // bare right shoulder and chest
  p.poly([[X(0.15), Y(0.02)], [X(0.6), Y(0.03)], [X(0.9), Y(0.1)], [X(0.95), Y(0.3)], [X(0.97), Y(0.64)], [X(0.45), Y(0.26)]], sk, 0);
  // the shawl: from the neck down across the chest and over the waist (no outline on the lower sides: it merges with the dhoti)
  const M: P2[] = [[X(-0.4), Y(-0.02)], [X(0.15), Y(0.02)], [X(0.45), Y(0.26)], [X(0.97), Y(0.64)], [X(0.93), Y(1.0)], [X(0.6), Y(1.1)], [X(-0.6), Y(1.1)], [X(-0.95), Y(0.96)], [X(-0.95), Y(0.3)]];
  p.poly(M, WH, 0);
  p.clip(M, () => { for (const d of [0.2, 0.42, 0.66]) p.stroke([[X(0.1), Y(0.02 + d)], [X(0.5), Y(0.26 + d)], [X(1.0), Y(0.64 + d)]], 1.5 * u, FOLD); });
  p.stroke([[X(-0.4), Y(-0.02)], [X(0.15), Y(0.02)], [X(0.45), Y(0.26)], [X(0.97), Y(0.64)]], 2.4 * u);
  // the end of the shawl hangs over the left shoulder and down his left side (screen left)
  const L: P2[] = [[X(-0.3), Y(0.03)], [X(-0.95), Y(0.0)], [X(-1.25), Y(0.22)], [X(-1.34), Y(0.62)], [X(-1.08), Y(0.96)], [X(-0.7), Y(0.74)], [X(-0.36), Y(0.4)]];
  p.poly(smooth(L, 4), WH, 2.4 * u);
  for (const q of [[[-0.8, 0.06], [-0.98, 0.5], [-0.92, 0.82]], [[-0.55, 0.14], [-0.6, 0.5], [-0.5, 0.66]]]) p.stroke(q.map(([a, b]) => [X(a), Y(b)] as P2), 1.4 * u, FOLD);
  // ears, sticking out a little: skin drawn over the head outline, the inner half blended back into the face
  for (const s of [-1, 1]) {
    const ex = cx + s * 0.99 * H.a, ey = hc + 0.1 * H.b, rx = 0.17 * H.a, ry = 0.3 * H.b;
    p.ell(ex + s * 0.05 * rx, ey, rx, ry, sk, 3.2 * u);
    p.ell(ex - s * 0.5 * rx, ey, rx * 0.8, ry * 0.8, sk, 0);
    p.arc(ex + s * 0.12 * rx, ey + 0.05 * ry, rx * 0.45, ry * 0.5, s > 0 ? -70 : 110, s > 0 ? 80 : 260, 1.6 * u, shade(sk, 0.6));
  }
  // a thick white moustache over the thin one the face draws
  for (const s of [-1, 1]) {
    const q: P2[] = [[cx + s * 0.4 * u, hc + 10.5 * u], [cx + s * 9 * u, hc + 9.6 * u], [cx + s * 19 * u, hc + 13 * u], [cx + s * 25 * u, hc + 20.5 * u], [cx + s * 18 * u, hc + 20 * u], [cx + s * 9 * u, hc + 16.5 * u], [cx + s * 0.4 * u, hc + 15 * u]];
    p.poly(smooth(q, 3), "#f6f2e8", 1.7 * u);
    p.stroke([[cx + s * 4 * u, hc + 12.5 * u], [cx + s * 14 * u, hc + 15 * u]], 1.1 * u, "#cfc8b8");
  }
  if (o.namaste) {
    const arm = (s: number) => { const S: P2 = [X(s * 0.85), Y(0.12)], E: P2 = [X(s * 1.08), Y(0.8)], Wr: P2 = [cx + s * 0.05 * HH, Y(0.6)]; p.band([...bez(S, [X(s * 1.1), Y(0.45)], E), ...bez(E, [X(s * 0.55), Y(0.78)], Wr).slice(1)], sk, 6.4 * u, 2.1 * u, "round"); };
    arm(-1); arm(1);
    const palm: P2[] = [[cx, Y(0.1)], [cx + 0.055 * HH, Y(0.2)], [cx + 0.085 * HH, Y(0.38)], [cx + 0.07 * HH, Y(0.58)], [cx + 0.03 * HH, Y(0.68)], [cx - 0.03 * HH, Y(0.68)], [cx - 0.07 * HH, Y(0.58)], [cx - 0.085 * HH, Y(0.38)], [cx - 0.055 * HH, Y(0.2)]];
    p.poly(smooth(palm, 3), sk, 2.4 * u);
    p.stroke([[cx, Y(0.12)], [cx, Y(0.55)]], 1.6 * u, shade(sk, 0.55));
    for (const s of [-1, 1]) p.stroke([[cx + s * 0.03 * HH, Y(0.16)], [cx + s * 0.05 * HH, Y(0.36)]], 1.2 * u, shade(sk, 0.6));
    for (const s of [-1, 1]) p.ell(cx + s * 0.06 * HH, Y(0.5), 0.028 * HH, 0.07 * HH, sk, 1.8 * u);
  }
};

// ---------------------------------------------------------------- paper props (600 x 600 unless noted)
const rect = (x: number, y: number, w: number, h: number): P2[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const star = (cx: number, cy: number, r0: number, r1: number, n: number, rot = 0): P2[] => Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2 + rot, r = i % 2 ? r0 : r1; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as P2; });
const circ = (cx: number, cy: number, r: number, n = 36): P2[] => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * Math.PI * 2), cy + r * Math.sin((i / n) * Math.PI * 2)] as P2);
const pie = (cx: number, cy: number, r: number, a: number): P2[] => [[cx, cy], ...Array.from({ length: 14 }, (_, i) => [cx + r * Math.sin((i / 13) * a), cy - r * Math.cos((i / 13) * a)] as P2)];

/** a round black cartoon bomb with a lit fuse: no face, no marks */
export const bomb = (p: Pen) => {
  p.line([[300, 195], [318, 150], [290, 115], [338, 85]], "#d9b36a", 10);
  p.ell(300, 400, 180, 176, "#2e2832", 14); p.ell(232, 335, 50, 32, "#8a8094", 0, 0, 360, -35); p.poly([[245, 235], [355, 235], [345, 195], [255, 195]], "#4a4350", 12);
  p.poly(star(340, 78, 24, 50, 7), "#ffb52e", 6); p.poly(star(340, 78, 12, 26, 7, 0.4), "#fff6c8", 0);
};
export const pocketWatch = (p: Pen) => {
  p.ell(300, 66, 44, 44, null, 14); p.poly(rect(270, 100, 60, 46), "#e6b83c", 12); p.ell(300, 360, 215, 215, "#e6b83c", 15); p.ell(300, 360, 175, 175, "#fff8e6", 11);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.stroke([[300 + 150 * Math.cos(a), 360 + 150 * Math.sin(a)], [300 + 166 * Math.cos(a), 360 + 166 * Math.sin(a)]], i % 3 ? 6 : 12); }
  p.stroke([[300, 360], [300, 225]], 12); p.stroke([[300, 360], [392, 360]], 15); p.dot(300, 360, 16);
};
/** an alarm clock; k 0..1 is how much of the five-minute wedge is painted red */
export const clock = (k: number) => (p: Pen) => {
  p.ell(165, 95, 72, 46, "#e6b83c", 13, 0, 360, -28); p.ell(435, 95, 72, 46, "#e6b83c", 13, 0, 360, 28);
  p.stroke([[185, 540], [140, 592]], 28); p.stroke([[415, 540], [460, 592]], 28);
  p.ell(300, 330, 252, 252, "#3a6fa8", 15); p.ell(300, 330, 208, 208, "#fff8e6", 12);
  const a = k * (Math.PI / 6); if (a > 0.02) p.poly(pie(300, 330, 200, a), "#e2402c", 0);
  for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; p.stroke([[300 + 176 * Math.sin(t), 330 - 176 * Math.cos(t)], [300 + 196 * Math.sin(t), 330 - 196 * Math.cos(t)]], i % 3 ? 6 : 12); }
  text(p, "5 MIN", 300, 468, 74, "#c4281a"); p.stroke([[300, 330], [300 + 170 * Math.sin(a), 330 - 170 * Math.cos(a)]], 14); p.stroke([[300, 330], [300, 250]], 18); p.dot(300, 330, 16);
};
/** 300 x 520: a phone showing a clock with the five minutes in red */
export const phoneClock = (p: Pen) => {
  p.poly(rect(30, 20, 240, 480), "#26232b", 14); p.poly(rect(55, 70, 190, 370), "#bfe6ee", 6); p.ell(150, 45, 28, 6, "#4a4650", 0);
  p.ell(150, 235, 70, 70, "#fff8e6", 7); p.poly(pie(150, 235, 62, Math.PI / 6), "#e2402c", 0); p.stroke([[150, 235], [150 + 56 * Math.sin(Math.PI / 6), 235 - 56 * Math.cos(Math.PI / 6)]], 6); p.stroke([[150, 235], [150, 190]], 8); text(p, "LATE", 150, 400, 52, "#c4281a");
};
/** 400 x 300: an open notebook; n lines of writing (a fraction is the line being written), a pencil at the end of it */
export const notebook = (n: number) => (p: Pen) => {
  p.poly(rect(30, 30, 340, 240), "#fbf4de", 12); for (let i = 0; i < 6; i++) p.dot(30, 60 + i * 38, 8, "#8a8a90");
  const full = Math.floor(n); let tip: P2 = [70, 70];
  for (let i = 0; i < Math.min(7, Math.ceil(n)); i++) { const len = i < full ? 260 : 260 * (n - full), y = 68 + i * 30, pts = Array.from({ length: Math.max(2, Math.round(len / 18)) }, (_, j) => [64 + j * 18, y + 6 * Math.sin(j * 1.7 + i)] as P2); p.stroke(pts, 6, "#2f4f9a"); tip = pts[pts.length - 1]; }
  p.line([[tip[0] + 6, tip[1] - 4], [tip[0] + 64, tip[1] - 58]], "#f2c43a", 16); p.poly([[tip[0] - 6, tip[1] + 6], [tip[0] + 4, tip[1] - 10], [tip[0] + 14, tip[1] - 2]], "#e8c8a0", 6);
};
/** a small medal on two ribbons, in a blue and a red that are not any flag */
export const medal = (p: Pen) => {
  p.poly([[200, 40], [280, 40], [335, 245], [255, 265]], "#2f6fa8", 10); p.poly([[400, 40], [320, 40], [265, 245], [345, 265]], "#d8453a", 10);
  p.ell(300, 390, 150, 150, "#e6b83c", 14); p.ell(300, 390, 118, 118, "#f8d86a", 8); p.poly(star(300, 390, 45, 100, 5, -Math.PI / 2), "#e6b83c", 8);
};
/** 600 x 800: "never found" with an empty dashed outline and a question mark, on two legs */
export const poster = (p: Pen) => {
  for (const x of [170, 430]) p.line([[x, 690], [x, 790]], "#8a6244", 30);
  p.poly([[40, 30], [560, 22], [570, 700], [34, 708]], "#f4e8c8", 14); p.poly(rect(70, 60, 460, 110), "#c4281a", 10); text(p, "NEVER FOUND", 300, 140, 62, "#fff3d0");
  p.g.setLineDash([26, 18]); p.g.lineCap = "butt"; p.poly(circ(300, 330, 100), null, 10); p.poly([[110, 660], [130, 560], [200, 500], [300, 488], [400, 500], [470, 560], [490, 660]], null, 10); p.g.setLineDash([]);
  text(p, "?", 300, 400, 230, "#c4281a"); p.dot(70, 52, 12, "#d8352c"); p.dot(530, 50, 12, "#d8352c");
};
/** an arrow sign: "NOT HERE" over a big arrow pointing down at the empty seat */
export const notHere = (p: Pen) => {
  p.poly(rect(40, 40, 520, 290), "#f3dfae", 16); text(p, "NOT", 300, 170, 112); text(p, "HERE", 300, 300, 112, "#c4281a");
  p.poly([[240, 330], [360, 330], [360, 430], [430, 430], [300, 580], [170, 430], [240, 430]], "#e2402c", 14);
};
/** 300 x 240 */
export const equals = (p: Pen) => { p.poly(rect(40, 30, 220, 70), "#e2402c", 14); p.poly(rect(40, 140, 220, 70), "#e2402c", 14); };
/** 600 x 520: a paper card with a sunny panel, a ledge for the toy car, and a label */
export const carCard = (s: string) => (p: Pen) => { p.poly(rect(30, 30, 540, 460), "#f8efd8", 16); p.poly(rect(55, 55, 490, 300), "#ffd6a8", 8); p.poly(rect(55, 335, 490, 40), "#c9a06a", 8); text(p, s, 300, 450, 66); };
/** 400 x 480: a pinned note for the detective board */
export const note = (k: "hall" | "car" | "q") => (p: Pen) => {
  p.poly(rect(30, 40, 340, 420), "#f7ecc9", 14); p.dot(200, 64, 16, "#d8352c");
  if (k === "hall") { p.poly(rect(70, 220, 260, 140), "#e6c595", 10); p.ell(200, 200, 62, 46, "#d9a05a", 9, 180, 360); for (const x of [110, 200, 290]) p.poly([[x - 28, 360], [x - 28, 285], [x, 262], [x + 28, 285], [x + 28, 360]], "#3a2a2a", 7); text(p, "HALL", 200, 425, 64); }
  else if (k === "car") { p.poly([[70, 320], [70, 280], [170, 280], [205, 235], [280, 235], [290, 280], [335, 285], [335, 320]], "#2c5a3b", 10); for (const x of [125, 285]) p.ell(x, 330, 30, 30, "#1f1c1e", 8); text(p, "CAR", 200, 425, 64); }
  else text(p, "?", 200, 370, 270, "#c4281a");
};
/** 900 x 600: a bullock cart facing right, drawn from the side */
export const cart = (p: Pen) => {
  p.poly([[80, 300], [500, 300], [470, 395], [110, 395]], "#c99a62", 14); p.ell(290, 275, 190, 62, "#e6c46a", 10);
  p.line([[480, 360], [700, 385]], "#7a5238", 16);
  p.ell(250, 470, 120, 120, "#a8784a", 14); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI; p.stroke([[250 - 108 * Math.cos(a), 470 - 108 * Math.sin(a)], [250 + 108 * Math.cos(a), 470 + 108 * Math.sin(a)]], 8, "#7a5238"); } p.ell(250, 470, 22, 22, "#5a3b2a", 8);
  for (const [x, y] of [[705, 410], [800, 410]]) p.line([[x, y], [x - 4, 540]], "#e8dcc4", 24);
  p.ell(760, 340, 118, 76, "#e8dcc4", 14); p.ell(700, 275, 38, 34, "#e8dcc4", 12); p.line([[860, 300], [830, 250], [865, 232]], "#f4efe0", 12);
  p.ell(850, 345, 48, 40, "#e8dcc4", 12); p.dot(858, 335, 7); p.line([[690, 280], [800, 290]], "#7a5238", 12); p.line([[648, 340], [610, 430]], "#d4c4a4", 10);
};
/** 600 x 600: a bicycle from the side, facing right */
export const bike = (p: Pen) => {
  for (const x of [150, 450]) { p.ell(x, 420, 130, 130, null, 14); p.ell(x, 420, 124, 124, null, 4); p.dot(x, 420, 10); }
  p.stroke([[150, 420], [260, 420], [330, 280], [230, 280], [150, 420]], 12); p.stroke([[330, 280], [450, 420]], 12); p.stroke([[260, 420], [230, 280]], 10); p.stroke([[330, 280], [345, 230], [400, 225]], 12);
  p.poly([[195, 262], [270, 262], [262, 282], [200, 282]], INK, 6);
};
/** 500 x 500: a goat facing right, looking at the viewer */
export const goat = (open = false) => (p: Pen) => {
  for (const x of [150, 200, 300, 345]) p.line([[x, 330], [x - 3, 450]], "#efe6d2", 18); p.ell(250, 300, 135, 76, "#efe6d2", 14); p.line([[120, 270], [92, 215]], "#efe6d2", 16);
  p.line([[345, 260], [400, 215]], "#efe6d2", 44); p.ell(410, 205, 54, 46, "#efe6d2", 13); p.line([[405, 160], [388, 108], [425, 100]], "#d8cdb4", 10); p.line([[435, 165], [458, 120]], "#d8cdb4", 10);
  p.ell(372, 188, 26, 14, "#e2d6bd", 9, 0, 360, 30); p.dot(425, 198, 7); p.dot(462, 224, 6); p.poly([[425, 248], [440, 248], [432, 285]], "#d8cdb4", 8);
  if (open) { p.poly([[372, 204], [412, 216], [380, 244]], "#7a2e2e", 7); p.ell(392, 232, 26, 14, "#efe6d2", 8, 0, 360, 25); } else p.stroke([[366, 208], [410, 218]], 7);
};
/** 500 x 300: a brass horn, mouthpiece at the left, bell at the right */
export const horn = (p: Pen) => {
  p.line([[60, 150], [300, 150]], "#e6b83c", 22); p.line([[110, 150], [110, 235], [250, 235], [250, 160]], "#e6b83c", 18);
  p.poly([[300, 115], [465, 35], [465, 265], [300, 185]], "#f2c84a", 14); p.ell(50, 150, 20, 26, "#e6b83c", 10);
};
/** 700 x 620: a thought bubble full of fireworks in pink, yellow and teal */
export const thought = (p: Pen) => {
  const B: [number, number, number][] = [[200, 260, 130], [350, 200, 150], [520, 260, 130], [430, 360, 140], [250, 380, 120]];
  for (const [x, y, r] of B) p.ell(x, y, r, r * 0.82, "#fffaf0", 14); for (const [x, y, r] of B) p.ell(x, y, r - 7, r * 0.82 - 7, "#fffaf0", 0);
  p.ell(130, 490, 34, 28, "#fffaf0", 10); p.ell(80, 560, 20, 17, "#fffaf0", 9);
  for (const [x, y, r, c] of [[300, 235, 78, "#e8607a"], [455, 300, 88, "#f5c83c"], [255, 370, 64, "#2fa4b0"]] as const) for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; p.stroke([[x + 0.3 * r * Math.cos(a), y + 0.3 * r * Math.sin(a)], [x + r * Math.cos(a), y + r * Math.sin(a)]], 9, c); p.dot(x + 1.1 * r * Math.cos(a), y + 1.1 * r * Math.sin(a), 6, c); }
};
/** 700 x 700: the paper blast, jagged and white-orange */
export const bang = (p: Pen) => { p.poly(star(350, 350, 200, 330, 11, 0.2), "#ff9d2e", 18); p.poly(star(350, 350, 130, 235, 11, 0.55), "#ffe58a", 12); p.poly(star(350, 350, 70, 150, 9, 0), "#fffaf0", 0); text(p, "BANG!", 350, 385, 110, "#c4281a"); };
/** 500 x 500: an emu's brown feathery arm with a big wristwatch */
export const wristwatch = (p: Pen) => {
  p.line([[380, 520], [270, 300]], "#7a5940", 70); for (let i = 0; i < 5; i++) p.stroke([[330 + i * 12, 470 - i * 36], [300 + i * 12, 500 - i * 36]], 8, "#4d3729");
  p.band([[285, 330], [330, 420]], "#8a2e2a", 64, 8); p.ell(250, 250, 100, 100, "#e6b83c", 13); p.ell(250, 250, 78, 78, "#fff8e6", 9);
  for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; p.stroke([[250 + 60 * Math.sin(t), 250 - 60 * Math.cos(t)], [250 + 72 * Math.sin(t), 250 - 72 * Math.cos(t)]], i % 3 ? 4 : 8); }
  p.stroke([[250, 250], [250, 192]], 7); p.stroke([[250, 250], [292, 262]], 9); p.dot(250, 250, 8);
};
/** a big white glove pointing its finger straight at the viewer */
export const finger = (p: Pen) => {
  p.ell(300, 420, 210, 160, "#fbf4e8", 15); for (const x of [175, 245, 315, 385]) p.ell(x, 520, 44, 36, "#fbf4e8", 10);
  p.ell(300, 300, 104, 132, "#fffaf0", 15); p.ell(300, 220, 62, 46, "#f6d9d0", 8); p.stroke([[240, 330], [240, 400]], 7, "#d8cdb4"); p.stroke([[360, 330], [360, 400]], 7, "#d8cdb4");
};
/** 500 x 300 */
export const honk = (p: Pen) => { const wide = (pts: P2[]): P2[] => pts.map(([x, y]) => [250 + (x - 250) * 1.7, y] as P2); p.poly(wide(star(250, 150, 108, 140, 11, 0.1)), "#ffd23f", 11); text(p, "HONK!", 250, 178, 82, "#c4281a"); };
