# The wardrobe of "The Ten-Second Mechanic" (a city garage street, today), drawn for this story only and plugged into
# crabey_wardrobe at import time. Built like the reference shorts: clean flat fabric with smooth shading, real
# collars, flapped pockets with dashed stitching and buttons, name patches, belts and tool pouches, thick clean ink.
# No speckle, mesh or spatter noise anywhere (user rule, SKILL.md section 10).
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
import crabey_wardrobe as CW
from crabey_wardrobe import _set, _new, _dome, INK, KIT, hexc, shade, smooth, stroke, wear

_orig_garment, _orig_hat, _orig_head_extras, _orig_prop = CW.garment, CW.hat, CW.head_extras, CW.prop
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
STITCH = (246, 236, 206, 255)

def dashed(gd, pts, col, w, dash, gap):
    """dashed stitching along a polyline"""
    acc, on = 0.0, True
    for (x0, y0), (x1, y1) in zip(pts[:-1], pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0); t = 0.0
        while t < L:
            seg = (dash if on else gap) - acc; t1 = min(L, t + seg)
            if on: gd.line((x0 + (x1 - x0) * t / L, y0 + (y1 - y0) * t / L, x0 + (x1 - x0) * t1 / L, y0 + (y1 - y0) * t1 / L), fill=col, width=w)
            acc += t1 - t
            if acc >= (dash if on else gap) - 1e-6: acc, on = 0.0, not on
            t = t1

