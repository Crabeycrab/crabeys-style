"""Crabey's-style 2D cut-out characters for "The Crab's Doubloon".

Every character is drawn from a pose dict (one per frame) into an RGBA PNG.
Geometry is authored in head-width units (u); the canvas is CW x CH units with the
feet baseline at y = 0 (y grows downward, so up is negative).

Style rules covered here (crabeys-style section 5):
- superellipse bean head (pointed crown, full jaw, chin taper), H/W ~0.94, ~3.5 heads tall
- ball shading on the head that follows the light each frame (no hard split)
- brush ink outlines, thin at top-left and thick at bottom-right, with pressure wobble
- stick limbs ~5.8 % of head width, ink-dot hands, short pill feet
- blendable expressions, heavy wedge brows, blinks, squeeze anticipation
- real 3D yaw: features live on the head ellipsoid and rotate; asymmetric details
  (eyepatch, feather, bandana knot, satchel) stay on their own side; never mirrored
"""
import math, random
import numpy as np
from PIL import Image, ImageDraw

INK = (42, 28, 20, 255)        # #2a1c14 warm brown-black brush ink
INK_KIT = (36, 23, 38, 255)    # #241726 for clothing details
CW, CH = 3.8, 5.0              # canvas in head-width units
BASE = 0.42                    # baseline distance from the canvas bottom (units)


def hexc(h, a=255):
    h = h.lstrip('#'); return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def mix(c1, c2, t):
    return tuple(int(round(c1[i] * (1 - t) + c2[i] * t)) for i in range(len(c1)))


def shade(c, k):
    return (min(255, int(c[0] * k)), min(255, int(c[1] * k)), min(255, int(c[2] * k)), c[3] if len(c) > 3 else 255)


def smooth(pts, closed=False, n=6):
    if len(pts) < 3:
        return list(pts)
    P = list(pts) + list(pts[:3]) if closed else [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(len(P) - 3):
        p0, p1, p2, p3 = P[i:i + 4]
        for k in range(n):
            t = k / n; t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                                   + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in range(2)))
    if not closed:
        out.append(tuple(pts[-1]))
    return out


def ease(t):
    t = max(0.0, min(1.0, t)); return t * t * (3 - 2 * t)


# ------------------------------------------------------------------ expressions
EXPR = {
    #            brow L/R angle (+ = inner end down), brow raise, eye open, eye size, mouth curve, open, width, tilt, lids L/R, squeeze
    'neutral':    dict(bl=4, br=4, bh=0.0, eo=1, es=1.0, mc=0.12, mo=0.0, mw=1.0, mt=0.0, ll=0.0, lr=0.0, sq=0.0),
    'happy':      dict(bl=-6, br=-6, bh=0.02, eo=1, es=1.0, mc=0.85, mo=0.12, mw=1.15, mt=0.0, ll=0.1, lr=0.1, sq=0.0),
    'delighted':  dict(bl=-12, br=-12, bh=0.05, eo=1, es=1.12, mc=1.0, mo=0.75, mw=1.3, mt=0.0, ll=0.0, lr=0.0, sq=0.0),
    'laugh':      dict(bl=-10, br=-10, bh=0.04, eo=1, es=1.0, mc=1.0, mo=0.9, mw=1.3, mt=0.0, ll=0.0, lr=0.0, sq=1.0),
    'sad':        dict(bl=-26, br=-26, bh=0.0, eo=1, es=0.95, mc=-0.7, mo=0.0, mw=0.8, mt=0.0, ll=0.25, lr=0.25, sq=0.0),
    'angry':      dict(bl=30, br=30, bh=-0.03, eo=1, es=0.95, mc=-0.6, mo=0.3, mw=1.1, mt=0.0, ll=0.15, lr=0.15, sq=0.0),
    'scared':     dict(bl=-24, br=-24, bh=0.07, eo=1, es=1.35, mc=-0.7, mo=0.55, mw=0.8, mt=0.0, ll=0.0, lr=0.0, sq=0.0),
    'surprised':  dict(bl=-10, br=-10, bh=0.1, eo=1, es=1.45, mc=0.0, mo=0.7, mw=0.6, mt=0.0, ll=0.0, lr=0.0, sq=0.0),
    'suspicious': dict(bl=18, br=-14, bh=0.0, eo=1, es=1.0, mc=-0.15, mo=0.0, mw=0.85, mt=0.6, ll=0.5, lr=0.12, sq=0.0),
    'smug':       dict(bl=-4, br=16, bh=0.0, eo=1, es=1.0, mc=0.55, mo=0.0, mw=0.95, mt=0.85, ll=0.42, lr=0.42, sq=0.0),
    'determined': dict(bl=22, br=22, bh=-0.015, eo=1, es=1.0, mc=-0.1, mo=0.0, mw=0.8, mt=0.0, ll=0.18, lr=0.18, sq=0.0),
    'tired':      dict(bl=-16, br=-16, bh=-0.02, eo=1, es=0.95, mc=-0.25, mo=0.0, mw=0.85, mt=0.0, ll=0.62, lr=0.62, sq=0.0),
    'confused':   dict(bl=-20, br=14, bh=0.03, eo=1, es=1.05, mc=-0.2, mo=0.1, mw=0.7, mt=-0.6, ll=0.0, lr=0.2, sq=0.0),
    'disgusted':  dict(bl=20, br=10, bh=-0.01, eo=1, es=0.95, mc=-0.65, mo=0.1, mw=0.9, mt=0.45, ll=0.35, lr=0.2, sq=0.0),
    'pain':       dict(bl=26, br=26, bh=0.0, eo=1, es=1.0, mc=-0.9, mo=0.75, mw=1.15, mt=0.0, ll=0.0, lr=0.0, sq=1.0),
    'squeeze':    dict(bl=12, br=12, bh=-0.02, eo=1, es=0.9, mc=-0.2, mo=0.0, mw=0.6, mt=0.0, ll=0.0, lr=0.0, sq=1.0),
}


def blend_expr(weights):
    tot = sum(weights.values()) or 1
    out = {k: 0.0 for k in EXPR['neutral']}
    for name, w in weights.items():
        for k, v in EXPR[name].items():
            out[k] += v * w / tot
    return out


# ------------------------------------------------------------------ drawing context
class Pen:
    def __init__(self, W, H, px_per_u, seed=1):
        self.S = px_per_u
        self.img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.img)
        self.ox, self.oy = W / 2, H - BASE * px_per_u      # origin: feet centre
        self.rnd = random.Random(seed)

    def P(self, p):
        return (self.ox + p[0] * self.S, self.oy + p[1] * self.S)

    def poly(self, pts, fill):
        self.d.polygon([self.P(p) for p in pts], fill=fill)

    def ellipse(self, c, rx, ry, fill):
        x, y = self.P(c); self.d.ellipse((x - rx * self.S, y - ry * self.S, x + rx * self.S, y + ry * self.S), fill=fill)

    def stroke(self, pts, w, color=INK, closed=False, light=True, taper=0.0, press=0.12, seed=None):
        """Brush stroke. w in units. light: thin at top-left, thick at bottom-right (by the outward normal).
        taper: 0 = even, 1 = pointed ends."""
        if len(pts) < 2:
            return
        P = [self.P(p) for p in pts]
        if closed:
            P = P + [P[0]]
        n = len(P)
        rnd = random.Random(seed if seed is not None else self.rnd.random())
        ph1, ph2 = rnd.uniform(0, 6.3), rnd.uniform(0, 6.3)
        L = [0.0]
        for a, b in zip(P, P[1:]):
            L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
        tot = L[-1] or 1
        # signed area for outward normal direction
        area = sum(P[i][0] * P[i + 1][1] - P[i + 1][0] * P[i][1] for i in range(n - 1))
        orient = 1 if area > 0 else -1
        widths = []
        for i in range(n):
            a = P[max(0, i - 1)]; b = P[min(n - 1, i + 1)]
            tx, ty = b[0] - a[0], b[1] - a[1]; tl = math.hypot(tx, ty) or 1
            nx, ny = -ty / tl * orient, tx / tl * orient           # outward normal (screen, y down)
            ww = w
            if light:
                s = (nx * 0.707 + ny * 0.707) * 0.5 + 0.5          # 0 = top-left side, 1 = bottom-right side
                ww = w * (0.45 + 1.0 * s)
            t = L[i] / tot
            ww *= 1 + press * math.sin(t * 13 + ph1) * 0.7 + press * 0.5 * math.sin(t * 31 + ph2)
            if taper > 0:
                ww *= (1 - taper) + taper * math.sin(math.pi * min(1, max(0, t))) ** 0.6
            widths.append(max(0.6, ww * self.S))
        for i in range(n - 1):
            (x0, y0), (x1, y1) = P[i], P[i + 1]
            dx, dy = x1 - x0, y1 - y0; dl = math.hypot(dx, dy) or 1
            nx, ny = -dy / dl, dx / dl
            w0, w1 = widths[i] / 2, widths[i + 1] / 2
            self.d.polygon([(x0 + nx * w0, y0 + ny * w0), (x1 + nx * w1, y1 + ny * w1),
                            (x1 - nx * w1, y1 - ny * w1), (x0 - nx * w0, y0 - ny * w0)], fill=color)
            r = w1
            self.d.ellipse((x1 - r, y1 - r, x1 + r, y1 + r), fill=color)
        r = widths[0] / 2
        self.d.ellipse((P[0][0] - r, P[0][1] - r, P[0][0] + r, P[0][1] + r), fill=color)

    def blob(self, pts, fill, w=0.03, color=INK, n=6, light=True):
        P = smooth(pts, closed=True, n=n)
        self.poly(P, fill)
        self.stroke(P, w, color=color, closed=True, light=light)
        return P

    def layer(self):
        """a fresh transparent layer of the same size sharing the origin"""
        p = Pen.__new__(Pen)
        p.S, p.ox, p.oy, p.rnd = self.S, self.ox, self.oy, self.rnd
        p.img = Image.new('RGBA', self.img.size, (0, 0, 0, 0)); p.d = ImageDraw.Draw(p.img)
        return p

    def merge(self, other):
        self.img.alpha_composite(other.img); self.d = ImageDraw.Draw(self.img)


