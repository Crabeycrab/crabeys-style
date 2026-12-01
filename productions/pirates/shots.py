"""Shot list, cameras, character placement and world events for "The Crab's Doubloon" (30 fps).

Camera rule: each shot HOLDS with a barely visible creep (push via lens or a slow pull-out) and only MOVES to
switch POV/scene/perspective. Switches are physical moves with a 7-frame dissolve at the peak of the move.
Shot k renders [start-4, end+3]; neighbours crossfade over global frames end-3 .. end+3.
"""
import math
from layout import *

FPS = 30
DISSOLVE = 7


def S(x, y, z):
    return ship_local(x, y, z)


def lerp(a, b, t):
    return tuple(a[i] + (b[i] - a[i]) * t for i in range(len(a))) if isinstance(a, tuple) else a + (b - a) * t


def ease(kind, t):
    t = max(0.0, min(1.0, t))
    if kind == 'lin':
        return t
    if kind == 'out':      # ease-out burst: fast start, ~1/3 to peak speed, long settle
        return 1 - (1 - t) ** 3
    if kind == 'in':       # accelerate out of a hold into the dissolve
        return t ** 2.6
    if kind == 'io':
        return t * t * (3 - 2 * t)
    if kind == 'whip':
        return t ** 3.2
    return t


def bez(a, c, b, t):
    return tuple((1 - t) ** 2 * a[i] + 2 * (1 - t) * t * c[i] + t * t * b[i] for i in range(3))


def cam_at(keys, f):
    """keys: list of dict(f, p, t, lens, roll=0, ease='lin', via=None, tvia=None)"""
    if f <= keys[0]['f']:
        k = keys[0]; return k['p'], k['t'], k['lens'], k.get('roll', 0.0)
    for a, b in zip(keys, keys[1:]):
        if a['f'] <= f <= b['f']:
            u = ease(b.get('ease', 'lin'), (f - a['f']) / max(1e-6, b['f'] - a['f']))
            p = bez(a['p'], b['via'], b['p'], u) if b.get('via') else lerp(a['p'], b['p'], u)
            t = bez(a['t'], b['tvia'], b['t'], u) if b.get('tvia') else lerp(a['t'], b['t'], u)
            lens = a['lens'] * (b['lens'] / a['lens']) ** u
            return p, t, lens, lerp(a.get('roll', 0.0), b.get('roll', 0.0), u)
    k = keys[-1]; return k['p'], k['t'], k['lens'], k.get('roll', 0.0)


def K(f, p, t, lens, ease='lin', roll=0.0, via=None, tvia=None):
    return dict(f=f, p=p, t=t, lens=lens, ease=ease, roll=roll, via=via, tvia=tvia)


DZ = ground_h(*DIG)
CZ = ground_h(*CHEST_OPEN)

