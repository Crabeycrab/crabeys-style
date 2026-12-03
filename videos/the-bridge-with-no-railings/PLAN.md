# The Bridge With No Railings

A Crabey's-style vertical short: 1080×1920 at 30 fps, 77.75 s (2333 frames). Started Thu 3 Dec 2026.

## Rules for this job
- Crabey's style from this branch's SKILL.md, including the user's new rules: framing, character proportions and appeal, hair inside the head, worn clothes, one lighting per character, open world, and the camera follows the narration.
- Characters are built only with `tools/crabey_character.py` + `tools/crabey_wardrobe.py`, rendered as sprites per pose and placed as lit cards in the 3D world.
- Narration: the user's Crabey's voice 2 take, used exactly as sent (`narration/narration.mp3`, 77.7 s). Word times: `narration/narration.lines.json`.
- Usage rule: check `rate_limit_event` before big steps; at 0.99 stop, push, `send_later` at resetsAt + 2 min.

## World map (open world, everything built in one coordinate system)
- A deep canyon runs north-south (along z). Rims at y = 0, the river about 160 m below as a thread. Rock walls with layered strata, scree, pines on ledges; the canyon keeps going both ways into haze.
- **The bridge** spans the canyon east-west (x -16..16) at z = 0: a timber deck 3.2 m wide on two stone piers and a truss, stone abutments at both rims. Version A has thick, tall, brand-new railings; version B is bare.
- **East rim (x > 16):** the village. The bridgehead square with the accident board, the keeper's workshop, the mayor's hall with a clock, the market with the merchant's cart, and the mother's cottage. Roads lead off into the village and the hills behind.
- **West rim (x < -16):** the road continues through pines up into mountains.
- **Down the road (z = -180):** the second, fully railed bridge, visible in tele shots.
- **A frost pond** above the village for the ice example, with frozen edges and reeds.
- Dawn: the low sun from the east over the village (toward sun ≈ (0.8, 0.25, 0.3)), gold light raking across the canyon; pink-orange sky to blue; thin mist only far down on the river.

## Cast (all with the user's tools; one personality prop each)
- **Bram, the bridge keeper:** red plaid shirt, blue overalls, tool belt, yellow beanie, stubble. Prop: hammer.
- **Mayor Pell:** purple, black jacket, gold sash and medal, top hat, handlebar moustache. Prop: clipboard (accident reports).
- **Oskar, the merchant:** blue, red vest, fedora. Prop: a paper ticket.
- **Ma, his mother:** the grandma preset (bun, dots, necklace). Prop: broom.
- **Travelers / cart drivers:** a farmer, an explorer, a mail carrier and a cowboy. They hold reins.
- **A guard:** the knight preset. **A sign painter:** the artist preset, holding a CAUTION sign. **A kid on the ice:** the student preset.
- Mules pull the carts; carts and mules are 3D props.

