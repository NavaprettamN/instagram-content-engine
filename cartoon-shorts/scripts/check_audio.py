"""Transcribe the finished mix and compare it with the caption timings.
Usage: .venv/bin/python scripts/check_audio.py stories/<slug> <mix.wav or video.mp4>"""
import sys, json, re, difflib, subprocess
import numpy as np
from pathlib import Path
from faster_whisper import WhisperModel
w = WhisperModel("base.en", device="cpu", compute_type="int8", download_root=str(Path(__file__).resolve().parent.parent/"models/whisper"), cpu_threads=2)
n = lambda s: re.sub("[^a-z0-9]", "", s.lower())
a = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", sys.argv[2], "-ac", "1", "-ar", "16000", "-f", "f32le", "-"]), np.float32)
h = [(n(q.word), q.start) for s in w.transcribe(a, language="en", word_timestamps=True)[0] for q in s.words]
r = [(n(x[0]), x[1]) for l in json.loads((Path(sys.argv[1])/"voice/timing.json").read_text())["lines"] for x in l["words"]]
d = sorted(abs(r[b.a+i][1]-h[b.b+i][1]) for b in difflib.SequenceMatcher(None, [x[0] for x in r], [x[0] for x in h], autojunk=False).get_matching_blocks() for i in range(b.size))
print("heard:", " ".join(x[0] for x in h))
print(f"words matched {len(d)}/{len(r)}; caption offset median {d[len(d)//2]:.2f}s, p95 {d[int(len(d)*.95)]:.2f}s" if d else "nothing matched")
