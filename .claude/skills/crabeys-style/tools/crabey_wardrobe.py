"""Wardrobe for crabey_character: building blocks for ANY kind of character, not just a few jobs.

Everything here follows the "worn, not painted" rule: every garment, hat, accessory and prop is its own physical
layer (own rounded shading, lit lip toward the light, bold brush-ink edge, soft shadow onto what is under it),
patterns wrap round the bean, accessories have thickness, cloth has stitching and folds.

  garments (Crabey(outfit=[...])): shirts/patterns, jackets & long coats, vests, aprons, overalls, robes, skirts,
           capes, armour, scarves, sashes, belts, tool belts, reflective bands, zips, ties, bow ties, lanyards,
           stethoscopes, medals, epaulettes, backpacks, chest emblems and numbers ... (+ the ones in crabey_character)
  hats (Crabey(hat=...)): cap, peaked, beanie, chef, hardhat, cowboy, fedora, sunhat, crown, wizard, tophat, beret,
           tricorne, bandana, nurse, sailor, party
  head_extras: helmet (space bubble), headphones, goggles, flower, bow, eyepatch, eyemask, ninja_mask, horns, halo
  facial hair: beard = full | long | goatee | stubble ; mustache = bushy | handlebar | thin ;
           cheeks / freckles / lashes
  props (Crabey(props={'R': ..., 'L': ...})): sword, wand, spatula, pan, book, hammer, flashlight, umbrella, briefcase,
           mic, ball, torch, shield, bag, flower, pizza, broom, camera, magnifier, guitar, pitchfork, paintbrush,
           palette, scepter, tray, letter, flask, mug, fish, sign:TEXT  (+ cup, clipboard, wrench, phone, balloon)
  ROLES + make(role, seed): ready presets for ~30 kinds of people that randomise colours, head shape, hair and
           facing per seed so every video gets NEW characters (rule 0). Combine freely for anything else.
"""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageFont

from crabey_character import INK, KIT, hexc, shade, smooth, stroke, wear, pencil, circ, poly_mask, brush_ring, paste_ring, InkDraw, brush_line


_CTX = {'light': (-0.6, -0.8), 'rnd': random.Random(0), 'scale': 2.0}


def _set(light, rnd, a):
    _CTX.update(light=light, rnd=rnd, scale=a * 0.012)


def _new(img):
    G = Image.new('RGBA', img.size, (0, 0, 0, 0)); return G, InkDraw(G, _CTX['light'], _CTX['rnd'], KIT, _CTX['scale'])


def _dome(gd, x, y, r, col, lt, q=1.0, outline=True, hi=180):
    col = hexc(col)
    for k in range(7, 0, -1):
        t = k / 7; o = (1 - t) * r * 0.3
        gd.ellipse((x - r * q * t + lt[0] * o, y - r * t + lt[1] * o, x + r * q * t + lt[0] * o, y + r * t + lt[1] * o), fill=shade(col, 0.68 + 0.45 * (1 - t)))
    if outline: gd.ellipse((x - r * q, y - r, x + r * q, y + r), outline=INK, width=max(2, int(r * 0.18)))
    gd.ellipse((x + lt[0] * r * 0.45 - r * 0.22 * q, y + lt[1] * r * 0.45 - r * 0.16, x + lt[0] * r * 0.45 + r * 0.22 * q, y + lt[1] * r * 0.45 + r * 0.16),
               fill=(255, 255, 255, hi))


def _star(cx, cy, r, q=1.0, k=0.45, n=5, rot=0.0):
    return [(cx + (r if j % 2 == 0 else r * k) * q * math.cos(-math.pi / 2 + rot + j * math.pi / n),
             cy + (r if j % 2 == 0 else r * k) * math.sin(-math.pi / 2 + rot + j * math.pi / n)) for j in range(2 * n)]


def _font(px):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', max(8, int(px)))
    except Exception: return ImageFont.load_default()


