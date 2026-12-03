import sys; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crabey_character import Crabey
from PIL import Image, ImageDraw, ImageFont


def _f(px, bold=False):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), px)
    except Exception: return ImageFont.load_default()
OUT = './'

cast = {
 'Tito': Crabey(body='#e2402c', hat='cap', hat_color='#1f8f8a', facing=0.35, head_w=470, crown=0.16, jaw=0.03, chin=0.2,
                outfit=[('strap', '#f2c23a'), ('patch', '#1f8f8a', -0.45)], props={'R': 'cup'}, shoes='#f2f2ee', seed=11),
 'Marge': Crabey(body='#7a3fd0', hair='#6b3a22', hair_style='bun', pin=True, facing=-0.3, head_w=450, crown=0.1, jaw=0.08, chin=0.12,
                 outfit=[('apron', '#f6f2ea'), ('nametag', 'MARGE')], props={'mouth': 'pencil', 'L': 'clipboard'}, shoes='#2a1c2e', seed=12),
 'Bruno': Crabey(body='#2c7fd6', hair='#1d1d26', hair_style='side', part=-1, facing=0.25, head_w=500, crown=0.06, jaw=0.12, chin=0.08,
                 square=2.1, body_w=1.25, outfit=[('collar', '#2c7fd6'), ('patch', '#f2a62c', 0.45), ('pocket', -0.4, 0.55), ('belt', '#3a2a1c')],
                 props={'R': 'wrench'}, shoes='#3a2a1c', seed=13),
 'Nana Dot': Crabey(body='#e8508a', hair='#c9cbd2', hair_style='bun', headband='#43c6b8', facing=-0.2, head_w=440, crown=0.12, jaw=0.05,
                    chin=0.16, outfit=[('stripes', '#e8508a', '#ffe3a3'), ('necklace', '#43c6b8')], props={'R': 'balloon'},
                    shoes='#43c6b8', seed=14),
}
# signature acting pose per character: expr, arms, lean, head tilt
pose = {
 'Tito': ('delighted', ('wave', 'hold'), -7, 8),
 'Marge': ('smug', ('hold', 'hip'), 5, -6),
 'Bruno': ('determined', ('fists', 'hold'), 3, 4),
 'Nana Dot': ('laugh', ('cheeks', 'up'), -5, -9),
}
font = _f(40, True)
small = _f(28)

def lineup():
    H = 900; ims = []
    for n, c in cast.items():
        e, arms, ln, tl = pose[n]
        ims.append((n, c.render(None, e, arms, lean=ln, head_tilt=tl, out_h=H)))
    W = sum(im.width for _, im in ims) - 120 * (len(ims) - 1) + 80
    S = Image.new('RGB', (W, H + 80), (232, 225, 214)); D = ImageDraw.Draw(S); x = 40
    for n, im in ims:
        S.paste(im, (x, 0), im); D.text((x + im.width // 2, H + 35), n, fill=(40, 30, 30), font=font, anchor='mm'); x += im.width - 120
    S.save(OUT + 'cast_lineup.png'); print('lineup')

cells = [('neutral', ('down', 'hip'), 0, 0), ('happy', ('hip', 'wave'), -4, 6), ('delighted', ('up', 'up'), 0, -5),
         ('sad', ('droop', 'droop'), 6, 10), ('angry', ('fists', 'fists'), -4, 0), ('scared', ('cheeks', 'cheeks'), 4, -6),
         ('surprised', ('shrug', 'shrug'), -3, 5), ('suspicious', ('hip', 'chin'), 5, -8), ('smug', ('cross', 'hip'), -5, 7),
         ('laugh', ('down', 'hip'), 6, -10), ('confused', ('down', 'shrug'), 0, 9), ({'sad': .6, 'determined': .4}, ('down', 'fists'), 2, 3)]

def expressions(n, c, H=620, cw=300):
    cols = 6; rows = 2
    S = Image.new('RGB', (cols * cw + 40, rows * (H + 60) + 80), (232, 225, 214)); D = ImageDraw.Draw(S)
    D.text((S.width // 2, 40), n, fill=(40, 30, 30), font=font, anchor='mm')
    for i, (e, arms, ln, tl) in enumerate(cells):
        im = c.render(None, e, arms, lean=ln, head_tilt=tl, out_h=H)
        x = 20 + (i % cols) * cw + (cw - im.width) // 2; y = 80 + (i // cols) * (H + 60)
        S.paste(im, (x, y), im)
        lab = e if isinstance(e, str) else '60% sad + 40% determined'
        D.text((20 + (i % cols) * cw + cw // 2, y + H + 20), lab, fill=(40, 30, 30), font=small if len(lab) < 16 else _f(18), anchor='mm')
    S.save(OUT + n.replace(' ', '_').lower() + '_expressions.png'); print(n)

if __name__ == '__main__':
    lineup()
    if 'all' in sys.argv:
        for n, c in cast.items(): expressions(n, c)
