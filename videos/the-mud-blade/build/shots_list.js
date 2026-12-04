// ---------- places and shared motion ----------
const DAY = { time: 'day' };
const O = (focus, range = 6, extra = {}) => ({ focus, focusRange: range, bloom: 0.35, ...extra });
const KB = [-6.6, 0, -7.0];                                   // Kaito at his bench
const KH = [-7.6, 0, -5.6];                                   // Kaito at the hearth
const KT = [-4.6, 0, -4.9];                                   // Kaito beside the trough
const BENCH_BLADE = [-6.55, 0.985, -7.85], FLAT = [Math.PI / 2, 0, 0];
const COAL_BLADE = [-9.45, 0.9, -6.6];
const IRON = [TEST.x + 1.3, 0, TEST.z];
const DS = [-5.4, 0, 0.9], RS = [-4.2, 0, 1.2];               // the samurai at Kaito's door
const LORD = [DAIS.x, 0.55, DAIS.z - 0.2];
const REN_D = [DUMMY.x + 0.85, 0, DUMMY.z + 0.6];       // Ren at the practice dummy
const ease = u => u * u * (3 - 2 * u);
const ramp = (f, f0, n) => ease(clamp((f - f0) / n));
// a sword swing: arms from raised to follow-through, the blade angle with them (0 = up, + = to the camera's right)
const swing = (f, fHit, side = 1) => { const u = ramp(f, fHit - 7, 7); return { a: u < 0.5 ? ['down', 'swing_hi'] : ['down', 'swing_lo'], ang: side * (-0.5 + 2.6 * u) }; };