# =====================================================================================  GARMENTS (body-local coords)
def garment(w, kind, args):
    """called from Crabey._body for any outfit item it doesn't know itself. w = body context."""
    a, wrap, band, put, new, sq, A = w.a, w.wrap, w.band, w.put, w.new, w.sq, w.A
    _set(w.light, w.rnd, w.a)
    lt = w.light; rnd = w.rnd
    col = hexc(args[0]) if args and isinstance(args[0], str) and args[0].startswith('#') else None

    # ---------------- patterns on the shirt (wrap round the bean) ----------------
    if kind == 'plaid':
        c2 = hexc(args[1]) if len(args) > 1 else shade(col, 0.55)
        G, gd = new()
        for u in np.linspace(-1.3, 1.3, 10):
            gd.polygon(band(u - 0.05, u + 0.05, 0, 1, 4), fill=c2[:3] + (120,))
        for v in np.linspace(0.04, 0.96, 8):
            gd.polygon(band(-1.3, 1.3, v - 0.025, v + 0.025), fill=c2[:3] + (120,))
            gd.line(band(-1.3, 1.3, v + 0.045, v + 0.045)[:25], fill=(255, 255, 255, 70), width=A(0.008))
        w.base.alpha_composite(G); return True
    if kind == 'dots':
        G, gd = new(); c = col or (255, 255, 255, 255)
        for i, v in enumerate(np.linspace(0.06, 0.94, 8)):
            for u in np.linspace(-1.1, 1.1, 9) + (0.12 if i % 2 else 0):
                x, y = wrap(u, v); q = sq(u); r = a * 0.035
                gd.ellipse((x - r * q, y - r, x + r * q, y + r), fill=c)
        w.base.alpha_composite(G); return True
    if kind == 'vstripes':
        G, gd = new(); c = col or (255, 255, 255, 255)
        for u in np.linspace(-1.2, 1.2, 9): gd.polygon(band(u - 0.06, u + 0.06, 0, 1, 4), fill=c)
        w.base.alpha_composite(G); return True
    if kind == 'stars':
        G, gd = new(); c = col or (250, 220, 90, 255)
        for i, v in enumerate(np.linspace(0.08, 0.92, 6)):
            for u in np.linspace(-1.0, 1.0, 6) + (0.17 if i % 2 else 0):
                x, y = wrap(u, v); gd.polygon(_star(x, y, a * 0.05, sq(u)), fill=c)
        w.base.alpha_composite(G); return True
    if kind == 'camo':
        G, gd = new(); cs = [hexc(c) for c in args] or [(80, 100, 60, 255), (60, 70, 40, 255)]
        r2 = random.Random(7)
        for k in range(26):
            u, v = r2.uniform(-1, 1), r2.uniform(0, 1); x, y = wrap(u, v); rr = a * r2.uniform(0.08, 0.16)
            gd.polygon(smooth([(x + rr * math.cos(t) * r2.uniform(0.6, 1.3), y + rr * math.sin(t) * r2.uniform(0.6, 1.3)) for t in np.linspace(0, 6, 7)], closed=True, n=4),
                       fill=cs[k % len(cs)])
        w.base.alpha_composite(G); return True
    if kind == 'chainmail':
        G, gd = new(); c = col or (150, 156, 168, 255)
        for i, v in enumerate(np.linspace(0.02, 0.98, 22)):
            for u in np.linspace(-1.2, 1.2, 22) + (0.055 if i % 2 else 0):
                x, y = wrap(u, v); r = a * 0.035; q = sq(u)
                gd.arc((x - r * q, y - r, x + r * q, y + r), 200, 340, fill=shade(c, 0.55), width=A(0.012))
                gd.arc((x - r * q, y - r * 0.9, x + r * q, y + r), 210, 300, fill=shade(c, 1.4), width=A(0.006))
        w.base.alpha_composite(G); return True

    # ---------------- garments ----------------
    if kind == 'overalls':                              # bib + trousers part + shoulder straps with metal buttons
        G, gd = new()
        bib = band(-0.46, 0.46, 0.3, 0.7, 10); gd.polygon(bib, fill=col); gd.polygon(band(-1.3, 1.3, 0.64, 1.02), fill=col)
        put(G, edge=bib[:11], k=0.5, dist=0.04)
        for sgn in (-1, 1):
            G, gd = new(); s0, s1 = wrap(sgn * 0.82, -0.03), wrap(sgn * 0.4, 0.32)
            stroke(gd, [s0, wrap(sgn * 0.6, 0.15), s1], a * 0.11, rnd, color=col, taper=False)
            put(G, dist=0.035, k=0.5, roll=0.2)
            G, gd = new(); _dome(gd, s1[0], s1[1] + a * 0.02, a * 0.05, '#d8dce4', lt, hi=230); put(G, shade=False, dist=0.02, clip=False)
        G, gd = new(); pk = band(-0.2, 0.2, 0.38, 0.52, 6); gd.polygon(pk, fill=shade(col, 0.95)); put(G, edge=pk + [pk[0]], ink=0.45, dist=0.02)
        w.stitches(ImageDraw.Draw(w.base), bib[:11], col=shade(col, 1.6))
        w.folds.extend([[wrap(-0.55, 0.75), wrap(-0.5, 0.95)], [wrap(0.5, 0.75), wrap(0.46, 0.96)]])
        return True
    if kind in ('jacket', 'coat'):                      # open jacket with lapels; 'coat' hangs below the bean
        long_ = kind == 'coat' or (len(args) > 1 and args[1])
        for sgn in (-1, 1):
            G, gd = new()
            if long_:
                yb = w.y1 + w.Hh * 0.38
                outer = [wrap(sgn * 1.3, v) for v in np.linspace(0, 0.6, 10)] + [(w.cx0 + sgn * w.wb * 1.1, yb)]
                inner = [(w.cx0 + sgn * a * 0.1, yb), wrap(sgn * 0.14, 0.42), wrap(sgn * 0.2, 0.3), wrap(sgn * 0.4, 0.17), wrap(sgn * 0.13, 0.0)]
            else:
                outer = [wrap(sgn * 1.3, v) for v in np.linspace(0, 1.0, 14)]
                inner = [wrap(sgn * 0.16, 1.02), wrap(sgn * 0.14, 0.42), wrap(sgn * 0.2, 0.3), wrap(sgn * 0.4, 0.17), wrap(sgn * 0.13, 0.0)]
            poly = outer + inner
            gd.polygon(poly, fill=col)
            lap = [wrap(sgn * 0.13, 0.0), wrap(sgn * 0.4, 0.17), wrap(sgn * 0.2, 0.3), wrap(sgn * 0.3, 0.06)]
            gd.polygon(lap, fill=shade(col, 0.82))
            gd.line(lap + [lap[0]], fill=shade(col, 0.55), width=A(0.012))
            put(G, edge=inner, ink=0.85, dist=0.05, blur=0.035, k=0.5, layer='over' if long_ else 'base', clip=not long_)
            if long_:
                G, gd = new(); x, y = wrap(sgn * 0.62, 0.55)
                gd.line([(x - a * 0.14, y), (x + a * 0.14, y)], fill=shade(col, 0.5), width=A(0.02)); w.base.alpha_composite(G)
        for v in (0.48, 0.66):
            G, gd = new(); x, y = wrap(0.18, v); _dome(gd, x, y, a * 0.045, shade(col, 0.7), lt); put(G, shade=False, dist=0.02, clip=False, layer='over' if long_ else 'base')
        w.folds.extend([[wrap(-0.7, 0.3), wrap(-0.55, 0.55)], [wrap(0.7, 0.32), wrap(0.56, 0.56)]])
        return True
    if kind == 'robe':                                  # floor-length robe over the bean and legs
        trim = hexc(args[1]) if len(args) > 1 else shade(col, 1.35)
        G, gd = new()
        yb = w.fy - a * 0.12
        left = [wrap(-1.3, v) for v in np.linspace(0, 0.45, 8)] + [(w.cx0 - w.wb * 1.18, yb)]
        right = [(w.cx0 + w.wb * 1.18, yb)] + [wrap(1.3, v) for v in np.linspace(0.45, 0, 8)]
        hem = [(w.cx0 - w.wb * 1.18 * t, yb + a * 0.04 * math.sin(t * 9)) for t in np.linspace(1, -1, 20)]
        poly = left + hem + right
        gd.polygon(poly, fill=col)
        gd.polygon([(w.cx0 - w.wb * 1.18, yb - a * 0.14), (w.cx0 + w.wb * 1.18, yb - a * 0.14), (w.cx0 + w.wb * 1.18, yb + a * 0.04), (w.cx0 - w.wb * 1.18, yb + a * 0.04)], fill=trim)
        gd.line([wrap(0, 0.1), (w.cx0, yb)], fill=shade(col, 0.6), width=A(0.03))
        for t in (-0.6, -0.25, 0.25, 0.6):
            gd.line([wrap(t * 0.9, 0.7), (w.cx0 + w.wb * 1.1 * t, yb - a * 0.15)], fill=shade(col, 0.75), width=A(0.03))
        put(G, edge=poly + [poly[0]], layer='over', clip=False, roll=0.3, k=0.4)
        return True
    if kind == 'skirt':
        G, gd = new(); yb = w.y1 + w.Hh * 0.16
        top = [wrap(-1.3 + 2.6 * t, 0.58) for t in np.linspace(0, 1, 16)]
        hem = [(w.cx0 + w.wb * 1.2 * t, yb + a * 0.05 * math.sin(t * 11)) for t in np.linspace(1, -1, 22)]
        poly = top + hem; gd.polygon(poly, fill=col)
        for t in np.linspace(-0.8, 0.8, 7):
            gd.line([wrap(t, 0.62), (w.cx0 + w.wb * 1.1 * t, yb - a * 0.02)], fill=shade(col, 0.7), width=A(0.014))
        put(G, edge=poly + [poly[0]], layer='over', clip=False, roll=0.3)
        return True
    if kind == 'cape':                                  # behind the body, with lining, clasped at the neck
        lining = hexc(args[1]) if len(args) > 1 else shade(col, 0.6)
        G, gd = new(); yb = w.y1 + w.Hh * 0.55
        poly = [(w.cx0 - w.wt * 1.1, w.y0 + w.Hh * 0.04), (w.cx0 + w.wt * 1.1, w.y0 + w.Hh * 0.04), (w.cx0 + w.wb * 1.7, yb)] + \
               [(w.cx0 + w.wb * 1.7 * t, yb + a * 0.06 * math.sin(t * 8)) for t in np.linspace(1, -1, 20)] + [(w.cx0 - w.wb * 1.7, yb)]
        gd.polygon(poly, fill=lining)
        inner = [(x * 0.94 + w.cx0 * 0.06, y) for x, y in poly]
        gd.polygon(inner, fill=col)
        put(G, edge=poly + [poly[0]], layer='behind', clip=False, shadow=False, roll=0.35)
        for sgn in (-1, 1):
            G, gd = new(); x, y = wrap(sgn * 0.5, 0.03); _dome(gd, x, y, a * 0.07, '#e3b23c', lt, hi=230); put(G, shade=False, dist=0.02, clip=False)
        return True
    if kind == 'armor':                                 # metal breastplate with rivets and a centre ridge
        c = col or hexc('#b8bec8'); G, gd = new()
        pl = band(-0.92, 0.92, 0.03, 0.84, 20); gd.polygon(pl, fill=c)
        gd.line([wrap(0, v) for v in np.linspace(0.05, 0.82, 12)], fill=shade(c, 1.35), width=A(0.03))
        gd.line([(x + a * 0.02, y) for x, y in [wrap(0, v) for v in np.linspace(0.05, 0.82, 12)]], fill=shade(c, 0.6), width=A(0.015))
        put(G, edge=pl + [pl[0]], roll=0.45, lip=0.6, dist=0.04, k=0.5)
        for u, v in [(-0.75, 0.1), (0.75, 0.1), (-0.8, 0.7), (0.8, 0.7), (-0.4, 0.8), (0.4, 0.8)]:
            G, gd = new(); x, y = wrap(u, v); _dome(gd, x, y, a * 0.035, c, lt, sq(u), hi=240); put(G, shade=False, dist=0.015)
        return True
    if kind == 'reflective':                            # hi-vis bands with a silver stripe
        c = col or hexc('#f2d23a')
        for v in (0.55, 0.75):
            G, gd = new(); gd.polygon(band(-1.3, 1.3, v, v + 0.075), fill=c)
            gd.polygon(band(-1.3, 1.3, v + 0.025, v + 0.05), fill=(222, 226, 234, 255))
            put(G, dist=0.025, k=0.45, roll=0.12, lip=0.5)
        return True
    if kind == 'zip':
        G, gd = new(); path = [wrap(0, v) for v in np.linspace(0.02, 0.96, 60)]
        gd.line(path, fill=(150, 156, 168, 255), width=A(0.03))
        for i, (x, y) in enumerate(path[::2]): gd.line((x - a * 0.025, y, x + a * 0.025, y), fill=(90, 94, 104, 255), width=A(0.008))
        x, y = wrap(0, 0.12); gd.rounded_rectangle((x - a * 0.03, y, x + a * 0.03, y + a * 0.1), radius=a * 0.01, fill=(200, 204, 214, 255), outline=KIT, width=A(0.008))
        put(G, shade=False, dist=0.015, k=0.4); return True
    if kind == 'bowtie':
        c = col or hexc('#c93a32'); G, gd = new(); x, y = wrap(0, 0.07); s = a * 0.17
        for sgn in (-1, 1):
            gd.polygon([(x, y), (x + sgn * s, y - s * 0.55), (x + sgn * s, y + s * 0.55)], fill=c, outline=KIT)
        gd.ellipse((x - s * 0.25, y - s * 0.25, x + s * 0.25, y + s * 0.25), fill=shade(c, 0.8), outline=KIT)
        put(G, dist=0.025, k=0.5, clip=False, roll=0.3); return True
    if kind == 'lanyard':
        c = col or hexc('#2c6fd6'); G, gd = new()
        stroke(gd, [wrap(-0.38, 0.0), wrap(-0.2, 0.25), wrap(-0.04, 0.42)], a * 0.04, rnd, color=c, taper=False)
        stroke(gd, [wrap(0.38, 0.0), wrap(0.2, 0.25), wrap(0.04, 0.42)], a * 0.04, rnd, color=c, taper=False)
        put(G, shade=False, dist=0.02, k=0.4)
        G, gd = new(); x, y = wrap(0, 0.52); cw, chh = a * 0.2, a * 0.28
        gd.rounded_rectangle((x - cw, y - chh * 0.5, x + cw, y + chh), radius=a * 0.02, fill=(248, 248, 244, 255), outline=KIT, width=A(0.01))
        gd.rectangle((x - cw * 0.75, y - chh * 0.25, x - cw * 0.1, y + chh * 0.45), fill=(170, 200, 230, 255))
        for k in range(3): gd.line((x + cw * 0.05, y - chh * 0.15 + k * chh * 0.22, x + cw * 0.75, y - chh * 0.15 + k * chh * 0.22), fill=(120, 120, 130, 255), width=A(0.01))
        put(G, roll=0.15, dist=0.03, k=0.45, clip=False); return True
    if kind == 'stethoscope':
        G, gd = new(); tube = (60, 62, 72, 255)
        stroke(gd, [wrap(-0.6, -0.02), wrap(-0.55, 0.25), wrap(-0.32, 0.46)], a * 0.045, rnd, color=tube, taper=False)
        stroke(gd, [wrap(0.6, -0.02), wrap(0.52, 0.22), wrap(0.4, 0.33)], a * 0.045, rnd, color=tube, taper=False)
        put(G, shade=False, dist=0.025, k=0.45)
        G, gd = new(); x, y = wrap(-0.3, 0.5); _dome(gd, x, y, a * 0.075, '#c8ccd6', lt, hi=240); put(G, shade=False, dist=0.025, clip=False)
        return True
    if kind == 'medal':
        c = col or hexc('#c93a32'); G, gd = new()
        gd.polygon([wrap(-0.2, 0.0), wrap(-0.05, 0.0), wrap(0.02, 0.36), wrap(-0.06, 0.36)], fill=c)
        gd.polygon([wrap(0.2, 0.0), wrap(0.05, 0.0), wrap(-0.02, 0.36), wrap(0.06, 0.36)], fill=shade(c, 0.8))
        put(G, dist=0.02, k=0.4, roll=0.2)
        G, gd = new(); x, y = wrap(0, 0.42); _dome(gd, x, y, a * 0.1, '#e8b83c', lt, hi=230)
        gd.polygon(_star(x, y, a * 0.055), fill=(200, 150, 40, 255)); put(G, shade=False, dist=0.03, clip=False); return True
    if kind == 'toolbelt':
        lc = col or hexc('#7a4a24'); G, gd = new(); gd.polygon(band(-1.3, 1.3, 0.78, 0.86), fill=lc); put(G, dist=0.03, k=0.5, roll=0.15)
        for u in (-0.55, 0.45):
            G, gd = new(); pk = band(u - 0.17, u + 0.17, 0.8, 1.0, 6); gd.polygon(pk, fill=shade(lc, 1.1))
            gd.polygon(band(u - 0.18, u + 0.18, 0.8, 0.86, 6), fill=shade(lc, 0.85))
            put(G, edge=pk + [pk[0]], ink=0.5, dist=0.03, k=0.5, clip=False)
        G, gd = new(); x, y = wrap(-0.62, 0.8)
        stroke(gd, [(x, y + a * 0.05), (x - a * 0.04, y - a * 0.22)], a * 0.05, rnd, color=(176, 122, 70, 255), taper=False)
        gd.rectangle((x - a * 0.12, y - a * 0.3, x + a * 0.06, y - a * 0.2), fill=(150, 156, 168, 255), outline=KIT)
        put(G, shade=False, dist=0.02, clip=False); return True
    if kind == 'sash':
        G, gd = new()
        up_ = [wrap(-1.3 + 2.6 * t, -0.06 + 0.86 * t) for t in np.linspace(0, 1, 30)]
        lo_ = [wrap(-1.3 + 2.6 * t, 0.12 + 0.86 * t) for t in np.linspace(0, 1, 30)]
        gd.polygon(up_ + lo_[::-1], fill=col); put(G, dist=0.04, k=0.5, roll=0.2)
        w.folds.extend([[wrap(-0.3, 0.35), wrap(-0.05, 0.4)], [wrap(0.3, 0.62), wrap(0.55, 0.62)]]); return True
    if kind == 'turtleneck':
        G, gd = new(); tn = band(-0.85, 0.85, -0.03, 0.1); gd.polygon(tn, fill=col)
        for u in np.linspace(-0.8, 0.8, 14): gd.line([wrap(u, -0.02), wrap(u, 0.09)], fill=shade(col, 0.75), width=A(0.01))
        put(G, dist=0.03, k=0.5, roll=0.3, clip=False); return True
    if kind == 'epaulettes':
        c = col or hexc('#e3b23c')
        for side in (-1, 1):
            G, gd = new(); yi = int(w.y0 + 0.07 * (w.y1 - w.y0)); x = (w.Lx[yi] if side < 0 else w.Rx[yi]); y = yi
            gd.ellipse((x - a * 0.2, y - a * 0.06, x + a * 0.2, y + a * 0.08), fill=c)
            for t in np.linspace(-0.18, 0.18, 9): gd.line((x + a * t, y + a * 0.06, x + a * t * 1.1, y + a * 0.16), fill=shade(c, 0.85), width=A(0.014))
            put(G, edge=circ(x, y + a * 0.01, a * 0.2, a * 0.07, 24) + [circ(x, y + a * 0.01, a * 0.2, a * 0.07, 24)[0]], ink=0.5, layer='over', clip=False, dist=0.02)
        return True
    if kind == 'scarf':
        c2 = hexc(args[1]) if len(args) > 1 else shade(col, 0.7)
        G, gd = new()
        neck = [(w.cx0 - w.wt * 1.12, w.y0 + w.Hh * 0.0), (w.cx0, w.y0 + w.Hh * 0.06), (w.cx0 + w.wt * 1.12, w.y0 + w.Hh * 0.0),
                (w.cx0 + w.wt * 1.05, w.y0 + w.Hh * 0.12), (w.cx0, w.y0 + w.Hh * 0.18), (w.cx0 - w.wt * 1.05, w.y0 + w.Hh * 0.12)]
        neck = smooth(neck, closed=True, n=6); gd.polygon(neck, fill=col)
        tx = w.cx0 + w.wt * 0.45; tail = [(tx - a * 0.12, w.y0 + w.Hh * 0.12), (tx + a * 0.12, w.y0 + w.Hh * 0.12), (tx + a * 0.2, w.y0 + w.Hh * 0.75), (tx - a * 0.04, w.y0 + w.Hh * 0.78)]
        gd.polygon(tail, fill=col)
        for k in range(3):
            yy = w.y0 + w.Hh * (0.3 + 0.15 * k); gd.polygon([(tx - a * 0.11 + a * 0.12 * (yy - w.y0) / w.Hh * 0.6, yy), (tx + a * 0.13 + a * 0.1 * (yy - w.y0) / w.Hh, yy),
                                                           (tx + a * 0.14 + a * 0.1 * (yy - w.y0) / w.Hh, yy + a * 0.06), (tx - a * 0.1 + a * 0.12 * (yy - w.y0) / w.Hh * 0.6, yy + a * 0.06)], fill=c2)
        for t in np.linspace(0, 1, 6): x = tail[3][0] + (tail[2][0] - tail[3][0]) * t; gd.line((x, w.y0 + w.Hh * 0.77, x + a * 0.01, w.y0 + w.Hh * 0.86), fill=col, width=A(0.02))
        put(G, edge=neck + [neck[0]], layer='over', clip=False, dist=0.05, k=0.5, roll=0.32)
        return True
    if kind == 'backpack':                              # straps over the shoulders; the pack peeks out behind
        G, gd = new(); yb = w.y0 + (w.y1 - w.y0) * 0.85
        gd.rounded_rectangle((w.cx0 - w.wb * 1.12, w.y0 + w.Hh * 0.12, w.cx0 + w.wb * 1.12, yb), radius=a * 0.2, fill=col)
        put(G, edge=None, layer='behind', clip=False, shadow=False, roll=0.35)
        for sgn in (-1, 1):
            G, gd = new(); stroke(gd, [wrap(sgn * 0.85, -0.02), wrap(sgn * 0.62, 0.35), wrap(sgn * 0.78, 0.8)], a * 0.1, rnd, color=shade(col, 0.85), taper=False)
            put(G, dist=0.035, k=0.5, roll=0.2)
        return True
    if kind in ('emblem', 'number'):                    # superhero chest emblem / sports number
        txt = args[1] if len(args) > 1 else ('S' if kind == 'emblem' else '7')
        G, gd = new(); x, y = wrap(0, 0.36)
        if kind == 'emblem':
            r = a * 0.32; dia = [(x, y - r), (x + r * 1.1, y - r * 0.2), (x, y + r), (x - r * 1.1, y - r * 0.2)]
            gd.polygon(dia, fill=col); gd.polygon([(px * 0.78 + x * 0.22, py * 0.78 + y * 0.22) for px, py in dia], fill=(250, 250, 245, 255))
            gd.text((x, y), txt, fill=col, font=_font(r * 0.95), anchor='mm')
            put(G, edge=dia + [dia[0]], ink=0.6, dist=0.03, k=0.45, roll=0.2)
        else:
            gd.text((x, y), txt, fill=col, font=_font(a * 0.62), anchor='mm', stroke_width=A(0.02), stroke_fill=KIT)
            put(G, dist=0.02, k=0.35, roll=0.12)
        return True
    if kind == 'hood':                                  # hood bunched behind the neck
        G, gd = new()
        gd.ellipse((w.cx0 - w.wt * 1.25, w.y0 - w.Hh * 0.12, w.cx0 + w.wt * 1.25, w.y0 + w.Hh * 0.22), fill=col)
        put(G, layer='behind', clip=False, shadow=False, roll=0.4); return True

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
    return False


