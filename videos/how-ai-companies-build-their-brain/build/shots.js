// Reference pictures for "How AI Companies Build Their Brain" in the original Crabey look (user's reference short
// about AI and nuclear power, 2026-12-11). One frame per shot; frame i = shot i.
import { PLANT, DINER, STREET } from './sets/world.js';
const P = (base, x, y, z) => [base.x + x, base.y + y, base.z + z];
export const words = () => [];
const S = (id, at) => ({ id, from: id, to: id, at });
export const SHOTS = [
  // 0 the plant at sunset: three of the cast lined up in front of the fence, towers steaming behind
  S(0, () => ({ cam: { pos: P(PLANT, 0.6, 1.05, -12.9), tgt: P(PLANT, 0.2, 1.6, -22), fov: 46 }, state: { time: 'day' }, sun: [0, 0, -17, 8], opts: { focus: 4.6, focusRange: 5, bloom: 0.25, ink: 0, dof: 1, grade: { tint: [0.99, 1.0, 1.03], sat: 1.25, contrast: 1.08, lift: [0.02, 0.02, 0.03], vig: 0.6 } },
    chars: { dale: { c: 'dale', pos: P(PLANT, -1.9, 0, -17.5), face: [1.2, -9.6], e: { happy: 0.6, neutral: 0.4 }, a: ['down', 'hip'] },
      host: { c: 'host', pos: P(PLANT, 0.2, 0, -17.2), face: [1.2, -9.6], e: 'smug', a: ['hip', 'point'] },
      priya: { c: 'priya', pos: P(PLANT, 2.2, 0, -17.6), face: [0.2, -17.2], e: 'suspicious', a: ['down', 'cross'] } } })),
  // 1 close-up: the host grinning in front of the fence and the cable drum, towers soft behind
  S(1, () => ({ cam: { pos: P(PLANT, 2.2, 1.45, -14.4), tgt: P(PLANT, 2.6, 1.45, -18.2), fov: 46 }, state: { time: 'dusk' }, sun: [3, 0, -18, 8], opts: { focus: 3.8, focusRange: 6, bloom: 0.3, ink: 0 },
    chars: { host: { c: 'host', pos: P(PLANT, 2.6, 0, -18.2), face: [2.2, -14.4], e: { delighted: 1 }, a: ['hip', 'wave'] } } })),
  // 2 the diner: the neighbour and the ecologist at the round table, the towers through the window
  S(2, () => ({ cam: { pos: P(DINER, -2.2, 1.35, -0.2), tgt: P(DINER, 1.4, 1.15, -4.0), fov: 50 }, state: { time: 'indoor' }, sun: [DINER.x, 0, -3.5, 8], opts: { focus: 4.2, focusRange: 8, bloom: 0.3, ink: 0 },
    chars: { rosa: { c: 'rosa', pos: P(DINER, 0.4, 0, -3.0), face: [2.3, -3.6], e: { confused: 1 }, a: ['hold', 'down'] },
      kenji: { c: 'kenji', pos: P(DINER, 2.5, 0, -4.2), face: [0.4, -3.0], e: { stern: 1 }, a: ['down', 'hold'] },
      lin: { c: 'lin', pos: P(DINER, -0.9, 0, -4.9), face: [-2.2, -0.2], e: { surprised: 1 }, a: ['down', 'hold'] } } })),
  // 3 main street: the neighbour in the middle of the road, townsfolk on the sidewalks, the towers at the end
  S(3, () => ({ cam: { pos: P(STREET, 0.9, 1.1, 5.2), tgt: P(STREET, -0.2, 2.0, -30), fov: 50 }, state: { time: 'day' }, sun: [STREET.x, 0, -4, 16], wide: true, opts: { focus: 8, focusRange: 40, bloom: 0.25, ink: 0 },
    chars: { rosa: { c: 'rosa', pos: P(STREET, 0.4, 0, 1.0), face: [1.2, 9], e: { angry: 1 }, a: ['fists', 'up'] },
      dale: { c: 'dale', pos: P(STREET, -7.6, 0.18, -6), face: [0.4, 1], e: 'neutral', a: ['down', 'down'] },
      lin: { c: 'lin', pos: P(STREET, 7.8, 0.18, -10), face: [0.4, 1], e: { surprised: 1 }, a: ['down', 'down'] } } })),
];
export const THUMB = SHOTS[0]; export const TOTAL = SHOTS.length;
