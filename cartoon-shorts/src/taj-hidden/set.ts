// Set for "How Do You Hide the Taj Mahal": everything is solid 3D. 1 unit is about 10 m for the building; people and the emu are
// bigger than life so they can be read on a phone. The cloth is a sheet that falls over the real shape of the building.
import * as THREE from "three";
import { untone } from "../lib/shade";
import { rnd } from "../emu-war/world";

export const M = (c: string, rough = 0.85, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, ...more });
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const B = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d), C = (a: number, b: number, h: number, n = 24) => new THREE.CylinderGeometry(a, b, h, n), S = (r: number, n = 24) => new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7));
const c01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------------- the building
const arch = (w: number, h: number) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h * 0.58); s.bezierCurveTo(-w / 2, h * 0.84, -w * 0.16, h * 0.9, 0, h); s.bezierCurveTo(w * 0.16, h * 0.9, w / 2, h * 0.84, w / 2, h * 0.58); s.lineTo(w / 2, 0); s.closePath(); return s; };
const DOME: [number, number][] = [[1.26, 0], [1.46, 0.22], [1.61, 0.55], [1.66, 0.92], [1.58, 1.34], [1.36, 1.74], [1.02, 2.1], [0.62, 2.38], [0.26, 2.6], [0, 2.82]];
const onion = (k = 1) => new THREE.LatheGeometry(new THREE.SplineCurve(DOME.map(([x, y]) => new THREE.Vector2(x * k, y * k))).getPoints(44).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), 56);
export const taj = (glow = { value: 0 }, mirror = false) => {
  const g = new THREE.Group(), white = M("#f3eee4", 0.42), cream = M("#e2d8c6", 0.5), deep = M("#8f97ad", 0.9), dark = M("#4d566f", 0.95), line = M("#5c6a72", 0.7), gold = M("#e9b23c", 0.3, { metalness: 0.5, emissive: "#6a4a10" });
  for (const m of [white, cream]) { m.emissive.set(mirror ? "#8fa4d8" : "#9db8ff"); m.emissiveIntensity = mirror ? 0.3 : 0; if (!mirror) g.userData.glow = [...(g.userData.glow ?? []), m]; }
  const add = (o: THREE.Object3D) => (g.add(o), o), ex = (s: THREE.Shape, d: number, m: THREE.Material) => mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 }), m);
  const chhatri = (x: number, y: number, z: number, k: number) => { const q = new THREE.Group(); q.add(mesh(C(0.5, 0.5, 0.08, 8), cream, 0, 0.04)); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.39; q.add(mesh(C(0.045, 0.045, 0.5, 8), white, 0.4 * Math.cos(a), 0.32, 0.4 * Math.sin(a))); } q.add(mesh(C(0.58, 0.54, 0.07, 8), cream, 0, 0.6)); const d = mesh(onion(0.27), white, 0, 0.63); q.add(d, mesh(C(0.015, 0.03, 0.3, 8), gold, 0, 1.5)); q.position.set(x, y, z); q.scale.setScalar(k); g.add(q); };
  // plinth with blind arches, and the steps
  add(mesh(B(9.7, 0.65, 9.7), white, 0, 0.325)); add(mesh(B(9.85, 0.07, 9.85), cream, 0, 0.66));
  for (let r = 0; r < 4; r++) for (let i = 0; i < 13; i++) { const q = mesh(new THREE.ShapeGeometry(arch(0.46, 0.46)), deep); q.position.set(-4.32 + i * 0.72, 0.06, 4.86); const h = new THREE.Group(); h.rotation.y = (r * Math.PI) / 2; h.add(q); g.add(h); }
  for (let i = 0; i < 4; i++) add(mesh(B(1.5, 0.16, 0.2), cream, 0, 0.08 + i * 0.16, 5.55 - i * 0.18));
  const b = new THREE.Group(); b.position.y = 0.69; g.add(b);
  const o = (k: number) => { const s = new THREE.Shape(), a = 2.85 * k, c = 2.05 * k; [[a, c], [c, a], [-c, a], [-a, c], [-a, -c], [-c, -a], [c, -a], [a, -c]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
  const slab = (k: number, h: number, y: number, m: THREE.Material) => { const q = ex(o(k), h, m); q.rotation.x = -Math.PI / 2; q.position.y = y; b.add(q); };
  slab(1, 2.3, 0, white); slab(1.025, 0.09, 2.3, cream); slab(1.012, 0.1, 0, cream); slab(1.006, 0.05, 1.17, cream);
  const niche = (p: THREE.Group, x: number, y: number, z: number, w: number, h: number) => {
    const s = new THREE.Shape(); s.moveTo(-w * 0.72, -0.05); s.lineTo(w * 0.72, -0.05); s.lineTo(w * 0.72, h * 1.14); s.lineTo(-w * 0.72, h * 1.14); s.closePath(); s.holes.push(arch(w, h));
    const f = ex(s, 0.07, white), k = mesh(new THREE.ShapeGeometry(arch(w, h)), deep), d = mesh(new THREE.ShapeGeometry(arch(w * 0.5, h * 0.62)), dark); f.position.set(x, y, z); k.position.set(x, y, z + 0.012); d.position.set(x, y, z + 0.02); p.add(f, k, d);
  };
  for (let r = 0; r < 4; r++) {
    const p = new THREE.Group(); p.rotation.y = (r * Math.PI) / 2; b.add(p);
    const W = 1.95, H = 3.05, s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.closePath(); s.holes.push(arch(1.26, 2.3));
    const f = ex(s, 0.5, white); f.position.z = 2.62; p.add(f); const k = mesh(new THREE.ShapeGeometry(arch(1.26, 2.3)), deep); k.position.z = 2.87; p.add(k); const d = mesh(new THREE.ShapeGeometry(arch(0.62, 1.15)), dark); d.position.z = 2.885; p.add(d); const u = mesh(new THREE.ShapeGeometry(arch(0.5, 0.5)), dark); u.position.set(0, 1.32, 2.885); p.add(u);
    for (const [w, h, x, y] of [[0.045, 2.72, -0.8, 1.42], [0.045, 2.72, 0.8, 1.42], [1.64, 0.045, 0, 2.78]]) p.add(mesh(B(w, h, 0.02), line, x, y, 3.13));
    p.add(mesh(B(2.05, 0.08, 0.56), cream, 0, 3.07, 2.87)); for (const x of [-1, 1]) { p.add(mesh(C(0.05, 0.05, 3.3, 8), white, x, 1.65, 3.08)); p.add(mesh(S(0.09, 12), white, x, 3.36, 3.08)); }
    for (const x of [-1.5, 1.5]) for (const y of [0.16, 1.3]) niche(p, x, y, 2.85, 0.56, 0.84);
    const q = new THREE.Group(); q.rotation.y = ((r + 0.5) * Math.PI) / 2; b.add(q); for (const y of [0.16, 1.3]) niche(q, 0, y, 3.465, 0.56, 0.84);
  }
  b.add(mesh(C(1.3, 1.34, 0.78, 48), white, 0, 2.76), mesh(C(1.36, 1.36, 0.07, 48), cream, 0, 3.12)); const ring = mesh(new THREE.TorusGeometry(1.31, 0.035, 8, 60), line, 0, 2.9); ring.rotation.x = Math.PI / 2; b.add(ring);
  b.add(mesh(onion(), white, 0, 3.12), mesh(C(0.28, 0.42, 0.14, 20), cream, 0, 5.78), mesh(C(0.025, 0.05, 0.85, 10), gold, 0, 6.2), mesh(S(0.11, 14), gold, 0, 5.98), mesh(S(0.075, 14), gold, 0, 6.24));
  for (const x of [-1, 1]) for (const z of [-1, 1]) { chhatri(x * 1.85, 0.69 + 2.38, z * 1.85, 1); // minarets
    const X = x * 4.45, Z = z * 4.45; add(mesh(C(0.21, 0.31, 4, 20), white, X, 2.66, Z)); for (const y of [1.95, 3.3, 4.66]) { add(mesh(C(0.37, 0.27, 0.12, 20), cream, X, y, Z)); add(mesh(C(0.235, 0.235, 0.05, 20), line, X, y - 0.14, Z)); } chhatri(X, 4.72, Z, 0.58); }
  if (mirror) g.traverse((q) => { q.castShadow = q.receiveShadow = false; });
  return g;
};

// ---------------- the cloth
export const clothTex = () => tex(1024, 1024, (g) => { g.fillStyle = "#3f7a3c"; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 520; i++) { g.fillStyle = ["#2f6433", "#4f8f45", "#35703a", "#5b9a4c", "#2a5a30"][i % 5]; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(rnd(i, 1) * 1024, rnd(i, 2) * 1024, 18 + 46 * rnd(i, 3), 14 + 34 * rnd(i, 4), rnd(i, 5) * 3, 0, 7); g.fill(); }
  g.globalAlpha = 0.35; g.strokeStyle = "#1f4424"; g.lineWidth = 5; g.setLineDash([16, 12]); for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(1024, i * 128); g.stroke(); } });
