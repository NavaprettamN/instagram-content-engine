// "The British Grew a Hedge Across India": a table map and a green plain cut in two by a thorn hedge, keyed to voice/timing.json.
import * as THREE from "three";
import timing from "../../stories/great-hedge/voice/timing.json";
import { blink, cues, lin, makeFilm, mix, pop, seg, Shot, talk } from "../lib/film";
import { Person } from "../lib/cards";
import { Emu } from "../lib/emu";
import { INK, Outfit } from "../lib/toon";
import { rnd } from "../emu-war/world";
import { rain } from "../emu-war-long/props";
import { Prop, Troop } from "../war-of-the-bucket/war";
import { ant, board, book, fries, heap, Hedge, Land, lens, MapHedge, mapTable, sack, sapling, shaker } from "./set";

const at = cues(timing as never), BROWN = "#c99067", P = Math.PI;
const BRIT: Outfit = { jacket: "#b8433a", pants: "#efe6cf", boots: INK, hat: "tophat", tie: "#27477c", buttons: "#e8c45a", moustache: "#8a5a2c", build: "stout" };
const man = (jacket: string, cap: string, x: Partial<Outfit> = {}): Outfit => ({ jacket, pants: "#f3ead6", boots: "#7a3a2a", hat: "turban", cap, skin: BROWN, moustache: "#2a1c20", ...x });
const GUARD = [man("#a08a52", "#c8342f", { hbelt: "#6e4524" }), man("#a08a52", "#27477c", { hbelt: "#6e4524", build: "tall" }), man("#a08a52", "#e39a2c", { hbelt: "#6e4524", build: "stout" })];
const SMUG = [man("#5a4a7a", "#2f8a6a"), man("#2f6f8a", "#e39a2c", { build: "tall" })];
const LONDON: Outfit = { jacket: "#4a6a8a", pants: "#6a5a4a", boots: INK, hat: "hair", hair: "#d9d3c8", tie: "#c0353a", buttons: "#fff6e0" } as Outfit;
const q = (n: number) => n.toFixed(2);
const F = { it: at("hook", "it"), thousand: at("hook", "thousand"), other: at("tax", "other"), cheap: at("tax", "cheap"), taxed: at("tax", "taxed"), inn: at("thorns", "in"), twelve: at("thorns", "twelve"), fourteen: at("thorns", "fourteen"), from: at("men", "from"), storms: at("ants", "storms"),
  some: at("over", "some"), threw: at("over", "threw"), top: at("over", "top"), gave: at("quit", "gave"), and: at("quit", "and"), then: at("forgot", "then"), old: at("forgot", "old"), went: at("forgot", "and"), a: at("found", "a"), bump: at("found", "bump"), fries: at("ask", "fries") };