SHOTS = [
    dict(name='s01_cove', start=1, end=130, look='day',
         cam=[K(-3, (30.0, -92.0, 17.0), (6.0, -27.0, 3.0), 24), K(112, (29.2, -90.2, 16.5), (6.0, -27.0, 3.0), 25.6),
              K(134, (19.0, -64.0, 8.0), (9.0, -42.0, 3.6), 28, 'in')],
         chars={'captain': S(1.2, 2.3, DECK_Z), 'pip': S(-0.3, 1.6, DECK_Z)}, gulls=True, focus='ship'),
    dict(name='s02_deck', start=131, end=235, look='day',
         cam=[K(127, S(6.0, -4.2, 5.4), S(0.6, 1.9, 3.1), 24), K(142, S(2.35, -0.55, 2.95), S(0.75, 2.15, 2.85), 26, 'out'),
              K(222, S(2.33, -0.52, 2.94), S(0.75, 2.15, 2.85), 27.6), K(239, S(1.95, 0.9, 3.6), S(1.0, 2.5, 3.55), 40, 'in')],
         chars={'captain': S(1.15, 2.25, DECK_Z), 'pip': S(0.25, 1.95, DECK_Z)}, focus='captain'),
    dict(name='s03_scope', start=236, end=318, look='day', scope=True,
         cam=[K(232, S(1.3, 2.5, 3.66), (12.0, -1.5, 2.0), 70), K(246, S(1.3, 2.5, 3.66), (10.2, -1.9, 2.2), 95, 'out'),
              K(256, S(1.3, 2.5, 3.66), (9.9, -1.8, 2.2), 98), K(270, S(1.3, 2.5, 3.66), (-4.9, 0.2, 1.7), 105, 'io'),
              K(278, S(1.3, 2.5, 3.66), (-5.2, 0.45, 1.75), 112, 'out'), K(306, S(1.3, 2.5, 3.66), (-5.2, 0.45, 1.75), 122),
              K(322, S(1.3, 2.5, 3.66), (-4.0, -2.0, 2.2), 60, 'in')],
         chars={}, focus='far'),
    dict(name='s04_deck2', start=319, end=420, look='day',
         cam=[K(315, S(0.6, -1.4, 4.4), S(0.9, 2.2, 3.6), 22), K(329, S(-0.15, -0.35, 2.75), S(0.85, 2.15, 3.5), 24, 'out'),
              K(398, S(-0.12, -0.3, 2.74), S(0.85, 2.15, 3.5), 25.6), K(424, S(-0.12, -0.3, 2.9), S(-3.5, 3.8, 3.2), 26, 'whip')],
         chars={'captain': S(1.05, 2.2, DECK_Z), 'pip': S(0.0, 1.85, DECK_Z)}, focus='captain'),
    dict(name='s05_jetty', start=421, end=610, look='golden',
         cam=[K(417, (2.6, -10.5, 1.9), (3.0, -21.0, 1.6), 24), K(431, (4.05, -9.3, 1.7), (5.3, -20.0, 1.55), 24, 'out'),
              K(590, (4.05, -9.0, 1.72), (5.3, -20.0, 1.55), 23), K(614, (2.5, -7.8, 4.2), (-2.5, -3.0, 2.0), 24, 'in', tvia=(3.5, -12.0, 3.0))],
         chars={'captain': None, 'pip': None}, focus='captain'),
    dict(name='s06_dig', start=611, end=830, look='golden_low',
         cam=[K(607, (-0.4, -8.2, 3.4), (-3.4, -1.4, 0.8), 24), K(621, (-2.4, -4.35, 1.42), (-3.95, -0.85, 1.0), 24, 'out'),
              K(808, (-2.38, -4.28, 1.41), (-3.95, -0.85, 1.0), 25.8), K(834, (-3.6, -3.0, 3.1), (-4.0, -0.95, -0.1), 24, 'in')],
         chars={'captain': (-4.78, -1.12, None), 'pip': (-2.85, -0.45, None)}, focus='captain',
         digs=[(660, 668, 683), (690, 698, 713), (720, 728, 743), (750, 758, 773), (780, 788, 803)]),   # (raise, strike, throw-release)
    dict(name='s07_pit', start=831, end=930, look='golden_low',
         cam=[K(827, (-3.4, -4.6, 3.6), (-4.0, -1.0, -0.2), 24), K(841, (-3.75, -3.9, 2.55), (-4.0, -0.75, 0.15), 24, 'out'),
              K(866, (-3.75, -3.87, 2.53), (-4.0, -0.75, 0.15), 25.2), K(868, (-3.75, -3.87, 2.53), (-4.0, -0.75, 0.15), 27.0, 'lin'),
              K(870, (-3.75, -3.87, 2.53), (-4.0, -0.75, 0.15), 25.4, 'lin'), K(905, (-3.75, -3.84, 2.52), (-4.0, -0.75, 0.15), 27.5),
              K(934, (-4.0, -1.35, 0.9), (-4.0, -0.9, -0.5), 26, 'in')],
         chars={'captain': (-4.8, -0.95, None), 'pip': (-3.45, -0.3, None)}, focus='pit', digs=[(850, 858, None)], clunk=866),
    dict(name='s08_hole', start=931, end=1010, look='sunset_hi',
         cam=[K(927, (-4.0, -1.2, DZ + 0.9), (-4.05, -0.7, DZ + 3.0), 22), K(941, (-4.0, -1.08, DZ - 0.12), (-4.1, -0.62, DZ + 2.6), 20, 'out'),
              K(990, (-4.0, -1.08, DZ - 0.1), (-4.1, -0.62, DZ + 2.6), 21.2), K(1014, (-4.0, -1.3, DZ + 1.4), (-3.2, -1.5, DZ + 1.0), 22, 'in')],
         chars={'captain': (-4.52, -0.42, None), 'pip': (-3.5, -0.4, None)}, focus='captain', pit_open=True),
    dict(name='s09_chest', start=1011, end=1118, look='sunset',
         cam=[K(1007, (0.4, -2.6, 1.9), (-2.9, -1.85, 0.9), 24), K(1021, (-0.45, -1.65, CZ + 0.75), (-2.9, -1.38, CZ + 0.84), 24, 'out'),
              K(1104, (-0.48, -1.64, CZ + 0.75), (-2.9, -1.38, CZ + 0.84), 25.6),
              K(1122, (-1.8, -1.12, CZ + 1.05), (-2.9, -0.98, CZ + 1.1), 46, 'in')],
         chars={'captain': (-2.9, -0.95, None), 'pip': (-2.8, -2.45, None), 'crab': None}, focus='chest', chest_out=True, lid_open=1040,
         pinch=1104),
    dict(name='s10_flail', start=1119, end=1250, look='sunset',
         cam=[K(1115, (-1.4, -4.6, 1.5), (-3.2, -1.4, 1.0), 22), K(1129, (-1.45, -4.15, 1.0), (-3.0, -2.55, 1.05), 24, 'out'),
              K(1222, (-1.47, -4.11, 1.0), (-3.0, -2.55, 1.05), 25.4), K(1254, (-0.9, -4.0, 1.2), (-5.0, 6.0, 9.0), 22, 'in')],
         chars={'captain': None, 'pip': (-2.3, -2.55, None), 'crab': None}, focus='captain', chest_out=True, lid_open=0),
    dict(name='s11_night', start=1251, end=1460, look='night',
         cam=[K(1247, S(0.6, 3.6, 5.6), S(-3.0, 0.0, 4.2), 22), K(1261, S(-1.25, 1.85, 3.3), S(-3.3, -0.1, 2.9), 24, 'out'),
              K(1432, S(-1.3, 1.82, 3.29), S(-3.3, -0.1, 2.9), 25.8), K(1464, S(2.5, 6.5, 7.0), S(-2.0, -1.0, 4.0), 24, 'in')], sun=dict(az=212),
         chars={'captain': S(-3.06, 0.4, DECK_Z), 'pip': S(-2.5, 0.12, DECK_Z), 'crab': None}, focus='captain'),
    dict(name='s12_finale', start=1461, end=1600, look='night',
         cam=[K(1457, S(4.0, -12.0, 8.0), S(-1.0, 3.0, 4.0), 24), K(1471, S(8.0, -24.0, 9.5), S(-1.0, 8.0, 4.5), 24, 'out'),
              K(1603, S(14.0, -36.0, 12.5), S(-2.0, 14.0, 5.5), 24)],
         chars={'captain': S(-3.06, 0.4, DECK_Z), 'pip': S(-2.5, 0.12, DECK_Z)}, focus='ship', fade_out=(1580, 1600)),
]