const over = (x: number, z: number) => { // height of the sheet above (x, z): it hangs like a tent from every high point
  const d = Math.hypot(x, z), ax = Math.abs(x), az = Math.abs(z), b = Math.max(ax, az, (ax + az) * 0.6);
  let h = d < 1.88 ? 4.75 + 2.2 * Math.sqrt(1 - (d / 1.9) ** 2) : 4.9 - (d - 1.88) * 4.5; h = Math.max(h, 7.5 - d * 3.2);
  h = Math.max(h, 3.28 - Math.max(0, b - 3.08) * 2.6, 5 - Math.hypot(ax - 1.85, az - 1.85) * 1.45, 4.3 - Math.max(0, Math.min(ax, az) - 1.1) * 3 - Math.max(0, Math.max(ax, az) - 3.22) * 3);
  return Math.max(h, 6 - Math.hypot(ax - 4.45, az - 4.45) * 3, 0.95 - Math.max(0, Math.max(ax, az) - 5.1) * 1.6, 0.05);
};
export class Cloth {
  R = 120; A = 288; m: THREE.Mesh;
  constructor(map: THREE.Texture) {
    const g = new THREE.BufferGeometry(), n = (this.R + 1) * (this.A + 1), ix: number[] = []; g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    for (let r = 0; r < this.R; r++) for (let a = 0; a < this.A; a++) { const q = r * (this.A + 1) + a, w = q + this.A + 1; ix.push(q, q + 1, w, w, q + 1, w + 1); } g.setIndex(ix);
    this.m = mesh(g, M("#ffffff", 1, { map, side: THREE.DoubleSide })); this.m.frustumCulled = false;
  }
  /** p: 0 = a bundle on top of the dome, 1 = everything covered; wind shakes the hem */
  set(p: number, f = 0, wind = 0.5) {
    this.m.visible = p > 0.01; if (!this.m.visible) return; const P = this.m.geometry.attributes.position as THREE.BufferAttribute, U = this.m.geometry.attributes.uv as THREE.BufferAttribute;
    for (let r = 0, i = 0; r <= this.R; r++) for (let a = 0; a <= this.A; a++, i++) {
      const th = (a / this.A) * 6.28318, c = Math.cos(th), s = Math.sin(th), max = 5.75 / Math.max(Math.abs(c), Math.abs(s)) * (1 + 0.02 * Math.sin(th * 9)), hem = p * max * (1 + (1 - p) * 0.16 * Math.sin(th * 5 + 1)), d = (r / this.R) * Math.min(hem, max), x = d * c, z = d * s, e = c01((r / this.R - 0.82) / 0.18);
      const fold = 0.055 * Math.sin(th * 44 + d * 1.3) * c01(d / 1.4) + 0.05 * Math.sin(x * 3.1 + z * 1.7) + e * wind * (1 - 0.7 * c01((p - 0.97) / 0.03)) * 0.22 * (1 + Math.sin(f * 0.22 + th * 11));
      P.setXYZ(i, x, over(x, z) + 0.07 + fold, z); U.setXY(i, x / 11 + 0.5, z / 11 + 0.5);
    }
    P.needsUpdate = U.needsUpdate = true; this.m.geometry.computeVertexNormals();
  }
}
/** a loose sheet, w x d, moved by a height function */
export const sheet = (map: THREE.Texture, w: number, d: number, nx = 90, nz = 60) => { const g = new THREE.PlaneGeometry(w, d, nx, nz); g.rotateX(-Math.PI / 2); const m = mesh(g, M("#ffffff", 1, { map, side: THREE.DoubleSide })), p = g.attributes.position as THREE.BufferAttribute, base = p.array.slice(); m.frustumCulled = false;
  return { m, wave: (fn: (x: number, z: number) => [number, number, number] | number) => { for (let i = 0; i < p.count; i++) { const x = base[i * 3], z = base[i * 3 + 2], q = fn(x, z); if (typeof q === "number") p.setXYZ(i, x, q, z); else p.setXYZ(i, ...q); } p.needsUpdate = true; g.computeVertexNormals(); } }; };