def shade_layer(pen, center, radii, light, lo=(176, 182, 214), strength=0.32, chin=0.0):
    """Ball-shade the opaque pixels of a layer as an ellipsoid (centre/radii in units, light = (lx, ly)).
    The middle stays bright; the rim and the side away from the light fall off softly toward a cool tone."""
    a = np.asarray(pen.img).astype(np.float32)
    H, W = a.shape[:2]
    cx, cy = pen.P(center); rx, ry = radii[0] * pen.S, radii[1] * pen.S
    x0, x1 = int(max(0, cx - rx * 1.3)), int(min(W, cx + rx * 1.3))
    y0, y1 = int(max(0, cy - ry * 1.4)), int(min(H, cy + ry * 1.4))
    if x1 <= x0 or y1 <= y0:
        return
    yy, xx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    nx = (xx - cx) / rx; ny = (yy - cy) / ry
    r2 = np.clip(nx * nx + ny * ny, 0, 1)
    nz = np.sqrt(1 - r2 * 0.94)
    lx, ly = light
    L = np.array([lx * 0.55, ly * 0.55, 0.85]); L /= np.linalg.norm(L)
    nl = (nx * L[0] + ny * L[1] + nz * L[2]) / np.sqrt(nx * nx + ny * ny + nz * nz + 1e-6)
    lit = np.clip(nl, 0, 1) ** 0.8
    rim = np.clip((r2 - 0.55) / 0.45, 0, 1) ** 1.5
    k = strength * (1 - lit) * 0.9 + 0.22 * rim
    if chin:
        k += chin * np.clip((ny - 0.45) / 0.55, 0, 1) ** 2
    k = np.clip(k, 0, 0.65)[..., None]
    sub = a[y0:y1, x0:x1, :3]
    lo = np.array(lo, np.float32)
    a[y0:y1, x0:x1, :3] = sub * (1 - k) + (sub * 0.55 + lo * 0.45) * k
    pen.img = Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA'); pen.d = ImageDraw.Draw(pen.img)


def ik2(s, t, l1, l2, bend):
    """2-bone IK: shoulder s, target t, bend = +1/-1 picks the elbow side"""
    dx, dy = t[0] - s[0], t[1] - s[1]
    d = math.hypot(dx, dy)
    d = max(1e-4, min(d, l1 + l2 - 1e-4))
    a = math.atan2(dy, dx)
    c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)
    b = math.acos(max(-1, min(1, c)))
    e = (s[0] + l1 * math.cos(a + bend * b), s[1] + l1 * math.sin(a + bend * b))
    h = (s[0] + (l1 + l2) * math.cos(a) * (d / (l1 + l2)), s[1] + (l1 + l2) * math.sin(a) * (d / (l1 + l2)))
    return e, h


class Xf:
    """2D similarity transform for a body part: p' = R(rot)*s*(p - pivot) + pivot + off"""
    def __init__(self, pivot=(0, 0), rot=0.0, scale=1.0, off=(0, 0), sx=1.0, sy=1.0):
        self.pv, self.r, self.s, self.off, self.sx, self.sy = pivot, math.radians(rot), scale, off, sx, sy

    def __call__(self, p):
        x, y = (p[0] - self.pv[0]) * self.s * self.sx, (p[1] - self.pv[1]) * self.s * self.sy
        c, s = math.cos(self.r), math.sin(self.r)
        return (c * x - s * y + self.pv[0] + self.off[0], s * x + c * y + self.pv[1] + self.off[1])

    def all(self, pts):
        return [self(p) for p in pts]

    def then(self, other):
        return lambda p: other(self(p))


