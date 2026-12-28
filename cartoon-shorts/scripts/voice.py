"""Free local voice: script.json -> voice/voice.wav + voice/timing.json (line and word times in seconds).
Usage: .venv/bin/python scripts/voice.py stories/<slug>"""
import sys, json, re, difflib, numpy as np, soundfile as sf
from pathlib import Path
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel
root = Path(__file__).resolve().parent.parent; story = Path(sys.argv[1]); s = json.loads((story/"script.json").read_text())
k = Kokoro(str(root/"models/kokoro-v1.0.fp16.onnx"), str(root/"models/voices-v1.0.bin"))
w = WhisperModel("base.en", device="cpu", compute_type="int8", download_root=str(root/"models/whisper"))
norm = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())
LEAD, GAP, SR = 0.15, 0.22, 24000
out, t, lines = [np.zeros(int(LEAD*SR), np.float32)], LEAD, []
for id_, text in s["lines"]:
    a, sr = k.create(text, voice=s["voice"], speed=s["speed"], lang="en-us"); assert sr == SR
    nz = np.where(np.abs(a) > 0.01)[0]; a = a[max(0, nz[0]-600):nz[-1]+1800].astype(np.float32); dur = len(a)/SR
    x = np.interp(np.arange(0, len(a), 1.5), np.arange(len(a)), a).astype(np.float32)
    heard = [(norm(q.word), q.start, q.end) for seg in w.transcribe(x, word_timestamps=True, language="en")[0] for q in seg.words]
    toks = text.split(); st = [None]*len(toks)
    for b in difflib.SequenceMatcher(None, [norm(q) for q in toks], [h[0] for h in heard], autojunk=False).get_matching_blocks():
        for i in range(b.size): st[b.a+i] = heard[b.b+i][1]
    miss = sum(q is None for q in st); known = [(-1, 0.0)] if st[0] is None else []
    known += [(i, q) for i, q in enumerate(st) if q is not None] + [(len(toks), dur)]
    st = [float(np.interp(i, [q[0] for q in known], [q[1] for q in known])) for i in range(len(toks))]
    words = [[toks[i], round(t+st[i], 3), round(t+(st[i+1] if i+1 < len(toks) else dur), 3)] for i in range(len(toks))]
    lines.append(dict(id=id_, start=round(t, 3), end=round(t+dur, 3), words=words)); print(f"{id_:8} {t:6.2f} {dur:5.2f}s unmatched={miss} heard:", " ".join(h[0] for h in heard))
    out += [a, np.zeros(int(GAP*SR), np.float32)]; t += dur + int(GAP*SR)/SR
wav = np.concatenate(out); wav *= 0.89/np.abs(wav).max(); (story/"voice").mkdir(exist_ok=True)
sf.write(story/"voice/voice.wav", wav, SR); (story/"voice/timing.json").write_text(json.dumps(dict(duration=len(wav)/SR, lines=lines), indent=1)); print("total", len(wav)/SR)
