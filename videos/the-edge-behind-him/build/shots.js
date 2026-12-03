// The 30 shots of "The Edge Behind Him", locked to the user's narration take (Crabey's voice 2, used as sent).
// The camera follows the narration; characters react on every phrase (expressions, mouths, looks to camera);
// the camera moves with the narrator's voice (speeds up on fast phrases, holds still on pauses); the world exists only in a band around the traveler.
import * as THREE from 'three';
import { K, E, S, clamp, lerp, bounce, nod, blink, FPS } from './lib/anim.js';
import { buildWorld, ROADZ } from './sets/world.js';

const WS = [0.00,0.20,0.50,0.76,1.16,1.58,1.92,2.10,2.30,2.48,2.74,3.12,3.48,3.72,3.88,4.34,4.40,4.72,4.86,5.00,5.32,5.74,6.02,6.22,6.44,6.82,7.04,7.34,7.60,7.92,8.76,8.96,9.86,10.12,10.38,10.76,11.56,11.58,11.86,12.30,12.62,12.80,13.32,13.52,13.70,13.94,14.42,14.52,14.78,15.00,15.12,15.92,16.06,16.30,17.18,17.26,17.46,18.06,18.42,18.64,19.60,19.72,20.34,20.44,20.78,21.02,21.66,21.80,22.42,22.56,23.32,23.52,23.76,24.12,24.56,24.74,24.88,25.16,25.58,25.86,26.20,26.46,26.98,27.36,27.76,28.36,28.76,28.96,29.36,29.56,29.84,30.14,30.34,30.86,30.96,31.20,31.40,31.52,31.64,31.82,32.06,32.30,32.56,32.88,33.18,33.40,33.72,33.90,34.44,34.62,34.76,35.42,35.54,35.72,35.98,36.70,36.82,37.20,37.40,37.58,38.26,38.54,38.82,39.58,39.78,39.98,40.82,40.90,41.14,41.32,41.76,42.04,42.24,42.46,42.60,43.38,43.62,43.84,44.22,44.54,44.86,45.22,45.52,45.80,46.46,46.58,46.82,47.00,47.18,47.38,47.64,47.90,48.22,48.50,48.98,49.26,49.54,49.76,49.92,50.06,50.36,50.68,50.92,51.72,52.24,52.54,52.70,52.94,53.18,53.72,54.16,54.46,54.82,55.38,55.60,55.84,56.18,56.36,56.76,57.18,57.40,57.54,58.24,58.36,58.48,58.64,58.84,59.40,59.56,59.96,60.20,60.42,60.68,60.92,61.20,61.40,62.00,62.06,62.16,62.44,62.66,62.84,63.06,63.26,63.42,64.02,64.14,64.46,64.72,64.88,65.02,65.16,65.82,65.96,66.44,66.70,67.10,67.38,68.18,68.36,68.62,68.82,69.52,69.62,70.06,70.38,70.50,71.22,71.36,71.62,72.12,72.50,72.82,73.02,73.18,73.40,73.56,73.68,74.30,74.40,74.58,74.86,75.32,75.54,75.72,76.02];
const WE_ = [0.20,0.50,0.76,1.16,1.58,1.92,2.10,2.30,2.48,2.74,3.12,3.48,3.72,3.88,4.08,4.40,4.72,4.86,5.00,5.32,5.74,6.02,6.22,6.44,6.82,7.04,7.34,7.60,7.92,8.38,8.96,9.40,10.12,10.38,10.76,11.16,11.58,11.86,12.30,12.62,12.80,13.08,13.52,13.70,13.94,14.24,14.52,14.78,15.00,15.12,15.54,16.06,16.30,16.78,17.26,17.46,18.06,18.42,18.64,19.08,19.72,20.06,20.44,20.78,21.02,21.34,21.80,22.16,22.56,23.00,23.52,23.76,24.12,24.56,24.74,24.88,25.16,25.46,25.86,26.20,26.46,26.98,27.36,27.76,28.36,28.76,28.96,29.36,29.56,29.84,30.14,30.34,30.60,30.96,31.20,31.40,31.52,31.64,31.82,32.06,32.30,32.56,32.88,33.18,33.40,33.72,33.90,34.16,34.62,34.76,35.16,35.54,35.72,35.98,36.42,36.82,37.20,37.40,37.58,37.98,38.54,38.82,39.20,39.78,39.98,40.52,40.90,41.14,41.32,41.76,42.04,42.24,42.46,42.60,43.00,43.62,43.84,44.22,44.54,44.86,45.22,45.52,45.80,46.16,46.58,46.82,47.00,47.18,47.38,47.64,47.90,48.22,48.50,48.98,49.26,49.54,49.76,49.92,50.06,50.28,50.68,50.92,51.44,51.94,52.54,52.70,52.94,53.18,53.72,54.16,54.46,54.82,55.02,55.60,55.84,56.18,56.36,56.76,57.18,57.40,57.54,57.92,58.36,58.48,58.64,58.84,59.16,59.56,59.96,60.20,60.42,60.68,60.92,61.20,61.40,61.76,62.06,62.16,62.44,62.66,62.84,63.06,63.26,63.42,63.74,64.14,64.46,64.72,64.88,65.02,65.16,65.48,65.96,66.44,66.70,67.10,67.38,67.84,68.36,68.62,68.82,69.20,69.62,70.06,70.38,70.50,70.92,71.36,71.62,72.12,72.50,72.82,73.02,73.18,73.40,73.56,73.68,74.02,74.40,74.58,74.86,75.32,75.54,75.72,76.02,76.52];
const TEXT = ["He", "walks", "for", "40", "days", "and", "the", "road", "is", "built", "one", "step", "ahead", "of", "him.", "It", "starts", "in", "a", "small", "village", "where", "the", "elder", "says", "the", "world", "has", "no", "end.", "Everyone", "nods.", "Nobody", "has", "ever", "left.", "He", "packs", "40", "loaves", "of", "bread,", "one", "for", "each", "day,", "and", "heads", "for", "the", "horizon.", "A", "neighbor", "laughs.", "Are", "you", "exploring", "or", "just", "lost?", "Day", "one,", "he", "crosses", "a", "field.", "Day", "two,", "a", "forest.", "Each", "one", "appears", "just", "as", "he", "reaches", "it,", "but", "it", "gets", "weirder.", "A", "bridge", "assembles", "itself", "the", "second", "he", "steps", "toward", "the", "river.", "He", "turns", "to", "look", "at", "the", "forest", "he", "crossed", "and", "half", "the", "trees", "are", "gone.", "On", "day", "12,", "he", "looks", "back", "again.", "The", "field", "is", "gone", "too.", "Then", "the", "hills.", "On", "day", "39,", "he", "eats", "his", "last", "loaf", "as", "the", "sun", "drops.", "One", "night", "left", "to", "find", "food", "or", "turn", "back.", "He", "sits", "on", "a", "rock", "and", "watches", "a", "mountain", "snap", "into", "place", "in", "front", "of", "him,", "piece", "by", "piece.", "Wait,", "why", "is", "the", "world", "disappearing", "behind", "him?", "You", "see,", "nothing", "can", "hold", "an", "endless", "world", "all", "at", "once.", "Think", "of", "a", "theater", "crew.", "They", "only", "build", "the", "scenery", "the", "actor", "can", "see,", "and", "they", "tear", "down", "the", "rest", "to", "make", "room.", "He", "runs", "back", "the", "way", "he", "came.", "Just", "dust", "and", "flat", "gray", "ground.", "The", "village", "is", "gone.", "It", "vanished", "on", "day", "three.", "He", "spent", "40", "days", "looking", "for", "the", "edge", "of", "the", "world.", "It", "was", "right", "behind", "him", "the", "whole", "time."];