# ------------------------------------------------------------------ the character
class Character:
    def __init__(self, **spec):
        d = dict(name='x', skin='#fbf8f2', a=0.5, b=0.47, n=2.6, crown=0.10, jaw=0.06, chin=0.05,
                 torso_h=1.12, torso_top=0.34, torso_bot=0.46, torso_col='#c2362f', leg_len=0.98,
                 arm1=0.5, arm2=0.48, foot_col='#2b2530', nose_kind='point', seed=3)
        d.update(spec)
        self.__dict__.update(d)
        self.skin_c = hexc(self.skin); self.torso_c = hexc(self.torso_col)

    # -- head outline in head-local coords (centre 0,0)
    def head_outline(self, nseg=72):
        pts = []
        for k in range(nseg):
            t = 2 * math.pi * k / nseg
            c, s = math.cos(t), math.sin(t)
            x = self.a * math.copysign(abs(c) ** (2 / self.n), c)
            y = self.b * math.copysign(abs(s) ** (2 / self.n), s)
            if y < 0:   # crown: pull the top centre up into a soft point
                y -= self.crown * self.b * math.exp(-(x / (self.a * 0.42)) ** 2) * (-y / self.b)
                x *= 1 - 0.07 * (-y / self.b)
            else:       # fuller jaw, then a chin taper
                yy = y / self.b
                x *= 1 + self.jaw * math.sin(math.pi * min(1, yy * 1.4))
                x *= 1 - self.chin * yy ** 3
                y += self.chin * 0.6 * self.b * math.exp(-(x / (self.a * 0.4)) ** 2) * yy
            pts.append((x, y))
        return pts

    def on_head(self, theta, v, yaw, rr=1.0):
        """point on the head ellipsoid: theta around (0 = nose), v = height (-1 top..1 bottom)
        returns (x, y, depth) in head-local units"""
        ring = math.sqrt(max(0.0, 1 - v * v * 0.85))
        ang = theta + yaw
        x = self.a * rr * ring * math.sin(ang)
        y = self.b * v
        return x, y, math.cos(ang) * ring

    # ------------------------------------------------------------ main
    def render(self, pose, px_per_u=220, ss=2, path=None):
        S = px_per_u * ss
        W, H = int(CW * S), int(CH * S)
        pen = Pen(W, H, S, seed=self.seed)
        g = dict(pose)
        self._draw(pen, g)
        img = pen.img.resize((int(CW * px_per_u), int(CH * px_per_u)), Image.LANCZOS)
        if path:
            img.save(path)
        return img

    def _draw(self, pen, g):
        self.anch = {}
        yaw = g.get('yaw', 0.0)
        light = g.get('light', (-0.6, -0.5))
        ex = blend_expr(g.get('expr', {'neutral': 1}))
        rock = g.get('rock', 0.0)               # body rock / lean (deg)
        bob = g.get('bob', 0.0)                 # body lift (u)
        sway = g.get('sway', 0.0)
        crouch = g.get('crouch', 0.0)           # 0..1 knees bend, hips drop
        hip_y = -self.leg_len * (1 - 0.32 * crouch) - bob
        hip = (sway, hip_y)
        body = Xf(pivot=hip, rot=rock)
        th, tt, tb = self.torso_h, self.torso_top, self.torso_bot
        neck = (sway, hip_y - th + 0.05)
        # head transform: pop scale/lift about the neck, tilt, nod
        hs = g.get('head_scale', 1.0); lift = g.get('head_lift', 0.0); tilt = g.get('head_tilt', 0.0)
        nod = g.get('nod', 0.0)
        hc_local = (neck[0], neck[1] - self.b * 0.78 - lift + nod * self.b * 2)
        head = Xf(pivot=(0, 0), rot=tilt, scale=hs, off=body(hc_local))
        # sides: +1 = character's left (screen right in front view)
        def shoulder(side):
            ang = side * math.pi / 2 + yaw
            x = neck[0] + tt * 1.02 * math.sin(ang)
            return body((x, neck[1] + 0.2)), math.cos(ang)

        # ---- legs (always behind the torso)
        self._legs(pen, g, body, hip, yaw, crouch)
        arms = g.get('arms', {})
        far_sides = [s for s in (1, -1) if shoulder(s)[1] < -0.15 and not (arms.get(s) or {}).get('front')]
        for s in far_sides:
            self._arm(pen, g, s, shoulder(s)[0], body, arms.get(s), behind=True)
        # back-of-body things (satchel strap end, coat tail, bandana tails behind)
        self._torso(pen, g, body, hip, neck, yaw, light)
        self._head(pen, g, head, yaw, light, ex)
        for s in (1, -1):
            if s not in far_sides:
                self._arm(pen, g, s, shoulder(s)[0], body, arms.get(s), behind=False)
        self._props_front(pen, g, body)

    # ------------------------------------------------------------ legs
    def _legs(self, pen, g, body, hip, yaw, crouch):
        lw = 0.058
        legs = g.get('legs')
        L1 = L2 = self.leg_len * 0.5
        for side in (-1, 1):
            hx = hip[0] + side * self.torso_bot * 0.42 * (0.55 + 0.45 * abs(math.cos(yaw)))
            hpt = body((hx, hip[1] - 0.05))
            if legs and side in legs:
                fx, fy = legs[side]
            else:
                fx, fy = hx * 1.05 + side * 0.04, 0.0
            foot = (fx, fy - 0.05)
            fwd = 1 if yaw >= 0 else -1
            knee, _ = ik2(hpt, foot, L1, L2, -side * 0.0 + (-fwd if True else 1))
            # knees bend forward (toward facing side); in front view they bend slightly outward
            if abs(yaw) < 0.2:
                knee, _ = ik2(hpt, foot, L1, L2, side * -1)
            col = INK
            pen.stroke(smooth([hpt, knee, foot], n=5), lw, col, light=False, press=0.06)
            # pill foot
            fl = 0.17; fh = 0.075
            dirx = fwd * (0.35 + 0.65 * min(1, abs(yaw) * 1.6)) if abs(yaw) > 0.08 else side * 0.35
            cx = foot[0] + dirx * fl * 0.35
            pts = [(cx - fl / 2 * abs(dirx) - 0.03, foot[1] + 0.02), (cx + fl / 2 * abs(dirx) + 0.03, foot[1] + 0.02)]
            pen.stroke(pts, fh * 1.15, INK, light=False, press=0.0)
            pen.stroke(pts, fh * 0.75, hexc(self.foot_col), light=False, press=0.0)

    # ------------------------------------------------------------ torso
    def _torso_outline(self, hip, neck):
        th, tt, tb = self.torso_h, self.torso_top, self.torso_bot
        top, bot = neck[1], hip[1] + 0.08
        cx = hip[0]
        pts = [(cx, top - 0.04), (cx + tt * 0.8, top), (cx + tt, top + 0.12), (cx + tb * 0.98, top + th * 0.55),
               (cx + tb * 0.9, bot - 0.08), (cx + tb * 0.5, bot), (cx, bot + 0.01), (cx - tb * 0.5, bot),
               (cx - tb * 0.9, bot - 0.08), (cx - tb * 0.98, top + th * 0.55), (cx - tt, top + 0.12), (cx - tt * 0.8, top)]
        return pts

    def _torso(self, pen, g, body, hip, neck, yaw, light):
        out = body.all(smooth(self._torso_outline(hip, neck), closed=True, n=6))
        lay = pen.layer()
        lay.poly(out, self.torso_c)
        self.torso_details(lay, g, body, hip, neck, yaw)
        # mask the details to the torso, ball-ish shade
        m = Image.new('L', lay.img.size, 0); ImageDraw.Draw(m).polygon([lay.P(p) for p in out], fill=255)
        a = lay.img.split()
        lay.img.putalpha(Image.fromarray(np.minimum(np.asarray(a[3]), np.asarray(m))))
        lay.d = ImageDraw.Draw(lay.img)
        c = body(((hip[0]), (hip[1] + neck[1]) / 2))
        shade_layer(lay, c, (self.torso_bot * 1.05, self.torso_h * 0.6), light, lo=(70, 70, 110), strength=0.42)
        pen.merge(lay)
        self.torso_over(pen, g, body, hip, neck, yaw)
        pen.stroke(out, 0.034, INK, closed=True)

    def torso_details(self, lay, g, body, hip, neck, yaw):
        pass

    def torso_over(self, pen, g, body, hip, neck, yaw):
        pass

    def surf_x(self, cx, theta, yaw, w):
        """x on a torso cylinder of half-width w for a feature at angle theta; returns (x, depth)"""
        ang = theta + yaw
        return cx + w * math.sin(ang), math.cos(ang)

    # ------------------------------------------------------------ arms & props
    def _arm(self, pen, g, side, sh, body, spec, behind):
        """spec: dict(t=(x,y) hand target relative to the hips/feet frame (u), bend=+-1, prop=None)"""
        if spec is None:
            spec = dict(t=(sh[0] - g.get('sway', 0.0) + side * 0.1, -self.leg_len * (1 - 0.32 * g.get('crouch', 0.0)) + 0.02), bend=-side)
        t = spec['t']
        tgt = body((t[0] + g.get('sway', 0.0), t[1] - g.get('bob', 0.0)))
        e, h = ik2(sh, tgt, self.arm1, self.arm2, spec.get('bend', side))
        prop = spec.get('prop')
        if prop and spec.get('prop_behind', False):
            self.draw_prop(pen, prop, h, spec, g)
        col = INK if not behind else shade(INK, 1.0)
        pen.stroke(smooth([sh, e, h], n=5), 0.058, col, light=False, press=0.06)
        if prop and not spec.get('prop_behind', False):
            self.draw_prop(pen, prop, h, spec, g)
        pen.ellipse(h, 0.05, 0.05, INK)

    def draw_prop(self, pen, prop, h, spec, g):
        ang = math.radians(spec.get('prop_ang', 0))
        if prop == 'spyglass':
            L = spec.get('prop_len', 0.62)
            d = (math.cos(ang), math.sin(ang))
            p0 = (h[0] - d[0] * 0.12, h[1] - d[1] * 0.12)
            segs = [(0.0, 0.36, 0.085, '#b98a2e'), (0.34, 0.6, 0.07, '#d6a845'), (0.58, 1.0, 0.058, '#e7c25c')]
            for a0, a1, r, col in segs:
                q0 = (p0[0] + d[0] * L * a0, p0[1] + d[1] * L * a0); q1 = (p0[0] + d[0] * L * a1, p0[1] + d[1] * L * a1)
                n = (-d[1] * r, d[0] * r)
                pts = [(q0[0] + n[0], q0[1] + n[1]), (q1[0] + n[0], q1[1] + n[1]), (q1[0] - n[0], q1[1] - n[1]), (q0[0] - n[0], q0[1] - n[1])]
                pen.poly(pts, hexc(col))
                hl = [(q0[0] + n[0] * 0.5, q0[1] + n[1] * 0.5), (q1[0] + n[0] * 0.5, q1[1] + n[1] * 0.5)]
                pen.stroke(hl, r * 0.35, (255, 238, 170, 255), light=False, press=0)
                pen.stroke(pts + [pts[0]], 0.022, INK, light=False, press=0.05)
            # brass rings
            for a in (0.36, 0.6):
                q = (p0[0] + d[0] * L * a, p0[1] + d[1] * L * a); r = 0.09
                n = (-d[1] * r, d[0] * r)
                pen.stroke([(q[0] + n[0], q[1] + n[1]), (q[0] - n[0], q[1] - n[1])], 0.03, INK, light=False, press=0)
        elif prop == 'shovel':
            L = spec.get('prop_len', 1.5)
            d = (math.cos(ang), math.sin(ang))
            top = (h[0] - d[0] * L * spec.get('grip', 0.15), h[1] - d[1] * L * spec.get('grip', 0.15))
            end = (top[0] + d[0] * L, top[1] + d[1] * L)
            pen.stroke([top, end], 0.07, INK, light=False, press=0)
            pen.stroke([top, end], 0.042, hexc('#a8743a'), light=False, press=0)
            # D-grip
            n = (-d[1], d[0])
            gp = [(top[0] - n[0] * 0.07, top[1] - n[1] * 0.07), (top[0] - d[0] * 0.12 - n[0] * 0.07, top[1] - d[1] * 0.12 - n[1] * 0.07),
                  (top[0] - d[0] * 0.12 + n[0] * 0.07, top[1] - d[1] * 0.12 + n[1] * 0.07), (top[0] + n[0] * 0.07, top[1] + n[1] * 0.07)]
            pen.stroke(gp, 0.035, INK, light=False, press=0)
            # blade
            bw, bl = 0.15, 0.3
            b0 = end; b1 = (end[0] + d[0] * bl, end[1] + d[1] * bl)
            blade = [(b0[0] + n[0] * bw * 0.8, b0[1] + n[1] * bw * 0.8), (b1[0] + n[0] * bw * 0.6, b1[1] + n[1] * bw * 0.6),
                     (b1[0] + d[0] * 0.08, b1[1] + d[1] * 0.08), (b1[0] - n[0] * bw * 0.6, b1[1] - n[1] * bw * 0.6),
                     (b0[0] - n[0] * bw * 0.8, b0[1] - n[1] * bw * 0.8)]
            sand = spec.get('sand', 0)
            pen.blob(blade, hexc('#8f97a3'), 0.028)
            pen.stroke([(b0[0] + n[0] * bw * 0.3, b0[1] + n[1] * bw * 0.3), (b1[0] + n[0] * bw * 0.25, b1[1] + n[1] * bw * 0.25)],
                       0.025, (215, 222, 232, 255), light=False, press=0)
            if sand:
                c = (b1[0] - d[0] * 0.08, b1[1] - d[1] * 0.08)
                pen.blob([(c[0] - 0.13, c[1] + 0.02), (c[0] - 0.05, c[1] - 0.1), (c[0] + 0.08, c[1] - 0.09), (c[0] + 0.14, c[1] + 0.02), (c[0], c[1] + 0.06)],
                         hexc('#e9c27f'), 0.022)
        elif prop == 'map':
            pass   # the map is drawn between both hands in _props_front
        elif prop == 'lantern':
            pass   # the lantern is a real 3D light in the scene; the hand just holds its bail

    def _props_front(self, pen, g, body):
        m = g.get('map')
        if m:
            self.draw_map(pen, m)
        if g.get('sweat'):
            sx, sy, sc = g['sweat']
            pen.blob([(sx, sy - 0.13 * sc), (sx + 0.06 * sc, sy), (sx, sy + 0.05 * sc), (sx - 0.06 * sc, sy)],
                     (190, 228, 250, 255), 0.02)

    def draw_map(self, pen, m):
        """m = dict(c=(x,y), w, h, rot, open=0..1, back=False)"""
        cx, cy = m['c']; w, h = m.get('w', 0.95), m.get('h', 0.7) * m.get('open', 1)
        rot = m.get('rot', 0)
        xf = Xf(pivot=(0, 0), rot=rot, off=(cx, cy))
        pts = [(-w / 2, -h / 2), (-w / 4, -h / 2 - 0.025), (w / 4, -h / 2 + 0.02), (w / 2, -h / 2), (w / 2 + 0.02, 0), (w / 2, h / 2),
               (w / 4, h / 2 + 0.02), (-w / 4, h / 2 - 0.02), (-w / 2, h / 2), (-w / 2 - 0.02, 0)]
        P = xf.all(smooth(pts, closed=True, n=4))
        lay = pen.layer()
        lay.poly(P, hexc('#ecd7a4'))
        if not m.get('back') and m.get('open', 1) > 0.6:
            k = m.get('open', 1)
            # island blob
            isl = [(-0.3, 0.12), (-0.25, -0.12), (-0.02, -0.2), (0.22, -0.12), (0.3, 0.08), (0.12, 0.2), (-0.12, 0.2)]
            isl = [(x * w / 0.95, y * h / 0.7) for x, y in isl]
            lay.blob(xf.all(isl), hexc('#cfa866'), 0.016, color=hexc('#6b4a2a'))
            # bent palm
            tr = [(-0.08, 0.05), (-0.06, -0.06), (-0.02, -0.12)]
            lay.stroke(xf.all([(x * w / 0.95, y * h / 0.7) for x, y in tr]), 0.02, hexc('#5a3a1e'), light=False, press=0)
            for a in (-2.6, -1.9, -1.2, -0.5):
                p0 = (-0.02 * w / 0.95, -0.12 * h / 0.7)
                p1 = (p0[0] + 0.09 * math.cos(a), p0[1] + 0.07 * math.sin(a) + 0.02)
                lay.stroke(xf.all([p0, p1]), 0.018, hexc('#3f7a3a'), light=False, press=0)
            # dotted path
            for i in range(7):
                t = i / 6
                p = (-0.38 * w / 0.95 + t * 0.4 * w / 0.95, 0.24 * h / 0.7 - t * 0.2 * h / 0.7 + 0.04 * math.sin(t * 6))
                lay.ellipse(xf(p), 0.012, 0.012, hexc('#8b3a2a'))
            # red X
            xx, xy = 0.08 * w / 0.95, 0.02
            lay.stroke(xf.all([(xx - 0.05, xy - 0.05), (xx + 0.05, xy + 0.05)]), 0.03, hexc('#c0302a'), light=False, press=0.1)
            lay.stroke(xf.all([(xx + 0.05, xy - 0.05), (xx - 0.05, xy + 0.05)]), 0.03, hexc('#c0302a'), light=False, press=0.1)
            # compass rose
            cr = (0.34 * w / 0.95, -0.2 * h / 0.7)
            for a in range(4):
                an = a * math.pi / 2
                lay.stroke(xf.all([cr, (cr[0] + 0.05 * math.cos(an), cr[1] + 0.05 * math.sin(an))]), 0.012, hexc('#6b4a2a'), light=False, press=0)
        else:
            # back side: a wax seal and fold lines
            lay.stroke(xf.all([(0, -h / 2), (0, h / 2)]), 0.012, hexc('#c4a46c'), light=False, press=0)
            lay.ellipse(xf((0.0, 0.0)), 0.06, 0.06, hexc('#a8282a'))
        shade_layer(lay, xf((0, 0)), (w * 0.6, h * 0.7 + 0.01), (-0.6, -0.5), lo=(150, 110, 70), strength=0.25)
        pen.merge(lay)
        pen.stroke(P, 0.026, INK, closed=True)
        # rolled ends
        for sx in (-1, 1):
            p0 = xf((sx * w / 2, -h / 2 - 0.02)); p1 = xf((sx * w / 2, h / 2 + 0.02))
            pen.stroke([p0, p1], 0.07, INK, light=False, press=0)
            pen.stroke([p0, p1], 0.042, hexc('#dcc48e'), light=False, press=0)

    # ------------------------------------------------------------ head
    def _head(self, pen, g, head, yaw, light, ex):
        outline = head.all(smooth(self.head_outline(), closed=True, n=2))
        self.hair_back(pen, g, head, yaw)
        self.ears(pen, g, head, yaw, far=True)
        lay = pen.layer()
        lay.poly(outline, self.skin_c)
        hc = head((0, 0)); hs = g.get('head_scale', 1.0)
        # light in head-local space: undo head tilt
        tr = math.radians(-g.get('head_tilt', 0.0))
        lx, ly = light[0] * math.cos(tr) - light[1] * math.sin(tr), light[0] * math.sin(tr) + light[1] * math.cos(tr)
        shade_layer(lay, hc, (self.a * hs * 1.03, self.b * hs * 1.05), (lx, ly), lo=(168, 176, 212), strength=0.30, chin=0.18)
        tint = g.get('tint')
        pen.merge(lay)
        self.face(pen, g, head, yaw, ex)
        pen.stroke(outline, 0.038, INK, closed=True)
        self.ears(pen, g, head, yaw, far=False)
        self.hat(pen, g, head, yaw)

    def hair_back(self, pen, g, head, yaw):
        pass

    def ears(self, pen, g, head, yaw, far):
        pass

    def hat(self, pen, g, head, yaw):
        pass

    def feat(self, head, theta, v, yaw, rr=0.93):
        x, y, d = self.on_head(theta, v, yaw, rr)
        return head((x, y)), d

    def face(self, pen, g, head, yaw, ex):
        hs = head.s
        look = g.get('look', (0.0, 0.0))
        blink = g.get('blink', 0.0)
        eo = ex['eo'] * (1 - blink)
        sq = ex['sq']
        talk = g.get('talk', 0.0)
        # cheeks blush / freckles etc
        self.face_under(pen, g, head, yaw, ex)
        for side in (-1, 1):
            theta = side * 0.36
            (px, py), dep = self.feat(head, theta, -0.08, yaw)
            if dep < 0.12:
                continue
            fx = max(0.25, min(1, dep * 1.15))
            if self.patch_side == side:
                self.eyepatch(pen, head, theta, yaw, fx, hs)
                self.brow(pen, head, side, theta, yaw, ex, fx, hs)
                continue
            es = ex['es'] * hs
            rx, ry = 0.052 * es * fx, 0.078 * es
            cx, cy = px + look[0] * 0.03 * hs, py + look[1] * 0.025 * hs
            lid = ex['ll'] if side == 1 else ex['lr']
            if sq > 0.5:
                # squeeze: chevrons pointing toward the nose
                k = -side
                pen.stroke([(cx - k * 0.05 * fx * hs, cy - 0.04 * hs), (cx + k * 0.04 * fx * hs, cy), (cx - k * 0.05 * fx * hs, cy + 0.04 * hs)],
                           0.028 * hs, INK, light=False, press=0.05)
            elif eo < 0.25:
                pen.stroke(smooth([(cx - rx * 1.4, cy), (cx, cy + ry * 0.45), (cx + rx * 1.4, cy)], n=4), 0.026 * hs, INK, light=False, press=0.05)
            else:
                top = cy - ry * eo + 2 * ry * eo * lid
                pts = []
                for k in range(24):
                    a = 2 * math.pi * k / 24
                    x = cx + rx * math.cos(a); y = cy + ry * eo * math.sin(a)
                    pts.append((x, max(y, top)))
                pen.poly(pts, INK)
                if lid > 0.05:
                    pen.stroke([(cx - rx * 1.5, top - 0.004 + side * 0.0), (cx + rx * 1.5, top + 0.004)], 0.024 * hs, INK, light=False, press=0)
                # highlight
                if eo * (1 - lid) > 0.35:
                    pen.ellipse((cx + rx * 0.35 - look[0] * 0.006, cy - ry * eo * 0.42 + (top - (cy - ry * eo)) * 0.6), rx * 0.32, rx * 0.32, (255, 255, 255, 255))
            self.brow(pen, head, side, theta, yaw, ex, fx, hs)
        self.nose(pen, g, head, yaw)
        self.mouth(pen, g, head, yaw, ex, talk)
        self.face_over(pen, g, head, yaw, ex)

    patch_side = 0

    def face_under(self, pen, g, head, yaw, ex):
        pass

    def face_over(self, pen, g, head, yaw, ex):
        pass

    def brow(self, pen, head, side, theta, yaw, ex, fx, hs):
        (bx, by), dep = self.feat(head, theta * 1.05, -0.36 - ex['bh'] / self.b, yaw)
        ang = math.radians(ex['bl'] if side == 1 else ex['br'])
        L = 0.105 * fx * hs
        inner = -side                                  # inner end points toward the nose (screen x direction)
        # inner end lowered by +ang
        ix, iy = bx + inner * L * math.cos(ang), by + L * math.sin(ang)
        ox, oy = bx - inner * L * math.cos(ang), by - L * math.sin(ang)
        th = 0.05 * hs
        mid = ((ix + ox) / 2, (iy + oy) / 2 - 0.022 * hs)
        pts = [(ix, iy - th * 0.55), mid, (ox, oy - 0.006), (ox + (-inner) * 0.01, oy + 0.008), (mid[0], mid[1] + th * 0.55), (ix, iy + th * 0.5)]
        pen.poly(smooth(pts, closed=True, n=3), INK)

    def nose(self, pen, g, head, yaw):
        (nx, ny), dep = self.feat(head, 0.0, 0.1, yaw, rr=0.98)
        hs = head.s
        self.anch['nose'] = (nx + math.sin(yaw) * 0.09 * hs, ny + 0.03 * hs)
        if self.nose_kind == 'point':
            sgn = 1 if yaw >= 0 else -1
            k = math.sin(yaw)
            tip = (nx + k * 0.11 * hs + sgn * 0.02 * hs, ny + 0.035 * hs)
            pts = [(nx - sgn * 0.01 * hs, ny - 0.07 * hs), tip, (nx - sgn * 0.02 * hs, ny + 0.06 * hs)]
            pen.stroke(smooth(pts, n=4), 0.022 * hs, INK, light=False, press=0.08, taper=0.6)
        else:
            k = math.sin(yaw)
            pen.stroke(smooth([(nx - 0.025 * hs + k * 0.03 * hs, ny), (nx + k * 0.05 * hs, ny + 0.03 * hs), (nx + 0.025 * hs + k * 0.03 * hs, ny)], n=4),
                       0.02 * hs, INK, light=False, press=0.05, taper=0.5)

    def mouth(self, pen, g, head, yaw, ex, talk):
        hs = head.s
        (mx, my), dep = self.feat(head, 0.0, 0.42, yaw, rr=0.95)
        fx = 0.55 + 0.45 * max(0, math.cos(yaw))
        w = 0.16 * ex['mw'] * fx * hs
        mo = min(1.0, ex['mo'] + talk)
        mc = ex['mc']; mt = ex['mt']
        lc = (mx - w, my - mc * 0.05 * hs - mt * 0.035 * hs)
        rc = (mx + w, my - mc * 0.05 * hs + mt * 0.035 * hs)
        top_mid = (mx, my + mc * 0.03 * hs - mo * 0.02 * hs)
        if mo < 0.08:
            pen.stroke(smooth([lc, top_mid, rc], n=5), 0.026 * hs, INK, light=False, press=0.08, taper=0.5)
            return
        bot_mid = (mx, my + (0.03 + mo * 0.16) * hs + max(0, mc) * 0.04 * hs)
        upper = smooth([lc, top_mid, rc], n=6)
        lower = smooth([rc, (mx + w * 0.55, bot_mid[1] - 0.02 * hs), bot_mid, (mx - w * 0.55, bot_mid[1] - 0.02 * hs), lc], n=6)
        shape = upper + lower[1:]
        pen.poly(shape, hexc('#5c1f22'))
        # tongue
        tc = (mx + w * 0.1, bot_mid[1] - 0.035 * hs)
        lay = pen.layer()
        lay.ellipse(tc, w * 0.55, 0.05 * hs * min(1, mo * 1.5), hexc('#e0656a'))
        m = Image.new('L', lay.img.size, 0); ImageDraw.Draw(m).polygon([lay.P(p) for p in shape], fill=255)
        al = np.minimum(np.asarray(lay.img.split()[3]), np.asarray(m))
        lay.img.putalpha(Image.fromarray(al)); pen.merge(lay)
        if mc > 0.4:   # top teeth band on big smiles
            teeth = smooth([lc, top_mid, rc], n=6)
            tb = [(x, y + 0.03 * hs) for x, y in reversed(teeth)]
            lay = pen.layer(); lay.poly(teeth + tb, (255, 255, 250, 255))
            al = np.minimum(np.asarray(lay.img.split()[3]), np.asarray(m))
            lay.img.putalpha(Image.fromarray(al)); pen.merge(lay)
        pen.stroke(shape, 0.024 * hs, INK, closed=True, light=False, press=0.06)

    def eyepatch(self, pen, head, theta, yaw, fx, hs):
        pass