def garment(w, kind, args):
    a, wrap, band, put, new, sq, A = w.a, w.wrap, w.band, w.put, w.new, w.sq, w.A
    _set(w.light, w.rnd, w.a); rnd = w.rnd
    col = hexc(args[0]) if args and isinstance(args[0], str) and args[0].startswith('#') else None
    c2 = lambda i, d: hexc(args[i]) if len(args) > i and isinstance(args[i], str) and args[i].startswith('#') else hexc(d)
    def pocket(gd, u0, u1, v0, v1, base, flap=True, button=True, pen=None):
        P = band(u0, u1, v0, v1, 6); gd.polygon(P, fill=shade(base, 0.93)); gd.line(P + [P[0]], fill=shade(base, 0.55), width=A(0.014))
        dashed(gd, band(u0 + 0.04, u1 - 0.04, v0 + 0.05, v1 - 0.04, 6)[6:] + [band(u0 + 0.04, u1 - 0.04, v0 + 0.05, v1 - 0.04, 6)[-1]], STITCH, A(0.008), a * 0.035, a * 0.025)
        if pen: x, y = wrap((u0 + u1) / 2 + 0.06, v0); gd.rounded_rectangle((x - a * 0.025, y - a * 0.16, x + a * 0.025, y + a * 0.02), radius=a * 0.012, fill=pen); gd.rectangle((x - a * 0.027, y - a * 0.16, x + a * 0.027, y - a * 0.11), fill=(220, 220, 226, 255))
        if flap:
            F = band(u0 - 0.02, u1 + 0.02, v0 - 0.01, v0 + 0.08, 6); gd.polygon(F, fill=shade(base, 0.85)); gd.line(F + [F[0]], fill=shade(base, 0.5), width=A(0.014))
            dashed(gd, band(u0 + 0.02, u1 - 0.02, v0 + 0.055, v0 + 0.055, 6)[:7], STITCH, A(0.008), a * 0.035, a * 0.025)
            if button: x, y = wrap((u0 + u1) / 2, v0 + 0.06); gd.ellipse((x - a * 0.032, y - a * 0.032, x + a * 0.032, y + a * 0.032), fill=shade(base, 0.6))
        return P
    def name_patch(gd, u, v, text, fg=(200, 40, 40, 255)):
        x, y = wrap(u, v); rw, rh = a * 0.3, a * 0.12
        gd.ellipse((x - rw, y - rh, x + rw, y + rh), fill=(250, 248, 240, 255), outline=fg, width=A(0.014))
        try: f = ImageFont.truetype(FONT, max(8, int(a * 0.1)))
        except Exception: f = None
        gd.text((x, y), text, fill=fg, font=f, anchor='mm')
    if kind == 'work_shirt':                            # a button-up work shirt: pointed collar, placket with buttons, two flapped chest pockets with stitching, a name patch, a pen
        name = args[2] if len(args) > 2 and not str(args[2]).startswith('#') else 'OTTO'
        G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col); put(G, shadow=False, roll=0.3)
        G, gd = new(); gd.line([wrap(0.0, 0.02), wrap(0.0, 1.0)], fill=shade(col, 0.7), width=A(0.02))
        for v in (0.3, 0.5, 0.7): x, y = wrap(0.07, v); gd.ellipse((x - a * 0.04, y - a * 0.04, x + a * 0.04, y + a * 0.04), fill=shade(col, 1.3), outline=shade(col, 0.5), width=A(0.008))
        pocket(gd, 0.26, 0.88, 0.2, 0.52, col, pen=(40, 70, 170, 255))
        name_patch(gd, -0.4, 0.36, name, fg=c2(1, '#c8302a'))
        put(G, dist=0.02, k=0.4, roll=0.15)
        G, gd = new()
        for s in (-1, 1): C = [wrap(s * 0.04, -0.04), wrap(s * 0.62, -0.06), wrap(s * 0.36, 0.22)]; gd.polygon(C, fill=shade(col, 0.92)); gd.line(C + [C[0]], fill=shade(col, 0.5), width=A(0.014))
        put(G, edge=None, dist=0.05, k=0.5, roll=0.3); return True
    if kind == 'coverall_zip':                          # a zip-front coverall: a chunky zip with a pull, a stitched chest pocket, a waist seam with side buckles
        acc = c2(1, '#2a2a30'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col); put(G, shadow=False, roll=0.3)
        G, gd = new(); gd.line([wrap(-0.02, 0.0), wrap(-0.02, 1.0)], fill=(180, 184, 192, 255), width=A(0.03)); gd.line([wrap(-0.02, 0.0), wrap(-0.02, 1.0)], fill=(120, 124, 132, 255), width=A(0.01))
        x, y = wrap(-0.02, 0.1); gd.rounded_rectangle((x - a * 0.035, y, x + a * 0.035, y + a * 0.13), radius=a * 0.015, fill=(200, 204, 212, 255), outline=(90, 94, 102, 255), width=A(0.006))
        pocket(gd, 0.32, 0.82, 0.22, 0.46, col, button=False, pen=(230, 160, 30, 255))
        W_ = band(-1.3, 1.3, 0.66, 0.74); gd.polygon(W_, fill=shade(col, 0.82)); dashed(gd, band(-1.3, 1.3, 0.68, 0.68)[:25], STITCH, A(0.008), a * 0.035, a * 0.025); dashed(gd, band(-1.3, 1.3, 0.72, 0.72)[:25], STITCH, A(0.008), a * 0.035, a * 0.025)
        for s in (-1, 1): x, y = wrap(s * 0.95, 0.7); gd.rectangle((x - a * 0.05, y - a * 0.035, x + a * 0.05, y + a * 0.035), outline=acc, width=A(0.014))
        put(G, dist=0.02, k=0.4, roll=0.15)
        G, gd = new()
        for s in (-1, 1): C = [wrap(s * 0.06, -0.05), wrap(s * 0.55, -0.07), wrap(s * 0.3, 0.16)]; gd.polygon(C, fill=shade(col, 0.9)); gd.line(C + [C[0]], fill=shade(col, 0.5), width=A(0.014))
        put(G, dist=0.05, k=0.5, roll=0.3); return True
    if kind == 'toolbelt':                              # a leather tool belt: brass buckle, two stitched pouches with screwdriver handles and a tape measure
        lea = col or hexc('#8a5a32'); G, gd = new(); B = band(-1.3, 1.3, 0.7, 0.79); gd.polygon(B, fill=lea); dashed(gd, band(-1.3, 1.3, 0.725, 0.725)[:25], STITCH, A(0.007), a * 0.03, a * 0.022)
        x, y = wrap(0.0, 0.745); gd.rounded_rectangle((x - a * 0.09, y - a * 0.065, x + a * 0.09, y + a * 0.065), radius=a * 0.02, outline=(226, 186, 80, 255), width=A(0.022))
        for u0, tools in ((0.42, [(220, 50, 40, 255), (240, 200, 40, 255)]),):
            for k, tc in enumerate(tools): x, y = wrap(u0 + 0.12 + k * 0.14, 0.76); gd.rounded_rectangle((x - a * 0.03, y - a * 0.14, x + a * 0.03, y), radius=a * 0.015, fill=tc, outline=INK, width=A(0.006))
            P = band(u0, u0 + 0.46, 0.75, 0.95, 5); gd.polygon(P, fill=shade(lea, 0.9)); gd.line(P + [P[0]], fill=shade(lea, 0.5), width=A(0.014))
            dashed(gd, band(u0 + 0.04, u0 + 0.42, 0.78, 0.92, 5)[5:], STITCH, A(0.007), a * 0.03, a * 0.022)
        put(G, dist=0.04, k=0.5, roll=0.25); return True
    if kind == 'sweater_vest':                          # an argyle sweater vest over a collared shirt and tie, ribbed hem
        shirt, tie = c2(1, '#bcd4ee'), c2(2, '#7a1e2a'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=shirt); put(G, shadow=False, roll=0.25)
        G, gd = new(); x, y = wrap(0, 0.02); Tp = [(x - a * 0.07, y), (x + a * 0.07, y), (x + a * 0.1, y + a * 0.62), (x, y + a * 0.72), (x - a * 0.1, y + a * 0.62)]; gd.polygon(Tp, fill=tie); gd.line((x - a * 0.07, y + a * 0.25, x + a * 0.09, y + a * 0.2), fill=shade(tie, 1.5), width=A(0.018)); gd.line((x - a * 0.08, y + a * 0.45, x + a * 0.09, y + a * 0.4), fill=shade(tie, 1.5), width=A(0.018)); put(G, edge=Tp + [Tp[0]], dist=0.02, k=0.4, roll=0.15)
        G, gd = new()
        for sd in (-1, 1): Pv = [wrap(sd * 0.95, 0.12), wrap(sd * 1.3, 0.02)] + [wrap(sd * 1.3, v) for v in np.linspace(0.05, 1.0, 6)] + [wrap(sd * u, 1.0) for u in np.linspace(1.3, 0.0, 6)] + [wrap(0.0, 0.78)]; gd.polygon(Pv, fill=col)
        for u in (-0.9, -0.55, 0.55, 0.9): gd.line([wrap(u, 0.12 + 0.3 * (1 - abs(u))), wrap(u, 0.88)], fill=shade(col, 0.82), width=A(0.016))
        gd.polygon(band(-1.3, 1.3, 0.88, 1.0), fill=shade(col, 0.86))
        gd.line([wrap(-0.95, 0.12), wrap(0.0, 0.78), wrap(0.95, 0.12)], fill=shade(col, 0.7), width=A(0.035))
        put(G, dist=0.04, k=0.5, roll=0.3)
        G, gd = new(); x, y = wrap(0, 0.0)
        for s in (-1, 1): C = [wrap(s * 0.05, -0.05), wrap(s * 0.45, -0.07), wrap(s * 0.2, 0.12)]; gd.polygon(C, fill=shirt); gd.line(C + [C[0]], fill=shade(shirt, 0.55), width=A(0.012))
        put(G, dist=0.03, k=0.45, roll=0.2); return True
    if kind == 'long_coat':                             # a lavender wool coat: wide notched collar, two rows of big buttons, a gold brooch, welt pockets
        acc = c2(1, '#e3b23c'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col); put(G, shadow=False, roll=0.3)
        G, gd = new()
        for s in (-1, 1):
            for v in (0.4, 0.6, 0.8): x, y = wrap(s * 0.28, v); gd.ellipse((x - a * 0.05, y - a * 0.05, x + a * 0.05, y + a * 0.05), fill=shade(col, 0.6), outline=shade(col, 0.4), width=A(0.006))
            W_ = band(s * 0.55 - 0.18, s * 0.55 + 0.18, 0.7, 0.74, 3); gd.polygon(W_, fill=shade(col, 0.7))
        gd.line([wrap(0.12, 0.3), wrap(0.12, 1.0)], fill=shade(col, 0.65), width=A(0.014)); put(G, dist=0.02, k=0.4, roll=0.15)
        G, gd = new()
        for s in (-1, 1): C = [wrap(s * 0.02, -0.06), wrap(s * 0.75, -0.08), wrap(s * 0.6, 0.18), wrap(s * 0.42, 0.22), wrap(s * 0.14, 0.42)]; gd.polygon(C, fill=shade(col, 1.08)); gd.line(C + [C[0]], fill=shade(col, 0.5), width=A(0.014))
        x, y = wrap(-0.45, 0.28); gd.ellipse((x - a * 0.06, y - a * 0.06, x + a * 0.06, y + a * 0.06), fill=acc, outline=shade(acc, 0.6), width=A(0.008)); gd.ellipse((x - a * 0.025, y - a * 0.025, x + a * 0.025, y + a * 0.025), fill=(200, 60, 120, 255))
        put(G, dist=0.05, k=0.5, roll=0.3); return True
    if kind == 'scrubs':                                # medical scrubs: a V-neck with a contrast trim, a chest pocket with pens, a clip-on ID badge
        acc = c2(1, '#ffffff'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col); put(G, shadow=False, roll=0.3)
        G, gd = new(); V = [wrap(-0.32, -0.02), wrap(0.0, 0.36), wrap(0.32, -0.02)]; gd.line(V, fill=acc, width=A(0.03))
        pocket(gd, -0.82, -0.36, 0.3, 0.52, col, flap=False, pen=(230, 60, 60, 255))
        x, y = wrap(0.5, 0.36); gd.rounded_rectangle((x - a * 0.11, y - a * 0.14, x + a * 0.11, y + a * 0.14), radius=a * 0.02, fill=(250, 250, 250, 255), outline=(60, 60, 70, 255), width=A(0.008)); gd.rectangle((x - a * 0.07, y - a * 0.09, x + a * 0.0, y - a * 0.0), fill=(120, 160, 210, 255)); gd.line((x - a * 0.07, y + a * 0.06, x + a * 0.07, y + a * 0.06), fill=(60, 60, 70, 255), width=A(0.01))
        put(G, dist=0.02, k=0.4, roll=0.15); return True
    if kind == 'striped_tee':                           # a bold striped T-shirt (two clean colours), a ribbed crew neck
        st = c2(1, '#ffffff'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col)
        for v0 in np.arange(0.1, 1.0, 0.2): gd.polygon(band(-1.3, 1.3, v0, v0 + 0.09), fill=st)
        put(G, shadow=False, roll=0.3)
        G, gd = new(); N = band(-0.42, 0.42, -0.04, 0.04, 8); gd.polygon(N, fill=shade(col, 0.8)); put(G, edge=N + [N[0]], dist=0.02, k=0.4, roll=0.2); return True
    if kind == 'bomber':                                # a satin bomber jacket: ribbed collar, cuffs and hem bands, a zip, a sleeve-pocket patch
        acc = c2(1, '#2a2a30'); G, gd = new(); gd.polygon(band(-1.3, 1.3, -0.04, 1.0), fill=col); put(G, shadow=False, roll=0.35)
        G, gd = new(); H = band(-1.3, 1.3, 0.86, 1.0)
        gd.polygon(H, fill=acc)
        for u in np.arange(-1.25, 1.3, 0.1): gd.line([wrap(u, 0.87), wrap(u, 0.99)], fill=shade(acc, 1.4), width=A(0.006))
        gd.line([wrap(0.04, 0.02), wrap(0.04, 0.86)], fill=(190, 194, 202, 255), width=A(0.02))
        x, y = wrap(-0.6, 0.35); gd.rounded_rectangle((x - a * 0.13, y - a * 0.09, x + a * 0.13, y + a * 0.09), radius=a * 0.02, fill=shade(col, 0.85), outline=shade(col, 0.5), width=A(0.01))
        dashed(gd, [(x - a * 0.1, y - a * 0.06), (x + a * 0.1, y - a * 0.06), (x + a * 0.1, y + a * 0.06), (x - a * 0.1, y + a * 0.06), (x - a * 0.1, y - a * 0.06)], STITCH, A(0.006), a * 0.03, a * 0.02)
        put(G, dist=0.03, k=0.45, roll=0.2)
        G, gd = new(); C = band(-0.5, 0.5, -0.06, 0.05, 8); gd.polygon(C, fill=acc); put(G, edge=C + [C[0]], dist=0.03, k=0.45, roll=0.2); return True
    return _orig_garment(w, kind, args)

