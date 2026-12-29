// "The Teddy Bear Man Was Shot": a toy theatre at night. 22 shots keyed to voice/timing.json; the folded speech sticks out of
// Roosevelt's breast pocket in every shot and is only pointed at on "speech".
import * as THREE from "three";
import timing from "../../stories/teddy-bullet/voice/timing.json";
import { blink, Cam, cues, drop, lin, makeFilm, mix, pop, seg, Shot, talk } from "../lib/film";
import { Person } from "../lib/cards";
import { Emu } from "../lib/emu";
import { INK, Outfit } from "../lib/toon";
import { Prop, Troop } from "../war-of-the-bucket/war";
import { arrow, bang, Bear, block, bulletSide, caseCard, chairBack, clockFace, cross, hat, hotel, lectern, lens, OLD, Pages, page, palm, pedestal, POCKET, Roll, Roosevelt, rockers, silhouette, stamp, tagProp, tagY, Toy, wad, xray, zzz, car } from "./set";

const at = cues(timing as never), P = Math.PI;
const F = { teddy: at("hook", "teddy"), shot: at("hook", "shot"), chest: at("hook", "chest"), speech: at("hook", "speech"), what: at("hook", "what"),
  roosevelt: at("who", "roosevelt"), in1912: at("who", "1912"), wanted: at("who", "wanted"), president: at("who", "president"),
  stranger: at("shot", "stranger"), walked: at("shot", "walked"), fired: at("shot", "fired"),
  coughed: at("check", "coughed"), into: at("check", "into"), hand: at("check", "hand"), no: at("check", "no"), blood: at("check", "blood"), decided: at("check", "decided"), dying: at("check", "dying"), and: at("check", "and"),
  sShot: at("stage", "shot"), then: at("stage", "then"), better: at("stage", "better"), hour: at("stage", "hour"),
  alive: at("guess", "alive"), the: at("guess", "the"), pocket: at("guess", "pocket"), take: at("guess", "take"),
  helped: at("wrong", "helped"), but: at("wrong", "but"), through: at("wrong", "through"),
  speechA: at("answer", "speech"), fifty: at("answer", "fifty"), folded: at("answer", "folded"), long: at("answer", "long"), slow: at("answer", "slow"), down: at("answer", "down"),
  doctors: at("last", "doctors"), chestL: at("last", "chest"), heL: at("last", "he"), life: at("last", "life"),
  send: at("ask", "send"), friend: at("ask", "friend"), never: at("ask", "never"), talking: at("ask", "talking") };

/** a camera that looks at (x, y, 0) from distance d, a little above; the frame is 2 d TAN metres high at the subject */
const cam1 = (x: number, y: number, d: number, o: Partial<Cam> = {}): Cam => ({ pos: [x, y + 0.3, d], look: [x, y, 0], fov: 43, focus: [x, y, 0], blur: 5, ...o });
/** where a world point lands on another depth plane, seen from the camera: put overlays exactly on a point of the picture */
const ray = (cam: THREE.Camera, p: [number, number, number], z: number): [number, number] => { const t = (cam.position.z - z) / (cam.position.z - p[2]); return [cam.position.x + (p[0] - cam.position.x) * t, cam.position.y + (p[1] - cam.position.y) * t]; };
const pulse = (f: number, a: number) => (f >= a ? Math.exp(-(f - a) / 6) * Math.sin((f - a) * 1.4) : 0);
const FRIEND: Outfit = { jacket: "#3a7a5a", pants: "#4a4a5a", boots: INK, hat: "cap", cap: "#c0353a", build: "adult" };
const CROWD: Outfit[] = [{ jacket: "#6b4a3a", pants: "#3a3a48", boots: INK, hat: "bowler", build: "stout", moustache: "#3a2a20" }, { jacket: "#4a6a5a", pants: "#3a3a48", boots: INK, hat: "straw" }, { jacket: "#3a4a6a", pants: "#2e2e3a", boots: INK, hat: "cap", cap: "#8a5a34", build: "tall" },
  { jacket: "#c25a7a", pants: "#c25a7a", boots: INK, hat: "bonnet", dress: "#c25a7a" } as Outfit];
const crowd = (g: THREE.Object3D, expr: string, tilt = 0, shut = false) => new Troop(g, 10, CROWD, (_k, j) => ({ mode: "stand", expr: expr as never, headTilt: tilt, blink: shut ? true : undefined, seed: 2 + j }), 18);
/** two rows of ten: x, z, riser height, scale */
const ROW = [[-1.1, -1.0, 0, 0.8], [-0.55, -1.0, 0, 0.8], [0.45, -1.0, 0, 0.8], [1.05, -1.0, 0, 0.8], [-1.25, -1.9, 0.45, 0.74], [-0.7, -1.9, 0.45, 0.74], [-0.15, -1.9, 0.45, 0.74], [0.4, -1.9, 0.45, 0.74], [0.95, -1.9, 0.45, 0.74], [1.35, -1.9, 0.45, 0.74]];
const BR = (i: number) => ROW[i];

