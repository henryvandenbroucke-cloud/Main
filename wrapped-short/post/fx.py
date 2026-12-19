"""Post camera moves on the rendered Wrapped short, with no 3D re-render.
usage: ffmpeg -i video_only.mp4 -f rawvideo -pix_fmt rgb24 - | python3 fx.py | ffmpeg -f rawvideo ... -i - ...

- The hook (frames 0-136) gets two new "angles" cut from the rendered frames: a punch-in on the friend and phone
  on "200" (frame 37), then a pull-back with a tilt on "advertise" (frame 87). Each lands with a zoom blur.
- The hook->boss cut and every change of set get a zoom-through: the old shot zooms in fast, the new one lands
  from a zoom. The motion blur is made by sampling the move eight times within each frame.
Frames outside these windows pass through untouched."""
import sys
import numpy as np
from PIL import Image

W, H, N = 1080, 1920, 8
FB = W * H * 3
HOOK_END = 137                                   # first frame of the boss shot (shots.ts: at("for free") - LEAD)
CUTS = [HOOK_END, 658, 694, 1130, 1202, 1309]    # cuts that get the zoom-through
ZT = 0.35                                        # extra zoom at the cut

def sm(x): x = min(max(x, 0.0), 1.0); return x * x * (3 - 2 * x)
def eo(x): x = min(max(x, 0.0), 1.0); return 1 - (1 - x) ** 3
def ei(x): x = min(max(x, 0.0), 1.0); return x ** 3
def lerp(a, b, k): return tuple(p + (q - p) * k for p, q in zip(a, b))

# hook "camera" states: zoom, centre x, centre y (source pixels), roll in degrees
S0 = (1.0, 540, 960, 0.0)
S0b = (1.05, 560, 990, 0.0)
S1 = (1.48, 585, 1010, 1.5)      # punch-in on the face and phone
S1b = (1.56, 590, 1000, 1.0)
S2 = (1.18, 575, 1000, -2.0)     # pull back with a tilt, the crowd shows
S2b = (1.27, 555, 990, -1.0)

def hook(f):
    if f < 18: return S0
    if f < 34: return lerp(S0, S0b, sm((f - 18) / 16))
    if f < 38: return lerp(S0b, S1, eo((f - 33) / 4))        # lands on frame 37 ("200")
    if f < 84: return lerp(S1, S1b, sm((f - 37) / 47))
    if f < 88: return lerp(S1b, S2, eo((f - 83) / 4))        # lands on frame 87 ("advertise")
    return lerp(S2, S2b, sm((f - 87) / (HOOK_END - 87)))

def cam(f):
    z, cx, cy, r = hook(f) if f < HOOK_END else S0
    for c in CUTS:
        if c - 4 <= f < c: z *= 1 + ZT * ei((f - c + 5) / 4)          # old shot zooms in
        elif c <= f < c + 4: z *= 1 + ZT * (1 - eo((f - c) / 4))      # new shot lands from a zoom
    return (z, cx, cy, r)

def prev(f):
    if f in CUTS:   # the frame before belongs to another shot: continue the zoom backwards instead
        z, cx, cy, r = cam(f); return (z * 1.25, cx, cy, r)
    return cam(f - 1) if f > 0 else cam(0)

def warp(im, p):
    z, cx, cy, r = p; t = np.radians(r); c, s = np.cos(t) / z, np.sin(t) / z
    a, b, d, e = c, -s, s, c
    return im.transform((W, H), Image.AFFINE, (a, b, cx - a * W / 2 - b * H / 2, d, e, cy - d * W / 2 - e * H / 2), resample=Image.BICUBIC)

def frame(buf, f):
    p, q = cam(f), prev(f)
    if p == S0 and q == S0: return buf
    im = Image.frombuffer("RGB", (W, H), buf)
    moving = abs(p[0] - q[0]) / p[0] > 0.004 or abs(p[1] - q[1]) + abs(p[2] - q[2]) > 2 or abs(p[3] - q[3]) > 0.15
    if not moving: return warp(im, p).tobytes()
    acc = np.zeros((H, W, 3), np.float32)
    for i in range(N):   # 180-degree shutter: the second half of the move between the two frames
        acc += np.asarray(warp(im, lerp(q, p, 0.5 + 0.5 * (i + 0.5) / N)), np.float32)
    return (acc / N + 0.5).astype(np.uint8).tobytes()

inp, out = sys.stdin.buffer, sys.stdout.buffer
f = 0
while True:
    buf = inp.read(FB)
    if len(buf) < FB: break
    out.write(frame(buf, f)); f += 1
sys.stderr.write(f"fx.py: {f} frames\n")
