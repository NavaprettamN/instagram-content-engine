"""Find frames where the GPU repeated the picture in small tiles (seen in wide films; runs can be long, so check_glitch.py
misses some). Compares each frame with itself shifted by one tile. Usage: .venv/bin/python scripts/check_tiles.py <video.mp4 | still.jpg ...>"""
import subprocess, sys, numpy as np
W, H = 320, 180
bad, n = [], 0
for path in sys.argv[1:]:
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={W}:{H}:flags=area", "-pix_fmt", "gray", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    k = 0
    while len(b := p.stdout.read(W*H)) == W*H:
        a = np.frombuffer(b, np.uint8).reshape(H, W).astype(np.float32)[34:150]   # skip the label and caption rows
        rough = np.abs(np.diff(a, axis=1)).mean()+.3
        s = min(np.abs(a[:, d:]-a[:, :-d]).mean() for d in range(123, 130))
        v = min(np.abs(a[d:]-a[:-d]).mean() for d in range(66, 72))
        if s < 1.6*rough and v < 1.6*rough and max(s, v) < 6: bad.append(k if path.endswith("mp4") else path)
        k += 1; n += 1
print(n, "frames checked;", len(bad), "tiled"); print("FRAMES="+",".join(map(str, bad)))
