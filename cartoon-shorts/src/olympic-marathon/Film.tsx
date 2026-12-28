// "The Olympic Winner Who Was Given Rat Poison": every shot is keyed to the spoken words in voice/timing.json.
import * as THREE from "three";
import timing from "../../stories/olympic-marathon/voice/timing.json";
import { blink, cues, drop, lin, makeFilm, mix, pop, seg, Shot as S, talk } from "../lib/film";
import { Crowd } from "../lib/dance";
import { Person } from "../lib/cards";
import { Emu } from "../lib/emu";
import { Expr, FrontOpts, Outfit, Pen, SideOpts } from "../lib/toon";
import { box, cyl, Fx, grp, rnd } from "../emu-war/world";
import { bottle, brandy, car, dog, egg, Fair, medal, Place, Prop, RIDE, STEP, text } from "./fair";

type Shot = S<Fair> & { set: Place };
const at = cues(timing as never);
const runner = (c: string, x: Partial<Outfit> = {}): Outfit => ({ jacket: c, pants: "#e9dfcc", boots: "#3a2a22", ...x });
const HICKS = runner("#f4efe2", { hat: "hair", hair: "#7a4a2a", moustache: "#7a4a2a" }), LORZ = runner("#4f86c6", { hat: "hair", hair: "#d9a441" });
const MAIL = runner("#e6d6b4", { hat: "straw", cap: "#b08a50", skin: "#e2b184", moustache: "#2a201a", pants: "#6a5a48", belt: "#7a4a2a" }), LEN = runner("#f0c040", { skin: "#8f5f40", hat: "hair", hair: "#2a1f1c", hairTop: 0.3 });
const PACK = [runner("#c8453a"), runner("#5d9a5a", { moustache: "#3a2a20" }), runner("#8a5ac0", { hat: "hair", hair: "#3a2a20" }), runner("#e08a3a"), runner("#3f8a9a", { hat: "hair", hair: "#8a4a2a" })];
const HELP = (c: string): Outfit => ({ jacket: c, pants: "#3b3f52", boots: "#241726", hat: "bowler", tie: "#c0353a", moustache: "#4a3020" }), HELPERS = [HELP("#5a5f7a"), HELP("#7a5a4a")];
const DRIVER: Outfit = { jacket: "#8a7a5a", pants: "#4a4030", boots: "#241726", hat: "cap", cap: "#5a4a3a", glasses: true, moustache: "#5a3a20" };
const LADY: Outfit = { jacket: "#e6a0b4", dress: "#e6a0b4", pants: "#3b3f52", boots: "#5a3b2a", hat: "bonnet", pearls: true };
const FANS: Outfit[] = [HELP("#3f6fb5"), LADY, HELP("#5d7a3a"), { ...LADY, jacket: "#d9a441", dress: "#d9a441" }, HELP("#8c3b4a"), { ...LADY, jacket: "#7bb0c8", dress: "#7bb0c8" }];
const bib = (n: number, y = 0) => (p: Pen) => { p.poly([[243, 492 + y], [357, 492 + y], [357, 588 + y], [243, 588 + y]], "#fffaf0", 7); text(p, String(n), 300, 566 + y, 72); };
const jog = (f: number, i = 0, x: SideOpts = {}): SideOpts => ({ mode: "march", phase: ((f + i * 5) / 17) % 1, stride: 1.25, stomp: 1.5, seed: 3 + i, blink: blink(f, i), ...x });
const come = (f: number, i = 0, x: FrontOpts = {}): FrontOpts => ({ mode: "march", phase: ((f + i * 5) / 18) % 1, lift: 1.3, seed: 3 + i, blink: blink(f, i), ...x });
const bounce = (f: number, i = 0, n = 17) => 0.07 * Math.abs(Math.sin(((f + i * 5) / n) * Math.PI * 2));
const HUG = { handR: [505, 455] as [number, number], handL: [95, 455] as [number, number] };
const haze = (fx: Fx, f: number, cam: THREE.Camera, k: number, x = 0, z = 0.8, n = 14, w = 6) => { for (let i = 0; i < n; i++) { const a = (f / 70 + i / n) % 1; fx.put("dust", x + (rnd(i, 1) - 0.5) * w + 1.4 * a, 0.3 + 1.5 * rnd(i, 2) + 0.5 * a, z + (rnd(i, 3) - 0.5) * 2.4, 1.1 + 1.5 * a, cam, k * 0.75 * Math.sin(Math.PI * a), i + f * 0.004); } };
const fans = (g: THREE.Group, n = 90) => { const c = new Crowd(g, n, FANS, ["joy", "delighted", "laugh", "biggrin"], 0.5), per = Math.ceil(n / (STEP.n - 1)); return (f: number, cam: THREE.Camera, k = 1) => c.each(f, cam, (i) => { const r = Math.floor(i / per); return { x: ((i % per) - (per - 1) / 2) * 1.05 + (r % 2) * 0.5, y: STEP.h * (r + 1) - (1 - k) * 0.1, z: STEP.z - r * STEP.d + 0.1, s: 0.85 }; }); };
/** finish tape across the view: snaps when `cut` passes */
const tape = (g: THREE.Group, z = 0) => { const L = box(1.75, 0.09, 0.03, "#f2f2f2", -0.87, 1.25, z), R = box(1.75, 0.09, 0.03, "#f2f2f2", 0.87, 1.25, z), a = grp(L), b = grp(R); g.add(a, b, cyl(0.06, 0.06, 2.4, "#c0353a", -1.8, 1.2, z), cyl(0.06, 0.06, 2.4, "#c0353a", 1.8, 1.2, z)); return (f: number, cut: number) => { const u = Math.max(0, f - cut) / 30; L.rotation.z = -Math.min(1.35, u * 5); R.rotation.z = Math.min(1.35, u * 5); L.position.set(-1.75 + 0.87 * Math.cos(L.rotation.z), 1.25 + 0.87 * Math.sin(L.rotation.z), z); R.position.set(1.75 - 0.87 * Math.cos(R.rotation.z), 1.25 - 0.87 * Math.sin(R.rotation.z), z); }; };
const confetti = (g: THREE.Group, n = 70) => { const C = ["#e8453a", "#f2c02e", "#4f86c6", "#5d9a5a", "#ffffff"], m = Array.from({ length: n }, (_, i) => { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.06), new THREE.MeshBasicMaterial({ color: C[i % 5], side: THREE.DoubleSide })); g.add(b); return b; }); return (f: number, a: number) => m.forEach((b, i) => { const u = (f - a) / 30 - rnd(i, 4) * 0.6; b.visible = u > 0; b.position.set((rnd(i, 1) - 0.5) * 5, 4.4 - ((u * (0.9 + 0.6 * rnd(i, 2))) % 4.4), (rnd(i, 3) - 0.5) * 3); b.rotation.set(u * 5 + i, u * 4, i); }); };
const spin = (c: THREE.Object3D, f: number, v = 0.16) => (c.userData.wheels as THREE.Object3D[]).forEach((w) => (w.rotation.z = -f * v));
const block = (g: THREE.Group) => g.add(box(1.9, 0.5, 1.2, "#f3ead2", 0, 0.25, 0), box(1.94, 0.09, 1.24, "#c0353a", 0, 0.5, 0));

