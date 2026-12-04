# The wardrobe of "The Floor That Sings" (an Edo-period castle), drawn for this story only.
# The skill's tools keep only the style's building blocks; every story draws its own clothing, hats and props here and
# plugs them into crabey_wardrobe at import time (the character tool looks these functions up when it draws).
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import crabey_wardrobe as CW
from crabey_wardrobe import _set, _new, _dome, INK, KIT, hexc, shade, smooth, stroke, wear

_orig_garment, _orig_hat, _orig_head_extras, _orig_prop = CW.garment, CW.hat, CW.head_extras, CW.prop

def garment(w, kind, args):
    a, wrap, band, put, new, sq, A = w.a, w.wrap, w.band, w.put, w.new, w.sq, w.A
    _set(w.light, w.rnd, w.a)
    lt = w.light; rnd = w.rnd
    col = hexc(args[0]) if args and isinstance(args[0], str) and args[0].startswith('#') else None
    # ---------------- "The Floor That Sings" (Edo castle, 1600s): built for that story ----------------
    def pattern(gd, kind, u0, u1, v0, v1, pc):         # textile patterns mapped round the bean
        lw = A(0.012)
        if kind == 'asanoha':                           # hemp-leaf stars
            for j, v in enumerate(np.arange(v0 + 0.06, v1, 0.16)):
                for u in np.arange(u0 + (0.16 if j % 2 else 0.0), u1, 0.32):
                    for k in range(6):
                        t = k * math.pi / 3; gd.line([wrap(u, v), wrap(u + 0.13 * math.cos(t), v + 0.08 * math.sin(t))], fill=pc, width=lw)
                    hexp = [wrap(u + 0.13 * math.cos(k * math.pi / 3), v + 0.08 * math.sin(k * math.pi / 3)) for k in range(7)]; gd.line(hexp, fill=pc, width=lw)
        elif kind == 'ichimatsu':                       # chequers
            for j, v in enumerate(np.arange(v0, v1, 0.12)):
                for i, u in enumerate(np.arange(u0, u1, 0.24)):
                    if (i + j) % 2: gd.polygon(band(u, min(u1, u + 0.24), v, min(v1, v + 0.12), 3), fill=pc)
        elif kind == 'kikko':                           # tortoise-shell hexagons
            for j, v in enumerate(np.arange(v0 + 0.05, v1, 0.13)):
                for u in np.arange(u0 + (0.14 if j % 2 else 0.0), u1, 0.28):
                    hexp = [wrap(u + 0.13 * math.cos(k * math.pi / 3 + math.pi / 6), v + 0.075 * math.sin(k * math.pi / 3 + math.pi / 6)) for k in range(7)]; gd.line(hexp, fill=pc, width=lw)
        elif kind == 'seigaiha':                        # overlapping wave scales
            for j, v in enumerate(np.arange(v0 + 0.08, v1 + 0.08, 0.09)):
                for u in np.arange(u0 + (0.12 if j % 2 else 0.0), u1 + 0.12, 0.24):
                    for rr in (0.12, 0.08, 0.04):
                        gd.line([wrap(u + rr * math.cos(t), v - rr * 0.6 * math.sin(t)) for t in np.linspace(0, math.pi, 9)], fill=pc, width=lw)
    if kind == 'kosode':                                # wrapped robe front: under-collar V, two crossing lapels, wide obi with a cord
        lap = hexc(args[1]) if len(args) > 1 else shade(col, 0.6); inner = hexc(args[2]) if len(args) > 2 else hexc('#f4efe2'); obi = hexc(args[3]) if len(args) > 3 else shade(col, 0.5)
        G, gd = new(); V = [wrap(-0.42, -0.03), wrap(0, 0.46), wrap(0.42, -0.03)]; gd.polygon(V, fill=inner); put(G, shadow=False, roll=0.2)
        for sgn, (u0, d0) in ((1, (0.62, -0.78)), (-1, (-0.62, 0.86))):
            G, gd = new(); P = [wrap(u0 + d0 * t, -0.03 + 0.6 * t) for t in np.linspace(0, 1, 14)] + [wrap(u0 - sgn * 0.2 + d0 * t, -0.03 + 0.6 * t) for t in np.linspace(1, 0, 14)]
            gd.polygon(P, fill=lap); put(G, edge=P + [P[0]], dist=0.03, k=0.5, roll=0.25)
        G, gd = new(); ob = band(-1.3, 1.3, 0.58, 0.76); gd.polygon(ob, fill=obi)
        for v in (0.6, 0.74): gd.line(band(-1.3, 1.3, v, v)[:25], fill=shade(obi, 1.3), width=A(0.01))
        put(G, dist=0.04, k=0.5, roll=0.3)
        cord = hexc(args[4]) if len(args) > 4 else hexc('#e3b23c'); G, gd = new(); gd.line(band(-1.3, 1.3, 0.67, 0.67)[:25], fill=cord, width=A(0.03))
        x, y = wrap(0.3, 0.67); gd.ellipse((x - a * 0.06, y - a * 0.05, x + a * 0.06, y + a * 0.05), fill=cord)
        for dx in (-1, 1): gd.line([(x, y), (x + dx * a * 0.07, y + a * 0.16)], fill=cord, width=A(0.022))
        put(G, dist=0.02, k=0.4, roll=0.2); return True
    if kind == 'happi':                                 # short workman's coat: patterned body, a wide collar band down both fronts with white marks, a hem stripe
        band_c = hexc(args[1]) if len(args) > 1 else shade(col, 0.45); pat = args[2] if len(args) > 2 else None; pc = hexc(args[3]) if len(args) > 3 else (255, 255, 255, 255)
        for (u0, u1) in ((-1.3, -0.05), (0.05, 1.3)):
            G, gd = new(); P = band(u0, u1, -0.02, 0.92); gd.polygon(P, fill=col)
            if pat: pattern(gd, pat, u0, u1, 0.0, 0.8, pc[:3] + (150,))
            gd.polygon(band(u0, u1, 0.82, 0.92), fill=band_c)
            put(G, edge=P + [P[0]], dist=0.04, k=0.5, roll=0.3)
        for (u0, u1) in ((-0.32, -0.05), (0.05, 0.32)):
            G, gd = new(); P = band(u0, u1, -0.04, 0.92, 6); gd.polygon(P, fill=band_c)
            for v in np.arange(0.1, 0.8, 0.16): x, y = wrap((u0 + u1) / 2, v); gd.line([(x - a * 0.04, y), (x + a * 0.04, y)], fill=(250, 248, 240, 255), width=A(0.02)); gd.line([(x, y - a * 0.04), (x, y + a * 0.05)], fill=(250, 248, 240, 255), width=A(0.02))
            put(G, edge=P + [P[0]], dist=0.03, k=0.5, roll=0.2)
        return True
    if kind == 'coat_pattern':                          # a guard's padded coat in a woven pattern over the bean
        pc = hexc(args[2]) if len(args) > 2 else shade(col, 0.6); G, gd = new(); P = band(-1.3, 1.3, -0.02, 0.9); gd.polygon(P, fill=col); pattern(gd, args[1], -1.3, 1.3, 0.0, 0.86, pc[:3] + (170,))
        put(G, dist=0.04, k=0.5, roll=0.3); return True
    if kind == 'kamishimo':                             # the lord's ceremonial vest: stiff winged shoulders, crests on the chest, pleated hakama below
        crest = hexc(args[1]) if len(args) > 1 else hexc('#f4efe2'); x0, y0 = wrap(-1.3, 0.02); x1, y1_ = wrap(1.3, 0.02)
        for sgn, (xs, ys) in ((-1, (x0, y0)), (1, (x1, y1_))):
            G, gd = new(); P = [wrap(sgn * 0.3, -0.03), (xs + sgn * a * 0.55, ys - a * 0.12), (xs + sgn * a * 0.6, ys + a * 0.06), (xs + sgn * a * 0.1, ys + a * 0.16), wrap(sgn * 0.85, 0.42), wrap(sgn * 0.22, 0.6)]
            gd.polygon(P, fill=col); gd.line([P[1], P[2]], fill=shade(col, 1.4), width=A(0.03))
            for t in (0.3, 0.6): gd.line([wrap(sgn * (0.3 + 0.5 * t), 0.02 + 0.3 * t), (xs + sgn * a * 0.5 * (1 - t * 0.3), ys + a * 0.05)], fill=shade(col, 0.78), width=A(0.012))
            put(G, edge=P + [P[0]], clip=False, layer='over', dist=0.05, k=0.5, roll=0.25, lip=0.5)
            G, gd = new(); x, y = wrap(sgn * 0.55, 0.24); r = a * 0.13; gd.ellipse((x - r, y - r, x + r, y + r), fill=crest)
            gd.arc((x - r * 0.6, y - r * 0.5, x + r * 0.4, y + r * 0.5), 200, 340, fill=col, width=A(0.022)); gd.ellipse((x + r * 0.2, y - r * 0.45, x + r * 0.42, y - r * 0.2), fill=col)   # a little nightingale
            gd.line([(x - r * 0.55, y + r * 0.05), (x - r * 0.85, y + r * 0.35)], fill=col, width=A(0.02)); put(G, clip=False, layer='over', shadow=False, roll=0.1)
        return True
    if kind == 'hakama':                                # wide pleated trousers from the waist to the ankles
        G, gd = new(); yb = w.fy - a * 0.22; top = [wrap(-1.3, 0.62), wrap(1.3, 0.62)]
        if getattr(w.ch, '_kneel', False): off = w.ch.fy - w.fy; hy_ = w.ch.bbot - w.ch.Hh * 0.08 - off; yb = hy_ + (w.fy - hy_) * 0.3 + a * 0.12   # kneeling: the hakama ends at the knees
        P = [top[0]] + [wrap(u, 0.6) for u in np.linspace(-1.2, 1.2, 10)] + [top[1], (w.cx0 + w.wb * 1.22, yb), (w.cx0 - w.wb * 1.22, yb)]
        gd.polygon(P, fill=col); gd.line([wrap(0, 0.7), (w.cx0, yb)], fill=shade(col, 0.55), width=A(0.035))
        for t in (-0.75, -0.45, -0.18, 0.18, 0.45, 0.75): gd.line([wrap(t, 0.68), (w.cx0 + w.wb * 1.18 * t, yb - a * 0.02)], fill=shade(col, 0.72), width=A(0.02))
        put(G, edge=P + [P[0]], layer='over', clip=False, roll=0.3, k=0.4); return True
    if kind == 'lamellar':                              # lacquered plate rows laced with bright cord, crossed stitches at the hem, square shoulder guards
        lace = hexc(args[1]) if len(args) > 1 else hexc('#e8a83a')
        G, gd = new(); full = band(-1.25, 1.25, 0.0, 0.88)
        for i, v in enumerate(np.arange(0.0, 0.88, 0.11)):
            gd.polygon(band(-1.25, 1.25, v, v + 0.1), fill=shade(col, 1.12 if i % 2 else 0.95)); gd.line(band(-1.25, 1.25, v + 0.1, v + 0.1)[:25], fill=shade(col, 0.55), width=A(0.012))
            for u in np.arange(-1.2, 1.25, 0.16): gd.line([wrap(u, v + 0.01), wrap(u, v + 0.095)], fill=lace, width=A(0.022))
        for u in np.arange(-1.1, 1.2, 0.22): gd.line([wrap(u - 0.06, 0.8), wrap(u + 0.06, 0.88)], fill=(214, 58, 46, 255), width=A(0.02)); gd.line([wrap(u + 0.06, 0.8), wrap(u - 0.06, 0.88)], fill=(214, 58, 46, 255), width=A(0.02))
        put(G, edge=full + [full[0]], dist=0.05, k=0.5, roll=0.4, lip=0.6)
        for sgn in (-1, 1):
            xs, ys = wrap(sgn * 1.3, 0.04); G, gd = new(); P = [(xs, ys - a * 0.04), (xs + sgn * a * 0.32, ys + a * 0.02), (xs + sgn * a * 0.36, ys + a * 0.5), (xs + sgn * a * 0.02, ys + a * 0.46)]
            gd.polygon(P, fill=shade(col, 1.05))
            for k in range(1, 5): y = ys + a * 0.1 * k; gd.line([(xs, y - a * 0.01 * k), (xs + sgn * a * 0.35, y + a * 0.01)], fill=lace, width=A(0.02))
            put(G, edge=P + [P[0]], clip=False, layer='over', dist=0.04, k=0.45, roll=0.3, lip=0.5)
        return True
    if kind == 'tasuki':                                # cords crossed over the chest, tied back to keep sleeves up
        G, gd = new()
        for sgn in (-1, 1): gd.line([wrap(sgn * 1.25, 0.0), wrap(0, 0.32), wrap(-sgn * 1.25, 0.66)], fill=col, width=A(0.045))
        put(G, dist=0.02, k=0.45, roll=0.2); return True
    if kind == 'mon':                                   # a family crest disc: args = (bg, fg, u, v, motif)
        fg = hexc(args[1]) if len(args) > 1 else hexc('#2a2a30'); u, v = (args[2], args[3]) if len(args) > 3 else (0.5, 0.2); motif = args[4] if len(args) > 4 else 'plum'
        G, gd = new(); x, y = wrap(u, v); r = a * 0.12 * sq(u); gd.ellipse((x - r, y - r, x + r, y + r), fill=col)
        if motif == 'plum':
            for k in range(5): t = k * 2 * math.pi / 5 - math.pi / 2; cx_, cy_ = x + r * 0.45 * math.cos(t), y + r * 0.45 * math.sin(t); gd.ellipse((cx_ - r * 0.32, cy_ - r * 0.32, cx_ + r * 0.32, cy_ + r * 0.32), fill=fg)
            gd.ellipse((x - r * 0.15, y - r * 0.15, x + r * 0.15, y + r * 0.15), fill=col)
        elif motif == 'wheel':
            gd.ellipse((x - r * 0.75, y - r * 0.75, x + r * 0.75, y + r * 0.75), outline=fg, width=A(0.02))
            for k in range(8): t = k * math.pi / 4; gd.line([(x, y), (x + r * 0.75 * math.cos(t), y + r * 0.75 * math.sin(t))], fill=fg, width=A(0.016))
        else:
            gd.polygon([(x, y - r * 0.7), (x + r * 0.6, y + r * 0.4), (x - r * 0.6, y + r * 0.4)], outline=fg, width=A(0.02))
        put(G, shadow=False, roll=0.1); return True
    if kind == 'wraps':                                 # dark cloth wraps: crossed lapels, a cord belt, wrapped bands on the chest
        cord = hexc(args[1]) if len(args) > 1 else hexc('#7a1e28'); G, gd = new()
        for sgn in (1, -1): gd.line([wrap(sgn * 0.6, -0.02), wrap(-sgn * 0.3, 0.55)], fill=shade(col, 1.4), width=A(0.03))
        for v in (0.2, 0.33): gd.line(band(-1.3, 1.3, v, v)[:25], fill=shade(col, 0.7), width=A(0.015))
        gd.polygon(band(-1.3, 1.3, 0.6, 0.68), fill=cord); x, y = wrap(-0.35, 0.64); gd.ellipse((x - a * 0.05, y - a * 0.05, x + a * 0.05, y + a * 0.05), fill=cord)
        gd.line([(x, y), (x - a * 0.05, y + a * 0.2)], fill=cord, width=A(0.025)); gd.line([(x, y), (x + a * 0.04, y + a * 0.22)], fill=cord, width=A(0.025))
        put(G, dist=0.03, k=0.45, roll=0.2); return True
    if kind == 'tshirt':                                # modern visitor: a printed tee with a little graphic
        G, gd = new(); x, y = wrap(0.15, 0.35); c2 = hexc(args[1]) if len(args) > 1 else (250, 248, 240, 255)
        gd.ellipse((x - a * 0.16, y - a * 0.16, x + a * 0.16, y + a * 0.16), fill=c2); gd.polygon([(x - a * 0.1, y + a * 0.06), (x, y - a * 0.1), (x + a * 0.1, y + a * 0.06)], fill=col or (60, 120, 200, 255))
        put(G, shadow=False, roll=0.1); return True
    return _orig_garment(w, kind, args)

