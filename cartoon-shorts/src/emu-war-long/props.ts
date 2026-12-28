// Extra props for the long Emu War film: signs, boards, a kangaroo, rabbits, a map, the badge, rain.
import * as THREE from "three";
import { Art, cardGeo, cardMesh, stand } from "../lib/cards";
import { INK, Pen } from "../lib/toon";
import { rnd } from "../emu-war/world";

type P2 = [number, number];
/** closed smooth curve through points */
export const smooth = (q: P2[], n = 8): P2[] => q.flatMap((_, i) => { const [a, b, c, d] = [0, 1, 2, 3].map((k) => q[(i + k) % q.length]); return Array.from({ length: n }, (_, j) => { const t = j / n; return [0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t ** 3)) as P2; }); });

export type Card = { mesh: THREE.Mesh; art: Art; at: (x: number, y: number, z: number, cam: THREE.Camera, s?: number, flip?: boolean, roll?: number) => void };
export const card = (g: THREE.Object3D, w: number, h: number, draw: (p: Pen) => void, k = 1): Card => {
  const art = new Art(w, h, k), mesh = cardMesh(cardGeo(w, h, w / 2, h - 20), art.mat); art.draw("x", draw); g.add(mesh);
  return { mesh, art, at: (x, y, z, cam, s = 1, flip = false, roll = 0) => stand(mesh, x, y, z, cam, s, flip, roll) };
};
export const text = (p: Pen, s: string, x: number, y: number, px: number, col = INK, align: CanvasTextAlign = "center") => { p.g.font = `900 ${px}px Inter, Arial`; p.g.textAlign = align; p.g.fillStyle = col; p.g.fillText(s, x, y); };
const rect = (x: number, y: number, w: number, h: number): P2[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

/** a painted wooden sign on two posts */
export const sign = (g: THREE.Object3D, lines: string[], bg = "#f3dfae", col = INK, w = 900) => card(g, w + 60, 1000, (p) => {
  const h = 130 * lines.length + 70, y = 940 - 330 - h; for (const x of [150, w - 90]) p.poly(rect(x, y + h - 20, 44, 980 - y - h), "#8a6244");
  p.poly(rect(30, y, w, h), bg); lines.forEach((l, i) => text(p, l, 30 + w / 2, y + 140 + i * 130, Math.min(118, (w - 70) / (l.length * 0.66)), col));
});
/** a big board whose rows appear on their frames; draw again only when the count changes */
export const rows = (g: THREE.Object3D, head: string, items: [number, string, string?][], w = 1300) => {
  const h = 170 + items.length * 135, c = card(g, w + 60, h + 300, () => {});
  return { ...c, tick: (f: number) => { const n = items.filter((x) => f >= x[0]).length; c.art.draw("n" + n, (p) => {
    for (const x of [200, w - 190]) p.poly(rect(x, h - 10, 50, 290), "#8a6244"); p.poly(rect(30, 30, w, h - 30), "#2f5a4c", 16); p.poly(rect(30, 30, w, 120), "#8a5a34", 12); text(p, head, 30 + w / 2, 120, Math.min(84, (w - 80) / (head.length * 0.66)), "#fff3d0");
    items.slice(0, n).forEach(([, a, b], i) => { const y = 255 + i * 135; if (b === undefined) text(p, a, 30 + w / 2, y, Math.min(92, (w - 90) / (a.length * 0.66)), "#fffaf0"); else { text(p, a, 90, y, 82, "#fffaf0", "left"); text(p, b, w - 30, y, 92, "#ffd23f", "right"); } }); }); } };
};
/** the wheat price as a falling line, k = 0..1 drawn */
export const chart = (g: THREE.Object3D) => { const c = card(g, 1300, 1050, () => {}); const pts: P2[] = [[150, 230], [290, 190], [430, 260], [560, 240], [690, 430], [820, 520], [930, 640], [1060, 690]];
  return { ...c, tick: (k: number) => { const n = Math.round(k * 28) / 28; c.art.draw("c" + n, (p) => { for (const x of [230, 1030]) p.poly(rect(x, 780, 46, 250), "#8a6244"); p.poly(rect(30, 30, 1220, 770), "#fbf1d8", 16); p.stroke([[130, 120], [130, 720], [1160, 720]], 12); text(p, "PRICE OF WHEAT", 660, 135, 84);
    const q = n * (pts.length - 1), i = Math.floor(q), l = pts.slice(0, i + 1); if (pts[i + 1]) l.push([0, 1].map((m) => pts[i][m] + (pts[i + 1][m] - pts[i][m]) * (q - i)) as P2); if (l.length > 1) p.line(l, "#e2402c", 22); }); } }; };

export const kangaroo = (p: Pen, ox = 0, oy = 0, s = 1) => {
  const q = (a: P2[]) => smooth(a).map(([x, y]) => [ox + x * s, oy + y * s] as P2), C = "#c98452", L = "#eac79a", e = (x: number, y: number, a: number, b: number, c: string, o = 10 * s, r = 0) => p.ell(ox + x * s, oy + y * s, a * s, b * s, c, o, 0, 360, r);
  p.poly(q([[250, 640], [150, 760], [40, 850], [20, 890], [120, 880], [260, 800], [340, 720]]), C, 11 * s); // tail
  p.poly(q([[400, 260], [330, 380], [240, 560], [250, 740], [360, 800], [470, 720], [500, 560], [480, 380], [470, 270]]), C, 11 * s); p.poly(q([[450, 380], [430, 520], [430, 680], [480, 640], [490, 500]]), L, 0);
  p.poly(q([[300, 620], [260, 720], [320, 820], [420, 800], [430, 690], [380, 620]]), C, 11 * s); p.poly(q([[320, 790], [330, 860], [520, 880], [530, 845], [400, 810]]), C, 11 * s);
  p.poly(q([[460, 400], [540, 470], [600, 440], [590, 420], [540, 430], [480, 360]]), C, 10 * s);
  e(390, 90, 26, 85, C, 10 * s, -14); e(455, 85, 26, 85, C, 10 * s, 10); p.poly(q([[380, 180], [390, 270], [450, 300], [540, 285], [590, 245], [560, 205], [470, 160]]), C, 11 * s); e(578, 236, 17, 13, INK, 0); e(476, 206, 13, 16, INK, 0); e(480, 200, 4, 5, "#fff", 0);
};
export const rabbit = (g: THREE.Object3D) => card(g, 420, 420, (p) => { p.ol = 9; const C = "#b99a7c"; p.ell(180, 280, 120, 90, C); p.ell(70, 270, 30, 28, "#fffaf0"); p.ell(255, 90, 22, 74, C, 9, 0, 360, -12); p.ell(305, 90, 22, 74, C, 9, 0, 360, 12); p.ell(290, 200, 68, 60, C); p.dot(312, 190, 9); p.ell(352, 212, 9, 7, "#d9727a", 0); p.ell(120, 365, 56, 20, C); p.ell(260, 368, 40, 18, C); }, 0.8);

/** Australia, roughly, in a 1000 x 900 box */
const AUS: P2[] = [[60, 400], [90, 350], [180, 310], [250, 280], [290, 210], [340, 190], [390, 130], [440, 150], [470, 100], [560, 95], [590, 130], [570, 190], [640, 240], [690, 220], [710, 80], [745, 60], [775, 190], [830, 260], [860, 340], [930, 430], [955, 520], [930, 620], [870, 730], [780, 780], [710, 750], [640, 690], [600, 640], [560, 660], [480, 600], [370, 620], [290, 680], [190, 710], [120, 690], [130, 610], [90, 510]];
export const map = (g: THREE.Object3D) => card(g, 1240, 1080, (p) => { p.poly(rect(30, 30, 1170, 1000), "#bfe0e6", 14); const s = (a: P2[]) => a.map(([x, y]) => [x + 110, y + 90] as P2); p.poly(s(smooth(AUS)), "#e9b872", 12); p.poly(s(smooth([[790, 830], [860, 830], [845, 890], [805, 885]])), "#e9b872", 10); p.stroke(s([[430, 135], [430, 610]]), 7, "#a8683c");
  p.poly(s(smooth([[150, 590], [240, 560], [270, 630], [200, 690], [150, 670]])), "#f7d24a", 7); p.ell(330, 700, 20, 20, "#e2402c", 8); text(p, "WESTERN", 370, 480, 58); text(p, "AUSTRALIA", 370, 540, 58); });

/** our own drawing of an emblem: a kangaroo and an emu holding a shield (not a copy of the official artwork) */
export const badge = (g: THREE.Object3D, emu: (p: Pen) => void) => card(g, 1700, 1300, (p) => {
  p.poly(smooth([[120, 1120], [500, 1050], [850, 1090], [1200, 1050], [1580, 1120], [1400, 1230], [850, 1200], [300, 1230]]), "#7f9a52", 12); kangaroo(p, 130, 260, 1.0);
  p.g.save(); p.g.translate(1740, 130); p.g.scale(-0.86, 0.86); emu(p); p.g.restore();
  p.poly([[640, 420], [1060, 420], [1060, 760], ...Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI; return [850 + 210 * Math.cos(a), 760 + 260 * Math.sin(a)] as P2; }), [640, 760]], "#f3dfae", 16);
  ["#c0353a", "#2f5aa8", "#e2a83c", "#357650", "#7b5ac9", "#d0643c"].forEach((c, i) => p.poly(rect(675 + (i % 3) * 122, 455 + Math.floor(i / 3) * 170, 105, 145), c, 8));
  p.poly(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283 - 1.571, r = i % 2 ? 62 : 135; return [850 + r * Math.cos(a), 250 + r * Math.sin(a)] as P2; }), "#ffd23f", 13);
}, 0.9);
/** a paper tank with a hole for the emu's neck */
export const tank = (g: THREE.Object3D) => card(g, 1300, 760, (p) => { p.poly(smooth([[80, 560], [160, 440], [1100, 440], [1210, 560], [1080, 700], [200, 700]]), "#5d6a3c"); p.poly([[250, 440], [330, 260], [900, 260], [980, 440]], "#73834a"); p.poly(rect(940, 310, 330, 46), "#5d6a3c"); for (let i = 0; i < 6; i++) { p.ell(230 + i * 160, 600, 62, 62, "#3a3f2c"); p.ell(230 + i * 160, 600, 22, 22, "#c9b98a", 7); } });
export const paper = (g: THREE.Object3D, lines: string[], w = 760, h = 1000) => card(g, w + 60, h + 60, (p) => { p.poly(rect(30, 30, w, h), "#fbf1d8", 12); lines.forEach((l, i) => text(p, l, 30 + w / 2, 150 + i * 120, Math.min(i ? 76 : 100, (w - 60) / (l.length * 0.66)))); for (let i = lines.length; 130 + i * 120 < h - 30; i++) p.stroke([[100, 140 + i * 120], [w - 40, 140 + i * 120]], 9, "#b9ab90"); });

export const rain = (g: THREE.Object3D) => {
  const n = 700, im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, 0.5, 0.018), new THREE.MeshBasicMaterial({ color: "#d8ecff", transparent: true, opacity: 0.6 }), n), M = new THREE.Matrix4(); im.frustumCulled = false; g.add(im);
  return (f: number) => { for (let i = 0; i < n; i++) im.setMatrixAt(i, M.makeTranslation((rnd(i) - 0.5) * 18, 8 - ((rnd(i, 1) * 8 + f * 0.36) % 8), 1.8 - 11 * rnd(i, 2))); im.instanceMatrix.needsUpdate = true; };
};
