"""Character choreography -> sprite PNG sequences + per-frame meta (anchors, crab placement).

usage: python3 anim.py OUTDIR [shot ...] [--preview f1,f2]
"""
import sys, os, json, math, hashlib, random
from multiprocessing import Pool
from chars import Captain, Pip, Crab
from shots import SHOTS, shot, render_range, U, char_pos
from layout import *

PX = 240          # pixels per head-width unit in the sprite PNGs
CAP, PIP, CRAB = Captain(), Pip(), Crab()


# ------------------------------------------------------------------ tracks & motion helpers
def E(kind, t):
    t = max(0.0, min(1.0, t))
    if kind == 'lin':
        return t
    if kind == 'io':
        return t * t * (3 - 2 * t)
    if kind == 'out':
        return 1 - (1 - t) ** 3
    if kind == 'in':
        return t ** 3
    if kind == 'back':        # overshoot then settle (pops, landings)
        c = 1.9
        return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2
    if kind == 'soft':
        return 1 - (1 - t) ** 2
    if kind == 'step':
        return 0.0 if t < 1 else 1.0
    return t


def track(keys, f):
    """keys: [(frame, value, ease)] ; value number / tuple"""
    if f <= keys[0][0]:
        return keys[0][1]
    for a, b in zip(keys, keys[1:]):
        if a[0] <= f < b[0]:
            u = E(b[2] if len(b) > 2 else 'io', (f - a[0]) / (b[0] - a[0]))
            va, vb = a[1], b[1]
            if isinstance(va, tuple):
                return tuple(va[i] + (vb[i] - va[i]) * u for i in range(len(va)))
            return va + (vb - va) * u
    return keys[-1][1]


def step(keys, f):
    """step track (faces are swapped on the accent frame, not tweened)"""
    v = keys[0][1]
    for k in keys:
        if f >= k[0]:
            v = k[1]
    return v


def pop(f, f0, amt=0.07):
    """head pop on the accent frame: x1.07 and lift 5 % head width over 2 f, settle x0.98 over 5 f, back to 1"""
    d = f - f0
    if d < 0 or d > 14:
        return 1.0, 0.0
    if d < 2:
        k = (d + 1) / 2
        return 1 + amt * k, 0.05 * k
    if d < 7:
        k = (d - 2) / 5
        return 1 + amt + (-0.02 - amt) * E('out', k), 0.05 * (1 - E('io', k))
    k = (d - 7) / 7
    return 0.98 + 0.02 * E('io', k), 0.0


def nod_curve(f, f0, depth=0.08, kind='small'):
    d = f - f0
    if d < 0:
        return 0.0
    if kind == 'small':                     # -8 % over 10 f, back over 8
        if d < 10:
            return depth * E('io', d / 10)
        if d < 18:
            return depth * (1 - E('io', (d - 10) / 8))
        return 0.0
    # emphatic: -17 % over 9, hold 6, up 6, rebound 50 %
    if d < 9:
        return 0.17 * E('in', d / 9)
    if d < 15:
        return 0.17
    if d < 21:
        return 0.17 * (1 - E('out', (d - 15) / 6))
    if d < 27:
        return -0.085 * math.sin(math.pi * (d - 21) / 6)
    return 0.0


def sag(f, f0, dur=16, depth=0.08):
    d = f - f0
    return 0.0 if d < 0 else depth * E('soft', min(1, d / dur))


def blinker(seed, f, extra=()):
    rnd = random.Random(seed)
    t = rnd.randint(20, 60)
    times = []
    while t < 2000:
        times.append(t); t += rnd.randint(62, 118)
    times += list(extra)
    for t0 in times:
        d = f - t0
        if d == 0:
            return 0.55
        if 1 <= d <= 2:
            return 1.0
    return 0.0


def wiggle(f, seed, amp=1.0, speed=0.3):
    """rough, uneven secondary wiggle (never a clean sine)"""
    r = random.Random(seed)
    a1, a2, a3 = r.uniform(0, 6), r.uniform(0, 6), r.uniform(0, 6)
    return amp * (0.55 * math.sin(f * speed + a1) + 0.3 * math.sin(f * speed * 2.31 + a2) + 0.15 * math.sin(f * speed * 4.7 + a3))


def react(g, f, f0, face, prev, amt=0.07, sweat_at=None):
    """reaction timing: sweat drop t-4, squeeze t-2..t-1, new face + head pop at t"""
    if f0 - 2 <= f < f0:
        g['expr'] = {'squeeze': 1}
    elif f >= f0:
        g['expr'] = face
    else:
        g['expr'] = prev
    s, l = pop(f, f0, amt)
    g['head_scale'] = g.get('head_scale', 1.0) * s
    g['head_lift'] = g.get('head_lift', 0.0) + l
    if sweat_at is not None and f0 - 4 <= f <= f0 + 6:
        k = (f - (f0 - 4)) / 10
        g['sweat'] = sweat_at[0], sweat_at[1] + 0.15 * k, 1.0
    return g


