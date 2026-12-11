---
tags:
  - tool
---

# aiTrends 2D Studio

The code-drawn 2D studio (canvas in headless Chromium + ffmpeg). Bean characters, 2.5D sets, word-synced graphics. Used from the yawning short onward. Lives in `aitrends-2d-studio/`, one folder per video in `projects/`.

- Stills: `node render.mjs --project projects/X --stills a,b --scale 0.5`
- Contact sheet: `--sheet`
- Full render: `--workers 3 --crf 16` (about 12-15 min per minute of video)
- Mix: `python3 audio/mix.py --project projects/X`

## Used for
- [[Contagious Yawning]]
- [[Japan No Trash Cans]]
- [[Window Tax]]
- [[Sleeping at Work]]

Part of the [[Video Pipeline]] · [[Home]]
