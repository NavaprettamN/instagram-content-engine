#!/bin/bash
# Re-render corrupted frames and splice them in. usage: scripts/repair.sh <Comp> <video.mp4>   (overwrites the video)
set -euo pipefail
comp=$1; v=$2; tmp=$(mktemp -d)
f=$(.venv/bin/python scripts/check_glitch.py "$v" | sed -n 's/^FRAMES=//p')
[ -z "$f" ] && { echo "no corrupted frames"; exit 0; }
echo "repairing $f"; node scripts/render.mjs stills "$comp" "$tmp" "$f" 1
in=(); fc=""; last="0:v"; i=1
for n in ${f//,/ }; do in+=(-i "$tmp/f$(printf %04d "$n").jpg"); fc+="[$last][$i:v]overlay=enable='eq(n,$n)':format=yuv420[o$i];"; last="o$i"; i=$((i+1)); done
ffmpeg -y -v error -i "$v" "${in[@]}" -filter_complex "${fc%;}" -map "[$last]" -map 0:a -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart "$tmp/fixed.mp4"
mv "$tmp/fixed.mp4" "$v"; echo "still corrupted after repair:"; .venv/bin/python scripts/check_glitch.py "$v"
