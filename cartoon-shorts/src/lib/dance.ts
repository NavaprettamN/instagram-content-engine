// Dancing people: a pose generator for hero characters, and a crowd that shares one set of drawn poses.
import * as THREE from "three";
import { bodyFront, Expr, FrontOpts, Outfit } from "./toon";
import { Art, cardGeo, cardMesh, stand } from "./cards";

export const BEAT = 15; // frames per beat: 120 bpm, the same as the music
const m = (a: number, b: number, k: number) => a + (b - a) * k;
/** i picks the style and offset; k 0..1 = how much of the dance (0 = standing still) */
export const dance = (f: number, i = 0, k = 1): FrontOpts => {
  const b = ((f / BEAT) * Math.PI) + (i % 2) * Math.PI, s = Math.sin(b), c = Math.cos(b), st = i % 3;
  const R = st === 0 ? [512 + 18 * c, 420 - 195 * s] : st === 1 ? [492 + 38 * s, 205 + 45 * Math.abs(c)] : [500 + 25 * c, 330 + 150 * Math.sin(b * 1.5)];
  const L = st === 0 ? [88 - 18 * c, 420 + 195 * s] : st === 1 ? [108 + 38 * s, 205 + 45 * Math.abs(c)] : [100 - 25 * c, 330 + 150 * Math.cos(b * 1.5)];
  return { mode: "stand", hipX: 30 * k * s, sink: 22 * k * Math.abs(c), lean: 8 * k * s, headTilt: -11 * k * s, drag: 5 * k * c, handR: [m(400, R[0], k), m(640, R[1], k)], handL: [m(200, L[0], k), m(640, L[1], k)] };
};
export const hop = (f: number, i = 0, k = 1) => 0.13 * k * Math.abs(Math.sin((f / BEAT) * Math.PI + (i % 2) * Math.PI));

const TOP = 160, PW = 760, N = 12, GEO = cardGeo(PW, 1000 + TOP, PW / 2, 975 + TOP);
export class Crowd {
  mats: THREE.Material[][]; meshes: THREE.Mesh[];
  constructor(parent: THREE.Object3D, n: number, outfits: Outfit[], faces: Expr[], res = 0.5) {
    this.mats = outfits.map((o, j) => Array.from({ length: N }, (_, p) => {
      const a = new Art(PW, 1000 + TOP, res, (PW - 600) / 2, TOP);
      a.draw("c", (pen) => { bodyFront(pen, o, { ...dance((p / N) * BEAT * (j % 3 === 2 ? 4 : 2), j), expr: faces[j % faces.length], seed: j + 2 }); pen.rot = null; });
      return a.mat;
    }));
    this.meshes = Array.from({ length: n }, () => { const x = cardMesh(GEO, this.mats[0][0]); parent.add(x); return x; });
  }
  each(f: number, cam: THREE.Camera, fn: (i: number) => { x: number; y?: number; z: number; s?: number; show?: boolean }) {
    this.meshes.forEach((x, i) => {
      const r = fn(i), j = i % this.mats.length, len = BEAT * (j % 3 === 2 ? 4 : 2); x.visible = r.show !== false && (r.s ?? 1) > 0.02; if (!x.visible) return;
      x.material = this.mats[j][Math.floor((((f + (i % 5)) % len) / len) * N) % N];
      stand(x, r.x, (r.y ?? 0) + hop(f + (i % 5), j), r.z, cam, r.s ?? 0.95, i % 4 > 1);
    });
  }
}
