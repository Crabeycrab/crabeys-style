# Crabey's style — production pipeline and hard-won lessons

How a video is actually built in this repo (three.js in headless Chromium + the user's Crabey character tools),
in order, with every mistake that has cost a re-render so far. Read with SKILL.md (the style and the user's rules).
Everything is made for THE story and voiceover being worked on: no poses, casts or sets prepared in advance.

## 0. Before starting
- Usage: check `list_events` (kind `rate_limit_event`) on the session. A full video costs about 5–8 % of the weekly
  limit; a cast redesign or a second framing round costs extra. Tell the user honestly whether it fits.
- Disk: a full render is about 6 GB of PNG frames (3000 frames). Check `df -h` first; a full disk truncates frames
  silently and can kill a render process mid-way. Old videos' `build/out/frames*` are only needed to re-render them:
  ask the user before deleting them.

## 1. Narration and references
- The user's narration is used exactly as sent. Word times: `tools/word_times.py narration.mp3 narration.lines.json
  narration_script.txt` (Whisper medium.en, audio decoded by ffmpeg first: this build's PyAV cannot open files).
- References: `tools/ref_study.sh video.mp4 outdir [t]` makes one overview sheet and one 12-frame motion strip.
  Look at the motion strip for how bodies, heads, hands and the camera move; never copy characters or outfits.

## 2. Build folder
- Copy the last video's `build/` (without `out/`, `sprites/`, jpgs) and link `node_modules`; rewrite
  `sets/world.js`, `cast.py`, `story_wardrobe.py`, `shots_list.js`; regenerate `shots_head.js` (WS/WE_/TEXT arrays from
  the word times, TOTAL ≈ narration + 1.2 s, imports from the new world). `shots.js = cat shots_head.js shots_list.js`.
- Syntax-check every JS file as a module (`cp x.js /tmp/x.mjs && node --check /tmp/x.mjs`). Never put a `//` comment
  in the middle of a one-line statement (it silently comments out the rest of the line); use `/* */`.
- Glowing objects (fire, hot metal, torches, lanterns, lightning) carry `userData.glow = { color, intensity, range,
  flicker }`; main.html turns the nearest four into real moving point lights every frame.
- `world.js` must export the interface main.html uses: scene, sun, sunDir, apply(state, f), reset(), update(t),
  onCam(cam, f), lightsNow(), practicals, groundAt(x, z), aimSun(). Guard the light pool when there are fewer lamps
  than pool lights.

## 3. Cast (approve before drawing any pose)
- `cast.py` PEOPLE via `new_cast(..., record=True)` (seeds in cast_seeds.json, cast_log.json updated). Clean style
  (`clean=True`, no blush/dotted stubble/gap teeth/ponytails). VERY fancy and story-true (SKILL.md §10).
- Render a cast sheet, check it against the story, send it, and only then draw poses. Sprite files are keyed by pose,
  not by look: after ANY cast change, move the old `sprites/` aside (e.g. `mv sprites sprites_oldcast`) or old
  drawings are silently reused.
- `story_wardrobe.py` adds this story's garments, hats, props and arm poses (`CC.Crabey.EXTRA_ARMS`). On the body,
  `band(u0, u1, …)` and `wrap(u, v)` space u differently: build panels that must line up with trims from `wrap` points.

## 4. Shots
- `shots_list.js`: one entry per narration beat; LANDS are word indices. Camera = `camera(f, land, next, hold, inn,
  out, extra)` with the voice-driven push; `aim()` places the subject in frame.
- Places are continuous takes: `PLACE[]` groups shots; inside a place the camera flies (look first, then move) to
  what the narrator names; cuts only between places; characters who move walk (steps planted per 30 cm).
- Plan a shot size and an energy for every beat (wide/medium/close/macro; fast/slow) — SKILL.md §10.
- The tall 9:16 frame is narrow: two people side by side must stand ≤ ~1.4 m apart for a medium two-shot.
- Craft beats show their material and result (hot bar on the anvil, water in a hollow tub, a real target).

## 5. Poses and checks
- `node collect.js reqs 0 TOTAL out/reqs.json 1` → `PROCS=4 python3 sprites.py out/reqs.json` (only missing poses
  are drawn; ~18/min). Arm in-betweens (`a>b@t`) are generated automatically by main.html. Walking uses the
  continuous gait `walk@p` (8 phases, driven by metres walked via `gait(dist)`) with swinging arms `swing@p`; lean,
  tilt and head lift move in fine steps (0.5°, 1°, 0.01) and fast hops stretch then settle the body.
- `node collect.js check 0 TOTAL out/check.json 3` → framing notes: faces at edges or under captions, cut feet,
  and `INSIDE …` (a body overlapping a wall, post or prop). Fix every flag. Feet are stood on the real surface by a
  downward ray (`standY`), with a contact shadow.
- Sitting: a seated card (`l: 'sit'`) rests on its HIPS, not its feet (sprites.py anchors it there; `fix_sit.py` re-anchors
  old sprites). Give the seat height as the position's y and put the card just past the seat's front edge, so the lower
  legs hang in front of the couch, bed or sofa. A person never stands on furniture made to sit or lie on.
- One still per shot (65 % into the shot) at scale 0.5 → a numbered sheet. Look at it yourself, fix, re-check, then
  send it to the user before the full render. Debug a blocked camera with `tools/ray_probe.js`.

## 6. Sound
- ElevenLabs: one calm instrumental song (eleven_music_v2_5) + a few key-moment effects (eleven_text_to_sound_v3),
  timed to the frame where each action happens. `tools/vocal_check.py music.mp3` must find no words.
- `finish.py`: TOTAL, cue list, music file, the duck under the twist line; mix to −14 LUFS.

## 7. Render and finish
- 3 parallel chunks: `node render.js main.html out/frames a b ""` (add `--jpg` for long videos: ~0.35 MB a frame
  instead of ~2 MB, no visible loss after the encode; verify with `verify_frames.py out/frames TOTAL 3 jpg`). A background watcher (until-loop on the frame
  count) is needed because detached renders do not notify.
- ALWAYS `python3 tools/verify_frames.py out/frames TOTAL` before encoding: missing, truncated and black frames
  (a render process can lose its GPU context and write every 3rd frame black with no error). Re-render the listed
  frames and verify again until clean.
- Long unattended runs: a job started with `nohup … &` dies when the cloud container is reclaimed while the session
  is idle (it happened twice in one evening). Run long work as a harness-tracked background command (Bash
  run_in_background, at most 2 h) and make it restartable (`pipeline_newlook.sh` skips finished steps); relaunch it
  on each completion notice, with a send_later check-in as a fallback.
- One browser must not render more than ~250 frames: after 500–1000 frames its WebGL context is lost and every later
  frame is black (17-Product Problem, even with nothing else running). Render with `render_chunk.sh A B` (batches of
  250, fresh browser each; render.js stops on a black frame and the batch is retried).
- Never run the full render while poses are still being drawn or collected (4 cores): under that load the render
  processes lost their GPU context, wrote hundreds of black frames and then died (17-Product Problem). Draw all poses,
  then render. `render.js … --resume` keeps finished frames and skips (logs) frames whose poses are missing.
- The voice-driven push moves the camera 30 % closer during a shot: a minimum camera distance must also stop the push
  (`minD`), or every medium shot ends as a giant face. `sprites/index.json` (`index_sprites.py`) lets main.html reuse a
  bigger drawing of the same pose when the camera moves back, so a framing change needs far fewer new drawings.
- `python3 finish.py out/frames ../final/name.mp4`, then check the file's timestamp and duration and a frame every
  4 s from the encoded mp4 before sending. Final mp4s are gitignored; commit everything else and push.
