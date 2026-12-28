// A pop-up book open on a table, painted like an Indian miniature: each scene's back page lifts from the floor page and paper layers unfold in front of it.
import * as THREE from "three";
import { Art, cardMesh, SU } from "../lib/cards";
import { INK, Pen, shade } from "../lib/toon";
import { box, rnd } from "../emu-war/world";
import { pop, Stage } from "../lib/film";
import { dogSit, COATS } from "./dogs";

type P2 = [number, number];
export type Scene = "palace" | "delhi" | "station" | "court" | "rooms" | "airfield" | "forest";
const GOLD = "#e8b63a", RED = "#b8322e", BLUE = "#27477c", CREAM = "#f6e6c2";
export const PAGE = { w: 7, h: 9, back: -3, front: 3.6 };
/** a rosette with leaves, the border motif */
const rose = (p: Pen, x: number, y: number, r: number, c = "#e8697a") => { for (let i = 0; i < 6; i++) p.ell(x + r * 0.62 * Math.cos(i * 1.047), y + r * 0.62 * Math.sin(i * 1.047), r * 0.42, r * 0.42, c, 0); p.dot(x, y, r * 0.34, GOLD); };
const frame = (p: Pen, w: number, h: number) => {
  const g = p.g; g.fillStyle = CREAM; g.fillRect(0, 0, w, h); g.fillStyle = RED; g.fillRect(26, 26, w - 52, h - 52); g.fillStyle = BLUE; g.fillRect(40, 40, w - 80, h - 80);
  const n = Math.round((w - 120) / 130), m = Math.round((h - 120) / 130);
  const vine = (x: number, y: number, i: number, v: boolean) => { rose(p, x, y, 34, i % 2 ? "#e8697a" : "#f3a04a"); for (const s of [-1, 1]) { const a = v ? 0 : 50 * s, b = v ? 50 * s : 0; p.ell(x + a, y + b, v ? 11 : 20, v ? 20 : 11, "#5fa06a", 0); } };
  for (let i = 0; i <= n; i++) for (const y of [84, h - 84]) vine(84 + ((w - 168) * i) / n, y, i, false);
  for (let i = 1; i < m; i++) for (const x of [84, w - 84]) vine(x, 84 + ((h - 168) * i) / m, i, true);
  g.fillStyle = GOLD; g.fillRect(126, 126, w - 252, h - 252);
};
const cloud = (p: Pen, x: number, y: number, s: number, c = "#fff7e2") => { for (const [a, b, r] of [[-90, 10, 46], [-30, -18, 62], [46, -8, 56], [104, 14, 40]]) p.ell(x + a * s, y + b * s, r * s, r * s * 0.8, c, 0); for (const [a, b, r] of [[-60, 4, 28], [20, 0, 32], [84, 12, 22]]) p.arc(x + a * s, y + b * s, r * s, r * s * 0.8, 180, 420, 7 * s, "#c9a86a"); };
const SKY: Record<Scene, [string, string]> = { palace: ["#f2b63c", "#f9d98a"], delhi: ["#8fc3c9", "#dcebd0"], station: ["#ef9a62", "#f9d3a0"], court: ["#3d3a78", "#a85a8a"], rooms: ["#d9586a", "#f3a890"], airfield: ["#7fb0cf", "#f6d9a8"], forest: ["#e9a13c", "#f6d27a"] };
const FLOOR: Record<Scene, string> = { palace: "#d9826a", delhi: "#a9bf7a", station: "#c9a878", court: "#8a3a52", rooms: "#e6c08a", airfield: "#d9bd84", forest: "#8fa85a" };
const backPage = (s: Scene) => {
  const w = 1400, h = 1800, a = new Art(w, h, 0.9);
  a.draw(s, (p) => {
    frame(p, w, h); const g = p.g, [c0, c1] = SKY[s], x0 = 138, y0 = 138, W = w - 276, H = h - 276; g.save(); g.beginPath(); g.rect(x0, y0, W, H); g.clip();
    const gr = g.createLinearGradient(0, y0, 0, y0 + H); gr.addColorStop(0, c0); gr.addColorStop(0.8, c1); g.fillStyle = gr; g.fillRect(x0, y0, W, H);
    if (s === "court") { p.ell(1010, 400, 95, 95, "#fff3cf", 0); p.ell(1050, 380, 85, 85, c0, 0); for (let i = 0; i < 60; i++) p.dot(x0 + W * rnd(i), y0 + H * 0.6 * rnd(i, 2), 3 + 4 * rnd(i, 3), "#fff3cf"); }
    else { p.ell(700, 520, 150, 150, "#fff1c4", 0); for (let i = 0; i < 28; i++) { const q = (i / 28) * 6.283; p.stroke([[700 + 175 * Math.cos(q), 520 + 175 * Math.sin(q)], [700 + (i % 2 ? 215 : 245) * Math.cos(q), 520 + (i % 2 ? 215 : 245) * Math.sin(q)]], 9, "#fff1c4"); } }
    for (const [x, y, k] of [[360, 330, 1.2], [1060, 700, 1.3], [330, 820, 1]] as const) if (s !== "court") cloud(p, x, y, k);
    for (let r = 0; r < 3; r++) { const y = 1180 + r * 130, c = shade(FLOOR[s], 1.12 - r * 0.08), pts: P2[] = [[0, h]]; for (let x = 0; x <= w; x += 20) pts.push([x, y + 60 * Math.sin(x * 0.006 + r * 2)]); pts.push([w, h]); p.poly(pts, c, 0); for (let i = 0; i < 26; i++) { const x = w * rnd(i, r + 5), yy = y + 60 * Math.sin(x * 0.006 + r * 2) + 50 + 60 * rnd(i, r); p.stroke([[x, yy], [x - 9, yy - 26]], 5, shade(c, 0.75)); p.stroke([[x, yy], [x + 9, yy - 26]], 5, shade(c, 0.75)); } }
    g.restore();
  }, false);
  return a;
};
const floorPage = (s: Scene) => {
  const w = 1400, h = 1320, a = new Art(w, h, 0.9);
  a.draw(s, (p) => { frame(p, w, h); const g = p.g; g.fillStyle = FLOOR[s]; g.fillRect(138, 138, w - 276, h - 276); const c = shade(FLOOR[s], 0.86);
    if (s === "forest" || s === "delhi" || s === "airfield") { for (let i = 0; i < 90; i++) { const x = 160 + (w - 320) * rnd(i), y = 170 + (h - 340) * rnd(i, 1); for (const d of [-10, 0, 10]) p.stroke([[x, y], [x + d, y - 24]], 5, c); } if (s === "airfield") { g.fillStyle = "#b9aa98"; g.fillRect(138, 520, w - 276, 420); } }
    else for (let r = 0; r < 9; r++) for (let q = 0; q < 10; q++) { const x = 200 + q * 111, y = 196 + r * 116; if ((r + q) % 2) { g.fillStyle = c; g.fillRect(x - 55, y - 58, 111, 116); } else rose(p, x, y, 24, shade(FLOOR[s], 1.22)); } }, false);
  return a;
};