# =====================================================================================  HATS (head-layer coords)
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

    if t == 'beanie':
        cuff0, cuff1 = hy - b * 0.52, hy - b * 0.26
        dome = [(hx + a * 1.04 * math.cos(th), hy - b * 0.42 + b * 0.78 * math.sin(th)) for th in np.linspace(math.pi, 2 * math.pi, 30)]
        G, gd = _new(img); gd.polygon(dome + [(hx + a * 1.04, cuff0 + b * 0.05), (hx - a * 1.04, cuff0 + b * 0.05)], fill=col)
        for r_ in np.linspace(0.15, 0.85, 5):                     # knit V rows
            for u in np.linspace(-0.9, 0.9, 13):
                x, y = hx + u * a * (1 - 0.3 * (1 - r_)), hy - b * (0.42 + 0.72 * (1 - r_))
                gd.line([(x - a * 0.035, y - a * 0.03), (x, y + a * 0.02), (x + a * 0.035, y - a * 0.03)], fill=shade(col, 0.78), width=max(2, int(a * 0.012)))
        W(G, edge=closed(dome), roll=0.36, lip=0.4, dist=0.03, k=0.4)
        G, gd = _new(img); cuff = smooth([(hx - a * 1.08, cuff0), (hx, cuff0 - b * 0.06), (hx + a * 1.08, cuff0), (hx + a * 1.06, cuff1), (hx, cuff1 + b * 0.04), (hx - a * 1.06, cuff1)], closed=True, n=6)
        gd.polygon(cuff, fill=shade(col, 0.9))
        for u in np.linspace(-1, 1, 26): gd.line((hx + u * a, cuff0 - b * 0.02, hx + u * a, cuff1 + b * 0.02), fill=shade(col, 0.68), width=max(2, int(a * 0.016)))
        W(G, edge=closed(cuff), roll=0.38, lip=0.35, dist=0.05, k=0.5)
        G, gd = _new(img); px, py = hx + f * a * 0.1, hy - b * 1.22; r2 = random.Random(3); c2 = hexc(c.hat_color2) if getattr(c, 'hat_color2', None) else shade(col, 1.3)
        for k in range(70):
            ang, rr = r2.uniform(0, 6.3), a * 0.22 * math.sqrt(r2.random())
            gd.ellipse((px + rr * math.cos(ang) - a * 0.05, py + rr * math.sin(ang) - a * 0.05, px + rr * math.cos(ang) + a * 0.05, py + rr * math.sin(ang) + a * 0.05), fill=shade(c2, r2.uniform(0.8, 1.1)))
        W(G, roll=0.5, lip=0.3, dist=0.03, k=0.4)
        return
    if t == 'chef':
        G, gd = _new(img); white = (250, 250, 246, 255)
        puffs = [(hx - a * 0.55, hy - b * 1.25, a * 0.5), (hx + a * 0.55, hy - b * 1.25, a * 0.5), (hx, hy - b * 1.55, a * 0.6), (hx - a * 0.2, hy - b * 1.05, a * 0.5), (hx + a * 0.25, hy - b * 1.05, a * 0.5)]
        for x, y, r in puffs: gd.ellipse((x - r - iw, y - r - iw, x + r + iw, y + r + iw), fill=INK)
        gd.rectangle((hx - a * 0.92 - iw, hy - b * 0.95, hx + a * 0.92 + iw, hy - b * 0.4 + iw), fill=INK)
        for x, y, r in puffs: gd.ellipse((x - r, y - r, x + r, y + r), fill=white)
        gd.rectangle((hx - a * 0.92, hy - b * 0.92, hx + a * 0.92, hy - b * 0.4), fill=(242, 242, 236, 255))
        for u in np.linspace(-0.8, 0.8, 9): gd.line((hx + u * a, hy - b * 0.9, hx + u * a, hy - b * 0.42), fill=(205, 205, 200, 255), width=max(2, int(a * 0.012)))
        for x, y, r in puffs[:3]: gd.arc((x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7), 200, 300, fill=(200, 200, 196, 255), width=max(2, int(a * 0.02)))
        gd.line((hx - a * 0.92, hy - b * 0.92, hx + a * 0.92, hy - b * 0.92), fill=INK, width=max(2, int(iw * 0.6)))
        W(G, roll=0.3, lip=0.4, dist=0.05, k=0.45)
        return
    if t == 'hardhat':
        c_ = col; G, gd = _new(img)
        dome = [(hx + a * 1.04 * math.cos(th), hy - b * 0.48 + b * 0.72 * math.sin(th)) for th in np.linspace(math.pi, 2 * math.pi, 30)]
        brim = smooth([(hx - a * 1.2, hy - b * 0.5), (hx + f * a * 0.3, hy - b * 0.56), (hx + a * 1.2 + f * a * 0.3, hy - b * 0.5),
                       (hx + a * 1.25 + f * a * 0.4, hy - b * 0.38), (hx + f * a * 0.3, hy - b * 0.34), (hx - a * 1.25, hy - b * 0.4)], closed=True, n=6)
        gd.polygon(brim, fill=shade(c_, 0.8)); gd.polygon(dome + [(hx + a * 1.04, hy - b * 0.46), (hx - a * 1.04, hy - b * 0.46)], fill=c_)
        for u in (-0.12, 0.12): gd.line([(hx + u * a + f * a * 0.2, hy - b * 1.17), (hx + u * a * 1.6 + f * a * 0.25, hy - b * 0.5)], fill=shade(c_, 0.75), width=max(2, int(a * 0.05)))
        gd.ellipse((hx - a * 0.6, hy - b * 1.05, hx - a * 0.15, hy - b * 0.82), fill=(255, 255, 255, 150))
        W(G, edge=closed(brim), roll=0.32, lip=0.55, dist=0.12, blur=0.05, k=0.55)
        G, gd = _new(img); gd.line(dome, fill=INK, width=int(iw)); W(G, shade_=False, shadow=False)
        return
    if t in ('cowboy', 'sunhat', 'fedora'):
        G, gd = _new(img)
        span = {'cowboy': 1.7, 'sunhat': 1.85, 'fedora': 1.35}[t]
        lift = {'cowboy': 0.28, 'sunhat': -0.05, 'fedora': 0.08}[t]
        yb = hy - b * 0.55
        brim = smooth([(hx - a * span, yb - b * lift), (hx - a * span * 0.7, yb + b * 0.06), (hx, yb + b * 0.12), (hx + a * span * 0.7, yb + b * 0.06),
                       (hx + a * span, yb - b * lift), (hx + a * span * 0.7, yb - b * 0.1), (hx, yb - b * 0.08), (hx - a * span * 0.7, yb - b * 0.1)], closed=True, n=6)
        gd.polygon(brim, fill=shade(col, 0.88))
        if t == 'sunhat':
            for k in range(10):
                ang = math.pi * k / 9; gd.line((hx, yb, hx + a * span * 0.95 * math.cos(ang + math.pi), yb + b * 0.1 * math.sin(ang)), fill=shade(col, 0.75), width=max(2, int(a * 0.01)))
        W(G, edge=closed(brim), roll=0.25, lip=0.45, dist=0.14, blur=0.06, k=0.55)
        G, gd = _new(img)
        hw = {'cowboy': 0.72, 'sunhat': 0.85, 'fedora': 0.78}[t]; ht = {'cowboy': 1.42, 'sunhat': 1.15, 'fedora': 1.3}[t]
        crown_ = smooth([(hx - a * hw, yb), (hx - a * hw * 1.05, hy - b * (ht - 0.15)), (hx - a * 0.3, hy - b * ht), (hx, hy - b * (ht - 0.12)),
                         (hx + a * 0.3, hy - b * ht), (hx + a * hw * 1.05, hy - b * (ht - 0.15)), (hx + a * hw, yb)], n=8)
        gd.polygon(crown_, fill=col)
        gd.line([(hx, hy - b * (ht - 0.1)), (hx + a * 0.05, hy - b * (ht - 0.45))], fill=shade(col, 0.65), width=max(2, int(a * 0.02)))
        bandc = hexc(getattr(c, 'hat_color2', None) or ('#c93a32' if t == 'sunhat' else '#2a1c14'))
        gd.polygon([(hx - a * hw, yb - b * 0.2), (hx + a * hw, yb - b * 0.2), (hx + a * hw, yb), (hx - a * hw, yb)], fill=bandc)
        W(G, edge=crown_, roll=0.3, lip=0.4, dist=0.04, k=0.4)
        return
    if t == 'peaked':                                   # officer / pilot / captain cap
        G, gd = _new(img)
        top = smooth([(hx - a * 0.9, hy - b * 0.6), (hx - a * 1.18, hy - b * 1.0), (hx, hy - b * 1.18), (hx + a * 1.18, hy - b * 1.0), (hx + a * 0.9, hy - b * 0.6)], n=8)
        gd.polygon(top, fill=col)
        gd.polygon([(hx - a * 0.92, hy - b * 0.72), (hx + a * 0.92, hy - b * 0.72), (hx + a * 0.9, hy - b * 0.5), (hx - a * 0.9, hy - b * 0.5)], fill=(26, 24, 30, 255))
        gd.line([(hx - a * 0.6, hy - b * 0.6), (hx + a * 0.6, hy - b * 0.6)], fill=(230, 190, 70, 255), width=max(2, int(a * 0.025)))
        W(G, edge=top, roll=0.3, lip=0.45, dist=0.04, k=0.4)
        G, gd = _new(img); bx0 = hx + f * a * 0.3
        visor = smooth([(bx0 - a * 0.85, hy - b * 0.52), (bx0 + a * 0.85, hy - b * 0.52), (bx0 + a * 0.75, hy - b * 0.34), (bx0, hy - b * 0.28), (bx0 - a * 0.75, hy - b * 0.34)], closed=True, n=6)
        gd.polygon(visor, fill=(30, 28, 34, 255)); gd.line([(bx0 - a * 0.5, hy - b * 0.44), (bx0 + a * 0.1, hy - b * 0.4)], fill=(255, 255, 255, 140), width=max(2, int(a * 0.025)))
        W(G, edge=closed(visor), roll=0.2, lip=0.6, dist=0.13, blur=0.05, k=0.55)
        G, gd = _new(img); x, y = hx + f * a * 0.25, hy - b * 0.84; _dome(gd, x, y, a * 0.12, '#e8b83c', lt); gd.polygon(_star(x, y, a * 0.06), fill=(190, 140, 30, 255))
        W(G, shade_=False, dist=0.02, k=0.5)
        return
    if t == 'crown':
        gold = hexc('#e8b83c'); G, gd = _new(img)
        y0_, y1_ = hy - b * 0.82, hy - b * 0.55
        pts = [(hx - a * 0.85, y1_), (hx - a * 0.85, y0_)]
        for k in range(5):
            xm = hx - a * 0.85 + a * 1.7 * (k + 0.5) / 5
            pts += [(xm - a * 0.17, y0_), (xm, hy - b * 1.32), (xm + a * 0.17, y0_)]
        pts += [(hx + a * 0.85, y0_), (hx + a * 0.85, y1_)]
        gd.polygon(pts, fill=gold); gd.rectangle((hx - a * 0.85, y0_, hx + a * 0.85, y1_), fill=shade(gold, 0.9))
        W(G, edge=closed(pts), roll=0.35, lip=0.6, dist=0.04, k=0.45)
        for k, jc in enumerate(['#c93a32', '#2c6fd6', '#2aa860', '#2c6fd6', '#c93a32']):
            xm = hx - a * 0.85 + a * 1.7 * (k + 0.5) / 5
            G, gd = _new(img); _dome(gd, xm, (y0_ + y1_) / 2, a * 0.07, jc, lt, hi=230); _dome(gd, xm, hy - b * 1.32, a * 0.055, '#f2e6b0', lt, hi=230)
            W(G, shade_=False, dist=0.015, k=0.4)
        return
    if t == 'wizard':
        G, gd = _new(img); yb = hy - b * 0.68
        brim = smooth([(hx - a * 1.5, yb), (hx, yb - b * 0.18), (hx + a * 1.5, yb), (hx, yb + b * 0.16)], closed=True, n=8)
        gd.polygon(brim, fill=shade(col, 0.85)); W(G, edge=closed(brim), roll=0.25, lip=0.4, dist=0.12, blur=0.05, k=0.5)
        G, gd = _new(img); tip = (hx + a * 0.75, hy - b * 2.25)
        cone = smooth([(hx - a * 0.82, yb), (hx - a * 0.45, hy - b * 1.4), (hx + a * 0.1, hy - b * 2.0), tip, (hx + a * 0.25, hy - b * 1.65), (hx + a * 0.6, hy - b * 1.1), (hx + a * 0.82, yb)], n=8)
        gd.polygon(cone, fill=col)
        for (u, v, r) in [(-0.3, 1.0, 0.09), (0.25, 1.3, 0.07), (0.05, 0.85, 0.06), (0.4, 0.95, 0.08), (0.0, 1.6, 0.06)]:
            gd.polygon(_star(hx + u * a, hy - b * v, a * r), fill=(250, 220, 90, 255))
        gd.ellipse((hx - a * 0.55, hy - b * 1.22, hx - a * 0.35, hy - b * 1.02), fill=(250, 220, 90, 255)); gd.ellipse((hx - a * 0.5, hy - b * 1.24, hx - a * 0.32, hy - b * 1.06), fill=col)
        gd.polygon([(hx - a * 0.8, yb - b * 0.16), (hx + a * 0.8, yb - b * 0.16), (hx + a * 0.82, yb), (hx - a * 0.82, yb)], fill=shade(col, 0.6))
        W(G, edge=cone, roll=0.32, lip=0.4, dist=0.04, k=0.4)
        return
    if t == 'tophat':
        G, gd = _new(img); yb = hy - b * 0.62
        brim = smooth([(hx - a * 1.2, yb), (hx, yb - b * 0.1), (hx + a * 1.2, yb), (hx, yb + b * 0.1)], closed=True, n=8)
        gd.polygon(brim, fill=shade(col, 0.85)); W(G, edge=closed(brim), roll=0.2, lip=0.4, dist=0.12, blur=0.05, k=0.5)
        G, gd = _new(img)
        cyl = [(hx - a * 0.72, yb), (hx - a * 0.66, hy - b * 1.3), (hx - a * 0.76, hy - b * 1.82), (hx + a * 0.76, hy - b * 1.82), (hx + a * 0.66, hy - b * 1.3), (hx + a * 0.72, yb)]
        gd.polygon(cyl, fill=col)
        gd.polygon([(hx - a * 0.7, yb - b * 0.25), (hx + a * 0.7, yb - b * 0.25), (hx + a * 0.72, yb), (hx - a * 0.72, yb)], fill=hexc(getattr(c, 'hat_color2', None) or '#c93a32'))
        gd.line([(hx - a * 0.45, hy - b * 1.7), (hx - a * 0.4, hy - b * 0.95)], fill=(255, 255, 255, 90), width=max(2, int(a * 0.05)))
        W(G, edge=closed(cyl), roll=0.3, lip=0.4, dist=0.04, k=0.4)
        return
    if t == 'beret':
        G, gd = _new(img); cx_, cy_ = hx - a * 0.15, hy - b * 0.9; r = math.radians(-10)
        P = [(cx_ + a * 1.12 * math.cos(th) * math.cos(r) - b * 0.4 * math.sin(th) * math.sin(r), cy_ + a * 1.12 * math.cos(th) * math.sin(r) + b * 0.4 * math.sin(th) * math.cos(r))
             for th in np.linspace(0, 2 * math.pi, 40)]
        gd.polygon(P, fill=col); gd.ellipse((cx_ - a * 0.04, cy_ - b * 0.48, cx_ + a * 0.04, cy_ - b * 0.36), fill=shade(col, 0.7))
        W(G, edge=closed(P), roll=0.4, lip=0.4, dist=0.06, k=0.5)
        return
    if t == 'tricorne':
        G, gd = _new(img)
        P = smooth([(hx - a * 1.5, hy - b * 0.92), (hx - a * 0.8, hy - b * 1.38), (hx, hy - b * 1.15), (hx + a * 0.8, hy - b * 1.38), (hx + a * 1.5, hy - b * 0.92),
                    (hx + a * 0.6, hy - b * 0.6), (hx, hy - b * 0.42), (hx - a * 0.6, hy - b * 0.6)], closed=True, n=6)
        gd.polygon(P, fill=col)
        stroke(gd, P + [P[0]], a * 0.05, rnd, color=(230, 190, 70, 255), taper=False, sm=False)
        x, y = hx, hy - b * 0.85
        gd.ellipse((x - a * 0.14, y - a * 0.14, x + a * 0.14, y + a * 0.1), fill=(248, 246, 238, 255), outline=KIT)
        for dx in (-0.05, 0.05): gd.ellipse((x + dx * a - a * 0.03, y - a * 0.05, x + dx * a + a * 0.03, y + a * 0.01), fill=KIT)
        for s_ in (-1, 1): gd.line((x - a * 0.22, y + s_ * a * 0.14 + a * 0.12, x + a * 0.22, y - s_ * a * 0.14 + a * 0.12), fill=(248, 246, 238, 255), width=max(2, int(a * 0.03)))
        W(G, edge=closed(P), roll=0.3, lip=0.4, dist=0.12, blur=0.05, k=0.55)
        return
    if t == 'bandana':
        G, gd = _new(img)
        P = [(hx + a * 1.25 * math.cos(th), hy + b * 1.25 * math.sin(th)) for th in np.linspace(math.pi - 0.1, 2 * math.pi + 0.1, 20)] + \
            [(hx + a * u, hy - b * (0.4 + 0.06 * math.sin(u * 7))) for u in np.linspace(1.1, -1.1, 14)]
        gd.polygon(P, fill=col)
        for i, v in enumerate(np.linspace(0.5, 1.0, 4)):
            for u in np.linspace(-0.9, 0.9, 8): gd.ellipse((hx + u * a - a * 0.025, hy - b * v - a * 0.025, hx + u * a + a * 0.025, hy - b * v + a * 0.025), fill=(248, 246, 238, 255))
        W(G, roll=0.3, lip=0.4, dist=0.04, k=0.45, clip=c._hm)
        G, gd = _new(img); edge = [(hx + a * u, hy - b * (0.4 + 0.06 * math.sin(u * 7))) for u in np.linspace(1.0, -1.0, 14)]
        brush_line(gd, edge, iw * 0.8, lt, rnd, KIT)
        kx, ky = hx + a * 0.95, hy - b * 0.5
        for ang in (0.3, 0.9):
            tail = [(kx, ky), (kx + a * 0.35 * math.cos(ang), ky + a * 0.35 * math.sin(ang)), (kx + a * 0.28 * math.cos(ang + 0.4), ky + a * 0.28 * math.sin(ang + 0.4))]
            gd.polygon(tail, fill=col); gd.line(tail + [tail[0]], fill=INK, width=max(2, int(iw * 0.6)))
        W(G, shade_=False, dist=0.02, k=0.4)
        return
    if t == 'nurse':
        G, gd = _new(img); P = [(hx - a * 0.55, hy - b * 0.9), (hx + a * 0.55, hy - b * 0.9), (hx + a * 0.42, hy - b * 1.22), (hx - a * 0.42, hy - b * 1.22)]
        gd.polygon(P, fill=(250, 250, 246, 255)); x, y = hx, hy - b * 1.06
        gd.rectangle((x - a * 0.04, y - a * 0.11, x + a * 0.04, y + a * 0.11), fill=(210, 50, 50, 255)); gd.rectangle((x - a * 0.11, y - a * 0.04, x + a * 0.11, y + a * 0.04), fill=(210, 50, 50, 255))
        W(G, edge=closed(P), roll=0.25, dist=0.04, k=0.45)
        return
    if t == 'sailor':
        G, gd = _new(img); dome = [(hx + a * 0.98 * math.cos(th), hy - b * 0.62 + b * 0.5 * math.sin(th)) for th in np.linspace(math.pi, 2 * math.pi, 26)]
        P = dome + [(hx + a * 1.0, hy - b * 0.5), (hx - a * 1.0, hy - b * 0.5)]
        gd.polygon(P, fill=(250, 250, 246, 255)); gd.polygon([(hx - a * 1.0, hy - b * 0.66), (hx + a * 1.0, hy - b * 0.66), (hx + a * 1.0, hy - b * 0.5), (hx - a * 1.0, hy - b * 0.5)], fill=col)
        W(G, edge=closed(P), roll=0.3, lip=0.4, dist=0.06, k=0.45)
        return
    if t == 'party':
        G, gd = _new(img); P = [(hx - a * 0.42, hy - b * 0.85), (hx + a * 0.15, hy - b * 1.95), (hx + a * 0.5, hy - b * 0.82)]
        gd.polygon(P, fill=col)
        for k in range(1, 4):
            t_ = k / 4; gd.line([(P[0][0] + (P[1][0] - P[0][0]) * t_, P[0][1] + (P[1][1] - P[0][1]) * t_), (P[2][0] + (P[1][0] - P[2][0]) * t_, P[2][1] + (P[1][1] - P[2][1]) * t_)],
                                fill=(250, 220, 90, 255), width=max(2, int(a * 0.05)))
        W(G, edge=closed(P), roll=0.3, dist=0.05, k=0.45)
        G, gd = _new(img); _dome(gd, P[1][0], P[1][1], a * 0.1, '#f2f2ee', lt); W(G, shade_=False, dist=0.02)
        return


