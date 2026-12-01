"""Shared world layout (pure python: used by Blender scripts and by the sprite animator)."""
import math

ISL_C = (0.0, 12.0)          # island centre
DIG = (-4.0, -1.0)           # where the X is: the pit
PIT_R = 0.62
PIT_DEPTH = 0.86             # chest top sits about this far below the beach
HEAP = (-5.3, -1.75)         # spoil heap beside the pit
CHEST_OPEN = (-2.75, -1.85)  # chest after it has been lifted out (sunset shot)
CHEST_ROT = 0.35
CHEST_OPEN_ROT = 1.5708       # front faces the camera (east) on the beach; lid opens away (west)
SIGN = (-2.55, 0.55)
SIGN_ROT = -0.25
HUT = (9.6, -1.6)
HUT_ROT = 0.35
JETTY_X = 5.0
JETTY_Y0, JETTY_Y1 = -7.0, -25.0
JETTY_Z = 1.0
SHIP = (10.0, -44.0)
SHIP_ROT = 0.0               # bow points +x; port side (+y) faces the island
DECK_Z = 2.0
CASTLE_Z = 3.36


def smoothstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def shore_base(th):
    return 21.0 + 2.5 * math.sin(3 * th + 0.7) + 1.5 * math.sin(5 * th + 2.1)


def island_d(x, y):
    dx, dy = x - ISL_C[0], y - ISL_C[1]
    r = math.hypot(dx, dy); th = math.atan2(dy, dx)
    return shore_base(th) - r


def ground_h(x, y):
    d = island_d(x, y)
    if d < -12:
        h = -1.9
    elif d < 0:
        h = -1.9 * (-d / 12) ** 0.8
    elif d < 8:
        h = 0.72 * (d / 8) ** 0.85
    else:
        h = 0.72 + 3.8 * smoothstep(8.5, 19, d) + 0.25 * smoothstep(8, 10, d)
    h += 0.05 * math.sin(x * 0.9 + 1.3) * math.cos(y * 0.7) + 0.03 * math.sin(x * 2.3 + y * 1.7)
    return h


def shore_r(th):
    """radius from the island centre where the ground crosses sea level"""
    lo, hi = 0.0, 40.0
    cx, cy = ISL_C
    for _ in range(40):
        mid = (lo + hi) / 2
        if ground_h(cx + mid * math.cos(th), cy + mid * math.sin(th)) > 0:
            lo = mid
        else:
            hi = mid
    return lo


def ship_local(x, y, z):
    c, s = math.cos(SHIP_ROT), math.sin(SHIP_ROT)
    return (SHIP[0] + c * x - s * y, SHIP[1] + s * x + c * y, z)
