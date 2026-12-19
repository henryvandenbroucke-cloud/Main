# Synthesized sound effects for the Wrapped short, mixed quietly under the voice (same engine as the pointing short).
# usage: python3 sfx.py <voice.wav 48 kHz mono> <words.json> <outdir>
# Every cue is keyed to a word of the take (same phrase lookup as remotion-studio/src/videos/wrapped/shots.ts), so a new
# take moves the effects with the picture. Nothing is downloaded and the voice is never stretched.
# Levels: single hits peak around -24 dBFS, soft hits -28, beds (crickets, waves, rumble) around -40.
import sys, re, json, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
voice_p, words_p, outdir = sys.argv[1:4]
W = json.load(open(words_p))
TOTAL = W[-1]["e"] + 0.8
rng = np.random.default_rng(11)

norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
_S, _st, _en = "", [], []
for w in W:
    _st.append(len(_S)); _S += norm(w["w"]); _en.append(len(_S))


def at(ph, n=1):
    parts = ph.split("|"); off = len(parts[0].split()) if len(parts) > 1 else 0
    q = norm(" ".join(parts)); fr = 0; k = 0
    while True:
        i = _S.find(q, fr)
        if i < 0: raise SystemExit(f"phrase not in the take: {ph!r} #{n}")
        if i in _st and (i + len(q)) in _en:
            k += 1
            if k == n: return W[_st.index(i) + off]["s"]
        fr = i + 1


def t_(d): return np.arange(int(d * SR)) / SR
def env(n, a=0.005, r=0.1):
    e = np.ones(n); na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)
def hp(x, f): return sosfilt(butter(2, f, btype="high", fs=SR, output="sos"), x)
def lp(x, f): return sosfilt(butter(2, f, btype="low", fs=SR, output="sos"), x)
def sweep(f0, f1, d, curve=1.0):
    t = t_(d); f = f0 + (f1 - f0) * (t / d) ** curve
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
def pop(f=520.0, d=0.09): return sweep(f, f * 0.4, d, 0.6) * np.exp(-t_(d) * 38)
def ting(f=1900.0, d=0.5):
    t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t)) * np.exp(-t * 9) * env(len(t), 0.002, 0.05)
def ding(f=880.0, d=0.9):
    t = t_(d); return sum(a * np.sin(2 * np.pi * f * k * t) for k, a in ((1, 1), (2.0, 0.5), (3.0, 0.25), (4.2, 0.12))) * np.exp(-t * 5) * env(len(t), 0.002, 0.1)
def thud(d=0.3):
    t = t_(d); return sweep(95, 38, d, 0.5) * np.exp(-t * 14) + 0.25 * lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 60)
def whoosh(d=0.45, lo=300.0, hi=3200.0, up=True):
    n = int(d * SR); x = rng.standard_normal(n); out = np.zeros(n); steps = 12
    for i in range(steps):
        a, b = i * n // steps, (i + 1) * n // steps; k = i / (steps - 1)
        c = lo * (hi / lo) ** (k if up else 1 - k); out[a:b] = bp(x, c * 0.7, c * 1.4)[a:b]
    return out * np.hanning(n)
def click(d=0.05):
    t = t_(d); return hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 160) + 0.6 * np.sin(2 * np.pi * 2600 * t) * np.exp(-t * 90)
def shutter():
    return np.concatenate([click(0.04), np.zeros(int(0.045 * SR)), 0.7 * click(0.04)])
def boing(f0=220.0, f1=520.0, d=0.35):
    t = t_(d); return sweep(f0, f1, d, 0.7) * (1 + 0.3 * np.sin(2 * np.pi * 18 * t)) * np.exp(-t * 5) * env(len(t), 0.004, 0.05)
def pluck(f, d=0.28):
    t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 14) * env(len(t), 0.002, 0.03)
def chime(notes=(659.3, 523.3, 587.3, 392.0), gap=0.36):
    """an original four-note platform chime (soft vibraphone tone)"""
    out = np.zeros(int((gap * len(notes) + 1.0) * SR))
    for i, f in enumerate(notes):
        s = ding(f, 1.0) * (1 + 0.15 * np.sin(2 * np.pi * 5 * t_(1.0))); a = int(i * gap * SR); out[a:a + len(s)] += s
    return out
def crickets(d=3.4):
    t = t_(d); chirp = (np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 38 * t) > 0.2)) * (np.sin(2 * np.pi * 1.6 * t) > 0.1)
    return chirp * env(len(t), 0.4, 0.5)