// ---- voice drive: per-frame camera speed built from the narration's word timings (measured on the reference short:
// each spoken phrase is one camera pulse that speeds up into the phrase and eases out at its end; pauses hold still)
const PHR = (() => { const r = []; let a = 0; for (let i = 0; i < TEXT.length; i++) { const last = i === TEXT.length - 1; const gap = last ? 1 : WS[i + 1] - WE_[i];
  if (last || gap >= 0.12 || /[.,?!]$/.test(TEXT[i])) { const chars = TEXT.slice(a, i + 1).join('').length; r.push({ s: WS[a], e: WE_[i], rate: chars / Math.max(0.25, WE_[i] - WS[a]) }); a = i + 1; } } return r; })();
const VMEAN = PHR.reduce((x, p) => x + p.rate, 0) / PHR.length;
const VCUM = (() => { const n = 2400, v = new Float32Array(n), c = new Float32Array(n + 1);
  for (const p of PHR) { const f0 = p.s * 30, f1 = p.e * 30, sp = Math.pow(p.rate / VMEAN, 1.3);
    for (let f = Math.floor(f0); f <= Math.ceil(f1); f++) { const u = clamp((f - f0) / Math.max(1, f1 - f0)); if (f >= 0 && f < n) v[f] = Math.max(v[f], sp * Math.pow(Math.sin(Math.PI * u), 1.6)); } }
  for (let f = 0; f < n; f++) c[f + 1] = c[f] + v[f]; return c; })();
const VD = f => { const a = Math.max(0, Math.min(2399, Math.floor(f))), t = f - Math.floor(f); return VCUM[a] + (VCUM[a + 1] - VCUM[a]) * clamp(t); };
// 0..1 progress of a camera move between f0 and f1, measured in spoken voice instead of clock time
const VK = (f, f0, f1) => { const t = VD(f1) - VD(f0); return t < 1e-3 ? E.inOutSine(clamp((f - f0) / (f1 - f0))) : clamp((VD(f) - VD(f0)) / t); };
// per-phrase drift: each phrase inside the shot arcs the camera a little in a new direction (side, then up, then back)
const NODRIFT = typeof location !== 'undefined' && location.search.includes('nodrift');
const DIRS = [[1, 0.35], [-0.4, 1], [-1, -0.3], [0.5, -0.8]];
function VDRIFT(f, s0, s1) { let a = 0, b = 0, j = 0; for (const p of PHR) { const f0 = p.s * 30, f1 = p.e * 30; if (f1 < s0 || f0 > s1) continue; const k = (VD(f) - VD(f0)) / Math.max(1e-3, VD(f1) - VD(f0));
  const u = clamp(k); const [da, db] = DIRS[j++ % 4]; a += da * u; b += db * u; } return [a * 0.5, b * 0.5]; }
// the lead reacts to the voice: a small head beat at each phrase start
export function VBEAT(f) { let y = 0; for (const p of PHR) { const t = f - p.s * 30 + 2; if (t >= 0 && t < 16) y += 0.045 * Math.sin(Math.PI * t / 16) * Math.min(1.4, p.rate / VMEAN); } return y; }
export const F = i => Math.round(WS[i] * FPS);
export const TOTAL = 2305;                                       // 76.83 s
export const SETS = { world: buildWorld };
const PI = Math.PI;
function camera(f, land, next, hold, inn = {}, out = {}, extra = {}) {
  const u = clamp((f - (land - 12)) / 26), ein = 1 - E.switch(u);
  const v = clamp((f - (next - 12)) / 10), eout = E.inCubic(v);
  const add = (a, d1, d2) => a.map((x, i) => x + (d1 ? d1[i] * ein : 0) + (d2 ? d2[i] * eout : 0));
  let pos = add(hold.pos, inn.pos, out.pos), tgt = add(hold.tgt, inn.tgt, out.tgt);
  let fov = hold.fov + (inn.fov || 0) * ein + (out.fov || 0) * eout;
  // camera speed follows the narrator's voice: it advances only while he speaks, faster on fast phrases, and stops on pauses
  if (!extra.push && !extra.noPush && next - land > 24) extra = { ...extra, push: [land - 4, next, NODRIFT ? 0.12 : 0.2] };
  if (extra.push) { for (const [f0, f1, amt] of (Array.isArray(extra.push[0]) ? extra.push : [extra.push])) { const k = VK(f, f0, f1);
    const d = tgt.map((x, i) => x - pos[i]); const len = Math.hypot(...d) || 1; const step = Math.min(len * amt, extra.pushMax ?? (len < 15 ? len * amt : 2.5)) * k; pos = pos.map((x, i) => x + d[i] / len * step); } }
  if (extra.tilt) { const [f0, f1, d] = extra.tilt; const k = VK(f, f0, f1); tgt = tgt.map((x, i) => x + d[i] * k); }
  if (!extra.still && !NODRIFT) { const d = tgt.map((x, i) => x - pos[i]); const len = Math.hypot(...d) || 1; const fw = new THREE.Vector3(...d).normalize();
    const rt = new THREE.Vector3().crossVectors(fw, new THREE.Vector3(0, 1, 0)).normalize(); const [a, b] = VDRIFT(f, land - 9, next);
    const m = Math.min(len * 0.03, extra.driftMax ?? 1.5); pos = pos.map((x, i) => x + (rt.getComponent(i) * a + (i === 1 ? b * 0.5 : 0)) * m); }
  if (extra.move) { const [f0, f1, d, ez] = extra.move; const k = (E[ez || 'inOutSine'])(clamp((f - f0) / (f1 - f0))); pos = pos.map((x, i) => x + d[i] * k); tgt = tgt.map((x, i) => x + d[i] * k); }
  return { pos, tgt, fov, roll: 0 };
}
function aim(sub, pos, fov, sx = 0.5, sy = 0.38) { const Sv = new THREE.Vector3(...sub), P = new THREE.Vector3(...pos); const d = Sv.clone().sub(P); const dist = d.length(); const fwd = d.normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize(); const up = new THREE.Vector3().crossVectors(right, fwd); const th = Math.tan(fov * Math.PI / 360), tw = th * 1080 / 1920;
  return Sv.sub(right.multiplyScalar((2 * sx - 1) * tw * dist)).sub(up.multiplyScalar((1 - 2 * sy) * th * dist)).toArray(); }