const SHOTS: Shot<Toy>[] = [
  { // 1 hook: the bear holds a sign, Roosevelt grins behind it (headline over the top third)
    a: 0,
    cam: (_f, t) => cam1(0.1, 2.05, mix(5.0, 4.75, t), { focus: [0.3, 1.8, 0] }),
    build: (g, w) => { const r = new Roosevelt(g), b = new Bear(g), bl = [["D", "#2f8a6a"], ["E", "#e2a83c"], ["T", "#d8342c"]].map(([l, c]) => new Prop(g, 400, 400, block(l, c), 0.8));
      return (f, _t, cam) => { w.spot(0.2, 0, 1.7); r.show({ mode: "stand", expr: "joy", arm: "hips", armK: 1, blink: blink(f), headTilt: 3 * Math.sin(f * 0.13) }).at(0.42, 0.012 * Math.abs(Math.sin(f * 0.22)), -0.3, cam, 1.2);
        bl.forEach((o, i) => o.at(-0.4, 0.217 + i * 0.433, 0.8 + 0.01 * i, cam, 0.59, 0.04 * (i - 1)));
        b.show({ sign: ["TEDDY"], tilt: 4 * Math.sin(f * 0.17), eyes: blink(f, 2) ? "shut" : "open", mouth: "smile" }).at(-0.4, 1.3 + 0.07 * Math.sin(lin(f, F.teddy - 3, F.teddy + 9) * P), 0.82, cam, 1.0); };
    },
  },
  { // 2 "shot": a soft paper BANG, he looks down at the small round hole in his coat
    a: F.shot - 2,
    cam: (f) => { const u = seg(f, 78, 112); return cam1(0.05, mix(1.6, 1.5, u), mix(5.6, 5.3, u), { focus: [0.1, 1.4, 0] }); },
    build: (g, w, fx) => { const r = new Roosevelt(g), b = new Bear(g), s = new Prop(g, 700, 700, bang, 0.9), a0 = F.shot - 2;
      return (f, _t, cam) => { w.spot(0.1, 0, 1.6); const d = seg(f, 76, 94), shk = f < F.shot + 14, k = pop(f, a0, 8) * (1 - seg(f, 88, 100));
        r.show({ mode: "stand", expr: shk ? "shock" : "puzzled", handR: [mix(500, 350, d), mix(600, 572, d)], handL: [110, 600], lean: -8 * pop(f, a0, 6) * (shk ? 1 : 0.3), headTilt: 10 * seg(f, 78, 90), look: seg(f, 78, 90) }, { hole: f >= F.shot + 2 }).at(0.1, 0, 0, cam, 1.45);
        s.at(-0.3, 1.15, 0.9, cam, 0.8 * k, 0.1 * Math.sin(f * 0.6)); const a = lin(f, a0 + 2, a0 + 16); for (let i = 0; i < 5; i++) fx.put("dust", -0.4 + 0.7 * a * Math.cos(i * 1.3), 1.15 + 0.6 * a * Math.sin(i * 1.3), 1.0, 0.5, cam, 0.7 * (1 - a), i);
        b.show({ eyes: "wide", mouth: "o", tilt: -6 }).at(-0.5, 0, 0.6, cam, 0.78); };
    },
  },
  { // 3 "speech": at the lectern, waving, the bear waving on top
    a: F.speech - 2,
    cam: (_f, t) => cam1(mix(-0.05, 0.05, t), 1.2, 5.8, { focus: [0.3, 1.3, 0] }),
    build: (g, w) => { const r = new Roosevelt(g), b = new Bear(g), l = new Prop(g, 500, 580, lectern, 1);
      return (f, _t, cam) => { w.spot(0, 0, 1.7); const wv = Math.sin(f * 0.55); l.at(-0.62, 0.583 * 1.15, 0.15, cam, 1.15);
        b.show({ wave: 0.65 + 0.35 * wv, eyes: "open", mouth: "smile", tilt: 5 * wv }).at(-0.62, 1.09, 0.2, cam, 0.5);
        r.show({ mode: "stand", expr: "joy", handR: [490 + 20 * wv, 250 + 30 * Math.cos(f * 0.55)], handL: [140, 560], blink: blink(f), seed: 3 }).at(0.42, 0, 0, cam, 1.2); };
    },
  },
  { // 4 "What saved him": the bear and the emu look at the viewer, a big question mark
    a: F.what - 2,
    cam: (_f, t) => cam1(0, 1.2, mix(4.8, 4.5, t), { focus: [0.4, 1.4, 0] }),
    build: (g, w, fx) => { const e = new Emu(g, 1.0), b = new Bear(g), a0 = F.what - 2;
      return (f, _t, cam) => { w.spot(0.1, 0, 1.7); const k = pop(f, a0, 9);
        e.front({ mood: "shock", sway: 0.3 * Math.sin(f * 0.2), blink: blink(f, 3) }).at(0.55, 0, 0, cam, 0.95); b.show({ eyes: "wide", mouth: "o", tilt: 8 * Math.sin(f * 0.15) }).at(-0.55, 0, 0.5, cam, 1.0);
        fx.put("quest", -0.45, 1.95 + 0.05 * Math.sin(f * 0.3), 0.3, 1.15 * k, cam, 1, 0.08 * Math.sin(f * 0.25)); };
    },
  },
  { // 5 who: ROOSEVELT AGAIN, the bear waves a plain flag
    a: at("who") - 2,
    cam: (_f, t) => cam1(mix(0.05, 0.15, t), 1.2, mix(6.7, 6.4, t), { focus: [0.2, 1.3, 0] }),
    build: (g, w) => { const r = new Roosevelt(g), b = new Bear(g), tg = tagProp(g, ["ROOSEVELT", "AGAIN"], "#f3dfae");
      return (f, _t, cam) => { w.spot(0.2, 0, 1.7); const wv = Math.sin(f * 0.5); tg.at(0.2, tagY(2, 2.68, 0.9) + drop(f, F.roosevelt - 2, 3), -0.3, cam, 0.9);
        r.show({ mode: "stand", expr: "joy", handR: [480 + 25 * wv, 270 + 40 * Math.cos(f * 0.5)], handL: [140, 560], blink: blink(f) }).at(0.2, 0, 0, cam, 1.25);
        b.show({ flag: "#e2a83c", eyes: "open", mouth: "smile", tilt: 5 * wv }).at(-0.8, 0, 0.7, cam, 0.85); };
    },
  },
  { // 6 In 1912 he wanted to be president again: a 1912 sign, he sets off
    a: F.in1912 - 2,
    cam: (_f, t) => cam1(mix(0, 0.2, t), 1.2, mix(6.7, 6.0, t)),
    build: (g, w, fx) => { const r = new Roosevelt(g), b = new Bear(g), tg = tagProp(g, ["1912"], "#ffd23f");
      return (f, _t, cam) => { w.spot(0.15, 0, 1.7); const go = f >= F.wanted - 2; tg.at(0.15, tagY(1, 2.7, 1.0) + drop(f, F.in1912 + 4, 3), -0.3, cam, 1.0);
        r.show(go ? { mode: "march", phase: (f / 18) % 1, expr: "determined" } : { mode: "stand", expr: "joy", arm: "hips", armK: 1, blink: blink(f) }).at(0.15, 0, 0, cam, 1.25);
        b.show({ flag: "#e2a83c", eyes: "open", mouth: "smile", tilt: 6 * Math.sin(f * 0.4) }).at(-0.8, 0.05 * Math.abs(Math.sin(f * 0.3)), 0.7, cam, 0.85);
        if (f >= F.president) { const a = lin(f, F.president, F.president + 18); for (let i = 0; i < 4; i++) fx.put("star", -0.9 + i * 0.7, 2.2 + 0.3 * Math.sin(i * 2), 0.5, 0.3 * Math.sin(a * P), cam, 1, i); } };
    },
  },
  { // 7 outside his hotel: a stranger walks up, a paper BANG, the hat flies off
    a: at("shot") - 2,
    cam: (_f, t) => cam1(mix(-0.1, 0.1, t), 1.4, mix(6.4, 5.7, t), { focus: [0, 1.3, 0] }),
    build: (g, w, fx) => { const h = new Prop(g, 2100, 1600, hotel, 0.55), c = new Prop(g, 900, 500, car, 0.8), r = new Roosevelt(g), b = new Bear(g), sl = new Prop(g, 500, 900, undefined, 0.9), ht = new Prop(g, 300, 220, hat, 1), bg = new Prop(g, 700, 700, bang, 0.9);
      return (f, _t, cam) => { w.spot(-0.1, 0, 1.7); h.at(0.2, 1.642 * 0.85, -2.0, cam, 0.85); c.at(0.8, 0.486, -0.7, cam, 0.9);
        const hit = f >= F.fired, u = lin(f, F.stranger - 4, F.fired - 6), x = mix(-2.4, -0.72, u) - 0.06 * pop(f, F.fired, 6), k = Math.floor(f / 5) % 2, rec = pop(f, F.fired, 7), hu = lin(f, F.fired, F.fired + 26);
        r.show({ mode: "stand", expr: hit ? "shock" : "joy", handR: hit ? [380, 520] : [480 + 25 * Math.sin(f * 0.5), 280 + 40 * Math.cos(f * 0.5)], handL: [140, 560], lean: hit ? -6 * rec : 0, look: hit ? -1 : 0 }).at(0.2, 0, 0.15, cam, 1.2);
        sl.art.draw("s" + k + hit, silhouette(k, !hit)); sl.at(x, 0.914 * 0.95 + (u < 1 ? 0.03 * Math.abs(Math.sin(f * 0.6)) : 0), 0.3, cam, 0.95, 0.25 * rec);
        if (u > 0 && u < 1) fx.trail(f, x - 0.2, 0.3, 1, cam, 0.35, 3);
        bg.at(-0.3, 1.75, 0.9, cam, 0.9 * pop(f, F.fired - 2, 8) * (1 - seg(f, F.fired + 14, F.fired + 24)), 0.1 * Math.sin(f * 0.6));
        ht.at(-0.75 + 1.6 * hu, 1.75 + 4 * hu, 0.4, cam, hu > 0 && hu < 1 ? 0.7 : 0, 9 * hu);
        b.show({ eyes: hit ? "wide" : "open", mouth: hit ? "o" : "smile", wave: hit ? 0 : 0.6 + 0.4 * Math.sin(f * 0.5) }).at(1.12, 0.62, -0.55, cam, 0.5); };
    },
  },
  { // 8 coughs twice into his hand, then looks at the empty hand (close)
    a: at("check") - 2,
    cam: (f) => cam1(0.1, 1.55, mix(5.0, 4.5, seg(f, F.hand - 4, F.hand + 12)), { focus: [0.1, 1.5, 0] }),
    build: (g, w, fx) => { const r = new Roosevelt(g), b = new Bear(g), pm = new Prop(g, 600, 700, palm, 1.0);
      return (f, _t, cam) => { w.spot(0.1, 0, 1.7); const c1 = pulse(f, F.coughed), c2 = pulse(f, F.into + 1), co = f < F.hand - 2, d = seg(f, F.hand - 2, F.hand + 8), pv = pop(f, F.hand - 2, 9);
        r.show({ mode: "stand", expr: "puzzled", handR: co ? [320, 360 + 6 * (c1 + c2)] : [mix(320, 440, d), mix(360, 470, d)], handL: [140, 580], lean: 7 * (c1 + c2), headTilt: co ? 4 * (c1 - c2) : 0, look: co ? 0 : 1 }, { papers: 1 }).at(0.1, 0, 0, cam, 1.3);
        const m = r.pt(318, 350); for (const [t0, k] of [[F.coughed, 0], [F.into + 1, 1]]) { const a = lin(f, t0, t0 + 10); if (a > 0 && a < 1) fx.put("dust", m[0] + 0.3 + 0.2 * a, m[1] - 0.05, 0.4, 0.35 + 0.3 * a, cam, 0.8 * (1 - a), k); }
        const [px, py] = ray(cam, [0.4, 1.0, 0], 1.6); pm.at(px, py, 1.6, cam, 0.55 * pv, 0.1);
        if (pv > 0.3) for (let i = 0; i < 3; i++) { const a = ((f - F.hand) / 18 + i / 3) % 1; fx.put("star", px - 0.5 + 0.55 * i, py + 0.3 + 0.35 * a, 1.7, 0.25 * Math.sin(a * P), cam, 1, i); }
        b.show({ eyes: "wide", mouth: "flat", tilt: -5 }).at(-0.5, 0, 0.5, cam, 0.7); };
    },
  },
  { // 9 NO BLOOD: he shrugs
    a: F.no - 2,
    cam: (_f, t) => cam1(mix(0.1, 0.2, t), 1.2, mix(6.7, 6.4, t), { focus: [0.2, 1.3, 0] }),
    build: (g, w) => { const r = new Roosevelt(g), b = new Bear(g), tg = tagProp(g, ["NO", "BLOOD"], "#ffe9a8", "#c0353a");
      return (f, _t, cam) => { w.spot(0.2, 0, 1.7); tg.at(0.2, tagY(2, 2.68, 0.9), -0.3, cam, 0.9 * pop(f, F.no - 3, 9)); const sh = f >= F.decided - 2, d = seg(f, F.decided - 2, F.decided + 8);
        r.show(sh ? { mode: "stand", expr: f >= F.dying ? "joy" : "unbothered", arm: "shrug", armK: d } : { mode: "stand", expr: "puzzled", handR: [440, 520], handL: [160, 520], headTilt: 4 }).at(0.2, 0, 0, cam, 1.25);
        b.show({ wave: 1, eyes: "shut", mouth: "smile", tilt: 4 * Math.sin(f * 0.3) }).at(-0.8, 0, 0.7, cam, 0.85); };
    },
  },
  { // 10 he marches off; the fainted bear is dragged along by the arm
    a: F.and - 2,
    cam: (_f, t) => cam1(mix(-0.1, 0.6, t), 1.3, 6.0),
    build: (g, w, fx) => { const r = new Roosevelt(g), b = new Bear(g);
      return (f, t, cam) => { const x = mix(-0.5, 1.0, t); w.spot(x, 0, 1.7); r.side({ mode: "march", phase: (f / 16) % 1, expr: "determined" }).at(x, 0.05 * Math.abs(Math.sin(f * 0.4)), 0.2, cam, 1.15);
        b.show({ eyes: "x", mouth: "o", grab: true }); b.prop.at(x - 0.8, 0.33, 0.25, cam, 0.75, -1.35 + 0.05 * Math.sin(f * 0.8)); fx.trail(f, x - 1.1, 0.25, 1, cam, 0.4, 4); };
    },
  },
  { // 11 the hall: he tells the crowd, points at his chest, the crowd gasps
    a: at("stage") - 2, set: "hall",
    cam: (_f, t) => cam1(mix(0, 0.1, t), 1.2, 6.4),
    build: (g, w, fx) => { const r = new Roosevelt(g), b = new Bear(g), l = new Prop(g, 500, 580, lectern, 1), calm = crowd(g, "content"), shock = crowd(g, "shock");
      return (f, _t, cam) => { w.spot(-0.2, 0, 1.9); const gs = F.sShot - 1, d = seg(f, gs - 6, gs + 4);
        calm.each(f, cam, (i) => { const [x, z, y, s] = BR(i); return { x, z, y, s: f < gs ? s : 0 }; });
        shock.each(f, cam, (i) => { const [x, z, y, s] = BR(i), a = f - gs; return { x, z, y: y + (a >= 0 ? 0.3 * Math.exp(-a / 6) * Math.abs(Math.sin(a * 0.6)) : 0), s: f >= gs ? s : 0 }; }, 0);
        l.at(0.62, 0.583, 0.15, cam, 1.0); b.show({ eyes: f >= gs ? "wide" : "open", mouth: f >= gs ? "o" : "smile", tilt: 4 * Math.sin(f * 0.2) }).at(0.62, 0.95, 0.2, cam, 0.45);
        r.show({ mode: "stand", expr: f >= gs ? "determined" : "joy", talk: f < gs + 10 ? talk(f) : 0, handR: [mix(480 + 20 * Math.sin(f * 0.5), 346, d), mix(330 + 40 * Math.cos(f * 0.4), 548, d)], handL: [130, 500 + 30 * Math.sin(f * 0.4)] }, { hole: f >= gs }).at(-0.35, 0, 0, cam, 1.25);
        if (f >= gs) { const k = pop(f, gs, 8); for (const i of [0, 2, 5, 8]) { const [x, z, y, s] = BR(i); fx.put("bang", x, y + 1.9 * s, z + 0.3, 0.45 * k, cam, 1 - seg(f, gs + 22, gs + 32)); } } };
    },
  },
  { // 12 a clock races round while he keeps talking; the crowd goes from shock to sleepy; STILL TALKING
    a: F.then - 2, set: "hall",
    cam: (_f, t) => cam1(mix(0.1, 0, t), 1.2, mix(6.5, 6.3, t)),
    build: (g, w) => { const r = new Roosevelt(g), b = new Bear(g), l = new Prop(g, 500, 580, lectern, 1), shock = crowd(g, "shock"), sleepy = crowd(g, "tired", 12, true), ck = new Prop(g, 500, 500, undefined, 0.9), tg = tagProp(g, ["STILL", "TALKING"], "#ffd23f"), zs = [0, 1, 2].map(() => new Prop(g, 360, 280, zzz, 0.7)), a0 = F.then - 2, sw = (i: number) => a0 + 12 + i * 5;
      return (f, _t, cam) => { w.spot(-0.2, 0, 1.9); const a = (f - a0) * 0.55;
        shock.each(f, cam, (i) => { const [x, z, y, s] = BR(i); return { x, z, y, s: f < sw(i) ? s : 0 }; }, 0.04); sleepy.each(f, cam, (i) => { const [x, z, y, s] = BR(i); return { x, z, y: y - 0.02 * Math.sin(f * 0.1 + i), s: f >= sw(i) ? s : 0 }; }, 0);
        zs.forEach((o, k) => { const [x, z, y, s] = BR([1, 5, 8][k]), v = ((f - sw([1, 5, 8][k]) - 4) / 26) % 1, on = f > sw([1, 5, 8][k]) + 4; o.at(x + 0.25, y + 1.6 * s + 0.3 * v, z + 0.3, cam, on ? 0.4 * Math.sin(Math.min(1, v * 1.4) * P * 0.9 + 0.2) : 0); });
        ck.art.draw("c" + Math.round(a * 20), clockFace(a)); ck.at(0.8, 3.1, -0.6, cam, 0.9); tg.at(-0.75, tagY(2, 2.75, 0.55), -0.6, cam, 0.55 * pop(f, F.better - 4, 9));
        l.at(0.62, 0.583, 0.15, cam, 1.0); const sl = f > a0 + 40; b.show({ eyes: sl ? "sleep" : "wide", mouth: sl ? "smile" : "o", tilt: sl ? 14 : 3 }).at(0.62, 0.95, 0.2, cam, 0.45);
        r.show({ mode: "stand", expr: "joy", talk: talk(f), handR: [470 + 30 * Math.sin(f * 0.5), 330 + 50 * Math.cos(f * 0.4)], handL: [130, 420 + 40 * Math.sin(f * 0.37)] }, { hole: true }).at(-0.35, 0, 0, cam, 1.25); };
    },
  },
  { // 13 the emu detective looks at the coat through a magnifying glass
    a: at("guess") - 2,
    cam: (_f, t) => cam1(mix(0, 0.2, t), 1.3, 6.0),
    build: (g, w) => { const r = new Roosevelt(g), e = new Emu(g, 1.0), l = new Prop(g, 600, 600, lens, 1), b = new Bear(g);
      return (f, _t, cam) => { w.spot(0.3, 0, 1.7); r.show({ mode: "stand", expr: "smug", arm: "hips", armK: 1, blink: blink(f) }, { hole: true }).at(0.5, 0, 0, cam, 1.15); const pk = r.pt(POCKET[0], POCKET[1] + 40), [tx, ty] = ray(cam, pk, 1.0);
        e.front({ mood: "smug", hat: "#7a6a50", sway: 0.3 * Math.sin(f * 0.1), blink: blink(f, 1) }).at(-0.35, 0, 0.3, cam, 0.95); l.at(tx - 0.13 * 0.9, ty + 0.13 * 0.9 + 0.03 * Math.sin(f * 0.3), 1.0, cam, 0.9, 0.04 * Math.sin(f * 0.25));
        b.show({ eyes: "up", mouth: "o", look: 1, tilt: 6 }).at(-0.1, 0, 1.0, cam, 0.55); };
    },
  },
  { // 14 the answer was in his pocket: a big arrow with a question mark
    a: F.the - 2,
    cam: (_f, t) => cam1(mix(0.1, 0.25, t), 1.5, mix(5.4, 5.0, t), { focus: [0.2, 1.4, 0] }),
    build: (g, w, fx) => { const r = new Roosevelt(g), ar = new Prop(g, 700, 420, arrow, 1.0), b = new Bear(g), a0 = F.the - 2;
      return (f, _t, cam) => { w.spot(0.2, 0, 1.7); r.show({ mode: "stand", expr: f >= F.take ? "sly" : "smug", arm: "hips", armK: 1, blink: blink(f) }, { hole: true }).at(0.2, 0, 0, cam, 1.35);
        const pk = r.pt(POCKET[0] - 30, POCKET[1] - 10), [tx, ty] = ray(cam, pk, 0.8), k = pop(f, a0 + 2, 9), th = 0.45, s = 0.8, wob = 0.03 * Math.sin(f * 0.4);
        ar.at(tx - 0.57 * s * Math.cos(th) - wob, ty + 0.57 * s * Math.sin(th) + wob, 0.8, cam, s * k, -th);
        b.show({ eyes: "up", mouth: "flat", tilt: 8 * Math.sin(f * 0.15) }).at(-0.3, 0, 0.8, cam, 0.8); fx.put("quest", -0.3, 1.25, 0.9, 0.6 * pop(f, F.pocket, 9), cam, 1, 0.1 * Math.sin(f * 0.3)); };
    },
  },
  { // 15 the steel glasses case, big, with a neat round hole; stamped HELPED
    a: at("wrong") - 2,
    cam: (_f, t) => cam1(0, 1.5, mix(5.6, 5.3, t)),
    build: (g, w) => { const r = new Roosevelt(g), c = new Prop(g, 700, 420, caseCard, 1.0), st = new Prop(g, 600, 300, stamp, 1.0), b = new Bear(g), a0 = at("wrong") - 2;
      return (f, _t, cam) => { w.spot(0.2, 0, 1.8); c.at(-0.1, 1.75 + drop(f, a0 + 12, 2.5), 0.8, cam, 1.05, 0.03 * Math.sin(f * 0.2));
        r.show({ mode: "stand", expr: "smug", handL: [90, 400], handR: [520, 600], blink: blink(f) }).at(0.65, 0, -0.2, cam, 1.15); st.at(-0.05, 1.4, 1.0, cam, 0.95 * pop(f, F.helped - 2, 6), -0.0);
        b.show({ eyes: "wide", mouth: "smile", tilt: -5 }).at(-0.55, 0, 0.9, cam, 0.8); };
    },
  },
  { // 16 but the bullet went straight through it: a cross
    a: F.but - 2,
    cam: (_f, t) => cam1(0, 1.5, mix(5.3, 5.0, t)),
    build: (g, w) => { const r = new Roosevelt(g), c = new Prop(g, 700, 420, caseCard, 1.0), x = new Prop(g, 600, 600, cross, 1.0), bu = new Prop(g, 200, 120, bulletSide, 1.0), b = new Bear(g), a0 = F.but - 2;
      return (f, _t, cam) => { w.spot(0.2, 0, 1.8); c.at(-0.1, 1.75, 0.8, cam, 1.05); x.at(-0.1, 1.75, 1.0, cam, 1.25 * pop(f, F.through - 3, 8), 0.05);
        const u = lin(f, a0 + 8, a0 + 18); bu.at(mix(-1.6, 1.8, u), 1.84, 0.8, cam, u > 0 && u < 1 ? 0.8 : 0);
        r.show({ mode: "stand", expr: f >= F.through ? "unbothered" : "puzzled", handL: [90, 400], handR: [520, 600], blink: blink(f) }).at(0.65, 0, -0.2, cam, 1.15);
        b.show({ eyes: f >= F.through ? "shut" : "wide", mouth: f >= F.through ? "flat" : "o", tilt: -5 }).at(-0.55, 0, 0.9, cam, 0.8); };
    },
  },
  { // 17 "It was the speech": he pulls the folded pages out of the pocket, held up
    a: at("answer") - 2, set: "curtain",
    cam: (_f, t) => cam1(0.15, 1.55, mix(5.2, 4.9, t), { focus: [0.2, 1.6, 0] }),
    build: (g, w, fx) => { const r = new Roosevelt(g), wd = new Prop(g, 500, 460, wad, 1.0), b = new Bear(g), a0 = at("answer") - 2;
      return (f, _t, cam) => { w.spot(0.1, 0, 1.8); const u = seg(f, a0 + 2, a0 + 16), hx = mix(350, 470, u), hy = mix(520, 300, u);
        r.show({ mode: "stand", expr: "joy", handR: [hx, hy], handL: [130, 520], blink: blink(f) }, { papers: f < a0 + 8 ? 1 : 0 }).at(0.1, 0, 0, cam, 1.35);
        const hp = r.pt(hx, hy); wd.at(hp[0] + 0.12 * u, hp[1] + 0.22 * u, 0.3, cam, mix(0.3, 0.6, u) * (f >= a0 + 2 ? 1 : 0), 0.12 * u);
        for (let i = 0; i < 4; i++) { const a = ((f - a0) / 20 + i / 4) % 1; fx.put("star", -0.6 + i * 0.55, 2.3 + 0.5 * a, 0.6, 0.3 * Math.sin(a * P) * u, cam, 1, i); }
        b.show({ both: 0.5 + 0.5 * Math.sin(f * 0.8), eyes: "open", mouth: "smile" }).at(-0.5, 0, 0.6, cam, 0.8); };
    },
  },
  { // 18 Fifty pages: the stack ruffles, then a toy bullet crosses it left to right in slow motion and slows to a crawl
    a: F.fifty - 2, set: "curtain",
    cam: (_f, t) => ({ pos: [mix(-1.8, -1.6, t), mix(1.05, 1.0, t), mix(2.3, 2.5, t)], look: [0.1, 0.8, 0], fov: 50, focus: [0, 0.8, 0], blur: 3 }),
    build: (g, w, fx) => { pedestal(g, 0, 0); const pg = new Pages(g, 50).at(0, 0.32, 0), tg = tagProp(g, ["50 PAGES"], "#ffd23f"), b = new Bear(g), a0 = F.fifty - 2, b0 = a0 + 50;
      return (f, _t, cam) => { w.spot(0, 0, 1.5); tg.at(0.3, tagY(1, 1.8, 0.6), -0.5, cam, 0.6 * pop(f, a0 + 2, 9)); const rf = 1 - seg(f, b0 - 16, b0), u = lin(f, b0, F.down - 2), bx = mix(-1.5, 0.3, 1 - (1 - u) ** 3.2);
        for (let i = 0; i < 50; i++) { const fl = Math.max(0, Math.sin((f - a0) * 0.5 - i * 0.28)) * 0.55 * rf, bl = 1.15 * seg(bx, pg.px(i) - 0.14, pg.px(i) + 0.1) * (f >= b0 ? 1 : 0); pg.flip(i, Math.max(fl, bl)); }
        pg.bullet.position.set(f >= b0 - 6 ? bx : -9, 0.45, 0); if (u > 0 && u < 1) fx.put("dust", bx * 1.25 - 0.2, 0.88, 0.3, 0.22, cam, 0.5 * (1 - u), 1);
        b.show({ eyes: "wide", mouth: "o", look: -1 }).at(0.85, 0, -0.2, cam, 0.6); };
    },
  },
  { // 19 he unfolds the speech: every page has the same hole, he peeks through it
    a: F.down - 2, set: "curtain",
    cam: (_f, t) => cam1(mix(0, 0.05, t), 1.25, mix(6.9, 6.6, t), { focus: [0, 1.4, 0] }),
    build: (g, w) => { const r = new Roosevelt(g), pg = [0, 1, 2].map(() => new Prop(g, 500, 640, page, 1.0)), tg = tagProp(g, ["50 PAGES"], "#ffd23f"), b = new Bear(g), a0 = F.down - 2;
      return (f, _t, cam) => { w.spot(0, 0, 1.7); const u = seg(f, a0, a0 + 14), face = r.pt(300, 298); r.show({ mode: "stand", expr: "delighted", blink: blink(f), headTilt: 3 * Math.sin(f * 0.2), handR: [470, 520], handL: [130, 520] }).at(0, 0, -0.5, cam, 1.2);
        const fc = r.pt(300, 298), [px, py] = ray(cam, [fc[0], fc[1], face[2]], 0.8);
        pg.forEach((o, i) => { const dx = (i - 1) * 1.05 * u, s = i === 1 ? 1.3 : 1.1; o.at(px + dx, py + 0.02 + (i === 1 ? 0 : 0.0), 0.8 + 0.01 * i, cam, s * mix(0.4, 1, u), (i - 1) * 0.05 * u); });
        tg.at(0, tagY(1, 2.7, 0.7) + drop(f, a0 + 10, 3), -0.6, cam, 0.7); b.show({ eyes: "wide", mouth: "smile", look: 1 }).at(0.65, 0, 0.95, cam, 0.75); };
    },
  },
  { // 20 the bullet stayed: an x-ray card, a glowing bullet and a heart next to it, both smiling
    a: at("last") - 2, set: "curtain",
    cam: (_f, t) => cam1(0, 1.45, mix(5.9, 5.6, t)),
    build: (g, w, fx) => { const c = new Prop(g, 700, 1050, xray(0), 0.9), b = new Bear(g), a0 = at("last") - 2;
      return (f, _t, cam) => { w.spot(0, 0, 1.9); const gl = Math.round(0.5 + 2 * Math.sin(f * 0.25) + 2) / 4; c.art.draw("x" + gl, xray(gl)); const cy = 1.55 + drop(f, a0 + 12, 3); c.at(0, cy, 0.2, cam, 1.1, 0.015 * Math.sin(f * 0.15));
        const bx = (470 - 350) * 0.00216 * 1.1, by = cy - (650 - 525) * 0.00216 * 1.1; for (let i = 0; i < 3; i++) { const a = ((f - a0) / 24 + i / 3) % 1; fx.put("star", bx + 0.3 * Math.cos(i * 2.1 + 1), by + 0.3 * Math.sin(i * 2.1 + 1) + 0.1 * a, 0.5, 0.22 * Math.sin(a * P), cam, 1, i); }
        b.show({ wave: 0.5 + 0.5 * Math.sin(f * 0.3), eyes: "open", mouth: "smile" }).at(-0.55, 0, 0.9, cam, 0.75); };
    },
  },
  { // 21 old, in a rocking chair with the bear: KEPT IT
    a: F.heL - 2,
    cam: (_f, t) => cam1(0, 1.15, mix(5.4, 5.1, t), { focus: [0, 1.2, 0] }),
    build: (g, w) => { const r = new Roosevelt(g, OLD), ch = new Prop(g, 600, 800, chairBack, 1.0), rk = new Prop(g, 600, 300, rockers, 1.0), b = new Bear(g), tg = tagProp(g, ["KEPT IT"], "#ffd23f"), a0 = F.heL - 2;
      return (f, _t, cam) => { w.spot(0, 0, 1.7); const th = 0.05 * Math.sin(f * 0.13), q = (x: number, y: number): [number, number] => [x * Math.cos(th) - y * Math.sin(th), x * Math.sin(th) + y * Math.cos(th)];
        tg.at(0, tagY(1, 2.5, 0.7) + drop(f, a0 + 12, 3), -0.3, cam, 0.7);
        const c = q(0, 1.53), p = q(0, 0.3), k = q(0.0, 0.5), l = q(0, 0.28); ch.at(c[0], c[1], -0.15, cam, 1.35, th); r.show({ mode: "sit", expr: "content", blink: blink(f), seed: 3 }, { papers: 0, chain: false }).at(p[0], p[1], 0, cam, 1.65, false, th);
        b.show({ wave: 0.5 + 0.5 * Math.sin(f * 0.3), eyes: "open", mouth: "smile" }).at(k[0], k[1], 0.15, cam, 0.65, th); rk.at(l[0], l[1], 0.25, cam, 1.4, th); };
    },
  },
  { // 22 send this to the friend who never stops talking: the emu and an endless speech, a friend asleep, the bear in ear muffs
    a: at("ask") - 2, set: "hall",
    cam: (_f, t) => cam1(0.05, 1.15, mix(6.2, 5.8, t), { focus: [0, 1.2, 0] }),
    build: (g, w) => { const e = new Emu(g, 1.0), l = new Prop(g, 500, 580, lectern, 1), fr = new Person(g, FRIEND), z = new Prop(g, 360, 280, zzz, 0.7), b = new Bear(g), rolls = [new Roll(g), new Roll(g)], a0 = at("ask") - 2;
      return (f, _t, cam) => { w.spot(-0.1, 0, 2.0); const L = seg(f, a0, a0 + 90); rolls[0].set(-0.55, 0.35, mix(0.3, 2.9, L)); rolls[1].set(0.05, 0.35, mix(0.1, 2.3, seg(f, a0 + 20, a0 + 100)));
        l.at(-0.5, 0.583 * 1.15, 0.2, cam, 1.15); e.front({ mood: "smug", open: Math.sin(f * 1.4) > 0 ? 0.6 : 0, sway: 0.3 * Math.sin(f * 0.1) }).at(-0.5, 0, -0.3, cam, 1.15);
        const br = 1 + 0.02 * Math.sin(f * 0.2); fr.front({ mode: "sit", expr: "tired", blink: true, headTilt: 18 + 3 * Math.sin(f * 0.2), seed: 5 }).at(0.85, 0, 0.1, cam, 0.95 * br);
        const v = (f / 40) % 1; z.at(0.85, 1.1 + 0.25 * v, 0.2, cam, 0.5 * Math.sin(Math.min(1, v * 1.3) * P * 0.9 + 0.2));
        b.show({ muffs: true, eyes: "shut", mouth: "smile", tilt: 3 * Math.sin(f * 0.2) }).at(0.35, 0, 1.0, cam, 0.7); };
    },
  },
];
export const TeddyBullet = makeFilm<Toy>(SHOTS, timing as never, (s) => new Toy(s, SHOTS), "#0c5a64", 0.76, ["The teddy bear man", "was shot.", "What saved him?"]);
export const KEYS = F;
export { SHOTS };