TOTAL = 1600


def shot(name):
    for s in SHOTS:
        if s['name'] == name:
            return s
    raise KeyError(name)


def render_range(s):
    i = SHOTS.index(s)
    a = s['start'] - (4 if i > 0 else 0)
    b = s['end'] + (3 if i < len(SHOTS) - 1 else 0)
    return a, b


# ---------------------------------------------------------------- world position of characters per frame
JETTY_WALK = (448, 592)


def char_pos(s, who, f):
    """world (x, y, z) of a character's feet for frame f in shot s, or None when off set"""
    p = s['chars'].get(who, 'missing')
    if p == 'missing':
        return None
    name = s['name']
    if name == 's05_jetty':
        a, b = JETTY_WALK
        t = max(0.0, min(1.0, (f - a) / (b - a)))
        if who == 'captain':
            x, y0, y1 = JETTY_X - 0.42, -21.2, -12.4
        else:
            x, y0, y1 = JETTY_X + 0.48, -22.1, -13.3
        return (x, y0 + (y1 - y0) * t, JETTY_Z + 0.035)
    if name == 's10_flail' and who == 'captain':
        # stumbling about: small hops left and right
        x = -3.3 + 0.35 * math.sin((f - 1119) * 0.09) * min(1, (f - 1119) / 20) * (1 if f < 1200 else max(0, (1215 - f) / 15))
        y = -2.95 + 0.15 * math.sin((f - 1119) * 0.05)
        return (x, y, ground_h(x, y))
    if p is None:
        return None
    if len(p) == 3 and p[2] is None:
        return (p[0], p[1], ground_h(p[0], p[1]))
    return p


U = {'captain': 0.5, 'pip': 0.47, 'crab': 0.2}
