// "What Saved Gandhi From a Bomb in 1934?": a green car, a hall, a blast at an empty car, and a closed railway gate. Keyed to voice/timing.json.
import * as THREE from "three";
import timing from "../../stories/gandhi-crossing/voice/timing.json";
import { blink, Cam, cues, lin, makeFilm, mix, pop, seg, Shot } from "../lib/film";
import { Person, SU } from "../lib/cards";
import { Emu } from "../lib/emu";
import { FrontOpts, INK, Outfit, Pen } from "../lib/toon";
import { Prop, Troop } from "../war-of-the-bucket/war";
import { board, lens } from "../great-hedge/set";
import { bang, bike, bomb, Car, cart, carCard, clock, equals, Gate, gHands, goat, GSKIN, honk, horn, medal, note, notebook, notHere, Petals, phoneClock, pocketWatch, poster, Pune, Rays, RAIL, shawl, SITE, Smoke, thought, thread, Train, Veil, wristwatch } from "./set";

const at = cues(timing as never), P = Math.PI, PL = SITE.plat, CZ = -3.0;
type V3 = [number, number, number];
const C = (pos: V3, look: V3, o: Partial<Cam> = {}): Cam => ({ pos, look, fov: 43, focus: look, blur: 4, light: 0.4, ...o });
const hand = (x: number, y: number, s: number, hx: number, hy: number): [number, number] => [x + (hx - 300) * SU * s, y + (975 - hy) * SU * s];
/** barrier height 1 (raised) to 0 (down): falls over 9 frames to land on frame a, then bounces */
const bar = (f: number, a: number) => (f < a - 9 ? 1 : f < a ? 1 - seg(f, a - 9, a) : 0.1 * Math.abs(Math.sin((f - a) * 0.6)) * Math.exp(-(f - a) / 7));

// ---- the cast. Gandhi: bald, round wire glasses, white moustache, white shawl (drawn by shawl()) and dhoti, brown skin
const SK = ["#c99067", "#b8794f", "#d3a077", "#a86f48", "#c0875c"], HAIR = ["#2a1c20", "#3a2a22", "#1f1a1c", "#4a3a30"], GS = 3;
const GANDHI: Outfit = { jacket: GSKIN, pants: "#f7f2e4", boots: "#8a5a3a", skin: GSKIN, moustache: "#f3efe6", glasses: true, jarik: "#f7f2e4", jarikPlain: true, buttons: GSKIN, gloves: GSKIN };
const SHAWL = shawl(GS), SHAWL_SIT = shawl(GS, { sit: true }), SHAWL_NAMASTE = shawl(GS, { namaste: true }), GH = gHands(GS);
const KASTURBA: Outfit = { jacket: "#f4efe3", pants: "#f4efe3", boots: "#8a5a3a", dress: "#f6f1e6", hat: "hair", hair: "#d4cfc6", hairdo: "bun", skin: "#b57c55" };
const DRIVER: Outfit = { jacket: "#6a7a52", pants: "#3b3f52", boots: INK, hat: "cap", cap: "#4a5a3a", skin: SK[1], moustache: "#2a1c20" };
const FRIEND: Outfit = { jacket: "#8a6a4a", pants: "#d9a070", boots: "#6a4a32", hat: "hair", hair: "#2a1c20", skin: SK[0], moustache: "#2a1c20", jarik: "#f4ecd8", jarikPlain: true };
const MODERN: Outfit = { jacket: "#2f7f9a", pants: "#3b4f7a", boots: "#f4f1ea", hat: "hair", hair: "#3a2a22", skin: "#d9a67a" };
const FRIEND2: Outfit = { jacket: "#c0533e", pants: "#2e3a5a", boots: "#f4f1ea", hat: "hair", hair: "#2a1c20", skin: SK[0] };
const man = (jacket: string, i: number): Outfit => ({ jacket, pants: "#d9a070", boots: "#8a5a3a", hat: "hair", hair: HAIR[i % 4], skin: SK[i % 5], jarik: "#f4ecd8", jarikPlain: true, moustache: i % 2 ? "#2a1c20" : undefined });
const woman = (dress: string, i: number): Outfit => ({ jacket: dress, pants: dress, boots: "#8a5a3a", dress, hat: "hair", hair: "#2a1c20", hairdo: "bun", skin: SK[(i + 2) % 5] });
const CROWD = [man("#efe3c8", 0), woman("#d9608a", 1), man("#f2c6b0", 2), woman("#3f8fb0", 3)];
const BAND = [0, 1, 2, 3].map((i): Outfit => ({ jacket: i % 2 ? "#27477c" : "#8c2f3a", pants: "#efe6d2", boots: INK, hat: "cap", cap: i % 2 ? "#27477c" : "#8c2f3a", buttons: "#e8c45a", skin: SK[i], moustache: i % 2 ? "#2a1c20" : undefined }));
const cheer = (k: number, j: number): FrontOpts => ({ mode: "stand", expr: j % 2 ? "joy" : "delighted", arm: "up", armK: 0.4 + 0.6 * Math.abs(Math.sin(k * P)), seed: j + 2 });
const stepFwd = (k: number, j: number): FrontOpts => ({ mode: "march", phase: k, expr: "content", lean: 7, seed: j + 2 });
const lookUp = (k: number, j: number): FrontOpts => ({ mode: "stand", expr: j % 2 ? "joy" : "delighted", arm: "up", armK: 0.35 + 0.65 * Math.abs(Math.sin(k * P)), headTilt: -7, seed: j + 2 });
const shocked = (k: number, j: number): FrontOpts => ({ mode: "stand", expr: "shock", handR: [362, 340], handL: [238, 340], lean: -4 + 3 * Math.sin(k * 2 * P), seed: j + 2 });
/** a seated Person in car seat i */
const seat = (c: Car, i: number, who: Person, f: FrontOpts, cam: THREE.Camera, extra?: (p: Pen) => void, s = 1.1) => { const v = c.seat(i); who.front(f, extra).at(v.x, v.y, v.z, cam, s); };

