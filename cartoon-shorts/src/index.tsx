import React from "react";
import { Composition, registerRoot } from "remotion";
import { EmuWar, FPS, FRAMES, CUTS, KEYS } from "./emu-war/Film";
import { DancingPlague, KEYS as DANCE_KEYS } from "./dancing-plague/Film";
import { OlympicMarathon, KEYS as MARATHON_KEYS } from "./olympic-marathon/Film";
import { WarOfTheBucket, KEYS as BUCKET_KEYS } from "./war-of-the-bucket/Film";
import { DogWedding, KEYS as DOG_KEYS } from "./dog-wedding/Film";
import { GreatHedge, KEYS as HEDGE_KEYS } from "./great-hedge/Film";
import { GandhiCrossing, KEYS as GANDHI_KEYS } from "./gandhi-crossing/Film";
import { TeddyBullet, KEYS as TEDDY_KEYS } from "./teddy-bullet/Film";
import { EiffelSale, KEYS as EIFFEL_KEYS } from "./eiffel-sale/Film";
import { EinsteinBrain, KEYS as EINSTEIN_KEYS } from "./einstein-brain/Film";
import { TajHidden, KEYS as TAJ_KEYS } from "./taj-hidden/Film";
import { EmuWarLong } from "./emu-war-long/Film";
import { Intro, Outro } from "./brand/Film";
import { Cover } from "./emu-war-long/Cover";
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
    <Composition id="GreatHedge" component={GreatHedge.Film} durationInFrames={GreatHedge.frames} {...size} defaultProps={{ cuts: GreatHedge.cuts, keys: HEDGE_KEYS } as never} />
    <Composition id="GandhiCrossing" component={GandhiCrossing.Film} durationInFrames={GandhiCrossing.frames} {...size} defaultProps={{ cuts: GandhiCrossing.cuts, keys: GANDHI_KEYS } as never} />
    <Composition id="TeddyBullet" component={TeddyBullet.Film} durationInFrames={TeddyBullet.frames} {...size} defaultProps={{ cuts: TeddyBullet.cuts, keys: TEDDY_KEYS } as never} />
    <Composition id="EiffelSale" component={EiffelSale.Film} durationInFrames={EiffelSale.frames} {...size} defaultProps={{ cuts: EiffelSale.cuts, keys: EIFFEL_KEYS } as never} />
    <Composition id="EinsteinBrain" component={EinsteinBrain.Film} durationInFrames={EinsteinBrain.frames} {...size} defaultProps={{ cuts: EinsteinBrain.cuts, keys: EINSTEIN_KEYS } as never} />
    <Composition id="TajHidden" component={TajHidden.Film} durationInFrames={TajHidden.frames} {...size} defaultProps={{ cuts: TajHidden.cuts, keys: TAJ_KEYS } as never} />
    <Composition id="EmuWarLongCover" component={Cover.Film} durationInFrames={Cover.frames} fps={FPS} width={1920} height={1080} />
    <Composition id="Intro" component={Intro.Film} durationInFrames={Intro.frames} fps={FPS} width={1920} height={1080} />
    <Composition id="Outro" component={Outro.Film} durationInFrames={Outro.frames} fps={FPS} width={1920} height={1080} />
    <Composition id="EmuWarLong" component={EmuWarLong.Film} durationInFrames={EmuWarLong.frames} fps={FPS} width={1920} height={1080} defaultProps={{ cuts: EmuWarLong.cuts } as never} />
  </>
));