def walk_front(g, f, f0, who, stride=0.13):
    """walking toward camera: 11 f per step, feet lift alternately, head bob ~23 % head width, rock, sway"""
    p = (f - f0) / 22.0
    s = math.sin(2 * math.pi * p)
    leg = 0.98 if who == 'captain' else 0.88
    g['legs'] = {-1: (-0.2 + 0.02 * s, -max(0.0, s) * stride), 1: (0.2 + 0.02 * s, -max(0.0, -s) * stride)}
    g['bob'] = 0.115 * abs(s) - 0.02          # lowest at contact (s = 0)
    g['rock'] = 5.5 * math.sin(2 * math.pi * p + 0.4)
    g['sway'] = 0.045 * s
    g['head_tilt'] = -2.0 * math.sin(2 * math.pi * p + 1.2)
    return p


def tails(f, seed=3):
    return wiggle(f, seed, 0.18, 0.35)


# ------------------------------------------------------------------ captain poses
REST = {}
L_CAP = (-0.6, -0.55)


def cap_base(f, light, **kw):
    g = dict(yaw=0.3, expr={'neutral': 1}, light=light, blink=blinker(11, f))
    g.update(kw)
    return g


def shovel_arms(h1, ang, sand=0, near=-1, L=1.5, grip=0.1):
    """near hand at the top of the handle, far hand lower on the shaft"""
    a = math.radians(ang)
    d = (math.cos(a), math.sin(a))
    top = (h1[0] - d[0] * L * grip, h1[1] - d[1] * L * grip)
    h2 = (top[0] + d[0] * L * 0.42, top[1] + d[1] * L * 0.42)
    return {near: dict(t=h1, bend=1, prop='shovel', prop_ang=ang, prop_len=L, grip=grip, sand=sand),
            -near: dict(t=h2, bend=-1)}


DIG_KEYS = [  # (offset from raise frame, near-hand, shovel angle, rock, crouch, ease)
    (-6, (0.05, -1.72), 68, 0.0, 0.0, 'io'),
    (0, (-0.08, -2.08), 30, -6.0, 0.0, 'out'),       # raise (anticipation)
    (8, (0.26, -1.42), 74, 10.0, 0.28, 'in'),        # strike (fast)
    (14, (0.12, -1.66), 58, 6.0, 0.18, 'out'),       # lever
    (19, (-0.02, -1.9), 20, 0.0, 0.08, 'io'),
    (23, (-0.22, -2.28), -140, -9.0, 0.0, 'out'),    # throw over the shoulder (release)
    (29, (0.05, -1.72), 68, 0.0, 0.0, 'io'),         # ready again
]


def dig_pose(f, raises):
    """returns (h1, ang, rock, crouch, sand) for frame f given the raise frames of each dig"""
    keys = []
    for r in raises:
        for off, h, a, rk, cr, ez in DIG_KEYS:
            keys.append((r + off, (h[0], h[1], a, rk, cr), ez))
    keys.sort(key=lambda k: k[0])
    v = track(keys, f)
    sand = 0
    for r in raises:
        if r + 10 <= f < r + 23:
            sand = 1
    return (v[0], v[1]), v[2], v[3], v[4], sand