# ------------------------------------------------------------------ Captain Tilly Brack
class Captain(Character):
    patch_side = 1          # eyepatch over her LEFT eye (screen right in a front view)

    def __init__(self):
        super().__init__(name='captain', a=0.5, b=0.47, n=2.7, crown=0.16, jaw=0.08, chin=0.07,
                         torso_h=1.12, torso_top=0.32, torso_bot=0.47, torso_col='#c2362f', leg_len=1.0,
                         arm1=0.5, arm2=0.5, foot_col='#2a2228', nose_kind='point', seed=11)

    def hair_back(self, pen, g, head, yaw):
        # black curls under the hat on both sides, plus a short braid on her right
        for side in (-1, 1):
            (x, y, d) = self.on_head(side * 1.35, -0.25, yaw, 1.05)
            if d > 0.5:
                continue
            base = head((x, y))
            pts = [(base[0] - 0.09, base[1] - 0.06), (base[0] + 0.09, base[1] - 0.08), (base[0] + 0.11 * side, base[1] + 0.2),
                   (base[0] + 0.02 * side, base[1] + 0.34), (base[0] - 0.08 * side, base[1] + 0.18)]
            pen.blob(pts, hexc('#2c2233'), 0.026, color=INK_KIT)
        x, y, d = self.on_head(-1.9, 0.2, yaw, 1.0)
        if d < 0.3:
            b0 = head((x, y))
            for i in range(3):
                c = (b0[0] - 0.02 * i, b0[1] + 0.12 + i * 0.11)
                pen.blob([(c[0] - 0.06, c[1] - 0.06), (c[0] + 0.06, c[1] - 0.06), (c[0] + 0.05, c[1] + 0.06), (c[0] - 0.05, c[1] + 0.06)],
                         hexc('#2c2233'), 0.022, color=INK_KIT)
            c = (b0[0] - 0.06, b0[1] + 0.48)
            pen.blob([(c[0] - 0.07, c[1] - 0.03), (c[0] + 0.07, c[1] - 0.03), (c[0] + 0.05, c[1] + 0.04), (c[0] - 0.05, c[1] + 0.04)], hexc('#e3b23c'), 0.018)

    def eyepatch(self, pen, head, theta, yaw, fx, hs):
        (px, py), d = self.feat(head, theta, -0.08, yaw)
        rx, ry = 0.105 * fx * hs, 0.095 * hs
        # strap runs around the head on the surface (from behind her right ear, over the patch, to the back left)
        strap = []
        for k in range(26):
            t = -1.2 + k * (1.6 + 1.2) / 25
            v = -0.42 + 0.34 * (t + 1.2) / 2.8
            x, y, dd = self.on_head(t, v, yaw, 1.0)
            strap.append((head((x, y)), dd))
        run = []
        for p, dd in strap:
            if dd > 0.02:
                run.append(p)
            elif run:
                pen.stroke(run, 0.024 * hs, INK, light=False, press=0.05); run = []
        if len(run) > 1:
            pen.stroke(run, 0.024 * hs, INK, light=False, press=0.05)
        pts = [(px + rx * math.cos(a), py + ry * math.sin(a) + 0.01) for a in np.linspace(0, 2 * math.pi, 20, endpoint=False)]
        pen.poly(pts, hexc('#3a2c3c'))
        pen.stroke(pts, 0.02 * hs, INK, closed=True, light=False, press=0.05)
        for a in np.linspace(0.3, 5.9, 9):   # stitches
            sx, sy = px + rx * 0.72 * math.cos(a), py + 0.01 + ry * 0.72 * math.sin(a)
            pen.ellipse((sx, sy), 0.007 * hs, 0.007 * hs, (120, 100, 110, 255))

    def face_under(self, pen, g, head, yaw, ex):
        # a small beauty mark on her right cheek and a scar line under the patch
        (x, y), d = self.feat(head, -0.55, 0.22, yaw)
        if d > 0.2:
            pen.ellipse((x, y), 0.012 * head.s, 0.012 * head.s, INK)
        # nose blush / bandage are passed in through the pose
        if g.get('red_nose'):
            (nx, ny), dd = self.feat(head, 0.0, 0.12, yaw, rr=0.98)
            lay = pen.layer(); lay.ellipse((nx + math.sin(yaw) * 0.06, ny + 0.02), 0.075 * head.s, 0.06 * head.s, (232, 92, 92, 200)); pen.merge(lay)

    def face_over(self, pen, g, head, yaw, ex):
        if g.get('bandage'):
            (nx, ny), dd = self.feat(head, 0.0, 0.1, yaw, rr=0.98)
            nx += math.sin(yaw) * 0.07 * head.s
            for a in (35, -35):
                r = math.radians(a)
                w, h = 0.11 * head.s, 0.03 * head.s
                c, s = math.cos(r), math.sin(r)
                pts = [(nx + c * dx - s * dy, ny + s * dx + c * dy) for dx, dy in ((-w, -h), (w, -h), (w, h), (-w, h))]
                pen.poly(pts, hexc('#f0d9b0')); pen.stroke(pts + [pts[0]], 0.012 * head.s, INK, light=False, press=0)

    def hat(self, pen, g, head, yaw):
        """black tricorn with gold braid and a white feather on her left side"""
        ho = g.get('hat', {})
        if ho.get('off_screen'):
            return
        dx, dy, rot = ho.get('dx', 0), ho.get('dy', 0), ho.get('rot', 0)
        hs = head.s
        hx = Xf(pivot=head((0, -self.b * 0.85)), rot=rot, off=(dx, dy))
        H = lambda p: hx(head(p))
        top = -self.b * 0.78
        self.anch['hat_top'] = H((0, top - 0.3))
        rx, ry = self.a * 1.32, 0.15
        def h_of(theta):   # upturn height: low at the three corners (0, +-2.1), high between them
            m = min(abs(((theta - c + math.pi) % (2 * math.pi)) - math.pi) for c in (0.0, 2.1, -2.1))
            return 0.06 + 0.2 * min(1.0, m / 1.05) ** 0.8
        def ring(th):
            ang = th + yaw
            x = rx * math.sin(ang); y = top + ry * math.cos(ang) * 0.55 + 0.05
            return (x, y), math.cos(ang)
        ths = np.linspace(-math.pi, math.pi, 73)
        # feather (behind the crown when on the far side)
        fth = 1.25
        (fx, fy), fd = ring(fth)
        def feather():
            base = H((fx * 0.8, fy - 0.1))
            tip = (base[0] + 0.32 * hs + math.sin(yaw) * 0.05, base[1] - 0.42 * hs)
            mid = (base[0] + 0.3 * hs, base[1] - 0.16 * hs)
            pts = [base, (mid[0] + 0.06 * hs, mid[1] - 0.02), tip, (mid[0] - 0.08 * hs, mid[1] - 0.06 * hs)]
            pen.blob(pts, (250, 250, 246, 255), 0.022 * hs)
            pen.stroke(smooth([base, (mid[0] - 0.01, mid[1] - 0.03), tip], n=4), 0.012 * hs, INK, light=False, press=0)
        def band(sel):
            segs = []; cur = []
            for th in ths:
                p, d = ring(th)
                if sel(d):
                    cur.append((th, p))
                elif cur:
                    segs.append(cur); cur = []
            if cur:
                segs.append(cur)
            for seg in segs:
                if len(seg) < 2:
                    continue
                bottom = [H(p) for _, p in seg]
                topl = [H((p[0], p[1] - h_of(th))) for th, p in seg]
                poly = bottom + list(reversed(topl))
                pen.poly(poly, hexc('#2a2330'))
                pen.stroke(topl, 0.026 * hs, hexc('#e2b13c'), light=False, press=0.05)
                pen.stroke(poly + [poly[0]], 0.03 * hs, INK, light=False, press=0.05)
        if fd < 0:
            feather()
        band(lambda d: d < 0)
        # crown dome
        dome = [(-self.a * 0.82, top + 0.08), (-self.a * 0.7, top - 0.18), (0, top - 0.3), (self.a * 0.7, top - 0.18), (self.a * 0.82, top + 0.08)]
        P = [H(p) for p in smooth(dome, n=5)]
        pen.poly(P, hexc('#2f2836'))
        pen.stroke(P, 0.032 * hs, INK, light=False)
        band(lambda d: d >= 0)
        if fd >= 0:
            feather()
        # gold crab-claw badge on the front corner
        (bx, by), bd = ring(0.0)
        if bd > 0.25:
            c = H((bx, by - 0.12))
            pen.blob([(c[0] - 0.05 * hs, c[1] + 0.03), (c[0], c[1] - 0.06 * hs), (c[0] + 0.05 * hs, c[1] + 0.03), (c[0], c[1] + 0.05 * hs)],
                     hexc('#f0c44c'), 0.016 * hs)

    def torso_details(self, lay, g, body, hip, neck, yaw):
        cx = hip[0]; top, bot = neck[1], hip[1] + 0.08
        # lapels (darker), cream shirt V, double row of gold buttons, wide brown belt with brass buckle
        x0, d0 = self.surf_x(cx, 0.0, yaw, self.torso_top * 0.9)
        v = [(x0 - 0.13, top - 0.02), (x0 + 0.13, top - 0.02), (x0 + 0.01, top + 0.36)]
        lay.poly(body.all(v), hexc('#f3ead8'))
        for side in (-1, 1):
            lx, _ = self.surf_x(cx, side * 0.45, yaw, self.torso_top)
            lap = [(x0 + side * 0.13, top - 0.02), (lx + side * 0.12, top + 0.06), (x0 + side * 0.03, top + 0.44)]
            lay.poly(body.all(lap), hexc('#8f2228'))
        # cravat ruffle
        for i, (ox, oy) in enumerate(((-0.05, 0.05), (0.05, 0.06), (0.0, 0.13))):
            lay.blob(body.all([(x0 + ox - 0.06, top + oy - 0.04), (x0 + ox + 0.06, top + oy - 0.04), (x0 + ox + 0.05, top + oy + 0.05), (x0 + ox - 0.05, top + oy + 0.05)]),
                     (250, 248, 240, 255), 0.014)
        for row in (-0.22, 0.22):
            bx, bd = self.surf_x(cx, row, yaw, self.torso_bot * 0.9)
            if bd < 0.2:
                continue
            for k in range(3):
                by = top + 0.5 + k * 0.14
                lay.ellipse(body((bx, by)), 0.035, 0.035, INK)
                lay.ellipse(body((bx, by)), 0.024, 0.024, hexc('#f2c444'))
        by0 = bot - 0.34
        belt = [(cx - 0.6, by0), (cx + 0.6, by0 - 0.02), (cx + 0.6, by0 + 0.13), (cx - 0.6, by0 + 0.15)]
        lay.poly(body.all(belt), hexc('#5b3a22'))
        lay.stroke(body.all([(cx - 0.6, by0 + 0.065), (cx + 0.6, by0 + 0.045)]), 0.008, hexc('#7b5432'), light=False, press=0)
        bx, bd = self.surf_x(cx, 0.08, yaw, self.torso_bot)
        if bd > 0.1:
            bk = [(bx - 0.08, by0 - 0.03), (bx + 0.08, by0 - 0.035), (bx + 0.08, by0 + 0.16), (bx - 0.08, by0 + 0.165)]
            lay.poly(body.all(bk), hexc('#e8b740'))
            ib = [(bx - 0.04, by0 + 0.01), (bx + 0.04, by0 + 0.008), (bx + 0.04, by0 + 0.12), (bx - 0.04, by0 + 0.122)]
            lay.poly(body.all(ib), hexc('#5b3a22'))
        # coat hem split
        hx, hd = self.surf_x(cx, 0.0, yaw, self.torso_bot)
        lay.stroke(body.all([(hx, by0 + 0.15), (hx + 0.01, bot + 0.02)]), 0.016, INK_KIT, light=False, press=0)

    def torso_over(self, pen, g, body, hip, neck, yaw):
        # gold epaulette fringe on the near shoulder
        for side in (-1, 1):
            ang = side * math.pi / 2 + yaw
            if math.cos(ang) < -0.1:
                continue
            x = neck[0] + self.torso_top * 0.95 * math.sin(ang)
            c = body((x, neck[1] + 0.12))
            pen.blob([(c[0] - 0.12, c[1] - 0.03), (c[0] + 0.12, c[1] - 0.05), (c[0] + 0.13, c[1] + 0.04), (c[0] - 0.12, c[1] + 0.05)],
                     hexc('#e9b93e'), 0.018)
            for k in range(5):
                fx = c[0] - 0.1 + k * 0.05
                pen.stroke([(fx, c[1] + 0.04), (fx, c[1] + 0.1)], 0.016, hexc('#c8962c'), light=False, press=0)


