# Run before the encode. Every frame must exist, open, and not be black (a full disk or a lost GPU context in one render
# process leaves truncated PNGs or every third frame black, with no error in the logs).
# usage: python3 verify_frames.py out/frames TOTAL [chunks=3] [ext=png|jpg]  -> prints problems, writes out/bad{k}.txt for re-render
#   then:  node render.js main.html out/frames "$(cat out/bad0.txt)" 0 ""   (one per chunk), and run this again
import os, sys
from PIL import Image, ImageStat
d, total = sys.argv[1], int(sys.argv[2]); chunks = int(sys.argv[3]) if len(sys.argv) > 3 else 3; ext = sys.argv[4] if len(sys.argv) > 4 else 'png'
bad = []
for f in range(total):
    p = os.path.join(d, f'f{f:05d}.{ext}')
    try:
        im = Image.open(p); im.load()
        if ImageStat.Stat(im.convert('L').reduce(8)).mean[0] < 8: bad.append(f)
    except Exception:
        bad.append(f)
        if os.path.exists(p): os.remove(p)
print('bad frames:', len(bad), bad[:12])
outd = os.path.dirname(os.path.abspath(d))
for k in range(chunks): open(os.path.join(outd, f'bad{k}.txt'), 'w').write(','.join(map(str, bad[k::chunks])))
sys.exit(1 if bad else 0)
