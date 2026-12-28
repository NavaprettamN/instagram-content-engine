// The outback set shared by every shot: sky, red earth, hills, gum trees, wheat, fence, truck, gun, small effects.
import * as THREE from "three";
import { untone } from "../lib/shade";
import { Art, cardMesh, SU } from "../lib/cards";
import { fxNote, INK, Pen, shade } from "../lib/toon";

export const rnd = (i: number, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453; return s - Math.floor(s); };
const std = (c: string, rough = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: rough });
export const box = (w: number, h: number, d: number, c: string, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
export const cyl = (r0: number, r1: number, h: number, c: string, x = 0, y = 0, z = 0, n = 20) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, n), std(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; };
export const grp = (...o: THREE.Object3D[]) => { const g = new THREE.Group(); g.add(...o); return g; };

export class World {
  root = new THREE.Group(); sun = new THREE.DirectionalLight("#ffe2b4", 3.4); hemi = new THREE.HemisphereLight("#cfe6ff", "#d08a58", 1.5);
  sky: THREE.Mesh; skyU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } }; time = { value: 0 }; clouds: THREE.Mesh[] = []; fog = new THREE.Fog("#f3cf9e", 45, 230);
  constructor(public scene: THREE.Scene) {
    scene.fog = this.fog;
    const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; s.shadow.radius = 5;
    const c = s.shadow.camera; c.left = c.bottom = -17; c.right = c.top = 17; c.near = 1; c.far = 90;
    this.root.add(s, s.target, this.hemi);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.skyU,
      vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: "varying vec3 p; uniform vec3 top; uniform vec3 bot; void main(){ gl_FragColor = vec4(mix(bot, top, smoothstep(0.0, 0.42, p.y)), 1.); }" }));
    this.root.add(this.sky);
    // ground: vertex-coloured red earth with soft bumps far from the stage
    const g = new THREE.PlaneGeometry(500, 500, 160, 160); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, col = new Float32Array(p.count * 3), a = new THREE.Color("#c98a5e"), b = new THREE.Color("#e6c08c"), t = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), n = 0.5 + 0.25 * Math.sin(x * 0.21 + Math.sin(z * 0.13) * 2) + 0.25 * Math.sin(z * 0.27 + x * 0.09);
      t.copy(a).lerp(b, n * 0.8 + 0.2 * rnd(i)); col.set([t.r, t.g, t.b], i * 3);
      const d = Math.hypot(x, z); if (d > 40) p.setY(i, Math.min(1, (d - 40) / 60) * (1.2 * n - 0.4));
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
    const gm = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); gm.receiveShadow = true; this.root.add(gm);
    // pebbles and dry tufts
    const peb = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.07, 0), std("#a86a48"), 500), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    for (let i = 0; i < 500; i++) { const r = 2 + 38 * Math.sqrt(rnd(i)), an = rnd(i, 1) * 6.28, k = 0.4 + rnd(i, 2); peb.setMatrixAt(i, M.compose(new THREE.Vector3(r * Math.cos(an), 0, r * Math.sin(an)), Q.setFromEuler(E.set(an, an * 2, 0)), new THREE.Vector3(k, k * 0.6, k))); }
    peb.castShadow = peb.receiveShadow = true; this.root.add(peb);
    // hills
    for (let i = 0; i < 16; i++) { const an = (i / 16) * 6.28 + rnd(i) * 0.3, r = 170 + 30 * rnd(i, 1), h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), std(i % 2 ? "#c07a58" : "#b06a5c")); h.position.set(r * Math.cos(an), -2, r * Math.sin(an)); h.scale.set(38 + 20 * rnd(i, 2), 9 + 9 * rnd(i, 3), 26); this.root.add(h); }
    // gum trees in a ring, clear of the stage
    for (let i = 0; i < 34; i++) { const an = rnd(i, 5) * 6.28, r = 26 + 60 * rnd(i, 6), tr = gum(i); tr.position.set(r * Math.cos(an), 0, r * Math.sin(an)); tr.scale.setScalar(0.9 + 0.5 * rnd(i, 7)); this.root.add(tr); }
    // paper clouds
    const cl = new Art(900, 420, 0.5); cl.mat = new THREE.MeshBasicMaterial({ map: cl.tex, alphaTest: 0.5, fog: false }) as never;
    cl.draw("c", (p) => { for (const [x, y, r] of [[200, 270, 100], [340, 190, 140], [520, 170, 150], [680, 250, 120], [450, 280, 170]]) p.ell(x, y, r, r * 0.72, "#fffaf0", 0); }, false);
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 28), cl.mat), an = (i / 12) * 6.28 + rnd(i, 9) * 0.4; m.position.set(330 * Math.cos(an), 65 + 75 * rnd(i, 8), 330 * Math.sin(an)); m.lookAt(0, 20, 0); m.scale.setScalar(0.8 + rnd(i, 3)); this.clouds.push(m); this.root.add(m); }
    scene.add(this.root);
  }
  /** k: 0 = day, 1 = golden evening; the sun and its shadow box follow the subject */
  update(f: number, at: THREE.Vector3, k = 0) {
    this.time.value = f / 30;
    const mixc = (a: string, b: string) => untone(new THREE.Color(a).lerp(new THREE.Color(b), k));
    this.skyU.top.value.copy(mixc("#4fa8dc", "#6a6fb0")); this.skyU.bot.value.copy(mixc("#fbe3b8", "#ffb070")); this.fog.color.copy(mixc("#f3cf9e", "#f2a26a"));
    this.sun.color.set(k > 0.5 ? "#ffb878" : "#ffe2b4"); this.sun.intensity = 3.4 - 0.4 * k;
    this.sun.position.copy(at).add(new THREE.Vector3(-16 - 6 * k, 24 - 14 * k, 14)); this.sun.target.position.copy(at); this.sun.target.updateMatrixWorld();
  }
}

