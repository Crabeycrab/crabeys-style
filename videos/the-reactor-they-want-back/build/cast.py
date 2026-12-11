# The cast of "The Reactor They Want Back" (2026-12-11). Drawn with the Crabey tool plus ref_wardrobe.py, in the
# STYLE of the user's reference short about AI and nuclear power (oval peach heads a little taller than wide sitting
# on a capsule-shaped body about as tall as the head, long trouser legs, near-black ink, real fabrics, hair as a volume
# with a sheen) but with our OWN looks: every person is dressed for their job and life, with accessories that say who
# they are, and each has their own build and height.
#   Kenji Ito      - retired reactor operator, 31 years in the control room; calm, dry; keeps the souvenir key.
#                    Grey side-parted hair, round glasses, a faded plant cap, a quilted olive work vest over a
#                    brown flannel shirt, his old ID badge on a lanyard, a pen in the pocket; tall and a little stooped
#   Rosa Alvarez   - the neighbour who was eleven in 1979; warm, stubborn, asks hard questions. Dark curls with grey,
#                    hoop earrings, reading glasses, a beaded necklace, a polka-dot blouse under a mustard cardigan;
#                    short and round. rosa_kid: the same girl in 1979 (bob, headband, striped tee)
#   Lin Zhao       - Kenji's granddaughter: data-centre engineer, later hired for the restart. Bun, small earrings,
#                    a grey hoodie with a lanyard and badge (lin); a blue plant coverall, white hard hat, dosimeter
#                    badge and radio (lin_plant); slim, medium height
#   Dale Okafor    - restart-crew foreman: white hard hat, safety glasses, hi-vis vest over a red buffalo-check shirt,
#                    tool belt, radio; big and broad, full beard
#   Howard Pell    - owns the diner: paper cap, striped shirt, bib apron with a pocket, a towel, a moustache; short,
#                    chubby
#   extras: 1979 control-room operators (white shirts, ties, pocket protectors), Rosa's mother in 1979, a governor on
#   TV, a tech-company caller with a headset, utility engineers, a federal inspector, townsfolk
import os, sys, json
TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../.claude/skills/crabeys-style/tools'))
sys.path.insert(0, TOOLS)
from crabey_wardrobe import make
import ref_wardrobe  # the reference style's hair, fabrics, light, ink, turning bodies and proportions
STORY = 'The Reactor They Want Back'
C0 = dict(cheeks=False, freckles=False, teeth=None, marks=[], lashes=False, clean=True, tuft=False)
def P(skin, bw, h_body, height, head_w, chin=0.04, jaw=0.1, crown=0.12, square=2.0, **k):
    k = {'beard': None, 'mustache': None, **k}   # no random facial hair: only the people who are given it have it
    return dict(C0, skin=skin, body_w=bw, body_h=h_body, height=height, head_w=head_w, chin=chin, jaw=jaw, crown=crown, square=square, **k)
