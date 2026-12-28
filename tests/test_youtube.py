"""python -m unittest tests.test_youtube   Runs the YouTube step against a local stand-in for Google, no real calls."""
import json
import os
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from unittest import mock

from agents import youtube
from scripts import shorts

VIDEO = b"video" * 1000


class Google(BaseHTTPRequestHandler):
    fail, seen = {}, {}

    def reply(self, body=b"{}", **headers):
        n = int(self.headers.get("Content-Length") or 0)
        Google.seen[self.command + self.path.split("?")[0]] = self.rfile.read(n)
        code = Google.fail.get(self.path.split("?")[0], 200)
        self.send_response(code)
        for k, v in headers.items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        self.reply(VIDEO)

    def do_POST(self):
        self.reply(b'{"access_token": "t"}', Location=f"http://{self.headers['Host']}/put")

    def do_PUT(self):
        self.reply(b'{"id": "abc"}')

    def log_message(self, *a):
        pass


class YouTubeStep(unittest.TestCase):
    def setUp(self):
        server = HTTPServer(("127.0.0.1", 0), Google)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        base = f"http://127.0.0.1:{server.server_port}"
        Google.fail, Google.seen = {}, {}
        item = lambda slug, **k: {"slug": slug, "title": slug, "caption": "A <b> #history", "url": base + "/v", "status": "queued", **k}
        self.store = {"shorts_queue": json.dumps([item("one", youtube="posted"), item("two"), item("three")])}
        for p in (mock.patch.object(shorts._db, "get_config", self.store.get), mock.patch.object(shorts._db, "set_config", self.store.__setitem__),
                  mock.patch.object(shorts.notify, "send"), mock.patch.object(youtube, "TOKEN_URL", base + "/token"),
                  mock.patch.object(youtube, "UPLOAD_URL", base + "/start"), mock.patch.dict(os.environ, {k: "x" for k in youtube.SECRETS})):
            p.start()
            self.addCleanup(p.stop)

    def marks(self):
        return [q.get("youtube") for q in shorts.load()]

    def test_uploads_the_next_one_and_leaves_instagram_alone(self):
        shorts.post_youtube()
        self.assertEqual(self.marks(), ["posted", "posted", None])
        self.assertEqual([q["status"] for q in shorts.load()], ["queued"] * 3)
        self.assertEqual(Google.seen["PUT/put"], VIDEO)
        sent = json.loads(Google.seen["POST/start"])
        self.assertEqual(sent["snippet"]["description"], "A b #history #shorts")
        self.assertEqual(sent["status"], {"privacyStatus": "public", "selfDeclaredMadeForKids": False})

    def test_a_clear_refusal_is_tried_again_later(self):
        for path in ("/token", "/v", "/start", "/put"):
            Google.fail = {path: 403}
            with self.assertRaises(SystemExit):
                shorts.post_youtube()
            self.assertEqual(self.marks(), ["posted", None, None], path)

    def test_an_unclear_answer_is_never_uploaded_twice(self):
        Google.fail = {"/put": 500}
        with self.assertRaises(Exception):
            shorts.post_youtube()
        self.assertEqual(self.marks(), ["posted", "posting", None])
        Google.fail = {}
        with self.assertRaises(SystemExit):
            shorts.post_youtube()

    def test_a_long_video_goes_up_once_whole_and_not_as_a_short(self):
        url = json.loads(self.store["shorts_queue"])[0]["url"]
        item = {"slug": "l", "title": "Long", "caption": "Story", "parts": [url, url], "cover": url, "status": "queued"}
        self.store["long_video"] = json.dumps(item)
        with mock.patch.object(youtube, "set_cover", return_value="set"), mock.patch.object(shorts._db, "delete_files") as gone:
            Google.fail = {"/put": 403}
            with self.assertRaises(SystemExit):
                shorts.long_post()
            Google.fail = {}
            shorts.long_post()
            self.assertEqual(Google.seen["PUT/put"], VIDEO * 2)
            self.assertEqual(json.loads(Google.seen["POST/start"])["snippet"]["description"], "Story")
            gone.assert_called_once_with([url] * 3)
            with self.assertRaises(SystemExit):
                shorts.long_post()
        self.assertEqual(self.marks(), ["posted", None, None])

    def test_dry_run_and_not_connected_change_nothing(self):
        shorts.post_youtube(dry_run=True)
        os.environ["YOUTUBE_REFRESH_TOKEN"] = ""
        self.assertIsNone(shorts.post_youtube())
        self.assertEqual(self.marks(), ["posted", None, None])


if __name__ == "__main__":
    unittest.main()