// ---------------- a worker, about 1 unit tall
const SKIN = ["#8a5a3c", "#a06a44", "#7a4c32", "#96623f"], SHIRT = ["#e8e0cc", "#d9773a", "#3f78a8", "#e8c04a", "#b8453e", "#f2ead8"], TUR = ["#e2702e", "#f2e6c8", "#c8363a", "#e8b838", "#4a86a8"];
export type Pose = { walk?: number; l?: number; r?: number; lean?: number; hop?: number; look?: number };
export class Toy {
  g = new THREE.Group(); up = new THREE.Group(); head = new THREE.Group(); arms: THREE.Group[] = []; legs: THREE.Group[] = [];
  constructor(parent: THREE.Object3D, i = 0) {
    const sk = M(SKIN[i % 4], 0.7), sh = M(SHIRT[(i * 5 + 1) % 6]), tu = M(TUR[(i * 3) % 5]), wh = M("#efe6d2"), ink = M("#1c1320", 0.4);
    this.up.add(mesh(new THREE.CapsuleGeometry(0.155, 0.24, 6, 18), sh, 0, 0.5)); this.up.add(mesh(C(0.16, 0.2, 0.16, 18), wh, 0, 0.34)); this.head.position.y = 0.8; this.up.add(this.head);
    this.head.add(mesh(S(0.15), sk), mesh(S(0.165), tu, 0, 0.055), mesh(new THREE.TorusGeometry(0.135, 0.05, 10, 24).rotateX(Math.PI / 2 - 0.15), tu, 0, 0.05), mesh(S(0.05, 12), tu, 0, 0.21), mesh(S(0.026, 10), sk, 0, -0.02, 0.15)); (this.head.children[1] as THREE.Mesh).scale.set(0.92, 0.8, 0.92);
    for (const x of [-1, 1]) { this.head.add(mesh(S(0.022, 10), ink, x * 0.055, 0.005, 0.14)); const q = mesh(B(0.07, 0.022, 0.02), ink, x * 0.035, -0.062, 0.142); q.rotation.z = x * -0.25; this.head.add(q);
      const a = new THREE.Group(); a.position.set(x * 0.17, 0.63, 0); a.add(mesh(new THREE.CapsuleGeometry(0.048, 0.24, 4, 10), sh, 0, -0.14), mesh(S(0.055, 12), sk, 0, -0.31)); this.arms.push(a); this.up.add(a);
      const l = new THREE.Group(); l.position.set(x * 0.08, 0.3, 0); l.add(mesh(C(0.06, 0.05, 0.27, 10), wh, 0, -0.13), mesh(B(0.085, 0.045, 0.16), M("#5a3a2a"), 0, -0.278, 0.03)); this.legs.push(l); this.g.add(l); }
    this.g.add(this.up); parent.add(this.g);
  }
  /** l, r: how far the arms are raised forward, in radians (3 = straight up) */
  at(x: number, y: number, z: number, ry = 0, s = 1, p: Pose = {}) { const w = p.walk; this.g.position.set(x, y + (p.hop ?? 0) + (w === undefined ? 0 : 0.03 * s * Math.abs(Math.sin(w))), z); this.g.rotation.y = ry; this.g.scale.setScalar(s); this.up.rotation.x = p.lean ?? 0; this.head.rotation.y = p.look ?? 0;
    const k = w === undefined ? 0 : Math.sin(w) * 0.6; this.legs[0].rotation.x = k; this.legs[1].rotation.x = -k; this.arms[0].rotation.x = -(p.l ?? k); this.arms[1].rotation.x = -(p.r ?? -k); return this; }
}

