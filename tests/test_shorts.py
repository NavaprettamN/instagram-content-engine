"""python -m unittest tests.test_shorts   Posting times, approval from the phone, clean-up and numbers, with stand-ins."""
import json
import os
import tempfile
import unittest
from datetime import datetime, timedelta
from unittest import mock

from scripts import shorts

at = lambda text: datetime.strptime(text, "%Y-%m-%d %H:%M").replace(tzinfo=shorts.IST)


class Shorts(unittest.TestCase):
    def setUp(self):
        item = lambda slug, **k: {"slug": slug, "title": slug, "caption": "c", "url": f"https://x/{slug}.mp4", "code": slug + "1", "asked": shorts.datetime.now(shorts.IST).isoformat(), **k}
        self.store = {"shorts_queue": json.dumps([item("live", status="posted", youtube="posted", cover="https://x/live.jpg"),
                                                  item("new", status="review"), item("ready", status="queued")])}
        self.slot = "2026-12-28 17:30"
        self.deleted, self.publisher = [], mock.Mock()
        self.publisher.publish_reel.return_value = {"id": "9"}
        for p in (mock.patch.object(shorts._db, "get_config", self.store.get), mock.patch.object(shorts._db, "set_config", self.store.__setitem__),
                  mock.patch.object(shorts._db, "delete_files", self.deleted.extend), mock.patch.object(shorts.notify, "send"),
                  mock.patch.object(shorts, "current_slot", lambda: self.slot), mock.patch.dict(os.environ, {"NTFY_TOPIC": "t"})):
            p.start()
            self.addCleanup(p.stop)

    def status(self):
        return {q["slug"]: q["status"] for q in shorts.load()}

    def phone(self, *words):
        text = "\n".join(json.dumps({"event": "message", "message": w}) for w in words)
        with mock.patch.object(shorts.requests, "get", return_value=mock.Mock(text=text)):
            shorts.read_answers()

    def test_one_post_per_posting_time_even_with_many_runs(self):
        self.assertTrue(shorts.is_due("instagram"))
        shorts.post(self.publisher)
        self.assertFalse(shorts.is_due("instagram"))
        self.assertTrue(shorts.is_due("youtube"))
        self.slot = "2026-12-28 20:30"
        self.assertTrue(shorts.is_due("instagram"))
        self.slot = None
        self.assertFalse(shorts.is_due("instagram"))

    def test_a_refused_post_is_still_due(self):
        self.publisher.publish_reel.return_value = {"error": {"message": "no"}}
        with self.assertRaises(SystemExit):
            shorts.post(self.publisher)
        self.assertTrue(shorts.is_due("instagram"))
        self.assertEqual(self.status()["ready"], "queued")

    def test_nothing_goes_out_before_a_yes(self):
        shorts.post(self.publisher)
        self.assertEqual(self.publisher.publish_reel.call_count, 1)
        shorts.post(self.publisher)  # only "new" is left, and it is waiting for a yes
        self.assertEqual(self.publisher.publish_reel.call_count, 1)
        with mock.patch.object(shorts.youtube, "configured", return_value=True), mock.patch.object(shorts.youtube, "upload", return_value="y") as up:
            shorts.post_youtube()
            shorts.post_youtube()
        self.assertEqual([c.args[1] for c in up.call_args_list], ["ready"])

    def test_answers_from_the_phone(self):
        self.phone("yes wrongcode", "hello", "yes new1 extra")
        self.assertEqual(self.status()["new"], "review")
        self.phone("no new1", "yes new1")  # the last tap counts
        self.assertEqual(self.status()["new"], "queued")
        self.phone("no new1")              # a no still counts until it is out
        self.assertEqual(self.status()["new"], "rejected")
        self.phone("no live1")
        self.assertEqual(self.status()["live"], "posted")

    def test_silence_is_a_yes_after_12_hours(self):
        def waited(hours):
            queue = shorts.load()
            queue[1]["asked"] = (shorts.datetime.now(shorts.IST) - timedelta(hours=hours)).isoformat()
            shorts.save(queue)
        waited(11.9)
        self.phone()
        self.assertEqual(self.status()["new"], "review")
        waited(12.1)
        with mock.patch.object(shorts.requests, "get", side_effect=shorts.requests.ConnectionError):
            shorts.read_answers()          # we cannot know whether there was a no
        self.assertEqual(self.status()["new"], "review")
        self.phone("no new1")
        self.assertEqual(self.status()["new"], "rejected")
        self.phone()                       # a no is final
        self.assertEqual(self.status()["new"], "rejected")

    def test_silence_queues_it(self):
        queue = shorts.load()
        queue[1]["asked"] = "2026-01-01T00:00:00+05:30"
        shorts.save(queue)
        self.phone()
        self.assertEqual(self.status()["new"], "queued")

    def test_only_shorts_live_on_both_sites_are_deleted(self):
        shorts.tidy()
        self.assertEqual(self.deleted, ["https://x/live.mp4", "https://x/live.jpg"])
        shorts.tidy()
        self.assertEqual(len(self.deleted), 2)
        with tempfile.TemporaryDirectory() as out, mock.patch.object(shorts, "OUT", out):
            for slug in ("live", "new", "ready"):
                os.mkdir(os.path.join(out, slug))
            shorts.clean()
            self.assertEqual(sorted(os.listdir(out)), ["new", "ready"])


class PostingTimes(unittest.TestCase):
    def test_slots(self):
        for now, slot in (("2026-12-28 08:43", None), ("2026-12-28 12:59", None), ("2026-12-28 13:01", "2026-12-28 13:00"),
                          ("2026-12-28 16:01", None), ("2026-12-28 20:29", None), ("2026-12-28 20:43", "2026-12-28 20:30"),
                          ("2026-12-28 23:13", "2026-12-28 20:30"), ("2026-12-28 23:45", None)):
            self.assertEqual(shorts.current_slot(at(now)), slot, now)


if __name__ == "__main__":
    unittest.main()
