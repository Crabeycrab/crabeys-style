# The props drawn for "The Edge Behind Him" only (moved out of the skill: every story draws its own wardrobe).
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
    elif kind == 'bread':                                 # a round-ended loaf held in the hand: golden crust, scored top, floury highlight
        cx_, cy_ = x + side * a * 0.12, y - a * 0.1; rx_, ry_ = a * 0.42, a * 0.22
        L = [(cx_ + rx_ * math.cos(t) * (1 + 0.04 * math.sin(3 * t)), cy_ + ry_ * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 40)]
        gd.polygon(L, fill=(196, 132, 62, 255))
        gd.polygon([(cx_ + rx_ * 0.92 * math.cos(t), cy_ - ry_ * 0.25 + ry_ * 0.7 * math.sin(t)) for t in np.linspace(math.pi, 2 * math.pi, 20)], fill=(222, 164, 84, 255))
        for k in range(3):
            ox = cx_ + (k - 1) * rx_ * 0.5; gd.line((ox - rx_ * 0.12, cy_ + ry_ * 0.05, ox + rx_ * 0.14, cy_ - ry_ * 0.55), fill=(150, 92, 40, 255), width=max(2, int(a * 0.03)))
            gd.line((ox - rx_ * 0.1, cy_ + ry_ * 0.0, ox + rx_ * 0.12, cy_ - ry_ * 0.5), fill=(245, 222, 170, 255), width=max(1, int(a * 0.012)))
        O(L)
    elif kind == 'staff':                                 # a tall walking stick of rough wood with a knot and a cloth bundle tied at the top
        top = (x + side * a * 0.05, y - a * 1.55); bot = (x - side * a * 0.04, y + a * 1.6)
        stroke(gd, [top, bot], a * 0.075, rnd, color=(122, 82, 46, 255), taper=False)
        gd.line([(top[0] + a * 0.02, top[1] + a * 0.1), (bot[0] + a * 0.02, bot[1])], fill=(168, 120, 72, 255), width=max(2, int(a * 0.018)))
        _dome(gd, (top[0] + bot[0]) / 2, (top[1] + bot[1]) / 2 - a * 0.4, a * 0.05, '#6a4426', lt)
        bx_, by_ = top[0] - side * a * 0.05, top[1] + a * 0.12; B = [(bx_ + a * 0.2 * math.cos(t), by_ + a * 0.17 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 24)]
        gd.polygon(B, fill=(200, 70, 52, 255)); gd.line([(bx_ - a * 0.18, by_ - a * 0.05), (bx_ + a * 0.18, by_ + a * 0.06)], fill=(240, 220, 200, 255), width=max(2, int(a * 0.02))); O(B)
    else:
        return _orig_prop(c, layer, kind, hand, side, rnd)
    wear(layer, G, lt, a, rnd, roll=0.3, lip=0.4, shadow=False, ink_w=c.ink_w * 0.8)
CW.prop = prop
