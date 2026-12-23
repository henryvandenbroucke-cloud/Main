"""Burn Rick-style captions (lowercase, bold white, black outline, 1-2 words, ~70% height) onto the rendered frames,
encode our preview, then make the private side-by-side with the reference clip (first 4 s)."""
import os, subprocess, glob
from PIL import Image, ImageDraw, ImageFont
P = "/tmp/claude-0/s/941003759712/scratchpad/prev"; REF = "/tmp/claude-0/s/941003759712/scratchpad/ref/VS1Z_Q-Klt8.mp4"
FONT = ImageFont.truetype("/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf", 34)
# speech starts at 0.00, 3.7 words/s, last word of the hook held ~0.6 s, then the "You see," pivot
CAPS = [(0.00, 0.55, "he climbed"), (0.55, 1.10, "a mountain"), (1.10, 1.40, "every"), (1.40, 1.85, "morning,"),
        (1.85, 2.30, "just to"), (2.30, 2.60, "wave"), (2.60, 3.30, "a flag."), (3.45, 4.10, "you see,")]
os.makedirs(P + "/cap", exist_ok=True)
frames = sorted(glob.glob(P + "/frames/f_*.png"))
for i, f in enumerate(frames):
    t = i / 24.0; im = Image.open(f).convert("RGB"); d = ImageDraw.Draw(im)
    txt = next((c for a, b, c in CAPS if a <= t < b), None)
    if txt:
        w = d.textlength(txt, font=FONT); x = (im.width - w) / 2; y = im.height * 0.70 - 20
        d.text((x, y), txt, font=FONT, fill="white", stroke_width=4, stroke_fill=(16, 12, 20))
    im.save(f"{P}/cap/c_{i:04d}.png")
run = lambda c: subprocess.run(c, shell=True, check=True)
run(f"ffmpeg -v error -y -framerate 24 -i {P}/cap/c_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 16 {P}/our_preview.mp4")
# side by side: reference (first 4 s, with its audio) | ours, both 540x960 @24 fps, small labels on top
lab = "drawtext=fontfile=/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf:fontsize=22:fontcolor=white:borderw=3:bordercolor=black:x=(w-tw)/2:y=18:text="
run(f"ffmpeg -v error -y -t 4 -i {REF} -i {P}/our_preview.mp4 -filter_complex "
    f"\"[0:v]fps=24,scale=540:960,setsar=1,{lab}'REFERENCE (his short)'[a];[1:v]setsar=1,{lab}'OUR PREVIEW (new story)'[b];"
    f"[a][b]hstack=inputs=2[v]\" -map \"[v]\" -map 0:a? -t 4 -c:v libx264 -pix_fmt yuv420p -crf 18 -c:a aac -shortest {P}/side_by_side.mp4")
print("done", len(frames))
