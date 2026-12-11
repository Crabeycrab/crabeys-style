# Hair and clothes in the look of the user's reference short about AI and nuclear power (2026-12-11, "look at their
# hairs and clothes, make it like theirs"), plugged into the Crabey tool at import time.
#   Hair is a real VOLUME on top of the head, bigger than the skull and over its outline, with its own ink, many fine
#   strand lines, a darker underside and a soft sheen:
#     'long'   - a side-parted fringe swept across the forehead, the mass falling BEHIND the body to mid-torso
#     'curls'  - a tight cap of small round curls with a bumpy silhouette (each curl shaded)
#     'bunback'- hair swept back with strands, a round bun on top with a hair tie, one loose strand
#     'crop'   - a short neat crop with a side part (men)
#   Clothes fill the whole bean as real fabric, layered:
#     'buffalo' - bold two-colour plaid with a third crossing tone and a twill grain
#     'heather' - grey knit with a speckled heather grain
#     'gingham' - small check (blue-white)
#     'quilted' - an open vest with a diamond quilting pattern, piping, stitched seams
#     'denim'   - an open denim jacket: weave grain, contrast stitching, a collar, a chest pocket, a star patch
#     'hivis'   - a hi-vis vest: neon fabric, two silver reflective bands with a grey core, a zip line
#   Legs can be jeans: `jeans='#9ab8dc'` draws each leg as a thin outlined tube in that colour, like the reference.
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import crabey_character as CC
import crabey_wardrobe as CW
from crabey_wardrobe import hexc, shade, smooth, stroke
INK = CC.INK

