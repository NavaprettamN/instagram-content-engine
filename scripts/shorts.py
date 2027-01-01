"""Queue and auto-publish cartoon shorts (cartoon-shorts/) to Instagram and YouTube.

    python -m scripts.shorts add cartoon-shorts/stories/<slug> <video.mp4>   # on the Mac: upload + queue
    python -m scripts.shorts long cartoon-shorts/stories/<slug> <video.mp4>  # on the Mac: a long, wide video for YouTube only
    python -m scripts.shorts long-post                                       # shorts.yml with long=true: publish it
    python -m scripts.shorts list
    python -m scripts.shorts post [--dry-run]                                # shorts.yml: publish the next one on Instagram
    python -m scripts.shorts youtube [--dry-run]                             # shorts.yml: publish the next one on YouTube
    python -m scripts.shorts youtube-done <slug> [video id]                  # it is on YouTube already, do not upload it
    python -m scripts.shorts approve|reject <slug>                           # same as the buttons on the phone
    python -m scripts.shorts stats [--daily]                                 # shorts.yml: record each short's numbers
    python -m scripts.shorts tidy                                            # shorts.yml: free online storage
    python -m scripts.shorts clean                                           # on the Mac: delete videos that are live on both

While YOUTUBE_BY_HAND is on, `youtube` uploads nothing. After the owner's upload run `youtube-done <slug> <video id>`,
which also lets `tidy` free the online copy.

`post` and `youtube` take --if-due: publish only when a posting time has passed that has not been used yet. Supabase
starts shorts.yml at 20:31 IST and every half hour until 23:01 (scripts/timer.sql), so a later run can catch up.

A new short waits as "review" until the owner taps "Post it" in the ntfy message (or `approve`), or until AUTO_YES has
passed without an answer (owner's decision, 2026-12-28). "Do not post" still works until it is out. The buttons send
their answer to a second ntfy topic, <NTFY_TOPIC>-answers, which every run reads first.

The queue is JSON in Supabase config `shorts_queue`. A short is marked "posting" BEFORE the publish call, so a crash
or an unclear answer can never post it twice: it stays "posting" until a person checks the profile and re-queues it.
YouTube keeps its own mark per short (`youtube`: missing = waiting), so trouble on one site never holds up the other.
"""
import json
import os
import secrets
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime, timedelta, timezone

import yaml

import requests

from agents import _db, notify, youtube

KEY = "shorts_queue"
SLOTS_KEY = "shorts_slots"   # {app: last posting time used}
LONG_KEY = "long_video"     # the one long video on its way to YouTube
STATS_KEY = "shorts_stats"   # {slug: [{"at", "instagram", "youtube"}]}, one entry a day
IST = timezone(timedelta(hours=5, minutes=30))
SLOTS = ("20:30",)           # one a day while the new format is tested (owner's decision, 2027-01-01); the timer is scripts/timer.sql
YOUTUBE_BY_HAND = True       # the owner uploads to YouTube from the phone, as a test (2027-01-01); False = by program again
LATE = timedelta(hours=3)    # a posting time missed by more than this is skipped
WAITING = ("review", "rejected")
AUTO_YES = timedelta(hours=12)
OUT = "cartoon-shorts/out"
MAX_MB = 48      # Supabase free tier rejects files over 50 MB
PIECE_MB = 12    # a long video goes up in pieces this big, so a slow connection does not time out
CAPTION_MAX = 2200


def load():
    return json.loads(_db.get_config(KEY) or "[]")


def save(queue):
    _db.set_config(KEY, json.dumps(queue, ensure_ascii=False))


def current_slot(now=None):
    """The posting time we are in, like "2026-12-28 17:30", or None between them."""
    now = now or datetime.now(IST)
    past = [t for t in (datetime.strptime(f"{now:%Y-%m-%d} {s}", "%Y-%m-%d %H:%M").replace(tzinfo=IST) for s in SLOTS)
            if t <= now < t + LATE]
    return f"{past[-1]:%Y-%m-%d %H:%M}" if past else None


