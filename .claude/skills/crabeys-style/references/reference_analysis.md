# Reference analysis (5 shorts, frame by frame, 4 agents) - measured numbers
px at 360 wide unless noted (x3 for 1080).

## Camera / POV / transitions
- Motion budget: static 25 %, drift 41 %, moving 31 %, fast 3 %; median 1.5 px/f. ~17 setups/video, 3-3.8 s each; something changes every 1-1.6 s.
- Holds 15-44 f (median 22 f), always creep: +0.1 %/f push (0.03-0.32), 0.2-0.7 px/f drift; 1/4 of holds pull out (-0.02..-0.2 %/f). No handheld jitter. (User override: do NOT copy this creep. Holds are still unless the camera has a job; see SKILL.md section 4.)
- Moves 12-45 f: ~11 f to peak, ~10 f ease-out; fast reveals peak in 2-9 f then 15-30 f ease-out. Zoom -4..+3 %/f, crash push +8..+18 %/f; roll 0.5-2.5 deg/f (7-41 deg total). Crane-outs to x0.07-0.3, push-ins x2-x7.
- Transitions (70): cross-dissolve 52 (median 7 f, 6-9), usually DURING a camera move, 8 graphic matches; hard cuts 11 (0-8 per video); whip->dissolve (3->33 px/f over 9 f, dissolve at peak); crash push->dissolve (3->46 px/f in 8 f); whip pans 4-14 f; foreground wipe 2-4 f; push-through (pupil/porthole) 10-15 f; white-out 16-27 f.
- Foreground props: 20-25 % of shots, 15-40 % of frame at an edge, SHARP and ink-outlined.
- No shake on impacts (2-frame zoom bump +6-7 %/f instead). Motion blur only >20 px/f, mild, background only.
- Reactions: slow push x1.14-1.9 over 12-34 f + 3-7 deg roll; punchline crash push x1.6-7.4 in 8-23 f -> dissolve. Hold 10-20 f after a reaction lands before moving.
- Lens: wide 20-28 mm feel; eye level / slightly high mostly; plus top-down, worm's-eye, 15-30 deg dutch, object POV, OTS, tele for far things.