def wind(d=1.6):
    t = t_(d); return bp(rng.standard_normal(len(t)), 300, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t)) * env(len(t), 0.4, 0.6)
def waves(d=1.6):
    t = t_(d); return lp(rng.standard_normal(len(t)), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.55 * t - 1.2)) ** 2 * env(len(t), 0.3, 0.4)
def rumble(d=2.0):
    t = t_(d); return (lp(rng.standard_normal(len(t)), 180) * 3 + 0.4 * np.sin(2 * np.pi * 46 * t)) * (1 - t / d) ** 0.6 * env(len(t), 0.3, 0.3)
def squeal(d=0.7):
    t = t_(d); return (np.sin(2 * np.pi * np.cumsum(3100 - 500 * t / d) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))) * env(len(t), 0.05, 0.25)
def step():
    c = np.zeros(int(0.12 * SR)); k = click(0.03); c[: len(k)] = k
    return thud(0.12) * 0.7 + 0.3 * c
def sparkle(d=0.6):
    """a soft, low shimmer (the old one was six fast high tings and sounded like birds)"""
    out = np.zeros(int((d + 0.6) * SR))
    for k, f in enumerate((1046.5, 1318.5, 1568.0, 2093.0)):
        t = t_(0.6); s = np.sin(2 * np.pi * f * t) * np.exp(-t * 7) * env(len(t), 0.01, 0.1); a = int(k * d / 5 * SR); out[a:a + len(s)] += s * (1 - k * 0.15)
    return lp(out, 3500)
def swish(d=0.3, lo=250.0, hi=5000.0):
    """a transition swoosh: air that builds and is cut off at the cut, with a low body"""
    n = int(d * SR); k = np.arange(n) / n; x = rng.standard_normal(n); out = np.zeros(n); steps = 16
    for i in range(steps):
        a, b = i * n // steps, (i + 1) * n // steps; c = lo * (hi / lo) ** (i / (steps - 1)); out[a:b] = bp(x, c * 0.6, c * 1.6)[a:b]
    body = lp(rng.standard_normal(n), 400) * 1.5
    e = k ** 2.2 * np.clip((1 - k) / 0.12, 0, 1)
    return (out + body) * e
def db(x): return 10 ** (x / 20)


bus = np.zeros(int(TOTAL * SR)); cues = []
def put(t, sound, level, name):
    s = sound / (np.max(np.abs(sound)) + 1e-9) * db(level); i = max(0, int(t * SR)); j = min(len(bus), i + len(s))
    bus[i:j] += s[: j - i]; cues.append((t, name, level))


HIT, SOFT, BED = -24, -28, -40
FR = 1 / 30
def crackle(d=0.5):
    t = t_(d); n = len(t); x = np.zeros(n)
    for k in rng.integers(0, n - 200, 40): x[k:k + 120] += hp(rng.standard_normal(120), 3000) * rng.uniform(0.3, 1)
    return x * np.exp(-t * 4)
def firework(): return np.concatenate([thud(0.18) * 0.8 + 0.5 * pop(420, 0.18), np.zeros(int(0.02 * SR))])
def coin(f=2600.0): return ting(f, 0.35) + 0.5 * ting(f * 1.34, 0.35)
TWIN = (523.3, 659.3, 784.0, 1046.5)
def boom(d=1.8):
    """cinematic hit: a pitch-dropping sub, a low noise body and a short crack on top"""
    t = t_(d); sub = np.sin(2 * np.pi * np.cumsum(32 + 85 * np.exp(-t * 3.2)) / SR) * np.exp(-t * 2.2)
    body = lp(rng.standard_normal(len(t)), 350) * np.exp(-t * 7) * 0.9
    crack = hp(rng.standard_normal(len(t)), 1800) * np.exp(-t * 45) * 0.4
    return np.tanh(1.6 * (sub + body + crack)) * env(len(t), 0.001, 0.4)
imp = np.zeros(len(bus))   # impacts skip the bus's soft clip so the boom keeps its punch
def hit(t, sound, level, name):
    s = sound / (np.max(np.abs(sound)) + 1e-9) * db(level); i = max(0, int(t * SR)); j = min(len(imp), i + len(s))
    imp[i:j] += s[: j - i]; cues.append((t, name, level))

# the hook slam (shots.ts: the camera crashes in and lands on frame 6 with a shake)
SLAM = 6 * FR
put(0.0, whoosh(SLAM + 0.05, 250, 4500), SOFT + 4, "crash push-in")
hit(SLAM - 0.01, boom(), -7, "BOOM")