const LIST = [
  // 1 — "He covers a perfect sword in [mud]," : at his bench, he smears grey clay down a bright new blade
  { at: (f, w) => { const pos = [-4.7, 1.6, -4.7]; const k = ramp(f, 0, 60);
    return { cam: camera(f, -30, L(1), { pos, tgt: aim([-6.45, 1.15, -7.35], pos, 50, 0.5, 0.45), fov: 50 }, {}, {}, { push: [0, L(1), 0.2] }),
      state: { ...DAY, blade: { pos: BENCH_BLADE, rot: FLAT, clay: [k, k] } },
      chars: { kaito: ch('kaito', KB, [-6.4, -8], { e: { neutral: 0.5, smug: 0.5 }, a: Math.floor(f / 10) % 2 ? ['down', 'smear'] : ['down', 'hold'], p: { R: 'spatula' }, faceCam: 0.45 }) },
      opts: O(2.3, 4), sun: [-6, 0, -7, 8] }; } },
  // 2 — "then throws it into a [fire]," : the clay-caked blade lands on the coals; the fire spits sparks
  { at: (f, w) => { const pos = [-6.0, 1.6, -2.7]; return { cam: camera(f, L(1), L(2), { pos, tgt: aim([-8.4, 1.1, -6.1], pos, 52, 0.5, 0.45), fov: 52 }, { pos: [1.2, 0.3, 1.0] }),
      state: { ...DAY, blade: { pos: COAL_BLADE, rot: FLAT, clay: [1, 1], heat: [0.3 * ramp(f, F(10), 20), 0.3 * ramp(f, F(10), 20)] }, sparks: [[-9.0, 1.0, -6.4, F(12) - 4, 30]] },
      chars: { kaito: ch('kaito', KH, [-9, -6.6], { e: beat(f, [[0, { determined: 1 }], [F(12), { smug: 0.5, neutral: 0.5 }]]), a: f < F(11) ? ['down', 'smear'] : ['down', 'hold'], p: { R: 'tongs' }, faceCam: 0.3 }) },
      opts: O(3.2, 5), sun: [-8, 0, -6, 8] }; } },
  // 3 — "and the samurai think he's [ruined] it." : from inside the forge: two samurai in the bright doorway, appalled
  { at: (f, w) => { const pos = [-6.0, 1.45, -4.0]; return { cam: camera(f, L(2), L(3), { pos, tgt: aim([-4.8, 1.4, 1.0], pos, 50, 0.5, 0.42), fov: 50 }, { pos: [-1, 0.3, -1] }),
      state: { ...DAY },
      chars: { daisuke: ch('daisuke', DS, [-6, -4], { e: beat(f, [[0, { surprised: 1 }], [F(18), { disgusted: 0.5, angry: 0.5 }]]), a: ['hip', 'hip'], faceCam: 0.5, hl: hop(f, F(18), 0.05) }),
        ren: ch('ren', RS, [-6, -4], { e: { surprised: 0.5, suspicious: 0.5 }, a: ['cross', 'cross'], faceCam: 0.4 }) },
      opts: O(5.2, 6), sun: [-4.8, 0, 1, 8] }; } },
  // 4 — "The best warriors in the land keep losing their [swords]." : in the yard a samurai holds a snapped sword over a cloth of broken blades
  { at: (f, w) => { const pos = [-1.1, 1.5, 10.3]; return { cam: camera(f, L(3), L(4), { pos, tgt: aim([-1.6, 1.15, 7.3], pos, 50, 0.5, 0.42), fov: 50 }, { pos: [1.5, 0.6, 1.5] }),
      state: { ...DAY },
      chars: { ren: ch('ren', REN_D, [-1.1, 10.3], { e: beat(f, [[0, { sad: 0.75, tired: 0.25 }], [F(27), { sad: 1 }]]), a: ['down', 'hold'], p: { R: 'broken_sword' }, faceCam: 0.5, tl: -4 }) },
      opts: O(3.2, 6), sun: [-1.6, 0, 7.2, 10] }; } },
  // 5 — "Hard steel stays sharp, but it [snaps]." : Ren swings a straight hard blade at the practice dummy's helmet: it shatters
  { at: (f, w) => { const fH = F(36); const u = ramp(f, fH - 7, 7); const pos = [DUMMY.x + 0.7, 1.6, DUMMY.z + 3.5];
    return { cam: camera(f, L(4), L(5), { pos, tgt: aim([DUMMY.x + 0.5, 1.45, DUMMY.z + 0.3], pos, 50, 0.5, 0.42), fov: 50 }, { pos: [0.6, 0.2, 0.8] }),
      state: { ...DAY, shatter: { at: [DUMMY.x + 0.12, 1.85, DUMMY.z + 0.1], f0: fH, dir: [0.6, 0, 0.3] }, sparks: [[DUMMY.x + 0.12, 1.85, DUMMY.z + 0.1, fH, 26]] },
      chars: { ren: ch('ren', REN_D, [DUMMY.x, DUMMY.z], { e: f < fH ? { determined: 1 } : { surprised: 0.75, scared: 0.25 }, a: f < fH - 7 ? ['down', 'swing_hi'] : ['down', 'present'], faceCam: 0.35, hl: hop(f, fH, 0.05) }) },
      after: (w, P) => { if (f < fH) w.holdBlade('r', P.ren, 'near', lerp(0.5, -1.3, u), {}); }, opts: O(3.4, 5), sun: [DUMMY.x, 0, DUMMY.z, 8] }; } },
  // 6 — "Soft steel [bends], but it never holds an edge." : a soft blade hits the same helmet and folds over in his hands
  { at: (f, w) => { const fH = F(39); const u = ramp(f, fH - 7, 7); const pos = [DUMMY.x + 0.1, 1.55, DUMMY.z + 3.3];
    return { cam: camera(f, L(5), L(6), { pos, tgt: aim([DUMMY.x + 0.45, 1.45, DUMMY.z + 0.3], pos, 48, 0.5, 0.42), fov: 48 }, { pos: [-0.4, 0.2, 0.4] }),
      state: { ...DAY, sparks: [[DUMMY.x + 0.12, 1.85, DUMMY.z + 0.1, fH, 10]] },
      chars: { ren: ch('ren', REN_D, [DUMMY.x, DUMMY.z], { e: f < fH ? { determined: 1 } : { confused: 0.75, sad: 0.25 }, a: f < fH - 7 ? ['down', 'swing_hi'] : ['down', 'present'], faceCam: 0.4, tl: f > fH ? -5 : 0 }) },
      after: (w, P) => w.holdBlade('b', P.ren, 'near', lerp(0.5, -1.3, u), { curve: 2.6 * ramp(f, fH, 10) }), opts: O(3.2, 5), sun: [DUMMY.x, 0, DUMMY.z, 8] }; } },
  // 7 — "The other swordsmiths have a plan. Harder steel, hotter [fires]," : next door, Goro works the bellows; two hearths roar
  { at: (f, w) => { const pos = [6.6, 1.6, -1.6]; return { cam: camera(f, L(6), L(7), { pos, tgt: aim([4.0, 1.3, -5.6], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [2, 0.5, 2] }),
      state: { ...DAY, bar: { at: [GHEARTH.x + 0.3, 0.9, GHEARTH.z + 0.1], heat: 0.6 + 0.4 * ramp(f, F(54), 20) }, sparks: [[GHEARTH.x, 1.1, GHEARTH.z, F(55) - 3, 30], [GHEARTH.x + 2.6, 1.1, GHEARTH.z, F(55), 30]] },
      chars: { goro: ch('goro', [4.4, 0, -4.9], [4.2, -6.6], { e: beat(f, [[0, { smug: 0.75, happy: 0.25 }], [F(52), { determined: 0.5, smug: 0.5 }]]), a: Math.floor(f / 12) % 2 ? ['down', 'smear'] : ['down', 'hold'], p: { R: 'tongs' }, faceCam: 0.45 }) },
      opts: O(4.2, 6), sun: [4, 0, -5, 8] }; } },
  // 8 — "Longer [hammering]. More money." : he pounds away at the anvil, then turns to his chest of gold, rubbing his hands
  { at: (f, w) => { const pos = [6.9, 1.5, -1.8]; const beatF = k => F(56) + k * 14 + 11; const money = f >= F(58);
    return { cam: camera(f, L(7), L(8), { pos, tgt: aim([5.9, 1.25, -3.6], pos, 52, 0.5, 0.42), fov: 52 }, { pos: [0.6, 0.3, 0.8] }),
      state: { ...DAY, bar: { at: [GANVIL.x, 0.985, GANVIL.z], heat: 1, hits: [0, 1].map(beatF) }, sparks: [0, 1].map(k => [GANVIL.x, 1.0, GANVIL.z, beatF(k), 16]) },
      chars: { goro: ch('goro', [5.2, 0, -3.4], money ? [7.8, -3] : [5.2, -4.2], { e: money ? { happy: 0.5, smug: 0.5 } : { determined: 1 }, a: money ? ['grip', 'grip'] : ((f - F(56)) % 14 < 7 ? ['down', 'swing_hi'] : ['down', 'smear']), p: money ? {} : undefined, faceCam: money ? 0.7 : 0.3, hl: money ? hop(f, F(58), 0.05) : 0 }) },
      opts: O(3.4, 5), sun: [6, 0, -3.5, 8] }; } },
  // 9 — "He has a different [plan]." : back in his own forge, Kaito turns the clay spatula over, calm
  { at: (f, w) => { const pos = [-5.2, 1.5, -1.4]; return { cam: camera(f, L(8), L(9), { pos, tgt: aim([-6.4, 1.35, -3.6], pos, 48, 0.5, 0.4), fov: 48 }, { pos: [-1, 0.3, 1] }),
      state: { ...DAY },
      chars: { kaito: ch('kaito', [-6.4, 0, -3.6], [-5.2, -1.4], { e: beat(f, [[0, { neutral: 1 }], [F(63), { smug: 1 }]]), a: ['down', 'hold'], p: { R: 'spatula' }, faceCam: 0.7, hl: hop(f, F(63), 0.03) }) },
      opts: O(2.5, 4), sun: [-6.4, 0, -3.6, 8] }; } },
  // 10 — "A thin coat of clay on the [edge], and a thick coat on the back." : macro: a thin grey line runs down the edge, then a thick ridge along the spine
  { at: (f, w) => { const pos = [-6.12, 1.19, -7.66]; return { cam: camera(f, L(9), L(10), { pos, tgt: [-6.17, 0.99, -7.85], fov: 42, near: 0.02 }, { pos: [0.3, 0.2, 0.2] }, {}, { driftMax: 0.08 }),
      state: { ...DAY, blade: { pos: BENCH_BLADE, rot: FLAT, clay: [ramp(f, F(66), F(72) - F(66) + 6), ramp(f, F(74), F(79) - F(74) + 8)] } },
      chars: {}, opts: O(0.27, 0.4, { dof: 0.5 }), sun: [-6.2, 0, -7.8, 4] }; } },
  // 11 — "The samurai [laugh]." : at the door the two of them crack up
  { at: (f, w) => { const pos = [-4.6, 1.5, 5.6]; return { cam: camera(f, L(10), L(11), { pos, tgt: aim([-4.8, 1.4, 1.0], pos, 50, 0.5, 0.42), fov: 50 }, { pos: [1, 0.4, 1.5] }),
      state: { ...DAY },
      chars: { daisuke: ch('daisuke', DS, [RS[0], RS[2]], { e: { delighted: 1 }, a: ['hip', 'hip'], faceCam: 0.55, hl: hop(f, F(82), 0.07), vis: 'O' }),
        ren: ch('ren', RS, [DS[0], DS[2]], { e: { happy: 0.75, smug: 0.25 }, a: ['cross', 'cross'], faceCam: 0.5, hl: hop(f, F(82) + 4, 0.05) }) },
      opts: O(3.6, 6), sun: [-4.8, 0, 1, 8] }; } },
  // 12 — "Is that a sword or a pottery [class]?" : the big samurai jabs a finger, grinning
  { at: (f, w) => { const pos = [-5.0, 1.6, 3.0]; return { cam: camera(f, L(11), L(12), { pos, tgt: aim([DS[0], 1.6, DS[2]], pos, 46, 0.5, 0.4), fov: 46 }, { pos: [0.6, 0.2, 0.6] }),
      state: { ...DAY },
      chars: { daisuke: ch('daisuke', DS, [-5, 3], { e: beat(f, [[0, { smug: 0.5, happy: 0.5 }], [F(89), { delighted: 1 }]]), a: Math.floor(f / 10) % 2 ? ['hip', 'point'] : ['hip', 'present'], talk: [83, 90], faceCam: 0.7, hl: hop(f, F(89), 0.05) }) },
      opts: O(2.2, 4), sun: [DS[0], 0, DS[2], 6] }; } },
  // 13 — "Mud doesn't make steel [sharper]," one of them says. : the tall one, arms folded, flat and sure
  { at: (f, w) => { const pos = [-4.6, 1.7, 3.3]; return { cam: camera(f, L(12), L(13), { pos, tgt: aim([RS[0], 1.75, RS[2]], pos, 46, 0.5, 0.4), fov: 46 }, { pos: [-0.6, 0.2, 0.6] }),
      state: { ...DAY },
      chars: { ren: ch('ren', RS, [-4.6, 3.3], { e: { suspicious: 0.75, stern: 0.25 }, a: ['cross', 'cross'], talk: [91, 95], faceCam: 0.7, tl: 4 }) },
      opts: O(2.2, 4), sun: [RS[0], 0, RS[2], 6] }; } },
  // 14 — "He [shrugs]. Watch the water." : Kaito shrugs, then points at the quench trough
  { at: (f, w) => { const pos = [-4.4, 1.5, -2.0]; return { cam: camera(f, L(13), L(14), { pos, tgt: aim([-4.2, 1.2, -5.0], pos, 50, 0.5, 0.42), fov: 50 }, { pos: [1, 0.3, 1] }),
      state: { ...DAY },
      chars: { kaito: ch('kaito', KT, [-4.4, -2.0], { e: beat(f, [[0, { neutral: 0.5, smug: 0.5 }], [F(102), { smug: 1 }]]), a: f < F(102) ? ['shrug', 'shrug'] : ['down', 'point'], faceCam: 0.75, hl: hop(f, F(101), 0.04) }) },
      opts: O(2.8, 4), sun: [-4, 0, -5, 6] }; } },
  // 15 — "But it gets weirder. He heats the blade until it glows [orange]," : the clay-coated blade in the coals, glowing up
  { at: (f, w) => { const pos = [-6.8, 1.45, -3.8]; const h = 0.15 + 0.85 * ramp(f, F(110), F(116) - F(110) + 6);
    return { cam: camera(f, L(14), L(15), { pos, tgt: aim([-7.9, 1.15, -5.75], pos, 50, 0.5, 0.46), fov: 48 }, { pos: [0.8, 0.3, 0.8] }),
      state: { ...DAY, blade: { pos: COAL_BLADE, rot: FLAT, clay: [1, 1], heat: [h, h] }, sparks: [[-9.0, 1.0, -6.4, F(115), 18]] },
      chars: { kaito: ch('kaito', KH, [-9, -6.6], { e: { determined: 1 }, a: Math.floor(f / 9) % 2 ? ['down', 'smear'] : ['down', 'hold'], p: { R: 'tongs' }, faceCam: 0.35 }) },
      opts: O(2.6, 4), sun: [-8.5, 0, -6, 6] }; } },
  // 16 — "then [plunges] it into cold water." : the glowing blade drives down into the trough
  { at: (f, w) => { const pos = [-2.7, 1.75, -3.9]; const u = ramp(f, F(118), 10);
    return { cam: camera(f, L(15), L(16), { pos, tgt: aim([-3.8, 0.75, -5.75], pos, 50, 0.5, 0.5), fov: 50 }, { pos: [0.6, 0.3, 0.6] }),
      state: { ...DAY, blade: { pos: [-4.25, lerp(1.25, 0.42, u), -5.8], rot: [0, 0, 0], clay: [1, 1], heat: [1 - 0.6 * u, 1 - 0.4 * u] }, steam: { at: [-3.6, 0.6, -5.8], k: 0.35 * ramp(f, F(119), 8), f0: F(119) }, splash: [[-3.75, 0.62, -5.8, F(118) + 5]] },
      chars: { kaito: ch('kaito', KT, [-3.6, -5.8], { e: { determined: 1 }, a: f < F(118) ? ['down', 'smear'] : ['down', 'plunge'], faceCam: 0.3 }) },
      opts: O(2.0, 4), sun: [-3.7, 0, -5.6, 6] }; } },
  // 17 — "A scream of [steam] fills the forge." : steam blasts out of the trough and rolls to the door; the samurai cover their faces
  { at: (f, w) => { const pos = [-3.0, 1.55, 2.8]; return { cam: camera(f, L(16), L(17), { pos, tgt: aim([-3.6, 1.2, -4.5], pos, 52, 0.5, 0.45), fov: 52 }, { pos: [0, 0.3, 1.2] }),
      state: { ...DAY, steam: { at: [-3.6, 0.6, -5.8], k: 0.4 + 0.6 * ramp(f, F(123), 30), f0: F(119) } },
      chars: { daisuke: ch('daisuke', [-3.75, 0, 0.45], [-4, -5], { e: f > F(126) ? { scared: 0.5, surprised: 0.5 } : { surprised: 1 }, a: f > F(125) ? ['cover', 'hip'] : ['hip', 'hip'], faceCam: 0.45 }),
        ren: ch('ren', [-2.65, 0, 0.25], [-3.6, -5], { e: { scared: 0.5, surprised: 0.5 }, a: f > F(126) ? ['cover', 'cross'] : ['cross', 'cross'], faceCam: 0.45 }) },
      opts: O(3.6, 6), sun: [-3, 0, 0, 8] }; } },
  // 18 — "When it clears, the blade has [curved] all on its own." : out of the thinning steam he lifts it: a graceful curve
  { at: (f, w) => { const pos = [-3.5, 1.55, -2.3]; const cv = 0.15 + 0.85 * ramp(f, F(134), 16);
    return { cam: camera(f, L(17), L(18), { pos, tgt: aim([-4.4, 1.5, -4.7], pos, 46, 0.5, 0.42), fov: 46 }, { pos: [0.5, 0.2, 0.8] }),
      state: { ...DAY, steam: { at: [-3.6, 0.6, -5.8], k: 1 - ramp(f, F(130), 20), f0: F(119) } },
      chars: { kaito: ch('kaito', [-4.5, 0, -4.7], [-3.5, -2.3], { e: beat(f, [[0, { neutral: 1 }], [F(136), { smug: 1 }]]), a: ['down', 'up'], faceCam: 0.75, hl: hop(f, F(136), 0.03) }) },
      after: (w, P) => w.holdBlade('b', P.kaito, 'near', 0.45, { curve: cv }), opts: O(2.5, 4), sun: [-4.4, 0, -4.7, 6] }; } },
  // 19 — "He broke it," someone [whispers]. : the tall samurai leans in to the big one's ear
  { at: (f, w) => { const pos = [-4.8, 1.6, 5.3]; return { cam: camera(f, L(18), L(19), { pos, tgt: aim([-4.8, 1.5, 1.0], pos, 48, 0.5, 0.42), fov: 48 }, { pos: [-0.6, 0.2, 0.6] }),
      state: { ...DAY },
      chars: { ren: ch('ren', [-4.3, 0, 1.0], [-5.3, 1.1], { e: { suspicious: 0.5, scared: 0.5 }, a: ['down', 'whisper'], talk: [141, 143], ln: 6, faceCam: 0.2 }),
        daisuke: ch('daisuke', [-5.3, 0, 1.15], [-4.8, 5.3], { e: { surprised: 0.75, scared: 0.25 }, a: ['hip', 'down'], faceCam: 0.8, look: [0.3, 0] }) },
      opts: O(2.3, 4), sun: [-4.8, 0, 1, 6] }; } },
  // 20 — "The lord orders a [test]." : on his dais under the crest curtain, the lord points his war fan
  { at: (f, w) => { const pos = [0.9, 1.75, 13.4]; return { cam: camera(f, L(19), L(20), { pos, tgt: aim([LORD[0], 1.95, LORD[2]], pos, 46, 0.5, 0.42), fov: 46 }, { pos: [1.5, 1, -2] }),
      state: { ...DAY },
      chars: { lord: ch('lord', LORD, [0.9, 13.4], { e: beat(f, [[0, { neutral: 1 }], [F(149), { stern: 0.75, determined: 0.25 }]]), a: f < F(148) ? ['down', 'hold'] : ['down', 'point'], talk: [147, 150], faceCam: 0.7, hl: hop(f, F(150), 0.04) }) },
      opts: O(4.0, 6), sun: [0, 0, 17, 10] }; } },
  // 21 — "Each sword must cut through thick bamboo, then strike a block of [iron]." : the whole yard: the straw target, the iron block, everyone gathered
  { at: (f, w) => { const pos = [3.8, 2.3, 4.6]; return { cam: camera(f, L(20), L(21), { pos, tgt: aim([0.6, 0.9, 10.2], pos, 54, 0.5, 0.45), fov: 54 }, { pos: [2, 1.5, -1] }),
      state: { ...DAY },
      chars: { daisuke: ch('daisuke', [0.65, 0, 10.4], [3.8, 4.6], { e: { determined: 0.5, smug: 0.5 }, a: ['hip', 'hip'], faceCam: 0.3 }),
        goro: ch('goro', [-2.3, 0, 11.5], [0, 9.5], { e: { smug: 1 }, a: ['cross', 'cross'], faceCam: 0.3 }),
        kaito: ch('kaito', [2.8, 0, 11.6], [0, 9.5], { e: { neutral: 1 }, a: ['down', 'down'], faceCam: 0.3 }),
        ren: ch('ren', [-3.3, 0, 12.8], [0, 9.5], { e: { suspicious: 1 }, a: ['cross', 'cross'] }),
        lord: ch('lord', LORD, [0, 9.5], { e: { stern: 1 }, a: ['down', 'hold'] }) },
      opts: O(7, 10), sun: [0.6, 0, 10.5, 12] }; } },
  // 22 — "The rival's blade cuts [beautifully]." : the samurai swings Goro's straight blade: the top of the target slides clean off
  { at: (f, w) => { const pos = [0.6, 1.5, 13.6]; const sw = swing(f, F(167), -1);
    return { cam: camera(f, L(21), L(22), { pos, tgt: aim([0.3, 1.25, 9.9], pos, 50, 0.5, 0.42), fov: 50 }, { pos: [1, 0.3, 1] }),
      state: { ...DAY, cut: F(167) },
      chars: { daisuke: ch('daisuke', [0.6, 0, 10.1], [0.6, 13.6], { e: beat(f, [[0, { determined: 1 }], [F(168), { smug: 0.5, happy: 0.5 }]]), a: sw.a, faceCam: 0.6, hl: hop(f, F(167), 0.04) }) },
      after: (w, P) => w.holdBlade('r', P.daisuke, 'near', sw.ang, {}), opts: O(2.8, 4), sun: [0.3, 0, 9.9, 6] }; } },
  // 23 — "Then it hits the iron and [shatters] into pieces." : the same blade meets the iron block and explodes into shards
  { at: (f, w) => { const pos = [0.5, 1.6, 11.2]; const fH = F(175); const u = ramp(f, fH - 7, 7);
    return { cam: camera(f, L(22), L(23), { pos, tgt: [IRON[0] - 0.15, 1.15, IRON[2]], fov: 40 }, { pos: [-0.3, 0.2, 0.4] }, {}, { driftMax: 0.15 }),
      state: { ...DAY, rblade: { vis: f < fH, pos: [IRON[0] - 0.41, lerp(1.55, 1.03, u), IRON[2]], rot: [0, 0, 0] }, shatter: { at: [IRON[0], 1.05, IRON[2]], f0: fH, dir: [-0.2, 0, 0.5] }, sparks: [[IRON[0], 1.03, IRON[2], fH, 34]] },
      chars: {}, opts: O(1.2, 2, { dof: 0.5 }), sun: [IRON[0], 0, IRON[2], 6] }; } },
  // 24 — "His blade [cuts]. Hits the iron." : now Kaito's curved blade: a clean cut, then a ringing strike on the iron
  { at: (f, w) => { const pos = [1.7, 1.5, 12.8]; const s1 = swing(f, F(180), -1), s2 = swing(f, F(182) + 2, 1); const second = f > F(180) + 6; const sw = second ? s2 : s1;
    return { cam: camera(f, L(23), L(24), { pos, tgt: aim([0.7, 1.25, 9.9], pos, 52, 0.5, 0.42), fov: 52 }, { pos: [-1, 0.3, 1] }),
      state: { ...DAY, cut: F(180), sparks: [[IRON[0], 1.03, IRON[2], F(182) + 2, 30]] },
      chars: { daisuke: ch('daisuke', [0.65, 0, 10.2], [1.7, 12.8], { e: { determined: 1 }, a: sw.a, faceCam: 0.6 }) },
      after: (w, P) => w.holdBlade('b', P.daisuke, 'near', sw.ang, { curve: 1 }), opts: O(2.8, 4), sun: [0.7, 0, 9.9, 6] }; } },
  // 25 — "And comes out with one tiny [nick]." : close on the curved edge: one tiny notch; behind, Kaito, unbothered
  { at: (f, w) => { const B = [1.0, 1.32, 10.85]; const pos = [1.55, 1.42, 11.25]; return { cam: camera(f, L(24), L(25), { pos, tgt: [1.42, 1.33, 10.85], fov: 36, near: 0.02 }, { pos: [0.2, 0.1, 0.2] }, {}, { driftMax: 0.06 }),
      state: { ...DAY, blade: { pos: B, rot: [0, 0.15, 0], curve: 1, nick: f > F(189) - 4 } },
      chars: { kaito: ch('kaito', [1.9, 0, 8.6], [1.55, 11.25], { e: { smug: 1 }, a: ['cross', 'cross'], faceCam: 0.8 }) },
      opts: O(0.45, 0.6, { dof: 0.7 }), sun: [1.4, 0, 10.8, 5] }; } },
  // 26 — "Wait. It's the same steel. Why didn't his [break]?" : Goro scratches his head
  { at: (f, w) => { const pos = [-1.4, 1.6, 13.9]; return { cam: camera(f, L(25), L(26), { pos, tgt: aim([-2.3, 1.55, 11.5], pos, 46, 0.5, 0.42), fov: 46 }, { pos: [0.6, 0.2, 0.6] }),
      state: { ...DAY },
      chars: { goro: ch('goro', [-2.3, 0, 11.5], [-1.4, 13.9], { e: beat(f, [[0, { confused: 1 }], [F(196), { confused: 0.5, suspicious: 0.5 }]]), a: ['down', 'scratch'], p: {}, faceCam: 0.8, hl: hop(f, F(191), 0.04), tl: -5 }) },
      opts: O(2.6, 4), sun: [-2.3, 0, 11.5, 6] }; } },
  // 27 — "You see, steel turns hard when it cools [fast], and stays soft when it cools slowly." : the hot blade over the water: the edge goes dark at once, the back glows on
  { at: (f, w) => { const pos = [-3.75, 1.17, -5.43]; const he = 1 - ramp(f, F(207), 8), hb = 1 - ramp(f, F(210), F(215) - F(210) + 12);
    return { cam: camera(f, L(26), L(27), { pos, tgt: [-3.95, 1.08, -5.8], fov: 40, near: 0.02 }, { pos: [0.3, 0.2, 0.3] }, {}, { driftMax: 0.08 }),
      state: { ...DAY, blade: { pos: [-4.4, 1.08, -5.8], rot: [0, 0, 0], heat: [he, hb] } },
      chars: {}, opts: O(0.42, 0.6, { dof: 0.5 }), sun: [-3.9, 0, -5.8, 4] }; } },
  // 28 — "The thin clay on the edge lets it cool fast, so the edge becomes hard as [glass]." : the thin coat sheds its heat; the edge turns bright and glassy
  { at: (f, w) => { const pos = [-3.62, 1.2, -5.5]; const he = 1 - ramp(f, F(224), 8);
    return { cam: camera(f, L(27), L(28), { pos, tgt: [-3.92, 1.1, -5.8], fov: 40, near: 0.02 }, { pos: [-0.3, 0.2, 0.3] }, {}, { driftMax: 0.08 }),
      state: { ...DAY, blade: { pos: [-4.4, 1.08, -5.8], rot: [0, 0, 0], heat: [he, 1], clay: [1 - ramp(f, F(226), 10), 0], glass: ramp(f, F(229), 14) } },
      chars: {}, opts: O(0.42, 0.6, { dof: 0.5 }), sun: [-3.9, 0, -5.8, 4] }; } },
  // 29 — "The thick clay on the back slows it down, so the spine stays soft and [springy]." : the thick coat holds the glow; then the blade flexes and springs back
  { at: (f, w) => { const pos = [-3.82, 1.26, -5.42]; const t = f - F(247); const wob = t > 0 ? 0.45 * Math.sin(t / 2.6) * Math.exp(-t / 16) : 0; const hb = 1 - 0.75 * ramp(f, F(239), F(248) - F(239));
    return { cam: camera(f, L(28), L(29), { pos, tgt: [-3.95, 1.12, -5.8], fov: 42, near: 0.02 }, { pos: [0.3, 0.2, -0.3] }, {}, { driftMax: 0.08 }),
      state: { ...DAY, blade: { pos: [-4.4, 1.08, -5.8], rot: [0, 0, 0], heat: [0, hb], clay: [0, 1 - ramp(f, F(244), 10)], curve: 1 + wob, glass: 1 } },
      chars: {}, opts: O(0.45, 0.6, { dof: 0.5 }), sun: [-3.9, 0, -5.8, 4] }; } },
  // 30 — "Think of a helmet. Hard shell outside, soft cushion [inside]." : the big samurai raps his iron helmet, then pats it fondly
  { at: (f, w) => { const pos = [1.65, 1.7, 13.0]; return { cam: camera(f, L(29), L(30), { pos, tgt: aim([0.65, 1.7, 10.4], pos, 44, 0.5, 0.4), fov: 44 }, { pos: [0.8, 0.2, 0.8] }),
      state: { ...DAY },
      chars: { daisuke: ch('daisuke', [0.65, 0, 10.4], [1.65, 13.0], { e: beat(f, [[0, { smug: 0.5, happy: 0.5 }], [F(256), { dreamy: 0.5, happy: 0.5 }]]), a: f > F(252) && f < F(255) ? ['hip', 'scratch'] : f >= F(255) ? ['hip', 'scratch'] : ['hip', 'hip'], faceCam: 0.8, hl: hop(f, F(253), 0.05) + hop(f, F(254), 0.04) }) },
      opts: O(2.3, 4), sun: [0.65, 0, 10.4, 6] }; } },
  // 31 — "A hard edge to cut. A soft back to [survive]." : in his doorway in the sun, Kaito raises the finished curved blade
  { at: (f, w) => { const pos = [-4.6, 1.4, 3.7]; return { cam: camera(f, L(30), L(31), { pos, tgt: aim([-5.5, 1.5, 0.9], pos, 46, 0.5, 0.4), fov: 46 }, { pos: [0.6, -0.2, 1] }),
      state: { ...DAY },
      chars: { kaito: ch('kaito', [-5.6, 0, 0.8], [-4.6, 3.7], { e: { smug: 0.5, determined: 0.5 }, a: ['down', 'up'], faceCam: 0.8, hl: hop(f, F(265), 0.03) }) },
      after: (w, P) => w.holdBlade('b', P.kaito, 'near', 0.35, { curve: 1, glass: 0.7 }), opts: O(3.0, 4), sun: [-5.5, 0, 0.9, 6] }; } },
  // 32 — "Mud, fire, water. That's all it [took]." : his whole forge: the clay bucket, the hearth, the trough, and him in the middle
  { at: (f, w) => { const pos = [-3.8, 1.9, -0.9]; return { cam: camera(f, L(31), L(32), { pos, tgt: aim([-6.4, 1.0, -6.2], pos, 54, 0.5, 0.45), fov: 54 }, { pos: [1, 0.3, 1] }, {}, { move: [L(31), L(32), [-1.0, 0, -0.3]] }),
      state: { ...DAY, blade: { pos: [-6.95, 0.94, -4.35], rot: [Math.PI / 2, 0, 0.0], curve: 1 } },
      chars: { kaito: ch('kaito', [-6.0, 0, -3.5], [-3.8, -0.9], { e: { smug: 1 }, a: ['cross', 'cross'], faceCam: 0.7 }) },
      opts: O(4.0, 6), sun: [-6, 0, -5, 8] }; } },
  // 33 — "They tried to make steel stronger. He taught it to be two things at [once]." : at his door he folds his arms and winks; next door, Goro sulks
  { at: (f, w) => { const pos = [-2.9, 1.55, 4.2]; return { cam: camera(f, L(32), TOTAL + 40, { pos, tgt: aim([-4.4, 1.4, 0.7], pos, 48, 0.5, 0.42), fov: 48 }, { pos: [1.5, 0.5, 1.5] }, {}, { push: [L(32), TOTAL, 0.15] }),
      state: { ...DAY },
      chars: { kaito: ch('kaito', [-4.8, 0, 0.6], [-2.9, 4.2], { e: beat(f, [[0, { neutral: 0.5, smug: 0.5 }], [F(286), { smug: 1 }]]), a: ['cross', 'cross'], faceCam: 0.8, wink: f > F(288) && f < F(288) + 16, hl: hop(f, F(288), 0.04) }),
        goro: ch('goro', [1.3, 0, 0.5], [-4.8, 0.6], { e: { sad: 0.5, angry: 0.5 }, a: ['cross', 'cross'], faceCam: 0.3 }) },
      opts: O(4.2, 6), sun: [-4.4, 0, 0.7, 8] }; } },
];
function L(i) { return LANDS[i]; }
const LANDS = [0, 7, 13, 20, 30, 37, 46, 56, 60, 65, 80, 83, 91, 100, 105, 117, 123, 130, 141, 146, 151, 164, 169, 178, 184, 191, 200, 216, 233, 249, 259, 269, 276].map((w, i) => (i ? F(w) : 0));
const withBeat = at => (f, w) => { const r = at(f, w); const k = r.chars && Object.keys(r.chars)[0]; if (k && !NODRIFT && !r.chars[k].noBeat && r.chars[k].l !== 'sit') r.chars[k] = { ...r.chars[k], hl: (r.chars[k].hl || 0) + VBEAT(f) }; return r; };
// one place = one continuous camera: inside a place the camera flies from where it is to what the narrator names next (no cut);
// cuts only between places (user rule). Everyone already there stays on screen; a character who moves walks over during the flight.
const PLACE = [0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5, 6, 6, 6, 6];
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
      if (dd > 0.3) { const walked = dd * e, ph = walked / 0.3; out[k] = { ...c, pos: lv(o.pos, c.pos, e), face: [c.pos[0], c.pos[2]], l: gait(walked), hl: -0.02 * Math.abs(Math.sin(Math.PI * ph)), faceCam: 0, a: ['swing@' + ((ph / 2 + 0.5) % 1).toFixed(3), 'swing@' + ((ph / 2) % 1).toFixed(3)], p: c.p }; }   // one step per 30 cm walked: feet plant, the body dips on each step
      else out[k] = c; }
    r.chars = out; return r; };
}
export const SHOTS = LIST.map((s, i) => ({ id: String(i + 1).padStart(2, '0'), ...s, at: withBeat(continuous(i, s.at)), land: LANDS[i],
  from: i === 0 ? 0 : (PLACE[i] === PLACE[i - 1] ? LANDS[i] - 10 : LANDS[i] - 9),
  to: i === LIST.length - 1 ? TOTAL - 1 : (PLACE[i + 1] === PLACE[i] ? LANDS[i + 1] - 11 : LANDS[i + 1] - 2) }));
export const THUMB = null;
export { WS, WE_, TEXT, words };
