# Synthesized sound effects for the pointing short, mixed quietly under the voice.
# usage: python3 sfx.py <voice.wav 48 kHz mono> <words.json> <outdir>
# Every cue is keyed to a word of the take (same phrase lookup as remotion-studio/src/videos/point/shots.ts), so a new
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
    out = np.zeros(int((d + 0.3) * SR))
    for k in range(6):
        s = ting(2400 + 380 * k, 0.25); a = int(k * d / 7 * SR); out[a:a + len(s)] += s * (1 - k * 0.1)
    return out
def db(x): return 10 ** (x / 20)


bus = np.zeros(int(TOTAL * SR)); cues = []
def put(t, sound, level, name):
    s = sound / (np.max(np.abs(sound)) + 1e-9) * db(level); i = max(0, int(t * SR)); j = min(len(bus), i + len(s))
    bus[i:j] += s[: j - i]; cues.append((t, name, level))


HIT, SOFT, BED = -24, -28, -40
# Japan: platform chime, three calls, tumbleweed wind
put(0.0, chime(), BED + 8, "platform chime")
put(0.02, pop(620), HIT, "finger snaps out")
put(at("nothing") - 0.05, whoosh(0.3, 500, 4000), SOFT, "whip pan to nothing")
put(at("and shout") - 0.1, wind(2.0), BED + 4, "empty wind"); put(at("nobody") - 0.05, pop(360, 0.12), SOFT, "nobody")
put(at("points") - 0.08, pop(700), HIT, "points"); put(at("green") - 0.03, ting(1760, 0.6), HIT, "green lamp")
put(at("at the clock") - 0.05, pop(640), HIT, "points at clock"); put(at("on time") - 0.03, ding(1318, 0.6), SOFT, "on time")
put(at("at the empty") - 0.05, pop(580), HIT, "points down the track"); put(at("clear") - 0.03, whoosh(0.4, 400, 3600), SOFT, "clear")
for k in range(4): put(at("tourists") + 0.1 + k * 0.38, shutter(), SOFT - 2, "camera shutter")
for k, f in enumerate((523.3, 659.3, 784.0, 659.3, 523.3, 784.0)): put(at("like") + k * 0.23, pluck(f), SOFT - 3, "dance plucks")
put(at("whos") - 0.06, boing(), SOFT, "question pops")
put(at("trick") - 0.07, pop(760), HIT, "brain pops in"); put(at("beat") - 0.05, thud(0.25), HIT, "brain caught")
# the street at dusk
put(at("you see") - 0.1, crickets(at("your eyes saw") - at("you see") + 0.4), BED, "crickets")
put(at("locked") + 0.02, click(), HIT, "deadbolt clicks")
for k in range(4): put(at("walked") + 0.1 + k * 0.36, step(), SOFT - 4, "footstep")
put(at("idea") - 0.06, thud(0.3), HIT, "freeze"); put(at("idea") - 0.04, pop(900, 0.1), SOFT, "brain wakes")
put(at("actually") - 0.05, boing(400, 180, 0.4), SOFT, "uh oh")
put(at("your eyes saw") - 0.05, whoosh(0.3, 600, 3000), SOFT, "eye slides in"); put(at("lock") - 0.02, ting(2100, 0.4), SOFT, "lock")
put(at("your brain wasnt") - 0.05, pop(520), SOFT, "daydream pops"); put(at("your brain wasnt"), waves(2.0), BED + 4, "beach waves")
put(at("drags") - 0.05, whoosh(0.7, 300, 2400), SOFT, "eye dragged along the arm"); put(at("spot") - 0.03, ding(1046, 0.7), HIT, "exact spot")
put(at("mouth") - 0.05, pop(600), HIT, "mouth badge"); put(at("ears") - 0.05, pop(720), HIT, "ear badge")
put(at("check", 1) - 0.03, ding(784, 0.5), SOFT, "check 1"); put(at("check", 1) + 0.12, ding(1046, 0.7), HIT, "check 2")
# the test
n_c = 13; t0, t1 = at("in a") + 0.1, min(at("doing") - 0.2, at("test") + 0.45)
for k in range(n_c): put(t0 + (t1 - t0) * k / (n_c - 1), pop(300 + 32 * k, 0.07), SOFT - 2, "mistake block")
put(at("both") - 0.06, pop(680), HIT, "points at the panel")
for k in range(11): put(at("cut") - 0.07 + k * 1.3 / 30, pop(900 - 45 * k, 0.06), SOFT - 3, "block pops away")
put(at("cut"), whoosh(0.5, 2400, 300, True), SOFT, "cut"); put(at("almost") - 0.03, sparkle(), SOFT, "sparkle")
# New York
put(at("so new york") - 0.1, rumble(max(1.2, at("since") - at("so new york") + 0.3)), BED + 10, "train rolls in")
put(at("since") - 0.5, squeal(0.6), BED + 6, "brakes")
put(at("must |point") - 0.06, pop(700), HIT, "conductor points"); put(at("striped |board") - 0.03, ting(1568, 0.5), SOFT, "board")
put(at("stop") - 0.03, ting(1760, 0.5), SOFT, "every stop")
put(at("hung") - 0.06, pop(560), HIT, "sign goes up"); put(at("sexy") - 0.03, sparkle(), SOFT, "dead sexy")
put(at("pointed") - 0.06, pop(760), HIT, "conductor points at the sign"); put(at("pointed") + 0.02, ding(1046, 0.8), SOFT, "pointed")
put(at("so in japan") - 0.1, chime((659.3, 523.3)), BED + 8, "chime callback")
put(at("they |point") - 0.06, pop(620), SOFT, "driver points"); put(at("safe") - 0.03, ting(1318, 0.6), SOFT, "safe")
put(at("begged") - 0.05, boing(330, 660, 0.3), SOFT, "beg"); put(at("pointed", 2) - 0.03, sparkle(), SOFT, "pointed at")
# the ask
for k, w in enumerate(("door", "stove", "car")): put(at(w, 2 if w != "stove" else 1) - 0.05, pop(520 + 120 * k), HIT, w + " badge")
put(at("what do |you") - 0.08, whoosh(0.3, 500, 3500), SOFT, "push in"); put(at("what do |you") - 0.02, thud(0.2), SOFT, "you")
put(at("point at the comments") - 0.06, pop(700), HIT, "points down"); put(at("comments") - 0.03, ding(1046, 1.0), HIT, "comments")

bus = np.tanh(bus * 4) / 4
w = wave.open(voice_p); assert w.getframerate() == SR and w.getnchannels() == 1
voice = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
v = np.zeros(len(bus)); v[: min(len(voice), len(bus))] = voice[: len(bus)]
e = np.convolve(np.abs(v), np.ones(int(0.05 * SR)) / int(0.05 * SR), mode="same")
mix = v + bus * (1 - 0.35 * np.clip(e / 0.08, 0, 1))
def save(name, x):
    o = wave.open(name, "w"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); o.close()
save(f"{outdir}/sfx.wav", bus); save(f"{outdir}/mix_raw.wav", mix)
with open(f"{outdir}/cues.md", "w") as f:
    f.write("# Sound effect cues (seconds, name, level in dBFS peak)\n\n| time | effect | level |\n|---|---|---|\n")
    for t, name, lv in sorted(cues): f.write(f"| {t:.2f} | {name} | {lv} |\n")
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("cues", len(cues), "| total", round(TOTAL, 2), "s | voice rms", round(rms(v), 1), "| sfx rms", round(rms(bus), 1), "| sfx peak", round(20 * np.log10(np.max(np.abs(bus)) + 1e-12), 1))