def is_due(app):
    slot = current_slot()
    due = bool(slot) and json.loads(_db.get_config(SLOTS_KEY) or "{}").get(app) != slot
    if not due:
        print(f"{app}: nothing due now.")
    return due


def use_slot(app):
    slot = current_slot()
    if slot:
        _db.set_config(SLOTS_KEY, json.dumps({**json.loads(_db.get_config(SLOTS_KEY) or "{}"), app: slot}))


def fit(video, out):
    """Return a copy small enough to host; the original if it already fits."""
    if os.path.getsize(video) <= MAX_MB * 1024 * 1024:
        return video
    seconds = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video]))
    kbps = int(MAX_MB * 0.93 * 8192 / seconds) - 192
    log = out + ".log"
    enc = ["ffmpeg", "-y", "-v", "error", "-i", video, "-c:v", "libx264", "-preset", "medium", "-b:v", f"{kbps}k",
           "-pix_fmt", "yuv420p", "-passlogfile", log]
    subprocess.run(enc + ["-pass", "1", "-an", "-f", "null", os.devnull], check=True)
    subprocess.run(enc + ["-pass", "2", "-c:a", "copy", "-movflags", "+faststart", out], check=True)
    if os.path.getsize(out) > MAX_MB * 1024 * 1024:
        raise SystemExit("video is still too large after compression")
    return out


def add(story, video):
    slug = os.path.basename(os.path.normpath(story))
    with open(os.path.join(story, "script.json")) as f:
        title = json.load(f)["title"]
    with open(os.path.join(story, "caption.txt")) as f:
        caption = f.read().strip()
    if not caption or len(caption) > CAPTION_MAX:
        raise SystemExit("caption.txt must be 1-2200 characters")
    if any(q["slug"] == slug for q in load()):
        raise SystemExit(f"{slug} is already in the queue or posted")
    with tempfile.TemporaryDirectory() as tmp:
        cover = os.path.join(story, "cover.jpg")
        if not os.path.exists(cover):  # the first frame carries the headline
            cover = os.path.join(tmp, f"{slug}.jpg")
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", video, "-frames:v", "1", "-q:v", "2", cover], check=True)
        url = _db.upload_video(fit(video, os.path.join(tmp, f"{slug}.mp4")))
        cover_url = _db.upload_video(cover, content_type="image/jpeg")
    seconds = float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video]))
    item = {"slug": slug, "title": title, "caption": caption, "url": url, "cover": cover_url, "status": "review",
            "seconds": round(seconds), "code": secrets.token_hex(4),
            "asked": datetime.now(IST).isoformat(timespec="seconds")}
    save(load() + [item])
    told = ask(item)
    print(f"{slug} is waiting for a yes{' (sent to the phone)' if told else ''}: {url}")


def ask(item):
    topic = os.environ.get("NTFY_TOPIC")
    if not topic:
        return False
    button = lambda label, word: {"action": "http", "label": label, "url": f"https://ntfy.sh/{topic}-answers",
                                  "method": "POST", "body": f"{word} {item['code']}", "clear": True}
    return requests.post("https://ntfy.sh/", timeout=15, json={
        "topic": topic, "title": "New short: post it?", "message": f"{item['title']}\nTap to watch. No answer in {AUTO_YES.seconds // 3600} hours means yes.", "click": item["url"],
        "actions": [button("Post it", "yes"), button("Do not post", "no"),
                    {"action": "view", "label": "Watch", "url": item["url"]}]}).ok


def can_change(item):
    return item["status"] in WAITING or (item["status"] == "queued" and not item.get("youtube"))


def answer(slug, yes):
    queue = load()
    item = next((q for q in queue if q["slug"] == slug and can_change(q)), None)
    if item is None:
        raise SystemExit(f"{slug} is not waiting for an answer")
    item["status"] = "queued" if yes else "rejected"
    save(queue)
    print(f"{slug}: {item['status']}")


