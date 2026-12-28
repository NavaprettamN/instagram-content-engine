// The emu: a side view (run / stand / eat) and a front view (walk / stand), drawn in the same ink style as toon.ts.
import * as THREE from "three";
import { Pen, INK, mix, shade } from "./toon";
import { Art, cardGeo, cardMesh, stand } from "./cards";

type P2 = [number, number];
const BODY = "#7a5940", DARK = "#4d3729", LITE = "#a37c58", NECK = "#7fb0c4", BEAK = "#4a4048", LEG = "#a59a80";
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const q = (a: P2, c: P2, b: P2, n = 18): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });

export type EmuOpts = {
  mode?: "run" | "stand"; phase?: number; neck?: number /* 0 up .. 1 beak on the ground */; blink?: boolean; open?: number;
  mood?: "calm" | "angry" | "shock" | "smug"; hat?: string; sway?: number; crown?: boolean;
};

const eye = (p: Pen, x: number, y: number, r: number, o: EmuOpts, dir: number) => {
  if (o.blink) { p.stroke([[x - r, y], [x + r, y + 2]], 9); return; }
  const m = o.mood ?? "calm";
  p.ell(x, y, r, r, "#fff7e6", 7);
  p.dot(x + dir * r * 0.25, y + 1, r * (m === "shock" ? 0.3 : 0.62), "#e8862a");
  p.dot(x + dir * r * 0.3, y + 1, r * (m === "shock" ? 0.2 : 0.38));
  p.dot(x + dir * r * 0.3 - 5, y - 6, r * 0.13, "#ffffff");
  if (m === "smug") { p.clip([[x - r, y - r], [x + r, y - r], [x + r, y - 1], [x - r, y - 1]], () => p.ell(x, y, r, r, NECK, 7)); p.stroke([[x - r, y - 1], [x + r, y - 1]], 7); }
};

const hat = (p: Pen, x: number, y: number, col: string, r = 1) => {
  p.poly([[x - 62 * r, y], [x - 50 * r, y - 70 * r], [x - 15 * r, y - 84 * r], [x + 18 * r, y - 76 * r], [x + 50 * r, y - 70 * r], [x + 60 * r, y]], col, 9);
  p.band([[x - 58 * r, y - 14 * r], [x + 57 * r, y - 14 * r]], shade(col, 0.55), 18 * r, 0);
  p.ell(x, y + 2, 118 * r, 20 * r, shade(col, 0.9), 9);
};

const shaggy = (p: Pen, cx: number, cy: number, rx: number, ry: number, seed: number) => {
  const pts: P2[] = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2, low = Math.max(0, Math.sin(a)), k = 1 + (i % 2 ? 0.05 + 0.13 * low : -0.01);
    pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a) * (Math.cos(a) < 0 ? 1.06 : 0.94)]);
  }
  p.poly(pts, BODY, 13);
  p.clip(pts, () => {
    p.ell(cx + 20, cy + ry * 0.95, rx * 1.1, ry * 0.62, mix(BODY, DARK, 0.7), 0);
    for (let i = 0; i < 46; i++) {
      const u = ((i * 0.618 + seed) % 1) * 2 - 1, v = ((i * 0.381) % 1) * 2 - 1, x = cx + u * rx * 0.9, y = cy + v * ry * 0.85, l = 30 + 22 * ((i * 0.27) % 1);
      p.stroke([[x, y], [x - l * 0.55, y + l * 0.6]], 8, i % 3 ? DARK : LITE);
    }
  });
};

export const EW = 1000, EH = 1240, SOLE = 1200, ECX = 420;
const leg = (p: Pen, hip: P2, foot: P2, far: boolean) => {
  const L = 268, dx = foot[0] - hip[0], dy = foot[1] - hip[1], d = Math.min(Math.hypot(dx, dy), 2 * L - 1), b = Math.sqrt(L * L - (d * d) / 4), n = Math.hypot(dx, dy) || 1;
  const k: P2 = [(hip[0] + foot[0]) / 2 - (dy / n) * b, (hip[1] + foot[1]) / 2 + (dx / n) * b], col = far ? shade(LEG, 0.72) : LEG;
  p.line([hip, k], far ? shade(BODY, 0.7) : BODY, 44); p.line([k, foot], col, 20);
  for (const [tx, ty] of [[62, 4], [48, -14], [-22, 3]] as P2[]) p.line([foot, [foot[0] + tx, foot[1] + ty]], col, 13);
};

