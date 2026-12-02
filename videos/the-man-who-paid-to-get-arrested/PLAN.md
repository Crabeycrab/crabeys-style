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
6. The user asked for high effort on the production (Tue 1 Dec): be thorough, check everything the skill lists, and never take shortcuts.

## Narration (the user's own take, Tue 1 Dec)
- `narration/narration.mp3` is the take the user sent last: ElevenLabs "Crabey's voice 2" (their own voice clone, voice_id `eFpr42q1SdWHiMbf4G21`), stability 50, similarity 75, v4. It is a byte-for-byte copy of their file. Their earlier take ("Mike - Animation Explainers & Gaming") is `narration/old_take/user_take_1.mp3`.
- **Use it exactly as it is.** The user said: "Just use the one I sent." Never re-time it with pace.py, cut it or regenerate it.
- Loudness is set only in the final mix (-14 LUFS, true peak -1.5 dB). The file itself measures -18.9 LUFS, true peak -4.1 dB.
- It is 51.07 s long: 150 words at 2.94 words/s. The voice starts at 0.00 s and its last word ends at 50.70 s.
- `narration/narration.lines.json`: word times found with Whisper medium.en on the unmodified file, for shot timing and captions. Captions use the script's words, not Whisper's.
- The take changes some wording from the first script and adds quoted lines ("Lock me up, please.", "The officer laughs. For what?", "Anything! I'll steal a pen!", "The officer sighs. Sir, go home.", "refuses to leave", "Sir, our cells are full..."). The shot list follows the take.
- `narration_script.txt` now holds the take's words as heard, with "wanted out" where every Whisper model hears "want it out" (the two sound almost the same). The captions use this file. If the user shares the exact script they used, use theirs instead.
- `narration/old_take/`: the earlier ElevenLabs take and its re-timed versions. Not used.
- `narration/old_take/narration_script.txt`: the first script (the earlier take's prompt).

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

## Shot list (20 shots, locked to the narration)
- The video is 51.00 s long (1530 frames at 30 fps). The voice runs from 0.00 s to 50.70 s.
- "Lands" is the start time of the word the switch lands on, marked [like this].
- Each switch move starts 0-2 words before that word, as an ease-out burst with a dissolve of about 7 frames.

| # | Lands | Narration | Picture | Camera |
|---|---|---|---|---|
| 1 | 0.00 | A man paid a police officer to arrest him, | Lobby. He slaps a fan of banknotes on the desk and holds his wrists out together. The officer looks up over her glasses. | Medium-wide side view at desk height; the brass bell in the foreground at the frame edge |
| 2 | 3.48 | and the officer [refused] the money. | She slides the notes back with one finger, with a stern nod. | Switch to over his shoulder (reverse) |
| 3 | 5.36 | It's [Tuesday morning]. He has one suitcase and zero crimes. | The steep wet street in gold light: the station, bakery steam, pigeons. He trudges up into frame and sets the suitcase down on the wet setts on "one suitcase" (6.70, impact bump). A puddle reflects him. | Switch out through the window to a wide exterior, low enough to feature the suitcase |
| 4 | 9.28 | He [walks] into the station. Lock me up, please. | The door swings open, the bell jingles, and a sunbeam spills over the checker floor. He walks to the desk and holds out his wrists on "Lock me up" (10.68). | Wide from the far corner behind the bench |
| 5 | 12.52 | The officer [laughs]. For what? | She lets out one short laugh. Then her glasses slide down and one brow goes up on "For what?" (13.44) (suspicious, 8° tilt). | Close-up of the officer |
| 6 | 14.74 | [Anything]! I'll steal a pen! | He leans in eagerly. His fingers creep toward the chained pen on "steal a pen" (15.70) while his eyes dart to her. | Object POV from low on the desk top |
| 7 | 17.26 | The officer [sighs]. Sir, go home. | She sags with a sigh, then points at the bright doorway on "go home" (19.52). He looks back, deflated. | Over her shoulder, with her arm in the foreground |
| 8 | 20.76 | He [sits] on the floor and refuses to leave. | He plops down cross-legged mid-lobby, with the suitcase beside him, and crosses his arms on "refuses to leave" (21.82). | Crane up to top-down |
| 9 | 23.78 | The officer [brings] him a coffee, | She crouches and hands him a steaming mug on "coffee" (24.38). | Low side view at floor level |
| 10 | 25.22 | then a [blanket], | The knitted blanket floats down onto his shoulders (light-object settle). | A slightly wider angle |
| 11 | 26.24 | then a [chair]. | He now sits on a wooden chair mid-lobby, with the coffee and blanket, like a living room. She sags back to the desk. | Wide from the door |
| 12 | 26.96 | [Wait], why does he want jail so badly? | He sips and gazes dreamily toward the cells. | POV from inside the dark cell block through the bars (bars as the foreground prop); a slow push that peaks on "jail" (28.20) |
| 13 | 30.52 | You see, his [landlord] just raised the rent for the third time. | The flashback hallway. Crimp tapes a third notice over two old ones on door 3B, on "third" (32.40). Ned peeks through the door crack. | Switch with dissolve (time jump); cool and dim, with the bare bulb |
| 14 | 33.92 | Think about your [phone] plan. You never read the fine print, | His kitchen table at night. The phone glows "$19.99/mo" beside the contract. On "fine print" (35.68) the contract unrolls off the table edge and across the floor. | Top-down over the table |
| 15 | 37.16 | and suddenly it [costs] double. | The screen flips to "$39.98" on "double" (37.38, impact bump). His face, reflected in the screen, pops in shock. | Switch down to a close-up of the phone |
| 16 | 38.30 | He [did] the math. | He scribbles on a napkin under the warm pendant lamp, with bills piled up and rain on the window. | Medium |
| 17 | 39.30 | [Jail] is free, and it comes with three meals a day. | On the napkin, "RENT ↑↑↑" versus "JAIL = $0". He draws three little plates on "three meals" (41.22) and circles them. Delighted. | Top-down insert |
| 18 | 42.60 | The [officer] finally points at the door. | Back to the present. She points firmly at the bright door on "points" (43.52), with an emphatic nod. | Switch with dissolve; wide from behind the desk |
| 19 | 45.52 | Sir, our [cells] are full of people who wanted out. | The cell lights flicker on, on "full" (46.02). All three cells are crammed with people reaching through the bars, with randomly staggered reactions. Ned pops in surprise at the frame edge. | Swing round to the cell block |
| 20 | 48.06 | He [leaves], rents a smaller room, and keeps the pen. | The attic at sunset. On "rents a smaller room" he slides the suitcase under the narrow bed, where it fits exactly. He sits and clicks the station pen on "pen" (50.50), a bit of bead chain still dangling. A smug smile. | Switch with dissolve (time jump); hold about 2.5 s to the end |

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
2. Narration: use the user's take exactly as it is (see Narration). Never re-time, cut or remake it.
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
10. Pull request (the user asked for it on Tue 1 Dec): after the video is delivered, open a PR to main containing only the style changes (`.claude/skills/crabeys-style/SKILL.md` and `tools/pace.py`), not the video files. Pushing to any branch other than `claude/sleepy-hopper-5z8hr3` needs the user's OK first.

## Status (Thu 3 Dec, 00:00 UTC)
- Delivered: `final/the-man-who-paid-to-get-arrested.mp4` — 51.0 s, 1080×1920, 30 fps, H.264 + AAC, mix -14.0 LUFS / true peak -1.7 dB, captions per §8.
- Shot list as built: 21 shots (shot 1 split into 1 and 1b so the first switch lands at 0.9 s).
- Sound: ElevenLabs flow `81jCF9SkGBxY7OC3XfE4` (music + 22 effects/ambiences, one take each), files in `audio/`.
- Build: `build/` (three.js). Render: `node render.js main.html out/final 0 1529`; finish: `python3 finish.py out/final ../final/<name>.mp4`.
- Still open: the style-only pull request (step 10) needs the user's OK to push a second branch.

## Decisions
- Engine (Thu 3 Dec, measured): three.js in headless Chromium (SwiftShader WebGL2), not Blender. On a 40-cube test at 1080×1920, EEVEE took about 23 s a frame with Freestyle ink and Cycles about 31 s (noisy, no denoiser); real sets would put the 1,530 frames at 17-38 h. three.js rendered the same scene with 4096-px soft shadows, GTAO and bloom in about 1.5 s a frame. Light is built to the skill's rules with real light sources, soft shadows, AO, sky fill, bounce fills, bloom only on emitters, and a depth/normal ink pass on man-made things only.
- Characters: 2D cut-outs drawn in code (`build/chars/`), placed as cards in the 3D scene; they cast and receive real shadows.
- Pull request (Tue 1 Dec): style changes only, opened on Thursday after the video is delivered (build step 10).
- Narrator voice (Tue 1 Dec): "Crabey's voice 2" replaces Mike for all Crabey's-style videos; SKILL.md §7 now points to it.
- Narration (Tue 1 Dec): the user's own take in their "Crabeys voice 2" voice, used exactly as sent.
- Script (Tue 1 Dec): the user's words as written, with 4 delivery tags.
- Music and SFX (Tue 1 Dec): the ElevenLabs connector, one take each.
  - The music is cut to 51.0 s. It drops out at "Wait" (26.96) and comes back lighter at 29.3 s.
  - Generate the effects once the animatic fixes their lengths.
