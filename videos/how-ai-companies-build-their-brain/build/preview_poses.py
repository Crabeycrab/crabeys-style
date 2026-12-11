# Character poses for the 2D preview frames (the user's reference look: flat 2D, round white heads, thick outlines).
# Each pose is cropped to its drawing so preview.html can stand it on the ground by its feet.
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cast
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'pv')
POSES = {   # name: (character, expression, (far arm, near arm), facing)
  'host_point': ('host', 'delighted', ('hip', 'point'), 0.35),
  'host_map': ('host', 'smug', ('up', 'point'), -0.3),
  'host_shock': ('host', 'surprised', ('shrug', 'shrug'), 0.1),
  'host_hold': ('host', 'grit', ('hold', 'hold'), 0.2),
  'host_sad': ('host', 'sad', ('down', 'present'), -0.35),
  'priya_sign': ('priya', 'suspicious', ('hold', 'present'), 0.4),
  'rosa_peek': ('rosa', 'confused', ('down', 'hold'), -0.35),
  'rosa_porch': ('rosa', 'tired', ('down', 'hold'), 0.3),
  'dale_site': ('dale', 'delighted', ('point', 'up'), 0.3),
  'lin_hall': ('lin', 'surprised', ('down', 'hold'), 0.4),
  'lin_sweat': ('lin', 'scared', ('fists', 'fists'), 0.3),
  'kenji_river': ('kenji', 'sad', ('down', 'hold'), -0.3),
}
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); meta = {}
    for name, (who, e, arms, f) in POSES.items():
        c, _ = cast.build(who); c.cel = True; c.facing = f; c.light = (-0.6, -0.8)
        im = c.render(None, e, arms, out_h=1100)
        bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox(); im = im.crop(bb)
        im.save(os.path.join(OUT, name + '.png')); meta[name] = [im.width, im.height]; print(name, im.size)
    json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'))
