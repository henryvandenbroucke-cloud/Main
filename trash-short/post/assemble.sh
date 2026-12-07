#!/usr/bin/env bash
# Final assembly: (optional s27 patch splice) -> zoom-through transitions -> burned captions -> mixed soundtrack (about -14 LUFS).
# usage: bash trash-short/post/assemble.sh   (run from the repo root after render.mjs and audio/mix.py)
# If build/s27_fix.mp4 exists (frames 1481-1544 re-rendered with
#   node render.mjs --project projects/trash --from 49.36667 --to 51.5 --out projects/trash/build/s27_fix.mp4)
# it replaces those frames of the full render, so a one-shot fix needs no full re-render.
set -euo pipefail
P=aitrends-2d-studio/projects/trash
OUT=trash-short/final/why_japan_has_no_trash_cans.mp4
GAIN=${GAIN:-0.9}
if [ -f $P/build/s27_fix.mp4 ]; then
  SRC=(-i $P/build/video_silent.mp4 -i $P/build/s27_fix.mp4 -filter_complex
       "[0:v]split[x][y];[x]trim=end_frame=1481,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[y]trim=start_frame=1545,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1[v]"
       -map "[v]")
else
  SRC=(-i $P/build/video_silent.mp4)
fi
ffmpeg -v error "${SRC[@]}" -f rawvideo -pix_fmt rgb24 - \
 | python3 trash-short/post/fx.py $P/story/shots.json \
 | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - -i $P/build/mix.wav \
   -vf "subtitles=trash-short/subs/trash.ass" \
   -af "aresample=192000,volume=${GAIN}dB,alimiter=limit=0.9:attack=2:release=60:level=false,aresample=48000" \
   -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart $OUT
echo "wrote $OUT"
