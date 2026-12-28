// "The City That Stole a Bucket and Kept It": every shot is keyed to the spoken words in voice/timing.json.
import * as THREE from "three";
import timing from "../../stories/war-of-the-bucket/voice/timing.json";
import { blink, cues, drop, lin, makeFilm, mix, pop, seg, Shot as S, talk } from "../lib/film";
import { Person } from "../lib/cards";
import { Emu } from "../lib/emu";
import { Expr, FrontOpts, INK, Outfit, Pen } from "../lib/toon";
import { box, cyl, Fx, grp, rnd } from "../emu-war/world";
import { flag, Horse, Italy, pail, Place, Prop, text, toyCastle, Troop, WALL } from "./war";

type Shot = S<Italy> & { set: Place };
const at = cues(timing as never);
const YEL = "#f2c230", BLU = "#2f55a8", RED = "#cc332d", WHT = "#f6efe0";
const mod = (x: Partial<Outfit> = {}): Outfit => ({ jacket: YEL, skirt: BLU, pants: "#3a4a78", boots: "#4a3020", hat: "helm", plume: BLU, hbelt: "#5b3a28", ...x });
const bol = (x: Partial<Outfit> = {}): Outfit => ({ jacket: RED, skirt: WHT, pants: "#7a2f33", boots: "#4a3020", hat: "helm", plume: RED, hbelt: "#5b3a28", ...x });
const THIEF = mod({ moustache: "#4a3020" }), MODS = [mod(), mod({ beard: "#6b3f22" }), mod({ build: "stout" }), mod({ build: "tall" })], BOLS = [bol(), bol({ moustache: "#4a3020" }), bol({ build: "stout" }), bol({ beard: "#6b3f22" })];
const LORD_M = mod({ hat: "crown", build: "stout", bigBeard: "#6b4a30" }), LORD_B = bol({ hat: "crown", build: "tall", moustache: "#c9c4bc" });
const hug = (s = 1.35, y = 590) => (p: Pen) => pail(p, 300, y, s);
const HUG: FrontOpts = { handR: [415, 600], handL: [185, 600] };
const hands = (p: Pen, y = 600) => { for (const x of [185, 415]) p.ell(x, y, 24, 24, "#fbeadf", 9); };
const puffs = (fx: Fx, f: number, a: number, cam: THREE.Camera, x: number, z: number, w: number, n = 6, s = 1.2) => { const u = lin(f, a, a + 20); if (f >= a) for (let i = 0; i < n; i++) fx.put("dust", x + ((i + 0.5) / n - 0.5) * w * (1 + 0.4 * u), 0.2 + 0.5 * u, z, s * (0.5 + u), cam, 0.8 * (1 - u), i); };
const haze = (fx: Fx, f: number, cam: THREE.Camera, z: number, w: number, n = 7, s = 1.1) => { for (let i = 0; i < n; i++) { const a = (f / 26 + i / n) % 1; fx.put("dust", (rnd(i, 3) - 0.5) * w, 0.15 + 0.7 * a, z + 0.6 * rnd(i, 4), s * (0.4 + a), cam, 0.7 * (1 - a), i); } };
const gallop = (hs: { h: Horse; p: Person }[], f: number, cam: THREE.Camera, i: number, x: number, z: number, expr: Expr, flip = false, s = 1.25, reach = 0.7) => { const { h, p } = hs[i], y = h.at(f, x, z, cam, s, flip, 15, i * 4); p.side({ mode: "stand", expr, reach, seed: 3 + i }).at(x - (flip ? -0.05 : 0.05), y, z - 0.03, cam, 0.92, flip); };
const riders = (g: THREE.Group, n: number, o = MODS, c1 = YEL, c2 = BLU) => Array.from({ length: n }, (_, i) => ({ p: new Person(g, o[i % o.length]), h: new Horse(g, c1, c2, ["#8a5a3a", "#d9cbb8", "#5a4038"][i % 3]) }));

const F = {
  still: at("hook", "and"), hasit: at("hook", "still"), two: at("myth", "two"), war: at("myth", "war"), truth: at("myth", "the"), petty: at("myth", "pettier"),
  year: at("army", "in"), took: at("army", "took"), castle: at("army", "castle"), sent: at("army", "so"), thirty: at("army", "thirty"), fewer: at("odds", "fewer"),
  split: at("trick", "splitting"), horse: at("trick", "then"), side: at("trick", "side"), later: at("trick", "two"), running: at("trick", "running"),
  gates: at("races", "gates"), but: at("races", "but"), attack: at("races", "attack"), held: at("races", "they", 1), races: at("races", "races"), embar: at("races", "embarrass"),
  stole: at("bucket", "stole"), bucket: at("bucket", "bucket"), home: at("bucket", "and"), peace: at("end", "peace"), gave: at("end", "modena"), castles: at("end", "castles"), not: at("end", "but"), last: at("end", "bucket"),
  ask: at("ask"), charger: at("ask", "charger"),
};