const ch = (c, pos, face, o = {}) => ({ c, pos, face, ...o });
const steps = (f, period = 10, phase = 0) => (Math.floor((f + phase) / period) % 2 ? 'walk' : 'stand');
const stepBob = (f, period = 10, phase = 0, amt = 0.025) => -Math.abs(Math.sin(((f + phase) / period) * PI)) * amt;
const beat = (f, keys) => { let v = keys[0][1]; for (const [k, x] of keys) if (f >= k) v = x; return v; };
const hop = (f, f0, h = 0.12) => { const b = bounce(f, f0, { h: h * 0.5, headH: 1, rebounds: 0 }); return b.y; };
const words = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push({ word: TEXT[i], start: WS[i], end: WE_[i] }); return r; };
const RZ = ROADZ; const on = x => [x, 0, RZ(x)];            // a point on the road
const EAST = PI / 2, WEST = -PI / 2;
// the traveler, walking along the road from x0 at speed v (m/s) starting at frame f0
const walker = (f, f0, x0, v, dir = 1) => x0 + dir * Math.max(0, f - f0) / 30 * v;
const IVO = (f, x, o = {}) => ch('ivo', [x, o.y ?? stepBob(f, 11), RZ(x) + (o.dz || 0)], o.face ?? EAST, { l: o.l ?? steps(f, 11), ...o });
const FLASH = { tint: [1.06, 0.98, 0.86], sat: 0.8, contrast: 1.02, lift: [0.05, 0.04, 0.03], vig: 0.6 };
const NIGHT = { tint: [0.92, 0.96, 1.08], sat: 0.95, contrast: 1.05, vig: 0.55 };
const DUSK = { tint: [1.04, 0.95, 1.0], sat: 1.05, vig: 0.62 };
function L(i) { return LANDS[i]; }
const LANDS = [0, F(15), F(23), F(30), F(32), F(37), F(47), F(52), F(60), F(66), F(70), F(78), F(83), F(94), F(109), F(120), F(124), F(135), F(145), F(163), F(173), F(185), F(188), F(198), F(206), F(213), F(219), F(223), F(227), F(238)];

