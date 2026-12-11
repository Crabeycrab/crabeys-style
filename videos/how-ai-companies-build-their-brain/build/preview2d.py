# Preview frames for "How AI Companies Build Their Brain" in the user's reference look (2026-12-11):
# flat 2D comic collage - wobbly thick ink outlines, sticker cut-outs with a white edge and cyan/magenta colour
# fringes, halftone shading, paper grain, warm dusty palette with stark blue/green/red accents, radial glows, bold
# outlined callouts and counters, maps with icons. The HOST (Howard Pell) stands inside every scene and explains.
# usage: python3 preview2d.py  -> out/pv2/frame_NN.jpg + out/pv2/sheet.jpg
import os, math, random, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
HERE = os.path.dirname(os.path.abspath(__file__)); PV = os.path.join(HERE, 'out', 'pv'); OUT = os.path.join(HERE, 'out', 'pv2')
W, H = 1920, 1080; INK = (40, 28, 30, 255)
FB = os.path.join(HERE, 'fonts', 'Montserrat-ExtraBold.ttf'); FD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
R = random.Random(7)
def C(h, a=255): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (a,)
def new(): return Image.new('RGBA', (W, H), (0, 0, 0, 0))

# ---------- hand-drawn shapes ----------
def wob(pts, amp=2.5, step=18, closed=True, seed=None):
    amp *= 0.12   # the clip's lines are clean and smooth
    r = random.Random(seed if seed is not None else R.random()); out = []
    P = pts + ([pts[0]] if closed else [])
    for (x0, y0), (x1, y1) in zip(P[:-1], P[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / step))
        for i in range(n): t = i / n; out.append((x0 + (x1 - x0) * t + r.uniform(-amp, amp), y0 + (y1 - y0) * t + r.uniform(-amp, amp)))
    if not closed: out.append(P[-1])
    return out
def shp(img, pts, fill, ow=6, oc=INK, amp=2.5, closed=True):
    d = ImageDraw.Draw(img); p = wob(pts, amp, closed=closed)
    if fill and closed: d.polygon(p, fill=C(fill) if isinstance(fill, str) else fill)
    if ow: d.line(p + ([p[0]] if closed else []), fill=oc, width=ow, joint='curve')
    return p
def ellp(cx, cy, rx, ry, n=48, a0=0, a1=2 * math.pi): return [(cx + rx * math.cos(a0 + (a1 - a0) * i / n), cy + ry * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n)]
def rect(x, y, w, h): return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
def line(img, pts, col=INK, w=6, amp=1.5): ImageDraw.Draw(img).line(wob(pts, amp, closed=False), fill=C(col) if isinstance(col, str) else col, width=w, joint='curve')
def grad(img, box, c1, c2, vertical=True):
    x0, y0, x1, y1 = box; w, h = x1 - x0, y1 - y0; a, b = np.array(C(c1), float), np.array(C(c2), float)
    t = np.linspace(0, 1, h if vertical else w)[:, None] if vertical else np.linspace(0, 1, w)[None, :]
    arr = (a[None, None, :] * (1 - t[..., None]) + b[None, None, :] * t[..., None]) if True else None
    arr = np.broadcast_to(arr, (h, w, 4)).astype(np.uint8); img.alpha_composite(Image.fromarray(arr, 'RGBA'), (x0, y0))
def glow(img, cx, cy, r, col, a=0.8):
    g = Image.new('L', (int(r * 2), int(r * 2)), 0); d = ImageDraw.Draw(g)
    for i in range(40, 0, -1): k = i / 40; d.ellipse((r - r * k, r - r * k, r + r * k, r + r * k), fill=int(255 * a * (1 - k) ** 1.6))
    lay = Image.new('RGBA', g.size, C(col)); lay.putalpha(g); img.alpha_composite(lay, (int(cx - r), int(cy - r)))
def halftone(img, box, col, cell=12, a0=0.0, a1=1.0, vertical=True, angle=True):
    """dots growing across a box (comic shading)"""
    d = ImageDraw.Draw(img); x0, y0, x1, y1 = box
    for j, y in enumerate(range(y0, y1, cell)):
        for i, x in enumerate(range(x0, x1, cell)):
            t = (y - y0) / max(1, y1 - y0) if vertical else (x - x0) / max(1, x1 - x0); r = cell * 0.55 * (a0 + (a1 - a0) * t)
            ox = cell / 2 if (angle and j % 2) else 0
            if r > 0.6: d.ellipse((x + ox - r, y - r, x + ox + r, y + r), fill=C(col) if isinstance(col, str) else col)
def hatch(img, pts, col, gap=16, w=4):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(pts, fill=255); lay = new(); d = ImageDraw.Draw(lay)
    for k in range(-H, W, gap): d.line((k, H, k + H, 0), fill=C(col), width=w)
    lay.putalpha(ImageChops.multiply(lay.getchannel('A'), m)); img.alpha_composite(lay)
def font(sz, f=FB): return ImageFont.truetype(f, sz)
def text(img, s, xy, sz, fill='#ffffff', stroke=9, sc=INK, rot=0, anchor='mm', f=FB, shadow=True):
    fo = font(sz, f); bb = ImageDraw.Draw(img).multiline_textbbox((0, 0), s, font=fo, stroke_width=stroke, align='center')
    w, h = int(bb[2] - bb[0] + 40), int(bb[3] - bb[1] + 40); lay = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    if shadow: d.multiline_text((w / 2 + 6, h / 2 + 7), s, font=fo, fill=(0, 0, 0, 120), stroke_width=stroke, stroke_fill=(0, 0, 0, 120), anchor='mm', align='center')
    d.multiline_text((w / 2, h / 2), s, font=fo, fill=C(fill), stroke_width=stroke, stroke_fill=sc, anchor='mm', align='center')
    if rot: lay = lay.rotate(rot, resample=Image.BICUBIC, expand=True)
    x, y = xy; img.alpha_composite(lay, (int(x - lay.width / 2), int(y - lay.height / 2)))
