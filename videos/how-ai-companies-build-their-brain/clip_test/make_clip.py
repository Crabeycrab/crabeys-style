# Test clip (~20 s) of the opening of "How AI Companies Build Their Brain" in the user's reference style:
# AI-painted backgrounds and Howard poses (assets/), animated in code: camera push-ins and pans, characters popping in
# with springy overshoot, breathing and hopping on stressed words, pop-up stamp cards, a marker circle drawn on the map,
# whip-zoom transitions, bold outlined captions like the reference, soft depth of field behind the host.
# usage: python3 make_clip.py  -> out/test_clip.mp4
import os, math, subprocess, json, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(HERE, 'assets'); OUT = os.path.join(HERE, 'out'); os.makedirs(OUT, exist_ok=True)
W, H, FPS = 1920, 1080, 30; LEAD = 0.4
FONT = os.path.join(HERE, '..', 'build', 'fonts', 'Montserrat-ExtraBold.ttf')
INK = (34, 24, 26, 255)
WORDS = [('Somewhere', .16), ('field', 2.48), ('powerful', 4.32), ('machines', 4.92), ('Earth', 5.6), ('name', 7.0), ('road', 7.92), ('power', 8.88), ('team', 10.2),
         ('already', 11.28), ('circled', 11.88), ('map', 12.56), ('happens', 13.6), ('biggest', 15.12), ('construction', 15.72), ('races', 16.04), ('history', 16.72)]
STRESS = [t + LEAD for _, t in WORDS]
END = 17.44 + LEAD + 1.7; N = int(END * FPS)
CUTS = [0, 3.0 + LEAD, 6.4 + LEAD, 9.85 + LEAD, 13.25 + LEAD, END]   # shot boundaries (s)

def load(n): return Image.open(os.path.join(A, n)).convert('RGBA')
BG = {k: load(v) for k, v in dict(field='bg_field.jpg', map='bg_map.jpg', build='bg_build.png').items()}
for k in BG: BG[k] = BG[k].resize((2560, 1440), Image.LANCZOS)
CH = {k: load(f'howard_{k}.png') for k in ('point', 'shrug', 'cheer')}
BLUR = {'field': BG['field'].filter(ImageFilter.GaussianBlur(7))}
ease = lambda x: 0.5 - 0.5 * math.cos(math.pi * max(0, min(1, x)))
def spring(t, k=14, z=0.38):
    if t <= 0: return 0.0
    w = k; return 1 - math.exp(-z * w * t) * math.cos(w * math.sqrt(1 - z * z) * t)
def cam(bg, cx, cy, zoom):
    """crop the 2560x1440 plate around (cx, cy) in plate pixels at zoom (1 = whole plate)"""
    w, h = 2560 / zoom, 1440 / zoom; x0 = min(max(cx - w / 2, 0), 2560 - w); y0 = min(max(cy - h / 2, 0), 1440 - h)
    return bg.transform((W, H), Image.EXTENT, (x0, y0, x0 + w, y0 + h), Image.BILINEAR)
def hop(t):
    """a little hop and squash on each stressed word (the reference's characters bounce while they talk)"""
    v = 0
    for s in STRESS:
        d = t - s
        if 0 <= d < 0.32: v = max(v, math.sin(d / 0.32 * math.pi))
    return v
def put(img, ch, x, feet, h, t, t0, flip=False, shadow=True):
    """a character with entrance overshoot, idle breathing, hops on stress"""
    k = spring(t - t0); if_in = min(1, k)
    if k <= 0: return
    br = 1 + 0.012 * math.sin(t * 2 * math.pi / 2.2); hp = hop(t)
    sy = br * (1 + 0.04 * hp) * (0.6 + 0.4 * k); sx = (1 / br) * (1 - 0.025 * hp) * (0.8 + 0.2 * k)
    hh = int(h * sy); ww = int(ch.width * h / ch.height * sx)
    s = ch.resize((ww, hh), Image.BILINEAR)
    if flip: s = s.transpose(Image.FLIP_LEFT_RIGHT)
    lift = int(26 * hp * h / 600) + int((1 - min(1, k)) * 300)
    if shadow:
        sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); r = ww * 0.42 * (1 - 0.15 * hp)
        ImageDraw.Draw(sh).ellipse((x - r, feet - h * 0.03, x + r, feet + h * 0.03), fill=(40, 22, 30, int(110 * if_in))); img.alpha_composite(sh.filter(ImageFilter.GaussianBlur(h * 0.015)))
    img.alpha_composite(s, (int(x - ww / 2), int(feet - hh - lift)))
_F = {}
def font(sz):
    if sz not in _F: _F[sz] = ImageFont.truetype(FONT, sz)
    return _F[sz]
