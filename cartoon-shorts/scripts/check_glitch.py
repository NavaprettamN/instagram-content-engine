"""Find single corrupted frames: a frame unlike both neighbours while the neighbours match each other.
Usage: .venv/bin/python scripts/check_glitch.py <video.mp4> [threshold=9]"""
import sys, subprocess, numpy as np
W, H, TH = 90, 160, float(sys.argv[2]) if len(sys.argv) > 2 else 9
a = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", f"scale={W}:{H}:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"]), np.uint8).reshape(-1, H, W, 3).astype(np.float32)
d = lambda i, j: float(np.abs(a[i]-a[j]).mean())
bad = []
for i in range(len(a)):
    p, n = max(0, i-1), min(len(a)-1, i+1)
    for q in (1, 2, 3):                     # runs of up to 3 bad frames
        l, r = i-1, i+q
        if l < 0 or r >= len(a): continue
        out = min(min(d(k, l), d(k, r)) for k in range(i, i+q))
        if out > TH and out > 1.6*d(l, r): bad += [(k, round(out, 1), round(d(l, r), 1)) for k in range(i, i+q)]
bad = sorted({b[0]: b for b in bad}.values()); print(len(a), "frames; suspect (frame, difference, neighbours):", bad)
print("first/last frame vs neighbour:", round(d(0, 1), 1), round(d(-1, -2), 1))
print("FRAMES="+",".join(str(b[0]) for b in bad))
