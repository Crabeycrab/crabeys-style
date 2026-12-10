# The wardrobe of "The 17-Product Problem" (a skincare story in a modern city), drawn for this story only and plugged
# into crabey_wardrobe at import time. Very fancy and story-true (SKILL.md section 10): satin pyjamas with piping and a
# towel turban for the routine, a party wrap dress for the reunion, a dermatologist's piped white coat, a chunky
# cardigan and a patched denim jacket for the friends. Her skin is drawn in stages: acne and dark marks, the purge,
# healing, glowing. Clean ink, few big details, nothing reused from earlier casts.
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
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


_og, _oh, _ox, _op = CW.garment, CW.hat, CW.head_extras, CW.prop
GOLD = (236, 186, 64, 255); WHITE = (248, 246, 240, 255)
def garment(w, kind, args):
    a, wrap, band, put, new, A = w.a, w.wrap, w.band, w.put, w.new, w.A
    _set(w.light, w.rnd, w.a)
    col = hexc(args[0]) if args and isinstance(args[0], str) and args[0].startswith('#') else None
    c2 = lambda i, d: hexc(args[i]) if len(args) > i and isinstance(args[i], str) and args[i].startswith('#') else hexc(d)
    def poly_u(u0, u1, v0, v1, n=10):
        return [wrap(u0, v0 + (v1 - v0) * k / n) for k in range(n + 1)] + [wrap(u1, v1 - (v1 - v0) * k / n) for k in range(n + 1)]
    def notch_collar(gd, c_, trim, v_end=0.34):
        for s in (-1, 1):
            P = [wrap(s * 0.04, -0.05), wrap(s * 0.62, -0.06), wrap(s * 0.5, 0.16), wrap(s * 0.3, 0.2), wrap(s * 0.1, v_end)]
            gd.polygon(P, fill=c_); gd.line(P + [P[0]], fill=trim, width=A(0.018))
    if kind == 'satin_pj':                              # pink satin pyjama top: white piping on a notched collar, a chest pocket with a gold monogram, pearl buttons, a soft satin sheen
        pip = c2(1, '#ffffff'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col)
        for k in range(-3, 4): gd.line([wrap(k * 0.32 + 0.1, 0.0), wrap(k * 0.32 + 0.16, 1.0)], fill=shade(col, 1.08), width=A(0.05))
        put(G, shadow=False, roll=0.3)
        G, gd = new(); notch_collar(gd, shade(col, 1.04), pip)
        gd.line([wrap(0.08, 0.3), wrap(0.08, 1.0)], fill=pip, width=A(0.016))
        for v in (0.42, 0.6, 0.78): x, y = wrap(0.15, v); gd.ellipse((x - a * 0.04, y - a * 0.04, x + a * 0.04, y + a * 0.04), fill=(250, 246, 240, 255), outline=shade(col, 0.6), width=A(0.006))
        P = poly_u(-0.78, -0.4, 0.36, 0.56, 4); gd.polygon(P, fill=shade(col, 0.96)); gd.line(P + [P[0]], fill=pip, width=A(0.014))
        x, y = wrap(-0.59, 0.46); gd.ellipse((x - a * 0.06, y - a * 0.05, x + a * 0.06, y + a * 0.05), outline=GOLD, width=A(0.014))
        H = band(-1.25, 1.25, 0.95, 1.0, 10); gd.line(band(-1.25, 1.25, 0.95, 0.95, 10)[:11], fill=pip, width=A(0.016))
        put(G, dist=0.03, k=0.45, roll=0.2); return True
    if kind == 'wrap_dress':                            # emerald satin wrap dress: a crossed bodice, a gold buckle belt, a sparkle of sequins on one shoulder, a flared hem with a gold line
        G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col)
        for k in range(-3, 4): gd.line([wrap(k * 0.34, 0.6), wrap(k * 0.4, 1.0)], fill=shade(col, 0.86), width=A(0.02))
        put(G, shadow=False, roll=0.3)
        G, gd = new()
        for s in (1, -1): P = [wrap(-s * 0.05, -0.05), wrap(-s * 0.05 + s * 0.2, -0.05), wrap(s * 0.7, 0.52), wrap(s * 0.55, 0.58)]; gd.polygon(P, fill=shade(col, 1.12 if s > 0 else 0.92)); gd.line(P + [P[0]], fill=shade(col, 0.55), width=A(0.012))
        B = band(-1.25, 1.25, 0.54, 0.6, 10); gd.polygon(B, fill=GOLD); x, y = wrap(0.0, 0.57); gd.rounded_rectangle((x - a * 0.08, y - a * 0.06, x + a * 0.08, y + a * 0.06), radius=a * 0.02, fill=(250, 214, 110, 255), outline=(150, 104, 30, 255), width=A(0.01))
        for k in range(16): u = -0.95 + (k % 4) * 0.1; v = 0.04 + (k // 4) * 0.06; x, y = wrap(u, v); gd.ellipse((x - a * 0.018, y - a * 0.018, x + a * 0.018, y + a * 0.018), fill=(255, 236, 160, 255))
        gd.line(band(-1.25, 1.25, 0.96, 0.96, 10)[:11], fill=GOLD, width=A(0.016))
        put(G, dist=0.03, k=0.45, roll=0.2); return True
    if kind == 'derm_coat':                             # a dermatologist's white coat: teal piping on lapels and pockets, an embroidered name, pens, a teal silk blouse with a bow at the neck
        acc = c2(1, '#1f9a92'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col); put(G, shadow=False, roll=0.3)
        G, gd = new(); V = [wrap(-0.3, -0.05), wrap(0.0, 0.4), wrap(0.3, -0.05)]; gd.polygon(V, fill=acc)
        x, y = wrap(0.0, 0.05); gd.polygon([(x, y), (x - a * 0.16, y - a * 0.08), (x - a * 0.16, y + a * 0.08)], fill=shade(acc, 1.15)); gd.polygon([(x, y), (x + a * 0.16, y - a * 0.08), (x + a * 0.16, y + a * 0.08)], fill=shade(acc, 1.15)); gd.ellipse((x - a * 0.04, y - a * 0.04, x + a * 0.04, y + a * 0.04), fill=shade(acc, 0.8))
        notch_collar(gd, shade(col, 0.97), acc, 0.42)
        for u0, u1 in ((-0.85, -0.42), (0.42, 0.85)): P = poly_u(u0, u1, 0.66, 0.84, 4); gd.polygon(P, fill=shade(col, 0.96)); gd.line(P + [P[0]], fill=acc, width=A(0.012))
        P = poly_u(-0.78, -0.42, 0.3, 0.42, 3); gd.line(P[:4], fill=acc, width=A(0.012))
        for k, pc in enumerate(((30, 80, 170, 255), (200, 40, 50, 255))): x, y = wrap(-0.7 + k * 0.12, 0.3); gd.rounded_rectangle((x - a * 0.022, y - a * 0.16, x + a * 0.022, y + a * 0.02), radius=a * 0.01, fill=pc)
        x, y = wrap(0.62, 0.36)
        try: ft = ImageFont.truetype(FONT, max(8, int(a * 0.085)))
        except Exception: ft = None
        gd.text((x, y), 'Dr. OSEI', fill=acc, font=ft, anchor='mm')
        for v in (0.5, 0.68, 0.86): x, y = wrap(0.14, v); gd.ellipse((x - a * 0.035, y - a * 0.035, x + a * 0.035, y + a * 0.035), fill=WHITE, outline=(170, 170, 176, 255), width=A(0.006))
        put(G, dist=0.03, k=0.45, roll=0.2); return True
    if kind == 'chunky_cardigan':                       # a chunky mustard knit cardigan with cable stripes, wooden toggle buttons, over a navy-and-white striped tee
        G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=(246, 242, 234, 255))
        for k in range(10): gd.line([wrap(-0.3, k * 0.1), wrap(0.3, k * 0.1)], fill=(36, 52, 96, 255), width=A(0.04))
        put(G, shadow=False, roll=0.3)
        G, gd = new()
        for s in (-1, 1):
            P = poly_u(s * 0.28, s * 1.3, -0.04, 1.0, 10) if s > 0 else poly_u(-1.3, -0.28, -0.04, 1.0, 10); gd.polygon(P, fill=col)
            for u in (0.55, 0.85):
                pts = [wrap(s * u + 0.04 * math.sin(v * 22), v) for v in [i / 20 for i in range(21)]]; gd.line(pts, fill=shade(col, 0.8), width=A(0.03))
            gd.line([wrap(s * 0.28, -0.02), wrap(s * 0.28, 1.0)], fill=shade(col, 0.75), width=A(0.04))
        for v in (0.3, 0.55): x, y = wrap(0.36, v); gd.rounded_rectangle((x - a * 0.07, y - a * 0.025, x + a * 0.07, y + a * 0.025), radius=a * 0.02, fill=(150, 100, 60, 255), outline=(80, 50, 30, 255), width=A(0.006))
        H = band(-1.25, 1.25, 0.9, 1.0, 10); gd.polygon(H, fill=shade(col, 0.88))
        for k in range(-12, 13): x, y = wrap(k * 0.1, 0.95); gd.line((x, y - a * 0.05, x, y + a * 0.05), fill=shade(col, 0.7), width=A(0.012))
        put(G, dist=0.03, k=0.45, roll=0.2); return True
    if kind == 'denim_patch':                           # a cropped denim jacket: contrast orange stitching, flap pockets with copper buttons, three patches (a star, a heart, a lightning bolt), over a black tee
        G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=(28, 28, 32, 255)); put(G, shadow=False, roll=0.3)
        G, gd = new(); ST = (232, 150, 60, 255)
        for s in (-1, 1):
            P = poly_u(s * 0.22, s * 1.3, -0.04, 0.92, 10) if s > 0 else poly_u(-1.3, -0.22, -0.04, 0.92, 10); gd.polygon(P, fill=col)
            dashed(gd, [wrap(s * 0.26, v / 10) for v in range(10)], ST, A(0.008), a * 0.035, a * 0.025)
            F = poly_u(s * 0.4, s * 0.8, 0.26, 0.34, 3) if s > 0 else poly_u(-0.8, -0.4, 0.26, 0.34, 3); gd.polygon(F, fill=shade(col, 0.85)); gd.line(F + [F[0]], fill=ST, width=A(0.01))
            x, y = wrap(s * 0.6, 0.31); gd.ellipse((x - a * 0.03, y - a * 0.03, x + a * 0.03, y + a * 0.03), fill=(200, 120, 60, 255))
        W_ = band(-1.25, 1.25, 0.84, 0.92, 10); gd.polygon(W_, fill=shade(col, 0.9)); dashed(gd, band(-1.2, 1.2, 0.86, 0.86, 10)[:11], ST, A(0.008), a * 0.035, a * 0.025)
        x, y = wrap(0.6, 0.6); gd.regular_polygon((x, y, a * 0.1), 5, rotation=18, fill=(250, 200, 50, 255), outline=(150, 100, 20, 255))
        x, y = wrap(-0.62, 0.62); gd.ellipse((x - a * 0.07, y - a * 0.06, x, y + a * 0.02), fill=(230, 60, 90, 255)); gd.ellipse((x, y - a * 0.06, x + a * 0.07, y + a * 0.02), fill=(230, 60, 90, 255)); gd.polygon([(x - a * 0.07, y - a * 0.01), (x + a * 0.07, y - a * 0.01), (x, y + a * 0.09)], fill=(230, 60, 90, 255))
        x, y = wrap(0.85, 0.75); gd.polygon([(x, y - a * 0.1), (x - a * 0.05, y + a * 0.01), (x, y), (x - a * 0.03, y + a * 0.11), (x + a * 0.05, y - a * 0.02), (x, y - a * 0.01)], fill=(90, 180, 240, 255))
        put(G, dist=0.03, k=0.45, roll=0.2); return True
    if kind == 'party_jumpsuit':                        # a coral party jumpsuit: wide shoulder ruffle, a gold chain belt, gold buttons
        G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col); put(G, shadow=False, roll=0.3)
        G, gd = new(); R_ = band(-1.3, 1.3, -0.04, 0.12, 10); gd.polygon(R_, fill=shade(col, 1.12))
        for k in range(-6, 7): x, y = wrap(k * 0.2, 0.12); gd.arc((x - a * 0.1, y - a * 0.08, x + a * 0.1, y + a * 0.08), 0, 180, fill=shade(col, 0.7), width=A(0.014))
        for k in range(-10, 11): x, y = wrap(k * 0.11, 0.6); gd.ellipse((x - a * 0.03, y - a * 0.02, x + a * 0.03, y + a * 0.02), outline=GOLD, width=A(0.012))
        for v in (0.25, 0.4): x, y = wrap(0.0, v); gd.ellipse((x - a * 0.035, y - a * 0.035, x + a * 0.035, y + a * 0.035), fill=GOLD)
        put(G, dist=0.03, k=0.45, roll=0.2); return True
    return _og(w, kind, args)

