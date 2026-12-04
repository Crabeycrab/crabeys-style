# The wardrobe of "The Mud Blade" (a swordsmiths' street in old Japan), drawn for this story only and plugged into
# crabey_wardrobe at import time. Nothing from the castle story is reused (no hakama, happi, kamishimo, kosode, lamellar,
# tasuki, eboshi, jingasa, kasa, yari or fan): a work jacket and scorched leather apron, a patched sashiko jacket, a
# battle surcoat over armour with a crescent helmet, a cord-tied robe, a gold brocade overcoat. Clean ink, few big details.
# No speckle, mesh or spatter noise anywhere (user rule, SKILL.md section 10).
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import crabey_wardrobe as CW
from crabey_wardrobe import _set, _new, _dome, INK, KIT, hexc, shade, smooth, stroke, wear

_orig_garment, _orig_hat, _orig_head_extras, _orig_prop = CW.garment, CW.hat, CW.head_extras, CW.prop
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
STITCH = (246, 236, 206, 255)

def dashed(gd, pts, col, w, dash, gap):
    """dashed stitching along a polyline"""
    acc, on = 0.0, True
    for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0); t = 0.0
        while t < L:
            seg = (dash if on else gap) - acc; t1 = min(L, t + seg)
            if on: gd.line((x0 + (x1 - x0) * t / L, y0 + (y1 - y0) * t / L, x0 + (x1 - x0) * t1 / L, y0 + (y1 - y0) * t1 / L), fill=col, width=w)
            acc += t1 - t
            if acc >= (dash if on else gap) - 1e-6: acc, on = 0.0, not on
            t = t1

