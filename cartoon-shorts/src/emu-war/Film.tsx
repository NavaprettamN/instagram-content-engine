// "The Army That Lost a War to Birds": every shot is keyed to the spoken words in voice/timing.json.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, BrightnessContrastEffect, HueSaturationEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import timing from "../../stories/emu-war/voice/timing.json";
import { LensBlur } from "../lib/lensblur";
import { CHAR } from "../lib/shade";
import { INK, Outfit } from "../lib/toon";
import { Person } from "../lib/cards";
import { cycle, Emu, Flock } from "../lib/emu";
import { box, crate, cyl, Fx, grp, lewis, post, rnd, truck, wheat, wire, World } from "./world";
import { Captions } from "../lib/Captions";

export const FPS = 30;
export const FRAMES = Math.ceil((timing.duration + 0.9) * FPS);
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** frame on which a word of a line is spoken */
export const at = (line: string, word?: string, nth = 0) => {
  const l = timing.lines.find((x) => x.id === line)!;
  if (!word) return Math.round(l.start * FPS);
  const w = l.words.filter((x) => norm(x[0] as string) === word)[nth];
  if (!w) throw new Error(`no word ${word} in ${line}`);
  return Math.round((w[1] as number) * FPS);
};

const c01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const t = c01(x); return t * t * (3 - 2 * t); };
const seg = (f: number, a: number, b: number) => ease((f - a) / (b - a));
const lin = (f: number, a: number, b: number) => c01((f - a) / (b - a));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** overshooting pop 0 -> 1 */
const pop = (f: number, a: number, d = 9) => { const t = c01((f - a) / d), s = 1.70158; return t <= 0 ? 0 : 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2; };
/** drop from height h, landing on frame a, with a small bounce */
const drop = (f: number, a: number, h = 5) => f < a ? h * (1 - ((f - (a - 9)) / 9) ** 2) : 0.18 * Math.abs(Math.sin((f - a) * 0.5)) * Math.exp(-(f - a) / 5);
const talk = (f: number) => Math.max(0, Math.sin(f * 1.15)) * 0.8;
const blink = (f: number, s = 0) => (f + s * 23) % 78 > 74;

const KHAKI = "#b99b62", SLOUCH = { hat: "straw", cap: "#a88a55", band: "#6e4524" } as Partial<Outfit>;
const MAJOR: Outfit = { jacket: "#8f7a45", pants: "#6d5c38", boots: INK, ...SLOUCH, moustache: "#6b3f22", buttons: "#e8c45a", hbelt: "#6e4524", sash: "#c0353a", build: "stout" };
const SOLDIER: Outfit = { jacket: KHAKI, pants: "#7d6b42", boots: "#4a3020", ...SLOUCH, hbelt: "#6e4524" };
const FARM1: Outfit = { jacket: "#4f78a8", pants: "#5b4a3a", boots: "#4a3020", hat: "straw", scarf: "#c0353a" };
const FARM2: Outfit = { jacket: "#a8503c", pants: "#4a5468", boots: "#4a3020", hat: "straw", beard: "#8a5a34" };
const MINISTER: Outfit = { jacket: "#2f3246", pants: "#2f3246", boots: INK, hat: "bowler", cap: "#23222c", moustache: "#c9c4bc", tie: "#c0353a", build: "stout" };

type Cam = { pos: [number, number, number]; look: [number, number, number]; fov?: number; focus?: [number, number, number]; blur?: number; gold?: number; roll?: number; sun?: [number, number, number] };
type Upd = (f: number, t: number, cam: THREE.PerspectiveCamera) => void;
type Shot = { a: number; cam: (f: number, t: number) => Cam; build: (g: THREE.Group, w: World, fx: Fx) => Upd };

const flash = (fx: Fx, f: number, x: number, y: number, z: number, cam: THREE.Camera, s = 0.9) => { if (f % 4 < 2) fx.put("flash", x, y, z, s * (0.8 + 0.4 * rnd(f)), cam, 1, f); };
const V3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const F = {
  birds1: at("hook", "birds"), won: at("hook", "and"), crops: at("invade", "they"), holes: at("invade", "and"), so: at("ask", "so"), yes: at("ask", "yes"), govt: at("ask", "and"),
  major: at("army", "major"), two: at("army", "two"), guns: at("army", "machine"), bullets: at("army", "ten"), split: at("day1", "the", 1), wait: at("dam", "waited"), thousand: at("dam", "a", 1),
  fire: at("dam", "opened"), jam: at("dam", "jammed"), but: at("truck", "but"), bumpy: at("truck", "and"), tall: at("lookout", "one"), others: at("lookout", "while"), pack: at("quit", "then"),
  report: at("end"), except: at("end", "except"), dignity: at("end", "dignity"),
};

