// "He Sold the Eiffel Tower": 18 shots keyed to voice/timing.json in a pastel paper Paris; the tower itself is a character.
import * as THREE from "three";
import timing from "../../stories/eiffel-sale/voice/timing.json";
import { blink, Cam, cues, drop, lin, makeFilm, mix, pop, seg, Shot, talk } from "../lib/film";
import { Person } from "../lib/cards";
import { Emu } from "../lib/emu";
import { INK, Outfit } from "../lib/toon";
import { Prop, Troop } from "../war-of-the-bucket/war";
import { lens, tagProp, tagY } from "../teddy-bullet/set";
import { letter, money, Paris, phone, police, stampCard, suitcase, TH, tower, TW } from "./set";

const at = cues(timing as never), P = Math.PI;
const F = { sold: at("hook", "sold"), own: at("hook", "he"), buyer: at("hook", "and"), can: at("hook", "can"),
  victor: at("who", "victor"), fake: at("who", "fake"), and: at("who", "and"), job: at("who", "job"),
  tower: at("meet", "the"), costs: at("meet", "costs"), so: at("meet", "so"), scrap: at("meet", "scrap", 1), shh: at("secret", "shh"),
  badly: at("buyer", "so"), pays: at("buyer", "pays"), clue: at("guess", "heres"), you: at("guess", "you"),
  emb: at("answer", "embarrassed"), imagine: at("answer", "imagine"), again: at("last", "again"), time: at("last", "this"), told: at("last", "told"), ask: at("ask") };
const cam1 = (x: number, y: number, d: number, o: Partial<Cam> = {}): Cam => ({ pos: [x, y + 0.3, d], look: [x, y, 0], fov: 43, focus: [x, y, 0], blur: 4, ...o });
const LUSTIG: Outfit = { jacket: "#3b3f7a", pants: "#2c2f55", boots: INK, hat: "tophat", bowtie: "#d8342c", buttons: "#e8c45a", moustache: "#2a2020" };
const BUYER: Outfit = { jacket: "#8a5a3a", pants: "#4a4048", boots: INK, hat: "bowler", build: "stout", tie: "#2f8a6a", moustache: "#5a3a26" };
const FRIEND: Outfit = { jacket: "#3a7a5a", pants: "#4a4a5a", boots: INK, hat: "cap", cap: "#e2a83c" };
const DEALERS: Outfit[] = [BUYER, { jacket: "#4a6a5a", pants: "#3a3a48", boots: INK, hat: "cap", cap: "#8a5a34" }, { jacket: "#6b4a6a", pants: "#2e2e3a", boots: INK, hat: "bowler", build: "tall" }, { jacket: "#b0683a", pants: "#3a3a48", boots: INK, hat: "straw", moustache: "#3a2a20" }];
const tw = (g: THREE.Object3D, mood: "none" | "worried" | "happy" = "none") => new Prop(g, TW, TH, tower(undefined, mood), 0.9);
/** stands the tower with its feet on y 0 (scale s) */
const stand = (o: Prop, x: number, z: number, cam: THREE.Camera, s: number, roll = 0, y = 0) => o.at(x, y + 1.75 * s, z, cam, s, roll);
const SPOTS = [[-1.0, -1.1, 0.85], [-0.45, -1.4, 0.85], [0.15, -1.1, 0.85], [0.75, -1.4, 0.85], [1.25, -1.1, 0.85]];

