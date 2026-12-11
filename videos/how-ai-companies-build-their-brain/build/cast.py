# The cast of "How AI Companies Build Their Brain" (preview): clean style, story-true, one iconic item each,
# nothing alike with any earlier cast. The narrator explains; these people live the story on screen.
#   Priya Raman  - site scout; sharp, quick, a little secretive; teal blazer, clipboard of land deals
#   Dale Okafor  - construction foreman; big, loud, proud of the speed; hard hat, hi-vis vest, hammer
#   Lin Zhao     - data-hall technician; calm, precise; ear defenders against the hum, a torch for the racks
#   Kenji Ito    - ecologist; patient, worried about the river; sun hat, field strap, magnifier
#   Rosa Alvarez - the neighbour; warm, tired of the hum; cardigan, a mug of tea on the porch at night
#   Howard Pell  - the HOST: the narrator walks through every scene (the user's reference style), pear-shaped, navy suit,
#                  cyan tie, slick hair, handlebar moustache, round glasses; points, reacts, stands tiny beside giant things
import os, sys, json
TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../.claude/skills/crabeys-style/tools'))
sys.path.insert(0, TOOLS)
from crabey_wardrobe import new_cast, make
import ref_wardrobe  # the reference short's hair, fabrics and jeans legs
STORY = 'How AI Companies Build Their Brain'
CLEAN = dict(cheeks=False, freckles=False, teeth=None, marks=[], lashes=False, clean=True, tuft=False)
# Proportions and dress copied from the user's reference short (2026-12-11): peach round heads sitting on a tall bean
# body (about 1.75 head-heights tall, a little wider than the head), long thin legs (total about 4 head-heights),
# thin arms, heavy-lidded eyes; the whole bean is the outfit, drawn in a clear pattern (plaid, polka dots, stripes,
# denim) with the layers worn over it (open jacket, vest, hi-vis vest, apron) and accessories worn on the body
# (lanyard ID badge, pocket with pens, necklace, patch, cap, hard hat).
REF = dict(body_h=1.6, height=3.65, body_w=1.22)
# every person gets their OWN body (user: "in that video every character looks different, ours are the same"):
# chubby, tall and lanky, big and stocky, small and compact, round and short
# measured on the reference's characters (2026-12-11): the head is an oval a little TALLER than wide and about 0.31 of
# the whole height; the body is about as tall as the head (1.0-1.2 head heights) and 0.85-0.9 of its width; the legs are
# 1.15-1.3 head heights. Everyone keeps that harmony; they differ by small amounts (a rounder, a taller, a smaller one).
BODY = {'Howard Pell': dict(body_w=1.12, body_h=1.1, height=3.1, head_w=470), 'Priya Raman': dict(body_w=0.95, body_h=1.15, height=3.35, head_w=440),
        'Dale Okafor': dict(body_w=1.15, body_h=1.22, height=3.3, head_w=480), 'Lin Zhao': dict(body_w=0.96, body_h=1.0, height=3.0, head_w=440),
        'Kenji Ito': dict(body_w=0.92, body_h=1.2, height=3.45, head_w=430), 'Rosa Alvarez': dict(body_w=1.12, body_h=1.05, height=3.0, head_w=460)}