## Shot list (camera follows the narration; each switch lands on the [word])
| # | Lands | Narration | Picture |
|---|---|---|---|
| 1 | 0.00 | He [tore] the railings off a mountain bridge, | Bram wrenches a railing section off the bridge; canyon below |
| 2 | 2.62 | and [nobody] fell off it again. | Carts creep safely over the bare bridge |
| 3 | 4.82 | It's [dawn] over a canyon so deep | Aerial: the canyon at dawn, the bridge tiny across it |
| 4 | 6.94 | the [river] looks like a thread. | Straight down from the bridge: the river, a thread far below |
| 5 | 9.54 | Every week, a [cart] rolls over the edge. | A cart slips off the rim road and tumbles; the driver leaps clear |
| 6 | 11.26 | The [railings] are thick, tall, and brand new. | Along the new railings: thick posts, fresh wood |
| 7 | 14.50 | The [mayor] asks if he wants more accidents. | The mayor confronts Bram at the bridgehead |
| 8 | 16.76 | A [merchant] asks if he's selling tickets to the bottom. | Oskar by his cart waves a ticket, sarcastic |
| 9 | 20.14 | His own [mother] asks if he's tired of the family. | Ma with her broom, hands on hips |
| 10 | 22.62 | [But] it gets weirder. | Push on Bram's determined face |
| 11 | 24.00 | He doesn't add [guards]. | A guard offers himself; Bram shakes his head |
| 12 | 25.56 | He doesn't add [signs]. | The sign painter holds CAUTION; Bram waves it off |
| 13 | 26.70 | He [pulls] off the railings one by one | Bram prying railings; a pile grows |
| 14 | 29.42 | and leaves the [bridge] as bare as a plank. | Wide side view: the bare bridge across the canyon |
| 15 | 31.44 | [Travelers] stop at the edge. | A mule cart halts at the bridgehead edge |
| 16 | 33.26 | They [stare]. | Close on two travelers staring at the drop |
| 17 | 34.28 | They [grip] their reins until their knuckles turn white. | Close: hands gripping the reins |
| 18 | 37.64 | Then, they [cross] at a crawl. | The cart creeps across the bare bridge |
| 19 | 39.28 | The [first] week? Zero accidents. The second week? Zero. The third? Zero. | The accident board: Bram chalks 0, 0, 0 |
| 20 | 44.54 | [Wait], how does removing the safety make it safer? | Push on the puzzled mayor |
| 21 | 48.42 | You see, [people] are careful when they feel the danger. | A traveler tiptoes along the bare edge, alert |
| 22 | 51.22 | Think about [walking] on ice. | The frost pond: the kid steps onto the ice |
| 23 | 52.50 | You don't [stomp]. | Close on a boot hovering, not stomping |
| 24 | 53.50 | You take [tiny] steps and watch your feet. | The kid takes tiny steps, eyes on his feet |
| 25 | 55.64 | The [railings] did the opposite. | Flashback: the railed bridge |
| 26 | 57.98 | They told every [driver] it was safe, | A confident driver trots onto the railed bridge |
| 27 | 59.58 | so they [hurried], chatted, and stopped looking. | Two drivers chat while trotting fast, not looking |
| 28 | 62.60 | Without them, the [bridge] itself says, "Pay attention." | Low along the bare deck to the abyss; push on "Pay attention" |
| 29 | 65.58 | A [year] later, his bridge still has zero accidents. | The board a year on: 365 days, 0 accidents; autumn leaves |
| 30 | 69.12 | The fully [railed] bridge down the road keeps losing carts. | Tele: the other bridge; a cart goes over despite the rails |
| 31 | 72.00 | [Travelers] now call it the safest bridge in the world, | Wide dawn: travelers crossing; SAFEST BRIDGE sign |
| 32 | 75.28 | and the [only] one they cross while holding their breath. | Close: a traveler crossing with puffed cheeks, holding breath; hold to the end |

## Status (Thu 3 Dec, 10:40 UTC)
- World (`build/sets/world.js` + `nature.js`), 32 shots (`build/shots.js`), sprite poses rendered with the user's Crabey tool (`build/sprites.py`, ~780 poses), framing checked in code (`node collect.js check`), QC contact sheets every 0.5 s (`out/qc_*.jpg`).
- Sound: ElevenLabs flow YuKBllyJq2MyVIy3jbMX, one take each: `audio/music_canyon.mp3` (instrumental, Whisper finds no vocals) + 15 effects/ambiences; mix in `build/finish.py` (-14 LUFS, -1.5 dBTP).
- Final render: 3 workers into `build/out/final_{0,1,2}`, then `python3 finish.py <frames> ../final/the-bridge-with-no-railings.mp4`.
- v3 delivered ~15:25 UTC (no shakes, music -19 dB under narration). v1 delivered 3 Dec ~11:50 UTC. v2 delivered ~14:05 UTC (ground contact, sun-facing shadow casters, sun visibility tint, rim light, carts on terrain, SE sun at ~20°): `final/the-bridge-with-no-railings.mp4` (77.77 s, 133 MB, -14 LUFS / -1.5 dBTP), not in git (over 100 MB).
- v4 sound delivered ~15:35 UTC: new slow calm song `audio/music_calm.mp3` (one ElevenLabs take, no vocals), only calm story effects (no wind beds, whooshes or extra noises), music ~18 dB under the narration.
- v6 delivered ~17:20 UTC (reference lessons: talking mouths, expression beats per phrase, winks, gritted teeth, looks to camera, idle sway, slow push-ins; calm sound). 150 MB, not in git.