def read_answers():
    """Apply the taps from the phone, then the 12-hour rule. Codes are random per short, so nothing else on the topic can
    match. If the phone's answers cannot be read, nobody's silence counts as a yes."""
    topic, asked = os.environ.get("NTFY_TOPIC"), [q for q in load() if q.get("code") and q["status"] in ("review", "queued") and can_change(q)]
    if not topic or not asked:
        return
    try:
        r = requests.get(f"https://ntfy.sh/{topic}-answers/json", params={"poll": 1, "since": "all"}, timeout=15)
        r.raise_for_status()
        words = [json.loads(line).get("message", "").split() for line in r.text.splitlines() if line]
    except (requests.RequestException, ValueError) as e:
        print(f"Could not read the phone's answers: {type(e).__name__}")
        return
    last = {w[1]: w[0] for w in words if len(w) == 2 and w[0] in ("yes", "no")}
    for q in asked:
        said = last.get(q["code"])
        if said == "no" or (said == "yes" and q["status"] == "review"):
            answer(q["slug"], said == "yes")
        elif not said and q["status"] == "review" and datetime.now(IST) - datetime.fromisoformat(q["asked"]) >= AUTO_YES:
            print("No answer in time, so it counts as a yes.")
            answer(q["slug"], True)


def post(publisher, dry_run=False):
    queue = load()
    stuck = [q["slug"] for q in queue if q["status"] == "posting"]
    if stuck:
        notify.send("Short needs a check", f"Unclear whether these were posted: {', '.join(stuck)}")
        raise SystemExit(f"unconfirmed post, check the profile first: {stuck}")
    item = next((q for q in queue if q["status"] == "queued"), None)
    if item is None:
        print("Queue is empty, nothing to post.")
        notify.send("Shorts queue is empty", "Make a new video to keep posting.")
        if not dry_run:
            use_slot("instagram")
        return None
    print(f"Next: {item['title']}\n{item['url']}\n\n{item['caption']}")
    if dry_run:
        return item
    item["status"] = "posting"
    save(queue)
    result = publisher.publish_reel(item["url"], item["caption"], item.get("cover"))
    if not result.get("id"):
        # Instagram answered with an error, so nothing went live: safe to try again next run
        if result.get("error"):
            item["status"] = "queued"
            save(queue)
        notify.send("Short failed to post", f"{item['title']}: {str(result)[:200]}")
        raise SystemExit(f"Publish FAILED: {result}")
    item.update(status="posted", post_id=result["id"])
    save(queue)
    use_slot("instagram")
    print(f"Published: {result['id']}")
    by_hand = f"\nNow put it on YouTube from your phone: {item['url']}" if YOUTUBE_BY_HAND and not item.get("youtube") else ""
    notify.send("New short posted", item["title"] + by_hand)
    return item


def post_youtube(dry_run=False):
    if YOUTUBE_BY_HAND:
        print("YouTube is done by hand for now (YOUTUBE_BY_HAND), skipping.")
        return None
    if not youtube.configured():
        print("YouTube is not connected yet (scripts/youtube_login.py), skipping.")
        return None
    queue = load()
    stuck = [q["slug"] for q in queue if q.get("youtube") == "posting"]
    if stuck:
        notify.send("YouTube short needs a check", f"Unclear whether these were uploaded: {', '.join(stuck)}")
        raise SystemExit(f"unconfirmed upload, check YouTube Studio first: {stuck}")
    item = next((q for q in queue if not q.get("youtube") and q["status"] not in WAITING), None)
    if item is None:
        print("Nothing waiting for YouTube.")
        return None
    print(f"Next on YouTube: {item['title']}")
    if dry_run:
        youtube.details(item["title"], item["caption"])
        youtube.sign_in()
        print("YouTube sign-in works.")
        return item
    item["youtube"] = "posting"
    save(queue)
    try:
        video_id = youtube.upload(item["url"], item["title"], item["caption"])
    except youtube.NotUploaded as e:
        del item["youtube"]  # nothing went live: safe to try again next run
        save(queue)
        notify.send("YouTube upload failed", f"{item['title']}: {str(e)[:200]}")
        raise SystemExit(f"YouTube upload FAILED: {e}")
    item.update(youtube="posted", youtube_id=video_id)
    save(queue)
    use_slot("youtube")
    if item.get("cover"):
        print("Cover:", youtube.set_cover(video_id, item["cover"]))
    print(f"On YouTube: https://www.youtube.com/shorts/{video_id}")
    notify.send("New short on YouTube", item["title"])
    return item


