# Thumbnails for "The 17-Product Problem" (user, 2026-12-11): the rendered thumb shot (out/thumbH, out/thumbV; render
# with ?thumb) plus bold outlined text and an arrow to the crowded counter. Writes ../final/thumbnail_16x9.jpg and
# ../final/thumbnail_9x16.jpg.
import os, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); FONT = os.path.join(HERE, 'fonts', 'Montserrat-ExtraBold.ttf')
def text(img, s, xy, size, fill, rot=0, stroke=None):
    fo = ImageFont.truetype(FONT, size); st = stroke or max(6, size // 9)
    bb = ImageDraw.Draw(img).multiline_textbbox((0, 0), s, font=fo, stroke_width=st, align='center', spacing=size // 10)
    w, h = bb[2] - bb[0] + 60, bb[3] - bb[1] + 60; L = Image.new('RGBA', (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    d.multiline_text((w / 2 + size * 0.05, h / 2 + size * 0.07), s, font=fo, fill=(0, 0, 0, 150), stroke_width=st, stroke_fill=(0, 0, 0, 150), anchor='mm', align='center', spacing=size // 10)
    d.multiline_text((w / 2, h / 2), s, font=fo, fill=fill, stroke_width=st, stroke_fill=(16, 12, 14, 255), anchor='mm', align='center', spacing=size // 10)
    if rot: L = L.rotate(rot, resample=Image.BICUBIC, expand=True)
    img.alpha_composite(L, (int(xy[0] - L.width / 2), int(xy[1] - L.height / 2)))
def arrow(img, a, b, w):
    d = ImageDraw.Draw(img); mid = ((a[0] + b[0]) / 2 - (b[1] - a[1]) * 0.25, (a[1] + b[1]) / 2 + (b[0] - a[0]) * 0.25)
    pts = [((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * mid[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * mid[1] + t * t * b[1]) for t in [i / 30 for i in range(31)]]
    ang = math.atan2(b[1] - pts[-4][1], b[0] - pts[-4][0]); hl = w * 3.2
    head = [b, (b[0] - hl * math.cos(ang - 0.5), b[1] - hl * math.sin(ang - 0.5)), (b[0] - hl * math.cos(ang + 0.5), b[1] - hl * math.sin(ang + 0.5))]
    for col, ww in (((16, 12, 14, 255), w + 14), ((236, 40, 46, 255), w)):
        d.line(pts[:-2], fill=col, width=ww, joint='curve'); d.polygon(head, fill=col, outline=(16, 12, 14, 255) if ww == w else col)
def punch(img):   # a touch more contrast and colour for a small thumbnail
    from PIL import ImageEnhance
    return ImageEnhance.Color(ImageEnhance.Contrast(img.convert('RGB')).enhance(1.08)).enhance(1.12).convert('RGBA')
if __name__ == '__main__':
    out = os.path.join(HERE, '..', 'final'); os.makedirs(out, exist_ok=True)
    im = punch(Image.open(os.path.join(HERE, 'out', 'thumbH', 'f00000.png')))
    text(im, '17', (1420, 190), 290, (255, 214, 40, 255), rot=-4)
    text(im, 'PRODUCTS', (1400, 390), 128, (255, 255, 255, 255), rot=-4)
    text(im, 'WORSE SKIN?!', (1360, 960), 104, (255, 70, 70, 255), rot=3)
    arrow(im, (1330, 480), (1180, 560), 24)
    im.convert('RGB').save(os.path.join(out, 'thumbnail_16x9.jpg'), quality=94)
    iv = punch(Image.open(os.path.join(HERE, 'out', 'thumbV', 'f00000.png')))
    text(iv, '17', (540, 210), 330, (255, 214, 40, 255), rot=-4)
    text(iv, 'PRODUCTS', (540, 420), 128, (255, 255, 255, 255), rot=-4)
    text(iv, 'WORSE SKIN?!', (540, 1600), 104, (255, 70, 70, 255), rot=3)
    iv.convert('RGB').save(os.path.join(out, 'thumbnail_9x16.jpg'), quality=94)
    print('ok')