/** cusped (scalloped) arch outline, centre x, floor y, width, height */
const arch = (x: number, y: number, w: number, h: number): P2[] => { const pts: P2[] = [[x - w / 2, y], [x - w / 2, y - h * 0.58]]; for (let i = 0; i < 6; i++) for (let j = 0; j <= 5; j++) { const a0 = Math.PI * (1 + i / 6), a1 = Math.PI * (1 + (i + 1) / 6), t = a0 + ((a1 - a0) * j) / 5, r = 1 - 0.13 * (1 - Math.sin((j / 5) * Math.PI)); pts.push([x + (w / 2) * r * Math.cos(t), y - h * 0.58 + h * 0.42 * r * Math.sin(t)]); } pts.push([x + w / 2, y - h * 0.58], [x + w / 2, y]); return pts; };
const dome = (p: Pen, x: number, y: number, r: number, c: string) => { const pts: P2[] = []; for (let i = 0; i <= 30; i++) { const t = i / 30, a = Math.PI * (1 + t), bulge = 1 + 0.13 * Math.sin(t * Math.PI * 2 - Math.PI / 2) ** 2; pts.push([x + r * bulge * Math.cos(a), y + r * 1.15 * Math.sin(a) - (Math.abs(t - 0.5) < 0.1 ? r * 0.22 * (1 - Math.abs(t - 0.5) * 10) : 0)]); } p.poly(pts, c, 11); for (const d of [-0.5, 0, 0.5]) p.stroke([[x + d * r * 1.1, y - 6], [x + d * r * 0.8, y - r * 0.75], [x, y - r * 1.25]], 5, shade(c, 0.78)); p.line([[x, y - r * 1.35], [x, y - r * 1.75]], GOLD, 8); p.ell(x, y - r * 1.5, 13, 13, GOLD, 6); p.band([[x - r * 1.05, y], [x + r * 1.05, y]], GOLD, 20, 6); };
const palace = (wall: string, dc: string, inside: string) => (p: Pen) => { // 1500 x 1300
  for (const x of [190, 1310]) { p.poly([[x - 130, 1290], [x - 130, 470], [x + 130, 470], [x + 130, 1290]], wall, 12); dome(p, x, 460, 120, dc); p.poly(arch(x, 800, 130, 230), inside, 9); p.poly(arch(x, 1220, 150, 300), inside, 9); }
  p.poly([[300, 1290], [300, 560], [1200, 560], [1200, 1290]], shade(wall, 1.05), 12); dome(p, 750, 520, 230, dc); for (const x of [420, 1080]) dome(p, x, 545, 85, dc); p.band([[290, 590], [1210, 590]], RED, 44, 8); for (let i = 0; i < 12; i++) rose(p, 335 + i * 75, 590, 17, "#f6d98a");
  for (const [x, w, h] of [[450, 210, 480], [750, 290, 600], [1050, 210, 480]]) { p.poly(arch(x, 1290, w + 44, h + 40), GOLD, 9); p.poly(arch(x, 1290, w, h), inside, 9); }
};
const delhi = (p: Pen) => { p.poly([[40, 1000], [40, 560], [1460, 560], [1460, 1000]], "#e6c7a0", 12); p.band([[30, 575], [1470, 575]], "#a8483c", 40, 8); for (let i = 0; i < 14; i++) p.band([[100 + i * 100, 610], [100 + i * 100, 1000]], "#f6e6c2", 34, 7); p.poly([[560, 560], [560, 380], [940, 380], [940, 560]], "#d99a78", 12); const c: P2[] = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * (1 + i / 24); c.push([750 + 185 * Math.cos(a), 380 + 175 * Math.sin(a)]); } p.poly(c, "#a86a50", 12); p.line([[750, 205], [750, 70]], "#6a4a3a", 8); };
const flagUK = (p: Pen) => { p.poly([[10, 10], [310, 10], [310, 190], [10, 190]], "#2a3f7c", 9); for (const q of [[[10, 10], [310, 190]], [[310, 10], [10, 190]]] as P2[][]) { p.stroke(q, 34, "#fff"); p.stroke(q, 13, "#c8342f"); } for (const q of [[[160, 10], [160, 190]], [[10, 100], [310, 100]]] as P2[][]) { p.stroke(q, 56, "#fff"); p.stroke(q, 32, "#c8342f"); } p.poly([[10, 10], [310, 10], [310, 190], [10, 190]], null, 9); };
const tree = (c: string, fr: string) => (p: Pen) => { p.line([[250, 880], [245, 640], [250, 420]], "#7a5238", 40); for (const [x, y] of [[130, 420], [370, 420]]) p.line([[250, 600], [x, y]], "#7a5238", 22); for (const [x, y, r] of [[250, 190, 150], [120, 330, 110], [380, 330, 110], [250, 380, 120]]) p.ell(x, y, r, r, c, 11); for (let i = 0; i < 60; i++) { const q = i * 2.4, r = 190 * Math.sqrt(rnd(i)), x = 250 + r * Math.cos(q), y = 270 + r * 0.9 * Math.sin(q); p.ell(x, y, 17, 9, shade(c, i % 2 ? 1.25 : 0.78), 0, 0, 360, i * 40); if (i % 5 === 0) p.ell(x, y, 13, 13, fr, 4); } };
const bunting = (p: Pen) => { const y = (x: number) => 40 + 90 * Math.sin((x / 1500) * Math.PI); p.stroke(Array.from({ length: 40 }, (_, i) => [i * 38.5, y(i * 38.5)] as P2), 9); for (let i = 0; i < 30; i++) { const x = 25 + i * 50; p.ell(x, y(x) + 10, 25, 25, i % 2 ? "#f3902c" : "#ffd23f", 7); p.dot(x, y(x) + 10, 8, "#c8541c"); } };
export const engine = (p: Pen) => { // 1700 x 900, nose left
  const G = "#2f6a52"; p.poly([[250, 640], [250, 330], [1000, 330], [1000, 640]], G, 13); p.ell(250, 485, 60, 155, shade(G, 0.8), 13); p.ell(235, 485, 34, 100, GOLD, 9); for (const x of [470, 720]) p.band([[x, 336], [x, 634]], GOLD, 26, 6);
  p.poly([[330, 330], [350, 160], [310, 120], [470, 120], [430, 160], [450, 330]], "#2b2a33", 12); p.ell(620, 330, 62, 74, GOLD, 11, 180, 360); p.poly([[960, 660], [960, 150], [1380, 150], [1380, 660]], RED, 13); p.poly([[920, 160], [1420, 160], [1380, 100], [960, 100]], shade(RED, 0.75), 12); p.poly([[1040, 400], [1040, 220], [1290, 220], [1290, 400]], "#f6e6c2", 11);
  p.poly([[200, 640], [1400, 640], [1400, 710], [200, 710]], "#2b2a33", 12); p.poly([[200, 660], [60, 820], [260, 820], [290, 700]], RED, 12); for (const [x, r] of [[380, 80], [600, 115], [860, 115], [1130, 100], [1320, 80]]) { p.ell(x, 850 - r, r, r, RED, 13); for (let i = 0; i < 6; i++) p.stroke([[x, 850 - r], [x + r * 0.8 * Math.cos(i * 1.047), 850 - r + r * 0.8 * Math.sin(i * 1.047)]], 10, GOLD); p.ell(x, 850 - r, 20, 20, GOLD, 8); } p.band([[600, 735], [860, 735]], "#c9ccd2", 22, 7);
};
const kennels = (p: Pen) => { p.poly([[20, 1690], [20, 120], [1280, 120], [1280, 1690]], "#f3dcb0", 13); p.band([[10, 130], [1290, 130]], RED, 60, 9); for (let i = 0; i < 15; i++) rose(p, 60 + i * 84, 130, 22, "#f6d98a"); for (let r = 0; r < 4; r++) { for (let q = 0; q < 4; q++) { const x = 180 + q * 313, y = 510 + r * 380; p.poly(arch(x, y, 270, 330), GOLD, 9); const a = arch(x, y, 230, 296); p.poly(a, ["#27477c", "#a83a52", "#2f6a52", "#6a4a8a"][(r + q) % 4], 9); p.clip(a, () => { p.g.save(); p.g.translate(x - 116, y - 262); p.g.scale(0.305, 0.305); const c = COATS[(r * 3 + q) % 6]; dogSit(p, { ...c, tongue: (r + q) % 2 === 0, turban: (r + q) % 3 ? undefined : c.coat, blink: (r * q) % 4 === 1 }); p.g.restore(); }); p.poly(a, null, 9); } p.band([[20, 540 + r * 380], [1280, 540 + r * 380]], RED, 22, 6); } };
/** a silver twin-propeller airliner, nose right, 1800 x 760; heads in the windows are drawn by the film */
export const plane = (p: Pen) => { const S = "#cfd6dc"; p.poly([[60, 60], [190, 60], [340, 330], [130, 360]], S, 13); p.poly([[60, 60], [190, 60], [230, 132], [84, 140]], RED, 11); const b: P2[] = [[100, 330], [500, 260], [1400, 250], [1640, 300], [1740, 400], [1640, 500], [1400, 540], [560, 520], [120, 390]]; p.poly(b, S, 14); p.clip(b, () => { p.g.fillStyle = "#2f8a6a"; p.g.fillRect(60, 430, 1700, 34); }); p.poly(b, null, 14); p.poly([[1470, 262], [1600, 300], [1625, 360], [1470, 360]], "#7fb0cf", 11); for (let i = 0; i < 6; i++) p.poly(arch(640 + i * 140, 412, 104, 116), "#2b3350", 9); p.poly([[860, 480], [1200, 480], [1080, 640], [640, 650]], shade(S, 0.86), 13); p.ell(1190, 560, 110, 62, S, 12); p.ell(1300, 560, 26, 26, GOLD, 9); p.line([[1100, 610], [1100, 680]], "#6a6f7a", 18); p.ell(1100, 700, 48, 48, "#2b2a33", 10); p.ell(210, 440, 30, 30, "#2b2a33", 9); };
const hills = (c: string) => (p: Pen) => { const pts: P2[] = [[10, 700]]; for (let i = 0; i <= 60; i++) { const x = 10 + i * 24.6; pts.push([x, 330 - 170 * Math.abs(Math.sin(i * 0.105 + 0.4)) - 50 * Math.sin(i * 0.33)]); } pts.push([1490, 700]); p.poly(pts, c, 12); for (let i = 0; i < 26; i++) p.arc(80 + 1340 * rnd(i, 1), 430 + 220 * rnd(i, 2), 40, 20, 190, 350, 7, shade(c, 0.76)); };
const signText = (t: string, w: number) => (p: Pen) => { p.poly([[14, 14], [w - 14, 14], [w - 14, 166], [14, 166]], BLUE, 12); p.poly([[34, 34], [w - 34, 34], [w - 34, 146], [34, 146]], null, 6); p.g.font = "900 84px Inter, Arial"; p.g.textAlign = "center"; p.g.fillStyle = "#ffd23f"; p.g.fillText(t, w / 2, 120); };

