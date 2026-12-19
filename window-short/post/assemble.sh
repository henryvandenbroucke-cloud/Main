#!/usr/bin/env bash
# Final assembly: zoom-through transitions -> burned captions -> mixed soundtrack (about -14 LUFS).
# usage: bash window-short/post/assemble.sh   (run from the repo root after render.mjs and audio/mix.py)
set -euo pipefail
P=aitrends-2d-studio/projects/window
OUT=window-short/final/why_old_british_houses_have_bricked_up_windows.mp4
GAIN=${GAIN:-0.9}
ffmpeg -v error -i $P/build/video_silent.mp4 -f rawvideo -pix_fmt rgb24 - \
 | python3 window-short/post/fx.py $P/story/shots.json \
 | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - -i $P/build/mix.wav \
   -vf "subtitles=window-short/subs/window.ass" \
   -af "aresample=192000,volume=${GAIN}dB,alimiter=limit=0.9:attack=2:release=60:level=false,aresample=48000" \
   -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $OUT
echo "wrote $OUT"