# =====================================================================================  HEAD EXTRAS
def head_extras(c, img, rnd):
    a, b, hx, hy, f, lt = c.a, c.b, c.hx, c.hy, c.facing, c.light
    _set(lt, rnd, a)
    W = lambda G, **k: wear(img, G, lt, a, rnd, ink_w=c.ink_w, **k)
    for ex in c.head_extras:
        name, args = (ex, ()) if isinstance(ex, str) else (ex[0], ex[1:])
        col = hexc(args[0]) if args else None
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
        if name == 'helmet':                            # space helmet: glass bubble + metal neck ring
            G, gd = _new(img); r = a * 1.32
            gd.ellipse((hx - r, hy - r * 1.02, hx + r, hy + r * 0.98), fill=(210, 235, 255, 22), outline=INK, width=int(c.ink_w))
            gd.arc((hx - r * 0.8, hy - r * 0.85, hx + r * 0.5, hy + r * 0.5), 200, 255, fill=(255, 255, 255, 200), width=max(3, int(a * 0.06)))
            gd.arc((hx - r * 0.75, hy - r * 0.8, hx + r * 0.45, hy + r * 0.45), 262, 272, fill=(255, 255, 255, 200), width=max(3, int(a * 0.05)))
            gd.rounded_rectangle((hx - a * 1.0, hy + b * 0.88, hx + a * 1.0, hy + b * 1.12), radius=a * 0.08, fill=(205, 210, 220, 255), outline=INK, width=int(c.ink_w * 0.8))
            W(G, shade_=False, shadow=False)
        elif name == 'headphones':
            G, gd = _new(img); cc = col or hexc('#2b2b33')
            stroke(gd, [(hx - a * 1.02, hy - b * 0.05), (hx - a * 0.8, hy - b * 0.95), (hx, hy - b * 1.15), (hx + a * 0.8, hy - b * 0.95), (hx + a * 1.02, hy - b * 0.05)], a * 0.1, rnd, color=cc, taper=False)
            for s_ in (-1, 1):
                x = hx + s_ * a * 1.0; gd.rounded_rectangle((x - a * 0.15, hy - b * 0.25, x + a * 0.15, hy + b * 0.25), radius=a * 0.1, fill=cc, outline=INK, width=int(c.ink_w * 0.7))
            W(G, roll=0.4, lip=0.4, dist=0.04, k=0.45)
        elif name == 'goggles':
            G, gd = _new(img); y = hy - b * 0.6
            stroke(gd, [(hx - a * 1.05, y + b * 0.08), (hx, y - b * 0.02), (hx + a * 1.05, y + b * 0.08)], a * 0.09, rnd, color=(60, 50, 44, 255), taper=False)
            for s_ in (-1, 1):
                x = hx + f * a * 0.3 + s_ * a * 0.3; gd.ellipse((x - a * 0.22, y - a * 0.2, x + a * 0.22, y + a * 0.2), fill=(150, 210, 230, 220), outline=(200, 160, 60, 255), width=max(3, int(a * 0.05)))
                gd.arc((x - a * 0.14, y - a * 0.13, x + a * 0.1, y + a * 0.1), 200, 260, fill=(255, 255, 255, 230), width=max(2, int(a * 0.03)))
            W(G, roll=0.2, dist=0.05, k=0.45)
        elif name == 'flower':
            G, gd = _new(img); x, y = hx + a * 0.72, hy - b * 0.72; cc = col or hexc('#f06a8a')
            for k in range(5): ang = 2 * math.pi * k / 5; _dome(gd, x + a * 0.11 * math.cos(ang), y + a * 0.11 * math.sin(ang), a * 0.1, cc, lt, hi=120)
            _dome(gd, x, y, a * 0.07, '#f2c23a', lt); W(G, shade_=False, dist=0.03, k=0.45)
        elif name == 'bow':
            G, gd = _new(img); x, y = hx + a * 0.35, hy - b * 0.98; cc = col or hexc('#e8508a')
            for s_ in (-1, 1): gd.polygon([(x, y), (x + s_ * a * 0.32, y - a * 0.2), (x + s_ * a * 0.32, y + a * 0.2)], fill=cc, outline=KIT)
            _dome(gd, x, y, a * 0.08, cc, lt); W(G, roll=0.3, dist=0.03, k=0.45)
        elif name == 'eyepatch':
            G, gd = _new(img); ex, ey = c._eyes[1][0], c._eyes[1][1]
            gd.line([(hx - a * 1.0, hy - b * 0.55), (ex, ey), (hx + a * 1.0, hy + b * 0.1)], fill=INK, width=max(3, int(a * 0.03)))
            gd.ellipse((ex - a * 0.2, ey - a * 0.17, ex + a * 0.2, ey + a * 0.19), fill=(30, 28, 32, 255))
            W(G, roll=0.2, dist=0.03, k=0.4, clip=c._hm)
        elif name == 'eyemask':                         # superhero domino mask
            G, gd = _new(img); cc = col or hexc('#2b2b33'); (e0, e1) = c._eyes[0], c._eyes[1]; y = (e0[1] + e1[1]) / 2
            P = smooth([(e0[0] - a * 0.32, y - a * 0.05), (e0[0], y - a * 0.22), ((e0[0] + e1[0]) / 2, y - a * 0.08), (e1[0], y - a * 0.22), (e1[0] + a * 0.32, y - a * 0.05),
                        (e1[0] + a * 0.1, y + a * 0.2), ((e0[0] + e1[0]) / 2, y + a * 0.06), (e0[0] - a * 0.1, y + a * 0.2)], closed=True, n=6)
            gd.polygon(P, fill=cc)
            for e_ in (e0, e1): gd.ellipse((e_[0] - e_[2] * 1.05, e_[1] - e_[2] * 1.1, e_[0] + e_[2] * 1.05, e_[1] + e_[2] * 1.1), fill=(0, 0, 0, 0))
            W(G, edge=P + [P[0]], roll=0.3, dist=0.03, k=0.4)
            # put the eyes back on top
            for e_ in (e0, e1):
                G, gd = _new(img); gd.ellipse((e_[0] - e_[2], e_[1] - e_[2] * 1.1, e_[0] + e_[2], e_[1] + e_[2] * 1.1), fill=(255, 255, 255, 255), outline=INK, width=max(3, int(e_[2] * 0.22)))
                gd.ellipse((e_[0] - e_[2] * 0.4, e_[1] - e_[2] * 0.4, e_[0] + e_[2] * 0.4, e_[1] + e_[2] * 0.4), fill=INK); img.alpha_composite(G)
        elif name == 'ninja_mask':
            G, gd = _new(img); cc = col or hexc('#2b2b33')
            P = [(hx - a * 1.3, hy + b * 0.25)] + [(hx + a * u, hy + b * (0.22 - 0.04 * math.cos(u * 2))) for u in np.linspace(-1.2, 1.2, 12)] + [(hx + a * 1.3, hy + b * 1.3), (hx - a * 1.3, hy + b * 1.3)]
            gd.polygon(P, fill=cc)
            for u in np.linspace(-0.6, 0.6, 4): gd.line([(hx + u * a, hy + b * 0.35), (hx + u * a * 1.1, hy + b * 0.85)], fill=shade(cc, 1.6), width=max(2, int(a * 0.015)))
            W(G, roll=0.3, dist=0.03, k=0.4, clip=c._hm)
        elif name == 'horns':
            G, gd = _new(img); cc = col or hexc('#efe6d0')
            for s_ in (-1, 1):
                P = smooth([(hx + s_ * a * 0.55, hy - b * 0.85), (hx + s_ * a * 1.05, hy - b * 1.15), (hx + s_ * a * 1.15, hy - b * 1.6), (hx + s_ * a * 0.9, hy - b * 1.2), (hx + s_ * a * 0.4, hy - b * 0.95)], closed=True, n=6)
                gd.polygon(P, fill=cc); gd.line(P + [P[0]], fill=INK, width=int(c.ink_w * 0.8))
            W(G, roll=0.3, dist=0.03, k=0.4)
        elif name == 'halo':
            G, gd = _new(img); y = hy - b * 1.35
            gd.ellipse((hx - a * 0.75, y - b * 0.15, hx + a * 0.75, y + b * 0.15), outline=(250, 220, 90, 255), width=max(4, int(a * 0.07)))
            img.alpha_composite(G.filter(ImageFilter.GaussianBlur(a * 0.05))); img.alpha_composite(G)


