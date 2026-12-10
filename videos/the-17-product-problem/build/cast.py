# The cast of "The 17-Product Problem": clean style, very fancy and story-true, one iconic item each, nothing alike
# with any earlier cast. Mina is ONE person (one seed) drawn in story states: her skin changes from acne and dark marks
# to the week-three purge, healing, clearing and glowing; at home she wears satin pyjamas and a towel turban, at the
# reunion an emerald wrap dress.
#   Mina Cho       - hero; hopeful, impulsive, then patient; owns 17 products; wants her skin back before the reunion
#   Dr. Amara Osei - dermatologist; calm, exact, a little dry; two prescriptions and "throw out fifteen"
#   Jess Park      - friend; loud, glamorous, glass-skin obsessed; laughs at the "science experiment"
#   Theo Banks     - friend; arty, teasing; laughs along
import os, sys, json
TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../.claude/skills/crabeys-style/tools'))
sys.path.insert(0, TOOLS)
from crabey_wardrobe import new_cast, make
import story_wardrobe  # this story's clothes, hats, skin stages, props and arm poses
STORY = 'The 17-Product Problem'
CLEAN = dict(cheeks=False, freckles=False, teeth=None, marks=[], lashes=False, clean=True, tuft=False)
MINA = dict(CLEAN, build='bean', body='#f4a6c0', hair='#1c1418', hair_style='bob', hat='towel_turban', hat_color='#f6f2ec', glasses=None, mustache=None, beard=None, eyes='big', brows='short',
            head_w=470, crown=0.12, jaw=0.06, chin=0.14, square=1.98, outfit=[('satin_pj', '#f4a6c0', '#ffffff')], head_extras=['skin_bad'], props={}, shoes='#f6d8e0')
PEOPLE = [
  ('Mina Cho', 'student', MINA),
  ('Dr. Amara Osei', 'doctor', dict(CLEAN, build='tall', body='#f6f6f2', hair='#1a1210', hair_style='curly', hat=None, glasses='round', glasses_color='#2a6a66', mustache=None, beard=None, eyes='narrow', brows='thin',
      head_w=455, crown=0.14, jaw=0.05, chin=0.16, square=2.04, outfit=[('derm_coat', '#f6f6f2', '#1f9a92')], head_extras=[], props={'R': 'rx_pad'}, shoes='#2a2a30')),
  ('Jess Park', 'student', dict(CLEAN, build='round', body='#e8a830', hair='#8a3a1e', hair_style='fringe', hat=None, glasses=None, mustache=None, beard=None, eyes='round', brows='wedge',
      head_w=500, crown=0.1, jaw=0.1, chin=0.1, square=1.95, outfit=[('chunky_cardigan', '#e8a830')], head_extras=['sunnies'], props={}, shoes='#c84a3a')),
  ('Theo Banks', 'rockstar', dict(CLEAN, build='skinny', body='#4a78b8', hair='#2a1a12', hair_style='side', hat='beret', hat_color='#7a1e3a', glasses=None, mustache=None, beard=None, eyes='heavy', brows='bushy',
      head_w=440, crown=0.16, jaw=0.04, chin=0.18, square=2.1, outfit=[('denim_patch', '#4a78b8')], head_extras=[], props={}, shoes='#1a1a1e')),
]
# Mina's story states: same seed and face, different skin / outfit
STATES = {
  'mina': {}, 'mina_mask': dict(head_extras=['skin_bad', 'catmask']), 'mina_purge': dict(head_extras=['skin_purge']), 'mina_mid': dict(head_extras=['skin_mid']),
  'mina_clear': dict(head_extras=['skin_glow']),
  'mina_party': dict(head_extras=['skin_glow'], hat=None, outfit=[('wrap_dress', '#1f7a5a')], body='#1f7a5a', shoes='#d8b040'),
}
HEIGHT = {'Mina Cho': 1.66, 'Dr. Amara Osei': 1.72, 'Jess Park': 1.6, 'Theo Banks': 1.88}
KEY = {'osei': 'Dr. Amara Osei', 'jess': 'Jess Park', 'theo': 'Theo Banks', **{k: 'Mina Cho' for k in STATES}}
SEEDS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cast_seeds.json')
def record():
    c = new_cast(STORY, PEOPLE, record=True)
    from crabey_wardrobe import _load_log
    seeds = {e['name']: e['seed'] for e in _load_log() if e['story'] == STORY}
    json.dump(seeds, open(SEEDS, 'w'), indent=1); return c
_cache = {}
def build(name):
    n = KEY[name]
    if name not in _cache:
        seed = json.load(open(SEEDS))[n]; role, over = next((r, o) for nm, r, o in PEOPLE if nm == n)
        _cache[name] = make(role, seed=seed, **{**over, **STATES.get(name, {})})
    return _cache[name], HEIGHT[n]