def c2h(c, d):
    return hexc(getattr(c, 'hat_color2', None) or d)

def hat(c, img, rnd):
    a, b, hx, hy, f, lt = c.a, c.b, c.hx, c.hy, c.facing, c.light
    col = c.hat_color; iw = c.ink_w; t = c.hat
    _set(lt, rnd, a)
    W = lambda G, **k: wear(img, G, lt, a, rnd, ink_w=iw, **k)
    if t == 'pillbox':                                  # a small round pillbox hat tilted on the curls, a band and a little feather
        y0 = hy - b * 0.78; x0 = hx + f * a * 0.25
        G, gd = _new(img); P = smooth([(x0 - a * 0.48, y0 + b * 0.06), (x0 - a * 0.46, y0 - b * 0.22), (x0, y0 - b * 0.3), (x0 + a * 0.46, y0 - b * 0.22), (x0 + a * 0.48, y0 + b * 0.06)], closed=True, n=6)
        gd.polygon(P, fill=col); gd.polygon([(x0 - a * 0.48, y0 - b * 0.02), (x0 + a * 0.48, y0 - b * 0.02), (x0 + a * 0.48, y0 + b * 0.06), (x0 - a * 0.48, y0 + b * 0.06)], fill=shade(col, 0.7))
        stroke(gd, [(x0 + a * 0.3, y0 - b * 0.1), (x0 + a * 0.55, y0 - b * 0.4), (x0 + a * 0.7, y0 - b * 0.55)], a * 0.04, rnd, color=(240, 236, 226, 255), taper=True)
        W(G, edge=P + [P[0]], roll=0.35, lip=0.5, dist=0.05, k=0.45); return
    if t == 'shopcap':                                  # a six-panel shop cap: stitched panel seams, a top button, an embroidered patch, a stitched curved brim
        y0 = hy - b * 0.5; fx = hx + f * a * 0.3
        G, gd = _new(img); C = smooth([(hx - a * 1.07, y0 + b * 0.06), (hx - a * 1.0, y0 - b * 0.45), (hx - a * 0.5, y0 - b * 0.78), (hx + a * 0.5, y0 - b * 0.78), (hx + a * 1.0, y0 - b * 0.45), (hx + a * 1.07, y0 + b * 0.06)], closed=True, n=8)
        gd.polygon(C, fill=col); tb = (fx, y0 - b * 0.8)
        for u in (-0.55, 0.0, 0.55):
            bx_ = fx + u * a * 0.95; seam = smooth([tb, (fx + u * a * 0.6, y0 - b * 0.45), (bx_, y0 + b * 0.04)], n=8)
            gd.line(seam, fill=shade(col, 0.62), width=max(2, int(a * 0.022)))
            dashed(gd, [(x + a * 0.035, y) for x, y in seam], (255, 255, 255, 120), max(1, int(a * 0.01)), a * 0.03, a * 0.025)
        gd.ellipse((tb[0] - a * 0.06, tb[1] - a * 0.05, tb[0] + a * 0.06, tb[1] + a * 0.05), fill=shade(col, 0.8), outline=INK, width=max(2, int(a * 0.018)))
        px_, py_ = fx, y0 - b * 0.28; gd.rounded_rectangle((px_ - a * 0.2, py_ - a * 0.13, px_ + a * 0.2, py_ + a * 0.13), radius=a * 0.05, fill=(242, 238, 226, 255), outline=c2h(c, '#c8302a'), width=max(2, int(a * 0.02)))
        gd.line((px_ - a * 0.12, py_ + a * 0.07, px_ + a * 0.08, py_ - a * 0.06), fill=(90, 94, 104, 255), width=max(2, int(a * 0.035))); gd.ellipse((px_ + a * 0.04, py_ - a * 0.11, px_ + a * 0.14, py_ - a * 0.02), outline=(90, 94, 104, 255), width=max(2, int(a * 0.03)))
        W(G, edge=C + [C[0]], roll=0.3, lip=0.4, dist=0.05, k=0.45)
        G, gd = _new(img); bx_ = hx + f * a * 0.55; Bm = smooth([(bx_ - a * 0.66, y0 + b * 0.0), (bx_, y0 - b * 0.03), (bx_ + a * 0.66, y0 + b * 0.0), (bx_ + a * 0.55, y0 + b * 0.2), (bx_, y0 + b * 0.25), (bx_ - a * 0.55, y0 + b * 0.2)], closed=True, n=8)
        gd.polygon(Bm, fill=shade(col, 0.88))
        for k in (0.35, 0.65): dashed(gd, smooth([(bx_ - a * (0.8 - 0.1 * k), y0 + b * (0.05 + 0.18 * k)), (bx_, y0 + b * (0.03 + 0.25 * k)), (bx_ + a * (0.8 - 0.1 * k), y0 + b * (0.05 + 0.18 * k))], n=8), (255, 255, 255, 110), max(1, int(a * 0.01)), a * 0.03, a * 0.025)
        W(G, edge=Bm + [Bm[0]], roll=0.3, lip=0.55, dist=0.12, k=0.55); return
    if t == 'trilby':                                   # a felt trilby: pinched crown with a centre dent, a dark grosgrain band, a short brim snapped down at the front
        y0 = hy - b * 0.55
        G, gd = _new(img); Br = smooth([(hx - a * 1.32, y0 + b * 0.02), (hx, y0 - b * 0.06), (hx + a * 1.32, y0 + b * 0.02), (hx + a * 1.12, y0 + b * 0.2), (hx, y0 + b * 0.26), (hx - a * 1.12, y0 + b * 0.2)], closed=True, n=8)
        gd.polygon(Br, fill=shade(col, 0.9)); W(G, edge=Br + [Br[0]], roll=0.3, lip=0.45, dist=0.1, k=0.5)
        G, gd = _new(img); Cr = smooth([(hx - a * 0.82, y0 + b * 0.02), (hx - a * 0.78, y0 - b * 0.52), (hx - a * 0.3, y0 - b * 0.66), (hx, y0 - b * 0.56), (hx + a * 0.3, y0 - b * 0.66), (hx + a * 0.78, y0 - b * 0.52), (hx + a * 0.82, y0 + b * 0.02)], closed=True, n=8)
        gd.polygon(Cr, fill=col); gd.polygon([(hx - a * 0.83, y0 - b * 0.16), (hx + a * 0.83, y0 - b * 0.16), (hx + a * 0.83, y0 + b * 0.0), (hx - a * 0.83, y0 + b * 0.0)], fill=(40, 30, 28, 255))
        gd.line(smooth([(hx - a * 0.2, y0 - b * 0.6), (hx, y0 - b * 0.42), (hx + a * 0.2, y0 - b * 0.6)], n=6), fill=shade(col, 0.6), width=max(2, int(a * 0.025)))
        W(G, edge=Cr + [Cr[0]], roll=0.32, lip=0.45, dist=0.06, k=0.45); return
    if t == 'scrubcap':                                 # a printed scrub cap gathered at the back, tie ends hanging at one side, a pattern of little white crosses
        y0 = hy - b * 0.42
        G, gd = _new(img); C = smooth([(hx - a * 1.06, y0 + b * 0.05), (hx - a * 1.05, y0 - b * 0.45), (hx - a * 0.5, y0 - b * 0.72), (hx + a * 0.5, y0 - b * 0.72), (hx + a * 1.05, y0 - b * 0.45), (hx + a * 1.06, y0 + b * 0.05)], closed=True, n=8)
        gd.polygon(C, fill=col)
        for i, (u, v) in enumerate([(-0.6, -0.4), (-0.15, -0.55), (0.35, -0.48), (0.75, -0.25), (-0.85, -0.12), (0.05, -0.2), (0.5, -0.08), (-0.4, -0.05)]):
            x, y = hx + u * a, y0 + v * b; r_ = a * 0.05; gd.rectangle((x - r_ * 0.35, y - r_, x + r_ * 0.35, y + r_), fill=(250, 250, 250, 255)); gd.rectangle((x - r_, y - r_ * 0.35, x + r_, y + r_ * 0.35), fill=(250, 250, 250, 255))
        gd.polygon([(hx - a * 1.08, y0 - b * 0.06), (hx + a * 1.08, y0 - b * 0.06), (hx + a * 1.08, y0 + b * 0.06), (hx - a * 1.08, y0 + b * 0.06)], fill=shade(col, 0.82))
        W(G, edge=C + [C[0]], roll=0.3, lip=0.4, dist=0.05, k=0.45)
        return
    return _orig_hat(c, img, rnd)