const gum = (i: number) => {
  const g = new THREE.Group(), tr = cyl(0.16, 0.3, 4.2, "#e6d3bd", 0, 2.1, 0, 9); tr.rotation.z = 0.12 * (rnd(i) - 0.5) * 2; g.add(tr);
  for (let j = 0; j < 5; j++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 + 0.6 * rnd(i, j), 1), std(["#7f9a52", "#93a95c", "#6d8a4c"][j % 3])); b.position.set((rnd(i, j + 9) - 0.5) * 3, 4.2 + 1.5 * rnd(i, j + 3), (rnd(i, j + 5) - 0.5) * 2.4); b.scale.y = 0.62; b.castShadow = true; g.add(b); }
  return g;
};

/** a wheat field: instanced cut-paper tufts that sway; skip(x, z) leaves bare ground */
export const wheat = (w: World, x0: number, x1: number, z0: number, z1: number, n: number, skip?: (x: number, z: number) => boolean) => {
  const a = new Art(300, 520, 0.6); a.draw("w", (p) => { p.ol = 5; for (let i = 0; i < 9; i++) { const x = 40 + i * 27, top = 60 + 60 * rnd(i, 4), l = (rnd(i, 2) - 0.5) * 50; p.stroke([[150 + (x - 150) * 0.6, 515], [x + l * 0.4, 300], [x + l, top + 40]], 9, i % 2 ? "#d9a43a" : "#c48c2c"); p.ell(x + l, top + 30, 13, 44, i % 3 ? "#f2c552" : "#e5b03f", 4, 0, 360, l * 0.3); } }, false);
  const m = new THREE.MeshLambertMaterial({ map: a.tex, alphaTest: 0.4, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => { s.uniforms.uT = w.time; s.vertexShader = "uniform float uT;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vec4 ip = instanceMatrix * vec4(0.,0.,0.,1.); transformed.x += uv.y*uv.y*0.12*sin(uT*2.2 + ip.x*0.7 + ip.z*0.5);"); };
  const g = new THREE.PlaneGeometry(0.62, 1.05); g.translate(0, 0.5, 0);
  const im = new THREE.InstancedMesh(g, m, n), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0); let c = 0;
  for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * rnd(i, 1), z = z0 + (z1 - z0) * rnd(i, 2); if (skip?.(x, z)) continue; const k = 0.85 + 0.35 * rnd(i, 3); im.setMatrixAt(c++, M.compose(new THREE.Vector3(x, 0, z), Q.setFromAxisAngle(up, (rnd(i, 4) - 0.5) * 1.6), new THREE.Vector3(k, k, k))); }
  im.count = c; im.receiveShadow = true; im.castShadow = true; im.frustumCulled = false; return im;
};