const SHOTS: Shot[] = [
  { // 1a cold open: a grinning thief runs at us with the bucket, a furious army behind him
    a: 0, set: "wall",
    cam: (f, t) => ({ pos: [0.12 * Math.sin(f * 0.25), 1.75, mix(6.0, 5.3, t)], look: [0, 1.95, 0], fov: 44, focus: [0, 1.2, 0.3], blur: 5, roll: 0.012 * Math.sin(f * 0.42) }),
    build: (g, _w, fx) => { const h = new Person(g, THIEF), q = [0, 1, 2, 3].map((i) => new Person(g, BOLS[i])), t = new Troop(g, 30, BOLS, (k) => ({ mode: "march", phase: k, expr: "yell" }), 14);
      return (f, _t, cam) => { t.each(f, cam, (i) => ({ x: ((i % 6) - 2.5) * 0.95 + (Math.floor(i / 6) % 2) * 0.4, z: -2.6 - Math.floor(i / 6) * 0.8 }));
        q.forEach((p, i) => p.front({ mode: "march", phase: ((f + i * 5) / 14) % 1, expr: (["furious", "rage", "yell", "angry"] as Expr[])[i], handR: i % 2 ? undefined : [470, 230 + 40 * Math.sin(f * 0.5 + i)], handL: i % 2 ? [130, 230 + 40 * Math.sin(f * 0.5 + i)] : undefined, seed: 3 + i }).at([-1.5, -0.65, 0.75, 1.55][i], 0.08 * Math.abs(Math.sin(f * 0.45 + i)), [-1.0, -1.7, -1.6, -0.9][i], cam, 1.0));
        h.front({ mode: "march", phase: (f / 13) % 1, expr: "biggrin", ...HUG, lean: 4 * Math.sin(f * 0.48), headTilt: 5 * Math.sin(f * 0.48), seed: 4 }, (p) => { hug()(p); hands(p); }).at(0, 0.1 * Math.abs(Math.sin(f * 0.48)), 0.5, cam, 1.08); haze(fx, f, cam, -0.4, 4.4, 8, 0.9); }; },
  },
  { // 1b seven hundred years later: it hangs in the town hall
    a: F.still - 2, set: "hall",
    cam: (_f, t) => ({ pos: [mix(0.5, 0, t), 1.7, mix(6.6, 5.4, t)], look: [0, 1.95, -0.8], fov: 42, focus: [0, 1.7, -0.6], blur: 7 }),
    build: (g, _w, fx) => { const b = new Prop(g, 260, 300, (p) => pail(p, 130, 180, 1)), sign = new Prop(g, 640, 190, (p) => { p.poly([[15, 15], [625, 15], [625, 175], [15, 175]], "#2f55a8", 12); text(p, "MODENA, TODAY", 320, 122, 70, "#ffd23f"); }), m = new Person(g, { jacket: "#2f3f66", pants: "#2f3f66", boots: "#241726", hat: "police", band: YEL, tie: "#c0353a", buttons: "#e8c45a", moustache: "#4a3020", build: "stout" });
      g.add(cyl(0.025, 0.025, 4, "#3a3338", 0.42, 5.2, -0.8, 8)); for (const s of [-1, 1]) { const p = flag(YEL, BLU, 3.2); p.position.set(s * 1.9 - (s > 0 ? 0 : 0.6), 0, -3); g.add(p); } g.add(cyl(0.45, 0.55, 0.9, "#e6cfa0", 0.42, 0.45, -0.8));
      return (f, _t, cam) => { b.at(0.42, 2.55, -0.75, cam, 2.0, 0.05 * Math.sin(f * 0.12)); sign.at(-0.72, 4.35, -3.5, cam, 1.05); m.front({ mode: "stand", expr: f > F.hasit ? "smug" : "neutral", arm: "point", armK: seg(f, F.still, F.still + 8), facing: 1, look: 1, headTilt: 3 * Math.sin(f * 0.15), seed: 5 }).at(-0.85, 0, -0.2, cam, 1.0);
        for (let i = 0; i < 6; i++) { const a = (f / 24 + i / 6) % 1, q = i * 1.9; fx.put("star", 0.42 + 0.75 * Math.cos(q), 2.5 + 0.6 * Math.sin(q), -0.4, 0.22 * Math.sin(a * Math.PI), cam, 1, i); } }; },
  },
  { // 2a the legend: two armies, one bucket
    a: at("myth") - 2, set: "field",
    cam: (_f, t) => ({ pos: [0, mix(1.3, 1.7, t), mix(6.4, 8.6, t)], look: [0, 1.15, 0], fov: 44, focus: [0, 0.8, 0.4], blur: 6 }),
    build: (g, _w, fx) => { const b = new Prop(g, 260, 300, (p) => pail(p, 130, 180, 1)), m = MODS.map((o) => new Person(g, o)), r = BOLS.map((o) => new Person(g, o));
      return (f, _t, cam) => { b.at(0, 0.33 + Math.max(0, drop(f, at("myth", "it") - 8, 0)), 0.8, cam, 1.15); const k = seg(f, F.two - 8, F.two + 8);
        [3, 2, 1, 0].forEach((i) => { const x = mix(3.6, 0.78 + i * 0.42, k), z = 0.3 - i * 0.55, y = f > F.war ? 0.08 * Math.abs(Math.sin(f * 0.5 + i)) : 0; m[i].side({ mode: f > F.war ? "push" : "stand", pose: 0.4, expr: "furious", reach: 0.5, flush: 0.4, seed: 3 + i }).at(-x, y, z, cam, 0.95); r[i].side({ mode: f > F.war ? "push" : "stand", pose: 0.4, expr: "rage", reach: 0.5, flush: 0.4, seed: 5 + i }).at(x, y, z, cam, 0.95, true); });
        if (f > F.war) for (let i = 0; i < 2; i++) fx.put("bang", i ? 1.0 : -1.0, 2.55, 0.5, 0.6 * pop(f, F.war + i * 5, 8), cam, 1, i ? -0.2 : 0.2); }; },
  },
  { // 2b the emu knows better
    a: F.truth - 2, set: "field",
    cam: (_f, t) => ({ pos: [mix(0.3, 0, t), 1.55, mix(5.4, 4.6, t)], look: [0, 1.35, 0], fov: 40, focus: [0, 1.3, 0.2], blur: 11 }),
    build: (g) => { const e = new Emu(g, 1.1), b = new Prop(g, 260, 300, (p) => pail(p, 130, 180, 1)); return (f, _t, cam) => { e.front({ mood: "smug", hat: "#b08f56", sway: 0.9 * Math.sin(f * 0.16), blink: blink(f) }).at(-0.1, 0, 0, cam, 1.0, false, f > F.petty ? 0.07 * Math.sin((f - F.petty) * 0.5) * Math.exp(-(f - F.petty) / 14) : 0); b.at(0.78, 0.36, 0.5, cam, 1.1); }; },
  },
  { // 3a pushing the border back and forth
    a: at("army") - 2, set: "field",
    cam: (_f, t) => ({ pos: [mix(-0.3, 0.3, t), 1.7, 7.4], look: [0, 1.25, 0], fov: 42, focus: [0, 1.1, 0.3], blur: 7 }),
    build: (g, _w, fx) => { const m = new Person(g, MODS[1]), b = new Person(g, BOLS[1]), pole = box(0.14, 1.9, 0.14, "#7a5238", 0, 0.95, 0), sg = grp(pole), brd = new Prop(g, 700, 190, (p) => { p.poly([[70, 15], [350, 15], [350, 175], [70, 175], [12, 95]], YEL, 12); p.poly([[350, 15], [630, 15], [688, 95], [630, 175], [350, 175]], RED, 12); text(p, "MODENA", 205, 117, 58, INK); text(p, "BOLOGNA", 500, 117, 52, "#fff"); }); g.add(sg);
      return (f, _t, cam) => { const x = 0.42 * Math.sin((f - at("army")) * 0.13), v = Math.cos((f - at("army")) * 0.13); sg.position.set(x, 0, 0.1); brd.at(x, 2.05, 0.2, cam, 1.15, 0.05 * v); const ph = (f / 20) % 1;
        m.side({ mode: "push", phase: ph, pose: v > 0 ? 1 : 0.6, expr: v > 0 ? "determined" : "pained", flush: 0.4, sweat: ph, seed: 4 }).at(x - 0.95, 0, 0.25, cam, 1.0); b.side({ mode: "push", phase: ph, pose: v < 0 ? 1 : 0.6, expr: v < 0 ? "determined" : "pained", flush: 0.4, sweat: ph, seed: 6 }).at(x + 0.95, 0, 0.25, cam, 1.0, true); fx.trail(f, x - 1.1, 0.4, 1, cam, 0.3, 3); fx.trail(f, x + 1.1, 0.4, -1, cam, 0.3, 3, 2); }; },
  },
  { // 3b Modena takes a castle
    a: F.year - 2, set: "castle",
    cam: (_f, t) => ({ pos: [mix(-1.4, 0, t), mix(1.9, 2.8, t), mix(8.4, 6.6, t)], look: [0, mix(4.6, 6.2, t), -9], fov: 46, focus: [0, 4, -9], blur: 3 }),
    build: (g, _w, fx) => { const r = flag(RED, WHT, 3.2), y = flag(YEL, BLU, 3.2), top = new Person(g, THIEF), q = [0, 1].map((i) => new Person(g, MODS[i + 1])), b = [0, 1].map((i) => new Person(g, BOLS[i])); r.scale.setScalar(1.25); y.scale.setScalar(1.25); g.add(r, y); r.position.set(0.75, 8.7, -11.2); y.position.copy(r.position);
      return (f, _t, cam) => { const k = seg(f, F.took - 6, F.took + 3), u = lin(f, F.took - 3, F.took + 22); r.position.set(0.75 + 3.4 * u, 8.7 + 2.2 * u - 9 * u * u, -11.2 + 3 * u); r.rotation.z = -3 * u; r.visible = u < 1; y.scale.setScalar(Math.max(0.01, 1.25 * pop(f, F.took + 3, 9))); 
        top.front({ mode: "stand", expr: k > 0 ? "biggrin" : "plotting", arm: "fist", armK: k, seed: 4 }).at(-0.35, 8.75, -11, cam, 1.25 * pop(f, F.took - 8, 8) || 0.01);
        q.forEach((p, i) => p.front({ mode: "stand", expr: "joy", handR: [480, 220 + 40 * Math.sin(f * 0.5)], handL: [120, 220 + 40 * Math.cos(f * 0.5)], seed: 5 + i }).at(i ? 1.6 : -1.6, 4.95 + 0.1 * Math.abs(Math.sin(f * 0.4 + i)), -9.6, cam, 0.01 + 1.15 * pop(f, F.took + 4 + i * 4, 8)));
        b.forEach((p, i) => { const s = i ? 1 : -1; p.front({ mode: "march", phase: ((f + i * 6) / 13) % 1, expr: "terror", seed: 7 + i }).at(s * mix(0.7, 2.6, u), mix(2.5, 0.2, u), mix(-6.5, -1.5, u), cam, 0.95); }); if (f > F.took) puffs(fx, f, F.took, cam, 0, -8.5, 6, 6, 2); }; },
  },
  { // 3c thirty thousand men
    a: F.sent - 2, set: "field",
    cam: (_f, t) => ({ pos: [mix(-1.5, 0.6, t), mix(2.2, 9.5, seg(t, 0.15, 1)), mix(8.2, 13.5, t)], look: [0, mix(1.3, 0.6, t), mix(-1, -9, t)], fov: 46, focus: [0, 1.2, 0], blur: 2 }),
    build: (g, _w, fx) => { const c = new Troop(g, 460, BOLS, (k, j) => ({ mode: "march", phase: k, expr: (["stern", "angry", "furious", "determined"] as Expr[])[j] }), 18, 0.5), fl = Array.from({ length: 12 }, () => flag(RED, WHT, 3.8)); g.add(...fl);
      return (f, _t, cam) => { const v = (f - F.sent) * 0.03; c.each(f, cam, (i) => { const r = Math.floor(i / 20); return { x: ((i % 20) - 9.5) * 0.98 + (r % 2) * 0.45, z: 2.6 - r * 1.25 + v + 0.2 * rnd(i) }; }); fl.forEach((o, i) => o.position.set(((i % 4) - 1.5) * 4.6 + 0.4, 0, -1 - Math.floor(i / 4) * 7 + v)); haze(fx, f, cam, 3.6, 12, 9, 1.6); }; },
  },
  { // 4 fewer than eight thousand
    a: at("odds") - 2, set: "field",
    cam: (_f, t) => ({ pos: [0, 1.65, mix(7.4, 6.5, t)], look: [0, 1.25, 0], fov: 42, focus: [0, 1.2, 0.3], blur: 8 }),
    build: (g, _w, fx) => { const q = [THIEF, ...MODS, MODS[0], MODS[1]].map((o) => new Person(g, o)), fl = flag(YEL, BLU, 3.3); fl.position.set(-0.2, 0, -1.3); g.add(fl);
      return (f, _t, cam) => { q.forEach((p, i) => p.front({ mode: "stand", expr: f < F.fewer ? (["determined", "stern", "smug", "determined", "stern", "stern", "smug"] as Expr[])[i] : (["awkward", "fear", "nervous", "worried", "fear", "nervous", "shock"] as Expr[])[i], look: f > F.fewer ? (i % 2 ? 1 : -1) : 0, crouch: 0.25 * seg(f, F.fewer, F.fewer + 6), lean: f > F.fewer ? 1.5 * Math.sin(f * 1.6 + i) : 0, blink: blink(f, i), seed: 3 + i }).at([0, -0.75, 0.78, -1.45, 1.5, -0.4, 0.45][i], 0, [0.6, 0.1, 0.1, -0.5, -0.5, -0.9, -0.9][i], cam, 0.95)); if (f > F.fewer) for (const s of [-1, 1]) fx.put("bang", s * 0.9, 2.6, 0.6, 0.5 * pop(f, F.fewer + 4 + s * 3, 8), cam, 1, -s * 0.2); }; },
  },
  { // 5a the plan on a map
    a: at("trick") - 2, set: "field",
    cam: (_f, t) => ({ pos: [mix(0.3, 0, t), 1.8, mix(7.9, 7.2, t)], look: [0, 1.8, 0], fov: 42, focus: [0, 1.7, 0.2], blur: 9 }),
    build: (g) => { const m = new Prop(g, 900, 900, undefined, 1.1), l = new Person(g, LORD_M), pole = grp(box(0.12, 3.2, 0.1, "#7a5238", -0.35, 1.6, -0.1), box(0.12, 3.2, 0.1, "#7a5238", 1.25, 1.6, -0.1)); g.add(pole);
      return (f, _t, cam) => { const k = Math.round(14 * seg(f, F.split - 14, F.split + 10)) / 14, dots = (p: Pen, x: number, y: number, n: number, c: string) => { for (let i = 0; i < n; i++) p.ell(x + ((i % 4) - 1.5) * 44, y + (Math.floor(i / 4) - 1) * 44, 19, 19, c, 7); };
        m.art.draw("m" + k, (p) => { p.poly([[25, 25], [875, 25], [875, 875], [25, 875]], "#f1e0b6", 16); p.stroke([[120, 860], [250, 640], [200, 420], [330, 200], [290, 40]], 34, "#7fb4d6"); for (const [x, y] of [[700, 720], [770, 690], [560, 800]]) p.poly([[x - 50, y + 40], [x, y - 50], [x + 50, y + 40]], "#9ab564", 8);
          dots(p, mix(600, 440, k), mix(390, 180, k), 8, RED); dots(p, mix(600, 660, k), mix(480, 560, k), 8, RED); dots(p, 170 + 40, 700, 4, YEL); if (k > 0.1) { p.stroke([[600, 330], [mix(600, 470, k), mix(330, 270, k)]], 12, "#8a2a2a"); } if (k >= 1) { p.g.setLineDash([26, 18]); p.stroke([[520, 60], [560, 380], [480, 700]], 11, INK); p.g.setLineDash([]); } });
        m.at(0.45, 2.45, 0, cam, 1.05); l.front({ mode: "stand", expr: "plotting", arm: "point", armK: seg(f, at("trick"), at("trick") + 8), facing: 1, look: 1, talk: talk(f), headTilt: 3 * Math.sin(f * 0.2), seed: 5 }).at(-0.92, 0, 0.6, cam, 0.98); }; },
  },
  { // 5b cavalry
    a: F.horse - 2, set: "field",
    cam: (f, t) => ({ pos: [mix(-0.8, 0.8, t), 1.5, 8], look: [0.2, 1.45, 0], fov: 44, focus: [0, 1.4, 0.4], blur: 6, roll: 0.012 * Math.sin(f * 0.5) }),
    build: (g, _w, fx) => { const h = riders(g, 5), fl = flag(YEL, BLU, 2.6); g.add(fl);
      return (f, t, cam) => { [4, 3, 2, 1, 0].forEach((i) => { const x = [1.3, -1.3, 0.2, 2.6, -2.6][i] + mix(-2.2, 1.4, t), z = [0.7, 0.4, -0.9, -1.5, -1.3][i]; gallop(h, f, cam, i, x, z, (["determined", "yell", "furious", "yell", "determined"] as Expr[])[i]); fx.trail(f, x - 0.9, z + 0.3, 1, cam, 0.9, 5, i); }); fl.position.set(0.2 + mix(-2.2, 1.4, t) + 0.35, 1.2, -1.0); }; },
  },
  { // 5c the giant army runs for home
    a: F.later - 2, set: "field",
    cam: (f, t) => ({ pos: [0.1 * Math.sin(f * 0.3), mix(2.1, 1.7, t), mix(8.6, 7.4, t)], look: [0, 1.35, 0], fov: 44, focus: [0, 1.2, 0.8], blur: 4, roll: 0.01 * Math.sin(f * 0.45) }),
    build: (g, _w, fx) => { const c = new Troop(g, 90, BOLS, (k, j) => ({ mode: "march", phase: k, expr: (["terror", "fear", "shock", "alarmed"] as Expr[])[j], handR: [500, 190 + 40 * Math.sin(k * 6.283)], handL: [100, 190 - 40 * Math.sin(k * 6.283)] }), 13, 0.7);
      return (f, _t, cam) => { c.each(f, cam, (i) => { const r = Math.floor(i / 9), v = ((f - F.later) * 0.05) % 0.95; return { x: ((i % 9) - 4) * 0.85 + (r % 2) * 0.42, z: 1.9 - r * 0.95 + v }; }, 0.12); haze(fx, f, cam, 2.6, 7, 10, 1.2); }; },
  },
  { // 6a into the city, gate down
    a: at("races") - 2, set: "wall",
    cam: (_f, t) => ({ pos: [mix(1.6, 0.4, t), mix(2.6, 2.1, t), mix(6.8, 5.6, t)], look: [0, 1.9, -4], fov: 46, focus: [0, 1.4, -3], blur: 3 }),
    build: (g, _w, fx) => { const q = Array.from({ length: 7 }, (_, i) => new Person(g, BOLS[i % 4])), gate = new THREE.Group(); for (let i = 0; i < 7; i++) gate.add(box(0.13, 3.9, 0.12, "#5b4038", (i - 3) * 0.52, 1.95, 0)); for (let j = 0; j < 5; j++) gate.add(box(3.4, 0.13, 0.14, "#6a4a3e", 0, 0.5 + j * 0.8, 0.02)); g.add(gate); const w = [0, 1].map((i) => new Person(g, MODS[i]));
      return (f, _t, cam) => { q.forEach((p, i) => { const u = lin(f, at("races") - 26 + i * 6, at("races") + 4 + i * 6), z = mix(2.2, -8, u); p.front({ mode: "march", phase: ((f + i * 4) / 12) % 1, expr: "terror", handR: [500, 200], handL: [100, 200], seed: 3 + i }).at((i % 2 ? 0.75 : -0.75) * mix(1.5, 0.8, u), 0.1 * Math.abs(Math.sin(f * 0.5 + i)), z, cam, z < -7.6 ? 0.01 : 0.95); });
        const gk = Math.max(0.03, 1 - Math.max(0, drop(f, F.gates + 6, 3.6)) / 3.6); gate.position.set(0, 3.9 * (1 - gk), WALL.z + 0.65); gate.scale.y = gk; puffs(fx, f, F.gates + 6, cam, 0, WALL.z + 2.2, 4.4, 7, 1.5);
        w.forEach((p, i) => { const k = seg(f, F.gates - 8, F.gates + 8); p.side({ mode: "march", phase: (f / 13) % 1, expr: "yell", seed: 4 + i }).at((i ? 1 : -1) * mix(4.4, 1.7, k), 0, mix(1, -2.4, k), cam, 0.95, i === 1); }); }; },
  },
  { // 6b no attack
    a: F.but - 2, set: "wall",
    cam: (_f, t) => ({ pos: [mix(-0.4, 0.1, t), 1.9, mix(7.2, 6.2, t)], look: [0, 2.1, -2], fov: 46, focus: [0, 1.3, 0.3], blur: 3 }),
    build: (g) => { const l = new Person(g, LORD_M), a = [0, 1].map((i) => new Person(g, MODS[i])), up = Array.from({ length: 4 }, (_, i) => new Person(g, BOLS[i % 4]));
      return (f, _t, cam) => { const k = pop(f, F.attack - 3, 8); up.forEach((p, i) => p.front({ mode: "stand", expr: f < F.attack ? "fear" : "confused", look: f < F.attack ? 0 : i % 2 ? 1 : -1, blink: blink(f, i), seed: 3 + i }).at([-1.25, -0.42, 0.42, 1.25][i], WALL.walk + 0.45 + 0.04 * Math.sin(f * 0.3 + i), WALL.z, cam, 0.95));
        l.front({ mode: "stand", expr: f < F.attack ? "stern" : "sly", arm: f < F.attack ? undefined : "shrug", armK: k, armRaw: true, headTilt: 7 * k, talk: talk(f) * 0.6, seed: 5 }).at(0, 0, 0.5, cam, 1.08); a.forEach((p, i) => p.front({ mode: "stand", expr: f < F.attack ? "determined" : "puzzled", look: i ? -1 : 1, blink: blink(f, i), seed: 7 + i }).at(i ? 1.2 : -1.2, 0, -0.2, cam, 0.95)); }; },
  },
  { // 6c races under the wall
    a: F.held - 2, set: "wall",
    cam: (f, t) => ({ pos: [mix(-15, 0.4, t), 2.2, 8.0], look: [mix(-14.7, 0.4, t), 2.45, -3], fov: 48, focus: [mix(-15, 0.4, t), 1.4, 0.2], blur: 2, roll: 0.008 * Math.sin(f * 0.5) }),
    build: (g, _w, fx) => { const h = riders(g, 3, [THIEF, MODS[2], MODS[1]]), ux = [-18, -17, -16, -15, -14, -13, -12, -11, -10, -9, -8, -7, -6, -5, -1, 0, 1], up = Array.from({ length: 17 }, (_, i) => new Person(g, BOLS[i % 4])), fin = new Prop(g, 1500, 170, (p) => { p.poly([[10, 10], [1490, 10], [1490, 160], [10, 160]], "#fff", 14); for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { p.g.fillStyle = INK; p.g.fillRect(18 + i * 73.2, 18 + j * 67, 73.2, 67); } }); g.add(cyl(0.07, 0.07, 3.6, "#7a5238", -1.65, 1.8, -2.2, 8), cyl(0.07, 0.07, 3.6, "#7a5238", 1.65, 1.8, -2.2, 8));
      return (f, t, cam) => { fin.at(0, 3.45, -2.15, cam, 1.05); up.forEach((p, i) => p.front({ mode: "stand", expr: f < F.embar ? (["puzzled", "unamused", "confused", "annoyed"] as Expr[])[i % 4] : (["overwhelmed", "vexed", "cringe", "gloom"] as Expr[])[i % 4], flush: 0.7 * seg(f, F.embar - 4, F.embar + 10), look: Math.sin(f * 0.11) > 0 ? 1 : -1, blink: blink(f, i), seed: 3 + i }).at(ux[i] * 1.0, WALL.walk + (i > 13 ? 0.45 : 0.15), WALL.z, cam, 0.95));
        [2, 1, 0].forEach((i) => { const x = mix(-15, 0.4, t) + [mix(-0.9, 1.1, t), mix(0.9, -0.5, t), 0.2 * Math.sin(f * 0.07) - 1.3][i], z = [1.2, 0, -1.2][i]; gallop(h, f, cam, i, x, z, (["biggrin", "joy", "laugh"] as Expr[])[i], false, 1.2); fx.trail(f, x - 0.9, z + 0.3, 1, cam, 0.8, 5, i); }); }; },
  },
  { // 7a the well at dusk
    a: at("bucket") - 2, set: "wall",
    cam: (_f, t) => ({ pos: [mix(0.8, 0.2, t), 1.75, mix(6.6, 5.4, t)], look: [0.1, 1.3, 0], fov: 42, focus: [0, 1.2, 0.3], blur: 6, light: 1 }),
    build: (g, _w, fx) => { const w = grp(cyl(0.75, 0.8, 0.85, "#b9a58c", 0, 0.42, 0, 24), cyl(0.6, 0.6, 0.06, "#2c2630", 0, 0.86, 0, 24), box(0.12, 2.1, 0.12, "#7a5238", -0.68, 1.35, 0), box(0.12, 2.1, 0.12, "#7a5238", 0.68, 1.35, 0), box(1.7, 0.14, 0.14, "#7a5238", 0, 2.3, 0)); w.position.set(0.75, 0, -0.1); const roof = box(2, 0.12, 1.1, "#b4553a", 0, 2.55, 0); w.add(roof); g.add(w); const rope = cyl(0.02, 0.02, 0.75, "#d9c08a", 0.75, 1.95, 0.05, 6); g.add(rope);
      const b = new Prop(g, 260, 300, (p) => pail(p, 130, 180, 1)), h = new Person(g, THIEF);
      return (f, _t, cam) => { const k = seg(f, at("bucket") - 4, F.stole - 6), got = f >= F.stole + 2; b.mesh.visible = !got; rope.visible = !got; if (!got) b.at(0.75, 1.4, 0.1, cam, 1.05);
        const x = mix(-2.2, -0.35, k); if (!got) h.side({ mode: k < 1 ? "march" : "stand", phase: (f / 34) % 1, stride: 0.6, expr: "plotting", reach: seg(f, F.stole - 10, F.stole), seed: 4 }).at(x, 0, 0.5, cam, 1.0); else { const u = pop(f, F.stole + 2, 8); h.front({ mode: "stand", expr: f < F.bucket + 8 ? "biggrin" : "slygrin", ...HUG, look: Math.sin(f * 0.35) > 0 ? 1 : -1, headTilt: 4 * Math.sin(f * 0.35), seed: 4 }, (p) => { hug(1.1 + 0.25 * u)(p); hands(p); }).at(x, 0.12 * Math.max(0, 1 - u), 0.5, cam, 1.0);
          for (let i = 0; i < 6; i++) { const a = lin(f, F.stole + 2, F.stole + 20), q = i * 1.047; fx.put("star", x + 1.0 * a * Math.cos(q), 1.0 + 0.9 * a * Math.sin(q), 0.8, 0.26 * (1 - a), cam, 1 - a, i); } } }; },
  },
  { // 7b home, on horseback, bucket up high
    a: F.home - 2, set: "field",
    cam: (_f, t) => ({ pos: [0, 1.6, 7.2], look: [mix(0.1, -0.1, t), 1.7, 0], fov: 42, focus: [0, 1.5, 0.3], blur: 6, light: 1 }),
    build: (g, _w, fx) => { const h = riders(g, 1, [THIEF]), b = new Prop(g, 260, 300, (p) => pail(p, 130, 180, 1)); return (f, t, cam) => { const x = mix(0.5, -0.1, t); gallop(h, f, cam, 0, x, 0.3, "joy", true, 1.3, 1); b.at(x - 0.62, 2.35 + 0.08 * Math.sin(f * 0.42), 0.4, cam, 1.0, 0.15 * Math.sin(f * 0.42)); fx.trail(f, x + 0.9, 0.6, -1, cam, 0.9, 6); }; },
  },
  { // 8a peace
    a: at("end") - 2, set: "field",
    cam: (_f, t) => ({ pos: [mix(0.4, 0, t), 1.65, mix(6.6, 6.0, t)], look: [0, 1.3, 0], fov: 41, focus: [0, 1.3, 0.3], blur: 9 }),
    build: (g, _w, fx) => { const a = new Person(g, LORD_M), b = new Person(g, LORD_B); return (f, _t, cam) => { const k = seg(f, F.peace - 20, F.peace - 2), s = k >= 1 ? 26 * Math.sin((f - F.peace) * 0.7) * Math.exp(-(f - F.peace) / 30) : 0;
        a.front({ mode: "stand", expr: "fake_smile", handR: [mix(400, 536, k), mix(640, 560, k) + s], facing: 1, look: 1, seed: 5 }).at(-0.53, 0, 0.3, cam, 1.0); b.front({ mode: "stand", expr: "fake_smile", handL: [mix(200, 64, k), mix(640, 560, k) + s], facing: -1, look: -1, seed: 8 }).at(0.53, 0, 0.3, cam, 1.0); for (const d of [-1, 1]) fx.put("star", d * 0.35, 2.5, 0.4, 0.3 * pop(f, F.peace + 2, 8), cam, 1, d); }; },
  },
  { // 8b the castles go back
    a: F.gave - 2, set: "field",
    cam: (_f, t) => ({ pos: [mix(-0.2, 0.2, t), 1.7, 6.4], look: [0, 1.35, 0], fov: 41, focus: [0, 1.3, 0.4], blur: 9 }),
    build: (g, _w, fx) => { const a = new Person(g, LORD_M), b = new Person(g, LORD_B), c = [0, 1, 2].map(() => new Prop(g, 400, 420, toyCastle));
      return (f, _t, cam) => { const n = [0, 1, 2].map((i) => seg(f, F.gave + 6 + i * 9, F.gave + 18 + i * 9)), done = n[2] >= 1; a.front({ mode: "stand", expr: "annoyed", arm: "reach", armK: 1, facing: 1, look: 1, talk: talk(f) * 0.5, seed: 5 }).at(-0.95, 0, 0.1, cam, 1.0); b.front({ mode: "stand", expr: done ? "smug" : "delighted", handL: [190, 640], handR: [410, 640], look: -1, seed: 8 }).at(0.9, 0, 0.1, cam, 1.0);
        c.forEach((p, i) => p.at(mix(-0.4, 0.9, n[i]), mix(1.1, 0.72 + i * 0.3, n[i]) + 0.9 * Math.sin(n[i] * Math.PI), 0.6 + i * 0.02, cam, (i && n[i - 1] <= 0 ? 0 : 0.37), 0.03 * Math.sin(f * 0.3 + i))); if (done) puffs(fx, f, F.gave + 37, cam, 0.9, 0.7, 1, 3, 0.5); }; },
  },
  { // 8c but not the bucket
    a: F.not - 2, set: "field",
    cam: (f, t) => ({ pos: [0.2, 1.55, mix(5.6, 4.7, seg(t, 0, 0.6))], look: [0.2, 1.4, 0], fov: 40, focus: [0, 1.3, 0.3], blur: 11 }),
    build: (g, _w, fx) => { const h = new Person(g, THIEF), b = new Person(g, LORD_B); return (f, _t, cam) => { const r = seg(f, F.not, F.not + 8), n = pop(f, F.last - 2, 8); b.front({ mode: "stand", expr: n > 0 ? "vexed" : "smile", handL: [mix(200, 40, r) + 40 * n, 560], look: -1, facing: -1, seed: 8 }).at(1.0, 0, -0.2, cam, 0.98);
        h.front({ mode: "stand", expr: n > 0 ? "suspicious" : "shock", ...HUG, look: n > 0 ? 0 : 1, lean: -7 * n, headTilt: -5 * n, seed: 4 }, (p) => { hug(1.35)(p); hands(p); }).at(mix(-0.1, -0.22, n), 0, 0.5, cam, 1.05); if (n > 0) fx.put("bang", -0.95, 2.2, 0.6, 0.5 * n, cam, 1, 0.2); }; },
  },
  { // 9 the ask: now the emu has the bucket
    a: F.ask - 2, set: "field",
    cam: (_f, t) => ({ pos: [mix(0.25, 0, t), 1.55, mix(5.9, 5.0, t)], look: [0, 0.95, 0], fov: 44, focus: [0, 1.3, 0.3], blur: 9 }),
    build: (g, _w, fx) => { const e = new Emu(g, 1.1), b = new Prop(g, 260, 300, (p) => pail(p, 130, 180, 1)), h = new Person(g, THIEF); return (f, _t, cam) => { const n = pop(f, F.charger - 2, 8);
      h.front({ mode: "stand", expr: n > 0 ? "vexed" : "puzzled", look: -1, lean: -6 * n, blink: blink(f, 2), seed: 4 }).at(0.78, 0, -0.7, cam, 0.95);
      e.front({ mood: "smug", hat: "#b08f56", sway: 0.9 * Math.sin(f * 0.16), blink: blink(f) }).at(-0.5, 0, 0.1, cam, 1.0, false, 0.07 * n * Math.sin((f - F.charger) * 0.5)); b.at(0.12, 0.36, 0.7, cam, 1.1);
      if (n > 0) fx.put("bang", 0.28, 1.95, 0, 0.45 * n, cam, 1, 0.2); }; },
  },
];
export const WarOfTheBucket = makeFilm<Italy>(SHOTS, timing as never, (s) => new Italy(s, SHOTS.map((x) => x.set)), "#f3dcb8", 0.775, ["They stole", "a bucket &", "kept it"]);
export const KEYS = F;
