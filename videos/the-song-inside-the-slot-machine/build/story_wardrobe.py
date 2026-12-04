# The wardrobe of "The Song Inside the Slot Machine" (a casino, today), drawn for this story only and plugged into
# crabey_wardrobe at import time (the skill's tools keep only the style's building blocks).
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import crabey_wardrobe as CW
from crabey_wardrobe import _set, _new, _dome, INK, KIT, hexc, shade, smooth, stroke, wear

_orig_garment, _orig_hat, _orig_head_extras, _orig_prop = CW.garment, CW.hat, CW.head_extras, CW.prop

def garment(w, kind, args):
    a, wrap, band, put, new, sq, A = w.a, w.wrap, w.band, w.put, w.new, w.sq, w.A
    _set(w.light, w.rnd, w.a); rnd = w.rnd
    col = hexc(args[0]) if args and isinstance(args[0], str) and args[0].startswith('#') else None
    c2 = lambda i, d: hexc(args[i]) if len(args) > i else hexc(d)
    if kind == 'trench':                                # long belted coat, collar turned up, open over the shirt, hem below the knee line
        lap = c2(1, '#5a4630'); yb = w.fy - (w.fy - wrap(0, 1.0)[1]) * 0.55
        for s in (-1, 1):
            G, gd = new(); P = [wrap(s * 0.12, -0.04)] + [wrap(s * u, -0.03) for u in np.linspace(0.2, 1.3, 6)] + [wrap(s * 1.3, v) for v in np.linspace(0.05, 1.0, 8)]
            xe, ye = wrap(s * 1.3, 1.0); P += [(xe + s * a * 0.06, yb), (w.cx0 + s * a * 0.08, yb), wrap(s * 0.12, 0.9)]
            gd.polygon(P, fill=col); gd.line([wrap(s * 0.75, 0.05), wrap(s * 0.7, 0.95)], fill=shade(col, 0.75), width=A(0.02))
            for v in (0.3, 0.52): x, y = wrap(s * 0.32, v); gd.ellipse((x - a * 0.04, y - a * 0.04, x + a * 0.04, y + a * 0.04), fill=shade(col, 0.6))
            put(G, edge=P + [P[0]], layer='over', clip=False, dist=0.05, k=0.5, roll=0.3)
            G, gd = new(); L = [wrap(s * 0.12, -0.08), wrap(s * 0.62, -0.12), wrap(s * 0.55, 0.32), wrap(s * 0.14, 0.42)]; gd.polygon(L, fill=lap); put(G, edge=L + [L[0]], layer='over', clip=False, dist=0.04, k=0.5, roll=0.25)
        G, gd = new(); bl = band(-1.3, 1.3, 0.6, 0.68); gd.polygon(bl, fill=shade(col, 0.7)); x, y = wrap(0, 0.64); gd.rectangle((x - a * 0.08, y - a * 0.06, x + a * 0.08, y + a * 0.06), outline=(214, 180, 90, 255), width=A(0.02))
        put(G, layer='over', dist=0.03, k=0.4); return True
    if kind == 'aloha':                                 # loud holiday shirt: big leaves and flowers, an open collar
        leaf, flo = c2(1, '#1e7a52'), c2(2, '#ffb43a'); G, gd = new(); r = random.Random(7)
        for i in range(26):
            u, v = r.uniform(-1.25, 1.25), r.uniform(0.05, 0.95); x, y = wrap(u, v); s_ = a * r.uniform(0.09, 0.15) * sq(u); ang = r.uniform(0, 6.28)
            if i % 3: gd.polygon([(x + math.cos(ang + t) * s_ * (1.6 if t in (0, math.pi) else 0.5), y + math.sin(ang + t) * s_ * (1.6 if t in (0, math.pi) else 0.5)) for t in (0, math.pi / 2, math.pi, 3 * math.pi / 2)], fill=leaf)
            else:
                for k in range(5): t = ang + k * 1.256; gd.ellipse((x + math.cos(t) * s_ * 0.6 - s_ * 0.45, y + math.sin(t) * s_ * 0.6 - s_ * 0.45, x + math.cos(t) * s_ * 0.6 + s_ * 0.45, y + math.sin(t) * s_ * 0.6 + s_ * 0.45), fill=flo)
                gd.ellipse((x - s_ * 0.25, y - s_ * 0.25, x + s_ * 0.25, y + s_ * 0.25), fill=(250, 240, 190, 255))
        put(G, shadow=False, roll=0.2)
        G, gd = new(); V = [wrap(-0.45, -0.04), wrap(0, 0.3), wrap(0.45, -0.04)]; gd.polygon(V, fill=(250, 238, 222, 255)); put(G, edge=V, dist=0.03, k=0.4, roll=0.2); return True
    if kind == 'chain':                                 # a chunky gold chain with a dollar pendant
        G, gd = new(); pts = [wrap(u, 0.08 + 0.18 * (1 - u * u / 0.36)) for u in np.linspace(-0.6, 0.6, 18)]
        for (x, y) in pts: gd.ellipse((x - a * 0.035, y - a * 0.025, x + a * 0.035, y + a * 0.025), outline=(232, 186, 60, 255), width=A(0.016))
        x, y = wrap(0, 0.3); gd.ellipse((x - a * 0.08, y - a * 0.08, x + a * 0.08, y + a * 0.08), fill=(240, 196, 70, 255)); gd.text((x - a * 0.03, y - a * 0.07), '$', fill=(150, 100, 20, 255))
        put(G, dist=0.02, k=0.4, roll=0.15); return True
    if kind == 'sequin':                                # a sparkly sequinned top with a scoop neck
        G, gd = new(); r = random.Random(3)
        for i in range(260):
            u, v = r.uniform(-1.25, 1.25), r.uniform(0.02, 0.98); x, y = wrap(u, v); s_ = a * 0.025 * sq(u); b = r.random()
            gd.ellipse((x - s_, y - s_, x + s_, y + s_), fill=shade(col, 0.8 + 0.7 * b) if b < 0.85 else (255, 250, 230, 255))
        put(G, shadow=False, roll=0.2)
        G, gd = new(); N = [wrap(u, -0.05 + 0.14 * (1 - u * u / 0.25)) for u in np.linspace(-0.5, 0.5, 14)]; gd.polygon(N + [wrap(0.5, -0.06), wrap(-0.5, -0.06)], fill=(250, 238, 222, 255)); put(G, shadow=False, roll=0.1); return True
    if kind == 'hoodie':                                # a hoodie: the hood rolled behind the neck, drawstrings, a kangaroo pocket, a chest stripe
        acc = c2(1, '#e8e4da'); G, gd = new(); H = band(-0.9, 0.9, -0.08, 0.06); gd.polygon(H, fill=shade(col, 0.85)); put(G, edge=H + [H[0]], dist=0.03, k=0.45, roll=0.3)
        G, gd = new()
        for s in (-1, 1): gd.line([wrap(s * 0.18, 0.04), wrap(s * 0.2, 0.3)], fill=acc, width=A(0.022)); x, y = wrap(s * 0.2, 0.3); gd.ellipse((x - a * 0.025, y, x + a * 0.025, y + a * 0.05), fill=acc)
        Pk = band(-0.6, 0.6, 0.6, 0.86, 8); gd.polygon(Pk, fill=shade(col, 0.88)); gd.line(band(-1.3, 1.3, 0.42, 0.42)[:25], fill=acc, width=A(0.03))
        put(G, edge=Pk + [Pk[0]], dist=0.03, k=0.4, roll=0.2); return True
    if kind == 'casino_vest':                           # the floor manager's waistcoat: gold buttons, white shirt, a red bow tie, a name badge
        btn = c2(1, '#e3b23c'); G, gd = new()
        for s in (-1, 1): P = band(s * 0.12 if s > 0 else -1.3, 1.3 if s > 0 else -0.12, 0.1, 0.96); gd.polygon(P, fill=col)
        V = [wrap(-0.12, 0.1), wrap(0, 0.5), wrap(0.12, 0.1)]; gd.polygon(V, fill=(250, 248, 242, 255)); put(G, dist=0.04, k=0.5, roll=0.3)
        G, gd = new()
        for v in (0.55, 0.7, 0.85): x, y = wrap(0.08, v); gd.ellipse((x - a * 0.035, y - a * 0.035, x + a * 0.035, y + a * 0.035), fill=btn)
        x, y = wrap(0, 0.08); gd.polygon([(x, y), (x - a * 0.14, y - a * 0.07), (x - a * 0.14, y + a * 0.07)], fill=(200, 40, 40, 255)); gd.polygon([(x, y), (x + a * 0.14, y - a * 0.07), (x + a * 0.14, y + a * 0.07)], fill=(200, 40, 40, 255))
        x, y = wrap(-0.55, 0.32); gd.rectangle((x - a * 0.12, y - a * 0.05, x + a * 0.12, y + a * 0.05), fill=(240, 220, 150, 255)); gd.line((x - a * 0.08, y, x + a * 0.08, y), fill=(60, 40, 20, 255), width=A(0.012))
        put(G, dist=0.02, k=0.4, roll=0.15); return True
    if kind == 'cardigan':                              # a soft cardigan open over a shirt, ribbed hem, an ID card clipped on
        G, gd = new()
        for s in (-1, 1): P = band(0.1 if s > 0 else -1.3, 1.3 if s > 0 else -0.1, -0.02, 0.95); gd.polygon(P, fill=col)
        for v in np.arange(0.86, 0.95, 0.025): gd.line(band(-1.3, 1.3, v, v)[:25], fill=shade(col, 0.8), width=A(0.008))
        put(G, dist=0.04, k=0.45, roll=0.3)
        G, gd = new(); x, y = wrap(0.5, 0.35); gd.rectangle((x - a * 0.09, y - a * 0.12, x + a * 0.09, y + a * 0.12), fill=(250, 250, 250, 255), outline=(60, 60, 70, 255), width=A(0.01)); gd.rectangle((x - a * 0.06, y - a * 0.08, x + a * 0.02, y), fill=(120, 160, 210, 255))
        put(G, dist=0.02, k=0.4, roll=0.1); return True
    if kind == 'police':                                # duty shirt: two chest pockets, a gold shield, shoulder patches, a dark tie, a duty belt
        G, gd = new()
        for s in (-1, 1): Pk = band(s * 0.35 - 0.22, s * 0.35 + 0.22, 0.18, 0.4, 6); gd.polygon(Pk, fill=shade(col, 0.88)); gd.line(band(s * 0.35 - 0.22, s * 0.35 + 0.22, 0.24, 0.24)[:7], fill=shade(col, 0.7), width=A(0.012))
        x, y = wrap(0, 0.04); gd.polygon([(x - a * 0.05, y), (x + a * 0.05, y), (x + a * 0.035, y + a * 0.45), (x, y + a * 0.52), (x - a * 0.035, y + a * 0.45)], fill=(30, 34, 46, 255))
        gd.polygon(band(-1.3, 1.3, 0.8, 0.9), fill=(30, 30, 34, 255)); put(G, dist=0.03, k=0.45, roll=0.25)
        G, gd = new(); x, y = wrap(-0.4, 0.15); S = [(x, y - a * 0.12), (x + a * 0.09, y - a * 0.06), (x + a * 0.07, y + a * 0.07), (x, y + a * 0.12), (x - a * 0.07, y + a * 0.07), (x - a * 0.09, y - a * 0.06)]
        gd.polygon(S, fill=(232, 190, 70, 255)); gd.ellipse((x - a * 0.03, y - a * 0.03, x + a * 0.03, y + a * 0.03), fill=(160, 110, 30, 255)); put(G, edge=S + [S[0]], dist=0.02, k=0.4, roll=0.1); return True
    return _orig_garment(w, kind, args)

