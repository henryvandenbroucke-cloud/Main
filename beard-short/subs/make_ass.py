"""Builds word-by-word captions (ASS) for the beard-tax short from the real take's word timings.
Groups of 1-3 words, uppercase, white with a black outline; the word being spoken turns yellow; each group pops in.
usage: python3 make_ass.py <words.json> <out.ass> [y=1180]"""
import json, re, sys
words = json.load(open(sys.argv[1])); words = words["words"] if isinstance(words, dict) else words
words = [{"w": x.get("w", x.get("word")), "s": x.get("s", x.get("start")), "e": x.get("e", x.get("end"))} for x in words]; out = sys.argv[2]; Y = int(sys.argv[3]) if len(sys.argv) > 3 else 1180
MAXW, MAXC = 3, 15
def clean(w):
    w = w.replace("...", "").replace("…", "").replace("\"", "")
    w = re.sub(r"[.,;:]+$", "", w)
    return w.upper()
groups, cur = [], []
BREAK_BEFORE = {("WAS", "A"), ("PERMIT", "FOR"), ("GRABBED", "A"), ("RUBLES", "A"), ("KOPECK", "EVERY"), ("TIME", "THEY"), ("ENTERED", "A"), ("COPPER", "BEARD"), ("STAMPED", "MONEY"), ("HAD", "A"), ("MESSAGE", "ON")}   # phrase splits the 15-char rule gets wrong
for i, x in enumerate(words):
    if cur and (clean(cur[-1]["w"]), clean(x["w"])) in BREAK_BEFORE: groups.append(cur); cur = []
    cur.append(x)
    text = " ".join(clean(y["w"]) for y in cur)
    nxt = words[i + 1] if i + 1 < len(words) else None
    brk = re.search(r"[.,?!;:…]$|\.\.\.$", x["w"].rstrip("\"'”’")) is not None
    gap = nxt is not None and nxt["s"] - x["e"] > 0.35
    too_long = nxt is not None and len(text) + 1 + len(clean(nxt["w"])) > MAXC
    if nxt is None or brk or gap or len(cur) >= MAXW or too_long:
        groups.append(cur); cur = []
def ts(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"
YEL, WHT = r"{\c&H3DE1FF&}", r"{\c&HFFFFFF&}"
SKIP = {"1772"}   # shown big on the calendar right above the caption band: no duplicate caption
ev = []
for gi, g in enumerate(groups):
    if " ".join(clean(y["w"]) for y in g) in SKIP: continue
    g_end = groups[gi + 1][0]["s"] if gi + 1 < len(groups) else g[-1]["e"] + 0.8
    g_end = min(g_end, g[-1]["e"] + 0.6)
    for k, x in enumerate(g):
        st = x["s"]; en = g[k + 1]["s"] if k + 1 < len(g) else g_end
        parts = [(YEL if j == k else WHT) + clean(y["w"]) for j, y in enumerate(g)]
        pop = r"{\fscx78\fscy78\t(0,110,\fscx100\fscy100)}" if k == 0 else ""
        ev.append(f"Dialogue: 0,{ts(st)},{ts(en)},Cap,,0,0,0,,{{\\pos(540,{Y})}}{pop}" + " ".join(parts))
head = f"""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Inter Display Black,108,&H00FFFFFF,&H00FFFFFF,&H00000000,&H90000000,0,0,0,0,100,100,1,0,1,8,4,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
open(out, "w").write(head + "\n".join(ev) + "\n")
print(len(groups), "groups,", len(ev), "events")
for g in groups[:12]: print(" ", " ".join(clean(y["w"]) for y in g))
