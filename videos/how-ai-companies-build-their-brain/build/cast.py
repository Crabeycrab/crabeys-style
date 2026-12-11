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
STORY = 'How AI Companies Build Their Brain'
CLEAN = dict(cheeks=False, freckles=False, teeth=None, marks=[], lashes=False, clean=True, tuft=False)
PEOPLE = [
  ('Priya Raman', 'business', dict(CLEAN, build='tall', body='#f6f2ea', hair='#1a1210', hair_style='bun', hat=None, glasses='round', glasses_color='#1f6a72', mustache=None, beard=None,
      eyes='narrow', brows='thin', head_w=455, crown=0.14, jaw=0.05, chin=0.16, square=2.04, outfit=[('tie', '#e8a030'), ('jacket', '#1f8a8a')], head_extras=[], props={'R': 'clipboard'}, shoes='#2a2a30')),
  ('Dale Okafor', 'builder', dict(CLEAN, build='stocky', body='#3a5fa0', hair='#1a1210', hair_style='buzz', hat='hardhat', hat_color='#f2c23a', glasses=None, mustache=None, beard='full', beard_color='#2a1c14',
      eyes='round', brows='bushy', head_w=500, crown=0.08, jaw=0.12, chin=0.1, square=1.95, outfit=[('vest', '#ff7a1a'), ('reflective', '#f2f2ee'), ('toolbelt',)], head_extras=[], props={'R': 'hammer'}, shoes='#4a2e1c')),
  ('Lin Zhao', 'teacher', dict(CLEAN, build='skinny', body='#2c5fd6', hair='#2a1a12', hair_style='bob', hat=None, glasses=None, mustache=None, beard=None,
      eyes='big', brows='short', head_w=470, crown=0.12, jaw=0.06, chin=0.14, square=1.98, outfit=[('collar', '#2c5fd6'), ('lanyard',)], head_extras=['headphones'], props={'R': 'flashlight'}, shoes='#2b2b33')),
  ('Kenji Ito', 'explorer', dict(CLEAN, build='bean', body='#c8b080', hair='#1a1210', hair_style='side', hat='sunhat', hat_color='#6a8a50', glasses='round', glasses_color='#5a3a22', mustache='thin', beard=None,
      eyes='heavy', brows='wedge', head_w=440, crown=0.16, jaw=0.04, chin=0.18, square=2.1, outfit=[('collar',), ('pocket', -0.45, 0.35), ('pocket', 0.45, 0.35), ('strap', '#7a4a24')], head_extras=[], props={'R': 'magnifier'}, shoes='#4a2e1c')),
  ('Rosa Alvarez', 'grandma', dict(CLEAN, build='round', body='#e8508a', hair='#d9dbe2', hair_style='bun', hat=None, glasses=None, mustache=None, beard=None,
      eyes='round', brows='short', head_w=490, crown=0.1, jaw=0.1, chin=0.1, square=1.95, outfit=[('dots', '#f6f2ec'), ('jacket', '#7a3fd0')], head_extras=[], props={'R': 'mug'}, shoes='#2a1c14', age='old')),
  ('Howard Pell', 'business', dict(CLEAN, build='pear', body='#f6f4ee', hair='#4a2a18', hair_style='slick', hat=None, glasses='round', glasses_color='#1a1a1e', mustache='handlebar', beard=None,
      eyes='round', brows='wedge', head_w=500, crown=0.12, jaw=0.08, chin=0.12, square=1.98, outfit=[('tie', '#18b8c8'), ('jacket', '#22305a')], head_extras=[], props={}, shoes='#1a1a1e')),
]
HEIGHT = {'Howard Pell': 1.72, 'Priya Raman': 1.7, 'Dale Okafor': 1.84, 'Lin Zhao': 1.62, 'Kenji Ito': 1.68, 'Rosa Alvarez': 1.55}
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
        _cache[name] = make(role, seed=seed, **over)
    return _cache[name], HEIGHT[n]
if __name__ == '__main__':
    record(); print(open(SEEDS).read())
