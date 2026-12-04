# The cast of "The Edge Behind Him", built only with the user's tools (crabey_character + crabey_wardrobe).
import os, sys
TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../.claude/skills/crabeys-style/tools'))
sys.path.insert(0, TOOLS)
from crabey_character import Crabey
from crabey_wardrobe import make
import story_wardrobe  # this story's own props

# height in metres (feet to the top of the head)
def build(name):
    if name == 'ivo':        # the traveler: moss-green, rust hair, knitted scarf, backpack; prop: a walking staff
        return Crabey(body='#4f9a5e', hair='#9a3e1c', hair_style='fringe', part=-1, tuft=True,
                      outfit=[('belt', '#5a3a22'), ('scarf', '#e0a23a'), ('backpack', '#8a5a34')], props={'R': 'staff'}, shoes='#5a3a22',
                      head_w=455, crown=0.16, jaw=0.05, chin=0.17, freckles=True, seed=401), 1.68
    if name == 'elder':      # the village elder: long white beard, plum robe, a book of the world
        return Crabey(body='#7e4f8e', hair='#e8e4dc', hair_style='side', beard='long', beard_color='#f2efe8', mustache='bushy',
                      outfit=[('robe', '#5e3a72'), ('sash', '#e3b23c')], props={'L': 'book'}, shoes='#3a2a1c',
                      head_w=470, crown=0.08, jaw=0.1, chin=0.1, square=2.1, seed=402), 1.6
    if name == 'neighbor':   # the laughing neighbor: sunflower-yellow, striped apron, bun, a market bag
        return Crabey(body='#e8b23a', hair='#3a2416', hair_style='bun', outfit=[('apron', '#d8584a')], props={'L': 'bag'}, cheeks=True, lashes=True,
                      shoes='#7a3a2a', head_w=450, crown=0.1, jaw=0.08, chin=0.14, seed=403), 1.62
    if name == 'v1': return make('teacher', seed=404, props={}), 1.66
    if name == 'v2': return make('grandpa', seed=405, props={}), 1.58
    if name == 'v3': return make('student', seed=406, age='kid', props={}), 1.15
    if name == 'v4': return make('gardener', seed=407, props={}), 1.64
    if name == 'crew1':      # theater stagehands in black
        return make('builder', seed=408, body='#2c2c34', hat='cap', hat_color='#1c1c22', outfit=[('belt', '#1c1c22')], props={'R': 'hammer'}), 1.7
    if name == 'crew2':
        return make('artist', seed=409, body='#2c2c34', hat='beret', hat_color='#1c1c22', outfit=[], props={'R': 'paintbrush'}), 1.66
    if name == 'actor':      # the actor on the stage, in a crown
        return make('king', seed=410), 1.7
    raise KeyError(name)