PEOPLE = {   # key: (role, seed, overrides, height in metres, trousers colour)
  'kenji': ('business', 51207, P('#f2d6b8', 0.92, 1.18, 3.45, 455, body='#6a4a32', hair='#c8c8cc', hair_style='crop', hat='cap', hat_color='#2a4a6a', glasses='round', glasses_color='#3a2a20',
      mustache=None, beard=None, eyes='heavy', brows='bushy', brow_color='#9a9aa0', outfit=[('buffalo', '#7a4a2e', '#2a1c14'), ('quilted', '#6e7440'), ('pocket', 0.45, 0.32), ('lanyard',)], props={}, shoes='#3a2a1e', age='old'), 1.78, '#5a5a62'),
  'rosa': ('grandma', 61307, P('#e8bc94', 1.14, 1.05, 3.0, 465, body='#f2eee6', hair='#3a2a24', hair_style='curls', hat=None, glasses=None, mustache=None, beard=None, eyes='heavy', brows='short',
      outfit=[('dots', '#c8406a'), ('denim', '#d8a43a'), ('necklace', '#c8402a')], props={}, shoes='#6a2a2a'), 1.55, '#4a3a5a'),
  'rosa_kid': ('student', 61309, P('#e8bc94', 0.98, 0.95, 2.6, 470, body='#f2c23a', hair='#3a2a24', hair_style='bob', headband='#e8506a', hat=None, glasses=None, eyes='big', brows='short',
      outfit=[('stripes', '#e8506a', '#f6f2ea')], props={}, shoes='#e8506a', age='kid'), 1.3, '#3a6ab8'),
  'lin': ('teacher', 71409, P('#f6dcc0', 0.9, 1.12, 3.3, 440, body='#8a8e98', hair='#1e1410', hair_style='bunback', hat=None, glasses=None, eyes='heavy', brows='short',
      outfit=[('heather', '#8e929c'), ('lanyard',), ('pocket', -0.45, 0.3)], props={}, shoes='#f2f2ee'), 1.62, '#2a3a5a'),
  'lin_plant': ('teacher', 71409, P('#f6dcc0', 0.9, 1.12, 3.3, 440, body='#2e5a9a', hair='#1e1410', hair_style='bunback', hat='hardhat', hat_color='#f4f4f0', glasses=None, eyes='heavy', brows='short',
      outfit=[('zip',), ('pocket', -0.45, 0.32), ('patch', '#f2c23a', 0.45), ('lanyard',), ('belt', '#2a2a30', '#c8ccd4')], props={}, shoes='#2a2a30'), 1.62, '#2e5a9a'),
  'dale': ('builder', 81511, P('#b07a52', 1.16, 1.25, 3.3, 485, body='#c43a2e', hair='#1a1210', hair_style='crop', hat='hardhat', hat_color='#f4f4f0', glasses=None, mustache=None, beard='goatee', beard_color='#2a1c14',
      eyes='heavy', brows='bushy', outfit=[('buffalo', '#c43a2e', '#1e1a1c'), ('hivis', '#d8f23a'), ('toolbelt',)], props={}, shoes='#4a2e1c'), 1.88, '#3a4458'),
  'howard': ('waiter', 91613, P('#f4d8bc', 1.18, 1.08, 3.05, 470, body='#f2f2ee', hair='#3a2618', hair_style='crop', hat='chef', hat_color='#f6f6f2', glasses=None, mustache='bushy', beard=None,
      eyes='heavy', brows='wedge', outfit=[('vstripes', '#c43a3a'), ('apron', '#f6f2ea')], props={}, shoes='#2a2a30'), 1.65, '#2a2a34'),
  # ---- extras
  'op1': ('business', 10101, P('#f0d0b0', 1.0, 1.12, 3.2, 450, body='#f6f6f2', hair='#3a2618', hair_style='side', glasses='square', glasses_color='#2a2a2a', eyes='heavy', brows='wedge',
      outfit=[('tie', '#7a2a2a'), ('pocket', 0.45, 0.32), ('buttons', '#e8e8e8', 0.0)], props={}, shoes='#2a2a30'), 1.75, '#4a4a52'),
  'op2': ('business', 10203, P('#c8926a', 1.04, 1.12, 3.2, 455, body='#e8eef4', hair='#1a1210', hair_style='crop', mustache='thin', eyes='round', brows='bushy',
      outfit=[('tie', '#2a4a7a'), ('pocket', -0.45, 0.32)], props={}, shoes='#2a2a30'), 1.78, '#3a3a42'),
  'mom1979': ('grandma', 10307, P('#e8bc94', 1.05, 1.15, 3.25, 455, body='#e8803a', hair='#3a2a24', hair_style='long', hat=None, eyes='heavy', brows='short',
      outfit=[('dots', '#f6e6c8'), ('belt', '#5a3a22', '#c8a050')], props={}, shoes='#5a3a22', age='adult'), 1.66, '#6a4a3a'),
  'governor': ('business', 10409, P('#f2d2b2', 1.05, 1.15, 3.25, 460, body='#f2f2ee', hair='#7a7a80', hair_style='side', eyes='heavy', brows='wedge',
      outfit=[('tie', '#a02a2a'), ('jacket', '#2a3044')], props={}, shoes='#1a1a1e'), 1.8, '#2a3044'),
  'caller': ('business', 10511, P('#d8a47c', 0.92, 1.12, 3.25, 445, body='#f2f2ee', hair='#1a1210', hair_style='long', eyes='heavy', brows='thin',
      outfit=[('gingham', '#3a6ab8'), ('jacket', '#1e2a3a'), ('lanyard',)], props={'R': 'phone'}, shoes='#1a1a1e'), 1.7, '#1e2a3a'),
  'engineer': ('business', 10613, P('#f0d0b0', 1.0, 1.15, 3.25, 450, body='#e8eef4', hair='#3a2618', hair_style='crop', hat='hardhat', hat_color='#f4f4f0', glasses='round', eyes='heavy', brows='wedge',
      outfit=[('tie', '#2a4a7a'), ('jacket', '#4a4e58'), ('lanyard',)], props={'R': 'clipboard'}, shoes='#1a1a1e'), 1.8, '#3a3e48'),
  'inspector': ('business', 10717, P('#b07a52', 0.98, 1.15, 3.3, 450, body='#2a3a5a', hair='#1a1210', hair_style='crop', hat='cap', hat_color='#2a3a5a', eyes='heavy', brows='bushy',
      outfit=[('zip',), ('patch', '#f2c23a', -0.45), ('lanyard',)], props={'R': 'clipboard'}, shoes='#1a1a1e'), 1.8, '#2a2a34'),
  'town1': ('farmer', 10819, P('#e8bc94', 1.1, 1.12, 3.15, 460, body='#3a6a9a', hair='#5a3a22', hair_style='crop', hat='cap', hat_color='#c43a2e', beard='goatee', beard_color='#5a3a22', eyes='heavy', brows='bushy',
      outfit=[('buffalo', '#3a6a9a', '#1e2a3a'), ('strap', '#5a3a22')], props={}, shoes='#4a2e1c'), 1.8, '#3a4a6a'),
  'town2': ('student', 10921, P('#f6dcc0', 0.95, 1.05, 3.1, 450, body='#3a8a5a', hair='#c87a3a', hair_style='long', eyes='round', brows='short',
      outfit=[('heather', '#4a9a6a'), ('patch', '#f6f2ea', 0.4)], props={}, shoes='#f2f2ee', age='adult'), 1.62, '#2a3a5a'),
  'town3': ('grandpa', 11023, P('#f2d6b8', 1.08, 1.1, 3.1, 455, body='#8a6a4a', hair='#d8d8dc', hair_style='crop', hat='fedora', hat_color='#5a4a3a', glasses='round', mustache='bushy', eyes='heavy', brows='bushy',
      outfit=[('gingham', '#7a4a2e'), ('jacket', '#7a6a52')], props={}, shoes='#3a2a1e', age='old'), 1.7, '#4a4a52'),
}
EARRINGS = {'rosa', 'lin', 'lin_plant', 'caller', 'town2', 'mom1979'}
HEIGHT = {k: v[3] for k, v in PEOPLE.items()}
_cache = {}
def build(name):
    if name not in _cache:
        role, seed, over, h, trousers = PEOPLE[name]
        c = make(role, seed=seed, **{k: v for k, v in over.items() if k != 'age'}, **({'age': over['age']} if 'age' in over else {}))
        c.jeans = trousers; c.earrings = name in EARRINGS; _cache[name] = c
    return _cache[name], HEIGHT[name]