def garment(w, kind, args):
    a, wrap, band, put, new, sq, A = w.a, w.wrap, w.band, w.put, w.new, w.sq, w.A
    _set(w.light, w.rnd, w.a); rnd = w.rnd
    col = hexc(args[0]) if args and isinstance(args[0], str) and args[0].startswith('#') else None
    c2 = lambda i, d: hexc(args[i]) if len(args) > i and isinstance(args[i], str) and args[i].startswith('#') else hexc(d)
    def crossed(gd, base, wcol, v_end=0.55, width=0.16):   # a crossed (left over right) collar band from the neck down to the waist
        for s in (1, -1):
            P = [wrap(-s * 0.05, -0.04), wrap(-s * 0.05 + s * width, -0.04), wrap(s * 0.62 + s * width * 0.3, v_end), wrap(s * 0.62 - s * width * 0.6, v_end + 0.05)]
            gd.polygon(P, fill=wcol); gd.line(P + [P[0]], fill=shade(wcol, 0.5), width=A(0.012))
    if kind == 'samue':                                 # a slate work jacket: crossed collar, side ties, sashiko hem
        G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col); put(G, shadow=False, roll=0.3)
        G, gd = new(); crossed(gd, col, shade(col, 0.72)); x, y = wrap(0.7, 0.58); gd.line((x, y, x + a * 0.12, y + a * 0.22), fill=shade(col, 0.55), width=A(0.02)); gd.line((x, y, x - a * 0.04, y + a * 0.24), fill=shade(col, 0.55), width=A(0.02))
        dashed(gd, band(-1.2, 1.2, 0.93, 0.93, 12)[:13], STITCH, A(0.008), a * 0.04, a * 0.03); put(G, dist=0.03, k=0.45, roll=0.2); return True
    if kind == 'smith_apron':                           # a heavy leather smith's apron: neck strap, a riveted chest panel, two big soft scorch marks, waist ties
        G, gd = new(); P = band(-0.62, 0.62, 0.18, 1.02, 8); gd.polygon(P, fill=col)
        for (u, v, r) in ((-0.3, 0.62, 0.16), (0.25, 0.86, 0.12)): x, y = wrap(u, v); gd.ellipse((x - a * r, y - a * r * 0.7, x + a * r, y + a * r * 0.7), fill=shade(col, 0.72))
        for u in (-0.5, 0.5): x, y = wrap(u, 0.24); gd.ellipse((x - a * 0.03, y - a * 0.03, x + a * 0.03, y + a * 0.03), fill=(200, 180, 120, 255))
        dashed(gd, band(-0.55, 0.55, 0.25, 0.97, 8)[9:] + band(-0.55, 0.55, 0.25, 0.97, 8)[:1], (230, 200, 150, 255), A(0.008), a * 0.04, a * 0.03)
        gd.line([wrap(-0.62, 0.2), wrap(-0.3, -0.04)], fill=shade(col, 0.6), width=A(0.05)); gd.line([wrap(0.62, 0.2), wrap(0.3, -0.04)], fill=shade(col, 0.6), width=A(0.05))
        x, y = wrap(-0.66, 0.58); gd.line((x, y, x - a * 0.18, y + a * 0.25), fill=shade(col, 0.6), width=A(0.03))
        put(G, edge=P + [P[0]], dist=0.04, k=0.5, roll=0.3); return True
    if kind == 'noragi':                                # an indigo patchwork farm-and-forge jacket: three patch blues, white sashiko running stitch, a gold sash with a tassel
        acc = c2(1, '#e0a830'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col); put(G, shadow=False, roll=0.3)
        G, gd = new()
        for (u0, u1, v0, v1, k) in ((-1.0, -0.3, 0.1, 0.45, 1.18), (0.35, 1.05, 0.55, 0.9, 0.82), (-0.9, -0.2, 0.62, 0.92, 1.1)):
            P = band(u0, u1, v0, v1, 5); gd.polygon(P, fill=shade(col, k)); dashed(gd, P + [P[0]], STITCH, A(0.008), a * 0.035, a * 0.025)
        for v in (0.3, 0.5): dashed(gd, band(0.1, 1.1, v, v, 8)[:9], STITCH, A(0.007), a * 0.03, a * 0.03)
        crossed(gd, col, shade(col, 0.62)); S_ = band(-1.25, 1.25, 0.6, 0.72, 10); gd.polygon(S_, fill=acc); gd.line(S_ + [S_[0]], fill=shade(acc, 0.55), width=A(0.012))
        x, y = wrap(0.45, 0.72); gd.line((x, y, x + a * 0.05, y + a * 0.3), fill=shade(acc, 0.8), width=A(0.03)); gd.ellipse((x - a * 0.01, y + a * 0.28, x + a * 0.11, y + a * 0.42), fill=(200, 40, 40, 255))
        put(G, dist=0.03, k=0.45, roll=0.2); return True
    if kind == 'jinbaori':                              # a red battle surcoat open over dark armour: the armour plate with orange lacing down the middle, gold-trimmed edges, a big white crest
        acc = c2(1, '#f2c040'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col); put(G, shadow=False, roll=0.3)
        G, gd = new(); P = [wrap(-0.5, v / 10) for v in range(11)] + [wrap(0.5, 1 - v / 10) for v in range(11)]; gd.polygon(P, fill=(40, 40, 48, 255))
        for v in (0.2, 0.38, 0.56, 0.74, 0.9): gd.line([wrap(-0.46, v), wrap(0.46, v)], fill=(232, 120, 40, 255), width=A(0.014))
        for s in (-1, 1): gd.line([wrap(s * 0.5, v / 10) for v in range(11)], fill=acc, width=A(0.035))
        x, y = wrap(-0.7, 0.36); r = a * 0.2; gd.ellipse((x - r, y - r, x + r, y + r), fill=(246, 242, 232, 255)); gd.ellipse((x - r * 0.55, y - r * 0.55, x + r * 0.55, y + r * 0.55), outline=(30, 30, 34, 255), width=A(0.02)); gd.line((x - r * 0.55, y, x + r * 0.55, y), fill=(30, 30, 34, 255), width=A(0.02))
        put(G, dist=0.04, k=0.5, roll=0.3); return True
    if kind == 'hitatare':                              # a deep green cord-tied robe: white under-collar, crossed collar, paired chest tassels, a navy sash, a sword hilt at the hip
        acc = c2(1, '#1e2a4a'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col); put(G, shadow=False, roll=0.3)
        G, gd = new(); crossed(gd, col, (240, 236, 226, 255), 0.4, 0.1); crossed(gd, col, shade(col, 0.7), 0.56, 0.12)
        for u in (-0.45, 0.45):
            for v in (0.3, 0.46): x, y = wrap(u, v); gd.ellipse((x - a * 0.045, y - a * 0.045, x + a * 0.045, y + a * 0.045), fill=(230, 200, 120, 255), outline=shade(col, 0.5), width=A(0.006))
        S_ = band(-1.25, 1.25, 0.66, 0.76, 10); gd.polygon(S_, fill=acc)
        x, y = wrap(-0.75, 0.7); gd.line((x - a * 0.5, y - a * 0.25, x + a * 0.25, y + a * 0.12), fill=(30, 26, 24, 255), width=A(0.07)); gd.line((x - a * 0.5, y - a * 0.25, x - a * 0.2, y - a * 0.1), fill=(236, 232, 222, 255), width=A(0.05)); gd.ellipse((x - a * 0.22, y - a * 0.17, x - a * 0.08, y - a * 0.03), fill=(60, 60, 66, 255))
        put(G, dist=0.03, k=0.45, roll=0.2); return True
    if kind == 'dobuku':                                # a gold brocade lord's overcoat: a few big arabesque curls, a wide black collar band, a purple under-robe at the V, crest buttons
        acc = c2(1, '#5a2a7a'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col)
        for (u, v) in ((-0.8, 0.3), (0.7, 0.55), (-0.5, 0.82), (0.9, 0.18)):
            x, y = wrap(u, v); gd.arc((x - a * 0.16, y - a * 0.16, x + a * 0.16, y + a * 0.16), 200, 520, fill=shade(col, 0.8), width=A(0.02)); gd.arc((x - a * 0.07, y - a * 0.07, x + a * 0.07, y + a * 0.07), 0, 300, fill=shade(col, 0.8), width=A(0.018))
        put(G, shadow=False, roll=0.3)
        G, gd = new(); V = [wrap(-0.3, -0.04), wrap(0.0, 0.42), wrap(0.3, -0.04)]; gd.polygon(V, fill=acc)
        for s in (-1, 1): P = [wrap(s * 0.3, -0.04), wrap(s * 0.5, -0.04), wrap(s * 0.12, 1.0), wrap(s * -0.06 if s > 0 else 0.06, 1.0)]; P = [wrap(s * 0.28, -0.05), wrap(s * 0.48, -0.05), wrap(s * 0.2, 1.0), wrap(s * 0.02, 1.0)]; gd.polygon(P, fill=(30, 28, 34, 255))
        for v in (0.55, 0.75): x, y = wrap(0.0, v); gd.ellipse((x - a * 0.05, y - a * 0.05, x + a * 0.05, y + a * 0.05), fill=(246, 242, 232, 255), outline=(30, 28, 34, 255), width=A(0.01))
        put(G, dist=0.04, k=0.5, roll=0.3); return True
    return _orig_garment(w, kind, args)