# ------------------------------------------------------------------ per shot choreography
def pose(sname, who, f):
    s = shot(sname)
    if sname == 's01_cove':
        if who == 'captain':
            return cap_base(f, L_CAP, yaw=0.6, expr={'determined': 1},
                            arms={-1: dict(t=(0.28, -2.47), bend=1, prop='spyglass', prop_ang=-4), 1: dict(t=(0.62, -2.42), bend=-1)})
        return dict(yaw=0.25, expr={'happy': 1}, light=L_CAP, blink=blinker(23, f), map=dict(c=(0.0, -1.42), open=1),
                    arms={1: dict(t=(0.46, -1.45), bend=1), -1: dict(t=(-0.46, -1.45), bend=-1)}, tails=tails(f))

    if sname == 's02_deck':
        if who == 'captain':
            g = cap_base(f, L_CAP, yaw=0.62)
            # spyglass held down at her side, then raised (dip anticipation, arc up with overshoot) to her good eye
            t_rest, ang_rest = (-0.32, -1.02), 82
            kh = [(131, t_rest + (ang_rest,), 'io'), (160, t_rest + (ang_rest,), 'io'), (163, (-0.3, -0.96, 88), 'io'),
                  (172, (0.31, -2.5, -10), 'back'), (178, (0.28, -2.47, -4), 'io')]
            hx, hy, ang = track(kh, f)
            far = track([(131, (0.36, -0.98), 'io'), (166, (0.36, -0.98), 'io'), (176, (0.62, -2.42), 'out')], f)
            g['arms'] = {-1: dict(t=(hx, hy), bend=1 if f > 165 else -1, prop='spyglass', prop_ang=ang), 1: dict(t=far, bend=-1)}
            g['expr'] = step([(131, {'smug': 1}), (150, {'determined': 0.6, 'smug': 0.4}), (174, {'determined': 0.7, 'suspicious': 0.3})], f)
            g['blink'] = blinker(11, f, extra=(158,))
            g['head_tilt'] = track([(131, 0.0), (170, 0.0), (176, -3.0, 'out')], f)
            if f >= 176:
                g['blink'] = 0.0
            return g
        g = dict(yaw=0.28, light=L_CAP, blink=blinker(23, f), tails=tails(f), map=dict(c=(0.0, -1.42), open=1),
                 arms={1: dict(t=(0.46, -1.45), bend=1), -1: dict(t=(-0.46, -1.45), bend=-1)})
        g['expr'] = step([(131, {'happy': 1}), (180, {'delighted': 0.5, 'happy': 0.5})], f)
        # lifts the map up proudly at 140 (anticipation dip, overshoot)
        my = track([(131, -1.42), (138, -1.34), (146, -1.62, 'back'), (152, -1.56, 'io')], f)
        g['map']['c'] = (0.0, my)
        g['arms'] = {1: dict(t=(0.46, my - 0.03), bend=1), -1: dict(t=(-0.46, my - 0.03), bend=-1)}
        g['rock'] = track([(131, 0.0), (176, 0.0), (190, 6.0, 'out')], f)       # leans toward the captain
        g['look'] = (0.6, -0.2) if f > 170 else (0.3, 0.0)
        return g

    if sname == 's04_deck2':
        if who == 'captain':
            g = cap_base(f, (0.55, -0.6))
            g['yaw'] = track([(315, -0.62), (338, -0.62), (344, 0.32, 'out')], f)           # real turn toward Pip
            react(g, f, 344, {'delighted': 1}, {'determined': 0.6, 'suspicious': 0.4}, sweat_at=None)
            if f >= 362:
                g['expr'] = {'smug': 0.5, 'delighted': 0.5}
            # spyglass lowered; at 350 she points it at the island (screen left) with her left arm
            pt = track([(315, (-0.4, -1.0), 'io'), (346, (-0.4, -1.0), 'io'), (349, (-0.36, -0.92), 'io'), (357, (-1.0, -2.0), 'back'), (395, (-0.98, -2.02), 'io')], f)
            ang = track([(315, 82.0), (346, 82.0), (357, -160.0, 'back')], f)
            near = 1 if g['yaw'] < 0 else -1
            g['arms'] = {-1: dict(t=pt, bend=1, prop='spyglass', prop_ang=ang, front=True), 1: dict(t=(0.42, -1.0), bend=-1)}
            g['blink'] = blinker(11, f, extra=(341,))
            g['head_tilt'] = track([(315, 0.0), (346, 0.0), (352, -4.0, 'out')], f)
            return g
        g = dict(yaw=-0.32, light=(0.55, -0.6), blink=blinker(23, f, extra=(345,)), tails=tails(f))
        g['expr'] = step([(315, {'happy': 1}), (352, {'surprised': 0.4, 'happy': 0.6}), (368, {'determined': 1})], f)
        s_, l_ = pop(f, 352)
        g['head_scale'], g['head_lift'] = s_, l_
        g['nod'] = nod_curve(f, 368, kind='emphatic')
        # fist pump: anticipation down, punch up, settle
        fp = track([(315, (0.42, -1.0)), (366, (0.42, -1.0)), (370, (0.44, -0.9)), (376, (0.38, -2.6), 'back'), (392, (0.4, -2.5), 'io')], f)
        g['arms'] = {1: dict(t=fp, bend=-1), -1: dict(t=(-0.45, -1.42), bend=-1)}
        g['map'] = dict(c=(-0.42, -1.25), open=0.08, rot=80, w=0.7)
        g['look'] = (-0.6, -0.2)
        g['tails'] = tails(f) + (0.3 * math.sin((f - 368) * 0.5) * math.exp(-(f - 368) / 14) if f > 368 else 0)
        return g

    if sname == 's05_jetty':
        from shots import JETTY_WALK
        a, b = JETTY_WALK
        if who == 'captain':
            g = cap_base(f, (0.5, -0.65), yaw=0.12, expr={'determined': 1})
            if a <= f <= b:
                p = walk_front(g, f, a, who)
                sw = math.sin(2 * math.pi * p)
            else:
                sw = 0
            g['arms'] = {-1: dict(t=(-0.05, -2.02), bend=1, prop='shovel', prop_ang=-58, prop_len=1.45, grip=0.42),
                         1: dict(t=(0.42 + 0.05 * sw, -1.0 - 0.06 * sw), bend=-1)}
            g['expr'] = step([(417, {'determined': 1}), (500, {'smug': 0.5, 'determined': 0.5}), (596, {'determined': 1})], f)
            return g
        g = dict(yaw=-0.1, light=(0.5, -0.65), blink=blinker(23, f), expr={'happy': 1})
        if a + 6 <= f <= b + 6:
            p = walk_front(g, f, a + 6, who)
            sw = math.sin(2 * math.pi * p)
        else:
            sw = 0
        g['arms'] = {1: dict(t=(0.4 - 0.05 * sw, -0.95 + 0.07 * sw), bend=-1), -1: dict(t=(-0.4 + 0.05 * sw, -0.95 - 0.07 * sw), bend=1)}
        g['map'] = dict(c=(-0.42 + 0.05 * sw, -0.92 - 0.07 * sw), open=0.08, rot=80, w=0.7)
        g['tails'] = tails(f) + 0.15 * sw
        g['expr'] = step([(417, {'happy': 1}), (520, {'delighted': 1}), (560, {'happy': 1})], f)
        g['look'] = (0.4, -0.3)
        return g

    if sname in ('s06_dig', 's07_pit'):
        raises = [d[0] for d in s['digs']]
        if who == 'captain':
            g = cap_base(f, (-0.4, -0.62), yaw=0.62)
            h1, ang, rk, cr, sand = dig_pose(f, raises)
            g['arms'] = shovel_arms(h1, ang, sand)
            g['rock'], g['crouch'] = rk, cr
            if sname == 's06_dig':
                g['expr'] = step([(607, {'suspicious': 1}), (652, {'determined': 1}), (700, {'determined': 0.6, 'tired': 0.4}),
                                  (765, {'tired': 0.6, 'determined': 0.4})], f)
                g['nod'] = nod_curve(f, 653, kind='small')
                g['sweat'] = (0.38, -2.75 + 0.002 * ((f - 760) % 30), 0.9) if f > 760 else None
            else:
                # last strike hits wood: CLUNK at 866 (sweat t-4, squeeze, pop)
                react(g, f, 866, {'surprised': 1}, {'tired': 0.5, 'determined': 0.5}, sweat_at=(0.4, -2.75))
                if f >= 884:
                    g['expr'] = {'delighted': 0.6, 'surprised': 0.4}
                    s_, l_ = pop(f, 884, 0.05); g['head_scale'] *= s_; g['head_lift'] += l_
                if f >= 866:      # the shovel stops dead in the hole and stays there
                    h1, ang = (0.26, -1.42), 74
                    g['arms'] = shovel_arms(h1, ang, 0); g['rock'] = track([(866, 12.0), (872, 4.0, 'out')], f); g['crouch'] = 0.2
                g['look'] = (0.5, 0.6) if f > 870 else (0.3, 0.3)
            return g
        g = dict(yaw=-0.45, light=(-0.4, -0.62), blink=blinker(23, f), tails=tails(f))
        if sname == 's06_dig':
            g['expr'] = step([(607, {'confused': 1}), (648, {'surprised': 0.3, 'happy': 0.7}), (700, {'happy': 1}),
                              (735, {'tired': 0.5, 'neutral': 0.5}), (790, {'happy': 0.6, 'tired': 0.4})], f)
            g['head_tilt'] = track([(607, 0.0), (618, 8.0, 'out'), (645, 8.0), (650, 0.0, 'out')], f)
            s_, l_ = pop(f, 648); g['head_scale'], g['head_lift'] = s_, l_
            # reads the map (back toward camera), then points at the X spot: anticipation, point, settle
            pt = track([(607, (-0.3, -1.45)), (646, (-0.3, -1.45)), (649, (-0.25, -1.35)), (655, (-1.05, -1.15), 'back'), (690, (-1.0, -1.18)),
                        (698, (-0.42, -1.0), 'io')], f)
            g['arms'] = {-1: dict(t=pt, bend=1), 1: dict(t=(0.35, -1.45), bend=-1)}
            if f < 650:
                g['map'] = dict(c=(0.0, -1.48), open=1, back=True)
                g['arms'] = {-1: dict(t=(-0.46, -1.48), bend=-1), 1: dict(t=(0.46, -1.48), bend=1)}
            else:
                g['map'] = dict(c=(0.36, -1.3), open=0.08, rot=80, w=0.7)
            g['look'] = (-0.5, 0.3)
        else:
            react(g, f, 868, {'surprised': 1}, {'happy': 0.6, 'tired': 0.4}, sweat_at=(-0.4, -2.6))
            if f >= 880:
                g['expr'] = {'delighted': 1}
                g['bob'] = 0.12 * abs(math.sin((f - 880) * 0.32)) * max(0, 1 - (f - 880) / 40)     # hops with joy
            arms_up = track([(831, 0.0), (870, 0.0), (876, 1.0, 'back')], f)
            g['arms'] = {-1: dict(t=(-0.42 - 0.3 * arms_up, -1.0 - 1.4 * arms_up), bend=1), 1: dict(t=(0.42 + 0.3 * arms_up, -1.0 - 1.4 * arms_up), bend=-1)}
            g['look'] = (-0.4, 0.6)
        return g

    if sname == 's08_hole':
        reach = track([(927, 0.0), (982, 0.0), (986, -0.1), (996, 1.0, 'out')], f)
        if who == 'captain':
            g = cap_base(f, (0.0, 0.7), yaw=0.22, expr={'delighted': 1}, look=(0.1, 0.9))
            g['expr'] = step([(927, {'delighted': 1}), (960, {'smug': 0.5, 'delighted': 0.5})], f)
            g['arms'] = {-1: dict(t=(-0.45 + 0.25 * reach, -1.0 - 0.9 * reach), bend=1), 1: dict(t=(0.45 - 0.25 * reach, -1.0 - 0.9 * reach), bend=-1)}
            g['rock'] = 0
            return g
        g = dict(yaw=-0.25, light=(0.0, 0.7), blink=blinker(23, f), tails=tails(f) + 0.2, expr={'delighted': 1}, look=(-0.1, 0.9))
        g['arms'] = {-1: dict(t=(-0.42, -1.0 - 1.2 * min(1, max(0, (f - 940) / 8))), bend=1), 1: dict(t=(0.42, -1.0 - 1.2 * min(1, max(0, (f - 944) / 8))), bend=-1)}
        g['talk'] = 0.25 * abs(math.sin(f * 1.3)) if 945 < f < 975 else 0.0
        return g

    if sname == 's09_chest':
        if who == 'captain':
            g = cap_base(f, (0.15, -0.8), yaw=-0.4, crouch=1.0)
            lid = s['lid_open']; pinch = s['pinch']
            # hands on the lid, squeeze down (anticipation), throw it open, hands up
            hl = track([(1007, (-0.75, -1.2)), (1034, (-0.75, -1.2)), (1039, (-0.72, -1.1)), (1046, (-0.8, -2.5), 'back'),
                        (1068, (-0.78, -2.45)), (1076, (-0.62, -1.3), 'io'), (1100, (-0.38, -1.38)), (1106, (-1.0, -2.6), 'out')], f)
            hr = track([(1007, (-0.45, -1.15)), (1035, (-0.45, -1.15)), (1040, (-0.42, -1.05)), (1048, (0.8, -2.5), 'back'),
                        (1069, (0.78, -2.45)), (1078, (-0.3, -1.25), 'io'), (1100, (0.4, -1.38)), (1107, (1.05, -2.5), 'out')], f)
            g['arms'] = {-1: dict(t=hl, bend=1, front=True), 1: dict(t=hr, bend=-1, front=True)}
            prev = {'smug': 1}
            g['expr'] = step([(1007, {'smug': 1}), (1041, {'delighted': 1}), (1060, {'confused': 1}), (1080, {'smug': 0.7, 'happy': 0.3})], f)
            for t0 in (1041, 1060):
                s_, l_ = pop(f, t0); g['head_scale'] = g.get('head_scale', 1) * s_; g['head_lift'] = g.get('head_lift', 0) + l_
            g['look'] = (0.0, 0.9) if 1050 <= f < 1100 else (0.0, 0.2)
            g['head_tilt'] = track([(1007, 0.0), (1058, 0.0), (1063, -8.0, 'out'), (1078, -8.0), (1084, 0.0, 'io')], f)
            # leans in close to the crab
            g['nod'] = track([(1007, 0.0), (1080, 0.0), (1094, 0.16, 'io'), (1104, 0.16), (1110, -0.05, 'out')], f)
            if f >= pinch - 2:
                react(g, f, pinch, {'pain': 1}, g['expr'], amt=0.09, sweat_at=(0.3, -2.4))
                g['red_nose'] = f >= pinch
            # hat flies off on the pinch (it lands back on her head in the next shot)
            if f >= pinch:
                d = f - pinch
                g['hat'] = dict(dx=0.25 * d / 14, dy=-1.6 * E('out', min(1, d / 14)), rot=-25 * E('out', min(1, d / 14)))
            return g
        g = dict(yaw=0.35, light=(0.15, -0.8), blink=blinker(23, f), tails=tails(f))
        g['expr'] = step([(1007, {'happy': 1}), (1043, {'delighted': 1}), (1062, {'confused': 1}), (1084, {'suspicious': 0.6, 'happy': 0.4}),
                          (1108, {'surprised': 1}), (1113, {'laugh': 1})], f)
        for t0 in (1043, 1062, 1108):
            s_, l_ = pop(f, t0); g['head_scale'] = g.get('head_scale', 1) * s_; g['head_lift'] = g.get('head_lift', 0) + l_
        g['head_tilt'] = track([(1007, 0.0), (1060, 0.0), (1066, 9.0, 'out'), (1084, 9.0), (1090, 0.0)], f)
        g['arms'] = {-1: dict(t=(-0.42, -1.3), bend=1), 1: dict(t=(0.44, -1.3), bend=-1)}
        g['look'] = (0.6, 0.6) if f < 1100 else (0.8, 0.1)
        g['rock'] = track([(1007, 0.0), (1048, 0.0), (1056, 7.0, 'out'), (1100, 7.0), (1108, -2.0, 'out')], f)
        return g

    if sname == 's10_flail':
        if who == 'captain':
            g = cap_base(f, (0.2, -0.75), yaw=0.18)
            g['expr'] = step([(1115, {'pain': 1}), (1160, {'angry': 0.6, 'pain': 0.4}), (1196, {'angry': 1}), (1226, {'tired': 0.5, 'angry': 0.5})], f)
            g['red_nose'] = True
            # flailing arms: irregular, alternating, overlapping
            k = max(0.0, min(1.0, (1196 - f) / 10))
            a1 = wiggle(f, 4, 1.0, 0.55); a2 = wiggle(f + 7, 9, 1.0, 0.6)
            g['arms'] = {-1: dict(t=(-0.75 + 0.25 * a1 * k, -2.2 * k - 1.0 * (1 - k) + 0.35 * a2 * k), bend=1),
                         1: dict(t=(0.75 - 0.25 * a2 * k, -2.3 * k - 1.0 * (1 - k) + 0.35 * a1 * k), bend=-1)}
            if f >= 1196:
                g['arms'] = {-1: dict(t=(-0.38, -1.55), bend=1), 1: dict(t=(0.15, -1.6), bend=-1)}    # fists clenched
            g['bob'] = 0.16 * abs(math.sin((f - 1119) * 0.33)) * k
            g['rock'] = 7 * wiggle(f, 2, 1.0, 0.3) * k
            g['look'] = (0.0, 0.5) if f >= 1196 else (0.2, -0.2)
            g['blink'] = blinker(11, f)
            # hat falls back down onto her head over ~26 frames, rocking unevenly, lands askew then settles
            d = f - 1119
            if d < 26:
                t = d / 26
                g['hat'] = dict(dx=0.25 * (1 - t) + 0.12 * wiggle(f, 7, 1, 0.5) * (1 - t), dy=-1.6 * (1 - E('in', t)), rot=-25 * (1 - t) + 18 * wiggle(f, 5, 1, 0.45) * (1 - t))
            elif d < 40:
                t = (d - 26) / 14
                g['hat'] = dict(dx=0.0, dy=0.03 * math.sin(t * math.pi) * (1 - t), rot=10 * (1 - E('out', t)))
            else:
                g['hat'] = dict(rot=0.0)
            if f >= 1196:
                g['nod'] = nod_curve(f, 1198, kind='emphatic')
            return g
        g = dict(yaw=-0.42, light=(0.2, -0.75), blink=blinker(23, f), tails=tails(f) + 0.2 * math.sin(f * 0.4))
        g['expr'] = {'laugh': 1}
        g['talk'] = 0.0
        g['expr'] = {'laugh': 1} if (f // 3) % 3 else {'delighted': 1}
        g['rock'] = 11 + 3 * wiggle(f, 13, 1.0, 0.5)
        g['bob'] = 0.03 * abs(math.sin(f * 0.6))
        pt = track([(1115, (-0.3, -1.2)), (1165, (-0.3, -1.2)), (1168, (-0.25, -1.1)), (1176, (-1.1, -1.95), 'back'), (1206, (-1.05, -1.9)), (1214, (-0.3, -1.2), 'io')], f)
        g['arms'] = {-1: dict(t=pt, bend=1), 1: dict(t=(0.1, -1.38), bend=-1)}
        if f >= 1226:
            g['expr'] = {'happy': 1}; g['rock'] = track([(1226, 11.0), (1236, 2.0, 'out')], f)
        g['look'] = (-0.7, 0.0)
        return g

    if sname in ('s11_night', 's12_finale'):
        if who == 'captain':
            g = cap_base(f, (0.45, -0.45), yaw=-0.3, bandage=True, red_nose=True, bob=0.12)
            g['legs'] = {-1: (-0.12, -0.04 + 0.04 * max(0, math.sin((f - 1380) * 0.25)) * (1 if f > 1380 else 0)), 1: (0.2, -0.06)}
            g['arms'] = {-1: dict(t=(0.12, -1.62), bend=1, front=True), 1: dict(t=(-0.1, -1.58), bend=-1)}       # arms crossed
            g['expr'] = step([(1247, {'tired': 0.6, 'angry': 0.4}), (1290, {'tired': 1}), (1352, {'suspicious': 1}), (1392, {'tired': 0.6, 'happy': 0.4})], f)
            g['nod'] = sag(f, 1290, 16, 0.08) * (1 if f < 1350 else max(0, 1 - (f - 1350) / 8))
            g['look'] = (0.1, -1.0) if 1352 <= f < 1392 else (-0.4, 0.2)
            if 1352 <= f:
                s_, l_ = pop(f, 1352, 0.04); g['head_scale'], g['head_lift'] = s_, l_
            g['head_tilt'] = track([(1247, 0.0), (1350, 0.0), (1356, -6.0, 'out'), (1388, -6.0), (1396, 0.0)], f)
            g['blink'] = blinker(11, f, extra=(1288, 1350, 1394))
            return g
        g = dict(yaw=0.35, light=(-0.6, -0.4), blink=blinker(23, f), tails=tails(f))
        gig = 1330 <= f < 1372
        g['expr'] = step([(1247, {'happy': 1}), (1330, {'laugh': 1}), (1372, {'happy': 1}), (1400, {'delighted': 0.5, 'happy': 0.5})], f)
        hand = track([(1247, (-0.42, -1.0)), (1326, (-0.42, -1.0)), (1330, (-0.46, -0.92)), (1338, (0.02, -2.05), 'back'), (1368, (0.02, -2.05)), (1376, (-0.42, -1.0), 'io')], f)
        g['arms'] = {-1: dict(t=hand, bend=1, front=True), 1: dict(t=(0.44, -1.0), bend=-1)}
        g['rock'] = (4 * math.sin((f - 1330) * 0.9) * max(0, 1 - (f - 1330) / 42)) if gig else 0.0
        s_, l_ = pop(f, 1330); g['head_scale'], g['head_lift'] = s_, l_
        g['look'] = (0.7, -0.3) if 1310 < f < 1400 else (0.6, 0.0)
        return g
    raise KeyError(sname)


# ------------------------------------------------------------------ crab
def crab_pose(sname, f):
    """returns (pose, placement) for the crab or None. placement: dict(mode='world', p) |
    dict(mode='attach', to, anchor, hang=bool) | dict(mode='jump', p, to, anchor, t, h)"""
    s = shot(sname)
    if sname == 's09_chest':
        lid = s['lid_open']; pinch = s['pinch']
        if f < lid + 2:
            return None
        cz = ground_h(*CHEST_OPEN)
        c, sn = math.cos(CHEST_OPEN_ROT), math.sin(CHEST_OPEN_ROT)
        inside = (CHEST_OPEN[0] + 0.12 * c - 0.02 * sn, CHEST_OPEN[1] + 0.12 * sn + 0.02 * c, cz + 0.445)
        g = dict(expr='neutral', coin=f < pinch - 4, light=(0.15, -0.8), face=1, look=(0.5, -0.5))
        g['expr'] = step([(lid, 'neutral'), (1068, 'angry'), (1088, 'angry')], f)
        g['claw_up'] = track([(lid, 0.0), (1086, 0.0), (1090, 0.6, 'back')], f)
        g['claw_open'] = track([(lid, 0.2), (1088, 0.2), (1092, 1.0, 'out'), (pinch - 1, 1.0), (pinch, 0.05, 'in')], f)
        g['legs'] = f * 0.5
        if f < pinch - 6:
            sq = track([(lid, 1.0), (pinch - 9, 1.0), (pinch - 6, 0.0)], f)
            return g, dict(mode='world', p=inside, squash=1.0 if f < pinch - 9 else 0.8)
        if f < pinch:
            t = (f - (pinch - 6)) / 6
            g['claw_up'] = 1.0
            return g, dict(mode='jump', p=inside, to='captain', anchor='nose', t=E('out', t), h=0.35, face=1)
        g['claw_up'] = 1.0; g['claw_open'] = 0.0
        g['lift'] = 0.0
        return g, dict(mode='attach', to='captain', anchor='nose', hang=True, swing=wiggle(f, 3, 8, 0.5), face=1)
    if sname == 's10_flail':
        g = dict(expr='angry' if f < 1205 else 'smug', claw_up=1.0, claw_open=0.0, light=(0.2, -0.75), face=-1, legs=f * 0.9)
        return g, dict(mode='attach', to='captain', anchor='nose', hang=True, swing=wiggle(f, 3, 14, 0.55))
    if sname == 's11_night':
        cu = track([(1247, 0.0), (1306, 0.0), (1309, -0.1), (1314, 0.9, 'back')], f)
        if f > 1314:
            cu = 0.75 + 0.2 * math.sin((f - 1314) * 0.55) * max(0, 1 - (f - 1314) / 30)     # waving, fading out unevenly
        g = dict(expr=step([(1247, 'smug'), (1352, 'neutral'), (1376, 'smug')], f), hat=True, coin=True, claw_up=cu, claw_open=0.5,
                 light=(-0.6, -0.4), face=1 if f < 1352 else -1, look=(0.0, 0.5) if 1352 <= f < 1376 else (0.4, 0.0), legs=0.0)
        return g, dict(mode='attach', to='captain', anchor='hat_top', hang=False)
    return None


# ------------------------------------------------------------------ rendering
def _key(d):
    return hashlib.md5(json.dumps(d, sort_keys=True, default=str).encode()).hexdigest()[:16]


def render_one(job):
    who, g, path, cache_dir = job
    k = _key((who, g))
    cpath = os.path.join(cache_dir, k + '.png')
    akey = os.path.join(cache_dir, k + '.json')
    if not (os.path.exists(cpath) and os.path.exists(akey)):
        c = {'captain': CAP, 'pip': PIP, 'crab': CRAB}[who]
        tmp = cpath + '.%d.png' % os.getpid()
        c.render(g, px_per_u=PX, path=tmp)
        anch = getattr(c, 'anch', {}) if who != 'crab' else {}
        with open(akey + '.%d' % os.getpid(), 'w') as fh:
            json.dump(anch, fh)
        os.replace(akey + '.%d' % os.getpid(), akey)
        os.replace(tmp, cpath)
    else:
        anch = json.load(open(akey))
    if os.path.lexists(path):
        os.remove(path)
    os.link(cpath, path)
    return path, anch


def build_shot(out, sname, frames=None, procs=4):
    s = shot(sname)
    a, b = render_range(s)
    frames = frames or list(range(a, b + 1))
    cache = os.path.join(out, '_cache'); os.makedirs(cache, exist_ok=True)
    jobs, meta = [], {}
    for f in frames:
        m = meta.setdefault(f, {})
        for who in ('captain', 'pip'):
            if s['chars'].get(who, 'missing') == 'missing':
                continue
            g = pose(sname, who, f)
            d = os.path.join(out, sname, who); os.makedirs(d, exist_ok=True)
            jobs.append((who, g, os.path.join(d, '%04d.png' % f), cache))
        cp = crab_pose(sname, f) if 'crab' in s['chars'] else None
        d = os.path.join(out, sname, 'crab'); os.makedirs(d, exist_ok=True)
        if cp:
            jobs.append(('crab', cp[0], os.path.join(d, '%04d.png' % f), cache))
            m['crab'] = cp[1]
        elif 'crab' in s['chars']:
            jobs.append(('crab', {'scale': 0.0001}, os.path.join(d, '%04d.png' % f), cache))
            m['crab'] = None
    with Pool(procs) as pool:
        res = pool.map(render_one, jobs, chunksize=4)
    for (who, g, path, _), (_, anch) in zip(jobs, res):
        f = int(os.path.basename(path)[:4])
        if who != 'crab':
            meta[f].setdefault('anch', {})[who] = anch
    with open(os.path.join(out, sname, 'meta.json'), 'w') as fh:
        json.dump({str(k): v for k, v in meta.items()}, fh)
    print('sprites', sname, len(frames), 'frames', len(jobs), 'images')


if __name__ == '__main__':
    out = sys.argv[1]
    names = [x for x in sys.argv[2:] if not x.startswith('--')]
    frames = None
    if '--frames' in sys.argv:
        frames = [int(x) for x in sys.argv[sys.argv.index('--frames') + 1].split(',')]
        names = [n for n in names if not n[0].isdigit() and ',' not in n]
    for n in names or [s['name'] for s in SHOTS]:
        fr = frames
        if fr:
            a, b = render_range(shot(n)); fr = [x for x in fr if a <= x <= b]
            if not fr:
                continue
        build_shot(out, n, fr)
