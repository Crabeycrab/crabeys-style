# Re-anchor seated sprites drawn before sprites.py knew about sitting: the card's ground line moves from the
# (folded) feet to the hips, so the seat carries the body and the lower legs hang in front of it. Idempotent.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cast
reqs = json.load(open(sys.argv[1])); n = 0; cache = {}
for r in reqs:
    if r.get('l') != 'sit': continue
    j = 'sprites/' + r['k'] + '.json'
    if not os.path.exists(j): continue
    m = json.load(open(j))
    if m.get('sit'): continue
    if r['c'] not in cache:
        c, _ = cast.build(r['c']); c._setup(1); cache[r['c']] = ((c.bbot - c.Hh * 0.08) / c.H, c.fy / c.H)
    hip, fy = cache[r['c']]
    m['m'] = m['m'] * (hip - m['top']) / (fy - m['top']); m['feet'] = hip; m['sit'] = True
    json.dump(m, open(j, 'w')); n += 1
print('re-anchored', n)
