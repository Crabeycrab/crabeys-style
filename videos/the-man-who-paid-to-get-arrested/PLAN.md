# The Man Who Paid to Get Arrested

A Crabey's-style vertical short: 1080×1920 at 30 fps.

Prep was done on Tue 1 Dec 2026 with what was left of the week's usage. Production starts Thu 3 Dec at 03:30 IST (Wed 2 Dec, 22:00 UTC), when the weekly limit refreshes. A scheduled task wakes this session at 03:32 IST (trigger `trig_01BqhAQnVkjNfUVLTTXwZSsL`).

## The user's rules for this job
1. Style: crabeys-style. Read the repo copy, `.claude/skills/crabeys-style/SKILL.md`, in full. It is newer than the copy installed in `~/.claude/skills`: it adds the narrator, pacing, captions, realism, wind, real-light and everything-alive rules.
2. **Don't compromise on anything.** If something needs the user's permission or a choice, ask and wait. Never skip it or quietly settle for less. Stopping and resuming later is fine.
3. Usage: before each big step, read this session's latest `rate_limit_event` (`list_events`, session `session_01YbU1c4azQYZHQGEwUMQau3`, kinds `["rate_limit_event"]`).
   - When the `seven_day` utilization reaches 0.99: stop, commit and push, then `send_later` into this session at that window's `resetsAt` + 2 min to carry on.
   - Treat the `five_hour` window the same way, so a turn never dies mid-step.
4. Commit and push after every milestone. The container is reclaimed when the session is idle.
5. The user is on IST (UTC+5:30).

## Narration
- The user's text, word for word: `narration_script.txt`.
- It is 153 words, about 45 s with pace.py pauses. The skill's reference range is 205-295 words (55-78 s). The decision on length goes under "Decisions" below.
- The script already follows the skill's script rules:
  - a past-tense hook,
  - "You see, ...",
  - a present-tense story,
  - one rhetorical question,
  - it ends on the payoff.
- Voice: ElevenLabs "Mike - 2D & 3D POV/Storytime", `zfc8CJQpe8Kqyl0vvCzo`, `eleven_v4`, one call, `generations_count` 1.
- Then `tools/pace.py`, then loudnorm to -14 LUFS with true peak -1.5 dB.

