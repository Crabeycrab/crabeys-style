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
    if '_vis' in ov:  # mouth shape for the sound being spoken (open, width), keeping the expression's curve
        mo, mw = {'A': (0.62, 0.32), 'O': (0.5, 0.16), 'E': (0.3, 0.42), 'L': (0.32, 0.28), 'F': (0.14, 0.3), 'M': (0.0, 0.22), 'U': (0.28, 0.13)}[ov['_vis']]
        out['mo'] = mo; out['mw'] = mw; out['teeth'] = max(out.get('teeth', 0), 0.5 if ov['_vis'] in 'EF' else 0.0)
    if '_wink' in ov: out['orr'] = 0.0; out['rr'] = min(out.get('rr', 0), 0.0)   # one eye shut, the other open
    if '_grit' in ov: out['grit'] = 1.0; out['mw'] = max(out['mw'], 0.42)  # clenched teeth grid
    if '_look' in ov: out['px'], out['py'] = ov['_look']
    return out
cc.blend = _blend

REL = {'down': (0.24, 1.0), 'droop': (0.08, 1.12), 'hip': (0.12, 0.78), 'wave': (0.8, -0.95), 'up': (0.5, -1.4), 'point': (1.35, -0.1), 'cross': (-0.55, 0.38),
       'fists': (0.32, 0.02), 'shrug': (0.98, -0.25), 'hold': (0.42, 0.22), 'present': (1.05, 0.05)}
def hand_pos(c, side, pose, lean):  # where the user's tool puts the hand (same formulas as Crabey._arm), then the hip lean
    a = c.a; sx, sy = c._shoulder(side)
    if pose == 'chin': x, y = c.hx + c.facing * a * 0.4 + side * a * 0.22, c.hy + c.b * 0.88
    elif pose == 'cheeks': x, y = c.hx + side * a * 0.9, c.hy + c.b * 0.35
    elif pose == 'scratch': x, y = c.hx + side * a * 0.35, c.hy - c.b * 0.92          # story pose (story_wardrobe.py)
    elif pose == 'phone': x, y = c.hx + c.facing * a * 0.35 + side * a * 0.3, sy + a * 0.22
    elif pose == 'wipe': x, y = c.hx + side * a * 0.5, c.hy + c.b * 0.12
    else: hx_, hy_ = REL[pose]; x, y = sx + side * a * hx_, sy + a * hy_
    if lean:
        cx, cy = c.hx, c.bbot - c.Hh * 0.08; t = math.radians(-lean); dx, dy = x - cx, y - cy
        x, y = cx + dx * math.cos(t) + dy * math.sin(t), cy - dx * math.sin(t) + dy * math.cos(t)
    return [x / c.W, y / c.H]

import numpy as np
from PIL import Image, ImageFilter
def rim_light(im, a_px, rims):
    # SKILL.md §5 edge light: each nearby light paints a glow just inside the outline on the side facing it, in its colour,
    # strongest at the edge and fading over ~20 % of the character's width; ink lines stay dark.
    arr = np.array(im).astype(np.float32); A = arr[..., 3] > 128; H, W = A.shape
    lum = (arr[..., :3] @ np.array([0.299, 0.587, 0.114], np.float32)) / 255.0
    protect = np.clip((lum - 0.12) / 0.22, 0, 1)                      # keep the brush ink dark
    for dx, dy, r, g, b, k in rims:
        if k <= 0: continue
        n = max(4.0, 0.4 * a_px); steps = 22; acc = np.zeros((H, W), np.float32)
        for i in range(1, steps + 1):
            sft = n * i / steps; ox, oy = int(round(dx * sft)), int(round(dy * sft))
            M = np.zeros_like(A)                                      # is the pixel `sft` px toward the light outside the figure?
            ys0, ys1 = max(0, -oy), min(H, H - oy); xs0, xs1 = max(0, -ox), min(W, W - ox)
            M[:] = False; M[ys0:ys1, xs0:xs1] = A[ys0 + oy:ys1 + oy, xs0 + ox:xs1 + ox]
            edge = A & ~M; acc = np.maximum(acc, edge * (1 - (i - 1) / steps) ** 1.6)
        acc = np.array(Image.fromarray((acc * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(max(1, a_px * 0.03))), np.float32) / 255.0
        acc *= A * protect * k
        col = np.array([r, g, b], np.float32)
        c0 = arr[..., :3]; scr = 255 - (255 - c0) * (1 - col / 255.0)        # dark cloth brightens toward the light colour,
        tgt = scr * (1 - lum[..., None]) + np.minimum(255, col * 1.1) * lum[..., None]  # pale skin/fabric takes the light's colour
        t = np.clip(acc * 1.5, 0, 1)[..., None] ** 0.8
        arr[..., :3] = c0 * (1 - t) + tgt * t
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))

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
    if req.get('rim'): im = rim_light(im, c.a * im.height / c.H, req['rim'])
    im.save(png)
    arms = tuple(req.get('a', ['down', 'down'])); far, near = (-1, 1) if c.facing >= 0 else (1, -1); ln = req.get('ln', 0.0)
    hands = {'far': hand_pos(c, far, arms[0], ln), 'near': hand_pos(c, near, arms[1], ln)}
    hands['R' if far > 0 else 'L'] = hands['far']; hands['R' if near > 0 else 'L'] = hands['near']
    top = c.hy - c.b
    gy_ = c._kneel_y if getattr(c, '_kneel', False) else c.fy               # a kneeling card stands on its knees
    if gy_ != c.fy: hm = hm * (gy_ - top) / (c.fy - top)
    json.dump({'W': im.width, 'H': im.height, 'feet': gy_ / c.H, 'top': top / c.H, 'hx': c.hx / c.W, 'hy': c.hy / c.H, 'hr': c.a / c.H, 'm': hm,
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