def head_extras(c, img, rnd):
    a, b, hx, hy, f, lt = c.a, c.b, c.hx, c.hy, c.facing, c.light
    _set(lt, rnd, a)
    W = lambda G, **k: wear(img, G, lt, a, rnd, ink_w=c.ink_w, **k)
    rest = []
    for ex in c.head_extras:
        name, args = (ex, ()) if isinstance(ex, str) else (ex[0], ex[1:])
        col = hexc(args[0]) if args else None
        if name == 'sweatband':                         # a terry sweatband across the forehead
            cc = col or hexc('#e8302a'); G, gd = _new(img); y = hy - b * 0.52
            P = [(hx + a * 1.05 * math.cos(t), y + b * 0.1 * math.sin(t)) for t in np.linspace(math.pi, 2 * math.pi, 24)] + [(hx + a * 1.05 * math.cos(t), y + b * 0.2 + b * 0.1 * math.sin(t)) for t in np.linspace(2 * math.pi, math.pi, 24)]
            gd.polygon(P, fill=cc)
            for k in range(14): x = hx - a * 0.9 + k * a * 0.14; gd.line((x, y + b * 0.0, x, y + b * 0.18), fill=shade(cc, 0.8), width=max(1, int(a * 0.012)))
            W(G, edge=None, roll=0.35, lip=0.4, dist=0.03, k=0.4, clip=c._hm); continue
        rest.append(ex)
    keep = c.head_extras; c.head_extras = rest
    try: _orig_head_extras(c, img, rnd)
    finally: c.head_extras = keep

