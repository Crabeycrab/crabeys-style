"""Crabey's-style characters (flat 2D cut-outs that live in a lit 3D world).

Construction follows SKILL.md section 5 plus everything the user taught on the hair and clothes:
  * superellipse bean head (pointed crown, fuller jaw, chin taper), height/width ~0.94, 3.5 head-heights tall
  * ball-shaped head shading (bright middle, soft fall-off to the edges and chin), moving with the light
  * warm brown-black brush ink (#2a1c14), tapered: thin toward the light (top-left), thick away (bottom-right)
  * single-stroke stick limbs (5.8 % of head width), ink-dot hands, short pill feet
  * HAIR lives INSIDE the head outline (head silhouette never changes; only tufts/buns may poke out),
    glossy: darker band on the hairline, one big specular streak, crease lines fanning from the hairline
    notches to the crown, thin shine streaks beside each crease; ink only on the hairline
  * CLOTHES are layers worn on the bean: each garment has its own ink edge, patterns wrap round the body
    (bands sag at the centre, dots/badges squash toward the sides), and the body's volume shading, head
    contact shadow, shoulder sheen and fabric grain go on top of everything
  * heavy filled wedge brows; expressions are parameter vectors and can be blended at any weights
  * real yaw: `facing` (-1..1) slides features, hairline and garment fronts round the body; never mirrored

    from crabey_character import Crabey
    c = Crabey(body='#e0a72e', hair='#d4692a', hair_style='fringe', glasses='round',
               outfit=[('cable',), ('placket', '#a9c6dc'), ('buttons', ['#b8752e', '#c8302c'], 0.16)])
    c.render('out.png', expr={'sad': 0.6, 'determined': 0.4}, arms=('down', 'hip'))
"""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops, ImageFont

INK = (42, 28, 20, 255)        # #2a1c14 brush ink
KIT = (36, 23, 38, 255)        # #241726 kit ink (garment details)
MOUTH = (110, 30, 40, 255)
CEL = False                    # cel look (test after the user's 2026-12-10 reference): hard-edged two-tone shade on head and body
CLEAN = False                  # the clean style (user rule, The Ten-Second Mechanic): smooth even ink, solid eyes, no brush noise; set per character
TONGUE = (222, 98, 104, 255)


def hexc(h, a=255):
    if isinstance(h, tuple): return h
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def shade(c, k):
    return (min(255, int(c[0] * k)), min(255, int(c[1] * k)), min(255, int(c[2] * k)), c[3])


# ---------------------------------------------------------------- expressions (blendable vectors)
BASE = dict(bl=0, br=0, rl=0, rr=0, ol=.9, orr=.9, es=1, px=0, py=0, ps=1, lc=0,
            mc=0, mo=0, mw=.26, mk=0, teeth=0, sweat=0, lt=0, grit=0)
EXPR = {
    'neutral': {},
    'happy': dict(bl=6, br=6, ol=.75, orr=.75, mc=.6, mo=.12, mw=.34),
    'delighted': dict(bl=14, br=14, rl=.1, rr=.1, ol=1, orr=1, es=1.1, mc=.85, mo=.55, mw=.4, teeth=.5),
    'laugh': dict(bl=12, br=12, rl=.06, rr=.06, ol=0, orr=0, lc=1, mc=.9, mo=.8, mw=.46, teeth=1),
    'sad': dict(bl=26, br=26, rl=.04, rr=.04, ol=.7, orr=.7, py=.35, mc=-.6, mw=.24, lt=-10),
    'angry': dict(bl=-30, br=-30, rl=-.04, rr=-.04, ol=.6, orr=.6, mc=-.45, mo=.15, mw=.3, lt=14, teeth=.6),
    'stern': dict(bl=-16, br=-16, ol=.55, orr=.55, mc=-.12, mw=.28, lt=8),
    'scared': dict(bl=24, br=24, rl=.16, rr=.16, ol=1, orr=1, es=1.15, ps=.6, mc=-.35, mo=.35, mw=.3, sweat=1),
    'surprised': dict(bl=10, br=10, rl=.24, rr=.24, ol=1, orr=1, es=1.2, ps=.8, mo=.6, mw=.17),
    'suspicious': dict(bl=-20, br=6, rr=.08, ol=.4, orr=.6, px=.6, mc=-.15, mk=.45, mw=.22, lt=6),
    'smug': dict(bl=4, br=-12, ol=.45, orr=.45, px=.3, mc=.35, mk=.6, mw=.3),
    'determined': dict(bl=-22, br=-22, ol=.7, orr=.7, mc=-.08, mw=.34, lt=10),
    'tired': dict(bl=10, br=10, rl=-.03, rr=-.03, ol=.3, orr=.3, py=.3, mc=-.15, mw=.22),
    'confused': dict(bl=22, br=-10, rl=.14, ol=1, orr=.7, px=-.4, mc=-.2, mk=-.6, mw=.24),
    'disgusted': dict(bl=-18, br=-8, ol=.45, orr=.55, mc=-.55, mk=.5, mo=.15, mw=.3, teeth=.6),
    'hopeful': dict(bl=18, br=18, rl=.12, rr=.12, ol=.95, orr=.95, py=-.45, mc=.35, mw=.24),
    'grit': dict(bl=-14, br=-14, rl=.06, rr=.06, ol=.85, orr=.85, es=1.05, grit=1, mw=.44, lt=6),   # clenched teeth: effort, nerves, a cheeky grin
    'dreamy': dict(bl=8, br=8, ol=.38, orr=.38, py=-.35, mc=.3, mk=.25, mw=.22),
    'squeeze': dict(bl=-12, br=-12, ol=0, orr=0, lc=-1, mc=-.3, mw=.18),
}


def blend(expr):
    """'sad' or {'sad': .6, 'determined': .4} -> parameter vector"""
    if isinstance(expr, str): expr = {expr: 1.0}
    tot = sum(expr.values()) or 1
    out = {k: 0.0 for k in BASE}
    for name, w in expr.items():
        v = dict(BASE); v.update(EXPR[name])
        for k in out: out[k] += v[k] * w / tot
    return out


# ---------------------------------------------------------------- drawing helpers
def smooth(pts, closed=False, n=8):
    P = pts + pts[:3] if closed else [pts[0]] + pts + [pts[-1]]
    out = []
    for i in range(len(P) - 3):
        p0, p1, p2, p3 = P[i:i + 4]
        for k in range(n):
            t = k / n; t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                                   + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in range(2)))
    if not closed: out.append(pts[-1])
    return out


def stroke(d, pts, w, rnd, color=INK, taper=True, light=None, sm=True):
    """brush line: round dabs; swells mid-stroke; thicker where the stroke's side faces away from the light"""
    if sm: pts = smooth(pts)
    L = [0]
    for a, b in zip(pts, pts[1:]): L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    tot = L[-1] or 1; ph = rnd.uniform(0, 6)
    for (a, b), la in zip(zip(pts, pts[1:]), L):
        seg = math.hypot(b[0] - a[0], b[1] - a[1]); steps = max(1, int(seg / 2))
        k_l = 1.0
        if light is not None and seg > 0:
            nx, ny = (b[1] - a[1]) / seg, -(b[0] - a[0]) / seg
            k_l = 0.8 + 0.4 * abs(nx * light[0] + ny * light[1])
        for s in range(steps):
            t = (la + seg * s / steps) / tot
            ww = (w * (0.7 + 0.3 * math.sin(math.pi * t)) if taper else w) if CLEAN else w * k_l * (0.45 + 0.55 * math.sin(math.pi * t) if taper else 1) * (1 + 0.07 * math.sin(t * 19 + ph))
            x = a[0] + (b[0] - a[0]) * s / steps; y = a[1] + (b[1] - a[1]) * s / steps
            d.ellipse((x - ww / 2, y - ww / 2, x + ww / 2, y + ww / 2), fill=color)


def brush_ring(P, w, light, rnd):
    """offset a closed outline into (outer, inner) polygons; ring thickness tapers with the light:
    thin on the side facing the light (top-left), thick on the side away from it (bottom-right)"""
    n = len(P); area = 0
    for i in range(n):
        x0, y0 = P[i]; x1, y1 = P[(i + 1) % n]; area += x0 * y1 - x1 * y0
    sgn = 1 if area > 0 else -1
    ph = rnd.uniform(0, 6); outer, inner = [], []
    for i in range(n):
        (xa, ya), (xb, yb) = P[i - 1], P[(i + 1) % n]
        tx, ty = xb - xa, yb - ya; ln = math.hypot(tx, ty) or 1
        nx, ny = sgn * ty / ln, -sgn * tx / ln               # outward normal (y down)
        away = max(0.0, -(nx * light[0] + ny * light[1]))
        ww = w if CLEAN else w * (0.5 + 0.95 * away) * (1 + 0.1 * math.sin(i * 0.31 + ph))
        x, y = P[i]
        outer.append((x + nx * ww * 0.6, y + ny * ww * 0.6)); inner.append((x - nx * ww * 0.4, y - ny * ww * 0.4))
    return outer, inner


def poly_mask(size, P):
    m = Image.new('L', size, 0); ImageDraw.Draw(m).polygon(P, fill=255); return m


def paste_ring(img, outer, inner, color=INK):
    ring = ImageChops.subtract(poly_mask(img.size, outer), poly_mask(img.size, inner))
    img.paste(Image.new('RGBA', img.size, color), (0, 0), ring)


def wear(base, G, light, a, rnd, edge=None, ink_w=10, shade_=True, roll=0.26, lip=0.35, shadow=True,
         dist=0.035, blur=0.025, k=0.42, clip=None, edge_color=KIT, auto_ink=True):
    """Put a worn item (hat, band, pin, shoe, glasses...) onto `base` as a PHYSICAL layer:
    its own rounded shading (edges roll into shade), a lit lip on the edge facing the light,
    an optional brush-ink edge, and a soft shadow cast onto whatever is under it."""
    bb = G.getchannel('A').getbbox()
    if not bb: return
    pad = int(a * 0.35)
    r = (max(0, bb[0] - pad), max(0, bb[1] - pad), min(G.width, bb[2] + pad), min(G.height, bb[3] + pad))
    g, b_ = G.crop(r), base.crop(r)
    gm = g.getchannel('A').point(lambda p: 255 if p > 8 else 0)
    if clip is not None:
        gm = ImageChops.multiply(gm, clip.crop(r)); g.putalpha(ImageChops.multiply(g.getchannel('A'), gm))
    lx, ly = light
    if shade_:
        f = np.array(gm.filter(ImageFilter.GaussianBlur(a * 0.06)), np.float32) / 255.0
        arr = np.array(g).astype(np.float32)
        arr[..., :3] *= (1 - roll * (1 - f))[..., None]
        rim = ImageChops.subtract(gm, shift(gm, int(-lx * a * 0.025), int(-ly * a * 0.025)))
        arr[..., :3] += (np.array(rim.filter(ImageFilter.GaussianBlur(a * 0.008)), np.float32) / 255.0 * 255 * lip)[..., None]
        g = Image.fromarray(arr.clip(0, 255).astype(np.uint8))
    if edge is not None:
        brush_line(ImageDraw.Draw(g), [(x - r[0], y - r[1]) for x, y in edge], ink_w, light, rnd, edge_color)
    elif shade_ and auto_ink:
        rg = ink_ring(gm, ink_w * 0.8, light)
        if clip is not None: rg = ImageChops.multiply(rg, clip.crop(r))
        ink = Image.new('RGBA', g.size, edge_color); ink.putalpha(rg); g.alpha_composite(ink)
    if shadow:
        sh = shift(gm, int(-lx * a * dist), int(-ly * a * dist)).filter(ImageFilter.GaussianBlur(a * blur))
        arr = np.array(b_).astype(np.float32)
        arr[..., :3] *= (1 - k * np.array(sh, np.float32) / 255.0)[..., None]
        b_ = Image.fromarray(arr.clip(0, 255).astype(np.uint8))
    b_.alpha_composite(g)
    base.paste(b_, r[:2])


def pencil(gd, p0, p1, w, ink_w):
    """a real pencil: pink eraser, crimped metal ferrule, 3 lit facets, sharpened wood cone and graphite tip"""
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; nx, ny = -uy, ux
    P = lambda t, s: (p0[0] + ux * t * L + nx * s * w / 2, p0[1] + uy * t * L + ny * s * w / 2)
    outline = [P(0.02, -1), P(0.84, -1), P(1, 0), P(0.84, 1), P(0.02, 1), P(0, 0.6), P(0, -0.6)]
    gd.polygon(outline, fill=INK)
    sh = 0.82
    gd.polygon([P(0.01, -sh), P(0.07, -sh), P(0.07, sh), P(0.01, sh)], fill=(232, 120, 140, 255))
    gd.polygon([P(0.07, -sh), P(0.15, -sh), P(0.15, sh), P(0.07, sh)], fill=(196, 200, 210, 255))
    for t in (0.095, 0.125): gd.line([P(t, -sh), P(t, sh)], fill=(130, 134, 146, 255), width=max(2, int(w * 0.08)))
    for (s0, s1), c in (((-sh, -0.28), (196, 140, 22, 255)), ((-0.28, 0.28), (246, 196, 50, 255)), ((0.28, sh), (255, 226, 120, 255))):
        gd.polygon([P(0.15, s0), P(0.84, s0), P(0.84, s1), P(0.15, s1)], fill=c)
    gd.polygon([P(0.84, -sh), P(0.97, -0.15), P(0.97, 0.15), P(0.84, sh)], fill=(232, 196, 150, 255))
    gd.polygon([P(0.95, -0.2), P(1.0, 0), P(0.95, 0.2)], fill=(60, 60, 66, 255))
    gd.line([P(0.16, 0.55), P(0.8, 0.55)], fill=(255, 255, 255, 120), width=max(2, int(w * 0.1)))


