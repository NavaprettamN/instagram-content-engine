// "Someone Took Einstein's Brain": 19 shots keyed to voice/timing.json; the brain itself is the main character. No body, no operation.
import * as THREE from "three";
import timing from "../../stories/einstein-brain/voice/timing.json";
import { blink, Cam, cues, drop, lin, makeFilm, mix, pop, seg, Shot, talk } from "../lib/film";
import { Person } from "../lib/cards";
import { Emu } from "../lib/emu";
import { FrontOpts, INK, Outfit } from "../lib/toon";
import { Prop } from "../war-of-the-bucket/war";
import { lens, tagProp, tagY } from "../teddy-bullet/set";
import { bank, Board, stache, brain, car, cooler, crate, cross, hairCloud, jar, Mood, museum } from "./set";

const at = cues(timing as never), P = Math.PI;
const F = { reporter: at("hook", "a"), can: at("hook", "can"), wish: at("who", "his"), cremate: at("who", "cremate"), keeps: at("take", "keeps"), brain: at("take", "brain"), nobody: at("take", "nobody"),
  end: at("son", "in"), but: at("son", "but"), and: at("jars", "and", 1), then: at("jars", "then"), kansas: at("guess", "kansas"), so: at("guess", "so"), museum: at("guess", "in", 2), bank: at("guess", "in", 3),
  cider: at("answer", "cider"), under: at("answer", "under"), cooler: at("answer", "cooler"), trunk: at("trip", "in"), sci: at("last", "scientists"), nob: at("last", "nobody"), ask: at("ask") };
const cam1 = (x: number, y: number, d: number, o: Partial<Cam> = {}): Cam => ({ pos: [x, y + 0.3, d], look: [x, y, 0], fov: 43, focus: [x, y, 0], blur: 4, ...o });
const EINSTEIN: Outfit = { jacket: "#8a7a5a", pants: "#5a5048", boots: INK, hat: "hair", hair: "#f4f1ea", moustache: "#8a8680", tie: "#3a5a8a" };
const DOCTOR: Outfit = { jacket: "#f4f4ee", pants: "#5a6a7a", boots: INK, hat: "hair", hair: "#5a4030", glasses: true, tie: "#2f8a6a", buttons: "#8a9aa8" };
const SON: Outfit = { jacket: "#4a5a8a", pants: "#3a3a48", boots: INK, hat: "hair", hair: "#4a3a30", moustache: "#4a3a30", tie: "#b3202e" };
const REPORTER: Outfit = { jacket: "#c98f52", pants: "#4a4048", boots: INK, hat: "bowler", tie: "#b3202e" };
const FRIEND: Outfit = { jacket: "#3a7a5a", pants: "#4a4a5a", boots: INK, hat: "cap", cap: "#e2a83c" };
class Al { hair: Prop; p: Person; m: Prop; constructor(g: THREE.Object3D) { this.m = new Prop(g, 200, 90, stache, 2); this.hair = new Prop(g, 560, 420, hairCloud, 1); this.p = new Person(g, EINSTEIN); }
  at(o: FrontOpts, x: number, y: number, z: number, cam: THREE.Camera, s: number) { this.p.front(o).at(x, y, z, cam, s); this.hair.at(x, y + 1.6 * s, z - 0.12, cam, 0.92 * s, 0); const t = -((o.headTilt ?? 0) * P) / 180, h = 0.17 * s; this.m.at(x - Math.sin(t) * h, y + 1.21 * s + Math.cos(t) * h, z + 0.03, cam, 0.72 * s, t); } }
class Brain { o: Prop; constructor(g: THREE.Object3D) { this.o = new Prop(g, 600, 560, undefined, 1.1); }
  at(m: Mood, f: number, x: number, y: number, z: number, cam: THREE.Camera, s: number, walk = false, roll = 0) { const k = walk ? (Math.floor(f / 4) % 2 ? 1 : -1) : 0; this.o.art.draw(m + k, brain(m, k)); this.o.at(x, y + 0.52 * s, z, cam, s, roll); } }