def hat(c, img, rnd):
    a, b, hx, hy, f, lt = c.a, c.b, c.hx, c.hy, c.facing, c.light
    col = c.hat_color; iw = c.ink_w; t = c.hat
    _set(lt, rnd, a)
    W = lambda G, **k: wear(img, G, lt, a, rnd, ink_w=iw, **k)
    def closed(P): return P + [P[0]]
    if t == 'eboshi':                                   # the lord's tall black lacquered court cap, creased, with chin cords
        G, gd = _new(img); P = smooth([(hx - a * 0.5, hy - b * 0.72), (hx - a * 0.48, hy - b * 1.4), (hx - a * 0.36, hy - b * 2.0), (hx - a * 0.05, hy - b * 2.16), (hx + a * 0.3, hy - b * 2.02),
                                       (hx + a * 0.42, hy - b * 1.5), (hx + a * 0.55, hy - b * 0.72)], closed=True, n=6)
        gd.polygon(P, fill=col); gd.line([(hx - a * 0.18, hy - b * 0.8), (hx - a * 0.1, hy - b * 1.9)], fill=shade(col, 2.2), width=max(2, int(a * 0.03)))
        gd.line([(hx + a * 0.05, hy - b * 1.15), (hx + a * 0.32, hy - b * 1.35)], fill=shade(col, 0.5), width=max(2, int(a * 0.025)))
        W(G, edge=closed(P), roll=0.3, lip=0.7, dist=0.05, k=0.45)
        G, gd = _new(img)
        for s_ in (-1, 1): gd.line([(hx + s_ * a * 0.5, hy - b * 0.75), (hx + s_ * a * 0.78, hy + b * 0.1), (hx + s_ * a * 0.4, hy + b * 0.95)], fill=(232, 226, 214, 255), width=max(2, int(a * 0.025)))
        W(G, shade_=False, shadow=False); return
    if t in ('jingasa', 'kasa'):                        # jingasa: shallow lacquered war hat with a silver crescent; kasa: tall straw cone
        G, gd = _new(img); ap = hy - b * (1.12 if t == 'jingasa' else 1.45); br = a * (1.62 if t == 'jingasa' else 1.72); y0 = hy - b * 0.62
        P = smooth([(hx - br, y0), (hx - a * 0.5, ap + b * 0.1), (hx, ap), (hx + a * 0.5, ap + b * 0.1), (hx + br, y0), (hx + br * 0.7, y0 + b * 0.1), (hx, y0 + b * 0.14), (hx - br * 0.7, y0 + b * 0.1)], closed=True, n=6)
        gd.polygon(P, fill=col)
        if t == 'kasa':
            for u in np.linspace(-0.95, 0.95, 21): gd.line([(hx, ap + b * 0.02), (hx + br * u, y0 + b * 0.08 * (1 - u * u))], fill=shade(col, 0.72), width=max(1, int(a * 0.012)))
            for k in (0.35, 0.65): gd.line([(hx + br * k * u, ap + (y0 - ap) * k + b * 0.06 * k * (1 - u * u)) for u in np.linspace(-1, 1, 15)], fill=shade(col, 0.8), width=max(1, int(a * 0.012)))
        else:
            gd.line([(hx + br * u, y0 + b * 0.12 * (1 - u * u)) for u in np.linspace(-1, 1, 21)], fill=(214, 176, 74, 255), width=max(2, int(a * 0.035)))
            cx_, cy_ = hx, (ap + y0) / 2 + b * 0.02; r = a * 0.2
            gd.ellipse((cx_ - r, cy_ - r, cx_ + r, cy_ + r), fill=(222, 226, 234, 255)); gd.ellipse((cx_ - r * 0.55, cy_ - r * 1.05, cx_ + r * 1.15, cy_ + r * 0.75), fill=col)
            gd.line([(hx - a * 0.5, ap + b * 0.12), (hx - a * 0.2, ap + b * 0.04)], fill=shade(col, 2.4), width=max(2, int(a * 0.03)))
        W(G, edge=closed(P), roll=0.3, lip=0.55, dist=0.14, blur=0.05, k=0.55)
        G, gd = _new(img)
        for s_ in (-1, 1): gd.line([(hx + s_ * a * 0.8, y0 + b * 0.1), (hx + s_ * a * 0.55, hy + b * 0.9)], fill=(96, 70, 48, 255), width=max(2, int(a * 0.022)))
        W(G, shade_=False, shadow=False); return
    return _orig_hat(c, img, rnd)