# =====================================================================================  FACIAL HAIR & FACE EXTRAS
def _hairlike(c, img, P, col, rnd, strands_from=None, clip=True):
    a, b, lt = c.a, c.b, c.light
    _set(lt, rnd, a)
    G, gd = _new(img); gd.polygon(P, fill=col)
    if strands_from:
        for (x0, y0), (x1, y1) in strands_from:
            gd.line([(x0, y0), (x1, y1)], fill=shade(col, 0.6), width=max(2, int(a * 0.018)))
            gd.line([(x0 + lt[0] * a * 0.03, y0 + lt[1] * a * 0.03), ((x0 + x1) / 2 + lt[0] * a * 0.03, (y0 + y1) / 2 + lt[1] * a * 0.03)], fill=(255, 255, 255, 110), width=max(2, int(a * 0.012)))
    wear(img, G, lt, a, rnd, edge=P + [P[0]], ink_w=c.ink_w * 0.8, roll=0.35, lip=0.45, dist=0.03, k=0.35, clip=None, edge_color=INK)


def beard(c, img, rnd):
    if not c.beard: return
    a, b, hx, hy, f = c.a, c.b, c.hx, c.hy, c.facing
    col = c.beard_color or c.hair or hexc('#3a2a20')
    cx = hx + f * a * 0.42
    if c.beard == 'stubble':
        G, gd = _new(img); r2 = random.Random(5)
        for k in range(260):
            ang = r2.uniform(0.15, math.pi - 0.15); rr = r2.uniform(0.55, 0.98)
            x, y = hx + a * rr * math.cos(ang), hy + b * 0.1 + b * 0.9 * rr * math.sin(ang)
            gd.ellipse((x - a * 0.01, y - a * 0.01, x + a * 0.01, y + a * 0.01), fill=col[:3] + (150,))
        G.putalpha(ImageChops.multiply(G.getchannel('A'), c._hm)); img.alpha_composite(G); return
    if c.beard == 'goatee':
        P = smooth([(cx - a * 0.2, hy + b * 0.8), (cx, hy + b * 0.77), (cx + a * 0.2, hy + b * 0.8), (cx + a * 0.13, hy + b * 1.05), (cx, hy + b * 1.18), (cx - a * 0.13, hy + b * 1.05)], closed=True, n=6)
        _hairlike(c, img, P, col, rnd, [((cx + u * a * 0.15, hy + b * 0.75), (cx + u * a * 0.08, hy + b * 1.05)) for u in (-1, 0, 1)]); return
    long_ = c.beard == 'long'
    bot = hy + b * (1.75 if long_ else 1.18)
    P = smooth([(hx - a * 1.0, hy + b * 0.05), (hx - a * 0.9, hy + b * 0.5), (hx - a * 0.55, bot - b * 0.2), (cx, bot), (hx + a * 0.55, bot - b * 0.2), (hx + a * 0.9, hy + b * 0.5), (hx + a * 1.0, hy + b * 0.05),
                (hx + a * 0.88, hy + b * 0.28), (hx + a * 0.62, hy + b * 0.6), (cx + a * 0.3, hy + b * 0.5), (cx, hy + b * 0.44), (cx - a * 0.3, hy + b * 0.5),
                (hx - a * 0.62, hy + b * 0.6), (hx - a * 0.88, hy + b * 0.28)], closed=True, n=6)
    strands = [((cx + u * a * 0.6, hy + b * 0.55), (cx + u * a * 0.35, bot - b * 0.12)) for u in (-0.8, -0.4, 0, 0.4, 0.8)]
    _hairlike(c, img, P, col, rnd, strands)


def mustache(c, img, rnd):
    if not c.mustache: return
    a, b, hx, hy, f = c.a, c.b, c.hx, c.hy, c.facing
    col = c.beard_color or c.hair or hexc('#3a2a20'); cx, my = hx + f * a * 0.42, hy + b * 0.44
    if c.mustache == 'thin':
        G, gd = _new(img); stroke(gd, [(cx - a * 0.28, my + a * 0.04), (cx, my - a * 0.02), (cx + a * 0.28, my + a * 0.04)], a * 0.05, rnd, color=col); img.alpha_composite(G); return
    for s_ in (-1, 1):
        if c.mustache == 'handlebar':
            P = smooth([(cx, my - a * 0.05), (cx + s_ * a * 0.3, my - a * 0.04), (cx + s_ * a * 0.48, my - a * 0.2), (cx + s_ * a * 0.42, my - a * 0.05), (cx + s_ * a * 0.25, my + a * 0.07), (cx, my + a * 0.04)], closed=True, n=5)
        else:
            P = smooth([(cx, my - a * 0.07), (cx + s_ * a * 0.32, my - a * 0.06), (cx + s_ * a * 0.4, my + a * 0.1), (cx + s_ * a * 0.2, my + a * 0.09), (cx, my + a * 0.06)], closed=True, n=5)
        _hairlike(c, img, P, col, rnd, [((cx + s_ * a * 0.06, my - a * 0.03), (cx + s_ * a * 0.3, my + a * 0.05))])


def face_extras(c, img, rnd):
    a = c.a
    G, gd = _new(img)
    if c.cheeks:
        for ex, ey, rx, *_ in c._eyes:
            gd.ellipse((ex - a * 0.17, ey + a * 0.2, ex + a * 0.17, ey + a * 0.32), fill=(240, 120, 130, 90))
    if c.freckles:
        r2 = random.Random(2)
        for ex, ey, rx, *_ in c._eyes:
            for k in range(5):
                x, y = ex + r2.uniform(-0.15, 0.15) * a, ey + a * 0.26 + r2.uniform(-0.05, 0.05) * a
                gd.ellipse((x - a * 0.014, y - a * 0.014, x + a * 0.014, y + a * 0.014), fill=(170, 100, 70, 170))
    if c.cheeks or c.freckles: img.alpha_composite(G.filter(ImageFilter.GaussianBlur(a * 0.01)))
    if c.lashes:
        G, gd = _new(img)
        for ex, ey, rx, inner, _r, _b, op in c._eyes:
            if op < 0.12: continue
            ox_ = ex - inner * rx * 0.9; oy_ = ey - rx * 0.85
            for k in range(3):
                ang = -math.pi / 2 - inner * (0.5 + 0.35 * k)
                gd.line([(ox_ + inner * rx * 0.15 * k, oy_ + rx * 0.12 * k), (ox_ + inner * rx * 0.15 * k + math.cos(ang) * a * 0.09, oy_ + rx * 0.12 * k + math.sin(ang) * a * 0.09)], fill=INK, width=max(2, int(a * 0.02)))
        img.alpha_composite(G)