const F = {
  given: at("hook", "given"), race: at("hook", "during"), first: at("hook", "and"), cross: at("hook", "cross"), cars: at("heat", "cars"), miles: at("heat", "and"), one: at("heat", "one"),
  cramp: at("car", "had"), ride: at("car", "so"), waved: at("car", "waved"), broke: at("car", "then"), out: at("car", "so", 1), jogged: at("car", "jogged"), line: at("car", "first"),
  medal: at("crown", "he"), who: at("crown", "when"), came: at("crown", "came"), joke: at("crown", "said"),
  orchard: at("mailman", "he"), ate: at("mailman", "ate"), nap: at("mailman", "and"), fourth: at("mailman", "still"), chased: at("dogs", "chased"), ninth: at("dogs", "he"),
  his: at("hicks", "his"), poison: at("hicks", "strychnine"), eggs: at("hicks", "egg"), brandy: at("hicks", "brandy"), seeing: at("hicks", "he"), carry: at("hicks", "they"), over: at("hicks", "line"), won: at("hicks", "and", 2), gold: at("hicks", "gold"),
  only: at("end", "only"), man: at("end", "and"), next: at("end", "the", 2), boston: at("end", "won"), foot: at("end", "on"),
};
const lorzX = (f: number) => (f - at("car")) * 0.055, carX = (f: number) => (f - F.ride) * 0.075, mailX = (f: number) => (f - at("mailman")) * 0.05;