const F = { saved: at("hook", "saved"), guess: at("hook", "guess"), off: at("way", "off"), speech: at("way", "speech"), time: at("way", "time"), pulls: at("car", "pulls"), it: at("car", "it"), his: at("car", "his"), crowd: at("car", "crowd"),
  blast: at("blast", "blast"), people: at("blast", "people"), bombLine: at("bomb"), wasnt: at("bomb", "wasnt"), clue: at("clue", "clue"), five: at("clue", "five"), you: at("clue", "you"), same: at("clue", "same"),
  closed: at("answer", "closed"), railway: at("answer", "railway"), gclosed: at("gate", "closed"), forgive: at("forgive"), but: at("forgive", "but"), tell: at("forgive", "tell"), forgiven: at("forgive", "forgiven"), late: at("ask", "late") };
const x4b = (f: number) => mix(0.5, 5.6, lin(f, F.off - 2, F.time - 2));
const X11 = (ff: number) => 15.2 + 0.5 * 3.5 * (Math.max(0, ff - F.forgiven) / 30) ** 2;

/** the closing joke: the emu stands up in an open car behind a closed gate, holding up a wristwatch; a friend on the phone. Seen from the front (12a) and from behind (12b) */
const waiting = (g: THREE.Group) => {
  const gate = new Gate(g).open(0), c = new Car(g, { screen: false }).at(0.35, 0, CZ, -P / 2), e = new Emu(g, 1.2), w = new Prop(g, 500, 500, wristwatch), fr = new Person(g, FRIEND2), bg = new Prop(g, 500, 300, honk);
  return (f: number, cam: THREE.Camera, late = -1) => {
    gate.glow(Math.sin(f * 0.5) > 0 ? 1 : 0.1); c.bob(f); const v = c.seat(2), shake = late >= 0 ? 0.05 * Math.sin(late * 1.6) : 0;
    e.front({ mood: late >= 0 ? "shock" : "calm", hat: "#4a5a3a", blink: blink(f, 1), sway: 0.3 * Math.sin(f * 0.1) }).at(v.x, v.y, v.z, cam, 1.3);
    w.at(v.x - 0.65, v.y + 2.02 + 0.05 * Math.sin(f * 0.12) + (late >= 0 ? 0.1 : 0), v.z + 0.4, cam, 1.1, shake);
    fr.front({ mode: "stand", expr: "annoyed", prop: "phone", blink: blink(f, 2), seed: 9 }).at(-1.0, 0, CZ + 1.7, cam, 0.92);
    bg.at(v.x + 0.75, 3.95, v.z + 0.5, cam, late >= 0 ? 1.15 * pop(f, F.late - 2, 8) : 0.01, 0.1);
  };
};