def hat(c, img, rnd):
    a, b, hx, hy, f, lt = c.a, c.b, c.hx, c.hy, c.facing, c.light
    col = c.hat_color; iw = c.ink_w; t = c.hat
    _set(lt, rnd, a)
    W = lambda G, **k: wear(img, G, lt, a, rnd, ink_w=iw, **k)
    if t == 'kabuto':                                   # a ribbed iron helmet bowl, a flared three-row neck guard, a gold crescent crest on the front
        y0 = hy - b * 0.5
        G, gd = _new(img); NG = smooth([(hx - a * 1.18, y0 + b * 0.55), (hx - a * 1.06, y0 - b * 0.08), (hx + a * 1.06, y0 - b * 0.08), (hx + a * 1.18, y0 + b * 0.55), (hx + a * 0.98, y0 + b * 0.5), (hx - a * 0.98, y0 + b * 0.5)], closed=True, n=6)
        gd.polygon(NG, fill=shade(col, 0.85))
        for k in (0.18, 0.36): gd.line([(hx - a * (1.08 + k * 0.25), y0 + b * k), (hx + a * (1.08 + k * 0.25), y0 + b * k)], fill=(230, 120, 40, 255), width=max(2, int(a * 0.025)))
        W(G, edge=NG + [NG[0]], roll=0.3, lip=0.4, dist=0.08, k=0.5)
        G, gd = _new(img); B = smooth([(hx - a * 1.02, y0 + b * 0.02), (hx - a * 0.98, y0 - b * 0.5), (hx, y0 - b * 0.82), (hx + a * 0.98, y0 - b * 0.5), (hx + a * 1.02, y0 + b * 0.02)], closed=True, n=8)
        gd.polygon(B, fill=col)
        for u in (-0.6, -0.2, 0.2, 0.6): gd.line([(hx + u * a * 0.3, y0 - b * 0.78), (hx + u * a * 1.0, y0 - b * 0.02)], fill=shade(col, 0.65), width=max(2, int(a * 0.022)))
        gd.ellipse((hx - a * 0.08, y0 - b * 0.9, hx + a * 0.08, y0 - b * 0.74), fill=(200, 160, 60, 255))
        W(G, edge=B + [B[0]], roll=0.35, lip=0.45, dist=0.05, k=0.45)
        G, gd = _new(img); cx_ = hx + f * a * 0.35; Cr = smooth([(cx_ - a * 0.95, y0 - b * 1.05), (cx_ - a * 0.35, y0 - b * 0.42), (cx_, y0 - b * 0.3), (cx_ + a * 0.35, y0 - b * 0.42), (cx_ + a * 0.95, y0 - b * 1.05), (cx_ + a * 0.25, y0 - b * 0.55), (cx_, y0 - b * 0.48), (cx_ - a * 0.25, y0 - b * 0.55)], closed=True, n=6)
        gd.polygon(Cr, fill=(242, 196, 64, 255)); W(G, edge=Cr + [Cr[0]], roll=0.3, lip=0.5, dist=0.05, k=0.5); return
    return _orig_hat(c, img, rnd)

