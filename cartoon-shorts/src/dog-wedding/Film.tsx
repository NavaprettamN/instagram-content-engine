// "The Prince Who Threw a Royal Wedding for His Dog": a pop-up book in the style of Indian miniatures, keyed to voice/timing.json.
import * as THREE from "three";
import timing from "../../stories/dog-wedding/voice/timing.json";
import { blink, cues, lin, makeFilm, mix, pop, seg, Shot as S, talk } from "../lib/film";
import { Person } from "../lib/cards";
import { Emu } from "../lib/emu";
import { bodyFront, Expr, INK, Outfit, Pen } from "../lib/toon";
import { box, cyl, Fx, rnd } from "../emu-war/world";
import { Book, card, engine, lion, noStamp, palanquin, Paper, plane, Scene } from "./book";
import { Dog, DogOpts, dogSit, Pack } from "./dogs";

type Shot = S<Book> & { set: Scene };
const at = cues(timing as never), BROWN = "#c99067", GOLD = "#f0bd3a";
const court = (jacket: string, cap: string, x: Partial<Outfit> = {}): Outfit => ({ jacket, skirt: jacket, skirtTrim: GOLD, pants: "#f6efe0", boots: "#7a3a2a", hat: "turban", cap, skin: BROWN, buttons: GOLD, hbelt: "#a8742c", moustache: "#2a1c20", ...x });
const NAWAB = court("#f4ead2", "#c8342f", { plume: "#fff6e0", pearls: true, build: "stout" });
const SERV = [court("#2f6f8a", "#e39a2c", { hbelt: "#c8342f" }), court("#3f8a5a", "#c8342f"), court("#a83a52", "#ffd23f", { build: "tall" }), court("#6a4a9a", "#f3902c")];
const BAND = [0, 1, 2, 3].map((i) => court("#c8342f", "#27477c", { hbelt: "#ffffff", build: i === 1 ? "stout" : i === 2 ? "tall" : "adult" }));
const VICEROY: Outfit = { jacket: "#4a5068", pants: "#6a7088", boots: INK, hat: "tophat", build: "tall", tie: "#8c2a35", buttons: "#d9dde0", moustache: undefined };
const WIFE: Outfit = { jacket: "#d9588a", skirt: "#a82a5a", skirtTrim: GOLD, pants: "#a82a5a", boots: "#7a3a2a", hat: "hijab", cap: "#f3902c", skin: BROWN }, CHILD = court("#ffd23f", "#2f8a6a", { build: "kid", moustache: undefined });
const BRIDE: DogOpts = { fur: "#f1d9a8", veil: "#c8242f", tikka: true, necklace: true, bracelets: true }, GROOM: DogOpts = { fur: "#dd9a3e", turban: "#c8342f", necklace: true, bracelets: true, coat: "#f4ead2", trim: "#e39a2c" };

/** marigold petals falling over the scene */
class Petals {
  m: THREE.Mesh[]; constructor(g: THREE.Group, n = 60, public w = 5.4) { const geo = new THREE.CircleGeometry(0.055, 8), mt = ["#f3902c", "#ffd23f", "#e8697a"].map((c) => new THREE.MeshStandardMaterial({ color: c, side: THREE.DoubleSide })); this.m = Array.from({ length: n }, (_, i) => { const x = new THREE.Mesh(geo, mt[i % 3]); x.castShadow = true; g.add(x); return x; }); }
  at(f: number, top = 6) { this.m.forEach((x, i) => { const v = 0.028 + 0.02 * rnd(i), y = top * rnd(i, 1) - ((f * v) % top); x.position.set((rnd(i, 2) - 0.5) * this.w + 0.2 * Math.sin(f * 0.06 + i), y < 0 ? y + top : y, -1.4 + 4 * rnd(i, 3)); x.rotation.set(f * 0.08 + i, f * 0.05 + i, 0); }); }
}
const stars = (fx: Fx, f: number, cam: THREE.Camera, x: number, y: number, z: number, r: number, n = 6, s = 0.24) => { for (let i = 0; i < n; i++) { const a = (f / 24 + i / n) % 1, q = i * 2.1; fx.put("star", x + r * Math.cos(q), y + r * 0.9 * Math.sin(q), z, s * Math.sin(a * Math.PI), cam, 1, i); } };
const drum = (p: Pen) => { p.ell(300, 700, 118, 104, "#e8c45a", 12); p.ell(300, 700, 90, 78, "#fff6e0", 9); for (let i = 0; i < 8; i++) p.stroke([[300 + 92 * Math.cos(i * 0.785), 700 + 80 * Math.sin(i * 0.785)], [300 + 116 * Math.cos(i * 0.785 + 0.3), 700 + 102 * Math.sin(i * 0.785 + 0.3)]], 7, "#c8342f"); };
const horn = (p: Pen) => { p.line([[300, 440], [300, 640]], GOLD, 22); p.poly([[284, 620], [316, 620], [376, 740], [224, 740]], GOLD, 11); p.ell(300, 740, 76, 22, "#a8742c", 10); for (const y of [500, 550, 600]) p.ell(326, y, 11, 11, "#fff6e0", 6); };
const tray = (p: Pen) => { p.ell(300, 590, 150, 26, "#d3d9e0", 11); for (const x of [225, 290, 355]) { p.line([[x - 22, 566], [x + 22, 552]], "#fff6e0", 18); for (const s of [-1, 1]) p.dot(x + s * 25, 559 - s * 7, 13, "#fff6e0"); } };

