# Characters matched to the user's reference clip (studied frame by frame, 2026-12-11):
# - a big round PURE WHITE head (about 45-48 % of the height), no neck: it sits straight on the body; soft lavender-grey
#   cel shadow on the lower right, a small highlight top left; clean smooth dark-brown outline (not wobbly)
# - faces: eyes are short THICK curved dashes (squint / smug / sleepy) by default; ^ ^ when happy, > < when crying or
#   shouting, tiny dots or wide white circles when shocked; the mouth hides under a big painted moustache or opens
#   wide (dark red with a pink tongue); tears in streams, sweat drops, blush only when crying
# - painted hair: a volumetric helmet on the top third with a part, soft dark underside and bright strands
# - a chunky pear/bean body as wide as the head, short stubby legs, rounded shoes; real clothes (suit, lapels, shirt,
#   tie, buttons) cel-shaded with a darker side and a soft rim highlight, a few fold lines
# - thick sleeve arms ending in big white four-finger cartoon gloves with a shirt cuff
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
OUTL = (38, 28, 30, 255)
def C(h, a=255): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)
def mix(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (255,)
def dark(c, k=0.72): return mix(c, (70, 52, 90), 1 - k)      # shadows lean violet like the reference
def light(c, k=0.18): return mix(c, (255, 250, 240), k)
def bez(p0, p1, p2, n=20): return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in (i / n for i in range(n + 1))]
def ell(cx, cy, rx, ry, n=72, a0=0.0, a1=2 * math.pi): return [(cx + rx * math.cos(a0 + (a1 - a0) * i / n), cy + ry * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
def chain(*curves):
    out = list(curves[0])
    for c in curves[1:]: out += list(c)[1:]
    return out

class Toon:
    S = 2   # supersampling
    def __init__(self, **k):
        d = dict(body='#2a2a34', shirt='#f2efe6', tie='#8a2a2a', hair='side', hair_col='#3a2618', stache=None, beard=None, glasses=None, glass_col='#1a1a1e',
                 hat=None, hat_col='#6a6a3a', outfit='suit', trousers=None, shoes='#2a2224', prop=None, width=1.0, tall=1.0, blush=False, ears=None, accent='#e8a030')
        d.update(k); self.__dict__.update(d); self.trousers = self.trousers or self.body
    # ---------- drawing with cel shading ----------
    def P(self, x, y): return (self.ox + x * self.R, self.oy + y * self.R)
    def part(self, pts, col, ow=None, shadow=(0.10, 0.07), hi=True, flat=False, outline=True):
        """filled shape, cel shadow on the lower right (the shape minus itself shifted toward the light), a soft rim
        light on the upper left, and a clean outline"""
        R = self.R; ow = ow if ow is not None else max(2, int(R * 0.055)); col = C(col) if isinstance(col, str) else col
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; x0, y0 = int(min(xs)) - ow - 4, int(min(ys)) - ow - 4; x1, y1 = int(max(xs)) + ow + 4, int(max(ys)) + ow + 4
        w, h = x1 - x0, y1 - y0; loc = [(x - x0, y - y0) for x, y in pts]
        M = Image.new('L', (w, h), 0); ImageDraw.Draw(M).polygon(loc, fill=255)
        lay = Image.new('RGBA', (w, h), col); a = np.array(lay).astype(np.float32); m = np.array(M, np.float32) / 255
        if not flat:
            dx, dy = int(-shadow[0] * R), int(-shadow[1] * R)
            sh = np.array(M.transform(M.size, Image.AFFINE, (1, 0, -dx, 0, 1, -dy)), np.float32) / 255   # shape moved toward the light
            S = np.clip(m - sh, 0, 1); S = np.array(Image.fromarray((S * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(R * 0.012)), np.float32) / 255
            dc = np.array(dark(col)[:3], np.float32); a[..., :3] = a[..., :3] * (1 - S[..., None]) + dc * S[..., None]
            if hi:
                hh = np.array(M.transform(M.size, Image.AFFINE, (1, 0, int(0.05 * R), 0, 1, int(0.05 * R))), np.float32) / 255
                Hm = np.clip(m - hh, 0, 1); Hm = np.array(Image.fromarray((Hm * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(R * 0.02)), np.float32) / 255 * 0.55
                lc = np.array(light(col, 0.35)[:3], np.float32); a[..., :3] = a[..., :3] * (1 - Hm[..., None]) + lc * Hm[..., None]
        a[..., 3] = m * 255; lay = Image.fromarray(a.astype(np.uint8)); self.im.alpha_composite(lay, (x0, y0))
        if outline and ow: ImageDraw.Draw(self.im).line(pts + [pts[0]], fill=OUTL, width=ow, joint='curve')
    def stroke(self, pts, col=OUTL, w=0.045):
        d = ImageDraw.Draw(self.im); W = max(2, int(w * self.R)); c = C(col) if isinstance(col, str) else col
        d.line(pts, fill=c, width=W, joint='curve')
        for p in (pts[0], pts[-1]): d.ellipse((p[0] - W / 2, p[1] - W / 2, p[0] + W / 2, p[1] + W / 2), fill=c)
    # ---------- body ----------
    # proportions from the reference (head radius = 1): head centre y 0, jacket hem y 3.2, shoes y 4.0 -> head ~ 38 %
    def legs(self):
        P = self.P; w = self.width; f = self.f
        for s in (-1, 1):
            x = s * 0.3 * w + f * 0.08
            self.part([P(x - 0.27, 2.7), P(x + 0.27, 2.7), P(x + 0.26, 3.9), P(x - 0.26, 3.9)], self.trousers, shadow=(0.08, 0.04))
            self.stroke([P(x + 0.02, 3.2), P(x + 0.03, 3.85)], dark(C(self.trousers), 0.62), 0.022)          # crease
            self.stroke(bez(P(x - 0.25, 3.62), P(x, 3.67), P(x + 0.25, 3.6), 8), dark(C(self.trousers), 0.62), 0.02)   # a fold at the ankle
            self.part(chain(bez(P(x - 0.3 + f * 0.1, 3.92), P(x - 0.32 + f * 0.1, 3.72), P(x + f * 0.1, 3.74)), bez(P(x + f * 0.1, 3.74), P(x + 0.38 + f * 0.1, 3.76), P(x + 0.34 + f * 0.1, 3.98)), [P(x - 0.3 + f * 0.1, 4.02)]), self.shoes, shadow=(0.05, 0.04))
    def torso(self):
        P = self.P; w = self.width; f = self.f; cx = f * 0.18
        sil = chain(bez(P(-0.58 * w, 0.66), P(-1.06 * w, 1.15), P(-1.14 * w, 2.3)), bez(P(-1.14 * w, 2.3), P(-1.08 * w, 3.15), P(cx, 3.22)),
                    bez(P(cx, 3.22), P(1.08 * w, 3.15), P(1.14 * w, 2.3)), bez(P(1.14 * w, 2.3), P(1.06 * w, 1.15), P(0.58 * w, 0.66)))
        o = self.outfit; body = C(self.body)
        self.part(sil, body, shadow=(0.22, 0.06))
        L = lambda pts, k=0.6, wd=0.022: self.stroke(pts, dark(body, k), wd)
        L(bez(P(-1.0 * w, 2.05), P(-0.82 * w, 2.25), P(-0.78 * w, 2.6), 10)); L(bez(P(0.98 * w, 1.9), P(0.86 * w, 2.15), P(0.84 * w, 2.5), 10))   # belly folds
        if o in ('suit', 'cardigan', 'double'):
            self.part([P(cx - 0.36, 0.84), P(cx + 0.36, 0.84), P(cx + 0.05, 2.0), P(cx - 0.05, 2.0)], self.shirt, hi=False, shadow=(0.04, 0.02))
            if self.tie and o != 'cardigan': self.part([P(cx - 0.08, 0.95), P(cx + 0.08, 0.95), P(cx + 0.13, 1.7), P(cx, 1.88), P(cx - 0.13, 1.7)], self.tie, shadow=(0.04, 0.02))
            if o == 'cardigan':
                d = ImageDraw.Draw(self.im)
                for k in range(9): x, y = P(cx - 0.16 + (k % 3) * 0.16, 1.05 + (k // 3) * 0.24); r = self.R * 0.035; d.ellipse((x - r, y - r, x + r, y + r), fill=C('#ffffff'))
            for s in (-1, 1):   # lapels with a notch
                self.part([P(cx + s * 0.36, 0.84), P(cx + s * 0.62, 0.86), P(cx + s * 0.5, 1.08), P(cx + s * 0.6, 1.2), P(cx + s * 0.1, 2.05)], dark(body, 0.86), shadow=(0.04, 0.02), hi=False)
                self.stroke(bez(P(cx + s * 0.62 * w, 2.55), P(cx + s * 0.75 * w, 2.53), P(cx + s * 0.86 * w, 2.5), 6), dark(body, 0.55), 0.024)   # pocket flaps
            cols = (-0.16, 0.16) if o == 'double' else (0.12,)
            d = ImageDraw.Draw(self.im)
            for bx in cols:
                for by in ((2.2, 2.48, 2.76) if o == 'double' else (2.25, 2.6)):
                    x, y = P(cx + bx, by); r = self.R * 0.045; d.ellipse((x - r * 0.8, y - r, x + r * 0.8, y + r), fill=light(body, 0.25), outline=OUTL, width=max(2, int(self.R * 0.018)))
            self.stroke(bez(P(cx, 2.05), P(cx + 0.03, 2.7), P(cx, 3.2), 10), OUTL, 0.025)   # the jacket opening down to the hem
        elif o == 'vest':
            for s in (-1, 1): self.part([P(cx + s * 0.1, 0.72), P(s * 0.6 * w, 0.7), P(s * 1.12 * w, 2.2), P(s * 1.06 * w, 3.0), P(cx + s * 0.16, 3.18), P(cx + s * 0.12, 1.6)], '#ff7a1a', shadow=(0.06, 0.04))
            for y in (1.8, 2.4):
                for s in (-1, 1): self.part([P(cx + s * 0.13, y), P(s * 1.1 * w, y - 0.02), P(s * 1.1 * w, y + 0.14), P(cx + s * 0.13, y + 0.14)], '#e6eef2', flat=True, ow=max(2, int(self.R * 0.022)))
        elif o in ('polo', 'field'):
            for s in (-1, 1): self.part([P(cx, 0.8), P(cx + s * 0.5, 0.7), P(cx + s * 0.54, 0.92), P(cx + s * 0.08, 1.02)], light(body, 0.2), shadow=(0.03, 0.02))
            self.stroke([P(cx, 1.0), P(cx, 1.6)], dark(body, 0.6), 0.02)
            if o == 'polo':
                self.stroke([P(cx - 0.32, 0.95), P(cx, 1.75), P(cx + 0.32, 0.95)], '#2a2a30', 0.022); self.part([P(cx - 0.15, 1.75), P(cx + 0.15, 1.75), P(cx + 0.15, 2.12), P(cx - 0.15, 2.12)], '#f6f6f2', flat=True, ow=max(2, int(self.R * 0.022)))
                self.part([P(cx - 0.1, 1.8), P(cx + 0.02, 1.8), P(cx + 0.02, 1.93), P(cx - 0.1, 1.93)], '#6aa8e8', flat=True, ow=max(1, int(self.R * 0.015)))
            else:
                for s in (-1, 1): self.part([P(cx + s * 0.22, 1.3), P(cx + s * 0.62, 1.3), P(cx + s * 0.62, 1.7), P(cx + s * 0.22, 1.7)], dark(body, 0.9), shadow=(0.03, 0.02))
                self.part([P(-0.62 * w, 0.82), P(-0.42 * w, 0.72), P(1.1 * w, 2.5), P(1.0 * w, 2.66)], '#7a4a24', shadow=(0.02, 0.02))
    def arm(self, side, pose):
        P = self.P; w = self.width
        sx, sy = side * 0.74 * w, 1.12
        T = dict(down=(1.08, 2.62, 0.3), hip=(1.02, 2.2, 1.0), point=(2.25, 1.15, 0.0), up=(1.25, -0.55, 0.45), wave=(1.55, -0.1, 0.6), shrug=(1.75, 1.5, 0.9),
                 hold=(0.32, 2.15, -0.6), present=(1.75, 1.75, 0.35), fists=(0.95, 1.75, 0.5), chin=(0.35, 0.85, -0.5), cross=(-0.25, 1.9, -0.4), thumb=(1.45, 1.55, 0.5))[pose]
        hx, hy = side * T[0] * w, T[1]; mx, my = (sx + hx) / 2 + side * 0.28 * T[2], (sy + hy) / 2 + 0.1
        c = [P(*q) for q in bez((sx, sy), (mx, my), (hx, hy), 16)]
        R = self.R; th0, th1 = 0.23, 0.17
        left, right = [], []
        for i, (x, y) in enumerate(c):
            j0, j1 = c[max(0, i - 1)], c[min(len(c) - 1, i + 1)]; tx, ty = j1[0] - j0[0], j1[1] - j0[1]; n = math.hypot(tx, ty) or 1; nx, ny = -ty / n, tx / n
            t = th0 + (th1 - th0) * i / (len(c) - 1); left.append((x + nx * t * R, y + ny * t * R)); right.append((x - nx * t * R, y - ny * t * R))
        self.part(left + right[::-1], self.sleeve_col(), shadow=(0.08, 0.06))
        k = len(c) - 3; self.stroke([left[k], right[k]], dark(C(self.sleeve_col()), 0.55), 0.022)   # sleeve cuff seam
        mi = len(c) // 2; self.stroke(bez(left[mi - 1], ((left[mi][0] + right[mi][0]) / 2, (left[mi][1] + right[mi][1]) / 2), right[mi + 1], 6), dark(C(self.sleeve_col()), 0.6), 0.018)   # elbow fold
        ang = math.atan2(c[-1][1] - c[-4][1], c[-1][0] - c[-4][0])
        self.glove(c[-1], ang, side, pose)
        return c[-1]
    def sleeve_col(self): return {'vest': self.shirt_sleeve if hasattr(self, 'shirt_sleeve') else self.body}.get(self.outfit, self.body)
    def glove(self, p, ang, side, pose):
        R = self.R; ca, sa = math.cos(ang), math.sin(ang); x, y = p
        cuff = [(x - sa * 0.17 * R, y + ca * 0.17 * R), (x + sa * 0.17 * R, y - ca * 0.17 * R), (x + ca * 0.08 * R + sa * 0.17 * R, y + sa * 0.08 * R - ca * 0.17 * R), (x + ca * 0.08 * R - sa * 0.17 * R, y + sa * 0.08 * R + ca * 0.17 * R)]
        self.part(cuff, '#f4f4f0', shadow=(0.02, 0.02), hi=False)
        cx, cy = x + ca * 0.26 * R, y + sa * 0.26 * R; G = '#fbfbf8'
        self.part(ell(cx, cy, 0.22 * R, 0.2 * R, 40), G, shadow=(0.04, 0.03))
        if pose in ('point', 'up', 'thumb'):
            L = 0.34 * R; fx, fy = cx + ca * L, cy + sa * L
            if pose == 'up': fx, fy = cx, cy - L * 1.0
            if pose == 'thumb': fx, fy = cx, cy - L * 0.9
            dx, dy = fx - cx, fy - cy; n = math.hypot(dx, dy); nx, ny = -dy / n * 0.075 * R, dx / n * 0.075 * R
            self.part([(cx + nx, cy + ny), (fx + nx, fy + ny), (fx + nx * 0.2 + dx / n * 0.06 * R, fy + ny * 0.2 + dy / n * 0.06 * R), (fx - nx, fy - ny), (cx - nx, cy - ny)], G, shadow=(0.02, 0.02), hi=False)
        else:
            for k in (-1, 0, 1): self.stroke([(cx + ca * 0.02 * R + sa * k * 0.08 * R, cy + sa * 0.02 * R - ca * k * 0.08 * R), (cx + ca * 0.18 * R + sa * k * 0.08 * R, cy + sa * 0.18 * R - ca * k * 0.08 * R)], OUTL, 0.025)
        tx, ty = cx - sa * 0.18 * R * side, cy + ca * 0.18 * R * side; self.part(ell(tx, ty, 0.09 * R, 0.08 * R, 24), G, shadow=(0.02, 0.02), hi=False)
        self.hand = (cx, cy)
    # ---------- head ----------
    def head(self, e, f):
        P = self.P; R = self.R; hx, hy = P(0, 0)
        if self.hair == 'bun': self.part(ell(hx - f * 0.15 * R, hy - 1.12 * R, 0.36 * R, 0.3 * R, 40), self.hair_col)
        if self.ears == 'muffs': self.stroke(ell(hx, hy - 0.05 * R, 1.08 * R, 1.06 * R, 30, math.pi * 1.08, math.pi * 1.92), '#2a2a32', 0.12)
        self.part(ell(hx, hy, R, R * 1.06, 90), '#fbfaf8', shadow=(0.16, 0.12), ow=int(R * 0.062))
        if self.ears == 'muffs':
            for s in (-1, 1): self.part(ell(hx + s * 1.0 * R, hy + 0.05 * R, 0.2 * R, 0.3 * R, 30), '#30303a')
        fx = hx + f * 0.3 * R; fy = hy + 0.12 * R
        self.face(fx, fy, e)
        if self.beard == 'full': self.part(chain(bez((fx - 0.62 * R, fy + 0.1 * R), (fx - 0.66 * R, fy + 0.85 * R), (fx, fy + 0.86 * R)), bez((fx, fy + 0.86 * R), (fx + 0.66 * R, fy + 0.85 * R), (fx + 0.62 * R, fy + 0.1 * R)), [(fx + 0.4 * R, fy + 0.35 * R), (fx - 0.4 * R, fy + 0.35 * R)]), self.hair_col, shadow=(0.06, 0.05))
        if self.stache: self.moustache(fx, fy + 0.32 * R, self.stache)
        if self.glasses:
            d = ImageDraw.Draw(self.im)
            for s in (-1, 1): ex = fx + s * 0.3 * R; d.ellipse((ex - 0.2 * R, fy - 0.2 * R, ex + 0.2 * R, fy + 0.16 * R), outline=C(self.glass_col), width=max(3, int(R * 0.05)))
            self.stroke([(fx - 0.1 * R, fy - 0.04 * R), (fx + 0.1 * R, fy - 0.04 * R)], self.glass_col, 0.045)
        self.hairdo(hx, hy, f)
        self.hats(hx, hy)
    def moustache(self, x, y, kind):
        R = self.R
        if kind == 'bushy':
            pts = chain(bez((x - 0.5 * R, y + 0.12 * R), (x - 0.3 * R, y - 0.2 * R), (x, y - 0.12 * R)), bez((x, y - 0.12 * R), (x + 0.3 * R, y - 0.2 * R), (x + 0.5 * R, y + 0.12 * R)),
                        bez((x + 0.5 * R, y + 0.12 * R), (x + 0.56 * R, y + 0.32 * R), (x + 0.42 * R, y + 0.3 * R)), bez((x + 0.42 * R, y + 0.3 * R), (x + 0.2 * R, y + 0.08 * R), (x, y + 0.12 * R)),
                        bez((x, y + 0.12 * R), (x - 0.2 * R, y + 0.08 * R), (x - 0.42 * R, y + 0.3 * R)), bez((x - 0.42 * R, y + 0.3 * R), (x - 0.56 * R, y + 0.32 * R), (x - 0.5 * R, y + 0.12 * R)))
            self.part(pts, dark(C(self.hair_col), 0.8), shadow=(0.04, 0.05))
        elif kind == 'handlebar':
            for s in (-1, 1): self.part(chain(bez((x, y - 0.04 * R), (x + s * 0.3 * R, y - 0.14 * R), (x + s * 0.5 * R, y + 0.02 * R)), bez((x + s * 0.5 * R, y + 0.02 * R), (x + s * 0.62 * R, y - 0.08 * R), (x + s * 0.56 * R, y - 0.16 * R)), bez((x + s * 0.56 * R, y - 0.16 * R), (x + s * 0.7 * R, y + 0.12 * R), (x + s * 0.32 * R, y + 0.14 * R)), [(x, y + 0.1 * R)]), self.hair_col, shadow=(0.03, 0.04))
        elif kind == 'thin':
            for s in (-1, 1): self.part([(x, y - 0.02 * R), (x + s * 0.3 * R, y), (x + s * 0.36 * R, y + 0.07 * R), (x, y + 0.05 * R)], self.hair_col, flat=True)
    def face(self, fx, fy, e):
        R = self.R; d = ImageDraw.Draw(self.im)
        def dash(cx, cy, s, kind):
            if kind == 'squint': self.stroke(bez((cx - s * 0.12 * R, cy - 0.03 * R), (cx + s * 0.02 * R, cy - 0.07 * R), (cx + s * 0.13 * R, cy + 0.03 * R), 10), OUTL, 0.07)
            elif kind == 'flat': self.stroke(bez((cx - 0.12 * R, cy), (cx, cy - 0.02 * R), (cx + 0.12 * R, cy + 0.0 * R), 8), OUTL, 0.07)
            elif kind == 'happy': self.stroke(bez((cx - 0.12 * R, cy + 0.04 * R), (cx, cy - 0.12 * R), (cx + 0.12 * R, cy + 0.04 * R), 10), OUTL, 0.065)
            elif kind == 'cry': self.stroke([(cx - s * 0.12 * R, cy - 0.08 * R), (cx + s * 0.08 * R, cy), (cx - s * 0.12 * R, cy + 0.08 * R)], OUTL, 0.06)
            elif kind == 'angry': self.stroke([(cx - s * 0.13 * R, cy - 0.1 * R), (cx + s * 0.12 * R, cy + 0.04 * R)], OUTL, 0.075)
            elif kind == 'dot': r = 0.06 * R; d.ellipse((cx - r * 0.8, cy - r, cx + r * 0.8, cy + r), fill=OUTL)
            elif kind == 'wide':
                d.ellipse((cx - 0.13 * R, cy - 0.15 * R, cx + 0.13 * R, cy + 0.15 * R), fill=(255, 255, 255, 255), outline=OUTL, width=max(2, int(0.035 * R))); r = 0.035 * R; d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=OUTL)
            elif kind == 'sad': self.stroke(bez((cx - s * 0.12 * R, cy + 0.04 * R), (cx + s * 0.0 * R, cy - 0.02 * R), (cx + s * 0.12 * R, cy - 0.06 * R), 8), OUTL, 0.065)
        K = dict(neutral='squint', smug='squint', determined='angry', angry='angry', happy='happy', delighted='happy', laugh='happy', sad='sad', cry='cry', shout='cry',
                 surprised='wide', scared='wide', tired='flat', dots='dot', suspicious='squint').get(e, 'squint')
        for s in (-1, 1): dash(fx + s * 0.3 * R, fy - 0.02 * R, s, K)
        if e in ('sad', 'scared', 'cry', 'tired'):
            for s in (-1, 1): self.stroke([(fx + s * 0.2 * R, fy - 0.22 * R), (fx + s * 0.4 * R, fy - (0.3 if e != 'tired' else 0.24) * R)], OUTL, 0.04)
        mouth = dict(happy='smile', delighted='open', laugh='open', shout='open', cry='open', surprised='o', scared='o', angry='teeth', sad='frown', tired='frown', determined='flat').get(e)
        my = fy + (0.42 if self.stache else 0.36) * R
        if mouth == 'open':
            pts = chain(bez((fx - 0.24 * R, my - 0.04 * R), (fx, my - 0.02 * R), (fx + 0.24 * R, my - 0.04 * R)), bez((fx + 0.24 * R, my - 0.04 * R), (fx, my + 0.42 * R), (fx - 0.24 * R, my - 0.04 * R)))
            self.part(pts, '#6a1a24', flat=True); self.part(ell(fx + 0.02 * R, my + 0.2 * R, 0.12 * R, 0.07 * R, 24), '#e8707a', flat=True, outline=False)
        elif mouth == 'o': self.part(ell(fx, my + 0.06 * R, 0.09 * R, 0.13 * R, 30), '#6a1a24', flat=True)
        elif mouth == 'smile' and not self.stache: self.stroke(bez((fx - 0.14 * R, my), (fx, my + 0.12 * R), (fx + 0.14 * R, my), 10), OUTL, 0.045)
        elif mouth == 'frown' and not self.stache: self.stroke(bez((fx - 0.12 * R, my + 0.06 * R), (fx, my - 0.04 * R), (fx + 0.12 * R, my + 0.06 * R), 10), OUTL, 0.045)
        elif mouth == 'teeth': self.part([(fx - 0.2 * R, my - 0.02 * R), (fx + 0.2 * R, my - 0.02 * R), (fx + 0.17 * R, my + 0.14 * R), (fx - 0.17 * R, my + 0.14 * R)], '#ffffff', flat=True); self.stroke([(fx, my - 0.02 * R), (fx, my + 0.14 * R)], OUTL, 0.02)
        elif mouth == 'flat' and not self.stache: self.stroke([(fx - 0.1 * R, my + 0.03 * R), (fx + 0.1 * R, my + 0.03 * R)], OUTL, 0.045)
        elif not self.stache: self.stroke(bez((fx - 0.08 * R, my), (fx, my + 0.05 * R), (fx + 0.08 * R, my), 8), OUTL, 0.04)
        if e in ('cry',):
            for s in (-1, 1): self.part([(fx + s * 0.22 * R, fy + 0.06 * R), (fx + s * 0.32 * R, fy + 0.06 * R), (fx + s * 0.36 * R, fy + 0.6 * R), (fx + s * 0.2 * R, fy + 0.6 * R)], '#8ad8ff', flat=True, ow=max(2, int(R * 0.02)))
        if e in ('scared', 'cry', 'shout'):
            x, y = fx + 0.75 * R, fy - 0.45 * R; self.part(chain(bez((x, y - 0.14 * R), (x + 0.1 * R, y + 0.02 * R), (x, y + 0.08 * R)), bez((x, y + 0.08 * R), (x - 0.1 * R, y + 0.02 * R), (x, y - 0.14 * R))), '#a8e4ff', flat=True, ow=max(2, int(R * 0.02)))
    def hairdo(self, hx, hy, f):
        R = self.R; h = self.hair; c = self.hair_col
        if h in ('side', 'slick', 'bob', 'bun', 'curly', 'buzz'):
            low = dict(side=-0.12, slick=-0.18, bob=0.45, bun=-0.2, curly=-0.05, buzz=-0.45)[h]
            crown = ell(hx, hy - 0.02 * R, 1.04 * R, 1.03 * R, 50, math.pi * (1.0 - (0.06 if low > 0 else 0.0)), math.pi * (2.0 + (0.06 if low > 0 else 0.0)))
            part = 0.25 if h != 'bob' else 0.0
            fringe = chain(bez((hx + 1.04 * R, hy + low * R), (hx + 0.7 * R, hy - 0.62 * R), (hx + part * R, hy - 0.56 * R)), bez((hx + part * R, hy - 0.56 * R), (hx - 0.55 * R, hy - 0.62 * R), (hx - 1.04 * R, hy + low * R)))
            if h == 'bob': crown = [(hx - 1.1 * R, hy + 0.5 * R)] + crown + [(hx + 1.1 * R, hy + 0.5 * R)]
            if h in ('slick', 'side'):   # the reference's hair: full volume on top, down the sides, a clumped swept fringe
                q = lambda x, y: (hx + x * R, hy + y * R)
                crown = chain(bez(q(-1.07, 0.3), q(-1.22, -1.32), q(-0.05, -1.32 if h == 'slick' else -1.2)), bez(q(-0.05, -1.32 if h == 'slick' else -1.2), q(1.14, -1.28), q(1.08, 0.28)))
                fringe = chain(bez(q(1.08, 0.28), q(0.98, -0.05), q(0.8, -0.18)), bez(q(0.8, -0.18), q(0.62, -0.12), q(0.5, -0.2)), bez(q(0.5, -0.2), q(0.25, -0.5), q(-0.05, -0.38)),
                               bez(q(-0.05, -0.38), q(-0.2, -0.3), q(-0.4, -0.34)), bez(q(-0.4, -0.34), q(-0.78, -0.4), q(-0.88, -0.05)), bez(q(-0.88, -0.05), q(-0.95, 0.2), q(-1.07, 0.3)))
            self.part(crown + fringe, c, shadow=(0.08, 0.1))
            hi = light(C(c), 0.28); lo = dark(C(c), 0.7)
            for k, (a0, y0, ln) in enumerate(((-0.75, -0.75, 0.5), (-0.3, -0.95, 0.6), (0.2, -0.95, 0.55), (0.62, -0.7, 0.35))):
                c0 = bez((hx + a0 * R, hy + y0 * R), (hx + (a0 + ln * 0.5) * R, hy + (y0 - 0.2) * R), (hx + (a0 + ln) * R, hy + (y0 + 0.05) * R), 12)
                th = 0.05 if k != 3 else 0.035
                left = [(x, y - th * R * math.sin(math.pi * i / 12)) for i, (x, y) in enumerate(c0)]; right = [(x, y + th * R * math.sin(math.pi * i / 12)) for i, (x, y) in enumerate(c0)]
                self.part(left + right[::-1], hi, flat=True, outline=False)
            for a0 in (-0.5, 0.0, 0.48): self.stroke(bez((hx + a0 * R, hy - 0.5 * R), (hx + (a0 + 0.12) * R, hy - 0.72 * R), (hx + (a0 + 0.3) * R, hy - 0.78 * R), 8), lo, 0.022)
            if h == 'curly':
                for k in range(9): a = math.pi * (1.05 + k * 0.1); self.part(ell(hx + 1.02 * R * math.cos(a), hy + 1.0 * R * math.sin(a), 0.2 * R, 0.18 * R, 20), c, shadow=(0.03, 0.03))
    def hats(self, hx, hy):
        R = self.R; t = self.hat
        if t == 'hardhat':
            self.part(chain(ell(hx, hy - 0.3 * R, 1.06 * R, 0.86 * R, 40, math.pi, 2 * math.pi), [(hx + 1.06 * R, hy - 0.28 * R), (hx - 1.06 * R, hy - 0.28 * R)]), self.hat_col, shadow=(0.08, 0.06))
            self.part([(hx - 1.3 * R, hy - 0.34 * R), (hx + 1.3 * R, hy - 0.34 * R), (hx + 1.24 * R, hy - 0.2 * R), (hx - 1.24 * R, hy - 0.2 * R)], dark(C(self.hat_col), 0.9), shadow=(0.02, 0.02))
            self.part([(hx - 0.1 * R, hy - 1.14 * R), (hx + 0.1 * R, hy - 1.14 * R), (hx + 0.12 * R, hy - 0.36 * R), (hx - 0.12 * R, hy - 0.36 * R)], light(C(self.hat_col), 0.12), shadow=(0.01, 0.01), hi=False)
        if t == 'sunhat':
            self.part(ell(hx, hy - 0.42 * R, 1.55 * R, 0.28 * R, 50), self.hat_col, shadow=(0.05, 0.05))
            self.part(chain(bez((hx - 0.8 * R, hy - 0.45 * R), (hx - 0.85 * R, hy - 1.25 * R), (hx, hy - 1.2 * R)), bez((hx, hy - 1.2 * R), (hx + 0.85 * R, hy - 1.25 * R), (hx + 0.8 * R, hy - 0.45 * R))), self.hat_col, shadow=(0.06, 0.06))
            self.part([(hx - 0.82 * R, hy - 0.66 * R), (hx + 0.82 * R, hy - 0.66 * R), (hx + 0.8 * R, hy - 0.5 * R), (hx - 0.8 * R, hy - 0.5 * R)], '#c8402a', shadow=(0.02, 0.02), hi=False)
        if t == 'helmet':
            self.part(chain(ell(hx, hy - 0.2 * R, 1.08 * R, 0.95 * R, 40, math.pi, 2 * math.pi), [(hx + 1.08 * R, hy - 0.1 * R), (hx - 1.08 * R, hy - 0.1 * R)]), self.hat_col, shadow=(0.08, 0.06))
    def held(self):
        if not self.prop: return
        x, y = self.hand; R = self.R; p = self.prop
        if p == 'clipboard': self.part([(x - 0.3 * R, y - 0.55 * R), (x + 0.3 * R, y - 0.55 * R), (x + 0.3 * R, y + 0.2 * R), (x - 0.3 * R, y + 0.2 * R)], '#b07a46'); self.part([(x - 0.24 * R, y - 0.48 * R), (x + 0.24 * R, y - 0.48 * R), (x + 0.24 * R, y + 0.13 * R), (x - 0.24 * R, y + 0.13 * R)], '#fbf8ee', flat=True); [self.stroke([(x - 0.17 * R, y - 0.36 * R + k * 0.11 * R), (x + 0.17 * R, y - 0.36 * R + k * 0.11 * R)], '#a89a8a', 0.02) for k in range(4)]
        elif p == 'hammer': self.part([(x - 0.05 * R, y - 0.15 * R), (x + 0.05 * R, y - 0.15 * R), (x + 0.05 * R, y + 0.6 * R), (x - 0.05 * R, y + 0.6 * R)], '#a8743a'); self.part([(x - 0.25 * R, y - 0.34 * R), (x + 0.25 * R, y - 0.34 * R), (x + 0.25 * R, y - 0.14 * R), (x - 0.25 * R, y - 0.14 * R)], '#8a909a')
        elif p == 'flashlight': self.part([(x, y - 0.09 * R), (x + 0.5 * R, y - 0.09 * R), (x + 0.5 * R, y + 0.09 * R), (x, y + 0.09 * R)], '#2a2a32')
        elif p == 'magnifier': self.stroke([(x, y), (x + 0.25 * R, y - 0.38 * R)], '#6a4424', 0.09); d = ImageDraw.Draw(self.im); d.ellipse((x + 0.1 * R, y - 0.9 * R, x + 0.66 * R, y - 0.34 * R), fill=(210, 236, 255, 140), outline=OUTL, width=max(3, int(R * 0.06)))
        elif p == 'mug': self.part([(x - 0.2 * R, y - 0.3 * R), (x + 0.2 * R, y - 0.3 * R), (x + 0.18 * R, y + 0.16 * R), (x - 0.18 * R, y + 0.16 * R)], '#f4f2ee'); ImageDraw.Draw(self.im).arc((x + 0.1 * R, y - 0.22 * R, x + 0.36 * R, y + 0.04 * R), -90, 90, fill=OUTL, width=max(3, int(R * 0.05)))
        elif p == 'chip': self.part([(x - 0.35 * R, y - 0.3 * R), (x + 0.35 * R, y - 0.3 * R), (x + 0.35 * R, y + 0.2 * R), (x - 0.35 * R, y + 0.2 * R)], '#1f6a4a'); [self.part([(x - 0.28 * R + i * 0.15 * R, y - 0.24 * R + j * 0.14 * R), (x - 0.17 * R + i * 0.15 * R, y - 0.24 * R + j * 0.14 * R), (x - 0.17 * R + i * 0.15 * R, y - 0.14 * R + j * 0.14 * R), (x - 0.28 * R + i * 0.15 * R, y - 0.14 * R + j * 0.14 * R)], '#5affb0', flat=True, ow=max(1, int(R * 0.012))) for i in range(4) for j in range(3)]
    def render(self, expr='neutral', arms=('down', 'down'), facing=0.0, out_h=900, flip=False):
        self.R = 160 * self.S; W, H = int(self.R * 6.4), int(self.R * 6.6); self.ox, self.oy = W / 2, self.R * 1.4
        self.im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        back = [i for i, a in enumerate(arms) if a in ('down', 'hip')]
        self.f = facing; self.legs(); self.torso(); self.head(expr, facing)
        for i, a in enumerate(arms): self.arm(-1 if i == 0 else 1, a)
        self.held()
        bb = self.im.getchannel('A').getbbox(); im = self.im.crop(bb)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        return im.resize((int(im.width * out_h / im.height), out_h), Image.LANCZOS)

CAST = {
  'host': Toon(body='#2a2a36', shirt='#f2efe6', tie='#18a8b8', hair='slick', hair_col='#4a2c1a', stache='bushy', outfit='double'),
  'priya': Toon(body='#1f7a7a', tie='#e8a030', hair='bun', hair_col='#1e1612', glasses='round', glass_col='#1f5a62', outfit='suit', prop='clipboard', width=0.92),
  'dale': Toon(body='#3a5fa0', shirt_sleeve='#3a5fa0', hair='buzz', hair_col='#1e1612', hat='hardhat', hat_col='#f2c23a', beard='full', outfit='vest', prop='hammer', width=1.12, trousers='#3a4458', shoes='#4a2e1c'),
  'lin': Toon(body='#2c5fd6', hair='bob', hair_col='#2a1a12', ears='muffs', outfit='polo', prop='flashlight', width=0.9, trousers='#2a2a34'),
  'kenji': Toon(body='#b8a070', hair='side', hair_col='#1e1612', hat='sunhat', hat_col='#6a8a50', stache='thin', glasses='round', glass_col='#5a3a22', outfit='field', prop='magnifier', trousers='#6a5a3a', shoes='#4a2e1c'),
  'rosa': Toon(body='#7a3fd0', shirt='#e8508a', hair='bun', hair_col='#d4d6de', outfit='cardigan', prop='mug', width=1.05, trousers='#4a3a5a'),
}