def head_extras(c, img, rnd):
    return _orig_head_extras(c, img, rnd)

def prop(c, layer, kind, hand, side, rnd):
    a, lt = c.a, c.light; x, y = hand; iw = c.ink_w * 0.7
    _set(lt, rnd, a)
    G, gd = _new(layer)
    O = lambda P: gd.line(P + [P[0]], fill=INK, width=max(2, int(iw)))
    if kind in ('hammer', 'gold_hammer'):              # a smith's hammer: wooden handle, a heavy iron head (gold-banded for the rival)
        gold = kind == 'gold_hammer'
        gd.rounded_rectangle((x - a * 0.04, y - a * 0.55, x + a * 0.04, y + a * 0.12), radius=a * 0.03, fill=(150, 104, 60, 255), outline=INK, width=max(2, int(iw)))
        H = (x - a * 0.22, y - a * 0.72, x + a * 0.22, y - a * 0.5); gd.rounded_rectangle(H, radius=a * 0.03, fill=(70, 72, 80, 255) if not gold else (90, 90, 96, 255), outline=INK, width=max(2, int(iw)))
        if gold: gd.rectangle((x - a * 0.06, y - a * 0.72, x + a * 0.06, y - a * 0.5), fill=(242, 192, 60, 255))
    elif kind == 'tongs':                               # long smith's tongs
        for s in (-1, 1): gd.line((x + s * a * 0.03, y + a * 0.1, x + s * a * 0.08, y - a * 0.75), fill=(60, 62, 70, 255), width=max(3, int(a * 0.045)))
        gd.ellipse((x - a * 0.05, y - a * 0.1, x + a * 0.05, y), fill=(90, 92, 100, 255), outline=INK, width=max(2, int(iw)))
    elif kind == 'spatula':                             # a wooden spatula loaded with grey clay
        gd.rounded_rectangle((x - a * 0.035, y - a * 0.42, x + a * 0.035, y + a * 0.08), radius=a * 0.02, fill=(190, 150, 100, 255), outline=INK, width=max(2, int(iw)))
        P = [(x - a * 0.1, y - a * 0.42), (x + a * 0.1, y - a * 0.42), (x + a * 0.08, y - a * 0.6), (x - a * 0.08, y - a * 0.6)]; gd.polygon(P, fill=(150, 138, 118, 255)); O(P)
    elif kind == 'broken_sword':                        # a sword snapped a hand's length above the guard
        gd.rounded_rectangle((x - a * 0.045, y - a * 0.05, x + a * 0.045, y + a * 0.32), radius=a * 0.02, fill=(236, 232, 222, 255), outline=INK, width=max(2, int(iw)))
        gd.ellipse((x - a * 0.12, y - a * 0.1, x + a * 0.12, y - a * 0.02), fill=(50, 50, 56, 255), outline=INK, width=max(2, int(iw)))
        P = [(x - a * 0.03, y - a * 0.1), (x + a * 0.03, y - a * 0.1), (x + a * 0.04, y - a * 0.42), (x, y - a * 0.36), (x - a * 0.02, y - a * 0.46)]; gd.polygon(P, fill=(206, 212, 220, 255)); O(P)
    elif kind == 'gunbai':                              # a lord's war fan: lacquered paddle with a red sun
        gd.rounded_rectangle((x - a * 0.03, y - a * 0.3, x + a * 0.03, y + a * 0.1), radius=a * 0.02, fill=(40, 30, 26, 255), outline=INK, width=max(2, int(iw)))
        P = [(x, y - a * 0.3), (x - a * 0.26, y - a * 0.5), (x - a * 0.22, y - a * 0.82), (x, y - a * 0.9), (x + a * 0.22, y - a * 0.82), (x + a * 0.26, y - a * 0.5)]; gd.polygon(P, fill=(30, 26, 26, 255)); O(P)
        gd.ellipse((x - a * 0.12, y - a * 0.72, x + a * 0.12, y - a * 0.48), fill=(200, 40, 40, 255)); gd.ellipse((x - a * 0.19, y - a * 0.79, x + a * 0.19, y - a * 0.41), outline=(242, 192, 60, 255), width=max(2, int(a * 0.02)))
    else:
        return _orig_prop(c, layer, kind, hand, side, rnd)
    wear(layer, G, lt, a, rnd, roll=0.3, lip=0.4, shadow=False, ink_w=c.ink_w * 0.8)