def title(img, s, x, y, sz, t, t0, col=(255, 255, 255, 255), rot=0, stroke=10):
    k = spring(t - t0, 16, 0.42)
    if k <= 0: return
    fo = font(sz); bb = ImageDraw.Draw(img).multiline_textbbox((0, 0), s, font=fo, stroke_width=stroke, align='center'); w, h = int(bb[2] - bb[0] + 60), int(bb[3] - bb[1] + 60)
    lay = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.multiline_text((w / 2 + 5, h / 2 + 7), s, font=fo, fill=(0, 0, 0, 110), stroke_width=stroke, stroke_fill=(0, 0, 0, 110), anchor='mm', align='center')
    d.multiline_text((w / 2, h / 2), s, font=fo, fill=col, stroke_width=stroke, stroke_fill=INK, anchor='mm', align='center')
    sc = max(0.05, k); lay = lay.resize((max(1, int(w * sc)), max(1, int(h * sc))), Image.BILINEAR)
    if rot: lay = lay.rotate(rot, resample=Image.BICUBIC, expand=True)
    img.alpha_composite(lay, (int(x - lay.width / 2), int(y - lay.height / 2)))
def stamp(img, s, x, y, t, t0, rot):
    """a pop-up card with a red X stamp on its left, the words stay readable"""
    k = spring(t - t0, 18, 0.45)
    if k <= 0: return
    fo = font(64); bb = ImageDraw.Draw(img).textbbox((0, 0), s, font=fo); tw, th = bb[2] - bb[0], bb[3] - bb[1]; w, h = tw + 190, th + 70
    lay = Image.new('RGBA', (w + 40, h + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.rounded_rectangle((26, 30, w + 26, h + 30), 18, fill=(0, 0, 0, 90)); d.rounded_rectangle((20, 20, w + 20, h + 20), 18, fill=(252, 246, 230, 255), outline=INK, width=8)
    d.text((20 + 130 + tw / 2, 20 + h / 2), s, font=fo, fill=INK, anchor='mm')
    kx = min(1, max(0, (t - t0 - 0.22) / 0.1)); cx, cy, r = 20 + 72, 20 + h / 2, 34
    if kx > 0:
        rr = r * (1.6 - 0.6 * kx)
        for (a, b) in (((cx - rr, cy - rr), (cx + rr, cy + rr)), ((cx + rr, cy - rr), (cx - rr, cy + rr))): d.line((a, b), fill=INK, width=26); d.line((a, b), fill=(226, 44, 44, 255), width=17)
    sc = max(0.05, k); lay = lay.resize((max(1, int(lay.width * sc)), max(1, int(lay.height * sc))), Image.BILINEAR).rotate(rot, resample=Image.BICUBIC, expand=True)
    img.alpha_composite(lay, (int(x - lay.width / 2), int(y - lay.height / 2)))
def badge(img, s, t, t0):
    """the reference's yellow slanted badge, top right"""
    k = min(1, max(0, (t - t0) / 0.25)); k = ease(k)
    if k <= 0: return
    x1 = W - 40; x0 = x1 - 470; y0, y1 = 44, 124; off = int((1 - k) * 560)
    d = ImageDraw.Draw(img); d.polygon([(x0 + 26 + off, y0), (x1 + off, y0), (x1 - 26 + off, y1), (x0 + off, y1)], fill=(246, 196, 50, 255), outline=INK, width=7)
    d.text(((x0 + x1) / 2 + off, (y0 + y1) / 2), s, font=font(46), fill=INK, anchor='mm')
def ghost_building(img, t, t0, t1):
    """a glowing blueprint of the future data center rising over the field"""
    k = min(1, max(0, (t - t0) / 0.8)) * (1 - min(1, max(0, (t - t1) / 0.4)))
    if k <= 0: return
    rise = ease(k); x0, x1, yb = 1120, 1640, 660; hgt = 250 * rise; dx, dy = 180, -90
    F = [(x0, yb), (x1, yb), (x1, yb - hgt), (x0, yb - hgt)]; S = [(x1, yb), (x1 + dx, yb + dy), (x1 + dx, yb + dy - hgt), (x1, yb - hgt)]; T = [(x0, yb - hgt), (x1, yb - hgt), (x1 + dx, yb + dy - hgt), (x0 + dx, yb + dy - hgt)]
    glow = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    for P in (F, S, T): gd.polygon(P, fill=(110, 220, 255, int(90 * k)))
    img.alpha_composite(glow.filter(ImageFilter.GaussianBlur(30)))
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.polygon(F, fill=(150, 225, 255, int(80 * k))); d.polygon(S, fill=(110, 190, 240, int(80 * k))); d.polygon(T, fill=(190, 240, 255, int(90 * k)))
    for P in (F, S, T): d.line(P + [P[0]], fill=(230, 252, 255, int(240 * k)), width=5)
    for i in range(1, 7): xx = x0 + (x1 - x0) * i / 7; d.line((xx, yb - 8, xx, yb - hgt + 8), fill=(230, 252, 255, int(120 * k)), width=3)
    for i in range(5):
        cx = x0 + 70 + i * 95 + dx * 0.5; cy = yb - hgt + dy * 0.5; d.ellipse((cx - 30, cy - 12, cx + 30, cy + 12), outline=(230, 252, 255, int(220 * k)), width=4)
    img.alpha_composite(lay)
def marker(img, t, t0, t1, cx, cy, rx, ry):
    k = min(1, max(0, (t - t0) / (t1 - t0)))
    if k <= 0: return
    d = ImageDraw.Draw(img); n = int(120 * k) + 2
    pts = [(cx + rx * (1 + 0.04 * math.sin(a * 3)) * math.cos(a), cy + ry * math.sin(a)) for a in np.linspace(-0.4, -0.4 + 2 * math.pi * 1.06 * k, n)]
    d.line(pts, fill=(120, 10, 16, 255), width=26, joint='curve'); d.line(pts, fill=(226, 36, 40, 255), width=18, joint='curve')
def whip(img, t):
    """zoom-blur at every cut (the reference cuts with quick zooms)"""
    for c in CUTS[1:-1]:
        d = t - c
        if -0.1 < d < 0.12:
            a = 1 - abs(d) / 0.12; z = img.resize((int(W * (1 + 0.12 * a)), int(H * (1 + 0.12 * a))), Image.BILINEAR).crop((0, 0, W, H)).filter(ImageFilter.GaussianBlur(14 * a))
            return Image.blend(img.convert('RGB'), z.convert('RGB'), 0.75 * a).convert('RGBA')
    return img
def grade(img, t):
    a = np.asarray(img.convert('RGB'), np.float32)
    yy, xx = np.mgrid[0:H, 0:W]
    if not hasattr(grade, 'v'): grade.v = (1 - 0.32 * np.clip(np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2)) - 0.55, 0, 1) ** 1.5)[..., None]
    return Image.fromarray(np.clip(a * grade.v, 0, 255).astype(np.uint8))

