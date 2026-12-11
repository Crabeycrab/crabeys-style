// Test frames for "The Reactor They Want Back" (look approval before the full build). Frame i = shot i.
import { PLANT, DINER, STREET } from './sets/world.js';
const P = (base, x, y, z) => [base.x + x, base.y + y, base.z + z];
export const words = () => [];
const S = (id, at) => ({ id, from: id, to: id, at });
export const SHOTS = [
  // 0 a clear sunny morning on the walkway by the plant fence: Kenji with his coffee, Rosa unconvinced, the towers steaming behind
  S(0, () => ({ cam: { pos: P(PLANT, -0.7, 1.0, -9.9), tgt: P(PLANT, -0.9, 1.6, -13.5), fov: 56 }, state: { time: 'day' }, sun: [0, 0, -13.5, 9], opts: { focus: 3.6, focusRange: 16, bloom: 0.35, ink: 0, dof: 0.3 },
    chars: { kenji: { c: 'kenji', pos: P(PLANT, -1.9, 0, -13.6), face: [0.6, -13.1], e: { suspicious: 0.3, neutral: 0.4, dreamy: 0.3 }, a: ['hip', 'hold'], p: { R: 'mug' }, ln: -3, tl: 4, hl: 0.02 },
      rosa: { c: 'rosa', pos: P(PLANT, 0.6, 0, -13.1), face: [-1.9, -13.6], e: { suspicious: 0.7, neutral: 0.3 }, a: ['cross', 'cross'], ln: 2, tl: -5 } } })),
  // 1 the diner: Lin explains on a napkin, Kenji frowns with his coffee, Howard leans on the counter
  S(1, () => ({ cam: { pos: P(DINER, -2.6, 1.32, 0.4), tgt: P(DINER, 0.6, 1.15, -4.2), fov: 50 }, state: { time: 'indoor' }, sun: [DINER.x, 0, -3.5, 8], opts: { focus: 4.6, focusRange: 14, bloom: 0.35, ink: 0, dof: 0.3 },
    chars: { lin: { c: 'lin', pos: P(DINER, 0.5, 0, -3.1), face: [2.0, -4.0], e: { happy: 0.6, smug: 0.4 }, a: ['down', 'present'], ln: 3, tl: -4 },
      kenji: { c: 'kenji', pos: P(DINER, 2.1, 0, -4.0), face: [0.5, -3.1], e: { suspicious: 0.7, neutral: 0.3 }, a: ['hold', 'hip'], p: { L: 'mug' }, ln: -2, tl: 5 },
      howard: { c: 'howard', pos: P(DINER, -2.7, 0, -5.75), face: [0.5, -3.1], e: { happy: 0.5, smug: 0.5 }, a: ['hip', 'down'], ln: 4, tl: 3 } } })),
];
export const THUMB = SHOTS[0]; export const TOTAL = SHOTS.length;
