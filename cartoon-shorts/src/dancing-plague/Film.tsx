// "The City That Could Not Stop Dancing": every shot is keyed to the spoken words in voice/timing.json.
import * as THREE from "three";
import timing from "../../stories/dancing-plague/voice/timing.json";
import { blink, cues, drop, lin, makeFilm, mix, pop, seg, Shot as S, talk } from "../lib/film";
import { Crowd, dance, hop } from "../lib/dance";
import { Person, Art, cardMesh, stand } from "../lib/cards";
import { Emu } from "../lib/emu";
import { Expr, FrontOpts, Outfit, Pen } from "../lib/toon";
import { box, cyl, Fx, grp, rnd } from "../emu-war/world";
import { stage, Town, wagon } from "./town";

type Shot = S<Town> & { set: "street" | "square" | "country" };
const at = cues(timing as never);
const lady = (c: string, x: Partial<Outfit> = {}): Outfit => ({ jacket: c, dress: c, pants: "#3b3f52", boots: "#5a3b2a", hat: "bonnet", ...x });
const man = (c: string, x: Partial<Outfit> = {}): Outfit => ({ jacket: c, pants: "#5b4a3a", boots: "#4a3020", hbelt: "#5b3a28", ...x });
const HERO = lady("#c8453a"), HUSBAND = man("#4f7a5a", { hat: "straw", cap: "#8a5a34", beard: "#6b3f22" });
const FOLK: Outfit[] = [lady("#d9a441"), man("#3f6fb5", { hat: "straw" }), lady("#5a8fc2"), man("#8c3b4a", { hat: "cap", cap: "#5d7a3a" }), man("#b5653f", { hat: "hair", hair: "#6b3f22" }), lady("#7b5ac9"), man("#5d7a3a", { hat: "cap", cap: "#a8483c", moustache: "#4a3020" }), lady("#c25a7a")];
const DOC = (x: Partial<Outfit>): Outfit => ({ jacket: "#2f3246", dress: "#2f3246", pants: "#2f3246", boots: "#241726", hat: "straw", cap: "#8c2f3a", glasses: true, ...x });
const DOCS = [DOC({ beard: "#d8d2c4" }), DOC({ build: "stout", bigBeard: "#8a8378" }), DOC({ moustache: "#5a4632", cap: "#2f5f6a" })];
const MAYOR = man("#8c2f3a", { hat: "straw", cap: "#2f3246", buttons: "#e8c45a", sash: "#e8c45a", moustache: "#c9c4bc", build: "stout" });
const PLAYERS = [man("#d9a441", { hat: "cap", cap: "#c0353a" }), man("#4f78a8", { hat: "cap", cap: "#d9a441" }), man("#a8503c", { hat: "cap", cap: "#4f7a5a" })];
const TRANCE: Expr[] = ["dazed", "terror", "overwhelmed", "nervous", "tired"], FEAR: Expr[] = ["fear", "shock", "worried", "alarmed"];

/** drum, pipe, fiddle drawn in the player's hands */
const tune = (k: number, f: number): [FrontOpts, (p: Pen) => void] => {
  const s = Math.sin((f / 7.5) * Math.PI), q = Math.sin((f / 15) * Math.PI);
  if (k === 0) return [{ handR: [385, 590 - 55 * Math.max(0, s)], handL: [215, 590 - 55 * Math.max(0, -s)] }, (p) => { p.poly([[205, 640], [395, 640], [380, 770], [220, 770]], "#c0353a", 11); p.ell(300, 640, 96, 26, "#f6ead0", 11); p.stroke([[385, 590 - 55 * Math.max(0, s)], [330, 632 - 60 * Math.max(0, s)]], 13, "#8a5a34"); p.stroke([[215, 590 - 55 * Math.max(0, -s)], [270, 632 - 60 * Math.max(0, -s)]], 13, "#8a5a34"); }];
  if (k === 1) return [{ handR: [345, 500 + 10 * q], handL: [285, 560 + 10 * q] }, (p) => { p.line([[300, 392], [325, 640 + 10 * q]], "#e8c45a", 24); p.ell(327, 648 + 10 * q, 28, 13, "#c99a3a", 8); }];
  return [{ handR: [400 + 45 * q, 545 - 30 * q], handL: [150, 500] }, (p) => { p.line([[150, 498], [250, 470]], "#5b3a28", 18); p.ell(290, 470, 66, 38, "#b5652f", 11, 0, 360, -10); p.line([[215 + 45 * q, 400 - 30 * q], [400 + 45 * q, 545 - 30 * q]], "#f0dfb8", 8); }];
};
const notes = (fx: Fx, f: number, cam: THREE.Camera, x: number, y: number, z: number, n = 5, w = 2.2, s = 0.42) => { for (let i = 0; i < n; i++) { const a = (f / 42 + i / n) % 1; fx.put(i % 2 ? "note" : "note2", x + (rnd(i, 4) - 0.5) * w + 0.15 * Math.sin(f * 0.15 + i), y + 1.2 * a, z, s * Math.min(1, a * 6), cam, Math.min(1, 4 * (1 - a)), 0.3 * Math.sin(f * 0.12 + i)); } };
const puffs = (fx: Fx, f: number, a: number, cam: THREE.Camera, x: number, z: number, w: number, n = 6, s = 1.2) => { const u = lin(f, a, a + 20); if (f >= a) for (let i = 0; i < n; i++) fx.put("dust", x + ((i + 0.5) / n - 0.5) * w * (1 + 0.4 * u), 0.2 + 0.5 * u, z, s * (0.5 + u), cam, 0.8 * (1 - u), i); };

