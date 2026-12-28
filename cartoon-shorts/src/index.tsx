import React from "react";
import { Composition, registerRoot } from "remotion";
import { EmuWar, FPS, FRAMES, CUTS, KEYS } from "./emu-war/Film";

import { Avatar } from "./Avatar";

registerRoot(() => <><Composition id="Avatar" component={Avatar} durationInFrames={1} fps={30} width={1080} height={1080} /><Composition id="EmuWar" component={EmuWar} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ cuts: CUTS, keys: KEYS } as never} /></>);