def hat(c, img, rnd):
    a, b, hx, hy, f, lt = c.a, c.b, c.hx, c.hy, c.facing, c.light
    col = c.hat_color; iw = c.ink_w; t = c.hat
    _set(lt, rnd, a)
    W = lambda G, **k: wear(img, G, lt, a, rnd, ink_w=iw, **k)
    if t == 'visor':                                    # a sun visor: a band round the head and a long curved brim
        G, gd = _new(img); y = hy - b * 0.5
        band_ = [(hx + a * 1.03 * math.cos(th), y + b * 0.12 * math.sin(th)) for th in np.linspace(math.pi, 2 * math.pi, 20)] + [(hx + a * 1.04 * math.cos(th), y + b * 0.16 + b * 0.12 * math.sin(th)) for th in np.linspace(2 * math.pi, math.pi, 20)]
        gd.polygon(band_, fill=col); W(G, roll=0.3, lip=0.4, dist=0.04, k=0.45, clip=c._hm)
        G, gd = _new(img); bx = hx + f * a * 0.35; P = smooth([(bx - a * 0.75, y + b * 0.1), (bx, y + b * 0.02), (bx + a * 0.75, y + b * 0.1), (bx + a * 0.6, y + b * 0.32), (bx, y + b * 0.38), (bx - a * 0.6, y + b * 0.32)], closed=True, n=6)
        gd.polygon(P, fill=shade(col, 1.15)); W(G, edge=P + [P[0]], roll=0.3, lip=0.5, dist=0.1, k=0.5); return
    if t == 'policecap':                                # a round-crowned duty cap: chequered band, black peak, a gold badge
        G, gd = _new(img); y0 = hy - b * 0.62
        P = smooth([(hx - a * 1.08, y0), (hx - a * 1.15, y0 - b * 0.35), (hx - a * 0.4, y0 - b * 0.55), (hx + a * 0.5, y0 - b * 0.55), (hx + a * 1.15, y0 - b * 0.35), (hx + a * 1.08, y0)], closed=True, n=6)
        gd.polygon(P, fill=col)
        for k in range(14): x = hx - a * 1.05 + k * a * 0.15; gd.rectangle((x, y0 - b * 0.02 + (k % 2) * b * 0.07, x + a * 0.15, y0 + b * 0.05 + (k % 2) * b * 0.07), fill=(240, 240, 240, 255) if k % 2 else (30, 30, 40, 255))
        x, y = hx + f * a * 0.2, y0 - b * 0.25; gd.ellipse((x - a * 0.12, y - a * 0.12, x + a * 0.12, y + a * 0.12), fill=(232, 190, 70, 255))
        W(G, edge=P + [P[0]], roll=0.3, lip=0.4, dist=0.06, k=0.5)
        G, gd = _new(img); bx = hx + f * a * 0.3; Pk = smooth([(bx - a * 0.7, y0 + b * 0.08), (bx + a * 0.7, y0 + b * 0.08), (bx + a * 0.55, y0 + b * 0.3), (bx - a * 0.55, y0 + b * 0.3)], closed=True, n=5)
        gd.polygon(Pk, fill=(24, 24, 28, 255)); W(G, edge=Pk + [Pk[0]], roll=0.3, lip=0.6, dist=0.08, k=0.5); return
    return _orig_hat(c, img, rnd)

