# The cast of "The Ball in the Sky", built only with the user's tools (crabey_character + crabey_wardrobe).
# Colour-coded like the reference: the engineer wears the gold of his damper ball, the rival the grey of his concrete.
import os, sys
TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../.claude/skills/crabeys-style/tools'))
sys.path.insert(0, TOOLS)
from crabey_character import Crabey
from crabey_wardrobe import make
import story_wardrobe  # this story's own props

# height in metres (feet to the top of the head)
def build(name):
    if name == 'hero':       # the engineer: gold jacket over a white shirt, round glasses, neat black side hair, a rolled blueprint
        return Crabey(body='#f3f0e8', hair='#1e1a22', hair_style='side', part=1, glasses='round', glasses_color='#2a2430',
                      outfit=[('collar', '#f3f0e8'), ('jacket', '#d99a2b'), ('lanyard',)], props={'R': 'blueprint'}, shoes='#2a1c14',
                      head_w=445, crown=0.14, jaw=0.05, chin=0.17, square=2.0, body_w=0.98, seed=501), 1.72
    if name == 'rival':      # the rival builder: concrete-grey workwear, red hard hat, heavy jaw, stubble and a bushy moustache, a sledgehammer
        return Crabey(body='#7c828c', hat='hardhat', hat_color='#d2452a', mustache='bushy', beard='stubble',
                      outfit=[('vest', '#565b64'), ('reflective', '#ece6d8'), ('toolbelt',)], props={'R': 'sledge'}, shoes='#2b2b33',
                      head_w=505, crown=0.06, jaw=0.13, chin=0.1, square=2.16, body_w=1.28, seed=502), 1.8
    if name == 'boss':       # the boss: navy suit, red tie, silver slicked hair, half-moon glasses, always a coffee
        return Crabey(body='#f4f1ea', hair='#b9bdc6', hair_style='slick', glasses='half', glasses_color='#3a3036', mustache='thin', beard_color='#b9bdc6',
                      outfit=[('tie', '#c23a3a'), ('jacket', '#22305a')], props={'R': 'mug'}, shoes='#1c1612',
                      head_w=480, crown=0.05, jaw=0.1, chin=0.12, square=2.08, body_w=1.15, seed=503), 1.74
    if name == 'w1': return make('business', seed=504, hair_style='bun', lashes=True, cheeks=True, outfit=[('tie', '#e8b23a'), ('jacket', '#7a3a5e')], props={}), 1.64      # the 90th-floor worker who grabs a plant
    if name == 'w2': return make('business', seed=505, props={'R': 'mug'}), 1.72                                    # the worker whose coffee slides
    if name == 'tour1': return make('explorer', seed=506, props={'R': 'camera'}), 1.74                               # visitors at the ball
    if name == 'tour2': return make('grandma', seed=507, props={}), 1.56
    if name == 'tour3': return make('student', seed=508, age='kid', props={}), 1.18
    if name == 'kid': return make('athlete', seed=509, age='kid', props={}), 1.2                                     # the kid on the swing
    if name == 'cleaner': return make('builder', seed=510, body='#3a8a7a', hat='cap', hat_color='#2a6a5a', outfit=[('apron', '#2a5a4a')], props={'R': 'broom'}), 1.68
    raise KeyError(name)
