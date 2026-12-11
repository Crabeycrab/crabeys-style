# Style reference pictures (2026-12-11) in the look of the user's second reference clip: the hero (hero.py) lit inside
# 3D toon-rendered dusk plates (bg/, rendered from the castle world), with what the clip does: low camera, long sideways
# shadows, warm rim light, soft pink haze and bloom, falling cherry petals, foreground blur, anime feeling symbols,
# white chalk doodles drawn over the scene, gentle grain.
import math, random, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from hero import Hero, INK
HERE = os.path.dirname(os.path.abspath(__file__)); W, H = 1920, 1080
FONT = os.path.join(HERE, '..', 'how-ai-companies-build-their-brain', 'build', 'fonts', 'Montserrat-ExtraBold.ttf')
hero = Hero()
def bg(i, lift=1.18):
    im = Image.open(os.path.join(HERE, 'bg', f'f{i:05d}.png')).convert('RGB').resize((W, H), Image.LANCZOS)
    a = np.asarray(im, np.float32) * lift; return Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert('RGBA')
def lit(spr, key=(1.04, 0.94, 0.92), rim=(255, 150, 90), side=-1, k=0.75, w=0.035):
    """light the cut-out like the clip: the scene's warm key over the flat colours, and a warm rim on the side toward the low sun"""
    a = np.asarray(spr, np.float32).copy(); a[..., :3] *= np.array(key, np.float32)
    A = spr.getchannel('A'); sh = int(spr.width * w) * side
    moved = A.transform(A.size, Image.AFFINE, (1, 0, sh, 0, 1, int(abs(sh) * 0.4)))
    edge = np.clip(np.asarray(A, np.float32) - np.asarray(moved, np.float32), 0, 255) / 255
    edge = np.asarray(Image.fromarray((edge * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(spr.width * 0.006)), np.float32) / 255
    lum = a[..., :3].mean(-1, keepdims=True) / 255; m = (edge * k)[..., None] * np.clip((lum - 0.15) * 2, 0, 1)
    a[..., :3] = a[..., :3] * (1 - m) + np.array(rim, np.float32) * m
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))
def place(img, spr, x, feet, shadow=None):
    if shadow:   # a long soft shadow stretched along the ground away from the sun
        dx, ln = shadow; S = spr.getchannel('A').resize((spr.width, max(2, int(spr.height * 0.22))))
        lay = Image.new('L', (W, H), 0); sk = S.transform((int(spr.width + abs(dx) * ln), S.height), Image.AFFINE, (1, -dx * ln / S.height if dx > 0 else dx * ln / S.height, 0, 0, 1, 0))
        lay.paste(sk, (int(x - spr.width / 2 + (0 if dx > 0 else -abs(dx) * ln)), int(feet - S.height * 0.5)))
        sh = Image.new('RGBA', (W, H), (58, 30, 70, 0)); sh.putalpha(lay.filter(ImageFilter.GaussianBlur(6)).point(lambda v: v * 0.5)); img.alpha_composite(sh)
    img.alpha_composite(spr, (int(x - spr.width / 2), int(feet - spr.height)))
def petals(img, n, seed, size=(10, 22), blur=0, alpha=230, area=(0, 0, W, H)):
    r = random.Random(seed); lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for _ in range(n):
        x, y = r.uniform(area[0], area[2]), r.uniform(area[1], area[3]); s = r.uniform(*size); a = r.uniform(0, math.pi)
        pts = [(x + math.cos(a + t) * s * (1 if k % 2 else 0.45), y + math.sin(a + t) * s * (1 if k % 2 else 0.45)) for k, t in enumerate([0, 1.57, 3.14, 4.71])]
        d.polygon(pts, fill=(255, r.randint(170, 200), r.randint(200, 220), alpha))
    if blur: lay = lay.filter(ImageFilter.GaussianBlur(blur))
    img.alpha_composite(lay)
def chalk(img, pts, w=6, closed=False, jitter=2.0, seed=1):
    """white chalk-line doodle over the picture (the clip draws outlines, arrows and numbers like this)"""
    r = random.Random(seed); lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    P = pts + ([pts[0]] if closed else [])
    for k in range(2):
        q = [(x + r.uniform(-jitter, jitter), y + r.uniform(-jitter, jitter)) for x, y in P]; d.line(q, fill=(255, 255, 255, 235 - 80 * k), width=w - 2 * k, joint='curve')
    glow = lay.filter(ImageFilter.GaussianBlur(5)); img.alpha_composite(glow); img.alpha_composite(lay)
def chalk_text(img, s, xy, sz, rot=0):
    fo = ImageFont.truetype(FONT, sz); bb = ImageDraw.Draw(img).textbbox((0, 0), s, font=fo); lay = Image.new('RGBA', (bb[2] + 40, bb[3] + 40), (0, 0, 0, 0))
    ImageDraw.Draw(lay).text((20, 20), s, font=fo, fill=(0, 0, 0, 0), stroke_width=3, stroke_fill=(255, 255, 255, 240)); lay = lay.rotate(rot, expand=True, resample=Image.BICUBIC)
    img.alpha_composite(lay.filter(ImageFilter.GaussianBlur(4)), (int(xy[0] - lay.width / 2), int(xy[1] - lay.height / 2))); img.alpha_composite(lay, (int(xy[0] - lay.width / 2), int(xy[1] - lay.height / 2)))
