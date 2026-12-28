// The long film's YouTube cover, 1280x720 after scaling: few things, big faces, four words.
import React from "react";
import * as THREE from "three";
import { makeFilm, Shot } from "../lib/film";
import { INK, Outfit } from "../lib/toon";
import { Person } from "../lib/cards";
import { cycle, Emu, Flock } from "../lib/emu";
import { lewis, rnd, wheat, World } from "../emu-war/world";

type St = { root: THREE.Object3D; w: World; update: (f: number, i: number, L: number) => void };
const MAJOR: Outfit = { jacket: "#8f7a45", pants: "#6d5c38", boots: INK, hat: "straw", cap: "#a88a55", band: "#6e4524", moustache: "#6b3f22", buttons: "#e8c45a", hbelt: "#6e4524", sash: "#c0353a", build: "stout" };
const shots: Shot<St>[] = [{ a: 0, cam: () => ({ pos: [0, 1.5, 4.6], look: [0, 1.5, 0], fov: 32, focus: [0, 1.5, 0.3], blur: 9 }), build: (g, st) => {
  const m = new Person(g, MAJOR), e = new Emu(g, 1.5), fl = new Flock(g, 26, cycle("walk")), k = lewis(); k.position.set(-0.55, 0.35, 1.2); k.rotation.y = 0.9 + Math.PI; g.add(k, wheat(st.w, -15, 15, -20, -9, 1200));
  return (_f, _t, cam) => { m.front({ mode: "stand", expr: "terror", facing: 1, turn: 0.5, seed: 3 }).at(-1.45, 0.05, 0, cam, 1.12); e.front({ mood: "angry", sway: 0.1 }).at(1.35, -0.35, 0.3, cam, 1.18); fl.each(0, cam, (i) => ({ x: -5 + (i % 13) * 0.85 + rnd(i) * 0.3, z: -3.4 - Math.floor(i / 13) * 1.6, s: 0.85 })); }; } }];
const Text: React.FC = () => <div style={{ position: "absolute", left: 0, right: 0, bottom: 36, textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: 210, letterSpacing: "-0.03em", color: "#ffd23f", WebkitTextStroke: "36px #1c1320", paintOrder: "stroke fill", textShadow: "0 14px 0 #1c1320" }}>THE BIRDS WON</div>;
const world = (s: THREE.Scene): St => { const w = new World(s), c = new THREE.Vector3(0, 0, -2); return { root: w.root, w, update: (f, _i, L) => w.update(f, c, L) }; };
export const Cover = makeFilm<St>(shots, { duration: 0.1, lines: [] }, world, "#f3cf9e", 0.9, [], [1920, 1080], Text);
