# The cast of "The Mud Blade": the clean style (thick even ink, solid eyes, lit hair), one facial feature at most,
# hats only where they say something (the samurai's helmet), nothing alike with any earlier cast.
#   Kaito Mori       - hero; a quiet swordsmith who cools steel two ways at once; dry, unbothered
#   Goro Tanabe      - rival smith; rich, loud forge, harder-hotter-longer; vain
#   Daisuke Oda      - samurai; the big laugher in a red surcoat and crescent helmet; tests the blades
#   Ren Kuroda       - samurai; tall, skeptical, whispers "He broke it"
#   Lord Hidemasa    - the lord; small, old, gold brocade, orders the test with a war fan
import os, sys, json
TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../.claude/skills/crabeys-style/tools'))
sys.path.insert(0, TOOLS)
from crabey_wardrobe import new_cast, make
import story_wardrobe  # this story's own clothing, hats and props
STORY = 'The Mud Blade'
CLEAN = dict(cheeks=False, freckles=False, teeth=None, marks=[], lashes=False, clean=True, tuft=False)
PEOPLE = [
  ('Kaito Mori', 'builder', dict(CLEAN, build='bean', body='#f2efe6', hair='#1c1614', hair_style='slick', tuft='bun', hat=None, glasses=None, mustache=None, beard='goatee', beard_color='#1c1614', eyes='heavy', brows='short',
      head_w=470, crown=0.12, jaw=0.08, chin=0.12, square=2.02, outfit=[('smith_robe', '#f2efe6'), ('leather_apron', '#8a5430')], head_extras=[], props={'R': 'hammer'}, shoes='#2a2220')),
  ('Goro Tanabe', 'builder', dict(CLEAN, build='round', body='#5a2a8a', hair='#2a1a10', hair_style='slick', tuft='bun', hat=None, glasses=None, mustache='handlebar', beard=None, eyes='narrow', brows='bushy',
      head_w=520, crown=0.1, jaw=0.12, chin=0.08, square=2.16, outfit=[('silk_haori', '#5a2a8a')], head_extras=[], props={'R': 'gold_hammer'}, shoes='#3a2a1a')),
  ('Daisuke Oda', 'knight', dict(CLEAN, build='stocky', body='#b8242a', hair='#141014', hair_style='side', hat='kabuto_moon', hat_color='#2a2a32', glasses=None, mustache=None, beard=None, eyes='round', brows='bushy',
      head_w=490, crown=0.14, jaw=0.05, chin=0.16, square=1.98, outfit=[('yoroi', '#b8242a', '#1a1a20', '#f2c040')], head_extras=[], props={}, shoes='#1a1a1e')),
  ('Ren Kuroda', 'knight', dict(CLEAN, build='tall', body='#22252e', hair='#120e12', hair_style='side', hat='kabuto_horn', hat_color='#1a1c22', glasses=None, mustache=None, beard=None, eyes='narrow', brows='thin',
      head_w=440, crown=0.16, jaw=0.04, chin=0.18, square=2.06, outfit=[('yoroi', '#22252e', '#3c6ec8', '#c8ced6')], head_extras=[], props={}, shoes='#1a1a1e')),
  ('Lord Hidemasa', 'king', dict(CLEAN, build='bean', body='#d8a838', hair='#d8d8e0', hair_style='receding', hat='kammuri', hat_color='#16161a', glasses=None, mustache=None, beard='goatee', beard_color='#ececf2', eyes='heavy', brows='bushy', brow_color='#d8d8e0',
      head_w=455, crown=0.1, jaw=0.1, chin=0.1, square=2.0, outfit=[('court_robe', '#d8a838')], head_extras=[], props={'R': 'gunbai'}, shoes='#2a1a2a', age='old')),
]
HEIGHT = {'Kaito Mori': 1.72, 'Goro Tanabe': 1.8, 'Daisuke Oda': 1.78, 'Ren Kuroda': 1.9, 'Lord Hidemasa': 1.56}
KEY = {'kaito': 'Kaito Mori', 'goro': 'Goro Tanabe', 'daisuke': 'Daisuke Oda', 'ren': 'Ren Kuroda', 'lord': 'Lord Hidemasa'}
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