def prop(c, layer, kind, hand, side, rnd):
    a, lt = c.a, c.light; x, y = hand; iw = c.ink_w * 0.7
    _set(lt, rnd, a)
    G, gd = _new(layer)
    O = lambda P: gd.line(P + [P[0]], fill=INK, width=max(2, int(iw)))
    if kind == 'socket_wrench':                         # a chrome ratchet wrench
        gd.rounded_rectangle((x - a * 0.04, y - a * 0.5, x + a * 0.04, y + a * 0.05), radius=a * 0.03, fill=(206, 210, 218, 255), outline=INK, width=max(2, int(iw)))
        gd.ellipse((x - a * 0.09, y - a * 0.62, x + a * 0.09, y - a * 0.44), fill=(190, 194, 202, 255), outline=INK, width=max(2, int(iw)))
        gd.rounded_rectangle((x - a * 0.045, y - a * 0.12, x + a * 0.045, y + a * 0.06), radius=a * 0.02, fill=(200, 40, 40, 255))
    elif kind == 'big_wrench':                          # a long adjustable wrench, heavy and too big for the job
        gd.line((x, y - a * 0.75, x + side * a * 0.12, y + a * 0.35), fill=INK, width=max(4, int(a * 0.12))); gd.line((x, y - a * 0.75, x + side * a * 0.12, y + a * 0.35), fill=(176, 180, 190, 255), width=max(3, int(a * 0.08)))
        J = [(x - a * 0.16, y - a * 0.92), (x + a * 0.14, y - a * 0.92), (x + a * 0.14, y - a * 0.72), (x + a * 0.04, y - a * 0.72), (x + a * 0.04, y - a * 0.8), (x - a * 0.06, y - a * 0.8), (x - a * 0.06, y - a * 0.68), (x - a * 0.16, y - a * 0.68)]
        gd.polygon(J, fill=(176, 180, 190, 255)); O(J)
    elif kind == 'invoice':                             # a shop invoice: a big $ total circled in red
        P = [(x - a * 0.22, y - a * 0.5), (x + a * 0.22, y - a * 0.5), (x + a * 0.22, y + a * 0.06), (x - a * 0.22, y + a * 0.06)]; gd.polygon(P, fill=(250, 248, 240, 255))
        for k in range(4): gd.line((x - a * 0.16, y - a * 0.42 + k * a * 0.07, x + a * 0.1, y - a * 0.42 + k * a * 0.07), fill=(150, 150, 160, 255), width=max(1, int(a * 0.012)))
        try: fnt = ImageFont.truetype(FONT, max(8, int(a * 0.14)))
        except Exception: fnt = None
        gd.text((x, y - a * 0.08), '$50', fill=(30, 30, 40, 255), font=fnt, anchor='mm'); gd.ellipse((x - a * 0.18, y - a * 0.17, x + a * 0.18, y + a * 0.01), outline=(220, 40, 40, 255), width=max(2, int(a * 0.02))); O(P)
    elif kind == 'handbag':                             # a structured handbag with a gold clasp
        P = [(x - a * 0.24, y - a * 0.05), (x + a * 0.24, y - a * 0.05), (x + a * 0.28, y + a * 0.32), (x - a * 0.28, y + a * 0.32)]; gd.polygon(P, fill=(140, 40, 70, 255))
        gd.arc((x - a * 0.16, y - a * 0.28, x + a * 0.16, y + a * 0.06), 180, 360, fill=(110, 30, 55, 255), width=max(2, int(a * 0.035))); gd.rectangle((x - a * 0.05, y + a * 0.02, x + a * 0.05, y + a * 0.08), fill=(226, 186, 80, 255)); O(P)
    elif kind == 'hanky':                               # a white handkerchief with a lace edge, for the tears
        P = smooth([(x - a * 0.1, y - a * 0.04), (x + a * 0.12, y - a * 0.02), (x + a * 0.3, y + a * 0.38), (x + a * 0.06, y + a * 0.6), (x - a * 0.26, y + a * 0.42)], closed=True, n=6)
        gd.polygon(P, fill=(252, 252, 250, 255))
        gd.line(smooth([(x - a * 0.0, y + a * 0.02), (x - a * 0.04, y + a * 0.3), (x + a * 0.04, y + a * 0.55)], n=6), fill=(212, 212, 222, 255), width=max(2, int(a * 0.03)))
        for k in range(6):
            t = k / 5; px_, py_ = x + a * (0.3 - 0.24 * t), y + a * (0.38 + 0.22 * t); r_ = a * 0.035
            gd.ellipse((px_ - r_, py_ - r_, px_ + r_, py_ + r_), fill=(196, 170, 232, 255))
        fx_, fy_ = x + a * 0.06, y + a * 0.44; gd.ellipse((fx_ - a * 0.04, fy_ - a * 0.04, fx_ + a * 0.04, fy_ + a * 0.04), fill=(220, 90, 130, 255))
        O(P)
    elif kind == 'coffee':                              # a paper coffee cup with a sleeve and a lid
        P = [(x - a * 0.12, y - a * 0.3), (x + a * 0.12, y - a * 0.3), (x + a * 0.09, y + a * 0.08), (x - a * 0.09, y + a * 0.08)]; gd.polygon(P, fill=(250, 250, 248, 255)); gd.polygon([(x - a * 0.11, y - a * 0.16), (x + a * 0.11, y - a * 0.16), (x + a * 0.1, y - a * 0.04), (x - a * 0.1, y - a * 0.04)], fill=(170, 110, 60, 255))
        gd.rounded_rectangle((x - a * 0.14, y - a * 0.36, x + a * 0.14, y - a * 0.29), radius=a * 0.02, fill=(60, 60, 66, 255)); O(P)
    elif kind == 'donutbox':                            # a pink donut box, lid open, glazed donuts with sprinkles
        P = [(x - a * 0.36, y - a * 0.12), (x + a * 0.36, y - a * 0.12), (x + a * 0.36, y + a * 0.06), (x - a * 0.36, y + a * 0.06)]; gd.polygon(P, fill=(240, 140, 170, 255))
        for k in range(3): cx_ = x - a * 0.22 + k * a * 0.22; gd.ellipse((cx_ - a * 0.1, y - a * 0.2, cx_ + a * 0.1, y - a * 0.04), fill=[(250, 200, 220, 255), (120, 70, 40, 255), (250, 230, 160, 255)][k], outline=INK); gd.ellipse((cx_ - a * 0.03, y - a * 0.14, cx_ + a * 0.03, y - a * 0.1), fill=(240, 140, 170, 255))
        O(P)
    elif kind == 'sandwich':                            # a fat deli sandwich: bread, lettuce, tomato, cheese
        for k, (dy, h_, colr) in enumerate(((0.06, 0.07, (222, 176, 110, 255)), (0.0, 0.03, (90, 170, 60, 255)), (-0.03, 0.03, (220, 60, 50, 255)), (-0.06, 0.03, (250, 210, 70, 255)), (-0.13, 0.07, (222, 176, 110, 255)))):
            P = [(x - a * 0.3, y + a * dy - a * h_ / 2), (x + a * 0.3, y + a * dy - a * h_ / 2), (x + a * 0.28, y + a * dy + a * h_ / 2), (x - a * 0.28, y + a * dy + a * h_ / 2)]; gd.rounded_rectangle((x - a * 0.3, y + a * dy - a * h_, x + a * 0.3, y + a * dy + a * h_ * 0.4), radius=a * 0.03, fill=colr, outline=INK, width=max(1, int(iw * 0.6)))
    elif kind == 'phone_review':                        # a phone showing a one-star review
        P = (x - a * 0.14, y - a * 0.46, x + a * 0.14, y + a * 0.02); gd.rounded_rectangle(P, radius=a * 0.04, fill=(24, 26, 32, 255), outline=INK, width=max(2, int(iw)))
        gd.rounded_rectangle((P[0] + a * 0.025, P[1] + a * 0.04, P[2] - a * 0.025, P[3] - a * 0.04), radius=a * 0.02, fill=(250, 250, 250, 255))
        for k in range(5): cx_ = x - a * 0.08 + k * a * 0.04; gd.regular_polygon((cx_, y - a * 0.34, a * 0.018), 5, fill=(250, 190, 30, 255) if k == 0 else (200, 200, 205, 255))
        for k in range(3): gd.line((x - a * 0.08, y - a * 0.24 + k * a * 0.05, x + a * 0.08, y - a * 0.24 + k * a * 0.05), fill=(120, 120, 130, 255), width=max(1, int(a * 0.012)))
    else:
        return _orig_prop(c, layer, kind, hand, side, rnd)
    wear(layer, G, lt, a, rnd, roll=0.3, lip=0.4, shadow=False, ink_w=c.ink_w * 0.8)

