# Making a short with opencode

For whoever builds the next video, human or AI. Goal: opencode does the long reading and writing, Claude checks and posts.

## Who does what

| Step | Who |
|---|---|
| 1. Story, facts, sources (needs the web) | Claude, short |
| 2. `script.json`, checked against `sources.md` and `LEARNINGS.md` | opencode drafts, Claude approves |
| 3. `src/<slug>/set.ts` and `Film.tsx` | opencode |
| 4. `scripts/mix_<slug>.py` | opencode |
| 5. Voice, stills, render, repair, audio check (commands in `README.md`) | Claude runs them |
| 6. Look at the stills, list what is wrong | Claude (one contact sheet), opencode fixes |
| 7. Queue it, update `LEARNINGS.md`, `tasks.md`, Notion | Claude |

opencode never posts, never touches `scripts/shorts.py`, `agents/`, `.github/` or `.env`, and never commits.
Never put keys or personal data in a task.

## What to read (only this)

`LEARNINGS.md` (rules 1 to 11), the story's `script.json`, `sources.md` and `voice/timing.json`, and one finished film as the pattern:
`src/great-hedge/set.ts`, `src/great-hedge/Film.tsx`, `scripts/mix_great_hedge.py`. Do not read `src/lib/toon.ts` (160 KB).

## The pieces

- Imports: `cues, makeFilm, mix, pop, seg...` from `../lib/film`; `Person` from `../lib/cards`; `Emu` from `../lib/emu`; `Prop, Troop` from
  `../war-of-the-bucket/war`; `rnd, box, cyl, World` from `../emu-war/world`; `rain, smooth, text` from `../emu-war-long/props`.
- Set: each story has its own class in `src/<slug>/set.ts` with `root` and `update(f, shot, light)`. Copy `Land` (it wraps `World` and recolours it).
  A shot can carry `set: "name"`, and the class decides what that shows (in `Land`: "table", "storm"). A new story needs a new look.
- Film: `makeFilm(SHOTS, timing, (scene) => new Land(scene, SHOTS), background, captionY, ["headline", "in 2 or 3", "lines"])`. The headline shows during
  the first shot only. Register the film in `src/index.tsx` with `cuts` and `keys`.
- Shot: `{ a: first frame, cam: (f, t) => ({ pos, look, fov, focus, blur, light }), build: (g, world, fx) => (f, t, cam) => {...} }`. `t` runs 0 to 1.
  Create objects in `build`, move them in the function it returns. `light` stays between 0 and 1: above 1 the sky turns pink.
- Timing: `at("line", "word", nth)` is the frame a word is spoken. `at("line")` is the start of the line; `at` comes from `cues(timing)`. Never write frame numbers by hand. Export the ones you use as `KEYS`. Cut on the word, minus 2 frames.
- Helpers: `mix(a, b, t)`, `seg(f, a, b)` smooth 0 to 1, `lin`, `pop(f, a, length)` with overshoot, `talk(f)`, `blink(f, seed)`.
- `new Person(g, outfit)`: `.front({ mode: "stand" | "march" | "sit", expr, arm, armK, handR, handL, look, lean, headTilt, talk, blink, facing, crouch, seed })` or `.side({ mode: "march", phase, expr })`,
  then `.at(x, y, z, cam, size)`. `arm`: hips, up, reach, point, fold, fist, shrug, with `armK` 0 to 1 and `facing` -1 or 1. Hands are drawing units: (300, 560) is the belly, (490, 250) is up. 1 unit of size is about 2.1 m.
  Expressions: stern, joy, shock, terror, awe, smug, delighted, determined, puzzled, unimpressed, unbothered, alarmed, content, rage, tired, sly, cry, fake_smile.
  Hats: tophat, turban, straw, cap, bowler, crown, hair, bonnet, hijab, police, shako.
- `new Troop(g, count, outfits, pose)` for crowds, then `.each(f, cam, (i) => ({ x, z, s }))`. `new Emu(g, 1.2).front({ mood: "calm" | "angry" | "smug" | "shock", hat, sway })`.
- `new Prop(g, 600, 600, draw).at(x, y, z, cam, size, roll)`: a paper drawing, centred. `board(["TWO", "LINES"], colour)` is a sign.
- `fx.put("star" | "dust" | "bang" | "quest" | "smoke" | "note", x, y, z, size, cam, opacity)`, `fx.trail(...)`.

- `new Hedge(g, length, height, thickness, leaves, leafSize, dry)`: a 3D thorn hedge along x; `.at(x, y, z, turn)`, `.grow((u) => 0 to 1, key)`.

## House style

- Narrator is dry and calm; the pictures are the joke. The emu (the Major) is in every film and gets the closing joke.
- The last shot is always "Send this to the friend who...", acted out. Something new on screen every 2 to 3 seconds.

- From 2026-12-29 (rules 12 to 17 in `LEARNINGS.md`): the main object is on screen in every scene, the question stays open until the last
  fifth, and the last quarter shows something new.

## Framing (most mistakes are here)

- 1080 x 1920. With fov 43 at 8 m only about 3.6 m is visible across: keep people within x = -1.2 to 1.2.
- Captions sit at 76% of the height; nothing important there. The headline takes the top third of the first shot.
- Signs go above heads (y about 2.7), not behind them. Pale things vanish against the pale sky.

## Asking opencode

From `cartoon-shorts/`, saving the answer straight to a file so it costs Claude nothing to read:

```bash
bash ~/.claude/skills/ask-opencode/scripts/ask.sh > out/<slug>/answer.txt <<'TASK'
Read HANDOVER.md, then the files it names, for stories/<slug>. Write the complete src/<slug>/Film.tsx.
Story looks and ideas for each line: ... Answer with the file only.
TASK
npx tsc --noEmit -p .
```

Without `--write` it can only read. The owner said yes on 2026-12-28 to opencode changing files, inside `cartoon-shorts/` only. With `--write` it
can also run commands without asking, so: commit first, say in the task which files it may touch and that it must not run git or post
anything, and read `git diff --stat` for the whole repository afterwards.

## Cost (check it every time)

**Paused since 2026-12-29** until the owner confirms this account may be used for the page. Until then Claude builds the films.

opencode is not free: it runs on the owner's Azure account. On 2026-12-29 the Gandhi film cost about $7.90 (first build and one round of
fixes) and its sound $0.60, by opencode's own estimate. Two videos a day like that is about $500 a month, more than the income goal.
Most of it was thinking (292,000 tokens) and re-reading its own long conversation (10.7 million tokens).

- Limit: $2 a video. See it with `opencode stats --days 1 --cost`; per job in the `session_v2` table of `~/.local/share/opencode/opencode.db`.
- Use low effort: `ask.sh --model "azure/claude-sonnet-5-5#low"`. Not tested yet: compare quality on the next film.
- Reuse sets. A story gets a new set only when no finished one fits; new colours, props and camera are enough to look different.
- Fixes: a new session with the list and the shots concerned, not `--session` on the long one. Small number changes: do them by hand.
- Do not let it render or look at pictures in a loop. Claude renders and sends one list.