def hat(c, img, rnd):
    a, b, hx, hy, f, lt = c.a, c.b, c.hx, c.hy, c.facing, c.light
    col = c.hat_color; iw = c.ink_w; t = c.hat
    _set(lt, rnd, a)
    W = lambda G, **k: wear(img, G, lt, a, rnd, ink_w=iw, **k)
    if t == 'towel_turban':                             # a plush towel turban: a thick rolled band at the hairline, diagonal twisted folds sweeping up into a big front twist, a fluffy terry edge
        y0 = hy - b * 0.5; kx = hx + f * a * 0.12
        P = smooth([(hx - a * 1.02, y0 + b * 0.14), (hx - a * 1.08, y0 - b * 0.4), (hx - a * 0.8, y0 - b * 0.95), (hx - a * 0.25, y0 - b * 1.2), (kx + a * 0.2, y0 - b * 1.28), (hx + a * 0.75, y0 - b * 1.02), (hx + a * 1.08, y0 - b * 0.42), (hx + a * 1.02, y0 + b * 0.14), (hx, y0 + b * 0.06)], closed=True, n=8)
        G, gd = _new(img); gd.polygon(P, fill=col)
        F = Image.new('RGBA', img.size, (0, 0, 0, 0)); fd = ImageDraw.Draw(F)
        for k in range(-4, 5):                          # folds sweeping from the sides up into the twist
            sx_ = hx + k * a * 0.26; fd.line([(sx_, y0 + b * 0.05), ((sx_ + kx) / 2 + k * a * 0.06, y0 - b * 0.55), (kx + k * a * 0.05, y0 - b * 1.0)], fill=shade(col, 0.82), width=max(2, int(a * 0.03)))
        R_ = [(hx + a * 1.04 * math.cos(t), y0 + b * 0.02 + b * 0.14 * math.sin(t)) for t in np.linspace(math.pi, 2 * math.pi, 20)] + [(hx + a * 1.04 * math.cos(t), y0 - b * 0.2 + b * 0.14 * math.sin(t)) for t in np.linspace(2 * math.pi, math.pi, 20)]
        fd.polygon(R_, fill=shade(col, 0.95)); fd.line(R_[:20], fill=shade(col, 0.75), width=max(2, int(a * 0.022)))
        m = Image.new('L', img.size, 0); ImageDraw.Draw(m).polygon(P, fill=255); F.putalpha(ImageChops.multiply(F.getchannel('A'), m)); G.alpha_composite(F); gd = ImageDraw.Draw(G)
        T = smooth([(kx - a * 0.34, y0 - b * 0.2), (kx - a * 0.2, y0 - b * 0.85), (kx, y0 - b * 1.15), (kx + a * 0.2, y0 - b * 0.85), (kx + a * 0.34, y0 - b * 0.2), (kx, y0 - b * 0.05)], closed=True, n=6)
        gd.polygon(T, fill=shade(col, 1.06))
        for k in range(4): yy = y0 - b * (0.25 + k * 0.22); gd.arc((kx - a * 0.3, yy - b * 0.12, kx + a * 0.3, yy + b * 0.1), 200, 340, fill=shade(col, 0.72), width=max(2, int(a * 0.024)))
        W(G, edge=P + [P[0]], roll=0.35, lip=0.45, dist=0.05, k=0.45); return
    if t == 'beret':                                    # a slouchy wine beret tilted to one side, a little stalk on top
        y0 = hy - b * 0.68; x0 = hx - f * a * 0.25
        G, gd = _new(img); P = smooth([(x0 - a * 1.1, y0 + b * 0.12), (x0 - a * 0.9, y0 - b * 0.32), (x0, y0 - b * 0.45), (x0 + a * 0.95, y0 - b * 0.28), (x0 + a * 1.15, y0 + b * 0.1), (x0, y0 + b * 0.16)], closed=True, n=8)
        gd.polygon(P, fill=col); gd.line([(x0 + a * 0.05, y0 - b * 0.45), (x0 + a * 0.08, y0 - b * 0.58)], fill=shade(col, 0.6), width=max(3, int(a * 0.04)))
        W(G, edge=P + [P[0]], roll=0.3, lip=0.45, dist=0.05, k=0.45); return
    return _oh(c, img, rnd)