// ---------------- the Major, an emu about 2 units tall
export type Mood = "calm" | "shock" | "proud" | "flat" | "worry";
export class Emu3 {
  g = new THREE.Group(); body = new THREE.Group(); head = new THREE.Group(); neck: THREE.Mesh[] = []; legs: THREE.Group[] = []; lids: THREE.Mesh[] = []; brows: THREE.Mesh[] = []; eyes: THREE.Group[] = []; jaw: THREE.Mesh; wings: THREE.Mesh[] = [];
  constructor(parent: THREE.Object3D) {
    const br = M("#6b4a36"), br2 = M("#8a6248"), blue = M("#86b4c6", 0.7), beak = M("#e79a34", 0.5), ink = M("#1c1320", 0.25), wh = M("#ffffff", 0.3), tan = M("#ecd6a2", 0.7), leg = M("#7d6a58");
    const b = mesh(S(0.5, 32), br); b.scale.set(0.82, 0.78, 1.12); this.body.add(b);
    const n = 230, tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(0.075, 0.34, 6), M("#ffffff", 1), n), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), mt = new THREE.Matrix4(), col = new THREE.Color(); tuft.castShadow = tuft.receiveShadow = true;
    for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, v = new THREE.Vector3(r * Math.cos(a) * 0.41, y * 0.38, r * Math.sin(a) * 0.55), d = new THREE.Vector3(v.x * 0.9, -0.34, -0.5 + v.z * 0.5).normalize(); tuft.setMatrixAt(i, mt.compose(v, Q.setFromUnitVectors(U, d), new THREE.Vector3(1, 0.8 + 0.5 * rnd(i), 1))); tuft.setColorAt(i, col.set(["#6b4a36", "#7d5840", "#5a3d2d", "#8f6a4e"][i % 4])); } this.body.add(tuft);
    for (const x of [-1, 1]) { const w = mesh(S(0.22), br2, x * 0.4, 0.02, 0.05); w.scale.set(0.35, 0.75, 1.15); this.wings.push(w); this.body.add(w); const l = new THREE.Group(); l.position.set(x * 0.19, 0.82, 0); l.add(mesh(S(0.16), br, 0, -0.1), mesh(C(0.045, 0.04, 0.66, 10), leg, 0, -0.44)); for (const k of [-0.35, 0, 0.35]) { const t = mesh(new THREE.CapsuleGeometry(0.035, 0.17, 4, 8), leg, Math.sin(k) * 0.1, -0.78, 0.07); t.rotation.set(Math.PI / 2, 0, -k); l.add(t); } this.legs.push(l); this.g.add(l); }
    for (let i = 0; i < 30; i++) { const t = i / 29, q = mesh(S(0.19 - 0.085 * t, 16), M("#" + new THREE.Color("#7d5840").lerp(new THREE.Color("#86b4c6"), c01(t * 1.7 - 0.5)).getHexString(), 0.9)); this.neck.push(q); this.g.add(q); }
    this.head.add(mesh(S(0.2, 28), blue)); const bk = mesh(new THREE.ConeGeometry(0.105, 0.36, 18).rotateX(Math.PI / 2), beak, 0, -0.03, 0.31); bk.scale.set(1.15, 0.62, 1); this.jaw = mesh(new THREE.ConeGeometry(0.08, 0.27, 16).rotateX(Math.PI / 2), M("#c87c24", 0.5), 0, -0.085, 0.26); this.jaw.scale.y = 0.45; this.head.add(bk, this.jaw);
    for (const x of [-1, 1]) { const e = new THREE.Group(); e.position.set(x * 0.112, 0.07, 0.13); e.rotation.y = x * 0.35; e.add(mesh(S(0.098, 22), wh), mesh(S(0.047, 16), ink, 0, 0, 0.064), mesh(S(0.014, 8), M("#fff", 0.2, { emissive: "#ffffff" }), 0.018, 0.022, 0.105)); this.eyes.push(e); this.head.add(e);
      const l = mesh(new THREE.SphereGeometry(0.106, 22, 12, 0, 6.3, 0, 1.57), blue); this.lids.push(l); e.add(l); const w = mesh(B(0.15, 0.034, 0.04), M("#3a2a24"), x * 0.115, 0.2, 0.2); this.brows.push(w); this.head.add(w); }
    const hat = new THREE.Group(); hat.add(mesh(new THREE.SphereGeometry(0.235, 28, 14, 0, 6.3, 0, 1.57), tan), mesh(C(0.37, 0.39, 0.035, 32), tan), mesh(C(0.242, 0.245, 0.06, 28), M("#8a4a2c"), 0, 0.035), mesh(S(0.035, 10), tan, 0, 0.245)); hat.position.set(0, 0.16, -0.03); hat.rotation.x = -0.14; this.head.add(hat); this.g.add(this.body, this.head); parent.add(this.g);
  }
  at(x: number, y: number, z: number, ry = 0, s = 1, p: { mood?: Mood; look?: number; nod?: number; neck?: number; lean?: number; walk?: number; talk?: number; f?: number; seed?: number; wing?: number } = {}) {
    const f = p.f ?? 0, m = p.mood ?? "calm", w = p.walk, br = 0.012 * Math.sin(f * 0.13), k = w === undefined ? 0 : Math.sin(w); this.g.position.set(x, y, z); this.g.rotation.y = ry; this.g.scale.setScalar(s);
    this.body.position.set(0, 1.12 + br + Math.abs(k) * 0.05, 0); this.body.rotation.x = (p.lean ?? 0) * 0.6; this.legs[0].rotation.x = k * 0.55; this.legs[1].rotation.x = -k * 0.55; this.wings.forEach((q, i) => (q.rotation.z = (i ? 1 : -1) * (p.wing ?? 0)));
    const a = new THREE.Vector3(0, 1.28, 0.38), e = new THREE.Vector3(0, 1.28 + 0.78 * (p.neck ?? 1) + br * 2, 0.55 + (p.lean ?? 0) * 0.9), c = new THREE.Vector3(0, a.y + 0.25, 0.8), cv = new THREE.QuadraticBezierCurve3(a, c, e); this.neck.forEach((q, i) => cv.getPoint(i / 29, q.position));
    this.head.position.copy(e).add(new THREE.Vector3(0, 0.1, 0.02)); this.head.rotation.set(p.nod ?? 0, p.look ?? 0, 0.03 * Math.sin(f * 0.07)); this.jaw.rotation.x = 0.06 + (m === "shock" ? 0.5 : 0) + (p.talk ?? 0) * 0.4;
    const shut = (f + (p.seed ?? 0) * 23) % 82 > 78, lid = shut ? 1.5 : { calm: 0.25, shock: -0.5, proud: 0.75, flat: 0.95, worry: 0.1 }[m]; this.lids.forEach((l) => (l.rotation.x = lid)); this.eyes.forEach((q) => q.scale.setScalar(m === "shock" ? 1.22 : 1));
    this.brows.forEach((q, i) => { const t = { calm: 0, shock: 0.25, proud: -0.1, flat: 0, worry: 0.4 }[m] * (i ? -1 : 1); q.rotation.z = t; q.position.y = m === "shock" ? 0.26 : m === "flat" ? 0.175 : 0.205; }); return this;
  }
}

