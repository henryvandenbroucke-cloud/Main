"""Zoom-through transitions on the rendered hat-tax short, done in post with no re-render.
usage: ffmpeg -i video_silent.mp4 -f rawvideo -pix_fmt rgb24 - | python3 fx.py shots.json | ffmpeg -f rawvideo -s 1080x1920 -r 30 -i - ...
At each set change the old shot zooms in fast over its last 4 frames and the new shot lands from a zoom over its first 4,
with motion blur from 8 samples of the move inside each frame (same method as wrapped-short/post/fx.py).
All other frames pass through untouched."""
import sys, json, math
import numpy as np
from PIL import Image

W, H, N, FPS = 1080, 1920, 8, 30
FB = W * H * 3
ZOOM_CUTS = ["s03", "s06", "s08", "s10", "s12", "s14", "s18", "s22", "s24", "s26", "s28", "s31"]   # set changes / punch-ins (none into the dark attic beats)
ZT = 0.35
shots = {s["id"]: s for s in json.load(open(sys.argv[1]))["shots"]}
CUTS = [math.ceil(shots[i]["start"] * FPS - 1e-6) for i in ZOOM_CUTS]

def eo(x): x = min(max(x, 0.0), 1.0); return 1 - (1 - x) ** 3
def ei(x): x = min(max(x, 0.0), 1.0); return x ** 3

def zoom(f):
    z = 1.0
    for c in CUTS:
        if c - 4 <= f < c: z *= 1 + ZT * ei((f - c + 5) / 4)
        elif c <= f < c + 4: z *= 1 + ZT * (1 - eo((f - c) / 4))
    return z

def prev(f):
    if f in CUTS: return zoom(f) * 1.25
    return zoom(f - 1) if f > 0 else 1.0

def warp(im, z):
    a = 1 / z
    return im.transform((W, H), Image.AFFINE, (a, 0, W / 2 - a * W / 2, 0, a, H / 2 - a * H / 2), resample=Image.BICUBIC)

def frame(buf, f):
    p, q = zoom(f), prev(f)
    if p == 1.0 and q == 1.0: return buf
    im = Image.frombuffer("RGB", (W, H), buf)
    if abs(p - q) / p < 0.004: return warp(im, p).tobytes()
    acc = np.zeros((H, W, 3), np.float32)
    for i in range(N):
        acc += np.asarray(warp(im, q + (p - q) * (0.5 + 0.5 * (i + 0.5) / N)), np.float32)
    return (acc / N + 0.5).astype(np.uint8).tobytes()

inp, out = sys.stdin.buffer, sys.stdout.buffer
f = 0
while True:
    buf = inp.read(FB)
    if len(buf) < FB: break
    out.write(frame(buf, f)); f += 1
sys.stderr.write(f"fx.py: {f} frames, zoom-through at frames {CUTS}\n")
