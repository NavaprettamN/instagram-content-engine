"""Queue and auto-publish cartoon shorts (cartoon-shorts/) to Instagram and YouTube.

    python -m scripts.shorts add cartoon-shorts/stories/<slug> <video.mp4>   # on the Mac: upload + queue
    python -m scripts.shorts list
    python -m scripts.shorts post [--dry-run]                                # shorts.yml: publish the next one on Instagram
    python -m scripts.shorts youtube [--dry-run]                             # shorts.yml: publish the next one on YouTube
    python -m scripts.shorts youtube-done <slug>                             # it is on YouTube already, do not upload it

The queue is JSON in Supabase config `shorts_queue`. A short is marked "posting" BEFORE the publish call, so a crash
or an unclear answer can never post it twice: it stays "posting" until a person checks the profile and re-queues it.
YouTube keeps its own mark per short (`youtube`: missing = waiting), so trouble on one site never holds up the other.
"""
import json
import os
import subprocess
import sys
import tempfile

import yaml

from agents import _db, notify, youtube

KEY = "shorts_queue"
MAX_MB = 48      # Supabase free tier rejects files over 50 MB
CAPTION_MAX = 2200


def load():
    return json.loads(_db.get_config(KEY) or "[]")


def save(queue):
    _db.set_config(KEY, json.dumps(queue, ensure_ascii=False))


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
        url = _db.upload_video(fit(video, os.path.join(tmp, f"{slug}.mp4")))
    save(load() + [{"slug": slug, "title": title, "caption": caption, "url": url, "status": "queued"}])
    print(f"queued {slug}: {url}")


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
        return None
    print(f"Next: {item['title']}\n{item['url']}\n\n{item['caption']}")
    if dry_run:
        return item
    item["status"] = "posting"
    save(queue)
    result = publisher.publish_reel(item["url"], item["caption"])
    if not result.get("id"):
        # Instagram answered with an error, so nothing went live: safe to try again next run
        if result.get("error"):
            item["status"] = "queued"
            save(queue)
        notify.send("Short failed to post", f"{item['title']}: {str(result)[:200]}")
        raise SystemExit(f"Publish FAILED: {result}")
    item.update(status="posted", post_id=result["id"])
    save(queue)
    print(f"Published: {result['id']}")
    notify.send("New short posted", item["title"])
    return item


def post_youtube(dry_run=False):
    if not youtube.configured():
        print("YouTube is not connected yet (scripts/youtube_login.py), skipping.")
        return None
    queue = load()
    stuck = [q["slug"] for q in queue if q.get("youtube") == "posting"]
    if stuck:
        notify.send("YouTube short needs a check", f"Unclear whether these were uploaded: {', '.join(stuck)}")
        raise SystemExit(f"unconfirmed upload, check YouTube Studio first: {stuck}")
    item = next((q for q in queue if not q.get("youtube")), None)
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
    print(f"On YouTube: https://www.youtube.com/shorts/{video_id}")
    notify.send("New short on YouTube", item["title"])
    return item


def youtube_done(slug):
    queue = load()
    item = next((q for q in queue if q["slug"] == slug), None)
    if item is None:
        raise SystemExit(f"{slug} is not in the queue")
    item["youtube"] = "posted"
    save(queue)


def main(argv):
    if argv[:1] == ["add"] and len(argv) == 3:
        add(argv[1], argv[2])
    elif argv == ["list"]:
        for q in load():
            print(q["status"], "youtube " + q.get("youtube", "waiting"), q["slug"], q["title"], sep="\t")
    elif argv[:1] == ["youtube"]:
        post_youtube(dry_run="--dry-run" in argv)
    elif argv[:1] == ["youtube-done"] and len(argv) == 2:
        youtube_done(argv[1])
    elif argv[:1] == ["post"]:
        from agents.publishing_agent import PublishingAgent
        with open("config.yaml") as f:
            config = yaml.safe_load(f)
        post(PublishingAgent(config), dry_run="--dry-run" in argv)
    else:
        raise SystemExit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])