# ------------------------------------------------------------------ Pip the deckhand
class Pip(Character):
    def __init__(self):
        super().__init__(name='pip', a=0.5, b=0.47, n=2.3, crown=0.05, jaw=0.12, chin=0.03,
                         torso_h=1.02, torso_top=0.3, torso_bot=0.5, torso_col='#f1e6cf', leg_len=0.9,
                         arm1=0.46, arm2=0.44, foot_col='#b07a4a', nose_kind='button', seed=23)

    def ears(self, pen, g, head, yaw, far):
        for side in (-1, 1):
            x, y, d = self.on_head(side * math.pi / 2, 0.05, yaw, 1.0)
            if (d < -0.05) != far:
                continue
            if d < -0.6:
                continue
            c = head((x + side * 0.02 * (1 - abs(d)), y))
            w = 0.1 * max(0.3, 1 - abs(d)) * head.s; h = 0.13 * head.s
            pts = [(c[0] - w, c[1] - h), (c[0] + w, c[1] - h), (c[0] + w * 1.1, c[1] + h * 0.7), (c[0] - w * 1.1, c[1] + h * 0.7)]
            pen.blob(pts, self.skin_c, 0.026 * head.s)
            pen.stroke([(c[0], c[1] - h * 0.4), (c[0] + side * w * 0.3, c[1] + h * 0.2)], 0.014 * head.s, INK, light=False, press=0)

    def face_under(self, pen, g, head, yaw, ex):
        for th, v in ((-0.5, 0.18), (-0.42, 0.24), (-0.58, 0.25), (0.5, 0.18), (0.42, 0.24), (0.58, 0.25)):
            (x, y), d = self.feat(head, th, v, yaw)
            if d > 0.25:
                pen.ellipse((x, y), 0.011 * head.s, 0.011 * head.s, (196, 120, 80, 255))
        for side in (-1, 1):
            (x, y), d = self.feat(head, side * 0.55, 0.22, yaw)
            if d > 0.2:
                lay = pen.layer(); lay.ellipse((x, y), 0.07 * head.s * d, 0.04 * head.s, (240, 150, 140, 90)); pen.merge(lay)

    def hat(self, pen, g, head, yaw):
        """orange bandana with white dots over the crown, knot + tails on the right side"""
        hs = head.s
        ho = g.get('hat', {})
        dxy = (ho.get('dx', 0), ho.get('dy', 0))
        H = lambda p: (head(p)[0] + dxy[0], head(p)[1] + dxy[1])
        cap = []
        outline = self.head_outline(72)
        for (x, y) in outline:
            if y < -self.b * 0.18:
                cap.append((x * 1.04, y - 0.02))
        cap.sort(key=lambda p: p[0])
        # brim line dips a little toward the face side
        brim = [(x, -self.b * 0.18 + 0.05 * math.cos((x / self.a) * 1.5)) for x in np.linspace(-self.a * 1.04, self.a * 1.04, 15)]
        shape = [H(p) for p in smooth(cap + list(reversed(brim)), closed=True, n=3)]
        lay = pen.layer()
        lay.poly(shape, hexc('#ec7a2a'))
        for th in np.linspace(-2.6, 2.6, 9):
            for v in (-0.75, -0.48):
                x, y, d = self.on_head(th + (0.3 if v > -0.6 else 0), v, yaw, 1.0)
                if d > 0.15:
                    lay.ellipse(H((x, y)), 0.028 * hs * (0.5 + 0.5 * d), 0.026 * hs, (255, 246, 230, 255))
        m = Image.new('L', lay.img.size, 0); ImageDraw.Draw(m).polygon([lay.P(p) for p in shape], fill=255)
        lay.img.putalpha(Image.fromarray(np.minimum(np.asarray(lay.img.split()[3]), np.asarray(m))))
        shade_layer(lay, H((0, -self.b * 0.4)), (self.a * 1.1, self.b * 0.75), g.get('light', (-0.6, -0.5)), lo=(120, 50, 40), strength=0.35)
        pen.merge(lay)
        pen.stroke(shape, 0.032 * hs, INK, closed=True)
        # knot at her right side, tails flutter with 'tails' (secondary motion angle)
        x, y, d = self.on_head(-1.75, -0.3, yaw, 1.08)
        if d > -0.75:
            k = H((x, y))
            wig = g.get('tails', 0.0)
            for i, (a, L) in enumerate(((2.3 + wig, 0.3), (2.0 + wig * 1.3, 0.26))):
                tip = (k[0] + math.cos(a) * L * hs, k[1] + math.sin(a) * L * hs)
                pts = [(k[0], k[1] - 0.03), (tip[0] + 0.02, tip[1] - 0.02), tip, (k[0], k[1] + 0.04)]
                pen.blob(pts, hexc('#d9661f'), 0.02 * hs)
            pen.blob([(k[0] - 0.06, k[1] - 0.05), (k[0] + 0.05, k[1] - 0.05), (k[0] + 0.05, k[1] + 0.05), (k[0] - 0.06, k[1] + 0.05)], hexc('#ec7a2a'), 0.022 * hs)

    def torso_details(self, lay, g, body, hip, neck, yaw):
        cx = hip[0]; top, bot = neck[1], hip[1] + 0.08
        # teal stripes on a cream shirt
        for k in range(8):
            y = top + 0.12 + k * 0.125
            lay.poly(body.all([(cx - 0.7, y), (cx + 0.7, y - 0.01), (cx + 0.7, y + 0.055), (cx - 0.7, y + 0.065)]), hexc('#2f8f8a'))
        # rolled brown shorts band at the bottom
        lay.poly(body.all([(cx - 0.7, bot - 0.2), (cx + 0.7, bot - 0.21), (cx + 0.7, bot + 0.1), (cx - 0.7, bot + 0.1)]), hexc('#6f4b2e'))
        lay.stroke(body.all([(cx - 0.7, bot - 0.2), (cx + 0.7, bot - 0.21)]), 0.02, INK_KIT, light=False, press=0)
        # rope belt knot
        kx, kd = self.surf_x(cx, -0.3, yaw, self.torso_bot)
        if kd > 0.1:
            lay.ellipse(body((kx, bot - 0.2)), 0.04, 0.035, hexc('#d8b874'))

    def torso_over(self, pen, g, body, hip, neck, yaw):
        cx = hip[0]; top, bot = neck[1], hip[1] + 0.08
        # satchel strap from the right shoulder across the chest to the left hip, bag on the left hip
        s0, d0 = self.surf_x(cx, -1.2, yaw, self.torso_top)
        s1, d1 = self.surf_x(cx, 1.1, yaw, self.torso_bot)
        if math.cos(-1.2 + yaw) > -0.3 or math.cos(1.1 + yaw) > -0.3:
            p = body.all([(s0, top + 0.04), ((s0 + s1) / 2, (top + bot) / 2 - 0.05), (s1, bot - 0.25)])
            pen.stroke(smooth(p, n=4), 0.07, INK, light=False, press=0)
            pen.stroke(smooth(p, n=4), 0.045, hexc('#7a4a26'), light=False, press=0)
        bx, bd = self.surf_x(cx, 1.25, yaw, self.torso_bot * 1.12)
        c = body((bx, bot - 0.22))
        bag = [(c[0] - 0.15, c[1] - 0.1), (c[0] + 0.15, c[1] - 0.1), (c[0] + 0.16, c[1] + 0.12), (c[0] - 0.16, c[1] + 0.12)]
        pen.blob(bag, hexc('#8a5a2e'), 0.026)
        pen.blob([(c[0] - 0.15, c[1] - 0.1), (c[0] + 0.15, c[1] - 0.1), (c[0] + 0.12, c[1] + 0.02), (c[0] - 0.12, c[1] + 0.02)], hexc('#9c6a36'), 0.02)
        pen.ellipse((c[0], c[1] + 0.01), 0.025, 0.025, hexc('#e3b23c'))