CW.garment, CW.hat, CW.head_extras, CW.prop = garment, hat, head_extras, prop

# story arm poses (in-betweens with any other pose work through Crabey._arm_pts)
import crabey_character as CC
def _p(el_rel, hand_fn):
    return lambda self, side, sx, sy: ((sx + side * self.a * el_rel[0], sy + self.a * el_rel[1]), hand_fn(self, side, sx, sy))
CC.Crabey.EXTRA_ARMS.update({
    'grip':    _p((0.55, 0.45), lambda s, side, sx, sy: (s.hx + side * s.a * 0.12, sy + s.a * 0.5)),        # both hands on a hilt at the belly
    'swing_hi': _p((0.75, -0.55), lambda s, side, sx, sy: (s.hx + side * s.a * 0.35, s.hy - s.b * 1.05)),     # raised over the head
    'swing_lo': _p((0.7, 0.4), lambda s, side, sx, sy: (sx + side * s.a * 1.25, sy + s.a * 0.75)),           # follow-through, low and out
    'smear':   _p((0.65, 0.5), lambda s, side, sx, sy: (sx + side * s.a * 0.95, sy + s.a * 0.62)),            # working low in front (clay, tongs)
    'plunge':  _p((0.6, 0.55), lambda s, side, sx, sy: (sx + side * s.a * 0.85, sy + s.a * 1.05)),            # thrust down into the water
    'cover':   _p((0.6, 0.3), lambda s, side, sx, sy: (s.hx + side * s.a * 0.2, s.hy + s.b * 0.5)),            # a hand over the mouth and nose
    'scratch': _p((0.95, -0.35), lambda s, side, sx, sy: (s.hx + side * s.a * 0.35, s.hy - s.b * 0.92)),          # a hand on top of the head
    'whisper': _p((0.65, 0.25), lambda s, side, sx, sy: (s.hx + s.facing * s.a * 0.75, s.hy + s.b * 0.35)),     # a hand beside the mouth
})