export const emuSide = (p: Pen, o: EmuOpts) => {
  const run = o.mode === "run", ph = o.phase ?? 0, n = o.neck ?? 0, bob = run ? 16 * Math.cos(4 * Math.PI * ph) : 0, sw = o.sway ?? 0;
  const foot = (t: number): P2 => run ? [400 + 215 * Math.cos(2 * Math.PI * t), SOLE - 14 - 190 * Math.max(0, -Math.sin(2 * Math.PI * t))] : [t < 0.5 ? 440 : 350, SOLE - 14];
  p.ol = 11;
  const cy = 610 + bob, hip: P2 = [390, cy + 110];
  leg(p, [hip[0] + 20, hip[1]], foot((ph + 0.5) % 1), true);
  leg(p, hip, foot(ph % 1), false);
  // neck behind the body front
  const base: P2 = [560, cy - 60], head: P2 = [lerp(run ? 760 : 660, 850, n) + sw * 20, lerp(cy - (run ? 330 : 405), SOLE - 90, n) + sw * 6], c: P2 = [lerp(run ? 640 : 700, 760, n), lerp(cy - 120, cy - 120, n)];
  const nk = q(base, c, head);
  p.line(nk, NECK, 50); p.line(nk.slice(0, 9), DARK, 62); p.line(nk.slice(0, 7), BODY, 74);
  shaggy(p, 380, cy, 235, 155, 0.3);
  // head
  const [hx, hy] = head, tip = lerp(0, 0.9, n), rot = (x: number, y: number): P2 => [hx + x * Math.cos(tip) - y * Math.sin(tip), hy + x * Math.sin(tip) + y * Math.cos(tip)];
  const op = (o.open ?? 0) * 34;
  p.poly([rot(30, 14), rot(140, 22 + op), rot(30, 40 + op * 0.4)], shade(BEAK, 0.8), 9);
  p.poly([rot(32, -24), rot(100, -8), rot(158, 20), rot(36, 22)], BEAK, 9);
  p.dot(...rot(92, 4), 5);
  p.ell(hx, hy, 72, 58, NECK, 11, 0, 360, tip * 57);
  if (!o.hat) for (const [a, b] of [[-46, -64], [-20, -84], [8, -88], [32, -72]] as P2[]) p.stroke([rot(a * 0.6, -46), rot(a, b)], 11);
  const [ex, ey] = rot(16, -10); eye(p, ex, ey, 27, o, 1);
  if (o.mood === "angry") p.stroke([rot(-16, -48), rot(50, -24)], 14);
  if (o.mood === "smug") p.stroke([rot(-14, -50), rot(44, -58)], 11);
  if (o.hat) hat(p, hx - 6, hy - 42, o.hat, 0.95);
};