# ------------------------------------------------------------------ the crab
class Crab:
    """small red crab cut-out. pose: claw_open (0..1), claw_up (0..1 raise of the big claw), eyes (look),
    expr: 'neutral' | 'smug' | 'angry', hat (bool), coin (bool), legs phase, yaw sign (-1/1)"""
    def render(self, pose, px_per_u=220, ss=2, path=None):
        S = px_per_u * ss
        W, H = int(CW * S), int(CH * S)
        pen = Pen(W, H, S, seed=77)
        self._draw(pen, pose)
        img = pen.img.resize((int(CW * px_per_u), int(CH * px_per_u)), Image.LANCZOS)
        if path:
            img.save(path)
        return img

    def _draw(self, pen, g):
        sc = g.get('scale', 1.0)
        f = g.get('face', 1)          # 1 = facing screen right
        lift = g.get('lift', 0.0)
        bob = g.get('bob', 0.0)
        light = g.get('light', (-0.6, -0.5))
        red = hexc('#e0452f')
        X = lambda p: (p[0] * sc, (p[1] - lift - bob) * sc)
        by = -0.42
        # legs: 3 per side
        ph = g.get('legs', 0.0)
        for side in (-1, 1):
            for i in range(3):
                a = 0.25 + i * 0.22 + 0.06 * math.sin(ph + i * 2 + side)
                hip = (side * 0.32, by + 0.08)
                hip = (side * (0.36 - i * 0.05), by + 0.06 + i * 0.03)
                knee = (side * (0.62 + i * 0.12), by - 0.12 + i * 0.07)
                foot = (side * (0.7 + i * 0.22), 0.0 + (0.02 * math.sin(ph * 2 + i)) * (1 if lift == 0 else 0) + lift * 0.5)
                pen.stroke([X(hip), X(knee), X(foot)], 0.07 * sc, INK, light=False, press=0)
                pen.stroke([X(hip), X(knee), X(foot)], 0.04 * sc, red, light=False, press=0)
        # small claw (far side), big claw (near / facing side)
        co = g.get('claw_open', 0.2); cu = g.get('claw_up', 0.0)
        for side, big in ((-f, False), (f, True)):
            s = 1.0 if big else 0.62
            sh = (side * 0.34, by - 0.05)
            el = (side * (0.55 + 0.05 * cu), by - 0.22 - 0.25 * cu * (1 if big else 0.3))
            cl = (side * (0.62 + 0.1 * cu), by - 0.45 - 0.45 * cu * (1 if big else 0.2))
            pen.stroke([X(sh), X(el), X(cl)], 0.09 * sc, INK, light=False, press=0)
            pen.stroke([X(sh), X(el), X(cl)], 0.055 * sc, red, light=False, press=0)
            o = co if big else 0.3
            # pincers
            c = cl
            up = [(c[0] - 0.12 * s, c[1]), (c[0] - 0.08 * s, c[1] - 0.2 * s), (c[0] + side * 0.12 * s, c[1] - 0.28 * s - o * 0.06),
                  (c[0] + side * 0.16 * s, c[1] - 0.08 * s - o * 0.1), (c[0] + 0.1 * s, c[1] + 0.02)]
            lo = [(c[0] - 0.06 * s, c[1] + 0.02), (c[0] + side * 0.2 * s, c[1] - 0.02 + o * 0.16 * s), (c[0] + side * 0.12 * s, c[1] + 0.1 * s + o * 0.1), (c[0], c[1] + 0.1 * s)]
            pen.blob([X(p) for p in lo], shade(red, 0.9), 0.03 * sc)
            pen.blob([X(p) for p in up], red, 0.03 * sc)
        # shell
        shell = [(-0.45, by + 0.1), (-0.48, by - 0.08), (-0.3, by - 0.26), (0.0, by - 0.32), (0.3, by - 0.26), (0.48, by - 0.08), (0.45, by + 0.1), (0.0, by + 0.16)]
        lay = pen.layer()
        lay.poly([X(p) for p in smooth(shell, closed=True, n=5)], red)
        for k, (x, y) in enumerate(((-0.25, by - 0.12), (0.2, by - 0.16), (0.05, by - 0.02))):
            lay.ellipse(X((x, y)), 0.04 * sc, 0.03 * sc, hexc('#f07a5a'))
        shade_layer(lay, X((0, by - 0.08)), (0.5 * sc, 0.28 * sc), light, lo=(110, 40, 60), strength=0.45)
        pen.merge(lay)
        pen.stroke([X(p) for p in smooth(shell, closed=True, n=5)], 0.035 * sc, INK, closed=True)
        # eye stalks
        ex = g.get('expr', 'neutral')
        lk = g.get('look', (0.0, 0.0))
        for side in (-1, 1):
            b = (side * 0.12 + f * 0.04, by - 0.28)
            t = (side * 0.16 + f * 0.06, by - 0.55)
            pen.stroke([X(b), X(t)], 0.045 * sc, INK, light=False, press=0)
            pen.ellipse(X(t), 0.085 * sc, 0.085 * sc, INK)
            pen.ellipse(X(t), 0.065 * sc, 0.065 * sc, (255, 255, 252, 255))
            pc = (t[0] + 0.02 * f + lk[0] * 0.02, t[1] + 0.005 + lk[1] * 0.02)
            if ex == 'smug':
                pen.poly([X((t[0] - 0.07, t[1] - 0.07)), X((t[0] + 0.07, t[1] - 0.07)), X((t[0] + 0.07, t[1] - 0.005)), X((t[0] - 0.07, t[1] - 0.005))], red)
                pen.stroke([X((t[0] - 0.07, t[1] - 0.005)), X((t[0] + 0.07, t[1] - 0.005))], 0.02 * sc, INK, light=False, press=0)
            pen.ellipse(X(pc), 0.032 * sc, 0.035 * sc, INK)
            # tiny wedge brows
            ang = {'angry': 0.5, 'smug': -0.25 if side == -f else 0.3}.get(ex, 0.0)
            inner = -side
            c = (t[0], t[1] - 0.13)
            pts = [(c[0] + inner * 0.06, c[1] + ang * 0.06 - 0.012), (c[0] - inner * 0.06, c[1] - ang * 0.06), (c[0] + inner * 0.06, c[1] + ang * 0.06 + 0.02)]
            pen.poly([X(p) for p in pts], INK)
        # mouth
        m = (f * 0.06, by - 0.05)
        if ex == 'smug':
            pen.stroke([X((m[0] - 0.08, m[1])), X((m[0], m[1] + 0.03)), X((m[0] + 0.09, m[1] - 0.03))], 0.022 * sc, INK, light=False, press=0)
        elif ex == 'angry':
            pen.stroke([X((m[0] - 0.08, m[1] + 0.02)), X((m[0], m[1] - 0.01)), X((m[0] + 0.08, m[1] + 0.02))], 0.022 * sc, INK, light=False, press=0)
        else:
            pen.stroke([X((m[0] - 0.06, m[1])), X((m[0], m[1] + 0.025)), X((m[0] + 0.06, m[1]))], 0.02 * sc, INK, light=False, press=0)
        if g.get('hat'):
            hx = X((f * 0.02, by - 0.3))
            pts = [(hx[0] - 0.2 * sc, hx[1] - 0.02 * sc), (hx[0] - 0.1 * sc, hx[1] - 0.12 * sc), (hx[0], hx[1] - 0.17 * sc),
                   (hx[0] + 0.1 * sc, hx[1] - 0.12 * sc), (hx[0] + 0.2 * sc, hx[1] - 0.02 * sc), (hx[0], hx[1] + 0.03 * sc)]
            pen.blob(pts, hexc('#2a2330'), 0.02 * sc)
            pen.stroke([pts[0], pts[2], pts[4]], 0.012 * sc, hexc('#e2b13c'), light=False, press=0)
        if g.get('coin'):
            c = X((-f * 0.05, by + 0.1))
            pen.ellipse(c, 0.17 * sc, 0.17 * sc, INK)
            pen.ellipse(c, 0.145 * sc, 0.145 * sc, hexc('#f2c444'))
            pen.ellipse(c, 0.1 * sc, 0.1 * sc, hexc('#e0a92e'))
            pen.ellipse((c[0] - 0.05 * sc, c[1] - 0.05 * sc), 0.03 * sc, 0.02 * sc, (255, 244, 190, 255))