MINE_HEAD = ('chonmage', 'nejiri', 'shinobi_hood')
def head_extras(c, img, rnd):
    a, b, hx, hy, f, lt = c.a, c.b, c.hx, c.hy, c.facing, c.light
    _set(lt, rnd, a)
    W = lambda G, **k: wear(img, G, lt, a, rnd, ink_w=c.ink_w, **k)
    rest = []
    for ex in c.head_extras:
        name, args = (ex, ()) if isinstance(ex, str) else (ex[0], ex[1:])
        col = hexc(args[0]) if args else None
        if name not in MINE_HEAD: rest.append(ex); continue
        if True:
            if name == 'chonmage':                          # Edo topknot: hair at the sides and back, shaved crown, a small oiled club folded forward on top
                hc = col or hexc('#1e1a22'); G, gd = _new(img)
                for s_ in (-1, 1):
                    P = smooth([(hx + s_ * a * 0.62, hy - b * 0.62), (hx + s_ * a * 0.98, hy - b * 0.35), (hx + s_ * a * 1.04, hy + b * 0.12), (hx + s_ * a * 0.86, hy + b * 0.12), (hx + s_ * a * 0.8, hy - b * 0.3)], closed=True, n=5)
                    gd.polygon(P, fill=hc)
                W(G, roll=0.3, lip=0.4, dist=0.03, k=0.35, clip=c._hm)
                G, gd = _new(img); x, y = hx + c.facing * a * 0.08, hy - b * 0.98
                P = smooth([(x - a * 0.1, y + b * 0.06), (x - a * 0.12, y - b * 0.12), (x + a * 0.04, y - b * 0.26), (x + a * 0.32, y - b * 0.2), (x + a * 0.3, y - b * 0.1), (x + a * 0.06, y - b * 0.12), (x + a * 0.08, y + b * 0.06)], closed=True, n=5)
                gd.polygon(P, fill=hc); gd.line([(x - a * 0.11, y - b * 0.04), (x + a * 0.07, y - b * 0.04)], fill=(236, 232, 222, 255), width=max(2, int(a * 0.03)))
                gd.line([(x + a * 0.02, y - b * 0.2), (x + a * 0.26, y - b * 0.16)], fill=shade(hc, 2.6), width=max(1, int(a * 0.015)))
                W(G, edge=P + [P[0]], roll=0.3, lip=0.5, dist=0.04, k=0.4); continue
            if name == 'nejiri':                            # a twisted headband knotted at the front
                c1 = col or hexc('#f4efe2'); c2 = hexc(args[1]) if len(args) > 1 else hexc('#2c4a8a'); G, gd = _new(img); y = hy - b * 0.5
                top = [(hx + a * 1.02 * math.cos(t), y - b * 0.08 + b * 0.18 * math.sin(t)) for t in np.linspace(math.pi, 2 * math.pi, 24)]
                bot = [(hx + a * 1.04 * math.cos(t), y + b * 0.06 + b * 0.18 * math.sin(t)) for t in np.linspace(2 * math.pi, math.pi, 24)]
                gd.polygon(top + bot, fill=c1)
                for k in range(12): u = -0.95 + k * 0.17; gd.line([(hx + a * u, y - b * 0.12 + b * 0.18 * (-(1 - u * u) ** 0.5)), (hx + a * (u + 0.1), y + b * 0.08 + b * 0.18 * (-(1 - (u + 0.1) ** 2) ** 0.5 if abs(u + 0.1) < 1 else 0))], fill=c2, width=max(2, int(a * 0.04)))
                x = hx + c.facing * a * 0.2; gd.ellipse((x - a * 0.1, y - b * 0.3, x + a * 0.1, y - b * 0.08), fill=c1); gd.line([(x - a * 0.06, y - b * 0.28), (x + a * 0.04, y - b * 0.1)], fill=c2, width=max(2, int(a * 0.03)))
                W(G, roll=0.3, lip=0.4, dist=0.04, k=0.45, clip=c._hm); continue
            if name == 'shinobi_hood':                      # dark head wrap with an eye slit and tails tied at the back
                hc = col or hexc('#23242e'); G, gd = _new(img); r = 1.06
                gd.ellipse((hx - a * r, hy - b * r, hx + a * r, hy + b * r * 1.02), fill=hc)
                for k in range(6): gd.arc((hx - a * r * 0.95, hy - b * (0.9 - k * 0.12), hx + a * r * 0.95, hy + b * (0.3 + k * 0.1)), 200, 340, fill=shade(hc, 0.75), width=max(1, int(a * 0.015)))
                gd.polygon(smooth([(hx - a * 0.9, hy - b * 0.32), (hx, hy - b * 0.38), (hx + a * 0.9, hy - b * 0.32), (hx + a * 0.88, hy + b * 0.14), (hx, hy + b * 0.2), (hx - a * 0.88, hy + b * 0.14)], closed=True, n=5), fill=(0, 0, 0, 0))
                W(G, roll=0.35, lip=0.4, dist=0.04, k=0.4)
                G, gd = _new(img); s_ = -1 if c.facing >= 0 else 1
                for k in (0, 1): stroke(gd, [(hx + s_ * a * 0.9, hy - b * 0.3), (hx + s_ * a * (1.3 + k * 0.1), hy - b * (0.1 - k * 0.2)), (hx + s_ * a * (1.55 + k * 0.15), hy + b * (0.1 + k * 0.25))], a * 0.1, rnd, color=hc, taper=True)
                W(G, roll=0.3, lip=0.3, dist=0.04, k=0.4); continue
    keep = c.head_extras; c.head_extras = rest
    try: _orig_head_extras(c, img, rnd)
    finally: c.head_extras = keep

