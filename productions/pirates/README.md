# The Crab's Doubloon (Crabey's style, pirates)

A ~53 s vertical (1080x1920, 30 fps) story short made with the `crabeys-style` skill.

**Story.** Captain Tilly Brack spots a bent palm with an X through her spyglass. She and her deckhand Pip row ashore
and dig at sunset until the shovel hits a chest. It holds one gold doubloon and a crab. The crab pinches the
captain's nose. That night, on the *Salty Margot*, the crab has taken her hat as its new perch.

## Pipeline
| file | runs in | what it does |
|---|---|---|
| `layout.py` | both | shared world coordinates, island height field |
| `chars.py` | python3 | 2D cut-out characters (bean heads, ball shading, brush ink, wedge brows, blendable faces, real 3D yaw) |
| `anim.py` | python3 | choreography per shot -> sprite PNG sequences + anchors (nose, hat) |
| `world.py` | Blender 4.0 | builds the cove: island, palms, jetty, hut, ship, sea, sky, ink outlines (inverted hull) |
| `looks.py` | Blender | day / golden / sunset / night lighting presets (one sun, coloured shadows) |
| `shots.py` | both | shot list, camera holds and switch moves, character placement, world events |
| `render.py` | Blender | renders one shot (Eevee) with sprite cards that catch light and cast shadows |
| `post.py` | python3 | dissolves, spyglass mask, vignette, upscale, mux |
| `audio.py` | python3 | synthesised shanty score, ambience and frame-synced foley |

```
xvfb-run -a blender -b --factory-startup -P world.py -- pirates.blend
python3 anim.py SPRITES
xvfb-run -a blender -b pirates.blend -P render.py -- s01_cove SPRITES FRAMES   # per shot
python3 audio.py soundtrack.wav
python3 post.py FRAMES soundtrack.wav crabs_doubloon.mp4
```
