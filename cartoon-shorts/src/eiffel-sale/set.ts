// Set for "He Sold the Eiffel Tower": a pastel paper Paris with the tower behind the roofs. Also the props of the con.
import * as THREE from "three";
import { untone } from "../lib/shade";
import { INK, Pen } from "../lib/toon";
import { rnd } from "../emu-war/world";
import { text } from "../emu-war-long/props";
import { flat, hall, skyline } from "../teddy-bullet/set";

type P2 = [number, number];
const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const hex = (c: string) => "#" + untone(c).getHexString();

/** the tower, 900 x 1700 design units, feet at y 1660 */
export const TW = 900, TH = 1700;
export const tower = (col = "#a9683f", mood: "none" | "worried" | "happy" = "none") => (p: Pen) => {
  const dark = "#7d4729", half = (y: number) => 14 + 330 * ((y - 120) / 1540) ** 2.3; p.ol = 13;
  const side = (s: number, a: number, b: number, k = 1): P2[] => Array.from({ length: 16 }, (_, i) => { const y = a + ((b - a) * i) / 15; return [450 + s * half(y) * k, y] as P2; });
  p.line([[450, 30], [450, 130]], col, 16);
  p.poly([...side(-1, 120, 1120), ...side(1, 120, 1120).reverse()], col);
  for (const s of [-1, 1]) { // legs
    const o = side(s, 1120, 1660), inn = o.map(([x, y], i) => [x - s * (90 + 40 * (i / 15)), y] as P2).reverse(); p.poly([...o, ...inn], col);
    for (let i = 0; i < 4; i++) { const y = 1190 + i * 115, x = 450 + s * half(y), x2 = 450 + s * half(y + 100); p.stroke([[x - s * 12, y], [x2 - s * 100, y + 100]], 9, dark); p.stroke([[x - s * 90, y], [x2 - s * 16, y + 100]], 9, dark); }
  }
  p.arc(450, 1480, 205, 250, 180, 360, 34, INK); p.arc(450, 1480, 205, 250, 180, 360, 18, col);
  for (let i = 0; i < 9; i++) { const y = 240 + i * 92, a = half(y) - 8, b = half(y + 80) - 8; p.stroke([[450 - a, y], [450 + b, y + 80]], 8, dark); p.stroke([[450 + a, y], [450 - b, y + 80]], 8, dark); }
  for (const [y, w, h] of [[1130, 200, 50], [760, 110, 40], [230, 48, 30]]) p.poly([[450 - w, y - h / 2], [450 + w, y - h / 2], [450 + w - 14, y + h / 2], [450 - w + 14, y + h / 2]], "#c98a55");
  if (mood !== "none") {
    for (const s of [-1, 1]) { p.ell(450 + s * 62, 930, 50, 58, "#fff", 10); p.dot(450 + s * 62, mood === "worried" ? 944 : 926, 22); p.stroke([[450 + s * 20, mood === "worried" ? 838 : 852], [450 + s * 105, mood === "worried" ? 866 : 846]], 13); }
    if (mood === "worried") p.ell(450, 1045, 24, 30, "#5a2a2a", 9); else p.arc(450, 1010, 56, 42, 15, 165, 11);
  }
};
export const cloud = (p: Pen) => { p.ol = 9; for (const pass of [9, 0]) for (const [x, y, r] of [[140, 170, 80], [270, 120, 105], [400, 165, 85]] as const) p.ell(x, y, r, r * 0.8, "#fff8ec", pass); };
/** official looking paper: 600 x 760 */
export const letter = (p: Pen) => {
  p.ol = 12; p.poly([[30, 30], [570, 30], [570, 730], [30, 730]], "#fffaf0"); p.poly([[60, 60], [200, 60], [200, 150], [60, 150]], "#3a5fb0", 0); p.poly([[200, 60], [400, 60], [400, 150], [200, 150]], "#ffffff", 0); p.poly([[400, 60], [540, 60], [540, 150], [400, 150]], "#d8342c", 0);
  text(p, "GOVERNMENT", 300, 240, 66); text(p, "PAPER", 300, 310, 66); for (let i = 0; i < 6; i++) p.stroke([[80, 380 + i * 44], [520 - (i % 3) * 60, 380 + i * 44]], 9, "#b9ab90"); p.ell(450, 650, 52, 52, "#e2a83c", 9);
};
export const stampCard = (s: string, col = "#d8342c") => (p: Pen) => { p.g.save(); p.g.translate(300, 150); p.g.rotate(-0.16); p.ol = 14; p.poly([[-250, -95], [250, -95], [250, 95], [-250, 95]], "#fff3ee"); p.poly([[-225, -72], [225, -72], [225, 72], [-225, 72]], null, 8); text(p, s, 0, 48, 130, col); p.g.restore(); };
export const money = (p: Pen) => { p.ol = 10; for (let i = 3; i >= 0; i--) p.poly([[40 + i * 14, 90 - i * 20], [420 + i * 14, 90 - i * 20], [420 + i * 14, 270 - i * 20], [40 + i * 14, 270 - i * 20]], i % 2 ? "#8cc08a" : "#a8d6a0"); p.ell(230, 180, 58, 58, "#e6f4dc", 8); text(p, "F", 230, 208, 80, "#3a7a4a"); };
export const suitcase = (p: Pen) => { p.ol = 12; p.arc(250, 100, 70, 60, 180, 360, 34, INK); p.arc(250, 100, 70, 60, 180, 360, 14, "#8a5a34"); p.poly([[40, 100], [460, 100], [460, 360], [40, 360]], "#c0753f"); for (const x of [120, 340]) p.poly([[x, 100], [x + 40, 100], [x + 40, 360], [x, 360]], "#7a4526", 7); };
export const phone = (p: Pen) => {
  p.ol = 12; p.poly([[120, 200], [380, 200], [440, 420], [60, 420]], "#2f3244"); p.ell(250, 310, 78, 78, "#fbf1d8", 9); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; p.dot(250 + 54 * Math.cos(a), 310 + 54 * Math.sin(a), 10); }
  p.line([[90, 140], [410, 140]], "#2f3244", 44); for (const x of [90, 410]) p.ell(x, 160, 50, 44, "#2f3244"); 
};
/** a badge: a police cap on a blue card */
export const police = (p: Pen) => { p.ol = 13; p.ell(300, 300, 260, 260, "#3a5fb0"); p.poly([[130, 260], [170, 160], [430, 160], [470, 260]], "#1f2f5c"); p.poly([[130, 260], [470, 260], [470, 310], [130, 310]], "#e8c45a", 9); p.poly([[110, 310], [490, 310], [430, 356], [170, 356]], INK, 6); text(p, "POLICE", 300, 460, 96, "#fff"); };