# ------------------------------------------------------------------------------------------------ clothes
_og = CW.garment
def garment(w, kind, args):
    a, wrap, band, put, new, A = w.a, w.wrap, w.band, w.put, w.new, w.A
    col = hexc(args[0]) if args and isinstance(args[0], str) and args[0].startswith('#') else None
    rnd = random.Random(len(kind) * 31 + 7)
    if kind == 'buffalo':          # bold buffalo / tartan check over the whole bean
        c1 = col or (200, 40, 36, 255); c2 = hexc(args[1]) if len(args) > 1 else (24, 20, 22, 255)
        G, gd = new(); gd.polygon(band(-1.4, 1.4, 0, 1.02), fill=c1)
        n = 7
        for i in range(-n, n + 1):
            u0 = i / n * 1.3
            if i % 2 == 0: gd.polygon(band(u0, u0 + 1.3 / n, 0, 1.02, 3), fill=c2[:3] + (150,))
        for j in range(9):
            v0 = j / 9
            if j % 2 == 0: gd.polygon(band(-1.4, 1.4, v0, v0 + 1 / 9, 24), fill=c2[:3] + (150,))
        for i in range(-n, n + 1):   # thin crossing lines
            u = i / n * 1.3 + 0.65 / n; gd.line([wrap(u, v) for v in np.linspace(0, 1, 20)], fill=shade(c1, 1.35)[:3] + (110,), width=A(0.01))
        grain(G, a, 0.06, diag=True); put(G, shade=True, ink=0.0, auto_ink=False, roll=0.08, shadow=False); return True
    if kind == 'heather':          # speckled knit
        c = col or (150, 154, 162, 255); G, gd = new(); gd.polygon(band(-1.4, 1.4, 0, 1.02), fill=c)
        r = random.Random(3)
        for _ in range(int(9000 * (a / 220) ** 2)):
            u, v = r.uniform(-1.3, 1.3), r.uniform(0, 1); x, y = wrap(u, v); s_ = a * 0.012
            gd.ellipse((x - s_, y - s_ * 0.6, x + s_, y + s_ * 0.6), fill=shade(c, r.choice([0.6, 0.75, 1.3, 1.45]))[:3] + (200,))
        put(G, shade=True, auto_ink=False, roll=0.08, shadow=False); return True
    if kind == 'gingham':
        c = col or (70, 120, 200, 255); G, gd = new(); gd.polygon(band(-1.4, 1.4, 0, 1.02), fill=(246, 246, 244, 255))
        n = 16
        for i in range(-n, n + 1):
            if i % 2 == 0: gd.polygon(band(i / n * 1.3, (i + 1) / n * 1.3, 0, 1.02, 2), fill=c[:3] + (130,))
        for j in range(22):
            if j % 2 == 0: gd.polygon(band(-1.4, 1.4, j / 22, (j + 1) / 22, 20), fill=c[:3] + (130,))
        grain(G, a, 0.04); put(G, shade=True, auto_ink=False, roll=0.08, shadow=False); return True
    if kind in ('quilted', 'denim', 'hivis'):
        c = col or {'quilted': (110, 122, 60, 255), 'denim': (52, 92, 132, 255), 'hivis': (255, 132, 26, 255)}[kind]
        inner = 0.2 if kind != 'hivis' else 0.2
        for sgn in (-1, 1):
            G, gd = new()
            o_ = [wrap(sgn * (1.32 - 0.04 * i / 24), i / 24) for i in range(25)]
            in_ = [wrap(sgn * (inner + 0.2 * (1 - i / 24) ** 1.5), i / 24) for i in range(25)][::-1]
            poly = o_ + [wrap(sgn * 0.35, 1.03)] + in_; gd.polygon(poly, fill=c)
            mask = Image.new('L', G.size, 0); ImageDraw.Draw(mask).polygon(poly, fill=255)
            if kind == 'quilted':        # diamond quilting: two sets of diagonal stitched seams, puffy cells
                L = Image.new('RGBA', G.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(L)
                for k in range(-14, 15):
                    for s2 in (-1, 1):
                        pts = [wrap(sgn * 0.0 + (k * 0.11 + s2 * v * 0.9), v) for v in np.linspace(0, 1, 30)]
                        pts = [p for p in pts]
                        ld.line(pts, fill=shade(c, 0.62)[:3] + (230,), width=A(0.014))
                        ld.line([(x + a * 0.012, y + a * 0.012) for x, y in pts], fill=shade(c, 1.3)[:3] + (120,), width=A(0.008))
                L.putalpha(ImageChops.multiply(L.getchannel('A'), mask)); G.alpha_composite(L)
                gd.line(in_, fill=shade(c, 0.45), width=A(0.05))                       # piping along the opening
            if kind == 'denim':
                grain(G, a, 0.1, diag=True, mask=mask)
                w.stitches(ImageDraw.Draw(G), [(x - sgn * a * 0.06, y) for x, y in in_], col=(232, 196, 120, 230), w=A(0.012))
                w.stitches(ImageDraw.Draw(G), [wrap(sgn * (0.5 + 0.02 * k), 0.62) for k in range(26)], col=(232, 196, 120, 230), w=A(0.012))
                px, py = wrap(sgn * 0.62, 0.26); pw, ph = a * 0.22, a * 0.2
                gd.rounded_rectangle((px - pw, py - ph, px + pw, py + ph), radius=a * 0.03, fill=shade(c, 0.92), outline=INK, width=A(0.018))
                w.stitches(ImageDraw.Draw(G), [(px - pw * 0.85, py - ph * 0.5), (px + pw * 0.85, py - ph * 0.5)], col=(232, 196, 120, 230), w=A(0.01))
                cl = [wrap(sgn * (inner + 0.2), 0.0), wrap(sgn * 0.62, -0.02), wrap(sgn * 0.45, 0.14), wrap(sgn * (inner + 0.13), 0.2)]
                gd.polygon(cl, fill=shade(c, 0.85)); gd.line(cl + [cl[0]], fill=INK, width=A(0.02))
                if sgn < 0:
                    sx, sy = wrap(-0.68, 0.45); r = a * 0.1
                    star = [(sx + (r if k % 2 == 0 else r * 0.45) * math.cos(-math.pi / 2 + k * math.pi / 5), sy + (r if k % 2 == 0 else r * 0.45) * math.sin(-math.pi / 2 + k * math.pi / 5)) for k in range(10)]
                    gd.ellipse((sx - r * 1.35, sy - r * 1.35, sx + r * 1.35, sy + r * 1.35), fill=(30, 52, 92, 255), outline=(240, 236, 220, 255), width=A(0.014))
                    gd.polygon(star, fill=(246, 244, 236, 255))
            if kind == 'hivis':
                for vv in (0.42, 0.68):
                    bp = [wrap(sgn * (inner + 0.02 + 1.28 * i / 16), vv) for i in range(17)] + [wrap(sgn * (inner + 0.02 + 1.28 * (16 - i) / 16), vv + 0.075) for i in range(17)]
                    gd.polygon(bp, fill=(214, 220, 226, 255))
                    cp = [wrap(sgn * (inner + 0.02 + 1.28 * i / 16), vv + 0.025) for i in range(17)] + [wrap(sgn * (inner + 0.02 + 1.28 * (16 - i) / 16), vv + 0.05) for i in range(17)]
                    gd.polygon(cp, fill=(150, 156, 166, 255))
                gd.line(in_, fill=shade(c, 0.6), width=A(0.03))
                grain(G, a, 0.05, mask=mask)
            put(G, edge=in_, ink=0.9, dist=0.06, blur=0.04, k=0.55)
        return True
    return _og(w, kind, args)
def grain(G, a, k, diag=False, mask=None):
    """fine woven texture over a garment layer (twill diagonals or plain weave), kept inside its alpha"""
    W_, H_ = G.size; r = random.Random(11); L = Image.new('L', (W_, H_), 128); d = ImageDraw.Draw(L); step = max(3, int(a * 0.03))
    for x in range(-H_, W_, step):
        d.line((x, 0, x + H_, H_) if diag else (x, 0, x, H_), fill=r.choice([110, 140, 120, 135]), width=max(1, step // 3))
    L = L.filter(ImageFilter.GaussianBlur(0.6)); arr = np.asarray(G).astype(np.float32); t = (np.asarray(L, np.float32) - 128) / 128 * k
    if mask is not None: t *= np.asarray(mask, np.float32) / 255
    arr[..., :3] *= (1 + t)[..., None]; G.paste(Image.fromarray(arr.clip(0, 255).astype(np.uint8)), (0, 0))
CW.garment = garment
import crabey_character
crabey_character.__dict__.get('garment')  # the body imports garment from crabey_wardrobe at call time

# ------------------------------------------------------------------------------------------------ hair
NEW_HAIR = ('long', 'curls', 'bunback', 'crop')
_oh, _ohb, _ohf = CC.Crabey._hair, CC.Crabey._hair_back, CC.Crabey._hair_front
def _hair(self, img, d, rnd):
    if self.hair_style in NEW_HAIR: return
    return _oh(self, img, d, rnd)
def _hair_back(self, img, d, rnd):
    if self.hair_style == 'long' and not self.hat: return   # drawn under the body (see _body below)
    return _ohb2(self, img, d, rnd)
def _long_back(self, img, rnd):
    if True:   # the long mass hanging behind the head and body
        a, b, hx, hy = self.a, self.b, self.hx, self.hy; down = (self.bbot - hy) * 0.55
        P = smooth([(hx - a * 1.12, hy - b * 0.2), (hx - a * 1.18, hy + down * 0.6), (hx - a * 1.08, hy + down), (hx - a * 0.4, hy + down * 1.03), (hx + a * 0.4, hy + down * 1.03),
                    (hx + a * 1.08, hy + down), (hx + a * 1.18, hy + down * 0.6), (hx + a * 1.12, hy - b * 0.2), (hx, hy - b * 1.1)], closed=True, n=8)
        self._hair_shape(img, P, rnd, strands='down', dark=0.78); return
def _ohb2(self, img, d, rnd):
    if self.hair_style == 'bunback' and not self.hat:
        a, b = self.a, self.b; bx, by, br = self.hx - self.facing * a * 0.1, self.hy - b * 1.12, a * 0.34
        self._hair_shape(img, CW.smooth([(bx + br * math.cos(t), by + br * 0.86 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 24)[:-1]], closed=True, n=4), rnd, strands='round')
        return
    return _ohb(self, img, d, rnd)
def _hair_front(self, img, d, rnd):
    st = self.hair_style
    if st not in NEW_HAIR: return _ohf(self, img, d, rnd)
    a, b, hx, hy, f = self.a, self.b, self.hx, self.hy, self.facing
    if self.hat:   # under a hat: only a band of hair at the sides and back
        P = smooth([(hx - a * 1.06, hy - b * 0.45), (hx - a * 1.08, hy + b * 0.05), (hx - a * 0.9, hy + b * 0.02), (hx - a * 0.86, hy - b * 0.4)], closed=True, n=4)
        self._hair_shape(img, P, rnd, strands='down', clip=False)
        P = [(2 * hx - x, y) for x, y in P]; self._hair_shape(img, P, rnd, strands='down', clip=False); return
    if st == 'curls':
        pts = []
        for k in range(22):
            t = math.pi * (0.96 + 1.08 * k / 21); r = 1.08 + 0.06 * (k % 2)
            pts.append((hx + a * r * math.cos(t), hy + b * r * math.sin(t) - b * 0.04))
        base = [(self._ux(u), hy - b * (0.42 - 0.18 * u * u) + b * 0.05 * (k % 2)) for k, u in enumerate(np.linspace(0.92, -0.92, 14))]
        P = smooth(pts + base, closed=True, n=3); self._hair_shape(img, P, rnd, strands='curls'); return
    if st == 'crop':
        P = smooth([(hx - a * 1.02, hy - b * 0.05), (hx - a * 1.06, hy - b * 0.7), (hx - a * 0.5, hy - b * 1.12), (hx + a * 0.4, hy - b * 1.14), (hx + a * 1.02, hy - b * 0.72), (hx + a * 1.03, hy - b * 0.05),
                    (hx + a * 0.86, hy - b * 0.1), (self._ux(0.55), hy - b * 0.52), (self._ux(-0.1), hy - b * 0.58), (self._ux(-0.25), hy - b * 0.44), (self._ux(-0.7), hy - b * 0.5), (hx - a * 0.88, hy - b * 0.12)], closed=True, n=6)
        self._hair_shape(img, P, rnd, strands='side'); return
    if st == 'bunback':
        P = smooth([(hx - a * 1.03, hy - b * 0.05), (hx - a * 1.05, hy - b * 0.72), (hx - a * 0.45, hy - b * 1.1), (hx + a * 0.45, hy - b * 1.1), (hx + a * 1.05, hy - b * 0.72), (hx + a * 1.03, hy - b * 0.05),
                    (hx + a * 0.88, hy - b * 0.1), (self._ux(0.4), hy - b * 0.62), (self._ux(-0.4), hy - b * 0.62), (hx - a * 0.88, hy - b * 0.1)], closed=True, n=6)
        self._hair_shape(img, P, rnd, strands='back')
        bx, by = self.hx - f * a * 0.1, hy - b * 0.98           # the hair tie at the bun's base
        dd = ImageDraw.Draw(img); dd.rounded_rectangle((bx - a * 0.16, by - a * 0.05, bx + a * 0.16, by + a * 0.05), radius=a * 0.03, fill=hexc(getattr(self, 'tie', '#2a2a30')), outline=INK, width=max(2, int(a * 0.02)))
        stroke(dd, [(self._ux(0.62), hy - b * 0.5), (self._ux(0.72), hy - b * 0.2), (self._ux(0.66), hy + b * 0.05)], a * 0.025, rnd, color=shade(self.hair, 0.8), taper=True)   # a loose strand
        return
    if st == 'long':   # the front: a side-parted fringe swept across the forehead
        p = self.part
        P = smooth([(hx - a * 1.1, hy + b * 0.25), (hx - a * 1.08, hy - b * 0.7), (hx - a * 0.45, hy - b * 1.12), (hx + a * 0.45, hy - b * 1.12), (hx + a * 1.08, hy - b * 0.7), (hx + a * 1.1, hy + b * 0.25),
                    (hx + a * 0.9, hy + b * 0.2), (self._ux(0.82 * p), hy - b * 0.25), (self._ux(0.3 * p), hy - b * 0.45), (self._ux(-0.35 * p), hy - b * 0.3), (self._ux(-0.8 * p), hy - b * 0.08), (hx - a * 0.9, hy + b * 0.2)], closed=True, n=6)
        self._hair_shape(img, P, rnd, strands='fringe'); return
def _hair_shape(self, img, P, rnd, strands='down', dark=1.0, clip=False):
    """a hair volume: base colour lit from the light side, darker underside, many fine strand lines, a sheen, ink"""
    a, b, hx, hy = self.a, self.b, self.hx, self.hy; hc = shade(self.hair, dark)
    m = Image.new('L', img.size, 0); ImageDraw.Draw(m).polygon(P, fill=255)
    xs = [p[0] for p in P]; ys = [p[1] for p in P]; x0, y0, x1, y1 = int(min(xs)) - 4, int(min(ys)) - 4, int(max(xs)) + 4, int(max(ys)) + 4
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); lx, ly = self.light
    g = ((xx - (x0 + x1) / 2) / max(1, (x1 - x0) / 2)) * lx + ((yy - (y0 + y1) / 2) / max(1, (y1 - y0) / 2)) * ly
    base = np.array(hc[:3], np.float32); hi = np.minimum(255, base * 1.45 + 14); lo = base * 0.5
    t1 = np.clip(g * 0.8, 0, 1)[..., None]; t2 = np.clip(-g * 0.9, 0, 1)[..., None]
    col = base * (1 - t1 - t2) + hi * t1 + lo * t2
    L = Image.new('RGBA', img.size, (0, 0, 0, 0)); L.paste(Image.fromarray(np.concatenate([col.clip(0, 255), np.full(col.shape[:2] + (1,), 255, np.float32)], -1).astype(np.uint8)), (x0, y0))
    d = ImageDraw.Draw(L); r = random.Random(int(hx + hy)); ln = max(2, int(a * 0.014))
    if strands == 'curls':
        for _ in range(int(70 * (a / 220) ** 1.0)):
            cx, cy = r.uniform(x0, x1), r.uniform(y0, y1); R = a * r.uniform(0.06, 0.09)
            d.ellipse((cx - R, cy - R, cx + R, cy + R), fill=tuple(int(v) for v in (base * r.uniform(0.75, 1.1)).clip(0, 255)) + (255,))
            d.arc((cx - R, cy - R, cx + R, cy + R), 200, 360, fill=tuple(int(v) for v in hi) + (200,), width=ln)
            d.arc((cx - R, cy - R, cx + R, cy + R), 20, 160, fill=tuple(int(v) for v in lo) + (255,), width=ln)
    else:
        for k in range(int(38 * (a / 220) ** 0.6)):
            sx = r.uniform(x0, x1); sy = r.uniform(y0, y1); c = tuple(int(v) for v in (lo if k % 3 else hi)) + (170 if k % 3 else 120,)
            if strands == 'down': pts = [(sx, sy), (sx + a * 0.04, sy + a * 0.35), (sx + a * 0.02, sy + a * 0.7)]
            elif strands == 'round': pts = [(sx, sy), (sx + a * 0.08, sy - a * 0.05), (sx + a * 0.14, sy + a * 0.02)]
            elif strands == 'fringe': pts = [(sx, sy - a * 0.3), (sx + self.part * a * 0.2, sy), (sx + self.part * a * 0.45, sy + a * 0.18)]
            elif strands == 'back': pts = [(sx, sy + a * 0.25), (sx + (sx - hx) * 0.05, sy), (sx + (hx - sx) * 0.08, sy - a * 0.35)]
            else: pts = [(sx, sy - a * 0.15), (sx + a * 0.25, sy), (sx + a * 0.45, sy + a * 0.08)]
            d.line(smooth(pts, n=6), fill=c, width=ln)
        sh = Image.new('L', img.size, 0); ImageDraw.Draw(sh).ellipse((hx - lx * a * 0.2 - a * 0.45, hy - b * 1.05, hx - lx * a * 0.2 + a * 0.45, hy - b * 0.78), fill=70)
        L.paste(Image.new('RGBA', img.size, (255, 255, 255, 255)), (0, 0), sh.filter(ImageFilter.GaussianBlur(a * 0.1)))
    if clip: m = ImageChops.multiply(m, self._hm)
    L.putalpha(m); img.alpha_composite(L)
    o, i = CW.brush_ring(P, self.ink_w * 0.95, self.light, rnd) if hasattr(CW, 'brush_ring') else CC.brush_ring(P, self.ink_w * 0.95, self.light, rnd)
    CC.paste_ring(img, o, i)
_obody = CC.Crabey._body
def _body(self, img, rnd):
    if self.hair and self.hair_style == 'long' and not self.hat: _long_back(self, img, rnd)
    return _obody(self, img, rnd)
CC.Crabey._hair, CC.Crabey._hair_back, CC.Crabey._hair_front, CC.Crabey._hair_shape, CC.Crabey._body = _hair, _hair_back, _hair_front, _hair_shape, _body

# ------------------------------------------------------------------------------------------------ jeans legs
_olegs = CC.Crabey._legs
def _legs(self, img, d, pose, rnd):
    jc = getattr(self, 'jeans', None)
    if not jc: return _olegs(self, img, d, pose, rnd)
    lw0 = self.lw; self.lw = lw0 * 2.6; _olegs(self, img, d, pose, rnd)            # thick dark tube = the outline
    self.lw = lw0 * 1.65; sk = self.shoes; c = hexc(jc)
    import crabey_character as m
    INK0 = m.INK; old_stroke = m.stroke
    def blue(dd, pts, w, rnd_, **kw): kw['color'] = c; return old_stroke(dd, pts, w, rnd_, **kw)
    m.stroke = blue; _olegs(self, img, d, pose, rnd); m.stroke = old_stroke; self.lw = lw0
CC.Crabey._legs = _legs

# ------------------------------------------------------------------------------------------------ warm skin
# the reference's peach faces shade to a darker WARM peach on the side away from the light (never grey-blue), with a
# crisp cel edge, so the faces stay bright and alive
def _head(self, img, rnd):
    a, b, hx, hy = self.a, self.b, self.hx, self.hy
    P = self._head_pts(hx, hy)
    outer, inner = CC.brush_ring(P, self.ink_w, self.light, rnd)
    self._head_outer, self._head_inner = outer, inner
    hm = CC.poly_mask(img.size, inner); self._hm = hm
    x0, y0 = int(hx - a * 1.1), int(hy - b * 1.2); x1, y1 = int(hx + a * 1.1), int(hy + b * 1.1)
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32); lx, ly = self.light
    cx, cy = hx + lx * a * 0.35, hy + ly * b * 0.35
    dd = np.sqrt(((xx - cx) / a) ** 2 + ((yy - cy) / b) ** 2)
    sh = np.clip((dd - 0.25) / 1.0, 0, 1) ** 1.4 * 0.32 + np.clip((dd - 0.9) / 0.08, 0, 1) * 0.12
    base = np.array(self.skin[:3], np.float32)
    white = base.mean() > 235 and base.std() < 6
    dark = np.array([138, 146, 178], np.float32) if white else base * np.array([0.78, 0.66, 0.62], np.float32)
    col = base[None, None] * (1 - sh[..., None]) + dark[None, None] * sh[..., None]
    hi = np.clip(1 - np.sqrt(((xx - (hx + lx * a * 0.45)) / a) ** 2 + ((yy - (hy + ly * b * 0.5)) / b) ** 2) / 0.55, 0, 1) ** 2 * 0.12   # a soft lit spot
    col = col * (1 - hi[..., None]) + 255 * hi[..., None]
    patch = Image.fromarray(np.concatenate([col.clip(0, 255), np.full(sh.shape + (1,), 255, np.float32)], -1).astype(np.uint8))
    img.paste(patch, (x0, y0), hm.crop((x0, y0, x1, y1)))
CC.Crabey._head = _head

# the reference's outlines are pure near-black, not brown
CC.INK = (16, 14, 18, 255); CC.KIT = (18, 16, 22, 255)
import crabey_wardrobe as _cw; _cw.INK = CC.INK; _cw.KIT = CC.KIT

# a glossy sheen band across every hair volume (the reference's hair catches the light in a soft stripe)
_ohs = CC.Crabey._hair_shape
def _hair_shape2(self, img, P, rnd, strands='down', dark=1.0, clip=False):
    _ohs(self, img, P, rnd, strands, dark, clip)
    if strands == 'curls': return
    a, b, hx, hy = self.a, self.b, self.hx, self.hy; lx, ly = self.light
    xs = [p[0] for p in P]; ys = [p[1] for p in P]; bx0, by0 = int(min(xs)) - 8, int(min(ys)) - 8; bx1, by1 = int(max(xs)) + 8, int(max(ys)) + 8
    m = Image.new('L', img.size, 0); ImageDraw.Draw(m).polygon(P, fill=255); m = m.crop((bx0, by0, bx1, by1)).filter(ImageFilter.MinFilter(int(self.ink_w * 2) | 1)); mm = Image.new('L', img.size, 0); mm.paste(m, (bx0, by0)); m = mm
    band = Image.new('L', img.size, 0); bd = ImageDraw.Draw(band)
    pts = [(hx + a * 1.0 * math.cos(t), hy - b * 0.35 + b * 0.72 * math.sin(t)) for t in np.linspace(math.pi * 1.12, math.pi * 1.62, 20)]
    bd.line(pts, fill=140, width=int(a * 0.12)); band = band.filter(ImageFilter.GaussianBlur(a * 0.05))
    band = ImageChops.multiply(band, m); L = Image.new('RGBA', img.size, (255, 248, 236, 255)); L.putalpha(band); img.alpha_composite(L)
CC.Crabey._hair_shape = _hair_shape2

# small hoop earrings (worn by the women, like the reference)
_ohf2 = CC.Crabey._hair_front
def _hair_front2(self, img, d, rnd):
    _ohf2(self, img, d, rnd)
    if getattr(self, 'earrings', False):
        a, b, hx, hy, f = self.a, self.b, self.hx, self.hy, self.facing; dd = ImageDraw.Draw(img); r = a * 0.075
        # front view: both ears; turned: only the ear on the back of the head shows (never on the cheek)
        sides = (-1, 1) if abs(f) < 0.3 else ((-1,) if f > 0 else (1,))
        for s_ in sides:
            x = hx + s_ * a * (0.97 + 0.04 * abs(f)); y = hy + b * 0.4
            dd.ellipse((x - r, y - r * 1.2, x + r, y + r * 1.2), outline=(16, 14, 18, 255), width=max(3, int(a * 0.03)))
            dd.ellipse((x - r * 0.72, y - r * 0.92, x + r * 0.72, y + r * 0.92), outline=(250, 246, 236, 255), width=max(2, int(a * 0.018)))
CC.Crabey._hair_front = _hair_front2

# ------------------------------------------------------------------------------------------------ turning bodies
# a person is wide seen from the front and narrow seen from the side (user, 2026-12-11): as the character turns
# (facing -1..1) the bean narrows, the legs close together and overlap, the face slides toward the turn
TURN_BODY, TURN_LEGS = 0.42, 0.38   # legs move closer but keep a gap (0.7 merged them into one pole)
_orender = CC.Crabey.render
def render(self, *a, **k):
    f = abs(self.facing); bw = self.body_w
    self.body_w = bw * (1 - TURN_BODY * min(1, f / 0.85)); self._legk = 1 - TURN_LEGS * min(1, f / 0.85)
    try: return _orender(self, *a, **k)
    finally: self.body_w = bw; self._legk = 1.0
CC.Crabey.render = render
_olegs2 = CC.Crabey._legs
def _legs_turn(self, img, d, pose, rnd):
    k = getattr(self, '_legk', 1.0)
    if k >= 0.999: return _olegs2(self, img, d, pose, rnd)
    hx0 = self.hx; a0 = self.a
    import crabey_character as m
    old = m.Crabey._gait
    # squeeze every leg x offset toward the centre by drawing with a narrower 'a' for the leg spread only
    orig_stroke = m.stroke
    def sq(dd, pts, w, rnd_, **kw): return orig_stroke(dd, [(hx0 + (x - hx0) * k, y) for x, y in pts], w, rnd_, **kw)
    m.stroke = sq
    try: return _olegs2(self, img, d, pose, rnd)
    finally: m.stroke = orig_stroke
CC.Crabey._legs = _legs_turn

# make the near-black ink reach the functions that bound the old brown INK as a default argument
for _fn in list(vars(CC).values()) + list(vars(_cw).values()):
    if callable(_fn) and getattr(_fn, '__defaults__', None):
        _fn.__defaults__ = tuple(CC.INK if d == (42, 28, 20, 255) else CC.KIT if d == (36, 23, 38, 255) else d for d in _fn.__defaults__)

# the reference's heads are ovals a little taller than wide (the tool's default is a little wider than tall)
_osetup = CC.Crabey._setup
def _setup(self, k):
    _osetup(self, k); a = self.a; b = 1.12 * a; Hh = 2 * b
    self.b, self.Hh = b, Hh; self.hy = (0.75 + (0.75 if getattr(self, 'hat', None) == 'chef' else 0.25 if getattr(self, 'hat', None) == 'hardhat' else 0)) * a + b   # room for tall hats (the chef hat was clipped)
    self.btop = self.hy + b - 0.14 * Hh; self.bbot = self.btop + self.body_h * Hh; self.fy = self.hy - b + self.height * Hh; self.H = int(self.fy + 0.16 * Hh)
CC.Crabey._setup = _setup

# ---- capsule bodies (the reference's body is a capsule: straight sides, evenly rounded top and bottom, about as wide
#      at the shoulders as at the hips) - patch the tool's body outline in place
import inspect, textwrap
_src = textwrap.dedent(inspect.getsource(_obody))
_src = _src.replace("wt, wb = a * 0.58 * self.body_w, a * 0.84 * self.body_w", "wt, wb = a * 0.8 * self.body_w, a * 0.86 * self.body_w")
_ns = dict(CC.__dict__); exec(_src, _ns); _obody_caps = _ns['_body']
def _body_caps(self, img, rnd):
    if self.hair and self.hair_style == 'long' and not self.hat: _long_back(self, img, rnd)
    before = np.array(img)
    out = _obody_caps(self, img, rnd)
    _drape(self, img, before)
    return out
CC.Crabey._body = _body_caps

# ---- worn cloth (user, 2026-12-11: "make it look like they're wearing it, not drawn"): the fabric pulls, sags and
#      bunches - diagonal tension folds from one shoulder, compression wrinkles at the waist on the other side,
#      a soft drape at the hem - each a blurred shadow with a lit ridge beside it, never symmetric
def _drape(self, img, before):
    after = np.array(img); a = self.a
    diff = (np.abs(after.astype(np.int16) - before.astype(np.int16)).sum(2) > 6)
    y0, y1 = int(self.btop - a * 0.1), int(self.bbot + a * 0.05); diff[:max(0, y0)] = False; diff[y1:] = False
    if diff.sum() < 100: return
    ys = np.where(diff.any(1))[0]; t, bt = ys[0], ys[-1]; H = bt - t
    xs_ = np.where(diff.any(0))[0]; bx0, bx1 = max(0, xs_[0] - 8), xs_[-1] + 9; by0, by1 = max(0, t - 8), bt + 9
    mc = Image.fromarray((diff[by0:by1, bx0:bx1] * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(int(self.ink_w * 2.4) | 1)).filter(ImageFilter.GaussianBlur(a * 0.02))
    m = Image.new('L', img.size, 0); m.paste(mc, (bx0, by0))
    row = lambda v: np.where(diff[int(t + v * H)])[0]
    def edges(v):
        xs = row(v); return (xs[0], xs[-1]) if len(xs) else (self.hx - a * 0.5, self.hx + a * 0.5)
    R = random.Random(int(self.hx * 7 + self.a * 13 + (self.seed if hasattr(self, 'seed') else 0)))
    s = R.choice((-1, 1)); lx, ly = self.light
    Sh = Image.new('L', img.size, 0); Hi = Image.new('L', img.size, 0); sd, hd = ImageDraw.Draw(Sh), ImageDraw.Draw(Hi)
    def X(v, u):   # u -1..1 across the body at height v
        l, r_ = edges(v); return (l + r_) / 2 + u * (r_ - l) / 2
    def fold(path, w, k=1.0):
        P = [(X(v, u), t + v * H) for v, u in path]
        sd.line(P, fill=int(200 * k), width=max(2, int(a * w)), joint='curve')
        hd.line([(x + lx * a * 0.045, y + ly * a * 0.045) for x, y in P], fill=int(150 * k), width=max(2, int(a * w * 0.45)), joint='curve')
    j = lambda: R.uniform(-0.06, 0.06)
    # tension folds: armpit on side s pulling down across toward the opposite hip
    fold([(0.16, 0.78 * s), (0.3, 0.5 * s + j()), (0.46, 0.22 * s)], 0.05, 0.9)
    fold([(0.24, 0.86 * s), (0.4, 0.62 * s + j()), (0.56, 0.4 * s)], 0.04, 0.6)
    # compression wrinkles at the waist on the other side
    for i, v in enumerate((0.6 + j() * 0.5, 0.68 + j() * 0.5)):
        fold([(v, -0.92 * s), (v + 0.02, -0.68 * s), (v - 0.01, -0.46 * s + j())], 0.035, 0.75 - 0.2 * i)
    # hem drape: two soft hanging curves, uneven
    for u0 in (-0.35 + j(), 0.3 + j()):
        fold([(0.97, u0 - 0.12), (0.88, u0), (0.97, u0 + 0.12)], 0.03, 0.55)
    bl = ImageFilter.GaussianBlur(a * 0.03)
    Sh = ImageChops.multiply(Sh.filter(bl), m); Hi = ImageChops.multiply(Hi.filter(ImageFilter.GaussianBlur(a * 0.02)), m)
    arr = np.array(img).astype(np.float32)
    sh = np.array(Sh, np.float32)[..., None] / 255.0; hi = np.array(Hi, np.float32)[..., None] / 255.0
    arr[..., :3] = arr[..., :3] * (1 - 0.36 * sh) + (255 - arr[..., :3]) * 0.16 * hi
    img.paste(Image.fromarray(arr.clip(0, 255).astype(np.uint8)), (0, 0))