const F = {
  woman: at("hook", "a"), start: at("hook", "started"), stop: at("hook", "and", 1), husband: at("alone", "her"), dance1: at("alone", "she"), fall: at("alone", "collapsed"), morning: at("alone", "and"), up: at("alone", "got"), again: at("alone", "danced", 1),
  join: at("spread", "then"), join2: at("spread", "started"), days: at("spread", "within"), month: at("spread", "within", 1), blood: at("doctors", "they"), hot: at("doctors", "overheated"), cure: at("doctors", "and"), more: at("doctors", "more"),
  built: at("stage", "built"), paid: at("stage", "paid"), keep: at("stage", "to"), curse: at("curse", "the"), saint: at("curse", "curse"), even: at("curse", "and"), tore: at("ban", "tore"), banned: at("ban", "and"), music: at("ban", "music"),
  shrine: at("shoes", "took"), gave: at("shoes", "and"), red: at("shoes", "red"), slow: at("stop", "slowly"), stopped: at("stop", "stopped"), death: at("end", "danced"), later: at("end", "and"), nobody: at("end", "nobody"), why: at("end", "why"), began: at("end", "began"),
};

const SHOTS: Shot[] = [
  { // 1a cold open: a whole square dancing
    a: 0, set: "square",
    cam: (_f, t) => ({ pos: [mix(-1.2, 0.8, t), mix(3.6, 2.6, t), mix(10.5, 8.2, t)], look: [0, 1.2, -2], fov: 44, focus: [0, 1, 1.5], blur: 4 }),
    build: (g, _w, fx) => { const c = new Crowd(g, 70, FOLK, TRANCE, 0.85);
      return (f, _t, cam) => { c.each(f, cam, (i) => ({ x: ((i % 7) - 3) * 1.15 * (1 + 0.05 * Math.floor(i / 7)) + (Math.floor(i / 7) % 2) * 0.55, z: 2.2 - Math.floor(i / 7) * 1.5 + 0.5 * rnd(i) })); notes(fx, f, cam, 0, 2.3, 1.5, 4, 2.6); }; },
  },
  { // 1b one woman, an empty street; she starts
    a: F.woman - 3, set: "street",
    cam: (_f, t) => ({ pos: [mix(0.5, 0.1, t), 1.7, mix(8.2, 6.6, t)], look: [0, 1.2, 0], fov: 40, focus: [0, 1.1, 0.4], blur: 9 }),
    build: (g, _w, fx) => { const p = new Person(g, HERO);
      return (f, _t, cam) => { const k = seg(f, F.start - 4, F.start + 6), z = mix(-3.4, 0.4, seg(f, F.woman - 6, F.start - 2)), walk = f < F.start - 2;
        p.front(walk ? { mode: "stroll", phase: (f / 26) % 1, expr: "neutral", blink: blink(f), seed: 3 } : { ...dance(f, 0, k), expr: f < F.start + 14 ? "shock" : "confused", seed: 3 }).at(0, hop(f, 0, k), z, cam, 1.08);
        if (f > F.start) puffs(fx, f, F.start, cam, 0, 0.6, 1.2, 4, 0.5); }; },
  },
  { // 1c she cannot stop
    a: F.stop - 2, set: "street",
    cam: (f, t) => ({ pos: [0, 1.75, mix(4.5, 3.7, t)], look: [0, 1.42, 0], fov: 38, focus: [0, 1.5, 0], blur: 14, roll: 0.035 * Math.sin(f * 0.21) }),
    build: (g) => { const p = new Person(g, HERO); return (f, _t, cam) => { p.front({ ...dance(f, 0), expr: "terror", talk: 0.4 + 0.4 * Math.sin(f), seed: 3 }).at(0, hop(f), 0, cam, 1.08); }; },
  },
  { // 2a no music, a begging husband
    a: at("alone") - 3, set: "street",
    cam: (_f, t) => ({ pos: [mix(-0.4, 0.25, t), 1.7, mix(7.4, 6.5, t)], look: [0.1, 1.15, 0], fov: 40, focus: [0, 1.1, 0.3], blur: 9 }),
    build: (g, _w, fx) => { const p = new Person(g, HERO), h = new Person(g, HUSBAND);
      return (f, _t, cam) => { const k = seg(f, F.husband - 12, F.husband + 4);
        p.front({ ...dance(f, 0), expr: "nervous", seed: 3 }).at(mix(0, -0.55, k), hop(f), 0, cam, 1.02);
        h.front({ mode: "stand", expr: "cry", handR: [330, 470 + 14 * Math.sin(f * 0.6)], handL: [270, 470 + 14 * Math.sin(f * 0.6)], lean: -7, crouch: 0.35, talk: f > F.husband ? talk(f) : 0, look: -1, facing: -1, seed: 7 }).at(mix(3.4, 0.68, k), 0, 0.3, cam, 1.02);
        if (f < F.husband) { const s = pop(f, at("alone", "no"), 8); fx.put("quest", 0.85, 2.35, 0.2, 0.7 * s, cam, 1, 0.15); } }; },
  },
  { // 2b night: she drops
    a: F.dance1 - 3, set: "street",
    cam: (f, t) => ({ pos: [0.2, 1.8, mix(7.4, 6.4, t)], look: [0, mix(1.15, 0.85, seg(f, F.fall, F.fall + 12)), 0], fov: 40, focus: [0, 1, 0.3], blur: 8, light: mix(1, 2, seg(f, F.dance1, F.fall - 4)) }),
    build: (g, _w, fx) => { const p = new Person(g, HERO);
      return (f, _t, cam) => { const d = lin(f, F.fall, F.fall + 9) ** 2; p.front({ ...dance(f, 0, 1 - d), expr: d > 0 ? "dead" : "tired", seed: 3 }).at(mix(0, 0.95, d), hop(f, 0, 1 - d) + 0.3 * d, 0.2, cam, 1.02, false, d * 1.5); puffs(fx, f, F.fall + 8, cam, 0, 0.7, 2.6, 7, 0.9); }; },
  },
  { // 2c morning: up again
    a: F.morning - 2, set: "street",
    cam: (f, t) => ({ pos: [mix(-0.3, 0.1, t), mix(1.3, 1.7, t), mix(6.6, 6, t)], look: [0, mix(0.8, 1.2, seg(f, F.up - 6, F.up + 8)), 0], fov: 40, focus: [0, 1, 0.3], blur: 9 }),
    build: (g, _w, fx) => { const p = new Person(g, HERO);
      return (f, _t, cam) => { const u = pop(f, F.up, 9), k = seg(f, F.again - 5, F.again + 3), d = 1 - u; p.front({ ...dance(f, 0, k), expr: f < F.up - 14 ? "sleepy" : f < F.again ? "shock" : "terror", blink: f < F.up - 20, seed: 3 }).at(0.95 * d, hop(f, 0, k) + 0.3 * Math.max(0, d), 0.2, cam, 1.04, false, 1.5 * d); if (f >= F.up) puffs(fx, f, F.up, cam, 0, 0.6, 1.4, 4, 0.5); }; },
  },
  { // 3a the crowd stares, then joins
    a: at("spread") - 3, set: "street",
    cam: (_f, t) => ({ pos: [mix(0.4, -0.2, t), 2.0, mix(8.8, 7.6, t)], look: [0, 1.2, 0], fov: 42, focus: [0, 1.1, 0], blur: 7 }),
    build: (g) => { const h = new Person(g, HERO), q = [0, 1, 2, 3, 4].map((i) => new Person(g, FOLK[[1, 2, 4, 0, 6][i]]));
      return (f, _t, cam) => { h.front({ ...dance(f, 0), expr: "terror", seed: 3 }).at(0, hop(f), 0.9, cam, 0.98);
        q.forEach((p, i) => { const a = F.join2 + [6, 0, 30, 14, 60][i], k = seg(f, a, a + 7); p.front({ ...dance(f, i + 1, k), expr: k > 0 ? (f < a + 14 ? "shock" : "terror") : f > F.join ? "worried" : "puzzled", look: k > 0 ? 0 : [1, 1, 0, -1, -1][i], blink: blink(f, i), seed: 4 + i }).at([-1.35, -0.85, 0.05, 0.9, 1.4][i], hop(f, i + 1, k), [0.1, -0.9, -1.5, -0.9, 0.1][i], cam, 0.95); }); }; },
  },
  { // 3b more than thirty
    a: F.days - 2, set: "street",
    cam: (_f, t) => ({ pos: [mix(-0.6, 0.3, t), mix(3.6, 4.6, t), mix(9, 10.5, t)], look: [0, 0.9, -2.5], fov: 44, focus: [0, 1, 0], blur: 5 }),
    build: (g, _w, fx) => { const c = new Crowd(g, 36, [HERO, ...FOLK], TRANCE, 0.8);
      return (f, _t, cam) => c.each(f, cam, (i) => { const a = F.days + i * 1.3 - 8, x = ((i % 4) - 1.5) * 1.05 + (Math.floor(i / 4) % 2) * 0.4, z = 1.8 - Math.floor(i / 4) * 1.35; if (i % 3 === 0) puffs(fx, f, a, cam, x, z + 0.1, 0.5, 1, 0.5); return { x, z, s: 0.95 * pop(f, a, 8) }; }); },
  },
  { // 3c as many as four hundred
    a: F.month - 2, set: "square",
    cam: (_f, t) => ({ pos: [mix(-2, 1, t), mix(6, 13.5, t), mix(12, 19, t)], look: [0, mix(1, 0.5, t), mix(-2, -6, t)], fov: 46, focus: [0, 1, -3], blur: 2 }),
    build: (g) => { const c = new Crowd(g, 400, FOLK, TRANCE, 0.5);
      return (f, _t, cam) => c.each(f, cam, (i) => { const r = Math.floor(i / 20); return { x: ((i % 20) - 9.5) * 1.12 + (r % 2) * 0.5, z: 5.5 - r * 1.35 + 0.4 * rnd(i), s: 0.95 * pop(f, F.month + 24 * rnd(i, 2) + r * 0.6 - 10, 8) }; }); },
  },
  { // 4a the doctors, and the overheated blood
    a: at("doctors") - 3, set: "square",
    cam: (f, t) => ({ pos: [mix(0.3, 0, t), 1.65, mix(7.2, 6.4, t)], look: [0, mix(1.15, 1.5, seg(f, F.blood - 4, F.blood + 8)), 0], fov: 40, focus: [0, 1.2, 0.2], blur: 11 }),
    build: (g) => { const d = DOCS.map((o) => new Person(g, o)), a = new Art(420, 620, 1.3), geo = new THREE.PlaneGeometry(1.15, 1.7), board = cardMesh(geo, a.mat); g.add(board);
      return (f, _t, cam) => { const k = pop(f, F.blood - 2, 10), h = Math.round(20 * seg(f, F.hot - 6, F.hot + 22)) / 20;
        d.forEach((p, i) => p.front({ mode: "stand", expr: f < F.blood ? (["thinking", "puzzled", "skeptic"] as Expr[])[i] : (["determined", "smug", "stern"] as Expr[])[i], arm: i === 0 && f >= F.blood ? "up" : i === 1 ? "chest" : undefined, armK: 1, prop: i === 2 ? "magnifier" : null, reach: i === 2 ? 0.8 : 0, talk: i === 1 && f >= F.blood ? talk(f) : 0, lean: 2 * Math.sin(f * 0.1 + i), headTilt: 4 * Math.sin(f * 0.09 + i * 2), blink: blink(f, i), seed: 3 + i * 2 }).at([-0.98, 0, 0.98][i], 0, [0.2, -0.1, 0.2][i], cam, 0.97));
        a.draw("b" + h + (h >= 1 ? f % 6 < 3 : ""), (p) => { p.poly([[25, 25], [395, 25], [395, 595], [25, 595]], "#f6ead0", 14);
          const body = (c: string) => { p.ell(210, 135, 58, 60, c, 9); p.poly([[150, 215], [270, 215], [330, 380], [295, 392], [262, 310], [258, 400], [268, 555], [222, 555], [210, 430], [198, 555], [152, 555], [162, 400], [158, 310], [125, 392], [90, 380]], c, 9); }; body("#fbeadf");
          p.clip([[0, 600 - 560 * h], [420, 600 - 560 * h], [420, 620], [0, 620]], () => body("#e2402c"));
          if (h >= 1) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) p.stroke([[210 + s * 75, 70 + i * 34], [210 + s * (108 + (f % 6 < 3 ? 12 : 0)), 52 + i * 36]], 11, "#e8862a"); });
        board.visible = k > 0.02; stand(board, 0, 2.85, -0.35, cam, Math.max(0.01, k)); }; },
  },
  { // 4b the cure
    a: F.cure - 2, set: "square",
    cam: (f, t) => ({ pos: [0, 1.6, mix(5.4, 4.8, t) + 1.5 * seg(f, F.more - 3, F.more + 6)], look: [0, 1.3, 0], fov: 38, focus: [0, 1.3, 0.2], blur: 12 }),
    build: (g, _w, fx) => { const d = DOCS.map((o) => new Person(g, o));
      return (f, _t, cam) => { const k = seg(f, F.more - 2, F.more + 5); [0, 2, 1].forEach((i) => d[i].front({ ...(k > 0 ? dance(f, i === 1 ? 1 : i * 2, k) : { mode: "stand" as const, lean: 2 * Math.sin(f * 0.1 + i) }), expr: k > 0 ? "delighted" : i === 1 ? "idea" : "aha", look: k > 0 ? 0 : [1, 0, -1][i], talk: i === 1 ? talk(f) : 0, seed: 3 + i * 2 }).at([-0.98, 0, 0.98][i], hop(f, i, k), [-0.3, 0.3, -0.3][i], cam, 0.97)); if (k > 0) notes(fx, f - F.more, cam, 0, 2.0, 0.6, 6, 2.6, 0.5); }; },
  },
  { // 5a a stage, then a band
    a: at("stage") - 3, set: "square",
    cam: (_f, t) => ({ pos: [mix(0.8, 0, t), 2.3, mix(10, 8.8, t)], look: [0, 1.55, 0], fov: 42, focus: [0, 1.6, 0.6], blur: 7 }),
    build: (g, _w, fx) => { const s = stage(), p = PLAYERS.map((o) => new Person(g, o)); g.add(s);
      return (f, _t, cam) => { s.position.y = Math.max(0, drop(f, F.built + 4, 7)); puffs(fx, f, F.built + 4, cam, 0, 1.8, 6, 8, 1.4);
        p.forEach((q, i) => { const a = F.paid + i * 9, [o, x] = tune(i, f), on = f > a - 9; q.mesh.visible = on; if (on) { q.front({ mode: "stand", expr: (["joy", "whistle", "smile_closed"] as Expr[])[i], ...o, headTilt: 7 * Math.sin((f / 15) * Math.PI + i), seed: 3 + i * 2 }, x).at((i - 1) * 1.15, 0.8 + Math.max(0, drop(f, a, 5)), 0.6, cam, 0.95); puffs(fx, f, a, cam, (i - 1) * 1.15, 1.5, 0.9, 3, 0.6); } });
        if (f > F.paid + 20) notes(fx, f, cam, 0, 2.9, 0.9, 5, 2.8, 0.5); }; },
  },
  { // 5b keep moving
    a: F.keep - 2, set: "square",
    cam: (f, t) => ({ pos: [mix(-0.6, 0.6, t), 2.4, 8.2], look: [0, 1.65, 0], fov: 42, focus: [0, 1.7, 1], blur: 8, roll: 0.02 * Math.sin(f * 0.21) }),
    build: (g, _w, fx) => { const d = [HERO, FOLK[1]].map((o) => new Person(g, o)), p = PLAYERS.map((o) => new Person(g, o)); g.add(stage());
      return (f, _t, cam) => { p.forEach((q, i) => { const [o, x] = tune(i, f); q.front({ mode: "stand", expr: "joy", ...o, headTilt: 7 * Math.sin((f / 15) * Math.PI + i), seed: 3 + i * 2 }, x).at((i - 1) * 1.4, 0.8, -0.9, cam, 0.95); });
        d.forEach((q, i) => q.front({ ...dance(f, i), expr: (["tired", "overwhelmed", "pained"] as Expr[])[i], flush: 0.5, seed: 3 + i }).at((i - 0.5) * 1.35, 0.8 + hop(f, i), 0.9, cam, 0.92)); notes(fx, f, cam, 0, 3, -0.6, 5, 3.4, 0.5); }; },
  },
  { // 6a it backfired: an angry saint over the roofs
    a: at("curse") - 3, set: "square",
    cam: (f, t) => ({ pos: [0, mix(2.0, 1.5, seg(f, F.saint - 14, F.saint)), mix(8.6, 8.0, t)], look: [0, mix(1.3, 2.3, seg(f, F.saint - 14, F.saint)), 0], fov: 44, focus: [0, 1.2, 0.3], blur: 3, light: seg(f, F.curse, F.saint) }),
    build: (g) => { const q = [0, 1, 2, 3, 4].map((i) => new Person(g, FOLK[[3, 0, 1, 5, 6][i]]));
      const v = new Person(g, { jacket: "#f0dfb8", dress: "#f0dfb8", pants: "#c9b48a", boots: "#c9b48a", hat: "hair", hair: "#8a6a4a", bigBeard: "#8a6a4a", sash: "#c0353a" }), halo = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.22, 12, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.5, 0.6), fog: false })); g.add(halo);
      return (f, _t, cam) => { const k = seg(f, F.saint - 12, F.saint + 6), y = mix(-14, 1.8, k); v.mesh.visible = halo.visible = k > 0; v.front({ mode: "stand", expr: "furious", arm: "fist", armK: 0.8 + 0.2 * Math.sin(f * 0.4), seed: 6 }).at(0, y - 3, -17, cam, 6.4); halo.position.set(0, y + 8.4, -17.6);
        q.forEach((p, i) => p.front({ mode: "stand", expr: f < F.curse ? "puzzled" : FEAR[i % 4], handR: f > F.saint ? [370, 330] : undefined, handL: f > F.saint ? [230, 330] : undefined, lean: 2 * Math.sin(f * 0.5 + i), crouch: 0.3 * k, blink: blink(f, i), seed: 4 + i }).at((i - 2) * 0.72, 0, i % 2 ? -0.5 : 0.4, cam, 0.9)); }; },
  },
  { // 6b even more join in
    a: F.even - 2, set: "square",
    cam: (_f, t) => ({ pos: [mix(0.8, -0.5, t), mix(2.2, 3.4, t), mix(8, 10, t)], look: [0, 1.2, -1.5], fov: 44, focus: [0, 1, 0.5], blur: 5, light: 1 }),
    build: (g, _w, fx) => { const c = new Crowd(g, 63, FOLK, ["terror", "fear", "shock", "overwhelmed"], 0.85); return (f, _t, cam) => c.each(f, cam, (i) => { const r = Math.floor(i / 7), a = F.even + r * 4 - 8 + 5 * rnd(i), x = ((i % 7) - 3) * 1.1 + (r % 2) * 0.5, z = 1.8 - r * 1.5; if (i % 4 === 0) puffs(fx, f, a + 4, cam, x, z + 0.1, 0.5, 1, 0.6); return { x, z, s: 0.95 * pop(f, a, 8) }; }); },
  },
  { // 7a the stage comes down
    a: at("ban") - 3, set: "square",
    cam: (f, t) => ({ pos: [mix(-0.8, -0.2, t), 2.1, 9.2], look: [0, 1.35, 0], fov: 42, focus: [0, 1, 0.6], blur: 6, roll: f > F.tore && f < F.tore + 14 ? 0.02 * Math.sin(f * 2.2) : 0 }),
    build: (g, _w, fx) => { const s = stage(), p = PLAYERS.map((o) => new Person(g, o)), parts = s.userData.parts as THREE.Mesh[], base = parts.map((m) => m.position.clone()); g.add(s);
      return (f, _t, cam) => { const u = Math.max(0, f - F.tore) / 30, fall = Math.min(1, u * 2.6) ** 2;
        parts.forEach((m, i) => { const vx = (rnd(i, 1) - 0.5) * 5, vy = 3 + 3 * rnd(i, 2), y = base[i].y + vy * u - 9 * u * u; m.position.set(base[i].x + vx * Math.min(u, 0.75), Math.max(0.08 + 0.05 * (i % 4), y), base[i].z + (rnd(i, 3) - 0.3) * 2.5 * Math.min(u, 0.75)); const r = Math.min(u, 0.75); m.rotation.set(r * (rnd(i, 4) - 0.5) * 1.2, r * (rnd(i, 5) - 0.5) * 4, r * (rnd(i, 6) - 0.5) * 1.2); });
        p.forEach((q, i) => { const [o, x] = tune(i, f < F.tore ? f : F.tore); q.front({ mode: "stand", expr: f < F.tore ? "joy" : f < F.tore + 22 ? "shock" : "sad", ...o, seed: 3 + i * 2 }, x).at((i - 1) * 1.15, 0.8 * (1 - fall), 0.5, cam, 0.95, false, f > F.tore ? 0.12 * Math.sin(u * 14 + i) * Math.exp(-u * 3) : 0); });
        puffs(fx, f, F.tore + 8, cam, 0, 1.9, 6.4, 9, 1.8); }; },
  },
  { // 7b banned
    a: F.banned - 2, set: "square",
    cam: (_f, t) => ({ pos: [mix(0.3, 0, t), 1.65, mix(6.2, 5.6, t)], look: [0.1, 1.3, 0], fov: 40, focus: [0, 1.3, 0.4], blur: 9 }),
    build: (g) => { const m = new Person(g, MAYOR), h = new Person(g, FOLK[4]), a = new Art(440, 440, 1.2), sign = cardMesh(new THREE.PlaneGeometry(1.15, 1.15), a.mat), pole = box(0.09, 2.2, 0.06, "#7a5238", 0, 1.1, 0), s = grp(pole); g.add(sign, s);
      a.draw("no", (p) => { p.ell(220, 220, 185, 185, "#fff7e6", 14); p.ell(170, 292, 48, 36, "#241726", 0, 0, 360, -20); p.stroke([[212, 280], [212, 120]], 16); p.poly([[212, 112], [292, 150], [292, 200], [212, 165]], "#241726", 6); p.g.lineWidth = 36; p.g.strokeStyle = "#d8322a"; p.g.beginPath(); p.g.arc(220, 220, 162, 0, 7); p.g.moveTo(106, 106); p.g.lineTo(334, 334); p.g.stroke(); });
      return (f, _t, cam) => { const y = Math.max(0, drop(f, F.banned + 12, 5)); s.position.set(0.62, y, 0.1); stand(sign, 0.62, 2.45 + y, 0.2, cam, 1);
        m.front({ mode: "stand", expr: "stern", prop: "scroll", talk: talk(f), headTilt: 3 * Math.sin(f * 0.2), blink: blink(f), seed: 5 }).at(-0.5, 0, 0.5, cam, 1.05);
        const look = f > F.music && f < F.music + 14; h.front({ ...dance(f, 1, look ? 0 : 1), expr: look ? "awkward" : "dazed", seed: 8 }).at(0.2, look ? 0 : hop(f, 1), -2.6, cam, 0.95); }; },
  },
  { // 8a the wagon
    a: at("shoes") - 3, set: "street",
    cam: (_f, t) => ({ pos: [mix(-0.3, 0.3, t), 2.2, 11.6], look: [0, 1.45, 0], fov: 42, focus: [0, 1.4, 0.6], blur: 7 }),
    build: (g, _w, fx) => { const w = wagon(), d = [FOLK[0], HERO, FOLK[3]].map((o) => new Person(g, o)), q = new Person(g, HUSBAND); g.add(w);
      return (f, t, cam) => { const x = mix(-0.1, -0.9, t), b = 0.04 * Math.abs(Math.sin(f * 0.45)); w.position.set(x, b, 0.3); (w.userData.wheels as THREE.Object3D[]).forEach((o) => (o.rotation.z = f * 0.07));
        d.forEach((p, i) => p.front({ ...dance(f, i), expr: TRANCE[i], seed: i === 1 ? 3 : 4 + i }).at(x + (i - 1) * 0.92, 0.86 + b + hop(f, i), 0.25, cam, 0.9));
        q.side({ mode: "push", phase: (f / 26) % 1, expr: "pained", pose: 0.7 + 0.2 * Math.sin(f * 0.25), sweat: (f % 20) / 20, seed: 7 }).at(x + 2.35, 0, 0.6, cam, 0.95, true); fx.trail(f, x + 1.4, 1.2, -1, cam, 0.4, 5); }; },
  },
  { // 8b the shrine
    a: F.shrine - 2, set: "country",
    cam: (_f, t) => ({ pos: [mix(0.8, 0.2, t), 1.9, mix(11.4, 10.2, t)], look: [0, 2.0, -1], fov: 42, focus: [0, 1.3, 0], blur: 6, light: 1 }),
    build: (g) => { const C = "#d9c3a0", D = "#b89a78", ch = grp(box(4.4, 0.3, 2.4, D, 0, 0.15, 0), box(0.5, 3.2, 0.5, C, -1.8, 1.8, 0.7), box(0.5, 3.2, 0.5, C, 1.8, 1.8, 0.7), box(4.2, 3.2, 0.4, D, 0, 1.8, -0.9), box(4.6, 0.35, 2.4, C, 0, 3.5, 0)); const roof = new THREE.Mesh(new THREE.ConeGeometry(3, 1.7, 4), new THREE.MeshStandardMaterial({ color: "#9c4a38", roughness: 1 })); roof.rotation.y = Math.PI / 4; roof.position.y = 4.5; roof.scale.z = 0.7; ch.add(roof, box(0.14, 1, 0.14, "#e8c45a", 0, 5.7, 0), box(0.6, 0.14, 0.14, "#e8c45a", 0, 5.85, 0)); ch.position.z = -3; g.add(ch);
      for (let i = 0; i < 8; i++) { const x = (i - 3.5) * 0.5, c = cyl(0.05, 0.05, 0.3, "#f6ead0", x, 0.45, -1.95, 8), fl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.9, 0.7) })); fl.position.set(x, 0.68, -1.95); fl.scale.y = 1.6; g.add(c, fl); }
      const st = new Person(g, { jacket: "#c9a87a", dress: "#c9a87a", pants: "#a88a60", boots: "#a88a60", hat: "hair", hair: "#a07c50", bigBeard: "#a07c50", skin: "#d9ba8c" }), d = [FOLK[3], HERO, FOLK[0]].map((o) => new Person(g, o));
      return (f, _t, cam) => { st.front({ mode: "stand", expr: "stern", arm: "chest", armK: 1, seed: 6 }).at(0, 0.95, -3.1, cam, 1.0); d.forEach((p, i) => p.front({ ...dance(f, i), expr: TRANCE[i], seed: i === 1 ? 3 : 5 + i }).at((i - 1) * 1.02, hop(f, i), 0.3, cam, 0.9)); }; },
  },
  { // 8c red shoes
    a: F.gave - 2, set: "country",
    cam: (_f, t) => ({ pos: [mix(0.2, 0, t), 0.6, mix(2.9, 2.5, t)], look: [0, 0.22, 0.3], fov: 38, focus: [0, 0.2, 0.3], blur: 12, light: 1 }),
    build: (g, _w, fx) => { const p = new Person(g, man("#4f78a8", { build: "tall" }));
      return (f, _t, cam) => { const on = f >= F.red - 1, u = pop(f, F.red - 1, 9), k = lin(f, F.red, F.red + 20), c = on ? "#e0202a" : "#6a4a34", s = on ? 0.8 + 0.4 * u : 1;
        p.o = { ...p.o, boots: c, hat: on ? null : undefined };
        p.front({ ...dance(f, 0, 0.8), expr: "tired", seed: 4 }, (q) => { for (const d of [-1, 1]) { q.ell(300 + d * 68, 952, 48 * s, 25 * s, c, 9); q.ell(300 + d * 62, 940, 16 * s, 6 * s, on ? "#ff9a90" : "#94694a", 0); } }).at(0, hop(f, 0, 0.7), 0.3, cam);
        if (on) for (let j = 0; j < 9; j++) { const a = (j / 9) * 6.28; fx.put("star", 0.62 * k * Math.cos(a), 0.12 + 0.5 * k * Math.abs(Math.sin(a)), 0.5, 0.17 * (1 - k * 0.4), cam, 1 - k, j); } }; },
  },
  { // 9 it stops
    a: at("stop") - 3, set: "country",
    cam: (_f, t) => ({ pos: [0, 1.75, mix(7.2, 6.4, t)], look: [0, 1.2, 0], fov: 40, focus: [0, 1.2, 0.3], blur: 9, light: 1 }),
    build: (g) => { const o = [FOLK[3], HERO, FOLK[0]].map((x) => ({ ...x, boots: "#e0202a" })), d = o.map((x) => new Person(g, x));
      return (f, _t, cam) => d.forEach((p, i) => { const k = 1 - seg(f, F.slow - 6 + i * 4, F.stopped - 6 + i * 3), a = F.stopped + i * 3; p.front({ ...dance(f, i, k), expr: k > 0.35 ? "tired" : f < a + 8 ? "confused" : (["relief", "relief_open", "cry"] as Expr[])[i], blink: blink(f, i), seed: i === 1 ? 3 : 5 + i }).at((i - 1) * 1.0, hop(f, i, k), i === 1 ? 0.5 : 0, cam, 0.97); }); },
  },
  { // 10a the chronicler
    a: at("end") - 3, set: "street",
    cam: (_f, t) => ({ pos: [mix(-0.4, 0, t), 1.6, mix(6, 5.2, t)], look: [0, 1.2, 0], fov: 40, focus: [0, 1.25, 0.2], blur: 11, light: 2 }),
    build: (g) => { const m = new Person(g, { jacket: "#6a4a3a", dress: "#6a4a3a", pants: "#4a3020", boots: "#241726", hat: "straw", cap: "#4a3a5a", bigBeard: "#d8d2c4", glasses: true }), lamp = new THREE.PointLight("#ffb050", 4.5, 8), pr = [-1, 1].map((s) => grp(box(0.17, 0.09, 0.36, "#e0202a", s * 0.13, 0.05, 0), box(0.17, 0.13, 0.17, "#c01822", s * 0.13, 0.1, -0.1)));
      lamp.position.set(0.7, 1.7, 1.6); pr[0].position.set(-0.68, 0, 0.8); pr[1].position.set(0.74, 0, 0.6); pr[1].rotation.y = 0.5; g.add(lamp, ...pr);
      return (f, _t, cam) => { m.front({ mode: "stand", expr: f < F.death ? "suspicious" : "worried", prop: "scroll", talk: talk(f), headTilt: 3 * Math.sin(f * 0.12), lean: 1.5 * Math.sin(f * 0.08), blink: blink(f), seed: 6 }).at(0, 0, 0.2, cam, 1.05); }; },
  },
  { // 10b the emu has no idea either; then his foot starts
    a: F.later - 2, set: "street",
    cam: (f, t) => ({ pos: [mix(0.4, 0, t), 1.6, mix(5.9, 5.1, t)], look: [0, 1.3, 0], fov: 40, focus: [0, 1.3, 0.2], blur: 10, roll: f > F.why ? 0.02 * Math.sin((f / 15) * Math.PI) : 0 }),
    build: (g, _w, fx) => { const e = new Emu(g, 1.1);
      return (f, _t, cam) => { const k = seg(f, F.why + 2, F.began + 8), b = (f / 15) * Math.PI; e.front({ mood: f > F.why + 6 ? "shock" : "smug", hat: "#b08f56", sway: 0.5 * Math.sin(f * 0.08) + 2.2 * k * Math.sin(b), blink: k < 0.1 && blink(f) }).at(0.12 * k * Math.sin(b), 0.2 * k * Math.abs(Math.sin(b)), 0.2, cam, 1.0, false, 0.12 * k * Math.sin(b));
        if (f < F.why + 6) for (let i = 0; i < 3; i++) fx.put("quest", [-0.85, 0.9, 0.55][i], [2.1, 1.75, 2.55][i] + 0.05 * Math.sin(f * 0.15 + i), 0.1, 0.55 * pop(f, F.nobody + i * 6, 8), cam, 1, 0.25 * Math.sin(f * 0.1 + i)); else notes(fx, f, cam, 0, 1.9, 0.5, 5, 2.4, 0.42); }; },
  },
];
export const DancingPlague = makeFilm<Town>(SHOTS, timing as never, (s) => new Town(s, SHOTS.map((x) => x.set)), "#f3dcb8", 0.775, ["They could", "not stop", "dancing"]);
export const KEYS = F;