const SHOTS: Shot[] = [
  { // 1a cold open: the winner, held up by two helpers, bottle at the ready
    a: 0, set: "road",
    cam: (f, t) => ({ pos: [mix(0.4, 0, t), 1.7, mix(6.9, 6.2, t)], look: [0, 1.78, 0], fov: 42, focus: [0, 1.2, 0.3], blur: 9, roll: 0.02 * Math.sin(f * 0.2) }),
    build: (g, _w, fx) => { const h = new Person(g, HICKS), q = HELPERS.map((o) => new Person(g, o)), b = new Prop(g, 320, 510, bottle);
      return (f, _t, cam) => { const s = Math.sin(f * 0.22); h.front(come(f, 0, { ...HUG, expr: "dazed", headTilt: 11 * s, lean: 5 * s, flush: 0.35 }), bib(20)).at(0.04 * s, 0.05 + bounce(f), 0, cam, 1.0, false, 0.05 * s);
        q.forEach((p, i) => p.front(come(f, i + 1, { expr: i ? "nervous" : "determined", look: i ? -1 : 1, handR: i ? undefined : [440, 420], handL: i ? [160, 330] : undefined, seed: 6 + i })).at(i ? 0.86 : -0.86, bounce(f, i + 1), i ? 0.12 : -0.15, cam, 0.98));
        b.at(0.5, 1.42 + 0.03 * s, 0.35, cam, 0.62, -0.25 + 0.1 * s); haze(fx, f, cam, 0.6, 0, -1.2, 9, 5); }; },
  },
  { // 1b the bottle
    a: F.given - 2, set: "road",
    cam: (_f, t) => ({ pos: [0.1, 1.62, mix(5.0, 4.3, t)], look: [0.1, 1.5, 0], fov: 40, focus: [0.2, 1.45, 0.4], blur: 14 }),
    build: (g, _w, fx) => { const h = new Person(g, HICKS), b = new Prop(g, 320, 510, bottle);
      return (f, _t, cam) => { const k = pop(f, F.given + 1, 10), tip = seg(f, F.race, F.race + 12); h.front({ mode: "stand", expr: tip > 0.4 ? "cringe" : f < F.given + 8 ? "dazed" : "alarmed", look: tip > 0.4 ? 0 : 1, headTilt: 5 * Math.sin(f * 0.15), flush: 0.4 * tip, seed: 3 }, bib(20)).at(-0.3, 0, 0, cam, 1.05);
        b.at(mix(1.8, 0.56 - 0.08 * tip, k), 1.5 + 0.1 * tip, 0.45, cam, 0.95, 0.55 * tip + 0.05 * Math.sin(f * 0.3)); if (tip > 0.5) for (let j = 0; j < 7; j++) { const a = (j / 7) * 6.28, u = lin(f, F.race + 8, F.race + 26); fx.put("star", -0.3 + 0.75 * u * Math.cos(a), 1.85 + 0.45 * u * Math.sin(a), 0.4, 0.16, cam, 1 - u, j); } }; },
  },
  { // 1c someone else breaks the tape
    a: F.first - 2, set: "stadium",
    cam: (_f, t) => ({ pos: [mix(-0.7, 0.2, t), 1.7, mix(7.4, 6.4, t)], look: [0, 1.5, 0], fov: 42, focus: [0, 1.2, 1], blur: 7 }),
    build: (g) => { const c = fans(g), l = new Person(g, LORZ), t = tape(g, 0.6);
      return (f, _t, cam) => { c(f, cam); const z = mix(-4.2, 1.7, lin(f, F.first - 4, F.cross + 12)), up = seg(f, F.cross - 10, F.cross); l.front(come(f, 1, { expr: "smug", handR: up ? [mix(420, 500, up), mix(560, 210, up)] : undefined, handL: up ? [mix(180, 100, up), mix(560, 210, up)] : undefined }), bib(31)).at(0, bounce(f, 1), z, cam, 1.0); t(f, F.cross - 5); }; },
  },
  { // 2a ninety degrees
    a: at("heat") - 3, set: "road",
    cam: (_f, t) => ({ pos: [mix(-0.6, -0.1, t), 1.7, mix(9, 8.2, t)], look: [0, 1.3, 0], fov: 42, focus: [0, 1.1, 0.3], blur: 7 }),
    build: (g, _w, fx) => { const q = PACK.map((o) => new Person(g, o)), sun = new Prop(g, 560, 560, (p) => { p.poly(Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 6.283, r = i % 2 ? 175 : 262; return [280 + r * Math.cos(a), 280 + r * Math.sin(a)] as [number, number]; }), "#ffb52e", 12); p.ell(280, 280, 150, 150, "#ffd84a", 10); text(p, "90°", 296, 325, 128, "#c0282a"); });
      return (f, _t, cam) => { sun.at(0.2, 3.15, -1.5, cam, 1.35 * pop(f, at("heat", "ninety") - 4, 10), 0.08 * Math.sin(f * 0.1));
        [1, 3, 0, 2, 4].forEach((i) => q[i].front(come(f, i, { expr: (["tired", "pained", "overwhelmed", "tired", "worried"] as Expr[])[i], flush: 0.7, headTilt: 6 * Math.sin(f * 0.13 + i) }), bib([5, 12, 9, 27, 3][i])).at((i - 2) * 0.68, bounce(f, i), i % 2 ? -1.0 : 0.3, cam, 0.95)); haze(fx, f, cam, 0.45, 0, -1.6, 8); }; },
  },
  { // 2b cars and dust
    a: F.cars - 2, set: "road",
    cam: (f, t) => ({ pos: [mix(-0.4, 0.5, t), 1.8, 8.6], look: [0, 1.15, 0], fov: 42, focus: [0, 1.1, 0.3], blur: 5, roll: 0.012 * Math.sin(f * 0.9) }),
    build: (g, _w, fx) => { const q = [PACK[0], PACK[1], PACK[2]].map((o) => new Person(g, o)), cs = [car(), car("#3f6a8c")], d = cs.map(() => new Person(g, DRIVER)); g.add(...cs);
      return (f, t, cam) => { cs.forEach((c, i) => { const x = mix(-7.5, 8.5, lin(f, F.cars - 6 + i * 26, F.cars + 34 + i * 26)), z = 1.75 - i * 0.2; c.position.set(x, 0.03 * Math.abs(Math.sin(f * 0.8)), z); spin(c, f, 0.3); d[i].side({ mode: "stand", expr: "cool", reach: 0.6, seed: 5 }).at(x, RIDE, z - 0.1, cam, 0.9); fx.trail(f, x - 1.6, z + 0.4, 1, cam, 1.4, 9, i); });
        q.forEach((p, i) => p.side(jog(f, i, { expr: (["pained", "cringe", "squeeze"] as Expr[])[i] === "cringe" ? "cringe" : "pained", stride: 0.8, flush: 0.4 })).at((i - 1) * 1.35 + 0.4 * t, bounce(f, i), -0.6, cam, 0.95)); haze(fx, f, cam, seg(f, F.cars + 14, F.cars + 40), 0, 0.9, 18, 6); }; },
  },
  { // 2c one water stop
    a: F.miles - 2, set: "road",
    cam: (f, t) => ({ pos: [mix(1.2, 0.2, t), mix(1.7, 2.6, t), mix(9.2, 11.6, t)], look: [0.12, mix(1.3, 1.5, t), 0], fov: 42, focus: [0, 1, 0.2], blur: 5 }),
    build: (g) => { const q = PACK.map((o) => new Person(g, o)), W = "#9a7250", well = grp(cyl(0.62, 0.68, 0.8, "#b8aa98", 0, 0.4, 0, 18), cyl(0.5, 0.5, 0.05, "#5aa0c8", 0, 0.79, 0, 18), box(0.1, 1.7, 0.1, W, -0.62, 1.2, 0), box(0.1, 1.7, 0.1, W, 0.62, 1.2, 0), box(1.6, 0.1, 1.1, "#a8503c", 0, 2.1, 0)); well.position.set(-1.35, 0, -0.2); g.add(well);
      const s = new Prop(g, 760, 330, (p) => { p.poly([[15, 15], [745, 15], [745, 315], [15, 315]], "#f6ead0", 14); text(p, "WATER", 380, 150, 130, "#2f6a9a"); text(p, "1 STOP", 380, 270, 96, "#c0282a"); });
      return (f, _t, cam) => { s.at(0, 3.05 + Math.max(0, drop(f, F.one, 4)), -0.6, cam, f > F.one - 9 ? 1.15 : 0); q.forEach((p, i) => p.side({ mode: i ? "stand" : "push", pose: 0.55, expr: (["relief_open", "tired", "overwhelmed", "sad", "tired"] as Expr[])[i], flush: 0.5, seed: 3 + i, blink: blink(f, i) }).at(-0.35 + i * 0.62, 0, 0.25 - (i % 2) * 0.25, cam, 0.92, true)); }; },
  },
  { // 3a cramps
    a: at("car") - 3, set: "road",
    cam: (f, t) => ({ pos: [Math.min(lorzX(f), lorzX(F.cramp + 6)) + 0.3, 1.6, mix(6.6, 5.6, t)], look: [Math.min(lorzX(f), lorzX(F.cramp + 6)), 1.2, 0], fov: 40, focus: [Math.min(lorzX(f), lorzX(F.cramp + 6)), 1.2, 0.2], blur: 10 }),
    build: (g, _w, fx) => { const l = new Person(g, LORZ), m = new Prop(g, 460, 230, (p) => { p.poly([[12, 12], [448, 12], [448, 218], [12, 218]], "#f6ead0", 12); text(p, "MILE 9", 230, 150, 108); });
      return (f, _t, cam) => { const stop = F.cramp + 6, x = Math.min(lorzX(f), lorzX(stop)); m.at(lorzX(stop) + 0.82, 1.75, -1.6, cam, 1.1);
        if (f < stop) l.side(jog(f, 1, { expr: "tired", flush: 0.4 })).at(x, bounce(f, 1), 0, cam, 1.02); else l.front({ mode: "stand", expr: "pained", handR: [335, 600], handL: [265, 600], crouch: 0.5, lean: 7 * Math.sin(f * 0.3), sink: 26, flush: 0.6, seed: 4 }).at(x, 0, 0, cam, 1.02); if (f < stop) fx.trail(f, x - 0.3, 0.3, 1, cam, 0.35, 5); }; },
  },
  { // 3b so he took a car, waving
    a: F.ride - 2, set: "road",
    cam: (f, t) => ({ pos: [carX(f) + 0.5, 2.0, mix(11, 10.2, t)], look: [carX(f) + 0.15, 1.25, 0], fov: 42, focus: [carX(f), 1.4, 0.9], blur: 6 }),
    build: (g, _w, fx) => { const c = car(), d = new Person(g, DRIVER), l = new Person(g, LORZ), q = PACK.slice(0, 3).map((o) => new Person(g, o)); g.add(c);
      return (f, _t, cam) => { const x = carX(f), b = 0.03 * Math.abs(Math.sin(f * 0.7)), w = seg(f, F.waved - 8, F.waved); c.position.set(x, b, 0.9); spin(c, f); d.side({ mode: "stand", expr: "cool", reach: 0.55, seed: 5 }).at(x + 0.35, RIDE + b, 0.85, cam, 0.92);
        l.front({ mode: "stand", expr: w > 0.5 ? "biggrin" : "relief", handR: w ? [mix(400, 490, w), mix(620, 250 + 45 * Math.sin(f * 0.55), w)] : undefined, headTilt: 5 * Math.sin(f * 0.2), seed: 4 }).at(x - 0.75, RIDE + 0.05 + b, 0.8, cam, 0.95);
        q.forEach((p, i) => p.side(jog(f, i, { expr: f > F.waved + 6 ? "shock" : "tired", flush: 0.5 })).at(x + mix(3.4, -2.6, lin(f, F.ride, F.broke + 14)) + i * 1.25, bounce(f, i), -1.1, cam, 0.9)); fx.trail(f, x - 1.7, 1.3, 1, cam, 0.8, 8); }; },
  },
  { // 3c the car dies
    a: F.broke - 2, set: "road",
    cam: (f, t) => ({ pos: [0.4, 2.0, mix(10.6, 9.8, t)], look: [0.15, 1.4, 0], fov: 42, focus: [0, 1.3, 0.9], blur: 7, roll: f < F.broke + 16 ? 0.02 * Math.sin(f * 1.9) : 0 }),
    build: (g, _w, fx) => { const c = car(), d = new Person(g, DRIVER), l = new Person(g, LORZ); g.add(c);
      return (f, _t, cam) => { const u = lin(f, F.broke - 4, F.broke + 16), x = mix(-1.0, 0, 1 - (1 - u) ** 2), j = 0.09 * (1 - u) * Math.sin(f * 1.7); c.position.set(x, Math.abs(j), 0.9); (c.userData.body as THREE.Object3D).rotation.z = -0.07 * u + j * 0.4; spin(c, Math.min(f, F.broke + 16)); d.front({ mode: "stand", expr: u < 1 ? "shock" : "cringe", seed: 5, look: 1 }).at(x + 0.35, RIDE, 0.85, cam, 0.92); l.front({ mode: "stand", expr: u < 1 ? "alarmed" : "unamused", look: 1, blink: blink(f), seed: 4 }).at(x - 0.75, RIDE, 0.8, cam, 0.95);
        for (let i = 0; i < 10; i++) { const a = (f / 34 + i / 10) % 1; if (f > F.broke) fx.put("smoke", x + 1.4 + 0.5 * (rnd(i) - 0.5) - 0.3 * a, 1.2 + 1.9 * a, 1.2, 0.4 + 1.1 * a, cam, 0.85 * (1 - a), i); } if (f > F.broke + 2 && f < F.broke + 12) fx.put("flash", x + 1.4, 1.2, 1.6, 1.5, cam); }; },
  },
  { // 3d and jogged in first
    a: F.out - 2, set: "stadium",
    cam: (_f, t) => ({ pos: [mix(2.2, 0.5, t), 1.75, mix(7.6, 6.6, t)], look: [0, 1.45, 0], fov: 42, focus: [0, 1.2, 0.8], blur: 7 }),
    build: (g) => { const c = fans(g), l = new Person(g, LORZ), t = tape(g, 0.7), k = confetti(g);
      return (f, _t, cam) => { c(f, cam); const z = mix(-5.2, 1.6, lin(f, F.out - 6, F.line + 10)), up = seg(f, F.line - 8, F.line + 2); l.front(come(f, 1, { expr: f < F.jogged ? "sly" : "biggrin", look: f < F.jogged ? 1 : 0, handR: up ? [mix(420, 500, up), mix(560, 210, up)] : undefined, handL: up ? [mix(180, 100, up), mix(560, 210, up)] : undefined }), bib(31)).at(0, bounce(f, 1), z, cam, 1.0); t(f, F.line - 4); k(f, F.line); }; },
  },
  { // 4a the medal
    a: at("crown") - 3, set: "stadium",
    cam: (_f, t) => ({ pos: [mix(-0.5, 0.1, t), 1.9, mix(7.8, 7.0, t)], look: [0.12, 1.6, 0], fov: 41, focus: [0, 1.6, 0.4], blur: 8 }),
    build: (g) => { const c = fans(g), l = new Person(g, LORZ), a = new Person(g, LADY), m = new Prop(g, 300, 310, medal), k = confetti(g); block(g);
      return (f, _t, cam) => { c(f, cam); k(f, at("crown") - 20); const u = seg(f, F.medal, F.who - 4); l.front({ mode: "stand", expr: "smug_content", arm: "hips", armK: 1, headTilt: 4 * Math.sin(f * 0.15), blink: blink(f), seed: 4 }, bib(31)).at(0, 0.54, 0, cam, 0.97);
        a.front({ mode: "stand", expr: "delighted", handL: [150, 330], blink: blink(f, 2), seed: 8 }).at(mix(2.8, 1.02, u), 0, 0.5, cam, 0.95); m.at(mix(2.4, 0.5, u), 1.72 + 0.03 * Math.sin(f * 0.2), 0.75, cam, 0.8, 0.08 * Math.sin(f * 0.25)); }; },
  },
  { // 4b wait a minute
    a: F.who - 2, set: "stadium",
    cam: (_f, t) => ({ pos: [mix(0.4, 0, t), 1.65, mix(6, 5.2, t)], look: [0, 1.4, 0], fov: 41, focus: [-0.5, 1.4, 0.7], blur: 9 }),
    build: (g, _w, fx) => { const c = fans(g, 60), w = new Person(g, HELP("#5d7a3a")), l = new Person(g, LORZ), b = new Prop(g, 640, 420, (p) => { p.ell(320, 180, 300, 165, "#fffaf0", 13); p.poly([[180, 305], [110, 405], [285, 330]], "#fffaf0", 13); p.poly([[186, 296], [150, 340], [280, 322]], "#fffaf0", 0); p.poly([[170, 215], [170, 160], [330, 160], [330, 125], [350, 125], [350, 160], [470, 165], [480, 215]], "#a8323a", 10); for (const x of [225, 425]) p.ell(x, 225, 36, 36, "#f0e6d0", 11); });
      return (f, _t, cam) => { c(f, cam, 0); w.front({ mode: "stand", expr: "yell", handR: [500, 440 + 8 * Math.sin(f * 0.8)], talk: talk(f), lean: 4, look: 1, facing: 1, seed: 7 }).at(-0.72, 0, 0.7, cam, 1.0); l.front({ mode: "stand", expr: f < F.came ? "shock" : "awkward", look: f < F.came ? -1 : 1, flush: 0.5 * seg(f, F.came, F.came + 12), seed: 4 }, bib(31)).at(0.78, 0, 0, cam, 1.0); b.at(-0.1, 2.75, 0.2, cam, 0.9 * pop(f, F.came - 4, 9)); if (f < F.came - 2) fx.put("bang", 0.8, 2.5, 0.3, 0.75 * pop(f, F.who + 6, 8), cam); }; },
  },
  { // 4c a joke
    a: F.joke - 2, set: "stadium",
    cam: (_f, t) => ({ pos: [0, 1.6, mix(5.2, 4.6, t)], look: [0, 1.45, 0], fov: 40, focus: [0, 1.5, 0.2], blur: 13 }),
    build: (g) => { const c = fans(g, 60), l = new Person(g, LORZ), q = [0, 4].map((i) => new Person(g, FANS[i])); return (f, _t, cam) => { c(f, cam, 0); q.forEach((p, i) => p.front({ mode: "stand", expr: (["furious", "unamused"] as Expr[])[i], look: [1, -1][i], seed: 6 + i, blink: blink(f, i) }).at((i - 0.5) * 1.9, 0, -1.5, cam, 1.05)); l.front({ mode: "stand", expr: "sheepish", arm: "shrug", armK: pop(f, F.joke, 9), armRaw: true, talk: talk(f), headTilt: 7 * Math.sin(f * 0.12), seed: 4 }, bib(31)).at(0, 0, 0.2, cam, 1.0); }; },
  },
  { // 5a the mailman
    a: at("mailman") - 3, set: "road",
    cam: (f, t) => ({ pos: [mailX(f) + 0.4, 1.6, mix(6.4, 5.6, t)], look: [mailX(f), 1.2, 0], fov: 40, focus: [mailX(f), 1.2, 0.3], blur: 9 }),
    build: (g, _w, fx) => { const m = new Person(g, MAIL), q = [PACK[0], PACK[4]].map((o) => new Person(g, o)); return (f, _t, cam) => { const x = mailX(f); m.side(jog(f, 0, { expr: "joy", prop: "letter" })).at(x, bounce(f), 0.3, cam, 1.05); q.forEach((p, i) => p.side(jog(f, i + 1, { expr: "puzzled", flush: 0.5 })).at(x + 1.1 - i * 2.2 - 0.004 * (f - at("mailman")), bounce(f, i + 1), -1.0, cam, 0.92)); fx.trail(f, x - 0.4, 0.6, 1, cam, 0.4, 6); }; },
  },
  { // 5b bad apples
    a: F.orchard - 2, set: "orchard",
    cam: (_f, t) => ({ pos: [mix(0.5, 0.1, t), 1.6, mix(6.2, 5, t)], look: [0, 1.4, 0], fov: 41, focus: [0, 1.4, 0.3], blur: 8 }),
    build: (g, _w, fx) => { const m = new Person(g, MAIL), a = new Prop(g, 240, 260, (p) => { p.ell(120, 150, 88, 84, "#8a9a3a", 12); p.ell(150, 170, 30, 24, "#5a4a26", 0); p.ell(88, 128, 14, 11, "#5a4a26", 0); p.stroke([[120, 72], [132, 28]], 13, "#5a3b28"); p.line([[178, 120], [205, 98], [196, 74]], "#e88aa0", 13); });
      return (f, _t, cam) => { const up = seg(f, F.orchard + 4, F.ate), bad = f > at("mailman", "bad") - 2; m.front({ mode: "stand", expr: bad ? "disgust" : f > F.ate ? "chew" : "delighted", handR: [mix(420, 372, up), mix(620, 420, up)], flush: 0, headTilt: 4 * Math.sin(f * (bad ? 0.7 : 0.15)), talk: 0, seed: 3 }).at(0, 0, 0.2, cam, 1.05); a.at(mix(0.34, 0.24, up), mix(0.86, 1.3, up), 0.45, cam, 0.62, 0.1 * Math.sin(f * 0.2)); if (bad) for (let i = 0; i < 4; i++) { const u = (f / 30 + i / 4) % 1; fx.put("dust", 0.35 + 0.2 * Math.sin(f * 0.1 + i), 1.5 + 0.9 * u, 0.6, 0.25 + 0.2 * u, cam, 0.7 * (1 - u), i); } }; },
  },
  { // 5c the nap
    a: F.nap - 2, set: "orchard",
    cam: (f, t) => ({ pos: [mix(-0.3, 0.2, t), 1.6, mix(6.4, 6.0, t)], look: [0, mix(1.0, 1.6, seg(f, F.fourth - 8, F.fourth + 6)), 0], fov: 41, focus: [0, 0.5, 0.5], blur: 8 }),
    build: (g) => { const m = new Person(g, MAIL), z = [0, 1, 2].map(() => new Prop(g, 200, 220, (p) => text(p, "Z", 100, 180, 210, "#fff", 26))), r = [PACK[1], PACK[3]].map((o) => new Person(g, o)), s = new Prop(g, 380, 260, (p) => { p.poly([[12, 12], [368, 12], [368, 248], [12, 248]], "#f2c02e", 13); text(p, "4TH", 190, 178, 140, "#fff", 24); });
      return (f, _t, cam) => { const up = pop(f, F.fourth - 3, 9), d = 1 - up; m.front(up ? come(f, 0, { expr: "biggrin" }) : { mode: "stand", expr: "dead", blink: true, seed: 3 }).at(0.95 * d, 0.3 * Math.max(0, d) + up * bounce(f), 0.5, cam, 1.0, false, 1.5 * d + 0.015 * d * Math.sin(f * 0.12)); z.forEach((q, i) => { const a = (f / 45 + i / 3) % 1; q.at(-0.75 + 0.5 * a, 0.9 + 1.2 * a, 0.6, cam, f < F.fourth - 4 ? 0.7 * (0.4 + a) * Math.min(1, 5 * (1 - a)) : 0, 0.2 * Math.sin(f * 0.1 + i)); }); r.forEach((p, i) => p.side(jog(f, i + 1, { expr: "puzzled", flush: 0.4 })).at(mix(-4.5, 4, lin(f, F.nap - 10, F.fourth)) - i * 1.4, bounce(f, i + 1), -1.4, cam, 0.88)); s.at(0, 2.75, 0.3, cam, 0.95 * pop(f, at("mailman", "fourth") - 3, 9), -0.06); }; },
  },
  { // 6a dogs
    a: at("dogs") - 3, set: "road",
    cam: (f, t) => ({ pos: [(f - F.chased) * 0.06 - 0.15, mix(1.6, 1.9, t), mix(7, 6.6, t)], look: [(f - F.chased) * 0.06 - 0.3, 1.1, 0], fov: 42, focus: [(f - F.chased) * 0.06, 1, 0.3], blur: 7 }),
    build: (g, _w, fx) => { const l = new Person(g, LEN), d = [0, 1].map(() => new Prop(g, 440, 300, undefined, 1.2)); return (f, _t, cam) => { const x = (f - F.chased) * 0.06, on = f > F.chased - 5, z = 0.3 - 1.7 * seg(f, F.chased + 12, F.ninth); l.side(jog(on ? f * 1.5 : f, 0, { expr: on ? "terror" : "content", stride: on ? 1.5 : 1.2, sweat: on ? (f % 18) / 18 : undefined, seed: 9 })).at(x + (on ? 0.75 : 0.75), bounce(f), z, cam, 1.0);
        d.forEach((p, i) => { p.art.draw("d" + (f % 12), (q) => { q.g.translate(8, 6); dog(q, (f % 12) / 12 + i * 0.3, i ? "#d8c0a0" : "#a87848"); }); p.at(mix(-5.5, -0.75 - i * 1.0, seg(f, F.chased - 14, F.chased + 14)) + x, 0.42 + 0.12 * Math.abs(Math.sin(f * 0.5 + i)), z + 0.25 * i, cam, 1.15); }); fx.trail(f, x - 0.3, z + 0.3, 1, cam, 0.6, 9); }; },
  },
  { // 6b ninth
    a: F.ninth - 2, set: "stadium",
    cam: (_f, t) => ({ pos: [0.2, 1.65, mix(5.8, 5.2, t)], look: [0, 1.55, 0], fov: 41, focus: [0, 1.4, 0.3], blur: 9 }),
    build: (g) => { const c = fans(g, 60), l = new Person(g, LEN), s = new Prop(g, 380, 260, (p) => { p.poly([[12, 12], [368, 12], [368, 248], [12, 248]], "#f2c02e", 13); text(p, "9TH", 190, 178, 140, "#fff", 24); }); return (f, _t, cam) => { c(f, cam); l.front(come(f, 0, { expr: "relief_open", handR: [470, 260], handL: [130, 260], seed: 9 }), bib(35)).at(0, bounce(f), 0.3, cam, 1.0); s.at(0, 2.75, 0.2, cam, 0.95 * pop(f, at("dogs", "ninth") - 4, 9), 0.06); }; },
  },
  { // 7a Hicks and his helpers' menu
    a: at("hicks") - 3, set: "road",
    cam: (_f, t) => ({ pos: [mix(-0.4, 0.1, t), 1.7, mix(7.4, 6.6, t)], look: [0, 1.55, 0], fov: 41, focus: [0, 1.3, 0.3], blur: 9 }),
    build: (g, _w, fx) => { const h = new Person(g, HICKS), q = HELPERS.map((o) => new Person(g, o)), it = [new Prop(g, 320, 510, bottle), new Prop(g, 240, 280, egg), new Prop(g, 280, 510, brandy)], a = [F.poison, F.eggs, F.brandy];
      return (f, _t, cam) => { const k = seg(f, F.his - 6, F.his + 6); h.front({ mode: "stand", expr: f < F.poison ? "tired" : f < F.eggs ? "alarmed" : f < F.brandy ? "cringe" : "dazed", crouch: 0.4, lean: 5 * Math.sin(f * 0.14), headTilt: 7 * Math.sin(f * 0.11), flush: 0.3 + 0.3 * seg(f, F.poison, F.brandy), seed: 3 }, bib(20)).at(0, 0, 0, cam, 1.0);
        q.forEach((p, i) => p.front({ mode: "stand", expr: i ? "idea" : "determined", look: i ? -1 : 1, handR: i ? undefined : [470, 470], handL: i ? [130, 470] : undefined, talk: i ? 0 : talk(f), blink: blink(f, i), seed: 6 + i }).at(mix(i ? 3.4 : -3.4, i ? 0.9 : -0.9, k), 0, 0.15, cam, 0.97)); it.forEach((o, i) => { const s = pop(f, a[i] - 3, 9); o.at((i - 1) * 0.78, 2.72 + 0.05 * Math.sin(f * 0.12 + i), 0.3, cam, [0.82, 0.95, 0.82][i] * s, 0.1 * Math.sin(f * 0.1 + i * 2)); }); haze(fx, f, cam, 0.35, 0, -1.8, 7); }; },
  },
  { // 7b seeing things
    a: F.seeing - 2, set: "road",
    cam: (f, t) => ({ pos: [0.3 * Math.sin(f * 0.09), 1.65, mix(5.8, 5, t)], look: [0, 1.6, 0], fov: 44 + 3 * Math.sin(f * 0.17), focus: [0, 1.4, 0.4], blur: 5, light: mix(1, 1.75, t), roll: 0.09 * Math.sin(f * 0.11) }),
    build: (g, _w, fx) => { const h = new Person(g, HICKS), e = [0, 1, 2, 3].map(() => new Emu(g, 0.9)); return (f, _t, cam) => { h.front(come(f, 0, { expr: "dazed", headTilt: 14 * Math.sin(f * 0.14), handR: [480, 420 + 60 * Math.sin(f * 0.2)], handL: [120, 420 - 60 * Math.sin(f * 0.2)], flush: 0.5 }), bib(20)).at(0, bounce(f), 0.4, cam, 0.92); e.forEach((x, i) => { const a = f * 0.05 + (i / 4) * 6.283, k = pop(f, F.seeing + 2 + i * 5, 10); x.front({ mood: i % 2 ? "shock" : "smug", hat: ["#b08f56", "#c0353a", "#3a5a9a", "#e8b53a"][i], sway: 2 * Math.sin(f * 0.2 + i) }).at(1.0 * Math.cos(a), 1.45 + 0.95 * Math.sin(a), -0.5 + 0.2 * i, cam, Math.max(0.01, 0.55 * k), i % 2 === 0, 0.3 * Math.sin(f * 0.15 + i)); }); for (let i = 0; i < 7; i++) fx.put("star", 1.7 * Math.cos(-f * 0.04 + i * 0.9), 1.7 + 1.3 * Math.sin(-f * 0.04 + i * 0.9), 0.2, 0.2, cam, 0.9, f * 0.05 + i); }; },
  },
  { // 7c carried over the line
    a: F.carry - 2, set: "stadium",
    cam: (_f, t) => ({ pos: [mix(-1, 0, t), 1.7, mix(7.4, 6.2, t)], look: [0, 1.45, 0], fov: 42, focus: [0, 1.3, 0.9], blur: 7 }),
    build: (g) => { const c = fans(g), h = new Person(g, HICKS), q = HELPERS.map((o) => new Person(g, o)), t = tape(g, 0.7); return (f, _t, cam) => { c(f, cam); const z = mix(-3.6, 1.0, lin(f, F.carry - 6, F.over + 12)), s = Math.sin(f * 0.2); h.front(come(f * 1.6, 0, { ...HUG, expr: "dazed", headTilt: 13 * s, flush: 0.4 }), bib(20)).at(0, 0.32 + 0.04 * s, z, cam, 0.98, false, 0.06 * s); q.forEach((p, i) => p.front(come(f, i + 1, { expr: "pained", flush: 0.5, handR: i ? undefined : [450, 440], handL: i ? [150, 440] : undefined, seed: 6 + i })).at(i ? 0.82 : -0.82, bounce(f, i + 1), z - 0.12, cam, 0.98)); t(f, F.over - 4); }; },
  },
  { // 7d gold
    a: F.won - 2, set: "stadium",
    cam: (_f, t) => ({ pos: [0, 1.8, mix(7, 6.3, t)], look: [0, 1.65, 0], fov: 41, focus: [0, 1.6, 0.3], blur: 9 }),
    build: (g) => { const c = fans(g, 60), h = new Person(g, HICKS), q = HELPERS.map((o) => new Person(g, o)), m = new Prop(g, 300, 310, medal), k = confetti(g); block(g); return (f, _t, cam) => { c(f, cam); k(f, F.won - 8); const s = Math.sin(f * 0.13); h.front({ mode: "stand", expr: "dazed", headTilt: 12 * s, ...HUG, seed: 3 }).at(0, 0.54, 0, cam, 0.95, false, 0.09 * s); q.forEach((p, i) => p.front({ mode: "stand", expr: "fake_smile", handR: i ? undefined : [450, 350], handL: i ? [150, 350] : undefined, look: i ? -1 : 1, blink: blink(f, i), seed: 6 + i }).at(i ? 0.9 : -0.9, 0.1, 0.35, cam, 0.98)); m.at(0.02, 1.32 + Math.max(0, drop(f, F.gold, 3)), 0.4, cam, f > F.gold - 9 ? 0.72 : 0, 0.05 * s); }; },
  },
  { // 8a thirty-two, then fourteen
    a: at("end") - 3, set: "stadium",
    cam: (_f, t) => ({ pos: [mix(-0.8, 0.4, t), mix(3.6, 4.2, t), mix(11.4, 12, t)], look: [0, 0.9, -1], fov: 43, focus: [0, 1, 0.5], blur: 4 }),
    build: (g, _w, fx) => { const st = fans(g), c = new Crowd(g, 32, [...PACK, LORZ, HICKS, MAIL], ["determined", "joy", "nervous", "smug"], 0.85), n = new Prop(g, 420, 320, undefined), out = Array.from({ length: 32 }, (_, i) => i).sort((a, b) => rnd(a, 7) - rnd(b, 7)).slice(0, 18);
      return (f, _t, cam) => { st(f, cam); const go = (i: number) => F.only + out.indexOf(i) * 1.1; c.each(f, cam, (i) => { const r = Math.floor(i / 8), x = ((i % 8) - 3.5) * 0.7 + (r % 2) * 0.35, z = 2.0 - r * 1.35, a = out.includes(i) ? go(i) : 1e9; if (f > a) { const u = lin(f, a, a + 16); fx.put("dust", x, 0.9 + 0.5 * u, z + 0.1, 0.7 + u, cam, 0.9 * (1 - u), i); } return { x, z, s: 0.88 * (1 - seg(f, a, a + 5)) }; });
        const v = f < F.only ? 32 : Math.max(14, 32 - Math.floor((f - F.only) / 1.1)); n.art.draw("n" + v, (p) => text(p, String(v), 210, 245, 270, v === 14 ? "#ffd23f" : "#fff", 34)); n.at(0, 3.55, -2.4, cam, 1.7 + 0.2 * pop(f, F.only + 20, 9)); }; },
  },
  { // 8b the man in the car
    a: F.man - 2, set: "road",
    cam: (_f, t) => ({ pos: [mix(0.4, -0.3, t), 1.75, mix(5.8, 4.9, t)], look: [-0.45, 1.4, 0], fov: 41, focus: [-0.6, 1.6, 0.9], blur: 11 }),
    build: (g) => { const c = car(), l = new Person(g, LORZ); g.add(c); return (f, _t, cam) => { c.position.set(0, 0, 0.6); l.front({ mode: "stand", expr: "awkward", look: Math.sin(f * 0.12) > 0 ? 1 : -1, blink: blink(f), headTilt: 4 * Math.sin(f * 0.1), seed: 4 }).at(-0.6, RIDE, 0.55, cam, 0.97); }; },
  },
  { // 8c Boston, on foot; the emu took the car
    a: F.next - 2, set: "stadium",
    cam: (f, t) => ({ pos: [mix(0.8, 0, t), 1.8, mix(9, 8, t)], look: [0, 1.4, 0], fov: 42, focus: [0, 1.2, 0.8], blur: 5 }),
    build: (g, _w, fx) => { const c = fans(g), l = new Person(g, LORZ), t = tape(g, 0.7), k = confetti(g), cr = car(), e = new Emu(g, 1); g.add(cr);
      return (f, _t, cam) => { c(f, cam); const z = mix(-3.4, 1.4, lin(f, F.next - 6, F.boston + 12)), up = seg(f, F.boston - 4, F.boston + 4); l.front(come(f, 1, { expr: up > 0.5 ? "joy" : "determined", handR: up ? [mix(420, 500, up), mix(560, 210, up)] : undefined, handL: up ? [mix(180, 100, up), mix(560, 210, up)] : undefined, flush: 0.3 }), bib(1)).at(-0.62, bounce(f, 1), z, cam, 1.0); t(f, F.boston + 2); k(f, F.boston + 4);
        const x = mix(-8, 1.05, seg(f, F.foot - 26, F.foot + 12)); cr.position.set(x, 0.02 * Math.abs(Math.sin(f * 0.8)), -2.2); spin(cr, x * 14, 1 / 6); e.front({ mood: "smug", hat: "#b08f56", sway: 0.6 * Math.sin(f * 0.1), blink: blink(f) }).at(x - 0.5, 0.55, -2.3, cam, 0.95); fx.trail(f, x - 1.6, -1.7, 1, cam, 0.7 * (1 - seg(f, F.foot, F.foot + 14)), 7); }; },
  },
];
export const OlympicMarathon = makeFilm<Fair>(SHOTS, timing as never, (s) => new Fair(s, SHOTS.map((x) => x.set)), "#f3dcb8", 0.775, ["The winner", "was given", "rat poison"]);
export const KEYS = F;
