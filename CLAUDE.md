# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
pip install -r requirements.txt

# Web dashboard (Next.js) — see dashboard-web/README.md
cd dashboard-web && npm install && npm run dev   # http://localhost:3000

# Build + publish one meme reel (the whole content pipeline)
python -m scripts.post_meme

# Connect the YouTube channel (once, needs the owner to sign in)
python -m scripts.youtube_login <client_secret.json>

# Refresh the IGAA token and print to stdout (used by refresh_token.yml)
python -m scripts.refresh_token
```

## Architecture

Instagram account of **history cartoon shorts** (user decision 2026-12-28). Videos are
made on the Mac in `cartoon-shorts/` (see its README), approved by the user, queued with
`python -m scripts.shorts add`, and `shorts.yml`, started by Supabase (`scripts/timer.sql`), posts one a day (20:30 IST) to Instagram.
YouTube is uploaded by hand from the phone as a test since 2027-01-01 (`YOUTUBE_BY_HAND` in `scripts/shorts.py`; the
automatic way is `agents/youtube.py`); after a hand upload run `python -m scripts.shorts youtube-done <slug> <video id>`. Every claim
in a script needs a row in the story's `sources.md`. History first; other topics later.

The Reddit meme pipeline below still works but is unscheduled (`meme.yml` is manual only).

The old AI/value-content pipeline (research → generate → publish: Gemini ideas,
Pillow carousels, Remotion scene reels, YouTube CC clips, story reposts) was
**removed entirely on 2026-07-11**. Don't reintroduce it. If you see references to it in old docs/commits,
they're historical.

### Pipeline (fully hands-off)

```
meme.yml (manual only since 2026-12-28; dispatch input `format` forces video/images)
  Alternates per run via the persistent counter (config.meme_music_seed):
  ODD runs — Reddit VIDEO memes:
    MemeAgent.fetch_videos() — Reddit RSS → v.redd.it HLS → ffmpeg 9:16 re-frame
      (blurred cover bg + centered video + PIL credit overlay), ORIGINAL audio
    falls back to image memes when nothing fresh/reachable
  EVEN runs — image memes:
    MemeAgent.fetch_memes() — meme-api.com (keyless Reddit proxy)
    → build_reel() — one meme per 6s reel + MusicAgent CC music bed (genre+track
      rotate by the counter); credit appended to caption
  Both: dedupe via config.seen_memes → upload_video() → Supabase public URL
  → PublishingAgent.publish_reel() → Instagram API (auto-publish)
  → publish_story(url, is_video=True) — same reel reposted to Stories (best-effort)

comment_reply.yml (every 2h, :30)
  poll recent media comments → Gemini drafts on-brand replies (SKIP spam/negative)
  → POST /{comment}/replies. Replied ids tracked in config.replied_comments.

analytics.yml (Sunday 20:00 UTC)
  Meta media insights → Gemini weekly analysis → Supabase: analytics_snapshots

linkbio.yml (daily 06:00 UTC)
  scripts/build_linkbio.py → GitHub Pages link-in-bio (meme page: latest reel +
  follow; the AI-themed funnel pages were removed 2026-07-11)

refresh_token.yml (1st and 15th, started by Supabase, scripts/timer.sql)
  scripts/refresh_token.py → refreshes the IGAA token into repo secrets
