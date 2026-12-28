import os
import time
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

_client: Client = None

def _get_client() -> Client:
    global _client
    if _client is None:
        _client = create_client(os.environ["SUPABASE_URL"], os.environ["SUPABASE_KEY"])
    return _client

# ── content_ideas ──────────────────────────────────────────────────

def get_ideas(status=None):
    q = _get_client().table("content_ideas").select("*")
    if status:
        if isinstance(status, list):
            q = q.in_("status", status)
        else:
            q = q.eq("status", status)
    return q.order("created_at", desc=True).execute().data

def get_idea(idea_id):
    result = _get_client().table("content_ideas").select("*").eq("id", idea_id).execute()
    return result.data[0] if result.data else None

def count_ideas(status):
    result = _get_client().table("content_ideas").select("id", count="exact").eq("status", status).execute()
    return result.count or 0

def save_idea(idea_dict):
    result = _get_client().table("content_ideas").insert(idea_dict).execute()
    return result.data[0]["id"]

def update_idea(idea_id, **fields):
    _get_client().table("content_ideas").update(fields).eq("id", idea_id).execute()

# ── analytics_snapshots ────────────────────────────────────────────

def get_analytics(limit=10):
    return _get_client().table("analytics_snapshots").select("*").order("date", desc=True).limit(limit).execute().data

def save_analytics(snapshot_dict):
    _get_client().table("analytics_snapshots").insert(snapshot_dict).execute()

# ── config key-value store ─────────────────────────────────────────

def get_config(key, default=None):
    r = _get_client().table("config").select("value").eq("key", key).execute()
    return r.data[0]["value"] if r.data else default

def set_config(key, value):
    _get_client().table("config").upsert({"key": key, "value": str(value)}).execute()

# ── storage (video hosting for reels) ──────────────────────────────

def upload_video(local_path, bucket="reels", content_type="video/mp4"):
    """Upload an MP4 to a public Supabase Storage bucket; return its public URL.
    imgbb is images-only, so reels need this. Bucket is created public on first use."""
    client = _get_client()
    try:
        client.storage.create_bucket(bucket, options={"public": True})
    except Exception:
        pass  # already exists
    dest = f"{int(time.time())}_{os.path.basename(local_path)}"
    with open(local_path, "rb") as f:
        client.storage.from_(bucket).upload(
            dest, f.read(), {"content-type": content_type, "upsert": "true"}
        )
    return client.storage.from_(bucket).get_public_url(dest)

def delete_files(urls, bucket="reels"):
    """Remove files that upload_video made, given their public URLs."""
    _get_client().storage.from_(bucket).remove([u.split("?")[0].rsplit("/", 1)[1] for u in urls])
