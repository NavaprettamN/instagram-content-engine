"""Cover picture for a short whose first frame has no headline: a frame of the video plus big text inside the 3:4 middle,
the part Instagram shows on the profile. The last line is yellow. Save it as stories/<slug>/cover.jpg; `scripts.shorts add` uses it.
Usage: .venv/bin/python scripts/cover.py <video.mp4> <seconds> "LINE|LINE|YELLOW LINE" <out.jpg>"""
import io, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
video, sec, text, out = sys.argv[1:]
im = Image.open(io.BytesIO(subprocess.check_output(["ffmpeg", "-v", "error", "-ss", sec, "-i", video, "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"]))).convert("RGB")
W, H = im.size; d, lines, font = ImageDraw.Draw(im), text.upper().split("|"), str(Path(__file__).resolve().parents[2]/"fonts/Inter-Bold.ttf")
size = next(z for z in range(170, 40, -4) if max(d.textlength(l, ImageFont.truetype(font, z)) for l in lines) < W*.88)
f, y = ImageFont.truetype(font, size), H*.155
for i, l in enumerate(lines):
    d.text((W/2, y+i*size*1.04), l, "#ffcf33" if i == len(lines)-1 else "#ffffff", f, anchor="ma", stroke_width=round(size*.1), stroke_fill="#1a1420")
im.save(out, quality=92)