const SHOTS: Shot<Pune>[] = [
  { // 1 hook: a bomb flies at the green car; a red-white pole stands at the right edge
    a: 0, set: "hall",
    cam: (_f, t) => C([mix(0.1, 0.5, t), 2.7, mix(9.0, 8.5, t)], [0.6, 0.55, -2.5], { fov: 44, blur: 3 }),
    build: (g, _w, fx) => { const car = new Car(g).at(0.7, 0, 0, -1.0), pole = new Gate(g, { rails: false }).at(4.9, 0, -4.8).open(1), b = new Prop(g, 600, 600, bomb), end = F.saved - 2;
      return (f, _t, cam) => { const u = Math.min(1, f / end), x = mix(-0.6, 1.1, u), y = mix(3.75, 1.5, u * u) + 0.3 * Math.sin(u * P), r = 0.35 * Math.sin(f * 0.18), s = 0.55; car.bob(f); pole.glow(0.6 + 0.4 * Math.sin(f * 0.3));
        b.at(x, y, 1.6, cam, s, r); const dx = 38 * SU * s, dy = 222 * SU * s;
        fx.put("star", x + dx * Math.cos(r) - dy * Math.sin(r), y + dx * Math.sin(r) + dy * Math.cos(r), 1.75, 0.2 + 0.07 * Math.sin(f * 1.3), cam, 1, f * 0.4);
        for (let i = 0; i < 3; i++) fx.put("dust", x - 0.35 - 0.3 * i, y + 0.12 + 0.05 * i, 1.5, 0.26, cam, 0.5 - 0.15 * i); }; },
  },
  { // 2 "saved": Gandhi waist-up, calm, a gentle smile with open eyes, a big question mark beside his head
    a: F.saved - 2, set: "road",
    cam: (_f, t) => C([mix(0.0, 0.03, t), 1.41, mix(3.15, 2.95, t)], [0, 1.405, 0], { fov: 38, blur: 2 }),
    build: (g, _w, fx) => { const m = new Person(g, GANDHI), a0 = F.saved - 2;
      return (f, _t, cam) => { m.front({ mode: "stand", expr: "smile", blink: blink(f), seed: GS }, SHAWL).at(0, 0, 0, cam, 1.0);
        fx.put("quest", 0.3, 2.1 + 0.02 * Math.sin(f * 0.12), 0.3, 0.5 * pop(f, a0 + 3, 10), cam, 1, 0.1 * Math.sin(f * 0.1)); }; },
  },
  { // 3 "guess": the emu detective, big, looks straight at the viewer with the magnifying glass at his eye
    a: F.guess - 2, set: "board",
    cam: (_f, t) => C([0, 2.3, mix(6.4, 5.8, t)], [0, 2.2, 0], { fov: 40, light: 1.0 }),
    build: (g, _w, fx) => { const e = new Emu(g, 1.2), l = new Prop(g, 600, 600, lens), a0 = F.guess - 2;
      return (f, _t, cam) => { e.front({ mood: "calm", hat: "#8a6a48", sway: 0.3 * Math.sin(f * 0.1), blink: blink(f, 2) }).at(0, 0, 0, cam, Math.max(0.01, 1.43 * pop(f, a0, 9)));
        l.at(-0.58, 2.78 + 0.03 * Math.sin(f * 0.2), 0.6, cam, Math.max(0.01, 0.85 * pop(f, a0 + 5, 9)), 0.2 + 0.04 * Math.sin(f * 0.2)); fx.put("quest", 0.78, 3.7, 0.3, 0.8 * pop(f, a0 + 10, 9), cam, 1, 0.15); }; },
  },
  { // 4a "It's 1934": the road, bunting, and the car drives in from the left
    a: at("way") - 2, set: "road",
    cam: (_f, t) => C([mix(0, 0.4, t), 2.0, 11.6], [0.3, 1.35, 0]),
    build: (g, _w, fx) => { const c = new Car(g), m = new Person(g, GANDHI), k = new Person(g, KASTURBA), d = new Person(g, DRIVER), a0 = at("way") - 2, e = F.off - 2; new Gate(g, { rails: false }).at(5.9, 0, -7.5).open(1);
      return (f, _t, cam) => { const u = lin(f, a0, e), x = mix(-6.4, 0.5, 1 - (1 - u) ** 2); c.at(x, 0, 0).spin(x).bob(f, u < 1 ? 1 : 0.4);
        seat(c, 2, d, { mode: "sit", expr: "unbothered", seed: 4 }, cam); seat(c, 1, k, { mode: "sit", expr: "content", seed: 5 }, cam); seat(c, 0, m, { mode: "sit", expr: "smile", blink: blink(f), seed: GS }, cam, SHAWL_SIT);
        if (u < 1) fx.trail(f, x - 2.0, 0.9, 1, cam, 0.5, 4); }; },
  },
  { // 4b "sets off for a speech": the camera follows the car; the sign SPEECH TODAY above their heads
    a: F.off - 2, set: "road",
    cam: (f) => { const x = x4b(f); return C([x + 0.9, 1.75, 7.2], [x - 0.6, 1.4, 0]); },
    build: (g, _w, fx) => { const c = new Car(g), m = new Person(g, GANDHI), k = new Person(g, KASTURBA), d = new Person(g, DRIVER), sg = new Prop(g, 600, 600, board(["SPEECH", "TODAY"], "#f3dfae")); new Gate(g, { rails: false }).at(10.7, 0, -7).open(1);
      return (f, _t, cam) => { const x = x4b(f); c.at(x, 0, 0).spin(x).bob(f);
        seat(c, 2, d, { mode: "sit", expr: "unbothered", seed: 4 }, cam); seat(c, 1, k, { mode: "sit", expr: "content", seed: 5 }, cam); seat(c, 0, m, { mode: "sit", expr: "smile", blink: blink(f), seed: GS }, cam, SHAWL_SIT);
        sg.at(x - 0.6, 2.7, 0.2, cam, Math.max(0.01, 1.1 * pop(f, F.speech - 4, 9))); fx.trail(f, x - 2.0, 0.9, 1, cam, 0.5, 4); }; },
  },
  { // 4c "on time": a pocket watch and the 1934 board
    a: F.time - 2, set: "road",
    cam: () => C([0, 1.9, 8.0], [0, 1.9, 0], { fov: 42 }),
    build: (g, _w, fx) => { const w = new Prop(g, 600, 600, pocketWatch), b = new Prop(g, 600, 600, board(["1934"], "#ffd23f")), a0 = F.time - 2;
      return (f, _t, cam) => { w.at(0, 1.55, 0.6, cam, Math.max(0.01, 1.35 * pop(f, a0, 8)), 0.1 * Math.sin(f * 0.25)); b.at(0, 3.55, 0.2, cam, Math.max(0.01, 1.15 * pop(f, a0 + 5, 8)));
        for (let i = 0; i < 4; i++) fx.put("star", 1.1 * Math.cos(i * 1.6 + 0.5), 1.9 + 1.1 * Math.sin(i * 1.6 + 0.5), 1.2, 0.28 * Math.abs(Math.sin(f * 0.2 + i)), cam, 1, i); }; },
  },
  { // 5a "At the hall, a car pulls up": a crowd and a brass band; the look-alike car rolls up, seats hidden by the hood
    a: at("car") - 2, set: "hall",
    cam: (_f, t) => C([mix(-0.1, 0.3, t), 1.35, 10.4], [0.2, 1.55, -3], { blur: 5 }),
    build: (g, _w, fx) => { const c = new Car(g), T = new Troop(g, 30, CROWD, cheer, 20, 0.4), band = BAND.map((o) => new Person(g, o)), horns = band.map(() => new Prop(g, 500, 300, horn)), a0 = at("car") - 2, e = F.it - 2;
      return (f, _t, cam) => { const u = lin(f, a0, e), x = mix(-6.5, 0.3, 1 - (1 - u) ** 2); c.at(x, 0, 0).spin(x).bob(f, u < 1 ? 1 : 0.4);
        T.each(f, cam, (i) => ({ x: ((i % 10) - 4.5) * 0.62 + (Math.floor(i / 10) % 2) * 0.3, z: -4.3 - Math.floor(i / 10), s: 0.95 }));
        band.forEach((m, i) => { const X = (i - 1.5) * 0.9, h = hand(X, 0, 0.95, 340, 360); m.front({ mode: "stand", expr: "determined", handR: [340, 360], handL: [300, 390], seed: 6 + i }).at(X, 0, -2.6, cam, 0.95); horns[i].at(h[0] + 0.3, h[1], -2.45, cam, 0.7, 0.1 * Math.sin(f * 0.5 + i)); });
        for (let i = 0; i < 4; i++) { const a = (f / 30 + i / 4) % 1; fx.put(i % 2 ? "note" : "note2", -1.2 + i * 0.8, 2.4 + 0.9 * a, -2.4, 0.4, cam, Math.sin(a * P), 0); } }; },
  },
  { // 5b "It looks like his": two cards, twice the size, stacked with the equals sign between them
    a: F.it - 2, set: "hall",
    cam: () => C([0, 1.9, 8.0], [0, 1.9, 0], { fov: 40, blur: 7 }),
    build: (g) => { const fr = [new Prop(g, 600, 520, carCard("THIS CAR")), new Prop(g, 600, 520, carCard("HIS CAR"))], eq = new Prop(g, 300, 240, equals), cs = [new Car(g), new Car(g)], a0 = F.it - 2, Yc = [3.75, 1.77], S = 1.26;
      return (f, _t, cam) => { const ks = [pop(f, a0 + 1, 9), pop(f, F.his - 4, 9)];
        fr.forEach((o, i) => { const k = Math.max(0.01, ks[i]); o.at(0, Yc[i], 0, cam, S * k); cs[i].at(0, Yc[i] - 0.204 * k, 0.3, -0.6 + 0.08 * Math.sin(f * 0.05), 0.2 * S * k); });
        eq.at(0, 2.76, 0.3, cam, Math.max(0.01, 0.9 * pop(f, F.his + 4, 8))); }; },
  },
  { // 5c "The crowd steps forward": the crowd is far back and leans toward the empty car
    a: F.crowd - 2, set: "hall",
    cam: (_f, t) => C([mix(0.1, 0.5, t), 2.4, 11.8], [0.3, 1.4, -3], { blur: 4 }),
    build: (g) => { const c = new Car(g).at(1.3, 0, 0, -0.2), T = new Troop(g, 36, CROWD, stepFwd, 18, 0.4), a0 = F.crowd - 2;
      return (f, _t, cam) => { c.bob(f, 0.5); T.each(f, cam, (i) => ({ x: ((i % 12) - 5.5) * 0.52 + (Math.floor(i / 12) % 2) * 0.26, z: -6.3 + Math.floor(i / 12) * 1.1 + 0.9 * seg(f, a0 + 6, a0 + 52), s: 0.9 })); }; },
  },
  { // 6a "a blast": a big paper bang at the empty car; cream smoke grows until it fills the frame, then the shot fades into 6b
    a: F.blast - 2, set: "hall",
    cam: (f) => C([0.9 + 0.08 * Math.sin(f * 2.1), 1.6, 6.8], [0.9, 1.1, 0], { fov: 44, blur: 2 }),
    build: (g, _w, fx) => { const c = new Car(g).at(0.9, 0, 0, -0.3), B = new Prop(g, 700, 700, bang), sm = new Smoke(g, 14), vl = new Veil(g), a0 = F.blast - 2;
      return (f, _t, cam) => { sm.begin(); c.scorch(lin(f, a0 + 2, a0 + 8)); B.at(0.9, 1.35, 1.8, cam, Math.max(0.01, 2.6 * pop(f, a0, 7) * (1 - 0.6 * lin(f, a0 + 10, a0 + 20))), 0.1 * Math.sin(f));
        fx.put("flash", 0.9, 1.2, 2.2, 9 * lin(f, a0, a0 + 5), cam, 1 - lin(f, a0 + 7, a0 + 20));
        for (let i = 0; i < 14; i++) { const a = lin(f, a0 + 2 + i * 0.5, a0 + 19), t = i * 2.4; sm.put(i, 0.9 + Math.cos(t) * 1.5 * a, 1.0 + Math.sin(t) * 1.2 * a + 0.4 * a, 2.4 + 0.1 * i, 1.4 + 4.2 * a, 0.95 * Math.min(1, a * 3)); }
        vl.set(cam, lin(f, a0 + 12, a0 + 20)); }; },
  },
  { // 6b "thought it was fireworks": inside the hall people look up happily; a thought bubble of fireworks; the cream smoke clears from the lens
    a: F.people - 2, set: "inside",
    cam: (_f, t) => C([0, 1.75, mix(7.6, 7.0, t)], [0, 2.0, 0], { fov: 44, blur: 4 }),
    build: (g, _w, fx) => { const T = new Troop(g, 24, CROWD, lookUp, 22, 0.4), tb = new Prop(g, 700, 620, thought), vl = new Veil(g), a0 = F.people - 2;
      return (f, _t, cam) => { T.each(f, cam, (i) => ({ x: ((i % 8) - 3.5) * 0.5 + (Math.floor(i / 8) % 2) * 0.25, z: 0.8 - Math.floor(i / 8) * 1.3, s: 1.0 }));
        tb.at(0.1, 3.9, -0.5, cam, 1.2 + 0.03 * Math.sin(f * 0.2), 0.02 * Math.sin(f * 0.15));
        for (let i = 0; i < 7; i++) fx.put("star", -1.4 + 0.5 * i, 3.4 + 1.1 * Math.abs(Math.sin(i * 2.7)), 0.4, 0.3 * (0.5 + 0.5 * Math.sin(f * 0.3 + i * 1.7)), cam, 1, f * 0.05 + i);
        vl.set(cam, 1 - lin(f, a0, a0 + 14)); }; },
  },
  { // 7a "It was a bomb. People were hurt": the smoke clears from the empty car; the crowd stands far back, shocked
    a: F.bombLine - 2, set: "hall",
    cam: (_f, t) => C([mix(-0.8, -0.4, t), 1.7, 7.6], [0.6, 1.2, -2.0], { blur: 3 }),
    build: (g) => { new Car(g).at(0.7, 0, 0, -0.35).scorch(1); const T = new Troop(g, 22, CROWD, shocked, 16, 0.4), sm = new Smoke(g, 12), a0 = F.bombLine - 2;
      return (f, _t, cam) => { const clear = lin(f, a0, a0 + 60); sm.begin(); T.each(f, cam, (i) => ({ x: ((i % 11) - 5) * 0.58 + Math.floor(i / 11) * 0.29, z: -6.4 + Math.floor(i / 11) * 0.9, s: 0.85 }), 0.02);
        for (let i = 0; i < 7; i++) { const a = (f / 26 + i / 7) % 1; sm.put(i, 2.0 + 0.25 * Math.sin(i * 2.1), 1.3 + 1.9 * a, 0.7 + 0.2 * Math.cos(i), 1.1 + 1.3 * a, 0.55 * (1 - a) * (1 - 0.55 * clear)); }
        for (let i = 0; i < 5; i++) sm.put(7 + i, 0.9 + 1.1 * Math.cos(i * 1.7), 1.2 + 0.9 * Math.sin(i * 2.3), 1.2 + 0.2 * i, 3.2, 0.6 * (1 - lin(f, a0 + i * 2, a0 + 28))); }; },
  },
  { // 7b "Gandhi wasn't in that car": the camera moves into the car to an empty seat; the sign NOT HERE (arrow down at the seat) for the last 25 frames
    a: F.wasnt - 2, set: "hall",
    cam: (_f, t) => { const u = seg(t, 0, 0.7); return C([mix(2.4, -1.6, u), mix(1.9, 1.65, u), mix(5.8, 0.9, u)], [mix(-0.4, -0.1, u), mix(1.05, 1.25, u), mix(0, -0.36, u)]); },
    build: (g) => { const c = new Car(g).scorch(0.8), s = new Prop(g, 600, 600, notHere), a0 = F.wasnt - 2, end = at("clue") - 2;
      return (f, _t, cam) => { c.bob(f, 0.3); s.at(-0.12, 1.55, -0.36, cam, Math.max(0.01, 0.45 * pop(f, end - 25, 9)), 0.03 * Math.sin(f * 0.2)); void a0; }; },
  },
  { // 8a "So where was he?": the warm-lit detective board; the emu and three cards (hall, car, ?)
    a: at("clue") - 2, set: "board",
    cam: (_f, t) => C([0, 3.4, mix(8.3, 7.9, t)], [0, 3.2, -2.5], { fov: 40, light: 1.0 }),
    build: (g) => { const e = new Emu(g, 1.2), l = new Prop(g, 600, 600, lens), cs = (["hall", "car", "q"] as const).map((k) => new Prop(g, 400, 480, note(k))), P3: [number, number][] = [[-0.9, 5.5], [0.95, 5.75], [1.3, 3.3]],
        th = [thread(new THREE.Vector3(-0.9, 6.15, -2.5), new THREE.Vector3(0.95, 6.4, -2.5), "#d8352c", 0.03), thread(new THREE.Vector3(0.95, 6.4, -2.5), new THREE.Vector3(1.3, 3.95, -2.5), "#d8352c", 0.03)], a0 = at("clue") - 2, T = [a0 + 8, a0 + 28, F.clue - 4];
      g.add(...th);
      return (f, _t, cam) => { cs.forEach((o, i) => o.at(P3[i][0], P3[i][1], -2.6, cam, Math.max(0.01, 1.7 * pop(f, T[i], 9)), (i - 1) * 0.04)); th[0].visible = f > T[1] + 6; th[1].visible = f > T[2] + 6;
        e.front({ mood: "calm", hat: "#8a6a48", sway: 0.3 * Math.sin(f * 0.1), blink: blink(f, 2) }).at(-0.85, 0, -1.8, cam, 1.35); l.at(-1.4, 2.75, -1.2, cam, 0.8, 0.2 + 0.04 * Math.sin(f * 0.2)); }; },
  },
  { // 8b "five minutes late": an alarm clock, the five minutes painted red
    a: F.five - 2, set: "board",
    cam: () => C([0, 2.3, 8.6], [0, 2.3, 0], { light: 1.0 }),
    build: (g, _w, fx) => { const k = new Prop(g, 600, 600), a0 = F.five - 2;
      return (f, _t, cam) => { const w = Math.round(seg(f, a0 + 4, a0 + 24) * 20) / 20; k.art.draw("c" + w, clock(w)); k.at(0, 2.3, 0.5, cam, Math.max(0.01, 2.0 * pop(f, a0, 9)), f > a0 + 26 ? 0.05 * Math.sin(f * 1.4) : 0);
        if (f > a0 + 24) for (let i = 0; i < 6; i++) fx.put("star", 1.45 * Math.cos(i * 1.05), 2.3 + 1.5 * Math.sin(i * 1.05), 1.4, 0.3 * Math.abs(Math.sin(f * 0.2 + i)), cam, 1, i); }; },
  },
  { // 8c "And you": the emu leans in close to the lens; a big board sign YOU behind his head
    a: F.you - 2, set: "board",
    cam: (_f, t) => C([0, 2.6, mix(6.2, 5.9, t)], [0, 2.4, 0], { fov: 40, light: 1.0, focus: [0, 2.5, 3.4] }),
    build: (g) => { const e = new Emu(g, 1.2), sg = new Prop(g, 600, 600, board(["YOU"], "#ffd23f")), a0 = F.you - 2;
      return (f, _t, cam) => { sg.at(0, 3.56, 0, cam, Math.max(0.01, 1.35 * pop(f, a0, 9)), -0.03);
        e.front({ mood: "smug", hat: "#8a6a48", sway: 0.2 * Math.sin(f * 0.1), blink: blink(f, 2) }).at(0, 0, mix(2.4, 3.4, pop(f, a0, 10)), cam, 1.3, false, 0.08 * Math.sin(f * 0.08) + 0.1); }; },
  },
  { // 8d "the same reason": a modern person stuck in traffic, looking at the clock on a phone
    a: F.same - 2, set: "road",
    cam: (_f, t) => C([mix(0.2, 0.5, t), 1.95, 10.8], [0, 1.5, -2], { fov: 44 }),
    build: (g) => { const cs = [["#c0453a", -1.75, -3.4], ["#3a68a8", 1.7, -3.0], ["#e0b03a", -0.2, -6.6], ["#7a5aa8", 2.4, -7.6]].map(([c, x, z]) => new Car(g, { color: c as string, roof: true }).at(x as number, 0, z as number, -P / 2)),
        m = new Person(g, MODERN), ph = new Prop(g, 300, 520, phoneClock), hn = [new Prop(g, 500, 300, honk), new Prop(g, 500, 300, honk)], a0 = F.same - 2;
      return (f, _t, cam) => { cs.forEach((c, i) => c.bob(f + i * 5)); const h = hand(-0.15, 0, 1.05, 455, 540);
        m.front({ mode: "stand", expr: "annoyed", handR: [455, 540], headTilt: 6, blink: blink(f, 4), seed: 11 }).at(-0.15, 0, 2.2, cam, 1.05); ph.at(h[0], h[1] + 0.3, 2.5, cam, 0.5, -0.1);
        hn[0].at(-1.75, 3.1, -3.2, cam, Math.max(0.01, 0.5 * pop(f, a0 + 4, 8) * (1 - 0.8 * lin(f, a0 + 16, a0 + 20))), 0.1); hn[1].at(1.7, 3.1, -3.0, cam, Math.max(0.01, 0.5 * pop(f, a0 + 14, 8)), -0.1); }; },
  },
  { // 9a "stuck at a closed railway crossing": close on the faces behind the bar; the barrier drops across the lower third with a bounce and dust; the red lamp blinks
    a: at("answer") - 2, set: "crossing",
    cam: (_f, t) => C([mix(0.25, 0.1, t), 1.75, mix(3.7, 3.3, t)], [0.1, 1.28, -2.4], { fov: 38, blur: 2, focus: [0.1, 1.5, -2.4] }),
    build: (g, _w, fx) => { const gate = new Gate(g), c = new Car(g, { screen: false }).at(0.1, 0, CZ, -P / 2), m = new Person(g, GANDHI), k = new Person(g, KASTURBA), d = new Person(g, DRIVER);
      return (f, _t, cam) => { gate.open(bar(f, F.closed)).glow(Math.sin(f * 0.5) > 0 ? 1 : 0.05); c.bob(f);
        seat(c, 4, k, { mode: "sit", expr: "content", seed: 5 }, cam, undefined, 1.2); seat(c, 2, d, { mode: "sit", expr: "bored", blink: blink(f, 2), seed: 4 }, cam, undefined, 1.2); seat(c, 3, m, { mode: "sit", expr: "smile", blink: blink(f), seed: GS }, cam, SHAWL_SIT, 1.2);
        const hit = f - F.closed; if (hit >= 0 && hit < 12) for (const x of [-0.9, -0.3, 0.4, 1.0]) fx.put("dust", x, 1.0, 0.5, 0.3 * (1 + hit / 6), cam, 0.8 * (1 - hit / 12), 0); }; },
  },
  { // 9b: everyone queues at the closed gate: a chewing goat in front, a bicycle, a bullock cart, and the emu
    a: F.railway - 2, set: "crossing",
    cam: (_f, t) => C([mix(0.3, 0.1, t), 1.5, mix(3.9, 3.5, t)], [0.1, 0.6, -2.0], { fov: 55 }),
    build: (g) => { const gate = new Gate(g).open(0), c = new Car(g).at(0.8, 0, CZ, -P / 2), m = new Person(g, GANDHI), d = new Person(g, DRIVER), ct = new Prop(g, 900, 600, cart), bk = new Prop(g, 600, 600, bike), gt = new Prop(g, 500, 500), e = new Emu(g, 1.1), a0 = F.railway - 2;
      return (f, _t, cam) => { gate.glow(Math.sin(f * 0.5) > 0 ? 1 : 0.1); c.bob(f);
        seat(c, 2, d, { mode: "sit", expr: "bored", seed: 4 }, cam); seat(c, 3, m, { mode: "sit", expr: "smile", blink: blink(f), seed: GS }, cam, SHAWL_SIT);
        ct.at(-0.55, 0.66, -2.2, cam, Math.max(0.01, 1.05 * pop(f, a0 + 2, 9)), 0.01 * Math.sin(f * 0.3)); bk.at(1.0, 0.68, -0.5, cam, Math.max(0.01, 1.25 * pop(f, a0 + 6, 9)));
        const chew = Math.floor(f / 4) % 2 === 0; gt.art.draw("g" + chew, goat(chew)); gt.at(-0.8, 0.4, -0.2, cam, Math.max(0.01, 1.3 * pop(f, a0 + 10, 9)), 0.03 * Math.sin(f * 0.5));
        e.front({ mood: "smug", sway: 0.3 * Math.sin(f * 0.1), blink: blink(f, 1) }).at(0.25, 0, -1.4, cam, Math.max(0.01, 1.0 * pop(f, a0 + 14, 9))); }; },
  },
  { // 10a "A friend who met him that day wrote it down": the friend writes in a notebook at the closed gate
    a: at("gate") - 2, set: "crossing",
    cam: (_f, t) => C([mix(-0.3, 0.1, t), 1.85, mix(7.6, 7.0, t)], [0, 1.5, -1.2], { fov: 42 }),
    build: (g) => { const gate = new Gate(g).open(0), c = new Car(g).at(1.0, 0, CZ, -P / 2), m = new Person(g, GANDHI), d = new Person(g, DRIVER), fr = new Person(g, FRIEND), nb = new Prop(g, 400, 300), a0 = at("gate") - 2;
      return (f, _t, cam) => { const n = Math.round(7 * lin(f, a0 + 8, a0 + 70) * 6) / 6; gate.glow(Math.sin(f * 0.5) > 0 ? 1 : 0.1); c.bob(f);
        seat(c, 2, d, { mode: "sit", expr: "bored", seed: 4 }, cam); seat(c, 3, m, { mode: "sit", expr: "smile", blink: blink(f), seed: GS }, cam, SHAWL_SIT);
        fr.front({ mode: "stand", expr: "content", handL: [262, 470], handR: [346, 440], headTilt: 6, blink: blink(f, 3), seed: 9 }).at(-0.5, 0, 1.2, cam, 1.0);
        nb.art.draw("n" + Math.round(n * 6), notebook(n)); nb.at(-0.5, 1.22, 1.5, cam, 0.62, 0.05); }; },
  },
  { // 10b "The closed gate saved his life": a low heroic angle on the barrier, sun rays, a small medal; the train finally passes behind
    a: F.gclosed - 2, set: "crossing",
    cam: (_f, t) => C([mix(1.3, 1.0, t), mix(0.55, 0.62, t), mix(-7.8, -7.2, t)], [-0.3, 1.35, 0], { fov: 46, blur: 3 }),
    build: (g) => { const gate = new Gate(g).open(0), tr = new Train(g, 4).at(0, 2.4), md = new Prop(g, 600, 600, medal), ry = new Rays(g).at(0.5, 2.8, 24), a0 = F.gclosed - 2, e = F.forgive - 2, X = (ff: number) => mix(-16, 34, lin(ff, a0, e));
      return (f, _t, cam) => { gate.glow(Math.sin(f * 0.5) > 0 ? 1 : 0.1); tr.update(f, X); ry.update(f, cam); md.at(-0.9, 0.8, 0.05, cam, Math.max(0.01, 0.55 * pop(f, a0 + 8, 10)), 0.05 * Math.sin(f * 0.15)); }; },
  },
  { // 11a "never found": at the station a poster with an empty outline and a question mark; the emu looks for the bomber
    a: F.forgive - 2, set: "station",
    cam: (_f, t) => C([mix(-0.3, 0.3, t), 2.5, 8.2], [0, 2.4, 1.0]),
    build: (g) => { const tr = new Train(g, 4).at(14, 0), po = new Prop(g, 600, 800, poster), e = new Emu(g, 1.1), l = new Prop(g, 600, 600, lens), a0 = F.forgive - 2;
      return (f, _t, cam) => { tr.update(f, () => 14, false); const k = Math.max(0.01, pop(f, a0, 9)); po.at(0, PL + 1.12 * k, 3.6, cam, 1.3 * k);
        e.front({ mood: "calm", blink: blink(f, 1), sway: 0.3 * Math.sin(f * 0.1) }).at(1.2, PL, 4.0, cam, 0.72); l.at(0.6, PL + 1.0, 4.4, cam, 0.45, 0.25 + 0.05 * Math.sin(f * 0.2)); }; },
  },
  { // 11b "Tell him I have forgiven him": close on Gandhi at the train door, palms joined; on "forgiven" the train starts and marigold petals fall either side of him
    a: F.but - 2, set: "station",
    cam: (f) => { const gx = X11(f) - 15.2; return C([0.9 * gx, 2.34, 2.45], [gx, 2.3, 0.7], { fov: 43, blur: 3, focus: [gx, 2.5, 0.72] }); },
    build: (g) => { const tr = new Train(g, 4).at(15.2, 0), m = new Person(g, GANDHI), pt = new Petals(g, 220);
      return (f, _t, cam) => { tr.update(f, X11, false); const gx = X11(f) - 15.2;
        m.front({ mode: "stand", expr: "smile", handR: GH.R, handL: GH.L, blink: blink(f), seed: GS }, SHAWL_NAMASTE).at(gx, RAIL + 0.92, 0.72, cam, 0.88);
        pt.update(f, F.forgiven - 6, gx, cam, 4.2, PL + 0.05, 0, [0.9, 2.0], (dx, y) => Math.max(lin(y, 2.18, 1.98), lin(Math.abs(dx), 0.3, 0.4))); }; },
  },
  { // 12a "Send this to the friend who is always five minutes late": the emu stands up in an open car at a closed gate, holding up a wristwatch; a friend on the phone
    a: at("ask") - 2, set: "crossing",
    cam: (_f, t) => C([mix(0.3, 0.1, t), 1.9, mix(5.2, 4.8, t)], [0.0, 2.1, -3], { fov: 46 }),
    build: (g) => { const w = waiting(g); return (f, _t, cam) => w(f, cam); },
  },
  { // 12b "late": a train starts to pass that never ends; HONK
    a: F.late - 2, set: "crossing",
    cam: (_f, t) => C([mix(-0.9, -0.6, t), 1.9, -8.6], [0.1, 2.4, -3], { fov: 46, blur: 3 }),
    build: (g) => { const w = waiting(g), tr = new Train(g, 14).at(0, 2.4), a0 = F.late - 2, X = (ff: number) => -3 + 6 * (Math.max(0, ff - a0) / 30) ** 2 + 3 * (Math.max(0, ff - a0) / 30);
      return (f, _t, cam) => { w(f, cam, f - F.late); tr.update(f, X); }; },
  },
];
export const GandhiCrossing = makeFilm<Pune>(SHOTS, timing as never, (s) => new Pune(s, SHOTS), "#f7bb90", 0.76, ["A bomb meant", "for Gandhi.", "What saved him?"]);
export const KEYS = F;
