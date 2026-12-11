// ---------- places, helpers ----------
// One continuous camera per place (PLACE groups below): inside a place the camera flies to what the narrator names;
// cuts only between places. Shot sizes and pace follow the story: wide to open a place, medium for actions,
// close for reactions and punchlines, macro and slow orbits for explanations (SKILL.md section 10).
const NIGHT = { time: 'night' }, MORN = { time: 'morning' }, DAY = { time: 'day' }, DUSK = { time: 'dusk' }, PARTY = { time: 'party' }, STUDIO = { time: 'studio' };
const O = (focus, range = 6, extra = {}) => ({ focus, focusRange: range, bloom: 0.35, ...extra });
const ease = u => u * u * (3 - 2 * u);
const ramp = (f, f0, n) => ease(clamp((f - f0) / n));
const MS = [-0.3, 0, -2.15];                                   // Mina at her sink
const BINP = [0.8, 0, -2.0];                                   // Mina at the pedal bin
const CAL = [2.05, 1.62, -2.6], NOTE = [2.05, 1.32, -2.3];     // the week calendar and the reunion note on the right wall
const CL = CLINIC.x, SK = SKIN.x, FD = FIELD.x, LV = LIVING.x, RU = REUNION.x;
const COUCH = [CL - 1.0, 0.7, -2.5], SEAT = [CL - 0.91, 0.71, -2.22],   /* SEAT: the couch's front edge, where a patient sits */
      OS = [CL + 0.45, 0, -1.9], DESK = [CL + 1.0, 0, -2.9];
const PORE = [SK + 1.5, 3.7, 1.7], DERM = [SK, 2.0, 2.0], TOP = [SK + 0.5, 4.15, 0.6];
// an orbit around a point while the narrator explains (degrees a0 -> a1 over the shot, voice-paced)
const orbit = (c, r, h, a0, a1, f, f0, f1) => { const a = (a0 + (a1 - a0) * VK(f, f0, f1)) * Math.PI / 180; return [c[0] + r * Math.sin(a), h, c[2] + r * Math.cos(a)]; };
let _i = 0;
const NX = i => (i + 1 < LANDS.length ? LANDS[i + 1] : TOTAL + 40);
// cam: a framed camera for shot i; sub = what to frame, sx/sy where it sits on screen
const MIN_D = 2.8, PUSH_MIN = 2.3;   // big cartoon heads: a camera closer than this turns a close-up into a giant face
const C = (f, i, pos, sub, fov = 50, sx = 0.5, sy = 0.42, inn = {}, extra = {}) => { const d = Math.hypot(pos[0] - sub[0], pos[1] - sub[1], pos[2] - sub[2]); if (d < MIN_D) { const k = MIN_D / d; pos = [sub[0] + (pos[0] - sub[0]) * k, pos[1], sub[2] + (pos[2] - sub[2]) * k]; } return camera(f, LANDS[i], NX(i), { pos, tgt: aim(sub, pos, fov, sx, sy), fov }, inn, {}, { minD: PUSH_MIN, ...extra }); };   /* the voice push stops at PUSH_MIN from the subject */
const CO = (f, i, pos, tgt, fov = 50, extra = {}) => camera(f, LANDS[i], NX(i), { pos, tgt, fov }, {}, {}, { noPush: true, still: true, ...extra });
const be = beat;                                                 // expression keys over time: [[frame, {expr: weight}], ...]
const mina = (c, pos, face, o = {}) => ch(c, pos, face, o);
/* ---- the skin cutaway (sets/skin.js): cameras in front of the cut face (z = 2) that frame a w x h region at any frame
   aspect; one belt-speed timeline for the whole video so the cells never jump; SKS builds a whole cutaway shot */
const FZ = 2.0, FOL = ASP < 1 ? 0.85 : 0.35;                     // how much a tall frame pans to follow the fingertip
const FC = (x, y, wd, ht, o = {}) => { const fov = o.fov ?? 40, th = Math.tan(fov * PI / 360), d = ASP < 1 ? Math.max(ht, wd * 0.55) / (2 * th) : Math.min(o.dmax ?? 14, Math.max(ht / (2 * th), wd / (2 * th * ASP)));   /* a tall frame fills its height and lets the sides crop */
  const side = o.side ?? 0, up = o.up ?? 0.35; return { pos: [SK + x + side * d, y + up * d, FZ + d * Math.sqrt(Math.max(0.2, 1 - side * side))], tgt: [SK + x, y, FZ], fov }; };
const SPKEYS = () => [[F(87), 0.5], [F(104), 0.75], [F(122), 0.75], [F(122) + 30, 0.1], [F(139), 0.1], [F(139) + 14, 1.6], [F(151), 1.1], [F(186), 0.8], [F(308), 0.6], [F(322), 0.6], [F(322) + 10, 1.8], [F(340), 1.0], [F(422), 0.8]];
let _spk = null; const BELTF = f => { const K = _spk || (_spk = SPKEYS()); let ph = K[0][1] * K[0][0] / 30, sp = K[0][1]; if (f <= K[0][0]) return { ph: K[0][1] * f / 30, speed: sp };
  for (let j = 1; j < K.length; j++) { const [a, sa] = K[j - 1], [b, sb] = K[j], e = Math.min(f, b); if (e > a) { const se = sa + (sb - sa) * (e - a) / (b - a); ph += (sa + se) / 2 * (e - a) / 30; sp = se; } if (f <= b) return { ph, speed: sp }; }
  const [a, sa] = K[K.length - 1]; return { ph: ph + sa * (f - a) / 30, speed: sa }; };
const lvS = (a, b, t) => a.map((x, j) => x + (b[j] - x) * t);
const SKS = (f, i, A, B, k, skin, extra = {}) => { const pos = lvS(A.pos, B.pos, k), tgt = lvS(A.tgt, B.tgt, k), fov = A.fov + (B.fov - A.fov) * k, dd = Math.hypot(pos[0] - tgt[0], pos[1] - tgt[1], pos[2] - tgt[2]);
  return { cam: CO(f, i, pos, tgt, fov), state: { ...STUDIO, ...(extra.state || {}), skin: { ...BELTF(f), ...skin } }, chars: {}, opts: O(dd, Math.max(3, dd)), sun: [tgt[0], 0, 1.2, 7] }; };


