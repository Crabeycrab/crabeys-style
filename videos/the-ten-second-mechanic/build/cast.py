# The cast of "The Ten-Second Mechanic", designed with SKILL.md's character steps and the user's new rule: clean bold
# faces (no blush, dotted stubble, gap/buck teeth or ponytails), one signature each, fresh looks, very good clothes.
#
# Briefs (name, role, job, personality, want):
#   Otto Kessel   - hero; the best mechanic in the city; cool, unbothered; wants to be paid for what he knows
#   Benny Lark    - foil; the apprentice next door; sweaty, eager; works slowly and gets loved for it
#   Gerald Pike   - doubter; an office-worker customer; fussy, stingy; "Fifty dollars for ten seconds?"
#   Maude Finch   - the smoking car's owner; tender, dramatic; cries for the poor mechanic, pays double
#   Rhea Sato     - a night-shift nurse in the waiting room; wry, tired; watches the show
#   Milo Grant    - a kid in the waiting room; nosy, gleeful; films everything for the reviews
import os, sys, json
TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../.claude/skills/crabeys-style/tools'))
sys.path.insert(0, TOOLS)
from crabey_wardrobe import new_cast, make
import story_wardrobe  # this story's own clothing, hats and props
STORY = 'The Ten-Second Mechanic'
CLEAN = dict(cheeks=False, freckles=False, teeth=None, marks=[], lashes=False, clean=True, tuft=False)
PEOPLE = [
  ('Otto Kessel', 'builder', dict(CLEAN, build='stocky', body='#b8302a', hair='#16121a', hair_style='slick', hat='shopcap', hat_color='#1a3a6a', glasses=None, mustache=None, beard=None, eyes='heavy', brows='bushy',
      head_w=500, crown=0.08, jaw=0.11, chin=0.09, square=2.08, outfit=[('work_shirt', '#b8302a', '#1a3a6a', 'OTTO'), ('toolbelt', '#7a4a2a')], head_extras=[], props={'R': 'socket_wrench'}, shoes='#1c1a1e')),
  ('Benny Lark', 'builder', dict(CLEAN, build='skinny', body='#2e86c8', hair='#6a3a22', hair_style='curly', hat=None, glasses=None, mustache=None, beard=None, eyes='round', brows='short',
      head_w=455, crown=0.16, jaw=0.04, chin=0.18, square=1.98, outfit=[('coverall_zip', '#2e86c8', '#1e2a3a')], head_extras=['goggles'], props={'R': 'big_wrench'}, shoes='#3a2a22')),
  ('Gerald Pike', 'business', dict(CLEAN, build='pear', body='#d8a028', hair='#4a3a2a', hair_style='receding', hat='trilby', hat_color='#7a5a3a', glasses=None, mustache=None, beard=None, eyes='narrow', brows='thin',
      head_w=480, crown=0.13, jaw=0.06, chin=0.15, square=2.12, outfit=[('sweater_vest', '#d8a028', '#bcd4ee', '#7a1e2a')], head_extras=[], props={'R': 'invoice'}, shoes='#4a2e1c')),
  ('Maude Finch', 'grandma', dict(CLEAN, build='bean', body='#9a7ad0', hair='#a8aabb', hair_style='bun', hat=None, glasses='round', glasses_color='#b8902a', mustache=None, beard=None, eyes='round', brows='thin', brow_color='#b8bac2',
      head_w=470, crown=0.1, jaw=0.08, chin=0.12, square=1.96, outfit=[('long_coat', '#9a7ad0', '#e3b23c'), ('necklace', '#f2ece0')], head_extras=[], props={'R': 'hanky'}, shoes='#5a2a3a', age='old')),
  ('Rhea Sato', 'nurse', dict(CLEAN, build='tall', body='#1fa59a', hair='#141018', hair_style='bob', hat=None, glasses=None, mustache=None, beard=None, eyes='big', brows='wedge',
      head_w=450, crown=0.14, jaw=0.05, chin=0.16, square=2.0, outfit=[('scrubs', '#1fa59a', '#ffffff'), ('stethoscope',)], head_extras=[], props={'R': 'coffee'}, shoes='#f2f0ea')),
  ('Milo Grant', 'student', dict(CLEAN, build='kid', body='#e8402a', hair='#2a1c14', hair_style='fringe', hat=None, glasses=None, mustache=None, beard=None, eyes='big', brows='wedge',
      head_w=500, crown=0.1, jaw=0.06, chin=0.12, square=1.95, outfit=[('striped_tee', '#e8402a', '#f4f0e6'), ('backpack', '#2a6ac8')], head_extras=[], props={'R': 'phone_review'}, shoes='#2a6ac8', age='kid')),
]
HEIGHT = {'Otto Kessel': 1.72, 'Benny Lark': 1.86, 'Gerald Pike': 1.7, 'Maude Finch': 1.56, 'Rhea Sato': 1.82, 'Milo Grant': 1.3}
KEY = {'otto': 'Otto Kessel', 'benny': 'Benny Lark', 'gerald': 'Gerald Pike', 'maude': 'Maude Finch', 'rhea': 'Rhea Sato', 'milo': 'Milo Grant'}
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