if __name__ == '__main__':
    import sys
    cap, pip = Captain(), Pip()
    tiles = []
    for yaw, e in ((0.0, {'neutral': 1}), (0.45, {'smug': 1}), (-0.5, {'angry': 1}), (0.9, {'surprised': 1})):
        tiles.append(cap.render(dict(yaw=yaw, expr=e, arms={1: dict(t=(0.6, -1.6), bend=-1)}), px_per_u=110))
    for yaw, e in ((0.0, {'delighted': 1}), (-0.45, {'confused': 1}), (0.5, {'laugh': 1}), (-0.9, {'scared': 1})):
        tiles.append(pip.render(dict(yaw=yaw, expr=e, map=dict(c=(0.0, -1.35), open=1)) if yaw == 0 else dict(yaw=yaw, expr=e), px_per_u=110))
    tiles.append(Crab().render(dict(expr='smug', hat=True, coin=True, claw_up=0.6, claw_open=0.8), px_per_u=110))
    sheet = Image.new('RGBA', (sum(t.width for t in tiles), tiles[0].height), (120, 170, 200, 255))
    x = 0
    for t in tiles:
        sheet.alpha_composite(t, (x, 0)); x += t.width
    sheet.convert('RGB').save(sys.argv[1] if len(sys.argv) > 1 else 'sheet.png')
