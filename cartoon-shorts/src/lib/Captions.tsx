// Word-synced captions burned into the film, 2-3 words at a time, inside the Reels safe area.
import React, { useMemo } from "react";
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

type W = [string, number, number];
if (typeof document !== "undefined") { const h = delayRender("font"), f = new FontFace("Inter", `url(${staticFile("Inter-Bold.ttf")})`, { weight: "400 900" }); f.load().then((x) => { (document.fonts as unknown as Set<FontFace>).add(x); continueRender(h); }); }

const GLUE = new Set("the a an of to with and so but his on in one for ten two".split(" "));
export const chunk = (words: W[]): W[][] => {
  const out: W[][] = []; let c: W[] = [];
  words.forEach((w, i) => {
    c.push(w);
    const len = c.reduce((n, x) => n + x[0].length + 1, 0), next = words[i + 1], bare = w[0].toLowerCase().replace(/[^a-z]/g, "");
    if (!next || /[.,?!]$/.test(w[0]) || (!GLUE.has(bare) && (c.length >= 3 || len + next[0].length > 15)) || len + next[0].length > 20) { out.push(c); c = []; }
  });
  return out;
};
/** the headline over the first shot: readable on frame 0, muted; leaves just before frame `until` */
export const Title: React.FC<{ lines: string[]; until: number }> = ({ lines, until }) => {
  const f = useCurrentFrame(); if (f >= until) return null;
  const out = Math.max(0, (f - until + 6) / 6), s = 1 + 0.05 * Math.sin(Math.min(1, f / 8) * Math.PI);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: "15.5%", transform: `scale(${s * (1 - 0.15 * out)})`, opacity: 1 - out, textAlign: "center", fontFamily: "Inter", fontWeight: 900, letterSpacing: "-0.02em", lineHeight: 1.08, textTransform: "uppercase", whiteSpace: "nowrap" }}>
      {lines.map((l, i) => <div key={i} style={{ fontSize: Math.min(150, 960 / (l.length * 0.66)), color: i === lines.length - 1 ? "#ffd23f" : "#fff", WebkitTextStroke: "24px #1c1320", paintOrder: "stroke fill", textShadow: "0 10px 0 #1c1320" }}>{l}</div>)}
    </div>
  );
};
export const Captions: React.FC<{ lines: { words: W[]; end: number }[]; y?: number }> = ({ lines, y = 0.7 }) => {
  const { fps, width, height } = useVideoConfig(), wide = width > height, t = useCurrentFrame() / fps, all = useMemo(() => lines.flatMap((l) => chunk(l.words)), [lines]);
  const i = all.findLastIndex((c) => t >= c[0][1] - 0.02);
  if (i < 0) return null;
  const c = all[i]; if (t > c[c.length - 1][2] + 0.25) return null;
  const a = Math.min(1, (t - c[0][1] + 0.02) / 0.13), s = 0.86 + 0.14 * Math.sin((a * Math.PI) / 2) + 0.05 * Math.sin(a * Math.PI), txt = c.map((w) => w[0]).join(" ");
  const px = Math.min(wide ? 60 : 84, 900 / Math.max(txt.length * 0.66, 1));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: `${y * 100}%`, transform: `translateY(-50%) scale(${s})`, textAlign: "center", fontFamily: "Inter", fontWeight: 900, fontSize: px, letterSpacing: "-0.01em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
      {c.map((w, k) => <span key={k} style={{ color: t >= w[1] - 0.02 && t < w[2] ? "#ffd23f" : "#fff", WebkitTextStroke: wide ? "12px #1c1320" : "16px #1c1320", paintOrder: "stroke fill", textShadow: "0 7px 0 #1c1320" }}>{w[0]}{k < c.length - 1 ? " " : ""}</span>)}
    </div>
  );
};