def long(story, video):
    """Upload a long video in pieces, because online storage takes 50 MB a file. Only for a video the owner has approved."""
    now = json.loads(_db.get_config(LONG_KEY) or "{}")
    if now and now["status"] != "posted":
        raise SystemExit(f"{now['slug']} is still on its way")
    slug = os.path.basename(os.path.normpath(story))
    with open(os.path.join(story, "script.json")) as f:
        title = json.load(f)["title"]
    with open(os.path.join(story, "caption.txt")) as f:
        caption = f.read().strip()
    youtube.details(title, caption, short=False)
    cover_url, parts = _db.upload_video(os.path.join(story, "cover.jpg"), content_type="image/jpeg"), []
    with tempfile.TemporaryDirectory() as tmp, open(video, "rb") as f:
        while piece := f.read(PIECE_MB * 1024 * 1024):
            path = os.path.join(tmp, f"{slug}.{len(parts):03d}.mp4")
            with open(path, "wb") as out:
                out.write(piece)
            for attempt in range(5):
                try:
                    parts.append(_db.upload_video(path))
                    break
                except Exception as e:
                    print(f"piece {len(parts)}: {type(e).__name__}, trying again")
                    if attempt == 4:
                        raise
            os.remove(path)
    _db.set_config(LONG_KEY, json.dumps({"slug": slug, "title": title, "caption": caption, "parts": parts, "cover": cover_url,
                                         "bytes": os.path.getsize(video), "status": "queued"}))
    print(f"{slug}: {len(parts)} pieces online, ready for long-post")


def long_post():
    item = json.loads(_db.get_config(LONG_KEY) or "{}")
    if item.get("status") != "queued":
        raise SystemExit(f"no long video is ready ({item.get('status', 'none')})")
    keep = lambda **k: (item.update(k), _db.set_config(LONG_KEY, json.dumps(item)))
    keep(status="posting")  # a crash or unclear answer can never upload it twice
    try:
        video_id = youtube.upload(item["parts"], item["title"], item["caption"], short=False)
    except youtube.NotUploaded as e:
        keep(status="queued")
        raise SystemExit(f"YouTube upload FAILED: {e}")
    keep(status="posted", youtube_id=video_id)
    print(f"On YouTube: https://www.youtube.com/watch?v={video_id}")
    print("Cover:", youtube.set_cover(video_id, item["cover"], tries=90))
    _db.delete_files(item["parts"] + [item["cover"]])
    notify.send("New long video on YouTube", item["title"])


def youtube_done(slug, video_id=None):
    queue = load()
    item = next((q for q in queue if q["slug"] == slug), None)
    if item is None:
        raise SystemExit(f"{slug} is not in the queue")
    item["youtube"] = "posted"
    if video_id:
        item["youtube_id"] = video_id
    save(queue)


def cover(slug):
    """Send the story's cover.jpg to YouTube again, for a short that is already there."""
    item = next((q for q in load() if q["slug"] == slug and q.get("youtube_id")), None)
    if item is None:
        raise SystemExit(f"{slug} is not on YouTube")
    url = _db.upload_video(os.path.join("cartoon-shorts", "stories", slug, "cover.jpg"), content_type="image/jpeg")
    try:
        result = youtube.set_cover(item["youtube_id"], url)
    finally:
        _db.delete_files([url])
    print("Cover:", result)
    if result != "set":
        raise SystemExit(1)


