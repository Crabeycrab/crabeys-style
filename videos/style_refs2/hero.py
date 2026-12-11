# The hero in the look of the user's second reference clip (studied frame by frame, 2026-12-11):
# a big round lavender-white head (about 30 % of the height) with a soft lilac cel shadow on one side and a very thick
# black outline, one signature hair tuft on top, a tiny face (half-lidded eyes, thick short brows, a small mouth line),
# anime symbols for feelings (anger vein, pink blush ovals, sweat drops); a slim human body in the same lavender-white
# with drawn neck tendons, collarbones and muscle lines, natural white four-finger hands; clothes cel-shaded in two
# tones. Our own design (copy the style, not their character): a flame-shaped tuft, a red-orange tank top with a white
# stripe, grey joggers, white sneakers, red sweatbands.
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
INK = (18, 14, 20, 255)
SKIN, SKIN_SH = (238, 236, 247, 255), (196, 188, 224, 255)
def C(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
def mix(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (255,)
def bez(p0, p1, p2, n=20): return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]) for t in (i / n for i in range(n + 1))]
def ell(cx, cy, rx, ry, n=80, a0=0.0, a1=2 * math.pi): return [(cx + rx * math.cos(a0 + (a1 - a0) * i / n), cy + ry * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
def chain(*cs):
    out = list(cs[0])
    for c in cs[1:]:
        c = list(c); out += c[1:] if (out and c and abs(c[0][0] - out[-1][0]) < 1e-6 and abs(c[0][1] - out[-1][1]) < 1e-6) else c
    return out

class Hero:
    def __init__(self, shirt='#e8562e', shirt_sh='#b23a22', pants='#8a8e9c', pants_sh='#5e6274', band='#d8263a', tuft='#1c1820'):
        self.shirt, self.shirt_sh, self.pants, self.pants_sh, self.band, self.tuftc = C(shirt), C(shirt_sh), C(pants), C(pants_sh), C(band), C(tuft)
    def P(self, x, y): return (self.ox + x * self.R, self.oy + y * self.R)
    def part(self, pts, col, sh=None, off=(0.12, 0.05), ow=None, light=(-1, -0.4)):
        """flat colour, a hard-edged cel shadow on the side away from the light, a thick black outline"""
        R = self.R; ow = ow if ow is not None else max(2, int(R * 0.075))
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; x0, y0 = int(min(xs)) - ow, int(min(ys)) - ow; x1, y1 = int(max(xs)) + ow, int(max(ys)) + ow
        M = Image.new('L', (x1 - x0, y1 - y0), 0); ImageDraw.Draw(M).polygon([(x - x0, y - y0) for x, y in pts], fill=255)
        lay = Image.new('RGBA', M.size, col)
        if sh is not None:
            dx, dy = int(-light[0] * off[0] * R) * -1, int(-light[1] * off[1] * R) * -1
            moved = M.transform(M.size, Image.AFFINE, (1, 0, dx, 0, 1, dy))
            S = np.clip(np.asarray(M, np.float32) - np.asarray(moved, np.float32), 0, 255).astype(np.uint8)
            S = Image.fromarray(S).filter(ImageFilter.GaussianBlur(R * 0.006))
            lay.paste(Image.new('RGBA', M.size, sh), (0, 0), S)
        lay.putalpha(M); self.im.alpha_composite(lay, (x0, y0))
        if ow: ImageDraw.Draw(self.im).line(pts + [pts[0]], fill=INK, width=ow, joint='curve')
    def line(self, pts, w=0.035, col=INK):
        d = ImageDraw.Draw(self.im); W = max(2, int(w * self.R)); d.line(pts, fill=col, width=W, joint='curve')
        for p in (pts[0], pts[-1]): d.ellipse((p[0] - W / 2, p[1] - W / 2, p[0] + W / 2, p[1] + W / 2), fill=col)
    def limb(self, pts, t0, t1, col, sh, ow=None):
        R = self.R; L, Rt = [], []
        for i, (x, y) in enumerate(pts):
            a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]; tx, ty = b[0] - a[0], b[1] - a[1]; n = math.hypot(tx, ty) or 1; nx, ny = -ty / n, tx / n
            t = (t0 + (t1 - t0) * i / (len(pts) - 1)) * R; L.append((x + nx * t, y + ny * t)); Rt.append((x - nx * t, y - ny * t))
        self.part(L + Rt[::-1], col, sh, off=(0.07, 0.03), ow=ow); return L, Rt
    def hand(self, x, y, ang, kind='open'):
        R = self.R; ca, sa = math.cos(ang), math.sin(ang); f = lambda u, v: (x + ca * u * R - sa * v * R, y + sa * u * R + ca * v * R)
        if kind == 'fist':
            self.part([f(-0.05, -0.17), f(0.22, -0.2), f(0.3, -0.05), f(0.28, 0.15), f(0.02, 0.18), f(-0.05, 0.1)], SKIN, SKIN_SH)
            for k in range(3): self.line([f(0.1 + k * 0.0, -0.1 + k * 0.1), f(0.27, -0.12 + k * 0.1)], 0.02)
        else:
            self.part([f(-0.04, -0.14), f(0.2, -0.16), f(0.42, -0.12), f(0.44, -0.04), f(0.24, -0.02), f(0.42, 0.02), f(0.42, 0.1), f(0.22, 0.1), f(0.36, 0.16), f(0.3, 0.22), f(0.08, 0.17), f(-0.04, 0.14)], SKIN, SKIN_SH)
    def body(self, arms, f):
        P = self.P; R = self.R; cx = f * 0.1
        # legs (joggers) and sneakers
        for s in (-1, 1):
            x = s * 0.33 + cx
            self.part([P(x - 0.3, 3.0), P(x + 0.3, 3.0), P(x + 0.26, 5.0), P(x - 0.22, 5.0)], self.pants, self.pants_sh)
            self.line([P(x + 0.05, 3.6), P(x + 0.08, 4.4)], 0.025, mix(self.pants_sh, INK, 0.3))
            self.part([P(x - 0.25, 4.95), P(x + 0.28, 4.95), P(x + 0.28, 5.1), P(x - 0.25, 5.1)], (230, 230, 236, 255), (190, 190, 206, 255))   # cuff
            self.part(chain(bez(P(x - 0.3 + f * 0.15, 5.42), P(x - 0.36 + f * 0.15, 5.12), P(x + 0.02 + f * 0.15, 5.1)), bez(P(x + 0.02 + f * 0.15, 5.1), P(x + 0.5 + f * 0.15, 5.14), P(x + 0.48 + f * 0.15, 5.44))), (246, 246, 250, 255), (198, 198, 214, 255))
            self.line([P(x - 0.3 + f * 0.15, 5.36), P(x + 0.47 + f * 0.15, 5.38)], 0.03, (200, 60, 60, 255))
        # neck with tendons, then the torso (skin shoulders and arms holes), tank top
        self.part([P(cx - 0.2, 0.8), P(cx + 0.2, 0.8), P(cx + 0.3, 1.35), P(cx - 0.3, 1.35)], SKIN, SKIN_SH)
        self.part(chain(bez(P(cx - 0.36, 1.2), P(cx - 0.95, 1.22), P(cx - 0.98, 1.55)), [P(cx - 0.8, 2.2), P(cx - 0.68, 3.05), P(cx + 0.68, 3.05), P(cx + 0.8, 2.2)], bez(P(cx + 0.98, 1.55), P(cx + 0.95, 1.22), P(cx + 0.36, 1.2))), SKIN, SKIN_SH)
        top = chain([P(cx - 0.55, 1.28), P(cx - 0.4, 1.28)], bez(P(cx - 0.4, 1.28), P(cx, 1.72), P(cx + 0.4, 1.28)), [P(cx + 0.55, 1.28)], bez(P(cx + 0.6, 1.5), P(cx + 0.72, 1.9), P(cx + 0.82, 2.0)),
                    [P(cx + 0.74, 3.1), P(cx - 0.74, 3.1)], bez(P(cx - 0.82, 2.0), P(cx - 0.72, 1.9), P(cx - 0.6, 1.5)))
        self.part(top, self.shirt, self.shirt_sh)
        self.part([P(cx - 0.72, 2.45), P(cx + 0.72, 2.45), P(cx + 0.73, 2.6), P(cx - 0.73, 2.6)], (250, 246, 238, 255), (210, 200, 196, 255), ow=int(R * 0.04))   # the white stripe
        for s in (-1, 1):   # collarbones and neck tendons
            self.line(bez(P(cx + s * 0.12, 1.3), P(cx + s * 0.28, 1.24), P(cx + s * 0.45, 1.28), 8), 0.025)
            self.line([P(cx + s * 0.12, 0.85), P(cx + s * 0.16, 1.2)], 0.022)
        for i, a in enumerate(arms): self.arm(-1 if i == 0 else 1, a, cx)
    def arm(self, side, pose, cx):
        P = self.P; sx, sy = cx + side * 0.86, 1.42
        T = dict(down=((side * 1.05, 2.3), (side * 1.12, 3.15), side * 1.55), hip=((side * 1.35, 2.1), (side * 0.82, 2.75), -side * 0.2), punch=((side * 0.6, 1.9), (side * 0.15, 1.55), -side * 0.15 + math.pi / 2 * 0),
                 up=((side * 1.3, 0.9), (side * 1.2, 0.1), -math.pi / 2), point=((side * 1.6, 1.45), (side * 2.35, 1.4), (0 if side > 0 else math.pi)))[pose]
        (ex, ey), (hx, hy), ang = T
        if pose == 'punch': ang = 0 if side > 0 else math.pi
        up = bez((sx, sy), ((sx + ex) / 2 + side * 0.06, (sy + ey) / 2), (ex, ey), 8); lo = bez((ex, ey), ((ex + hx) / 2, (ey + hy) / 2), (hx, hy), 8)
        pts = [P(*q) for q in up + lo[1:]]
        L, Rt = self.limb(pts, 0.19, 0.13, SKIN, SKIN_SH)
        m = len(pts) // 3; self.line(bez(L[m - 1], ((L[m][0] * 2 + Rt[m][0]) / 3, (L[m][1] * 2 + Rt[m][1]) / 3), L[m + 2], 6), 0.02)   # a bicep line
        k = len(pts) - 3; self.part([L[k], L[-1], Rt[-1], Rt[k]], self.band, mix(self.band, INK, 0.35), ow=int(self.R * 0.05))   # sweatband
        a = math.atan2(pts[-1][1] - pts[-3][1], pts[-1][0] - pts[-3][0])
        self.hand(pts[-1][0], pts[-1][1], a if pose != 'down' else a, 'fist' if pose in ('punch',) else 'open')
    def head(self, e, f, blush=False, vein=False, sweat=False):
        R = self.R; hx, hy = self.P(0, 0)
        # the signature tuft: a dark flame-shaped lick of hair
        tx = hx + f * 0.1 * R
        self.part(chain(bez((tx - 0.16 * R, hy - 0.95 * R), (tx - 0.22 * R, hy - 1.35 * R), (tx + 0.05 * R, hy - 1.5 * R)), bez((tx + 0.05 * R, hy - 1.5 * R), (tx - 0.02 * R, hy - 1.3 * R), (tx + 0.12 * R, hy - 1.24 * R)),
                        bez((tx + 0.12 * R, hy - 1.24 * R), (tx + 0.26 * R, hy - 1.3 * R), (tx + 0.18 * R, hy - 1.0 * R))), self.tuftc, None, ow=int(R * 0.05))
        self.part(ell(hx, hy, R, R * 0.97, 120), SKIN, SKIN_SH, off=(0.16, 0.1), ow=int(R * 0.085))
        fx, fy = hx + f * 0.32 * R, hy + 0.08 * R; d = ImageDraw.Draw(self.im)
        E = dict(neutral='half', smug='half', angry='angry', surprised='wide', sad='sad', happy='happy', tired='half', determined='angry', scared='wide', confused='wide').get(e, 'half')
        for s in (-1, 1):
            ex, ey = fx + s * 0.3 * R, fy
            if E in ('half', 'angry', 'sad'):
                d.ellipse((ex - 0.075 * R, ey - 0.07 * R, ex + 0.075 * R, ey + 0.12 * R), fill=INK)
                d.ellipse((ex - 0.04 * R, ey - 0.03 * R, ex - 0.0 * R, ey + 0.01 * R), fill=(255, 255, 255, 255))
                lid = {'half': (-0.03, 0.0), 'angry': (-0.02, s * 0.06), 'sad': (-0.03, -s * 0.05)}[E]
                d.polygon([(ex - 0.13 * R, ey + (lid[0] - lid[1]) * R - 0.1 * R), (ex + 0.13 * R, ey + (lid[0] + lid[1]) * R - 0.1 * R), (ex + 0.13 * R, ey + (lid[0] + lid[1]) * R + 0.005 * R), (ex - 0.13 * R, ey + (lid[0] - lid[1]) * R + 0.005 * R)], fill=SKIN)
                self.line([(ex - 0.12 * R, ey + (lid[0] - lid[1]) * R), (ex + 0.12 * R, ey + (lid[0] + lid[1]) * R)], 0.04)
            elif E == 'wide':
                d.ellipse((ex - 0.12 * R, ey - 0.14 * R, ex + 0.12 * R, ey + 0.14 * R), fill=(255, 255, 255, 255), outline=INK, width=int(0.035 * R)); r = 0.04 * R; d.ellipse((ex - r, ey - r, ex + r, ey + r), fill=INK)
            elif E == 'happy': self.line(bez((ex - 0.1 * R, ey + 0.03 * R), (ex, ey - 0.1 * R), (ex + 0.1 * R, ey + 0.03 * R), 10), 0.045)
            by = ey - 0.24 * R; bt = {'angry': 0.07, 'sad': -0.07, 'determined': 0.05}.get(e, 0.0)
            if e == 'smug' and s < 0: by -= 0.06 * R
            self.line([(ex - s * 0.12 * R, by + bt * R), (ex + s * 0.1 * R, by - bt * R * 0.6)], 0.06)
        my = fy + 0.34 * R
        if e in ('neutral', 'tired', 'determined'): self.line([(fx - 0.07 * R, my), (fx + 0.07 * R, my)], 0.035)
        elif e == 'smug': self.line(bez((fx - 0.06 * R, my), (fx + 0.04 * R, my + 0.04 * R), (fx + 0.12 * R, my - 0.04 * R), 8), 0.035)
        elif e == 'happy': self.part(chain(bez((fx - 0.14 * R, my - 0.03 * R), (fx, my), (fx + 0.14 * R, my - 0.03 * R)), bez((fx + 0.14 * R, my - 0.03 * R), (fx, my + 0.2 * R), (fx - 0.14 * R, my - 0.03 * R))), (120, 20, 40, 255), None, ow=int(R * 0.035))
        elif e in ('surprised', 'scared'): self.part(ell(fx, my + 0.03 * R, 0.06 * R, 0.08 * R, 30), (120, 20, 40, 255), None, ow=int(R * 0.035))
        elif e == 'sad': self.line(bez((fx - 0.08 * R, my + 0.03 * R), (fx, my - 0.03 * R), (fx + 0.08 * R, my + 0.03 * R), 8), 0.035)
        elif e == 'angry':
            self.part([(fx - 0.14 * R, my - 0.04 * R), (fx + 0.14 * R, my - 0.04 * R), (fx + 0.12 * R, my + 0.08 * R), (fx - 0.12 * R, my + 0.08 * R)], (255, 255, 255, 255), None, ow=int(R * 0.03))
            for k in (-1, 0, 1): self.line([(fx + k * 0.06 * R, my - 0.04 * R), (fx + k * 0.06 * R, my + 0.08 * R)], 0.015)
            self.line([(fx - 0.13 * R, my + 0.02 * R), (fx + 0.13 * R, my + 0.02 * R)], 0.015)
        if blush:
            for s in (-1, 1): d.ellipse((fx + s * 0.42 * R - 0.11 * R, fy + 0.16 * R - 0.05 * R, fx + s * 0.42 * R + 0.11 * R, fy + 0.16 * R + 0.05 * R), fill=(255, 168, 190, 200))
        if vein:   # the anime anger vein, top right of the head
            vx, vy, r = hx + 0.5 * R, hy - 0.55 * R, 0.13 * R
            for a in (0.8, 2.37, 3.93, 5.5):
                c = (vx + math.cos(a) * r * 0.75, vy + math.sin(a) * r * 0.75); self.line(bez((c[0] + math.cos(a + 0.9) * r * 0.5, c[1] + math.sin(a + 0.9) * r * 0.5), (vx + math.cos(a) * r * 0.25, vy + math.sin(a) * r * 0.25), (c[0] + math.cos(a - 0.9) * r * 0.5, c[1] + math.sin(a - 0.9) * r * 0.5), 8), 0.05, (226, 34, 48, 255))
        if sweat:
            x, y = hx - 0.78 * R, hy - 0.45 * R; self.part(chain(bez((x, y - 0.16 * R), (x + 0.11 * R, y + 0.02 * R), (x, y + 0.09 * R)), bez((x, y + 0.09 * R), (x - 0.11 * R, y + 0.02 * R), (x, y - 0.16 * R))), (168, 222, 255, 255), (110, 180, 240, 255), ow=int(R * 0.03))
    def render(self, e='neutral', arms=('down', 'down'), f=0.15, out_h=1000, head_only=False, **fx):
        self.R = 180; W, H = int(self.R * 6.4), int(self.R * 7.6); self.ox, self.oy = W / 2, self.R * 1.75
        self.im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        if not head_only: self.body(arms, f)
        self.head(e, f, **fx)
        bb = self.im.getchannel('A').getbbox(); im = self.im.crop(bb)
        return im.resize((int(im.width * out_h / im.height), out_h), Image.LANCZOS)

if __name__ == '__main__':
    h = Hero(); L = [('neutral', ('down', 'down'), 0.15, {}), ('determined', ('hip', 'punch'), 0.2, {}), ('angry', ('down', 'down'), 0.1, dict(vein=True, blush=True)),
                     ('surprised', ('up', 'down'), 0.1, dict(sweat=True)), ('smug', ('hip', 'hip'), 0.2, {}), ('happy', ('up', 'up'), 0.0, dict(blush=True))]
    ims = [h.render(e, a, f, 700, **k) for e, a, f, k in L]
    S = Image.new('RGB', (sum(i.width for i in ims) + 40 * len(ims), 760), (214, 200, 222)); x = 20
    for i in ims: S.paste(i, (x, 740 - i.height), i); x += i.width + 40
    S.save('hero_sheet.jpg', quality=92); print(S.size)
