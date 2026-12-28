// The film engine: shots keyed to spoken words, a set, the lens and grade, and burned-in captions. A story supplies SHOTS and a set.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer, N8AO } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, BrightnessContrastEffect, HueSaturationEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from "postprocessing";
import { LensBlur } from "./lensblur";
import { CHAR } from "./shade";
import { Captions, Title } from "./Captions";
import { Fx } from "../emu-war/world";

export const FPS = 30;
type Timing = { duration: number; lines: { id: string; start: number; end: number; words: (string | number)[][] }[] };
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
/** at(line, word, nth) = the frame on which a word is spoken */
export const cues = (timing: Timing) => (line: string, word?: string, nth = 0) => {
  const l = timing.lines.find((x) => x.id === line)!;
  if (!word) return Math.round(l.start * FPS);
  const w = l.words.filter((x) => norm(x[0] as string) === word)[nth];
  if (!w) throw new Error(`no word ${word} in ${line}`);
  return Math.round((w[1] as number) * FPS);
};
export const c01 = (x: number) => Math.max(0, Math.min(1, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const lin = (f: number, a: number, b: number) => c01((f - a) / (b - a));
export const seg = (f: number, a: number, b: number) => { const t = lin(f, a, b); return t * t * (3 - 2 * t); };
/** overshooting pop 0 -> 1 */
export const pop = (f: number, a: number, d = 9) => { const t = c01((f - a) / d), s = 1.70158; return t <= 0 ? 0 : 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2; };
/** height of something dropping from h and landing on frame a with a small bounce */
export const drop = (f: number, a: number, h = 5) => f < a ? h * (1 - Math.max(0, (f - (a - 9)) / 9) ** 2) : 0.18 * Math.abs(Math.sin((f - a) * 0.5)) * Math.exp(-(f - a) / 5);
export const talk = (f: number) => Math.max(0, Math.sin(f * 1.15)) * 0.8;
export const blink = (f: number, s = 0) => (f + s * 23) % 78 > 74;

type P3 = [number, number, number];
/** light: 0 day, 1 evening, 2 night */
export type Cam = { pos: P3; look: P3; fov?: number; focus?: P3; blur?: number; light?: number; roll?: number };
export type Upd = (f: number, t: number, cam: THREE.PerspectiveCamera) => void;
export type Stage = { root: THREE.Object3D; update: (f: number, shot: number, light: number) => void };
export type Shot<W> = { a: number; cam: (f: number, t: number) => Cam; build: (g: THREE.Group, w: W, fx: Fx) => Upd; set?: string };

export const makeFilm = <W extends Stage>(shots: Shot<W>[], timing: Timing, makeWorld: (s: THREE.Scene, shots: Shot<W>[]) => W, bg: string, captionY = 0.7, title: string[] = [], size: [number, number] = [1080, 1920], over?: React.FC) => {
  const frames = Math.ceil((timing.duration + 0.9) * FPS);
  const Inner: React.FC = () => {
    const f = useCurrentFrame(), { camera, scene } = useThree();
    const S = useMemo(() => {
      const world = makeWorld(scene, shots), fxs: Fx[] = [], live: (Upd | null)[] = shots.map(() => null);
      const groups = shots.map(() => { const g = new THREE.Group(); g.visible = false; world.root.add(g); return g; });
      const post = { lens: new LensBlur({ maxCoC: 26, nearScale: 1.3 }), bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.55, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, levels: 6, radius: 0.7 }),
        tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), sat: new HueSaturationEffect({ saturation: 0.05 }), con: new BrightnessContrastEffect({ contrast: 0.05 }), vig: new VignetteEffect({ offset: 0.32, darkness: 0.45 }) };
      return { world, fxs, live, groups, post };
    }, [scene]);
    const composer = useMemo(() => { const p = S.post; return (
      <EffectComposer multisampling={4} autoClear={false}>
        <>
          <N8AO aoRadius={0.7} distanceFalloff={0.6} intensity={1.6} aoSamples={12} denoiseSamples={6} denoiseRadius={8} halfRes />
          {[p.lens.pre, p.lens.main, p.bloom, p.tone, p.sat, p.con, p.vig].map((o, i) => <primitive key={i} object={o} dispose={null} />)}
        </>
      </EffectComposer>); }, [S]);
    const i = Math.max(0, shots.findLastIndex((s) => f >= s.a)), shot = shots[i], end = shots[i + 1]?.a ?? frames, t = (f - shot.a) / (end - shot.a);
    // a long film has too many sets to keep: free every shot but this one
    if (shots.length > 40) S.live.forEach((u, j) => { if (u && j !== i) { S.groups[j].traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { const q = m.material as THREE.MeshBasicMaterial; m.geometry.dispose(); q.map?.dispose(); q.dispose(); } }); S.groups[j].clear(); S.live[j] = null; } });
    if (!S.live[i]) { S.fxs[i] = new Fx(S.groups[i]); S.live[i] = shot.build(S.groups[i], S.world, S.fxs[i]); }
    S.groups.forEach((g, j) => (g.visible = j === i));
    const c = shot.cam(f, t), cam = camera as THREE.PerspectiveCamera, L = c.light ?? 0, n = c01(L - 1), e = c01(L) - n;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); if (c.roll) cam.rotateZ(c.roll); cam.fov = c.fov ?? 40; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    CHAR.uCharTint.value.set(1 - 0.42 * n, 0.98 - 0.05 * e - 0.3 * n, 0.95 - 0.11 * e - 0.05 * n); CHAR.uCharShade.value = 0.88;
    S.world.update(f, i, L); S.fxs[i].begin(); S.live[i]!(f, t, cam);
    const d = new THREE.Vector3(); cam.getWorldDirection(d);
    S.post.lens.focus = Math.max(0.3, new THREE.Vector3(...(c.focus ?? c.look)).sub(cam.position).dot(d)); S.post.lens.cInf = c.blur ?? 6;
    return composer;
  };
  const Film: React.FC = () => (
    <AbsoluteFill style={{ background: bg }}>
      <ThreeCanvas width={size[0]} height={size[1]} shadows="soft" gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMapping: THREE.NoToneMapping }} camera={{ fov: 40, near: 0.15, far: 1500 }}><Inner /></ThreeCanvas>
      <Captions lines={timing.lines as never} y={captionY} />
      <Title lines={title} until={(shots[1]?.a ?? 60) - 1} />
      {over && React.createElement(over)}
    </AbsoluteFill>
  );
  return { Film, frames, cuts: shots.map((s) => s.a) };
};
