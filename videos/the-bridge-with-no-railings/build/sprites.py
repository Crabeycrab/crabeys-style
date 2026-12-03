# Render every unique character pose the shots need, with the user's Crabey tool, in parallel.
# usage: python3 sprites.py requests.json   -> sprites/<key>.png + sprites/<key>.json
import json, os, sys, math, time
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cast
import crabey_character as cc

_orig_blend = cc.blend
def _blend(expr):  # extra controls on top of the user's expressions: blink and talking mouth
    ov = {}
    if isinstance(expr, dict):
        expr = dict(expr); ov = {k: expr.pop(k) for k in list(expr) if k.startswith('_')}
        if not expr: expr = {'neutral': 1}
    out = _orig_blend(expr)
    if '_blink' in ov: out['ol'] *= (1 - ov['_blink']); out['orr'] *= (1 - ov['_blink'])
    if '_mouth' in ov: out['mo'] = max(out['mo'], ov['_mouth']); out['mw'] = out['mw'] * (1 - 0.3 * ov['_mouth'])
    return out
cc.blend = _blend

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sprites')
_cache = {}
def render(req):
    k = req['k']; png = os.path.join(OUT, k + '.png')
    if os.path.exists(png) and os.path.exists(png[:-4] + '.json'): return k
    name = req['c']
    if name not in _cache: _cache[name] = cast.build(name)
    c, hm = _cache[name]
    c.facing = req.get('f', 0.25)
    lx, ly = req.get('lt', [-0.6, -0.8]); n = math.hypot(lx, ly) or 1; c.light = (lx / n, ly / n)
    im = c.render(None, req.get('e', 'neutral'), tuple(req.get('a', ['down', 'down'])), legs=req.get('l', 'stand'), head_scale=req.get('hs', 1.0),
                  head_lift=req.get('hl', 0.0), head_tilt=req.get('tl', 0.0), lean=req.get('ln', 0.0), out_h=req.get('h', 900), ss=req.get('ss', 1))
    im.save(png)
    top = c.hy - c.b
    json.dump({'W': im.width, 'H': im.height, 'feet': c.fy / c.H, 'top': top / c.H, 'hx': c.hx / c.W, 'hy': c.hy / c.H, 'hr': c.a / c.H, 'm': hm,
               'aspect': c.W / c.H}, open(png[:-4] + '.json', 'w'))
    return k

if __name__ == '__main__':
    reqs = json.load(open(sys.argv[1]))
    os.makedirs(OUT, exist_ok=True)
    todo = [r for r in reqs if not os.path.exists(os.path.join(OUT, r['k'] + '.png'))]
    t = time.time(); print(len(reqs), 'requests,', len(todo), 'to render', flush=True)
    with Pool(int(os.environ.get('PROCS', 4))) as p:
        for i, k in enumerate(p.imap_unordered(render, todo, chunksize=4)):
            if i % 50 == 0: print(i, round(time.time() - t), 's', flush=True)
    print('done', round(time.time() - t), 's')