## Lighting / shadows / grade
- Grade: L* mean 44 (day 50-65, night 25-35), std 19, saturation 46 % (storm/night 70-78), blacks lifted (p1 L* 11 = #1c1c22), clipping <0.2 % (filmic).
- Shadows are coloured, not black: 43-74 % (median 56 %) of lit L*, shifted blue-violet (hue 280-345, chroma ~18) in 65 % of frames; warm only under tungsten/fire.
- Day sun #fff4e0, elevation 45-60 (morning 30-35), 30-60 deg off the camera axis, from FRONT-LEFT or BACK-RIGHT, never frontal. Hemi sky #9fb4e8 / ground #6b5a70.
- Sunset: sun 5-10 deg behind the subject, shadows toward camera over 40-55 % of the lower frame, shadow #565075, lit #d68d40, orange rim #ffbd78.
- Night: ambient #1d2366-#272c40, moon #c8cce0 at 15-25 deg from behind, warm pools (#ffb060, 3-5 m) under characters, 40-70 % pixels below L* 25.
- Shadow coverage: day 5-15 % (plaza 15-25), sunset 40-55 %; bottom of frame always darker (bottom row 0.51-0.75 of centre).
- Glow only on emitters; halo to 10 % at 2-4x core radius (55-135 px at 1080). God rays ~10 % frame width at 56 deg.
- Fog only far (from 30-40 % of scene depth). DOF bg 5.5-11 px in MS/CU, ~6 px wides. Vignette 0.8 day / 0.5 night.
- Mood/grade changes: 8-16 f crossfades during camera moves; climaxes 45-70 f; flashes 8 up / 8 down.

## World / set dressing
- Two families: painted toon 3D WITH tinted ink lines (Sailors, Second, Town) vs clean PBR without lines (Prisoner, Samurai).
- No full-frame paint filter: painterly feel = hand-painted textures (soft gradients, 2-4 px strokes), no grain.
- Props: 8-15 per medium shot, 20-30 per wide; 3-6 within 3 m of the characters; continuous midground wall; far silhouettes in haze.
- Ground in 3 layers: painted base (>=1024), seam/rut pattern, 30-100 scattered instances (stones, debris, leaves) + contact shadows.
- Instancing for scale (100-300 buildings, 500-2000 grass cards), +-10 % variation.
- Ink on 3D: 2 px median (3-4 near, 1 far), tinted #422a2d / #494e6e / #52585c, thinner and lighter than character lines.
- Signs: 1-3 readable per set, caps 10-20 px tall; glowing screens. >=4 materials per set; shiny metal/glass only on hero props.
- 1-3 hero establishing shots per video with 100+ instanced elements in haze.

## Characters
- NOTE: the user found these measured reaction/nod timings read as shaking. SKILL.md's 'Head bounce (BOUNCY)' rule overrides them.
- Reaction at frame t: sweat drop at t-4; "squeeze" face t-2..t-1; new face at t with head scale x1.07 and lift 5 % of head width in 2 f; settle to x0.98 over 5 f; arm pose 2-4 f long, 0-14 f later; camera push from t+2.
- Nods: small -8 % over 10 f; emphatic -17 % over 9 f, hold 6, up 6, rebound at 50 %. Smug rock +-7 %, 9.5 f period, 3 cycles decaying.
- Walk: 11 f per step, head bob 23 % of head width p-p (lowest at contact), body rock +-9 deg, sway +-6 px, arm swing +-20 deg.
- No idle breathing (true holds, 3-6 f freezes ok). Blinks 2 f every 2-4 s, on head moves. Mouth flap every 1-3 f while talking.
- Faces swapped not tweened, back<->front 1-frame swap, mirrored cards (USER OVERRIDES: blended faces, real turns, never mirrored, ball-shaded heads).
- Hats are the main secondary motion: fly off and fall back over 20-30 f. Falls: stiff pivot over 9 f, impact face on contact, ~25 f dust.
- Characters: contact shadow + cast shadow along the key, occluded by props, DOF on far characters; heads near white, tint toward warm practicals only (x(1,.85,.75)).

## Narration timing (9 unique reference shorts, faster-whisper small.en word timestamps)
- Voice starts at 0.0 s in every video and runs to the end (last word 0.2-0.4 s before the end). No intro or outro.
- Words: 204-295 per video (55.4-77.8 s). Overall 3.36-3.93 words/s (mean about 3.7); 3.80-4.37 words/s excluding pauses (mean about 4.2).
- Rate per 10 s window (mean of all videos): 0-10 s 3.67, 10-20 s 3.91, 20-30 s 3.58, 30-40 s 3.72, 40-50 s 3.74, 50-60 s 3.36 words/s.
- Gaps between words: after "." median 0.20 s (p25 0.16, p75 0.26, p90 0.32); after "," median 0.18 s (p25 0.14, p75 0.24, p90 0.30); after "?"/"!" median 0.25 s (p90 0.40); inside phrases 0. Only 16 gaps over 0.35 s in all 9 videos, max 0.54 s, all before a time or scene jump or after a reveal.
- Sentences: median 13 words, mean 15.5, p25 8, p75 20. Most common sentence/clause openers: and, but, he, so, you, then.
- Structure: a one-line past-tense hook, "You see, ..." world explanation, the story in present tense, inline quoted dialogue, 0-3 questions, a one-line twist ending.

## Shot pacing vs narration (9 unique reference shorts; shot changes from a colour-layout change detector, checked visually; word times from faster-whisper)
- Shots per video 16-24 (mean about 21). Shot length median per video 1.8-3.2 s (overall about 2.3 s), mean 2.6-3.7 s, min 0.6-0.9 s, longest 7-10 s (one 16.6 s continuous take).
- First switch at 0.6-4 s (one video 9 s). Last shot 1.4-6.4 s.
- Where switches land: 40 % within 0.5 s of a sentence start (median 0.2 s after the first word), 19 % at a comma/clause, 41 % mid-sentence on the new noun or verb being introduced.
- About 1.9 shots per sentence; words per shot median 8 (p25 5, p75 15).
- Explanation passages switch every 1-2 s (one shot per new idea); emotional/dialogue beats hold 5-7 s.
