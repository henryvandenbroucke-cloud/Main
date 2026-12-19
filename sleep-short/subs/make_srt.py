"""Plain sentence-level SRT (for YouTube's optional caption upload) from the take's word timings.
usage: python3 make_srt.py <words.json> <out.srt>"""
import json, re, sys
w = json.load(open(sys.argv[1])); w = w["words"] if isinstance(w, dict) else w
w = [{"w": x.get("w", x.get("word")), "s": x.get("s", x.get("start")), "e": x.get("e", x.get("end"))} for x in w]
cues, cur = [], []
for i, x in enumerate(w):
    cur.append(x); text = " ".join(y["w"] for y in cur)
    end = re.search(r"[.?!]\"?$|\.\.\.$", x["w"]) or i == len(w) - 1 or (len(text) > 38 and x["w"].endswith(",")) or len(text) > 80
    if end: cues.append(cur); cur = []
def ts(t): t = max(0, t); return f"{int(t//3600):02d}:{int(t%3600//60):02d}:{int(t%60):02d},{int(round(t%1*1000)) % 1000:03d}"
out = []
for i, c in enumerate(cues):
    nxt = cues[i + 1][0]["s"] - 0.02 if i + 1 < len(cues) else 1e9
    out.append(f"{i+1}\n{ts(c[0]['s'])} --> {ts(min(c[-1]['e'] + 0.15, nxt))}\n{' '.join(y['w'] for y in c)}\n")
open(sys.argv[2], "w").write("\n".join(out)); print(len(cues), "cues")