const SHOTS: Shot<Land>[] = [
  { // 1a the map: a hedge grows right across it behind an official with a tree
    a: 0, set: "table",
    cam: (_f, t) => ({ pos: [mix(0.3, -0.1, t), mix(7.6, 6.7, t), mix(7.8, 6.6, t)], look: [0.05, 0.1, mix(-1.75, -1.5, t)], fov: 47, focus: [0, 0, -0.8], blur: 4 }),
    build: (g) => { mapTable(g); const h = new MapHedge(g), b = new Person(g, BRIT), c = new Prop(g, 600, 600, sapling); return (f, _t, cam) => { const k = mix(0.42, 1, lin(f, 0, F.it - 8)), p = h.grow(k); b.front({ mode: "stand", expr: "delighted", handR: [470, 430 + 30 * Math.sin(f * 0.6)], handL: [390, 470 + 30 * Math.sin(f * 0.6)], look: 1, seed: 5 }).at(p.x + 0.1, 0.07 * Math.abs(Math.sin(f * 0.45)), p.z + 0.3, cam, 0.92); c.at(p.x + 0.62, 0.95 + 0.06 * Math.sin(f * 0.6), p.z + 0.45, cam, 0.55, 0.12 * Math.sin(f * 0.6)); }; },
  },
  { // 1b it goes on and on
    a: F.it - 2,
    cam: (_f, t) => ({ pos: [mix(-2.2, -3.4, t), mix(1.6, 8.5, seg(t, 0, 0.9)), mix(8, 11, t)], look: [mix(0, 0.6, t), mix(1.6, 0.4, t), mix(-3, -16, t)], fov: 48, focus: [0, 1.5, 0], blur: 2 }),
    build: (g) => { const h = new Hedge(g, 26, 3.4, 2.2, 1500, 0.42).at(0.9, 0, -4, P / 2), far = new Hedge(g, 190, 3.4, 2.2, 3200, 0.72, false, 0.3).at(0.9, 0, -110, P / 2), m = [0, 1, 2, 3, 4].map((i) => new Person(g, GUARD[i % 3])); void h; void far; return (f, _t, cam) => m.forEach((o, i) => o.front({ mode: "stand", expr: "stern", arm: "hips", armK: 1, blink: blink(f, i), seed: 3 + i }).at(-1.1, 0, 3 - i * 6, cam, 1)); },
  },
  { // 2 no salt past here
    a: at("why") - 2,
    cam: (_f, t) => ({ pos: [mix(0.3, 0, t), 2.0, mix(9.2, 7.6, t)], look: [0, 1.75, 0], fov: 42, focus: [0, 1.3, 0.6], blur: 6 }),
    build: (g) => { new Hedge(g, 14, 3.3, 1.8, 1100).at(0, 0, -2.4); const s = new Person(g, SMUG[0]), k = new Prop(g, 600, 600, sack), u = new Person(g, GUARD[0]), b = new Prop(g, 600, 600, board(["NO", "SALT"], "#f3dfae", "#c0353a")), a0 = at("why") - 2; return (f, _t, cam) => { const v = seg(f, a0, a0 + 26), st = v >= 1; b.at(0.75, 2.75, -0.9, cam, 1.35); u.front({ mode: "stand", expr: "stern", handR: [180, 380], handL: [60, 420], look: -1, seed: 4 }).at(0.95, 0, 0.8, cam, 1.12); const x = mix(-3.1, -0.85, v); s.front({ mode: "stand", expr: st ? "shock" : "content", handR: [440, 470], handL: [160, 470], look: 1, lean: st ? -6 : 5, seed: 7 }).at(x, st ? 0 : 0.08 * Math.abs(Math.sin(f * 0.5)), 0.8, cam, 1.1); k.at(x, 1.02, 1.05, cam, 0.72, st ? 0.05 * Math.sin(f) : 0); }; },
  },
  { // 3 cheap on one side, taxed on the other
    a: at("tax") - 2,
    cam: (f, t) => { const u = seg(f, F.other - 10, F.other + 10); return { pos: [mix(-1.5, 1.5, u), mix(3.0, 2.6, t), mix(9.2, 8.8, t)], look: [mix(-1.15, 1.15, u), 1.65, -0.5], fov: 42, focus: [0, 1.3, 0.8], blur: 5 }; },
    build: (g, _w, fx) => { new Hedge(g, 16, 3.0, 1.0, 1100).at(0, 0, -7.4, P / 2); const h = [0, 1].map(() => new Prop(g, 600, 600, heap)), b = [new Prop(g, 600, 600, board(["CHEAP"], "#bfe08a")), new Prop(g, 600, 600, board(["TAX"], "#f0a08a"))], s = new Person(g, SMUG[1]), o = new Person(g, BRIT);
      return (f, _t, cam) => { h[0].at(-1.9, 0.62, 0.9, cam, 1.15); h[1].at(2.15, 0.36, 1.0, cam, 0.6); b[0].at(-2.05, 2.3, -0.6, cam, 1.15 * pop(f, F.cheap - 4, 9)); b[1].at(2.05, 2.3, -0.6, cam, 1.15 * pop(f, F.taxed - 5, 9)); s.front({ mode: "stand", expr: "joy", arm: "up", armK: 0.7 + 0.3 * Math.sin(f * 0.35), blink: blink(f), seed: 6 }).at(-0.95, 0, 0.6, cam, 1.05); o.front({ mode: "stand", expr: f > F.taxed ? "smug" : "stern", arm: "reach", armK: 1, facing: 1, look: 1, talk: f > F.other ? talk(f) : 0, seed: 5 }).at(1.0, 0, 0.6, cam, 1.12); for (let i = 0; i < 5; i++) if (f > F.taxed) { const a = ((f - F.taxed) / 26 + i / 5) % 1; fx.put("star", 1.9 + (rnd(i) - 0.5) * 0.9, 0.6 + 1.3 * a, 1.2, 0.26 * Math.sin(a * P), cam, 1, i); } }; },
  },
  { // 4a so they planted thorns
    a: at("thorns") - 2,
    cam: (_f, t) => ({ pos: [mix(-0.5, 0.3, t), 2.2, mix(8.6, 8.0, t)], look: [0, 1.6, 0], fov: 43, focus: [0, 1, 0.8], blur: 5 }),
    build: (g) => { const h = new Hedge(g, 9, 3.2, 1.6, 900).at(0, 0, -1.3), m = [new Person(g, GUARD[1]), new Person(g, BRIT), new Person(g, GUARD[2])], s = m.map(() => new Prop(g, 600, 600, sapling)), a0 = at("thorns") - 2; return (f, _t, cam) => { h.grow((u) => pop(f, a0 + 12 + u * 26, 12), "g" + Math.min(f, a0 + 60)); m.forEach((o, i) => { const d = Math.abs(Math.sin(f * 0.25 + i)); o.front({ mode: "stand", expr: ["determined", "delighted", "determined"][i] as never, crouch: 0.5 * d, handR: [400, 620], handL: [200, 620], seed: 4 + i }).at((i - 1) * 1.35, 0, 0.5 + (i % 2) * 0.4, cam, 1.0); s[i].at((i - 1) * 1.35, 0.5 - 0.12 * d, 1.2 + (i % 2) * 0.4, cam, 0.6); }); }; },
  },
  { // 4b twelve feet high, fourteen feet thick (a person here is about six feet)
    a: F.inn - 2,
    cam: (f, t) => { const u = seg(f, F.fourteen - 14, F.fourteen + 8); return { pos: [mix(-4.6, -10.5, u), mix(1.5, 4.2, u), mix(9.0, 6.4, u)], look: [mix(-0.3, -1.4, u), mix(2.2, 1.9, u), mix(-1.5, -2.2, u)], fov: 44, focus: [-0.8, 1.5, 0.6], blur: 3, roll: 0.01 * Math.sin(t * 3) }; },
    build: (g) => { new Hedge(g, 30, 4.0, 4.6, 3600, 0.42).at(16.6 - 3.0, 0, -2.4, 0); const m = new Person(g, BRIT), b = [new Prop(g, 600, 600, board(["12 FEET", "HIGH"], "#ffd23f")), new Prop(g, 600, 600, board(["14 FEET", "THICK"], "#ffd23f"))]; return (f, _t, cam) => { m.front({ mode: "stand", expr: "awe", look: 1, arm: "up", armK: pop(f, F.twelve, 10), headTilt: -8, blink: blink(f), seed: 5 }).at(-2.3, 0, 1.3, cam, 0.95); b[0].at(-0.9, 1.75, 1.4, cam, f > F.fourteen - 6 ? 0.01 : 1.1 * pop(f, F.twelve - 3, 9)); b[1].at(-3.0, 1.75, -2.4, cam, 1.45 * pop(f, F.fourteen - 3, 9)); }; },
  },
  { // 5a fourteen thousand men
    a: at("men") - 2,
    cam: (_f, t) => ({ pos: [mix(0.6, -0.2, t), mix(2.2, 5.2, t), mix(8.4, 11.2, t)], look: [0, mix(1.4, 1.2, t), mix(-1, -4, t)], fov: 45, focus: [0, 1.2, 1], blur: 2 }),
    build: (g) => { new Hedge(g, 40, 3.6, 2.2, 2200, 0.5).at(0, 0, -16); const T = new Troop(g, 170, GUARD, (k) => ({ mode: "march", phase: k, expr: "determined" }), 18); return (f, _t, cam) => T.each(f, cam, (i) => { const r = Math.floor(i / 13), c = i % 13; return { x: (c - 6) * 0.78 + (r % 2) * 0.39, z: 2.6 - r * 1.15 }; }); },
  },
  { // 5b from salt
    a: F.from - 2,
    cam: (_f, t) => ({ pos: [0, 1.5, mix(6.4, 5.6, t)], look: [0, 1.15, 0], fov: 42, focus: [0, 0.9, 1], blur: 8 }),
    build: (g) => { new Hedge(g, 12, 3.2, 1.6, 900).at(0, 0, -2.6); const m = GUARD.map((o) => new Person(g, o)), s = new Prop(g, 600, 600, shaker); return (f, _t, cam) => { m.forEach((o, i) => o.front({ mode: "stand", expr: "stern", arm: "point", armK: 1, facing: i === 2 ? -1 : 1, look: [1, 0, -1][i], lean: [6, 0, -6][i], seed: 4 + i }).at([-0.88, 0, 0.88][i], 0, [0.1, -0.7, 0.1][i], cam, 1.0)); s.at(0.03 * Math.sin(f * 1.9), 0.52, 1.3, cam, 0.78, 0.03 * Math.sin(f * 2.3)); }; },
  },
  { // 6a white ants
    a: at("ants") - 2,
    cam: (_f, t) => ({ pos: [mix(-0.3, 0.3, t), 1.3, mix(6.0, 5.4, t)], look: [0, 1.2, 0], fov: 43, focus: [0, 0.9, 1], blur: 7 }),
    build: (g) => { const h = new Hedge(g, 7, 3.2, 1.5, 800, 0.36, true).at(0, 0, -0.8), n = Array.from({ length: 11 }, () => new Prop(g, 600, 600, undefined, 0.8)), a0 = at("ants") - 2; return (f, _t, cam) => { const v = seg(f, a0 + 6, F.storms); h.grow((u, i) => 1 - 0.75 * v * (0.5 + 0.5 * Math.sin(u * 19 + 1)) - 0.15 * v * rnd(i, 8), "a" + f); n.forEach((o, i) => { const k = Math.floor(f / 3 + i) % 2; o.art.draw("k" + k, ant(k)); const x = -2.4 + (i % 4) * 1.35 + 0.35 * rnd(i) + 0.012 * (f - a0), y = 0.45 + Math.floor(i / 4) * 0.85; o.at(x, y + 0.03 * k, 0.5 + 0.6 * (i < 4 ? 1 : 0), cam, i < 4 ? 0.72 : 0.5, 0.1 * Math.sin(f * 0.3 + i)); }); }; },
  },
  { // 6b storms
    a: F.storms - 2, set: "storm",
    cam: (f, t) => ({ pos: [0, 1.9, mix(8.4, 7.8, t)], look: [0, 1.7, 0], fov: 43, focus: [0, 1.2, 0.8], blur: 5, roll: 0.02 * Math.sin(f * 0.7) }),
    build: (g, _w, fx) => { const h = [0, 1, 2].map((i) => new Hedge(g, 2.4, 2.8, 1.4, 260, 0.36, true).at((i - 1) * 2.2, 0, -0.8)), m = new Person(g, BRIT), r = rain(g) as never as (f: number, cam: THREE.Camera) => void, a0 = F.storms - 2; return (f, _t, cam) => { if (typeof r === "function") r(f, cam); h.forEach((o, i) => { const v = lin(f, a0 + 8 + (2 - i) * 8, a0 + 40 + (2 - i) * 8) ** 2; o.g.position.set((i - 1) * 2.2 + 6 * v, 5 * v, -0.8); o.g.rotation.z = -4 * v; }); const w = lin(f, a0 + 22, a0 + 56) ** 2; m.front({ mode: "stand", expr: "terror", handR: [540, 330], handL: [520, 400], lean: 14, seed: 5 }).at(-0.6 + 3.2 * w, 1.6 * w, 0.8, cam, 1.05, false, -0.5 * w - 0.12); for (let i = 0; i < 8; i++) { const a = (f / 14 + i / 8) % 1; fx.put("dust", -3 + 6.5 * a, 0.4 + 2.8 * rnd(i), 1.2, 0.8, cam, 0.5 * Math.sin(a * P), i); } }; },
  },
  { // 7 the smugglers: over the top. The hedge is seen end-on, one man each side, the guard looks the wrong way
    a: at("over") - 2,
    cam: (f, t) => { const u = seg(f, F.some - 12, F.some + 8); return { pos: [0, mix(1.7, 2.7, u), mix(7.0, 10.4, u)], look: [mix(-0.95, 0, u), mix(1.4, 2.35, u), 0], fov: 43, focus: [0, 1.6, 0.8], blur: 5, roll: 0.004 * Math.sin(t * 9) }; },
    build: (g, _w, fx) => { new Hedge(g, 12, 3.3, 1.1, 900).at(0, 0, -5.4, P / 2); const a = new Person(g, SMUG[0]), b = new Person(g, SMUG[1]), u = new Person(g, GUARD[2]), s = [0, 1, 2].map(() => new Prop(g, 600, 600, sack)); const T = [F.threw - 6, F.threw + 8, F.top - 4];
      return (f, _t, cam) => { const act = f > F.some - 6; const beat = T.map((x) => lin(f, x, x + 22)), up = T.some((x) => f >= x - 2 && f < x + 8), c = T.some((x) => f >= x + 16 && f < x + 26); a.front({ mode: "stand", expr: act ? "joy" : "sly", handR: up ? [470, 170] : [400, 520], handL: up ? [330, 160] : [200, 520], look: 1, seed: 6 }).at(-1.35, up ? 0.12 : 0, 0.9, cam, 1.05); b.front({ mode: "stand", expr: "joy", handR: [430, c ? 420 : 240], handL: [170, c ? 420 : 240], look: -1, seed: 7 }).at(1.4, 0, 0.9, cam, 1.05);
        u.front({ mode: "stand", expr: "unbothered", arm: "hips", armK: 1, blink: blink(f), seed: 4 }).at(0, 0, 1.0, cam, 0.78); s.forEach((o, i) => { const v = beat[i]; if (v <= 0) o.at(-1.35 - 0.0, i === 0 ? 1.0 : 0.3, i === 0 ? 1.2 : 1.5, cam, i === 0 || f > T[i - 1] ? 0.5 : 0.01); else if (v < 1) o.at(mix(-1.2, 1.4, v), 1.9 + 9 * v * (1 - v) * 0.92 - 0.5 * v, 0.9, cam, 0.5, -5 * v); else o.at(1.4 + (i - 1) * 0.36, 0.32, 1.5 + i * 0.05, cam, 0.5); }); if (c) fx.put("star", 1.4, 1.5, 1.3, 0.4, cam); }; },
  },
  { // 8a they gave up
    a: at("quit") - 2,
    cam: (_f, t) => ({ pos: [mix(0.3, -0.1, t), 2.1, mix(9.4, 8.6, t)], look: [0, 1.75, 0], fov: 43, focus: [0, 1.2, 0.8], blur: 5, light: 0.8 }),
    build: (g) => { new Hedge(g, 12, 3.2, 1.8, 1000).at(0, 0, -2.2); const o = new Person(g, BRIT), y = new Prop(g, 600, 600, board(["1879"], "#ffd23f")), w = new Prop(g, 600, 600, (p) => { p.line([[120, 580], [120, 40]], "#8a6244", 26); p.poly([[130, 50], [520, 90], [470, 190], [520, 300], [130, 270]], "#ffffff", 14); }); return (f, _t, cam) => { y.at(1.0, 1.55, -0.3, cam, 1.2 * pop(f, at("quit", "1879") - 3, 9)); const k = pop(f, F.gave - 5, 9), s = Math.sin(f * 0.3); o.front({ mode: "stand", expr: k > 0 ? "tired" : "stern", handR: [430, k > 0 ? 260 : 520], handL: [200, 560], headTilt: k > 0 ? 6 : 0, blink: blink(f), seed: 5 }).at(-0.6, 0, 0.8, cam, 1.15); w.at(0.05 + 0.03 * s, 2.35, 0.95, cam, 1.0 * k, 0.12 * s); }; },
  },
  { // 8b taxed where it was made
    a: F.and - 2,
    cam: (_f, t) => ({ pos: [mix(-0.4, 0.2, t), 2.3, mix(8.6, 7.8, t)], look: [0, 1.7, 0], fov: 43, focus: [0, 1.4, 0.4], blur: 5 }),
    build: (g, _w, fx) => { const h = [0, 1, 2].map(() => new Prop(g, 600, 600, heap)), o = new Person(g, BRIT), b = new Prop(g, 600, 600, board(["TAX"], "#f0a08a")), m = SMUG.map((x) => new Person(g, x)); return (f, _t, cam) => { h[0].at(0, 0.68, 0.2, cam, 1.7); h[1].at(-1.9, 0.7, -1.8, cam, 1.4); h[2].at(2.0, 0.75, -2.2, cam, 1.5); o.front({ mode: "stand", expr: "smug", arm: "hips", armK: 1, headTilt: 3 * Math.sin(f * 0.15), blink: blink(f), seed: 5 }).at(0, 0.98, 0.1, cam, 1.05); b.at(0.95, 2.6 - 0.6, 0.5, cam, 0.9 * pop(f, at("quit", "taxed") - 3, 9)); m.forEach((x, i) => x.front({ mode: "stand", expr: "unimpressed", arm: "fold", armK: 1, look: i ? -1 : 1, blink: blink(f, i), seed: 6 + i }).at(i ? 1.2 : -1.2, 0, 1.2, cam, 1.0)); fx.put("star", 0.5, 3.1, 0.4, 0.3 * Math.abs(Math.sin(f * 0.15)), cam, 1, f * 0.02); }; },
  },
  { // 9a forgotten
    a: at("forgot") - 2,
    cam: (_f, t) => ({ pos: [0, mix(2.2, 1.8, t), 10], look: [0, 1.6, -2], fov: 43, focus: [0, 1, -1], blur: 4, light: 0.9 }),
    build: (g) => { const h = new Hedge(g, 14, 3.4, 1.8, 1100).at(0, 0, -2), a0 = at("forgot") - 2; return (f) => { const v = seg(f, a0 + 2, F.then - 6); h.grow((u) => Math.max(0.07, 1 - 1.5 * v * (0.75 + 0.25 * Math.sin(u * 23))), "f" + f); }; },
  },
  { // 9b London, an old book
    a: F.then - 2, set: "table",
    cam: (_f, t) => ({ pos: [mix(0.4, 0, t), 2.0, mix(7.0, 5.9, t)], look: [0, 1.35, 0], fov: 42, focus: [0, 1.2, 0.8], blur: 7 }),
    build: (g, _w, fx) => { const m = new Person(g, LONDON), b = new Prop(g, 600, 600, book), S = ["#8c2a35", "#2f6f8a", "#e39a2c", "#3f8a5a", "#6a4a9a"]; for (const x of [-1.6, 1.6]) for (let i = 0; i < 6; i++) { const o = new THREE.Mesh(new THREE.BoxGeometry(0.95 + 0.2 * rnd(i, x), 0.2, 0.7), new THREE.MeshStandardMaterial({ color: S[(i + (x > 0 ? 2 : 0)) % 5] })); o.position.set(x, 0.1 + i * 0.205, -0.4); o.rotation.y = 0.3 * (rnd(i, 3) - 0.5); o.castShadow = o.receiveShadow = true; g.add(o); }
      return (f, _t, cam) => { const k = f > F.old - 4; m.front({ mode: "stand", expr: k ? "shock" : "puzzled", handR: [450, 590], handL: [150, 590], look: k ? 0 : Math.sin(f * 0.2), headTilt: k ? 0 : 5, seed: 8 }).at(0, 0, 0, cam, 1.15); b.at(0, 0.88, 0.5, cam, 0.95); if (k) fx.put("bang", 0.85, 2.45, 0.4, 0.6 * pop(f, F.old - 4, 8), cam, 1, -0.2); }; },
  },
  { // 9c and went looking
    a: F.went - 2,
    cam: (_f, t) => ({ pos: [mix(-0.4, 0.4, t), 1.9, 8.4], look: [0, 1.55, 0], fov: 43, focus: [0, 1.2, 0.8], blur: 5 }),
    build: (g, _w, fx) => { const m = new Person(g, LONDON), l = new Prop(g, 600, 600, lens); return (f, t, cam) => { const x = mix(-1.4, 0.55, t); m.side({ mode: "march", phase: (f / 16) % 1, expr: "determined", reach: 0.9, seed: 8 }).at(x, 0.07 * Math.abs(Math.sin(f * 0.4)), 0.8, cam, 1.15); l.at(x + 0.72, 1.3, 1.0, cam, 0.62, 0.1 * Math.sin(f * 0.4)); fx.trail(f, x - 0.3, 0.9, 1, cam, 0.4, 4); }; },
  },
  { // 10 a bump in the ground, and the emu is not impressed
    a: at("found") - 2,
    cam: (f, t) => { const u = seg(f, F.a - 6, F.a + 8); return { pos: [mix(-0.3, 0.1, t), mix(1.9, 1.7, u), mix(6.0, 8.4, u)], look: [mix(-1.15, 0, u), mix(1.7, 1.35, u), 0], fov: 43, focus: [0, 1, 0.6], blur: 5 }; },
    build: (g, _w, fx) => { const m = new Person(g, LONDON), e = new Emu(g, 1.2), d = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), new THREE.MeshStandardMaterial({ color: "#a97a4c", roughness: 1 })); d.scale.set(0.95, 0.34, 0.6); d.position.set(0.25, 0, 0.9); d.castShadow = d.receiveShadow = true; g.add(d); for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28, 5), new THREE.MeshStandardMaterial({ color: "#5f8f3f" })); c.position.set(0.25 + (i - 3) * 0.2, 0.36 - 0.035 * (i - 3) ** 2, 0.95); c.rotation.z = (rnd(i) - 0.5) * 0.8; g.add(c); }
      return (f, _t, cam) => { const k = f > F.a; m.front({ mode: "stand", expr: "joy", handR: k ? [520, 640] : [500, 250 + 30 * Math.sin(f * 0.5)], handL: k ? [110, 640] : [100, 250 - 30 * Math.sin(f * 0.5)], look: k ? 1 : 0, seed: 8 }).at(-0.95, 0.09 * Math.abs(Math.sin(f * 0.4)), 0.5, cam, 1.12); e.front({ mood: f > F.bump ? "angry" : "calm", sway: 0.4 * Math.sin(f * 0.08), blink: blink(f, 1) }).at(1.2, 0, 0.0, cam, 0.92); for (let i = 0; i < 5; i++) if (k) { const a = ((f - F.a) / 22 + i / 5) % 1; fx.put("star", 0.25 + 0.95 * Math.cos(i * 1.4), 0.5 + 0.5 * a, 1.4, 0.24 * Math.sin(a * P), cam, 1, i); } }; },
  },
  { // 11 the emu guards the fries
    a: at("ask") - 2, set: "table",
    cam: (_f, t) => ({ pos: [mix(0.4, 0, t), 2.6, mix(8.2, 7.4, t)], look: [-0.2, 1.45, 0], fov: 45, focus: [0, 1.0, 0.9], blur: 6 }),
    build: (g, _w, fx) => { const e = new Emu(g, 1.3), y = new Prop(g, 600, 600, fries), m = new Person(g, SMUG[1]), h = new Hedge(g, 2.6, 0.62, 0.34, 210, 0.17).at(0.45, 0, 1.75), l = [-1, 1].map((s) => new Hedge(g, 1.5, 0.62, 0.34, 130, 0.17).at(0.45 + s * 1.2, 0, 1.0, P / 2)), a0 = at("ask") - 2; return (f, _t, cam) => { const k = pop(f, F.fries - 20, 10), ow = f > F.fries - 4; for (const o of [h, ...l]) o.grow((u) => pop(f, a0 + 8 + u * 16, 9), "e" + Math.min(f, a0 + 40)); y.at(0.45, 0.72, 1.0, cam, 0.95); e.front({ mood: k > 0 ? "angry" : "smug", hat: "#b08f56", blink: blink(f), sway: 0.3 * Math.sin(f * 0.12) }).at(0.75, 0, -0.3, cam, 1.08); m.front({ mode: "stand", expr: ow ? "shock" : "content", handR: ow ? [520, 260 + 14 * Math.sin(f * 1.4)] : [mix(420, 590, k), 560], handL: [180, 590], look: 1, lean: ow ? -8 : 6 * k, seed: 7 }).at(-1.22, 0, 1.0, cam, 1.0); if (ow) fx.put("bang", -0.66, 2.0, 1.3, 0.45 * pop(f, F.fries - 4, 8), cam, 1, 0.2); }; },
  },
];
export const GreatHedge = makeFilm<Land>(SHOTS, timing as never, (s) => new Land(s, SHOTS), "#cfe3b8", 0.76, ["The British", "grew a hedge", "across India"]);
export const KEYS = F;