def frame(f):
    t = f / FPS; img = None
    if t < CUTS[1]:      # A: the empty field, slow push-in
        u = t / CUTS[1]; img = cam(BG['field'], 1280, 760, 1.0 + 0.1 * ease(u)).convert('RGBA')
        title(img, 'SOMEWHERE, RIGHT NOW...', W / 2, 150, 92, t, 0.25, rot=-2)
    elif t < CUTS[2]:    # B: Howard points at the field; the future data center glows into being
        u = (t - CUTS[1]) / (CUTS[2] - CUTS[1]); img = cam(BG['field'], 1180 + 120 * u, 820, 1.18 + 0.05 * u).convert('RGBA')
        ghost_building(img, t, 3.9 + LEAD, CUTS[2] - 0.35)
        put(img, CH['point'], 420, 1060, 700, t, CUTS[1] + 0.05)
        title(img, 'ONE OF THE MOST POWERFUL\nMACHINES ON EARTH', 1260, 250, 64, t, 4.3 + LEAD, col=(255, 226, 80, 255), rot=2)
    elif t < CUTS[3]:    # C: no name, no road, no power line - Howard shrugs, the field soft behind him
        u = (t - CUTS[2]) / (CUTS[3] - CUTS[2]); img = cam(BLUR['field'], 1300, 820, 1.35 + 0.08 * u).convert('RGBA')
        put(img, CH['shrug'], 960, 1150, 820, t, CUTS[2] + 0.02)
        stamp(img, 'NO NAME', 420, 300, t, 6.95 + LEAD, -6); stamp(img, 'NO ROAD', 1500, 290, t, 7.9 + LEAD, 5); stamp(img, 'NO POWER LINE', 1470, 600, t, 8.85 + LEAD, -3)
    elif t < CUTS[4]:    # D: the map; the field is circled in red marker
        u = (t - CUTS[3]) / (CUTS[4] - CUTS[3]); img = cam(BG['map'], 1290, 760, 1.1 + 0.18 * ease(u)).convert('RGBA')
        marker(img, t, 11.85 + LEAD, 12.75 + LEAD, 980, 560, 560, 300)
        put(img, CH['point'], 300, 1000, 420, t, CUTS[3] + 0.15)
        badge(img, 'PROJECT ???', t, CUTS[3] + 0.3)
        title(img, 'ALREADY CIRCLED.', 1000, 940, 74, t, 12.6 + LEAD, rot=-2)
    else:                # E: the construction race begins
        u = (t - CUTS[4]) / (CUTS[5] - CUTS[4]); img = cam(BG['build'], 1100 + 260 * ease(u), 760, 1.12 + 0.06 * u).convert('RGBA')
        put(img, CH['cheer'], 1500, 1100, 760, t, CUTS[4] + 0.1, flip=False)
        title(img, 'THE BIGGEST\nCONSTRUCTION RACE\nIN HISTORY', 620, 300, 84, t, 15.1 + LEAD, col=(255, 226, 80, 255), rot=-3)
    img = whip(img, t)
    return grade(img, t)

