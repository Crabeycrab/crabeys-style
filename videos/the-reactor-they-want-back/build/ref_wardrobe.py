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
# a true capsule: round shoulders sloping out from under the head, straight sides, a round bottom; a slight
# asymmetry (one hip a touch fuller) so it never reads as a machine-made pill
_i0 = _src.index("    pts = [(cx0 - wt, ct + Hh * 0.05)"); _i1 = _src.index("    P = smooth(pts, closed=True, n=12)")
_src = _src[:_i0] + """    _as = getattr(self, 'asym', 0.03)
    pts = [(cx0, ct - Hh * 0.05), (cx0 + wt * 0.6, ct - Hh * 0.01), (cx0 + wt * 0.92, ct + Hh * 0.1), (cx0 + wt, ct + Hh * 0.26),
           (cx0 + wb * (1 + _as), ct + (cb - ct) * 0.66), (cx0 + wb * 0.9, cb - Hh * 0.1), (cx0 + wb * 0.5, cb - Hh * 0.005), (cx0 + a * _as, cb + Hh * 0.012),
           (cx0 - wb * 0.5, cb - Hh * 0.01), (cx0 - wb * 0.9, cb - Hh * 0.1), (cx0 - wb * (1 - _as), ct + (cb - ct) * 0.66), (cx0 - wt, ct + Hh * 0.26),
           (cx0 - wt * 0.92, ct + Hh * 0.1), (cx0 - wt * 0.6, ct - Hh * 0.01)]
""" + _src[_i1:]
# the reference's body light (replaces the tool's volume light + its hard two-tone cel split): see _ref_light below
_i0 = _src.index("    dark = 0.26 * np.clip"); _i1 = _src.index("    arr[..., 3] = np.where(m, arr[..., 3], 0)")
_src = _src[:_i0] + "    arr = _REF_LIGHT(self, base, u, v, lit, cx0, ct, Hh, size, a)\n" + _src[_i1:]
# compiled against the tool's LIVE module globals (a copied dict froze CLEAN/CEL at import time, so the body was
# always drawn in the old noisy mode)
_ns = {}; exec(compile(_src, CC.__file__, 'exec'), CC.__dict__, _ns); _obody_caps = _ns['_body']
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

# ================================================================================================ round 2 (2026-12-12)
# Studied frame by frame from the reference (out/chars/NOTES.md). What changes here:
#   * body light like the reference: a smooth cylinder gradient (bright lit side -> soft warm-grey shade side), a cool
#     bounce/rim band just inside the shade-side edge, the round bottom falling off, a soft occlusion under the chin,
#     a broad satin sheen; no hard two-tone split
#   * faces like the reference: big WHITE eyes with a thick dark outline, a round pupil with a glint, heavy lids that
#     cover the top of the eye in skin with a bold lid line; eyes nearly touching, at mid-head; brows bold and rounded;
#     the mouth higher and bigger, grins open with a row of teeth; stronger expression presets
def _ref_light(self, base, u, v, lit, cx0, ct, Hh, size, a):
    arr = np.array(base).astype(np.float32)
    s = u * lit                                                   # +1 = edge facing the light, -1 = edge away
    t = np.clip((0.35 - s) / 1.25, 0, 1); t = t * t * (3 - 2 * t)  # smooth turn into shade
    dark = 0.3 * t + 0.1 * np.clip((np.abs(u) - 0.78) / 0.22, 0, 1) ** 1.5   # cylinder roll at both edges
    dark += 0.2 * np.clip((v - 0.8) / 0.2, 0, 1) ** 1.6                       # round bottom turns away
    cs = Image.new('L', size, 0)                                              # occlusion under the head
    ImageDraw.Draw(cs).ellipse((cx0 - a * 0.85, ct - Hh * 0.3, cx0 + a * 0.85, ct + Hh * 0.1), fill=150)
    dark = dark + np.array(cs.filter(ImageFilter.GaussianBlur(a * 0.09)), np.float32) / 255.0 * 0.5
    warm = np.array([1.0, 0.97, 0.93], np.float32)                            # shade is a warm grey, never mud
    arr[..., :3] *= (1 - np.clip(dark, 0, 0.75))[..., None] * (1 - (1 - warm) * t[..., None])
    rim = np.clip((-s - 0.8) / 0.12, 0, 1) * np.clip(1 - (-s - 0.94) / 0.05, 0, 1) * np.clip((v - 0.06) / 0.1, 0, 1) * np.clip((0.97 - v) / 0.1, 0, 1)
    sky = np.array([196, 210, 236], np.float32)
    arr[..., :3] += (sky - arr[..., :3]) * (rim * 0.42)[..., None]            # sky bounce on the shade-side edge
    spec = np.exp(-((s - 0.5) / 0.28) ** 2) * np.clip(np.sin(np.pi * np.clip((v - 0.04) / 0.9, 0, 1)), 0, 1)
    arr[..., :3] += (255 - arr[..., :3]) * (spec * 0.13)[..., None]           # broad satin sheen on the lit side
    return arr
CC._REF_LIGHT = _ref_light