def on_both(item):
    return item["status"] == "posted" and item.get("youtube") == "posted"


def tidy():
    """Both sites keep their own copy, so ours can go from online storage."""
    queue = load()
    for item in queue:
        if on_both(item) and item.get("url"):
            _db.delete_files([u for u in (item["url"], item.get("cover")) if u])
            item.update(url=None, cover=None)
            save(queue)
            print(f"Freed online storage: {item['slug']}")


def clean():
    """The code can make the video again, so a short that is live on both sites does not need its files on the Mac."""
    for item in load():
        folder = os.path.join(OUT, item["slug"])
        if on_both(item) and os.path.isdir(folder):
            shutil.rmtree(folder)
            print(f"Deleted {folder}")


def instagram_numbers(post_id):
    out = {}
    names = {"views": "views", "reach": "reached", "reels_skip_rate": "skipped_%", "ig_reels_avg_watch_time": "watched_s",
             "shares": "sends", "likes": "likes", "comments": "comments", "saved": "saves"}
    for metric, name in names.items():  # one at a time: a single unsupported metric fails the whole call
        r = requests.get(f"https://graph.instagram.com/v21.0/{post_id}/insights", timeout=30,
                         params={"metric": metric, "access_token": os.environ["META_ACCESS_TOKEN"]}).json()
        if r.get("data"):
            value = r["data"][0]["values"][0]["value"]
            out[name] = round(value / 1000, 1) if name == "watched_s" else value
    return out


def stats(daily=False):
    """Add today's numbers for every posted short, then print the newest ones."""
    book, today = json.loads(_db.get_config(STATS_KEY) or "{}"), f"{datetime.now(IST):%Y-%m-%d}"
    if daily and any(days and days[-1]["at"] == today for days in book.values()):
        print("Numbers already recorded today.")
        return book
    queue = load()
    tube = youtube.numbers([q["youtube_id"] for q in queue if q.get("youtube_id")])
    for q in queue:
        now = {"at": today}
        if q.get("post_id"):
            now["instagram"] = instagram_numbers(q["post_id"])
        if q.get("youtube_id") in tube:
            now["youtube"] = tube[q["youtube_id"]]
        if len(now) > 1:
            book[q["slug"]] = [d for d in book.get(q["slug"], []) if d["at"] != today] + [now]
            print(q["slug"], f"{q.get('seconds', '?')} s", now, sep="\n  ")
    _db.set_config(STATS_KEY, json.dumps(book))
    return book


def main(argv):
    if argv[:1] in (["post"], ["youtube"]):
        read_answers()
        if "--if-due" in argv and not is_due("instagram" if argv[0] == "post" else "youtube"):
            return
    if argv[:1] == ["add"] and len(argv) == 3:
        add(argv[1], argv[2])
    elif argv[:1] == ["long"] and len(argv) == 3:
        long(argv[1], argv[2])
    elif argv == ["long-post"]:
        long_post()
    elif argv == ["list"]:
        for q in load():
            print(q["status"], "youtube " + q.get("youtube", "waiting"), q["slug"], q["title"], sep="\t")
    elif argv[:1] in (["approve"], ["reject"]) and len(argv) == 2:
        answer(argv[1], argv[0] == "approve")
    elif argv[:1] == ["youtube"]:
        post_youtube(dry_run="--dry-run" in argv)
    elif argv[:1] == ["youtube-done"] and len(argv) in (2, 3):
        youtube_done(*argv[1:])
    elif argv[:1] == ["cover"] and len(argv) == 2:
        cover(argv[1])
    elif argv[:1] == ["stats"]:
        stats(daily="--daily" in argv)
    elif argv == ["tidy"]:
        tidy()
    elif argv == ["clean"]:
        clean()
    elif argv[:1] == ["post"]:
        from agents.publishing_agent import PublishingAgent
        with open("config.yaml") as f:
            config = yaml.safe_load(f)
        post(PublishingAgent(config), dry_run="--dry-run" in argv)
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
