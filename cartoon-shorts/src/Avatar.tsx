// Profile picture: the emu in the major's hat, framed for Instagram's circular crop.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen } from "./lib/toon";
import { emuFront } from "./lib/emu";

export const Avatar: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!, art = document.createElement("canvas"); art.width = art.height = 1080;
    const a = art.getContext("2d")!; a.setTransform(3.1, 0, 0, 3.1, 540 - 420 * 3.1, 540 - 232 * 3.1); emuFront(new Pen(a), { mood: "smug", hat: "#b08f56" });
    const bg = g.createRadialGradient(540, 480, 80, 540, 540, 760); bg.addColorStop(0, "#ffd267"); bg.addColorStop(1, "#ee7a35"); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1080);
    const w = document.createElement("canvas"); w.width = w.height = 1080; const c = w.getContext("2d")!; c.drawImage(art, 0, 0); c.globalCompositeOperation = "source-in"; c.fillStyle = "#fffaf0"; c.fillRect(0, 0, 1080, 1080);
    for (let i = 0; i < 48; i++) { const t = (i / 48) * Math.PI * 2; g.drawImage(w, Math.cos(t) * 17, Math.sin(t) * 17); }
    g.drawImage(art, 0, 0);
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1080} /></AbsoluteFill>;
};
