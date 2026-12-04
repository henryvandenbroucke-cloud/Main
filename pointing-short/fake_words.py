# Placeholder word timings from the script, so the shots can be built before the real voice exists.
# usage: python3 fake_words.py voice_tagged.txt out.json   (replaced later by real Whisper timings of the take)
import sys, re, json
txt = re.sub(r"\[[^\]]*\]", " ", open(sys.argv[1]).read())
t, out = 0.12, []
for w in txt.split():
    syl = max(1, len(re.findall(r"[aeiouy]+", w.lower())))
    d = 0.11 + 0.105 * syl
    out.append({"w": w, "s": round(t, 3), "e": round(t + d, 3)})
    t += d + 0.03
    if w.endswith("..."): t += 0.35
    elif w[-1] in ".?!" or w.endswith('!"') or w.endswith('."') or w.endswith('?"'): t += 0.32
    elif w[-1] in ",:": t += 0.14
json.dump(out, open(sys.argv[2], "w"))
print(len(out), "words,", round(out[-1]["e"], 2), "s")
