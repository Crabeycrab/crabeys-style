# The wardrobe of "The Stripes That Slow You Down" (a road crew on a salt-desert highway, today), drawn for this story
# only and plugged into crabey_wardrobe at import time (the skill's tools keep only the style's building blocks).
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import crabey_wardrobe as CW
from crabey_wardrobe import _set, _new, _dome, INK, KIT, hexc, shade, smooth, stroke, wear

_orig_garment, _orig_hat, _orig_head_extras, _orig_prop = CW.garment, CW.hat, CW.head_extras, CW.prop
SILVER, SILVER_D = (226, 230, 236, 255), (150, 156, 168, 255)

def garment(w, kind, args):
    a, wrap, band, put, new, sq, A = w.a, w.wrap, w.band, w.put, w.new, w.sq, w.A
    _set(w.light, w.rnd, w.a); rnd = w.rnd
    col = hexc(args[0]) if args and isinstance(args[0], str) and args[0].startswith('#') else None
    c2 = lambda i, d: hexc(args[i]) if len(args) > i else hexc(d)
    if kind == 'crew_vest':                             # hi-vis mesh vest: open front with a zip, two silver reflective bands round the body and two up over the shoulders, a radio pocket
        G, gd = new()
        for s in (-1, 1): P = band(0.06 if s > 0 else -1.3, 1.3 if s > 0 else -0.06, -0.02, 0.9); gd.polygon(P, fill=col)
        r = random.Random(11)
        for i in range(160): u, v = r.uniform(-1.25, 1.25), r.uniform(0.0, 0.88); x, y = wrap(u, v); gd.point((x, y), fill=shade(col, 0.85))   # mesh weave
        put(G, dist=0.05, k=0.5, roll=0.3)
        G, gd = new()
        for v in (0.5, 0.7): gd.polygon(band(-1.3, -0.08, v, v + 0.07), fill=SILVER); gd.polygon(band(0.08, 1.3, v, v + 0.07), fill=SILVER)
        for s in (-1, 1): gd.polygon([wrap(s * 0.32, -0.02), wrap(s * 0.46, -0.02), wrap(s * 0.42, 0.5), wrap(s * 0.3, 0.5)], fill=SILVER)
        for v in (0.535, 0.735): gd.line(band(-1.3, 1.3, v, v)[:25], fill=SILVER_D, width=A(0.006))
        put(G, dist=0.02, k=0.35, roll=0.15)
        G, gd = new(); Pk = band(-0.85, -0.5, 0.22, 0.44, 5); gd.polygon(Pk, fill=shade(col, 0.88)); gd.line(band(-0.85, -0.5, 0.26, 0.26)[:6], fill=shade(col, 0.7), width=A(0.01))
        x, y = wrap(0, 0.1); gd.line([wrap(0, 0.02), wrap(0, 0.88)], fill=(60, 60, 64, 255), width=A(0.018)); gd.rectangle((x - a * 0.025, y, x + a * 0.025, y + a * 0.08), fill=(200, 200, 206, 255))
        put(G, edge=Pk + [Pk[0]], dist=0.02, k=0.4, roll=0.15); return True
    if kind == 'coverall':                              # a one-piece work coverall: zip placket, chest pocket with pens, a sun-faded name patch, white paint spatters
        spat = args[1] if len(args) > 1 else True
        G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col); put(G, shadow=False, roll=0.25)
        G, gd = new(); gd.line([wrap(0.05, -0.02), wrap(0.05, 0.98)], fill=shade(col, 0.65), width=A(0.02))
        Pk = band(0.35, 0.78, 0.18, 0.42, 5); gd.polygon(Pk, fill=shade(col, 0.9)); gd.line(band(0.35, 0.78, 0.22, 0.22)[:6], fill=shade(col, 0.7), width=A(0.01))
        for k, pc in enumerate(((40, 60, 160, 255), (200, 40, 40, 255))): x, y = wrap(0.48 + k * 0.12, 0.16); gd.line((x, y, x, y - a * 0.12), fill=pc, width=A(0.022))
        x, y = wrap(-0.55, 0.28); gd.rounded_rectangle((x - a * 0.16, y - a * 0.06, x + a * 0.16, y + a * 0.06), radius=a * 0.03, fill=(236, 226, 200, 255)); gd.line((x - a * 0.1, y, x + a * 0.1, y), fill=(120, 60, 30, 255), width=A(0.014))
        put(G, edge=Pk + [Pk[0]], dist=0.03, k=0.4, roll=0.2)
        if spat:
            G, gd = new(); r = random.Random(5)
            for i in range(22): u, v = r.uniform(-1.1, 1.1), r.uniform(0.45, 0.98); x, y = wrap(u, v); s_ = a * r.uniform(0.015, 0.05) * sq(u); gd.ellipse((x - s_, y - s_ * 0.8, x + s_, y + s_ * 0.8), fill=(250, 250, 246, 255))
            put(G, shadow=False, roll=0.1)
        return True
    if kind == 'work_tee':                              # a crew T-shirt with a stencilled road-sign print and red braces over it
        acc = c2(1, '#c8302a'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.02, 1.0), fill=col); x, y = wrap(-0.1, 0.42)
        gd.polygon([(x, y - a * 0.2), (x + a * 0.2, y), (x, y + a * 0.2), (x - a * 0.2, y)], outline=shade(col, 0.55), width=A(0.02)); gd.line((x - a * 0.08, y, x + a * 0.08, y), fill=shade(col, 0.55), width=A(0.03))
        put(G, shadow=False, roll=0.25)
        G, gd = new()
        for s in (-1, 1): gd.polygon([wrap(s * 0.45, -0.02), wrap(s * 0.6, -0.02), wrap(s * 0.52, 1.0), wrap(s * 0.38, 1.0)], fill=acc); x, y = wrap(s * 0.47, 0.12); gd.rectangle((x - a * 0.05, y - a * 0.03, x + a * 0.05, y + a * 0.03), fill=(210, 210, 214, 255))
        put(G, dist=0.03, k=0.45, roll=0.2); return True
    if kind == 'flannel':                               # a buffalo-check flannel shirt, open over a white tee, sleeves' worth of checks wrapping the bean
        acc = c2(1, '#1c1c22'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col)
        for u0 in np.arange(-1.3, 1.3, 0.3): gd.polygon(band(u0, u0 + 0.15, -0.04, 1.0, 4), fill=shade(col, 0.6))
        for v0 in np.arange(0.0, 1.0, 0.16): gd.polygon(band(-1.3, 1.3, v0, v0 + 0.08), fill=(*acc[:3], 150))
        T = band(-0.22, 0.22, -0.04, 1.0, 5); gd.polygon(T, fill=(244, 242, 236, 255)); put(G, shadow=False, roll=0.25)
        G, gd = new()
        for s in (-1, 1): C = [wrap(s * 0.22, -0.06), wrap(s * 0.55, -0.1), wrap(s * 0.4, 0.2), wrap(s * 0.24, 0.3)]; gd.polygon(C, fill=shade(col, 0.9))
        put(G, dist=0.04, k=0.45, roll=0.25); return True
    if kind == 'gov_suit':                              # a grey government suit: notched lapels, a striped tie, a flag pin, a pocket square
        tie = c2(1, '#2a3a7a'); G, gd = new()
        for s in (-1, 1): P = band(0.12 if s > 0 else -1.3, 1.3 if s > 0 else -0.12, -0.02, 1.0); gd.polygon(P, fill=col)
        V = [wrap(-0.14, -0.02), wrap(0, 0.55), wrap(0.14, -0.02)]; gd.polygon(V, fill=(246, 246, 248, 255)); put(G, dist=0.04, k=0.5, roll=0.3)
        G, gd = new(); x, y = wrap(0, 0.02); Tp = [(x - a * 0.06, y), (x + a * 0.06, y), (x + a * 0.08, y + a * 0.5), (x, y + a * 0.6), (x - a * 0.08, y + a * 0.5)]; gd.polygon(Tp, fill=tie)
        for k in range(5): yy = y + a * (0.08 + k * 0.1); gd.line((x - a * 0.07, yy + a * 0.03, x + a * 0.07, yy - a * 0.03), fill=(230, 190, 70, 255), width=A(0.014))
        for s in (-1, 1): L = [wrap(s * 0.14, -0.04), wrap(s * 0.5, 0.0), wrap(s * 0.36, 0.18), wrap(s * 0.42, 0.24), wrap(s * 0.16, 0.5)]; gd.polygon(L, fill=shade(col, 0.82))
        x, y = wrap(0.62, 0.3); gd.polygon([(x - a * 0.1, y), (x - a * 0.02, y - a * 0.08), (x + a * 0.02, y - a * 0.02), (x + a * 0.1, y - a * 0.09), (x + a * 0.1, y)], fill=(220, 60, 70, 255))
        x, y = wrap(-0.42, 0.12); gd.rectangle((x - a * 0.05, y - a * 0.035, x + a * 0.05, y + a * 0.035), fill=(40, 80, 180, 255)); gd.rectangle((x - a * 0.05, y, x + a * 0.05, y + a * 0.012), fill=(240, 240, 240, 255))
        x, y = wrap(0.1, 0.8); gd.ellipse((x - a * 0.03, y - a * 0.03, x + a * 0.03, y + a * 0.03), fill=shade(col, 0.6))
        put(G, edge=Tp + [Tp[0]], dist=0.03, k=0.45, roll=0.2); return True
    return _orig_garment(w, kind, args)