def head_extras(c, img, rnd):
    a, b, hx, hy, f, lt = c.a, c.b, c.hx, c.hy, c.facing, c.light
    _set(lt, rnd, a)
    W = lambda G, **k: wear(img, G, lt, a, rnd, ink_w=c.ink_w, **k)
    rest = []
    def dots(G, gd, spots, col, rim=None):
        for (u, v, r) in spots:
            x, y = hx + f * a * 0.15 + u * a, hy + v * b; gd.ellipse((x - a * r, y - a * r, x + a * r, y + a * r), fill=col)
            if rim: gd.ellipse((x - a * r * 0.4, y - a * r * 0.6, x + a * r * 0.1, y - a * r * 0.1), fill=rim)
    for ex in c.head_extras:
        name, args = (ex, ()) if isinstance(ex, str) else (ex[0], ex[1:])
        if name in ('skin_bad', 'skin_purge', 'skin_mid', 'skin_glow'):
            G, gd = _new(img)
            acne = {'skin_bad': [(-0.55, 0.3, 0.05), (-0.42, 0.48, 0.04), (0.5, 0.36, 0.05), (0.22, -0.18, 0.04), (0.05, 0.78, 0.04), (0.62, 0.55, 0.035)],
                    'skin_purge': [(-0.55, 0.3, 0.06), (-0.42, 0.5, 0.05), (-0.65, 0.12, 0.045), (0.5, 0.36, 0.06), (0.62, 0.15, 0.045), (0.24, -0.16, 0.05), (-0.2, -0.2, 0.045), (0.05, 0.78, 0.05), (-0.25, 0.7, 0.04), (0.62, 0.55, 0.05), (0.35, 0.6, 0.04), (0.66, 0.38, 0.035)],
                    'skin_mid': [(-0.55, 0.3, 0.035), (0.5, 0.36, 0.03)], 'skin_glow': []}[name]
            marks = {'skin_bad': [(-0.6, 0.18, 0.06), (0.4, 0.5, 0.055), (-0.3, -0.22, 0.05), (0.58, 0.0, 0.05)], 'skin_purge': [(-0.6, 0.18, 0.06), (0.4, 0.5, 0.055), (-0.3, -0.22, 0.05)],
                     'skin_mid': [(-0.6, 0.18, 0.045), (0.4, 0.5, 0.04)], 'skin_glow': []}[name]
            dots(G, gd, marks, (196, 150, 128, 150))
            if name in ('skin_bad', 'skin_purge', 'skin_mid'):
                for (u, v, r) in acne:
                    x, y = hx + f * a * 0.15 + u * a, hy + v * b; gd.ellipse((x - a * r * 2.0, y - a * r * 2.0, x + a * r * 2.0, y + a * r * 2.0), fill=(240, 150, 150, 70))
                dots(G, gd, acne, (222, 96, 96, 255), (255, 214, 200, 255))
            if name == 'skin_purge':                    # dry, flaky patches: pale rough-edged blotches with little lifted curls
                for (u, v, r) in ((-0.62, 0.42, 0.13), (0.58, 0.48, 0.12), (0.08, 0.7, 0.1)):
                    x, y = hx + f * a * 0.15 + u * a, hy + v * b; pts = [(x + a * r * (1 + 0.25 * math.sin(k * 2.7)) * math.cos(k * 0.785), y + a * r * 0.7 * (1 + 0.25 * math.cos(k * 1.9)) * math.sin(k * 0.785)) for k in range(8)]
                    gd.polygon(pts, fill=(250, 236, 228, 210))
                    for k in range(3): gd.arc((x - a * r * 0.6 + k * a * r * 0.5, y - a * r * 0.3, x - a * r * 0.2 + k * a * r * 0.5, y + a * r * 0.1), 180, 330, fill=(200, 170, 160, 230), width=max(1, int(a * 0.01)))
            if name in ('skin_bad', 'skin_purge'):
                for s in (-1, 1):
                    x0 = hx + f * a * 0.15 + s * a * 0.72; y0 = hy - b * 0.02
                    for k in range(3): gd.line((x0, y0 + k * a * 0.05, x0 + s * a * 0.1, y0 + k * a * 0.05 - a * 0.02), fill=(170, 150, 150, 200), width=max(2, int(a * 0.012)))
            if name == 'skin_glow':
                for (u, v, r) in ((-0.5, 0.25, 0.16), (0.55, 0.22, 0.12)): x, y = hx + f * a * 0.15 + u * a, hy + v * b; gd.ellipse((x - a * r, y - a * r * 0.6, x + a * r, y + a * r * 0.6), fill=(255, 255, 255, 140))
                x, y = hx - a * 0.1, hy - b * 0.5; gd.ellipse((x - a * 0.2, y - a * 0.07, x + a * 0.2, y + a * 0.07), fill=(255, 255, 255, 120))
            G.putalpha(ImageChops.multiply(G.getchannel('A'), c._hm)); img.alpha_composite(G); continue
        if name == 'catmask':                          # a white sheet mask with a printed cat face: ears on top, whiskers, a pink nose, holes for eyes and mouth
            G, gd = _new(img); gd.ellipse((hx - a * 0.98, hy - b * 0.8, hx + a * 0.98, hy + b * 0.95), fill=(252, 250, 246, 200))
            for s in (-1, 1): gd.ellipse((hx + f * a * 0.15 + s * a * 0.36 - a * 0.22, hy - b * 0.18, hx + f * a * 0.15 + s * a * 0.36 + a * 0.22, hy + b * 0.22), fill=(0, 0, 0, 0))
            nx = hx + f * a * 0.15; gd.polygon([(nx - a * 0.06, hy + b * 0.28), (nx + a * 0.06, hy + b * 0.28), (nx, hy + b * 0.36)], fill=(240, 140, 160, 255))
            for s in (-1, 1):
                for k in (-1, 0, 1): gd.line((nx + s * a * 0.2, hy + b * 0.36 + k * b * 0.06, nx + s * a * 0.62, hy + b * 0.33 + k * b * 0.12), fill=(90, 80, 80, 220), width=max(2, int(a * 0.014)))
            G.putalpha(ImageChops.multiply(G.getchannel('A'), c._hm)); img.alpha_composite(G)
            G, gd = _new(img)
            for s in (-1, 1): E = [(hx + s * a * 0.35, hy - b * 0.82), (hx + s * a * 0.8, hy - b * 0.68), (hx + s * a * 0.72, hy - b * 1.22)]; gd.polygon(E, fill=(252, 250, 246, 255)); gd.polygon([(hx + s * a * 0.45, hy - b * 0.84), (hx + s * a * 0.7, hy - b * 0.76), (hx + s * a * 0.66, hy - b * 1.04)], fill=(250, 190, 200, 255))
            W(G, roll=0.3, lip=0.4, dist=0.03, k=0.4); continue
        if name == 'sunnies':                          # cat-eye sunglasses pushed up on the head, tortoiseshell frames
            G, gd = _new(img); y = hy - b * 0.72
            for s in (-1, 1): cx_ = hx + s * a * 0.4; P = [(cx_ - a * 0.32, y - a * 0.1), (cx_ + a * 0.32, y - a * 0.16), (cx_ + a * 0.26, y + a * 0.12), (cx_ - a * 0.24, y + a * 0.14)]; gd.polygon(P, fill=(120, 70, 40, 255)); gd.polygon([(p[0] * 0.85 + cx_ * 0.15, p[1] * 0.8 + y * 0.2) for p in P], fill=(40, 30, 40, 255))
            gd.line((hx - a * 0.1, y, hx + a * 0.1, y), fill=(120, 70, 40, 255), width=max(3, int(a * 0.04)))
            W(G, roll=0.3, lip=0.4, dist=0.03, k=0.4); continue
        rest.append(ex)
    keep = c.head_extras; c.head_extras = rest
    try: _ox(c, img, rnd)
    finally: c.head_extras = keep