const SHOTS: Shot<Board>[] = [
  { // 1 hook: the doctor tiptoes off with the brain under his arm, Einstein watches
    a: 0, cam: (_f, t) => cam1(0, 1.6, mix(5.4, 5.0, t)),
    build: (g, _w, fx) => { const a = new Al(g), d = new Person(g, DOCTOR), b = new Brain(g);
      return (f, t, cam) => { const x = mix(0.15, 0.48, t); a.at({ mode: "stand", expr: "shock", look: 1, handL: [120, 420], handR: [480, 420], headTilt: 4 * Math.sin(f * 0.3) }, -0.55, 0, -0.2, cam, 1.05); d.side({ mode: "march", phase: (f / 16) % 1, expr: "smug" }).at(x, 0.04 * Math.abs(Math.sin(f * 0.4)), 0.2, cam, 1.0); b.at("scared", f, x - 0.05, 0.62 + 0.04 * Math.sin(f * 0.4), 0.45, cam, 0.62, true, 0.12 * Math.sin(f * 0.4)); fx.trail(f, x - 0.4, 0.4, 1, cam, 0.3, 3); }; } },
  { // 2 a reporter found it 23 years later
    a: F.reporter - 2, set: "room", cam: (_f, t) => cam1(0, 1.4, mix(5.4, 5.0, t)),
    build: (g) => { const r = new Person(g, REPORTER), l = new Prop(g, 600, 600, lens, 1), tg = tagProp(g, ["23 YEARS", "LATER"], "#ffd23f");
      return (f, _t, cam) => { tg.at(0, tagY(2, 2.35, 0.8) + drop(f, F.reporter + 14, 3), -0.3, cam, 0.8); r.front({ mode: "stand", expr: "determined", look: Math.sin(f * 0.15) > 0 ? 1 : -1, handR: [470, 470], handL: [140, 540], blink: blink(f) }).at(-0.15, 0, 0, cam, 1.1); l.at(0.45 + 0.08 * Math.sin(f * 0.15), 1.15, 0.4, cam, 0.75, 0.05 * Math.sin(f * 0.2)); }; } },
  { // 3 can you guess where: the emu
    a: F.can - 2, cam: (_f, t) => cam1(0, 1.35, mix(4.8, 4.4, t)),
    build: (g, _w, fx) => { const e = new Emu(g, 1), b = new Brain(g); return (f, _t, cam) => { e.front({ mood: "smug", hat: "#7a6a50", sway: 0.3 * Math.sin(f * 0.15), blink: blink(f, 3) }).at(0.25, 0, 0, cam, 1.1); b.at("cool", f, -0.55, 0.05 * Math.abs(Math.sin(f * 0.3)), 0.6, cam, 0.6); fx.put("quest", -0.55, 1.95, 0.2, pop(f, F.can, 9), cam, 1, 0.1 * Math.sin(f * 0.3)); }; } },
  { // 4 1955: Einstein goes up on a little cloud of chalk, waving
    a: at("who") - 2, cam: (_f, t) => cam1(0, 1.45, mix(5.6, 5.2, t)),
    build: (g, _w, fx) => { const a = new Al(g), tg = tagProp(g, ["1955"], "#fbf1d8"), a0 = at("who") - 2, up = at("who", "dies");
      return (f, _t, cam) => { tg.at(0, tagY(1, 2.65, 0.75) + drop(f, a0 + 6, 3), -0.4, cam, 0.75); const y = 0.25 * seg(f, up, up + 30); a.at({ mode: "stand", expr: "content", blink: f > up ? true : blink(f), handR: [490, 300 + 30 * Math.sin(f * 0.35)], handL: [140, 540] }, 0, y, 0, cam, 1.12); if (f > up) for (let i = 0; i < 6; i++) fx.put("dust", -0.45 + i * 0.18, 0.1 + y * 0.5, 0.3, 0.6, cam, 0.9 * seg(f, up, up + 10), i); for (let i = 0; i < 4; i++) { const v = (f / 30 + i / 4) % 1; fx.put("star", -0.8 + i * 0.52, 1.2 + v, 0.4, 0.25 * Math.sin(v * P) * (f > up ? 1 : 0), cam, 1, i); } }; } },
  { // 5 his wish: CREMATE ME
    a: F.wish - 2, cam: (_f, t) => cam1(0, 1.45, mix(5.4, 5.0, t)),
    build: (g) => { const a = new Al(g), tg = tagProp(g, ["CREMATE", "ME"], "#fff3ee", "#d8342c"); return (f, _t, cam) => { tg.at(0, tagY(2, 2.35, 0.75), -0.4, cam, 0.75 * pop(f, F.cremate - 2, 8)); a.at({ mode: "stand", expr: "neutral", talk: talk(f), handR: [470, 360], handL: [140, 540], blink: blink(f) }, 0, 0, 0, cam, 1.05); }; } },
  { // 6 the doctor keeps something
    a: at("take") - 2, cam: (_f, t) => cam1(0, 1.35, mix(5.3, 4.9, t)),
    build: (g, _w, fx) => { const d = new Person(g, DOCTOR); return (f, _t, cam) => { const h = f >= F.keeps; d.front({ mode: "stand", expr: h ? "sly" : "neutral", look: h ? (Math.floor(f / 9) % 2 ? 1 : -1) : 0, handR: h ? [370, 560] : [450, 540], handL: h ? [230, 560] : [150, 540], blink: blink(f) }).at(0, 0, 0, cam, 1.2); fx.put("quest", 0.6, 2.2, 0.2, 0.8 * pop(f, F.keeps, 9), cam, 1, 0.1 * Math.sin(f * 0.3)); }; } },
  { // 7 his brain
    a: F.brain - 5, cam: (_f, t) => cam1(0, 1.0, mix(4.2, 3.8, t)),
    build: (g, _w, fx) => { const b = new Brain(g); return (f, _t, cam) => { const k = pop(f, F.brain - 5, 9); b.at("happy", f, 0, 0.35 + 0.08 * Math.abs(Math.sin(f * 0.3)), 0, cam, 1.15 * k); for (let i = 0; i < 6; i++) { const a = (f / 24 + i / 6) % 1; fx.put("star", 0.75 * Math.cos(i * 1.05), 1.0 + 0.8 * Math.sin(i * 1.05) + 0.2 * a, 0.3, 0.3 * Math.sin(a * P), cam, 1, i); } }; } },
  { // 8 nobody said he could
    a: F.nobody - 2, cam: (_f, t) => cam1(0, 1.45, mix(5.4, 5.0, t)),
    build: (g) => { const d = new Person(g, DOCTOR), b = new Brain(g), tg = tagProp(g, ["NO", "PERMISSION"], "#fff3ee", "#d8342c"); return (f, _t, cam) => { tg.at(0, tagY(2, 2.3, 0.75) + drop(f, F.nobody + 10, 3), -0.3, cam, 0.75); d.front({ mode: "stand", expr: "nervous" as never, arm: "shrug", armK: seg(f, F.nobody, F.nobody + 8), blink: blink(f) }).at(0.25, 0, 0, cam, 1.05); b.at("sad", f, -0.55, 0, 0.5, cam, 0.65); }; } },
  { // 9 the son finds out
    a: at("son") - 2, cam: (_f, t) => cam1(0, 1.35, mix(5.4, 5.0, t)),
    build: (g, _w, fx) => { const s = new Person(g, SON), d = new Person(g, DOCTOR), b = new Brain(g), a0 = at("son", "out"); return (f, _t, cam) => { const h = f >= a0; s.front({ mode: "stand", expr: h ? "angry" : "puzzled", look: 1, handR: h ? [500, 420] : [440, 540], handL: [150, 540], flush: h ? 0.6 : 0 }).at(-0.55, 0, 0, cam, 1.15); d.front({ mode: "stand", expr: "shock", look: -1, handL: [170, 540], handR: [440, 540], lean: h ? 5 : 0 }).at(0.55, 0, 0, cam, 1.05); b.at("scared", f, 0.05, 0, 0.6, cam, 0.5); if (h) fx.put("bang", -0.1, 2.0, 0.3, 0.6 * pop(f, a0, 8), cam, 1); }; } },
  { // 10 fine, but ONLY FOR SCIENCE
    a: F.end - 2, cam: (_f, t) => cam1(0, 1.45, mix(5.5, 5.1, t)),
    build: (g) => { const s = new Person(g, SON), b = new Brain(g), tg = tagProp(g, ["ONLY FOR", "SCIENCE"], "#cfe0ff"); return (f, _t, cam) => { tg.at(0, tagY(2, 2.4, 0.78) + drop(f, F.but + 8, 3), -0.3, cam, 0.78); s.front({ mode: "stand", expr: f < F.but ? "unbothered" : "determined", talk: talk(f), handR: f < F.but ? [450, 540] : [440, 330], handL: [150, 540], blink: blink(f) }).at(-0.3, 0, 0, cam, 1.1); b.at("happy", f, 0.55, 0.05 * Math.abs(Math.sin(f * 0.3)), 0.4, cam, 0.65); }; } },
  { // 11 240 pieces: many tiny brains pop out of one
    a: at("jars") - 2, cam: (_f, t) => cam1(0, 1.35, mix(4.8, 5.4, t)),
    build: (g) => { const b = Array.from({ length: 16 }, () => new Brain(g)), tg = tagProp(g, ["240 PIECES"], "#ffd23f"), a0 = at("jars", "pieces") - 26; return (f, _t, cam) => { tg.at(0, tagY(1, 2.45, 0.85) + drop(f, a0 + 22, 3), -0.3, cam, 0.85); b.forEach((o, i) => { const u = seg(f, a0 + i, a0 + 14 + i), X = -0.84 + (i % 4) * 0.56, Y = 0.15 + Math.floor(i / 4) * 0.52; o.at(i % 3 ? "happy" : "scared", f + i * 3, X * u, mix(0.7, Y, u) + 0.03 * Math.sin(f * 0.3 + i), 0.3 - i * 0.01, cam, i ? 0.4 * u : mix(1.1, 0.4, u), u >= 1); }); }; } },
  { // 12 in jars
    a: F.and - 2, cam: (_f, t) => cam1(mix(-0.1, 0.1, t), 1.1, mix(4.6, 4.3, t)),
    build: (g) => { const j = Array.from({ length: 6 }, () => new Prop(g, 300, 420, jar(0), 1)); return (f, _t, cam) => j.forEach((o, i) => { const l = Math.round(Math.sin(f * 0.12 + i)); o.art.draw("j" + l, jar(l)); o.at(-0.62 + (i % 3) * 0.62, 0.5 + Math.floor(i / 3) * 0.92 + drop(f, F.and + 6 + i * 3, 2.5), 0.2 - 0.1 * Math.floor(i / 3), cam, 0.95, 0.02 * Math.sin(f * 0.3 + i)); }); } },
  { // 13 he loses his job
    a: F.then - 2, cam: (_f, t) => cam1(0, 1.4, mix(5.4, 5.0, t)),
    build: (g) => { const d = new Person(g, DOCTOR), j = [0, 1].map(() => new Prop(g, 300, 420, jar(0), 1)), tg = tagProp(g, ["FIRED"], "#fff3ee", "#d8342c"); return (f, _t, cam) => { tg.at(0, tagY(1, 2.5, 0.85) + drop(f, F.then + 20, 3), -0.3, cam, 0.85); d.front({ mode: "stand", expr: "tired", handL: [110, 500], handR: [490, 500], headTilt: 6, blink: blink(f) }).at(0, 0, 0, cam, 1.12); j.forEach((o, i) => o.at((i ? 1 : -1) * 0.52, 0.98 + 0.02 * Math.sin(f * 0.2 + i), 0.3, cam, 0.6)); }; } },
  { // 14 Kansas, 1978
    a: at("guess") - 2, set: "desert", cam: (_f, t) => cam1(0, 1.4, mix(5.8, 5.3, t)),
    build: (g, _w, fx) => { const r = new Person(g, REPORTER), l = new Prop(g, 600, 600, lens, 1), tg = tagProp(g, ["KANSAS", "1978"], "#ffd23f"), a0 = at("guess") - 2; return (f, t, cam) => { const x = mix(-0.6, 0.1, t); tg.at(0, tagY(2, 2.45, 0.8) + drop(f, a0 + 10, 3), -0.3, cam, 0.8); r.side({ mode: "march", phase: (f / 16) % 1, expr: "determined" }).at(x, 0, 0, cam, 1.12); l.at(x + 0.5, 1.0 + 0.04 * Math.sin(f * 0.4), 0.3, cam, 0.65); fx.trail(f, x - 0.3, 0.2, 1, cam, 0.35, 3); }; } },
  { // 15 a museum? a bank?
    a: F.so - 2, cam: (_f, t) => cam1(0, 1.35, mix(5.2, 4.8, t)),
    build: (g, _w, fx) => { const m = new Prop(g, 600, 520, museum, 1), k = new Prop(g, 600, 520, bank, 1), x1 = new Prop(g, 600, 600, cross, 1), x2 = new Prop(g, 600, 600, cross, 1), e = new Emu(g, 1); return (f, _t, cam) => { const u = pop(f, F.museum - 2, 9), v = pop(f, F.bank - 2, 9); e.front({ mood: "calm", hat: "#7a6a50", sway: 0.3 * Math.sin(f * 0.12), blink: blink(f) }).at(0, 0, -0.4, cam, 0.95); fx.put("quest", 0, 2.45, 0, 0.8 * pop(f, F.so, 9), cam, 1, 0.1 * Math.sin(f * 0.3)); m.at(-0.5, 1.15, 0.4, cam, 0.68 * u); k.at(0.5, 1.15, 0.4, cam, 0.68 * v); x1.at(-0.5, 1.15, 0.6, cam, 0.6 * pop(f, F.bank - 6, 7)); x2.at(0.5, 1.15, 0.6, cam, 0.6 * pop(f, F.bank + 16, 7)); }; } },
  { // 16 a cider box, under a beer cooler
    a: at("answer") - 2, set: "room", cam: (f) => cam1(0, 0.85, mix(4.6, 5.0, seg(f, F.under - 4, F.cooler))),
    build: (g, _w, fx) => { const c = new Prop(g, 700, 440, crate, 1), k = new Prop(g, 700, 470, cooler, 1), b = new Brain(g); return (f, _t, cam) => { const s = f >= F.cooler - 2 ? Math.exp(-(f - F.cooler + 2) / 6) : 0, up = pop(f, F.cider + 6, 9) * (1 - seg(f, F.cooler - 10, F.cooler - 3)); b.at("cool", f, 0, 0.35 + 0.42 * up, 0.1, cam, 0.8); c.at(0, 0.47 - 0.03 * s, 0.3, cam, 1.0); k.at(0, 1.33 + drop(f, F.cooler - 2, 3), 0.35, cam, f >= F.under - 2 ? 0.95 : 0, 0.05 * s * Math.sin(f)); if (s > 0.05) for (let i = 0; i < 6; i++) fx.put("dust", -0.8 + i * 0.32, 0.12, 0.5, 0.55, cam, s, i); if (f > F.cooler + 8) fx.put("quest", 0.6, 2.2, 0.3, 0.0, cam, 1, 0); }; } },
  { // 17 the road trip
    a: at("trip") - 2, set: "desert", cam: (_f, t) => cam1(0, 1.25, mix(5.4, 5.1, t)),
    build: (g, _w, fx) => { const c = new Prop(g, 960, 480, car(false), 1), c2 = new Prop(g, 960, 480, car(true), 1), b = new Brain(g), tg = tagProp(g, ["ROAD TRIP"], "#ffd23f"); return (f, _t, cam) => { const o = f >= F.trunk - 2, y = 0.52 + 0.025 * Math.abs(Math.sin(f * 0.7)); tg.at(0, tagY(1, 2.1, 0.85) + drop(f, at("trip", "road") + 6, 3), -0.3, cam, 0.85); (o ? c : c2).at(0, y, 0, cam, 0); (o ? c2 : c).at(0.05, y, 0.2, cam, 0.92); b.at("cool", f, -0.62, 0.55 + 0.04 * Math.sin(f * 0.5), 0.1, cam, o ? 0.62 * pop(f, F.trunk - 2, 8) : 0); fx.trail(f, -0.95, 0.3, 1, cam, 0.5, 5); }; } },
  { // 18 did it show why he was a genius
    a: at("last") - 2, cam: (_f, t) => cam1(0, 1.3, mix(5.2, 4.8, t)),
    build: (g, _w, fx) => { const d = new Person(g, { ...DOCTOR, hair: "#c9c4bc", tie: "#8a4a5a" }), b = new Brain(g), l = new Prop(g, 600, 600, lens, 1), tg = tagProp(g, ["NO PROOF"], "#fff3ee", "#d8342c"); return (f, _t, cam) => { const n = f >= F.nob - 2; tg.at(0, tagY(1, 2.45, 0.8) + drop(f, F.nob + 6, 3), -0.3, cam, 0.8); d.front(n ? { mode: "stand", expr: "puzzled", arm: "shrug", armK: seg(f, F.nob - 2, F.nob + 8) } : { mode: "stand", expr: "determined", look: -1, handL: [110, 470], handR: [440, 540], blink: blink(f) }).at(0.45, 0, 0, cam, 1.1); b.at(n ? "happy" : "cool", f, -0.5, n ? 0.08 * Math.abs(Math.sin(f * 0.4)) : 0, 0.4, cam, 0.8); l.at(-0.35, 0.75 + 0.05 * Math.sin(f * 0.25), 0.8, cam, n ? 0 : 0.6, 0.05 * Math.sin(f * 0.2)); if (!n) fx.put("quest", -0.5, 1.75, 0.3, 0.7 * pop(f, at("last", "genius"), 9), cam, 1, 0.1 * Math.sin(f * 0.3)); }; } },
  { // 19 the friend who loses everything: searches while the brain walks off behind him
    a: F.ask - 2, set: "room", cam: (_f, t) => cam1(0, 1.35, mix(5.5, 5.1, t)),
    build: (g, _w, fx) => { const fr = new Person(g, FRIEND), b = new Brain(g), e = new Emu(g, 1); return (f, t, cam) => { e.front({ mood: "smug", hat: "#7a6a50", sway: 0.3 * Math.sin(f * 0.15), blink: blink(f, 1) }).at(0.65, 0, -0.5, cam, 0.95); fr.front({ mode: "stand", expr: "puzzled", look: Math.floor(f / 10) % 2 ? 1 : -1, handR: [395, 300], handL: [205, 300], headTilt: 5 * Math.sin(f * 0.3) }).at(-0.3, 0, 0, cam, 1.12); b.at("cool", f, mix(-1.0, 0.75, t), 0.04 * Math.abs(Math.sin(f * 0.5)), 0.7, cam, 0.55, true); for (let i = 0; i < 2; i++) fx.put("quest", -0.75 + i * 0.85, 2.25 + 0.06 * Math.sin(f * 0.3 + i), 0.1, 0.5, cam, 1, 0.15 * Math.sin(f * 0.2 + i)); }; } },
];
export const EinsteinBrain = makeFilm<Board>(SHOTS, timing as never, (s) => new Board(s, SHOTS), "#24594c", 0.76, ["Someone stole", "Einstein's brain.", "Where was it?"]);
export const KEYS = F;
export { SHOTS };