# the hook's post camera (post/fx.py): punch-in on "200", pull-back on "advertise", zoom-through into the boss
P1, P2, CUT1 = 37 * FR, 87 * FR, 137 * FR
put(P1 - 0.2, swish(0.2, 400, 6000), SOFT + 2, "punch-in"); put(P1, thud(0.3), SOFT + 1, "punch-in thump")
put(P2 - 0.2, swish(0.2, 6000 / 2, 300), SOFT + 1, "pull-back")
put(CUT1 - 0.27, swish(0.3), SOFT + 2, "zoom-through to the boss")
# the other zoom-throughs at changes of set (post/fx.py CUTS)
for c in (658, 694, 1130, 1202, 1309): put(c * FR - 0.27, swish(0.3), SOFT - 1, "zoom-through")
put(SLAM + 0.03, pop(620), SOFT, "crowd pops in"); put(0.05, sparkle(), SOFT - 2, "phones glow")
put(at("advertise") - 0.03, pop(760, 0.08), SOFT, "boss sips")
for k in range(4): put(at("for free") + 0.05 + k * 0.17, coin(2400 + 200 * k), SOFT - 2, "coins into the piggy bank")
put(at("free") + 0.05, ding(1318, 0.7), HIT, "cha-ching")
put(at("and they") - 0.08, whoosh(0.3, 500, 3500), SOFT, "cut"); put(at("love") - 0.03, boing(300, 700, 0.3), SOFT, "love")
# Wrapped drops: ten cards launch like fireworks
dr = at("dropped")
put(at("this week") - 0.05, whoosh(0.35, 400, 3000), SOFT, "cut to the sky")
for i in range(10):
    t0 = dr - 16 * FR + (i % 5) * 2 * FR
    if i < 5: put(t0, whoosh(0.5, 600, 5000), SOFT - 4, "card launches")
    put(t0 + 16 * FR, firework(), HIT - 2 if i < 5 else SOFT, "card bursts"); 
    if i % 3 == 0: put(t0 + 16 * FR + 0.05, crackle(0.6), SOFT - 4, "crackle")