def brush_line(d, pts, w, light, rnd, color=KIT, closed=None):
    """THE style's outline (SKILL.md section 5): warm brown-black brush ink, thin on the side facing the light
    (top-left), thick on the side away from it (bottom-right), organic pressure, open strokes taper at both ends.
    Used for every outline on clothes, hats, shoes, props and accessories (kit ink #241726)."""
    pts = [tuple(p) for p in pts]
    if len(pts) < 2: return
    if closed is None: closed = len(pts) > 2 and math.hypot(pts[0][0] - pts[-1][0], pts[0][1] - pts[-1][1]) < 1.5
    P = pts[:-1] if closed and pts[0] == pts[-1] else pts
    if len(P) < 2: return
    n = len(P); area = 0
    if closed:
        for i in range(n):
            x0, y0 = P[i]; x1, y1 = P[(i + 1) % n]; area += x0 * y1 - x1 * y0
    sgn = 1 if area > 0 else -1
    segs = list(zip(P, P[1:] + ([P[0]] if closed else [])))
    L = [0.0]
    for p0, p1 in segs: L.append(L[-1] + math.hypot(p1[0] - p0[0], p1[1] - p0[1]))
    tot = L[-1] or 1; ph = rnd.uniform(0, 6); lx, ly = light
    for (p0, p1), la in zip(segs, L):
        seg = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
        if seg == 0: continue
        tx, ty = (p1[0] - p0[0]) / seg, (p1[1] - p0[1]) / seg
        nx, ny = sgn * ty, -sgn * tx                       # outward normal (closed); any normal (open)
        dot = nx * lx + ny * ly
        away = max(0.0, -dot) if closed else abs(dot)
        k = 0.45 + 1.0 * away
        steps = max(1, int(seg / max(1.0, w * 0.3)))
        for s_ in range(steps):
            t = (la + seg * s_ / steps) / tot
            end = 1.0 if closed else (0.35 + 0.65 * min(1.0, math.sin(math.pi * t) * 2.2))
            ww = max(1.5, w * (1.0 if closed else 0.6 + 0.4 * min(1.0, math.sin(math.pi * t) * 2.2))) if CLEAN else max(1.5, w * k * end * (1 + 0.12 * math.sin(t * 23 + ph)))
            x = p0[0] + (p1[0] - p0[0]) * s_ / steps; y = p0[1] + (p1[1] - p0[1]) * s_ / steps
            d.ellipse((x - ww / 2, y - ww / 2, x + ww / 2, y + ww / 2), fill=color)


def shift(m, dx, dy):
    """move a mask without wrap-around (ImageChops.offset wraps pixels to the opposite edge)"""
    out = Image.new(m.mode, m.size, 0); out.paste(m, (int(dx), int(dy))); return out


def ink_ring(gm, w, light):
    """brush-ink outline traced from a shape mask: an anisotropic dilation, thin on the side facing the light,
    about twice as thick on the side away from it (the style's top-left-thin / bottom-right-thick rule)"""
    lx, ly = light; acc = gm.copy()
    for ang in range(0, 360, 15):
        dx, dy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        r = w * 0.8 if CLEAN else w * (0.45 + 1.0 * max(0.0, -(dx * lx + dy * ly)))
        for dd in (r * 0.5, r):
            acc = ImageChops.lighter(acc, shift(gm, int(round(dx * dd)), int(round(dy * dd))))
    return ImageChops.subtract(acc, gm).filter(ImageFilter.GaussianBlur(0.6))


class InkDraw:
    """ImageDraw wrapper for kit layers: any outline / line drawn in INK or KIT becomes a tapered brush outline
    (brush_line) in the kit ink; fills and everything else pass straight through."""
    INKS = None

    def __init__(self, im, light, rnd, color=KIT, scale=1.0):
        self._d = ImageDraw.Draw(im); self.light, self.rnd, self.color, self.scale = light, rnd, color, scale

    def __getattr__(self, k): return getattr(self._d, k)

    def _is_ink(self, c):
        return c is not None and isinstance(c, tuple) and len(c) >= 3 and c[:3] in (INK[:3], KIT[:3])

    def _w(self, width): return max(2.0, (width or 1) * 1.15)

    def polygon(self, xy, fill=None, outline=None, width=1):
        if self._is_ink(outline):
            if fill is not None: self._d.polygon(xy, fill=fill)
            brush_line(self, list(xy) + [tuple(xy[0])], self._w(width) if width > 1 else max(2.0, self.scale), self.light, self.rnd, self.color, True)
        else: self._d.polygon(xy, fill=fill, outline=outline, width=width)

    def _box_pts(self, box, rr=0.0, ell=False):
        x0, y0, x1, y1 = box
        if ell:
            cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
            return [(cx + rx * math.cos(t), cy + ry * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 48)]
        r = min(rr, (x1 - x0) / 2, (y1 - y0) / 2); P = []
        for cx, cy, a0 in ((x1 - r, y0 + r, -90), (x1 - r, y1 - r, 0), (x0 + r, y1 - r, 90), (x0 + r, y0 + r, 180)):
            for t in np.linspace(a0, a0 + 90, 6): P.append((cx + r * math.cos(math.radians(t)), cy + r * math.sin(math.radians(t))))
        return P + [P[0]]

    def ellipse(self, xy, fill=None, outline=None, width=1):
        if self._is_ink(outline):
            if fill is not None: self._d.ellipse(xy, fill=fill)
            brush_line(self, self._box_pts(xy, ell=True), self._w(width), self.light, self.rnd, self.color, True)
        elif self._is_ink(fill) and outline is None:
            self._d.ellipse(xy, fill=self.color)                       # ink dots stay dots (in kit ink)
        else: self._d.ellipse(xy, fill=fill, outline=outline, width=width)

    def rectangle(self, xy, fill=None, outline=None, width=1):
        if self._is_ink(outline):
            if fill is not None: self._d.rectangle(xy, fill=fill)
            brush_line(self, self._box_pts(xy), self._w(width), self.light, self.rnd, self.color, True)
        else: self._d.rectangle(xy, fill=fill, outline=outline, width=width)

    def rounded_rectangle(self, xy, radius=0, fill=None, outline=None, width=1):
        if self._is_ink(outline):
            if fill is not None: self._d.rounded_rectangle(xy, radius=radius, fill=fill)
            brush_line(self, self._box_pts(xy, radius), self._w(width), self.light, self.rnd, self.color, True)
        else: self._d.rounded_rectangle(xy, radius=radius, fill=fill, outline=outline, width=width)

    def line(self, xy, fill=None, width=1, joint=None):
        pts = list(xy)
        if pts and not isinstance(pts[0], (tuple, list)): pts = list(zip(pts[0::2], pts[1::2]))
        if self._is_ink(fill) and len(pts) >= 2:
            brush_line(self, pts, self._w(width), self.light, self.rnd, self.color)
        else: self._d.line(xy, fill=fill, width=width, joint=joint)


def circ(cx, cy, rx, ry, n=40):
    return [(cx + rx * math.cos(2 * math.pi * k / n), cy + ry * math.sin(2 * math.pi * k / n)) for k in range(n)]