def grade(img, haze=(255, 196, 214), hz=0.07, bloom=0.35, grain=5, vig=0.35):
    a = np.asarray(img.convert('RGB'), np.float32)
    br = np.clip(a.mean(-1, keepdims=True) - 170, 0, 85) / 85 * a; bl = np.asarray(Image.fromarray(br.astype(np.uint8)).filter(ImageFilter.GaussianBlur(26)), np.float32)
    a = a + bl * bloom; a = a * (1 - hz) + np.array(haze, np.float32) * hz
    yy, xx = np.mgrid[0:H, 0:W]; d = np.hypot((xx - W / 2) / (W / 2), (yy - H / 2) / (H / 2)); a *= (1 - vig * np.clip(d - 0.6, 0, 1) ** 1.6)[..., None]
    a += np.random.default_rng(3).normal(0, grain, a.shape[:2])[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

def ref1():   # low wide: the hero stands in the garden at dusk, long shadow, petals
    img = bg(0); spr = lit(hero.render('neutral', ('down', 'down'), 0.2, 470), side=-1)
    place(img, spr, 1180, 880, shadow=(1, 2.4)); petals(img, 26, 1, (8, 16)); petals(img, 5, 2, (30, 48), blur=7, area=(0, 600, W, H))
    return grade(img)
def ref2():   # close-up: angry, anger vein and blush, the palace soft behind, petals drifting past the lens
    img = bg(1); spr = hero.render('angry', ('down', 'down'), 0.1, 2300, vein=True, blush=True)
    spr = lit(spr.crop((0, 0, spr.width, int(spr.height * 0.42))), side=-1, w=0.02); img.alpha_composite(spr, (int(1180 - spr.width / 2), int(H - spr.height + 40)))
    petals(img, 10, 3, (10, 18)); petals(img, 4, 4, (50, 80), blur=10, area=(0, 0, 600, H))
    return grade(img)
def ref3():   # wide with chalk doodles: the path he must walk, the building he will raise, a handwritten number
    img = bg(2); spr = lit(hero.render('determined', ('down', 'down'), 0.3, 200), side=-1)
    place(img, spr, 520, 960, shadow=(1, 2.6))
    chalk(img, [(560, 980), (720, 1000), (900, 980), (1050, 940), (1180, 900), (1260, 860)], 7, seed=2)
    chalk(img, [(1250, 845), (1265, 862), (1240, 878)], 7, seed=3)
    chalk(img, [(1180, 820), (1180, 560), (1500, 520), (1500, 790)], 6, closed=True, seed=4); chalk(img, [(1180, 560), (1260, 480), (1580, 445), (1500, 520)], 6, seed=5); chalk(img, [(1580, 445), (1580, 720), (1500, 790)], 6, seed=6)
    for k in range(3): chalk(img, [(1220 + k * 90, 610), (1290 + k * 90, 605), (1290 + k * 90, 680), (1220 + k * 90, 685)], 4, closed=True, seed=7 + k)
    chalk_text(img, '1000 STEPS', (820, 1040), 54, rot=4); petals(img, 18, 9, (7, 13))
    return grade(img)
def ref4():   # the character sheet on a soft studio backdrop
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0)); g = np.linspace(0, 1, H)[:, None]
    a = np.zeros((H, W, 4), np.float32); a[..., 0] = 236 - 40 * g; a[..., 1] = 214 - 40 * g; a[..., 2] = 236 - 26 * g; a[..., 3] = 255; img = Image.fromarray(a.astype(np.uint8))
    L = [('neutral', ('down', 'down'), 0.15, {}), ('determined', ('hip', 'punch'), 0.2, {}), ('angry', ('down', 'down'), 0.1, dict(vein=True, blush=True)), ('surprised', ('up', 'down'), 0.1, dict(sweat=True)), ('smug', ('hip', 'hip'), 0.2, {}), ('happy', ('up', 'up'), 0.0, dict(blush=True))]
    x = 70
    for e, ar, f, k in L:
        s = lit(hero.render(e, ar, f, 760, **k), key=(1.0, 0.98, 1.0), rim=(255, 220, 240), k=0.5); d = ImageDraw.Draw(img)
        d.ellipse((x + s.width * 0.1, 980, x + s.width * 0.9, 1010), fill=(150, 120, 160, 255)); img.alpha_composite(s, (int(x), 1000 - s.height)); x += s.width + 50
    return grade(img, hz=0.0, bloom=0.1, vig=0.25)

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    for i, fn in enumerate((ref1, ref2, ref3, ref4), 1): fn().save(os.path.join(HERE, 'out', f'ref{i}.jpg'), quality=93); print('ref', i)