export const plane = () => { const g = new THREE.Group(), a = M("#8b97b8", 0.45), b = M("#66729a", 0.45); const f = mesh(new THREE.CapsuleGeometry(0.28, 2.6, 8, 20).rotateX(Math.PI / 2), a); g.add(f); const w = new THREE.Shape(); w.moveTo(0, 0.5); w.lineTo(2.9, -0.35); w.lineTo(2.9, -0.75); w.lineTo(0, -0.6); w.lineTo(-2.9, -0.75); w.lineTo(-2.9, -0.35); w.closePath(); const e = new THREE.ExtrudeGeometry(w, { depth: 0.07, bevelEnabled: false }).rotateX(Math.PI / 2); g.add(mesh(e, b));
  const t = mesh(e, b, 0, 0.05, 1.45); t.scale.set(0.4, 1, 0.5); t.rotation.y = Math.PI; g.add(t); const fin = mesh(B(0.06, 0.75, 0.5), b, 0, 0.45, -1.45); fin.rotation.x = -0.3; g.add(fin); t.position.z = -1.5; for (const x of [-1, 1]) g.add(mesh(new THREE.CapsuleGeometry(0.17, 0.7, 6, 14).rotateX(Math.PI / 2), a, x * 1.15, -0.1, 0.05)); return g; };