export const emuFront = (p: Pen, o: EmuOpts) => {
  const ph = o.phase ?? 0, walk = o.mode === "run", bob = walk ? 14 * Math.cos(4 * Math.PI * ph) : 0, cx = 420, cy = 660 + bob, sw = (o.sway ?? 0) * 18;
  p.ol = 11;
  for (const s of [-1, 1]) {
    const up = walk ? 95 * Math.max(0, Math.sin(2 * Math.PI * (ph + (s > 0 ? 0.5 : 0)))) : 0, fx = cx + s * 72, fy = SOLE - 14 - up;
    p.line([[cx + s * 62, cy + 120], [fx + s * 8, (cy + 120 + fy) / 2]], BODY, 40); p.line([[fx + s * 8, (cy + 120 + fy) / 2], [fx, fy]], LEG, 20);
    for (const t of [-34, 0, 34]) p.line([[fx, fy], [fx + t, fy + 10]], LEG, 13);
  }
  const hx = cx + sw, hy = cy - 400, nk = q([cx, cy - 110], [cx - sw * 0.6, cy - 250], [hx, hy + 30]);
  shaggy(p, cx, cy, 196, 185, 0.7);
  p.line(nk, NECK, 52); p.line(nk.slice(0, 9), DARK, 64); p.line(nk.slice(0, 6), BODY, 80);
  if (!o.hat) for (const a of [-52, -28, 0, 28, 52]) p.stroke([[hx + a * 0.6, hy - 44], [hx + a, hy - 92 + Math.abs(a) * 0.4]], 11);
  p.ell(hx, hy, 82, 66, NECK, 11);
  for (const s of [-1, 1]) {
    eye(p, hx + s * 40, hy - 12, 28, o, -s * 0.8);
    if (o.mood === "angry") p.stroke([[hx + s * 14, hy - 34], [hx + s * 74, hy - 58]], 14);
    if (o.mood === "smug") p.stroke([[hx + s * 16, hy - 56], [hx + s * 66, hy - 58]], 10);
  }
  const op = (o.open ?? 0) * 40;
  if (op) p.poly([[hx - 20, hy + 40], [hx + 20, hy + 40], [hx, hy + 78 + op]], shade(BEAK, 0.7), 8);
  p.poly([[hx - 26, hy + 8], [hx, hy - 4], [hx + 26, hy + 8], [hx + 8, hy + 72], [hx - 8, hy + 72]], BEAK, 9);
  p.dot(hx - 9, hy + 24, 4); p.dot(hx + 9, hy + 24, 4);
  if (o.hat) hat(p, hx, hy - 44, o.hat, 1.05);
};

const GEO = cardGeo(EW, EH, ECX, SOLE);
/** one emu with its own canvas (close-ups, acting) */
export class Emu {
  art: Art; mesh: THREE.Mesh;
  constructor(parent: THREE.Object3D, k = 1) { this.art = new Art(EW, EH, k); this.mesh = cardMesh(GEO, this.art.mat); parent.add(this.mesh); }
  side(o: EmuOpts) { this.art.draw("s" + JSON.stringify(o), (p) => emuSide(p, o)); return this; }
  front(o: EmuOpts) { this.art.draw("f" + JSON.stringify(o), (p) => emuFront(p, o)); return this; }
  at(x: number, y: number, z: number, cam: THREE.Camera, s = 0.85, flip = false, roll = 0) { stand(this.mesh, x, y, z, cam, s, flip, roll); return this; }
}

const N = 10, cache = new Map<string, THREE.Material[]>();
/** shared run / walk / eat cycles so a crowd costs one set of textures */
export const cycle = (kind: "run" | "walk" | "eat"): THREE.Material[] => {
  let c = cache.get(kind);
  if (!c) {
    c = Array.from({ length: N }, (_, i) => {
      const a = new Art(EW, EH, 0.55), ph = i / N;
      a.draw(kind, (p) => kind === "run" ? emuSide(p, { mode: "run", phase: ph, mood: "angry" }) : kind === "walk" ? emuFront(p, { mode: "run", phase: ph, sway: Math.sin(ph * 2 * Math.PI), mood: "angry" })
        : emuSide(p, { neck: 0.86 + 0.14 * Math.cos(ph * 2 * Math.PI), open: ph > 0.5 ? 0.7 : 0 }));
      return a.mat;
    });
    cache.set(kind, c);
  }
  return c;
};
export class Flock {
  meshes: THREE.Mesh[];
  constructor(parent: THREE.Object3D, n: number, public mats: THREE.Material[]) { this.meshes = Array.from({ length: n }, () => { const m = cardMesh(GEO, mats[0]); parent.add(m); return m; }); }
  each(phase: number, cam: THREE.Camera, fn: (i: number) => { x: number; z: number; y?: number; s?: number; flip?: boolean; show?: boolean }) {
    this.meshes.forEach((m, i) => {
      const r = fn(i); m.visible = r.show !== false;
      m.material = this.mats[Math.floor((((phase + i * 0.37) % 1) + 1) % 1 * N)];
      stand(m, r.x, r.y ?? 0, r.z, cam, r.s ?? 0.85, r.flip);
    });
  }
}
