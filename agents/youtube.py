"""Upload a video to YouTube through the Data API, using a stored refresh token (scripts/youtube_login.py makes it).

Since 2026-11-02 Google no longer locks uploads from unaudited projects as private, so these go public straight away.
"""
import os
import time

import requests

TOKEN_URL = "https://oauth2.googleapis.com/token"
UPLOAD_URL = "https://www.googleapis.com/upload/youtube/v3/videos"
COVER_URL = "https://www.googleapis.com/upload/youtube/v3/thumbnails/set"
VIDEOS_URL = "https://www.googleapis.com/youtube/v3/videos"
SECRETS = ("YOUTUBE_CLIENT_ID", "YOUTUBE_CLIENT_SECRET", "YOUTUBE_REFRESH_TOKEN")


class NotUploaded(Exception):
    """YouTube certainly did not take the video, so trying again later is safe."""


def configured():
    return all(os.environ.get(k) for k in SECRETS)


def details(title, caption, short=True):
    """The video's listing. YouTube rejects < and >, and allows 100 characters of title and 5000 bytes of text."""
    clean = lambda s: s.replace("<", "").replace(">", "").strip()
    title, text = clean(title), clean(caption)
    if short and "#shorts" not in text.lower():
        text += " #shorts"
    if not title or len(title) > 100 or len(text.encode()) > 5000:
        raise NotUploaded("title must be 1-100 characters and the description at most 5000 bytes")
    return {"snippet": {"title": title, "description": text, "categoryId": "27", "defaultLanguage": "en"},
            "status": {"privacyStatus": "public", "selfDeclaredMadeForKids": False}}


def _before_upload(call, what):
    """Run a request that comes before the video is sent: any failure here means nothing was uploaded."""
    try:
        r = call()
    except requests.RequestException as e:
        raise NotUploaded(f"{what}: {type(e).__name__}") from None
    if r.status_code != 200:
        raise NotUploaded(f"{what}: {r.status_code} {r.text[:300]}")
    return r


def sign_in():
    return _before_upload(lambda: requests.post(TOKEN_URL, timeout=30, data={
        "client_id": os.environ["YOUTUBE_CLIENT_ID"], "client_secret": os.environ["YOUTUBE_CLIENT_SECRET"],
        "refresh_token": os.environ["YOUTUBE_REFRESH_TOKEN"], "grant_type": "refresh_token"}), "sign-in").json()["access_token"]


def upload(url, title, caption, short=True):
    """Send the video at `url` (or a list of urls, one file in pieces) to YouTube and return its id. Any error other than NotUploaded is unclear: check first."""
    body = details(title, caption, short)
    token = sign_in()
    parts = [url] if isinstance(url, str) else url
    video = b"".join([_before_upload(lambda u=u: requests.get(u, timeout=120), "fetching the video").content for u in parts])
    start = _before_upload(lambda: requests.post(
        UPLOAD_URL, params={"uploadType": "resumable", "part": "snippet,status"}, json=body, timeout=30,
        headers={"Authorization": f"Bearer {token}", "X-Upload-Content-Type": "video/mp4",
                 "X-Upload-Content-Length": str(len(video))}), "starting the upload")
    r = requests.put(start.headers["Location"], data=video, timeout=1800, headers={"Content-Type": "video/mp4"})
    if 400 <= r.status_code < 500:
        raise NotUploaded(f"upload: {r.status_code} {r.text[:300]}")
    r.raise_for_status()
    return r.json()["id"]


def set_cover(video_id, url, tries=30, wait=10):
    """Best effort, the video is live already. YouTube drops a cover sent before processing ends, and only takes one from a
    channel with a verified phone number."""
    try:
        head = {"Authorization": f"Bearer {sign_in()}"}
        for _ in range(tries):
            items = requests.get(VIDEOS_URL, params={"part": "processingDetails", "id": video_id}, headers=head, timeout=30).json().get("items")
            if items and items[0].get("processingDetails", {}).get("processingStatus") == "succeeded":
                break
            time.sleep(wait)
        image = requests.get(url, timeout=60)
        image.raise_for_status()
        r = requests.post(COVER_URL, params={"videoId": video_id}, data=image.content, timeout=60,
                          headers={**head, "Content-Type": "image/jpeg"})
        return "set" if r.ok else f"refused: {r.status_code} {r.text[:200]}"
    except (requests.RequestException, NotUploaded, ValueError) as e:
        return f"not set: {type(e).__name__}"


def numbers(ids):
    """{video id: public views, likes, comments}. Watch time needs the Analytics permission, which we do not have yet."""
    key = os.environ.get("YOUTUBE_API_KEY")
    if not ids or not key:
        return {}
    r = requests.get(VIDEOS_URL, params={"part": "statistics", "id": ",".join(ids), "key": key}, timeout=30).json()
    return {v["id"]: {n: int(v["statistics"].get(f, 0)) for n, f in
                      (("views", "viewCount"), ("likes", "likeCount"), ("comments", "commentCount"))} for v in r.get("items", [])}