// ---------------- the world
export class Agra {
  root = new THREE.Group(); out = new THREE.Group(); glow = { value: 0 }; taj: THREE.Group; cloth: Cloth; map = clothTex(); moon: THREE.Mesh; halo: THREE.Mesh; stars: THREE.Points; sun = new THREE.DirectionalLight("#fff", 3); hemi = new THREE.HemisphereLight("#fff", "#456", 1);
  sky = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } }; lamps: THREE.MeshStandardMaterial[] = []; post = new THREE.Group(); win: THREE.MeshStandardMaterial; water: THREE.MeshStandardMaterial; fill = new THREE.PointLight("#cfe0ff", 0, 9, 1.2); fog = new THREE.Fog("#223", 30, 95);
  /** set by the shots every frame */
  cover = 0; lights = 1; shine = 0; wind = 0.5; outside = true;
  constructor(scene: THREE.Scene) {
    scene.fog = this.fog; const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(3072, 3072); s.shadow.bias = -0.0005; s.shadow.normalBias = 0.035; s.shadow.radius = 5; const c = s.shadow.camera; c.left = c.bottom = -17; c.right = c.top = 17; c.near = 1; c.far = 80; this.root.add(s, s.target, this.hemi, this.out, this.fill);
    this.root.add(new THREE.Mesh(new THREE.SphereGeometry(300, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.sky, vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }", fragmentShader: "varying vec3 p; uniform vec3 top; uniform vec3 bot; void main(){ gl_FragColor = vec4(mix(bot, top, smoothstep(0.0, 0.5, abs(p.y))), 1.); }" })));
    const st = new Float32Array(700 * 3); for (let i = 0; i < 700; i++) { const a = rnd(i, 1) * 6.28, y = 0.05 + 0.95 * rnd(i, 2), r = Math.sqrt(1 - y * y); st.set([250 * r * Math.cos(a), 250 * y, 250 * r * Math.sin(a)], i * 3); } const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(st, 3)); this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: new THREE.Color(1.3, 1.3, 1.5), size: 1.1, fog: false, transparent: true })); this.root.add(this.stars);
    this.moon = new THREE.Mesh(S(9, 40), new THREE.MeshBasicMaterial({ fog: false, map: tex(512, 256, (g) => { g.fillStyle = "#fff8e2"; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 46; i++) { g.fillStyle = "#e4dcc4"; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(rnd(i, 1) * 512, 30 + rnd(i, 2) * 196, 5 + 17 * rnd(i, 3), 5 + 13 * rnd(i, 3), 0, 0, 7); g.fill(); } }), color: new THREE.Color(1.25, 1.22, 1.15) })); this.moon.position.set(26, 62, -130); this.root.add(this.moon);
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(74, 74), new THREE.MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: tex(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 20, 128, 128, 128); for (let i = 0; i <= 10; i++) { const k = (1 - i / 10) ** 2.4; q.addColorStop(i / 10, `rgb(${Math.round(86 * k)},${Math.round(108 * k)},${Math.round(160 * k)})`); } g.fillStyle = q; g.fillRect(0, 0, 256, 256); }) })); this.halo.position.set(26, 62, -131); this.root.add(this.halo);
    // ground, with a gap for the long pool, and the upside-down building that shows in it
    const O = this.out, lawn = M("#4c8a42", 1), path = M("#cf9a72", 0.9), red = M("#8f5d48", 0.9), side = (x: number) => { const a = mesh(B(60, 0.5, 120), lawn, x * 30.55, -0.25, 27); O.add(a); O.add(mesh(B(0.42, 0.06, 33), path, x * 0.78, 0.02, 23.5)); O.add(mesh(B(0.5, 0.05, 30), path, x * 5.2, 0.02, 23)); }; side(1); side(-1);
    O.add(mesh(B(122, 0.5, 40), lawn, 0, -0.25, -13), mesh(B(1.2, 0.5, 46), lawn, 0, -0.25, 63.1)); O.add(mesh(B(26, 0.14, 14.5), red, 0, 0.07, 0)); for (const z of [14, 22, 30]) for (const x of [-1, 1]) O.add(mesh(B(8, 0.05, 0.5), path, x * 5, 0.02, z));
    const mir = taj(undefined, true); mir.scale.y = -1; O.add(mir); this.water = M("#1c3a5c", 0.15, { transparent: true, opacity: 0.45 }); const w = mesh(B(1.12, 0.02, 33), this.water, 0, -0.03, 23.5); w.castShadow = false; O.add(w);
    const river = mesh(new THREE.PlaneGeometry(200, 16).rotateX(-Math.PI / 2), M("#34587a", 0.3), 0, 0.03, -17); river.castShadow = false; O.add(river);
    this.taj = taj(); O.add(this.taj); this.cloth = new Cloth(this.map); O.add(this.cloth.m);
    // trees: round ones and dark cypresses along the pool
    const mt = new THREE.Matrix4(), Q = new THREE.Quaternion(), col = new THREE.Color(), spots: [number, number, number][] = [];
    for (let i = 0; spots.length < 330 && i < 3000; i++) { const x = (rnd(i, 1) - 0.5) * 74, z = -32 + rnd(i, 2) * 78; if ((Math.abs(x) < 7 && z > -9 && z < 42) || (Math.abs(x) < 13.6 && Math.abs(z) < 7.9) || (z < -8.5 && z > -25.5)) continue; spots.push([x, z, 0.8 + 0.9 * rnd(i, 3)]); }
    const blob = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.78, 2), M("#ffffff", 1), spots.length * 3), tr = new THREE.InstancedMesh(C(0.1, 0.16, 1, 7), M("#6a4a34"), spots.length); blob.castShadow = blob.receiveShadow = tr.castShadow = true;
    spots.forEach(([x, z, k], i) => { tr.setMatrixAt(i, mt.compose(new THREE.Vector3(x, 0.5 * k, z), Q, new THREE.Vector3(k, k, k))); for (let j = 0; j < 3; j++) { const a = rnd(i, 9 + j) * 6.28; blob.setMatrixAt(i * 3 + j, mt.compose(new THREE.Vector3(x + (j ? 0.5 * k * Math.cos(a) : 0), (j ? 1.15 : 1.6) * k, z + (j ? 0.5 * k * Math.sin(a) : 0)), Q, new THREE.Vector3(k, k * 0.86, k).multiplyScalar(j ? 0.8 : 1))); blob.setColorAt(i * 3 + j, col.set(["#3f7a3c", "#4f8f45", "#356a38", "#5b9a4c", "#2f6433"][(i + j) % 5])); } }); O.add(blob, tr);
    const cy = new THREE.InstancedMesh(new THREE.ConeGeometry(0.3, 1.9, 12), M("#2c5a3a", 1), 44); cy.castShadow = true; for (let i = 0; i < 44; i++) cy.setMatrixAt(i, mt.compose(new THREE.Vector3((i % 2 ? 1 : -1) * (i < 22 ? 2.7 : 4.5), 0.95, 9 + Math.floor((i % 22) / 2) * 2.7), Q, new THREE.Vector3(1, 1, 1))); O.add(cy);
    // the town, its windows, and the lamps along the pool
    this.win = M("#ffd27a", 0.5, { emissive: "#ffb648" }); const wall = [M("#d8b690"), M("#c99a78"), M("#e2c8a4")], W = new THREE.InstancedMesh(B(0.34, 0.4, 0.05), this.win, 240); let n = 0;
    for (let i = 0; i < 46; i++) { const x = (i % 2 ? 1 : -1) * (19 + rnd(i, 1) * 24), z = -6 + rnd(i, 2) * 42, h = 1.3 + 1.9 * rnd(i, 3), w2 = 1.8 + rnd(i, 4) * 1.3; O.add(mesh(B(w2, h, 1.9), wall[i % 3], x, h / 2, z), mesh(B(w2 + 0.14, 0.12, 2.04), wall[(i + 1) % 3], x, h, z)); for (let j = 0; j < 5 && n < 240; j++) W.setMatrixAt(n++, mt.compose(new THREE.Vector3(x - w2 / 2 + 0.35 + (j % 3) * (w2 - 0.7) / 2, 0.55 + Math.floor(j / 3) * 0.75, z + 0.97), Q, new THREE.Vector3(1, h > 1.5 || j < 3 ? 1 : 0.001, 1))); } W.count = n; O.add(W);
    for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * 1.5, z = 6.6 + Math.floor(i / 2) * 0.95, m = M("#fff0c0", 0.5, { emissive: "#ffb648" }); this.lamps.push(m); this.post.add(mesh(C(0.025, 0.035, 0.75, 8), M("#3a3038"), x, 0.38, z), mesh(S(0.12, 14), m, x, 0.84, z)); }
    O.add(this.post); scene.add(this.root);
  }
  /** L: 0 day, 1 dusk, 2 night */
  update(f: number, _i: number, L: number) {
    const n = c01(L - 1), e = c01(L) - n, d = 1 - n - e, mx = (a: string, b: string, c: string) => { const q = new THREE.Color(0, 0, 0); ([[a, d], [b, e], [c, n]] as const).forEach(([k, w]) => q.add(untone(k).multiplyScalar(w))); return q; };
    this.sky.top.value.copy(mx("#4aa6de", "#5c5a9c", "#0e1638")); this.sky.bot.value.copy(mx("#dff0f2", "#ffb27a", "#35508c")); this.fog.color.copy(mx("#cfe6ea", "#e8a07a", "#2a4074")); this.fog.near = 30; this.fog.far = 110;
    this.sun.color.copy(new THREE.Color("#fff0d0").multiplyScalar(d).add(new THREE.Color("#ffb070").multiplyScalar(e)).add(new THREE.Color("#b4ccff").multiplyScalar(n))); this.sun.intensity = 4 * d + 3.3 * e + 2.9 * n; this.sun.position.set(-13 + 24 * n, 22 - 10 * e, 17 - 2 * n); this.sun.target.position.set(0, 0, 4);
    this.hemi.color.copy(new THREE.Color("#d4ecff").multiplyScalar(d).add(new THREE.Color("#c8a0c0").multiplyScalar(e)).add(new THREE.Color("#5a7cc8").multiplyScalar(n))); this.hemi.groundColor.copy(new THREE.Color("#8a9a68").multiplyScalar(d).add(new THREE.Color("#8a5a58").multiplyScalar(e)).add(new THREE.Color("#22345a").multiplyScalar(n))); this.hemi.intensity = 1.8 * d + 1.4 * e + 1.6 * n;
    const q = this.stars.material as THREE.PointsMaterial; q.opacity = n; this.moon.visible = this.halo.visible = n > 0.3; (this.halo.material as THREE.MeshBasicMaterial).opacity = n; this.stars.rotation.y = f * 0.0002;
  }
  /** call at the end of a shot's update: applies cover, lights and shine */
  apply(f: number, at?: [number, number, number]) { this.out.visible = this.outside; this.fill.intensity = at ? 9 : 0; if (at) this.fill.position.set(...at); this.cloth.set(this.cover, f, this.wind); for (const m of this.taj.userData.glow as THREE.MeshStandardMaterial[]) m.emissiveIntensity = this.shine; this.lamps.forEach((m, i) => (m.emissiveIntensity = this.lights * 16 > i ? 2.6 : 0)); this.post.visible = this.lights > 0 || this.shine > 0.15; this.win.emissiveIntensity = this.lights > 0.98 ? 2 : this.lights > 0.5 ? 1.2 : 0; this.win.color.set(this.lights > 0.5 ? "#ffd27a" : "#3a3a4c"); }
}
