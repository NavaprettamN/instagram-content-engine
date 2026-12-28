# cartoon-shorts

3D paper-cutout cartoon shorts for Reels: three.js drawn in Remotion, a local voice, generated music and effects.
No AI video generator, no paid services. Separate from the meme pipeline; nothing here publishes.

Based on the `cartoon-3d-short` skill from https://github.com/fahniazz/shorts-studio-skills (MIT), the "Claude Shorts"
pack. The skill and its `captions` companion are in `../.claude/skills/`. `src/lib/{toon,cardshade,shade,lensblur}.ts`
are copied from it (licence in `src/lib/`).

## Setup

```bash
npm install
uv venv --python 3.12 .venv
uv pip install --python .venv/bin/python kokoro-onnx soundfile numpy pillow faster-whisper
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
mkdir -p models && cd models && curl -LO $B/kokoro-v1.0.fp16.onnx && curl -LO $B/voices-v1.0.bin
```

ffmpeg and Google Chrome are also needed.

## Make a video

1. `stories/<slug>/script.json`: narration lines. `sources.md`: one row per factual claim.
2. `.venv/bin/python scripts/voice.py stories/<slug>` writes `voice.wav` and word timings.
3. `src/<slug>/Film.tsx`: the shots, keyed to spoken words with `at("line", "word")`. Register it in `src/index.tsx`.
4. `node scripts/render.mjs stills <Comp> out/test auto 0.35` renders two stills per shot. Check them.
5. `.venv/bin/python scripts/mix.py stories/<slug> out/<slug>` makes the soundtrack. Its cues are written for emu-war;
   a new story needs its own.
6. `node scripts/render.mjs video <Comp> "out/<slug>/<Title>.mp4" out/<slug>/mix.wav`
7. `scripts/repair.sh <Comp> <video.mp4>`: always run it. Long renders can contain single corrupted frames (13 of 1969
   in the first video); this finds them, re-renders them and splices them in.
8. `.venv/bin/python scripts/check_audio.py stories/<slug> <video.mp4>` checks that speech is clear and captions are in sync.

Reusable: `src/lib` (people, emu, cards, captions) and `src/emu-war/world.ts` (outback set, truck, gun, effects).
The other files in `scripts/` are the skill's own tools.