/** a paper layer hinged at its foot: w x h design units, foot at (x, 0, z), s = scale, y = lift */
type Layer = [fn: (p: Pen) => void, w: number, h: number, x: number, z: number, s: number, y?: number];
const LAYERS: Record<Scene, Layer[]> = {
  palace: [[palace("#f3e2bd", "#5fa0a0", "#7a2a42"), 1500, 1310, 0, -2.2, 1.75], [tree("#4f8a5a", "#f3902c"), 500, 890, -2.55, -1.3, 1.4], [tree("#5f9a4a", "#e8697a"), 500, 890, 2.55, -1.3, 1.4], [bunting, 1500, 180, 0, -1.0, 2.0, 5.0]],
  delhi: [[delhi, 1500, 1010, 0, -2.2, 1.8], [tree("#4f8a5a", "#fff3d0"), 500, 890, -2.5, -1.5, 1.2], [tree("#4f8a5a", "#fff3d0"), 500, 890, 2.5, -1.5, 1.2], [flagUK, 320, 200, 0.36, -2.0, 1.3, 3.85]],
  station: [[palace("#e9b79a", "#b4553a", "#3b2a44"), 1500, 1310, 0, -2.6, 1.7], [signText("JUNAGADH", 700), 700, 180, 0, -1.9, 1.7, 4.6]],
  court: [[palace("#d98a8a", "#e8b63a", "#3a1f3a"), 1500, 1310, 0, -2.2, 1.75], [bunting, 1500, 180, 0, -1.2, 2.0, 4.7]],
  rooms: [[kennels, 1300, 1700, 0, -2.2, 2.0]],
  airfield: [[hills("#b98a5a"), 1500, 710, 0, -2.6, 1.9]],
  forest: [[hills("#6f9a5a"), 1500, 710, 0, -2.6, 1.9], [tree("#4f8a4a", "#f3902c"), 500, 890, -2.3, -1.9, 1.9], [tree("#6a9a3f", "#e8b63a"), 500, 890, 2.35, -2.1, 2.1], [tree("#3f7a4a", "#e8697a"), 500, 890, 0.6, -2.4, 1.6]],
};