INKC = (16, 14, 18, 255)
def _face(self, img, d, e, rnd):
    a, b, hx, hy, f = self.a, self.b, self.hx, self.hy, self.facing
    cx, cy = hx + f * a * 0.4, hy - b * 0.04
    eg = a * 0.52 * (1 - 0.22 * abs(f)); re = a * 0.2 * getattr(self, 'eye_k', 1.0)
    skin_here = img.getpixel((int(cx), int(cy + b * 0.2)))
    self._eyes = []
    for i, (ex, side) in enumerate(((cx - eg / 2, -1), (cx + eg / 2, 1))):
        far = (i == 0 and f > 0.2) or (i == 1 and f < -0.2)
        s = (1 - 0.18 * min(1, abs(f))) if far else 1.0
        op, rs = (e['ol'], e['rl']) if i == 0 else (e['orr'], e['rr'])
        if self.eyes in ('heavy', 'sleepy') and op > 0.12: op = min(op, 0.62)
        s *= {'big': 1.15, 'narrow': 0.9, 'small': 0.82}.get(self.eyes, 1.0)
        inner = 1 if i == 0 else -1
        self._eye(img, d, ex, cy, re * s, op, e['es'], e['px'] + f * 0.35, e['py'], e['ps'], e['lc'], e['lt'], inner, skin_here, rnd)
        self._eyes.append((ex, cy, re * s * e['es'] * 0.9, inner, rs, e['bl'] if i == 0 else e['br'], op))
    mx, my = cx + e['mk'] * a * 0.05, hy + b * (0.44 if not (self.beard and self.beard != 'stubble') else 0.47)
    self._mouth(img, d, mx, my, e, rnd)
    if e['sweat'] > 0.3:
        sx, sy, r = hx + a * 0.78, hy - b * 0.3, a * 0.07
        P = [(sx, sy - r * 2.2)] + [(sx + r * math.cos(t), sy + r * math.sin(t)) for t in np.linspace(-0.3, math.pi + 0.3, 14)]
        d.polygon(P, fill=(170, 214, 240, 255)); d.line(P + [P[0]], fill=INKC, width=int(self.ink_w * 0.5))
        d.ellipse((sx - r * 0.45, sy - r * 0.2, sx - r * 0.05, sy + r * 0.3), fill=(255, 255, 255, 230))

def _eye(self, img, d, ex, ey, re, op, es, px, py, ps, lc, lt, inner, skin, rnd):
    a = self.a; w = max(2, re * 0.2)
    if op < 0.12:                                                 # closed: one bold stroke
        if lc > 0.3: pts = [(ex - re * 0.95, ey + re * 0.25), (ex, ey - re * 0.45), (ex + re * 0.95, ey + re * 0.25)]      # ^ happy
        elif lc < -0.3: pts = [(ex - inner * re * 0.85, ey - re * 0.5), (ex + inner * re * 0.65, ey), (ex - inner * re * 0.85, ey + re * 0.5)]
        else: pts = [(ex - re * 0.95, ey - re * 0.05), (ex, ey + re * 0.3), (ex + re * 0.95, ey - re * 0.05)]
        CC.stroke(d, pts, re * 0.32, rnd, taper=False, sm=(lc >= -0.3), color=INKC); return
    rx = re * es; ry = rx * (0.8 if self.eyes == 'narrow' else 1.06)
    pad = int(rx * 2.4); ox, oy = int(ex) - pad, int(ey) - pad
    p = Image.new('RGBA', (2 * pad, 2 * pad), (0, 0, 0, 0)); pd = ImageDraw.Draw(p); lx, ly = ex - ox, ey - oy
    pd.ellipse((lx - rx, ly - ry, lx + rx, ly + ry), fill=(252, 251, 248, 255))
    # the eyeball is a ball too: a faint shade under the lid and toward the far side
    sh = Image.new('L', p.size, 0); ImageDraw.Draw(sh).ellipse((lx - rx * 1.1, ly - ry * 1.6, lx + rx * 1.1, ly - ry * 0.1), fill=60)
    em = Image.new('L', p.size, 0); ImageDraw.Draw(em).ellipse((lx - rx, ly - ry, lx + rx, ly + ry), fill=255)
    p.paste(Image.new('RGBA', p.size, (170, 176, 196, 255)), (0, 0), ImageChops.multiply(sh.filter(ImageFilter.GaussianBlur(rx * 0.25)), em))
    rp = rx * 0.47 * ps; qx = lx + max(-1, min(1, px)) * rx * 0.36; qy = ly + py * ry * 0.36 + ry * 0.06
    pd.ellipse((qx - rp, qy - rp, qx + rp, qy + rp), fill=INKC)
    g = rp * 0.36; pd.ellipse((qx - rp * 0.4 - g, qy - rp * 0.42 - g, qx - rp * 0.4 + g, qy - rp * 0.42 + g), fill=(255, 255, 255, 245))
    pd.ellipse((lx - rx, ly - ry, lx + rx, ly + ry), outline=INKC, width=int(w))
    if op < 0.97:                                                 # the lid: skin over the top, a bold lid line
        y0 = ly - ry + 2 * ry * (1 - op); tn = math.tan(math.radians(lt)); yl = lambda x: y0 + tn * (x - lx) * inner
        cover = [(lx - rx * 2, yl(lx - rx * 2)), (lx + rx * 2, yl(lx + rx * 2)), (lx + rx * 2, 0), (lx - rx * 2, 0)]
        m = Image.new('L', p.size, 0); ImageDraw.Draw(m).ellipse((lx - rx - w, ly - ry - w, lx + rx + w, ly + ry + w), fill=255)
        cm = ImageChops.multiply(m, CC.poly_mask(p.size, cover))
        lid = tuple(int(c * 0.93) for c in skin[:3]) + (255,)
        p.paste(Image.new('RGBA', p.size, lid), (0, 0), cm)
        pd.arc((lx - rx, ly - ry, lx + rx, ly + ry), 180, 360, fill=INKC, width=int(w))   # keep the eye's rim over the lid
        xs = [lx - rx * 1.08 + 2 * rx * 1.08 * k / 10 for k in range(11)]
        lp = [(x, yl(x) - ry * 0.06 * math.sin(math.pi * k / 10)) for k, x in enumerate(xs)]
        lm = Image.new('L', p.size, 0); ImageDraw.Draw(lm).ellipse((lx - rx - w * 0.5, ly - ry - w * 0.5, lx + rx + w * 0.5, ly + ry + w * 0.5), fill=255)
        L = Image.new('RGBA', p.size, (0, 0, 0, 0)); CC.stroke(ImageDraw.Draw(L), lp, w * 1.25, rnd, taper=False, color=INKC)
        L.putalpha(ImageChops.multiply(L.getchannel('A'), lm)); p.alpha_composite(L)
    img.alpha_composite(p, (ox, oy))
    if self.eyes in ('bags', 'sleepy') or getattr(self, 'bags', False):
        CC.stroke(d, [(ex - rx * 0.7, ey + ry * 1.25), (ex, ey + ry * 1.45), (ex + rx * 0.7, ey + ry * 1.25)], re * 0.1, rnd, color=shade(skin, 0.72))