# ---------------------------------------------------------------- the character
class Crabey:
    def __init__(self, body='#e0a72e', skin='#fbfaf6', hair=None, hair_style='fringe', part=1, tuft=None, pin=False,
                 headband=None, hat=None, hat_color='#2f3c6b', glasses=None, glasses_color='#6b4426',
                 outfit=(), shoes='#4a2e1c', facing=0.25, light=(-0.6, -0.8), head_w=440, crown=0.12, jaw=0.06,
                 chin=0.15, square=2.0, body_w=1.0, props=None, beard=None, mustache=None, beard_color=None, cheeks=False,
                 freckles=False, lashes=False, head_extras=(), body_h=1.08, height=3.0, nose=None, ears=None, brows='wedge',
                 brow_color=None, eyes='round', marks=(), teeth=None, tie_color='#e2402c', seed=1, clean=False):
        self.body, self.skin = hexc(body), hexc(skin)
        self.hair, self.hair_style, self.part, self.tuft, self.pin = hair and hexc(hair), hair_style, part, tuft, pin
        self.headband, self.hat, self.hat_color = headband, hat, hexc(hat_color)
        self.glasses, self.glasses_color = glasses, hexc(glasses_color)
        self.outfit, self.shoes, self.facing = list(outfit), hexc(shoes), facing
        ln = math.hypot(*light); self.light = (light[0] / ln, light[1] / ln)      # unit vector TOWARD the light
        self.head_w, self.crown, self.jaw, self.chin, self.square, self.body_w = head_w, crown, jaw, chin, square, body_w
        self.seed = seed
        self.props = dict(props or {})
        self.beard, self.mustache, self.beard_color = beard, mustache, beard_color and hexc(beard_color)
        self.cheeks, self.freckles, self.lashes, self.head_extras = cheeks, freckles, lashes, list(head_extras)
        self.body_h, self.height = body_h, height
        self.nose, self.ears, self.brows, self.brow_color, self.eyes = nose, ears, brows, brow_color and hexc(brow_color), eyes
        self.marks, self.teeth, self.tie_color = list(marks), teeth, hexc(tie_color)
        self.clean = clean

    # ------------------------------------------------------------ geometry (set per render, supersampled)
    def _setup(self, k):
        a = self.head_w * k / 2; b = 0.94 * a; Hh = 2 * b
        self.a, self.b, self.Hh = a, b, Hh
        self.W = int(self.head_w * k * 2.4)
        self.hx = self.W / 2; self.hy = 0.75 * a + b
        self.btop = self.hy + b - 0.14 * Hh
        self.bbot = self.btop + self.body_h * Hh
        self.fy = self.hy - b + self.height * Hh
        self.H = int(self.fy + 0.16 * Hh)
        self.lw = 0.058 * 2 * a                          # stick limb width
        self.ink_w = (0.075 if getattr(self, 'clean', False) else 0.05) * a     # outline weight (thick and even in the clean style)

    def _head_pts(self, hx, hy):
        a, b, n = self.a, self.b, self.square
        P = []
        for i in range(140):
            t = 2 * math.pi * i / 140; c, s = math.cos(t), math.sin(t)
            x = a * math.copysign(abs(c) ** (2 / n), c); y = b * math.copysign(abs(s) ** (2 / n), s)
            top, bot = max(0, -s), max(0, s)
            x *= (1 - self.crown * top ** 2)
            y -= b * self.crown * 0.35 * top ** 6
            x *= (1 + self.jaw * math.exp(-((s - 0.45) / 0.25) ** 2))
            x *= (1 - self.chin * bot ** 3)
            P.append((hx + x, hy + y))
        return P

    def _ux(self, u):
        """x on the head for a front-coordinate u (-1..1), turned by the yaw"""
        uu = max(-1.0, min(1.0, u + self.facing * 0.4))
        return self.hx + self.a * math.sin(uu * math.pi / 2)

    # ------------------------------------------------------------ head
    def _head(self, img, rnd):
        a, b, hx, hy = self.a, self.b, self.hx, self.hy
        P = self._head_pts(hx, hy)
        outer, inner = brush_ring(P, self.ink_w, self.light, rnd)
        self._head_outer, self._head_inner = outer, inner
        hm = poly_mask(img.size, inner); self._hm = hm
        x0, y0 = int(hx - a * 1.1), int(hy - b * 1.2); x1, y1 = int(hx + a * 1.1), int(hy + b * 1.1)
        yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        lx, ly = self.light
        cx, cy = hx + lx * a * 0.3, hy + ly * b * 0.3
        dd = np.sqrt(((xx - cx) / a) ** 2 + ((yy - cy) / b) ** 2)
        sh = (np.clip((dd - 0.12) / 1.05, 0, 1) ** 1.25 * 0.46) if CLEAN else np.clip((dd - 0.35) / 0.95, 0, 1) ** 1.6 * 0.34
        if CEL: sh = np.clip((dd - 0.62) / 0.06, 0, 1) * 0.5 + np.clip(dd / 1.3, 0, 1) * 0.04      # a crisp shadow crescent away from the light
        sh += np.clip((yy - hy) / b - 0.25, 0, 1) * 0.1                          # chin falls off
        base = np.array(self.skin[:3], np.float32); dark = np.array([138, 146, 178] if CLEAN else [150, 156, 182], np.float32)
        col = base[None, None] * (1 - sh[..., None]) + dark[None, None] * sh[..., None]
        patch = Image.fromarray(np.concatenate([col, np.full(sh.shape + (1,), 255, np.float32)], -1).astype(np.uint8))
        img.paste(patch, (x0, y0), hm.crop((x0, y0, x1, y1)))

    # ------------------------------------------------------------ hair (inside the head)
    def _hair(self, img, d, rnd):
        if not self.hair: return
        a, b, hx, hy, f = self.a, self.b, self.hx, self.hy, self.facing
        st = self.hair_style
        if self.hat and st in ('side', 'bun', 'mohawk', 'spiky', 'curly'): st = 'slick'      # under a hat only short hair shows
        if st == 'bald': return self._bald(img, rnd)
        if st == 'mohawk': return self._mohawk(img, rnd)
        lit = -1 if self.light[0] < 0 else 1
        out = []
        for k in range(19):
            t = (math.pi - 0.06) + (math.pi + 0.12) * k / 18
            out.append((hx + a * 1.25 * math.cos(t), hy + b * 1.25 * math.sin(t)))
        bob = st == 'bob'
        line = [(hx + a * 1.04, hy + b * (0.6 if bob else -0.1)), (self._ux(0.8), hy + b * (0.5 if bob else -0.3))] + ([(self._ux(0.78), hy - b * 0.28)] if bob else [])
        n = {'fringe': 9, 'bun': 7, 'side': 6, 'slick': 4, 'combed': 5, 'spiky': 7, 'curly': 13, 'receding': 5, 'buzz': 4, 'bob': 9,
             'ponytail': 9, 'pigtails': 9}.get(st, 7)
        notches, tips = [], []
        for k in range(n + 1):
            u = 0.74 - 1.48 * k / n
            base = {'slick': -0.68, 'side': -0.6, 'combed': -0.62, 'receding': -0.82, 'buzz': -0.66, 'spiky': -0.5, 'curly': -0.56}.get(st, -0.54)
            y = hy + b * (base + 0.6 * u ** 4)
            if st == 'side': y += b * max(0, self.part * u) * 0.55        # swept chunk on the part side (fixed, not lit)
            if st in ('fringe', 'bun', 'side', 'bob', 'ponytail', 'pigtails') and 0 < k < n:
                y += b * (0.1 if k % 2 else -0.02) * rnd.uniform(0.55, 1.35)
            elif st == 'spiky' and 0 < k < n:
                y += b * (0.22 if k % 2 else -0.05) * rnd.uniform(0.8, 1.2)          # sharp pointed bangs
            elif st == 'curly' and 0 < k < n:
                y += b * (0.07 if k % 2 else -0.01)                                 # tight round curls
            elif st == 'receding':
                y -= b * 0.2 * math.exp(-((abs(u) - 0.42) / 0.16) ** 2)              # high temples, widow's peak

            line.append((self._ux(u), y))
            if 0 < k < n: (tips if k % 2 else notches).append(line[-1])
        line += ([(self._ux(-0.78), hy - b * 0.28)] if bob else []) + [(self._ux(-0.8), hy + b * (0.5 if bob else -0.3)), (hx - a * 1.04, hy + b * (0.6 if bob else -0.1))]
        P = smooth(out + line, closed=True, n=6)
        mask = ImageChops.multiply(poly_mask(img.size, P), self._hm)
        hcol = self.hair if st != 'buzz' else tuple(int(self.hair[i] * 0.55 + self.skin[i] * 0.45) for i in range(3)) + (255,)
        layer = Image.new('RGBA', img.size, hcol)
        sh = Image.new('L', img.size, 0); sd = ImageDraw.Draw(sh)
        sd.line(smooth(line, n=6), fill=150, width=int(a * 0.16))
        sd.ellipse((hx - lit * a * 0.95 - a * 0.7, hy - b * 1.2, hx - lit * a * 0.95 + a * 0.7, hy + b * 0.4), fill=110)
        sh = sh.filter(ImageFilter.GaussianBlur(a * 0.08))
        layer.paste(Image.new('RGBA', img.size, shade(self.hair, 0.6)), (0, 0), sh)
        g = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
        cr = shade(self.hair, 0.48)

        def flow(px, py, t_end, bend=0.05):
            u = max(-1.0, min(1.0, (px - hx) / a)); ang = 1.5 * math.pi + u * 1.15
            tx, ty = hx + a * 0.95 * math.cos(ang), hy + b * 0.95 * math.sin(ang)
            ex, ey = px + (tx - px) * t_end, py + (ty - py) * t_end
            return [(px, py), ((px + ex) / 2 + u * a * bend, (py + ey) / 2 - b * bend * 0.5), (ex, ey)]
        if CLEAN:                                       # clean hair: solid colour lit like a volume (bright toward the light, dark away), one soft highlight
            x0_, y0_, x1_, y1_ = int(hx - a * 1.3), int(hy - b * 1.3), int(hx + a * 1.3), int(hy + b * 0.7)
            yy_, xx_ = np.mgrid[y0_:y1_, x0_:x1_].astype(np.float32)
            g_ = ((xx_ - hx) / a) * self.light[0] + ((yy_ - hy + b * 0.5) / b) * self.light[1]
            lt_ = np.clip(g_ * 0.9, 0, 1) ** 1.2; dk_ = np.clip(-g_ * 0.8, 0, 1) ** 1.1
            hc = np.array(hcol[:3], np.float32); hi = np.minimum(255, hc * 1.55 + 18); lo = hc * 0.55
            colh = hc[None, None] * (1 - lt_ - dk_)[..., None] + hi[None, None] * lt_[..., None] + lo[None, None] * dk_[..., None]
            gp = Image.fromarray(np.concatenate([np.clip(colh, 0, 255), np.full(lt_.shape + (1,), 255, np.float32)], -1).astype(np.uint8))
            layer.paste(gp, (x0_, y0_))
            sh2 = Image.new('L', img.size, 0); ImageDraw.Draw(sh2).line(smooth(line, n=6), fill=120, width=int(a * 0.14)); layer.paste(Image.new('RGBA', img.size, shade(self.hair, 0.5)), (0, 0), sh2.filter(ImageFilter.GaussianBlur(a * 0.06)))
            hlm = Image.new('L', img.size, 0); ImageDraw.Draw(hlm).ellipse((hx - lit * a * 0.25 - a * 0.42, hy - b * 1.02, hx - lit * a * 0.25 + a * 0.42, hy - b * 0.72), fill=55)
            layer.paste(Image.new('RGBA', img.size, (255, 255, 255, 255)), (0, 0), hlm.filter(ImageFilter.GaussianBlur(a * 0.12)))
            notches, tips = [], []; st_draw = False
        else: st_draw = True
        if st == 'buzz' and st_draw:                    # shaved: stipple instead of creases
            r2 = random.Random(9)
            for _ in range(500):
                x, y = hx + a * r2.uniform(-1, 1), hy - b * r2.uniform(0.2, 1.0)
                gd.ellipse((x - a * 0.008, y - a * 0.008, x + a * 0.008, y + a * 0.008), fill=shade(self.hair, 0.6))
            notches, tips = [], []
        if st == 'curly' and st_draw:                   # little curl loops all over
            r2 = random.Random(4)
            for _ in range(22):
                x, y = hx + a * r2.uniform(-0.85, 0.85), hy - b * r2.uniform(0.6, 0.95)
                gd.arc((x - a * 0.06, y - a * 0.05, x + a * 0.06, y + a * 0.05), 30, 300, fill=cr, width=max(2, int(self.ink_w * 0.35)))
        starts = [] if not st_draw else (list(notches) if st not in ('slick', 'combed') else
                  [(self._ux(u), hy + b * (-0.7 + 0.6 * u ** 4)) for u in (-0.55, -0.2, 0.15, 0.5)]) if st != 'buzz' else []
        if st_draw and st not in ('slick', 'combed', 'buzz'): starts += [(hx + s * a * 0.88, hy - b * 0.27) for s in (-1, 1)]
        for nx, ny in starts:
            stroke(gd, flow(nx, ny - b * 0.01, rnd.uniform(0.7, 0.9)), self.ink_w * 0.42, rnd, color=cr)
            o = lit * a * 0.045
            stroke(gd, [(x + o, y) for x, y in flow(nx, ny - b * 0.07, rnd.uniform(0.45, 0.65))], self.ink_w * 0.32, rnd,
                   color=(255, 255, 255, rnd.randint(90, 140)))
        for nx, ny in tips:
            if (nx - hx) * lit < 0 or rnd.random() < 0.5: continue
            stroke(gd, flow(nx, ny - b * 0.12, rnd.uniform(0.35, 0.5)), self.ink_w * 0.26, rnd, color=(255, 255, 255, 80))
        ga = [1.5 * math.pi + lit * t for t in (0.08, 0.28, 0.48, 0.64)]          # the big specular streak
        if st_draw: stroke(gd, [(hx + a * 0.82 * math.cos(q), hy + b * 0.82 * math.sin(q)) for q in ga], a * 0.075, rnd, color=(255, 255, 255, 165))
        layer.alpha_composite(g)
        img.paste(layer, (0, 0), mask)
        hl_ = Image.new('RGBA', img.size, (0, 0, 0, 0))          # hairline ink, clipped so it never pokes past the head
        brush_line(ImageDraw.Draw(hl_), smooth(line, n=6), self.ink_w * 0.95, self.light, rnd, INK, closed=False)
        hl_.putalpha(ImageChops.multiply(hl_.getchannel('A'), self._hm)); img.alpha_composite(hl_)
        if self.headband:                              # knit band wrapped round the skull: ribbed, lit, shadowing the hair
            col = hexc(self.headband)
            by0 = hy - b * 0.74
            band = [(hx + u * a, by0 + b * 0.3 * u * u) for u in (-1.15, -0.6, 0, 0.6, 1.15)]
            G = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = InkDraw(G, self.light, rnd, KIT, self.a * 0.012)
            stroke(gd, band, a * 0.22, rnd, taper=False)
            stroke(gd, band, a * 0.22 - self.ink_w * 1.3, rnd, col, taper=False)
            for i in range(30):                        # ribs
                u = i / 13 - 1.1; x, y = hx + u * a, by0 + b * 0.3 * u * u
                gd.line((x, y - a * 0.07, x + a * 0.01, y + a * 0.07), fill=shade(col, 0.8), width=max(2, int(a * 0.012)))
            for i in range(14):                        # knitted dots
                u = i / 7 - 0.95; x, y = hx + u * a, by0 + b * 0.3 * u * u; q = max(0.3, 1 - u * u)
                gd.ellipse((x - a * 0.028 * q, y - a * 0.028, x + a * 0.028 * q, y + a * 0.028), fill=shade(col, 0.4))
                gd.ellipse((x - a * 0.012 * q, y - a * 0.02, x + a * 0.004 * q, y - a * 0.006), fill=(255, 255, 255, 140))
            wear(img, G, self.light, a, rnd, roll=0.4, lip=0.4, dist=0.04, blur=0.025, k=0.5, clip=self._hm)

    def _bald(self, img, rnd):
        """bald: big scalp shine + tufts over the ears (inside the head outline)"""
        a, b, hx, hy = self.a, self.b, self.hx, self.hy; lit = -1 if self.light[0] < 0 else 1
        g = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
        stroke(gd, [(hx + lit * a * 0.55, hy - b * 0.55), (hx + lit * a * 0.3, hy - b * 0.78), (hx, hy - b * 0.86)], a * 0.09, rnd, color=(255, 255, 255, 200))
        for s_ in (-1, 1):
            P = smooth([(hx + s_ * a * 1.1, hy - b * 0.35), (hx + s_ * a * 0.84, hy - b * 0.3), (hx + s_ * a * 0.8, hy - b * 0.1), (hx + s_ * a * 0.86, hy + b * 0.05),
                        (hx + s_ * a * 0.8, hy + b * 0.2), (hx + s_ * a * 1.1, hy + b * 0.25)], closed=True, n=5)
            gd.polygon(P, fill=self.hair)
            brush_line(gd, P[2:-3], self.ink_w * 0.7, self.light, rnd, INK, closed=False)
        g.putalpha(ImageChops.multiply(g.getchannel('A'), self._hm)); img.alpha_composite(g)

    def _mohawk(self, img, rnd):
        """shaved sides (stipple) + a central strip of hair"""
        a, b, hx, hy = self.a, self.b, self.hx, self.hy
        g = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(g); r2 = random.Random(9)
        for _ in range(400):
            x, y = hx + a * r2.uniform(-1, 1), hy - b * r2.uniform(0.25, 1.0)
            gd.ellipse((x - a * 0.008, y - a * 0.008, x + a * 0.008, y + a * 0.008), fill=shade(self.hair, 0.7)[:3] + (150,))
        cx = self._ux(0)
        P = smooth([(cx - a * 0.2, hy - b * 0.5), (cx - a * 0.22, hy - b * 1.2), (cx + a * 0.22, hy - b * 1.2), (cx + a * 0.2, hy - b * 0.5), (cx, hy - b * 0.42)], closed=True, n=5)
        gd.polygon(P, fill=self.hair)
        stroke(gd, [(cx - a * 0.08, hy - b * 0.6), (cx - a * 0.06, hy - b * 1.0)], a * 0.04, rnd, color=(255, 255, 255, 150))
        g.putalpha(ImageChops.multiply(g.getchannel('A'), self._hm)); img.alpha_composite(g)
        g = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
        brush_line(gd, [(cx - a * 0.2, hy - b * 0.5), (cx, hy - b * 0.42), (cx + a * 0.2, hy - b * 0.5)], self.ink_w * 0.8, self.light, rnd, INK, closed=False)
        g.putalpha(ImageChops.multiply(g.getchannel('A'), self._hm)); img.alpha_composite(g)
        self._mohawk_spikes = cx

    def _tails(self, img, rnd):
        """ponytail / pigtails: separate hair pieces behind the head (like the bun), with a hair tie"""
        a, b, hx, hy, f = self.a, self.b, self.hx, self.hy, self.facing
        sides = [(-1 if f >= 0 else 1) * self.part] if self.hair_style == 'ponytail' else [-1, 1]
        for s_ in sides:
            top = (hx + s_ * a * 0.82, hy - b * (0.55 if self.hair_style == 'ponytail' else 0.2))
            P = smooth([top, (top[0] + s_ * a * 0.35, top[1] + b * 0.15), (top[0] + s_ * a * 0.5, top[1] + b * 0.6), (top[0] + s_ * a * 0.38, top[1] + b * 1.05),
                        (top[0] + s_ * a * 0.2, top[1] + b * 0.75), (top[0] + s_ * a * 0.05, top[1] + b * 0.3)], closed=True, n=6)
            o, i = brush_ring(P, self.ink_w * 0.9, self.light, rnd)
            dd = ImageDraw.Draw(img); dd.polygon(i, fill=self.hair); paste_ring(img, o, i)
            for k in range(3):
                t0 = 0.25 + 0.2 * k
                stroke(dd, [(top[0] + s_ * a * (0.12 + 0.08 * k), top[1] + b * 0.2), (top[0] + s_ * a * (0.3 + 0.03 * k), top[1] + b * (0.6 + t0 * 0.4))], self.ink_w * 0.35, rnd, color=shade(self.hair, 0.5))
            stroke(dd, [(top[0] + s_ * a * 0.22, top[1] + b * 0.25), (top[0] + s_ * a * 0.36, top[1] + b * 0.55)], a * 0.04, rnd, color=(255, 255, 255, 140))
            G = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = InkDraw(G, self.light, rnd, KIT, a * 0.012)
            tx, ty = top[0] + s_ * a * 0.1, top[1] + b * 0.1
            gd.ellipse((tx - a * 0.09, ty - a * 0.07, tx + a * 0.09, ty + a * 0.07), fill=self.tie_color, outline=KIT, width=max(2, int(a * 0.02)))
            wear(img, G, self.light, a, rnd, shade_=False, dist=0.02, k=0.4)

    def _hair_back(self, img, d, rnd):                  # bun (behind the head silhouette)
        if self.hair and self.hair_style in ('ponytail', 'pigtails'): return self._tails(img, rnd)
        if not self.hair or not (self.hair_style == 'bun' or self.tuft == 'bun'): return
        if self.hat and self.hat not in ('crown', 'nurse', 'party'): return
        a, b = self.a, self.b
        bx, by, br = self.hx - self.facing * a * 0.15, self.hy - b * 1.08, a * 0.3
        P = circ(bx, by, br, br * 0.85, 30)
        o, i = brush_ring(P, self.ink_w, self.light, rnd)
        d.polygon(i, fill=shade(self.hair, 0.9)); paste_ring(img, o, i)
        stroke(d, [(bx - br * 0.5, by - br * 0.35), (bx - br * 0.1, by - br * 0.6)], a * 0.04, rnd, color=(255, 255, 255, 150))
        if self.pin:                                   # pencil pushed through the bun
            G = Image.new('RGBA', img.size, (0, 0, 0, 0))
            pencil(ImageDraw.Draw(G), (bx + a * 0.5, by - a * 0.4), (bx - a * 0.12, by + a * 0.14), a * 0.085, self.ink_w)
            wear(img, G, self.light, a, rnd, shade_=False, dist=0.03, blur=0.015, k=0.5)

    def _hair_front(self, img, d, rnd):                 # cowlick tuft (may poke out)
        if not self.hair or self.hat: return
        if self.tuft is True or (self.tuft is None and self.hair_style in ('side', 'slick', 'spiky')):
            a, b = self.a, self.b
            tx, ty = self.hx - self.facing * a * 0.1, self.hy - b * 0.98
            tp = [(tx - a * 0.17, ty + b * 0.06), (tx - a * 0.05, ty - b * 0.2), (tx + a * 0.21, ty - b * 0.31),
                  (tx + a * 0.08, ty - b * 0.12), (tx + a * 0.17, ty + b * 0.06)]
            P = smooth(tp, closed=True, n=6)
            o, i = brush_ring(P, self.ink_w * 0.85, self.light, rnd)
            d.polygon(i, fill=self.hair); paste_ring(img, o, i)
        if self.hair_style == 'mohawk':                # the crest pokes up like a cowlick
            a, b, cx, hy = self.a, self.b, getattr(self, '_mohawk_spikes', self.hx), self.hy
            pts = [(cx - a * 0.22, hy - b * 0.86)]
            for k in range(5):
                x = cx - a * 0.2 + a * 0.1 * k; pts += [(x, hy - b * (1.22 + 0.06 * (k % 2))), (x + a * 0.05, hy - b * 0.95)]
            pts += [(cx + a * 0.22, hy - b * 0.86)]
            o, i = brush_ring(pts, self.ink_w * 0.85, self.light, rnd)
            d.polygon(i, fill=self.hair); paste_ring(img, o, i)

    # ------------------------------------------------------------ face
    def _face(self, img, d, e, rnd):
        a, b, hx, hy, f = self.a, self.b, self.hx, self.hy, self.facing
        cx, cy = hx + f * a * 0.42, hy + b * 0.06
        eg = a * 0.56 * (1 - 0.25 * abs(f)); re = a * 0.18
        skin_here = img.getpixel((int(cx), int(cy)))
        eyes = [(cx - eg / 2, cy, -1), (cx + eg / 2, cy, 1)]
        self._eyes = []
        for i, (ex, ey, side) in enumerate(eyes):
            s = 0.85 if (i == 0 and f > 0.2) or (i == 1 and f < -0.2) else 1.0
            op, rs = (e['ol'], e['rl']) if i == 0 else (e['orr'], e['rr'])
            if self.eyes in ('heavy', 'sleepy') and op > 0.12: op = max(0.3, op - 0.2)          # heavy lids
            s *= {'big': 1.18, 'narrow': 0.9, 'small': 0.78}.get(self.eyes, 1.0)
            if CEL: s *= 0.68                                                         # small dot eyes, like the reference
            inner = 1 if i == 0 else -1                   # direction toward the nose
            self._eye(img, d, ex, ey, re * s, op, e['es'], e['px'], e['py'], e['ps'], e['lc'], e['lt'], inner, skin_here, rnd)
            self._eyes.append((ex, ey, re * s * e['es'], inner, rs, e['bl'] if i == 0 else e['br'], op))
        # mouth
        mx, my = cx + e['mk'] * a * 0.05, hy + b * 0.55
        self._mouth(img, d, mx, my, e, rnd)
        if e['sweat'] > 0.3:
            sx, sy, r = hx + a * 0.78, hy - b * 0.3, a * 0.07
            P = [(sx, sy - r * 2.2)] + [(sx + r * math.cos(t), sy + r * math.sin(t)) for t in np.linspace(-0.3, math.pi + 0.3, 14)]
            d.polygon(P, fill=(170, 214, 240, 255)); d.line(P + [P[0]], fill=INK, width=int(self.ink_w * 0.5))
            d.ellipse((sx - r * 0.45, sy - r * 0.2, sx - r * 0.05, sy + r * 0.3), fill=(255, 255, 255, 230))

    def _eye(self, img, d, ex, ey, re, op, es, px, py, ps, lc, lt, inner, skin, rnd):
        if CLEAN: return self._eye_clean(img, d, ex, ey, re, op, es, px, py, ps, lc, lt, inner, skin, rnd)
        rx = re * es; ry = rx * (0.72 if self.eyes == 'narrow' else 1.1); w = max(3, re * 0.22)
        if op < 0.12:
            if lc > 0.3:
                pts = [(ex - rx, ey + ry * 0.2), (ex, ey - ry * 0.5), (ex + rx, ey + ry * 0.2)]
            elif lc < -0.3:
                pts = [(ex - inner * rx, ey - ry * 0.55), (ex + inner * rx * 0.75, ey), (ex - inner * rx, ey + ry * 0.55)]
            else:
                pts = [(ex - rx, ey), (ex, ey + ry * 0.12), (ex + rx, ey)]
            stroke(d, pts, re * 0.3, rnd, sm=(lc >= -0.3))
            return
        pad = int(rx * 2.2); ox, oy = int(ex) - pad, int(ey) - pad
        p = Image.new('RGBA', (2 * pad, 2 * pad), (0, 0, 0, 0)); pd = ImageDraw.Draw(p)
        lx, ly = ex - ox, ey - oy
        pd.ellipse((lx - rx, ly - ry, lx + rx, ly + ry), fill=(255, 255, 255, 255), outline=INK, width=int(w))
        rp = rx * 0.4 * ps; qx, qy = lx + px * rx * 0.42, ly + py * ry * 0.42
        pd.ellipse((qx - rp, qy - rp, qx + rp, qy + rp), fill=INK)
        if op < 0.97:
            y0 = ly - ry + 2 * ry * (1 - op); tn = math.tan(math.radians(lt))
            yl = lambda x: y0 + tn * (x - lx) * inner
            cover = [(lx - rx - w * 2, yl(lx - rx - w * 2)), (lx + rx + w * 2, yl(lx + rx + w * 2)), (lx + rx + w * 2, 0), (lx - rx - w * 2, 0)]
            m = Image.new('L', p.size, 0); ImageDraw.Draw(m).ellipse((lx - rx - w, ly - ry - w, lx + rx + w, ly + ry + w), fill=255)
            cm = ImageChops.multiply(m, poly_mask(p.size, cover))
            p.paste(Image.new('RGBA', p.size, skin), (0, 0), cm)
            # visible part of the outline must be gone above the lid -> already covered; draw the lid line
            stroke(pd, [(lx - rx * 1.12, yl(lx - rx * 1.12)), (lx, yl(lx) - ry * 0.04), (lx + rx * 1.12, yl(lx + rx * 1.12))], re * 0.3, rnd, taper=False)
        img.alpha_composite(p, (ox, oy))
        if self.eyes in ('bags', 'sleepy'):            # bags under the eyes
            stroke(d, [(ex - rx * 0.8, ey + ry * 1.25), (ex, ey + ry * 1.5), (ex + rx * 0.8, ey + ry * 1.25)], re * 0.12, rnd, color=shade(skin, 0.7))

    def _eye_clean(self, img, d, ex, ey, re, op, es, px, py, ps, lc, lt, inner, skin, rnd):
        """the clean eye (like the reference shorts): a solid black oval with one white shine; lids are a thick
        clean stroke that cuts the oval; closed eyes are one bold arc"""
        w = re * 0.34
        if op < 0.12:
            if lc > 0.3: pts = [(ex - re * 0.8, ey + re * 0.15), (ex, ey - re * 0.4), (ex + re * 0.8, ey + re * 0.15)]
            elif lc < -0.3: pts = [(ex - inner * re * 0.8, ey - re * 0.45), (ex + inner * re * 0.6, ey), (ex - inner * re * 0.8, ey + re * 0.45)]
            else: pts = [(ex - re * 0.85, ey - re * 0.05), (ex, ey + re * 0.25), (ex + re * 0.85, ey - re * 0.05)]
            stroke(d, pts, w, rnd, taper=False, sm=(lc >= -0.3)); return
        if self.eyes in ('heavy', 'sleepy'): op = max(op, 0.45)
        ry = re * 1.15 * es * (0.8 if self.eyes == 'narrow' else 1.0); rx = re * 0.74 * es
        qx, qy = ex + px * re * 0.22, ey + py * re * 0.22
        pad = int(re * 3); ox, oy = int(ex) - pad, int(ey) - pad
        p = Image.new('RGBA', (2 * pad, 2 * pad), (0, 0, 0, 0)); pd = ImageDraw.Draw(p)
        lx_, ly_ = qx - ox, qy - oy
        pd.ellipse((lx_ - rx, ly_ - ry, lx_ + rx, ly_ + ry), fill=(22, 20, 26, 255))
        sr = rx * 0.34; pd.ellipse((lx_ - rx * 0.45 - sr, ly_ - ry * 0.45 - sr, lx_ - rx * 0.45 + sr, ly_ - ry * 0.45 + sr), fill=(255, 255, 255, 235))
        if op < 0.97:
            y0 = ly_ - ry + 2 * ry * (1 - op); tn = math.tan(math.radians(lt)); yl = lambda x: y0 + tn * (x - lx_) * inner
            cover = [(lx_ - rx * 2, yl(lx_ - rx * 2)), (lx_ + rx * 2, yl(lx_ + rx * 2)), (lx_ + rx * 2, 0), (lx_ - rx * 2, 0)]
            m = poly_mask(p.size, cover); p.putalpha(ImageChops.subtract(p.getchannel('A'), m))
            stroke(pd, [(lx_ - rx * 1.35, yl(lx_ - rx * 1.35)), (lx_, yl(lx_) - ry * 0.05), (lx_ + rx * 1.35, yl(lx_ + rx * 1.35))], w * 0.9, rnd, taper=False, color=(22, 20, 26, 255))
        img.alpha_composite(p, (ox, oy))

    def _brows(self, d, rnd):
        a = self.a
        for ex, ey, rx, inner, raise_, ang, op in self._eyes:
            ry = rx * 1.1
            cyb = ey - max(ry, self.a * 0.11) - a * 0.09 - raise_ * a
            st = self.brows or 'wedge'
            L = a * {'bushy': 0.46, 'thin': 0.44, 'short': 0.28}.get(st, 0.42); th = a * {'bushy': 0.16, 'thin': 0.05, 'short': 0.12}.get(st, 0.105)
            r = math.radians(ang)
            inn = (ex + inner * L / 2 * math.cos(r), cyb - L / 2 * math.sin(r))
            out = (ex - inner * L / 2 * math.cos(r), cyb + L / 2 * math.sin(r))
            dx, dy = inn[0] - out[0], inn[1] - out[1]; ln = math.hypot(dx, dy); nx, ny = -dy / ln, dx / ln
            if ny > 0: nx, ny = -nx, -ny
            up, lo = [], []
            for k in range(13):
                t = k / 12; arch = a * 0.035 * math.sin(math.pi * t)
                x, y = out[0] + dx * t, out[1] + dy * t - arch
                tt = th * ((0.55 + 0.45 * t) if st == 'thin' else (0.12 + 0.88 * t ** 0.7))
                if CLEAN: tt = th * 0.62 * (0.75 + 0.25 * math.sin(math.pi * t))           # even, rounded, bold
                elif st == 'bushy': tt *= 1 + 0.25 * (k % 2)                       # shaggy top edge
                up.append((x + nx * tt * 0.5, y + ny * tt * 0.5)); lo.append((x - nx * tt * 0.5, y - ny * tt * 0.5))
            bc = self.brow_color or INK
            d.polygon(up + lo[::-1], fill=bc)
            rr_ = th * (0.31 if CLEAN else 0.5); d.ellipse((inn[0] - rr_, inn[1] - rr_, inn[0] + rr_, inn[1] + rr_), fill=bc)
            if CLEAN: d.ellipse((out[0] - rr_ * 0.75, out[1] - rr_ * 0.75, out[0] + rr_ * 0.75, out[1] + rr_ * 0.75), fill=bc)
            if st == 'unibrow': inner_pts = getattr(self, '_ub', []); inner_pts.append(inn); self._ub = inner_pts
        if (self.brows or '') == 'unibrow' and len(getattr(self, '_ub', [])) == 2:
            (x0, y0), (x1, y1) = self._ub; th = a * 0.09
            d.polygon([(x0, y0 - th * 0.4), (x1, y1 - th * 0.4), (x1, y1 + th * 0.3), ((x0 + x1) / 2, (y0 + y1) / 2 + th * 0.1), (x0, y0 + th * 0.3)], fill=self.brow_color or INK)
        self._ub = []

    def _mouth(self, img, d, mx, my, e, rnd):
        a = self.a; mw = a * e['mw'] * 1.3; mh = a * 0.13 * e['mc']; sk = e['mk'] * a * 0.05
        self._mouth_geo = (mx, my, mw, mh, e['mo'], e['teeth'])
        if e.get('grit', 0) > 0.5:                          # clenched teeth: a white grid of teeth inside a wide lens-shaped mouth
            gw, gh = mw * 1.05, a * 0.2; N = 24
            top = [(mx - gw / 2 + gw * t, my - gh * 0.45 - mh * 0.4 * (1 - (2 * t - 1) ** 2) + sk * (1 - 2 * t)) for t in np.linspace(0, 1, N)]
            bot = [(x, y + gh * (0.25 + 0.75 * (1 - (2 * t - 1) ** 2) ** 0.6)) for (x, y), t in zip(top, np.linspace(0, 1, N))]
            P = top + bot[::-1]
            d.polygon(P, fill=(250, 248, 240, 255))
            midy = lambda t: (top[int(t * (N - 1))][1] + bot[int(t * (N - 1))][1]) / 2
            stroke(d, [(x, midy(t)) for (x, _), t in zip(top, np.linspace(0, 1, N))], a * 0.03, rnd, taper=False)
            for k in range(1, 6):
                t = k / 6; i = int(t * (N - 1)); x = top[i][0]
                d.line((x, top[i][1] + a * 0.01, x, bot[i][1] - a * 0.01), fill=INK, width=max(1, int(a * 0.025)))
            d.line(P + [P[0]], fill=INK, width=int(a * 0.04), joint='curve')
            return
        if e['mo'] < 0.08:
            pts = [(mx - mw / 2, my - mh + sk), (mx, my + mh), (mx + mw / 2, my - mh - sk)]
            stroke(d, pts, a * (0.068 if CLEAN else 0.05), rnd, taper=not CLEAN)
            return
        depth = a * 0.34 * e['mo']
        N = 24
        upper = [(mx - mw / 2 + mw * t, my - mh * 0.6 + mh * 1.2 * (1 - (2 * t - 1) ** 2) * 0.5 + sk * (1 - 2 * t)
                  - depth * 0.3 * (1 - (2 * t - 1) ** 2) ** 0.8) for t in np.linspace(0, 1, N)]
        lower = [(x, y + depth * 1.3 * (1 - (2 * t - 1) ** 2) ** 0.8) for (x, y), t in zip(upper, np.linspace(0, 1, N))]
        P = upper + lower[::-1]
        x0 = int(min(p[0] for p in P)) - 20; y0 = int(min(p[1] for p in P)) - 20
        x1 = int(max(p[0] for p in P)) + 20; y1 = int(max(p[1] for p in P)) + 20
        pm = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0)); pd = ImageDraw.Draw(pm)
        L = [(x - x0, y - y0) for x, y in P]
        pd.polygon(L, fill=MOUTH)
        m = poly_mask(pm.size, L)
        t = Image.new('RGBA', pm.size, (0, 0, 0, 0)); td = ImageDraw.Draw(t)
        bx, by = mx - x0, my - y0 + depth * 0.75
        td.ellipse((bx - mw * 0.32, by - depth * 0.3, bx + mw * 0.32, by + depth * 0.5), fill=TONGUE)
        if e['teeth'] > 0.3:
            Lu = [(x - x0, y - y0) for x, y in upper]
            td.polygon(Lu + [(x, y + depth * 0.22 * e['teeth']) for x, y in Lu[::-1]], fill=(250, 248, 240, 255))
        t.putalpha(ImageChops.multiply(t.getchannel('A'), m))
        pm.alpha_composite(t)
        pd.line(L + [L[0]], fill=INK, width=int(a * (0.05 if CLEAN else 0.035)), joint='curve')
        img.alpha_composite(pm, (x0, y0))

    def _glasses(self, img, d, rnd):
        if not self.glasses: return
        G = Image.new('RGBA', img.size, (0, 0, 0, 0)); d = InkDraw(G, self.light, rnd, KIT, self.a * 0.012); self._glG = G
        a = self.a; c = self.glasses_color
        pts = []
        for ex, ey, rx, inner, *_ in self._eyes:
            r = max(rx, a * 0.13) * 1.55
            if self.glasses == 'round':
                d.ellipse((ex - r, ey - r, ex + r, ey + r), outline=INK, width=int(a * 0.06))
                d.ellipse((ex - r + a * 0.015, ey - r + a * 0.015, ex + r - a * 0.015, ey + r - a * 0.015), outline=c, width=int(a * 0.03))
                d.arc((ex - r * 0.75, ey - r * 0.75, ex + r * 0.75, ey + r * 0.75), 200, 250, fill=(255, 255, 255, 200), width=int(a * 0.025))
                pts.append((ex + inner * r, ey, ex - inner * r))
            else:                                       # half-moon readers sitting low, with a bead chain
                yy = ey + r * 0.15
                d.chord((ex - r, yy - r * 0.75, ex + r, yy + r * 0.75), 0, 180, fill=(255, 255, 255, 40), outline=INK, width=int(a * 0.05))
                d.arc((ex - r + a * 0.015, yy - r * 0.75 + a * 0.015, ex + r - a * 0.015, yy + r * 0.75 - a * 0.015), 0, 180, fill=c, width=int(a * 0.03))
                d.line((ex - r, yy, ex + r, yy), fill=INK, width=int(a * 0.04))
                pts.append((ex + inner * r, yy, ex - inner * r))
        if len(pts) == 2:
            (xa, ya, oa), (xb, yb, ob) = pts
            stroke(d, [(xa, ya), ((xa + xb) / 2, ya - a * 0.06), (xb, yb)], a * 0.04, rnd, taper=False)
            if self.glasses == 'half':
                for (xi, yi, xo) in pts:
                    side = 1 if xo > xi else -1
                    for k in range(9):                  # chain runs out to the ear, then behind the head
                        t = k / 8; x = xo + (self.hx + side * self.a * 0.97 - xo) * t
                        y = yi + self.b * 0.12 * math.sin(math.pi * t) + self.b * 0.1 * t
                        d.ellipse((x - a * 0.018, y - a * 0.018, x + a * 0.018, y + a * 0.018), fill=c)

    def _hat(self, img, d, rnd):
        if not self.hat: return
        if self.hat != 'cap':
            from crabey_wardrobe import hat
            return hat(self, img, rnd)
        a, b, hx, hy, f, c, lt = self.a, self.b, self.hx, self.hy, self.facing, self.hat_color, self.light
        crown = smooth([(hx - a * 0.98, hy - b * 0.36), (hx - a * 0.82, hy - b * 0.88), (hx, hy - b * 1.12),
                        (hx + a * 0.82, hy - b * 0.88), (hx + a * 0.98, hy - b * 0.36)], closed=True, n=8)
        G = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = InkDraw(G, self.light, rnd, KIT, self.a * 0.012)
        gd.polygon(crown, fill=c)
        top = (hx + f * a * 0.12, hy - b * 1.1)
        for u in (-0.62, 0.0, 0.62):                   # panel seams from the button down to the band
            uu = max(-0.95, min(0.95, u + f * 0.3)); end = (hx + uu * a * 0.98, hy - b * 0.42)
            mid = ((top[0] + end[0]) / 2 + uu * a * 0.12, (top[1] + end[1]) / 2)
            seam = smooth([top, mid, end], n=8)
            gd.line(seam, fill=shade(c, 0.55), width=max(2, int(a * 0.022)))
            off = [(x - lt[0] * a * 0.03, y - lt[1] * a * 0.03) for x, y in seam]
            for j in range(0, len(off) - 1, 3): gd.line(off[j:j + 2], fill=shade(c, 1.45), width=max(2, int(a * 0.01)))
        gd.polygon(smooth([(hx - a * 0.98, hy - b * 0.36), (hx - a * 0.96, hy - b * 0.48), (hx, hy - b * 0.52),
                           (hx + a * 0.96, hy - b * 0.48), (hx + a * 0.98, hy - b * 0.36)], n=6) + [(hx, hy - b * 0.33)], fill=shade(c, 0.8))
        wear(img, G, lt, a, rnd, edge=crown + [crown[0]], ink_w=self.ink_w, roll=0.34, lip=0.4, dist=0.03, k=0.4)
        # top button + metal badge
        for (x, y, r, col) in ((top[0], top[1] + b * 0.03, a * 0.065, c), (hx + f * a * 0.3, hy - b * 0.72, a * 0.13, hexc('#e8b83c'))):
            G = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = InkDraw(G, self.light, rnd, KIT, self.a * 0.012)
            for k in range(7, 0, -1):
                t = k / 7; o = (1 - t) * r * 0.3
                gd.ellipse((x - r * t + lt[0] * o, y - r * t + lt[1] * o, x + r * t + lt[0] * o, y + r * t + lt[1] * o), fill=shade(col, 0.7 + 0.45 * (1 - t)))
            gd.ellipse((x - r, y - r, x + r, y + r), outline=INK, width=max(2, int(a * 0.022)))
            if r > a * 0.1:
                st = [(x + (r * 0.55 if j % 2 == 0 else r * 0.24) * math.cos(-math.pi / 2 + j * math.pi / 5),
                       y + (r * 0.55 if j % 2 == 0 else r * 0.24) * math.sin(-math.pi / 2 + j * math.pi / 5)) for j in range(10)]
                gd.polygon(st, fill=shade(col, 0.6)); gd.polygon([(px - a * 0.006, py - a * 0.006) for px, py in st], fill=(255, 240, 180, 255))
            wear(img, G, lt, a, rnd, shade_=False, dist=0.02, blur=0.012, k=0.5)
        # brim with real thickness: dark underside showing below the lit top, stitched rows, big shadow on the face
        bx0 = hx + f * a * 0.5
        brim = smooth([(bx0 - a * 0.78, hy - b * 0.42), (bx0 + a * 0.98, hy - b * 0.46), (bx0 + a * 1.04, hy - b * 0.3), (bx0 - a * 0.72, hy - b * 0.27)], closed=True, n=6)
        under = [(x, y + a * 0.05) for x, y in brim]
        G = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = InkDraw(G, self.light, rnd, KIT, self.a * 0.012)
        gd.polygon(under, fill=shade(c, 0.38)); gd.polygon(brim, fill=shade(c, 0.85))
        for t in (0.35, 0.6):
            row = [(bx0 - a * 0.72 + (a * 1.72) * s_, hy - b * (0.42 - 0.12 * t) - a * 0.02 * math.sin(math.pi * s_)) for s_ in np.linspace(0.05, 0.95, 40)]
            for j in range(0, len(row) - 1, 2): gd.line(row[j:j + 2], fill=shade(c, 1.35), width=max(2, int(a * 0.01)))
        edge = [(x, y) for x, y in under if y > hy - b * 0.38] or None
        wear(img, G, lt, a, rnd, edge=brim + [brim[0]], ink_w=self.ink_w * 0.9, roll=0.22, lip=0.5, dist=0.2, blur=0.06, k=0.6)

    # ------------------------------------------------------------ body + clothes
    def _body(self, img, rnd):
        """The bean, DRESSED: every garment / accessory is its own physical layer, the way the references build it:
        * each panel gets its own rounded shading (edges roll into shade), a lit lip on the edge facing the light,
          and a bold brush-ink edge
        * each layer casts a soft shadow onto what is under it (the shirt sits recessed under the vest/apron/strap)
        * accessories have thickness: domed buttons with thread holes, embroidered patches with stitched gold rims,
          metal with gradients, a beaded rope necklace that throws its own shadow
        * stitching on seams/hems/straps, cloth folds at armpits, under straps and above belts
        * patterns wrap round the bean (bands sag, dots squash at the sides); the body's volume light goes over all"""
        a, Hh, lt = self.a, self.Hh, self.light
        bx, top, bot = self.hx, self.btop, self.bbot
        wt, wb = a * 0.58 * self.body_w, a * 0.84 * self.body_w
        # local canvas around the body
        Wl, Hl = int(2 * wb + a * 1.8), int(self.fy - top + Hh * 0.4)
        ox, oy = int(bx - Wl / 2), int(top - Hh * 0.25)
        cx0, ct, cb = bx - ox, top - oy, bot - oy
        pts = [(cx0 - wt, ct + Hh * 0.05), (cx0 - wt * 0.6, ct - Hh * 0.02), (cx0 + wt * 0.6, ct - Hh * 0.02), (cx0 + wt, ct + Hh * 0.05),
               (cx0 + wb, ct + (cb - ct) * 0.58), (cx0 + wb * 0.85, cb - Hh * 0.06), (cx0, cb + Hh * 0.01), (cx0 - wb * 0.85, cb - Hh * 0.06),
               (cx0 - wb, ct + (cb - ct) * 0.58)]
        P = smooth(pts, closed=True, n=12)
        outer, inner = brush_ring(P, self.ink_w * 1.05, lt, rnd)
        size = (Wl, Hl)
        base = Image.new('RGBA', size, (0, 0, 0, 0)); bd = ImageDraw.Draw(base)
        over = Image.new('RGBA', size, (0, 0, 0, 0)); behind = Image.new('RGBA', size, (0, 0, 0, 0))
        bd.polygon(inner, fill=self.body)
        mask = poly_mask(size, inner)
        m = np.array(mask) > 0
        ys = np.where(m.any(1))[0]; y0, y1 = ys[0], ys[-1]
        Lx = np.full(Hl, cx0); Rx = np.full(Hl, cx0)
        for y in ys:
            xs = np.where(m[y])[0]; Lx[y], Rx[y] = xs[0], xs[-1]
        lit = -1 if lt[0] < 0 else 1
        tilt = self.facing * 0.35

        def shoulder(side, vv=0.2, Lx=Lx.copy(), Rx=Rx.copy(), y0=y0, y1=y1):
            yi = int(y0 + vv * (y1 - y0))
            return (Lx[yi] if side < 0 else Rx[yi]) + side * self.lw * 0.2 + ox, float(yi + oy)
        self._shoulder = shoulder

        def wrap(u, v):
            y = y0 + v * (y1 - y0); yi = int(min(max(y, y0), y1))
            c, hw = (Lx[yi] + Rx[yi]) / 2, (Rx[yi] - Lx[yi]) / 2
            uu = max(-1.0, min(1.0, u + tilt))
            return c + hw * math.sin(uu * math.pi / 2) * 0.98, y + a * 0.05 * math.cos(uu * math.pi / 2)

        def band(u0, u1, v0, v1, n=24):
            return [wrap(u0 + (u1 - u0) * i / n, v0) for i in range(n + 1)] + [wrap(u1 - (u1 - u0) * i / n, v1) for i in range(n + 1)]

        def sq(u): return max(0.15, math.cos(max(-1, min(1, u + tilt)) * math.pi / 2))
        lx, ly = lt
        A = lambda k: max(1, int(a * k))

        # ---------- physical-layer helpers
        def drop_shadow(under, lay_mask, dist=0.035, blur=0.025, k=0.42):
            sh = shift(lay_mask, int(-lx * a * dist), int(-ly * a * dist)).filter(ImageFilter.GaussianBlur(a * blur))
            arr = np.array(under).astype(np.float32)
            f = 1 - k * (np.array(sh, np.float32) / 255.0)
            arr[..., :3] *= f[..., None]
            under.paste(Image.fromarray(arr.clip(0, 255).astype(np.uint8)), (0, 0))

        def panel_shade(G, gm, roll=0.26, lip=0.35):
            f = np.array(gm.filter(ImageFilter.GaussianBlur(a * 0.07)), np.float32) / 255.0
            arr = np.array(G).astype(np.float32)
            arr[..., :3] *= (1 - roll * (1 - f))[..., None]                   # edges roll away into shade
            rim = ImageChops.subtract(gm, shift(gm, int(-lx * a * 0.025), int(-ly * a * 0.025)))
            rim = np.array(rim.filter(ImageFilter.GaussianBlur(a * 0.008)), np.float32) / 255.0
            arr[..., :3] += (rim * 255 * lip)[..., None]                       # lit lip on the edge facing the light
            G.paste(Image.fromarray(arr.clip(0, 255).astype(np.uint8)), (0, 0))

        def put(G, edge=None, shadow=True, shade=True, ink=0.75, **kw):
            gm = G.getchannel('A').point(lambda p: 255 if p > 8 else 0)
            gm = ImageChops.multiply(gm, mask) if kw.get('clip', True) else gm
            G.putalpha(ImageChops.multiply(G.getchannel('A'), gm))
            if shade: panel_shade(G, gm, kw.get('roll', 0.26) * (0.55 if CLEAN else 1), kw.get('lip', 0.35) * (0.45 if CLEAN else 1))
            if edge is not None:
                brush_line(ImageDraw.Draw(G), edge, self.ink_w * ink * 1.15, lt, rnd, KIT)
            elif shade and kw.get('auto_ink', True):
                rg = ink_ring(gm, self.ink_w * 0.75, lt)
                if kw.get('clip', True): rg = ImageChops.multiply(rg, mask)
                ik = Image.new('RGBA', size, KIT); ik.putalpha(rg); G.alpha_composite(ik)
            if shadow: drop_shadow(base, gm, kw.get('dist', 0.035), kw.get('blur', 0.025), kw.get('k', 0.42))
            {'base': base, 'over': over, 'behind': behind}[kw.get('layer', 'base')].alpha_composite(G)

        def new(): G = Image.new('RGBA', size, (0, 0, 0, 0)); return G, InkDraw(G, lt, rnd, KIT, a * 0.012)

        def stitches(d, path, col=(255, 255, 255, 120), w=None, dash=0.045):
            w = w or max(2, int(a * 0.012)); acc = 0; on = True
            for p0, p1 in zip(path, path[1:]):
                seg = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
                if on: d.line([p0, p1], fill=col, width=w)
                acc += seg
                if acc > a * dash: acc = 0; on = not on

        def dome(d, x, y, r, col, q=1.0, holes=True, metal=False):
            G, gd = new()
            for k in range(8, 0, -1):                                  # radial shading = domed
                t = k / 8; c = shade(col, 0.72 + 0.4 * (1 - t))
                gd.ellipse((x - r * q * t + lx * r * 0.25 * (1 - t), y - r * t + ly * r * 0.25 * (1 - t),
                            x + r * q * t + lx * r * 0.25 * (1 - t), y + r * t + ly * r * 0.25 * (1 - t)), fill=c)
            gd.ellipse((x - r * q, y - r, x + r * q, y + r), outline=KIT, width=max(2, int(r * 0.22)))
            if holes:
                for dx, dy in ((-0.3, -0.3), (0.3, -0.3), (-0.3, 0.3), (0.3, 0.3)):
                    hr = r * 0.13; gd.ellipse((x + dx * r * q - hr, y + dy * r - hr, x + dx * r * q + hr, y + dy * r + hr), fill=shade(col, 0.45))
            gd.ellipse((x + lx * r * 0.45 - r * 0.2 * q, y + ly * r * 0.45 - r * 0.15, x + lx * r * 0.45 + r * 0.2 * q, y + ly * r * 0.45 + r * 0.15),
                       fill=(255, 255, 255, 210 if metal else 150))
            put(G, shadow=True, shade=False, dist=0.02, blur=0.012, k=0.5, clip=False)

        folds = []                                             # (path) fold lines added by garments
        from types import SimpleNamespace
        from crabey_wardrobe import garment
        ctx = SimpleNamespace(wrap=wrap, band=band, sq=sq, put=put, new=new, stitches=stitches, dome=dome, base=base, folds=folds,
                              a=a, Hh=Hh, lx=lx, ly=ly, cx0=cx0, y0=y0, y1=y1, Lx=Lx, Rx=Rx, wt=wt, wb=wb, body=self.body,
                              size=size, fy=self.fy - oy, A=A, ink_w=self.ink_w, rnd=rnd, lit=lit, light=lt, ch=self)
        for item in self.outfit:
            kind, args = item[0], item[1:]
            if kind == 'stripes':                              # woven bands with embroidered ring rows
                col, dot = hexc(args[0]), hexc(args[1] if len(args) > 1 else '#f3d6b0')
                bd.polygon(band(-1.3, 1.3, 0, 1), fill=col)
                for v in (0.1, 0.4, 0.7):
                    for vv in (v, v + 0.2):
                        bd.polygon(band(-1.3, 1.3, vv, vv + 0.028), fill=shade(col, 0.5))
                        bd.line([wrap(-1.3 + 2.6 * i / 30, vv + 0.034) for i in range(31)], fill=shade(col, 1.25), width=A(0.01))
                    for kk in range(-8, 9):
                        u = kk / 8.5; x, y = wrap(u, v + 0.115); q = sq(u); r = a * 0.042
                        bd.ellipse((x - r * q, y - r, x + r * q, y + r), fill=shade(col, 0.45))
                        bd.ellipse((x - r * q * 0.75, y - r * 0.75, x + r * q * 0.75, y + r * 0.75), fill=dot)
                        bd.ellipse((x - r * q * 0.35, y - r * 0.35, x + r * q * 0.35, y + r * 0.35), fill=shade(col, 0.55))
                        bd.ellipse((x + lx * r * 0.5 - r * 0.18 * q, y + ly * r * 0.5 - r * 0.18, x + lx * r * 0.5 + r * 0.18 * q, y + ly * r * 0.5 + r * 0.18), fill=(255, 255, 240, 220))
            elif kind == 'cable':                              # raised knit cables: dark groove + lit ridge
                for u in (-0.75, -0.4, 0.35, 0.7):
                    pts_ = [wrap(u + 0.045 * math.sin(v * 38), v) for v in np.linspace(0.06, 0.92, 80)]
                    bd.line([(x - lx * 2, y - ly * 2) for x, y in pts_], fill=shade(self.body, 0.68), width=A(0.022))
                    bd.line([(x + lx * 2, y + ly * 2) for x, y in pts_], fill=shade(self.body, 1.18), width=A(0.012))
                bd.polygon(band(-1.3, 1.3, 0.9, 1.0), fill=shade(self.body, 0.88))
                for i in range(40): x, y = wrap(-1 + i / 20, 0.9); bd.line([(x, y), wrap(-1 + i / 20, 0.99)], fill=shade(self.body, 0.7), width=A(0.008))
            elif kind == 'placket':
                G, gd = new(); poly = band(-0.08, 0.08, 0.0, 0.45, 6); gd.polygon(poly, fill=hexc(args[0]))
                put(G, edge=poly + [poly[0]], ink=0.5, roll=0.15)
            elif kind == 'tie':
                G, gd = new(); tie = [wrap(-0.07, 0.04), wrap(0.07, 0.04), wrap(0.11, 0.42), wrap(0, 0.52), wrap(-0.11, 0.42)]
                gd.polygon(tie, fill=hexc(args[0])); put(G, edge=tie + [tie[0]], ink=0.55)
                folds.append([wrap(-0.04, 0.12), wrap(0.02, 0.3)])
            elif kind == 'vest':                               # two open panels; shirt under them falls into shadow
                for sgn in (-1, 1):
                    G, gd = new()
                    o_ = [wrap(sgn * (1.3 - 0.05 * i / 20), i / 20) for i in range(21)]
                    in_ = [wrap(sgn * (0.13 + 0.17 * (1 - i / 20)), i / 20) for i in range(21)][::-1]
                    poly = o_ + [wrap(sgn * 0.3, 1.02)] + in_
                    gd.polygon(poly, fill=hexc(args[0]))
                    put(G, edge=in_, ink=0.85, dist=0.05, blur=0.035, k=0.5)
            elif kind == 'apron':                              # bib apron with neck straps, waist tie, front pocket
                col = hexc(args[0]); G, gd = new()
                poly = band(-0.55, 0.55, 0.06, 0.32, 12)[:13] + [wrap(0.72, 0.42), wrap(0.75, 0.9), wrap(0, 0.95), wrap(-0.75, 0.9), wrap(-0.72, 0.42)]
                gd.polygon(smooth(poly, closed=True, n=4), fill=col)
                put(G, edge=smooth(poly, closed=True, n=4) + [smooth(poly, closed=True, n=4)[0]], ink=0.8, dist=0.05, k=0.5)
                for sgn in (-1, 1):
                    G, gd = new(); s_ = [wrap(sgn * 0.6, 0.07), wrap(sgn * 0.45, -0.08)]
                    stroke(gd, s_, a * 0.07, rnd, color=shade(col, 0.92), taper=False); put(G, shadow=True, shade=False, clip=False)
                G, gd = new(); tb = band(-1.3, 1.3, 0.42, 0.47); gd.polygon(tb, fill=shade(col, 0.95)); put(G, dist=0.02, roll=0.1)
                G, gd = new(); pk = band(-0.3, 0.3, 0.6, 0.76, 8); gd.polygon(pk, fill=shade(col, 0.97)); put(G, edge=pk + [pk[0]], ink=0.45, dist=0.02)
                d_ = ImageDraw.Draw(base); stitches(d_, band(-0.27, 0.27, 0.62, 0.62, 10)[:11], col=shade(col, 0.6))
                stitches(d_, [wrap(-0.8 + 1.6 * i / 20, 0.88) for i in range(21)], col=shade(col, 0.6))
                folds += [[wrap(-0.5, 0.5), wrap(-0.55, 0.85)], [wrap(0.35, 0.5), wrap(0.42, 0.86)], [wrap(-0.05, 0.78), wrap(0.0, 0.92)]]
            elif kind == 'collar':                             # polo: raised collar points + placket with 2 buttons
                col = hexc(args[0]) if args else self.body
                G, gd = new(); pl = band(-0.07, 0.07, 0.1, 0.38, 4); gd.polygon(pl, fill=shade(col, 0.95))
                put(G, edge=pl + [pl[0]], ink=0.45, dist=0.015)
                for sgn in (-1, 1):
                    G, gd = new(); tri = smooth([wrap(0, 0.08), wrap(sgn * 0.62, 0.05), wrap(sgn * 0.18, 0.3)], closed=True, n=3)
                    gd.polygon(tri, fill=shade(col, 1.04)); put(G, edge=tri + [tri[0]], ink=0.75, dist=0.05, blur=0.03, k=0.55, clip=False)
                for v in (0.2, 0.31): x, y = wrap(0, v); dome(None, x, y, a * 0.05, hexc('#f4f2ee'))
            elif kind in ('buttons', 'double_buttons'):
                if kind == 'buttons':
                    cols = args[0] if isinstance(args[0], (list, tuple)) else [args[0]]; spots = [(args[1] if len(args) > 1 else 0.12, v) for v in (0.2, 0.36, 0.52, 0.68)]
                else:
                    cols = [args[0]]; spots = [(u, v) for u in (-0.24, 0.24) for v in (0.18, 0.34, 0.5, 0.66)]
                    stitches(ImageDraw.Draw(base), [wrap(-0.02, v) for v in np.linspace(0.04, 0.8, 30)], col=shade(self.body, 0.65), dash=0.06)
                for j, (u, v) in enumerate(spots):
                    x, y = wrap(u, v); dome(None, x, y, a * 0.05, hexc(cols[j % len(cols)]), sq(u), metal=(kind == 'double_buttons'))
            elif kind == 'pocket':
                u, v = (args[0], args[1]) if args else (-0.45, 0.62)
                G, gd = new(); pk = band(u - 0.2, u + 0.2, v - 0.09, v + 0.09, 8); gd.polygon(pk, fill=shade(self.body, 0.97))
                put(G, edge=pk + [pk[0]], ink=0.5, dist=0.02, roll=0.2)
                G, gd = new(); fl = band(u - 0.21, u + 0.21, v - 0.1, v - 0.04, 8); gd.polygon(fl, fill=shade(self.body, 1.05))
                put(G, edge=fl + [fl[0]], ink=0.45, dist=0.025, k=0.5)
                stitches(ImageDraw.Draw(base), band(u - 0.17, u + 0.17, v + 0.06, v + 0.06, 8)[:9], col=shade(self.body, 0.6))
            elif kind == 'belt':                               # leather belt: stitched edges, loops, metal buckle
                col = hexc(args[0]); metal = hexc(args[1]) if len(args) > 1 else hexc('#e3b23c')
                G, gd = new(); bt = band(-1.3, 1.3, 0.8, 0.885); gd.polygon(bt, fill=col)
                put(G, dist=0.03, k=0.5, roll=0.15)
                d_ = ImageDraw.Draw(base)
                for vv in (0.81, 0.875): stitches(d_, [wrap(-1 + i / 20, vv) for i in range(41)], col=shade(col, 1.9))
                for u in (-0.65, 0.6):
                    G, gd = new(); lp = band(u - 0.04, u + 0.04, 0.78, 0.9, 2); gd.polygon(lp, fill=self.body); put(G, edge=lp + [lp[0]], ink=0.4, dist=0.015)
                x, y = wrap(0, 0.842); r = a * 0.08
                G, gd = new()
                for k in range(6, 0, -1): t = k / 6; gd.rounded_rectangle((x - r * t, y - r * 0.8 * t, x + r * t, y + r * 0.8 * t), radius=r * 0.2, fill=shade(metal, 0.7 + 0.45 * (1 - t)))
                gd.rounded_rectangle((x - r, y - r * 0.8, x + r, y + r * 0.8), radius=r * 0.2, outline=KIT, width=A(0.014))
                gd.rectangle((x - r * 0.5, y - r * 0.35, x + r * 0.5, y + r * 0.35), fill=col)
                gd.line((x - r * 0.55, y - r * 0.65, x - r * 0.1, y - r * 0.65), fill=(255, 255, 240, 230), width=A(0.012))
                put(G, shade=False, dist=0.02, k=0.5, clip=False)
                folds += [[wrap(-0.4, 0.66), wrap(-0.3, 0.78)], [wrap(0.15, 0.68), wrap(0.1, 0.79)], [wrap(0.55, 0.65), wrap(0.45, 0.78)]]
            elif kind == 'strap':                              # satchel strap over the shoulder, with buckle
                col = hexc(args[0]); G, gd = new()
                up_ = [wrap(-1.3 + 2.6 * t, -0.02 + 0.82 * t) for t in np.linspace(0, 1, 30)]
                lo_ = [wrap(-1.3 + 2.6 * t, 0.09 + 0.82 * t) for t in np.linspace(0, 1, 30)]
                gd.polygon(up_ + lo_[::-1], fill=col)
                put(G, dist=0.045, k=0.5, roll=0.12)
                d_ = ImageDraw.Draw(base)
                stitches(d_, [wrap(-1.0 + 2.0 * t, 0.12 + 0.62 * t) for t in np.linspace(0, 1, 40)], col=shade(col, 0.55))
                stitches(d_, [wrap(-1.0 + 2.0 * t, 0.19 + 0.62 * t) for t in np.linspace(0, 1, 40)], col=shade(col, 0.55))
                x, y = wrap(-0.25, 0.37); r = a * 0.07
                G, gd = new(); gd.rounded_rectangle((x - r, y - r * 0.7, x + r, y + r * 0.7), radius=r * 0.3, outline=hexc('#c9ccd4'), width=A(0.03))
                gd.rounded_rectangle((x - r, y - r * 0.7, x + r, y + r * 0.7), radius=r * 0.3, outline=KIT, width=A(0.008)); put(G, shade=False, dist=0.02)
                folds += [[wrap(-0.6, 0.12), wrap(-0.75, 0.36)], [wrap(0.1, 0.5), wrap(0.35, 0.47)], [wrap(0.55, 0.62), wrap(0.75, 0.55)]]
            elif kind == 'patch':                              # embroidered badge: stitched gold rim, raised
                col = hexc(args[0]); u = args[1] if len(args) > 1 else 0.5
                x, y = wrap(u, 0.3); q = sq(u); r = a * 0.16
                G, gd = new()
                gd.ellipse((x - r * q, y - r, x + r * q, y + r), fill=hexc('#e8b83c'), outline=KIT, width=A(0.014))
                gd.ellipse((x - r * q * 0.74, y - r * 0.74, x + r * q * 0.74, y + r * 0.74), fill=col, outline=shade(hexc('#e8b83c'), 0.6), width=A(0.006))
                for k in range(36):                             # satin-stitch texture round the rim
                    t = 2 * math.pi * k / 36
                    gd.line((x + r * q * 0.78 * math.cos(t), y + r * 0.78 * math.sin(t), x + r * q * 0.97 * math.cos(t), y + r * 0.97 * math.sin(t)),
                            fill=shade(hexc('#e8b83c'), 0.75), width=A(0.006))
                star = [(x + (r * 0.42 if j % 2 == 0 else r * 0.18) * q * math.cos(-math.pi / 2 + j * math.pi / 5),
                         y + (r * 0.42 if j % 2 == 0 else r * 0.18) * math.sin(-math.pi / 2 + j * math.pi / 5)) for j in range(10)]
                gd.polygon(star, fill=(250, 236, 170, 255))
                put(G, shade=True, roll=0.18, lip=0.3, dist=0.022, blur=0.012, k=0.5)
            elif kind == 'flag':
                u = args[0] if args else -0.5; x, y = wrap(u, 0.22); q = sq(u); w, h = a * 0.16 * q, a * 0.1
                G, gd = new()
                gd.rectangle((x - w, y - h, x + w, y + h), fill=(244, 244, 244, 255))
                for k in range(5): gd.rectangle((x - w, y - h + k * h * 0.4, x + w, y - h + k * h * 0.4 + h * 0.2), fill=(200, 48, 44, 255))
                gd.rectangle((x - w, y - h, x, y), fill=(44, 60, 128, 255)); gd.rectangle((x - w, y - h, x + w, y + h), outline=KIT, width=A(0.012))
                put(G, shade=True, roll=0.12, dist=0.018, blur=0.01, k=0.5)
            elif kind == 'star':
                u = args[0] if args else 0.5; x, y = wrap(u, 0.26); q = sq(u); r = a * 0.11
                G, gd = new()
                for kk in range(5, 0, -1):
                    t = kk / 5; c = shade(hexc('#c8ccd6'), 0.75 + 0.4 * (1 - t))
                    gd.polygon([(x + (r * t if j % 2 == 0 else r * 0.45 * t) * q * math.cos(-math.pi / 2 + j * math.pi / 5),
                                 y + (r * t if j % 2 == 0 else r * 0.45 * t) * math.sin(-math.pi / 2 + j * math.pi / 5)) for j in range(10)], fill=c)
                put(G, shade=False, dist=0.02, k=0.5)
            elif kind == 'radio':
                u = args[0] if args else -0.45; x, y = wrap(u, 0.28); q = sq(u); w, h = a * 0.1 * q, a * 0.16
                G, gd = new()
                gd.rounded_rectangle((x - w, y - h, x + w, y + h), radius=a * 0.03, fill=(36, 36, 44, 255), outline=KIT, width=A(0.012))
                gd.line((x - w * 0.5, y - h, x - w * 0.5, y - h * 1.6), fill=KIT, width=A(0.02))
                gd.ellipse((x - w * 0.55, y - h * 0.75, x - w * 0.15, y - h * 0.5), fill=(90, 220, 120, 255))
                for k in range(4): gd.line((x - w * 0.6, y + h * (0.05 + 0.15 * k), x + w * 0.6, y + h * (0.05 + 0.15 * k)), fill=(70, 70, 80, 255), width=A(0.008))
                put(G, shade=True, roll=0.3, dist=0.03, k=0.55)
            elif kind == 'nametag':
                txt = args[0]; x, y = wrap(0.2, 0.18); w, h = a * 0.3, a * 0.095
                tag = Image.new('RGBA', (int(w * 2.2), int(h * 2.6)), (0, 0, 0, 0)); td = ImageDraw.Draw(tag)
                td.rectangle((w * 0.1, h * 0.3, w * 2.1, h * 2.3), fill=(250, 248, 238, 255), outline=KIT, width=A(0.01))
                try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-BoldOblique.ttf', int(h * 1.2))
                except Exception: font = ImageFont.load_default()
                td.text((w * 1.1, h * 1.3), txt, fill=KIT, font=font, anchor='mm')
                tag = tag.rotate(-6, resample=Image.BICUBIC, expand=True)
                G, gd = new(); G.alpha_composite(tag, (int(x - tag.width / 2), int(y - tag.height / 2)))
                put(G, shade=False, dist=0.025, blur=0.012, k=0.45, clip=False)
            elif kind == 'necklace':                           # beaded rope: each bead a lit sphere, rope throws a shadow
                col = hexc(args[0]); G, gd = new()
                for depth, rb, nb in ((0.42, 0.048, 17), (0.55, 0.042, 19)):
                    for i in range(nb):
                        t = i / (nb - 1); u = -0.46 + 0.92 * t
                        x, y = wrap(u, depth * math.sin(math.pi * t) + 0.03); r = a * rb
                        for k in range(5, 0, -1):
                            tt = k / 5; gd.ellipse((x - r * tt + lx * r * 0.3 * (1 - tt), y - r * tt + ly * r * 0.3 * (1 - tt),
                                                     x + r * tt + lx * r * 0.3 * (1 - tt), y + r * tt + ly * r * 0.3 * (1 - tt)), fill=shade(col, 0.6 + 0.5 * (1 - tt)))
                        gd.ellipse((x - r, y - r, x + r, y + r), outline=shade(col, 0.35), width=A(0.008))
                        gd.ellipse((x + lx * r * 0.45 - r * 0.22, y + ly * r * 0.45 - r * 0.18, x + lx * r * 0.45 + r * 0.22, y + ly * r * 0.45 + r * 0.18), fill=(255, 255, 255, 200))
                x, y = wrap(0, 0.63); r = a * 0.1
                for k in range(6, 0, -1):
                    tt = k / 6; gd.ellipse((x - r * tt, y - r * tt, x + r * tt, y + r * tt), fill=shade(col, 0.6 + 0.5 * (1 - tt)))
                gd.ellipse((x - r, y - r, x + r, y + r), outline=KIT, width=A(0.014))
                gd.ellipse((x - r * 0.45, y - r * 0.45, x + r * 0.45, y + r * 0.45), fill=(200, 48, 44, 255))
                gd.ellipse((x - r * 0.3, y - r * 0.35, x - r * 0.05, y - r * 0.12), fill=(255, 255, 255, 200))
                put(G, shade=False, dist=0.04, blur=0.02, k=0.5, clip=False)
            elif not garment(ctx, kind, args):
                print(f'crabey: unknown outfit item {kind!r} (add it to crabey_wardrobe.garment)')
        # ---------- cloth folds: armpit pulls + whatever the garments asked for (shadow groove + lit ridge)
        folds += [[wrap(-0.92, 0.16), wrap(-0.7, 0.26), wrap(-0.58, 0.38)], [wrap(0.92, 0.16), wrap(0.72, 0.27), wrap(0.6, 0.4)],
                  [wrap(-0.3, 0.92), wrap(-0.25, 0.99)], [wrap(0.3, 0.9), wrap(0.26, 0.99)]]
        if CLEAN: folds = []
        fl = Image.new('RGBA', size, (0, 0, 0, 0)); fd = ImageDraw.Draw(fl)
        for path in folds:
            stroke(fd, path, a * 0.1, rnd, color=(20, 10, 30, 60))
        fl = fl.filter(ImageFilter.GaussianBlur(a * 0.035))
        hl_ = Image.new('RGBA', size, (0, 0, 0, 0)); hd_ = ImageDraw.Draw(hl_)
        for path in folds:
            stroke(hd_, [(x + lx * a * 0.055, y + ly * a * 0.055) for x, y in path], a * 0.05, rnd, color=(255, 255, 255, 45))
        fl.alpha_composite(hl_.filter(ImageFilter.GaussianBlur(a * 0.025)))
        fl.putalpha(ImageChops.multiply(fl.getchannel('A'), mask))
        base.alpha_composite(fl)
        # hem stitching
        if not CLEAN: stitches(ImageDraw.Draw(base), [wrap(-1 + i / 20, 0.955) for i in range(41)], col=(255, 255, 255, 70))
        # ---------- volume light over everything (unifies the layers as one lit body)
        H, W = Hl, Wl
        yy, xx = np.mgrid[0:H, 0:W]
        cxr = (Lx + Rx)[:, None] / 2; hw = np.maximum((Rx - Lx)[:, None] / 2, 1)
        u = (xx - cxr) / hw
        v = np.clip((yy - y0) / max(1, y1 - y0), 0, 1)
        dark = 0.26 * np.clip(np.abs(u - lit * 0.3) / 1.3, 0, 1) ** 2.2 + 0.16 * v ** 3
        dark = np.where(u * lit < -0.6, dark + 0.08, dark)
        if CEL: dark = 0.4 * np.clip((-(u * lit) - 0.02) / 0.1, 0, 1) + 0.16 * np.clip((v - 0.84) / 0.05, 0, 1) + 0.04 * np.abs(u)   # two tones: lit side, shade side
        cs = Image.new('L', size, 0)
        ImageDraw.Draw(cs).ellipse((cx0 - a * 0.8, ct - Hh * 0.25, cx0 + a * 0.8, ct + Hh * 0.14), fill=120)
        dark = dark + np.array(cs.filter(ImageFilter.GaussianBlur(a * 0.1))) / 255.0 * 0.55
        if not CLEAN: dark = dark + (np.array(Image.effect_noise((W // 3, H // 3), 40).resize((W, H))) / 255.0 - 0.5) * 0.05
        arr = np.array(base).astype(np.float32)
        arr[..., :3] *= (1 - np.clip(dark, 0, 0.8))[..., None]
        spec = np.exp(-((u - lit * 0.5) / (0.22 if CLEAN else 0.1)) ** 2) * np.clip(np.sin(np.pi * np.clip((v - 0.06) / 0.8, 0, 1)), 0, 1) * (14 if CLEAN else 34)
        arr[..., :3] += spec[..., None]                         # vertical cylinder sheen, like the references
        arr[..., 3] = np.where(m, arr[..., 3], 0)
        out = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8))
        paste_ring(out, outer, inner)
        behind.alpha_composite(out); behind.alpha_composite(over)
        img.alpha_composite(behind, (ox, oy))

    # ------------------------------------------------------------ limbs
    ARM_REL = {
        'down': [(0.3, 0.5), (0.24, 1.0)], 'droop': [(0.14, 0.6), (0.08, 1.12)],
        'hip': [(0.62, 0.38), (0.12, 0.78)], 'wave': [(0.65, -0.2), (0.8, -0.95)],
        'up': [(0.4, -0.7), (0.5, -1.4)], 'point': [(0.7, 0.05), (1.35, -0.1)],
        'cross': [(0.3, 0.5), (-0.55, 0.38)], 'fists': [(0.6, 0.38), (0.32, 0.02)],
        'shrug': [(0.62, 0.12), (0.98, -0.25)], 'hold': [(0.62, 0.5), (0.42, 0.22)],
        'present': [(0.6, 0.3), (1.05, 0.05)],
    }
    EXTRA_ARMS = {}   # story poses: name -> f(self, side, sx, sy) -> (elbow, hand)

    def _arm_pts(self, side, pose):
        """Elbow and hand for a pose. A pose may be an in-between 'a>b@t' (0..1): the joints travel along an
        eased arc from a to b, the elbow swinging out a little mid-way, so gestures move like a rigged puppet."""
        a, b = self.a, self.b
        sx, sy = self._shoulder(side)
        if '>' in pose:
            pa, rest = pose.split('>', 1); pb, t = rest.rsplit('@', 1); t = float(t)
            (e0, h0), (e1, h1) = self._arm_pts(side, pa), self._arm_pts(side, pb)
            sw = math.sin(math.pi * t) * a * 0.14
            el = (e0[0] + (e1[0] - e0[0]) * t + side * sw, e0[1] + (e1[1] - e0[1]) * t + sw * 0.4)
            hand = (h0[0] + (h1[0] - h0[0]) * t + side * sw * 0.6, h0[1] + (h1[1] - h0[1]) * t)
            return el, hand
        if pose.startswith('swing@'):              # a walking arm: a pendulum from the shoulder, opposite to its leg
            ph = 2 * math.pi * float(pose.split('@')[1]); sw = math.sin(ph) * (1 if self.facing >= 0 else -1)
            return (sx + side * a * 0.28 + a * 0.18 * sw, sy + a * 0.5), (sx + side * a * 0.22 + a * 0.42 * sw, sy + a * (1.0 - 0.06 * abs(sw)))
        if pose in self.EXTRA_ARMS: return self.EXTRA_ARMS[pose](self, side, sx, sy)
        if pose == 'chin':
            return (sx + side * a * 0.45, sy + a * 0.45), (self.hx + self.facing * a * 0.4 + side * a * 0.22, self.hy + self.b * 0.88)
        if pose == 'cheeks':
            return (sx + side * a * 0.6, sy + a * 0.15), (self.hx + side * a * 0.9, self.hy + self.b * 0.35)
        (ex, ey), (hx_, hy_) = self.ARM_REL[pose]
        return (sx + side * a * ex, sy + a * ey), (sx + side * a * hx_, sy + a * hy_)

    def _arm(self, d, side, pose, rnd):
        sx, sy = self._shoulder(side)
        el, hand = self._arm_pts(side, pose)
        stroke(d, [(sx, sy), el, hand], self.lw, rnd, taper=False, light=self.light)
        r = self.lw * 1.05
        prop = self.props.get('R' if side > 0 else 'L')
        if prop: self._prop(d, prop, hand, side, rnd)
        d = ImageDraw.Draw(self._layer)
        d.ellipse((hand[0] - r, hand[1] - r, hand[0] + r, hand[1] + r), fill=INK)

    def _gait(self, pose):
        """A continuous walk cycle: 'walk@p' (p 0..1). Each leg swings through contact, passing and lift in turn;
        the foot rises on its way forward and the knee bends, so a walk reads as steps, not two poses swapping."""
        p = float(pose.split('@')[1]) if '@' in pose else 0.25
        side = abs(self.facing) > 0.15; dirn = 1 if self.facing >= 0 else -1; legs = []
        for j, base in ((0, -0.2), (1, 0.2)):
            ph = 2 * math.pi * (p + 0.5 * j); sw = math.sin(ph); lift = max(0.0, math.cos(ph)) * (0.13 if side else 0.09)
            if side: foot = base * 0.4 + dirn * 0.42 * sw; knee = base * 0.5 + dirn * (0.22 * sw + 0.16 * lift / 0.13)
            else: foot = base * 1.25 + 0.06 * sw; knee = base * 1.15 + 0.04 * sw
            legs.append([(base, 0), (knee, 0.5 - lift * 0.6), (foot, 1 - lift)])
        return legs

    def _legs(self, img, d, pose, rnd):
        a, f = self.a, self.facing
        hipy, fy = self.bbot - self.Hh * 0.08, self.fy
        Lg = fy - hipy
        P = {'stand': [[(-0.22, 0), (-0.27, 0.5), (-0.25, 1)], [(0.22, 0), (0.25, 0.5), (0.27, 1)]],
             'walk': [[(-0.2, 0), (-0.42, 0.5), (-0.6, 1)], [(0.2, 0), (0.3, 0.48), (0.42, 1)]],
             'apart': [[(-0.22, 0), (-0.38, 0.5), (-0.5, 1)], [(0.22, 0), (0.38, 0.5), (0.5, 1)]],
             'sit': [[(-0.22, 0), (-0.46, 0.1), (-0.42, 0.52)], [(0.22, 0), (0.46, 0.1), (0.42, 0.52)]]}.get(pose) or self._gait(pose)   # seated, seen from the front: thighs come toward us
        lr = math.radians(getattr(self, '_lean', 0.0))
        for j, leg in enumerate(P):
            pts = [(self.hx + a * x, hipy + Lg * y) for x, y in leg]
            hx0 = self.hx + (pts[0][0] - self.hx) * math.cos(lr); hy0 = hipy + (pts[0][0] - self.hx) * math.sin(lr)
            pts[0] = (hx0, hy0)
            stroke(d, pts, self.lw, rnd, taper=False, light=self.light)
            fx, fyy = pts[-1]
            dirn = (1 if f >= 0 else -1) if abs(f) > 0.15 else (-1 if j == 0 else 1)
            L, h = a * 0.44, a * 0.19
            cxf = fx + dirn * L * 0.3
            pill = smooth([(cxf - L / 2, fyy), (cxf - L / 2 + h * 0.2, fyy - h * 0.55), (cxf, fyy - h * 0.62),
                           (cxf + L / 2 - h * 0.1, fyy - h * 0.45), (cxf + L / 2, fyy + h * 0.05), (cxf + L * 0.3, fyy + h * 0.4),
                           (cxf - L * 0.3, fyy + h * 0.4)], closed=True, n=6)
            G = Image.new('RGBA', img.size, (0, 0, 0, 0)); gd = InkDraw(G, self.light, rnd, KIT, self.a * 0.012)
            gd.polygon(pill, fill=self.shoes)
            sole = shade(self.shoes, 0.5) if sum(self.shoes[:3]) > 300 else (238, 232, 218, 255)
            sm_ = Image.new('L', img.size, 0); ImageDraw.Draw(sm_).rectangle((cxf - L, fyy + h * 0.12, cxf + L, fyy + h), fill=255)
            sl = Image.new('RGBA', img.size, sole); sl.putalpha(ImageChops.multiply(sm_, G.getchannel('A'))); G.alpha_composite(sl)
            gd.line((cxf - L * 0.45, fyy + h * 0.12, cxf + L * 0.48, fyy + h * 0.12), fill=INK, width=max(2, int(a * 0.012)))
            tx = cxf + dirn * L * 0.18
            gd.arc((tx - h * 0.55, fyy - h * 0.5, tx + h * 0.55, fyy + h * 0.5), 200 if dirn > 0 else -20, 340 if dirn > 0 else 120,
                   fill=shade(self.shoes, 0.55), width=max(2, int(a * 0.012)))
            for k in range(2):                         # laces
                lx_ = cxf - dirn * L * 0.08 + dirn * k * L * 0.1
                gd.line((lx_ - h * 0.15, fyy - h * 0.5, lx_ + h * 0.15, fyy - h * 0.38), fill=(250, 248, 240, 255), width=max(2, int(a * 0.016)))
            wear(img, G, self.light, a, rnd, edge=pill + [pill[0]], ink_w=self.ink_w * 0.8, roll=0.35, lip=0.45, shadow=False)

    # ------------------------------------------------------------ held props (drawn with the figure)
    def _prop(self, d, kind, hand, side, rnd):
        if kind not in ('cup', 'clipboard', 'wrench', 'phone', 'balloon'):
            from crabey_wardrobe import prop
            return prop(self, self._layer, kind, hand, side, rnd)
        a, (x, y) = self.a, hand
        w = self.ink_w * 0.7
        d = InkDraw(self._layer, self.light, rnd, KIT, a * 0.012)
        if kind == 'cup':                           # takeaway drink with a straw
            cw, ch = a * 0.36, a * 0.5; x0, y0 = x - cw / 2 + side * a * 0.05, y - ch * 0.55
            body = [(x0, y0), (x0 + cw, y0), (x0 + cw * 0.9, y0 + ch), (x0 + cw * 0.1, y0 + ch)]
            d.polygon(body, fill=(96, 196, 236, 255))
            d.polygon([(x0 + cw * 0.02, y0 + ch * 0.25), (x0 + cw * 0.98, y0 + ch * 0.25), (x0 + cw * 0.96, y0 + ch * 0.36), (x0 + cw * 0.04, y0 + ch * 0.36)], fill=(240, 90, 60, 255))
            d.polygon([(x0 + cw * 0.06, y0 + ch * 0.62), (x0 + cw * 0.94, y0 + ch * 0.62), (x0 + cw * 0.93, y0 + ch * 0.72), (x0 + cw * 0.07, y0 + ch * 0.72)], fill=(250, 210, 70, 255))
            d.line(body + [body[0]], fill=INK, width=int(w * 1.3))
            d.rounded_rectangle((x0 - a * 0.02, y0 - a * 0.06, x0 + cw + a * 0.02, y0 + a * 0.01), radius=a * 0.02, fill=(245, 245, 240, 255), outline=INK, width=int(w))
            stroke(d, [(x0 + cw * 0.6, y0 - a * 0.05), (x0 + cw * 0.75, y0 - a * 0.32), (x0 + cw * 0.95, y0 - a * 0.36)], a * 0.05, rnd, color=(220, 50, 60, 255), taper=False)
            d.line((x0 + cw * 0.15, y0 + ch * 0.1, x0 + cw * 0.2, y0 + ch * 0.85), fill=(255, 255, 255, 150), width=int(a * 0.03))
        elif kind == 'clipboard':
            bw, bh = a * 0.55, a * 0.72; x0, y0 = x - bw * (0.15 if side > 0 else 0.85), y - bh * 0.5
            d.rounded_rectangle((x0, y0, x0 + bw, y0 + bh), radius=a * 0.03, fill=(176, 122, 70, 255), outline=INK, width=int(w * 1.2))
            d.rectangle((x0 + bw * 0.1, y0 + bh * 0.1, x0 + bw * 0.9, y0 + bh * 0.94), fill=(250, 248, 236, 255))
            for k in range(6):
                yy = y0 + bh * (0.22 + 0.12 * k); d.line((x0 + bw * 0.2, yy, x0 + bw * (0.8 - 0.15 * (k % 2)), yy), fill=(120, 110, 100, 255), width=int(a * 0.015))
            d.rounded_rectangle((x0 + bw * 0.32, y0 - a * 0.04, x0 + bw * 0.68, y0 + a * 0.06), radius=a * 0.02, fill=(200, 204, 214, 255), outline=INK, width=int(w))
        elif kind == 'wrench':
            tip = (x + side * a * 0.1, y - a * 0.62)
            stroke(d, [(x, y + a * 0.06), tip], a * 0.1, rnd, taper=False)
            stroke(d, [(x, y + a * 0.06), tip], a * 0.06, rnd, color=(168, 176, 190, 255), taper=False)
            r = a * 0.13; d.ellipse((tip[0] - r, tip[1] - r, tip[0] + r, tip[1] + r), fill=(168, 176, 190, 255), outline=INK, width=int(w * 1.2))
            d.pieslice((tip[0] - r * 0.6, tip[1] - r * 1.3, tip[0] + r * 0.6, tip[1] - r * 0.1), 230, 310, fill=(0, 0, 0, 0))
            d.rectangle((tip[0] - r * 0.3, tip[1] - r * 1.2, tip[0] + r * 0.3, tip[1] - r * 0.2), fill=(0, 0, 0, 0))
        elif kind == 'phone':
            pw, ph = a * 0.22, a * 0.38; x0, y0 = x - pw / 2, y - ph * 0.8
            d.rounded_rectangle((x0, y0, x0 + pw, y0 + ph), radius=a * 0.04, fill=(30, 30, 40, 255), outline=INK, width=int(w))
            d.rounded_rectangle((x0 + pw * 0.12, y0 + ph * 0.08, x0 + pw * 0.88, y0 + ph * 0.9), radius=a * 0.02, fill=(150, 230, 255, 255))
        elif kind == 'balloon':
            r = a * 0.34; bx = x + side * a * 0.55
            by = max(r * 1.4, min(y - a * 1.6, self.hy - self.b * 1.35))   # always floats above, beside the head
            stroke(d, [(x, y), (bx - side * a * 0.1, (y + by) / 2), (bx, by + r)], a * 0.015, rnd, taper=False)
            d.ellipse((bx - r, by - r * 1.15, bx + r, by + r * 1.15), fill=(240, 70, 90, 255), outline=INK, width=int(w * 1.3))
            d.ellipse((bx - r * 0.55, by - r * 0.8, bx - r * 0.2, by - r * 0.3), fill=(255, 255, 255, 140))

    def _face_prop(self, img, rnd):
        kind = self.props.get('mouth')
        if kind == 'pencil':                        # chewed pencil sticking out the side of the mouth
            a, b, f = self.a, self.b, self.facing
            mx, my = self.hx + f * a * 0.42 + a * 0.12, self.hy + b * 0.55
            G = Image.new('RGBA', img.size, (0, 0, 0, 0))
            pencil(ImageDraw.Draw(G), (mx + a * 0.72, my - a * 0.08), (mx - a * 0.08, my + a * 0.02), a * 0.085, self.ink_w)
            wear(img, G, self.light, a, rnd, shade_=False, dist=0.04, blur=0.02, k=0.45)

    # ------------------------------------------------------------ public
    def render(self, path=None, expr='neutral', arms=('down', 'down'), legs='stand', head_scale=1.0, head_lift=0.0,
               head_tilt=0.0, lean=0.0, out_h=None, ss=2):
        """expr: name or {name: weight}. Returns RGBA image (transparent background)."""
        global CLEAN, CEL
        CLEAN = bool(getattr(self, 'clean', False)); CEL = bool(getattr(self, 'cel', False))
        rnd = random.Random(self.seed)
        self._setup(ss)
        if CEL: self.ink_w *= 1.3; self.lw *= 0.8                              # bolder outline, thinner stick limbs
        e = blend(expr)
        img = Image.new('RGBA', (self.W, self.H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
        # contact shadow at the feet (only the small one; the real cast shadow comes from the 3D scene)
        if legs != 'sit':
            cs = Image.new('L', img.size, 0)
            ImageDraw.Draw(cs).ellipse((self.hx - self.a * 0.95, self.fy - self.a * 0.12, self.hx + self.a * 0.95, self.fy + self.a * 0.12), fill=90)
            img.paste(Image.new('RGBA', img.size, (60, 50, 70, 255)), (0, 0), cs.filter(ImageFilter.GaussianBlur(self.a * 0.05)))
        face_pose = {'chin', 'cheeks'}
        far, near = (-1, 1) if self.facing >= 0 else (1, -1)
        # upper figure (body, arms, head) on its own layer so it can lean about the hips (line of action)
        up = Image.new('RGBA', img.size, (0, 0, 0, 0)); ud = ImageDraw.Draw(up); self._layer = up
        body = Image.new('RGBA', img.size, (0, 0, 0, 0))
        self._body(body, rnd)
        if arms[0] not in face_pose: self._arm(ud, far, arms[0], rnd)
        up.alpha_composite(body)
        hl = Image.new('RGBA', img.size, (0, 0, 0, 0)); hd = ImageDraw.Draw(hl)
        self._hair_back(hl, hd, rnd)
        from crabey_wardrobe import ears, nose_and_marks
        ears(self, hl, rnd)
        self._head(hl, rnd)
        self._hair(hl, hd, rnd)
        from crabey_wardrobe import beard, mustache, face_extras, head_extras
        beard(self, hl, rnd)
        paste_ring(hl, self._head_outer, self._head_inner)
        self._hair_front(hl, hd, rnd)
        self._face(hl, hd, e, rnd)
        nose_and_marks(self, hl, rnd)
        mustache(self, hl, rnd); face_extras(self, hl, rnd)
        self._face_prop(hl, rnd)
        self._glasses(hl, hd, rnd)
        if self.glasses: wear(hl, self._glG, self.light, self.a, rnd, shade_=False, dist=0.03, blur=0.02, k=0.3)
        self._brows(hd, rnd)
        self._hat(hl, hd, rnd)
        head_extras(self, hl, rnd)
        if head_scale != 1 or head_lift or head_tilt:
            px, py = self.hx, self.hy + self.b
            sc = head_scale; r = math.radians(head_tilt); c, sn = math.cos(r) / sc, math.sin(r) / sc
            ty = -head_lift * 2 * self.a
            hl = hl.transform(hl.size, Image.AFFINE, (c, sn, px - c * px - sn * (py + ty), -sn, c, py - ty + sn * px - c * py),
                              resample=Image.BICUBIC)
        up.alpha_composite(hl)
        ud = ImageDraw.Draw(up)
        self._arm(ud, near, arms[1], rnd)
        if arms[0] in face_pose: self._arm(ud, far, arms[0], rnd)
        hipy = self.bbot - self.Hh * 0.08
        self._lean = lean
        if lean:
            up = up.rotate(-lean, center=(self.hx, hipy), resample=Image.BICUBIC)
        self._legs(img, d, legs, rnd)
        img.alpha_composite(up)
        h = out_h or int(self.H / ss)
        img = img.resize((int(self.W * h / self.H), h), Image.LANCZOS)
        if path: img.save(path)
        return img
