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
    if '_puff' in ov: k = ov['_puff']; out['mo'] = out['mo'] * (1 - k); out['mw'] = out['mw'] * (1 - 0.55 * k); out['mc'] = out['mc'] * (1 - k); out['teeth'] = 0
    if '_look' in ov: out['px'], out['py'] = ov['_look']
    return out
cc.blend = _blend

REL = {'down': (0.24, 1.0), 'droop': (0.08, 1.12), 'hip': (0.12, 0.78), 'wave': (0.8, -0.95), 'up': (0.5, -1.4), 'point': (1.35, -0.1), 'cross': (-0.55, 0.38),
       'fists': (0.32, 0.02), 'shrug': (0.98, -0.25), 'hold': (0.42, 0.22), 'present': (1.05, 0.05)}
def hand_pos(c, side, pose, lean):  # where the user's tool puts the hand (same formulas as Crabey._arm), then the hip lean
    a = c.a; sx, sy = c._shoulder(side)
    if pose == 'chin': x, y = c.hx + c.facing * a * 0.4 + side * a * 0.22, c.hy + c.b * 0.88
    elif pose == 'cheeks': x, y = c.hx + side * a * 0.9, c.hy + c.b * 0.35
    else: hx_, hy_ = REL[pose]; x, y = sx + side * a * hx_, sy + a * hy_
    if lean:
        cx, cy = c.hx, c.bbot - c.Hh * 0.08; t = math.radians(-lean); dx, dy = x - cx, y - cy
        x, y = cx + dx * math.cos(t) + dy * math.sin(t), cy - dx * math.sin(t) + dy * math.cos(t)
    return [x / c.W, y / c.H]

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sprites')
_cache = {}
def render(req):
    k = req['k']; png = os.path.join(OUT, k + '.png')
    if os.path.exists(png) and os.path.exists(png[:-4] + '.json'): return k
    name = req['c']
    if name not in _cache: _cache[name] = cast.build(name)
    c, hm = _cache[name]
    if not hasattr(c, '_props0'): c._props0 = dict(c.props)
    c.props = dict(req['p']) if 'p' in req else dict(c._props0)
    c.facing = req.get('f', 0.25)
    lx, ly = req.get('lt', [-0.6, -0.8]); n = math.hypot(lx, ly) or 1; c.light = (lx / n, ly / n)
    if 'ss' not in req: c._setup(1); req = dict(req, ss=1 if req.get('h', 900) <= c.H * 0.98 else 2)
    im = c.render(None, req.get('e', 'neutral'), tuple(req.get('a', ['down', 'down'])), legs=req.get('l', 'stand'), head_scale=req.get('hs', 1.0),
                  head_lift=req.get('hl', 0.0), head_tilt=req.get('tl', 0.0), lean=req.get('ln', 0.0), out_h=req.get('h', 900), ss=req.get('ss', 1))
    im.save(png)
    arms = tuple(req.get('a', ['down', 'down'])); far, near = (-1, 1) if c.facing >= 0 else (1, -1); ln = req.get('ln', 0.0)
    hands = {'far': hand_pos(c, far, arms[0], ln), 'near': hand_pos(c, near, arms[1], ln)}
    hands['R' if far > 0 else 'L'] = hands['far']; hands['R' if near > 0 else 'L'] = hands['near']
    top = c.hy - c.b
    json.dump({'W': im.width, 'H': im.height, 'feet': c.fy / c.H, 'top': top / c.H, 'hx': c.hx / c.W, 'hy': c.hy / c.H, 'hr': c.a / c.H, 'm': hm,
               'aspect': c.W / c.H, 'hands': hands}, open(png[:-4] + '.json', 'w'))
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
