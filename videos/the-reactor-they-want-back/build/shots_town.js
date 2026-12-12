import { STREET } from './sets/world.js';
const P = (base, x, y, z) => [base.x + x, base.y + y, base.z + z];
export const words = () => [];
const S = (id, at) => ({ id, from: id, to: id, at });
const O = STREET;
export const SHOTS = [
  S(0, () => ({ cam: { pos: P(O, 1.0, 1.7, 14), tgt: P(O, 0, 3.5, -40), fov: 50 }, state: { time: 'day' }, sun: [O.x, 0, -6, 30], opts: { focus: 14, focusRange: 60, bloom: 0.35, dof: 0.3 }, chars: {} })),
];
export const THUMB = SHOTS[0]; export const TOTAL = SHOTS.length;