const SHOTS: Shot[] = [
  { // 1a the army poses; emu heads rise out of the wheat behind them
    a: 0,
    cam: (f, t) => ({ pos: [mix(0.5, 0, t), mix(1.9, 1.7, t), mix(8.0, 7.2, t)], look: [0, mix(1.15, 1.3, t), 0], fov: 42, focus: [0, 1.2, mix(0.6, -1.6, seg(f, F.birds1 - 14, F.birds1))], blur: 9 }),
    build: (g, w) => {
      const m = new Person(g, MAJOR), a = new Person(g, SOLDIER), b = new Person(g, { ...SOLDIER, moustache: "#4a3020" }), gun = lewis();
      gun.position.set(-0.05, 0, 1.6); gun.rotation.y = 0.75; gun.scale.setScalar(0.8); g.add(gun, wheat(w, -9, 9, -12, -1.4, 1500));
      const em = [[-1.05, -2.3], [0.1, -2.7], [1.15, -2.2]].map(() => new Emu(g));
      return (f, t, cam) => {
        const k = F.birds1;
        m.front({ mode: "stand", expr: f < k ? "smug" : "nervous", arm: "hips", armK: 1, lean: Math.sin(f * 0.1) * 1.5, headTilt: Math.sin(f * 0.13) * 3, blink: blink(f), seed: 3, look: f > k + 6 ? -0.8 : 0 }).at(0, 0, 0.3, cam, 1.02);
        a.front({ mode: "stand", expr: f < k + 3 ? "determined" : "shock", lean: Math.sin(f * 0.09 + 1) * 1.5, blink: blink(f, 1), seed: 5, look: f > k + 3 ? 1 : 0 }).at(-0.95, 0, 0, cam, 0.95);
        b.front({ mode: "stand", expr: f < k + 5 ? "stern" : "shock", lean: Math.sin(f * 0.11 + 2) * 1.5, blink: blink(f, 2), seed: 8, look: f > k + 5 ? -1 : 0 }).at(0.95, 0, 0, cam, 0.95);
        em.forEach((e, i) => { const u = pop(f, k - 10 + i * 5, 11); e.front({ mood: "angry", sway: Math.sin(f * 0.12 + i), blink: blink(f, i) }).at([-1.0, 0.05, 1.05][i], mix(-1.6, 0.55, u), [-1.7, -2.0, -1.6][i], cam, 0.98); });
      };
    },
  },
  { // 1b "and the birds won": the army runs, the emus chase
    a: F.won - 2,
    cam: (f, t) => ({ pos: [0.4, 1.7, 9.2], look: [0, 1.05, 0], fov: 42, focus: [0, 1, 0], blur: 5, roll: Math.sin(f * 0.9) * 0.006 }),
    build: (g, _w, fx) => {
      const p = [new Person(g, SOLDIER), new Person(g, MAJOR), new Person(g, SOLDIER)], fl = new Flock(g, 9, cycle("run"));
      return (f, t, cam) => {
        const s = (f - F.won) * 0.085;
        p.forEach((q, i) => { const x = -0.55 + s * 0.45 + i * 0.68; q.side({ mode: "march", phase: (f / 11 + i * 0.3) % 1, expr: "terror", stride: 1.5, sweat: ((f + i * 5) % 14) / 14, seed: 3 + i }).at(x, 0.05 * Math.abs(Math.sin(f * 0.55 + i)), i * 0.25, cam, 0.92); fx.trail(f, x, 0.3, 1, cam, 0.35, 4, i); });
        fl.each(f / 13, cam, (i) => { const x = -2.25 + s * 0.8 - Math.floor(i / 2) * 1.05 - (i % 2) * 0.4; if (i < 5) fx.trail(f, x, 0.2, 1, cam, 0.5, 4, i + 5); return { x, z: (i % 2) * -1.1 + 0.2, s: 0.86 + 0.1 * rnd(i) }; });
      };
    },
  },
  { // 2a twenty thousand emus pour over the plain
    a: at("invade") - 3,
    cam: (f, t) => ({ pos: [mix(-3, 0, t), mix(7.5, 5.2, t), 16], look: [mix(-1, 0, t), 0.6, -6], fov: 44, focus: [0, 1, 2], blur: 4 }),
    build: (g, w, fx) => {
      const n = 150, fl = new Flock(g, n, cycle("walk")); g.add(wheat(w, -14, 14, 5.5, 11, 900));
      return (f, _t, cam) => { const s = (f - at("invade")) * 0.05;
        fl.each(f / 16, cam, (i) => ({ x: (rnd(i, 1) - 0.5) * (9 + 0.62 * (i / n) * 60), z: 4 - (i / n) * 58 + s + rnd(i, 2) * 2, s: 0.8 + 0.2 * rnd(i, 3) }));
        for (let i = 0; i < 26; i++) { const a = (f / 40 + rnd(i)) % 1; fx.put("dust", (rnd(i, 1) - 0.5) * 22, 0.4 + a, 2 - rnd(i, 2) * 26, 1 + 2 * a, cam, 0.5 * (1 - a), i); } };
    },
  },
  { // 2b they eat the crops
    a: F.crops - 2,
    cam: (f, t) => ({ pos: [mix(-0.5, 0.4, t), 1.7, mix(9.0, 7.8, t)], look: [0, 0.9, 0], fov: 40, focus: [0, 0.9, 0.6], blur: 11 }),
    build: (g, w) => {
      const e = [new Emu(g), new Emu(g), new Emu(g)]; g.add(wheat(w, -8, 8, -12, -1.2, 1300), wheat(w, -1.7, 1.7, 0.75, 1.25, 26));
      return (f, _t, cam) => e.forEach((q, i) => { const b = 0.5 + 0.5 * Math.sin(f * 0.42 + i * 2.1); q.side({ neck: mix(0.45, 0.88, b), open: b < 0.45 ? 0.9 : 0.1, blink: blink(f, i), mood: "smug" }).at([-1.3, 1.3, -0.2][i], 0, [0.2, 0.3, -0.9][i], cam, [0.8, 0.8, 0.9][i], i === 1); });
    },
  },
  { // 2c the fence comes down
    a: F.holes - 2,
    cam: (f, t) => ({ pos: [mix(1.4, 0.9, t), 1.9, mix(8, 6.8, t)], look: [0, 0.95, 0], fov: 40, focus: [0, 0.9, 0.5], blur: 7 }),
    build: (g, _w, fx) => {
      const mid = [post(-0.5, 0), post(0.5, 0)]; g.add(...mid);
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = s * (1.5 + i * 1.3); g.add(post(x, 0)); for (const y of [0.5, 0.9, 1.3]) if (i) g.add(wire(V3(x, y, 0), V3(x - s * 1.3, y, 0))); }
      const wires = [0.5, 0.9, 1.3].map((y) => wire(V3(-1.5, y, 0), V3(1.5, y, 0))); g.add(...wires);
      const em = Array.from({ length: 6 }, () => new Emu(g, 0.8));
      return (f, _t, cam) => { const k = F.holes + 14, d = ease((f - k) / 8);
        mid.forEach((p, i) => { p.rotation.set(d * 1.5, 0, (i ? -1 : 1) * d * 0.5); p.position.y = mix(0.75, 0.08, d); p.position.z = d * 0.9; }); wires.forEach((x) => (x.visible = f < k + 1));
        em.forEach((e, i) => { const z = -2.6 - i * 1.5 + (f - k + 14) * 0.105, hop = Math.max(0, 1 - Math.abs(z) / 0.9) * 0.35; e.front({ mode: "run", phase: (f / 13 + i * 0.3) % 1, mood: i ? "smug" : "angry", sway: Math.sin(f * 0.3 + i) }).at([0, -0.45, 0.5, -0.1, 0.45, -0.4][i], hop, z, cam, 0.8); });
        for (let i = 0; i < 7; i++) { const a = lin(f, k, k + 24); fx.put("dust", (i - 3) * 0.4, 0.2 + a, 0.6, 0.6 + 1.6 * a, cam, f < k ? 0 : 0.8 * (1 - a), i); } };
    },
  },
  { // 3a the farmers
    a: at("ask") - 3,
    cam: (f, t) => ({ pos: [mix(-0.5, 0.1, t), 1.55, mix(7.0, 6.2, t)], look: [0, 1.05, 0], fov: 38, focus: [0, 1.1, 0.2], blur: 12 }),
    build: (g, w) => {
      const a = new Person(g, FARM1), b = new Person(g, FARM2); g.add(wheat(w, -9, 9, -12, -2.2, 700, (x) => Math.sin(x * 3) > 0.1));
      const shed = grp(box(4, 2.6, 3, "#a8583c", 0, 1.3, 0), box(4.6, 0.15, 3.6, "#7d8288", 0, 2.75, 0), box(1.1, 1.8, 0.1, "#5b3626", 0, 0.9, 1.52)); shed.position.set(3.4, 0, -8); g.add(shed);
      const tank = grp(cyl(1, 1, 1.4, "#9aa3a8", 0, 3.1, 0), box(0.14, 2.4, 0.14, "#7a5238", -0.6, 1.2, 0.5), box(0.14, 2.4, 0.14, "#7a5238", 0.6, 1.2, 0.5)); tank.position.set(-4, 0, -9); g.add(tank);
      return (f, _t, cam) => { const s = f >= F.so;
        a.front({ mode: "stand", expr: s ? "idea" : "sad", arm: s ? "up" : undefined, armK: pop(f, F.so, 8), armRaw: true, talk: s ? talk(f) : 0, lean: Math.sin(f * 0.11) * 2, headTilt: s ? 3 : -5, blink: blink(f), seed: 4 }).at(-0.55, 0, 0.2, cam, 1);
        b.front({ mode: "stand", expr: f >= F.so + 12 ? "biggrin" : f >= F.so ? "aha" : "angry", arm: "fist", armK: 0.7 + 0.3 * Math.sin(f * 0.35), lean: Math.sin(f * 0.1 + 2) * 2, blink: blink(f, 1), seed: 9, facing: -1 }).at(0.6, 0, 0, cam, 1); };
    },
  },
  { // 3b the minister says yes
    a: F.govt - 2,
    cam: (f, t) => ({ pos: [0.3, 1.5, mix(5.6, f >= F.yes ? 4.0 : 4.6, t)], look: [0, 1.3, 0], fov: 38, focus: [0, 1.3, 0.3], blur: 11 }),
    build: (g) => {
      const p = new Person(g, MINISTER), W = "#efe6d2"; const h = grp(box(11, 0.3, 3, W, 0, 0.15, -3.2), box(10, 0.3, 2.6, W, 0, 0.45, -3.4), box(9.5, 4.2, 1, "#e0d3b8", 0, 2.6, -5), box(10.4, 0.6, 2.4, W, 0, 4.9, -4));
      for (let i = 0; i < 6; i++) h.add(cyl(0.27, 0.32, 4.1, W, -4 + i * 1.6, 2.6, -3)); h.add(box(1.3, 2.4, 0.1, "#6e4524", 0, 1.8, -4.45)); g.add(h);
      const desk = grp(box(2.1, 0.12, 0.8, "#8a5a34", 0, 0.82, 0), box(1.9, 0.78, 0.6, "#744a2b", 0, 0.4, 0), box(0.4, 0.03, 0.3, "#fffaf0", -0.45, 0.9, 0.1), cyl(0.05, 0.07, 0.12, INK, 0.5, 0.94, 0.1)); desk.position.z = 1.1; g.add(desk);
      return (f, _t, cam) => { const y = f >= F.yes - 2; p.front({ mode: "stand", expr: y ? "joy" : "thinking", arm: y ? "up" : "chest", armK: y ? pop(f, F.yes - 3, 8) : 1, armRaw: true, headTilt: y ? 5 : -4, talk: y ? 0.8 : 0, lean: Math.sin(f * 0.12) * 1.5, blink: blink(f), seed: 6 }).at(0, 0, 0.3, cam, 1.08); };
    },
  },
  { // 4 the whole army, dropped in word by word
    a: at("army") - 3,
    cam: (f, t) => ({ pos: [0, mix(1.7, 2.5, seg(f, F.major, F.bullets)), mix(6.6, 8.6, seg(f, F.major, F.bullets)) - 0.5 * t], look: [0, 1.2, 0], fov: 40, focus: [0, 1, 0.3], blur: 5 }),
    build: (g, _w, fx) => {
      const m = new Person(g, MAJOR), s = [new Person(g, SOLDIER), new Person(g, { ...SOLDIER, moustache: "#4a3020" })], gs = [lewis(), lewis()]; g.add(...gs);
      const cr = Array.from({ length: 6 }, (_, i) => { const c = crate("10,000"); g.add(c); return c; });
      return (f, _t, cam) => {
        const land = (a: number, x: number, z: number) => { const u = lin(f, a, a + 14); if (f >= a) for (const d of [-1, 1]) fx.put("dust", x + d * (0.3 + 0.7 * u), 0.15 + 0.2 * u, z + 0.1, 0.5 + 0.6 * u, cam, 0.8 * (1 - u), d); };
        const a0 = F.major - 9; m.mesh.visible = f > a0 - 9; m.front({ mode: f < a0 ? "fall" : "stand", expr: "stern", arm: f < a0 ? undefined : "hips", armK: 1, blink: blink(f), lean: Math.sin(f * 0.1) * 1.5, seed: 3 }); if (f > a0 - 9) { m.at(0, drop(f, a0), 0, cam, 1.05); land(a0, 0, 0); }
        s.forEach((q, i) => { const a = F.two + 2 + i * 6, x = i ? 1.05 : -1.05; q.mesh.visible = f > a - 9; if (f > a - 9) { q.front({ mode: f < a ? "fall" : "stand", expr: f < a ? "shock" : "determined", blink: blink(f, i + 1), lean: Math.sin(f * 0.1 + i) * 1.5, seed: 5 + i * 3 }).at(x, drop(f, a), 0.1, cam, 0.95); land(a, x, 0.1); } });
        gs.forEach((q, i) => { const a = F.guns + i * 6, x = i ? 0.75 : -0.75; q.visible = f > a - 9; q.position.set(x, drop(f, a), 1.7); q.rotation.y = i ? -2.2 : 2.2; q.scale.setScalar(0.85); land(a, x, 1.7); });
        cr.forEach((q, i) => { const a = F.bullets + 3 + i * 4, r = i < 3 ? 0 : i < 5 ? 1 : 2, x = [-1, 0, 1, -0.5, 0.5, 0][i]; q.visible = f > a - 9; q.position.set(x * 1.62, r * 0.88 + drop(f, a, 6), -1.7); q.scale.setScalar(1.7); if (!r) land(a, x * 1.6, -1.1); });
      };
    },
  },
  { // 5a day one: they open fire
    a: at("day1") - 3,
    cam: (f, t) => ({ pos: [mix(0.9, 0.7, t), 1.35, mix(6.4, 5.8, t)], look: [0.35, 0.95, 0], fov: 40, focus: [0, 0.9, 0.4], blur: 10, roll: f > at("day1", "opened") ? (f % 2 ? 0.006 : -0.006) : 0 }),
    build: (g, _w, fx) => {
      const a = new Person(g, SOLDIER), m = new Person(g, MAJOR), gun = lewis(); gun.position.set(0.1, 0, 0.9); gun.rotation.y = 0.75 + Math.PI; g.add(gun);
      const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshStandardMaterial({ color: "#bd7d54" })); mound.scale.set(1.9, 0.38, 0.6); mound.position.set(0.2, 0, 1.15); mound.receiveShadow = true; g.add(mound);
      return (f, _t, cam) => { const on = f >= at("day1", "opened"), j = on ? Math.sin(f * 2.4) : 0; gun.userData.top.position.z = j * 0.03; gun.userData.pan.rotation.y = on ? f * 0.5 : 0;
        a.front({ mode: "stand", crouch: 1, expr: on ? "yell" : "determined", lean: 6 + j * 2, headTilt: j * 2, facing: 1, turn: 0.8, seed: 5 }).at(-0.45, 0, 0.45, cam, 0.98);
        m.front({ mode: "stand", expr: on ? "yell" : "stern", talk: on ? talk(f) : 0, arm: "point", armK: pop(f, at("day1", "opened") - 5), armRaw: true, blink: blink(f), lean: Math.sin(f * 0.1) * 2, seed: 3 }).at(-0.75, 0, -1.0, cam, 1.05);
        if (on) flash(fx, f, 1.02, 0.74, 1.95, cam, 0.75); };
    },
  },
  { // 5b the flock bursts apart, seen from above
    a: F.split - 2,
    cam: (f, t) => ({ pos: [0, mix(9, 13, t), mix(10, 14, t)], look: [0, 0, -0.5], fov: 42, focus: [0, 0.6, 0], blur: 5 }),
    build: (g, _w, fx) => { const fl = new Flock(g, 44, cycle("run"));
      return (f, _t, cam) => { const k = at("day1", "split"), d = Math.max(0, f - k) * 0.075;
        fl.each(f / 13, cam, (i) => { const an = i * 2.399, r = 0.42 * Math.sqrt(i) + d * (0.75 + 0.5 * rnd(i)); if (f > k && i % 3 === 0) { const a = ((f - k) / 16 + rnd(i)) % 1; fx.put("dust", (r - a * 1.4) * Math.cos(an), 0.2 + 0.4 * a, (r - a * 1.4) * Math.sin(an), 0.5 + a, cam, 0.75 * (1 - a), i); } return { x: r * Math.cos(an), z: r * Math.sin(an), s: 0.72, flip: Math.cos(an) < 0 }; }); }; },
  },
  { // 6a hiding by the dam
    a: at("dam") - 3,
    cam: (f, t) => ({ pos: [mix(-0.6, 0.2, t), mix(3.0, 2.7, t), mix(8.6, 7.8, t)], look: [0, 0.7, 0], fov: 38, focus: [0, 0.8, 0.2], blur: 9 }),
    build: (g) => {
      const p = [new Person(g, SOLDIER), new Person(g, MAJOR), new Person(g, { ...SOLDIER, moustache: "#4a3020" })];
      const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshStandardMaterial({ color: "#bd7d54", roughness: 1 })); mound.scale.set(2.6, 0.72, 0.8); mound.position.set(0, -0.05, 1.0); mound.castShadow = mound.receiveShadow = true; g.add(mound);
      const water = new THREE.Mesh(new THREE.CircleGeometry(4.5, 48), new THREE.MeshStandardMaterial({ color: "#3f8fae", roughness: 0.15, metalness: 0.1 })); water.rotation.x = -Math.PI / 2; water.scale.y = 0.8; water.position.set(0.4, 0.03, -4.4); water.receiveShadow = true; g.add(water);
      for (let i = 0; i < 22; i++) { const an = rnd(i) * 6.28; const r = cyl(0.02, 0.03, 0.9, "#7f9a52", 0.6 + 4.6 * Math.cos(an), 0.45, -4.2 + 2.6 * Math.sin(an), 5); r.rotation.z = (rnd(i, 1) - 0.5) * 0.4; g.add(r); }
      const tw = new THREE.Mesh(new THREE.IcosahedronGeometry(0.33, 1), new THREE.MeshBasicMaterial({ color: "#8a6238", wireframe: true })); g.add(tw);
      return (f, _t, cam) => { const w = f - F.wait; tw.position.set(-3.4 + w * 0.1, 0.35 + 0.25 * Math.abs(Math.sin(w * 0.2)), 2.7); tw.rotation.z = -w * 0.25;
        p.forEach((q, i) => { const up = pop(f, at("dam") + 6 + i * 6, 12); q.front({ mode: "stand", expr: f > F.wait ? "bored" : (["determined", "plotting", "sly"] as const)[i], look: Math.sin(f * 0.07 + i), headTilt: Math.sin(f * 0.1 + i) * 4, blink: blink(f, i), seed: 3 + i * 2 }).at((i - 1) * 0.95, mix(-1.7, -0.62, up), 0.2, cam, 1); }); };
    },
  },
  { // 6b a thousand emus walk straight at the lens
    a: F.thousand - 2,
    cam: (f, t) => ({ pos: [0, mix(1.5, 1.25, t), 7], look: [0, 1.25, -4], fov: 40, focus: [0, 1.2, mix(-5, 1.2, t)], blur: 7 }),
    build: (g, _w, fx) => { const fl = new Flock(g, 130, cycle("walk")), lead = new Emu(g);
      return (f, _t, cam) => { const s = (f - F.thousand) * 0.052;
        lead.front({ mode: "run", phase: (f / 20) % 1, mood: "angry", sway: Math.sin(f * 0.3), blink: blink(f) }).at(0, 0, -2.6 + s, cam, 0.95);
        fl.each(f / 20, cam, (i) => { const row = Math.floor(i / 9), c = (i % 9) - 4; return { x: (c + (row % 2) * 0.5 + (rnd(i) - 0.5) * 0.35) * (1.15 + row * 0.06), z: -4.4 - row * 1.7 + s + rnd(i, 2) * 0.6, s: 0.8 + 0.15 * rnd(i, 3) }; });
        for (let i = 0; i < 18; i++) { const a = (f / 40 + rnd(i)) % 1; fx.put("dust", (rnd(i, 1) - 0.5) * 9, 0.2 + 0.6 * a, -2 + s - rnd(i, 2) * 14, 0.7 + 1.4 * a, cam, 0.45 * (1 - a), i); } }; },
  },
  { // 6c they open fire and the gun jams
    a: F.fire - 3,
    cam: (f, t) => { const z = seg(f, F.jam - 6, F.jam + 4); return { pos: [mix(0.9, 0.5, z), mix(1.45, 1.4, z), mix(6.6, 6.2, z)], look: [0.1, 1.02, 0], fov: 40, focus: [0, 0.9, 0.6], blur: 9, roll: f < F.jam ? (f % 2 ? 0.007 : -0.007) : 0.02 * z }; },
    build: (g, _w, fx) => {
      const a = new Person(g, SOLDIER), m = new Person(g, MAJOR), e = new Emu(g), gun = lewis(); gun.position.set(0.0, 0, 1.0); gun.rotation.y = 0.75 + Math.PI; g.add(gun);
      return (f, _t, cam) => { const j = f < F.jam, r = j ? Math.sin(f * 2.4) : 0, u = f - F.jam; gun.userData.top.position.z = r * 0.03; gun.userData.pan.rotation.y = Math.min(f, F.jam) * 0.5; gun.userData.top.rotation.x = j ? 0 : 0.22 * pop(f, F.jam, 8);
        a.front({ mode: "stand", crouch: 0.9, expr: j ? "yell" : "awkward", lean: j ? 6 + r * 2 : 2, facing: 1, turn: 0.7, seed: 5, blink: j ? false : blink(f) }).at(-0.75, 0, 0.45, cam, 0.98);
        m.front({ mode: "stand", expr: j ? "yell" : "furious", flush: j ? 0 : lin(f, F.jam + 4, F.jam + 20), arm: j ? "point" : "hips", armK: 1, talk: j ? talk(f) : 0, lean: Math.sin(f * 0.1) * 2, seed: 3 }).at(0.05, 0, -0.9, cam, 1.05);
        e.side({ neck: 0.12, mood: "smug", blink: blink(f), sway: Math.sin(f * 0.2) }).at(mix(3.4, 1.3, pop(f, F.jam + 4, 12)), 0, -0.3, cam, 0.78, true);
        if (j) flash(fx, f, 0.92, 0.74, 2.05, cam, 0.75);
        else { for (let i = 0; i < 6; i++) { const q = lin(f, F.jam + i * 2, F.jam + 26 + i * 2); fx.put("smoke", 0.1 + (rnd(i) - 0.5) * 0.4, 0.95 + 1.0 * q, 1.35, 0.3 + 0.8 * q, cam, f < F.jam + i * 2 ? 0 : 0.8 * (1 - q), i); } fx.put("spring", 0.1 + u * 0.035, 1.0 + u * 0.12 - u * u * 0.0055, 1.6, 0.4, cam, u < 24 ? 1 : 0, u * 0.3); } };
    },
  },
  { // 7a the truck gives chase and loses
    a: at("truck") - 3,
    cam: (f, t) => ({ pos: [mix(-9.5, -11.5, t), mix(2.6, 3.0, t), mix(9.5, 10.5, t)], look: [mix(0.4, 0.1, t), 1.05, 0], fov: 40, focus: [-1, 1, 0.6], blur: 5 }),
    build: (g, _w, fx) => {
      const tr = truck(), gun = lewis(false), dr = new Person(g, SOLDIER), gn = new Person(g, { ...SOLDIER, moustache: "#4a3020" }), fl = new Flock(g, 7, cycle("run")), road = Array.from({ length: 26 }, (_, i) => { const b = i % 3 ? new THREE.Mesh(new THREE.IcosahedronGeometry(0.35, 1), new THREE.MeshStandardMaterial({ color: "#93a05a" })) : post(0, 0); g.add(b); return b; });
      gun.scale.setScalar(0.9); g.add(tr, gun);
      return (f, _t, cam) => { const t0 = at("truck"), v = (f - t0) * 0.2, b = 0.05 * Math.abs(Math.sin(f * 0.5)), x = 1.6 + seg(f, F.but, F.bumpy) * 0.7;
        road.forEach((o, i) => { o.position.x = ((i * 1.9 + v) % 26) - 13; o.position.z = i % 3 ? (i % 2 ? -3.4 : 3.2) - rnd(i) : -4.5; if (i % 3) { o.position.y = 0.12; o.scale.y = 0.6; } });
        tr.position.set(x, 0, 0); tr.userData.body.position.y = b; tr.userData.body.rotation.z = Math.sin(f * 0.5) * 0.02; tr.userData.wheels.forEach((w: THREE.Object3D) => (w.rotation.y = f * 0.4));
        dr.front({ mode: "stand", expr: f < F.but ? "determined" : "vexed", facing: -1, turn: 0.8, seed: 5, blink: blink(f) }).at(x - 0.4, 0.25 + b, -0.1, cam, 0.8);
        gn.front({ mode: "stand", expr: f < F.but ? "biggrin" : "puzzled", facing: -1, turn: 0.8, crouch: 0.4, lean: Math.sin(f * 0.5) * 3, seed: 8 }).at(x + 1.5, 0.9 + b, 0, cam, 0.8);
        gun.position.set(x + 0.8, 1.35 + b, 0.35); gun.rotation.y = Math.PI / 2;
        const lead = seg(f, F.but - 4, F.bumpy) * 2.6; fl.each(f / 12, cam, (i) => { const ex = -2.0 - lead * (1 + 0.12 * i) - (i % 4) * 0.75 + 0.2 * Math.sin(f * 0.1 + i); fx.trail(f, ex + 0.2, (i % 2) * -1.3 + 0.7, -1, cam, 0.45, 3, i); return { x: ex, z: (i % 2) * -1.4 + 0.6, s: 0.8, flip: true }; });
        fx.trail(f, x + 1.6, 0.9, -1, cam, 1.0, 8, 9); };
    },
  },
  { // 7b the bumpy ride
    a: F.bumpy - 2,
    cam: (f, t) => ({ pos: [2.4, 2.3, mix(8.4, 7.8, t)], look: [1.1, 1.6 + 0.05 * Math.sin(f * 0.8), 0], fov: 42, focus: [1.2, 1.5, 0.3], blur: 9, roll: Math.sin(f * 0.62) * 0.05 }),
    build: (g, _w, fx) => {
      const tr = truck(), gun = lewis(false), gn = new Person(g, { ...SOLDIER, moustache: "#4a3020" }), road = Array.from({ length: 24 }, (_, i) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 1), new THREE.MeshStandardMaterial({ color: i % 2 ? "#93a05a" : "#a85c35" })); g.add(b); return b; }), hats = new Emu(g);
      g.add(tr, gun);
      return (f, _t, cam) => { const v = f * 0.24, h = Math.abs(Math.sin(f * 0.31)), tilt = Math.sin(f * 0.62) * 0.09;
        road.forEach((o, i) => o.position.set(((i * 1.7 + v) % 24) - 12, 0.05, -2.6 - 3 * rnd(i)));
        tr.position.y = h * 0.22; tr.rotation.z = tilt; tr.userData.wheels.forEach((w: THREE.Object3D) => (w.rotation.y = f * 0.45));
        const y = 1.0 + h * 0.22 + 0.75 * Math.abs(Math.sin(f * 0.31 + 0.5)), last = f > at("truck", "never");
        gn.front({ mode: "fall", expr: last ? "dazed" : "terror", talk: 0.5, lean: Math.sin(f * 0.4) * 10, seed: 8, drag: Math.sin(f * 0.62) * 6 }).at(1.55, y, 0.1, cam, 0.85, false, Math.sin(f * 0.31) * 0.35);
        gun.position.set(0.75, 1.35 + h * 0.26, 0.4); gun.rotation.set(0, Math.PI / 2 + Math.sin(f * 0.5) * 0.5, 0); gun.userData.top.rotation.x = Math.sin(f * 0.62) * 0.35;
        hats.side({ mode: "run", phase: (f / 13) % 1, mood: "smug" }).at(mix(5.6, 2.75, seg(f, at("truck", "gunner") - 8, at("truck", "gunner") + 14)), 0, -1.5, cam, 0.88, true);
        fx.trail(f, 2.2, 0.9, -1, cam, 1.2, 8, 3); };
    },
  },
  { // 8 the lookout
    a: at("lookout") - 3,
    cam: (f, t) => { const z = seg(f, F.tall - 10, F.tall + 14), o = seg(f, F.others - 4, F.others + 22); return { pos: [mix(-0.8, 0.2, z), mix(2.4, 2.6, z) - 0.5 * o, mix(10.5, 7.2, z) + 2.4 * o], look: [mix(0, 0.1, z), mix(1.2, 2.0, z) - 0.55 * o, 0], fov: 40, focus: [0, 1.5, mix(1, -0.6, z)], blur: 7 }; },
    build: (g, w) => {
      const boss = new Emu(g, 1.1), fl = new Flock(g, 9, cycle("eat")), s = new Person(g, SOLDIER);
      const mound = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshStandardMaterial({ color: "#c4875c", roughness: 1 })); mound.scale.set(1.7, 0.75, 1.1); mound.position.set(0, 0, -0.8); mound.castShadow = mound.receiveShadow = true; g.add(mound, wheat(w, -10, 10, -14, -2.4, 1300));
      const bush = grp(...Array.from({ length: 7 }, (_, i) => { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), new THREE.MeshStandardMaterial({ color: i % 2 ? "#7f9a52" : "#6d8a4c" })); b.position.set((rnd(i) - 0.5) * 1.1, 0.3 + 0.35 * rnd(i, 1), (rnd(i, 2) - 0.5) * 0.3); b.castShadow = true; return b; })); g.add(bush);
      return (f, _t, cam) => { const turn = f > F.tall + 38;
        boss[turn ? "front" : "side"]({ mood: turn ? "angry" : "calm", blink: blink(f), sway: Math.sin(f * 0.09), neck: 0 }).at(0, 0.62, -0.8, cam, 1.0);
        fl.each(f / 26, cam, (i) => ({ x: [-1.6, 1.6, -0.9, 0.85, -2.5, 2.5, -3.3, 3.4, 0][i], z: [0.8, 1.0, 1.7, 1.9, -0.4, -0.2, 1.2, 0.8, 2.6][i], s: 0.7, flip: i % 2 === 0, show: i < 8 }));
        const x = -2.3 + 0.6 * seg(f, at("lookout"), F.tall + 34), hide = turn ? 0.45 : 0; bush.position.set(x, 0, -1.6); s.front({ mode: "stand", expr: turn ? "shock" : "sly", look: 1, seed: 5, blink: blink(f) }).at(x, -0.5 - hide, -1.95, cam, 0.9); };
    },
  },
  { // 9 the army goes home
    a: at("quit") - 3,
    cam: (f, t) => ({ pos: [0.2, 1.9, mix(8.0, 9.0, t)], look: [0, 1.3, -8], fov: 40, focus: [0, 1.4, mix(0.5, -4, seg(f, F.pack - 6, F.pack + 10))], blur: 7, gold: 1 }),
    build: (g, _w, fx) => {
      const e = [new Emu(g), new Emu(g), new Emu(g)], tr = truck(), p = [new Person(g, SOLDIER), new Person(g, MAJOR), new Person(g, SOLDIER)]; tr.rotation.y = -Math.PI / 2; g.add(tr);
      return (f, t, cam) => { const s = (f - at("quit")) * 0.16, z = -3.4 - s;
        tr.position.set(0, 0.05 * Math.abs(Math.sin(f * 0.5)), z); tr.userData.wheels.forEach((w: THREE.Object3D) => (w.rotation.y = f * 0.3));
        p.forEach((q, i) => q.front({ mode: "stand", expr: "gloom", lean: Math.sin(f * 0.3 + i) * 3, headTilt: -5, seed: 3 + i }).at((i - 1) * 0.5, 0.85, z + 1.3 + 0.1 * i, cam, 0.72));
        for (let i = 0; i < 8; i++) { const a = (f / 26 + i / 8) % 1; fx.put("dust", (i % 2 ? 0.8 : -0.8) + (rnd(i) - 0.5), 0.2 + 0.7 * a, z + 2 + 2.5 * a, 0.6 + 1.6 * a, cam, 0.7 * (1 - a), i); }
        e.forEach((q, i) => q.side({ mood: "smug", neck: 0.05 + 0.04 * Math.sin(f * 0.2 + i), blink: blink(f, i), sway: Math.sin(f * 0.14 + i), open: i === 1 && f > F.pack ? 0.5 + 0.5 * Math.sin(f * 0.6) : 0 }).at([-1.2, 1.15, 1.75][i], 0, [0.6, 0.3, -1.4][i], cam, 0.88, i > 0)); };
    },
  },
  { // 10 the report; the lookout takes the hat
    a: F.report - 3,
    cam: (f, t) => { const z = seg(f, F.except - 6, F.dignity); return { pos: [mix(-0.3, 0.15, z), 1.6, mix(6.3, 6.0, z) - 0.25 * t], look: [0.1, mix(1.15, 1.28, z), 0], fov: 38, focus: [0, 1.3, 0.2], blur: 12, gold: 1 }; },
    build: (g, _w, fx) => {
      const m = new Person(g, MAJOR), e = new Emu(g, 1.1);
      const tent = new THREE.Group(); const cone = new THREE.Mesh(new THREE.ConeGeometry(2.4, 2.7, 4), new THREE.MeshStandardMaterial({ color: "#d8c79a", roughness: 1 })); cone.position.y = 1.35; cone.rotation.y = Math.PI / 4; cone.castShadow = true; tent.add(cone); tent.position.set(-2.4, 0, -4.5); g.add(tent); const c = crate("10,000"); c.position.set(-1.45, 0, 0.6); c.rotation.y = 0.3; g.add(c);
      return (f, _t, cam) => { const gone = F.dignity - 2, has = f >= gone, reach = seg(f, F.except - 4, gone - 1), back = seg(f, gone, gone + 12);
        m.o = { ...MAJOR, ...(has ? { hat: null } : {}) };
        m.front({ mode: "stand", expr: has ? (f > gone + 16 ? "deadpan" : "shock") : f > F.except - 2 ? "nervous" : "smug", prop: "letter", talk: f < F.except - 10 ? talk(f) : 0, headTilt: has ? 0 : Math.sin(f * 0.12) * 3, lean: Math.sin(f * 0.1) * 1.5, blink: blink(f), look: has && f > gone + 10 ? 1 : 0, seed: 3 }).at(-0.5, 0, 0.3, cam, 1.05);
        e.side({ mood: "smug", neck: mix(0.02, 0.1, reach) - 0.06 * back, open: has ? 0 : reach * 0.6, hat: has ? "#a88a55" : undefined, blink: blink(f, 1), sway: Math.sin(f * 0.13) * 0.4 }).at(mix(mix(3.6, 0.72, reach), 0.95, back), 0, -0.1, cam, 0.88, true);
        if (has) for (let i = 0; i < 4; i++) { const u = lin(f, gone, gone + 14); fx.put("dust", -0.5 + (i - 1.5) * 0.35, 1.9 + 0.3 * u, 0.5, 0.2 + 0.4 * u, cam, 0.8 * (1 - u), i); } };
    },
  },
];
export const CUTS = SHOTS.map((s) => s.a);
export const KEYS = F;

