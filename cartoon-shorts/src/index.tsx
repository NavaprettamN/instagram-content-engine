import React from "react";
import { Composition, registerRoot } from "remotion";
import { EmuWar, FPS, FRAMES, CUTS, KEYS } from "./emu-war/Film";
import { DancingPlague, KEYS as DANCE_KEYS } from "./dancing-plague/Film";
import { OlympicMarathon, KEYS as MARATHON_KEYS } from "./olympic-marathon/Film";
import { WarOfTheBucket, KEYS as BUCKET_KEYS } from "./war-of-the-bucket/Film";
import { DogWedding, KEYS as DOG_KEYS } from "./dog-wedding/Film";
import { EmuWarLong } from "./emu-war-long/Film";
import { Avatar } from "./Avatar";

const size = { fps: FPS, width: 1080, height: 1920 };
registerRoot(() => (
  <>
    <Composition id="Avatar" component={Avatar} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="EmuWar" component={EmuWar} durationInFrames={FRAMES} {...size} defaultProps={{ cuts: CUTS, keys: KEYS } as never} />
    <Composition id="DancingPlague" component={DancingPlague.Film} durationInFrames={DancingPlague.frames} {...size} defaultProps={{ cuts: DancingPlague.cuts, keys: DANCE_KEYS } as never} />
    <Composition id="OlympicMarathon" component={OlympicMarathon.Film} durationInFrames={OlympicMarathon.frames} {...size} defaultProps={{ cuts: OlympicMarathon.cuts, keys: MARATHON_KEYS } as never} />
    <Composition id="WarOfTheBucket" component={WarOfTheBucket.Film} durationInFrames={WarOfTheBucket.frames} {...size} defaultProps={{ cuts: WarOfTheBucket.cuts, keys: BUCKET_KEYS } as never} />
    <Composition id="DogWedding" component={DogWedding.Film} durationInFrames={DogWedding.frames} {...size} defaultProps={{ cuts: DogWedding.cuts, keys: DOG_KEYS } as never} />
    <Composition id="EmuWarLong" component={EmuWarLong.Film} durationInFrames={EmuWarLong.frames} fps={FPS} width={1920} height={1080} defaultProps={{ cuts: EmuWarLong.cuts } as never} />
  </>
));