# the piles
put(at("in 24") - 0.08, whoosh(0.3, 3000, 400), SOFT, "cut")
n_c = 14; t0, t1 = at("shared") - 0.1, at("times") + 0.2
for k in range(n_c): put(t0 + (t1 - t0) * k / (n_c - 1), pop(320 + 34 * k, 0.07), SOFT - 2, "pile grows")
put(at("year") - 0.05, ding(1046, 0.9), HIT, "new record"); put(at("year"), sparkle(), SOFT - 2, "record sparkle")
# friend and the mocker
put(at("your friend") - 0.08, whoosh(0.3, 500, 3500), SOFT, "cut"); put(at("top") - 0.06, pop(700), HIT, "card pops up")
put(at("bad bunny") - 0.03, sparkle(), SOFT, "bad bunny")
put(at("replies") - 0.05, pop(560, 0.1), HIT, "reply bubble"); put(at("nobody") - 0.03, boing(420, 190, 0.4), SOFT, "nobody asked")
put(at("but he") - 0.08, whoosh(0.3, 500, 3500), SOFT, "cut"); put(at("anyway") - 0.04, shutter(), SOFT, "posts anyway"); put(at("anyway") + 0.12, ding(1318, 0.5), SOFT, "posted")
# everyone at the station
put(at("so does") - 0.1, chime((659.3, 523.3)), BED + 8, "platform chime")
for k in range(4): put(at("everyone") + k * 0.2, shutter(), SOFT - 3, "everyone posts")
# the test room
put(at("you see") - 0.08, whoosh(0.35, 600, 3000), SOFT, "cut to the test room")
put(at("reward") - 0.04, ding(880, 0.9), HIT, "reward"); put(at("reward"), sparkle(), SOFT, "reward sparkle")
put(at("in a harvard") - 0.08, whoosh(0.3, 3000, 500), SOFT, "cut")
for c in range(4): put(at("gave up") + c * 2 * FR, coin(2200 - 150 * c), SOFT - 3, "coins slide away")
for k in (-2, 4, 10): put(at("answer") + k * FR, pop(600 + 25 * k, 0.08), SOFT - 2, "question mark")
put(at("themselves") - 0.05, pop(820, 0.1), HIT, "burst")
put(at("about 17") - 0.08, whoosh(0.3, 500, 3500), SOFT, "cut"); put(at("17") - 0.05, whoosh(0.25, 1200, 300), SOFT - 2, "slice slides out"); put(at("17") + 0.15, ding(1568, 0.6), SOFT, "17%")
# the card and the copycats
put(at("spotify turned") - 0.08, whoosh(0.3, 500, 3500), SOFT, "cut")
for k in range(6): put(at("card") - 0.25 + k * 0.045, click(0.03), SOFT - 4, "card prints")
put(at("post") - 0.03, ding(1046, 0.7), HIT, "card done")
for k, ph in enumerate(("now |every", "app", "makes", "one")): put(at(ph) - 0.04, pop(520 + 130 * k), HIT - 1, "copycat phone")
# audio twin
put(at("and this year") - 0.08, whoosh(0.35, 500, 3500), SOFT, "cut")
for k, f in enumerate(TWIN * 2): put(at("and this year") + 0.3 + k * 0.2, pluck(f), SOFT - 6, "twin melody")
put(at("twin") - 0.04, boing(300, 760, 0.3), HIT - 1, "twin"); put(at("twin"), sparkle(), SOFT, "twin sparkle")
put(at("a stranger") - 0.1, chime((659.3, 523.3)), BED + 6, "platform chime")
for k, f in enumerate(TWIN * 2): put(at("a stranger") + 0.3 + k * 0.2, pluck(f), SOFT - 6, "same melody")
put(at("just like") - 0.06, pop(700), HIT, "points back"); put(at("like you") + 0.25, ding(1318, 0.7), SOFT, "match")
# you did / 225 million
put(at("so spotify") - 0.08, whoosh(0.3, 500, 3500), SOFT, "cut"); put(at("ad") - 0.03, thud(0.25), SOFT, "no ad")
put(at("you did") - 0.06, pop(760), HIT, "you did"); put(at("did") - 0.02, ding(1046, 0.6), SOFT, "flash")
put(at("225") - 0.1, whoosh(1.8, 200, 2400), SOFT - 2, "crane up")
for i in range(12): put(at("225") - 0.1 + i * 2 * FR, pop(700 + 40 * i, 0.06), SOFT - 6, "cards fill the sky")
put(at("million", 3) - 0.03, sparkle(0.9), SOFT, "225 million")
# the ask
put(at("now comment") - 0.06, pop(700), HIT, "points down"); put(at("number one") - 0.03, ding(1046, 0.8), SOFT, "number one")
put(at("your audio", 2) - 0.08, whoosh(0.3, 500, 3500), SOFT, "cut")
for k, f in enumerate(TWIN): put(at("your audio", 2) + 0.2 + k * 0.18, pluck(f), SOFT - 6, "twin melody callback")
put(at("twin", 2) - 0.03, sparkle(), SOFT, "twin heart"); put(at("comments") - 0.03, ding(1046, 1.0), HIT, "comments")
put(at("and if") - 0.08, whoosh(0.3, 500, 3500), SOFT, "cut"); put(at("bad", 2) - 0.05, pop(640), SOFT, "bad bunny card")
put(at("we know") - 0.04, thud(0.3), HIT, "we know"); put(at("we know") - 0.02, pop(300, 0.12), SOFT, "eye roll")

bus = np.tanh(bus * 4) / 4
w = wave.open(voice_p); assert w.getframerate() == SR and w.getnchannels() == 1
voice = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
v = np.zeros(len(bus)); v[: min(len(voice), len(bus))] = voice[: len(bus)]
e = np.convolve(np.abs(v), np.ones(int(0.05 * SR)) / int(0.05 * SR), mode="same")
mix = v + bus * (1 - 0.35 * np.clip(e / 0.08, 0, 1)) + imp
def save(name, x):
    o = wave.open(name, "w"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
save(f"{outdir}/sfx.wav", bus + imp); save(f"{outdir}/mix_raw.wav", mix)
with open(f"{outdir}/cues.md", "w") as f:
    f.write("# Sound effect cues (seconds, name, level in dBFS peak)\n\n| time | effect | level |\n|---|---|---|\n")
    for t, name, lv in sorted(cues): f.write(f"| {t:.2f} | {name} | {lv} |\n")
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("cues", len(cues), "| total", round(TOTAL, 2), "s | voice rms", round(rms(v), 1), "| sfx rms", round(rms(bus), 1), "| sfx peak", round(20 * np.log10(np.max(np.abs(bus)) + 1e-12), 1))