# ---------- sound: narration + whooshes at cuts, pops for cards, stamps, a marker squeak, a light pluck music bed ----------
def audio():
    sr = 48000; n = int(END * sr); mix = np.zeros(n, np.float32)
    nar = os.path.join(OUT, 'nar.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(A, 'narration.mp3'), '-ac', '1', '-ar', str(sr), nar], check=True)
    with wave.open(nar) as w: v = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    i0 = int(LEAD * sr); mix[i0:i0 + len(v)] += v[:n - i0] * 0.95
    rng = np.random.default_rng(1)
    def add(sig, t, g):
        i = int(t * sr); m = min(len(sig), n - i)
        if m > 0: mix[i:i + m] += sig[:m] * g
    def whoosh(d=0.35):
        L = int(d * sr); x = rng.normal(0, 1, L).astype(np.float32); env = np.sin(np.linspace(0, np.pi, L)) ** 2
        y = np.zeros(L, np.float32); a = 0.0
        for k in range(L): c = 0.02 + 0.25 * env[k]; a += c * (x[k] - a); y[k] = a
        return y * env * 3
    def pop(f0=700):
        L = int(0.12 * sr); tt = np.arange(L) / sr; return (np.sin(2 * np.pi * f0 * tt * (1 + 2 * np.exp(-tt * 40))) * np.exp(-tt * 30)).astype(np.float32)
    def thud():
        L = int(0.25 * sr); tt = np.arange(L) / sr; return (np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 14) + rng.normal(0, 0.3, L) * np.exp(-tt * 40)).astype(np.float32)
    for c in CUTS[1:-1]: add(whoosh(), c - 0.18, 0.35)
    for t0 in (0.25, 4.3 + LEAD, 12.6 + LEAD, 15.1 + LEAD): add(pop(), t0, 0.3)
    for t0 in (6.95, 7.9, 8.85): add(pop(900), t0 + LEAD, 0.25); add(thud(), t0 + LEAD + 0.22, 0.45)
    sq = rng.normal(0, 1, int(0.9 * sr)).astype(np.float32) * (0.5 + 0.5 * np.sin(np.arange(int(0.9 * sr)) / sr * 2 * np.pi * 9)); add(np.convolve(sq, np.ones(30) / 30, 'same'), 11.85 + LEAD, 0.08)
    # music: a light plucked I-V-vi-IV loop at 112 bpm, quiet under the voice
    bpm = 112; beat = 60 / bpm; chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
    def pluck(midi, d):
        L = int(d * sr); tt = np.arange(L) / sr; f = 440 * 2 ** ((midi - 69) / 12)
        return ((np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(4 * np.pi * f * tt) + 0.15 * np.sin(6 * np.pi * f * tt)) * np.exp(-tt * 5)).astype(np.float32)
    k = 0; t = 0.0
    while t < END - 0.5:
        ch = chords[(k // 8) % 4]; note = ch[[0, 1, 2, 1][k % 4]] + (12 if k % 8 >= 4 else 0)
        add(pluck(note, beat * 1.5), t, 0.055)
        if k % 4 == 0: add(pluck(ch[0] - 12, beat * 3.5), t, 0.07)
        k += 1; t += beat / 2
    fade = np.ones(n, np.float32); fl = int(1.0 * sr); fade[-fl:] = np.linspace(1, 0, fl); mix *= fade
    mix = mix / max(1e-6, np.abs(mix).max()) * 0.89
    out = os.path.join(OUT, 'mix.wav')
    with wave.open(out, 'w') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    return out

if __name__ == '__main__':
    import sys
    if len(sys.argv) > 1:   # stills for checking: python3 make_clip.py 1.0 5.0 ...
        for s in sys.argv[1:]: frame(int(float(s) * FPS)).save(os.path.join(OUT, f'still_{s}.jpg'), quality=90)
        sys.exit()
    wav = audio(); mp4 = os.path.join(OUT, 'test_clip.mp4')
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', wav,
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4], stdin=subprocess.PIPE)
    for f in range(N):
        p.stdin.write(frame(f).tobytes())
        if f % 60 == 0: print('frame', f, '/', N, flush=True)
    p.stdin.close(); p.wait(); print('wrote', mp4)