# =====================================================================================  PROPS (held, drawn with the figure)
def prop(c, layer, kind, hand, side, rnd):
    a, lt = c.a, c.light; x, y = hand; iw = c.ink_w * 0.7
    _set(lt, rnd, a)
    G, gd = _new(layer)
    O = lambda P: gd.line(P + [P[0]], fill=INK, width=max(2, int(iw)))
    if kind == 'sword':
        tip = (x + side * a * 0.35, y - a * 1.5); base_ = (x + side * a * 0.04, y - a * 0.2)
        dx, dy = tip[0] - base_[0], tip[1] - base_[1]; L = math.hypot(dx, dy); nx, ny = -dy / L, dx / L; wd = a * 0.07
        blade = [(base_[0] + nx * wd, base_[1] + ny * wd), (tip[0] + nx * wd * 0.3 - dx * 0.06, tip[1] + ny * wd * 0.3 - dy * 0.06), tip,
                 (tip[0] - nx * wd * 0.3 - dx * 0.06, tip[1] - ny * wd * 0.3 - dy * 0.06), (base_[0] - nx * wd, base_[1] - ny * wd)]
        gd.polygon(blade, fill=(205, 210, 220, 255)); gd.line([base_, tip], fill=(250, 252, 255, 255), width=max(2, int(a * 0.02))); O(blade)
        gd.line([(base_[0] + nx * a * 0.18, base_[1] + ny * a * 0.18), (base_[0] - nx * a * 0.18, base_[1] - ny * a * 0.18)], fill=(220, 175, 60, 255), width=max(3, int(a * 0.07)))
        stroke(gd, [(x, y + a * 0.06), base_], a * 0.07, rnd, color=(110, 70, 40, 255), taper=False); _dome(gd, x - side * a * 0.01, y + a * 0.09, a * 0.05, '#e3b23c', lt)
    elif kind == 'wand':
        tip = (x + side * a * 0.3, y - a * 0.75)
        stroke(gd, [(x, y + a * 0.05), tip], a * 0.05, rnd, color=(70, 44, 30, 255), taper=False)
        glow = Image.new('RGBA', layer.size, (0, 0, 0, 0)); ImageDraw.Draw(glow).ellipse((tip[0] - a * 0.25, tip[1] - a * 0.25, tip[0] + a * 0.25, tip[1] + a * 0.25), fill=(255, 230, 120, 120))
        layer.alpha_composite(glow.filter(ImageFilter.GaussianBlur(a * 0.1)))
        st = _star(tip[0], tip[1], a * 0.13); gd.polygon(st, fill=(255, 226, 90, 255)); O(st)
    elif kind == 'spatula':
        head = (x + side * a * 0.12, y - a * 0.65)
        stroke(gd, [(x, y + a * 0.08), head], a * 0.05, rnd, color=(40, 40, 46, 255), taper=False)
        P = [(head[0] - a * 0.13, head[1]), (head[0] + a * 0.13, head[1]), (head[0] + a * 0.15, head[1] - a * 0.28), (head[0] - a * 0.15, head[1] - a * 0.28)]
        gd.polygon(P, fill=(190, 196, 206, 255)); O(P)
        for k in range(3): gd.line((head[0] - a * 0.06 + k * a * 0.06, head[1] - a * 0.06, head[0] - a * 0.06 + k * a * 0.06, head[1] - a * 0.22), fill=(90, 94, 104, 255), width=max(2, int(a * 0.02)))
    elif kind == 'pan':
        cxp, cyp = x + side * a * 0.6, y - a * 0.05
        stroke(gd, [(x - side * a * 0.05, y), (cxp - side * a * 0.3, cyp)], a * 0.08, rnd, color=(40, 40, 46, 255), taper=False)
        gd.ellipse((cxp - a * 0.36, cyp - a * 0.16, cxp + a * 0.36, cyp + a * 0.16), fill=(48, 48, 56, 255), outline=INK, width=max(2, int(iw)))
        gd.ellipse((cxp - a * 0.28, cyp - a * 0.11, cxp + a * 0.28, cyp + a * 0.11), fill=(70, 70, 80, 255))
        gd.ellipse((cxp - a * 0.12, cyp - a * 0.06, cxp + a * 0.08, cyp + a * 0.05), fill=(250, 248, 240, 255)); gd.ellipse((cxp - a * 0.05, cyp - a * 0.03, cxp + a * 0.03, cyp + a * 0.03), fill=(250, 200, 60, 255))
    elif kind == 'book':
        P = [(x - a * 0.28, y - a * 0.42), (x + a * 0.28, y - a * 0.42), (x + a * 0.28, y + a * 0.1), (x - a * 0.28, y + a * 0.1)]
        gd.polygon([(px + side * a * 0.04, py + a * 0.03) for px, py in P], fill=(248, 244, 230, 255))
        gd.polygon(P, fill=(44, 108, 196, 255)); O(P)
        gd.rectangle((x - a * 0.2, y - a * 0.3, x + a * 0.2, y - a * 0.2), fill=(250, 220, 90, 255)); gd.line((x - a * 0.24, y - a * 0.42, x - a * 0.24, y + a * 0.1), fill=(30, 70, 140, 255), width=max(2, int(a * 0.03)))
    elif kind == 'hammer':
        top = (x + side * a * 0.1, y - a * 0.62)
        stroke(gd, [(x, y + a * 0.12), top], a * 0.07, rnd, color=(176, 122, 70, 255), taper=False)
        P = [(top[0] - a * 0.22, top[1] - a * 0.08), (top[0] + a * 0.2, top[1] - a * 0.08), (top[0] + a * 0.2, top[1] + a * 0.08), (top[0] - a * 0.22, top[1] + a * 0.08)]
        gd.polygon(P, fill=(150, 156, 168, 255)); O(P); gd.line((P[0][0], P[0][1] + a * 0.03, P[1][0], P[1][1] + a * 0.03), fill=(220, 224, 232, 255), width=max(2, int(a * 0.02)))
    elif kind == 'flashlight':
        d_ = side; P = [(x - a * 0.06, y - a * 0.06), (x + d_ * a * 0.42, y - a * 0.08), (x + d_ * a * 0.46, y - a * 0.13), (x + d_ * a * 0.56, y - a * 0.13), (x + d_ * a * 0.56, y + a * 0.09), (x + d_ * a * 0.46, y + a * 0.09), (x + d_ * a * 0.42, y + a * 0.05), (x - a * 0.06, y + a * 0.06)]
        beam = Image.new('RGBA', layer.size, (0, 0, 0, 0)); ImageDraw.Draw(beam).polygon([(x + d_ * a * 0.56, y - a * 0.12), (x + d_ * a * 2.2, y - a * 0.6), (x + d_ * a * 2.2, y + a * 0.6), (x + d_ * a * 0.56, y + a * 0.08)], fill=(255, 240, 170, 90))
        layer.alpha_composite(beam.filter(ImageFilter.GaussianBlur(a * 0.08)))
        gd.polygon(P, fill=(56, 56, 64, 255)); O(P); gd.rectangle((x + d_ * a * 0.53 - a * 0.02, y - a * 0.11, x + d_ * a * 0.53 + a * 0.02, y + a * 0.07), fill=(255, 245, 190, 255))
    elif kind == 'umbrella':
        top = (x + side * a * 0.1, y - a * 1.35); cc = hexc('#e2402c')
        stroke(gd, [(x, y + a * 0.15), top], a * 0.04, rnd, color=(50, 50, 56, 255), taper=False)
        gd.arc((x - a * 0.08, y + a * 0.05, x + a * 0.12, y + a * 0.25), 0, 180, fill=(50, 50, 56, 255), width=max(2, int(a * 0.035)))
        r = a * 1.0; P = [(top[0] + r * math.cos(t_), top[1] + r * 0.6 * math.sin(t_)) for t_ in np.linspace(math.pi, 2 * math.pi, 30)]
        P2 = P + [(top[0] + r * u, top[1] + a * 0.08 * abs(math.sin(u * 3 * math.pi))) for u in np.linspace(1, -1, 25)]
        gd.polygon(P2, fill=cc)
        for k in range(1, 6): u = -1 + k / 3; gd.line([(top[0], top[1] - r * 0.6), (top[0] + r * u * 0.98, top[1])], fill=shade(cc, 0.7), width=max(2, int(a * 0.02)))
        O(P2)
    elif kind == 'briefcase':
        P = [(x - a * 0.38, y + a * 0.1), (x + a * 0.38, y + a * 0.1), (x + a * 0.38, y + a * 0.55), (x - a * 0.38, y + a * 0.55)]
        gd.arc((x - a * 0.12, y - a * 0.04, x + a * 0.12, y + a * 0.18), 180, 360, fill=(60, 40, 24, 255), width=max(3, int(a * 0.045)))
        gd.rounded_rectangle((P[0][0], P[0][1], P[2][0], P[2][1]), radius=a * 0.05, fill=(120, 76, 40, 255), outline=INK, width=max(2, int(iw)))
        for s_ in (-1, 1): gd.rectangle((x + s_ * a * 0.22 - a * 0.04, y + a * 0.14, x + s_ * a * 0.22 + a * 0.04, y + a * 0.22), fill=(220, 180, 70, 255))
    elif kind == 'mic':
        top = (x + side * a * 0.12, y - a * 0.4)
        stroke(gd, [(x, y + a * 0.12), top], a * 0.08, rnd, color=(36, 36, 42, 255), taper=False)
        _dome(gd, top[0], top[1] - a * 0.08, a * 0.13, '#9aa0ac', lt)
        for k in range(-2, 3): gd.line((top[0] + k * a * 0.045, top[1] - a * 0.2, top[0] + k * a * 0.045, top[1] + a * 0.03), fill=(80, 84, 94, 140), width=max(1, int(a * 0.01)))
    elif kind == 'ball':
        cx_, cy_ = x + side * a * 0.18, y - a * 0.22; r = a * 0.3
        _dome(gd, cx_, cy_, r, '#f08a2a', lt, hi=90)
        gd.line((cx_ - r, cy_, cx_ + r, cy_), fill=INK, width=max(2, int(a * 0.02))); gd.line((cx_, cy_ - r, cx_, cy_ + r), fill=INK, width=max(2, int(a * 0.02)))
        gd.arc((cx_ - r * 1.6, cy_ - r, cx_ - r * 0.2, cy_ + r), -60, 60, fill=INK, width=max(2, int(a * 0.02))); gd.arc((cx_ + r * 0.2, cy_ - r, cx_ + r * 1.6, cy_ + r), 120, 240, fill=INK, width=max(2, int(a * 0.02)))
    elif kind == 'torch':
        top = (x + side * a * 0.1, y - a * 0.55)
        stroke(gd, [(x, y + a * 0.12), top], a * 0.08, rnd, color=(110, 70, 40, 255), taper=False)
        glow = Image.new('RGBA', layer.size, (0, 0, 0, 0)); ImageDraw.Draw(glow).ellipse((top[0] - a * 0.5, top[1] - a * 0.7, top[0] + a * 0.5, top[1] + a * 0.3), fill=(255, 170, 60, 110))
        layer.alpha_composite(glow.filter(ImageFilter.GaussianBlur(a * 0.15)))
        for sc_, cc in ((1.0, (240, 90, 40, 255)), (0.7, (255, 170, 50, 255)), (0.4, (255, 240, 150, 255))):
            P = smooth([(top[0] - a * 0.16 * sc_, top[1]), (top[0] - a * 0.1 * sc_, top[1] - a * 0.25 * sc_), (top[0] + a * 0.02, top[1] - a * 0.5 * sc_), (top[0] + a * 0.12 * sc_, top[1] - a * 0.22 * sc_), (top[0] + a * 0.16 * sc_, top[1])], closed=True, n=5)
            gd.polygon(P, fill=cc)
    elif kind == 'shield':
        cx_, cy_ = x + side * a * 0.05, y - a * 0.05; r = a * 0.5
        P = smooth([(cx_ - r, cy_ - r * 0.9), (cx_ + r, cy_ - r * 0.9), (cx_ + r * 0.9, cy_ + r * 0.3), (cx_, cy_ + r * 1.1), (cx_ - r * 0.9, cy_ + r * 0.3)], closed=True, n=6)
        gd.polygon(P, fill=(190, 196, 206, 255)); inner = [(px * 0.85 + cx_ * 0.15, py * 0.85 + cy_ * 0.15) for px, py in P]; gd.polygon(inner, fill=(44, 90, 180, 255))
        gd.polygon(_star(cx_, cy_ - r * 0.05, r * 0.4), fill=(250, 220, 90, 255)); O(P)
    elif kind == 'bag':
        P = [(x - a * 0.3, y + a * 0.15), (x + a * 0.3, y + a * 0.15), (x + a * 0.34, y + a * 0.8), (x - a * 0.34, y + a * 0.8)]
        gd.arc((x - a * 0.15, y - a * 0.05, x + a * 0.15, y + a * 0.3), 180, 360, fill=(150, 110, 70, 255), width=max(3, int(a * 0.03)))
        gd.polygon([(x + a * 0.05, y + a * 0.2), (x + a * 0.3, y - a * 0.3), (x + a * 0.38, y - a * 0.25), (x + a * 0.15, y + a * 0.2)], fill=(214, 160, 90, 255))
        gd.polygon(P, fill=(214, 180, 130, 255)); O(P); gd.line((x - a * 0.3, y + a * 0.25, x + a * 0.3, y + a * 0.25), fill=(170, 130, 90, 255), width=max(2, int(a * 0.02)))
    elif kind == 'flower':
        top = (x + side * a * 0.15, y - a * 0.6)
        stroke(gd, [(x, y + a * 0.1), top], a * 0.035, rnd, color=(60, 150, 70, 255), taper=False)
        gd.ellipse((x + side * a * 0.04, y - a * 0.35, x + side * a * 0.2, y - a * 0.27), fill=(80, 170, 80, 255))
        for k in range(6): ang = 2 * math.pi * k / 6; _dome(gd, top[0] + a * 0.12 * math.cos(ang), top[1] + a * 0.12 * math.sin(ang), a * 0.1, '#f06a8a', lt, hi=110)
        _dome(gd, top[0], top[1], a * 0.07, '#f2c23a', lt)
    elif kind == 'pizza':
        P = [(x - a * 0.05, y + a * 0.05), (x + side * a * 0.6, y - a * 0.35), (x + side * a * 0.42, y - a * 0.55)]
        gd.polygon(P, fill=(250, 200, 80, 255)); gd.line([P[1], P[2]], fill=(200, 130, 60, 255), width=max(3, int(a * 0.07))); O(P)
        for t_ in (0.4, 0.65): px, py = P[0][0] + (P[1][0] + P[2][0] - 2 * P[0][0]) / 2 * t_, P[0][1] + (P[1][1] + P[2][1] - 2 * P[0][1]) / 2 * t_; gd.ellipse((px - a * 0.05, py - a * 0.05, px + a * 0.05, py + a * 0.05), fill=(200, 50, 40, 255))
    elif kind == 'broom':
        bot = (x + side * a * 0.2, y + a * 0.9); top = (x - side * a * 0.12, y - a * 0.8)
        stroke(gd, [top, bot], a * 0.05, rnd, color=(176, 122, 70, 255), taper=False)
        P = [(bot[0] - a * 0.1, bot[1] - a * 0.05), (bot[0] + a * 0.1, bot[1] - a * 0.05), (bot[0] + a * 0.25, bot[1] + a * 0.35), (bot[0] - a * 0.25, bot[1] + a * 0.35)]
        gd.polygon(P, fill=(220, 180, 90, 255))
        for k in range(8): t_ = k / 7; gd.line((bot[0] - a * 0.08 + a * 0.16 * t_, bot[1], bot[0] - a * 0.23 + a * 0.46 * t_, bot[1] + a * 0.34), fill=(170, 130, 60, 255), width=max(2, int(a * 0.012)))
        O(P)
    elif kind == 'bread':                                 # a round-ended loaf held in the hand: golden crust, scored top, floury highlight
        cx_, cy_ = x + side * a * 0.12, y - a * 0.1; rx_, ry_ = a * 0.42, a * 0.22
        L = [(cx_ + rx_ * math.cos(t) * (1 + 0.04 * math.sin(3 * t)), cy_ + ry_ * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 40)]
        gd.polygon(L, fill=(196, 132, 62, 255))
        gd.polygon([(cx_ + rx_ * 0.92 * math.cos(t), cy_ - ry_ * 0.25 + ry_ * 0.7 * math.sin(t)) for t in np.linspace(math.pi, 2 * math.pi, 20)], fill=(222, 164, 84, 255))
        for k in range(3):
            ox = cx_ + (k - 1) * rx_ * 0.5; gd.line((ox - rx_ * 0.12, cy_ + ry_ * 0.05, ox + rx_ * 0.14, cy_ - ry_ * 0.55), fill=(150, 92, 40, 255), width=max(2, int(a * 0.03)))
            gd.line((ox - rx_ * 0.1, cy_ + ry_ * 0.0, ox + rx_ * 0.12, cy_ - ry_ * 0.5), fill=(245, 222, 170, 255), width=max(1, int(a * 0.012)))
        O(L)
    elif kind == 'staff':                                 # a tall walking stick of rough wood with a knot and a cloth bundle tied at the top
        top = (x + side * a * 0.05, y - a * 1.55); bot = (x - side * a * 0.04, y + a * 1.6)
        stroke(gd, [top, bot], a * 0.075, rnd, color=(122, 82, 46, 255), taper=False)
        gd.line([(top[0] + a * 0.02, top[1] + a * 0.1), (bot[0] + a * 0.02, bot[1])], fill=(168, 120, 72, 255), width=max(2, int(a * 0.018)))
        _dome(gd, (top[0] + bot[0]) / 2, (top[1] + bot[1]) / 2 - a * 0.4, a * 0.05, '#6a4426', lt)
        bx_, by_ = top[0] - side * a * 0.05, top[1] + a * 0.12; B = [(bx_ + a * 0.2 * math.cos(t), by_ + a * 0.17 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 24)]
        gd.polygon(B, fill=(200, 70, 52, 255)); gd.line([(bx_ - a * 0.18, by_ - a * 0.05), (bx_ + a * 0.18, by_ + a * 0.06)], fill=(240, 220, 200, 255), width=max(2, int(a * 0.02))); O(B)
    elif kind == 'plant':                                 # a potted office plant hugged in the hand: terracotta pot, a bushy crown of leaves
        px_, py_ = x + side * a * 0.06, y - a * 0.02; pw = a * 0.24
        pot = [(px_ - pw, py_ - a * 0.18), (px_ + pw, py_ - a * 0.18), (px_ + pw * 0.75, py_ + a * 0.24), (px_ - pw * 0.75, py_ + a * 0.24)]
        gd.polygon(pot, fill=(196, 104, 62, 255)); gd.polygon([(px_ - pw * 1.06, py_ - a * 0.24), (px_ + pw * 1.06, py_ - a * 0.24), (px_ + pw * 1.06, py_ - a * 0.14), (px_ - pw * 1.06, py_ - a * 0.14)], fill=(214, 124, 78, 255))
        gd.line((px_ - pw * 0.6, py_ + a * 0.2, px_ - pw * 0.35, py_ - a * 0.12), fill=(166, 82, 48, 255), width=max(2, int(a * 0.02))); O(pot)
        for k in range(9):                                # leaves fan out of the pot, each with a midrib
            ang = -math.pi / 2 + (k - 4) * 0.32 + rnd.uniform(-0.08, 0.08); ln_ = a * (0.42 + 0.14 * math.cos((k - 4) * 0.5)); bx_, by_ = px_ + (k - 4) * a * 0.025, py_ - a * 0.22
            tx_, ty_ = bx_ + math.cos(ang) * ln_, by_ + math.sin(ang) * ln_; nx_, ny_ = -math.sin(ang) * a * 0.07, math.cos(ang) * a * 0.07
            Lf = [(bx_, by_), ((bx_ + tx_) / 2 + nx_, (by_ + ty_) / 2 + ny_), (tx_, ty_), ((bx_ + tx_) / 2 - nx_, (by_ + ty_) / 2 - ny_)]
            gd.polygon(Lf, fill=((58, 132, 70, 255) if k % 2 else (84, 160, 82, 255))); gd.line([(bx_, by_), (tx_, ty_)], fill=(150, 200, 120, 255), width=max(1, int(a * 0.012))); O(Lf)
    elif kind == 'blueprint':                             # a rolled-up blueprint tube held across the hand, blue paper with white lines
        p0 = (x - side * a * 0.32, y + a * 0.12); p1 = (x + side * a * 0.42, y - a * 0.3); dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dy); nx, ny = -dy / L * a * 0.08, dx / L * a * 0.08
        R = [(p0[0] + nx, p0[1] + ny), (p1[0] + nx, p1[1] + ny), (p1[0] - nx, p1[1] - ny), (p0[0] - nx, p0[1] - ny)]
        gd.polygon(R, fill=(52, 98, 176, 255)); gd.line([(p0[0] + nx * 0.4, p0[1] + ny * 0.4), (p1[0] + nx * 0.4, p1[1] + ny * 0.4)], fill=(120, 168, 230, 255), width=max(2, int(a * 0.02)))
        for t_ in (0.3, 0.55, 0.8): cx_, cy_ = p0[0] + dx * t_, p0[1] + dy * t_; gd.line([(cx_ + nx, cy_ + ny), (cx_ - nx, cy_ - ny)], fill=(236, 242, 250, 255), width=max(1, int(a * 0.012)))
        E1 = [(p1[0] + nx * math.cos(t) + dx / L * a * 0.03 * math.sin(t), p1[1] + ny * math.cos(t) + dy / L * a * 0.03 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 16)]
        gd.polygon(E1, fill=(226, 236, 250, 255)); O(R); O(E1)
    elif kind == 'sledge':                                # a heavy sledgehammer resting on the shoulder side: long handle, steel block head
        top = (x + side * a * 0.18, y - a * 1.05); stroke(gd, [(x - side * a * 0.04, y + a * 0.35), top], a * 0.07, rnd, color=(150, 104, 58, 255), taper=False)
        hx_, hy_ = top; H_ = [(hx_ - a * 0.3, hy_ - a * 0.14), (hx_ + a * 0.3, hy_ - a * 0.14), (hx_ + a * 0.3, hy_ + a * 0.14), (hx_ - a * 0.3, hy_ + a * 0.14)]
        gd.polygon(H_, fill=(104, 110, 122, 255)); gd.line([(hx_ - a * 0.26, hy_ - a * 0.08), (hx_ + a * 0.26, hy_ - a * 0.08)], fill=(186, 192, 204, 255), width=max(2, int(a * 0.025))); O(H_)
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
    elif kind == 'camera':
        P = (x - a * 0.3, y - a * 0.3, x + a * 0.3, y + a * 0.05)
        gd.rounded_rectangle(P, radius=a * 0.05, fill=(46, 46, 54, 255), outline=INK, width=max(2, int(iw)))
        _dome(gd, x, y - a * 0.12, a * 0.13, '#5a6a80', lt, hi=230); gd.rectangle((x - a * 0.25, y - a * 0.38, x - a * 0.1, y - a * 0.3), fill=(46, 46, 54, 255))
    elif kind == 'magnifier':
        cx_, cy_ = x + side * a * 0.38, y - a * 0.38; r = a * 0.24
        stroke(gd, [(x, y + a * 0.06), (cx_ - side * r * 0.7, cy_ + r * 0.7)], a * 0.07, rnd, color=(110, 70, 40, 255), taper=False)
        gd.ellipse((cx_ - r, cy_ - r, cx_ + r, cy_ + r), fill=(200, 230, 250, 120), outline=(60, 60, 66, 255), width=max(3, int(a * 0.05)))
        gd.arc((cx_ - r * 0.7, cy_ - r * 0.7, cx_ + r * 0.5, cy_ + r * 0.5), 200, 250, fill=(255, 255, 255, 220), width=max(2, int(a * 0.03)))
    elif kind == 'guitar':
        cx_, cy_ = x - side * a * 0.15, y + a * 0.15
        neck_end = (x + side * a * 1.0, y - a * 0.65)
        stroke(gd, [(cx_, cy_), neck_end], a * 0.08, rnd, color=(90, 56, 30, 255), taper=False)
        gd.rectangle((neck_end[0] - a * 0.08, neck_end[1] - a * 0.1, neck_end[0] + a * 0.08, neck_end[1] + a * 0.08), fill=(60, 36, 20, 255))
        for (ox_, oy_, r) in ((0, 0.1, 0.38), (side * 0.25, -0.18, 0.28)):
            gd.ellipse((cx_ + ox_ * a - r * a, cy_ + oy_ * a - r * a, cx_ + ox_ * a + r * a, cy_ + oy_ * a + r * a), fill=(226, 120, 50, 255), outline=INK, width=max(2, int(iw)))
        gd.ellipse((cx_ + side * a * 0.12 - a * 0.09, cy_ - a * 0.07 - a * 0.09, cx_ + side * a * 0.12 + a * 0.09, cy_ - a * 0.07 + a * 0.09), fill=(40, 24, 14, 255))
        for k in (-1, 0, 1): gd.line((cx_ - side * a * 0.05 + k * a * 0.02, cy_ + a * 0.15, neck_end[0] + k * a * 0.02, neck_end[1]), fill=(240, 236, 220, 200), width=max(1, int(a * 0.008)))
    elif kind == 'pitchfork':
        top = (x + side * a * 0.12, y - a * 1.1); bot = (x - side * a * 0.04, y + a * 0.8)
        stroke(gd, [bot, top], a * 0.05, rnd, color=(176, 122, 70, 255), taper=False)
        gd.line((top[0] - a * 0.18, top[1], top[0] + a * 0.18, top[1]), fill=(150, 156, 168, 255), width=max(3, int(a * 0.04)))
        for k in (-1, 0, 1): gd.line((top[0] + k * a * 0.17, top[1], top[0] + k * a * 0.17, top[1] - a * 0.35), fill=(150, 156, 168, 255), width=max(3, int(a * 0.035)))
    elif kind == 'paintbrush':
        tip = (x + side * a * 0.3, y - a * 0.55)
        stroke(gd, [(x - side * a * 0.04, y + a * 0.12), tip], a * 0.05, rnd, color=(200, 60, 50, 255), taper=False)
        gd.ellipse((tip[0] - a * 0.06, tip[1] - a * 0.14, tip[0] + a * 0.06, tip[1] + a * 0.02), fill=(40, 120, 220, 255), outline=INK)
    elif kind == 'palette':
        cx_, cy_ = x + side * a * 0.2, y; P = smooth([(cx_ - a * 0.4, cy_ - a * 0.15), (cx_, cy_ - a * 0.28), (cx_ + a * 0.42, cy_ - a * 0.1), (cx_ + a * 0.35, cy_ + a * 0.22), (cx_ - a * 0.3, cy_ + a * 0.24)], closed=True, n=6)
        gd.polygon(P, fill=(214, 170, 110, 255)); O(P)
        for k, cc in enumerate([(220, 50, 50), (250, 200, 40), (40, 120, 220), (60, 170, 80), (240, 240, 235)]):
            ang = 3.6 + k * 0.55; gd.ellipse((cx_ + a * 0.26 * math.cos(ang) - a * 0.06, cy_ + a * 0.12 * math.sin(ang) - a * 0.05, cx_ + a * 0.26 * math.cos(ang) + a * 0.06, cy_ + a * 0.12 * math.sin(ang) + a * 0.05), fill=cc + (255,))
    elif kind == 'scepter':
        top = (x + side * a * 0.15, y - a * 0.9)
        stroke(gd, [(x - side * a * 0.03, y + a * 0.25), top], a * 0.06, rnd, color=(220, 175, 60, 255), taper=False)
        _dome(gd, top[0], top[1] - a * 0.08, a * 0.14, '#c93a32', lt, hi=230)
        gd.polygon(_star(top[0], top[1] - a * 0.28, a * 0.08), fill=(240, 200, 70, 255))
    elif kind == 'tray':
        cy_ = y - a * 0.08; gd.ellipse((x - a * 0.5, cy_ - a * 0.08, x + a * 0.5, cy_ + a * 0.08), fill=(200, 204, 214, 255), outline=INK, width=max(2, int(iw)))
        gd.polygon([(x - a * 0.1, cy_ - a * 0.05), (x + a * 0.1, cy_ - a * 0.05), (x + a * 0.13, cy_ - a * 0.45), (x - a * 0.13, cy_ - a * 0.45)], fill=(210, 235, 250, 160), outline=INK)
        gd.polygon([(x - a * 0.105, cy_ - a * 0.2), (x + a * 0.105, cy_ - a * 0.2), (x + a * 0.12, cy_ - a * 0.38), (x - a * 0.12, cy_ - a * 0.38)], fill=(240, 120, 60, 200))
    elif kind == 'letter':
        P = [(x - a * 0.3, y - a * 0.35), (x + a * 0.3, y - a * 0.35), (x + a * 0.3, y + a * 0.05), (x - a * 0.3, y + a * 0.05)]
        gd.polygon(P, fill=(250, 246, 232, 255)); O(P); gd.line([P[0], (x, y - a * 0.12), P[1]], fill=INK, width=max(2, int(iw * 0.8)))
        gd.rectangle((x + a * 0.14, y - a * 0.3, x + a * 0.26, y - a * 0.18), fill=(200, 50, 50, 255))
    elif kind == 'flask':
        cx_, cy_ = x + side * a * 0.12, y - a * 0.3; r = a * 0.25
        gd.ellipse((cx_ - r, cy_ - r, cx_ + r, cy_ + r), fill=(220, 240, 250, 150), outline=INK, width=max(2, int(iw)))
        gd.chord((cx_ - r * 0.92, cy_ - r * 0.92, cx_ + r * 0.92, cy_ + r * 0.92), 10, 170, fill=(110, 220, 120, 230))
        gd.rectangle((cx_ - a * 0.07, cy_ - r - a * 0.25, cx_ + a * 0.07, cy_ - r + a * 0.02), fill=(220, 240, 250, 150), outline=INK, width=max(2, int(iw)))
        for k in range(3): gd.ellipse((cx_ - a * 0.08 + k * a * 0.07, cy_ + a * 0.02 - k * a * 0.06, cx_ - a * 0.05 + k * a * 0.07, cy_ + a * 0.05 - k * a * 0.06), fill=(240, 255, 240, 230))
    elif kind == 'mug':
        x0, y0 = x - a * 0.1 + side * a * 0.08, y - a * 0.32; cw, ch_ = a * 0.3, a * 0.34
        gd.arc((x0 + (cw if side > 0 else -a * 0.18), y0 + a * 0.06, x0 + (cw + a * 0.18 if side > 0 else 0), y0 + a * 0.26), -90 if side > 0 else 90, 90 if side > 0 else 270, fill=INK, width=max(3, int(a * 0.04)))
        gd.rounded_rectangle((x0, y0, x0 + cw, y0 + ch_), radius=a * 0.04, fill=(240, 90, 70, 255), outline=INK, width=max(2, int(iw)))
        for k in range(2): stroke(gd, [(x0 + cw * (0.3 + 0.35 * k), y0 - a * 0.05), (x0 + cw * (0.2 + 0.35 * k), y0 - a * 0.2), (x0 + cw * (0.35 + 0.35 * k), y0 - a * 0.32)], a * 0.02, rnd, color=(255, 255, 255, 140))
    elif kind == 'fish':
        cx_, cy_ = x + side * a * 0.4, y + a * 0.05
        P = smooth([(cx_ - side * a * 0.45, cy_), (cx_, cy_ - a * 0.18), (cx_ + side * a * 0.35, cy_), (cx_, cy_ + a * 0.18)], closed=True, n=6)
        gd.polygon(P, fill=(120, 170, 210, 255)); O(P)
        gd.polygon([(cx_ - side * a * 0.42, cy_), (cx_ - side * a * 0.65, cy_ - a * 0.17), (cx_ - side * a * 0.65, cy_ + a * 0.17)], fill=(100, 150, 190, 255))
        gd.ellipse((cx_ + side * a * 0.18 - a * 0.03, cy_ - a * 0.06, cx_ + side * a * 0.18 + a * 0.03, cy_), fill=INK)
    elif kind.startswith('sign'):
        txt = kind.split(':', 1)[1] if ':' in kind else 'HI!'
        top = (x, y - a * 1.0)
        stroke(gd, [(x, y + a * 0.2), top], a * 0.06, rnd, color=(176, 122, 70, 255), taper=False)
        P = (top[0] - a * 0.55, top[1] - a * 0.45, top[0] + a * 0.55, top[1] + a * 0.05)
        gd.rectangle(P, fill=(250, 246, 232, 255), outline=INK, width=max(2, int(iw)))
        gd.text((top[0], top[1] - a * 0.2), txt, fill=(200, 50, 50, 255), font=_font(a * 0.22), anchor='mm')
    else:
        return
    wear(layer, G, lt, a, rnd, roll=0.3, lip=0.4, shadow=False, ink_w=c.ink_w * 0.8)