MINE_HEAD = ('neckphones', 'shades_up')
def head_extras(c, img, rnd):
    a, b, hx, hy, f, lt = c.a, c.b, c.hx, c.hy, c.facing, c.light
    _set(lt, rnd, a)
    W = lambda G, **k: wear(img, G, lt, a, rnd, ink_w=c.ink_w, **k)
    rest = []
    for ex in c.head_extras:
        name, args = (ex, ()) if isinstance(ex, str) else (ex[0], ex[1:])
        col = hexc(args[0]) if args else None
        if name not in MINE_HEAD: rest.append(ex); continue
        if name == 'neckphones':                        # big over-ear headphones resting round the neck, a glowing ring on each cup
            cc = col or hexc('#2a2a30'); G, gd = _new(img); y = hy + b * 1.02
            stroke(gd, [(hx - a * 0.72, y - b * 0.1), (hx, y + b * 0.22), (hx + a * 0.72, y - b * 0.1)], a * 0.08, rnd, color=cc, taper=False)
            for s in (-1, 1): x = hx + s * a * 0.78; gd.rounded_rectangle((x - a * 0.17, y - b * 0.3, x + a * 0.17, y + b * 0.12), radius=a * 0.1, fill=cc, outline=INK, width=int(c.ink_w * 0.7)); gd.ellipse((x - a * 0.09, y - b * 0.18, x + a * 0.09, y), outline=(60, 220, 200, 255), width=max(2, int(a * 0.03)))
            W(G, roll=0.4, lip=0.4, dist=0.04, k=0.45); continue
        if name == 'shades_up':                         # sunglasses pushed up onto the forehead
            G, gd = _new(img); y = hy - b * 0.58
            for s in (-1, 1): x = hx + s * a * 0.34; gd.rounded_rectangle((x - a * 0.27, y - b * 0.13, x + a * 0.27, y + b * 0.13), radius=a * 0.08, fill=(20, 22, 30, 255)); gd.line((x - a * 0.18, y - b * 0.07, x - a * 0.06, y - b * 0.07), fill=(150, 170, 200, 255), width=max(2, int(a * 0.025)))
            gd.line((hx - a * 0.08, y, hx + a * 0.08, y), fill=(20, 22, 30, 255), width=max(2, int(a * 0.04))); W(G, roll=0.3, lip=0.6, dist=0.03, k=0.4); continue
    keep = c.head_extras; c.head_extras = rest
    try: _orig_head_extras(c, img, rnd)
    finally: c.head_extras = keep