## Environment (checked Tue 1 Dec)
- Reachable: huggingface.co and its CDN (needed for pace.py's Whisper model) and pypi.org. github.com is blocked, which is fine because nothing needs it.
- Installed:
  - Blender 4.0 (CPU only, no OpenImageDenoise)
  - ffmpeg 6.1
  - node 22
  - numpy and Pillow
- The machine has 4 cores and 15 GB of RAM.
- Still to install with pip (allowed): `faster-whisper soundfile`.
- The Blender MCP failed to connect at session start because Blender wasn't running. Either run `start-blender` for the MCP, or drive Blender headless with `blender -b -P script.py`. Headless is better for batch renders.
- The ElevenLabs connector is connected.

## Setting (new for this video)
**Exterior: a steep, narrow street on Tuesday at 8:40 am, after a night of rain.**
- Old three-storey row houses climb the hill. Wet basalt setts shine gold with reflections. There are granite kerbs and a gutter running with rainwater.
- The police station:
  - a narrow brick building that leans slightly, painted bottle green on the ground floor,
  - a blue glass "POLICE" lamp over the door,
  - a scuffed stone step,
  - a bike rack with one rusty bicycle,
  - a noticeboard of soggy flyers.
- Left neighbour: a laundromat, with steam from a wall vent and glowing round machine windows.
- Right neighbour: a bakery with a striped awning and loaves in the window.
- Above the street:
  - terracotta chimney pots,
  - laundry lines between the upper windows,
  - pigeons on the gutters,
  - a cat on a sill.
- Downhill, the street drops away to more rooftops and a harbour of masts in the far haze. The world ends there behind solid rooftops.
- A light breeze blows from the harbour.

**Interior: the front lobby at real scale (3 m ceiling).**
- Floor: worn black-and-cream checker tiles, with a scuffed path from the door to the desk.
- Walls: chipped bottle-green gloss paint below a cream dado rail.
- The front desk is long, in honey-varnished oak. On it:
  - a brass bell,
  - a pen cup whose pen is on a little bead chain (the story prop),
  - a rubber stamp,
  - an in-tray of forms,
  - a desk lamp,
  - a radio.
- Behind the desk:
  - pigeonholes,
  - a ticking wall clock,
  - a corkboard,
  - a slow ceiling fan.
- Venetian blinds throw slatted sunbeams with dust motes.
- Also in the lobby:
  - a wooden bench,
  - a coat stand with a dripping umbrella,
  - a bubbling water cooler,
  - a rubber plant,
  - a squeaky filing cabinet,
  - a bell over the door.
- An archway behind the desk leads to the cell block: three cells with iron bars, kept dark until the reveal. Then fluorescent tubes flicker on.

**Flashback: the hallway of his old building.** Dim, with peeling floral wallpaper, a bare bulb, a doormat, and the door of flat 3B with two old rent notices already taped on.

**His kitchen at night.** A tiny table under a warm pendant lamp, a pile of bills, a calculator and a napkin. Rain streaks the window, with the city's lights beyond.

**The smaller room (ending, sunset).**
- An attic under sloping beams.
- A narrow bed, with the suitcase fitting exactly underneath.
- A round window full of deep orange sunset.
- A hook with his cardigan, and a jar with a plant cutting.

## Cast (new designs; names are only for files)
- **Ned, the man.**
  - Body: tall and slightly stooped. A narrow bean head with short ginger tufts and big round tortoiseshell glasses.
  - Clothes:
    - a mustard cable-knit cardigan with mismatched buttons,
    - a pale blue shirt and a teal bow tie,
    - brown corduroy trousers a little too short,
    - red-and-white striped socks and scuffed brown shoes.
  - Props: a battered tan leather suitcase with a strap, faded stickers and a luggage tag. Later, the pen.
  - Moods: hopeful, stubborn (arms crossed), cosy, dreamy, shocked, then smug at the end.
- **Sergeant Marlow, the desk officer.**
  - Body: stout, with a wide bean head and grey hair in a tight bun. Reading glasses hang on a red bead chain.
  - Uniform: a navy tunic with brass buttons, epaulettes, a chest radio and a silver badge. Her peaked cap hangs on the coat stand.
  - Props: a coffee pot and mug, a knitted blanket from lost property, a wooden chair.
  - Moods: weary, suspicious (one brow up), stern, softening, then firm at the end.
- **Mr Crimp, the landlord (flashback).** Tall and thin with a long chin and slicked black hair. A shiny plum suit and a gold ring. He carries a tape roll and a stack of notices. Smug.
- **The cell crowd.** 10-14 varied extras packed into the three cells, pressed against the bars and reaching out:
  - a suited man with a briefcase,
  - an old lady knitting,
  - a teenager in headphones,
  - a chef,
  - someone waving a tin cup,
  - someone holding a cardboard "LET US OUT" sign.
  - Their reactions are randomly staggered.
- **Street extras.** A baker sweeping the step, a passing cyclist, pigeons, the cat.

## Shot list (24 shots; each switch lands on the [bracketed] word)
| # | Narration | Picture | Camera |
|---|---|---|---|
| 1 | A man paid a police officer to arrest him, | Lobby. He slaps a fan of banknotes on the desk and holds his wrists out together. The officer looks up over her glasses. | Medium-wide side view at desk height; the brass bell in the foreground at the frame edge |
| 2 | and the officer [refused] the money. | She slides the notes back with one finger, with a stern nod. | Switch to over his shoulder (reverse) |
| 3 | It's [Tuesday morning]. | The steep wet street in gold light: the station, bakery steam, pigeons. | Switch out through the window to a wide establishing shot of the exterior |
| 4 | He has [one suitcase] and zero crimes. | The suitcase thumps down on the wet setts (impact bump), next to his striped socks; a puddle reflection. | Ground-level object POV |
| 5 | He [walks into the station] and asks to be locked up. | The door swings open, the bell jingles, and a sunbeam spills over the checker floor. He walks to the desk. | Wide from the far corner behind the bench |
| 6 | The officer asks [for what]. | Her glasses slide down and one brow goes up (suspicious, 8° tilt). | Switch to a close-up of the officer |
| 7 | He offers to steal [a pen]. | His fingers creep toward the chained pen while his eyes dart to her. | Object POV from low on the desk top |
| 8 | The officer tells him to [go home]. | She points at the bright doorway. He looks back, deflated. | Over her shoulder, with her arm in the foreground |
| 9 | He [sits on the floor] instead. | He plops down cross-legged mid-lobby with the suitcase beside him and his arms crossed. | Crane up to top-down |
| 10 | The officer brings him [a coffee], | She crouches and hands him a steaming mug. | Low side view at floor level |
| 11 | then [a blanket], | The knitted blanket floats down onto his shoulders (light-object settle). | A slightly wider angle |
| 12 | then [a chair]. | He now sits on a wooden chair mid-lobby, with the coffee and blanket, like a living room. She sags back to the desk. | Wide from the door |
| 13 | [Wait]. | Push on him mid-sip. | Crash push |
| 14 | Why does he want [jail] so badly? | He gazes dreamily toward the cells. | POV from inside the dark cell block through the bars (bars as the foreground prop) |
| 15 | You see, his [landlord] just raised the rent for the third time. | The flashback hallway. Crimp tapes a third notice over two old ones on door 3B. Ned peeks through the door crack. | Switch with dissolve (time jump); cool and dim, with the bare bulb |
| 16 | Think about your [phone plan]. | A phone face-up on the kitchen table; its plan screen glows "$19.99/mo". His hand reaches in. | Close-up |
| 17 | You never read the [fine print], | A macro move along the contract's tiny text. It unrolls off the table edge and across the floor. | Macro / object POV |
| 18 | and suddenly it [costs double]. | The screen flips to "$39.98" (impact bump). His face pops in shock. | Back to the phone |
| 19 | He did [the math]: | The kitchen at night under the warm pendant lamp, with rain on the window. He scribbles on a napkin. | Medium |
| 20 | [jail is free], and it comes with [three meals a day]. | On the napkin, "RENT ↑↑↑" versus "JAIL = $0". He draws three little plates and circles them. Delighted. | Top-down insert |
| 21 | The officer finally [points at the door]. | Back to the present. She points firmly at the bright door, with an emphatic nod. | Switch with dissolve; wide from behind the desk |
| 22 | The cells are [already full] of people who wanted out. | The cell lights flicker on. All three cells are crammed with people reaching through the bars. Ned pops in surprise at the frame edge. Hold about 3 s for the laugh. | Swing round to the cell block |
| 23 | He leaves, [rents a smaller room], | The attic at sunset. He slides the suitcase under the narrow bed; it fits exactly. | Switch with dissolve (time jump) |
| 24 | and keeps [the pen]. | On the bed, he clicks the station pen, a broken bit of bead chain still dangling. A smug smile. | Close-up; hold about 1.5-2 s and end right after the last word |

## Grade by scene
- **Station and street:** Tuesday-morning gold. The sun comes from the front-left at about 40° through the door and blinds. Aim for about 23 % cast shadow.
- **Flashback hallway:** cool and dim, lit by the bare bulb.
- **Phone and kitchen:** a night grade with a warm practical light.
- **Back at the station:** late morning.
- **Attic:** sunset (deep orange into violet).
- Grade changes crossfade over 8-16 frames, inside the switch moves.

## Sound
- **Music.** A new theme: a sneaky little caper.
  - Plucked double bass, pizzicato strings and a bassoon melody over soft brushes, in a minor key that turns major at the end.
  - It sits under the voice.
  - It drops out on "Wait." and comes back lighter for the flashback.
  - It ends with a small warm button on "keeps the pen."
- **SFX:**
  - Outside: rain drips and gutters, a street murmur, pigeons.
  - The money slap, the door-bell jingle, footsteps on the tiles.
  - The suitcase thud.
  - Lobby: the clock ticking, the fan hum, the water-cooler glug.
  - Coffee pour, blanket swish, chair scrape.
  - Tape rip, the phone buzz, paper unrolling, pencil scribbles.
  - Fluorescent flicker-on, the crowd murmur, bars rattling.
  - The final pen click.
- The source is the user's choice; it goes under "Decisions".

## Captions
Captions are on, as SKILL.md §8 says: one word at a time, with the text centred at 70 % of the frame height and never covering a face.

## Build order (Thursday)
1. `git pull`. Read the repo SKILL.md and `references/` in full. Check usage.
2. Narration (skip if `narration/narration.mp3` exists). Run:
   - the ElevenLabs call, saved as `narration/narration_raw.mp3`,
   - `pip install -q faster-whisper soundfile numpy`,
   - `python3 .claude/skills/crabeys-style/tools/pace.py narration/narration_raw.mp3 narration/narration.wav`,
   - loudnorm, giving `narration.mp3` and `narration.lines.json`.
3. Lock the shot timings to the word times. Each move starts 0-2 words before the bracketed word.
4. Characters, per §5:
   - flat 2D cut-outs drawn in code with tapered brush ink,
   - a blendable expression set with wedge brows,
   - true turnaround views (never mirrored).
   - In Blender they are image planes that cast and receive real shadows.
5. Sets, per §2:
   - real scale, hand-painted textures, wear, AO and bounce light, wind and life,
   - camera-proof from every angle any shot or move sees.
6. Engine test before anything else: render one lobby frame at 1080×1920 in Cycles (CPU, no denoiser) and in EEVEE (headless).
   - Pick the one that meets the look (soft shadows, AO, bounce, real light) at a workable render time. Ask the user if neither meets the look in a workable time.
   - Measure the 23 % shadow target.
7. Animatic: a low-res pass of all 24 shots. Check:
   - the pacing,
   - freeze frames every 0.5 s,
   - dressing density,
   - shadows,
   - the rejected list.
   Fix and check again.
8. Final render in the background, in chunks. Then the caption overlay, the music and SFX mix (voice at -14 LUFS, true peak -1.5 dB) and the mux.
9. QC against every check in the skill. Send the video to the user with SendUserFile. Commit the sources and push.

## Decisions
- Script length: _pending (asked Tue 1 Dec)_
- Music and SFX source: _pending (asked Tue 1 Dec)_
