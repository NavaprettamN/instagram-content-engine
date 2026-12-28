// Strasbourg, 1518: a street and a market square of half-timbered houses, the one-spired cathedral behind them.
import * as THREE from "three";
import { untone } from "../lib/shade";
import { Art } from "../lib/cards";
import { INK, Pen, shade } from "../lib/toon";
import { box, cyl, grp, rnd } from "../emu-war/world";
import type { Stage } from "../lib/film";

type P2 = [number, number];
const WOOD = "#5b3a28", PLASTER = ["#f3e2bd", "#eec9a0", "#e9b79a", "#d9d3b0", "#f0d58c", "#cfd8cf"], ROOF = ["#b4553a", "#9c4a38", "#c0694a"], SHUT = ["#4f7a5a", "#a8483c", "#3f6a8c"];
const std = (c: string) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 });

const facade = (v: number) => {
  const a = new Art(520, 900, 1.1), W = PLASTER[v % 6], S = SHUT[v % 3];
  a.draw("h" + v, (p: Pen) => {
    p.poly([[30, 885], [30, 330], [260, 30], [490, 330], [490, 885]], W, 16);
    const beam = (...q: P2[]) => p.stroke(q, 19, WOOD);
    beam([30, 330], [490, 330]); beam([30, 590], [490, 590]); beam([38, 330], [38, 885]); beam([482, 330], [482, 885]); beam([30, 330], [260, 34], [490, 330]); beam([260, 40], [260, 330]); beam([145, 185], [375, 185]);
    for (const x of [185, 335]) beam([x, 330], [x, 590]);
    if (v % 2) { beam([38, 590], [110, 340]); beam([482, 590], [410, 340]); } else { beam([190, 350], [330, 580]); beam([330, 350], [190, 580]); }
    const win = (x: number, y: number) => { p.poly([[x - 34, y - 48], [x + 34, y - 48], [x + 34, y + 48], [x - 34, y + 48]], "#3b4b63", 9); p.stroke([[x, y - 48], [x, y + 48]], 6, "#f2e6c8"); p.stroke([[x - 34, y], [x + 34, y]], 6, "#f2e6c8"); for (const s of [-1, 1]) p.poly([[x + s * 36, y - 52], [x + s * 62, y - 52], [x + s * 62, y + 52], [x + s * 36, y + 52]], S, 7); };
    win(112, 460); win(408, 460); if (v % 2) win(260, 460); win(v % 2 ? 390 : 130, 730);
    const d = v % 2 ? 160 : 370; p.poly([[d - 58, 885], [d - 58, 690], [d - 30, 650], [d + 30, 650], [d + 58, 690], [d + 58, 885]], shade(WOOD, 1.25), 12); p.stroke([[d, 655], [d, 885]], 5, INK); p.dot(d + 22, 780, 8, "#e8c45a");
    p.ell(260, 128, 24, 24, "#3b4b63", 8);
  }, false);
  return a.mat;
};
let FAC: THREE.Material[] | null = null;
/** a gabled house, front toward +z, 4.2 wide */
export const house = (v: number) => {
  FAC ??= [0, 1, 2, 3, 4, 5].map(facade);
  const g = new THREE.Group(), w = 4.2, h = 7.27, eave = 4.5, d = 5;
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), FAC[v % 6]); front.position.set(0, h / 2 - 0.12, 0.04); front.receiveShadow = true;
  g.add(front, box(w * 0.88, eave, d, PLASTER[v % 6], 0, eave / 2, -d / 2));
  const L = Math.hypot(w * 0.47, 2.45), ang = Math.atan2(2.45, w * 0.47);
  for (const s of [-1, 1]) { const r = box(L + 0.5, 0.16, d + 0.5, ROOF[v % 3], s * (w * 0.235 + 0.08), eave + 1.3, -d / 2 + 0.05); r.rotation.z = -s * ang; g.add(r); }
  return g;
};
const cathedral = () => {
  const C = "#c9937c", D = "#a8725f", g = grp(box(13, 15, 22, C, 0, 7.5, -11), box(5.4, 24, 5.4, C, -3.8, 12, -2), box(5.4, 19, 5.4, C, 3.8, 9.5, -2));
  const sp = new THREE.Mesh(new THREE.ConeGeometry(2.9, 15, 8), std(D)); sp.position.set(-3.8, 31.5, -2); g.add(sp);
  const rose = cyl(1.7, 1.7, 0.3, "#4d6fa0", 0, 11.5, 0.85, 28); rose.rotation.x = Math.PI / 2; const rim = cyl(2.05, 2.05, 0.2, "#f0d9b8", 0, 11.5, 0.8, 28); rim.rotation.x = Math.PI / 2; g.add(rim, rose);
  for (const x of [-3.8, 0, 3.8]) g.add(box(1.7, 3.6, 0.3, "#5b3a30", x, 1.8, 0.85)); for (const x of [-3.8, 3.8]) for (const y of [9, 14]) g.add(box(0.8, 3, 0.2, "#4a4a63", x, y, 0.75));
  return g;
};
const put = (o: THREE.Object3D, x: number, z: number, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; return o; };

