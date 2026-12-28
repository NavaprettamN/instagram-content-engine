import React from "react";
import { Composition, registerRoot } from "remotion";
import { EmuWar, FPS, FRAMES, CUTS, KEYS } from "./emu-war/Film";

registerRoot(() => <Composition id="EmuWar" component={EmuWar} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ cuts: CUTS, keys: KEYS } as never} />);
