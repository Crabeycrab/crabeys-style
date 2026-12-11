# Characters in the user's reference look (2026-12-11, "change our characters design like them"):
# a big round white head (about 45 % of the height) with soft painted shading, tiny black oval eyes with a glint,
# thick expressive brows, a chubby pear body in real clothes, thick sleeve arms ending in big white cartoon gloves,
# short stubby legs, painterly brush texture, thick wobbly ink. The cut-out edge (white rim, colour fringe, shadow)
# is added where the character is placed (preview2d.sticker).
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
INK = (26, 20, 22, 255)
CW, CH = 1200, 1600; CX = 600; GROUND = 1540
def C(h, a=255): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)
def shade(c, k): return tuple(max(0, min(255, int(v * k))) for v in c[:3]) + (c[3] if len(c) > 3 else 255,)

def wob(pts, amp, r, closed=True, step=14):
    out = []; P = pts + ([pts[0]] if closed else [])
    for (x0, y0), (x1, y1) in zip(P[:-1], P[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / step))
        for i in range(n): t = i / n; out.append((x0 + (x1 - x0) * t + r.uniform(-amp, amp), y0 + (y1 - y0) * t + r.uniform(-amp, amp)))
    if not closed: out.append(P[-1])
    return out
def bez(p0, p1, p2, n=24): return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in (i / n for i in range(n + 1))]
def ell(cx, cy, rx, ry, n=60, a0=0.0, a1=2 * math.pi): return [(cx + rx * math.cos(a0 + (a1 - a0) * i / n), cy + ry * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + (0 if a1 - a0 >= 6.28 else 1))]