export class Book implements Stage {
  root = new THREE.Group(); sun = new THREE.DirectionalLight("#ffe9c4", 3.3); hemi = new THREE.HemisphereLight("#fff0dc", "#a07060", 1.5);
  sets = new Map<Scene, { g: THREE.Group; back: THREE.Group; lay: THREE.Group[]; y: number[] }>(); starts: number[];
  constructor(scene: THREE.Scene, public shots: { a: number; set: Scene }[]) {
    this.starts = shots.map((s, i) => { let j = i; while (j > 0 && shots[j - 1].set === s.set) j--; return shots[j].a; });
    const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0006; s.shadow.normalBias = 0.03; s.shadow.radius = 5; const c = s.shadow.camera; c.left = c.bottom = -9; c.right = c.top = 9; c.near = 1; c.far = 40; s.position.set(-6, 12, 11); this.root.add(s, s.target, this.hemi);
    scene.background = new THREE.Color("#2a1a26");
    const wood = new Art(1024, 1024, 1); wood.draw("w", (p) => { p.g.fillStyle = "#6b3f2c"; p.g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 8; i++) { p.g.fillStyle = shade("#6b3f2c", 0.88 + 0.24 * rnd(i)); p.g.fillRect(0, i * 128, 1024, 124); for (let j = 0; j < 5; j++) p.stroke(Array.from({ length: 12 }, (_, q) => [q * 94, i * 128 + 14 + j * 24 + 5 * Math.sin(q + j + i * 3)] as P2), 3, "#57321f"); } }, false);
    wood.tex.wrapS = wood.tex.wrapT = THREE.RepeatWrapping; wood.tex.repeat.set(5, 5);
    const t = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: wood.tex, roughness: 0.8 })); t.rotation.x = -Math.PI / 2; t.position.y = -0.55; t.receiveShadow = true; this.root.add(t);
    const D = PAGE.front - PAGE.back, zc = (PAGE.front + PAGE.back) / 2; this.root.add(box(PAGE.w + 0.5, 0.12, D + 0.4, "#8c2a35", 0, -0.48, zc)); for (let i = 0; i < 6; i++) this.root.add(box(PAGE.w - 0.03 * (i % 2), 0.06, D - 0.04 * (i % 2), i % 2 ? "#e6d2a4" : "#fbf0d2", 0, -0.39 + i * 0.066, zc));
    for (const name of new Set(shots.map((x) => x.set))) {
      const g = new THREE.Group(), fl = new THREE.Mesh(new THREE.PlaneGeometry(PAGE.w, D), new THREE.MeshStandardMaterial({ map: floorPage(name).tex, roughness: 0.95 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, zc); fl.receiveShadow = true;
      const back = new THREE.Group(), bg = new THREE.PlaneGeometry(PAGE.w, PAGE.h); bg.translate(0, PAGE.h / 2, 0); const bm = new THREE.Mesh(bg, new THREE.MeshStandardMaterial({ map: backPage(name).tex, roughness: 0.95 })); bm.receiveShadow = true; const rear = box(PAGE.w + 0.3, PAGE.h + 0.15, 0.1, "#8c2a35", 0, PAGE.h / 2, -0.07); back.add(bm, rear); back.position.z = PAGE.back;
      const lay = LAYERS[name].map(([fn, w, h, x, z, k, y = 0]) => { const a = new Art(w, h, 1), q = new THREE.PlaneGeometry(w * SU, h * SU); q.translate(0, (h * SU) / 2, 0); a.draw("l", fn); const m = cardMesh(q, a.mat); m.scale.setScalar(k); const o = new THREE.Group(); o.add(m); o.position.set(x, y, z); return o; });
      g.add(fl, back, ...lay); g.visible = false; this.root.add(g); this.sets.set(name, { g, back, lay, y: LAYERS[name].map((l) => l[6] ?? 0) });
    }
    scene.add(this.root);
  }
  /** k = frames since this scene's page was opened (the very first scene is already open) */
  age(f: number, i: number) { return this.starts[i] === 0 ? 99 : f - this.starts[i]; }
  update(f: number, i: number) {
    const now = this.sets.get(this.shots[i].set)!, k = this.age(f, i); for (const s of this.sets.values()) s.g.visible = s === now;
    now.back.rotation.x = (Math.PI / 2) * (1 - Math.min(1.04, pop(k, 0, 11)));
    now.lay.forEach((o, j) => { const u = pop(k, 3 + j * 2, 11); o.rotation.x = -(Math.PI / 2) * (1 - u) + (now.y[j] ? 0 : 0.004 * Math.sin(f * 0.06 + j)); o.position.y = now.y[j] * Math.min(1, u); o.visible = u > 0; });
  }
}
/** a paper prop that hangs or stands, facing the reader */
export class Paper {
  art: Art; mesh: THREE.Mesh;
  constructor(parent: THREE.Object3D, w: number, h: number, fn?: (p: Pen) => void, k = 1) { this.art = new Art(w, h, k); this.mesh = cardMesh(new THREE.PlaneGeometry(w * SU, h * SU), this.art.mat); parent.add(this.mesh); if (fn) this.art.draw("x", fn); }
  at(x: number, y: number, z: number, s = 1, roll = 0, flip = false) { this.mesh.visible = s > 0.02; this.mesh.position.set(x, y, z); this.mesh.rotation.set(0, 0, roll); this.mesh.scale.set(flip ? -s : s, s, s); return this; }
}
export const card = (p: Pen) => { p.poly([[14, 14], [446, 14], [446, 306], [14, 306]], "#fff3d6", 12); p.poly([[36, 36], [424, 36], [424, 284], [36, 284]], null, 6); const c = "#b8322e"; p.ell(230, 190, 46, 38, c, 0); for (const [x, y] of [[166, 142], [206, 112], [254, 112], [294, 142]]) p.ell(x, y, 20, 26, c, 0); }; // an invitation with a paw print
export const noStamp = (p: Pen) => { p.poly([[14, 14], [346, 14], [346, 196], [14, 196]], null, 20); p.g.strokeStyle = "#c8232b"; p.g.lineWidth = 20; p.g.stroke(); p.g.font = "900 170px Inter, Arial"; p.g.textAlign = "center"; p.g.fillStyle = "#c8232b"; p.g.fillText("NO", 180, 166); };
/** silver palanquin, 900 x 900; the pole passes through at y = 330 */
export const palanquin = (bride: (p: Pen) => void) => (p: Pen) => { const S = "#d3d9e0", H = "#f4f7fa"; p.line([[10, 330], [890, 330]], S, 26); p.poly([[190, 820], [190, 330], [710, 330], [710, 820]], "#7a2a42", 13); const a = arch(450, 800, 440, 450); p.poly(a, "#3a1f3a", 9); p.clip(a, () => { p.g.save(); p.g.translate(450 - 266, 372); p.g.scale(0.7, 0.7); bride(p); p.g.restore(); }); p.poly(a, null, 11); dome(p, 450, 330, 215, S); for (const x of [190, 710]) p.line([[x, 330], [x, 820]], H, 30); p.poly([[150, 800], [750, 800], [720, 880], [180, 880]], S, 13); for (let i = 0; i < 9; i++) p.ell(210 + i * 60, 840, 17, 17, H, 6); };
/** a lion sitting, front view, 900 x 1000, soles at y = 965 */
export const lion = (p: Pen, o: { blink?: boolean; open?: number; wag?: number; cub?: boolean }) => { const F = "#dda04a", M = "#8a4a26", L = "#f8e3bd", w = o.wag ?? 0; p.ol = 12; p.line([[600, 880], [740, 850], [790 + 20 * w, 720]], F, 34); p.ell(796 + 20 * w, 700, 38, 46, M, 10); p.ell(290, 870, 110, 92, F); p.ell(610, 870, 110, 92, F); p.poly([[300, 480], [600, 480], [650, 900], [250, 900]], F, 13); for (const s of [-1, 1]) { p.line([[450 + s * 82, 700], [450 + s * 86, 925]], F, 78); p.ell(450 + s * 90, 938, 64, 32, L, 11); }
  if (!o.cub) p.poly(Array.from({ length: 44 }, (_, i) => { const q = (i / 44) * 6.283, r = i % 2 ? 252 : 292; return [450 + r * Math.cos(q), 330 + r * 1.02 * Math.sin(q)] as P2; }), M, 13); for (const s of [-1, 1]) p.ell(450 + s * 132, 176, 48, 48, F, 12); p.ell(450, 330, 178, 170, F, 13); p.ell(450, 402, 98, 74, L, 10); const op = (o.open ?? 0) * 70; if (op > 4) { p.ell(450, 446 + op * 0.4, 50, 14 + op, "#5a1e28", 10); p.ell(450, 456 + op * 0.9, 30, op * 0.4, "#ee7f86", 0); for (const s of [-1, 1]) p.poly([[450 + s * 34, 432], [450 + s * 14, 434], [450 + s * 25, 462]], "#fff", 4); } else { p.arc(424, 420, 27, 23, 10, 170, 9); p.arc(476, 420, 27, 23, 10, 170, 9); } p.poly([[414, 352], [486, 352], [450, 396]], "#5a2a2a", 8); for (const s of [-1, 1]) { const x = 450 + s * 76; if (o.blink) p.arc(x, 282, 28, 16, 20, 160, 10); else { p.ell(x, 286, 27, 29, "#fffaf0", 8); p.dot(x, 288, 17); p.dot(x - 6, 280, 6, "#fff"); } p.stroke([[x - s * 24, 246], [x + s * 26, 232]], 12, M); } };
export { arch, GOLD, INK };