const Inner: React.FC = () => {
  const f = useCurrentFrame(), { camera, scene } = useThree();
  const S = useMemo(() => {
    const world = new World(scene), fxs: Fx[] = [], live: (Upd | null)[] = SHOTS.map(() => null), groups = SHOTS.map(() => { const g = new THREE.Group(); g.visible = false; world.root.add(g); return g; });
    const post = { lens: new LensBlur({ maxCoC: 26, nearScale: 1.3 }), bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.7 }),
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), sat: new HueSaturationEffect({ saturation: 0.05 }), con: new BrightnessContrastEffect({ contrast: 0.05 }), vig: new VignetteEffect({ offset: 0.32, darkness: 0.45 }) };
    return { world, fxs, live, groups, post };
  }, [scene]);
  const composer = useMemo(() => (
    <EffectComposer multisampling={4} autoClear={false}>
      <>
        <N8AO aoRadius={0.7} distanceFalloff={0.6} intensity={1.6} aoSamples={12} denoiseSamples={6} denoiseRadius={8} halfRes />
        <primitive object={S.post.lens.pre} dispose={null} /><primitive object={S.post.lens.main} dispose={null} />
        <primitive object={S.post.bloom} dispose={null} /><primitive object={S.post.tone} dispose={null} /><primitive object={S.post.sat} dispose={null} /><primitive object={S.post.con} dispose={null} /><primitive object={S.post.vig} dispose={null} />
      </>
    </EffectComposer>
  ), [S]);
  const i = Math.max(0, SHOTS.findLastIndex((s) => f >= s.a)), shot = SHOTS[i], end = SHOTS[i + 1]?.a ?? FRAMES, t = (f - shot.a) / (end - shot.a);
  if (!S.live[i]) { S.fxs[i] = new Fx(S.groups[i]); S.live[i] = shot.build(S.groups[i], S.world, S.fxs[i]); }
  S.groups.forEach((g, j) => (g.visible = j === i));
  const c = shot.cam(f, t), cam = camera as THREE.PerspectiveCamera, foc = c.focus ?? c.look;
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); if (c.roll) cam.rotateZ(c.roll); cam.fov = c.fov ?? 40; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  CHAR.uCharTint.value.set(1, c.gold ? 0.93 : 0.98, c.gold ? 0.84 : 0.95); CHAR.uCharShade.value = 0.88;
  S.world.update(f, new THREE.Vector3(...(c.sun ?? [0, 0, -2])), c.gold ?? 0);
  S.fxs[i].begin(); S.live[i]!(f, t, cam);
  const d = new THREE.Vector3(); cam.getWorldDirection(d);
  S.post.lens.focus = Math.max(0.3, new THREE.Vector3(...foc).sub(cam.position).dot(d)); S.post.lens.cInf = c.blur ?? 6;
  return composer;
};

export const EmuWar: React.FC = () => (
  <AbsoluteFill style={{ background: "#f3cf9e" }}>
    <ThreeCanvas width={1080} height={1920} shadows="soft" gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMapping: THREE.NoToneMapping }} camera={{ fov: 40, near: 0.15, far: 1500 }}><Inner /></ThreeCanvas>
    <Captions lines={timing.lines as never} />
  </AbsoluteFill>
);