export class Town implements Stage {
  root = new THREE.Group(); sun = new THREE.DirectionalLight("#fff0d0", 3.2); hemi = new THREE.HemisphereLight("#dcebff", "#b89a80", 1.6);
  U = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() } }; fog = new THREE.Fog("#f3dcb8", 40, 170); sets: Record<string, THREE.Group> = {};
  constructor(public scene: THREE.Scene, public names: string[]) {
    scene.fog = this.fog; const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; s.shadow.radius = 5;
    const c = s.shadow.camera; c.left = c.bottom = -20; c.right = c.top = 20; c.near = 1; c.far = 90; this.root.add(s, s.target, this.hemi);
    this.root.add(new THREE.Mesh(new THREE.SphereGeometry(700, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.U,
      vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: "varying vec3 p; uniform vec3 top; uniform vec3 bot; void main(){ gl_FragColor = vec4(mix(bot, top, smoothstep(0.0, 0.42, p.y)), 1.); }" })));
    const cb = new Art(512, 512, 1); // cobbles: offset rows of rounded stones
    cb.draw("cob", (p) => { p.g.fillStyle = "#9a826c"; p.g.fillRect(0, 0, 512, 512); for (let r = 0; r < 8; r++) for (let q = -1; q < 8; q++) { const x = q * 64 + 32 + (r % 2) * 32, y = r * 64 + 32, n = rnd(((q + 8) % 8) + r * 9), col = shade("#cdb394", 0.9 + 0.16 * n); p.ell(x, y, 28, 26, col, 0); if (x > 480) p.ell(x - 512, y, 28, 26, col, 0); } }, false);
    cb.tex.wrapS = cb.tex.wrapT = THREE.RepeatWrapping; cb.tex.repeat.set(130, 130); cb.tex.anisotropy = 16;
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: cb.tex, roughness: 1 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; this.root.add(gr);
    const st = new THREE.Group(), sq = new THREE.Group(); const co = new THREE.Group(); this.sets = { street: st, square: sq, country: co };
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std("#8fae5e")); lawn.rotation.x = -Math.PI / 2; lawn.position.y = 0.01; lawn.receiveShadow = true; co.add(lawn);
    for (let i = 0; i < 9; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), std(["#7c9c58", "#6c8f5c", "#89a862"][i % 3])); h.position.set((i - 4) * 17, -2, -62 - 14 * rnd(i)); h.scale.set(19, 10 + 9 * rnd(i, 1), 12); co.add(h); }
    for (let i = 0; i < 46; i++) { const x = (rnd(i, 1) - 0.5) * 60, z = -9 - 38 * rnd(i, 2); if (Math.abs(x) < 3.4 && z > -14) continue; const k = 0.8 + 0.7 * rnd(i, 3), t = grp(cyl(0.13, 0.18, 1, "#6a4a32", 0, 0.5, 0, 8)); for (let j = 0; j < 3; j++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.15 - j * 0.28, 1.5, 9), std(j % 2 ? "#4f7a4a" : "#466e46")); c.position.y = 1.5 + j * 0.85; c.castShadow = true; t.add(c); } t.position.set(x, 0, z); t.scale.setScalar(k); co.add(t); }
    this.root.add(co);
    for (let i = 0; i < 7; i++) for (const d of [-1, 1]) st.add(put(house(i * 2 + (d > 0 ? 1 : 0)), d * (4.6 - i * 0.28), -3 - i * 4.4, -d * (1.1 - i * 0.04)));
    st.add(put(cathedral(), 1.5, -52));
    for (let i = 0; i < 9; i++) if (i !== 4) sq.add(put(house(i + 1), (i - 4) * 4.5, -25 - (i % 2) * 0.8)); for (let i = 0; i < 6; i++) for (const d of [-1, 1]) sq.add(put(house(i + (d > 0 ? 2 : 0)), d * 14.5, -19 + i * 4.6, (-d * Math.PI) / 2));
    sq.add(put(cathedral(), 0, -44)); this.root.add(st, sq); scene.add(this.root);
  }
  update(_f: number, i: number, L: number) {
    for (const k in this.sets) this.sets[k].visible = k === this.names[i];
    const lerp = (a: string, b: string, c: string) => { const x = new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, L)); return L > 1 ? x.lerp(new THREE.Color(c), L - 1) : x; };
    this.U.top.value.copy(untone(lerp("#5fb0dc", "#6d6fae", "#141c44"))); this.U.bot.value.copy(untone(lerp("#fdebc4", "#ffb277", "#3a4a80"))); this.fog.color.copy(untone(lerp("#f3dcb8", "#f0a878", "#2c3768")));
    this.sun.color.copy(lerp("#fff0d0", "#ffb878", "#8fa8ff")); this.sun.intensity = L > 1 ? 3 - 1.7 * (L - 1) : 3.2 - 0.2 * L; this.hemi.intensity = L > 1 ? 1.5 - 0.9 * (L - 1) : 1.6;
    this.sun.position.set(-11, 23 - 8 * Math.min(1, L), 15); this.sun.target.position.set(0, 0, -4); this.sun.target.updateMatrixWorld();
  }
}

