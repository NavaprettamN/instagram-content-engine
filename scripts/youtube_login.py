"""Connect the YouTube channel once, on the Mac, and store the sign-in as GitHub secrets.

    python -m scripts.youtube_login <client_secret.json>     # the "Desktop app" key file from Google Cloud

Opens the browser for the owner to sign in and pick the channel. Nothing secret is printed or written to disk.
Publish the Google app to "In production" first: sign-ins of an app in "Testing" stop working after 7 days.
"""
import base64
import hashlib
import json
import secrets
import subprocess
import sys
import webbrowser
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs, urlencode, urlparse

import requests

CHANNEL = "UCCQl6Duh5OxfmAV4Io6lYIw"  # The Major Emu
SCOPES = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"


def sign_in(client):
    state, verifier, answer = secrets.token_urlsafe(24), secrets.token_urlsafe(64), {}

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            q = parse_qs(urlparse(self.path).query)
            if q.get("state") == [state]:
                answer.update(q)
            self.send_response(200 if answer else 404)
            self.end_headers()
            self.wfile.write(b"Done. You can close this tab." if answer else b"")

        def log_message(self, *a):
            pass  # the address holds the sign-in code

    server = HTTPServer(("127.0.0.1", 0), Handler)
    redirect = f"http://127.0.0.1:{server.server_port}"
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    link = "https://accounts.google.com/o/oauth2/v2/auth?" + urlencode({
        "client_id": client["client_id"], "redirect_uri": redirect, "response_type": "code", "scope": SCOPES,
        "access_type": "offline", "prompt": "consent select_account", "state": state,
        "code_challenge": challenge, "code_challenge_method": "S256"})
    print(f"Sign in and pick The Major Emu. If no browser opens, use this link:\n{link}")
    webbrowser.open(link)
    while not answer:
        server.handle_request()
    if "code" not in answer:
        raise SystemExit(f"Sign-in was not finished: {answer.get('error')}")
    r = requests.post("https://oauth2.googleapis.com/token", timeout=30, data={
        "client_id": client["client_id"], "client_secret": client["client_secret"], "code": answer["code"][0],
        "code_verifier": verifier, "redirect_uri": redirect, "grant_type": "authorization_code"})
    if r.status_code != 200 or "refresh_token" not in r.json():
        raise SystemExit(f"Google did not give a lasting sign-in ({r.status_code})")
    return r.json()


def main(path):
    with open(path) as f:
        client = json.load(f).get("installed") or sys.exit("The key must be of type 'Desktop app'")
    tokens = sign_in(client)
    r = requests.get("https://www.googleapis.com/youtube/v3/channels", params={"part": "snippet", "mine": "true"},
                     headers={"Authorization": f"Bearer {tokens['access_token']}"}, timeout=30)
    if r.status_code != 200:
        raise SystemExit(f"Could not read the channel ({r.status_code}). Is YouTube Data API v3 switched on?\n{r.text[:300]}")
    found = {c["id"]: c["snippet"]["title"] for c in r.json().get("items", [])}
    if CHANNEL not in found:
        raise SystemExit(f"Wrong channel: {list(found.values()) or 'none'}. Run this again and pick The Major Emu.")
    for name, value in (("YOUTUBE_CLIENT_ID", client["client_id"]), ("YOUTUBE_CLIENT_SECRET", client["client_secret"]),
                        ("YOUTUBE_REFRESH_TOKEN", tokens["refresh_token"])):
        subprocess.run(["gh", "secret", "set", name], input=value, text=True, check=True)
    print(f"Connected to {found[CHANNEL]}. New shorts will go to YouTube too.")


if __name__ == "__main__":
    main(sys.argv[1]) if len(sys.argv) == 2 else sys.exit(__doc__)
