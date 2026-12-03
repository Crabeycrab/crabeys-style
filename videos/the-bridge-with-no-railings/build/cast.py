# The cast of "The Bridge With No Railings", built only with the user's tools (crabey_character + crabey_wardrobe).
import os, sys
TOOLS = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../../.claude/skills/crabeys-style/tools'))
sys.path.insert(0, TOOLS)
from crabey_character import Crabey
from crabey_wardrobe import make

# height in metres (feet to the top of the head) for placing the card in the world
def build(name):
    if name == 'bram':      # the stubborn bridge keeper: plaid, overalls, tool belt, beanie, stubble; prop: hammer
        return Crabey(body='#d8462e', hair='#4a2e1c', hair_style='side', part=1, hat='beanie', hat_color='#f2c23a', beard='stubble',
                      outfit=[('plaid', '#2a1c14'), ('overalls', '#3a5fa0'), ('toolbelt',)], props={'R': 'hammer'}, shoes='#4a2e1c',
                      head_w=470, crown=0.14, jaw=0.08, chin=0.14, seed=301), 1.7
    if name == 'bram_autumn':  # a year later: the same keeper with a knitted scarf
        c, h = build('bram'); c.outfit = c.outfit + [('scarf', '#c8402a')]; return c, h
    if name == 'mayor':     # proud official: purple, black jacket, gold sash and medal, top hat, handlebar moustache; prop: clipboard
        return Crabey(body='#7a3fd0', hair='#9a9aa4', hair_style='side', hat='tophat', hat_color='#22222a', mustache='handlebar', beard_color='#9a9aa4',
                      outfit=[('jacket', '#22222a'), ('sash', '#e3b23c'), ('medal',)], props={'L': 'clipboard'}, shoes='#18181c',
                      head_w=500, crown=0.06, jaw=0.12, chin=0.08, square=2.2, body_w=1.15, seed=302), 1.72
    if name == 'oskar':     # the sarcastic merchant: blue, red vest, fedora; prop: a paper ticket
        return Crabey(body='#2c7fd6', hair='#2a1c14', hair_style='fringe', hat='fedora', hat_color='#6a5a4a', mustache='thin',
                      outfit=[('vest', '#c93a32'), ('buttons', '#e3b23c', 0.12), ('pocket', 0.45, 0.4)], props={'R': 'letter'}, shoes='#3a2a1c',
                      head_w=450, crown=0.18, jaw=0.04, chin=0.2, seed=303), 1.68
    if name == 'ma':        # his mother: the grandma preset; prop: broom
        return make('grandma', seed=304, props={'R': 'broom'}), 1.55
    if name == 'driver1':   # cart drivers / travelers
        return make('farmer', seed=305, props={}), 1.7
    if name == 'driver2':
        return make('explorer', seed=306, props={}), 1.65
    if name == 'driver3':
        return make('mail', seed=307, props={}), 1.68
    if name == 'driver4':
        return make('cowboy', seed=308, props={}), 1.72
    if name == 'guard':
        return make('knight', seed=309), 1.72
    if name == 'painter':
        return make('artist', seed=310, props={'R': 'sign:CAUTION'}), 1.66
    if name == 'kid':
        return make('student', seed=311, props={}), 1.15
    raise KeyError(name)