def prop(c, layer, kind, hand, side, rnd):
    a, lt = c.a, c.light; x, y = hand; iw = c.ink_w * 0.7
    _set(lt, rnd, a)
    G, gd = _new(layer)
    O = lambda P: gd.line(P + [P[0]], fill=INK, width=max(2, int(iw)))
    if kind == 'notebook':                              # a small spiral notebook full of numbers, a pencil
        P = [(x - a * 0.2, y - a * 0.42), (x + a * 0.2, y - a * 0.42), (x + a * 0.2, y + a * 0.06), (x - a * 0.2, y + a * 0.06)]; gd.polygon(P, fill=(246, 240, 222, 255))
        for k in range(6): yy = y - a * 0.34 + k * a * 0.06; gd.line((x - a * 0.14, yy, x + a * (0.05 + 0.08 * (k % 2)), yy), fill=(60, 70, 120, 255), width=max(1, int(a * 0.014)))
        for k in range(5): gd.ellipse((x - a * 0.17 + k * a * 0.08, y - a * 0.45, x - a * 0.13 + k * a * 0.08, y - a * 0.4), outline=(90, 90, 100, 255), width=max(1, int(a * 0.01)))
        gd.line((x + side * a * 0.24, y - a * 0.5, x + side * a * 0.05, y - a * 0.1), fill=(242, 190, 60, 255), width=max(2, int(a * 0.04))); O(P)
    elif kind == 'coinbucket':                          # a plastic casino cup piled with coins
        P = [(x - a * 0.26, y - a * 0.3), (x + a * 0.26, y - a * 0.3), (x + a * 0.2, y + a * 0.16), (x - a * 0.2, y + a * 0.16)]; gd.polygon(P, fill=(200, 40, 50, 255))
        gd.rectangle((x - a * 0.22, y - a * 0.12, x + a * 0.22, y - a * 0.04), fill=(240, 210, 90, 255))
        for k in range(9): cx_ = x - a * 0.22 + (k % 5) * a * 0.11; cy_ = y - a * 0.34 - (k // 5) * a * 0.06; gd.ellipse((cx_ - a * 0.06, cy_ - a * 0.03, cx_ + a * 0.06, cy_ + a * 0.03), fill=(236, 196, 70, 255), outline=(170, 120, 30, 255))
        O(P)
    elif kind == 'walkie':                              # a walkie-talkie with a stubby aerial and a red light
        P = [(x - a * 0.1, y - a * 0.34), (x + a * 0.1, y - a * 0.34), (x + a * 0.1, y + a * 0.05), (x - a * 0.1, y + a * 0.05)]; gd.polygon(P, fill=(34, 36, 44, 255))
        gd.line((x + a * 0.05, y - a * 0.34, x + a * 0.06, y - a * 0.6), fill=(30, 30, 36, 255), width=max(2, int(a * 0.04))); gd.ellipse((x - a * 0.04, y - a * 0.3, x + a * 0.0, y - a * 0.26), fill=(240, 60, 50, 255))
        for k in range(3): gd.line((x - a * 0.06, y - a * 0.18 + k * a * 0.05, x + a * 0.06, y - a * 0.18 + k * a * 0.05), fill=(90, 94, 104, 255), width=max(1, int(a * 0.012)))
        O(P)
    elif kind == 'ledger':                              # an open account book, red numbers falling
        cx_ = x + side * a * 0.1
        for s in (-1, 1): P = [(cx_, y - a * 0.32), (cx_ + s * a * 0.32, y - a * 0.36), (cx_ + s * a * 0.32, y + a * 0.04), (cx_, y + a * 0.08)]; gd.polygon(P, fill=(246, 240, 222, 255)); O(P)
        for k in range(5): yy = y - a * 0.26 + k * a * 0.06; gd.line((cx_ + a * 0.05, yy, cx_ + a * 0.27, yy + a * 0.012 * k), fill=(200, 40, 40, 255), width=max(1, int(a * 0.016)))
    elif kind == 'handcuffs':                           # a pair of steel handcuffs dangling from the hand
        for k, (dx, dy) in enumerate(((-0.12, 0.12), (0.14, 0.22))): gd.ellipse((x + a * dx - a * 0.11, y + a * dy - a * 0.11, x + a * dx + a * 0.11, y + a * dy + a * 0.11), outline=(200, 206, 216, 255), width=max(3, int(a * 0.045)))
        gd.line((x - a * 0.02, y + a * 0.16, x + a * 0.05, y + a * 0.18), fill=(160, 166, 176, 255), width=max(2, int(a * 0.03)))
    elif kind == 'slotphone':                           # a phone running his app: three reel symbols and a green countdown bar
        P = (x - a * 0.14, y - a * 0.46, x + a * 0.14, y + a * 0.02); gd.rounded_rectangle(P, radius=a * 0.04, fill=(24, 26, 32, 255), outline=INK, width=max(2, int(iw)))
        gd.rounded_rectangle((P[0] + a * 0.025, P[1] + a * 0.04, P[2] - a * 0.025, P[3] - a * 0.04), radius=a * 0.02, fill=(30, 50, 80, 255))
        for k, colr in enumerate(((240, 70, 70, 255), (250, 210, 60, 255), (240, 70, 70, 255))): cx_ = x - a * 0.07 + k * a * 0.07; gd.ellipse((cx_ - a * 0.025, y - a * 0.33, cx_ + a * 0.025, y - a * 0.28), fill=colr)
        gd.rectangle((x - a * 0.09, y - a * 0.14, x + a * 0.04, y - a * 0.11), fill=(80, 240, 120, 255))
        glow = Image.new('RGBA', layer.size, (0, 0, 0, 0)); ImageDraw.Draw(glow).ellipse((x - a * 0.3, y - a * 0.5, x + a * 0.3, y + a * 0.06), fill=(120, 190, 255, 60)); layer.alpha_composite(glow.filter(ImageFilter.GaussianBlur(a * 0.1)))
    else:
        return _orig_prop(c, layer, kind, hand, side, rnd)
    wear(layer, G, lt, a, rnd, roll=0.3, lip=0.4, shadow=False, ink_w=c.ink_w * 0.8)

CW.garment, CW.hat, CW.head_extras, CW.prop = garment, hat, head_extras, prop

# ---------- story-local arm poses: 'scratch' (a hand scratching the top of the head, "the staff scratch their heads")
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