def prop(c, layer, kind, hand, side, rnd):
    a, lt = c.a, c.light; x, y = hand; iw = c.ink_w * 0.7
    _set(lt, rnd, a)
    G, gd = _new(layer)
    O = lambda P: gd.line(P + [P[0]], fill=INK, width=max(2, int(iw)))
    if False: pass
    elif kind == 'sashigane':                             # carpenter's steel square: a long and a short arm with notched scale marks
        p0 = (x + side * a * 0.02, y - a * 1.1); p1 = (x, y + a * 0.3); p2 = (x + side * a * 0.5, y + a * 0.32)
        for q0, q1 in ((p0, p1), (p1, p2)): stroke(gd, [q0, q1], a * 0.07, rnd, color=(176, 182, 192, 255), taper=False)
        for k in range(1, 12): yy = p0[1] + (p1[1] - p0[1]) * k / 12; gd.line([(p0[0] - a * 0.03, yy), (p0[0] + a * (0.03 if k % 3 else 0.06), yy)], fill=(60, 62, 70, 255), width=max(1, int(a * 0.01)))
        gd.line([p0, p1], fill=(236, 240, 246, 255), width=max(1, int(a * 0.012)))
    elif kind == 'chochin':                               # paper lantern hung from a short pole: ribbed cream paper, black caps, a red crest, glowing
        top = (x + side * a * 0.5, y - a * 0.75); stroke(gd, [(x, y + a * 0.05), top], a * 0.05, rnd, color=(92, 62, 40, 255), taper=False)
        lx_, ly_ = top[0] + side * a * 0.05, top[1] + a * 0.42; rw, rh = a * 0.26, a * 0.36
        glow = Image.new('RGBA', layer.size, (0, 0, 0, 0)); ImageDraw.Draw(glow).ellipse((lx_ - a * 0.6, ly_ - a * 0.6, lx_ + a * 0.6, ly_ + a * 0.6), fill=(255, 190, 90, 110)); layer.alpha_composite(glow.filter(ImageFilter.GaussianBlur(a * 0.22)))
        gd.line([top, (lx_, ly_ - rh)], fill=(40, 36, 34, 255), width=max(2, int(a * 0.02)))
        L = [(lx_ + rw * math.cos(t) * (0.85 + 0.15 * math.sin(t) ** 2), ly_ + rh * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 36)]
        gd.polygon(L, fill=(255, 236, 196, 255))
        for k in range(1, 7): yy = ly_ - rh + 2 * rh * k / 7; ww = rw * (1 - ((yy - ly_) / rh) ** 2) ** 0.5; gd.line([(lx_ - ww, yy), (lx_ + ww, yy)], fill=(214, 170, 110, 255), width=max(1, int(a * 0.01)))
        gd.ellipse((lx_ - a * 0.09, ly_ - a * 0.09, lx_ + a * 0.09, ly_ + a * 0.09), fill=(206, 50, 40, 255))
        for yy in (ly_ - rh, ly_ + rh): gd.rectangle((lx_ - rw * 0.6, yy - a * 0.05, lx_ + rw * 0.6, yy + a * 0.05), fill=(34, 30, 30, 255))
        O(L)
    elif kind == 'sensu':                                 # folding fan held open: ribs, gold leaf, a painted wave
        cx_, cy_ = x + side * a * 0.08, y - a * 0.05; R = a * 0.62
        F = [(cx_, cy_)] + [(cx_ + R * math.cos(t), cy_ - R * math.sin(t)) for t in np.linspace(math.radians(20), math.radians(160), 24)]
        gd.polygon(F, fill=(232, 196, 92, 255))
        for t in np.linspace(math.radians(20), math.radians(160), 12): gd.line([(cx_, cy_), (cx_ + R * math.cos(t), cy_ - R * math.sin(t))], fill=(186, 140, 58, 255), width=max(1, int(a * 0.012)))
        gd.line([(cx_ + R * 0.75 * math.cos(t), cy_ - R * 0.75 * math.sin(t) + a * 0.04 * math.sin(t * 12)) for t in np.linspace(math.radians(25), math.radians(155), 30)], fill=(44, 84, 150, 255), width=max(2, int(a * 0.03)))
        gd.ellipse((cx_ - a * 0.05, cy_ - a * 0.05, cx_ + a * 0.05, cy_ + a * 0.05), fill=(90, 60, 40, 255)); O(F)
    elif kind == 'yari':                                  # spear: tall dark shaft, a red tassel ring, a leaf-shaped steel blade
        top = (x + side * a * 0.12, y - a * 2.2); bot = (x - side * a * 0.03, y + a * 1.6)
        stroke(gd, [top, bot], a * 0.06, rnd, color=(58, 40, 30, 255), taper=False)
        bx_, by_ = top; B = [(bx_, by_ - a * 0.5), (bx_ + a * 0.09, by_ - a * 0.12), (bx_, by_ + a * 0.02), (bx_ - a * 0.09, by_ - a * 0.12)]
        gd.polygon(B, fill=(214, 220, 230, 255)); gd.line([(bx_, by_ - a * 0.46), (bx_, by_)], fill=(250, 252, 255, 255), width=max(1, int(a * 0.015))); O(B)
        r2 = random.Random(5)
        for k in range(14): t = r2.uniform(-0.6, 0.6); gd.line([(bx_, by_ + a * 0.08), (bx_ + a * 0.18 * t, by_ + a * (0.3 + 0.1 * abs(t)))], fill=(196, 40, 40, 255), width=max(2, int(a * 0.025)))
    elif kind == 'kaginawa':                              # a coiled rope with a three-pronged iron hook
        cx_, cy_ = x + side * a * 0.05, y + a * 0.05
        for k in range(4): gd.ellipse((cx_ - a * (0.26 - k * 0.02), cy_ - a * 0.12 + k * a * 0.03, cx_ + a * (0.26 - k * 0.02), cy_ + a * 0.14 + k * a * 0.03), outline=(150, 118, 78, 255), width=max(2, int(a * 0.03)))
        hx_, hy_ = cx_ + side * a * 0.3, cy_ - a * 0.35
        for t in (-0.6, 0, 0.6): stroke(gd, [(hx_, hy_), (hx_ + side * a * 0.18 * math.cos(t), hy_ - a * 0.18 * math.sin(t + 1.2)), (hx_ + side * a * 0.12, hy_ - a * 0.28 + t * a * 0.1)], a * 0.04, rnd, color=(62, 64, 70, 255), taper=True)
        gd.line([(cx_ + side * a * 0.2, cy_), (hx_, hy_)], fill=(150, 118, 78, 255), width=max(2, int(a * 0.025)))
    elif kind == 'phone':                                 # a smartphone held up, screen glowing
        P = (x - a * 0.13, y - a * 0.42, x + a * 0.13, y + a * 0.02); gd.rounded_rectangle(P, radius=a * 0.04, fill=(30, 32, 38, 255), outline=INK, width=max(2, int(iw)))
        gd.rounded_rectangle((P[0] + a * 0.025, P[1] + a * 0.04, P[2] - a * 0.025, P[3] - a * 0.04), radius=a * 0.02, fill=(150, 200, 240, 255))
    elif kind == 'tourflag':                              # a tour guide's flag on a telescopic stick
        top = (x + side * a * 0.1, y - a * 1.6); stroke(gd, [(x, y + a * 0.1), top], a * 0.035, rnd, color=(190, 194, 202, 255), taper=False)
        Fp = [top, (top[0] + side * a * 0.55, top[1] + a * 0.15), (top[0], top[1] + a * 0.32)]; gd.polygon(Fp, fill=(236, 92, 64, 255)); O(Fp)
    else:
        return _orig_prop(c, layer, kind, hand, side, rnd)
    wear(layer, G, lt, a, rnd, roll=0.3, lip=0.4, shadow=False, ink_w=c.ink_w * 0.8)