/** a plank stage, 5.4 wide, top at y 0.8; userData.parts fall apart when it is torn down */
export const stage = () => {
  const g = new THREE.Group(), parts: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) parts.push(box(0.57, 0.12, 3.2, i % 2 ? "#b98a52" : "#c99a60", -2.4 + i * 0.6, 0.74, 0));
  for (const x of [-2.4, -0.8, 0.8, 2.4]) for (const z of [-1.3, 1.45]) parts.push(box(0.16, 0.7, 0.16, "#7a5238", x, 0.35, z));
  parts.push(box(5.4, 0.2, 0.1, "#94683f", 0, 0.6, 1.62)); g.add(...parts); g.userData = { parts }; return g;
};
export const wagon = () => {
  const g = new THREE.Group(), wheels: THREE.Object3D[] = [];
  g.add(box(3.4, 0.14, 1.5, "#a87a4c", 0, 0.8, 0)); for (const z of [-0.75, 0.75]) for (const y of [1.0, 1.25]) g.add(box(3.4, 0.14, 0.07, "#94683f", 0, y, z)); for (const x of [-1.65, 0, 1.65]) g.add(box(0.1, 0.62, 0.1, "#7a5238", x, 1.08, 0.78));
  for (const x of [-1.1, 1.1]) for (const z of [-0.9, 0.9]) { const w = new THREE.Group(), t = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 10, 28), std("#5b3a28")); t.castShadow = true; w.add(t); for (let k = 0; k < 4; k++) { const s = box(0.95, 0.07, 0.06, "#7a5238"); s.rotation.z = (k * Math.PI) / 4; w.add(s); } w.position.set(x, 0.55, z); wheels.push(w); g.add(w); }
  g.userData = { wheels }; return g;
};