export const post = (x: number, z: number) => cyl(0.07, 0.09, 1.5, "#8a6244", x, 0.75, z, 8);
export const wire = (a: THREE.Vector3, b: THREE.Vector3) => { const d = b.clone().sub(a), m = cyl(0.014, 0.014, d.length(), "#54484a"); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; };

/** Lewis gun on a tripod, muzzle toward -z; origin on the ground */
export const lewis = (legs = true) => {
  const top = new THREE.Group(), dk = "#3c4048";
  const b = cyl(0.075, 0.075, 0.95, dk, 0, 0, -0.5); b.rotation.x = Math.PI / 2; const mz = cyl(0.03, 0.03, 0.28, "#22242a", 0, 0, -1.08); mz.rotation.x = Math.PI / 2;
  const pan = cyl(0.21, 0.21, 0.09, "#55585f", 0, 0.14, -0.1, 28), hub = cyl(0.06, 0.06, 0.12, dk, 0, 0.17, -0.1);
  top.add(b, mz, pan, hub, box(0.1, 0.13, 0.5, dk, 0, 0, 0.12), box(0.08, 0.17, 0.42, "#8a5a34", 0, -0.04, 0.52)); top.position.y = 0.72;
  const g = grp(top); g.userData = { top, pan };
  if (legs) for (const [x, z] of [[-0.35, -0.35], [0.35, -0.35], [0, 0.42]]) g.add(wireT(new THREE.Vector3(0, 0.7, -0.1), new THREE.Vector3(x, 0, z)));
  return g;
};
const wireT = (a: THREE.Vector3, b: THREE.Vector3) => { const m = wire(a, b); m.scale.set(2.2, 1, 2.2); return m; };

/** 1930s ute, nose toward -x, origin on the ground at the middle */
export const truck = () => {
  const g = new THREE.Group(), body = new THREE.Group(), O = "#6d7a45", D = "#4d5733", wheels: THREE.Object3D[] = [];
  body.add(box(4.2, 0.18, 1.3, "#3b3a36", 0, 0.62, 0), box(1.15, 0.72, 1.15, O, -1.45, 1.05, 0), box(0.1, 0.62, 0.9, "#c9c4b4", -2.06, 1.0, 0), box(1.1, 0.75, 1.5, O, -0.45, 1.05, 0), box(1.2, 0.1, 1.6, D, -0.42, 2.05, 0));
  for (const x of [-0.95, 0.1]) for (const z of [-0.7, 0.7]) body.add(box(0.08, 0.7, 0.08, D, x, 1.72, z));
  body.add(box(2.2, 0.12, 1.75, "#94683f", 1.25, 0.86, 0)); for (const z of [-0.85, 0.85]) body.add(box(2.2, 0.32, 0.07, "#a87a4c", 1.25, 1.06, z)); body.add(box(0.07, 0.32, 1.75, "#a87a4c", 2.33, 1.06, 0));
  for (const z of [-0.42, 0.42]) { const l = cyl(0.16, 0.12, 0.16, "#ffe9a8", -2.14, 1.28, z); l.rotation.z = Math.PI / 2; body.add(l); }
  for (const x of [-1.4, 1.35]) for (const z of [-0.8, 0.8]) { const w = new THREE.Group(), t = cyl(0.46, 0.46, 0.22, "#2c2928"), h = cyl(0.2, 0.2, 0.25, "#c9b98a", 0, 0, 0, 6); w.add(t, h); w.rotation.x = Math.PI / 2; const o = grp(w); o.position.set(x, 0.46, z); wheels.push(w); g.add(o); body.add(box(1.05, 0.08, 0.3, D, x, 1.0, z)); }
  g.add(body); g.userData = { body, wheels }; return g;
};

export const crate = (label = "") => {
  const g = grp(box(0.9, 0.5, 0.55, "#b98a52", 0, 0.25, 0), box(0.94, 0.08, 0.59, "#94683f", 0, 0.08, 0), box(0.94, 0.08, 0.59, "#94683f", 0, 0.44, 0));
  if (label) { const a = new Art(400, 160, 0.8); a.draw(label, (p) => { p.g.fillStyle = INK; p.g.font = "bold 120px Inter, Arial"; p.g.textAlign = "center"; p.g.fillText(label, 200, 122); }, false); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.28), new THREE.MeshBasicMaterial({ map: a.tex, alphaTest: 0.3 })); m.position.set(0, 0.26, 0.285); g.add(m); }
  return g;
};