# =====================================================================================  ROLES (any kind of person)
_SKINLESS_HAIR = ['#1d1d26', '#3a2a20', '#6b3a22', '#a0602a', '#d4692a', '#e0b050', '#c9cbd2']
_BRIGHT = ['#e2402c', '#2c7fd6', '#7a3fd0', '#e8508a', '#169a8a', '#f2a62c', '#3aa860', '#ff7a1a', '#43c6b8', '#c93a32']


def _p(r, xs): return r.choice(xs)


ROLES = {
    'chef': lambda r: dict(body='#f6f4ee', hat='chef', outfit=[('collar', '#f6f4ee'), ('double_buttons', '#2b2b33'), ('scarf', _p(r, ['#c93a32', '#2c7fd6']))],
                           props={'R': 'spatula', 'L': 'pan'}, mustache=_p(r, ['handlebar', 'bushy', None])),
    'firefighter': lambda r: dict(body=_p(r, ['#c93a32', '#2b2b33', '#c9a12c']), hat='hardhat', hat_color='#c93a32',
                                  outfit=[('collar',), ('zip',), ('reflective', '#f2d23a'), ('belt', '#2a1c14')], props={'R': 'flashlight'}),
    'police': lambda r: dict(body='#2c3a63', hat='peaked', hat_color='#22305a', outfit=[('collar',), ('buttons', '#e3b23c', 0.0), ('star', 0.5), ('radio', -0.5), ('belt', '#17161d')],
                             props={'R': 'flashlight'}),
    'doctor': lambda r: dict(body=_p(r, ['#a9c6dc', '#cfe3d8']), outfit=[('tie', _p(r, _BRIGHT)), ('coat', '#f8f8f6'), ('stethoscope',), ('lanyard',)], props={'L': 'clipboard'}),
    'nurse': lambda r: dict(body=_p(r, ['#43c6b8', '#e8508a', '#2c7fd6']), hat='nurse', outfit=[('collar',), ('pocket', -0.45, 0.4), ('lanyard',)], props={'R': 'clipboard'}),
    'astronaut': lambda r: dict(body='#f2f2ee', head_extras=['helmet'], outfit=[('zip',), ('patch', '#2c4a9a', -0.5), ('flag', 0.5), ('belt', '#9aa0aa', '#c9ccd4'), ('reflective', '#ff7a2a')],
                                props={'R': 'camera'}, shoes='#f2f2ee'),
    'pirate': lambda r: dict(body='#f2efe6', outfit=[('vstripes', '#c93a32'), ('vest', '#5a2e1c'), ('sash', '#c93a32'), ('belt', '#2a1c14', '#e3b23c')], hat='tricorne', hat_color='#2a2228',
                             head_extras=['eyepatch'], beard=_p(r, ['full', 'goatee']), props={'R': 'sword'}),
    'knight': lambda r: dict(body='#9aa3ae', outfit=[('chainmail',), ('armor',), ('sash', _p(r, ['#c93a32', '#2c4a9a']))], props={'R': 'sword', 'L': 'shield'}, shoes='#6a7078'),
    'wizard': lambda r: dict(body=_p(r, ['#5a3fb0', '#2c4a9a', '#169a8a']), outfit=[('robe', _p(r, ['#5a3fb0', '#2c4a9a']), '#e3b23c'), ('stars',)], hat='wizard', hat_color='#4a2f96',
                             beard='long', beard_color='#cfd1d9', hair='#cfd1d9', props={'R': 'wand'}),
    'king': lambda r: dict(body='#c93a32', outfit=[('cape', '#b0202a', '#f6f2ea'), ('sash', '#2c4a9a'), ('medal',), ('belt', '#2a1c14', '#e3b23c')], hat='crown',
                           beard='full', props={'R': 'scepter'}),
    'queen': lambda r: dict(body=_p(r, ['#7a3fd0', '#e8508a', '#2c7fd6']), outfit=[('cape', '#b0202a', '#f6f2ea'), ('skirt', '#5a2fb0'), ('necklace', '#e3b23c')], hat='crown',
                            lashes=True, cheeks=True, props={'R': 'scepter'}),
    'farmer': lambda r: dict(body=_p(r, ['#c93a32', '#2c7fd6']), outfit=[('plaid', '#2a1c14'), ('overalls', '#3a5fa0')], hat='cowboy', hat_color='#d9b36a',
                             beard=_p(r, ['stubble', None]), props={'R': 'pitchfork'}),
    'builder': lambda r: dict(body=_p(r, ['#2c7fd6', '#f2f2ee']), outfit=[('vest', '#ff7a1a'), ('reflective', '#f2f2ee'), ('toolbelt',)], hat='hardhat', hat_color='#f2c23a',
                              props={'R': 'hammer'}),
    'scientist': lambda r: dict(body=_p(r, _BRIGHT), outfit=[('turtleneck', '#2b2b33'), ('coat', '#f8f8f6'), ('pocket', 0.5, 0.35)], head_extras=['goggles'], props={'R': 'flask'}),
    'mail': lambda r: dict(body='#2c5fb0', hat='cap', hat_color='#2c4a8a', outfit=[('strap', '#7a4a24'), ('patch', '#c93a32', 0.45)], props={'R': 'letter'}),
    'waiter': lambda r: dict(body='#f6f4ee', outfit=[('vest', '#2b2b33'), ('bowtie', '#2b2b33'), ('buttons', '#2b2b33', 0.2)], mustache=_p(r, ['thin', None]), props={'R': 'tray'}),
    'rockstar': lambda r: dict(body='#2b2b33', outfit=[('stars', '#e8508a'), ('jacket', '#18181e'), ('belt', '#18181e', '#c8ccd6')], hair_style='side', props={'R': 'guitar'}),
    'athlete': lambda r: dict(body=_p(r, _BRIGHT), outfit=[('vstripes', '#f2f2ee'), ('number', '#f2f2ee', str(r.randint(2, 99)))], headband='#f2f2ee', props={'R': 'ball'}, shoes='#f2f2ee'),
    'sailor': lambda r: dict(body='#f2f2ee', outfit=[('collar', '#2c4a9a'), ('bowtie', '#c93a32'), ('stripes', '#f2f2ee', '#2c4a9a')], hat='sailor', hat_color='#2c4a9a', props={'R': 'fish'}),
    'cowboy': lambda r: dict(body=_p(r, ['#c93a32', '#2c7fd6', '#d9b36a']), outfit=[('plaid', '#2a1c14'), ('vest', '#7a4a24'), ('star', 0.5), ('belt', '#2a1c14', '#c8ccd6')],
                             hat='cowboy', hat_color='#9a6a3a', mustache='bushy', props={'R': 'mug'}),
    'ninja': lambda r: dict(body='#2b2b33', hat='bandana', hat_color='#2b2b33', head_extras=['ninja_mask'], outfit=[('sash', '#c93a32')], props={'R': 'sword'}, shoes='#2b2b33'),
    'student': lambda r: dict(body=_p(r, _BRIGHT), outfit=[('backpack', _p(r, _BRIGHT)), ('patch', '#f2c23a', 0.5)], props={'R': 'book'}, cheeks=True, age='kid'),
    'grandma': lambda r: dict(body=_p(r, ['#e8508a', '#7a3fd0', '#43c6b8']), outfit=[('dots',), ('jacket', '#f2e6c8'), ('necklace', '#e8e0d0')], hair='#d9dbe2', hair_style='bun',
                              cheeks=True, lashes=True, props={'R': 'mug'}, age='old'),
    'grandpa': lambda r: dict(body=_p(r, ['#3a5fa0', '#6a8a50']), outfit=[('jacket', '#8a6a4a'), ('tie', '#c93a32')], hat='fedora', hat_color='#6a5a4a',
                              mustache='bushy', beard_color='#e6e6ea', props={'R': 'book'}, age='old'),
    'business': lambda r: dict(body='#f6f4ee', outfit=[('tie', _p(r, _BRIGHT)), ('jacket', _p(r, ['#2b2b33', '#2c3a63', '#4a4a52']))], props={'R': 'briefcase'}),
    'artist': lambda r: dict(body=_p(r, _BRIGHT), outfit=[('apron', '#f2ede0'), ('dots', '#2c7fd6')], hat='beret', hat_color='#c93a32', mustache='thin', props={'R': 'paintbrush', 'L': 'palette'}),
    'gardener': lambda r: dict(body=_p(r, ['#f2c23a', '#e8508a']), outfit=[('overalls', '#3aa860')], hat='sunhat', hat_color='#e8d090', props={'R': 'flower'}),
    'detective': lambda r: dict(body='#f6f4ee', outfit=[('tie', '#7a2a2a'), ('coat', '#b89868'), ('belt', '#6a4a2a')], hat='fedora', hat_color='#6a5a4a', props={'R': 'magnifier'}),
    'superhero': lambda r: dict(body=_p(r, ['#2c5fd6', '#c93a32', '#169a8a']), outfit=[('cape', '#c93a32', '#901820'), ('emblem', '#c93a32', _p(r, list('SMQZ'))), ('belt', '#f2c23a', '#e3b23c')],
                                head_extras=['eyemask'], props={}),
    'teacher': lambda r: dict(body=_p(r, _BRIGHT), outfit=[('jacket', '#8a6a4a'), ('lanyard',)], props={'R': 'book'}),
    'pilot': lambda r: dict(body='#f6f4ee', outfit=[('tie', '#2b2b33'), ('jacket', '#22305a'), ('epaulettes',)], hat='peaked', hat_color='#22305a', props={}),
    'musician': lambda r: dict(body=_p(r, _BRIGHT), head_extras=['headphones'], outfit=[('stars',), ('jacket', '#2b2b33')], props={'R': 'mic'}),
    'clown': lambda r: dict(body='#f2c23a', outfit=[('dots', '#e2402c'), ('bowtie', '#2c7fd6')], hat='party', hat_color='#e8508a', cheeks=True, props={'R': 'balloon'}),
    'explorer': lambda r: dict(body='#c8b080', outfit=[('collar',), ('pocket', -0.45, 0.35), ('pocket', 0.45, 0.35), ('strap', '#7a4a24')], hat='sunhat', hat_color='#c8b080',
                               props={'R': 'torch'}),
}