export class Paris {
  root = new THREE.Group(); sets: Record<string, THREE.Group> = {};
  constructor(scene: THREE.Scene, public shots: { set?: string }[]) {
    scene.background = untone("#f7c9a8"); const s = new THREE.DirectionalLight("#fff0d8", 3); s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; s.shadow.radius = 5;
    const c = s.shadow.camera; c.left = c.bottom = -9; c.right = c.top = 9; c.near = 1; c.far = 45; s.position.set(-4, 12, 7); this.root.add(s, s.target, new THREE.HemisphereLight("#e8f2ff", "#d8a878", 1.3));
    const mk = (n: string) => { const g = new THREE.Group(); this.sets[n] = g; this.root.add(g); return g; };
    const sky = (stops: string[], stars = false) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(44, 28), new THREE.MeshBasicMaterial({ fog: false, map: tex(512, 1024, (g) => { const q = g.createLinearGradient(0, 250, 0, 740); stops.forEach((k, i) => q.addColorStop(i / (stops.length - 1), hex(k))); g.fillStyle = q; g.fillRect(0, 0, 512, 1024); if (stars) { g.fillStyle = hex("#fff0b8"); for (let i = 0; i < 60; i++) g.fillRect(rnd(i, 1) * 512, 200 + rnd(i, 2) * 400, 2, 3); } }) })); m.position.set(0, 6, -11); return m; };
    const roofs = ["#f0dcc0", "#e8cfae", "#f4e4cc", "#dcc4a8"], night = ["#3a4a78", "#46568a", "#324070"];
    mk("paris").add(sky(["#7cc4e0", "#bfe2e6", "#ffd9b0", "#ffb98f"]), flat(TW, TH, 0.8, tower(), 0.9, -0.1, -7), flat(5600, 1500, 0.45, skyline(5600, 1500, 4, roofs, 0.12, 420, 900, 9), 0.3, 0, -4.4), ...[[-1.6, 5.0], [1.9, 5.9], [-0.2, 6.4]].map(([x, y]) => flat(540, 300, 0.6, cloud, x, y, -7.5)));
    mk("night").add(sky(["#141c44", "#243066", "#5a4a86"], true), flat(TW, TH, 0.8, tower("#c98a4a"), 0.9, -0.1, -7), flat(5600, 1500, 0.45, skyline(5600, 1500, 5, night, 0.55, 420, 900, 9), 0.3, 0, -4.4));
    mk("hotel").add(flat(5600, 2300, 0.5, hall(5600, 2300), 0, 0, -3.2));
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshStandardMaterial({ roughness: 1, map: tex(2048, 1024, (g) => { g.fillStyle = "#b99a80"; g.fillRect(0, 0, 2048, 1024); for (let r = 0; r < 22; r++) for (let i = 0; i < 44; i++) { g.fillStyle = ["#d9bfa4", "#cfb296", "#e2cab0", "#d4b89c"][Math.floor(rnd(r * 50 + i, 3) * 4)]; g.beginPath(); g.roundRect(i * 48 + (r % 2) * 24 - 20, r * 47 + 3, 43, 41, 9); g.fill(); } }) }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -0.5); floor.receiveShadow = true; this.root.add(floor); scene.add(this.root);
  }
  update(_f: number, i: number, _L: number) { const q = this.shots[i].set ?? "paris", s = q === "roofs" ? "paris" : q; for (const k in this.sets) this.sets[k].visible = k === s; this.sets.paris.children[1].visible = q !== "roofs"; }
}
