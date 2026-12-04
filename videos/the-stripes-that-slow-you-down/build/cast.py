# The cast of "The Stripes That Slow You Down", designed with SKILL.md's character steps and built with new_cast()
# (new names and looks, logged in cast_log.json); every garment is this story's own (story_wardrobe.py).
#
# Briefs (name, role, job, personality, want):
#   Amos Tiller     - hero; road-safety engineer on the salt-desert highway; calm, inventive; wants trucks to make the turn
#   Hank Delgado    - doubter; the crew foreman; stern, stubborn; "Stripes don't tell anyone anything"
#   Pepa Quist      - comic relief; line-crew painter; jolly, loud; "Is that a road or a barcode?"
#   Lalo Benitez    - apprentice surveyor; eager, nervous; laughs along, then wonders
#   Corwin Pratt    - the deputy minister; pompous, smug; wants bigger, brighter signs
#   Dutch Rennick   - night truck driver; tired, gentle; three hours into nothing, 120 km/h
import os, sys, json
TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../.claude/skills/crabeys-style/tools'))
sys.path.insert(0, TOOLS)
from crabey_wardrobe import new_cast, make
import story_wardrobe  # this story's own clothing, hats and props
STORY = 'The Stripes That Slow You Down'
PEOPLE = [
  ('Amos Tiller', 'builder', dict(build='tall', body='#d8c49a', hair='#c8642a', hair_style='curly', hat='boonie', hat_color='#6a7a4a', glasses=None, mustache=None, beard=None, eyes='round', brows='wedge', marks=['freckles'],
      head_w=470, crown=0.17, jaw=0.05, chin=0.18, square=2.0, outfit=[('coverall', '#d8c49a', True)], head_extras=[], props={'R': 'liner_roller'}, shoes='#5a4030')),
  ('Hank Delgado', 'builder', dict(build='stocky', body='#ff7a1a', hair='#2a2022', hair_style='buzz', hat='hardhat_shade', hat_color='#f4f4f2', glasses=None, mustache='bushy', beard=None, eyes='narrow', brows='wedge', marks=['scar'],
      head_w=505, crown=0.05, jaw=0.12, chin=0.07, square=2.14, outfit=[('work_tee', '#3a4a5a', '#3a4a5a'), ('crew_vest', '#ff7a1a')], head_extras=[], props={'R': 'yradio'}, shoes='#3a2a22')),
  ('Pepa Quist', 'gardener', dict(build='round', body='#c8f03a', hair='#3a2418', hair_style='pigtails', hat=None, glasses=None, mustache=None, beard=None, eyes='round', teeth='gap', cheeks=True, lashes=True,
      head_w=495, crown=0.08, jaw=0.1, chin=0.09, square=1.95, outfit=[('work_tee', '#2a8ad8', '#e8302a'), ('crew_vest', '#c8f03a')], head_extras=[('neck_gaiter', '#e8508a')], props={'R': 'paint_can'}, shoes='#2a2a30')),
  ('Lalo Benitez', 'student', dict(build='skinny', body='#e8e4da', hair='#1c1418', hair_style='fringe', hat=None, glasses=None, mustache=None, beard=None, eyes='round', teeth='buck', marks=['plaster'],
      head_w=460, crown=0.12, jaw=0.05, chin=0.15, outfit=[('work_tee', '#f2ece0', '#2a7a4a')], head_extras=[('safety_up',)], props={'R': 'measure_wheel'}, shoes='#e8e4da', age='adult')),
  ('Corwin Pratt', 'business', dict(build='pear', body='#7a7e8a', hair='#5a4a3a', hair_style='side', hat=None, glasses=None, mustache='thin', beard=None, eyes='heavy', brows='wedge', marks=['mole'],
      head_w=480, crown=0.1, jaw=0.08, chin=0.12, square=2.1, outfit=[('gov_suit', '#7a7e8a', '#7a1a2a')], head_extras=[], props={'R': 'sign_plan'}, shoes='#141418')),
  ('Dutch Rennick', 'farmer', dict(build='bean', body='#b8202a', hair='#8a6a4a', hair_style='receding', hat='trucker', hat_color='#1e4a8a', glasses=None, mustache=None, beard='full', eyes='bags', brows='wedge', marks=['wrinkles'],
      head_w=490, crown=0.07, jaw=0.11, chin=0.08, square=2.02, outfit=[('flannel', '#b8202a', '#1c1c22')], head_extras=[], props={'R': 'thermos'}, shoes='#4a3a2a')),
]
HEIGHT = {'Amos Tiller': 1.9, 'Hank Delgado': 1.72, 'Pepa Quist': 1.6, 'Lalo Benitez': 1.76, 'Corwin Pratt': 1.68, 'Dutch Rennick': 1.78}
KEY = {'amos': 'Amos Tiller', 'hank': 'Hank Delgado', 'pepa': 'Pepa Quist', 'lalo': 'Lalo Benitez', 'pratt': 'Corwin Pratt', 'dutch': 'Dutch Rennick'}
SEEDS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cast_seeds.json')   # frozen after new_cast() logged the cast
def record():
    c = new_cast(STORY, PEOPLE, record=True)
    from crabey_wardrobe import _load_log
    seeds = {e['name']: e['seed'] for e in _load_log() if e['story'] == STORY}
    json.dump(seeds, open(SEEDS, 'w'), indent=1); return c
_cache = {}
def build(name):
    n = KEY[name]
    if n not in _cache:
        if os.path.exists(SEEDS):
            seed = json.load(open(SEEDS))[n]; role, over = next((r, o) for nm, r, o in PEOPLE if nm == n)
            _cache[n] = make(role, seed=seed, **over)
        else:
            _cache.update(new_cast(STORY, PEOPLE, record=False))
    return _cache[n], HEIGHT[n]