const F = {
  bride: at("hook", "the"), dog: at("hook", "dog"), vic: at("viceroy", "viceroy"), power: at("viceroy", "the", 1), said: at("viceroy", "the", 2), no: at("viceroy", "no"),
  golden: at("groom", "golden"), brace: at("groom", "gold"), station: at("groom", "at"), waiting: at("groom", "waiting"), two: at("groom", "two"), carried: at("bride", "carried"),
  story: at("life", "the"), room: at("life", "room"), servant: at("life", "servant"), and: at("life", "and"), phone: at("life", "telephone"),
  fled: at("plane", "he"), they: at("plane", "they"), ran: at("plane", "ran"), child: at("plane", "child"), so: at("plane", "so"), dogs: at("plane", "dogs"),
  lions: at("lions", "lions"), still: at("lions", "they"), ask: at("ask"), better: at("ask", "better"),
};
const SHOTS: Shot[] = [
  { // 1a cold open: the book is open on the wedding
    a: 0, set: "palace",
    cam: (_f, t) => ({ pos: [mix(-0.25, 0.1, t), mix(2.9, 2.5, t), mix(9.6, 8.5, t)], look: [0, mix(2.3, 2.0, t), -0.6], fov: 44, focus: [0, 1.2, 0.8], blur: 4 }),
    build: (g, _w, fx) => { const n = new Person(g, NAWAB), b = new Dog(g, BRIDE), r = new Dog(g, GROOM), q = SERV.map((o) => new Person(g, o)), pt = new Petals(g);
      return (f, _t, cam) => { pt.at(f + 200); n.front({ mode: "stand", expr: "joy", handR: [490, 250 + 26 * Math.sin(f * 0.35)], handL: [110, 250 - 26 * Math.sin(f * 0.35)], headTilt: 4 * Math.sin(f * 0.2), seed: 5 }).at(0, 0.05 * Math.abs(Math.sin(f * 0.35)), 0.2, cam, 1.32);
        b.front({ mood: "happy", tongue: true, wag: Math.sin(f * 0.8), tilt: 3 * Math.sin(f * 0.16), blink: blink(f) }).at(-0.95, 0, 1.1, cam, 0.8); r.front({ mood: "happy", wag: Math.sin(f * 0.8 + 1), tilt: -3 * Math.sin(f * 0.16), blink: blink(f, 1) }).at(0.95, 0, 1.1, cam, 0.8);
        q.forEach((p, i) => p.front({ mode: "stand", expr: "delighted", arm: "up", armK: 0.6 + 0.4 * Math.sin(f * 0.3 + i), seed: 7 + i }).at([-1.75, 1.75, -2.5, 2.5][i], 0, [-0.5, -0.5, 0.1, 0.1][i], cam, 1.05)); stars(fx, f, cam, 0, 3.3, 0, 1.7, 5, 0.3); }; },
  },
  { // 1b the bride
    a: F.bride - 2, set: "palace",
    cam: (_f, t) => ({ pos: [mix(0.4, 0, t), 1.55, mix(5.6, 4.5, t)], look: [0, 1.2, 0], fov: 40, focus: [0, 1.2, 0.4], blur: 10 }),
    build: (g, _w, fx) => { const b = new Dog(g, BRIDE), pt = new Petals(g, 40, 4); return (f, _t, cam) => { pt.at(f, 5); const k = pop(f, F.dog - 3, 8); b.front({ mood: f < F.dog ? "calm" : "happy", tongue: f >= F.dog, look: f < F.dog ? Math.sin(f * 0.12) : 0, wag: Math.sin(f * 0.9), tilt: 9 * k, blink: blink(f, 2) }).at(0, 0.06 * Math.max(0, Math.sin(k * 3)), 0.3, cam, 1.02); stars(fx, f, cam, 0, 1.5, 0.1, 1.05); }; },
  },
  { // 2a the invitation flies off to the Viceroy
    a: at("viceroy") - 2, set: "delhi",
    cam: (_f, t) => ({ pos: [mix(-0.5, 0.2, t), 2.3, mix(10.4, 9.2, t)], look: [0, 2.0, -0.6], fov: 42, focus: [0, 1.5, 0.6], blur: 5 }),
    build: (g, w) => { const n = new Person(g, NAWAB), v = new Person(g, VICEROY), c = new Paper(g, 460, 320, card, 1.2), a0 = at("viceroy") - 2;
      return (f, _t, cam) => { g.scale.y = Math.max(0.01, pop(f - a0, 3, 10)); const u = seg(f, F.vic - 16, F.vic + 4), got = u >= 1; n.front({ mode: "stand", expr: "delighted", arm: "reach", armK: 1, facing: 1, look: 1, talk: talk(f), seed: 5 }).at(-1.1, 0, 0.6, cam, 1.22);
        v.front({ mode: "stand", expr: got ? "puzzled" : "stern", handL: [mix(200, 150, u), mix(640, 520, u)], look: -1, headTilt: got ? -7 : 0, blink: blink(f), seed: 6 }).at(1.15, 0, 0.2, cam, 1.2); c.at(mix(-0.35, 0.82, u), mix(1.25, 1.35, u) + 0.8 * Math.sin(u * Math.PI), 0.95, 0.75, 0.2 * Math.sin(u * 6.283)); void w; }; },
  },
  { // 2b the most powerful man in India
    a: F.power - 2, set: "delhi",
    cam: (_f, t) => ({ pos: [0, mix(0.7, 0.9, t), mix(6.0, 5.2, t)], look: [0, mix(1.9, 2.15, t), -0.4], fov: 46, focus: [0, 1.8, 0.2], blur: 6 }),
    build: (g, _w, fx) => { const v = new Person(g, VICEROY), q = [0, 1].map((i) => new Person(g, SERV[i])); g.add(box(1.5, 0.5, 1.1, "#e6c7a0", 0, 0.25, 0.1), box(1.7, 0.12, 1.3, "#a8483c", 0, 0.52, 0.1)); return (f, _t, cam) => { v.front({ mode: "stand", expr: "stern", arm: "hips", armK: 1, headTilt: 2 * Math.sin(f * 0.1), blink: blink(f, 1), seed: 6 }).at(0, 0.58, 0.15, cam, 1.3); q.forEach((p, i) => p.front({ mode: "stand", expr: "awe", look: i ? -1 : 1, crouch: 0.5, handR: [350, 560], handL: [250, 560], seed: 8 + i }).at(i ? 1.35 : -1.35, 0, 0.5, cam, 0.95)); stars(fx, f, cam, 0, 2.4, -0.3, 1.5, 5, 0.26); }; },
  },
  { // 2c no
    a: F.said - 2, set: "delhi",
    cam: (f, t) => ({ pos: [0, 1.75, mix(6.9, 6.2, t)], look: [0, 1.6, 0], fov: 42, focus: [0, 1.6, 0.4], blur: 9, roll: f > F.no ? 0.02 * Math.sin((f - F.no) * 1.4) * Math.exp(-(f - F.no) / 6) : 0 }),
    build: (g) => { const v = new Person(g, VICEROY), c = new Paper(g, 460, 320, card, 1.4), s = new Paper(g, 360, 210, noStamp, 1.4), d = new Dog(g, BRIDE); return (f, _t, cam) => { const k = pop(f, F.no - 2, 6), sh = f < F.no + 14 ? 10 * Math.sin((f - F.said) * 0.55) : 0;
      v.front({ mode: "stand", expr: "unimpressed", handR: [390, 560], handL: [210, 560], headTilt: sh * 0.5, look: Math.sign(sh), seed: 6 }).at(0.25, 0, -0.2, cam, 1.25); c.at(0.25, 1.32, 0.35, 1.0, 0.04); s.at(0.25, 1.34, 0.42, k ? mix(2.4, 1.0, k) : 0.01, 0.16);
      d.front({ mood: f > F.no ? "sad" : "calm", look: 1, tilt: f > F.no ? 8 : 0, blink: blink(f, 2) }).at(-0.72, 0, 0.9, cam, 0.62); }; },
  },
  { // 3a the groom
    a: at("groom") - 2, set: "station",
    cam: (_f, t) => ({ pos: [mix(-0.5, 0.15, t), mix(1.3, 1.6, t), mix(5.9, 4.7, t)], look: [0, 1.2, 0], fov: 42, focus: [0, 1.2, 0.4], blur: 8 }),
    build: (g, _w, fx) => { const r = new Dog(g, GROOM), a0 = at("groom") - 2; g.add(box(1.7, 0.1, 1.3, "#c8342f", 0, 0.05, 0.3), box(1.5, 0.06, 1.1, GOLD, 0, 0.12, 0.3)); return (f, _t, cam) => { g.scale.y = Math.max(0.01, pop(f - a0, 3, 10)); const k = pop(f, F.brace - 3, 9); r.front({ mood: "smug", tilt: -7 * k + 3 * Math.sin(f * 0.12), look: Math.sin(f * 0.1), wag: Math.sin(f * 0.6), blink: blink(f, 1) }).at(0, 0.14, 0.4, cam, 0.98); if (k > 0) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const a = ((f - F.brace) / 16 + i / 3) % 1; fx.put("star", s * 0.17 + s * 0.3 * a, 0.42 + 0.35 * rnd(i), 0.75, 0.34 * Math.sin(a * Math.PI), cam, 1, i); } }; },
  },
  { // 3b the band at the station
    a: F.station - 2, set: "station",
    cam: (_f, t) => ({ pos: [mix(0.8, 0, t), 3.9, mix(10.2, 9.4, t)], look: [0, 1.75, -0.6], fov: 43, focus: [0, 1.3, 0.8], blur: 4 }),
    build: (g, _w, fx) => { const b = BAND.map((o) => new Person(g, o)); const tr = new Paper(g, 1700, 900, engine, 1); return (f, _t, cam) => { const u = 1 - (1 - lin(f, F.station - 2, F.waiting)) ** 2; tr.at(mix(6.5, 0.15, u), 1.5, -1.2, 1.12); for (let i = 0; i < 5; i++) { const a = (f / 40 + i / 5) % 1; fx.put("smoke", mix(6.5, 0.15, u) - 0.98 + 0.7 * a, 2.6 + 1.6 * a, -1.2, 0.5 + 0.9 * a, cam, 0.6 * (1 - a), i); }
      b.forEach((p, i) => { const d = i % 2 === 0, h = Math.sin(f * 0.55 + i); p.front({ mode: "march", phase: ((f + i * 4) / 18) % 1, expr: d ? "joy" : "determined", handR: d ? [390, 640 + 40 * h] : [330, 520], handL: d ? [210, 640 - 40 * h] : [270, 560], seed: 4 + i }, d ? drum : horn).at([-1.35, -0.45, 0.45, 1.35][i], 0.07 * Math.abs(Math.sin(f * 0.35 + i)), i % 2 ? 1.5 : 1.9, cam, 0.86); if (!d) fx.put(i > 1 ? "note" : "note2", [0, -0.45, 0, 1.35][i] + 0.25 * Math.sin(f * 0.15), 2.0 + ((f * 0.03 + i * 0.4) % 1) * 0.8, 1.6, 0.4, cam, 1 - ((f * 0.03 + i * 0.4) % 1)); }); }; },
  },
  { // 3c two hundred and fifty dogs
    a: F.two - 2, set: "station",
    cam: (_f, t) => ({ pos: [mix(0.6, -0.2, t), mix(1.7, 4.6, seg(t, 0.05, 0.9)), mix(6.6, 10.4, seg(t, 0.05, 0.9))], look: [0, mix(0.9, 1.0, t), mix(1.0, 0.2, t)], fov: 45, focus: [0, 0.6, 1.4], blur: 2 }),
    build: (g) => { const k = new Pack(g, 250), pt = new Petals(g, 60); return (f, _t, cam) => { pt.at(f + 90); k.each(f, cam, (i) => { const r = Math.floor(i / 21), c = i % 21, z = 3.25 - r * 0.4; return { x: (c - 10) * 0.318 + (r % 2) * 0.15, z, y: r > 8 ? 0.16 * (r - 8) : 0, s: 0.3 + 0.03 * rnd(i) }; }); }; },
  },
  { // 4 the bride, carried in on silver
    a: at("bride") - 2, set: "court",
    cam: (_f, t) => ({ pos: [mix(-0.3, 0.3, t), 2.5, 10.4], look: [0, 2.0, -0.4], fov: 42, focus: [0, 1.3, 0.8], blur: 5 }),
    build: (g, _w, fx) => { const q = SERV.map((o) => new Person(g, o)), pal = new Paper(g, 900, 1100, undefined, 1.2), pt = new Petals(g, 50), a0 = at("bride") - 2; return (f, t, cam) => { pt.at(f + 60); g.scale.y = Math.max(0.01, pop(f - a0, 2, 8)); const x = mix(-0.9, 0.2, t), y = 0.06 * Math.abs(Math.sin(f * 0.35)), b = Math.floor(f / 5) % 2;
      pal.art.draw("p" + b, (p) => { p.g.translate(0, 190); palanquin((r) => dogSit(r, { ...BRIDE, mood: "happy", tongue: true, wag: b, tilt: b * 3 }))(p); }); pal.at(x, 1.35 + y, 0.5, 1.12, 0.012 * Math.sin(f * 0.35));
      q.forEach((p, i) => p.side({ mode: "march", phase: ((f + i * 5) / 22) % 1, expr: i % 2 ? "determined" : "content", reach: 0.8, seed: 4 + i }).at(x + [-1.2, 1.2, -1.45, 0.95][i], y, [0.85, 0.85, 0.1, 0.1][i], cam, 1.0)); stars(fx, f, cam, x, 2.0, 0.8, 1.2, 6, 0.3); }; },
  },
  { // 5a hundreds of dogs, each with a room
    a: at("life") - 2, set: "rooms",
    cam: (_f, t) => ({ pos: [mix(0.8, -0.3, t), mix(1.6, 4.3, t), mix(6.0, 8.8, t)], look: [mix(0.6, 0, t), mix(1.7, 3.2, t), -2], fov: 44, focus: [0, 2, -2], blur: 2 }),
    build: (g) => { const n = new Person(g, NAWAB), a0 = at("life") - 2, k = new Pack(g, 9); return (f, _t, cam) => { g.scale.y = Math.max(0.01, pop(f - a0, 3, 10)); k.each(f, cam, (i) => ({ x: [-2.3, -1.65, -1.0, 1.2, 1.8, 2.4, -2.0, 2.1, 1.5][i], z: [0.4, 0.9, 0.5, 0.8, 0.3, 0.9, 1.5, 1.6, 1.5][i], s: 0.42 })); n.front({ mode: "stand", expr: "smug_content", arm: "shrug", armK: 1, headTilt: 4 * Math.sin(f * 0.12), seed: 5 }).at(0.1, 0, 0.5, cam, 1.2); }; },
  },
  { // 5b its own servant
    a: F.servant - 8, set: "rooms",
    cam: (_f, t) => ({ pos: [mix(0.3, 0, t), 1.7, mix(6.4, 5.9, t)], look: [0, 1.35, 0], fov: 42, focus: [0, 1.2, 0.5], blur: 8 }),
    build: (g) => { const s = new Person(g, SERV[0]), d = new Dog(g, { fur: "#8a5a3a", coat: "#e39a2c", trim: "#a82a4a" }); g.add(box(1.5, 0.34, 1.0, "#c8342f", 0.75, 0.17, 0.4), box(1.6, 0.07, 1.1, GOLD, 0.75, 0.36, 0.4)); return (f, _t, cam) => { s.front({ mode: "stand", expr: "fake_smile", handR: [430, 580], handL: [170, 580], look: 1, lean: 5 + 2 * Math.sin(f * 0.2), seed: 4 }, tray).at(-0.8, 0, 0.5, cam, 1.15); d.front({ mood: "smug", look: -1, wag: Math.sin(f * 0.5), blink: blink(f) }).at(0.75, 0.4, 0.45, cam, 0.78); }; },
  },
  { // 5c and a telephone
    a: F.and - 2, set: "rooms",
    cam: (_f, t) => ({ pos: [mix(0.3, 0.05, t), 1.45, mix(5.0, 4.3, t)], look: [0.1, 1.15, 0], fov: 40, focus: [0, 1.2, 0.4], blur: 10 }),
    build: (g, _w, fx) => { const d = new Dog(g, { fur: "#e0a552", coat: "#27477c" }); g.add(cyl(0.3, 0.34, 0.62, "#a8742c", 0.98, 0.31, 0.3), box(0.42, 0.16, 0.3, "#2b2a33", 0.98, 0.7, 0.3), cyl(0.11, 0.11, 0.05, GOLD, 0.98, 0.8, 0.3)); return (f, _t, cam) => { const k = f >= F.phone - 4; d.front({ mood: k ? "shock" : "calm", phone: true, tilt: 8 + 3 * Math.sin(f * 0.3), look: k ? 0 : 1, tongue: false, wag: Math.sin(f * 0.4) }).at(-0.1, 0, 0.4, cam, 0.98); if (k) fx.put("quest", -0.95, 2.05, 0.4, 0.55 * pop(f, F.phone - 4, 8), cam, 1, 0.2); }; },
  },
  { // 6a 1947: he fled by plane
    a: at("plane") - 2, set: "airfield",
    cam: (_f, t) => ({ pos: [mix(0.8, -0.2, t), mix(2.0, 2.4, t), mix(10.4, 9.6, t)], look: [0, 1.9, -0.8], fov: 44, focus: [0, 1.4, 0], blur: 4 }),
    build: (g, _w, fx) => { const pl = new Paper(g, 1800, 780, plane, 1), n = new Person(g, NAWAB), ds = [0, 1, 2, 3].map((i) => new Dog(g, [GROOM, { fur: "#f1e2c8", coat: "#2f6f8a" }, { fur: "#8a5a3a", coat: "#e39a2c" }, { fur: "#4a3f48", coat: "#d9588a" }][i])), a0 = at("plane") - 2, sp = [0, 1].map(() => box(0.05, 1.0, 0.04, "#5a5f6a")); g.add(...sp);
      return (f, _t, cam) => { g.scale.y = Math.max(0.01, pop(f - a0, 3, 10)); pl.at(0, 1.85 + 0.015 * Math.sin(f * 1.7), -0.9, 1.12); sp.forEach((o, i) => { o.position.set((1300 - 900) * 0.00216 * 1.12 + 0.07, 1.85 - (560 - 390) * 0.00216 * 1.12, -0.8 + i * 0.01); o.rotation.z = f * 0.9 + i * 1.57; });
        const x = mix(-1.0, 0.45, lin(f, a0, F.they)); n.side({ mode: "march", phase: (f / 12) % 1, stride: 1.2, expr: "alarmed", reach: 0.6, seed: 5 }).at(x + 0.9, 0.1 * Math.abs(Math.sin(f * 0.5)), 1.0, cam, 1.0); ds.forEach((d, i) => d.walk(f + i * 5, { tongue: i % 2 === 0 }, 11).at(x - 0.05 - i * 0.8, 0.06 * Math.abs(Math.sin(f * 0.6 + i)), 1.2 + 0.2 * (i % 2), cam, 0.44)); fx.trail(f, x - 0.4, 1.2, 1, cam, 0.5, 5); }; },
  },
  { // 6b one wife ran back for her child
    a: F.they - 2, set: "airfield",
    cam: (_f, t) => ({ pos: [mix(0.3, -0.3, t), 1.8, 8.6], look: [mix(0.1, -0.15, t), 1.55, 0], fov: 42, focus: [0, 1.2, 0.8], blur: 6 }),
    build: (g, _w, fx) => { const w = new Person(g, WIFE), c = new Person(g, CHILD); return (f, _t, cam) => { const u = seg(f, F.ran - 6, F.child - 6), run = u > 0 && u < 1; if (run) w.side({ mode: "march", phase: (f / 11) % 1, stride: 1.2, expr: "alarmed", reach: 0.7, seed: 6 }).at(mix(1.1, -0.45, u), 0.1 * Math.abs(Math.sin(f * 0.55)), 0.8, cam, 1.15, true); else w.front({ mode: "stand", expr: u ? "delighted" : "shock", arm: u ? "reach" : "up", armK: 1, facing: u ? -1 : 0, look: -1, seed: 6 }).at(u ? -0.45 : 1.1, 0, 0.8, cam, 1.15);
      c.front({ mode: "stand", expr: u >= 1 ? "joy" : "cry", handR: [500, 300 + 30 * Math.sin(f * 0.5)], handL: [100, 300 - 30 * Math.sin(f * 0.5)], seed: 9 }).at(-1.45, 0.06 * Math.abs(Math.sin(f * 0.4)), 0.9, cam, 1.0); if (run) fx.trail(f, mix(1.1, -0.45, u) + 0.4, 0.9, -1, cam, 0.5, 5); }; },
  },
  { // 6c so he gave her seat to two dogs
    a: F.so - 2, set: "airfield",
    cam: (_f, t) => ({ pos: [mix(-0.3, 0.1, t), 1.9, mix(8.6, 7.6, t)], look: [0, 1.75, 0], fov: 42, focus: [0, 1.6, 0.4], blur: 6 }),
    build: (g, _w, fx) => { const wall = box(5.6, 5.2, 0.12, "#cfd6dc", 0, 2.6, -0.7), stripe = box(5.62, 0.24, 0.14, "#2f8a6a", 0, 1.75, -0.69), n = new Person(g, NAWAB), d = [new Dog(g, GROOM), new Dog(g, BRIDE)], WY = 3.0; g.add(wall, stripe);
      const pane = (face: Expr | null) => (p: Pen) => { p.ell(200, 200, 186, 186, "#8a939c", 12); const c = Array.from({ length: 40 }, (_, i) => [200 + 152 * Math.cos(i * 0.157), 200 + 152 * Math.sin(i * 0.157)] as [number, number]); p.poly(c, "#8fc3d9", 10); if (face) p.clip(c, () => { p.g.save(); p.g.translate(-10, 30); p.g.scale(0.7, 0.7); bodyFront(p, WIFE, { mode: "stand", expr: face, flush: 0.6, seed: 6 }); p.rot = null; p.g.restore(); }); p.poly(c, null, 10); };
      [-1.15, 1.25].forEach((x) => new Paper(g, 400, 400, pane(null)).at(x, WY, -0.58, 1.1)); const win = [new Paper(g, 400, 400, pane(null)), new Paper(g, 400, 400, pane("rage"))];
      g.add(box(1.6, 0.5, 0.8, "#8c2a35", 0.62, 0.42, 0.1), box(1.6, 1.5, 0.22, "#a83a45", 0.62, 1.1, -0.3), box(0.95, 0.5, 0.8, "#8c2a35", -0.9, 0.42, 0.1), box(0.95, 1.5, 0.22, "#a83a45", -0.9, 1.1, -0.3));
      return (f, _t, cam) => { n.front({ mode: "sit", expr: f < F.dogs ? "unbothered" : "smug", look: 1, blink: blink(f), seed: 5 }).at(-0.9, 0.12, 0.45, cam, 1.05); d.forEach((x, i) => { const k = pop(f, F.dogs - 14 + i * 6, 8); x.front({ mood: "happy", tongue: true, wag: Math.sin(f * 0.8 + i), tilt: (i ? 5 : -5) * k, blink: blink(f, i) }).at(0.24 + i * 0.76, 0.66 + 0.8 * Math.max(0, 1 - k), 0.35, cam, 0.56 * Math.max(0.01, Math.min(1.1, k))); });
        const u = pop(f, F.dogs + 1, 8), sh = u > 0 ? 0.03 * Math.sin(f * 1.6) : 0; win[0].at(0.05, WY, -0.58, u > 0 ? 0.01 : 1.1); win[1].at(0.05 + sh, WY, -0.57, u > 0 ? 1.1 + 0.25 * u : 0.01); if (u > 0) fx.put("bang", 0.75, 3.7, -0.3, 0.5 * u, cam, 1, -0.2); }; },
  },
  { // 7a the last wild lions in Asia
    a: at("lions") - 2, set: "forest",
    cam: (_f, t) => ({ pos: [mix(-0.6, 0.1, t), mix(1.7, 2.1, t), mix(10.0, 9.2, t)], look: [0, 1.7, -0.5], fov: 42, focus: [0, 1.3, 0.3], blur: 5 }),
    build: (g) => { const n = new Person(g, NAWAB), l = [0, 1, 2].map(() => new Paper(g, 900, 1010, undefined, 0.95)), a0 = at("lions") - 2; return (f, _t, cam) => { g.scale.y = Math.max(0.01, pop(f - a0, 3, 10)); n.front({ mode: "stand", expr: "determined", handR: [560, 470], handL: [40, 470], blink: blink(f), seed: 5 }).at(-0.2, 0, 1.0, cam, 1.12);
      l.forEach((q, i) => { const k = pop(f, F.lions - 12 + i * 4, 9), b = blink(f, i), w = Math.round(3 * Math.sin(f * 0.12 + i)) / 3, s = [1.05, 0.95, 0.55][i] * k; q.art.draw("l" + b + w, (p) => lion(p, { blink: b, wag: w, cub: i === 2 })); q.at([1.25, -1.6, 0.85][i], (505 - 40) * 0.00216 * s, [-0.2, -0.5, 1.3][i], s); }); }; },
  },
  { // 7b still there today: a lion yawns
    a: F.still - 2, set: "forest",
    cam: (_f, t) => ({ pos: [mix(0.4, 0, t), 1.5, mix(6.0, 5.2, t)], look: [0, 1.3, 0], fov: 42, focus: [0, 1.3, 0.3], blur: 8 }),
    build: (g) => { const l = new Paper(g, 900, 1010, undefined, 1.3), c = [0, 1].map(() => new Paper(g, 900, 1010, undefined, 0.8)); return (f) => { const o = Math.round(10 * seg(f, F.still + 12, F.still + 22) * (1 - seg(f, F.still + 34, F.still + 42))) / 10, w = Math.round(3 * Math.sin(f * 0.14)) / 3; l.art.draw("L" + o + w, (p) => lion(p, { open: o, blink: o > 0.3, wag: w })); l.at(0.1, 1.27, 0, 1.26); c.forEach((q, i) => { const b = blink(f, i + 1); q.art.draw("c" + b + w, (p) => lion(p, { cub: true, blink: b, wag: w })); q.at(i ? 1.15 : -1.05, 0.52 + 0.05 * Math.abs(Math.sin(f * 0.2 + i)), 0.8, 0.52); }); }; },
  },
  { // 8 the ask: the dog has a throne, the emu has a box
    a: F.ask - 2, set: "palace",
    cam: (_f, t) => ({ pos: [mix(-0.3, 0.05, t), 1.9, mix(8.4, 7.4, t)], look: [0, 1.6, 0], fov: 43, focus: [0, 1.3, 0.5], blur: 6 }),
    build: (g, _w, fx) => { const d = new Dog(g, { ...BRIDE, veil: undefined, tikka: false, turban: "#c8342f" }), e = new Emu(g, 1.1), s = new Person(g, SERV[2]), a0 = F.ask - 2, bx = "#c79a62"; g.add(box(1.5, 0.55, 1.1, "#a83a45", 0.85, 0.28, -0.1), box(1.7, 0.1, 1.2, GOLD, 0.85, 0.58, -0.1), box(1.5, 2.3, 0.18, "#a83a45", 0.85, 1.6, -0.65), box(1.66, 0.14, 0.24, GOLD, 0.85, 2.75, -0.65)); for (const x of [0.02, 1.68]) g.add(cyl(0.07, 0.07, 2.8, GOLD, x, 1.4, -0.6, 10)); g.add(box(1.15, 0.5, 0.06, bx, -0.95, 0.25, 1.05), box(1.15, 0.5, 0.06, bx, -0.95, 0.25, 0.25), box(0.06, 0.5, 0.8, bx, -1.52, 0.25, 0.65), box(0.06, 0.5, 0.8, bx, -0.38, 0.25, 0.65));
      return (f, _t, cam) => { g.scale.y = Math.max(0.01, pop(f - a0, 3, 10)); const k = pop(f, F.better - 2, 8); d.front({ mood: k > 0 ? "smug" : "happy", tongue: k <= 0, look: -1, wag: Math.sin(f * 0.6), blink: blink(f) }).at(0.85, 0.63, 0.1, cam, 0.74); e.front({ mood: k > 0 ? "angry" : "smug", sway: k > 0 ? 0.8 : 0.5 * Math.sin(f * 0.1), blink: blink(f, 1) }).at(-0.85, -0.25, 0.65, cam, 0.92); s.front({ mode: "stand", expr: "fake_smile", handR: [430, 580], handL: [170, 580], look: 1, seed: 6 }, tray).at(-0.1, 0, -0.9, cam, 1.05); if (k > 0) fx.put("bang", -0.4, 2.2, 0.8, 0.45 * k, cam, 1, -0.2); }; },
  },
];
export const DogWedding = makeFilm<Book>(SHOTS, timing as never, (s) => new Book(s, SHOTS), "#2a1a26", 0.775, ["He gave", "his dog a", "royal wedding"]);
export const KEYS = F;
