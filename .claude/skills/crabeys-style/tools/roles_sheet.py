import sys, random; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from crabey_wardrobe import ROLES, make
from PIL import Image, ImageDraw, ImageFont


def _f(px, bold=False):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), px)
    except Exception: return ImageFont.load_default()
roles = sorted(ROLES) if len(sys.argv) < 2 or not sys.argv[1] else sys.argv[1].split(",")
seed = int(sys.argv[2]) if len(sys.argv) > 2 else 1
poses = [('happy', ('wave', 'hold'), -5, 6), ('smug', ('hip', 'hold'), 4, -6), ('determined', ('fists', 'hold'), 3, 4), ('delighted', ('up', 'hold'), -4, -7),
         ('surprised', ('shrug', 'hold'), -3, 5), ('suspicious', ('chin', 'hold'), 5, -8), ('laugh', ('hip', 'hold'), 6, -9), ('neutral', ('down', 'hold'), 2, 3)]
H, cw, cols = 640, 330, 6
rows = (len(roles) + cols - 1) // cols
S = Image.new('RGB', (cols * cw + 40, rows * (H + 60) + 20), (232, 225, 214)); D = ImageDraw.Draw(S)
font = _f(26, True)
for i, role in enumerate(roles):
    c = make(role, seed=seed)
    e, arms, ln, tl = poses[i % len(poses)]
    if 'L' in c.props: arms = ('hold', arms[1])
    im = c.render(None, e, arms, lean=ln, head_tilt=tl, out_h=H)
    x = 20 + (i % cols) * cw + (cw - im.width) // 2; y = 10 + (i // cols) * (H + 60)
    S.paste(im, (x, y), im); D.text((20 + (i % cols) * cw + cw // 2, y + H + 22), role, fill=(40, 30, 30), font=font, anchor='mm')
    print(role, flush=True)
S.save(f'roles_seed{seed}.png')