const LIST = [
  // 1 — "He walks for 40 days, and the road is [built] one step ahead of him." : the road assembles at his feet out of gray nothing
  { at: (f, w) => { const x = walker(f, 0, 90, 0.9); const pos = [x + 6.2, 1.25, RZ(x + 6) - 2.6];
    return { cam: camera(f, -40, L(1), { pos, tgt: aim([x + 0.3, 1.0, RZ(x)], pos, 52, 0.42, 0.42), fov: 52 }, {}, { pos: [-30, 30, -20], tgt: [-60, 0, 0] }, { noPush: true }),
      state: { time: 'day', band: [-1e4, x + 1.6] },
      chars: { ivo: IVO(f, x, { e: beat(f, [[0, { determined: 0.75, hopeful: 0.25 }], [F(9), { surprised: 0.5, hopeful: 0.5 }], [F(12), { happy: 0.5, determined: 0.5 }]]), a: ['down', 'down'], look: beat(f, [[0, [0.3, 0.2]], [F(9), [0.4, 0.6]], [F(12), [0, 0]]]), faceCam: f >= F(12) ? 0.6 : 0 }) },
      opts: { focus: 6, focusRange: 10 }, sun: [x, 0, 0, 30] }; } },
  // 2 — "It starts in a small [village]..." : the village at morning; past the gate the land is still gray
  { at: (f, w) => ({ cam: camera(f, L(1), L(2), { pos: [44, 14, 30], tgt: [4, 0, -2], fov: 50 }, { pos: [40, 30, 0], tgt: [40, 0, 0] }, { pos: [-30, -10, -20], tgt: [0, 0, 0] }),
      state: { time: 'morning', band: [-1e4, 46] },
      chars: { elder: ch('elder', [6, 0, 1], [30, 20], { e: 'neutral', a: ['down', 'hold'], small: true }), v1: ch('v1', [11, 0, 4], [6, 1], { small: true }), v4: ch('v4', [2, 0, 5], [6, 1], { small: true }) },
      opts: { focus: 40, focusRange: 60, dof: 0.4 }, sun: [6, 0, 0, 50], wide: true }) },
  // 3 — "where the [elder] says the world has no end." : the elder under the oak, arms wide
  { at: (f, w) => { const pos = [10.4, 1.5, 6.8]; return { cam: camera(f, L(2), L(3), { pos, tgt: aim([6.0, 1.35, 1.0], pos, 50, 0.45, 0.36), fov: 50 }, { pos: [8, 6, 10], tgt: [0, -1, 0] }, { pos: [1.5, 0, -1.2] }),
      state: { time: 'morning', band: [-1e4, 46] },
      chars: { elder: ch('elder', [6, 0, 1], [10, 6], { talk: [24, 29], e: beat(f, [[0, { stern: 0.5, hopeful: 0.5 }], [F(26), { delighted: 0.5, hopeful: 0.5 }], [F(28), { smug: 0.5, happy: 0.5 }]]), a: beat(f, [[0, ['down', 'hold']], [F(26), ['up', 'hold']]]), hl: hop(f, F(28), 0.1), faceCam: f >= F(28) ? 0.7 : 0 }) },
      opts: { focus: 6.5, focusRange: 8 }, sun: [6, 0, 1, 20] }; } },
  // 4 — "[Everyone] nods." : villagers in a row nod together
  { at: (f, w) => { const pos = [14.6, 1.45, 8.6]; const n = F(31); return { cam: camera(f, L(3), L(4), { pos, tgt: aim([10.6, 1.2, 3.4], pos, 52, 0.5, 0.38), fov: 52 }, { pos: [-3, 0.3, -2] }, { pos: [6, 0, 0], tgt: [6, 0, 0] }),
      state: { time: 'morning', band: [-1e4, 46] },
      chars: { v1: ch('v1', [9.0, 0, 3.0], [6, 1], { e: { happy: 0.5, hopeful: 0.5 }, hl: nod(f, n, { depth: 0.14 }).y * 2, tl: nod(f, n).pitch * 20 }), v2: ch('v2', [10.6, 0, 3.4], [6, 1], { e: { happy: 0.75, neutral: 0.25 }, hl: nod(f, n + 3, { depth: 0.14 }).y * 2 }),
        v4: ch('v4', [12.2, 0, 3.0], [6, 1], { e: { delighted: 0.5, happy: 0.5 }, hl: nod(f, n + 1, { depth: 0.14 }).y * 2 }), v3: ch('v3', [11.4, 0, 4.4], [6, 1], { e: { happy: 1 }, hl: nod(f, n + 5, { depth: 0.16 }).y * 2 }) },
      opts: { focus: 5.5, focusRange: 7 }, sun: [10, 0, 3, 20] }; } },
  // 5 — "[Nobody] has ever left." : the gate, the sign; the road beyond fades into untouched gray; a kid peeks
  { at: (f, w) => { const pos = [31.5, 1.3, RZ(31) + 2.6]; return { cam: camera(f, L(4), L(5), { pos, tgt: aim([37, 1.6, RZ(37)], pos, 52, 0.5, 0.42), fov: 52 }, { pos: [-14, 1, -4] }, { pos: [-30, 0, -14], tgt: [-40, 0, -20] }),
      state: { time: 'morning', band: [-1e4, 46] },
      chars: { v3: ch('v3', [34.6, 0, RZ(34.6) - 1.6], [50, 0], { e: beat(f, [[0, { hopeful: 0.5, surprised: 0.5 }], [F(34), { scared: 0.5, hopeful: 0.5 }]]), look: [0.4, 0], a: ['down', 'cheeks'] }) },
      opts: { focus: 5, focusRange: 8 }, sun: [36, 0, 0, 20] }; } },
  // 6 — "He [packs] 40 loaves of bread, one for each day," : the bakery table; loaf after loaf into the pack
  { at: (f, w) => { const pos = [-0.4, 1.5, -5.6]; const k = clamp((f - L(5)) / (L(6) - L(5) - 6)); return { cam: camera(f, L(5), L(6), { pos, tgt: aim([-2.4, 1.2, -8.4], pos, 50, 0.5, 0.38), fov: 50 }, { pos: [20, 5, 10], tgt: [20, 0, 0] }, { pos: [3, 0.4, 4] }),
      state: { time: 'morning', band: [-1e4, 46], loaves: Math.round(40 * (1 - k)) },
      chars: { ivo: ch('ivo', [-2.6, 0, -8.1], [0, 4], { e: beat(f, [[0, { determined: 0.5, happy: 0.5 }], [F(42), { hopeful: 0.75, happy: 0.25 }]]), a: (Math.floor(f / 9) % 2) ? ['hold', 'down'] : ['down', 'hold'], p: { R: 'staff', L: 'bread' }, talk: [[42, 45]], look: [-0.2, 0.4] }) },
      opts: { focus: 3.4, focusRange: 5 }, sun: [-2, 0, -8, 14] }; } },
  // 7 — "and [heads] for the horizon." : out through the gate toward the low sun; beyond, the land builds itself
  { at: (f, w) => { const x = walker(f, L(6) - 9, 33, 1.1); const pos = [x - 4.6, 1.6, RZ(x) - 3.4]; return { cam: camera(f, L(6), L(7), { pos, tgt: aim([x + 2, 1.3, RZ(x)], pos, 54, 0.5, 0.45), fov: 54 }, { pos: [-6, 1, 6] }, {}, { noPush: true }),
      state: { time: 'morning', band: [-1e4, x + 22] },
      chars: { ivo: IVO(f, x, { e: { determined: 0.5, hopeful: 0.5 }, a: ['down', 'down'] }) }, opts: { focus: 5, focusRange: 10 }, sun: [x, 0, 0, 30] }; } },
  // 8 — "A [neighbor] laughs. 'Are you exploring, or just lost?'" : she leans on her fence and laughs; he stops
  { at: (f, w) => { const pos = [25.4, 1.55, 1.2]; const x = Math.min(walker(f, L(7) - 9, 22.2, 0.8), 23.4); return { cam: camera(f, L(7), L(8), { pos, tgt: aim([22.0, 1.4, 5.0], pos, 50, 0.5, 0.36), fov: 50 }, { pos: [8, 0.4, -6] }, { pos: [20, 3, -6], tgt: [40, 0, -10] }, { push: [L(7) - 4, L(8), 0.12] }),
      state: { time: 'morning', band: [-1e4, 46] },
      chars: { neighbor: ch('neighbor', [21.0, 0, 7.0], [24, 3], { talk: [[52, 53], [54, 59]], e: beat(f, [[0, { laugh: 1 }], [F(54), { smug: 0.5, delighted: 0.5 }], [F(57), { suspicious: 0.5, smug: 0.5 }], [F(59), { laugh: 0.75, smug: 0.25 }]]), a: beat(f, [[0, ['hip', 'cheeks']], [F(54), ['hold', 'point']], [F(59), ['hold', 'cheeks']]]), look: [0.4, 0], hl: hop(f, F(53), 0.1) }),
        ivo: IVO(f, x, { dz: 0, face: f > F(55) ? [21, 7] : EAST, l: f > F(55) ? 'stand' : steps(f, 11), e: beat(f, [[0, { hopeful: 1 }], [F(56), { confused: 0.5, hopeful: 0.5 }], [F(59) + 6, { determined: 0.75, smug: 0.25 }]]), a: ['down', 'down'], look: [-0.4, 0] }) },
      opts: { focus: 5.2, focusRange: 6 }, sun: [22, 0, 6, 16] }; } },
  // 9 — "[Day one], he crosses a field." : golden wheat, the road, a scarecrow; the land keeps building ahead
  { at: (f, w) => { const x = walker(f, L(8) - 9, 74, 1.1); const pos = [x + 3.2, 2.2, RZ(x) + 7.5]; return { cam: camera(f, L(8), L(9), { pos, tgt: aim([x, 1.2, RZ(x)], pos, 54, 0.42, 0.42), fov: 54 }, { pos: [-40, 20, 20], tgt: [-40, 0, 0] }, {}, { move: [L(8), L(9), [2.2, 0, 0], 'linear'] }),
      state: { time: 'morning', band: [-1e4, x + 26] },
      chars: { ivo: IVO(f, x, { e: { happy: 0.75, hopeful: 0.25 }, a: ['down', 'down'], look: [0.3, 0] }) }, opts: { focus: 8, focusRange: 12 }, sun: [x, 0, 0, 30] }; } },
  // 10 — "[Day two], a forest." : under tall round trees
  { at: (f, w) => { const x = walker(f, L(9) - 9, 168, 1.0); const pos = [x - 3.6, 1.4, RZ(x) - 3.0]; return { cam: camera(f, L(9), L(10), { pos, tgt: aim([x, 1.35, RZ(x)], pos, 54, 0.5, 0.4), fov: 54 }, { pos: [-30, 6, 8], tgt: [-20, 2, 0] }, {}, { move: [L(9), L(10), [1.8, 0, 0], 'linear'] }),
      state: { time: 'day', band: [-1e4, x + 26] },
      chars: { ivo: IVO(f, x, { e: { delighted: 0.5, hopeful: 0.5 }, a: ['down', 'down'], look: [0.2, -0.3] }) }, opts: { focus: 4.6, focusRange: 8 }, sun: [x, 0, 0, 30] }; } },
  // 11 — "[Each one] appears just as he reaches it," : trees spring up out of the gray just ahead of him
  { at: (f, w) => { const x = walker(f, L(10) - 9, 214, 1.0); const pos = [x + 1.6, 2.0, RZ(x) - 6.0]; return { cam: camera(f, L(10), L(11), { pos, tgt: aim([x, 1.4, RZ(x)], pos, 56, 0.3, 0.45), fov: 56 }, { pos: [-6, 2, 4] }, {}, { move: [L(10), L(11), [1.4, 0, 0], 'linear'] }),
      state: { time: 'day', band: [-1e4, x + 6] },
      chars: { ivo: IVO(f, x, { e: beat(f, [[0, { surprised: 0.5, happy: 0.5 }], [F(75), { delighted: 1 }]]), a: ['down', 'down'], look: [0.5, -0.2] }) }, opts: { focus: 9, focusRange: 10 }, sun: [x, 0, 0, 30] }; } },
  // 12 — "[But] it gets weirder." : push on his face; a suspicious look into the camera
  { at: (f, w) => { const x = 233; const pos = [x + 2.0, 1.55, RZ(x) - 1.2]; return { cam: camera(f, L(11), L(12), { pos, tgt: aim([x, 1.42, RZ(x)], pos, 46, 0.5, 0.36), fov: 46 }, { pos: [3, 0.6, 3] }, {}, { push: [L(11), L(12), 0.22, 'inOutCubic'] }),
      state: { time: 'afternoon', band: [-1e4, x + 9] },
      chars: { ivo: IVO(f, x, { y: 0, l: 'stand', p: {}, face: [x + 2, RZ(x) - 1.2], e: beat(f, [[0, { suspicious: 0.75, determined: 0.25 }], [F(81), { suspicious: 0.5, smug: 0.5 }]]), faceCam: f >= F(80) ? 0.9 : 0.3, a: ['down', 'down'], tl: beat(f, [[0, 0], [F(81), 6]]) }) }, opts: { focus: 2.4, focusRange: 5 }, sun: [x, 0, 0, 20] }; } },
  // 13 — "A [bridge] assembles itself the second he steps toward the river." : planks fly in and lock, one by one, under his foot
  { at: (f, w) => { const x = Math.min(walker(f, F(88) - 4, 239.2, 1.2), 244.2); const k = clamp((f - F(84)) / (F(92) - F(84))); const pos = [238.4, 1.7, RZ(238) + 4.2];
    return { cam: camera(f, L(12), L(13), { pos, tgt: aim([x, 1.42, RZ(x)], pos, 54, 0.32, 0.38), fov: 54 }, { pos: [-10, 3, -4] }, { pos: [4, 0, -3] }),
      state: { time: 'afternoon', band: [-1e4, 272], bridge: k },
      chars: { ivo: IVO(f, x, { l: f > F(88) - 4 ? steps(f, 11) : 'stand', y: 0, e: beat(f, [[0, { surprised: 0.5, scared: 0.5 }], [F(85), { surprised: 1 }], [F(89), { grit: 0.5, determined: 0.5 }]]), a: beat(f, [[0, ['down', 'down']], [F(85), ['shrug', 'shrug']]]), look: [0.4, 0.3], vis: f >= F(85) && f < F(86) + 6 ? 'O' : null }) },
      opts: { focus: 8, focusRange: 10 }, sun: [248, 0, 0, 20] }; } },
  // 14 — "He [turns] to look at the forest he crossed, and half the trees are gone." : trees crumble into dust behind him
  { at: (f, w) => { const x = 252.5; const v = lerp(200, 228, E.inOutSine(clamp((f - L(13)) / 80))); const pos = [x + 3.4, 2.0, RZ(x) + 6.4];
    return { cam: camera(f, L(13), L(14), { pos, tgt: aim([x, 1.42, RZ(x)], pos, 50, 0.64, 0.4), fov: 50 }, { pos: [2, 1, 2] }, { pos: [20, 8, 20], tgt: [40, 0, 0] }),
      state: { time: 'afternoon', band: [v, 285], dust: [v - 6, v + 6, RZ(v), 60] },
      chars: { ivo: IVO(f, x, { y: 0, l: 'stand', face: beat(f, [[0, EAST], [F(94) + 4, WEST]]), e: beat(f, [[0, { neutral: 1 }], [F(99), { surprised: 0.5, confused: 0.5 }], [F(103), { scared: 0.75, surprised: 0.25 }]]), look: beat(f, [[0, [0.3, 0]], [F(94) + 4, [-0.4, 0]]]), a: beat(f, [[0, ['down', 'down']], [F(105), ['cheeks', 'cheeks']]]), hl: hop(f, F(103), 0.1) }) },
      opts: { focus: 4.5, focusRange: 40, dof: 0.4 }, sun: [x - 20, 0, 0, 40] }; } },
  // 15 — "On [day 12], he looks back again. The field is gone too." : from a hilltop: flat gray where the field and forest were
  { at: (f, w) => { const x = 268; const gx = w.ground(x, RZ(x)); const pos = [x + 3.2, gx + 1.9, RZ(x) + 2.6];
    return { cam: camera(f, L(14), L(15), { pos, tgt: aim([x, gx + 1.42, RZ(x)], pos, 54, 0.62, 0.42), fov: 54 }, { pos: [-60, 20, 0], tgt: [-40, 0, 0] }, {}),
      state: { time: 'day', band: [238, 330], dust: [228, 246, 0, 50] },
      chars: { ivo: ch('ivo', [x, 0, RZ(x)], WEST, { e: beat(f, [[0, { confused: 0.5, surprised: 0.5 }], [F(118), { sad: 0.5, scared: 0.5 }]]), a: ['down', 'hold'], look: [-0.3, 0.2] }) },
      opts: { focus: 6, focusRange: 50, dof: 0.3 }, sun: [x - 20, 0, 0, 60] }; } },
  // 16 — "[Then the hills]." : the hills behind him sag flat and blow away as dust
  { at: (f, w) => { const x = 392; const v = lerp(292, 350, E.inOutSine(clamp((f - L(15)) / (L(16) - L(15))))); const pos = [x - 4.2, w.ground(x - 4.2, RZ(x) - 4.6) + 1.6, RZ(x) - 4.6];
    return { cam: camera(f, L(15), L(16), { pos, tgt: aim([x, w.ground(x, RZ(x)) + 1.42, RZ(x)], pos, 50, 0.62, 0.4), fov: 50 }, { pos: [-30, 6, -10] }, {}),
      state: { time: 'day', band: [v, 420], dust: [v - 8, v + 8, 0, 90] },
      chars: { ivo: ch('ivo', [x, 0, RZ(x)], WEST, { e: { scared: 0.75, surprised: 0.25 }, grit: true, a: ['down', 'down'], look: [0.3, 0] }) },
      opts: { focus: 5, focusRange: 40, dof: 0.3 }, sun: [x - 20, 0, 0, 60] }; } },
  // 17 — "On [day 39], he eats his last loaf as the sun drops." : sunset on the rocky plain; the last loaf
  { at: (f, w) => { const x = 428; const pos = [x - 2.4, 1.5, RZ(x) - 2.6];
    return { cam: camera(f, L(16), L(17), { pos, tgt: aim([x, 1.42, RZ(x)], pos, 48, 0.5, 0.36), fov: 48 }, { pos: [-12, 8, -6] }, { pos: [0, 0.2, 1] }, { push: [L(16) - 4, L(17), 0.12] }),
      state: { time: 'sunset', band: [395, 1e4], mountain: 0 },
      chars: { ivo: ch('ivo', [x, 0, RZ(x)], [x - 2.4, RZ(x) - 2.6], { p: { R: 'staff', L: 'bread' }, a: beat(f, [[0, ['hold', 'down']], [F(127), ['chin', 'down']]]), talk: [[127, 130]], e: beat(f, [[0, { tired: 0.75, hopeful: 0.25 }], [F(127), { happy: 0.5, tired: 0.5 }], [F(131), { sad: 0.75, tired: 0.25 }]]), look: [0.3, 0.2] }) },
      opts: { focus: 2.6, focusRange: 6 }, sun: [x, 0, 0, 20] }; } },
  // 18 — "[One night] left to find food or turn back." : dusk; he looks back the way he came, then ahead
  { at: (f, w) => { const x = 429; const pos = [x + 2.8, 1.5, RZ(x) + 2.4];
    return { cam: camera(f, L(17), L(18), { pos, tgt: aim([x, 1.42, RZ(x)], pos, 48, 0.5, 0.36), fov: 48 }, { pos: [-4, 0, -4] }, {}),
      state: { time: 'sunset', band: [400, 1e4], mountain: 0 },
      chars: { ivo: ch('ivo', [x, 0, RZ(x)], beat(f, [[0, [x + 2.8, RZ(x) + 2.4]], [F(140), WEST], [F(142), EAST]]), { e: beat(f, [[0, { sad: 0.5, scared: 0.5 }], [F(140), { confused: 0.5, sad: 0.5 }], [F(142), { determined: 0.75, sad: 0.25 }]]), a: beat(f, [[0, ['down', 'hold']], [F(140), ['shrug', 'shrug']], [F(142), ['down', 'down']]]), look: beat(f, [[0, [0, 0.5]], [F(140), [-0.5, 0]], [F(142), [0.4, 0]]]) }) },
      opts: { focus: 3.4, focusRange: 6 }, sun: [x, 0, 0, 20] }; } },
  // 19 — "He [sits] on a rock and watches a mountain snap into place in front of him, piece by piece." : the mountain assembles
  { at: (f, w) => { const rx = 431, rz = RZ(431) + 2.4; const k = clamp((f - F(152) + 4) / (L(19) - F(152) - 6)); const pos = [rx - 5.8, 0.9, rz + 2.3];
    return { cam: camera(f, L(18), L(19), { pos, tgt: aim([548, 40, 0], pos, 62, 0.66, 0.36), fov: 62 }, { pos: [-6, -0.5, 4], tgt: [0, -12, 0] }, {}, { push: [L(18) - 4, L(19), 0.2], pushMax: 0.7, driftMax: 0.2 }),
      state: { time: 'sunset', band: [405, 1e4], mountain: k },
      chars: { ivo: ch('ivo', [rx - 0.2, 0.62, rz + 0.4], EAST, { l: 'sit', p: {}, e: beat(f, [[0, { tired: 0.5, neutral: 0.5 }], [F(152), { surprised: 1 }], [F(160), { delighted: 0.5, surprised: 0.5 }]]), vis: f >= F(153) && f < F(155) ? 'O' : null, a: ['down', 'down'], look: [0.4, -0.5] }) },
      opts: { focus: 10, focusRange: 60, dof: 0.3 }, sun: [rx + 40, 0, 0, 80], wide: true }; } },
  // 20 — "[Wait], why is the world disappearing behind him?" : push on him; he looks over his shoulder at the gray, then at us
  { at: (f, w) => { const rx = 431, rz = RZ(431) + 2.4; const pos = [rx + 2.2, 1.45, rz + 1.6];
    return { cam: camera(f, L(19), L(20), { pos, tgt: aim([rx - 0.2, 1.3 + 0.62 - 0.4, rz + 0.4], pos, 46, 0.5, 0.42), fov: 46 }, { pos: [-4, 0, 4] }, {}, { push: [L(19) + 4, L(20) - 4, 0.1, 'inOutCubic'] }),
      state: { time: 'sunset', band: [420, 1e4] },
      chars: { ivo: ch('ivo', [rx - 0.2, 0.62, rz + 0.4], beat(f, [[0, WEST], [F(169) + 4, [rx + 2.2, rz + 1.6]]]), { l: 'sit', p: {}, e: beat(f, [[0, { surprised: 0.5, confused: 0.5 }], [F(168), { scared: 0.5, confused: 0.5 }], [F(170), { confused: 1 }]]), look: beat(f, [[0, [-0.5, 0]], [F(169) + 4, [0, 0]]]), faceCam: f >= F(169) + 4 ? 0.9 : 0, a: ['down', 'down'], hl: hop(f, L(19) + 1, 0.14) }) },
      opts: { focus: 2.6, focusRange: 6 }, sun: [rx, 0, 0, 20] }; } },
  // 21 — "You see, [nothing] can hold an endless world all at once." : from high above: a small island of world in a sea of gray
  { at: (f, w) => ({ cam: camera(f, L(20), L(21), { pos: [445, 560, 110], tgt: [445, 0, 0], fov: 56 }, { pos: [30, -140, -110], tgt: [0, 20, 0] }, {}),
      state: { time: 'afternoon', band: [355, 520], fog: [3000, 9000] }, opts: { focus: 200, focusRange: 300, dof: 0 }, sun: [470, 0, 0, 140], wide: true,
      chars: { ivo: ch('ivo', [430.8, 0.62, RZ(431) + 2.8], EAST, { l: 'sit', small: true, e: 'neutral' }) } }) },
  // 22 — "Think of a [theater] crew." : a stage: an actor, painted scenery, stagehands in black
  { at: (f, w) => { const T = w.T0; const pos = [T.x + 0.8, 3.0, T.z + 8.5]; return { cam: camera(f, L(21), L(22), { pos, tgt: aim([T.x, 2.3, T.z - 3.5], pos, 50, 0.5, 0.45), fov: 50 }, { pos: [0, 4, 8] }, {}),
      state: { time: 'night', stage: true, flats: { tree: [T.x - 1.7, 1.1, T.z - 5.6], hill: [T.x + 1.7, 1.1, T.z - 6.2], mount: null } },
      chars: { actor: ch('actor', [T.x, 1.1, T.z - 3.5], 0, { e: beat(f, [[0, { delighted: 0.5, smug: 0.5 }], [F(186), { happy: 1 }]]), a: ['up', 'down'] }), c1: ch('crew1', [T.x - 2.6, 1.1, T.z - 4.2], [T.x, T.z], { e: { neutral: 1 }, a: ['hold', 'down'], look: [0.4, 0] }), c2: ch('crew2', [T.x + 2.6, 1.1, T.z - 4.6], [T.x, T.z], { e: { happy: 0.5, neutral: 0.5 }, a: ['down', 'wave'], look: [-0.4, 0] }) },
      opts: { focus: 12, focusRange: 10, exposure: 1.05 }, sun: [T.x, 0, T.z, 20] }; } },
  // 23 — "They [only] build the scenery the actor can see," : a stagehand slides a mountain flat in where the actor looks
  { at: (f, w) => { const T = w.T0; const k = E.outCubic(clamp((f - L(22)) / 40)); const fx = T.x + 1.7 + (1 - k) * 5; const pos = [T.x - 1.0, 2.6, T.z + 5.5]; return { cam: camera(f, L(22), L(23), { pos, tgt: aim([T.x + 0.6, 2.2, T.z - 4.5], pos, 50, 0.5, 0.42), fov: 50 }, { pos: [3, 1, 3] }, {}, { push: [L(22) - 4, L(23), 0.1] }),
      state: { time: 'night', stage: true, flats: { mount: [fx, 1.1, T.z - 5.8], tree: [T.x - 1.7, 1.1, T.z - 5.6], hill: null } },
      chars: { actor: ch('actor', [T.x - 0.4, 1.1, T.z - 3.5], PI / 2, { e: beat(f, [[0, { hopeful: 1 }], [L(22) + 30, { delighted: 1 }]]), a: ['down', 'point'], look: [0.5, -0.2] }), c1: ch('crew1', [fx + 1.0, 1.1, T.z - 5.0], [fx, T.z - 6], { e: beat(f, [[0, { grit: 1 }], [L(22) + 34, { smug: 0.5, happy: 0.5 }]]), a: ['hold', 'hold'], l: k < 1 ? steps(f, 7) : 'stand' }) },
      opts: { focus: 8, focusRange: 8, exposure: 1.05 }, sun: [T.x, 0, T.z, 20] }; } },
  // 24 — "and they [tear down] the rest to make room." : behind the actor, the tree flat is carried off into the wings
  { at: (f, w) => { const T = w.T0; const k = E.inOutSine(clamp((f - L(23) - 4) / 46)); const fx = T.x - 1.7 - k * 4.5; const pos = [T.x + 1.0, 2.6, T.z + 5.5]; return { cam: camera(f, L(23), L(24), { pos, tgt: aim([T.x - 1.0, 2.2, T.z - 4.5], pos, 50, 0.5, 0.42), fov: 50 }, { pos: [-3, 0, 0] }, { pos: [3, 3, 8] }),
      state: { time: 'night', stage: true, flats: { mount: [T.x + 1.7, 1.1, T.z - 5.8], tree: [fx, 1.1, T.z - 5.6, 0, k * 0.12], hill: null } },
      chars: { actor: ch('actor', [T.x - 0.4, 1.1, T.z - 3.5], PI / 2, { e: { delighted: 1 }, a: ['down', 'point'], look: [0.5, -0.2] }), c2: ch('crew2', [fx - 1.0, 1.1, T.z - 5.0], [T.x - 12, T.z - 5], { e: beat(f, [[0, { grit: 1 }], [L(23) + 50, { smug: 0.5, happy: 0.5 }]]), a: ['hold', 'hold'], l: k < 1 ? steps(f, 7) : 'stand', wink: f > L(23) + 52, faceCam: f > L(23) + 50 ? 0.8 : 0 }) },
      opts: { focus: 8, focusRange: 8, exposure: 1.05 }, sun: [T.x, 0, T.z, 20] }; } },
  // 25 — "He [runs] back the way he came." : night; running west into gray nothing
  { at: (f, w) => { const x = walker(f, L(24) - 9, 300, 3.2, -1); const pos = [x - 6, 1.5, RZ(x) + 3.4]; return { cam: camera(f, L(24), L(25), { pos, tgt: aim([x, 1.3, RZ(x)], pos, 52, 0.45, 0.42), fov: 52 }, { pos: [8, 30, 6] }, {}, { move: [L(24) - 9, L(25), [-3.2 * (L(25) - L(24) + 9) / 30, 0, 0], 'linear'], push: [L(24) - 4, L(25), 0.08] }),
      state: { time: 'night', band: [-1e4, 1e4, 0, 1], dust: [x - 15, x + 10, RZ(x), 50] },
      chars: { ivo: ch('ivo', [x, stepBob(f, 6, 0, 0.05), RZ(x)], WEST, { l: steps(f, 6), ln: -8, e: { scared: 0.75, determined: 0.25 }, grit: true, a: ['shrug', 'shrug'] }) },
      opts: { focus: 6, focusRange: 10 }, sun: [x, 0, 0, 30] }; } },
  // 26 — "Just [dust] and flat gray ground." : a wide of nothing; dust drifting across; a tiny figure
  { at: (f, w) => { const x = 150; return { cam: camera(f, L(25), L(26), { pos: [x + 7, 3.2, RZ(x) + 8], tgt: aim([x, 1.0, RZ(x)], [x + 7, 3.2, RZ(x) + 8], 52, 0.5, 0.5), fov: 52 }, { pos: [6, -3, -6] }, {}),
      state: { time: 'night', band: [-1e4, 1e4, 0, 1], dust: [x - 30, x + 10, RZ(x), 90] },
      chars: { ivo: ch('ivo', [x, 0, RZ(x)], [x + 14, RZ(x) + 16], { e: { sad: 0.5, scared: 0.5 }, a: ['droop', 'droop'], look: [-0.4, 0.2] }) },
      opts: { focus: 18, focusRange: 30 }, sun: [x, 0, 0, 40] }; } },
  // 27 — "The [village] is gone." : where the square was, nothing; he drops to his knees
  { at: (f, w) => { const x = 8; const pos = [x + 3.2, 1.2, 2.6]; return { cam: camera(f, L(26), L(27), { pos, tgt: aim([x, 0.9, 0], pos, 50, 0.5, 0.4), fov: 50 }, { pos: [20, 10, 10] }, {}),
      state: { time: 'night', band: [-1e4, 1e4, 0, 1], dust: [x - 20, x + 20, 0, 60] },
      chars: { ivo: ch('ivo', [x, -0.25, 0], [x + 3.2, 2.6], { l: 'sit', e: beat(f, [[0, { sad: 0.5, surprised: 0.5 }], [F(221), { sad: 1 }]]), a: ['droop', 'droop'], look: [0, 0.4], hl: -0.04 }) },
      opts: { focus: 3.6, focusRange: 6 }, sun: [x, 0, 0, 20] }; } },
  // 28 — "It [vanished] on day three." : flashback: the village falls apart into dust, the villagers with it
  { at: (f, w) => { const v = lerp(-34, 40, E.inOutSine(clamp((f - L(27)) / (L(28) - L(27) - 4)))); const pos = [46, 7, 24];
    const gone = x => x < v - 1; const vill = (k, c, x, z) => gone(x) ? null : ch(c, [x, 0, z], [46, 24], { e: { scared: 0.75, surprised: 0.25 }, vis: 'O', small: true });
    return { cam: camera(f, L(27), L(28), { pos, tgt: [4, 1, -2], fov: 48 }, { pos: [-30, 5, -20] }, {}),
      state: { time: 'morning', band: [v, 1e4], dust: [v - 8, v + 8, 0, 90] }, opts: { focus: 40, focusRange: 50, dof: 0.3, grade: FLASH }, sun: [6, 0, 0, 50], wide: true,
      chars: Object.fromEntries([['e', 'elder', 6, 1], ['n', 'neighbor', 21, 7], ['a', 'v1', 12, -4], ['b', 'v2', -4, 3], ['c', 'v3', 16, 2]].map(([k, c, x, z]) => [k, vill(k, c, x, z)]).filter(([, v2]) => v2)) }; } },
  // 29 — "[He] spent 40 days looking for the edge of the world." : he stands alone on the gray, looking ahead, toward where the world still builds
  { at: (f, w) => { const x = 8; const pos = [x + 3.4, 1.5, -2.2]; return { cam: camera(f, L(28), L(29), { pos, tgt: aim([x, 1.42, 0], pos, 48, 0.5, 0.36), fov: 48 }, { pos: [-10, 4, -6] }, {}),
      state: { time: 'night', band: [-1e4, 1e4, 0, 1], dust: [x - 20, x + 20, 0, 40] },
      chars: { ivo: ch('ivo', [x, 0, 0], EAST, { e: beat(f, [[0, { sad: 0.5, tired: 0.5 }], [F(233), { confused: 0.5, sad: 0.5 }], [F(237), { surprised: 0.5, confused: 0.5 }]]), a: ['down', 'down'], look: [0.4, 0] }) },
      opts: { focus: 3.6, focusRange: 6 }, sun: [x, 0, 0, 20] }; } },
  // 30 — "[It was right behind him] the whole time." : the camera rises: the ground ends right at his heels — the edge of the world
  { at: (f, w) => { const x = 8; const up = E.inOutSine(clamp((f - L(29)) / 54)); const pos = [x + 2.6 - up * 0.8, 1.45 + up * 1.2, -2.4 - up * 5.6];
    return { cam: camera(f, L(29), TOTAL + 40, { pos, tgt: [x - 1.2 * up, 1.25 - up * 0.75, 0], fov: 50 }, { pos: [8, -0.2, 2] }, {}, { noPush: true }),
      state: { time: 'night', band: [x - 0.7, 1e4, 1, 1] },
      chars: { ivo: ch('ivo', [x, 0, 0], EAST, { e: beat(f, [[0, { surprised: 0.5, confused: 0.5 }], [F(241), { scared: 0.75, surprised: 0.25 }]]), look: beat(f, [[0, [0.4, 0]], [F(241), [-0.5, 0.4]]]), a: ['down', 'down'], faceCam: f > F(244) ? 0.5 : 0 }) },
      opts: { focus: 6, focusRange: 20 }, sun: [x, 0, 0, 20] }; } },
];
function ground3(x) { return 0; }
const withBeat = at => (f, w) => { const r = at(f, w); const k = r.chars && Object.keys(r.chars)[0]; if (k && !NODRIFT && !r.chars[k].noBeat && r.chars[k].l !== 'sit') r.chars[k] = { ...r.chars[k], hl: (r.chars[k].hl || 0) + VBEAT(f) }; return r; };
export const SHOTS = LIST.map((s, i) => ({ id: String(i + 1).padStart(2, '0'), ...s, at: withBeat(s.at), land: LANDS[i], from: i === 0 ? 0 : LANDS[i] - 9, to: i === LIST.length - 1 ? TOTAL - 1 : LANDS[i + 1] - 2 }));
export const THUMB = null;
export { WS, WE_, TEXT, words };