class Toon:
    def __init__(self, **k):
        self.__dict__.update(dict(body='#22305a', shirt='#f4f2ea', tie=None, hair=None, hair_col='#3a2416', hat=None, hat_col='#f2c23a', glasses=None, glass_col='#1a1a1e',
                                  stache=None, beard=None, ears=None, outfit='suit', trousers='#2a2a34', shoes='#1a1416', prop=None, scale=1.0, width=1.0, seed=1, accent='#e8a030'), **k)
    # ---------- painting helpers ----------
    def _poly(self, im, pts, fill, ow=10, amp=2.2, tex=True):
        d = ImageDraw.Draw(im); p = wob(pts, amp, self.r)
        lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(lay).polygon(p, fill=C(fill) if isinstance(fill, str) else fill)
        if tex: self._brush(lay, C(fill) if isinstance(fill, str) else fill)
        im.alpha_composite(lay)
        if ow: d.line(p + [p[0]], fill=INK, width=ow, joint='curve')
        return p
    def _line(self, im, pts, col=INK, w=10, amp=1.5):
        ImageDraw.Draw(im).line(wob(pts, amp, self.r, closed=False), fill=C(col) if isinstance(col, str) else col, width=w, joint='curve')
    def _brush(self, lay, base):
        """painterly texture inside a shape: soft light from upper left, shade lower right, dry brush streaks"""
        a = np.array(lay).astype(np.float32); m = a[..., 3] > 0
        if not m.any(): return
        ys, xs = np.nonzero(m); x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
        yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]; u = (xx - x0) / max(1, x1 - x0); v = (yy - y0) / max(1, y1 - y0)
        k = 1.12 - 0.34 * np.clip(0.55 * u + 0.75 * v - 0.25, 0, 1)
        st = Image.new('L', lay.size, 128); d = ImageDraw.Draw(st)
        for _ in range(int((x1 - x0) * (y1 - y0) / 900)):
            x, y = self.r.uniform(x0, x1), self.r.uniform(y0, y1); l = self.r.uniform(14, 40); ang = self.r.uniform(-0.6, 0.6) + 1.1
            d.line((x, y, x + math.cos(ang) * l, y + math.sin(ang) * l), fill=self.r.choice([104, 150, 116, 140]), width=self.r.choice([3, 4, 6]))
        st = np.array(st.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 128.0
        k = k * (0.82 + 0.18 * st)
        a[..., :3] = np.where(m[..., None], np.clip(a[..., :3] * k[..., None], 0, 255), a[..., :3]); lay.paste(Image.fromarray(a.astype(np.uint8)))
    # ---------- parts ----------
    def legs(self, im):
        for s in (-1, 1):
            x = CX + s * 70 * self.width
            self._poly(im, [(x - 34, 1300), (x + 34, 1300), (x + 30, GROUND - 24), (x - 30, GROUND - 24)], self.trousers, 10)
            self._poly(im, ell(x + s * 18, GROUND - 22, 62, 30), self.shoes, 10, tex=False)
            self._line(im, [(x + s * 18 - 36, GROUND - 38), (x + s * 18 + 10, GROUND - 44)], (255, 255, 255, 110), 6, 0.5)
    def torso(self, im):
        w = self.width; L, R = CX - 230 * w, CX + 230 * w
        pts = bez((CX - 150 * w, 820), (CX - 205 * w, 900), (L - 40 * w, 1200)) + bez((L - 40 * w, 1200), (L - 20 * w, 1385), (CX, 1390))[1:] + \
              bez((CX, 1390), (R + 20 * w, 1385), (R + 40 * w, 1200))[1:] + bez((R + 40 * w, 1200), (CX + 205 * w, 900), (CX + 150 * w, 820))[1:]
        o = self.outfit
        if o in ('suit', 'blazer', 'cardigan'):
            self._poly(im, pts, self.body, 12)
            v = [(CX - 92 * w, 830), (CX + 92 * w, 830), (CX + 18, 1080), (CX - 18, 1080)]; self._poly(im, v, self.shirt, 8)
            if self.tie: self._poly(im, [(CX - 22, 850), (CX + 22, 850), (CX + 34, 1040), (CX, 1090), (CX - 34, 1040)], self.tie, 7)
            if o == 'cardigan':
                for k in range(8): ImageDraw.Draw(im).ellipse((CX - 60 + (k % 3) * 50 - 9, 880 + (k // 3) * 60 - 9, CX - 60 + (k % 3) * 50 + 9, 880 + (k // 3) * 60 + 9), fill=C('#fbe8f0'))
            for s in (-1, 1):
                self._poly(im, [(CX + s * 92 * w, 830), (CX + s * 150 * w, 840), (CX + s * 95 * w, 960), (CX + s * 30, 1090)], shade(C(self.body), 0.82), 8)
                if o != 'cardigan': self._line(im, [(CX + s * 140 * w, 1110), (CX + s * 210 * w, 1110)], shade(C(self.body), 0.55), 7)
            for y in (1160, 1250): ImageDraw.Draw(im).ellipse((CX + 26 - 11, y - 11, CX + 26 + 11, y + 11), fill=shade(C(self.body), 0.55), outline=INK, width=4)
        elif o == 'vest':
            self._poly(im, pts, self.body, 12)
            for s in (-1, 1): self._poly(im, [(CX + s * 40, 830), (CX + s * 150 * w, 830), (CX + s * 250 * w, 1220), (CX + s * 250 * w, 1340), (CX + s * 60, 1380), (CX + s * 40, 1100)], '#ff7a1a', 10)
            for y in (1080, 1200):
                for s in (-1, 1): self._poly(im, [(CX + s * 44, y), (CX + s * 238 * w, y), (CX + s * 245 * w, y + 34), (CX + s * 46, y + 34)], '#e8eef2', 6, tex=False)
            self._poly(im, [(CX - 250 * w, 1300), (CX + 250 * w, 1300), (CX + 255 * w, 1345), (CX - 255 * w, 1345)], '#6a4424', 8)
        elif o == 'polo':
            self._poly(im, pts, self.body, 12)
            for s in (-1, 1): self._poly(im, [(CX, 840), (CX + s * 110, 815), (CX + s * 120, 880), (CX + s * 18, 900)], shade(C(self.body), 1.15), 8)
            self._line(im, [(CX - 70, 860), (CX, 1060), (CX + 70, 860)], '#2a2a30', 6); self._poly(im, [(CX - 40, 1060), (CX + 40, 1060), (CX + 40, 1150), (CX - 40, 1150)], '#f4f4f0', 7, tex=False)
            self._poly(im, [(CX - 26, 1076), (CX + 4, 1076), (CX + 4, 1110), (CX - 26, 1110)], '#8ab8e8', 4, tex=False)
        elif o == 'field':
            self._poly(im, pts, self.body, 12)
            for s in (-1, 1): self._poly(im, [(CX, 840), (CX + s * 110, 815), (CX + s * 120, 880), (CX + s * 18, 900)], shade(C(self.body), 1.1), 8); self._poly(im, [(CX + s * 60, 980), (CX + s * 160, 980), (CX + s * 160, 1080), (CX + s * 60, 1080)], shade(C(self.body), 0.9), 7)
            self._poly(im, [(CX - 170 * w, 840), (CX - 120 * w, 830), (CX + 250 * w, 1250), (CX + 220 * w, 1290)], '#7a4a24', 8)
        return pts
    def head(self, im, expr, facing):
        hx, hy, rx, ry = CX, 540, 300, 285; f = facing; r = self.r
        if self.hair == 'bun': self._poly(im, ell(hx - f * 40, hy - ry - 40, 90, 80), self.hair_col, 10)
        if self.ears == 'muffs': self._line(im, ell(hx, hy - 20, rx + 40, ry + 30, 40, math.pi * 1.05, math.pi * 1.95), '#2a2a32', 30, 0.5)
        lay = Image.new('RGBA', im.size, (0, 0, 0, 0)); p = wob(ell(hx, hy, rx, ry, 80), 2.0, r); ImageDraw.Draw(lay).polygon(p, fill=C('#f6f4ef'))
        a = np.array(lay).astype(np.float32); m = a[..., 3] > 0; yy, xx = np.mgrid[0:CH, 0:CW]; u = (xx - hx) / rx; v = (yy - hy) / ry
        lx, ly = -0.5, -0.65; dot = -(u * lx + v * ly); k = 1.0 - 0.26 * np.clip((dot + 0.15) / 1.0, 0, 1) - 0.1 * np.clip(np.hypot(u, v) - 0.75, 0, 1) / 0.25
        tint = np.stack([k * 1.0, k * 0.99, k * 1.04], -1); a[..., :3] = np.where(m[..., None], np.clip(a[..., :3] * tint, 0, 255), a[..., :3])
        lay = Image.fromarray(a.astype(np.uint8)); d = ImageDraw.Draw(lay)
        d.ellipse((hx - rx * 0.62, hy - ry * 0.72, hx - rx * 0.18, hy - ry * 0.4), fill=(255, 255, 255, 150))
        im.alpha_composite(lay); ImageDraw.Draw(im).line(p + [p[0]], fill=INK, width=12, joint='curve')
        if self.ears == 'muffs':
            for s in (-1, 1): self._poly(im, ell(hx + s * (rx + 6), hy + 10, 56, 84), '#2a2a32', 10)
        fx = hx + f * rx * 0.32
        self.face(im, fx, hy + 40, expr, f)
        if self.beard == 'full': self._poly(im, bez((fx - 200, hy + 60), (fx - 210, hy + 330), (fx, hy + 330)) + bez((fx, hy + 330), (fx + 210, hy + 330), (fx + 200, hy + 60))[1:] + [(fx + 150, hy + 140), (fx - 150, hy + 140)], self.hair_col, 10)
        if self.stache == 'handlebar':
            for s in (-1, 1): self._poly(im, bez((fx, hy + 118), (fx + s * 110, hy + 80), (fx + s * 170, hy + 130)) + bez((fx + s * 170, hy + 130), (fx + s * 200, hy + 90), (fx + s * 186, hy + 70))[1:] + bez((fx + s * 186, hy + 70), (fx + s * 230, hy + 150), (fx + s * 120, hy + 168))[1:] + [(fx, hy + 160)], self.hair_col, 9)
        elif self.stache == 'thin':
            for s in (-1, 1): self._poly(im, [(fx, hy + 118), (fx + s * 90, hy + 124), (fx + s * 110, hy + 146), (fx, hy + 138)], self.hair_col, 6, tex=False)
        if self.glasses:
            for s in (-1, 1): ImageDraw.Draw(im).ellipse((fx + s * 95 - 68, hy + 10 - 62, fx + s * 95 + 68, hy + 10 + 62), outline=C(self.glass_col), width=14)
            self._line(im, [(fx - 28, hy + 4), (fx, hy - 6), (fx + 28, hy + 4)], self.glass_col, 12, 0.5)
        h = self.hair
        if h == 'slick': self._poly(im, bez((hx - rx * 0.96, hy - 40), (hx - rx * 0.9, hy - ry * 1.2), (hx + rx * 0.2, hy - ry * 1.12)) + bez((hx + rx * 0.2, hy - ry * 1.12), (hx + rx * 1.1, hy - ry * 1.0), (hx + rx * 0.98, hy - 30))[1:] + bez((hx + rx * 0.98, hy - 30), (hx + rx * 0.6, hy - ry * 0.75), (hx - rx * 0.1, hy - ry * 0.7))[1:] + bez((hx - rx * 0.1, hy - ry * 0.7), (hx - rx * 0.75, hy - ry * 0.55), (hx - rx * 0.96, hy - 40))[1:], self.hair_col, 11); self.strands(im, hx, hy, rx, ry, 1.0)
        if h in ('bun', 'bob', 'buzz', 'side'):
            low = {'bob': 0.25, 'bun': -0.25, 'buzz': -0.45, 'side': -0.2}[h]
            pts = ell(hx, hy, rx * 1.03, ry * 1.04, 50, math.pi * (1 - (0.06 if h == 'bob' else 0)), math.pi * (2 + (0.06 if h == 'bob' else 0)))
            fr = bez((hx + rx * 1.0, hy + ry * low), (hx + rx * 0.2, hy - ry * 0.45), (hx - rx * 0.4, hy - ry * 0.5)) + bez((hx - rx * 0.4, hy - ry * 0.5), (hx - rx * 0.8, hy - ry * 0.3), (hx - rx * 1.0, hy + ry * low))[1:]
            if h == 'bob': pts = [(hx - rx * 1.06, hy + ry * 0.35)] + pts + [(hx + rx * 1.06, hy + ry * 0.35)]
            self._poly(im, pts + fr, self.hair_col, 11); self.strands(im, hx, hy, rx, ry, 0.8)
        if self.hat == 'hardhat':
            self._poly(im, ell(hx, hy - ry * 0.42, rx * 1.02, ry * 0.75, 40, math.pi, 2 * math.pi) + [(hx + rx * 1.02, hy - ry * 0.4), (hx - rx * 1.02, hy - ry * 0.4)], self.hat_col, 11)
            self._poly(im, [(hx - rx * 1.25, hy - ry * 0.42), (hx + rx * 1.25, hy - ry * 0.42), (hx + rx * 1.2, hy - ry * 0.3), (hx - rx * 1.2, hy - ry * 0.3)], shade(C(self.hat_col), 0.85), 10)
            self._poly(im, [(hx - 22, hy - ry * 1.15), (hx + 22, hy - ry * 1.15), (hx + 26, hy - ry * 0.45), (hx - 26, hy - ry * 0.45)], shade(C(self.hat_col), 1.1), 6)
        if self.hat == 'sunhat':
            self._poly(im, ell(hx, hy - ry * 0.55, rx * 1.55, ry * 0.26), self.hat_col, 11)
            self._poly(im, [(hx - rx * 0.78, hy - ry * 0.55), (hx - rx * 0.68, hy - ry * 1.12), (hx + rx * 0.68, hy - ry * 1.12), (hx + rx * 0.78, hy - ry * 0.55)], self.hat_col, 11)
            self._poly(im, [(hx - rx * 0.76, hy - ry * 0.7), (hx + rx * 0.76, hy - ry * 0.7), (hx + rx * 0.78, hy - ry * 0.56), (hx - rx * 0.78, hy - ry * 0.56)], '#c8402a', 7, tex=False)
    def strands(self, im, hx, hy, rx, ry, k):
        c = C(self.hair_col); hi, lo = shade(c, 1.45 if sum(c[:3]) < 300 else 1.1), shade(c, 0.6)
        for j in range(9):
            t0 = -0.85 + j * 0.2; y0 = hy - ry * (0.98 - 0.25 * abs(t0)) * k
            pts = bez((hx + rx * t0, y0), (hx + rx * (t0 + 0.18), y0 - ry * 0.08), (hx + rx * (t0 + 0.34), y0 + ry * 0.12 * k), 8)
            self._line(im, pts, hi if j % 2 else lo, 7, 1.0)
    def face(self, im, fx, fy, e, f):
        d = ImageDraw.Draw(im); B = dict(neutral=(0, 0), happy=(-6, 0), delighted=(-18, 0), surprised=(-30, 0), sad=(-16, 20), angry=(18, -24), smug=(-14, 12), grit=(10, -16),
                                         tired=(4, 6), scared=(-26, 18), suspicious=(14, -10), determined=(12, -18)).get(e, (0, 0))
        lift, tilt = B
        for s in (-1, 1):
            ex, ey = fx + s * 95, fy - 20; h = 38 if e not in ('surprised', 'scared') else 46; w = 25 if e not in ('surprised', 'scared') else 30
            if e in ('happy', 'delighted'): self._line(im, bez((ex - 26, ey + 6), (ex, ey - 26), (ex + 26, ey + 6), 10), INK, 13, 0.3)
            elif e == 'tired':
                d.ellipse((ex - w, ey - h * 0.4, ex + w, ey + h), fill=INK); self._line(im, [(ex - 34, ey - 2), (ex + 34, ey - 2)], INK, 12, 0.3)
            else: d.ellipse((ex - w, ey - h, ex + w, ey + h), fill=INK); d.ellipse((ex - w * 0.45, ey - h * 0.62, ex + w * 0.05, ey - h * 0.15), fill=(255, 255, 255, 255))
            BR = dict(neutral=(0, 0), happy=(-8, -4), delighted=(-18, -10), surprised=(-32, -26), sad=(-24, 12), angry=(24, -14), smug=(0, 0), grit=(16, -8),
                      tired=(8, 12), scared=(-28, 4), suspicious=(14, -6), determined=(18, -10)).get(e, (0, 0))
            if e == 'smug': BR = (-26, -30) if s < 0 else (6, 0)
            if e == 'suspicious' and s < 0: BR = (-10, -16)
            base = ey - 84; i0, o0 = (ex - s * 50, base + BR[0]), (ex + s * 46, base + BR[1])
            ang = math.atan2(o0[1] - i0[1], o0[0] - i0[0]); nx, ny = -math.sin(ang), math.cos(ang)
            self._poly(im, [(i0[0] + nx * 13, i0[1] + ny * 13), (o0[0] + nx * 8, o0[1] + ny * 8), (o0[0] - nx * 8, o0[1] - ny * 8), (i0[0] - nx * 13, i0[1] - ny * 13)], self.hair_col if self.hair_col not in ('#d9dbe2',) else '#8a8c92', 6, amp=1.0, tex=False)
        my = fy + 150
        if e in ('neutral', 'determined', 'suspicious'): self._line(im, bez((fx - 46, my), (fx, my + (8 if e == 'neutral' else -4)), (fx + 46, my - (10 if e == 'suspicious' else 0)), 10), INK, 11, 0.3)
        elif e in ('happy', 'smug'): self._line(im, bez((fx - 60 + (30 if e == 'smug' else 0), my - 12), (fx, my + 34), (fx + 64, my - 20), 12), INK, 12, 0.3)
        elif e in ('delighted',): self._poly(im, bez((fx - 80, my - 18), (fx, my - 8), (fx + 80, my - 18), 12) + bez((fx + 80, my - 18), (fx, my + 110), (fx - 80, my - 18), 12)[1:], '#7a1a24', 10, amp=0.8, tex=False); self._poly(im, ell(fx + 10, my + 42, 34, 18), '#e8607a', 0, tex=False)
        elif e in ('surprised', 'scared'): self._poly(im, ell(fx, my + 14, 36, 48), '#7a1a24', 10, amp=0.8, tex=False)
        elif e in ('sad', 'tired'): self._line(im, bez((fx - 50, my + 18), (fx, my - 20), (fx + 50, my + 18), 10), INK, 11, 0.3)
        elif e in ('angry', 'grit'): self._poly(im, [(fx - 70, my - 14), (fx + 70, my - 14), (fx + 62, my + 34), (fx - 62, my + 34)], '#f8f6f0', 9, amp=0.8, tex=False); [self._line(im, [(fx + k * 30, my - 12), (fx + k * 30, my + 32)], INK, 5, 0.2) for k in (-1, 0, 1)]
        if e == 'scared' or e == 'grit': self._poly(im, [(fx + 230, fy - 120), (fx + 250, fy - 60), (fx + 230, fy - 40), (fx + 210, fy - 60)], '#8ad8ff', 6, tex=False)
    def arm(self, im, side, pose, front=True):
        w = self.width; sx, sy = CX + side * 175 * w, 880
        P = dict(down=(300, 1240, 0.2), hip=(255, 1150, 1.2), point=(560, 860, 0.0), up=(380, 470, 0.6), wave=(420, 560, 0.8), shrug=(420, 900, 1.0),
                 hold=(130, 1080, -0.6), present=(470, 1000, 0.3), fists=(270, 1020, 0.5))[pose]
        hx, hy = CX + side * P[0] * w, P[1]; mx, my = (sx + hx) / 2 + side * 70 * P[2], (sy + hy) / 2 + 30
        pts = bez((sx, sy), (mx, my), (hx, hy), 16)
        ImageDraw.Draw(im).line(wob(pts, 1.2, self.r, closed=False), fill=INK, width=104, joint='curve')
        for p in (pts[0], pts[-1]): ImageDraw.Draw(im).ellipse((p[0] - 52, p[1] - 52, p[0] + 52, p[1] + 52), fill=INK)
        col = C(self.body) if self.outfit != 'vest' else C(self.body)
        ImageDraw.Draw(im).line(pts, fill=col, width=82, joint='curve'); ImageDraw.Draw(im).ellipse((sx - 41, sy - 41, sx + 41, sy + 41), fill=col)
        ImageDraw.Draw(im).line([(p[0] + side * 18, p[1] + 10) for p in pts[2:-3]], fill=shade(col, 0.78), width=24)
        ang = math.atan2(hy - my, hx - mx)
        self.glove(im, hx, hy, ang, side, pose)
        return (hx, hy)
    def glove(self, im, x, y, ang, side, pose):
        ca, sa = math.cos(ang), math.sin(ang)
        cuff = [(x - ca * 30 - sa * 44, y - sa * 30 + ca * 44), (x - ca * 30 + sa * 44, y - sa * 30 - ca * 44), (x - ca * 6 + sa * 48, y - sa * 6 - ca * 48), (x - ca * 6 - sa * 48, y - sa * 6 + ca * 48)]
        self._poly(im, cuff, '#f4f2ee', 9, amp=0.8, tex=False)
        cx, cy = x + ca * 44, y + sa * 44
        if pose == 'point':
            self._poly(im, ell(cx, cy, 52, 46), '#fbfaf6', 10, amp=0.8, tex=False)
            fxx, fyy = cx + ca * 70, cy + sa * 70; self._poly(im, [(cx + ca * 20 - sa * 18, cy + sa * 20 + ca * 18), (fxx - sa * 18, fyy + ca * 18), (fxx + ca * 18, fyy + sa * 18), (fxx + sa * 18, fyy - ca * 18), (cx + ca * 20 + sa * 18, cy + sa * 20 - ca * 18)], '#fbfaf6', 10, amp=0.6, tex=False)
        else:
            self._poly(im, ell(cx, cy, 58, 54), '#fbfaf6', 10, amp=0.8, tex=False)
            for k in (-1, 0, 1): self._line(im, [(cx + ca * 18 + sa * k * 20, cy + sa * 18 - ca * k * 20), (cx + ca * 52 + sa * k * 20, cy + sa * 52 - ca * k * 20)], INK, 6, 0.4)
            tx, ty = cx - sa * 52 * side, cy + ca * 52 * side; self._poly(im, ell(tx, ty, 24, 22), '#fbfaf6', 9, amp=0.5, tex=False)
        self.hand = (cx, cy)
    def held(self, im, x, y):
        p = self.prop
        if p == 'clipboard': self._poly(im, [(x - 70, y - 120), (x + 70, y - 120), (x + 70, y + 60), (x - 70, y + 60)], '#b07a46', 9); self._poly(im, [(x - 54, y - 100), (x + 54, y - 100), (x + 54, y + 44), (x - 54, y + 44)], '#fbf8ee', 6, tex=False); [self._line(im, [(x - 40, y - 70 + k * 26), (x + 40, y - 70 + k * 26)], '#9a8a7a', 5, 0.4) for k in range(4)]
        elif p == 'hammer': self._poly(im, [(x - 12, y - 40), (x + 12, y - 40), (x + 12, y + 150), (x - 12, y + 150)], '#a8743a', 8); self._poly(im, [(x - 60, y - 80), (x + 60, y - 80), (x + 60, y - 36), (x - 60, y - 36)], '#8a909a', 9)
        elif p == 'flashlight': self._poly(im, [(x, y - 22), (x + 130, y - 22), (x + 130, y + 22), (x, y + 22)], '#2a2a32', 8); glow = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(glow).polygon([(x + 130, y - 22), (x + 400, y - 120), (x + 400, y + 120), (x + 130, y + 22)], fill=(255, 250, 200, 110)); im.alpha_composite(glow)
        elif p == 'magnifier': self._line(im, [(x, y), (x + 60, y - 90)], '#6a4424', 22, 0.5); ImageDraw.Draw(im).ellipse((x + 20, y - 210, x + 160, y - 70), fill=(200, 230, 255, 120), outline=INK, width=14)
        elif p == 'mug': self._poly(im, [(x - 50, y - 70), (x + 50, y - 70), (x + 46, y + 40), (x - 46, y + 40)], '#e8442c', 9); ImageDraw.Draw(im).arc((x + 30, y - 50, x + 90, y + 10), -90, 90, fill=INK, width=12); [self._line(im, [(x - 20 + k * 22, y - 90), (x - 30 + k * 22, y - 130), (x - 18 + k * 22, y - 170)], (255, 255, 255, 160), 6, 1) for k in range(3)]
    def render(self, expr='neutral', arms=('down', 'down'), facing=0.0, out_h=1000, flip=False):
        self.r = random.Random(self.seed); im = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
        self.legs(im); self.torso(im)
        far, near = (-1, 1)
        self.head(im, expr, facing)
        hf = self.arm(im, far, arms[0]); hn = self.arm(im, near, arms[1])
        if self.prop: hx, hy = self.hand; self.held(im, hx + 10, hy - 10)
        bb = im.getchannel('A').getbbox(); im = im.crop(bb)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        h = int(out_h * self.scale); return im.resize((int(im.width * h / im.height), h), Image.LANCZOS)

CAST = {
  'host': Toon(body='#22305a', tie='#18b8c8', hair='slick', hair_col='#4a2a18', stache='handlebar', glasses='round', outfit='suit', seed=11),
  'priya': Toon(body='#1f8a8a', tie='#e8a030', hair='bun', hair_col='#1a1210', glasses='round', glass_col='#1f6a72', outfit='blazer', prop='clipboard', width=0.9, seed=12),
  'dale': Toon(body='#3a5fa0', hair='buzz', hair_col='#1a1210', hat='hardhat', hat_col='#f2c23a', beard='full', outfit='vest', prop='hammer', width=1.15, scale=1.05, seed=13, trousers='#3a4a6a', shoes='#4a2e1c'),
  'lin': Toon(body='#2c5fd6', hair='bob', hair_col='#2a1a12', ears='muffs', outfit='polo', prop='flashlight', width=0.9, scale=0.96, seed=14),
  'kenji': Toon(body='#c8b080', hair='side', hair_col='#1a1210', hat='sunhat', hat_col='#6a8a50', stache='thin', glasses='round', glass_col='#5a3a22', outfit='field', prop='magnifier', seed=15, trousers='#6a5a3a', shoes='#4a2e1c'),
  'rosa': Toon(body='#7a3fd0', shirt='#e8508a', hair='bun', hair_col='#d9dbe2', outfit='cardigan', prop='mug', width=1.05, scale=0.94, seed=16, trousers='#4a3a5a'),
}