CC.Crabey._face, CC.Crabey._eye = _face, _eye

# bolder, livelier presets (the reference acts with big grins full of teeth, half-lidded smirks, wide shocked eyes)
CC.EXPR.update({
    'happy': dict(bl=8, br=8, ol=.6, orr=.6, mc=.8, mo=.42, mw=.46, teeth=.9),
    'smug': dict(bl=2, br=-16, ol=.4, orr=.4, px=.3, mc=.5, mk=.7, mw=.36, lt=4),
    'suspicious': dict(bl=-24, br=8, rr=.08, ol=.34, orr=.55, px=.6, mc=-.2, mk=.5, mw=.24, lt=8),
    'surprised': dict(bl=12, br=12, rl=.26, rr=.26, ol=1, orr=1, es=1.12, ps=.75, mo=.7, mw=.2),
    'angry': dict(bl=-34, br=-34, rl=-.05, rr=-.05, ol=.55, orr=.55, mc=-.5, mo=.3, mw=.36, lt=16, teeth=.8),
    'sad': dict(bl=30, br=30, rl=.05, rr=.05, ol=.6, orr=.6, py=.4, mc=-.7, mw=.26, lt=-12),
    'delighted': dict(bl=14, br=14, rl=.12, rr=.12, ol=0, orr=0, lc=1, mc=.95, mo=.62, mw=.5, teeth=1),
})

_omouth = CC.Crabey._mouth
def _mouth(self, img, d, mx, my, e, rnd):
    """open mouths like the reference: a dark, deep mouth with a bold rim, a row of separate top teeth that reads
    even small, a tongue at the bottom; closed mouths keep the tool's bold curve"""
    if e.get('grit', 0) > 0.5 or e['mo'] < 0.08: return _omouth(self, img, d, mx, my, e, rnd)
    a = self.a; mw = a * e['mw'] * 1.35; mh = a * 0.13 * e['mc']; sk = e['mk'] * a * 0.05; depth = a * 0.38 * e['mo']
    self._mouth_geo = (mx, my, mw, mh, e['mo'], e['teeth'])
    N = 28; T = np.linspace(0, 1, N); q = 1 - (2 * T - 1) ** 2
    up = [(mx - mw / 2 + mw * t, my - mh * 0.6 + mh * 0.6 * qq + sk * (1 - 2 * t) - depth * 0.22 * qq ** 0.8) for t, qq in zip(T, q)]
    lo = [(x, y + depth * 1.3 * qq ** 0.65) for (x, y), qq in zip(up, q)]
    P = up + lo[::-1]
    x0 = int(min(p[0] for p in P)) - 20; y0 = int(min(p[1] for p in P)) - 20; x1 = int(max(p[0] for p in P)) + 20; y1 = int(max(p[1] for p in P)) + 20
    pm = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0)); pd = ImageDraw.Draw(pm); L = [(x - x0, y - y0) for x, y in P]
    pd.polygon(L, fill=(62, 18, 26, 255)); m = CC.poly_mask(pm.size, L)
    t = Image.new('RGBA', pm.size, (0, 0, 0, 0)); td = ImageDraw.Draw(t)
    bx, by = mx - x0, my - y0 + depth * 0.95
    td.ellipse((bx - mw * 0.3, by - depth * 0.28, bx + mw * 0.3, by + depth * 0.5), fill=(214, 92, 98, 255))
    if e['teeth'] > 0.3:
        th = max(a * 0.07, depth * 0.42) * min(1, e['teeth'] + 0.1); Lu = [(x - x0, y - y0) for x, y in up]
        td.polygon(Lu + [(x, y + th * (0.75 + 0.25 * qq)) for (x, y), qq in zip(Lu[::-1], q[::-1])], fill=(252, 250, 244, 255))
        nT = 6 if mw > a * 0.4 else 4
        for k in range(1, nT):
            i = int(k / nT * (N - 1)); x, y = Lu[i]
            td.line((x, y, x, y + th * 0.85), fill=(150, 140, 140, 255), width=max(2, int(a * 0.018)))
    t.putalpha(ImageChops.multiply(t.getchannel('A'), m)); pm.alpha_composite(t)
    pd.line(L + [L[0]], fill=INKC, width=max(3, int(a * 0.055)), joint='curve')
    img.alpha_composite(pm, (x0, y0))
CC.Crabey._mouth = _mouth

