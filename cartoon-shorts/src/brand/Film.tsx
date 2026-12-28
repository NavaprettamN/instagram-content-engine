// The channel's own opening (4 s) and closing (16 s), the same in every long video. The closing leaves two empty boards and a
// round space for YouTube's end screen: a video on each board, the subscribe button in the circle.
import React from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import timing from "../../stories/channel-outro/voice/timing.json";
import { blink, cues, FPS, makeFilm, mix, pop, seg, Shot } from "../lib/film";
import { cycle, Emu, Flock } from "../lib/emu";
import { rnd, wheat, World } from "../emu-war/world";
import { card, text } from "../emu-war-long/props";

type St = { root: THREE.Object3D; w: World; update: (f: number, i: number, L: number) => void };
const world = (s: THREE.Scene): St => { const w = new World(s), c = new THREE.Vector3(0, 0, -2); return { root: w.root, w, update: (f, _i, L) => w.update(f, c, L) }; };
const HAT = "#b08f56", ink = "#1c1320";
const word = (px: number, col = "#ffd23f"): React.CSSProperties => ({ fontFamily: "Inter", fontWeight: 900, fontSize: px, color: col, WebkitTextStroke: `${Math.round(px * 0.17)}px ${ink}`, paintOrder: "stroke fill", textShadow: `0 ${Math.round(px * 0.07)}px 0 ${ink}`, textTransform: "uppercase", letterSpacing: "-0.02em", lineHeight: 1.05, whiteSpace: "nowrap" });

// ---- opening: a herd thunders past, the dust clears, the Major Emu stands there
const HIT = 48;
const intro: Shot<St>[] = [{
  a: 0,
  cam: (f) => ({ pos: [0, 1.5, mix(8.2, 6.4, seg(f, 0, 118))], look: [0, 1.35, 0], fov: 34, focus: [0, 1.4, 0.3], blur: 8, light: 0.5, roll: f < HIT ? Math.sin(f * 1.9) * 0.004 : 0 }),
  build: (g, st, fx) => {
    g.add(wheat(st.w, -15, 15, -15, -2.4, 2200)); const fl = new Flock(g, 16, cycle("run")), e = new Emu(g, 1.3);
    return (f, _t, cam) => {
      fl.each(f / 11, cam, (i) => { const x = -5.5 - (i % 8) * 1.1 + f * 0.3; if (i < 6 && x < 9) fx.trail(f, x, 1.2, 1, cam, 0.9, 4, i); return { x, z: i < 8 ? 1.2 : -1.2, s: 0.95 }; });
      const up = pop(f, HIT - 8, 13); e.mesh.visible = up > 0; e.front({ mood: "smug", hat: HAT, blink: blink(f + 30), sway: Math.sin(f * 0.1) * 0.6 }).at(-2.15, -2.6 * (1 - up), 0, cam, 1.08);
      for (let i = 0; i < 14; i++) { const q = seg(f, HIT - 16 + i, HIT + 26 + i); fx.put("dust", -2.4 + (rnd(i) - 0.5) * 8, 0.3 + 1.6 * q, 0.6, 1 + 2.6 * q, cam, f < HIT - 16 + i ? 0 : 0.85 * (1 - q), i); }
    };
  },
}];
const IntroText: React.FC = () => { const f = useCurrentFrame(); return (
  <div style={{ position: "absolute", left: 760, top: 330 }}>
    {["The Major", "Emu"].map((l, i) => { const k = pop(f, HIT + i * 7, 9); return <div key={l} style={{ ...word(i ? 260 : 150, i ? "#ffd23f" : "#fff"), transform: `scale(${k})`, transformOrigin: "left center" }}>{l}</div>; })}
    <div style={{ ...word(62, "#fff"), opacity: seg(f, HIT + 18, HIT + 24), transform: `translateX(${40 * (1 - seg(f, HIT + 18, HIT + 26))}px)`, marginTop: 18 }}>Strange true history</div>
  </div>); };
export const Intro = makeFilm<St>(intro, { duration: 3.1, lines: [] }, world, "#f3cf9e", 0.915, [], [1920, 1080], IntroText);

// ---- closing
const at = cues(timing as never), long = { ...timing, duration: 15.1 };
const outro: Shot<St>[] = [{
  a: 0,
  cam: (f) => ({ pos: [0, 2, mix(9.2, 8.8, f / 480)], look: [0, 1.5, 0], fov: 34, focus: [0, 1.4, 0], blur: 6, light: 0.9 }),
  build: (g, st, fx) => {
    g.add(wheat(st.w, -15, 15, -15, -2.6, 2000)); const e = new Emu(g, 1.3), fl = new Flock(g, 8, cycle("walk"));
    const boards = [0, 1].map((n) => card(g, 1160, 1000, (p) => { const label = ["WATCH THIS", "NEXT ONE"]; for (const x of [200, 910]) p.poly([[x, 640], [x + 50, 640], [x + 50, 980], [x, 980]], "#8a6244"); p.poly([[30, 30], [1130, 30], [1130, 660], [30, 660]], "#8a5a34", 14); p.poly([[62, 62], [1098, 62], [1098, 628], [62, 628]], "#2a2330", 10); text(p, label[n], 580, 385, 130, "#ffd23f"); }));
    return (f, _t, cam) => {
      const s = at("sub", "subscribe"), hop = f > s ? 0.22 * Math.abs(Math.sin((f - s) * 0.2)) : 0;
      boards.forEach((b, i) => b.at(i ? 3.05 : 0.2, -2.4 * (1 - pop(f, 8 + i * 7, 12)), -0.6, cam, 1.08)); boards.forEach((b) => (b.mesh.rotation.y = 0));
      e.front({ mood: f > at("sub", "waiting") ? "angry" : "smug", hat: HAT, blink: blink(f), sway: Math.sin(f * 0.16) }).at(-3.1, hop, 0.2, cam, 0.9);
      fl.each(f / 17, cam, (i) => ({ x: -5.2 + i * 1.5, z: -3.4 - (i % 2), s: 0.75, y: 0.1 * Math.abs(Math.sin(f * 0.2 + i)) }));
      for (let i = 0; i < 8; i++) { const q = (f / 50 + rnd(i)) % 1; fx.put(i % 2 ? "note" : "note2", (rnd(i, 1) - 0.5) * 9, 2.4 + 1.6 * q, -1.4, 0.35, cam, Math.sin(q * 3.14), Math.sin(f * 0.1 + i) * 0.3); }
    };
  },
}];
const OutroText: React.FC = () => { const f = useCurrentFrame(); return (<>
  <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center", ...word(96), transform: `scale(${pop(f, 6, 10)})` }}>More strange true history</div>
</>); };
export const Outro = makeFilm<St>(outro, long as never, world, "#f3cf9e", 0.915, [], [1920, 1080], OutroText);
export { FPS };