def make(role, seed=0, age=None, **over):
    """A NEW character of any kind: role preset (or 'random') + per-seed variety in colours, head shape, hair,
    face details and facing. Combine/override anything: make('pirate', seed=4, hat='beanie', props={'R': 'mic'})."""
    from crabey_character import Crabey
    import zlib
    r = random.Random(zlib.crc32(f'{role}:{seed}'.encode()))
    if role == 'random': role = r.choice(sorted(ROLES))
    kw = ROLES[role](r)
    age = age or kw.pop('age', 'adult'); kw.pop('age', None)
    base = dict(hair=r.choice(_SKINLESS_HAIR), hair_style=r.choice(['fringe', 'side', 'slick', 'bun', 'fringe']), part=r.choice([-1, 1]),
                facing=r.uniform(-0.4, 0.4), head_w=r.uniform(430, 500), crown=r.uniform(0.05, 0.18), jaw=r.uniform(0.02, 0.12),
                chin=r.uniform(0.08, 0.2), square=r.uniform(1.95, 2.15), body_w=r.uniform(0.92, 1.25), shoes=r.choice(['#2a1c14', '#4a2e1c', '#2b2b33', '#c93a32']),
                freckles=r.random() < 0.15, seed=seed)
    if age == 'kid': base.update(height=2.55, body_h=0.85, head_w=r.uniform(470, 520), body_w=r.uniform(0.85, 1.0))
    if age == 'old': base.update(hair=r.choice(['#c9cbd2', '#e6e6ea', '#a7a9ae']))
    # personal variety, so two people with the same job never look alike: re-colour accents (the first outfit
    # piece is the uniform and keeps its colour), add one personal touch, vary facial hair and face marks
    outfit = list(kw.get('outfit', []))
    for i in range(1, len(outfit)):
        if r.random() < 0.6:
            outfit[i] = tuple(r.choice(_BRIGHT) if isinstance(v, str) and v.startswith('#') and k > 0 else v for k, v in enumerate(outfit[i]))
    kinds = {o[0] for o in outfit}
    touch = r.choice([('patch', r.choice(_BRIGHT), r.choice([-0.45, 0.45])), ('pocket', r.choice([-0.45, 0.45]), 0.4), ('flag', r.choice([-0.45, 0.45])),
                      ('medal', r.choice(_BRIGHT)), None])
    if touch and touch[0] not in kinds and not {'robe', 'armor', 'emblem'} & kinds: outfit.append(touch)
    kw['outfit'] = outfit
    if age != 'kid':
        kw.setdefault('mustache', r.choice([None, None, None, 'bushy', 'thin', 'handlebar']))
        if kw.get('mustache') is None and 'beard' not in kw: kw['beard'] = r.choice([None, None, None, 'stubble', 'goatee'])
    kw.setdefault('cheeks', r.random() < 0.25)
    base.update(kw); base.update(over)
    return Crabey(**base)


# =====================================================================================  NEW CAST EVERY STORY
import json, os, datetime
CAST_LOG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cast_log.json')


def _load_log():
    try:
        with open(CAST_LOG) as f: return json.load(f)
    except Exception: return []


def _signature(c):
    """what makes a character look like itself: colours, hat, hair, outfit pieces, props, face extras"""
    col = lambda v: '#%02x%02x%02x' % tuple(v[:3]) if v else None
    return '|'.join(str(x) for x in (col(c.body), c.hat, col(c.hat_color) if c.hat else None, col(c.hair), c.hair_style,
                                      ','.join(sorted(repr(i) for i in c.outfit)), ','.join(sorted(map(str, c.props.values()))),
                                      c.beard, c.mustache, ','.join(sorted(map(str, c.head_extras)))))


def new_cast(story, people, record=True):
    """Build a cast that has NEVER appeared in an earlier story (SKILL.md section 0).
    people: list of (name, role, overrides) - role is a ROLES key or 'random'; overrides go to make().
    Refuses names already used, and re-rolls the seed until the look (colours, hat, hair, outfit, props)
    differs from every logged character. Records the cast in cast_log.json (commit it to the repo)."""
    log = _load_log()
    used_names = {e['name'].lower() for e in log}
    used_sigs = {e['signature'] for e in log}
    used_seeds = {(e['role'], e['seed']) for e in log}
    cast, new = {}, []
    for name, role, over in people:
        if name.lower() in used_names: raise ValueError(f'name {name!r} was used in an earlier story; pick a new name')
        r = random.Random(f'{story}:{name}')
        for _ in range(500):
            seed = r.randint(1, 10 ** 6)
            if (role, seed) in used_seeds: continue
            c = make(role, seed=seed, **dict(over or {}))
            sig = _signature(c)
            same_role = [x for x in cast.values() if getattr(x, '_role', None) == role]
            too_close = any(x.hair == c.hair or abs(x.head_w - c.head_w) < 15 or x.mustache == c.mustache and x.beard == c.beard and x.body == c.body
                            for x in same_role) if same_role and role != 'random' else False
            if sig not in used_sigs and sig not in {e['signature'] for e in new} and not too_close: break
        else:
            raise RuntimeError(f'could not find a fresh look for {name}; vary the overrides')
        c._role = role; cast[name] = c; used_names.add(name.lower())
        new.append(dict(story=story, date=str(datetime.date.today()), name=name, role=role, seed=seed, overrides=repr(over or {}), signature=sig))
    if record:
        with open(CAST_LOG, 'w') as f: json.dump(log + new, f, indent=1)
    return cast