# ------------------------------------------------------------------------------------------------ round-2 garments
# Every piece is a separate worn layer (its own fill + texture, roll-off shading, lit lip, brush ink on its free edge,
# a soft shadow on what is under it) with real construction: collars, plackets, rib bands, zips, pockets, linings,
# buttons, stitching - and never perfectly symmetric (one front hangs a little lower/wider than the other).
def _tex(G, mask, a, kind, col, seed=1):
    """fabric surface inside a mask: 'twill' diagonal weave, 'rib' knit columns, 'fleece' soft mottling,
    'mesh' hi-vis knit holes, 'chambray' fine slub"""
    W_, H_ = G.size; r = random.Random(seed)
    arr = np.asarray(G).astype(np.float32); mk = np.asarray(mask, np.float32) / 255.0
    if kind == 'fleece':
        n = np.asarray(Image.effect_noise((max(2, W_ // 6), max(2, H_ // 6)), 60).resize((W_, H_), Image.BICUBIC), np.float32)
        t = (n - 128) / 128 * 0.07
    elif kind == 'mesh':
        L = Image.new('L', (W_, H_), 128); d = ImageDraw.Draw(L); s = max(4, int(a * 0.05))
        for y in range(0, H_, s):
            for x in range((y // s) % 2 * s // 2, W_, s): d.ellipse((x - s * 0.18, y - s * 0.18, x + s * 0.18, y + s * 0.18), fill=70)
        t = (np.asarray(L.filter(ImageFilter.GaussianBlur(0.7)), np.float32) - 128) / 128 * 0.25
    else:
        L = Image.new('L', (W_, H_), 128); d = ImageDraw.Draw(L)
        if kind == 'rib':
            s = max(4, int(a * 0.045))
            for x in range(0, W_, s): d.line((x, 0, x, H_), fill=96, width=max(1, s // 3)); d.line((x + s // 2, 0, x + s // 2, H_), fill=158, width=max(1, s // 4))
            t = (np.asarray(L.filter(ImageFilter.GaussianBlur(0.8)), np.float32) - 128) / 128 * 0.16
        else:
            s = max(3, int(a * (0.03 if kind == 'twill' else 0.022)))
            for x in range(-H_, W_, s): d.line((x, 0, x + H_, H_), fill=r.choice([108, 120, 140, 146]), width=max(1, s // 3))
            if kind == 'chambray':
                for _ in range(int(W_ * H_ / (a * a) * 60)):
                    x, y = r.uniform(0, W_), r.uniform(0, H_); d.line((x, y, x + a * 0.06, y), fill=r.choice([95, 165]), width=1)
            t = (np.asarray(L.filter(ImageFilter.GaussianBlur(0.6)), np.float32) - 128) / 128 * (0.09 if kind == 'twill' else 0.07)
    arr[..., :3] *= (1 + t * mk)[..., None]
    G.paste(Image.fromarray(arr.clip(0, 255).astype(np.uint8)), (0, 0))

def _mask(size, poly):
    m = Image.new('L', size, 0); ImageDraw.Draw(m).polygon(poly, fill=255); return m

def _pens(w, u, v, cols=('#2c5fc8', '#c8302c')):
    a, wrap = w.a, w.wrap
    for k, c in enumerate(cols):
        G, gd = w.new(); x, y = wrap(u - 0.07 + 0.11 * k, v); x += a * 0.01 * k; c = hexc(c)
        gd.rounded_rectangle((x - a * 0.025, y - a * 0.2, x + a * 0.025, y + a * 0.02), radius=a * 0.02, fill=c, outline=INKC, width=max(2, int(a * 0.012)))
        gd.line((x + a * 0.03, y - a * 0.18, x + a * 0.03, y - a * 0.05), fill=(200, 204, 214, 255), width=max(2, int(a * 0.014)))
        gd.ellipse((x - a * 0.025, y - a * 0.22, x + a * 0.025, y - a * 0.18), fill=shade(c, 1.3))
        w.put(G, shade=False, dist=0.02, blur=0.012, k=0.5, clip=False)

def _idcard(w, u, v, rot=-5, col='#f6f4ee', stripe='#2a5aa8', clip=True):
    a, wrap = w.a, w.wrap; x, y = wrap(u, v); cw, chh = a * 0.22, a * 0.3
    tag = Image.new('RGBA', (int(cw * 2.6), int(chh * 2.8)), (0, 0, 0, 0)); td = ImageDraw.Draw(tag); ox, oy = cw * 0.3, chh * 0.4
    td.rounded_rectangle((ox, oy, ox + cw * 2, oy + chh * 2), radius=a * 0.025, fill=hexc(col), outline=INKC, width=max(2, int(a * 0.014)))
    td.rectangle((ox + a * 0.012, oy + a * 0.012, ox + cw * 2 - a * 0.012, oy + chh * 0.45), fill=hexc(stripe))
    td.rectangle((ox + cw * 0.2, oy + chh * 0.65, ox + cw * 0.85, oy + chh * 1.45), fill=(190, 160, 130, 255))
    td.ellipse((ox + cw * 0.35, oy + chh * 0.72, ox + cw * 0.7, oy + chh * 1.05), fill=(120, 90, 70, 255))
    for k in range(3): td.line((ox + cw * 1.05, oy + chh * (0.75 + 0.25 * k), ox + cw * (1.8 - 0.25 * (k % 2)), oy + chh * (0.75 + 0.25 * k)), fill=(110, 110, 120, 255), width=max(1, int(a * 0.012)))
    if clip: td.rounded_rectangle((ox + cw * 0.75, oy - chh * 0.28, ox + cw * 1.25, oy + chh * 0.12), radius=a * 0.01, fill=(196, 200, 210, 255), outline=INKC, width=max(1, int(a * 0.01)))
    tag = tag.rotate(rot, resample=Image.BICUBIC, expand=True)
    G, gd = w.new(); G.alpha_composite(tag, (int(x - tag.width / 2), int(y - tag.height * 0.3)))
    w.put(G, shade=True, roll=0.12, lip=0.3, auto_ink=False, dist=0.03, blur=0.015, k=0.5, clip=False)

_og2 = CW.garment
def garment2(w, kind, args):
    a, wrap, band, put, new, A, lt = w.a, w.wrap, w.band, w.put, w.new, w.A, w.light
    col = hexc(args[0]) if args and isinstance(args[0], str) and args[0].startswith('#') else None
    R = random.Random(int(w.ch.seed) + len(kind))
    if kind == 'shirtfront':          # a button shirt's front: placket with buttons, a chest pocket (args: col, pocket u, pens?)
        c = col or w.body; pu = args[1] if len(args) > 1 else 0.45
        G, gd = new(); gd.polygon(band(-1.4, 1.4, -0.05, 1.05), fill=c); m = _mask(w.size, band(-1.4, 1.4, -0.05, 1.05))
        _tex(G, m, a, args[3] if len(args) > 3 else 'chambray', c, w.ch.seed); put(G, shade=False, shadow=False, auto_ink=False)
        G, gd = new(); pl = band(-0.075, 0.075, 0.0, 1.02, 4); gd.polygon(pl, fill=shade(c, 1.03)); put(G, edge=pl + [pl[0]], ink=0.35, dist=0.012, roll=0.1)
        w.stitches(ImageDraw.Draw(w.base), [wrap(-0.06, v) for v in np.linspace(0.02, 1.0, 40)], col=shade(c, 0.65))
        for v in (0.12, 0.34, 0.56, 0.78): x, y = wrap(0, v); w.dome(None, x, y, a * 0.042, (238, 236, 228, 255))
        if pu:
            G, gd = new(); pk = band(pu - 0.2, pu + 0.2, 0.26, 0.5, 8); gd.polygon(pk, fill=shade(c, 0.98))
            put(G, edge=pk + [pk[0]], ink=0.45, dist=0.02, roll=0.15)
            w.stitches(ImageDraw.Draw(w.base), band(pu - 0.17, pu + 0.17, 0.3, 0.3, 8)[:9], col=shade(c, 0.6))
            if len(args) > 2 and args[2]: _pens(w, pu, 0.28)
        return True
    if kind == 'collarpts':           # shirt collar points lying over whatever is worn on top
        c = col or w.body
        for sgn in (-1, 1):
            G, gd = new(); tri = smooth([wrap(sgn * 0.04, 0.0), wrap(sgn * (0.5 + 0.04 * sgn), -0.03), wrap(sgn * 0.22, 0.24 + 0.02 * sgn)], closed=True, n=3)
            gd.polygon(tri, fill=shade(c, 1.06)); _tex(G, _mask(w.size, tri), a, 'chambray', c)
            put(G, edge=tri + [tri[0]], ink=0.75, dist=0.05, blur=0.03, k=0.55, clip=False)
        return True
    if kind in ('harrington', 'cardigan', 'canvas'):   # open front jackets
        c = col; lining = hexc(args[1]) if len(args) > 1 else None
        inner = {'harrington': (0.2, 0.3), 'cardigan': (0.17, 0.36), 'canvas': (0.16, 0.24)}[kind]
        tex = {'harrington': 'twill', 'cardigan': 'rib', 'canvas': 'twill'}[kind]
        for sgn in (-1, 1):
            G, gd = new(); hem = 1.03 + (0.025 if sgn > 0 else 0)
            i0, i1 = inner[0] + (0.03 if sgn > 0 else 0), inner[1] + (0.04 if sgn < 0 else 0)
            o_ = [wrap(sgn * 1.34, v) for v in np.linspace(-0.04, hem, 24)]
            in_ = [wrap(sgn * (i0 + (i1 - i0) * (v / hem) ** 1.4), v) for v in np.linspace(hem, -0.04, 24)]
            poly = o_ + in_; gd.polygon(poly, fill=c); m = _mask(w.size, poly)
            _tex(G, m, a, tex, c, w.ch.seed + sgn)
            if kind == 'cardigan':          # rib button bands along the opening, buttons on one side, holes on the other
                bb = [wrap(sgn * (i0 + (i1 - i0) * (v / hem) ** 1.4 + 0.1), v) for v in np.linspace(-0.04, hem, 24)]
                gd.polygon(bb + in_, fill=shade(c, 0.9))
                for v in np.linspace(0.0, hem, 34):
                    p0 = wrap(sgn * (i0 + (i1 - i0) * (v / hem) ** 1.4), v); p1 = wrap(sgn * (i0 + (i1 - i0) * (v / hem) ** 1.4 + 0.1), v)
                    gd.line([p0, p1], fill=shade(c, 0.72), width=max(1, A(0.01)))
                gd.polygon(band(sgn * 1.34, sgn * (i1 + 0.02), 0.9, hem, 8), fill=shade(c, 0.88))
                for u in np.linspace(sgn * (i1 + 0.04), sgn * 1.3, 14): gd.line([wrap(u, 0.9), wrap(u, hem)], fill=shade(c, 0.7), width=max(1, A(0.01)))
                if sgn > 0:
                    for v in (0.2, 0.4, 0.6, 0.8):
                        x, y = wrap(sgn * (i0 + (i1 - i0) * (v / hem) ** 1.4 + 0.05), v); gd.ellipse((x - a * 0.035, y - a * 0.012, x + a * 0.035, y + a * 0.012), fill=shade(c, 0.5))
                pk = band(sgn * 0.42, sgn * 0.88, 0.62, 0.84, 8); gd.polygon(pk, fill=shade(c, 0.97))
                gd.polygon(band(sgn * 0.42, sgn * 0.88, 0.62, 0.67, 8), fill=shade(c, 0.86)); gd.line(pk + [pk[0]], fill=INKC, width=max(2, A(0.016)))
            if kind == 'harrington':        # check lining at the opening, rib hem, slanted welt pockets, zip tape
                ln_ = [wrap(sgn * (i0 + (i1 - i0) * (v / hem) ** 1.4 + 0.07), v) for v in np.linspace(-0.04, hem, 24)]
                L = Image.new('RGBA', w.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(L); ld.polygon(ln_ + in_, fill=lining)
                for v in np.linspace(0, hem, 14): ld.line([wrap(sgn * (i0 + (i1 - i0) * (v / hem) ** 1.4), v), wrap(sgn * (i0 + (i1 - i0) * (v / hem) ** 1.4 + 0.08), v)], fill=(245, 240, 220, 200), width=max(1, A(0.012)))
                for v in np.linspace(0, hem, 6): ld.line([wrap(sgn * (i0 + (i1 - i0) * (v / hem) ** 1.4), v), wrap(sgn * (i0 + (i1 - i0) * (v / hem) ** 1.4 + 0.08), v)], fill=(30, 30, 40, 220), width=max(2, A(0.02)))
                G.alpha_composite(L)
                gd.line(ln_, fill=shade(c, 0.6), width=max(2, A(0.012)))
                gd.polygon(band(sgn * 1.34, sgn * (i1 + 0.08), 0.88, hem, 8), fill=shade(c, 0.86))
                for u in np.linspace(sgn * (i1 + 0.1), sgn * 1.3, 12): gd.line([wrap(u, 0.885), wrap(u, hem)], fill=shade(c, 0.68), width=max(1, A(0.012)))
                p0, p1 = wrap(sgn * 0.48, 0.58), wrap(sgn * 0.72, 0.78)
                gd.line([p0, p1], fill=shade(c, 0.45), width=max(3, A(0.035))); gd.line([(p0[0] + a * 0.02, p0[1] - a * 0.025), (p1[0] + a * 0.02, p1[1] - a * 0.025)], fill=shade(c, 1.25), width=max(2, A(0.014)))
            if kind == 'canvas':            # duck canvas: worn paler at the edges, bar-tacked pocket
                ed = Image.new('L', w.size, 0); ImageDraw.Draw(ed).line(in_, fill=160, width=max(3, A(0.08)))
                ed = ImageChops.multiply(ed.filter(ImageFilter.GaussianBlur(a * 0.03)), m)
                G.paste(Image.new('RGBA', w.size, shade(c, 1.28)), (0, 0), ed.point(lambda p: p // 2))
            put(G, edge=in_, ink=0.95, dist=0.07, blur=0.045, k=0.55)
            w.stitches(ImageDraw.Draw(w.base), [(x - sgn * a * 0.045, y) for x, y in in_[2:-2]], col=shade(c, 0.6 if kind != 'harrington' else 1.3)[:3] + (200,), dash=0.04)
        if kind in ('harrington', 'canvas'):   # the collar: folded flaps round the neck, corduroy on the canvas jacket
            cc = hexc(args[2]) if len(args) > 2 else shade(c, 0.9)
            for sgn in (-1, 1):
                G, gd = new()
                fl = smooth([wrap(sgn * 0.14, -0.04), wrap(sgn * 0.75, -0.05), wrap(sgn * 0.82, 0.04), wrap(sgn * 0.48, 0.13 + 0.01 * sgn), wrap(sgn * 0.24, 0.2)], closed=True, n=4)
                gd.polygon(fl, fill=cc)
                if kind == 'canvas':
                    for k in range(9): t = k / 8; gd.line([wrap(sgn * (0.18 + 0.55 * t), -0.04), wrap(sgn * (0.2 + 0.35 * t), 0.15)], fill=shade(cc, 0.75), width=max(1, A(0.012)))
                put(G, edge=fl + [fl[0]], ink=0.8, dist=0.05, blur=0.03, k=0.55, clip=False, roll=0.3)
        w.folds.extend([[wrap(-0.8, 0.22), wrap(-0.6, 0.42)], [wrap(0.78, 0.3), wrap(0.62, 0.48)]])
        return True
    if kind == 'floral':              # a printed blouse: small flowers + leaves wrapping round the bean
        c = col or w.body; f1 = hexc(args[1]) if len(args) > 1 else (240, 120, 100, 255); f2 = hexc(args[2]) if len(args) > 2 else (250, 236, 200, 255)
        G, gd = new(); gd.polygon(band(-1.4, 1.4, -0.05, 1.05), fill=c)
        rr = random.Random(7)
        for k in range(90):
            u, v = rr.uniform(-1.25, 1.25), rr.uniform(0, 1); x, y = wrap(u, v); q = w.sq(u); r = a * rr.uniform(0.045, 0.06)
            ang = rr.uniform(0, 6.3)
            gd.ellipse((x + math.cos(ang) * r * 1.6 * q - r * 0.5 * q, y + math.sin(ang) * r * 1.6 - r * 0.3, x + math.cos(ang) * r * 1.6 * q + r * 0.5 * q, y + math.sin(ang) * r * 1.6 + r * 0.3), fill=(70, 130, 90, 255))
            fc = f1 if k % 3 else f2
            for j in range(5):
                t = ang + j * 2 * math.pi / 5; gd.ellipse((x + math.cos(t) * r * 0.7 * q - r * 0.55 * q, y + math.sin(t) * r * 0.7 - r * 0.55, x + math.cos(t) * r * 0.7 * q + r * 0.55 * q, y + math.sin(t) * r * 0.7 + r * 0.55), fill=fc)
            gd.ellipse((x - r * 0.3 * q, y - r * 0.3, x + r * 0.3 * q, y + r * 0.3), fill=(250, 210, 80, 255))
        put(G, shade=False, shadow=False, auto_ink=False)
        G, gd = new(); nk = smooth([wrap(-0.3, -0.05), wrap(0, 0.17), wrap(0.3, -0.05)], n=6)   # a soft scoop neck with a facing
        gd.line(nk, fill=shade(c, 0.75), width=max(3, A(0.05))); put(G, shade=False, dist=0.015, k=0.4)
        return True
    if kind == 'fleece':              # quarter-zip fleece: half-open zip, folded stand collar, a tee at the V
        c = col; tee = hexc(args[1]) if len(args) > 1 else (246, 244, 238, 255); zv = 0.36
        G, gd = new(); P = band(-1.4, 1.4, -0.05, 1.05); gd.polygon(P, fill=c); m = _mask(w.size, P); _tex(G, m, a, 'fleece', c, 5)
        gd.polygon(band(-1.4, 1.4, 0.9, 1.05, 24), fill=shade(c, 0.88))                       # hem band
        put(G, shade=False, shadow=False, auto_ink=False)
        G, gd = new(); V = [wrap(-0.34, -0.05), wrap(0.34, -0.05), wrap(0.02, zv)]; gd.polygon(V, fill=tee)   # the tee in the V
        gd.line([wrap(-0.3, -0.02), wrap(0, 0.06), wrap(0.3, -0.02)], fill=shade(tee, 0.8), width=max(3, A(0.035)))
        put(G, shade=True, roll=0.3, auto_ink=False, shadow=False)
        for sgn in (-1, 1):                                                                 # the two folded collar flaps
            G, gd = new(); fl = [wrap(sgn * 0.0, zv + 0.01), wrap(sgn * 0.36, -0.06), wrap(sgn * 0.66, -0.03), wrap(sgn * 0.5, 0.12), wrap(sgn * 0.12, zv - 0.05)]
            gd.polygon(fl, fill=shade(c, 1.07)); _tex(G, _mask(w.size, fl), a, 'fleece', c, 9 + sgn)
            gd.line([fl[0], fl[1]], fill=(176, 180, 190, 255), width=max(2, A(0.022)))
            put(G, edge=fl + [fl[0]], ink=0.8, dist=0.05, blur=0.03, k=0.55, clip=False, roll=0.25)
        G, gd = new(); zp = [wrap(0.02, v) for v in np.linspace(zv, 0.9, 40)]                   # the zip
        gd.line(zp, fill=(60, 62, 72, 255), width=max(3, A(0.04)))
        for x, y in zp[::2]: gd.line((x - a * 0.022, y, x + a * 0.022, y), fill=(190, 194, 204, 255), width=max(1, A(0.01)))
        x, y = wrap(0.02, zv); gd.rounded_rectangle((x - a * 0.035, y, x + a * 0.035, y + a * 0.16), radius=a * 0.015, fill=(206, 210, 220, 255), outline=INKC, width=max(2, A(0.012)))
        put(G, shade=False, dist=0.015, k=0.45)
        for sgn in (-1, 1):                                                                 # zipped hand pockets
            G, gd = new(); p0, p1 = wrap(sgn * 0.46, 0.55), wrap(sgn * 0.64, 0.85)
            gd.line([p0, p1], fill=(50, 52, 60, 255), width=max(3, A(0.03))); put(G, shade=False, dist=0.012, k=0.4)
        if len(args) > 2 and args[2]:                                                       # small embroidered logo
            G, gd = new(); x, y = wrap(-0.5, 0.26); r = a * 0.075; hx_ = [(x + r * math.cos(math.pi / 6 + k * math.pi / 3), y + r * math.sin(math.pi / 6 + k * math.pi / 3)) for k in range(6)]
            gd.polygon(hx_, fill=hexc(args[2])); gd.line(hx_ + [hx_[0]], fill=(240, 240, 236, 255), width=max(2, A(0.014)))
            put(G, shade=False, dist=0.012, k=0.4)
        w.folds.extend([[wrap(-0.2, 0.55), wrap(-0.1, 0.75)], [wrap(0.3, 0.6), wrap(0.22, 0.8)]])
        return True
    if kind == 'hivis2':              # open hi-vis vest: mesh, binding, two silver bands up the fronts, one round the waist
        c = col or (255, 118, 26, 255)
        for sgn in (-1, 1):
            G, gd = new(); i0 = 0.26 + (0.02 if sgn > 0 else 0)
            o_ = [wrap(sgn * (1.0 - 0.1 * (1 - v)), v) for v in np.linspace(0.02, 1.02, 22)]
            in_ = [wrap(sgn * (i0 + 0.12 * (1 - v) ** 2), v) for v in np.linspace(1.02, -0.04, 22)]
            poly = o_ + in_; gd.polygon(poly, fill=c); m = _mask(w.size, poly); _tex(G, m, a, 'mesh', c, 3 + sgn)
            for u in (0.55,):
                bp = [wrap(sgn * (u - 0.07), v) for v in np.linspace(-0.04, 1.02, 18)] + [wrap(sgn * (u + 0.07), v) for v in np.linspace(1.02, -0.04, 18)]
                L = Image.new('RGBA', w.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(L); ld.polygon(bp, fill=(212, 216, 222, 255))
                cp = [wrap(sgn * (u - 0.025), v) for v in np.linspace(-0.04, 1.02, 18)] + [wrap(sgn * (u + 0.025), v) for v in np.linspace(1.02, -0.04, 18)]
                ld.polygon(cp, fill=(160, 166, 176, 255))
                hb = band(sgn * 0.2, sgn * 1.4, 0.7, 0.8, 10); ld.polygon(hb, fill=(212, 216, 222, 255)); ld.polygon(band(sgn * 0.2, sgn * 1.4, 0.735, 0.765, 10), fill=(160, 166, 176, 255))
                L.putalpha(ImageChops.multiply(L.getchannel('A'), m)); G.alpha_composite(L)
            gd.line(in_, fill=shade(c, 0.7), width=max(3, A(0.045)))                    # binding
            put(G, edge=in_, ink=0.95, dist=0.07, blur=0.045, k=0.55)
        G, gd = new(); x, y = wrap(-0.6, 0.38); pw, ph = a * 0.13, a * 0.15             # radio pocket
        gd.rectangle((x - pw, y - ph, x + pw, y + ph), fill=shade(c, 0.95)); gd.rectangle((x - pw, y - ph, x + pw, y - ph * 0.5), fill=shade(c, 0.85))
        put(G, edge=[(x - pw, y - ph), (x + pw, y - ph), (x + pw, y + ph), (x - pw, y + ph), (x - pw, y - ph)], ink=0.5, dist=0.02)
        w.folds.extend([[wrap(-0.7, 0.2), wrap(-0.5, 0.4)], [wrap(0.7, 0.25), wrap(0.55, 0.45)]])
        return True
    if kind == 'snaps':               # metal snaps down a placket (args: u)
        u = args[0] if args else 0.0
        for v in (0.1, 0.32, 0.54, 0.76): x, y = wrap(u, v); w.dome(None, x, y, a * 0.045, (196, 176, 120, 255), metal=True, holes=False)
        return True
    if kind == 'idclip':               # a photo ID clipped on (args: u, v, stripe colour)
        _idcard(w, args[0], args[1], rot=args[3] if len(args) > 3 else -6, stripe=args[2] if len(args) > 2 else '#2a5aa8'); return True
    if kind == 'badgereel':           # a badge on a retractable reel at the hip
        u, v = args[0], args[1]; x, y = wrap(u, v)
        G, gd = new(); CW._dome(gd, x, y, a * 0.06, '#30343c', lt, hi=200); put(G, shade=False, dist=0.02, clip=False)
        G, gd = new(); gd.line([(x, y + a * 0.05), (x + a * 0.02, y + a * 0.2)], fill=(30, 30, 36, 255), width=max(2, A(0.01))); put(G, shade=False, dist=0.01, clip=False)
        _idcard(w, u + 0.03, v + 0.17, rot=8, stripe=args[2] if len(args) > 2 else '#6a4a9a', clip=False); return True
    if kind == 'pens': _pens(w, args[0], args[1]); return True
    if kind == 'towel':               # a striped cloth over one shoulder, hanging down the front
        c = col or (200, 50, 46, 255); u = args[1] if len(args) > 1 else 0.6
        G, gd = new(); P = [wrap(u - 0.17, -0.06), wrap(u + 0.2, -0.06), wrap(u + 0.24, 0.5), wrap(u + 0.18, 0.56), wrap(u - 0.13, 0.52), wrap(u - 0.16, 0.46)]
        gd.polygon(P, fill=(246, 244, 238, 255))
        for v in (0.12, 0.2, 0.34, 0.42): gd.polygon([wrap(u - 0.17, v), wrap(u + 0.22, v), wrap(u + 0.22, v + 0.035), wrap(u - 0.17, v + 0.035)], fill=c)
        put(G, edge=P + [P[0]], ink=0.75, dist=0.05, blur=0.03, k=0.55, clip=False, roll=0.3)
        return True
    if kind == 'ringer':              # a ringer tee: contrast neck rib, an iron-on rainbow
        c = col or w.body; rc = hexc(args[1]) if len(args) > 1 else (240, 240, 236, 255)
        G, gd = new(); gd.polygon(band(-1.4, 1.4, -0.05, 1.05), fill=c); put(G, shade=False, shadow=False, auto_ink=False)
        G, gd = new(); nk = smooth([wrap(-0.34, -0.04), wrap(0, 0.12), wrap(0.34, -0.04)], n=6); gd.line(nk, fill=rc, width=max(4, A(0.07)))
        put(G, shade=False, dist=0.015, k=0.4)
        G, gd = new(); x, y = wrap(0.0, 0.48)
        for k, cc in enumerate(((230, 60, 60), (245, 150, 40), (245, 210, 60), (70, 170, 90), (60, 120, 210))):
            r = a * (0.36 - 0.05 * k); gd.arc((x - r, y - r, x + r, y + r), 180, 360, fill=cc + (255,), width=max(3, A(0.05)))
        put(G, shade=False, dist=0.012, k=0.35)
        return True
    return _og2(w, kind, args)
CW.garment = garment2
