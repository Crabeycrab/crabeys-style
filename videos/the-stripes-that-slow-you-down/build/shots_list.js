// ---------- places and shared motion ----------
const RL = -LANE;                                                   // the truck's lane centre (x on the straight)
const ZL = STRIPES[0], ZE = STRIPES[STRIPES.length - 1];          // the ladder: first stripe a driver meets (far end), last one before the turn
const painted = z => STRIPES.filter(s => s >= z).length;          // stripes painted when the crew has reached z (they paint from the far end toward the turn)
const DAY = { time: 'day' }, NIGHT = { time: 'night' };
const O = (focus, range = 8, extra = {}) => ({ focus, focusRange: range, bloom: 0.35, ...extra });
// the night truck: 120 km/h until the stripes begin, braking smoothly to 60 km/h by the end of the ladder (word "60")
const tA = WS[149], tB = WS[181], V0 = 33.3, V1 = 16.7, ACC = (V0 - V1) / (tB - tA), SA = sOfZ(ZL + 5);
function truckS(f) { const t = f / 30; if (t < tA) return SA - V0 * (tA - t); if (t < tB) { const u = t - tA; return SA + V0 * u - 0.5 * ACC * u * u; } return SA + V0 * (tB - tA) - 0.5 * ACC * (tB - tA) ** 2 + V1 * (t - tB); }
const kmh = f => { const t = f / 30; return 3.6 * (t < tA ? V0 : t < tB ? V0 - ACC * (t - tA) : V1); };
// a point in the truck's frame (x right, y up, z forward from the front axle) -> world
function TW(s, lx, ly, lz) { const { p, d } = laneAt(s, RL); const rt = rightOf(d); return [p.x + rt.x * lx + d.x * lz, ly, p.z + rt.z * lx + d.z * lz]; }
const SEAT = s => TW(s, -0.55, 1.44, -2.05);                        // where the driver sits (card feet line on the cab floor)
const DUTCH = (s, o = {}) => ({ c: 'dutch', pos: SEAT(s), face: TW(s, -0.55, 0, 30).filter((_, i) => i !== 1), l: 'sit', detail: true, ...o });

