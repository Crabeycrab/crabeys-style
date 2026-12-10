#!/bin/bash
# The whole new-look run, unattended and restartable (each step skips what is already done):
# poses (tall, then wide) -> wide check sheet -> 16:9 frames -> verify/fill -> 16:9 mp4 -> 9:16 frames -> verify/fill -> 9:16 mp4.
# Progress lines go to out/pipeline.log; "STEP ..." marks each stage.
cd "$(dirname "$0")"
V=../../../.claude/skills/crabeys-style/tools/verify_frames.py
log() { echo "$(date +%H:%M) STEP $*"; }
missing() { python3 -c "
import json,os,sys; r=json.load(open(sys.argv[1])); m=[x for x in r if not (os.path.exists('sprites/'+x['k']+'.png') and os.path.exists('sprites/'+x['k']+'.json'))]; json.dump(m,open(sys.argv[2],'w')); print(len(m))" "$1" "$2"; }
poses() { # $1 reqs file, $2 extra query
  [ -f "$1" ] || QX="$2" timeout 3000 node collect.js reqs 0 7260 "$1" 1 2>&1 | grep -v "^\[page\]" | tail -1
  n=$(missing "$1" out/_m.json); log "poses to draw for $1: $n"
  [ "$n" -gt 0 ] && PROCS=4 timeout 10000 python3 sprites.py out/_m.json 2>&1 | grep -i error | head -3
  python3 fix_sit.py "$1"; python3 index_sprites.py; }
frames() { # $1 dir, $2 query: render 3 chunks in fresh-browser batches until every frame is good
  mkdir -p "$OUTD"
  for pass in 1 2 3; do
    for c in "0 2419" "2420 4839" "4840 7259"; do set -- $c; ./render_chunk.sh $1 $2 "$OUTD" "$QRY" > out/rc_$1.log 2>&1 & done; wait
    if [ -s "$OUTD/skipped.txt" ]; then log "frames skipped for missing poses: $(wc -l < $OUTD/skipped.txt)"; rm -f "$OUTD/skipped.txt"; rm -f "$RQ"; poses "$RQ" "$QX0"; fi
    bad=$(python3 $V "$OUTD" 7260 3 jpg | tail -1); log "verify $OUTD pass $pass: $bad"
    case "$bad" in *"bad frames: 0 "*) return 0;; esac
    for f in $(python3 -c "import re,sys; print(' '.join(re.findall(r'\d+', sys.argv[1].split('[',1)[1])))" "$bad"); do rm -f "$OUTD/f$(printf %05d $f).jpg"; done
  done; }

log start
poses out/reqsCV.json ""
poses out/reqsCH.json "&w=1920&h=1080"
# free the old look's drawings (only this video's own sprites that no new-look frame uses)
python3 - <<'EOF'
import json, os
keep = set(x['k'] for f in ('out/reqsCV.json', 'out/reqsCH.json') for x in json.load(open(f)))
n = 0
for fn in os.listdir('sprites'):
    k, ext = os.path.splitext(fn)
    if ext in ('.png', '.json') and k != 'index' and k not in keep: os.remove(os.path.join('sprites', fn)); n += 1
print('old-look sprite files removed', n)
EOF
python3 index_sprites.py; df -h / | tail -1
if [ ! -f out/sheetH_new.jpg ]; then
  FR=$(python3 -c "
import json,re
W=json.load(open('../narration/narration.lines.json'))['words']
s=open('shots_list.js').read(); L=[int(x) for x in re.search(r'const LANDS = \[([^\]]*)\]',s).group(1).split(',')]
F=[0]+[round(W[w]['start']*30) for w in L[1:]]+[7260]
print(','.join(str(int(F[i]+0.65*(F[i+1]-F[i]))) for i in range(len(L))))")
  rm -rf out/sheetH && timeout 1800 node render.js main.html out/sheetH "$FR" 0 "scale=0.5&w=1920&h=1080" --jpg --resume 2>&1 | grep -v "LOG\|^\[page\] *$" | tail -1
  python3 -c "
from PIL import Image, ImageDraw
import glob
fs=sorted(glob.glob('out/sheetH/f*.jpg')); ims=[Image.open(f) for f in fs]
w,h=320,180; c=8; S=Image.new('RGB',(w*c,h*((len(ims)+c-1)//c)),(20,20,20)); d=ImageDraw.Draw(S)
for i,im in enumerate(ims):
  x,y=(i%c)*w,(i//c)*h; S.paste(im.resize((w,h)),(x,y)); d.rectangle((x,y,x+30,y+20),fill=(0,0,0)); d.text((x+4,y+4),str(i+1).zfill(2),fill=(255,255,0))
S.save('out/sheetH_new.jpg',quality=85)"
  log "sheet ready"
fi
mkdir -p ../final
if [ ! -f ../final/the-17-product-problem-16x9.mp4 ]; then
  OUTD=out/framesH QRY="w=1920&h=1080" RQ=out/reqsCH.json QX0="&w=1920&h=1080" frames
  log "encoding 16:9"; timeout 3600 python3 finish.py out/framesH ../final/the-17-product-problem-16x9.mp4 2>&1 | tail -2
  [ -s ../final/the-17-product-problem-16x9.mp4 ] && rm -rf out/framesH ../final/the-17-product-problem-16x9.mp4.capframes && log "16:9 done"
fi
if [ ! -f ../final/the-17-product-problem-new.mp4 ]; then
  OUTD=out/frames QRY="" RQ=out/reqsCV.json QX0="" frames
  log "encoding 9:16"; timeout 3600 python3 finish.py out/frames ../final/the-17-product-problem-new.mp4 2>&1 | tail -2
  [ -s ../final/the-17-product-problem-new.mp4 ] && rm -rf ../final/the-17-product-problem-new.mp4.capframes && log "9:16 done"
fi
log ALL DONE