CW.garment, CW.hat, CW.head_extras, CW.prop = garment, hat, head_extras, prop

# ---------- kneeling (seiza) for this story: thighs forward, knees on the floor, feet tucked under the hips ----------
import crabey_character as CC
_orig_legs, _orig_render = CC.Crabey._legs, CC.Crabey.render
def _legs(self, img, d, pose, rnd):
    if not getattr(self, '_kneel', False): return _orig_legs(self, img, d, pose, rnd)
    a = self.a; hipy, fy = self.bbot - self.Hh * 0.08, self.fy; Lg = fy - hipy
    ky = hipy + Lg * 0.3; self._kneel_y = ky + a * 0.1
    for s in (-1, 1):                                   # tucked feet peeking out behind the knees, soles up
        cx, cy = self.hx + s * a * 0.52, hipy + Lg * 0.3; L, h = a * 0.3, a * 0.15
        G = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = CC.InkDraw(G, self.light, rnd, KIT, a * 0.012)
        gd.ellipse((cx - L / 2, cy - h / 2, cx + L / 2, cy + h / 2), fill=self.shoes); img.alpha_composite(G)
    for s in (-1, 1):                                   # thighs coming toward us, knees resting on the floor
        pts = [(self.hx + s * a * 0.22, hipy), (self.hx + s * a * 0.4, hipy + Lg * 0.16), (self.hx + s * a * 0.46, ky)]
        stroke(d, pts, self.lw * 1.15, rnd, taper=False, light=self.light)
        r = a * 0.09; kx = pts[-1][0]
        G = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = CC.InkDraw(G, self.light, rnd, KIT, a * 0.012)
        gd.ellipse((kx - r, ky - r * 0.7, kx + r, ky + r * 1.1), fill=(70, 52, 44, 255)); img.alpha_composite(G)
def render(self, path=None, expr='neutral', arms=('down', 'down'), legs='stand', *args, **kw):
    self._kneel = legs == 'kneel'
    return _orig_render(self, path, expr, arms, 'sit' if self._kneel else legs, *args, **kw)   # 'sit' skips the standing contact shadow
CC.Crabey._legs, CC.Crabey.render = _legs, render
