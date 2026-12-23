"""Paint the two character cards for the flag-relay preview with the skill's own cast.person() (w10 style)."""
import os, sys, json
import numpy as np
ST = "/tmp/claude-0/s/941003759712/scratchpad/skillzip/rick-style-short/kit/rick-match/stories/01-salted-cows"
sys.path.insert(0, os.path.join(ST, "chars")); sys.path.insert(0, ST)
sys.path.insert(0, os.path.abspath(os.path.join(ST, "..", "..", "kit2")))
import vec; vec.SS = 2
from vec import Canvas
import cast
from flat_paint import normal_map
OUT = os.path.dirname(os.path.abspath(__file__)) + "/cards"; os.makedirs(OUT, exist_ok=True)
R = 230
SL, SR = (-0.39, 1.18), (0.55, 1.18); HL, HR = (-0.2, 2.63), (0.38, 2.63)
LEGS = [[HL, (-0.42, 3.8), (-0.62, 4.88)], [HR, (0.6, 3.8), (0.82, 4.88)]]
# both hands grip one pole held up on his right side (lower hand at chest, upper hand above the shoulder)
POSE = dict(arms=[[SL, (-0.35, 1.95), (0.98, 1.45)], [SR, (1.45, 1.05), (1.22, 0.15)]], front=[True, True], legs=LEGS, lean=-0.08)
SIGNAL = dict(hat="straw", hat_col="#dcbc6c", band="#2a3a6a", shirt="#2f4c82", base="#22304a", belt=True,
              hair="#1e1a22", bodyw=0.6, bodyh=2.05, blush=True)
FAR = dict(hat="straw", hat_col="#c8a65a", band="#7a2a2a", shirt="#8a3a30", base="#3a2420", belt=True, hair="#2a2024", bodyw=0.66)
def paint(spec, expr, out):
    pz = dict(POSE); pz["face"] = cast.EXPR[expr]
    W, H = int(R * 8), int(R * 9.6); ox, oy = W / 2, R * 3.2
    cv = Canvas(W, H); cast.person(cv, ox, oy, R, spec, pz)
    im = cv.out(); a = np.asarray(im, float)[..., 3] / 255.0
    ys, xs = np.nonzero(a > 0.05); m = 6
    y0, y1, x0, x1 = max(0, ys.min() - m), min(H - 1, ys.max() + m), max(0, xs.min() - m), min(W - 1, xs.max() + m)
    im = im.crop((x0, y0, x1 + 1, y1 + 1)); im.save(out)
    normal_map(np.asarray(im, float)[..., 3] / 255.0, out[:-4] + "_n.png", rad=0.08 * R)
    meta = dict(w=im.size[0], h=im.size[1], R=R, feet=float(oy + 4.9 * R - y0), cx=float(ox - x0),
                hand_lo=[float(ox + 0.98 * R - x0), float(oy + 1.45 * R - y0)], hand_hi=[float(ox + 1.22 * R - x0), float(oy + 0.15 * R - y0)])
    json.dump(meta, open(out[:-4] + ".json", "w")); print(out, meta)
paint(SIGNAL, "grin", OUT + "/signal.png")
paint(FAR, "shout", OUT + "/far.png")
