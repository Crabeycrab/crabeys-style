# One still per shot (65 % in) taken from the full render's frames -> numbered contact sheet (missing ones grey).
import json, re, os, sys
from PIL import Image, ImageDraw
W = json.load(open('../narration/narration.lines.json'))['words']
s = open('shots_list.js').read(); L = [int(x) for x in re.search(r'const LANDS = \[([^\]]*)\]', s).group(1).split(',')]
F = [0] + [round(W[w]['start'] * 30) for w in L[1:]] + [7260]
w, h, c = 216, 384, 11; S = Image.new('RGB', (w * c, h * ((len(L) + c - 1) // c)), (20, 20, 20)); d = ImageDraw.Draw(S)
for i in range(len(L)):
    f = int(F[i] + 0.65 * (F[i + 1] - F[i])); p = f'out/frames/f{f:05d}.jpg'; x, y = (i % c) * w, (i // c) * h
    if os.path.exists(p): S.paste(Image.open(p).resize((w, h)), (x, y))
    else: d.rectangle((x, y, x + w - 1, y + h - 1), fill=(60, 60, 60))
    d.rectangle((x, y, x + 30, y + 20), fill=(0, 0, 0)); d.text((x + 4, y + 4), str(i + 1).zfill(2), fill=(255, 255, 0))
S.save(sys.argv[1] if len(sys.argv) > 1 else 'out/sheet_frames.jpg', quality=85)
