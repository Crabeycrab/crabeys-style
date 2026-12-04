# The cast of "The Floor That Sings" (an Edo-period castle with a nightingale floor), built with new_cast() so nobody
# repeats an earlier story; every garment was made new for this story (SKILL.md section 0).
import os, sys
TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../.claude/skills/crabeys-style/tools'))
sys.path.insert(0, TOOLS)
from crabey_wardrobe import new_cast
import story_wardrobe  # this story's own clothing, hats and props
STORY = 'The Floor That Sings'
PEOPLE = [
  # the carpenter: indigo happi coat with a hemp-leaf pattern, vermilion sleeve cords, twisted headband, topknot, steel square
  ('Jinbei', 'builder', dict(body='#2c3e6e', hair=None, hat=None, glasses=None, mustache=None, beard='stubble', head_extras=[('chonmage', '#1a1822'), ('nejiri', '#f4efe2', '#c8412e')],
      outfit=[('happi', '#2c3e6e', '#ece4cf', 'asanoha', '#a8bce4'), ('tasuki', '#d0482c')], props={'R': 'sashigane'}, shoes='#6a4a2e', head_w=455, crown=0.16, jaw=0.06, chin=0.15, body_w=1.0)),
  # the lord: pale-gold kimono under a moss-green winged kamishimo with nightingale crests, hakama, tall black eboshi, a gold fan
  ('Lord Tadakane', 'king', dict(body='#e0c27a', hair='#2a2428', hat='eboshi', hat_color='#1c1a1e', glasses=None, mustache='thin', beard='goatee', beard_color='#2a2428', head_extras=[],
      outfit=[('kosode', '#e0c27a', '#3f5a3a', '#f4efe2', '#6a2a3a', '#e3b23c'), ('kamishimo', '#41603c', '#f2ead2'), ('hakama', '#41603c')], props={'R': 'sensu'}, shoes='#f4efe2',
      head_w=470, crown=0.08, jaw=0.1, chin=0.12, body_w=1.12)),
  # the guard captain: steel-blue lacquered plates laced in saffron, black jingasa with a silver crescent, a spear, a big moustache
  ('Captain Okubo', 'knight', dict(body='#344660', hair=None, hat='jingasa', hat_color='#1e1c22', glasses=None, mustache='handlebar', beard='stubble', head_extras=[],
      outfit=[('lamellar', '#2e3d58', '#eaa93a')], props={'R': 'yari'}, shoes='#2a2220', head_w=500, crown=0.06, jaw=0.12, chin=0.1, square=2.15, body_w=1.28)),
  # the laughing guard: round, chequered chestnut coat, red-and-white twisted headband, a glowing paper lantern
  ('Goro', 'farmer', dict(body='#8a5a3a', hair=None, hat=None, glasses=None, mustache=None, beard=None, cheeks=True, head_extras=[('chonmage', '#2a2220'), ('nejiri', '#f4efe2', '#b8322c')],
      outfit=[('coat_pattern', '#8a5a3a', 'ichimatsu', '#4a2e20'), ('kosode', '#8a5a3a', '#4a2e20', '#f4efe2', '#2a2a30', '#e8d8b0')], props={'R': 'chochin'}, shoes='#3a2a20', head_w=505, crown=0.1, jaw=0.12, chin=0.08, body_w=1.38)),
  # the doubting guard: tall and thin, plum coat with a tortoise-shell pattern, a straw kasa, saffron cords
  ('Heishiro', 'detective', dict(body='#5a3a6a', hair=None, hat='kasa', hat_color='#c9a866', glasses=None, mustache='thin', beard=None, head_extras=[('chonmage', '#2a2228')],
      outfit=[('coat_pattern', '#5a3a6a', 'kikko', '#cfb2df'), ('tasuki', '#e3b23c')], props={}, shoes='#2a2228', head_w=430, crown=0.18, jaw=0.03, chin=0.2, body_w=0.86, body_h=1.25)),
  # the tiptoe guard: small, sea-green coat with wave scales, freckles
  ('Kiku', 'sailor', dict(body='#3a6e62', hair=None, hat=None, glasses=None, mustache=None, beard=None, freckles=True, head_extras=[('chonmage', '#3a2a1e')],
      outfit=[('coat_pattern', '#3a6e62', 'seigaiha', '#bfe4da'), ('kosode', '#3a6e62', '#224a40', '#f4efe2', '#e3b23c', '#c8412e')], props={}, shoes='#2a2220', head_w=470, crown=0.12, jaw=0.08, chin=0.14, body_w=0.95, body_h=0.95)),
  # the sliding guard: a big man in maroon with white sleeve cords
  ('Bunta', 'chef', dict(body='#7a2a2e', hair=None, hat=None, glasses=None, mustache='bushy', beard=None, head_extras=[('chonmage', '#1c1a1e')],
      outfit=[('kosode', '#7a2a2e', '#3a1618', '#f4efe2', '#2a2a30', '#e8e2d0'), ('tasuki', '#f4efe2')], props={}, shoes='#2a2220', head_w=520, crown=0.05, jaw=0.14, chin=0.06, square=2.15, body_w=1.45)),
  # the intruder in black: head wrap with an eye slit, cloth wraps, a crimson cord belt, rope and hook
  ('Kurokage', 'ninja', dict(body='#23242e', hair=None, hat=None, glasses=None, mustache=None, beard=None, head_extras=[('shinobi_hood', '#23242e')],
      outfit=[('wraps', '#23242e', '#8a1e2a')], props={'R': 'kaginawa'}, shoes='#33343e', head_w=445, crown=0.14, jaw=0.05, chin=0.16, body_w=0.95)),
  # 400 years later: a visitor filming the floor, and the tour guide with her flag
  ('Mei', 'student', dict(body='#f2b4c8', hair='#3a2a24', hair_style='bun', hat=None, glasses='round', mustache=None, beard=None, lashes=True, cheeks=True, head_extras=[],
      outfit=[('tshirt', '#e8508a', '#ffffff')], props={'R': 'phone'}, shoes='#f4f4f0', age='adult', head_w=460)),
  ('Guide Haru', 'pilot', dict(body='#2c7f8a', hair='#5a3a2a', hair_style='fringe', hat=None, glasses=None, mustache=None, beard=None, lashes=True, freckles=True, head_extras=[],
      outfit=[('tshirt', '#f2d06a', '#2c7f8a')], props={'R': 'tourflag'}, shoes='#2a2a30', head_w=450)),
]
HEIGHT = {'Jinbei': 1.68, 'Lord Tadakane': 1.66, 'Captain Okubo': 1.78, 'Goro': 1.62, 'Heishiro': 1.86, 'Kiku': 1.5, 'Bunta': 1.76, 'Kurokage': 1.7, 'Mei': 1.62, 'Guide Haru': 1.66}
KEY = {'jinbei': 'Jinbei', 'lord': 'Lord Tadakane', 'okubo': 'Captain Okubo', 'goro': 'Goro', 'heishiro': 'Heishiro', 'kiku': 'Kiku', 'bunta': 'Bunta', 'kuro': 'Kurokage', 'mei': 'Mei', 'haru': 'Guide Haru'}
import json
from crabey_wardrobe import make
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
        seed = json.load(open(SEEDS))[n]; role, over = next((r, o) for nm, r, o in PEOPLE if nm == n)
        _cache[n] = make(role, seed=seed, **over)
    return _cache[n], HEIGHT[n]
