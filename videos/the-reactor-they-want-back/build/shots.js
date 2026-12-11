// Test frames for "The Reactor They Want Back" (look approval before the full build). Frame i = shot i.
import { PLANT, DINER, STREET } from './sets/world.js';
const P = (base, x, y, z) => [base.x + x, base.y + y, base.z + z];
export const words = () => [];
const S = (id, at) => ({ id, from: id, to: id, at });
export const SHOTS = [
  // 0 sunset by the plant fence: Kenji and Rosa look up at the steaming towers (natural, asymmetric poses)
  S(0, () => ({ cam: { pos: P(PLANT, 2.4, 1.2, -11.2), tgt: P(PLANT, 0.4, 2.2, -24), fov: 44 }, state: { time: 'dusk' }, sun: [0.5, 0, -17.5, 9], opts: { focus: 6.3, focusRange: 6, bloom: 0.45, ink: 0, dof: 1 },
    chars: { kenji: { c: 'kenji', pos: P(PLANT, -0.2, 0, -17.6), face: [3.5, -60], e: { neutral: 0.6, dreamy: 0.4 }, a: ['hip', 'hold'], p: { R: 'mug' }, ln: -3, tl: 4, hl: 0.02 },
      rosa: { c: 'rosa', pos: P(PLANT, 1.3, 0, -17.2), face: [-0.2, -17.6], e: { suspicious: 0.6, neutral: 0.4 }, a: ['cross', 'cross'], ln: 2, tl: -5 } } })),
  // 1 the diner: Lin explains on a napkin, Kenji frowns with his coffee, Howard leans on the counter
  S(1, () => ({ cam: { pos: P(DINER, -2.6, 1.32, 0.4), tgt: P(DINER, 0.6, 1.15, -4.2), fov: 50 }, state: { time: 'indoor' }, sun: [DINER.x, 0, -3.5, 8], opts: { focus: 4.6, focusRange: 6, bloom: 0.4, ink: 0, dof: 1 },
    chars: { lin: { c: 'lin', pos: P(DINER, 0.5, 0, -3.1), face: [2.0, -4.0], e: { happy: 0.6, smug: 0.4 }, a: ['down', 'present'], ln: 3, tl: -4 },
      kenji: { c: 'kenji', pos: P(DINER, 2.1, 0, -4.0), face: [0.5, -3.1], e: { suspicious: 0.7, neutral: 0.3 }, a: ['hold', 'hip'], p: { L: 'mug' }, ln: -2, tl: 5 },
      howard: { c: 'howard', pos: P(DINER, -2.7, 0, -5.75), face: [0.5, -3.1], e: { happy: 0.5, smug: 0.5 }, a: ['hip', 'down'], ln: 4, tl: 3 } } })),
];
export const THUMB = SHOTS[0]; export const TOTAL = SHOTS.length;