CW.garment, CW.hat, CW.head_extras, CW.prop = garment, hat, head_extras, prop

# ---------- story-local arm poses: 'scratch' (hand on the head), 'phone' (reading a phone), 'wipe' (dabbing an eye) ----------
import crabey_character as CC
_orig_arm = CC.Crabey._arm
def _arm(self, d, side, pose, rnd):
    if pose not in ('scratch', 'phone', 'wipe'): return _orig_arm(self, d, side, pose, rnd)
    a, b = self.a, self.b
    sx, sy = self._shoulder(side)
    if pose == 'scratch': el = (sx + side * a * 0.95, sy - a * 0.35); hand = (self.hx + side * a * 0.35, self.hy - self.b * 0.92)
    elif pose == 'wipe': el = (sx + side * a * 0.7, sy + a * 0.25); hand = (self.hx + side * a * 0.5, self.hy + self.b * 0.12)
    else: el = (sx + side * a * 0.55, sy + a * 0.55); hand = (self.hx + self.facing * a * 0.35 + side * a * 0.3, sy + a * 0.22)
    stroke(d, [(sx, sy), el, hand], self.lw, rnd, taper=False, light=self.light)
    r = self.lw * 1.05
    prop = self.props.get('R' if side > 0 else 'L')
    if prop: self._prop(d, prop, hand, side, rnd)
    d = ImageDraw.Draw(self._layer)
    d.ellipse((hand[0] - r, hand[1] - r, hand[0] + r, hand[1] + r), fill=INK)
CC.Crabey._arm = _arm
