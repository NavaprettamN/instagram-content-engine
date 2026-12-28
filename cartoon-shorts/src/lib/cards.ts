// Paper-cutout cards: a canvas drawing with a white paper margin, standing in the 3D set and casting a shadow.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, Outfit, FrontOpts, SideOpts } from "./toon";
import { cardShade, CARD_K } from "./cardshade";

export const SU = 0.00216; // metres per design unit
const PAPER = 7, EDGE = 1.6;

const tint = (cv: HTMLCanvasElement, col: string) => {
  const c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height;
  const g = c.getContext("2d")!; g.drawImage(cv, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  return c;
};
const paperEdge = (cv: HTMLCanvasElement, k: number) => {
  const g = cv.getContext("2d")!, white = tint(cv, "#fffaf0"), grey = tint(cv, "#8e8272");
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-over";
  const ring = (src: HTMLCanvasElement, r: number) => { for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; g.drawImage(src, Math.cos(a) * r * k, Math.sin(a) * r * k); } };
  ring(white, PAPER * 0.5); ring(white, PAPER); ring(grey, PAPER + EDGE);
  g.restore();
};

/** a drawing on a transparent canvas: w x h design units, k px per unit, (ox, oy) = design origin inside the canvas */
export class Art {
  cv = document.createElement("canvas"); tex: THREE.CanvasTexture; mat: THREE.MeshLambertMaterial; key = "";
  constructor(public w: number, public h: number, public k: number, public ox = 0, public oy = 0) {
    this.cv.width = Math.round(w * k); this.cv.height = Math.round(h * k);
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide }));
  }
  draw(key: string, fn: (p: Pen) => void, paper = true) {
    if (key === this.key) return;
    this.key = key;
    const g = this.cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.cv.width, this.cv.height);
    g.setTransform(this.k, 0, 0, this.k, this.ox * this.k, this.oy * this.k);
    fn(new Pen(g));
    if (paper) paperEdge(this.cv, this.k);
    this.tex.needsUpdate = true;
  }
}

/** plane whose local origin is the design point (cx, sole) */
export const cardGeo = (w: number, h: number, cx: number, sole: number) => {
  const g = new THREE.PlaneGeometry(w * SU, h * SU);
  g.translate((w / 2 - cx) * SU, (sole - h / 2) * SU, 0);
  return g;
};

export const cardMesh = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true; m.renderOrder = 1;
  m.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
  return m;
};

/** turn a card to the camera (yaw only); flip mirrors it */
export const stand = (m: THREE.Object3D, x: number, y: number, z: number, cam: THREE.Camera, s = 1, flip = false, roll = 0) => {
  m.position.set(x, y, z);
  m.rotation.set(0, Math.atan2(cam.position.x - x, cam.position.z - z), roll, "YXZ");
  m.scale.set(flip ? -s : s, s, s);
};

const TOP = 160, PW = 760;
const PGEO = cardGeo(PW, 1000 + TOP, PW / 2, 975 + TOP);
export class Person {
  art = new Art(PW, 1000 + TOP, 1.35, (PW - 600) / 2, TOP); mesh: THREE.Mesh;
  constructor(parent: THREE.Object3D, public o: Outfit) { this.mesh = cardMesh(PGEO, this.art.mat); parent.add(this.mesh); }
  front(f: FrontOpts, extra?: (p: Pen) => void) { this.art.draw("f" + this.o.hat + JSON.stringify(f), (p) => { bodyFront(p, this.o, f); p.rot = null; extra?.(p); }); return this; }
  side(s: SideOpts) { this.art.draw("s" + this.o.hat + JSON.stringify(s), (p) => { bodySide(p, this.o, s); p.rot = null; }); return this; }
  at(x: number, y: number, z: number, cam: THREE.Camera, s = 1, flip = false, roll = 0) { this.mesh.visible = true; stand(this.mesh, x, y, z, cam, s, flip, roll); return this; }
}