def card(img, x, y, w, h, fill='#fbf3de', rot=0, ow=6):
    lay = new(); shp(lay, rect(x, y, w, h), fill, ow)
    if rot: lay = lay.rotate(rot, center=(x + w / 2, y + h / 2), resample=Image.BICUBIC)
    sticker(img, lay, border=0, ca=4)

# ---------- cut-out look: white edge, ink edge, cyan/magenta fringe, drop shadow ----------
def _dil(a, px):
    out = a
    while px > 0: k = min(px, 6); out = out.filter(ImageFilter.MaxFilter(2 * k + 1)); px -= k
    return out
def sticker(base, lay, border=6, ink=5, ca=6, shadow=14):
    border, ca, shadow = 0, 0, min(shadow, 6)   # the clip has clean cut-outs: no white rim or colour fringe
    bb = lay.getchannel('A').getbbox()
    if not bb: return
    m = border + ink + ca + shadow + 30; x0, y0, x1, y1 = max(0, bb[0] - m), max(0, bb[1] - m), min(W, bb[2] + m), min(H, bb[3] + m)
    L = lay.crop((x0, y0, x1, y1)); A = L.getchannel('A').point(lambda v: 255 if v > 40 else 0)
    Wd = _dil(A, border) if border else A; Kd = _dil(Wd, ink) if ink else Wd; out = Image.new('RGBA', L.size, (0, 0, 0, 0))
    if shadow: s = Image.new('RGBA', L.size, (40, 20, 30, 0)); s.putalpha(Kd.point(lambda v: v * 0.45).filter(ImageFilter.GaussianBlur(6))); out.alpha_composite(s, (shadow // 2, shadow))
    if ca:
        for col, dx, dy in (((40, 220, 255), -ca, -ca // 2), ((255, 40, 170), ca, ca // 2), ((255, 230, 60), 0, ca)):
            c = Image.new('RGBA', L.size, col + (0,)); c.putalpha(Kd.point(lambda v: v * 0.7)); out.alpha_composite(c, (dx, dy))
    k = Image.new('RGBA', L.size, INK); k.putalpha(Kd); out.alpha_composite(k)
    if border: wt = Image.new('RGBA', L.size, (252, 248, 236, 255)); wt.putalpha(Wd); out.alpha_composite(wt)
    out.alpha_composite(L); base.alpha_composite(out, (x0, y0))
SPR = {}
def person(img, name, x, feet, h, flip=False, ca=5):
    if name not in SPR: SPR[name] = Image.open(os.path.join(PV, name + '.png')).convert('RGBA')
    s = SPR[name]; s = s.resize((int(s.width * h / s.height), h), Image.LANCZOS)
    if flip: s = s.transpose(Image.FLIP_LEFT_RIGHT)
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse((x - s.width * 0.42, feet - h * 0.035, x + s.width * 0.42, feet + h * 0.035), fill=(40, 20, 30, 90))
    img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(h * 0.012))); img.alpha_composite(s, (int(x - s.width / 2), int(feet - s.height)))
# ---------- paper, grain, vignette ----------
_PAPER = None
def paper():
    global _PAPER
    if _PAPER is None:
        r = np.random.default_rng(3); n = r.normal(0, 1, (H // 4, W // 4)); n = np.array(Image.fromarray(((n * 30) + 128).clip(0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), float)
        g = r.normal(0, 1, (H, W)) * 9; fib = Image.new('L', (W, H), 128); d = ImageDraw.Draw(fib); rr = random.Random(5)
        for _ in range(2600): x, y = rr.uniform(0, W), rr.uniform(0, H); a = rr.uniform(0, 6.3); l = rr.uniform(8, 40); d.line((x, y, x + math.cos(a) * l, y + math.sin(a) * l), fill=rr.choice([108, 150]), width=1)
        _PAPER = ((n - 128) * 0.5 + g + (np.array(fib, float) - 128) * 0.35)
    return _PAPER
def finish(img, vig=0.45, warm=(1.02, 0.99, 0.95)):
    a = np.array(img.convert('RGB'), float)
    br = np.clip(a.mean(-1) - 200, 0, 55)[..., None] / 55 * a; bl = np.array(Image.fromarray(br.clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(18)), float)   # soft bloom
    a = a + bl * 0.45
    yy, xx = np.mgrid[0:H, 0:W]; d = np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2)); v = 1 - vig * np.clip(d - 0.5, 0, 1) ** 1.6
    a = a * v[..., None] * np.array(warm)[None, None, :]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

# ---------- props ----------
def pylon(img, x, y, s, col='#3a2e2a'):
    for p in ([(x - 20 * s, y), (x - 4 * s, y - 120 * s)], [(x + 20 * s, y), (x + 4 * s, y - 120 * s)], [(x - 26 * s, y - 80 * s), (x + 26 * s, y - 80 * s)], [(x - 18 * s, y - 104 * s), (x + 18 * s, y - 104 * s)], [(x - 14 * s, y - 40 * s), (x + 10 * s, y - 80 * s)], [(x + 14 * s, y - 40 * s), (x - 10 * s, y - 80 * s)]):
        line(img, p, col, max(2, int(4 * s)), 0.6)
def wires(img, xs, y, sag=30, col='#3a2e2a', w=3):
    for a, b in zip(xs[:-1], xs[1:]):
        for dy in (80, 104):
            pts = [(a[0] + (b[0] - a[0]) * t / 12, (a[1] + (b[1] - a[1]) * t / 12) - dy * a[2] + math.sin(math.pi * t / 12) * sag) for t in range(13)]; line(img, pts, col, w, 0.3)
def house(img, x, y, s, wall='#f2d8a8', roof='#c84a3a', lit=False):
    shp(img, rect(x - 30 * s, y - 40 * s, 60 * s, 40 * s), wall, max(3, int(4 * s)), amp=1)
    shp(img, [(x - 38 * s, y - 38 * s), (x, y - 70 * s), (x + 38 * s, y - 38 * s)], roof, max(3, int(4 * s)), amp=1)
    shp(img, rect(x - 10 * s, y - 30 * s, 20 * s, 16 * s), '#ffe27a' if lit else '#6a8ab8', max(2, int(3 * s)), amp=0.6)
def campus(img, x, y, w, h, night=False):
    body = '#5a6272' if night else '#c9ccd2'; side = '#3a4050' if night else '#9a9ea8'
    shp(img, [(x, y), (x + w, y), (x + w, y - h), (x, y - h)], body, 7)
    shp(img, [(x + w, y), (x + w + w * 0.18, y - h * 0.2), (x + w + w * 0.18, y - h * 1.2), (x + w, y - h)], side, 7)
    shp(img, [(x, y - h), (x + w, y - h), (x + w + w * 0.18, y - h * 1.2), (x + w * 0.18, y - h * 1.2)], '#8a8e98' if not night else '#4a5262', 7)
    for k in range(6):   # rooftop cooling fans
        cx = x + w * (0.12 + k * 0.15); shp(img, ellp(cx + w * 0.06, y - h * 1.1, w * 0.05, h * 0.05), '#6a707a' if not night else '#2e3440', 4)
    for k in range(9): line(img, [(x + w * (0.05 + k * 0.1), y - h * 0.15), (x + w * (0.05 + k * 0.1), y - h * 0.85)], '#aeb2ba' if not night else '#4a5262', 3, 0.4)
    shp(img, rect(x + w * 0.42, y - h * 0.32, w * 0.12, h * 0.32), '#2a2e36', 5)
    if night:
        for k in range(5): lx = x + w * (0.1 + k * 0.2); glow(img, lx, y - h * 0.95, 70, '#fff6c8', 0.9); shp(img, ellp(lx, y - h * 0.95, 8, 6), '#fffbe8', 3)
        glow(img, x + w * 0.9, y - h * 1.25, 30, '#ff3030', 0.9); shp(img, ellp(x + w * 0.9, y - h * 1.25, 6, 6), '#ff4040', 2)
def rack(img, x, y, w, h, seed=0):
    shp(img, rect(x, y - h, w, h), '#24283a', 6)
    r = random.Random(seed); d = ImageDraw.Draw(img)
    for j in range(int(h / 22) - 1):
        yy = y - h + 14 + j * 22; d.rectangle((x + 10, yy, x + w - 10, yy + 14), fill=C('#343a52'), outline=C('#1a1d2a'), width=2)
        for i in range(4):
            if r.random() < 0.7: col = r.choice(['#3cff8a', '#3cc8ff', '#3cff8a', '#ffb83c']); cx = x + 18 + i * 12; cy = yy + 7; glow(img, cx, cy, 10, col, 0.6); d.ellipse((cx - 3, cy - 3, cx + 3, cy + 3), fill=C(col))
def bulldozer(img, x, y, s, col='#f2b830'):
    shp(img, rect(x - 70 * s, y - 34 * s, 140 * s, 34 * s), '#3a3a3e', 5)
    for k in range(4): shp(img, ellp(x - 52 * s + k * 35 * s, y - 17 * s, 13 * s, 13 * s), '#6a6a70', 3)
    shp(img, rect(x - 56 * s, y - 84 * s, 92 * s, 50 * s), col, 5); shp(img, rect(x - 40 * s, y - 120 * s, 56 * s, 38 * s), col, 5); shp(img, rect(x - 32 * s, y - 112 * s, 40 * s, 24 * s), '#9ad8f0', 3)
    shp(img, [(x + 60 * s, y), (x + 100 * s, y), (x + 92 * s, y - 70 * s), (x + 66 * s, y - 64 * s)], '#c89020', 5)
def cloud(img, cx, cy, s, fill='#ffffff', ow=6):
    pts = []
    for k, (dx, dy, r) in enumerate([(-60, 10, 40), (-25, -18, 48), (22, -26, 52), (62, 2, 40), (20, 20, 44), (-28, 22, 40)]): pts += ellp(cx + dx * s, cy + dy * s, r * s, r * s * 0.85, 20)
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for (dx, dy, r) in [(-60, 10, 40), (-25, -18, 48), (22, -26, 52), (62, 2, 40), (20, 20, 44), (-28, 22, 40)]: d.ellipse((cx + (dx - r) * s, cy + (dy - r * 0.85) * s, cx + (dx + r) * s, cy + (dy + r * 0.85) * s), fill=255)
    lay = Image.new('RGBA', (W, H), C(fill)); lay.putalpha(m); k = Image.new('RGBA', (W, H), INK); k.putalpha(_dil(m, max(2, ow // 2))); img.alpha_composite(k); img.alpha_composite(lay)
def arrow(img, a, b, col='#ff3a3a', w=10, head=34):
    line(img, [a, ((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.12, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.12), b], INK, w + 8, 1); line(img, [a, ((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.12, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.12), b], col, w, 1)
    ang = math.atan2(b[1] - a[1], b[0] - a[0]); p = [b, (b[0] - head * math.cos(ang - 0.45), b[1] - head * math.sin(ang - 0.45)), (b[0] - head * math.cos(ang + 0.45), b[1] - head * math.sin(ang + 0.45))]; shp(img, p, col, 6, amp=0.5)
def marker_circle(img, cx, cy, rx, ry, col='#e8242c', w=12):
    for k in range(2): pts = [(cx + rx * (1 + 0.03 * k) * math.cos(t), cy + ry * (1 - 0.04 * k) * math.sin(t) + 8 * k) for t in np.linspace(-0.3 + k * 0.2, 2 * math.pi + 0.15, 90)]; line(img, pts, col, w - 4 * k, 2.5)
def banner(img, s, x, y, sz=64, fill='#f6e7b8', fg='#1c1618', rot=-2):
    fo = font(sz); bb = ImageDraw.Draw(img).textbbox((0, 0), s, font=fo); w, h = bb[2] - bb[0] + 60, bb[3] - bb[1] + 40
    lay = new(); shp(lay, [(x - w / 2, y - h / 2), (x + w / 2, y - h / 2 - 6), (x + w / 2 + 8, y + h / 2), (x - w / 2 - 6, y + h / 2 + 4)], fill, 7)
    ImageDraw.Draw(lay).text((x, y), s, font=fo, fill=C(fg), anchor='mm')
    if rot: lay = lay.rotate(rot, center=(x, y), resample=Image.BICUBIC)
    sticker(img, lay, border=0, ink=0, ca=5, shadow=12)

# =====================================================================  the frames
def f01():   # cold open: the empty field, circled; the host stands in it and points
    img = new(); grad(img, (0, 0, W, 620), '#f6a24a', '#fde3a0'); glow(img, 1380, 470, 520, '#fff2b0', 0.85); shp(img, ellp(1380, 470, 120, 120), '#fff4c8', 0)
    for k, (col, y0) in enumerate([('#b9a26a', 560), ('#a08a58', 600)]):
        shp(img, [(-20, H)] + [(x, y0 - 40 * math.sin(x / 260 + k * 2) - 20 * math.sin(x / 90 + k)) for x in range(-20, W + 60, 60)] + [(W + 20, H)], col, 6)
    xs = [(180, 600, 0.9), (620, 585, 0.9), (1080, 590, 0.9), (1560, 605, 0.9), (1960, 600, 0.9)]
    for x, y, s in xs: pylon(img, x, y, s)
    wires(img, xs, 600, 22)
    shp(img, [(-20, H)] + [(x, 660 + 14 * math.sin(x / 140)) for x in range(-20, W + 60, 60)] + [(W + 20, H)], '#c8b060', 6)
    d = ImageDraw.Draw(img); rr = random.Random(2)
    for _ in range(900): x, y = rr.uniform(0, W), rr.uniform(680, H); l = rr.uniform(8, 22) * (0.5 + (y - 660) / 600); d.line((x, y, x + rr.uniform(-4, 4), y - l), fill=C(rr.choice(['#9a8a40', '#d8c070', '#8a9a40'])), width=3)
    halftone(img, (0, 860, W, H), (120, 80, 40, 120), 14, 0, 1)
    for k in range(10): x = 80 + k * 70; shp(img, rect(x, 760 - k * 4, 10, 90), '#8a5a30', 4)
    line(img, [(80, 780), (790, 744)], '#8a5a30', 6); line(img, [(80, 810), (790, 774)], '#8a5a30', 6)
    marker_circle(img, 1200, 760, 470, 130)
    for x in (900, 1050, 1250, 1420): line(img, [(x, 790), (x, 730)], '#6a4a2a', 5); shp(img, [(x, 730), (x + 30, 738), (x, 746)], '#ff4a8a', 3, amp=0.5)
    glow(img, 380, 700, 420, '#fff2b0', 0.5); person(img, 'host_point', 380, 1190, 700)
    text(img, 'SOMEWHERE, RIGHT NOW...', (W / 2, 110), 86, '#ffffff', rot=-2)
    text(img, 'THIS FIELD', (1560, 600), 72, '#ffe14a', rot=6); arrow(img, (1530, 640), (1420, 720), '#ffe14a', 9)
    text(img, 'no name. no road. no power line.', (1200, 940), 40, '#ffffff', 6)
    return img
def f02():   # the map: the host plants a code-name flag; the checklist
    img = new(); grad(img, (0, 0, W, H), '#e8d2a0', '#d8b880')
    shp(img, [(0, 0), (520, 0), (470, 200), (560, 380), (440, 560), (520, 800), (400, H), (0, H)], '#6a9ac8', 6, amp=5)
    d = ImageDraw.Draw(img)
    for k in range(9): line(img, [(40 + k * 40, 100 + k * 100), (140 + k * 40, 110 + k * 100)], '#8ab4dc', 3, 1)
    for x in range(0, W, 160): d.line((x, 0, x, H), fill=(120, 90, 50, 60), width=2)
    for y in range(0, H, 160): d.line((0, y, W, y), fill=(120, 90, 50, 60), width=2)
    line(img, [(470, 260), (700, 300), (820, 420), (900, 380), (1100, 460), (1260, 700), (1500, 760), (1920, 820)], '#2a6ab8', 14, 3); line(img, [(470, 260), (700, 300), (820, 420), (900, 380), (1100, 460), (1260, 700), (1500, 760), (1920, 820)], '#5aa0e8', 8, 3)
    hatch(img, wob(ellp(1330, 400, 150, 80), 4), '#d83a3a', 18, 5); text(img, 'FLOOD ZONE', (1330, 400), 34, '#ffffff', 6)
    line(img, [(1500, 120), (1540, 180), (1520, 220), (1570, 280), (1550, 340)], '#5a3a2a', 7, 2); text(img, 'QUAKES', (1650, 230), 34, '#ffffff', 6)
    for k in range(18): x = 600 + k * 70; y = 900 - k * 22; d.line((x, y, x + 40, y - 12), fill=C('#ff8a1a'), width=8)
    text(img, 'FIBER', (1120, 760), 40, '#ff8a1a', 7, rot=17)
    xs = [(620, 260, 0.45), (900, 180, 0.45), (1200, 150, 0.45), (1520, 470, 0.45)]
    for x, y, s in xs: pylon(img, x, y, s)
    wires(img, xs, 0, 10, w=2); text(img, 'GRID', (1000, 90), 40, '#3a2e2a', 0, shadow=False)
    for x, y in ((700, 640), (1400, 320), (1700, 600), (760, 960)): shp(img, [(x - 40, y), (x, y - 50), (x + 40, y)], '#b8a070', 4, amp=1)
    region = [(780, 540), (1000, 520), (1060, 700), (980, 860), (760, 830)]
    shp(img, region, (90, 200, 110, 140), 0); line(img, region + [region[0]], '#2a9a4a', 7, 2)
    person(img, 'host_map', 900, 830, 360)
    line(img, [(1010, 820), (1010, 560)], '#5a3a22', 8, 0.5); lay = new(); shp(lay, [(1012, 560), (1240, 580), (1220, 640), (1012, 650)], '#2a5ab8', 6); sticker(img, lay, 0, 0, 4, 8)
    text(img, 'PROJECT\nBLUEJAY', (1118, 604), 28, '#ffffff', 4, shadow=False)
    card(img, 1430, 560, 420, 430, rot=3)
    rows = [('FLAT LAND', True), ('FIBER', True), ('CALM', True), ('POWER', None)]
    for k, (s, ok) in enumerate(rows):
        y = 640 + k * 88; shp(img, rect(1480, y - 26, 52, 52), '#ffffff', 5, amp=0.8)
        if ok: line(img, [(1488, y), (1503, y + 18), (1530, y - 26)], '#1f9a4a', 10, 1)
        else: text(img, '?', (1506, y), 54, '#e8242c', 6, shadow=False)
        ImageDraw.Draw(img).text((1560, y), s, font=font(46), fill=C('#1c1618'), anchor='lm')
    text(img, 'WHERE?', (W / 2, 110), 110, '#ffffff', rot=-3)
    return img
def f03():   # code names: Priya signs for a shell company, the neighbour finds out too late
    img = new(); grad(img, (0, 0, W, 760), '#8a5a8a', '#e89a6a'); glow(img, 760, 420, 520, '#ffd08a', 0.6)
    shp(img, rect(-20, 760, W + 40, 360), '#6a3a30', 6); halftone(img, (0, 760, W, H), (30, 10, 10, 150), 14, 0.1, 0.9)
    shp(img, rect(260, 180, 760, 200), '#1f8a8a', 8); text(img, 'BLUEJAY HOLDINGS LLC', (640, 255), 58, '#ffffff', 7, shadow=False)
    ImageDraw.Draw(img).text((640, 330), '(definitely just a farm)', font=font(34), fill=C('#d8f4f0'), anchor='mm')
    shp(img, [(300, 640), (1080, 640), (1120, 700), (260, 700)], '#b07a46', 6); shp(img, rect(300, 700, 30, 170), '#8a5a30', 5); shp(img, rect(1050, 700, 30, 170), '#8a5a30', 5)
    for k in range(3): lay = new(); shp(lay, rect(500 + k * 120, 560 - k * 14, 110, 74), '#6ac06a', 6); ImageDraw.Draw(lay).text((555 + k * 120, 597 - k * 14), '$$$', font=font(34), fill=C('#1f5a2a'), anchor='mm'); sticker(img, lay, 0, 0, 4, 8)
    lay = new(); shp(lay, rect(860, 520, 170, 120), '#fbf3de', 6);
    for k in range(5): line(lay, [(880, 545 + k * 18), (1010, 545 + k * 18)], '#9a8a7a', 3, 0.5)
    line(lay, [(880, 625), (960, 612), (1010, 628)], '#2a3a8a', 4, 1); sticker(img, lay, 0, 0, 4, 8)
    person(img, 'priya_sign', 640, 1080, 640)
    shp(img, rect(1340, 220, 440, 420), '#3a2a4a', 8); shp(img, rect(1370, 250, 380, 360), '#ffd88a', 6); glow(img, 1560, 430, 260, '#ffd88a', 0.6)
    person(img, 'rosa_peek', 1560, 900, 520, flip=True)
    shp(img, rect(1340, 600, 440, 50), '#5a3a2a', 6)
    text(img, '???', (1700, 230), 90, '#ffe14a', rot=10)
    text(img, 'CODE NAMES', (W / 2, 90), 100, '#ffffff', rot=-2)
    text(img, 'so prices don\'t jump', (440, 430), 40, '#ffe14a', 6, rot=-4)
    return img
def f04():   # the power: one campus drinks as much as a city
    img = new(); grad(img, (0, 0, W, 700), '#3a5aa8', '#a8c8f0'); shp(img, rect(-20, 620, W + 40, 480), '#8aa858', 6)
    halftone(img, (0, 620, W, H), (40, 70, 20, 110), 16, 0, 0.9)
    rr = random.Random(4)
    for j in range(5):
        for i in range(14):
            x = 840 + i * 80 + (j % 2) * 40 + rr.uniform(-6, 6); y = 720 + j * 70; s = 0.55 + j * 0.12; house(img, x, y, s, rr.choice(['#f2d8a8', '#f0c0a0', '#e8e0c8']), rr.choice(['#c84a3a', '#3a6ab8', '#6a8a3a']), lit=rr.random() < 0.3)
    lay = new(); campus(lay, 120, 760, 520, 260); sticker(img, lay, 0, 0, 5, 14)
    for k in range(4): line(img, [(640, 620 - k * 30), (760 + k * 30, 560 - k * 50), (840, 600 - k * 40)], '#ffe14a', 12 - k * 2, 6)
    glow(img, 760, 560, 200, '#ffe14a', 0.6)
    glow(img, 330, 800, 380, '#fff2b0', 0.45); person(img, 'host_shock', 330, 1180, 560)
    card(img, 1220, 120, 640, 250, '#1c1618', rot=-2)
    text(img, '1 GIGAWATT', (1540, 190), 92, '#ffe14a', 0, shadow=False, rot=-2); text(img, '= hundreds of thousands\nof homes', (1540, 300), 42, '#ffffff', 0, shadow=False, rot=-2)
    text(img, 'POWER', (420, 120), 120, '#ffffff', rot=-3)
    text(img, 'by far the biggest factor', (420, 230), 42, '#ffe14a', 6, rot=-3)
    return img
def f05():   # why so many chips: one step at a time vs thousands at once
    img = new(); grad(img, (0, 0, W // 2, H), '#e8c890', '#c89a60'); grad(img, (W // 2, 0, W, H), '#1a2a4a', '#0a1430')
    for k in range(60):
        r = random.Random(k); x = W // 2 + 40 + (k % 10) * 90; y = 230 + (k // 10) * 90
    chip = [(1100, 220), (1760, 220), (1760, 880), (1100, 880)]; shp(img, chip, '#1f6a4a', 8)
    for k in range(12):
        for s in (-1, 1): line(img, [(1100 + 30 + k * 52, 220 if s < 0 else 880), (1100 + 30 + k * 52, 190 if s < 0 else 910)], '#d8b040', 8, 0.3); line(img, [(1100 if s < 0 else 1760, 250 + k * 52), (1070 if s < 0 else 1790, 250 + k * 52)], '#d8b040', 8, 0.3)
    d = ImageDraw.Draw(img); rr = random.Random(9)
    for j in range(14):
        for i in range(14):
            x, y = 1130 + i * 43, 250 + j * 43; on = rr.random() < 0.85; col = '#5affb0' if on else '#2a8a5a'
            d.rectangle((x, y, x + 34, y + 34), fill=C(col), outline=C('#0a3a24'), width=2); d.text((x + 17, y + 17), '×', font=font(26, FD), fill=C('#0a3a24'), anchor='mm')
    glow(img, 1430, 550, 520, '#5affb0', 0.45)
    shp(img, [(W // 2 - 30, 0), (W // 2 + 20, 200), (W // 2 - 20, 420), (W // 2 + 30, 640), (W // 2 - 10, 860), (W // 2 + 20, H), (W // 2 + 60, H), (W // 2 + 30, 860), (W // 2 + 70, 640), (W // 2 + 20, 420), (W // 2 + 60, 200), (W // 2 + 20, 0)], '#fff6b0', 6, amp=2)
    glow(img, W // 2 + 20, 540, 300, '#fff6b0', 0.5)
    shp(img, rect(140, 680, 560, 40), '#8a5a30', 6); shp(img, rect(180, 720, 26, 260), '#6a4a24', 5); shp(img, rect(630, 720, 26, 260), '#6a4a24', 5)
    card(img, 380, 430, 300, 170, '#fbf3de', rot=-4); text(img, '7 × 3 = ?', (530, 512), 58, '#1c1618', 0, shadow=False, rot=-4)
    person(img, 'lin_sweat', 260, 1000, 430)
    text(img, 'ORDINARY\nPROCESSOR', (480, 160), 76, '#ffffff', rot=-3); text(img, 'one step at a time', (480, 300), 40, '#ffe14a', 6, rot=-3)
    text(img, 'AI CHIP', (1430, 100), 90, '#5affb0', rot=2); text(img, 'thousands at the same moment', (1430, 960), 44, '#ffffff', 6, rot=2)
    person(img, 'host_point', 830, 1060, 300)
    return img
def f06():   # construction: it moves fast
    img = new(); grad(img, (0, 0, W, 640), '#f0b060', '#f8e0b0'); glow(img, 1500, 300, 400, '#fff0c0', 0.5)
    shp(img, [(-20, H), (-20, 640)] + [(x, 640 + 10 * math.sin(x / 70)) for x in range(0, W + 40, 40)] + [(W + 20, H)], '#c8945a', 6); halftone(img, (0, 640, W, H), (90, 50, 20, 130), 14, 0, 0.9)
    for k in range(9): x = 260 + k * 150; line(img, [(x, 640), (x, 260)], '#5a6070', 14, 0.8)
    for y in (300, 420, 540): line(img, [(250, y), (1480, y)], '#5a6070', 12, 0.8)
    for k in range(8): x = 260 + k * 150; line(img, [(x, 300), (x + 150, 420)], '#7a8090', 6, 0.6)
    line(img, [(1640, 640), (1640, 80)], '#f2b830', 26, 0.6); line(img, [(1640, 640), (1640, 80)], INK, 4, 0.6)
    line(img, [(1100, 100), (1900, 100)], '#f2b830', 22, 0.6); line(img, [(1500, 100), (1640, 40), (1880, 100)], INK, 5, 0.5); line(img, [(1260, 100), (1260, 330)], INK, 4, 0.3)
    shp(img, rect(1200, 330, 120, 60), '#6a7080', 5)
    shp(img, [(60, 1000), (200, 700), (520, 720), (700, 1000)], '#a87440', 7); halftone(img, (100, 760, 680, 1000), (60, 30, 10, 120), 12, 0.2, 0.8)
    person(img, 'dale_site', 360, 760, 360)
    for k in range(3): lay = new(); bulldozer(lay, 1080 + k * 14, 1040 - k * 170, 1.35 - k * 0.08); sticker(img, lay, 0, 0, 5, 10)
    glow(img, 1620, 800, 380, '#fff2b0', 0.45); person(img, 'host_shock', 1620, 1190, 560)
    card(img, 640, 60, 660, 200, '#1c1618', rot=2)
    text(img, '3 YEARS', (790, 160), 74, '#9a9a9a', 0, shadow=False, rot=2); line(img, [(672, 168), (912, 150)], '#e8242c', 9, 1)
    text(img, '→ 1 – 2', (1130, 150), 80, '#ffe14a', 0, shadow=False, rot=2)
    text(img, 'GO GO GO!', (500, 380), 54, '#ffffff', 7, rot=-8)
    return img
def f07():   # the data hall and the price of chips
    img = new(); grad(img, (0, 0, W, H), '#0e1a34', '#1a3a5a'); shp(img, rect(-20, 880, W + 40, 220), '#2a3a54', 6)
    for k in range(10): line(img, [(k * 220 - 40, 880), (k * 220 - 300, H)], '#3a5070', 4, 0.5)
    for k in range(4): shp(img, rect(-20, 90 + k * 14, W + 40, 10), '#f2c23a', 3, amp=0.6)
    line(img, [(-20, 150), (W + 20, 150)], '#5a6070', 10, 0.5)
    for k in range(9): rack(img, 40 + k * 205, 880, 180, 660, seed=k)
    glow(img, W / 2, 940, 900, '#3cc8ff', 0.35)
    person(img, 'lin_hall', 520, 1080, 520)
    glow(img, 1300, 820, 420, '#5affb0', 0.3); person(img, 'host_hold', 1300, 1180, 600)
    lay = new(); shp(lay, rect(1215, 860, 170, 120), '#1f6a4a', 6)
    for i in range(4):
        for j in range(3): shp(lay, rect(1233 + i * 37, 875 + j * 34, 28, 26), '#5affb0', 2, amp=0.3)
    sticker(img, lay, 4, 4, 5, 10); glow(img, 1300, 920, 160, '#5affb0', 0.5)
    lay = new(); shp(lay, [(1420, 690), (1880, 672), (1895, 795), (1430, 810)], '#ffe14a', 6); ImageDraw.Draw(lay).multiline_text((1655, 743), 'ONE CHIP:\nTENS OF THOUSANDS $', font=font(30), fill=C('#1c1618'), anchor='mm', align='center'); sticker(img, lay, 0, 0, 5, 10)
    line(img, [(1390, 880), (1450, 790)], INK, 4, 0.5)
    text(img, 'ONE RACK = $ MILLIONS', (W / 2, 330), 92, '#ffffff', rot=-2)
    text(img, 'a big cluster holds THOUSANDS of racks', (W / 2, 430), 44, '#ffe14a', 6, rot=-2)
    return img
def f08():   # water: the cooling tower breathes it away; the river gets lower
    img = new(); grad(img, (0, 0, W, 640), '#f6a85a', '#fde0a8'); glow(img, 300, 180, 300, '#fff4c0', 0.7)
    shp(img, [(-20, 640)] + [(x, 640 - 30 * math.sin(x / 300)) for x in range(0, W + 40, 60)] + [(W + 20, H), (-20, H)], '#c8a060', 6)
    lay = new(); campus(lay, 120, 700, 480, 260); sticker(img, lay, 0, 0, 5, 14)
    shp(img, rect(630, 420, 300, 280), '#b0b8c4', 7)
    for k in range(9): line(img, [(645, 450 + k * 28), (915, 450 + k * 28)], '#7a8490', 5, 0.6)
    shp(img, rect(650, 380, 260, 44), '#8a94a0', 6); shp(img, ellp(780, 382, 100, 22), '#4a525e', 6)
    for k in range(5): cloud(img, 780 + k * 46, 300 - k * 62, 0.8 + k * 0.28, '#ffffff')
    text(img, 'GONE.', (560, 130), 84, '#ffffff', rot=-6); arrow(img, (630, 175), (700, 230), '#ffffff', 8)
    text(img, "doesn't come back\nto the river", (520, 250), 34, '#ffe14a', 6, rot=-6)
    arrow(img, (520, 620), (640, 600), '#e8442c', 10); text(img, 'WARM WATER', (470, 560), 34, '#e8442c', 6)
    bank = [(980, H), (1040, 760)] + [(1040 + k * 60, 760 + 10 * math.sin(k)) for k in range(15)] + [(W + 20, H)]
    shp(img, bank, '#c8a070', 6)
    for k in range(14): x = 1080 + k * 60; line(img, [(x, 800 + (k % 3) * 20), (x + 26, 850 + (k % 2) * 30), (x + 8, 900)], '#8a6a40', 4, 1.5)
    line(img, [(1060, 800), (1900, 790)], '#2a6ab8', 6, 2); text(img, 'WATER USED TO BE HERE', (1700, 745), 28, '#ffffff', 5, rot=-1)
    water = [(1120, H)] + [(1120 + k * 60, 930 + 8 * math.sin(k * 1.3)) for k in range(14)] + [(W + 20, H)]
    shp(img, water, '#4a9ad8', 6); halftone(img, (1120, 940, W, H), (20, 60, 120, 140), 12, 0, 0.8)
    for k in range(6): x = 1060 + k * 26; line(img, [(x, 930), (x - 14, 840)], '#9a8a4a', 5, 2)
    lay = new(); shp(lay, ellp(1680, 1000, 70, 34), '#f08a3a', 6); shp(lay, [(1610, 1000), (1560, 970), (1560, 1030)], '#f08a3a', 6); shp(lay, ellp(1720, 990, 8, 8), '#ffffff', 3); sticker(img, lay, 0, 0, 4, 6)
    text(img, 'too warm!', (1720, 920), 30, '#ffffff', 5, rot=4)
    person(img, 'kenji_river', 1380, 960, 420)
    glow(img, 300, 860, 360, '#fff2b0', 0.4); person(img, 'host_point', 300, 1190, 560)
    card(img, 1180, 110, 640, 220, '#1c1618', rot=-2)
    text(img, 'MILLIONS', (1500, 180), 86, '#5ab8ff', 0, shadow=False, rot=-2); text(img, 'of gallons on a hot day', (1500, 275), 42, '#ffffff', 0, shadow=False, rot=-2)
    return img
def f09():   # the end: the hum at night; every cloud has an address
    img = new(); grad(img, (0, 0, W, 700), '#0a0e2a', '#2a2a5a'); rr = random.Random(11); d = ImageDraw.Draw(img)
    for _ in range(140): x, y = rr.uniform(0, W), rr.uniform(0, 520); r = rr.uniform(1, 3); d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 250, 220, 220))
    shp(img, [(-20, H), (-20, 640)] + [(x, 640 + 8 * math.sin(x / 120)) for x in range(0, W + 40, 40)] + [(W + 20, H)], '#1a2a2a', 6)
    xs = [(60, 640, 0.8), (500, 630, 0.8), (980, 640, 0.8)]
    for x, y, s in xs: pylon(img, x, y, s, '#0a0a14')
    wires(img, xs, 0, 18, '#0a0a14')
    lay = new(); campus(lay, 820, 700, 760, 300, night=True); sticker(img, lay, 0, 0, 5, 0)
    glow(img, 1200, 560, 700, '#8ab8ff', 0.25)
    for k, (x, y, sz, r) in enumerate([(930, 330, 54, 12), (1180, 260, 64, 4), (1440, 290, 58, -6), (1640, 360, 48, -12)]): text(img, 'HMMMM', (x, y), sz, '#c8d8ff', 6, rot=r)
    shp(img, rect(60, 560, 520, 340), '#6a4a3a', 8); shp(img, [(30, 570), (310, 430), (610, 570)], '#3a2a2a', 8); shp(img, rect(320, 640, 140, 120), '#ffd070', 6); glow(img, 390, 700, 220, '#ffc060', 0.6)
    shp(img, rect(20, 900, 600, 60), '#8a5a3a', 6); shp(img, rect(40, 960, 560, 40), '#7a4a2a', 6)
    person(img, 'rosa_porch', 250, 905, 330)
    person(img, 'host_sad', 660, 1190, 540)
    text(img, 'THEY CALL IT THE CLOUD.', (W / 2 + 120, 120), 80, '#ffffff', rot=-2)
    cloud(img, 1180, 880, 1.25, '#ffffff'); shp(img, rect(1110, 850, 150, 64), '#2a5ab8', 5, amp=0.5); text(img, '1 FIELD RD', (1185, 882), 26, '#ffffff', 0, shadow=False)
    text(img, 'BUT EVERY CLOUD\nHAS AN ADDRESS.', (1590, 930), 60, '#ffe14a', 8)
    return img

FRAMES = [(f01, 'Part 1 · the empty field'), (f02, 'Part 1 · where? (the map)'), (f03, 'Part 1 · code names'), (f04, 'Part 1 · power'), (f05, 'Part 1 · why so many chips'),
          (f06, 'Part 2 · construction'), (f07, 'Part 2 · the chips arrive'), (f08, 'Part 3 · heat and water'), (f09, 'Part 4 · the ending')]
if __name__ == '__main__':
    import sys
    os.makedirs(OUT, exist_ok=True); only = [int(a) for a in sys.argv[1:]]; ims = []
    for i, (fn, lab) in enumerate(FRAMES, 1):
        p = os.path.join(OUT, f'frame_{i:02d}.jpg')
        if not only or i in only: R.seed(i * 13); im = finish(fn()); im.save(p, quality=92); print('frame', i, flush=True)
        ims.append((Image.open(p), lab))
    tw, th, c = 640, 360, 3; S = Image.new('RGB', (tw * c, (th + 46) * ((len(ims) + c - 1) // c)), (24, 20, 22)); d = ImageDraw.Draw(S)
    for i, (im, lab) in enumerate(ims):
        x, y = (i % c) * tw, (i // c) * (th + 46); S.paste(im.resize((tw, th), Image.LANCZOS), (x, y)); d.text((x + 12, y + th + 8), f'{i + 1:02d}  {lab}', font=font(26), fill=(250, 230, 160))
    S.save(os.path.join(OUT, 'sheet.jpg'), quality=90); print('sheet', S.size)