const LIST = [
  // 1 — "He [paints] 200 white stripes across an empty highway," : golden hour, low over the asphalt: he rolls one more white bar across the lane; the ladder runs away behind him
  { at: (f, w) => { const z = 151.5; const x = lerp(-3.3, -0.5, clamp(f / (L(1) - 6))); const pos = [1.4, 1.0, 144.2];
    return { cam: camera(f, -30, L(1), { pos, tgt: aim([-1.4, 0.8, 152], pos, 56, 0.5, 0.45), fov: 56 }, {}, {}, { push: [0, L(1), 0.15] }),
      state: { ...DAY, ladder: painted(z + 0.3), wet: z },
      chars: { amos: ch('amos', [x, 0, z + 0.7], [x + 3, z + 0.7], { l: steps(f, 12), hl: stepBob(f, 12), e: { determined: 0.5, happy: 0.5 }, a: ['down', 'hold'] }) },
      opts: O(8, 10), sun: [-1, 0, 152, 18] }; } },
  // 2 — "and his own road [crew] thinks he's lost it." : across the road the crew watch, the painter twirls a finger at her temple
  { at: (f, w) => { const pos = [-2.4, 1.5, 157]; return { cam: camera(f, L(1), L(2), { pos, tgt: aim([2.6, 1.35, 161.5], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [-3, 1, -4] }),
      state: { ...DAY, ladder: painted(152) },
      chars: { pepa: ch('pepa', [1.6, 0, 160.4], [-2.4, 157], { e: { laugh: 0.5, smug: 0.5 }, a: ['down', 'up'], hl: hop(f, F(16), 0.06), faceCam: 0.5 }),
        hank: ch('hank', [3.0, 0, 162.6], [-1, 152], { e: { stern: 0.5, suspicious: 0.5 }, a: ['cross', 'cross'], faceCam: 0.4 }),
        lalo: ch('lalo', [4.3, 0, 160.0], [-1, 152], { e: { laugh: 0.75, happy: 0.25 }, a: ['down', 'cheeks'], hl: hop(f, F(15), 0.05) }) },
      opts: O(5.5, 8), sun: [2.5, 0, 161, 14] }; } },
  // 3 — "The highway cuts through [80] kilometers of salt desert," : the camera climbs: one black line ruled across a white world to the horizon
  { at: (f, w) => { const k = VK(f, L(2) - 6, L(3)); const pos = [lerp(14, 60, k), lerp(8, 120, k), lerp(150, 40, k)]; return { cam: camera(f, L(2), L(3), { pos, tgt: [0, 0, lerp(400, 900, k)], fov: 56 }, {}, {}, { noPush: true }),
      state: { ...DAY, ladder: painted(152) },
      chars: {}, opts: O(200, 400, { dof: 0.4 }), sun: [0, 0, 400, 200] }; } },
  // 4 — "dead [straight], with nothing on either side." : from the centre line, the road runs dead straight to a point; nothing either side
  { at: (f, w) => { const pos = [0.4, 1.1, 1700]; return { cam: camera(f, L(3), L(4), { pos, tgt: [0.2, 0.9, 2600], fov: 48 }, { pos: [3, 4, -20] }, {}, { push: [L(3), L(4), 0.01], pushMax: 6 }),
      state: { ...DAY }, chars: {}, opts: O(60, 200, { dof: 0.3 }), sun: [0, 0, 1750, 40] }; } },
  // 5 — "Every month, another truck misses the one gentle [turn] at the end." : the turn: black skid marks leave the road; a semi lies on its side in the salt
  { at: (f, w) => { const pos = [-6, 3.2, 24]; return { cam: camera(f, L(4), L(5), { pos, tgt: [12, 1.2, -110], fov: 52 }, { pos: [10, 8, 30] }),
      state: { ...DAY }, chars: {}, opts: O(60, 80), sun: [10, 0, -80, 80] }; } },
  // 6 — "The government has a [plan]:" : the deputy minister by the roadside, unrolling his plan in front of his first sign
  { at: (f, w) => { const pos = [-2.6, 1.55, 1486]; return { cam: camera(f, L(5), L(6), { pos, tgt: aim([-5.6, 1.4, 1495], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [-3, 2, -10] }),
      state: { ...DAY, signs: 1 },
      chars: { pratt: ch('pratt', [-5.4, 0, 1495.5], [-2.6, 1486], { e: beat(f, [[0, { smug: 0.75, determined: 0.25 }], [F(50), { smug: 1 }]]), a: ['down', 'hold'], faceCam: 0.6, hl: hop(f, F(50), 0.05) }) },
      opts: O(4.2, 8), sun: [-5, 0, 1495, 16] }; } },
  // 7 — "[Signs]. Bigger signs." : flying down the road toward the turn, sign after sign pops up out of the salt, each one bigger
  { at: (f, w) => { const k = VK(f, L(6) - 4, L(7)); const pos = [0.6, 2.4, lerp(1620, 1180, k)]; return { cam: camera(f, L(6), L(7), { pos, tgt: [-1.2, 2.6, pos[2] - 60], fov: 56 }, {}, {}, { noPush: true, still: true }),
      state: { ...DAY, signs: 6, signPop: [[0, F(51) - 2], [1, F(51) + 4], [2, F(51) + 10], [3, F(52) - 2], [4, F(53) - 4], [5, F(53) + 2]] },
      chars: {}, opts: O(40, 80), sun: [0, 0, pos[2] - 60, 60] }; } },
  // 8 — "[Brighter] signs. More signs. More money." : the LED board blinks SLOW DOWN; more signs; he pats a crate of cash
  { at: (f, w) => { const k = VK(f, L(7) - 4, L(8)); const pos = [lerp(2.2, 0.6, k), 1.9, lerp(612, 600, k)]; return { cam: camera(f, L(7), L(8), { pos, tgt: aim([lerp(-4, 5.8, k), 2.0, lerp(586, 641, k)], pos, 56, 0.5, 0.42), fov: 56 }, {}, {}, { noPush: true }),
      state: { ...DAY, signs: 11, signPop: [[6, F(56) - 2], [7, F(56) + 3], [8, F(57) - 2], [9, F(57) + 2], [10, F(58) - 4]], cash: clamp((f - F(58)) / 14) },
      chars: { pratt: ch('pratt', [6.0, 0, 642], [0.6, 600], { e: beat(f, [[0, { smug: 0.75, happy: 0.25 }], [F(58), { delighted: 1 }]]), a: f > F(58) ? ['present', 'down'] : ['down', 'hold'], faceCam: 0.6, hl: hop(f, F(58) + 4, 0.06), small: true }) },
      opts: O(14, 14), sun: [2, 0, 620, 40] }; } },
  // 9 — "'[Slow] Down.' 'Danger Ahead.' 'Please.'" : the signs, close: one, two, three, as the camera glides past them
  { at: (f, w) => { const k = VK(f, L(8) - 4, L(9)); const pos = [lerp(-4.4, 3.6, k), 3.4, lerp(842, 742, k)]; const tg = k < 0.4 ? [-9.2, 5.6, 820] : k < 0.75 ? [9.1, 5.2, 760] : [-8.8, 4.2, 700];
    return { cam: camera(f, L(8), L(9), { pos, tgt: [lerp(-9.2, 9.1, clamp(k * 2.4)) * (k < 0.75 ? 1 : 1), lerp(5.6, 4.4, k), lerp(820, 705, k)], fov: 54 }, {}, {}, { noPush: true, still: true }),
      state: { ...DAY, signs: 11 }, chars: {}, opts: O(20, 20), sun: [0, 0, 780, 40] }; } },
  // 10 — "Nothing [changes]." : late sun: a semi thunders past the signs at full speed; the board flashes at nobody
  { at: (f, w) => { const s = sOfZ(700) - 40 + (f - L(9)) / 30 * 33; const pos = [-7.4, 1.0, 640]; return { cam: camera(f, L(9), L(10), { pos, tgt: [-2, 2.0, 720], fov: 50 }, { pos: [0, 2, -10] }, {}, { noPush: true, still: true }),
      state: { time: 'dusk', signs: 11, truck: { s, lights: true } }, chars: {}, opts: O(30, 30), sun: [-2, 0, 690, 50] }; } },
  // 11 — "He has a [different] plan." : him, close, chin up, the roller over his shoulder
  { at: (f, w) => { const pos = [-1.0, 1.75, 146.4]; return { cam: camera(f, L(10), L(11), { pos, tgt: aim([-2.6, 1.75, 150.2], pos, 50, 0.5, 0.36), fov: 50 }, { pos: [2, 0.5, -2] }),
      state: { ...DAY, ladder: 0 }, chars: { amos: ch('amos', [-2.6, 0, 150.2], [-1.0, 146.4], { e: { determined: 0.5, smug: 0.5 }, a: ['down', 'hold'], faceCam: 0.7 }) },
      opts: O(3.6, 6), sun: [-2.6, 0, 150, 12] }; } },
  // 12 — "A [ladder] of white lines across the lane, far apart at first," : straight down from above, bar after bar appears across the lane, far apart
  { at: (f, w) => { const k = VK(f, L(11) - 4, L(12)); const pos = [-1.8 + 6, 34, lerp(330, 300, k)]; const zP = lerp(ZL + 2, 240, clamp((f - L(11)) / (L(12) - L(11))));
    return { cam: camera(f, L(11), L(12), { pos, tgt: [-1.8, 0, pos[2] - 10], fov: 50 }, {}, {}, { noPush: true }),
      state: { ...DAY, ladder: painted(zP), wet: STRIPES.find(z => z < zP) }, chars: { amos: ch('amos', [-1.4, 0, zP - 0.8], [-1.4, 0], { l: steps(f, 10), small: true }) },
      opts: O(34, 20, { dof: 0.3 }), sun: [-1.8, 0, 300, 40] }; } },
  // 13 — "then closer, then [closer] still." : low over the lane, gliding toward the turn as the bars close up under us
  { at: (f, w) => { const k = VK(f, L(12) - 4, L(13)); const pos = [-0.6, 0.9, lerp(210, 70, k)]; return { cam: camera(f, L(12), L(13), { pos, tgt: [-1.9, 0.0, pos[2] - 14], fov: 58 }, {}, {}, { noPush: true, still: true }),
      state: { ...DAY, ladder: 200 }, chars: {}, opts: O(10, 14), sun: [-1.8, 0, pos[2] - 10, 30] }; } },
  // 14 — "The crew [laughs]." : the crew crack up on the shoulder
  { at: (f, w) => { const pos = [-1.8, 1.4, 112.5]; return { cam: camera(f, L(13), L(14), { pos, tgt: aim([3.2, 1.25, 117.6], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [-2, 1, 6] }),
      state: { ...DAY, ladder: 200 },
      chars: { pepa: ch('pepa', [2.4, 0, 116.4], [-1.8, 112.5], { e: { laugh: 1 }, a: ['cheeks', 'cheeks'], hl: hop(f, F(91), 0.09), ln: Math.round(4 * Math.sin(f / 3.5)) }),
        lalo: ch('lalo', [3.9, 0, 118.6], [-1.8, 112.5], { e: { laugh: 0.75, happy: 0.25 }, a: ['down', 'cheeks'], hl: hop(f, F(91) + 3, 0.07), ln: Math.round(3 * Math.sin(f / 4)) }),
        hank: ch('hank', [4.8, 0, 115.3], [-1.8, 112.5], { e: { smug: 1 }, a: ['cross', 'cross'] }) },
      opts: O(5.2, 8), sun: [3, 0, 116, 14] }; } },
  // 15 — "Is that a road or a [barcode]?" : the painter, pointing at the bars
  { at: (f, w) => { const pos = [0.6, 1.25, 113.6]; return { cam: camera(f, L(14), L(15), { pos, tgt: aim([2.4, 1.15, 116.4], pos, 50, 0.5, 0.38), fov: 50 }, { pos: [-1, 0.4, -2] }),
      state: { ...DAY, ladder: 200 }, chars: { pepa: ch('pepa', [2.4, 0, 116.4], [-1.8, 108], { e: { smug: 0.5, laugh: 0.5 }, a: ['point', 'hip'], talk: [92, 98], faceCam: 0.55, hl: hop(f, F(98), 0.05) }) },
      opts: O(2.4, 4), sun: [2.4, 0, 116, 10] }; } },
  // 16 — "[Stripes] don't tell anyone anything," the foreman says. : the foreman, flat and certain
  { at: (f, w) => { const pos = [2.4, 1.6, 111.9]; return { cam: camera(f, L(15), L(16), { pos, tgt: aim([4.8, 1.55, 115.3], pos, 50, 0.5, 0.36), fov: 50 }, { pos: [-1, 0.4, -2] }),
      state: { ...DAY, ladder: 200 }, chars: { hank: ch('hank', [4.8, 0, 115.3], [2.4, 111.9], { e: { stern: 0.75, disgusted: 0.25 }, a: ['cross', 'cross'], talk: [99, 103], faceCam: 0.6 }) },
      opts: O(2.6, 4), sun: [4.8, 0, 115, 10] }; } },
  // 17 — "He [shrugs]. 'Drive over them.'" : he shrugs, then waves a hand at the road
  { at: (f, w) => { const pos = [0.4, 1.7, 108.2]; return { cam: camera(f, L(16), L(17), { pos, tgt: aim([-1.4, 1.7, 112.2], pos, 50, 0.5, 0.36), fov: 50 }, { pos: [1, 0.4, -2] }),
      state: { ...DAY, ladder: 200 }, chars: { amos: ch('amos', [-1.4, 0, 112.2], [3.4, 116], { e: beat(f, [[0, { smug: 0.5, neutral: 0.5 }], [F(108), { smug: 1 }]]), a: f < F(109) ? ['shrug', 'shrug'] : ['present', 'down'], talk: [109, 111], faceCam: 0.55, hl: hop(f, F(108), 0.05) }) },
      opts: O(2.8, 4), sun: [-1.4, 0, 112, 10] }; } },
  // 18 — "But it gets weirder. He doesn't put up a single [word]." : the minister holds out a ready-made sign; he waves it away
  { at: (f, w) => { const pos = [3.4, 1.5, 102.6]; return { cam: camera(f, L(17), L(18), { pos, tgt: aim([0.2, 1.4, 107.4], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [2, 2, -4] }),
      state: { ...DAY, ladder: 200 },
      chars: { pratt: ch('pratt', [1.3, 0, 106.2], [-1.0, 107.8], { e: beat(f, [[0, { smug: 1 }], [F(121), { confused: 1 }]]), a: ['present', 'down'], p: { R: 'sign_plan' } }),
        amos: ch('amos', [-1.0, 0, 107.8], [1.3, 106.2], { e: beat(f, [[0, { neutral: 0.5, smug: 0.5 }], [F(118), { smug: 1 }]]), a: f > F(117) ? ['wave', 'down'] : ['down', 'hold'], faceCam: 0.4 }) },
      opts: O(4.2, 6), sun: [0, 0, 107, 12] }; } },
  // 19 — "No [sign]. No warning." : dusk: the finished ladder alone before the turn; not one sign, only salt
  { at: (f, w) => { const pos = [7.5, 5.5, 380]; return { cam: camera(f, L(18), L(19), { pos, tgt: [-1.8, 0, 160], fov: 46 }, { pos: [-6, 6, 30] }),
      state: { time: 'dusk', ladder: 200, wreck: false }, chars: {}, opts: O(120, 200, { dof: 0.3 }), sun: [-1.8, 0, 200, 140] }; } },
  // 20 — "That night, a truck driver rolls [in]," : night on the empty road: two headlights grow out of the dark
  { at: (f, w) => { const s = truckS(f); const z = 3000 - s; const pos = [5.8, 0.9, z - 46]; return { cam: camera(f, L(19), L(20), { pos, tgt: [-1.8, 1.6, z + 10], fov: 46 }, { pos: [0, 3, 0] }, {}, { noPush: true, still: true }),
      state: { ...NIGHT, ladder: 200, truck: { s, lights: true } }, chars: {}, opts: O(40, 40), sun: [0, 0, z, 60] }; } },
  // 21 — "three hours into nothing, eyes [heavy]." : in the cab: the dash glow on his face, the thermos, eyelids drooping
  { at: (f, w) => { const s = truckS(f); const pos = TW(s, 0.5, 2.62, -1.15); return { cam: camera(f, L(20), L(21), { pos, tgt: aim(TW(s, -0.55, 2.55, -2.05), pos, 54, 0.5, 0.38), fov: 54, near: 0.02 }, { pos: [0, 0.2, 0] }, {}, { noPush: true, driftMax: 0.05 }),
      state: { ...NIGHT, ladder: 200, truck: { s, lights: true, cab: true, speed: kmh(f) } },
      chars: { dutch: DUTCH(s, { e: { tired: 1 }, blink: f > F(138) ? (Math.floor(f / 20) % 3 === 0 ? 1 : 0.5) : undefined, a: ['hold', 'hold'], faceCam: 0.4, tl: 6 * Math.sin(f / 40) }) },
      opts: O(1.2, 2) }; } },
  // 22 — "He's doing [120] and doesn't even know it." : the speedometer, needle buried at 120
  { at: (f, w) => { const s = truckS(f); const pos = TW(s, -0.55, 2.38, -1.42); return { cam: camera(f, L(21), L(22), { pos, tgt: TW(s, -0.55, 2.2, -1.03), fov: 40, near: 0.01 }, {}, {}, { noPush: true, still: true }),
      state: { ...NIGHT, ladder: 200, truck: { s, lights: true, cab: true, speed: kmh(f) } }, chars: {}, opts: O(0.4, 1, { dof: 0.2 }) }; } },
  // 23 — "Then the stripes [begin]." : at the first bar: the truck's lights flood the stripes as it hits the ladder
  { at: (f, w) => { const s = truckS(f); const pos = [-5.2, 0.7, ZL - 22]; return { cam: camera(f, L(22), L(23), { pos, tgt: [-1.6, 1.2, ZL + 6], fov: 52 }, {}, {}, { noPush: true, still: true }),
      state: { ...NIGHT, ladder: 200, truck: { s, lights: true } }, chars: {}, opts: O(18, 20), sun: [-1.8, 0, ZL, 40] }; } },
  // 24 — "[Tick]. Tick. Tick, tick, tick." : riding low beside the front wheel: bar, bar, bar under the tyre, each one a tick
  { at: (f, w) => { const s = truckS(f); const pos = TW(s, -2.4, 0.45, 2.4); const zf = 3000 - s; const tks = [152, 153, 154, 155, 156].map(i => { const fw = F(i); const z = STRIPES.reduce((b, z_) => (Math.abs(z_ - (3000 - truckS(fw))) < Math.abs(b - (3000 - truckS(fw))) ? z_ : b), STRIPES[0]); return [z, fw, -1.2]; });
    return { cam: camera(f, L(23), L(24), { pos, tgt: TW(s, -0.9, 0.3, -1.2), fov: 60, near: 0.05 }, {}, {}, { noPush: true, still: true }),
      state: { ...NIGHT, ladder: 200, truck: { s, lights: true }, ticks: tks }, chars: {}, opts: O(2.5, 4) }; } },
  // 25 — "They come [faster] and faster." : through the windscreen: the bars rush into the headlights faster and faster
  { at: (f, w) => { const s = truckS(f); const pos = TW(s, -0.55, 2.7, -1.95); return { cam: camera(f, L(24), L(25), { pos, tgt: TW(s, -0.4, 0.6, 22), fov: 58, near: 0.05 }, {}, {}, { noPush: true, still: true }),
      state: { ...NIGHT, ladder: 200, truck: { s, lights: true, cab: true, speed: kmh(f) } }, chars: {}, opts: O(16, 20, { dof: 0.3 }) }; } },
  // 26 — "His foot [lifts] off the gas." : down in the footwell: the boot rises off the pedal
  { at: (f, w) => { const s = truckS(f); const pos = TW(s, -0.05, 1.72, -1.6); return { cam: camera(f, L(25), L(26), { pos, tgt: TW(s, -0.45, 1.38, -1.3), fov: 46, near: 0.01 }, {}, {}, { noPush: true, still: true }),
      state: { ...NIGHT, ladder: 200, truck: { s, lights: true, cab: true, speed: kmh(f), leg: true }, foot: clamp((f - F(164)) / 10) }, chars: {}, opts: O(0.4, 0.6, { dof: 0.3 }) }; } },
  // 27 — "He doesn't know [why]." : his face: puzzled, awake now
  { at: (f, w) => { const s = truckS(f); const pos = TW(s, 0.45, 2.6, -1.25); return { cam: camera(f, L(26), L(27), { pos, tgt: aim(TW(s, -0.55, 2.58, -2.05), pos, 50, 0.5, 0.36), fov: 50, near: 0.02 }, {}, {}, { noPush: true, driftMax: 0.04 }),
      state: { ...NIGHT, ladder: 200, truck: { s, lights: true, cab: true, speed: kmh(f) } },
      chars: { dutch: DUTCH(s, { e: beat(f, [[0, { confused: 0.5, surprised: 0.5 }], [F(171), { confused: 1 }]]), a: ['hold', 'hold'], faceCam: 0.45, look: [0.2, 0], hl: hop(f, F(168), 0.03) }) },
      opts: O(1.2, 2) }; } },
  // 28 — "By the end of the ladder, he's down to [60]," : the needle sweeps down to 60
  { at: (f, w) => { const s = truckS(f); const pos = TW(s, -0.55, 2.38, -1.42); return { cam: camera(f, L(27), L(28), { pos, tgt: TW(s, -0.55, 2.2, -1.03), fov: 44, near: 0.01 }, {}, {}, { noPush: true, still: true }),
      state: { ...NIGHT, ladder: 200, truck: { s, lights: true, cab: true, speed: kmh(f) } }, chars: {}, opts: O(0.4, 1, { dof: 0.2 }) }; } },
  // 29 — "and he takes the [turn] like it's nothing." : from high above the curve: the truck slides round it smooth as anything, tail lights tracing the bend
  { at: (f, w) => { const s = 3000 - 40 + (f - L(28)) / 30 * 16.7; const pos = [40, 34, 90]; return { cam: camera(f, L(28), L(29), { pos, tgt: [-30, 0, -110], fov: 46 }, { pos: [0, 10, 0] }, {}, { noPush: true }),
      state: { ...NIGHT, ladder: 200, truck: { s, lights: true }, wreck: true }, chars: {}, opts: O(140, 100, { dof: 0.3 }), sun: [-30, 0, -100, 160] }; } },
  // 30 — "[Wait]. Nobody told him to slow down. Why did he?" : dawn at the end of the ladder: the foreman and the painter stare at the road, no new skid marks
  { at: (f, w) => { const pos = [-6.2, 1.5, 36]; return { cam: camera(f, L(29), L(30), { pos, tgt: aim([-2.2, 1.35, 42.5], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [-2, 1, -6] }),
      state: { time: 'dawn', ladder: 200 },
      chars: { hank: ch('hank', [-3.0, 0, 43.4], [-1.8, 20], { e: beat(f, [[0, { surprised: 1 }], [F(192), { confused: 0.75, suspicious: 0.25 }]]), a: f > F(195) ? ['scratch', 'down'] : ['down', 'hold'], faceCam: 0.5, hl: hop(f, F(190), 0.05) }),
        pepa: ch('pepa', [-0.8, 0, 41.2], [-1.8, 20], { e: { confused: 1 }, a: ['chin', 'down'], faceCam: 0.4 }) },
      opts: O(5.4, 8), sun: [-2, 0, 42, 14] }; } },
  // 31 — "You see, your brain doesn't measure speed with a [speedometer]." : daylight in the cab: the dial says one thing; the eyes are out on the road
  { at: (f, w) => { const s = sOfZ(1400) + (f - L(30)) / 30 * 33; const pos = TW(s, 0.4, 2.62, -1.05); return { cam: camera(f, L(30), L(31), { pos, tgt: aim(TW(s, -0.55, 2.4, -1.4), pos, 54, 0.5, 0.45), fov: 54, near: 0.02 }, {}, {}, { noPush: true, driftMax: 0.04 }),
      state: { ...DAY, ladder: 200, truck: { s, lights: false, cab: true, speed: 120 } },
      chars: { dutch: DUTCH(s, { e: { neutral: 0.5, dreamy: 0.5 }, a: ['hold', 'hold'], faceCam: 0.35, look: [0.3, -0.1] }) }, opts: O(1.0, 2) }; } },
  // 32 — "It measures how fast things [pass] you." : at the roadside the apprentice holds his hat as a truck roars past an arm's length away
  { at: (f, w) => { const s = sOfZ(300) - 30 + (f - L(31)) / 30 * 33; const pos = [-7.2, 1.45, 262]; return { cam: camera(f, L(31), L(32), { pos, tgt: aim([-6.0, 1.4, 268.5], pos, 56, 0.5, 0.42), fov: 56 }, { pos: [-2, 1, -4] }),
      state: { ...DAY, ladder: 200, truck: { s, lights: false } },
      chars: { lalo: ch('lalo', [-6.2, 0, 268.5], [-1.8, 268.5], { e: beat(f, [[0, { surprised: 0.5, hopeful: 0.5 }], [F(214), { surprised: 1 }]]), a: ['up', 'down'], ln: f > F(214) ? -6 : 0, faceCam: 0.5 }) },
      opts: O(6.2, 8), sun: [-6, 0, 268, 20] }; } },
  // 33 — "On an empty road, nothing passes, so 120 feels like [40]." : the empty road through the windscreen; the needle says 120, a ghost of how it feels says 40
  { at: (f, w) => { const s = sOfZ(1800) + (f - L(32)) / 30 * 33; const pos = TW(s, -0.55, 2.42, -1.48); return { cam: camera(f, L(32), L(33), { pos, tgt: TW(s, -0.55, 2.22, -1.03), fov: 64, near: 0.01 }, {}, {}, { noPush: true, still: true, tilt: [L(32), F(224), [0, 0.6, 30]] }),
      state: { ...DAY, ladder: 200, truck: { s, lights: false, cab: true, speed: 120, ghost: f > F(225) ? lerp(120, 40, clamp((f - F(225)) / 14)) : 0 } }, chars: {}, opts: O(0.6, 4, { dof: 0.2 }) }; } },
  // 34 — "Walk beside a fence and you can [count] every board." : on a path beside a picket fence: he strolls, the boards count off one by one
  { at: (f, w) => { const t = (f - L(33)) / 30; const z = FENCE.z - 20 + t * 1.3; const pos = [FENCE.x + 3.8, 1.5, z - 2.0]; const b0 = Math.round((z + 20 - FENCE.z + 60) / 1.3) - 4;
    return { cam: camera(f, L(33), L(34), { pos, tgt: aim([FENCE.x + 1.3, 1.2, z + 1.2], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [2, 1, -3] }, {}, { noPush: true }),
      state: { ...DAY, counts: [0, 1, 2, 3, 4, 5].map(k => [b0 + k + 6, F(230) + k * 9]) },
      chars: { lalo: ch('lalo', [FENCE.x + 1.3, 0, z + 1.2], [FENCE.x + 1.3, z + 10], { l: steps(f, 12), hl: stepBob(f, 12), e: { happy: 0.75, hopeful: 0.25 }, a: ['point', 'down'], faceCam: 0.3 }) },
      opts: O(3.0, 6), sun: [FENCE.x, 0, z, 14] }; } },
  // 35 — "[Run], and they blur." : he sprints; the camera races with him and the boards flick past into a blur
  { at: (f, w) => { const t = (f - L(34)) / 30; const z = FENCE.z + 10 + t * 7.5; const pos = [FENCE.x + 3.2, 1.2, z - 2.2]; return { cam: camera(f, L(34), L(35), { pos, tgt: aim([FENCE.x + 1.2, 1.15, z + 0.4], pos, 58, 0.55, 0.42), fov: 58 }, {}, {}, { noPush: true, still: true }),
      state: { ...DAY }, chars: { lalo: ch('lalo', [FENCE.x + 1.2, 0, z + 0.4], [FENCE.x + 1.2, z + 20], { l: steps(f, 5), hl: stepBob(f, 5, 0, 0.05), e: { delighted: 0.5, determined: 0.5 }, a: ['fists', 'fists'], ln: -8, faceCam: 0.3 }) },
      opts: O(2.6, 2.5, { dof: 1 }), sun: [FENCE.x, 0, z, 14] }; } },
  // 36 — "The stripes are that [fence]," : the boards tip over and lie flat across the path: a ladder of white bars
  { at: (f, w) => { const k = VK(f, L(35) - 4, L(36)); const pos = [FENCE.x + lerp(5, 2.5, k), lerp(2.5, 22, k), FENCE.z + lerp(-14, -6, k)]; return { cam: camera(f, L(35), L(36), { pos, tgt: [FENCE.x + 0.4, 0, FENCE.z + 4], fov: 54 }, {}, {}, { noPush: true }),
      state: { ...DAY, boards: clamp((f - F(244)) / 40) }, chars: {}, opts: O(18, 20), sun: [FENCE.x, 0, FENCE.z, 40] }; } },
  // 37 — "so when they bunch up, your body feels like it's [flying] and brakes by itself." : night again in the cab: the bars rush in, his foot finds the brake by itself
  { at: (f, w) => { const s = truckS(F(160)) + (f - L(36)) / 30 * 22; const pos = TW(s, 0.5, 2.62, -1.15); return { cam: camera(f, L(36), L(37), { pos, tgt: aim(TW(s, -0.55, 2.55, -2.05), pos, 56, 0.45, 0.38), fov: 56, near: 0.02 }, {}, {}, { noPush: true, driftMax: 0.04 }),
      state: { ...NIGHT, ladder: 200, truck: { s, lights: true, cab: true, speed: 95 } },
      chars: { dutch: DUTCH(s, { e: beat(f, [[0, { surprised: 1 }], [F(258), { scared: 0.5, surprised: 0.5 }], [F(259), { neutral: 0.5, smug: 0.5 }]]), a: ['hold', 'hold'], faceCam: 0.4, hl: hop(f, F(257), 0.04) }) }, opts: O(1.2, 2) }; } },
  // 38 — "A year later, the signs are still [standing] in the sand." : sun-bleached signs, sand drifted round their posts
  { at: (f, w) => { const pos = [-3.0, 1.2, 690]; return { cam: camera(f, L(37), L(38), { pos, tgt: [-7, 4.6, 820], fov: 52 }, { pos: [3, 4, -20] }),
      state: { ...DAY, old: true, signs: 11, ledOn: false, ladder: 200 }, chars: {}, opts: O(60, 60), sun: [-6, 0, 800, 70] }; } },
  // 39 — "The crashes at the turn are [gone]." : the turn in daylight: clean salt where the wreck lay, a truck rolling round the bend at an easy pace
  { at: (f, w) => { const s = 3000 - 60 + (f - L(38)) / 30 * 16.7; const pos = [-9, 4.5, 30]; return { cam: camera(f, L(38), L(39), { pos, tgt: [6, 1.0, -80], fov: 54 }, { pos: [-4, 4, 20] }),
      state: { ...DAY, old: true, ladder: 200, wreck: false, truck: { s, lights: false } }, chars: {}, opts: O(60, 80), sun: [0, 0, -60, 90] }; } },
  // 40 — "200 stripes. Zero [words]." : the whole ladder from above at golden hour, the engineer a small figure at its end
  { at: (f, w) => { const k = VK(f, L(39) - 4, L(40)); const pos = [lerp(16, 22, k), lerp(26, 60, k), lerp(20, -10, k)]; return { cam: camera(f, L(39), L(40), { pos, tgt: [-1.8, 0, 190], fov: 50 }, {}, {}, { noPush: true }),
      state: { ...DAY, old: true, ladder: 200 }, chars: { amos: ch('amos', [-5.8, 0, 38], [-1.8, 300], { e: { smug: 1 }, a: ['hip', 'hold'], small: true }) },
      opts: O(120, 200, { dof: 0.3 }), sun: [-1.8, 0, 190, 200] }; } },
  // 41 — "The government told drivers to slow [down]." : the minister beside his faded SLOW DOWN sign, deflated
  { at: (f, w) => { const pos = [-2.8, 1.5, 806.4]; return { cam: camera(f, L(40), L(41), { pos, tgt: aim([-6.4, 1.4, 815.2], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [-2, 1, -6] }),
      state: { ...DAY, old: true, signs: 11, ledOn: false, ladder: 200 },
      chars: { pratt: ch('pratt', [-6.4, 0, 815.2], [-2.8, 806.4], { e: { sad: 0.75, tired: 0.25 }, a: ['droop', 'droop'], tl: -6, faceCam: 0.5, p: {} }) },
      opts: O(4.8, 8), sun: [-6, 0, 815, 14] }; } },
  // 42 — "He made them [feel] it." : on the shoulder by his ladder, he tips his hat as a truck eases by, slow and calm
  { at: (f, w) => { const s = sOfZ(120) + (f - L(41)) / 30 * 17; const pos = [-9.8, 1.5, 116]; return { cam: camera(f, L(41), TOTAL + 40, { pos, tgt: aim([-6.4, 1.45, 123.5], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [-2, 1, -6] }, {}, { push: [L(41), TOTAL, 0.1] }),
      state: { ...DAY, old: true, ladder: 200, truck: { s, lights: false } },
      chars: { amos: ch('amos', [-6.4, 0, 123.5], [-9.8, 116], { e: beat(f, [[0, { smug: 0.5, happy: 0.5 }], [F(294), { smug: 1 }]]), a: f > F(293) ? ['wave', 'hold'] : ['hip', 'hold'], faceCam: 0.6, wink: f > F(295) && f < F(295) + 14, hl: hop(f, F(294), 0.05) }) },
      opts: O(4.2, 8), sun: [-6, 0, 123, 14] }; } },
];
function L(i) { return LANDS[i]; }
const LANDS = [0, 9, 18, 27, 34, 46, 51, 54, 60, 65, 67, 72, 84, 89, 92, 99, 107, 112, 123, 127, 134, 140, 148, 152, 157, 162, 168, 172, 182, 190, 200, 210, 217, 228, 238, 242, 247, 262, 273, 280, 284, 291].map((w, i) => (i ? F(w) : 0));
const withBeat = at => (f, w) => { const r = at(f, w); const k = r.chars && Object.keys(r.chars)[0]; if (k && !NODRIFT && !r.chars[k].noBeat && r.chars[k].l !== 'sit') r.chars[k] = { ...r.chars[k], hl: (r.chars[k].hl || 0) + VBEAT(f) }; return r; };
export const SHOTS = LIST.map((s, i) => ({ id: String(i + 1).padStart(2, '0'), ...s, at: withBeat(s.at), land: LANDS[i], from: i === 0 ? 0 : LANDS[i] - 9, to: i === LIST.length - 1 ? TOTAL - 1 : LANDS[i + 1] - 2 }));
export const THUMB = null;
export { WS, WE_, TEXT, words };