def prop(c, layer, kind, hand, side, rnd):
    a, lt = c.a, c.light; x, y = hand; iw = c.ink_w * 0.7
    _set(lt, rnd, a)
    G, gd = _new(layer)
    O = lambda P: gd.line(P + [P[0]], fill=INK, width=max(2, int(iw)))
    if kind == 'tube':                                  # the tretinoin tube: white with a teal band and a red cap
        gd.polygon([(x - a * 0.1, y - a * 0.5), (x + a * 0.1, y - a * 0.5), (x + a * 0.07, y + a * 0.02), (x - a * 0.07, y + a * 0.02)], fill=(250, 250, 248, 255)); O([(x - a * 0.1, y - a * 0.5), (x + a * 0.1, y - a * 0.5), (x + a * 0.07, y + a * 0.02), (x - a * 0.07, y + a * 0.02)])
        gd.rectangle((x - a * 0.09, y - a * 0.32, x + a * 0.09, y - a * 0.22), fill=(30, 150, 150, 255)); gd.rounded_rectangle((x - a * 0.05, y + a * 0.02, x + a * 0.05, y + a * 0.12), radius=a * 0.02, fill=(210, 50, 60, 255))
    elif kind == 'jade_roller':                         # a green jade face roller with gold arms
        gd.line((x, y, x, y - a * 0.35), fill=(200, 160, 60, 255), width=max(3, int(a * 0.035)))
        gd.rounded_rectangle((x - a * 0.16, y - a * 0.47, x + a * 0.16, y - a * 0.35), radius=a * 0.06, fill=(90, 180, 130, 255), outline=INK, width=max(2, int(iw)))
    elif kind == 'serum':                               # an amber dropper bottle with a black bulb
        gd.rounded_rectangle((x - a * 0.09, y - a * 0.3, x + a * 0.09, y + a * 0.02), radius=a * 0.03, fill=(200, 130, 40, 255), outline=INK, width=max(2, int(iw)))
        gd.rounded_rectangle((x - a * 0.05, y - a * 0.46, x + a * 0.05, y - a * 0.3), radius=a * 0.03, fill=(30, 30, 34, 255))
    elif kind == 'rx_pad':                              # a prescription pad and pen
        gd.rectangle((x - a * 0.16, y - a * 0.42, x + a * 0.16, y + a * 0.02), fill=(250, 250, 246, 255)); O([(x - a * 0.16, y - a * 0.42), (x + a * 0.16, y - a * 0.42), (x + a * 0.16, y + a * 0.02), (x - a * 0.16, y + a * 0.02)])
        try: ft = ImageFont.truetype(FONT, max(8, int(a * 0.12)))
        except Exception: ft = None
        gd.text((x - a * 0.1, y - a * 0.36), 'Rx', fill=(30, 120, 140, 255), font=ft)
        for k in range(3): gd.line((x - a * 0.1, y - a * 0.18 + k * a * 0.06, x + a * 0.1, y - a * 0.18 + k * a * 0.06), fill=(150, 150, 160, 255), width=max(1, int(a * 0.012)))
    elif kind == 'sunscreen':                           # a yellow SPF 50 bottle
        gd.rounded_rectangle((x - a * 0.11, y - a * 0.44, x + a * 0.11, y + a * 0.02), radius=a * 0.05, fill=(250, 200, 60, 255), outline=INK, width=max(2, int(iw)))
        try: ft = ImageFont.truetype(FONT, max(8, int(a * 0.07)))
        except Exception: ft = None
        gd.text((x, y - a * 0.22), 'SPF50', fill=(200, 60, 30, 255), font=ft, anchor='mm'); gd.rounded_rectangle((x - a * 0.06, y - a * 0.54, x + a * 0.06, y - a * 0.44), radius=a * 0.02, fill=(240, 100, 40, 255))
    elif kind == 'loupe':                               # a dermatologist's lighted magnifier
        gd.line((x, y, x, y - a * 0.28), fill=(60, 60, 66, 255), width=max(3, int(a * 0.05)))
        gd.ellipse((x - a * 0.17, y - a * 0.62, x + a * 0.17, y - a * 0.28), fill=(200, 230, 245, 200), outline=(40, 40, 46, 255), width=max(3, int(a * 0.04)))
    elif kind == 'mocktail':                            # a party glass with a pink drink and a lime
        gd.polygon([(x - a * 0.14, y - a * 0.4), (x + a * 0.14, y - a * 0.4), (x + a * 0.04, y - a * 0.12), (x - a * 0.04, y - a * 0.12)], fill=(250, 140, 170, 230)); O([(x - a * 0.14, y - a * 0.4), (x + a * 0.14, y - a * 0.4), (x + a * 0.04, y - a * 0.12), (x - a * 0.04, y - a * 0.12)])
        gd.line((x, y - a * 0.12, x, y), fill=INK, width=max(2, int(iw))); gd.ellipse((x + a * 0.06, y - a * 0.5, x + a * 0.2, y - a * 0.36), fill=(140, 200, 70, 255))
    else:
        return _op(c, layer, kind, hand, side, rnd)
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
    'cheek':   _p((0.6, 0.45), lambda s, side, sx, sy: (s.hx + side * s.a * 0.55, s.hy + s.b * 0.45)),          # fingertips on the cheek (applying, checking skin)
    'over':    _p((0.8, 0.2), lambda s, side, sx, sy: (sx + side * s.a * 1.3, sy + s.a * 0.35)),             # arm held out over something (the trash can)
    'whisper': _p((0.65, 0.25), lambda s, side, sx, sy: (s.hx + s.facing * s.a * 0.75, s.hy + s.b * 0.35)),     # a hand beside the mouth
})

