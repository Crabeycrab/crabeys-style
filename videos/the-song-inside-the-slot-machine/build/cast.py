# The cast of "The Song Inside the Slot Machine", designed with SKILL.md's character steps and built with new_cast()
# (new names and looks, logged in cast_log.json); every garment is this story's own (story_wardrobe.py).
#
# Briefs (name, role, job, personality, want):
#   Ilya Varga   - hero; a quiet data-minded gambler; calm, sly; wants to hear the song inside the machines
#   Big Sal      - comic relief; loud regular; jolly, mocking; wants his lucky streak (laughs at Ilya)
#   Mrs Pruitt   - doubter; veteran slot player; prim, stubborn; "Slots are random"
#   Teo, Bram, Kip - Ilya's crew of ten (the three we see up close); eager, nervous, cocky
#   Vance        - the casino floor manager; pompous, flustered; wants his books to add up
#   Odile        - security; sharp, tired; finds the pattern in the tapes
#   Officer Reyes - police; brisk, unimpressed; the arrest
import os, sys, json
TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../.claude/skills/crabeys-style/tools'))
sys.path.insert(0, TOOLS)
from crabey_wardrobe import new_cast, make
import story_wardrobe  # this story's own clothing, hats and props
STORY = 'The Song Inside the Slot Machine'
PEOPLE = [
  ('Ilya Varga', 'detective', dict(build='skinny', body='#2e5a66', hair='#1a1820', hair_style='slick', hat=None, glasses=None, mustache=None, beard='stubble', eyes='narrow', brows='wedge', marks=['mole'],
      head_w=455, crown=0.17, jaw=0.04, chin=0.19, square=2.05, outfit=[('trench', '#4a5240', '#33382c')], head_extras=[('neckphones', '#24262c')], props={'R': 'notebook'}, shoes='#2a2420')),
  ('Big Sal', 'cowboy', dict(build='round', body='#e8603a', hair='#6a5448', hair_style='receding', hat=None, glasses=None, mustache=None, beard=None, eyes='round', teeth='gap', cheeks=True,
      head_w=510, crown=0.06, jaw=0.12, chin=0.07, square=1.95, outfit=[('aloha', '#e8603a', '#1e7a52', '#ffd04a'), ('chain', '#e8b830')], head_extras=[('shades_up',)], props={'R': 'coinbucket'}, shoes='#f2f0ea')),
  ('Mrs Pruitt', 'grandma', dict(build='pear', body='#7a3fd0', hair='#d8dae2', hair_style='bun', hat='visor', hat_color='#e8508a', glasses=None, mustache=None, beard=None, eyes='heavy', brows='unibrow', marks=['wrinkles'], lashes=True,
      head_w=470, crown=0.1, jaw=0.08, chin=0.12, square=2.12, outfit=[('sequin', '#7a3fd0')], head_extras=[], props={}, shoes='#7a3fd0')),
  ('Teo', 'athlete', dict(build='stocky', body='#2c7f8a', hair='#2a2220', hair_style='buzz', hat=None, glasses=None, mustache=None, beard=None, eyes='round', head_extras=[], marks=['freckles'] if False else [],
      head_w=480, crown=0.08, jaw=0.11, chin=0.1, outfit=[('hoodie', '#2c7f8a', '#e8e4da')], props={'R': 'slotphone'}, shoes='#e8e4da')),
  ('Bram', 'musician', dict(build='tall', body='#c89a2a', hair='#5a3a22', hair_style='curly', hat=None, glasses=None, mustache=None, beard=None, eyes='sleepy', head_extras=[],
      head_w=440, crown=0.15, jaw=0.05, chin=0.17, outfit=[('hoodie', '#c89a2a', '#2a2a30')], props={'R': 'slotphone'}, shoes='#2a2a30')),
  ('Kip', 'student', dict(build='bean', body='#a84a5a', hair='#e0b050', hair_style='spiky', hat=None, glasses=None, mustache=None, beard=None, eyes='round', teeth='buck', head_extras=[],
      head_w=470, crown=0.12, jaw=0.06, chin=0.14, outfit=[('hoodie', '#a84a5a', '#f2e6c8')], props={'R': 'slotphone'}, shoes='#2a2a30', age='adult')),
  ('Vance', 'waiter', dict(build='stocky', body='#f4f1ea', hair=None, hair_style='bald', hat=None, glasses=None, mustache='handlebar', beard=None, eyes='round', brows='wedge',
      head_w=505, crown=0.05, jaw=0.12, chin=0.08, square=2.14, outfit=[('casino_vest', '#1e1e26', '#e3b23c')], head_extras=[], props={'R': 'ledger'}, shoes='#141418')),
  ('Odile', 'teacher', dict(build='tall', body='#f2efe8', hair='#8a4a2a', hair_style='bob', hat=None, glasses='round', glasses_color='#3a2a2a', mustache=None, beard=None, eyes='bags', lashes=True,
      head_w=450, crown=0.14, jaw=0.05, chin=0.16, outfit=[('cardigan', '#c8a68a')], head_extras=[], props={}, shoes='#4a3a30')),
  ('Officer Reyes', 'police', dict(build='bean', body='#3a5a8a', hair='#1e1a1e', hair_style='side', hat='policecap', hat_color='#1e2a44', glasses=None, mustache=None, beard=None, eyes='narrow', marks=['dimples'],
      head_w=465, crown=0.1, jaw=0.09, chin=0.12, outfit=[('police', '#3a5a8a')], head_extras=[], props={'R': 'handcuffs'}, shoes='#141418')),
]
HEIGHT = {'Ilya Varga': 1.82, 'Big Sal': 1.7, 'Mrs Pruitt': 1.58, 'Teo': 1.72, 'Bram': 1.9, 'Kip': 1.7, 'Vance': 1.74, 'Odile': 1.8, 'Officer Reyes': 1.76}
KEY = {'ilya': 'Ilya Varga', 'sal': 'Big Sal', 'pruitt': 'Mrs Pruitt', 'teo': 'Teo', 'bram': 'Bram', 'kip': 'Kip', 'vance': 'Vance', 'odile': 'Odile', 'reyes': 'Officer Reyes'}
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