const SHOTS: Shot<Paris>[] = [
  { // 1 hook: the tower with a SOLD sign on it, Lustig beaming beside it
    a: 0, set: "roofs", cam: (_f, t) => cam1(0, 1.75, mix(5.6, 5.2, t)),
    build: (g) => { const t0 = tw(g, "worried"), l = new Person(g, LUSTIG), st = new Prop(g, 600, 300, stampCard("SOLD"), 1);
      return (f, _t, cam) => { stand(t0, -0.35, -0.4, cam, 0.74, 0.02 * Math.sin(f * 0.25)); st.at(-0.35, 0.95, 0.2, cam, 0.85 * (1 + 0.25 * Math.max(0, 1 - Math.abs(f - F.sold) / 6)), 0.05 * Math.sin(f * 0.2));
        l.front({ mode: "stand", expr: "joy", talk: 0, handR: [490, 330 + 40 * Math.sin(f * 0.45)], handL: [120, 420], blink: blink(f), headTilt: 4 * Math.sin(f * 0.15) }).at(0.62, 0, 0.3, cam, 1.05); }; } },
  { // 2 he didn't own it
    a: F.own - 2, cam: (_f, t) => cam1(0.05, 1.35, mix(5.2, 4.8, t)),
    build: (g) => { const l = new Person(g, LUSTIG), tg = tagProp(g, ["NOT HIS"], "#fff3ee", "#d8342c");
      return (f, _t, cam) => { tg.at(0.05, tagY(1, 2.42, 0.8) + drop(f, F.own + 6, 3), -0.2, cam, 0.85); l.front({ mode: "stand", expr: "smug", arm: "shrug", armK: seg(f, F.own, F.own + 8), blink: blink(f), headTilt: 6 }).at(0.05, 0, 0, cam, 1.08); }; } },
  { // 3 the buyer stares at the phone and does not touch it
    a: F.buyer - 2, cam: (_f, t) => cam1(0, 1.2, mix(5.1, 4.7, t)),
    build: (g, _w, fx) => { const b = new Person(g, BUYER), ph = new Prop(g, 500, 460, phone, 1);
      return (f, _t, cam) => { b.front({ mode: "stand", expr: "puzzled", look: -1, handL: [170, 520], handR: [430, 520], headTilt: -5 + 2 * Math.sin(f * 0.8), blink: blink(f) }).at(0.4, 0, 0, cam, 1.25); ph.at(-0.55, 0.55, 0.5, cam, 1.0, 0.03 * Math.sin(f * 0.3)); fx.put("quest", -0.5, 1.7 + 0.05 * Math.sin(f * 0.3), 0.3, 0.9 * pop(f, F.buyer + 8, 9), cam, 1, 0.1 * Math.sin(f * 0.2)); }; } },
  { // 4 can you guess why: the emu detective
    a: F.can - 2, set: "night", cam: (_f, t) => cam1(0, 1.35, mix(4.8, 4.3, t)),
    build: (g, _w, fx) => { const e = new Emu(g, 1), l = new Prop(g, 600, 600, lens, 1);
      return (f, _t, cam) => { e.front({ mood: "smug", hat: "#7a6a50", sway: 0.3 * Math.sin(f * 0.15), blink: blink(f, 3) }).at(0.15, 0, 0, cam, 1.15); l.at(-0.5, 1.2 + 0.04 * Math.sin(f * 0.3), 0.6, cam, 0.8, 0.05 * Math.sin(f * 0.2)); fx.put("quest", -0.6, 2.15, 0.2, 0.9 * pop(f, F.can, 9), cam, 1, 0.1 * Math.sin(f * 0.3)); }; } },
  { // 5 Paris, 1925: he strolls in
    a: at("who") - 2, cam: (_f, t) => cam1(mix(-0.1, 0.1, t), 1.45, mix(6.4, 6.0, t)),
    build: (g, _w, fx) => { const l = new Person(g, LUSTIG), c = new Prop(g, 500, 400, suitcase, 1), tg = tagProp(g, ["PARIS", "1925"], "#ffd23f"), a0 = at("who") - 2;
      return (f, _t, cam) => { const x = mix(-1.1, 0.35, seg(f, a0, a0 + 70)); tg.at(-0.3, tagY(2, 2.66, 0.75) + drop(f, a0 + 8, 3), -0.5, cam, 0.8); l.side({ mode: "march", phase: (f / 20) % 1, expr: "smug" }).at(x, 0, 0, cam, 1.2); c.at(x + 0.1, 0.62 + 0.03 * Math.sin(f * 0.6), 0.2, cam, 0.5, 0.06 * Math.sin(f * 0.3)); fx.trail(f, x - 0.3, 0.2, 1, cam, 0.3, 3); }; } },
  { // 6 fake government paper
    a: F.fake - 10, cam: (_f, t) => cam1(0, 1.5, mix(5.0, 4.6, t)),
    build: (g) => { const l = new Person(g, LUSTIG), p = new Prop(g, 600, 760, letter, 1), s = new Prop(g, 600, 300, stampCard("FAKE"), 1);
      return (f, _t, cam) => { l.front({ mode: "stand", expr: "sly", handL: [120, 420], handR: [480, 420], blink: blink(f) }).at(0.5, 0, -0.3, cam, 1.25); p.at(-0.25, 1.55 + drop(f, F.fake + 2, 2.5), 0.6, cam, 0.95, -0.05 + 0.02 * Math.sin(f * 0.2)); s.at(-0.2, 1.3, 0.8, cam, 0.8 * pop(f, F.fake + 14, 7)); }; } },
  { // 7 and a fake job: the tag drops on him, he salutes
    a: F.and - 2, cam: (_f, t) => cam1(0, 1.45, mix(5.6, 5.2, t)),
    build: (g, _w, fx) => { const l = new Person(g, LUSTIG), tg = tagProp(g, ["VERY", "OFFICIAL"], "#cfe0ff");
      return (f, _t, cam) => { const k = seg(f, F.job - 8, F.job); tg.at(0, tagY(2, 2.3, 0.75) + drop(f, F.and + 14, 3), -0.2, cam, 0.8); l.front({ mode: "stand", expr: "smug", handR: [mix(470, 395, k), mix(560, 270, k)], handL: [140, 560], blink: blink(f) }).at(0, 0, 0, cam, 1.02); for (let i = 0; i < 4; i++) { const a = ((f - F.and) / 22 + i / 4) % 1; fx.put("star", -0.8 + i * 0.52, 1.5 + 0.6 * a, 0.5, 0.28 * Math.sin(a * P) * k, cam, 1, i); } }; } },
  { // 8 the scrap dealers at the hotel
    a: at("meet") - 2, set: "hotel", cam: (_f, t) => cam1(mix(-0.1, 0.1, t), 1.35, mix(6.2, 5.7, t)),
    build: (g) => { const l = new Person(g, LUSTIG), tr = new Troop(g, 5, DEALERS, (_k, j) => ({ mode: "stand", expr: "content" as never, seed: 2 + j }), 18), tg = tagProp(g, ["SCRAP", "DEALERS"], "#ffd23f");
      return (f, _t, cam) => { tr.each(f, cam, (i) => { const [x, z, s] = SPOTS[i], a = seg(f, at("meet") + i * 6, at("meet") + 16 + i * 6); return { x: x + 2.5 * (1 - a), z, s }; }); tg.at(0.55, tagY(2, 2.45, 0.75) + drop(f, at("meet") + 30, 3), -1.6, cam, 0.7); l.front({ mode: "stand", expr: "joy", talk: talk(f), handR: [490, 380 + 40 * Math.sin(f * 0.4)], handL: [110, 380 + 40 * Math.cos(f * 0.4)], blink: blink(f) }).at(-0.5, 0, 0.4, cam, 1.15); }; } },
  { // 9 the tower costs too much: it blushes, bills rain down
    a: F.tower - 2, set: "roofs", cam: (_f, t) => cam1(0, 1.7, mix(5.5, 5.1, t)),
    build: (g) => { const t0 = tw(g, "worried"), l = new Person(g, LUSTIG), m = [0, 1, 2, 3, 4].map(() => new Prop(g, 500, 300, money, 0.8));
      return (f, _t, cam) => { stand(t0, 0.25, -0.4, cam, 0.76, 0.03 * Math.sin(f * 0.5)); l.front({ mode: "stand", expr: "puzzled", talk: talk(f), handR: [500, 330], handL: [150, 540], blink: blink(f), look: 1 }).at(-0.65, 0, 0.3, cam, 1.0); m.forEach((o, i) => { const a = ((f - F.tower) / 45 + i / 5) % 1; o.at(-0.5 + i * 0.38, 3.4 - 3.6 * a, 0.5, cam, f > F.costs - 4 ? 0.42 : 0, 0.5 * Math.sin(f * 0.15 + i * 2)); }); }; } },
  { // 10 so we are selling it, for scrap
    a: F.so - 2, set: "roofs", cam: (_f, t) => cam1(0, 1.7, mix(5.3, 4.9, t)),
    build: (g, _w, fx) => { const t0 = tw(g, "worried"), l = new Person(g, LUSTIG), a = tagProp(g, ["FOR SALE"], "#ffd23f"), s = new Prop(g, 600, 300, stampCard("SCRAP"), 1);
      return (f, _t, cam) => { const h = f >= F.scrap ? Math.exp(-(f - F.scrap) / 7) : 0; stand(t0, 0.25, -0.4, cam, 0.76, 0.08 * h * Math.sin(f * 1.5)); a.at(0.25, 2.3 + drop(f, F.so + 14, 2.5), 0.1, cam, 0.62); s.at(0.3, 0.98, 0.2, cam, 0.8 * pop(f, F.scrap - 2, 7)); if (h > 0.05) for (let i = 0; i < 5; i++) fx.put("dust", -0.3 + i * 0.27, 0.12, 0.3, 0.5, cam, h, i);
        l.front({ mode: "stand", expr: "joy", talk: talk(f), arm: "up", armK: 1, blink: blink(f) }).at(-0.65, 0, 0.3, cam, 1.0); }; } },
  { // 11 shh
    a: at("secret") - 2, set: "hotel", cam: (f) => cam1(-0.05, 1.5, mix(5.0, 4.1, seg(f, F.shh - 4, F.shh + 8))),
    build: (g) => { const l = new Person(g, LUSTIG), b = new Person(g, BUYER), tg = tagProp(g, ["SHHH"], "#fff3ee", "#d8342c");
      return (f, _t, cam) => { const k = seg(f, F.shh - 6, F.shh); tg.at(0.45, tagY(1, 2.25, 0.55), 0, cam, 0.55 * pop(f, F.shh - 2, 8)); l.front({ mode: "stand", expr: "sly", handR: [mix(470, 335, k), mix(540, 395, k)], handL: [150, 560], headTilt: 5 * k }).at(-0.35, 0, 0.2, cam, 1.2); b.front({ mode: "stand", expr: "shock", look: -1, handR: [430, 520], handL: [170, 520], lean: -5 * k }).at(0.6, 0, -0.2, cam, 1.1); }; } },
  { // 12 one dealer wants it badly
    a: at("buyer") - 2, cam: (_f, t) => cam1(0, 1.5, mix(5.2, 4.8, t)),
    build: (g, _w, fx) => { const b = new Person(g, BUYER), t0 = tw(g, "happy");
      return (f, _t, cam) => { stand(t0, -0.5, 0.2, cam, 0.42, 0.06 * Math.sin(f * 0.4), 0.7 + 0.04 * Math.sin(f * 0.3)); b.front({ mode: "stand", expr: "delighted", handL: [120, 380 + 15 * Math.sin(f * 0.7)], handR: [480, 380 - 15 * Math.sin(f * 0.7)], blink: blink(f) }).at(0.4, 0.05 * Math.abs(Math.sin(f * 0.4)), 0, cam, 1.25); for (let i = 0; i < 5; i++) { const a = (f / 24 + i / 5) % 1; fx.put("star", -1.0 + i * 0.25, 1.3 + 1.1 * a, 0.5, 0.3 * Math.sin(a * P), cam, 1, i); } }; } },
  { // 13 he pays a bribe
    a: F.badly - 2, cam: (_f, t) => cam1(0, 1.35, mix(5.3, 4.9, t)),
    build: (g) => { const l = new Person(g, LUSTIG), b = new Person(g, BUYER), m = new Prop(g, 500, 300, money, 1), tg = tagProp(g, ["BRIBE"], "#a8d6a0");
      return (f, _t, cam) => { const u = seg(f, F.pays - 2, F.pays + 14); tg.at(0, tagY(1, 2.62, 0.75) + drop(f, F.pays + 8, 3), -0.3, cam, 0.75); b.front({ mode: "stand", expr: "joy", look: -1, handL: [100, 470], handR: [440, 540], blink: blink(f) }).at(0.6, 0, 0, cam, 1.15); l.front({ mode: "stand", expr: u > 0.8 ? "delighted" : "sly", look: 1, handR: [500, 470], handL: [160, 540], blink: blink(f, 2) }).at(-0.6, 0, 0, cam, 1.15); m.at(mix(0.2, -0.2, u), 1.15 + 0.2 * Math.sin(u * P), 0.4, cam, 0.6, 0.1 * Math.sin(f * 0.3)); }; } },
  { // 14 runs to Austria
    a: at("run") - 2, cam: (_f, t) => cam1(mix(-0.3, 0.3, t), 1.35, 5.6),
    build: (g, _w, fx) => { const l = new Person(g, LUSTIG), c = new Prop(g, 500, 400, suitcase, 1), m = [0, 1, 2].map(() => new Prop(g, 500, 300, money, 0.7)), tg = tagProp(g, ["AUSTRIA"], "#fff3ee", "#d8342c"), a0 = at("run") - 2;
      return (f, t, cam) => { const x = mix(-0.9, 0.95, t); tg.at(-0.3, tagY(1, 2.55, 0.75) + drop(f, a0 + 40, 3), -0.6, cam, 0.75); l.side({ mode: "march", phase: (f / 10) % 1, expr: "joy" }).at(x, 0.09 * Math.abs(Math.sin(f * 0.6)), 0, cam, 1.15); c.at(x + 0.12, 0.72 + 0.06 * Math.sin(f * 0.6), 0.2, cam, 0.55, 0.15 * Math.sin(f * 0.6)); m.forEach((o, i) => { const a = (f / 26 + i / 3) % 1; o.at(x - 0.3 - 0.9 * a, 1.0 + 0.7 * Math.sin(a * P) - 0.6 * a, 0.3, cam, 0.32 * (1 - 0.5 * a), a * 4 + i); }); fx.trail(f, x - 0.3, 0.2, 1, cam, 0.45, 5); }; } },
  { // 15 why did the buyer stay quiet
    a: at("guess") - 2, set: "night", cam: (_f, t) => cam1(0, 1.3, mix(5.4, 5.0, t)),
    build: (g, _w, fx) => { const e = new Emu(g, 1), b = new Person(g, BUYER), l = new Prop(g, 600, 600, lens, 1);
      return (f, _t, cam) => { b.front({ mode: "stand", expr: "nervous" as never, look: -1, handR: [350, 400], handL: [170, 540], blink: blink(f) }).at(0.55, 0, 0, cam, 1.15); e.front({ mood: "smug", hat: "#7a6a50", sway: 0.3 * Math.sin(f * 0.12), blink: blink(f, 1) }).at(-0.55, 0, 0.1, cam, 1.0); l.at(0.12, 1.15 + 0.04 * Math.sin(f * 0.3), 0.7, cam, 0.7, 0.05 * Math.sin(f * 0.25)); fx.put("quest", 0.55, 2.35, 0.2, 0.7 * pop(f, at("guess") + 14, 9), cam, 1, 0.1 * Math.sin(f * 0.3)); }; } },
  { // 16 you have felt it too: the emu very close, YOU
    a: F.clue - 2, set: "night", cam: (f) => cam1(0, 1.75, mix(4.4, 3.4, seg(f, F.you - 4, F.you + 10))),
    build: (g) => { const e = new Emu(g, 1), c = tagProp(g, ["CLUE"], "#ffd23f"), y = tagProp(g, ["YOU"], "#fff3ee", "#d8342c");
      return (f, _t, cam) => { const s = f >= F.you - 1; c.at(0, tagY(1, 2.45, 0.6), -0.2, cam, s ? 0 : 0.6 * pop(f, F.clue, 8)); y.at(0, tagY(1, 2.4, 0.5), -0.2, cam, 0.5 * pop(f, F.you - 1, 8)); e.front({ mood: s ? "smug" : "calm", hat: "#7a6a50", sway: 0.2 * Math.sin(f * 0.12), blink: blink(f, 2) }).at(0, 0, 0, cam, 0.95); }; } },
  { // 17 too embarrassed: his face goes red, he shrinks
    a: at("answer") - 2, cam: (_f, t) => cam1(0, 1.5, mix(5.0, 4.4, t)),
    build: (g) => { const b = new Person(g, BUYER), tg = tagProp(g, ["TOO", "EMBARRASSED"], "#ffd6d0", "#c0353a");
      return (f, _t, cam) => { const k = Math.round(10 * seg(f, F.emb - 8, F.emb + 10)) / 10; tg.at(0, tagY(2, 2.25, 0.72), -0.3, cam, 0.72 * pop(f, F.emb - 3, 8)); b.front({ mode: "stand", expr: "shock", flush: k, handL: [mix(170, 215, k), mix(540, 400, k)], handR: [mix(430, 385, k), mix(540, 400, k)], shoulder: 14 * k, headTilt: 3 * Math.sin(f * 0.9) * k }).at(0, 0, 0, cam, 1.15); }; } },
  { // 18 imagine telling the police
    a: F.imagine - 2, cam: (_f, t) => cam1(0, 1.4, mix(5.4, 5.0, t)),
    build: (g) => { const b = new Person(g, BUYER), pl = new Prop(g, 600, 600, police, 1), t0 = tw(g, "happy");
      return (f, _t, cam) => { pl.at(-0.55, 2.0 + 0.03 * Math.sin(f * 0.3), 0.1, cam, 0.75 * pop(f, F.imagine + 6, 8), 0.04 * Math.sin(f * 0.2)); stand(t0, -0.5, 0.5, cam, 0.33 * pop(f, at("answer", "bought"), 9), 0.08 * Math.sin(f * 0.5)); b.front({ mode: "stand", expr: "puzzled", flush: 1, talk: talk(f), look: -1, handL: [130, 470], handR: [350, 330], headTilt: 4 * Math.sin(f * 0.2) }).at(0.5, 0, 0, cam, 1.2); }; } },
  { // 19 he came back and tried to sell it again
    a: at("last") - 2, set: "roofs", cam: (_f, t) => cam1(0, 1.7, mix(5.6, 5.2, t)),
    build: (g) => { const l = new Person(g, LUSTIG), t0 = tw(g, "worried"), tg = tagProp(g, ["FOR SALE", "AGAIN"], "#ffd23f"), a0 = at("last") - 2;
      return (f, _t, cam) => { stand(t0, 0.3, -0.4, cam, 0.76, 0.03 * Math.sin(f * 0.4)); tg.at(0.3, 1.95 + drop(f, F.again - 2, 3), 0.1, cam, 0.62); const u = seg(f, a0, a0 + 24), x = mix(-1.8, -0.62, u); if (u < 1) l.side({ mode: "march", phase: (f / 14) % 1, expr: "smug" }).at(x, 0, 0.3, cam, 1.05); else l.front({ mode: "stand", expr: "joy", talk: talk(f), arm: "up", armK: 1, blink: blink(f) }).at(x, 0, 0.3, cam, 1.05); }; } },
  { // 20 somebody told the police: he runs, the badge chases
    a: F.time - 2, cam: (_f, t) => cam1(0, 1.4, mix(5.8, 5.4, t)),
    build: (g, _w, fx) => { const l = new Person(g, LUSTIG), pl = new Prop(g, 600, 600, police, 1);
      return (f, _t, cam) => { const r = f >= F.told, u = lin(f, F.told, F.ask), x = mix(0.1, 0.75, u); pl.at(mix(-0.75, -0.35, u), 1.55 + 0.1 * Math.abs(Math.sin(f * 0.5)), 0.1, cam, 0.8 * pop(f, F.told - 6, 7), 0.12 * Math.sin(f * 0.6)); if (r) { l.side({ mode: "march", phase: (f / 9) % 1, expr: "shock" }).at(x, 0.09 * Math.abs(Math.sin(f * 0.7)), 0.3, cam, 1.15); fx.trail(f, x - 0.3, 0.4, 1, cam, 0.45, 5); } else l.front({ mode: "stand", expr: "puzzled", look: -1, handR: [450, 540], handL: [150, 540], headTilt: -5 }).at(0.1, 0, 0.3, cam, 1.15); }; } },
  { // 21 the friend who falls for everything: the emu sells them the tower
    a: F.ask - 2, cam: (_f, t) => cam1(0, 1.4, mix(5.7, 5.3, t)),
    build: (g, _w, fx) => { const e = new Emu(g, 1), fr = new Person(g, FRIEND), t0 = tw(g, "happy"), m = new Prop(g, 500, 300, money, 1), tg = tagProp(g, ["ONLY TODAY!"], "#ffd23f");
      return (f, _t, cam) => { tg.at(-0.05, tagY(1, 2.55, 0.75) + drop(f, F.ask + 10, 3), -0.4, cam, 0.75); e.front({ mood: "smug", hat: "#2c2f55", open: Math.sin(f * 1.2) > 0 ? 0.5 : 0, sway: 0.3 * Math.sin(f * 0.15) }).at(-0.65, 0, 0, cam, 1.05); stand(t0, 0, 0.5, cam, 0.4, 0.05 * Math.sin(f * 0.4)); fr.front({ mode: "stand", expr: "delighted", look: -1, handL: [100, 440 + 14 * Math.sin(f * 0.6)], handR: [460, 400], blink: blink(f) }).at(0.7, 0.05 * Math.abs(Math.sin(f * 0.4)), 0, cam, 1.1); m.at(0.4, 1.05 + 0.03 * Math.sin(f * 0.6), 0.6, cam, 0.42); for (let i = 0; i < 3; i++) { const a = (f / 24 + i / 3) % 1; fx.put("star", 0.35 + i * 0.35, 1.9 + 0.4 * a, 0.4, 0.25 * Math.sin(a * P), cam, 1, i); } }; } },
];
export const EiffelSale = makeFilm<Paris>(SHOTS, timing as never, (s) => new Paris(s, SHOTS), "#f7c9a8", 0.76, ["He sold the", "Eiffel Tower.", "He didn't own it."]);
export const KEYS = F;
export { SHOTS };
