import sys, glob, os
from PIL import Image, ImageDraw
d = sys.argv[1]; out = sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
fs = sorted(p for p in glob.glob(os.path.join(d, 'f*.*')) if p.endswith(('.jpg', '.png')))
tw, th = 270, 480; rows = (len(fs) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw, rows * (th + 22)), '#111')
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((tw, th)); x, y = (i % cols) * tw, (i // cols) * (th + 22)
    sheet.paste(im, (x, y + 22)); ImageDraw.Draw(sheet).text((x + 4, y + 4), os.path.basename(f), fill='#fff')
sheet.save(out, quality=88)