PEOPLE = [
  ('Priya Raman', 'business', dict(CLEAN, **REF, skin='#e8b48c', body='#9aa0aa', hair='#3a2418', hair_style='long', part=1, hat=None, glasses=None, mustache=None, beard=None,
      eyes='heavy', brows='thin', head_w=470, crown=0.14, jaw=0.05, chin=0.16, square=2.04, outfit=[('heather', '#a4a8b0'), ('denim', '#2e5a8a'), ('lanyard',)], head_extras=[], props={'R': 'phone'}, shoes='#f2f2ee')),
  ('Dale Okafor', 'builder', dict(CLEAN, **REF, skin='#c8925e', body='#3a3a40', hair='#1a1210', hair_style='crop', hat='hardhat', hat_color='#f2c23a', glasses=None, mustache=None, beard='full', beard_color='#2a1c14',
      eyes='heavy', brows='bushy', head_w=500, crown=0.08, jaw=0.12, chin=0.1, square=1.95, outfit=[('buffalo', '#c43a2e', '#1e1a1c'), ('hivis', '#ff8a1e')], head_extras=[], props={}, shoes='#4a2e1c')),
  ('Lin Zhao', 'teacher', dict(CLEAN, **REF, skin='#fbe8d2', body='#f2f0ea', hair='#24160e', hair_style='bunback', hat=None, glasses=None, mustache=None, beard=None,
      eyes='heavy', brows='short', head_w=480, crown=0.12, jaw=0.06, chin=0.14, square=1.98, outfit=[('gingham', '#3a6ab8'), ('denim', '#1e2a3e'), ('lanyard',)], head_extras=[], props={}, shoes='#2b2b33')),
  ('Kenji Ito', 'explorer', dict(CLEAN, **REF, skin='#f6dcbc', body='#c43a2e', hair='#1a1210', hair_style='crop', hat='cap', hat_color='#22305a', glasses='round', glasses_color='#2a2a30', mustache=None, beard=None,
      eyes='heavy', brows='wedge', head_w=470, crown=0.16, jaw=0.04, chin=0.18, square=2.1, outfit=[('buffalo', '#c43a2e', '#1e1a1c'), ('quilted', '#6e7a3c'), ('pocket', -0.45, 0.32), ('lanyard',)], head_extras=[], props={}, shoes='#4a2e1c')),
  ('Rosa Alvarez', 'grandma', dict(CLEAN, **REF, skin='#f2d0ac', body='#c8407a', hair='#b8bac2', hair_style='curls', hat=None, headband='#c8602e', glasses=None, mustache=None, beard=None,
      eyes='heavy', brows='short', head_w=490, crown=0.1, jaw=0.1, chin=0.1, square=1.95, outfit=[('dots', '#f6f2ec'), ('apron', '#f2ece0'), ('necklace', '#e8b84a')], head_extras=[], props={'R': 'mug'}, shoes='#2a1c14', age='old')),
  ('Howard Pell', 'business', dict(CLEAN, **REF, skin='#f8e0c4', body='#8a8e98', hair='#2a1a10', hair_style='curls', hat=None, glasses=None, mustache='handlebar', beard=None,
      eyes='heavy', brows='wedge', head_w=500, crown=0.12, jaw=0.08, chin=0.12, square=1.98, outfit=[('heather', '#7e8490'), ('necklace', '#e8b84a')], head_extras=[], props={}, shoes='#1a1a1e')),
]
JEANS = {'Priya Raman': '#c8b48a', 'Lin Zhao': '#7a9cc8', 'Howard Pell': '#3a3e4a', 'Dale Okafor': '#4a5a7a', 'Kenji Ito': '#c8b48a', 'Rosa Alvarez': '#6a4a5a'}
HEIGHT = {'Howard Pell': 1.62, 'Priya Raman': 1.82, 'Dale Okafor': 1.9, 'Lin Zhao': 1.45, 'Kenji Ito': 1.95, 'Rosa Alvarez': 1.5}
KEY = {'host': 'Howard Pell', 'priya': 'Priya Raman', 'dale': 'Dale Okafor', 'lin': 'Lin Zhao', 'kenji': 'Kenji Ito', 'rosa': 'Rosa Alvarez'}
SEEDS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cast_seeds.json')
def record():
    from crabey_wardrobe import _load_log
    have = {e['name'] for e in _load_log() if e['story'] == STORY}
    c = new_cast(STORY, [p for p in PEOPLE if p[0] not in have], record=True)
    seeds = {e['name']: e['seed'] for e in _load_log() if e['story'] == STORY}
    json.dump(seeds, open(SEEDS, 'w'), indent=1); return c
_cache = {}
def build(name):
    n = KEY[name]
    if name not in _cache:
        seed = json.load(open(SEEDS))[n]; role, over = next((r, o) for nm, r, o in PEOPLE if nm == n)
        c = make(role, seed=seed, **{**over, **BODY.get(n, {})})
        if n in JEANS: c.jeans = JEANS[n]
        c.earrings = n in ('Priya Raman', 'Lin Zhao', 'Rosa Alvarez')
        _cache[name] = c
    return _cache[name], HEIGHT[n]
if __name__ == '__main__':
    record(); print(open(SEEDS).read())