def hat(c, img, rnd):
    a, b, hx, hy, f, lt = c.a, c.b, c.hx, c.hy, c.facing, c.light
    col = c.hat_color; iw = c.ink_w; t = c.hat
    _set(lt, rnd, a)
    W = lambda G, **k: wear(img, G, lt, a, rnd, ink_w=iw, **k)
    if t == 'boonie':                                   # a soft wide-brim boonie hat: stitched rings round the brim, a band of loops, a chin cord
        y0 = hy - b * 0.55
        G, gd = _new(img); Br = smooth([(hx - a * 1.45, y0 + b * 0.12), (hx, y0 - b * 0.02), (hx + a * 1.45, y0 + b * 0.12), (hx + a * 1.3, y0 + b * 0.32), (hx, y0 + b * 0.26), (hx - a * 1.3, y0 + b * 0.32)], closed=True, n=6)
        gd.polygon(Br, fill=shade(col, 0.92))
        for k in (0.35, 0.65): gd.line(smooth([(hx - a * (1.45 - 0.15 * k * 2), y0 + b * (0.12 + 0.1 * k)), (hx, y0 + b * (0.02 + 0.12 * k)), (hx + a * (1.45 - 0.15 * k * 2), y0 + b * (0.12 + 0.1 * k))], n=8), fill=shade(col, 0.7), width=max(1, int(a * 0.012)))
        W(G, edge=Br + [Br[0]], roll=0.3, lip=0.4, dist=0.1, k=0.5)
        G, gd = _new(img); Cr = smooth([(hx - a * 0.95, y0 + b * 0.08), (hx - a * 0.9, y0 - b * 0.42), (hx, y0 - b * 0.58), (hx + a * 0.9, y0 - b * 0.42), (hx + a * 0.95, y0 + b * 0.08)], closed=True, n=6)
        gd.polygon(Cr, fill=col); gd.polygon([(hx - a * 0.95, y0 - b * 0.08), (hx + a * 0.95, y0 - b * 0.08), (hx + a * 0.95, y0 + b * 0.06), (hx - a * 0.95, y0 + b * 0.06)], fill=shade(col, 0.75))
        for k in range(6): x = hx - a * 0.75 + k * a * 0.3; gd.rectangle((x - a * 0.04, y0 - b * 0.09, x + a * 0.04, y0 + b * 0.07), fill=shade(col, 0.6))
        W(G, edge=Cr + [Cr[0]], roll=0.3, lip=0.4, dist=0.06, k=0.45)
        return
    if t == 'hardhat_shade':                            # a white hard hat with a raised ridge, a wide rim and a crew sticker
        y0 = hy - b * 0.5
        G, gd = _new(img); D = smooth([(hx - a * 1.12, y0 + b * 0.06), (hx - a * 1.0, y0 - b * 0.5), (hx, y0 - b * 0.72), (hx + a * 1.0, y0 - b * 0.5), (hx + a * 1.12, y0 + b * 0.06)], closed=True, n=6)
        gd.polygon(D, fill=col); gd.line(smooth([(hx - a * 0.1, y0 + b * 0.02), (hx - a * 0.12, y0 - b * 0.6)], n=4), fill=shade(col, 0.82), width=max(2, int(a * 0.05)))
        x, y = hx + f * a * 0.45, y0 - b * 0.28; gd.ellipse((x - a * 0.13, y - a * 0.1, x + a * 0.13, y + a * 0.1), fill=(232, 110, 30, 255)); gd.line((x - a * 0.07, y, x + a * 0.07, y), fill=(250, 250, 250, 255), width=max(2, int(a * 0.025)))
        gd.polygon([(hx - a * 1.25, y0 + b * 0.02), (hx + a * 1.25, y0 + b * 0.02), (hx + a * 1.18, y0 + b * 0.14), (hx - a * 1.18, y0 + b * 0.14)], fill=shade(col, 0.9))
        W(G, edge=D + [D[0]], roll=0.35, lip=0.5, dist=0.08, k=0.5); return
    if t == 'trucker':                                  # a mesh-back trucker cap: foam front panel with a stitched patch, mesh sides, a curved brim
        y0 = hy - b * 0.55
        G, gd = _new(img); C = smooth([(hx - a * 1.06, y0 + b * 0.04), (hx - a * 1.0, y0 - b * 0.48), (hx, y0 - b * 0.66), (hx + a * 1.0, y0 - b * 0.48), (hx + a * 1.06, y0 + b * 0.04)], closed=True, n=6)
        gd.polygon(C, fill=(214, 210, 200, 255))
        for k in range(28): x = hx - a * 1.0 + (k % 14) * a * 0.15; y = y0 - b * (0.05 + 0.18 * (k // 14)); gd.rectangle((x, y - b * 0.05, x + a * 0.07, y), fill=(200, 196, 186, 255))
        F = smooth([(hx + f * a * 0.1 - a * 0.85, y0 + b * 0.04), (hx + f * a * 0.1 - a * 0.78, y0 - b * 0.5), (hx + f * a * 0.1, y0 - b * 0.66), (hx + f * a * 0.1 + a * 0.78, y0 - b * 0.5), (hx + f * a * 0.1 + a * 0.85, y0 + b * 0.04)], closed=True, n=5)
        gd.polygon(F, fill=col); x, y = hx + f * a * 0.1, y0 - b * 0.25; gd.rounded_rectangle((x - a * 0.28, y - a * 0.13, x + a * 0.28, y + a * 0.13), radius=a * 0.05, fill=(250, 212, 60, 255), outline=(40, 30, 20, 255), width=max(2, int(a * 0.02)))
        gd.polygon([(x - a * 0.16, y + a * 0.06), (x - a * 0.04, y - a * 0.07), (x + a * 0.06, y + a * 0.02), (x + a * 0.16, y - a * 0.06)], outline=(40, 30, 20, 255))
        gd.ellipse((hx - a * 0.08, y0 - b * 0.72, hx + a * 0.08, y0 - b * 0.6), fill=col)
        W(G, edge=C + [C[0]], roll=0.3, lip=0.4, dist=0.06, k=0.45)
        G, gd = _new(img); bx = hx + f * a * 0.45; P = smooth([(bx - a * 0.75, y0 + b * 0.04), (bx + a * 0.75, y0 + b * 0.04), (bx + a * 0.65, y0 + b * 0.3), (bx - a * 0.65, y0 + b * 0.3)], closed=True, n=6)
        gd.polygon(P, fill=shade(col, 0.85)); gd.line(smooth([(bx - a * 0.6, y0 + b * 0.16), (bx, y0 + b * 0.2), (bx + a * 0.6, y0 + b * 0.16)], n=6), fill=shade(col, 0.65), width=max(1, int(a * 0.012)))
        W(G, edge=P + [P[0]], roll=0.3, lip=0.6, dist=0.1, k=0.55); return
    return _orig_hat(c, img, rnd)

MINE_HEAD = ('neck_gaiter', 'safety_up')
def head_extras(c, img, rnd):
    a, b, hx, hy, f, lt = c.a, c.b, c.hx, c.hy, c.facing, c.light
    _set(lt, rnd, a)
    W = lambda G, **k: wear(img, G, lt, a, rnd, ink_w=c.ink_w, **k)
    rest = []
    for ex in c.head_extras:
        name, args = (ex, ()) if isinstance(ex, str) else (ex[0], ex[1:])
        col = hexc(args[0]) if args else None
        if name not in MINE_HEAD: rest.append(ex); continue
        if name == 'neck_gaiter':                       # a desert neck gaiter scrunched round the neck, a zigzag print
            cc = col or hexc('#3a8aa0'); G, gd = _new(img); y = hy + b * 1.0
            P = smooth([(hx - a * 0.75, y - b * 0.12), (hx, y - b * 0.02), (hx + a * 0.75, y - b * 0.12), (hx + a * 0.7, y + b * 0.22), (hx, y + b * 0.32), (hx - a * 0.7, y + b * 0.22)], closed=True, n=6)
            gd.polygon(P, fill=cc)
            for k in range(8): x = hx - a * 0.6 + k * a * 0.17; gd.line((x, y + b * 0.05, x + a * 0.08, y + b * 0.15, x + a * 0.17, y + b * 0.05), fill=shade(cc, 1.35), width=max(2, int(a * 0.02)))
            for k in range(3): gd.line(smooth([(hx - a * 0.6, y + b * (0.0 + 0.09 * k)), (hx, y + b * (0.1 + 0.09 * k)), (hx + a * 0.6, y + b * (0.0 + 0.09 * k))], n=6), fill=shade(cc, 0.7), width=max(1, int(a * 0.012)))
            W(G, edge=P + [P[0]], roll=0.4, lip=0.4, dist=0.04, k=0.45); continue
        if name == 'safety_up':                         # clear safety glasses pushed up on the forehead, orange arms
            G, gd = _new(img); y = hy - b * 0.6
            gd.rounded_rectangle((hx - a * 0.72, y - b * 0.14, hx + a * 0.72, y + b * 0.14), radius=a * 0.1, fill=(200, 230, 250, 120), outline=(232, 120, 40, 255), width=max(2, int(a * 0.03)))
            gd.line((hx - a * 0.55, y - b * 0.05, hx - a * 0.3, y - b * 0.08), fill=(255, 255, 255, 200), width=max(2, int(a * 0.025)))
            W(G, roll=0.2, lip=0.5, dist=0.03, k=0.4); continue
    keep = c.head_extras; c.head_extras = rest
    try: _orig_head_extras(c, img, rnd)
    finally: c.head_extras = keep

def prop(c, layer, kind, hand, side, rnd):
    a, lt = c.a, c.light; x, y = hand; iw = c.ink_w * 0.7
    _set(lt, rnd, a)
    G, gd = _new(layer)
    O = lambda P: gd.line(P + [P[0]], fill=INK, width=max(2, int(iw)))
    if kind == 'liner_roller':                          # a line-painting roller on a long pole, dripping white
        top = (x - side * a * 0.15, y - a * 0.55); bot = (x + side * a * 0.55, y + a * 1.55)
        gd.line((top, bot), fill=INK, width=max(4, int(a * 0.075))); gd.line((top, bot), fill=(214, 170, 90, 255), width=max(3, int(a * 0.05)))
        gd.line(((bot[0] - a * 0.05, bot[1]), (bot[0] + side * a * 0.2, bot[1] + a * 0.05)), fill=(120, 124, 132, 255), width=max(2, int(a * 0.03)))
        R = (bot[0] + side * a * 0.2 - a * 0.26, bot[1] + a * 0.02, bot[0] + side * a * 0.2 + a * 0.26, bot[1] + a * 0.16); gd.rounded_rectangle(R, radius=a * 0.06, fill=(250, 250, 248, 255), outline=INK, width=max(2, int(iw)))
        for k in range(3): xx = R[0] + a * (0.1 + 0.16 * k); gd.line((xx, R[3], xx, R[3] + a * (0.05 + 0.04 * k)), fill=(250, 250, 248, 255), width=max(2, int(a * 0.025)))
    elif kind == 'paint_can':                           # a pail of white road paint with a wire handle, drips down the side
        P = [(x - a * 0.22, y - a * 0.02), (x + a * 0.22, y - a * 0.02), (x + a * 0.19, y + a * 0.38), (x - a * 0.19, y + a * 0.38)]; gd.polygon(P, fill=(196, 200, 206, 255))
        gd.rectangle((x - a * 0.2, y + a * 0.1, x + a * 0.2, y + a * 0.24), fill=(232, 120, 40, 255)); gd.text((x - a * 0.12, y + a * 0.12), 'ROAD', fill=(250, 250, 250, 255))
        gd.ellipse((x - a * 0.22, y - a * 0.07, x + a * 0.22, y + a * 0.03), fill=(250, 250, 246, 255), outline=INK, width=max(2, int(iw)))
        for k in range(3): xx = x - a * 0.15 + k * a * 0.14; gd.line((xx, y, xx, y + a * (0.08 + 0.05 * k)), fill=(250, 250, 246, 255), width=max(2, int(a * 0.03)))
        gd.arc((x - a * 0.2, y - a * 0.3, x + a * 0.2, y + a * 0.1), 180, 360, fill=(90, 90, 96, 255), width=max(2, int(a * 0.02))); O(P)
    elif kind == 'measure_wheel':                       # a surveyor's measuring wheel on a long handle with a counter
        top = (x, y - a * 0.1); bot = (x + side * a * 0.5, y + a * 1.15); gd.line((top, bot), fill=(232, 170, 40, 255), width=max(3, int(a * 0.045)))
        gd.rectangle((x - a * 0.08, y - a * 0.02, x + a * 0.08, y + a * 0.1), fill=(40, 40, 46, 255)); gd.rectangle((x - a * 0.05, y + a * 0.01, x + a * 0.05, y + a * 0.06), fill=(220, 240, 220, 255))
        r_ = a * 0.3; gd.ellipse((bot[0] - r_, bot[1] - r_, bot[0] + r_, bot[1] + r_), fill=(232, 170, 40, 255), outline=INK, width=max(2, int(iw)))
        gd.ellipse((bot[0] - r_ * 0.75, bot[1] - r_ * 0.75, bot[0] + r_ * 0.75, bot[1] + r_ * 0.75), outline=(40, 40, 46, 255), width=max(2, int(a * 0.03)))
        for k in range(6): t = k * math.pi / 3; gd.line((bot[0], bot[1], bot[0] + math.cos(t) * r_ * 0.7, bot[1] + math.sin(t) * r_ * 0.7), fill=(40, 40, 46, 255), width=max(1, int(a * 0.015)))
    elif kind == 'yradio':                              # a rugged yellow two-way radio with a rubber aerial and a green screen
        P = [(x - a * 0.12, y - a * 0.38), (x + a * 0.12, y - a * 0.38), (x + a * 0.12, y + a * 0.06), (x - a * 0.12, y + a * 0.06)]; gd.polygon(P, fill=(240, 196, 40, 255))
        gd.rectangle((x - a * 0.09, y - a * 0.33, x + a * 0.09, y - a * 0.2), fill=(150, 220, 150, 255)); gd.line((x - a * 0.06, y - a * 0.38, x - a * 0.07, y - a * 0.7), fill=(30, 30, 34, 255), width=max(3, int(a * 0.05)))
        for k in range(3): gd.ellipse((x - a * 0.09 + k * a * 0.07, y - a * 0.12, x - a * 0.05 + k * a * 0.07, y - a * 0.08), fill=(40, 40, 46, 255))
        O(P)
    elif kind == 'sign_plan':                           # a big unrolled plan: a red-bordered SLOW DOWN sign drawn on it
        P = [(x - a * 0.5, y - a * 0.62), (x + a * 0.5, y - a * 0.62), (x + a * 0.5, y + a * 0.08), (x - a * 0.5, y + a * 0.08)]; gd.polygon(P, fill=(246, 244, 236, 255))
        gd.rectangle((x - a * 0.38, y - a * 0.52, x + a * 0.38, y - a * 0.04), fill=(250, 250, 250, 255), outline=(210, 40, 40, 255), width=max(3, int(a * 0.05)))
        gd.text((x - a * 0.2, y - a * 0.4), 'SLOW', fill=(30, 30, 30, 255)); gd.text((x - a * 0.2, y - a * 0.24), 'DOWN', fill=(30, 30, 30, 255))
        for s in (-1, 1): gd.ellipse((x + s * a * 0.5 - a * 0.06, y - a * 0.66, x + s * a * 0.5 + a * 0.06, y + a * 0.12), fill=(226, 222, 210, 255), outline=INK, width=max(1, int(iw * 0.7)))
        O(P)
    elif kind == 'thermos':                             # a steel coffee thermos with a red cup lid, steam
        P = [(x - a * 0.11, y - a * 0.4), (x + a * 0.11, y - a * 0.4), (x + a * 0.11, y + a * 0.1), (x - a * 0.11, y + a * 0.1)]; gd.polygon(P, fill=(170, 178, 190, 255))
        gd.rectangle((x - a * 0.12, y - a * 0.52, x + a * 0.12, y - a * 0.4), fill=(200, 50, 40, 255)); gd.line((x - a * 0.06, y - a * 0.3, x - a * 0.06, y + a * 0.02), fill=(230, 236, 244, 255), width=max(2, int(a * 0.03)))
        for k in range(2): stroke(gd, [(x - a * 0.04 + k * a * 0.08, y - a * 0.56), (x - a * 0.1 + k * a * 0.08, y - a * 0.7), (x - a * 0.02 + k * a * 0.08, y - a * 0.84)], a * 0.02, rnd, color=(240, 240, 240, 180), taper=True)
        O(P)
    else:
        return _orig_prop(c, layer, kind, hand, side, rnd)
    wear(layer, G, lt, a, rnd, roll=0.3, lip=0.4, shadow=False, ink_w=c.ink_w * 0.8)

CW.garment, CW.hat, CW.head_extras, CW.prop = garment, hat, head_extras, prop
# ---------- story-local arm poses: 'scratch' (a hand scratching the top of the head, "why did he?")
# and 'phone' (a hand held up in front of the chest, palm toward the face, as if reading a phone) ----------
import crabey_character as CC
_orig_arm = CC.Crabey._arm
def _arm(self, d, side, pose, rnd):
    if pose not in ('scratch', 'phone'): return _orig_arm(self, d, side, pose, rnd)
    a, b = self.a, self.b
    sx, sy = self._shoulder(side)
    if pose == 'scratch':
        el = (sx + side * a * 0.95, sy - a * 0.35); hand = (self.hx + side * a * 0.35, self.hy - self.b * 0.92)
    else:
        el = (sx + side * a * 0.55, sy + a * 0.55); hand = (self.hx + self.facing * a * 0.35 + side * a * 0.3, sy + a * 0.22)
    stroke(d, [(sx, sy), el, hand], self.lw, rnd, taper=False, light=self.light)
    r = self.lw * 1.05
    prop = self.props.get('R' if side > 0 else 'L')
    if prop: self._prop(d, prop, hand, side, rnd)
    d = ImageDraw.Draw(self._layer)
    d.ellipse((hand[0] - r, hand[1] - r, hand[0] + r, hand[1] + r), fill=INK)
CC.Crabey._arm = _arm
