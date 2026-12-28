// usage: node scripts/render.mjs stills <Comp> <outDir> [frames|auto] [scale]     auto = 2 per shot
//        node scripts/render.mjs video <Comp> <out.mp4> <audio.wav> [scale] [concurrency]
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
import { renderStill, renderMedia, selectComposition, openBrowser } from "@remotion/renderer";
import { bundle } from "./lib/bundle.mjs"; import { browserExecutable, chromiumOptions } from "./lib/chrome.mjs";
const [mode, id, out, a, b, cc] = process.argv.slice(2), base = { browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000, onBrowserLog: (l) => { if (l.type === "error" || (/error|THREE/i.test(l.text) && !/MultipleRender/.test(l.text))) console.log("[browser]", l.text.slice(0, 400)); } };
const t0 = Date.now(), serveUrl = await bundle({ entryPoint: path.resolve("src/index.tsx"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id, ...base });
console.log("bundled", (Date.now() - t0) / 1000, "s; frames", composition.durationInFrames);
if (mode === "stills") {
  fs.mkdirSync(out, { recursive: true });
  const cuts = [...(composition.props.cuts ?? [0]), composition.durationInFrames], frames = !a || a === "auto" ? cuts.slice(0, -1).flatMap((c, i) => [0.3, 0.88].map((k) => Math.round(c + (cuts[i + 1] - c) * k))) : a.split(",").map(Number);
  const todo = frames.slice(), puppeteerInstance = await openBrowser("chrome", { browserExecutable, chromiumOptions });
  await Promise.all([0, 1, 2].map(async () => { for (let f; (f = todo.shift()) !== undefined; ) await renderStill({ composition, serveUrl, frame: f, output: path.join(out, `f${String(f).padStart(4, "0")}.jpg`), imageFormat: "jpeg", jpegQuality: 98, scale: Number(b ?? 0.4), puppeteerInstance, ...base, onBrowserLog: (l) => { if (l.type === "error" && !/MultipleRender/.test(l.text)) console.log("frame", f, l.text.slice(0, 200), JSON.stringify(l.stackTrace?.slice(0, 6).map((x) => x.lineNumber + ":" + x.columnNumber))); } }); }));
  await puppeteerInstance.close({ silent: true });
} else {
  fs.mkdirSync(path.dirname(out), { recursive: true }); let last = -1; const tmp = out.replace(/\.mp4$/, ".silent.mp4");
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 18, muted: true, scale: Number(b ?? 1), concurrency: Number(cc ?? 4), outputLocation: tmp, ...base, onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) console.log("render", (last = p) * 10, "%", Math.round((Date.now() - t0) / 1000), "s"); } });
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", tmp, "-i", a, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out]); fs.unlinkSync(tmp);
}
console.log("done", (Date.now() - t0) / 1000, "s"); process.exit(0);