const DEFS = [
  // ===== BATH, night: the 17 products =====
  // 1 — "She owns 17 skincare [products]," : wide, the crowded vanity under the bulb mirror; the camera glides in
  i => ({ at: (f, w) => ({ cam: C(f, i, [1.6, 1.65, 1.4], [-0.4, 1.15, -2.4], 54, 0.5, 0.45, {}, { push: [0, NX(i), 0.35] }),
      state: { ...NIGHT, week: 0 }, chars: { mina: mina('mina', MS, [-0.3, -3], { e: be(f, [[0, { neutral: 0.5, hopeful: 0.5 }], [F(3), { happy: 0.5, smug: 0.5 }]]), a: ['down', Math.floor(f / 20) % 2 ? 'present' : 'hold'], p: { R: 'serum' }, faceCam: 0.6 }) },
      opts: O(3.6, 6), sun: [-0.3, 0, -2.4, 4] }) }),
  // 2 — "and her skin has never looked [worse]." : close: she leans to the mirror, touches a spot, deflates
  i => ({ at: (f, w) => ({ cam: C(f, i, [0.3, 1.55, -0.6], [MS[0], 1.5, MS[2]], 46, 0.5, 0.4),
      state: { ...NIGHT, week: 0 }, chars: { mina: mina('mina', MS, [-0.3, -3], { e: be(f, [[0, { scared: 0.5, sad: 0.5 }], [F(9), { sad: 1 }], [F(11), { sad: 0.5, tired: 0.5 }]]), a: ['down', 'cheek'], faceCam: 0.75, tl: -4, hl: hop(f, F(11), -0.03) }) },
      opts: O(1.7, 3), sun: [-0.3, 0, -2.4, 4] }) }),
  // 3 — "Vitamin C. Three [serums]." : macro along the counter, bottle after bottle
  i => ({ at: (f, w) => ({ cam: CO(f, i, [lerp(-1.3, 0.2, ramp(f, LANDS[i], NX(i) - LANDS[i])), 1.3, -2.05], [lerp(-1.5, 0.1, ramp(f, LANDS[i], NX(i) - LANDS[i])), 1.0, -2.95], 40, { near: 0.03 }),
      state: { ...NIGHT, sparkle: [[-1.25, 1.1, -2.95, F(13)], [-0.9, 1.12, -2.9, F(15)]] }, chars: {}, opts: O(0.7, 0.8, { dof: 0.6 }), sun: [-0.5, 0, -2.9, 3] }) }),
  // 4 — "a jade [roller]," : she rolls the jade roller up her cheek, eyes closed in hope
  i => ({ at: (f, w) => ({ cam: C(f, i, [-0.9, 1.55, -0.9], [MS[0], 1.5, MS[2]], 44, 0.5, 0.4),
      state: { ...NIGHT }, chars: { mina: mina('mina', MS, [-0.3, -3], { e: { dreamy: 0.75, hopeful: 0.25 }, a: ['down', Math.floor(f / 7) % 2 ? 'cheek' : 'cheeks'], p: { R: 'jade_roller' }, faceCam: 0.7, blink: 1, tl: 4 * Math.sin(f / 9) }) },
      opts: O(1.6, 3), sun: [-0.3, 0, -2.4, 4] }) }),
  // 5 — "a cat-shaped face [mask]," : the cat sheet mask, a proud pose for the mirror
  i => ({ at: (f, w) => ({ cam: C(f, i, [0.1, 1.5, -0.7], [MS[0], 1.48, MS[2]], 46, 0.5, 0.4),
      state: { ...NIGHT }, chars: { mina: mina('mina_mask', MS, [0, 0], { e: be(f, [[0, { smug: 0.5, happy: 0.5 }], [F(23), { happy: 1 }]]), a: ['hip', 'wave'], faceCam: 0.85, hl: hop(f, F(21), 0.05) }) },
      opts: O(1.6, 3), sun: [-0.3, 0, -2.4, 4] }) }),
  // 6 — "and still, acne, dark marks, and the first fine lines near her [eyes]." : a slow push into her face
  i => ({ at: (f, w) => ({ cam: C(f, i, [-0.15, 1.6, -1.0], [MS[0], 1.62, MS[2]], 40, 0.5, 0.4, {}, { push: [LANDS[i], NX(i), 0.4], minD: 1.5 }),
      state: { ...NIGHT }, chars: { mina: mina('mina', MS, [0, 0], { e: be(f, [[0, { scared: 1 }], [F(26), { scared: 0.5, scared: 0.5 }], [F(32), { sad: 0.75, scared: 0.25 }]]), a: ['down', f < F(31) ? 'cheek' : 'chin'], faceCam: 0.9, look: f > F(31) ? [0.15, -0.1] : undefined }) },
      opts: O(1.1, 2), sun: [-0.3, 0, -2.4, 3] }) }),
  // 7 — "Three years and a small fortune chasing the next miracle [bottle]," : she holds a new bottle up to the light, starry-eyed
  i => ({ at: (f, w) => ({ cam: C(f, i, [0.9, 1.4, -0.9], [MS[0], 1.5, MS[2]], 48, 0.5, 0.42),
      state: { ...NIGHT, sparkle: [[MS[0] + 0.35, 1.95, MS[2] + 0.1, F(46)]] }, chars: { mina: mina('mina', MS, [1, 0], { e: be(f, [[0, { tired: 0.5, sad: 0.5 }], [F(43), { hopeful: 0.5, delighted: 0.5 }], [F(46), { delighted: 1 }]]), a: ['down', f < F(43) ? 'hold' : 'up'], p: { R: 'serum' }, faceCam: 0.7, hl: hop(f, F(46), 0.05) }) },
      opts: O(2.0, 3), sun: [-0.3, 0, -2.4, 4] }) }),
  // 8 — "so she finally books a [dermatologist]." : she sets the bottle down, a determined nod
  i => ({ at: (f, w) => ({ cam: C(f, i, [1.4, 1.6, 0.6], [MS[0], 1.3, MS[2]], 52, 0.5, 0.45),
      state: { ...NIGHT }, chars: { mina: mina('mina', MS, [1.5, 0], { e: be(f, [[0, { sad: 0.5, tired: 0.5 }], [F(50), { determined: 1 }]]), a: ['down', f < F(50) ? 'hold' : 'fists'], faceCam: 0.7, hl: hop(f, F(51), 0.05) }) },
      opts: O(3.2, 5), sun: [-0.3, 0, -2.4, 4] }) }),
  // ===== CLINIC =====
  // 9 — "The doctor looks at her face for ten [seconds]," : Dr. Osei leans in with the ring-light magnifier
  i => ({ at: (f, w) => ({ cam: C(f, i, [CL + 0.9, 1.55, 0.6], [CL - 0.45, 1.25, -2.3], 50, 0.5, 0.44, { pos: [1.5, 0.6, 1.5] }),
      state: { ...DAY }, chars: { osei: ch('osei', [CL + 0.3, 0, -1.95], [SEAT[0], SEAT[2]], { e: be(f, [[0, { neutral: 0.5, suspicious: 0.5 }], [F(60), { suspicious: 1 }]]), a: ['down', 'present'], p: { R: 'loupe' }, ln: 6, faceCam: 0.3 }),
        mina: mina('mina', SEAT, [CL, -1], { e: be(f, [[0, { scared: 0.5, hopeful: 0.5 }], [F(59), { scared: 0.5, scared: 0.5 }]]), a: ['down', 'down'], l: 'sit', faceCam: 0.5 }) },
      opts: O(3.0, 5), sun: [CL - 0.5, 0, -2.4, 5] }) }),
  // 10 — "then writes two [prescriptions]. A tretinoin cream, and an azelaic acid gel." : close on the pad as she writes, then holds up two fingers
  i => ({ at: (f, w) => ({ cam: C(f, i, [CL + 0.7, 1.6, -0.7], [OS[0], 1.5, OS[2]], 44, 0.5, 0.4),
      state: { ...DAY }, chars: { osei: ch('osei', OS, [CL + 0.7, -0.7], { e: be(f, [[0, { neutral: 1 }], [F(67), { smug: 0.5, neutral: 0.5 }]]), a: ['down', f < F(67) ? (Math.floor(f / 5) % 2 ? 'hold' : 'present') : 'up'], p: { R: 'rx_pad' }, talk: [67, 74], faceCam: 0.7 }) },
      opts: O(1.8, 3), sun: [OS[0], 0, OS[2], 4] }) }),
  // 11 — "Two? That's [it]?" : Mina, wide-eyed, two fingers up in disbelief
  i => ({ at: (f, w) => ({ cam: C(f, i, [CL - 0.3, 1.45, -0.8], [SEAT[0], 1.5, SEAT[2]], 44, 0.5, 0.4),
      state: { ...DAY }, chars: { mina: mina('mina', SEAT, [CL - 0.3, -0.8], { e: be(f, [[0, { surprised: 1 }], [F(76), { confused: 0.5, surprised: 0.5 }]]), a: ['down', 'up'], l: 'sit', talk: [75, 77], faceCam: 0.85, hl: hop(f, F(75), 0.06) }) },
      opts: O(1.8, 3), sun: [COUCH[0], 0, COUCH[2], 4] }) }),
  // 12 — "The doctor [nods]. Throw out fifteen of your products." : a dry nod, a flick of the pen toward the door
  i => ({ at: (f, w) => ({ cam: C(f, i, [CL + 0.6, 1.65, -0.5], [OS[0], 1.6, OS[2]], 42, 0.5, 0.4),
      state: { ...DAY }, chars: { osei: ch('osei', OS, [CL + 0.6, -0.5], { e: be(f, [[0, { neutral: 1 }], [F(80), { smug: 0.75, neutral: 0.25 }]]), a: ['down', f < F(81) ? 'hold' : 'point'], p: { R: 'rx_pad' }, talk: [81, 86], faceCam: 0.85, hl: hop(f, F(80), -0.04) + hop(f, F(80) + 8, 0.03) }) },
      opts: O(1.7, 3), sun: [OS[0], 0, OS[2], 4] }) }),
  // ===== SKIN: tretinoin and the conveyor belt =====
  // 13 — "Tretinoin is a form of vitamin A, and one of the most studied skin ingredients ever [made]." : a giant fingertip brings a teal pea of cream and smears it across the skin's surface; the camera follows it
  i => ({ at: (f, w) => { const p = ramp(f, F(88), F(102) - F(88)), fx = creamX(p) * FOL;
      return SKS(f, i, FC(fx + 0.5, 4.0, 8, 4.6, { side: 0.3, up: 0.55 }), FC(fx, 3.9, 5.5, 3.2, { side: 0.12, up: 0.5 }), VK(f, LANDS[i], NX(i)), { cream: { c: 'tret', p }, collagen: 0.3, pile: 0.3 }); } }),
  // 14 — "Your skin builds new cells deep down and pushes them up, like a conveyor [belt]." : close on the columns: plump pink cells are born at the base and ride their belts up, flattening; the camera rises with them
  i => ({ at: (f, w) => SKS(f, i, FC(-1.6, 2.95, 3.4, 2.2, { up: 0.12 }), FC(-1.6, 3.75, 3.4, 2.2, { up: 0.3, side: -0.1 }), VK(f, LANDS[i], NX(i)), { collagen: 0.3 }) }),
  // 15 — "As you age, that belt slows [down]." : the belts crawl, the cells barely move; the camera drifts back, slow
  i => ({ at: (f, w) => SKS(f, i, FC(-1.4, 3.5, 3.6, 2.4, { up: 0.3 }), FC(-1.0, 3.45, 5.2, 3.0, { up: 0.35, side: 0.1 }), VK(f, LANDS[i], NX(i)), { collagen: 0.25 }) }),
  // 16 — "Dead cells pile up, pores clog, and skin gets dull and [rough]." : grey dead cells stack up on the surface and it dulls; the camera travels to the pore as the plug swells inside it
  i => ({ at: (f, w) => SKS(f, i, FC(-1.6, 4.0, 3.8, 2.4, { up: 0.75 }), FC(PX, 3.55, 3.0, 2.4, { up: 0.4 }), VK(f, F(129), F(131)), { pile: ramp(f, F(126), 40), clog: 0.45 * ramp(f, F(130), 24), collagen: 0.25 }) }),
  // 17 — "Tretinoin speeds the belt back [up]." : FAST: the teal cream on top soaks down in glowing beads; where they land the belts race and the cells rush up; a quick whip to the columns
  i => ({ at: (f, w) => SKS(f, i, FC(PX, 3.55, 3.0, 2.4, { up: 0.4 }), FC(-1.0, 3.45, 4.4, 2.8, { up: 0.3 }), clamp((f - LANDS[i]) / 14), { cream: { c: 'tret', p: 1, soak: ramp(f, LANDS[i], 26) }, pile: 1 - ramp(f, F(141), 30), clog: 0.45, collagen: 0.3 }) }),
  // 18 — "Dead cells shed [faster], pores stay clear," : the dead cells lift off and float away; the plug sinks back and the pore opens clean
  i => ({ at: (f, w) => SKS(f, i, FC(-0.6, 4.0, 5.2, 3.2, { up: 0.75, side: -0.15 }), FC(PX - 0.3, 3.7, 4.0, 2.8, { up: 0.5, side: 0.1 }), VK(f, F(146), F(149)), { shed: true, pile: 0.6 * (1 - ramp(f, LANDS[i], 30)), clog: 0.45 * (1 - ramp(f, F(148), 20)), collagen: 0.3 }) }),
  // 19 — "and over months it tells your skin to build more [collagen]." : the camera dives to the dermis; new collagen ropes grow across it, thicken and glow
  i => ({ at: (f, w) => SKS(f, i, FC(0.4, 3.2, 4.4, 2.6, { up: 0.3 }), FC(0, 1.85, 4.6, 2.4, { up: 0.2 }), VK(f, LANDS[i], F(156)), { collagen: 0.3 + 0.7 * ramp(f, F(157), NX(i) - F(157) - 6) }) }),
  // 20 — "That's why one cream can go after acne, texture, and fine lines at [once]." : the whole healthy slice, a wide front orbit; sparkles on acne (the pore), texture (the surface), fine lines (the collagen)
  i => ({ at: (f, w) => { const a = lerp(-18, 16, VK(f, LANDS[i], NX(i))) * PI / 180, A = FC(0, 2.9, 8.6, 5.2, { up: 0.3 }), d = Math.hypot(A.pos[0] - A.tgt[0], A.pos[2] - A.tgt[2]); A.pos = [SK + Math.sin(a) * d, A.pos[1], FZ + Math.cos(a) * d - 0.4];
      return SKS(f, i, A, A, 0, { collagen: 1 }, { state: { sparkle: [[SK + PX, 4.4, 2.1, F(169)], [SK - 1.6, 4.3, 2.1, F(170)], [SK + 0.4, 2.0, 2.2, F(172)]] } }); } }),
  // ===== FIELD =====
  // 21 — "Azelaic acid occurs naturally in grains like wheat and [barley]." : low through the swaying grain, sun on the heads, gliding forward
  i => ({ at: (f, w) => ({ cam: CO(f, i, [FD + 0.4, 1.15, lerp(1.5, -3.0, VK(f, LANDS[i], NX(i)))], [FD - 0.4, 1.25, -9], 52),
      state: { ...DAY, sparkle: [[FD - 0.2, 1.3, -4, F(183)], [FD + 0.6, 1.3, -5, F(185)]] }, chars: {}, opts: O(5, 10), sun: [FD, 0, -4, 12] }) }),
  // ===== SKIN: azelaic acid =====
  // 22 — "It calms redness and fights the bacteria behind [breakouts]." : the inflamed pore with green bacteria wriggling round it; the gold gel soaks down, the red fades and the bacteria shrink grey
  i => ({ at: (f, w) => SKS(f, i, FC(PX, 3.45, 3.4, 2.6, { up: 0.45, side: 0.1 }), FC(PX, 3.35, 2.8, 2.2, { up: 0.3, side: -0.05 }), VK(f, LANDS[i], NX(i)), { cream: { c: 'aze', p: 1, soak: ramp(f, LANDS[i], 30) }, bugs: 1, red: 1 - 0.85 * ramp(f, F(187), 30), kill: ramp(f, F(190), 34), clog: 0.3, collagen: 0.6 }) }),
  // 23 — "And it slows overactive pigment cells, so dark marks fade without bleaching your normal [skin]." : the brown pigment cells spray dark grains up into a dark mark; the spray slows and the mark fades back to her own skin tone
  i => ({ at: (f, w) => SKS(f, i, FC(-0.3, 3.2, 3.2, 2.4, { up: 0.3 }), FC(-0.3, 3.95, 3.6, 2.4, { up: 1.0 }), VK(f, F(201), F(204)), { pigment: 1 - 0.8 * ramp(f, F(197), 40), spot: 1 - 0.85 * ramp(f, F(202), 50), collagen: 0.6 }) }),
  // 24 — "It's gentle, [too]." : a soft slow pull back over the calm, even surface
  i => ({ at: (f, w) => SKS(f, i, FC(-0.3, 3.9, 3.8, 2.4, { up: 0.9 }), FC(0, 3.4, 7.5, 4.4, { up: 0.5 }), VK(f, LANDS[i], NX(i)), { pigment: 0.2, spot: 0.15, collagen: 0.6 }) }),
  // ===== BATH, night: following the rules =====
  // 25 — "That night, she follows the [rules]." : wide, the new tube in her hand, a determined little nod
  i => ({ at: (f, w) => ({ cam: C(f, i, [1.5, 1.6, 0.8], [MS[0], 1.3, MS[2]], 52, 0.5, 0.45, { pos: [1, 0.5, 1.5] }),
      state: { ...NIGHT, week: 0 }, chars: { mina: mina('mina', MS, [1.5, 0.8], { e: be(f, [[0, { determined: 0.75, hopeful: 0.25 }], [F(216), { determined: 1 }]]), a: ['down', 'hold'], p: { R: 'tube' }, faceCam: 0.7, hl: hop(f, F(218), 0.04) }) },
      opts: O(3.0, 5), sun: [-0.3, 0, -2.4, 4] }) }),
  // 26 — "Clean, completely dry [skin]." : she pats her face dry with both hands
  i => ({ at: (f, w) => ({ cam: C(f, i, [0.2, 1.55, -0.8], [MS[0], 1.55, MS[2]], 44, 0.5, 0.4),
      state: { ...NIGHT }, chars: { mina: mina('mina', MS, [0.2, -0.8], { e: be(f, [[0, { neutral: 0.5, determined: 0.5 }], [F(220), { dreamy: 0.5, neutral: 0.5 }]]), a: Math.floor(f / 6) % 2 ? ['cheeks', 'cheeks'] : ['cheek', 'cheek'], faceCam: 0.85, blink: f > F(220) ? 1 : undefined }) },
      opts: O(1.6, 3), sun: [-0.3, 0, -2.4, 4] }) }),
  // 27 — "A pea-sized amount for the whole [face]." : close on the tube, one tiny pea of cream on her fingertip, a gleam
  i => ({ at: (f, w) => ({ cam: C(f, i, [-0.05, 1.5, -1.25], [MS[0] + 0.2, 1.45, MS[2]], 36, 0.5, 0.5),
      state: { ...NIGHT, sparkle: [[MS[0] + 0.32, 1.55, MS[2] + 0.12, F(224)]] }, chars: { mina: mina('mina', MS, [0, -1.2], { e: be(f, [[0, { suspicious: 0.5, determined: 0.5 }], [F(227), { smug: 0.5, determined: 0.5 }]]), a: ['present', 'up'], p: { R: 'tube' }, faceCam: 0.85, look: [0.2, -0.1] }) },
      opts: O(1.1, 2), sun: [-0.3, 0, -2.4, 3] }) }),
  // 28 — "Moisturizer on [top]." : she smooths it on, eyes closed
  i => ({ at: (f, w) => ({ cam: C(f, i, [-0.7, 1.55, -0.9], [MS[0], 1.52, MS[2]], 44, 0.5, 0.4),
      state: { ...NIGHT }, chars: { mina: mina('mina', MS, [-0.7, -0.9], { e: { dreamy: 0.75, happy: 0.25 }, a: Math.floor(f / 7) % 2 ? ['cheek', 'cheeks'] : ['cheeks', 'cheek'], faceCam: 0.8, blink: 1 }) },
      opts: O(1.6, 3), sun: [-0.3, 0, -2.4, 4] }) }),
  // 29 — "Only two nights a week, at the lowest [strength]." : the camera flies to the calendar; she taps it
  i => ({ at: (f, w) => ({ cam: C(f, i, [0.7, 1.6, -0.9], [1.65, 1.5, -2.45], 46, 0.5, 0.42),
      state: { ...NIGHT, week: 0 }, chars: { mina: mina('mina', [1.35, 0, -2.05], [2.0, -2.6], { e: be(f, [[0, { determined: 0.5, neutral: 0.5 }], [F(239), { smug: 0.5, determined: 0.5 }]]), a: ['down', 'point'], p: { R: 'tube' }, faceCam: 0.5 }) },
      opts: O(1.8, 3), sun: [1.5, 0, -2.4, 4] }) }),
  // ===== LIVING, dusk: the friends laugh =====
  // 30 — "Her friends [laugh]." : wide: Jess and Theo on the velvet sofa, cracking up; Mina holds up the tube
  i => ({ at: (f, w) => ({ cam: C(f, i, [LV - 0.5, 1.5, 0.9], [LV + 0.35, 1.0, -2.4], 52, 0.5, 0.45, { pos: [1.5, 0.5, 1.5] }),
      state: { ...DUSK }, chars: { jess: ch('jess', [LV - 0.6, 0.43, -2.78], [LV + 0.95, -1.75], { e: { laugh: 1 }, a: ['hip', 'point'], l: 'sit', faceCam: 0.5, hl: hop(f, F(244), 0.07), vis: 'O' }),
        theo: ch('theo', [LV + 0.5, 0.43, -2.78], [LV + 0.95, -1.75], { e: { laugh: 0.75, smug: 0.25 }, a: ['cross', 'cross'], l: 'sit', faceCam: 0.5, hl: hop(f, F(244) + 4, 0.05), tl: 6 }),
        mina: mina('mina', [LV + 0.95, 0, -1.75], [LV - 0.1, -2.78], { e: be(f, [[0, { hopeful: 1 }], [F(244), { confused: 0.5, sad: 0.5 }]]), a: ['down', 'up'], p: { R: 'tube' }, faceCam: 0.3 }) },
      opts: O(3.0, 5), sun: [LV, 0, -2.6, 5] }) }),
  // 31 — "Is that skincare? Or a science experiment? Where's the glass [skin]?" : close on Jess, laughing, pointing
  i => ({ at: (f, w) => ({ cam: C(f, i, [LV - 0.2, 1.2, -1.6], [LV - 0.6, 1.1, -2.78], 44, 0.5, 0.42),
      state: { ...DUSK }, chars: { jess: ch('jess', [LV - 0.6, 0.43, -2.78], [LV - 0.2, -1.6], { e: be(f, [[0, { laugh: 1 }], [F(250), { smug: 0.5, delighted: 0.5 }], [F(254), { laugh: 1 }]]), a: ['hip', Math.floor(f / 9) % 2 ? 'point' : 'present'], l: 'sit', talk: [246, 257], faceCam: 0.8, hl: hop(f, F(253), 0.05) }),
        theo: ch('theo', [LV + 0.5, 0.43, -2.78], [LV - 0.6, -2.78], { e: { happy: 1 }, a: ['cross', 'cross'], l: 'sit', faceCam: 0.3, hl: hop(f, F(254), 0.04) }) },
      opts: O(1.7, 3), sun: [LV, 0, -3, 4] }) }),
  // 32 — "She [shrugs]. Ask me in three months." : Mina shrugs, cool, a little smile
  i => ({ at: (f, w) => ({ cam: C(f, i, [LV + 0.9, 1.6, -0.2], [LV + 0.3, 1.5, -1.6], 44, 0.5, 0.4),
      state: { ...DUSK }, chars: { mina: mina('mina', [LV + 0.3, 0, -1.6], [LV + 0.9, -0.2], { e: be(f, [[0, { neutral: 1 }], [F(260), { smug: 0.75, happy: 0.25 }]]), a: f < F(260) ? ['shrug', 'shrug'] : ['down', 'hold'], p: { R: 'tube' }, talk: [258, 262], faceCam: 0.85, hl: hop(f, F(257), 0.05) }) },
      opts: O(1.7, 3), sun: [LV, 0, -1.6, 4] }) }),
  // ===== BATH, night: week three, the purge =====
  // 33 — "But it gets weirder. In week three, her skin gets worse. Way [worse]." : the calendar says WEEK 3; the camera whips to her face in the mirror light
  i => ({ at: (f, w) => ({ cam: C(f, i, [lerp(1.0, 0.3, ramp(f, F(270), 12)), 1.6, lerp(-1.4, -0.7, ramp(f, F(270), 12))], f < F(270) ? CAL : [MS[0], 1.55, MS[2]], 44, 0.5, 0.42),
      state: { ...NIGHT, week: 3 }, chars: { mina: mina('mina_purge', MS, [0.3, -0.7], { e: be(f, [[0, { scared: 1 }], [F(273), { scared: 1 }], [F(276), { scared: 0.5, sad: 0.5 }]]), a: ['cheeks', 'cheeks'], faceCam: 0.85, hl: hop(f, F(273), 0.08) }) },
      opts: O(1.8, 3), sun: [-0.3, 0, -2.4, 4] }) }),
  // 34 — "New pimples everywhere. Dry, flaky [patches]." : close on her face, horrified
  i => ({ at: (f, w) => ({ cam: C(f, i, [-0.15, 1.62, -1.1], [MS[0], 1.62, MS[2]], 38, 0.5, 0.4, {}, { push: [LANDS[i], NX(i), 0.35] }),
      state: { ...NIGHT }, chars: { mina: mina('mina_purge', MS, [0, 0], { e: be(f, [[0, { scared: 1 }], [F(281), { disgusted: 0.5, sad: 0.5 }]]), a: ['cheek', 'cheek'], faceCam: 0.95, tl: -5 }) },
      opts: O(1.1, 2), sun: [-0.3, 0, -2.4, 3] }) }),
  // 35 — "Her reunion is in twelve weeks, and her face looks like a [pizza]." : the camera darts to the yellow REUNION note, then back to her groan
  i => ({ at: (f, w) => ({ cam: C(f, i, [lerp(0.9, 0.2, ramp(f, F(291), 10)), 1.5, lerp(-1.5, -0.7, ramp(f, F(291), 10))], f < F(291) ? NOTE : [MS[0], 1.5, MS[2]], 42, 0.5, 0.42),
      state: { ...NIGHT, week: 3 }, chars: { mina: mina('mina_purge', MS, [0.2, -0.7], { e: be(f, [[0, { sad: 0.5, scared: 0.5 }], [F(292), { sad: 0.75, angry: 0.25 }]]), a: ['droop', 'droop'], faceCam: 0.85, vis: f > F(293) ? 'O' : undefined, hl: hop(f, F(295), -0.05) }) },
      opts: O(1.6, 3), sun: [-0.3, 0, -2.4, 4] }) }),
  // 36 — "She holds the tube over the trash can. Her thumb [hovers]." : the pedal bin open, the tube over it, her face torn
  i => ({ at: (f, w) => ({ cam: C(f, i, [-0.4, 1.5, 0.6], [1.0, 0.85, -2.2], 50, 0.5, 0.45),
      state: { ...NIGHT, bin: ramp(f, F(299), 10) }, chars: { mina: mina('mina_purge', BINP, [1.35, -2.5], { e: be(f, [[0, { angry: 0.5, sad: 0.5 }], [F(305), { scared: 0.75, sad: 0.25 }]]), a: ['down', 'over'], p: { R: 'tube' }, faceCam: 0.55, look: [0.2, 0.1] }) },
      opts: O(2.0, 3), sun: [1.2, 0, -2.3, 4] }) }),
  // ===== SKIN: purging =====
  // 37 — "Wait, why would a treatment make her skin [worse]?" : the slice waits, a slow front circle; a plug already sits deep in the pore
  i => ({ at: (f, w) => { const a = lerp(-14, 6, VK(f, LANDS[i], NX(i))) * PI / 180, A = FC(0.4, 3.0, 8, 4.8, { up: 0.3 }), d = Math.hypot(A.pos[0] - A.tgt[0], A.pos[2] - A.tgt[2]); A.pos = [SK + 0.4 + Math.sin(a) * d, A.pos[1], FZ + Math.cos(a) * d - 0.4];
      return SKS(f, i, A, A, 0, { clog: 0.3, collagen: 0.4 }); } }),
  // 38 — "This is called [purging]." : the camera flies down to the pore and the plug waiting in it
  i => ({ at: (f, w) => SKS(f, i, FC(PX, 3.4, 3.2, 2.6, { up: 0.35 }), FC(PX, 3.35, 2.6, 2.2, { up: 0.3 }), VK(f, LANDS[i], NX(i)), { clog: 0.3 + 0.03 * Math.sin(f * 0.5), collagen: 0.4 }) }),
  // 39 — "Tretinoin speeds up the belt, so clogs already forming deep in the pores get pushed up all at [once]." : FAST belts; the plug is shoved up the pore and a red pimple swells out of the surface
  i => ({ at: (f, w) => SKS(f, i, FC(PX, 3.35, 2.8, 2.3, { up: 0.3, side: -0.12 }), FC(PX, 3.75, 2.9, 2.4, { up: 0.55, side: 0.15 }), VK(f, F(334), F(339)), { cream: { c: 'tret', p: 1, soak: ramp(f, LANDS[i], 20) }, clog: 0.3 + 0.7 * ramp(f, F(334), F(339) - F(334)), collagen: 0.4 }) }),
  // 40 — "These pimples were coming anyway. Now they just arrive [early]." : the pimple sits red on the surface, then pops with a burst of white bits
  i => ({ at: (f, w) => SKS(f, i, FC(PX, 4.05, 2.8, 2.0, { up: 0.6 }), FC(PX, 4.15, 3.6, 2.4, { up: 0.7, side: 0.1 }), VK(f, LANDS[i], NX(i)), { clog: 1, pop: clamp((f - F(347)) / 16), collagen: 0.4 }) }),
  // 41 — "For most people, it settles within a few weeks to a couple of [months]." : the popped pimple shrinks away and the redness calms; a slow orbit
  i => ({ at: (f, w) => { const a = lerp(-10, 14, VK(f, LANDS[i], NX(i))) * PI / 180, A = FC(PX - 0.4, 3.9, 4.4, 2.8, { up: 0.6 }), d = Math.hypot(A.pos[0] - A.tgt[0], A.pos[2] - A.tgt[2]); A.pos = [SK + PX - 0.4 + Math.sin(a) * d, A.pos[1], FZ + Math.cos(a) * d - 0.3];
      return SKS(f, i, A, A, 0, { clog: 1, pop: 1, heal: ramp(f, F(354), NX(i) - F(354) - 10), collagen: 0.5 }); } }),
  // 42 — "But if your skin is burning or peeling badly, that's not a purge. That's [irritation]." : the whole surface flushes angry red and peels in curls
  i => ({ at: (f, w) => SKS(f, i, FC(0, 4.0, 6, 3.4, { up: 0.8 }), FC(-0.6, 4.05, 4.2, 2.6, { up: 0.9, side: -0.1 }), VK(f, F(368), F(378)), { irritate: ramp(f, F(368), 20), shed: f > F(371), collagen: 0.4 }) }),
  // ===== CLINIC: talk to your doctor =====
  // 43 — "Back off and talk to your [doctor]." : Dr. Osei, a calm open hand
  i => ({ at: (f, w) => ({ cam: C(f, i, [CL + 0.7, 1.6, -0.3], [OS[0], 1.55, OS[2]], 44, 0.5, 0.4),
      state: { ...DAY }, chars: { osei: ch('osei', OS, [CL + 0.7, -0.3], { e: { neutral: 0.5, happy: 0.5 }, a: ['down', 'present'], faceCam: 0.85, hl: hop(f, F(382), 0.03) }) },
      opts: O(1.7, 3), sun: [OS[0], 0, OS[2], 4] }) }),
  // ===== BATH, night: she slows down =====
  // 44 — "So she doesn't quit. She slows [down]." : she sets the tube back on the counter, breathes out
  i => ({ at: (f, w) => ({ cam: C(f, i, [1.3, 1.55, 0.3], [MS[0], 1.3, MS[2]], 50, 0.5, 0.45, { pos: [1, 0.4, 1] }),
      state: { ...NIGHT, week: 3 }, chars: { mina: mina('mina_purge', MS, [1.3, 0.3], { e: be(f, [[0, { sad: 0.5, determined: 0.5 }], [F(390), { determined: 0.75, neutral: 0.25 }]]), a: ['down', f < F(389) ? 'hold' : 'down'], p: f < F(389) ? { R: 'tube' } : {}, faceCam: 0.7, hl: hop(f, F(391), -0.04) }) },
      opts: O(2.8, 4), sun: [-0.3, 0, -2.4, 4] }) }),
  // 45 — "An extra night between [uses]." : the calendar, a little cross on the extra night
  i => ({ at: (f, w) => ({ cam: CO(f, i, [CAL[0] - 2.6, 1.62, CAL[2] + 0.22], [CAL[0], 1.55, CAL[2] + 0.08], 24),
      state: { ...NIGHT, week: 4 }, chars: {},   /* an insert on the calendar alone */
      opts: O(2.6, 3), sun: [1.5, 0, -2.4, 3] }) }),
  // 46 — "Gentle cleanser. No scrubs. No other strong acids on [top]." : at the sink she shakes her head at the scrub jars, pushes them away
  i => ({ at: (f, w) => ({ cam: C(f, i, [-0.9, 1.45, -1.0], [MS[0] - 0.2, 1.3, MS[2]], 46, 0.5, 0.45),
      state: { ...NIGHT }, chars: { mina: mina('mina_purge', MS, [-1.0, -2.9], { e: be(f, [[0, { neutral: 1 }], [F(400), { stern: 0.5, determined: 0.5 }], [F(402), { stern: 1 }]]), a: ['down', f < F(400) ? 'cheeks' : (Math.floor(f / 6) % 2 ? 'present' : 'point')], faceCam: 0.6, tl: f > F(400) ? 5 * Math.sin(f / 3) * Math.exp(-(f - F(400)) / 20) : 0 }) },
      opts: O(1.9, 3), sun: [-0.3, 0, -2.4, 4] }) }),
  // ===== BATH, morning: sunscreen =====
  // 47 — "And every morning, without fail, sunscreen. SPF 30 or higher, even on cloudy [days]." : sun through the frosted window, the yellow bottle, a gleam
  i => ({ at: (f, w) => ({ cam: C(f, i, [1.2, 1.55, -0.4], [MS[0] + 0.3, 1.4, MS[2]], 48, 0.5, 0.43, { pos: [1.5, 0.5, 1.5] }),
      state: { ...MORN, week: 4, sparkle: [[MS[0] + 0.35, 1.9, MS[2] + 0.1, F(413)]] }, chars: { mina: mina('mina_purge', MS, [1.2, -0.4], { e: be(f, [[0, { happy: 0.5, determined: 0.5 }], [F(413), { smug: 0.5, happy: 0.5 }]]), a: ['down', f < F(415) ? 'up' : 'cheek'], p: { R: 'sunscreen' }, faceCam: 0.75, hl: hop(f, F(413), 0.05) }) },
      opts: O(2.2, 3), sun: [-0.3, 0, -2.4, 4] }) }),
  // ===== SKIN: UV =====
  // 48 — "Tretinoin makes skin more sensitive to the sun, and skipping sunscreen undoes everything the cream [builds]." : violet UV bolts hit the golden sunscreen shield; it vanishes, the bolts strike down into the dermis and the collagen breaks away
  i => ({ at: (f, w) => SKS(f, i, FC(-0.5, 4.2, 6.5, 4.4, { up: 0.4 }), FC(-0.3, 2.9, 6.0, 4.6, { up: 0.3 }), VK(f, F(431), F(436)), { uv: true, shield: f > F(431) ? 0 : 1, collagen: f > F(433) ? 1 - 0.75 * ramp(f, F(433), 30) : 1 }) }),
  // ===== BATH, morning: the order =====
  // 49 — "Azelaic acid in the morning, tretinoin at [night]." : she holds up the gel in one hand, the tube in the other
  i => ({ at: (f, w) => ({ cam: C(f, i, [0.4, 1.55, -0.6], [MS[0], 1.5, MS[2]], 44, 0.5, 0.42),
      state: { ...MORN, week: 5 }, chars: { mina: mina('mina_purge', MS, [0.4, -0.6], { e: be(f, [[0, { determined: 0.5, happy: 0.5 }], [F(443), { smug: 0.5, determined: 0.5 }]]), a: [f < F(443) ? 'down' : 'up', 'up'], p: { R: 'tube' }, faceCam: 0.85, hl: hop(f, F(438), 0.04) + hop(f, F(443), 0.04) }) },
      opts: O(1.7, 3), sun: [-0.3, 0, -2.4, 4] }) }),
  // ===== CLINIC: one at a time; the warnings =====
  // 50 — "The doctor told her to add them one at a time, two weeks apart, so if something irritates her skin, she knows exactly which [one]." : Dr. Osei at the glowing monitor, one finger, then two
  i => ({ at: (f, w) => ({ cam: C(f, i, [CL + 0.5, 1.6, -0.2], [DESK[0], 1.4, DESK[2]], 46, 0.5, 0.43, { pos: [1.2, 0.5, 1.2] }),
      state: { ...DAY }, chars: { osei: ch('osei', DESK, [CL + 0.5, -0.2], { e: be(f, [[0, { neutral: 1 }], [F(457), { smug: 0.5, neutral: 0.5 }], [F(466), { happy: 0.5, smug: 0.5 }]]), a: ['down', f < F(453) ? 'up' : (f < F(460) ? 'present' : 'point')], talk: [446, 470], faceCam: 0.8, hl: hop(f, F(453), 0.03) }) },
      opts: O(2.0, 3), sun: [DESK[0], 0, DESK[2], 4] }) }),
  // 51 — "One more thing. Retinoids like tretinoin are not safe during pregnancy, so if there's any chance, talk to a doctor [first]." : close, serious, one finger raised
  i => ({ at: (f, w) => ({ cam: C(f, i, [CL + 0.4, 1.65, -0.8], [DESK[0], 1.6, DESK[2]], 40, 0.5, 0.4),
      state: { ...DAY }, chars: { osei: ch('osei', DESK, [CL + 0.4, -0.8], { e: be(f, [[0, { stern: 0.5, neutral: 0.5 }], [F(478), { stern: 1 }], [F(487), { neutral: 0.5, happy: 0.5 }]]), a: ['down', 'up'], talk: [471, 491], faceCam: 0.9 }) },
      opts: O(1.5, 2), sun: [DESK[0], 0, DESK[2], 4] }) }),
  // ===== SKIN: waxing =====
  // 52 — "And no waxing over skin using tretinoin. It can thin the skin so much that it [tears]." : a wax strip lies pressed on the surface; it rips up, tearing the thinned top layer away and leaving a raw red wound
  i => ({ at: (f, w) => SKS(f, i, FC(-2.4, 4.05, 3.8, 2.4, { up: 0.75 }), FC(-2.4, 4.2, 3.4, 2.4, { up: 0.6, side: 0.12 }), VK(f, LANDS[i], NX(i)), { wax: ramp(f, F(507), 8), tear: f > F(507) + 2, collagen: 0.6 }) }),
  // ===== BATH, morning: the weeks =====
  // 53 — "Week six, the flaking [fades]." : WEEK 6 on the calendar, then her calmer face
  i => ({ at: (f, w) => ({ cam: C(f, i, [lerp(1.0, 0.3, ramp(f, F(511), 12)), 1.6, lerp(-1.4, -0.7, ramp(f, F(511), 12))], f < F(511) ? CAL : [MS[0], 1.55, MS[2]], 44, 0.5, 0.42),
      state: { ...MORN, week: 6 }, chars: { mina: mina('mina_mid', MS, [0.3, -0.7], { e: be(f, [[0, { hopeful: 0.5, neutral: 0.5 }], [F(512), { happy: 0.5, hopeful: 0.5 }]]), a: ['down', 'cheek'], faceCam: 0.85 }) },
      opts: O(1.8, 3), sun: [-0.3, 0, -2.4, 4] }) }),
  // 54 — "Week nine, the dark marks look lighter, and her skin feels [smoother]." : WEEK 9; her cheek catches the light, a sparkle, a delighted hop
  i => ({ at: (f, w) => ({ cam: C(f, i, [0.2, 1.62, -1.0], [MS[0], 1.62, MS[2]], 40, 0.5, 0.4),
      state: { ...MORN, week: 9, sparkle: [[MS[0] - 0.2, 1.62, MS[2] + 0.2, F(522)], [MS[0] + 0.2, 1.55, MS[2] + 0.2, F(524)]] }, chars: { mina: mina('mina_clear', MS, [0.2, -1.0], { e: be(f, [[0, { surprised: 0.5, happy: 0.5 }], [F(520), { delighted: 1 }]]), a: ['cheek', 'cheek'], faceCam: 0.95, hl: hop(f, F(525), 0.06) }) },
      opts: O(1.2, 2), sun: [-0.3, 0, -2.4, 3] }) }),
  // ===== REUNION =====
  // 55 — "Week 12, she walks into the [reunion]," : she walks in under the string lights in emerald; the camera backs up in front of her
  i => ({ at: (f, w) => { const k = ramp(f, F(528), F(532) - F(528) + 20), z = lerp(-0.6, -3.6, k); return { cam: C(f, i, [RU + 0.4, 1.6, z + 2.6], [RU, 1.3, z], 50, 0.5, 0.45),
      state: { ...PARTY }, chars: { mina: mina('mina_party', [RU, 0, z], [RU + 0.4, z + 2.6], { e: be(f, [[0, { neutral: 0.5, hopeful: 0.5 }], [F(531), { smug: 0.5, happy: 0.5 }]]), l: k > 0 && k < 1 ? gait(3 * k) : 'stand', a: k > 0 && k < 1 ? ['swing@' + (Math.round(((1.5 * k + 0.5) % 1) * 8) % 8) / 8, 'swing@' + (Math.round(((1.5 * k) % 1) * 8) % 8) / 8] : ['down', 'hip'], faceCam: 0.7 }),
        jess: ch('jess', [RU - 1.3, 0, -5.0], [RU, -3.6], { e: { happy: 1 }, a: ['down', 'hold'], p: { R: 'mocktail' }, faceCam: 0.3 }), theo: ch('theo', [RU - 0.4, 0, -5.4], [RU - 1.3, -5], { e: { happy: 0.5, smug: 0.5 }, a: ['cross', 'cross'], faceCam: 0.3 }) },
      opts: O(2.6, 6), sun: [RU, 0, -3, 6] }; } }),
  // 56 — "and a friend stops [mid-sentence]." : over Mina's shoulder: Jess mid-laugh, freezes, jaw open
  i => ({ at: (f, w) => ({ cam: C(f, i, [RU + 0.6, 1.55, -1.8], [RU - 1.1, 1.45, -5.0], 44, 0.55, 0.42),
      state: { ...PARTY }, chars: { mina: mina('mina_party', [RU + 0.2, 0, -3.9], [RU - 1.3, -5.0], { e: { smug: 1 }, a: ['down', 'hip'], faceCam: 0.1 }),
        jess: ch('jess', [RU - 1.3, 0, -5.0], [RU + 0.2, -3.9], { e: be(f, [[0, { delighted: 1 }], [F(536), { surprised: 1 }]]), a: f < F(536) ? ['present', 'hold'] : ['down', 'hold'], p: { R: 'mocktail' }, talk: f < F(536) ? [533, 535] : undefined, vis: f > F(537) ? 'O' : undefined, faceCam: 0.6, hl: hop(f, F(536), 0.07) }),
        theo: ch('theo', [RU - 0.4, 0, -5.4], [RU, -3.6], { e: be(f, [[0, { happy: 1 }], [F(537), { surprised: 0.75, confused: 0.25 }]]), a: ['cross', 'cross'], faceCam: 0.5 }) },
      opts: O(3.0, 4), sun: [RU - 1, 0, -4.5, 5] }) }),
  // 57 — "What did you [change]?" : close on Jess, amazed
  i => ({ at: (f, w) => ({ cam: C(f, i, [RU - 0.7, 1.5, -3.6], [RU - 1.3, 1.45, -5.0], 42, 0.5, 0.4),
      state: { ...PARTY }, chars: { jess: ch('jess', [RU - 1.3, 0, -5.0], [RU - 0.7, -3.6], { e: { surprised: 0.5, delighted: 0.5 }, a: ['down', 'present'], p: { R: 'mocktail' }, talk: [539, 542], faceCam: 0.85, hl: hop(f, F(539), 0.04) }) },
      opts: O(1.6, 3), sun: [RU - 1.3, 0, -5, 4] }) }),
  // 58 — "She smiles. I threw out fifteen [products]." : close on Mina, glowing, a wink; confetti drifts
  i => ({ at: (f, w) => ({ cam: C(f, i, [RU + 0.5, 1.6, -2.3], [RU, 1.62, -3.6], 40, 0.5, 0.4),
      state: { ...PARTY, confetti: F(546), sparkle: [[RU - 0.15, 1.75, -3.4, F(544)], [RU + 0.15, 1.65, -3.4, F(547)]] }, chars: { mina: mina('mina_party', [RU, 0, -3.6], [RU + 0.5, -2.3], { e: be(f, [[0, { happy: 1 }], [F(545), { smug: 0.75, happy: 0.25 }]]), a: ['down', 'hip'], talk: [545, 549], faceCam: 0.95, wink: f > F(549) && f < F(549) + 14, hl: hop(f, F(544), 0.05) }) },
      opts: O(1.4, 2), sun: [RU, 0, -3.6, 4] }) }),
  // ===== SKIN: patience =====
  // 59 — "And here's what nobody tells you. Full results take months, not [weeks]." : a slow wide front orbit of the slice
  i => ({ at: (f, w) => { const a = lerp(16, -6, VK(f, LANDS[i], NX(i))) * PI / 180, A = FC(0, 2.9, 8.6, 5.2, { up: 0.3 }), d = Math.hypot(A.pos[0] - A.tgt[0], A.pos[2] - A.tgt[2]); A.pos = [SK + Math.sin(a) * d, A.pos[1], FZ + Math.cos(a) * d - 0.4];
      return SKS(f, i, A, A, 0, { collagen: 0.4 }); } }),
  // 60 — "Collagen builds slowly, and many people keep improving for six months, even a [year]." : down in the dermis the collagen ropes grow and thicken, slowly
  i => ({ at: (f, w) => SKS(f, i, FC(0, 2.4, 5.6, 3.2, { up: 0.3 }), FC(0, 1.85, 4.4, 2.4, { up: 0.2 }), VK(f, LANDS[i], NX(i)), { collagen: 0.4 + 0.6 * ramp(f, F(562), NX(i) - F(562)) }) }),
  // ===== BATH, morning: the end =====
  // 61 — "It doesn't work on skin you give up on at week [three]." : the bin with its lid open, the calendar back at WEEK 3
  i => ({ at: (f, w) => ({ cam: C(f, i, [1.6, 1.3, -0.9], [1.45, 0.9, -2.4], 44, 0.5, 0.45),
      state: { ...MORN, week: 3, bin: 1 }, chars: {}, opts: O(1.6, 3), sun: [1.4, 0, -2.4, 4] }) }),
  // 62 — "She spent three years buying 17 [things]." : the counter cleared: three things left; Mina, clear-skinned, folds her arms
  i => ({ at: (f, w) => ({ cam: C(f, i, [1.4, 1.6, 0.6], [MS[0], 1.25, MS[2]], 52, 0.5, 0.45),
      state: { ...MORN, week: 12, counter: 'clean' }, chars: { mina: mina('mina_clear', MS, [1.4, 0.6], { e: be(f, [[0, { neutral: 0.5, happy: 0.5 }], [F(592), { smug: 1 }]]), a: ['cross', 'cross'], faceCam: 0.8 }) },
      opts: O(3.0, 5), sun: [-0.3, 0, -2.4, 4] }) }),
  // 63 — "Two things, plus sunscreen, did the [job]." : macro on the tube, the gel and the sunscreen, a gleam on each
  i => ({ at: (f, w) => ({ cam: CO(f, i, orbit([-0.3, 0, -2.88], 0.85, 1.18, -25, 15, f, LANDS[i], NX(i)), [-0.3, 1.02, -2.88], 40, { near: 0.03 }),
      state: { ...MORN, counter: 'clean', sparkle: [[-0.55, 1.12, -2.85, F(595)], [-0.28, 1.06, -2.85, F(597)], [-0.02, 1.15, -2.85, F(599)]] }, chars: {}, opts: O(0.85, 1, { dof: 0.6 }), sun: [-0.3, 0, -2.9, 3] }) }),
  // ===== CLINIC: the disclaimer =====
  // 64 — "This is general information, not medical advice. ... talk to a dermatologist about what's right for [you]." : Dr. Osei at her desk, a warm nod and a wave
  i => ({ at: (f, w) => ({ cam: C(f, i, [CL + 0.5, 1.6, -0.1], [DESK[0], 1.35, DESK[2]], 48, 0.5, 0.44, {}, { push: [LANDS[i], TOTAL, 0.2] }),
      state: { ...DAY }, chars: { osei: ch('osei', DESK, [CL + 0.5, -0.1], { e: be(f, [[0, { neutral: 0.5, happy: 0.5 }], [F(614), { happy: 1 }]]), a: ['down', f > F(618) ? 'wave' : 'present'], p: { R: 'rx_pad' }, faceCam: 0.85, hl: hop(f, F(618), 0.04) }) },
      opts: O(2.2, 4), sun: [DESK[0], 0, DESK[2], 4] }) }),
];
const LIST = DEFS.map((d, i) => d(i));
function L(i) { return LANDS[i]; }
const LANDS = [0, 5, 12, 16, 19, 24, 37, 48, 54, 63, 75, 78, 87, 104, 119, 126, 138, 144, 151, 162, 176, 186, 195, 210, 213, 219, 223, 231, 234, 243, 246, 258, 265, 278, 284, 297, 308, 317, 321, 340, 350, 364, 379, 386, 393, 398, 408, 422, 438, 446, 471, 492, 509, 514, 526, 533, 539, 543, 550, 562, 576, 588, 595, 602].map((w, i) => (i ? F(w) : 0));
const withBeat = at => (f, w) => { const r = at(f, w); const k = r.chars && Object.keys(r.chars)[0]; if (k && !NODRIFT && !r.chars[k].noBeat && r.chars[k].l !== 'sit') r.chars[k] = { ...r.chars[k], hl: (r.chars[k].hl || 0) + VBEAT(f) }; return r; };
// one place = one continuous camera (see the top); a new number = a cut
const PLACE = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 7, 7, 7, 7, 8, 8, 8, 8, 8, 8, 9, 10, 10, 10, 11, 12, 13, 14, 14, 15, 16, 16, 17, 17, 17, 17, 18, 18, 19, 19, 19, 20];
const TRAV = 30;
const lv = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
function continuous(i, at) {
  if (i === 0 || PLACE[i] !== PLACE[i - 1]) return at;
  const prev = LIST[i - 1].at, land = LANDS[i];
  return (f, w) => { const r = at(f, w); const u = clamp((f - (land - 10)) / TRAV); if (u >= 1) return r;
    const e = 0.5 - 0.5 * Math.cos(Math.PI * u), eT = 0.5 - 0.5 * Math.cos(Math.PI * clamp(u / 0.45)); const p = prev(land - 10, w).cam;   // look at the new subject first, then fly there
    r.cam = { ...r.cam, pos: lv(p.pos, r.cam.pos, e), tgt: lv(p.tgt, r.cam.tgt, eT), fov: p.fov + (r.cam.fov - p.fov) * e, near: Math.min(p.near ?? 0.1, r.cam.near ?? 0.1) };
    const pc = prev(land - 10, w).chars || {}; const out = { ...pc };
    for (const [k, c] of Object.entries(r.chars || {})) { const o = pc[k];
      const dd = o ? Math.hypot(o.pos[0] - c.pos[0], o.pos[2] - c.pos[2]) : 0;
      if (dd > 0.3) { const walked = dd * e, ph = walked / 0.3; out[k] = { ...c, pos: lv(o.pos, c.pos, e), face: [c.pos[0], c.pos[2]], l: gait(walked), hl: -0.02 * Math.abs(Math.sin(Math.PI * ph)), faceCam: 0, a: ['swing@' + (Math.round(((ph / 2 + 0.5) % 1) * 8) % 8) / 8, 'swing@' + (Math.round(((ph / 2) % 1) * 8) % 8) / 8], p: c.p }; }   // one step per 30 cm walked: feet plant, arms swing
      else out[k] = c; }
    r.chars = out; return r; };
}
export const SHOTS = LIST.map((s, i) => ({ id: String(i + 1).padStart(2, '0'), ...s, at: withBeat(continuous(i, s.at)), land: LANDS[i],
  from: i === 0 ? 0 : (PLACE[i] === PLACE[i - 1] ? LANDS[i] - 10 : LANDS[i] - 9),
  to: i === LIST.length - 1 ? TOTAL - 1 : (PLACE[i + 1] === PLACE[i] ? LANDS[i + 1] - 11 : LANDS[i + 1] - 2) }));
// the thumbnail (user, 2026-12-11): Mina, panicked, among the 17 products on the counter at night; text is added in thumb.py
export const THUMB = { id: 'thumb', from: 0, to: 0, at: (f, w) => ({ cam: ASP < 1 ? { pos: [0.1, 1.38, 0.45], tgt: [-0.6, 1.25, -2.3], fov: 52 } : { pos: [0.75, 1.36, -0.05], tgt: [-0.2, 1.18, -2.5], fov: 46 },
  state: { ...NIGHT, week: 0, sparkle: [[-1.25, 1.1, -2.95, -20], [-0.6, 1.12, -2.9, -10], [0.2, 1.1, -2.9, -5]] },
  chars: { mina: mina('mina', [-0.65, 0, -1.7], [0.8, 0.5], { e: { scared: 1 }, grit: 1, a: ['scratch', 'hold'], p: { R: 'serum' }, faceCam: 1, blink: 0, look: [0, 0] }) },
  opts: O(2.6, 3, { bloom: 0.12 }), sun: [-0.3, 0, -2.4, 4] }) };
export { WS, WE_, TEXT, words };
