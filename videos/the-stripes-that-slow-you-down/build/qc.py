# Contact sheet with the safe zones drawn (caption band 60-80 %, bottom 20 %, right 12 %) and shot/frame labels.
# usage: python3 qc.py <framesDir> <out.jpg> [cols] [frames,comma,list]
import sys, glob, os, re
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 8
fs = sorted(p for p in glob.glob(os.path.join(d, 'f*.*')) if p.endswith(('.jpg', '.png')))
if len(sys.argv) > 4: want = set(int(x) for x in sys.argv[4].split(',')); fs = [p for p in fs if int(re.findall(r'f(\d+)', p)[-1]) in want]
tw, th = 216, 384; rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (cols * tw, rows * (th + 18)), (20, 20, 24)); D = ImageDraw.Draw(S)
for i, p in enumerate(fs):
    im = Image.open(p).convert('RGB').resize((tw, th)); g = ImageDraw.Draw(im, 'RGBA')
    g.rectangle((0, int(th * 0.6), tw, int(th * 0.8)), outline=(255, 255, 0, 160)); g.line((int(tw * 0.88), 0, int(tw * 0.88), th), fill=(255, 80, 80, 140)); g.line((0, int(th / 3), tw, int(th / 3)), fill=(120, 200, 255, 90))
    x, y = (i % cols) * tw, (i // cols) * (th + 18); S.paste(im, (x, y + 18)); D.text((x + 4, y + 3), os.path.basename(p), fill=(230, 230, 230))
S.save(out, quality=88); print(out, len(fs))