/** flat paper effects that face the lens: dust puffs, muzzle flashes, marks */
export class Fx {
  meshes: THREE.Mesh[] = []; i = 0; mats: Record<string, THREE.MeshBasicMaterial> = {};
  constructor(public parent: THREE.Object3D) {}
  private mat(kind: string) {
    if (this.mats[kind]) return this.mats[kind];
    const a = new Art(300, 300, 1), D: Record<string, (p: Pen) => void> = {
      dust: (p) => { for (const [x, y, r] of [[105, 170, 60], [165, 130, 72], [210, 180, 54]]) p.ell(x, y, r, r * 0.85, "#f0d3a6", 0); },
      smoke: (p) => { for (const [x, y, r] of [[105, 170, 60], [165, 125, 72], [205, 185, 54]]) p.ell(x, y, r, r * 0.9, "#8d8a90", 0); },
      flash: (p) => { const s = (r: number, c: string, o: number) => p.poly(Array.from({ length: 18 }, (_, i) => { const q = (i / 18) * 6.283, k = i % 2 ? r * 0.45 : r * (0.8 + 0.2 * rnd(i, 3)); return [150 + k * Math.cos(q), 150 + k * Math.sin(q)] as [number, number]; }), c, o); s(135, "#ffb52e", 8); s(80, "#fff6c8", 0); },
      bang: (p) => { p.poly([[132, 40], [172, 40], [163, 190], [141, 190]], "#e2402c", 9); p.ell(152, 232, 20, 20, "#e2402c", 9); },
      quest: (p) => { p.g.font = "900 260px Inter, Arial"; p.g.textAlign = "center"; p.g.lineWidth = 22; p.g.strokeStyle = INK; p.g.strokeText("?", 150, 240); p.g.fillStyle = "#ffd23f"; p.g.fillText("?", 150, 240); },
      note: (p) => { p.g.translate(50, 40); fxNote(p, 0, "#ffd23f"); }, note2: (p) => { p.g.translate(50, 40); fxNote(p, 1, "#ff7a59"); },
      star: (p) => p.poly(Array.from({ length: 8 }, (_, i) => { const q = (i / 8) * 6.283, k = i % 2 ? 36 : 125; return [150 + k * Math.cos(q), 150 + k * Math.sin(q)] as [number, number]; }), "#fff3b0", 7),
      spring: (p) => p.line(Array.from({ length: 60 }, (_, i) => [90 + i * 2 + 34 * Math.cos(i * 0.62), 150 + 40 * Math.sin(i * 0.62)] as [number, number]), "#c9ccd2", 7),
    };
    a.draw(kind, D[kind], kind !== "dust" && kind !== "smoke");
    return (this.mats[kind] = new THREE.MeshBasicMaterial({ map: a.tex, transparent: true, alphaTest: 0.05, depthWrite: false, side: THREE.DoubleSide, color: kind === "flash" ? new THREE.Color(2.2, 1.9, 1.5) : "#ffffff" }));
  }
  begin() { this.i = 0; for (const m of this.meshes) m.visible = false; }
  put(kind: string, x: number, y: number, z: number, s: number, cam: THREE.Camera, op = 1, roll = 0) {
    if (op <= 0.01 || s <= 0.01) return;
    let m = this.meshes[this.i];
    if (!m) { m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.mat(kind).clone()); m.renderOrder = 3; this.meshes.push(m); this.parent.add(m); }
    const mt = m.material as THREE.MeshBasicMaterial, src = this.mat(kind); mt.map = src.map; mt.color.copy(src.color); mt.opacity = op; m.visible = true; this.i++;
    m.position.set(x, y, z); m.quaternion.copy(cam.quaternion); m.rotateZ(roll); m.scale.setScalar(s);
  }
  /** a trail of dust behind something moving along x (dir = its heading) */
  trail(f: number, x: number, z: number, dir: number, cam: THREE.Camera, size = 0.7, n = 6, seed = 0) {
    for (let i = 0; i < n; i++) { const a = (f / 22 + i / n + seed * 0.13) % 1; this.put("dust", x - dir * (0.3 + 2.6 * a), 0.15 + 0.7 * a * size, z + (rnd(i, seed) - 0.5) * 0.7, size * (0.5 + 1.3 * a), cam, 0.8 * (1 - a), i); }
  }
}
export { shade, SU };
