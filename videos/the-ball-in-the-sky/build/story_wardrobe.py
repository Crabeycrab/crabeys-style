# The props drawn for "The Ball in the Sky" only (moved out of the skill: every story draws its own wardrobe).
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import crabey_wardrobe as CW
from crabey_wardrobe import _set, _new, _dome, INK, KIT, hexc, shade, smooth, stroke, wear
_orig_prop = CW.prop
def prop(c, layer, kind, hand, side, rnd):
    a, lt = c.a, c.light; x, y = hand; iw = c.ink_w * 0.7
    _set(lt, rnd, a)
    G, gd = _new(layer)
    O = lambda P: gd.line(P + [P[0]], fill=INK, width=max(2, int(iw)))
    if False: pass
    elif kind == 'plant':                                 # a potted office plant hugged in the hand: terracotta pot, a bushy crown of leaves
        px_, py_ = x + side * a * 0.06, y - a * 0.02; pw = a * 0.24
        pot = [(px_ - pw, py_ - a * 0.18), (px_ + pw, py_ - a * 0.18), (px_ + pw * 0.75, py_ + a * 0.24), (px_ - pw * 0.75, py_ + a * 0.24)]
        gd.polygon(pot, fill=(196, 104, 62, 255)); gd.polygon([(px_ - pw * 1.06, py_ - a * 0.24), (px_ + pw * 1.06, py_ - a * 0.24), (px_ + pw * 1.06, py_ - a * 0.14), (px_ - pw * 1.06, py_ - a * 0.14)], fill=(214, 124, 78, 255))
        gd.line((px_ - pw * 0.6, py_ + a * 0.2, px_ - pw * 0.35, py_ - a * 0.12), fill=(166, 82, 48, 255), width=max(2, int(a * 0.02))); O(pot)
        for k in range(9):                                # leaves fan out of the pot, each with a midrib
            ang = -math.pi / 2 + (k - 4) * 0.32 + rnd.uniform(-0.08, 0.08); ln_ = a * (0.42 + 0.14 * math.cos((k - 4) * 0.5)); bx_, by_ = px_ + (k - 4) * a * 0.025, py_ - a * 0.22
            tx_, ty_ = bx_ + math.cos(ang) * ln_, by_ + math.sin(ang) * ln_; nx_, ny_ = -math.sin(ang) * a * 0.07, math.cos(ang) * a * 0.07
            Lf = [(bx_, by_), ((bx_ + tx_) / 2 + nx_, (by_ + ty_) / 2 + ny_), (tx_, ty_), ((bx_ + tx_) / 2 - nx_, (by_ + ty_) / 2 - ny_)]
            gd.polygon(Lf, fill=((58, 132, 70, 255) if k % 2 else (84, 160, 82, 255))); gd.line([(bx_, by_), (tx_, ty_)], fill=(150, 200, 120, 255), width=max(1, int(a * 0.012))); O(Lf)
    elif kind == 'blueprint':                             # a rolled-up blueprint tube held across the hand, blue paper with white lines
        p0 = (x - side * a * 0.32, y + a * 0.12); p1 = (x + side * a * 0.42, y - a * 0.3); dx, dy = p1[0] - p0[0], p1[1] - p0[1]; L = math.hypot(dx, dy); nx, ny = -dy / L * a * 0.08, dx / L * a * 0.08
        R = [(p0[0] + nx, p0[1] + ny), (p1[0] + nx, p1[1] + ny), (p1[0] - nx, p1[1] - ny), (p0[0] - nx, p0[1] - ny)]
        gd.polygon(R, fill=(52, 98, 176, 255)); gd.line([(p0[0] + nx * 0.4, p0[1] + ny * 0.4), (p1[0] + nx * 0.4, p1[1] + ny * 0.4)], fill=(120, 168, 230, 255), width=max(2, int(a * 0.02)))
        for t_ in (0.3, 0.55, 0.8): cx_, cy_ = p0[0] + dx * t_, p0[1] + dy * t_; gd.line([(cx_ + nx, cy_ + ny), (cx_ - nx, cy_ - ny)], fill=(236, 242, 250, 255), width=max(1, int(a * 0.012)))
        E1 = [(p1[0] + nx * math.cos(t) + dx / L * a * 0.03 * math.sin(t), p1[1] + ny * math.cos(t) + dy / L * a * 0.03 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 16)]
        gd.polygon(E1, fill=(226, 236, 250, 255)); O(R); O(E1)
    elif kind == 'sledge':                                # a heavy sledgehammer resting on the shoulder side: long handle, steel block head
        top = (x + side * a * 0.18, y - a * 1.05); stroke(gd, [(x - side * a * 0.04, y + a * 0.35), top], a * 0.07, rnd, color=(150, 104, 58, 255), taper=False)
        hx_, hy_ = top; H_ = [(hx_ - a * 0.3, hy_ - a * 0.14), (hx_ + a * 0.3, hy_ - a * 0.14), (hx_ + a * 0.3, hy_ + a * 0.14), (hx_ - a * 0.3, hy_ + a * 0.14)]
        gd.polygon(H_, fill=(104, 110, 122, 255)); gd.line([(hx_ - a * 0.26, hy_ - a * 0.08), (hx_ + a * 0.26, hy_ - a * 0.08)], fill=(186, 192, 204, 255), width=max(2, int(a * 0.025))); O(H_)
    else:
        return _orig_prop(c, layer, kind, hand, side, rnd)
    wear(layer, G, lt, a, rnd, roll=0.3, lip=0.4, shadow=False, ink_w=c.ink_w * 0.8)
CW.prop = prop