```

### Critical architectural decisions

**Instagram API:** Uses the **Instagram API with Instagram Login** (`graph.instagram.com/v21.0`), NOT the Facebook Graph API. Token prefix is `IGAA` (stored as `META_ACCESS_TOKEN` for historical naming). Never use `graph.facebook.com`, `me/accounts`, Page tokens, or `fb_exchange_token` — those fail with page-permission errors.

**Token refresh:** Single GET to `graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=...` — no app id/secret needed. `scripts/refresh_token.py` + `refresh_token.yml` handle this monthly. Requires a `GH_PAT` secret (repo `secrets: write`) because `GITHUB_TOKEN` can't update secrets.

**Music:** Trending/licensed IG audio can't be attached via the API — only music pre-embedded in the video file works for auto-publish. Image reels bake in a CC Jamendo track; video memes keep the original Reddit audio (usually the joke). That's the deliberate trade for zero manual work.

**Reddit access:** Unauthenticated JSON (`.json`, `api.reddit.com`, old.reddit) 403s from everywhere now. What works: meme-api.com (images), Reddit's Atom RSS (`/r/<sub>/top/.rss`, needs retry — bursts get an empty 200), and v.redd.it's public `HLSPlaylist.m3u8`/`DASHPlaylist.mpd` (direct `DASH_*.mp4` URLs 403).

**Meme dedupe:** `scripts/post_meme.py` persists used meme ids in Supabase `config.seen_memes` **before** publishing, so a publish retry can't double-use memes.

### Database (Supabase Postgres)

Access only via `agents/_db.py` — never import `supabase` client directly.

- `content_ideas`: legacy table from the removed AI pipeline (old rows only; nothing writes to it now)
- `analytics_snapshots`: weekly AI analysis
- `config`: key/value store — `shorts_queue`, `seen_memes`, `meme_music_seed`, `replied_comments`, `best_hours`

### Environment variables

```
GEMINI_API_KEY          # Google AI Studio (comment replies, analytics, music mood)
META_ACCESS_TOKEN       # IGAA-prefixed token (Instagram Login API)
INSTAGRAM_USER_ID       # IG Business Account ID (numeric)
SUPABASE_URL            # Supabase project URL
SUPABASE_KEY            # Supabase service_role key (not anon)
JAMENDO_CLIENT_ID       # Jamendo API (MusicAgent reel music) — optional; unset = silent reels
GROQ_API_KEY            # Free LLM fallback when Gemini 429s (agents/_llm.py) — no card
NTFY_TOPIC / DISCORD_WEBHOOK / SLACK_WEBHOOK  # Optional post notifications (agents/notify.py)
YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET / YOUTUBE_REFRESH_TOKEN  # YouTube uploads; set by scripts/youtube_login.py
GH_PAT                  # GitHub PAT with secrets:write — only for refresh_token.yml
IMGBB_API_KEY           # Legacy image hosting (unused since carousel pipeline removed)
META_APP_ID / META_APP_SECRET  # Legacy; not used by current publish/refresh flow
```

### When the user sends a link, or we learn something new — IMPORTANT

Watch it, research the top videos and channels doing the same, make a plan, change the strategy (`cartoon-shorts/LEARNINGS.md`), and
draw a new flow board with everything current: `flows/growth-v<N>.excalidraw`, next number, old versions untouched.

### Tasks — MANDATORY end-of-work step

The overarching goal of this project is **to make money** from the Instagram account (grow reach/followers → monetize). Every change should serve that.

`tasks.md` is the roadmap; `PLAN.md` is the active content-quality/machine plan. **At the end of every piece of work, update `tasks.md`** (and `PLAN.md`'s status log when relevant): mark what's done, in progress, and pending. Not optional — keep them current so context survives across sessions.

Also add new env vars to the Environment variables list above when introduced.

### config.yaml

Non-secret runtime config: niche, brand voice, brand colors, fonts, output dir, meme subreddits/timing, link-in-bio. Secrets are never put here.

### Manual reach levers (not automatable)

The engine handles content + cadence, but these move follower growth and must be done by hand: an optimized bio + link-in-bio, and replying to comments within the first hour of a post (early engagement drives reach). Posting slots (meme.yml cron) are UTC; tune them to `audience_timezone`'s active hours, and use `AnalyticsAgent`'s weekly report once it has data.

### Fonts

`fonts/Inter-Bold.ttf` and `fonts/Inter-Regular.ttf` (bundled). `MemeAgent` falls back to `ImageFont.load_default(size=N)` (Pillow ≥10.1) if missing — renders DejaVuSans at the correct size, not a microscopic bitmap.
