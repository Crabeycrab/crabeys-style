// The shots of "The Floor That Sings", locked to the user's narration take (Crabey's voice 2, used as sent).
// The camera moves with the narrator's voice (speeds up on fast phrases, holds still on pauses); characters react on
// every phrase; every fact gets a prop (the reference study in ../reference_study.md).
import * as THREE from 'three';
import { K, E, S, clamp, lerp, bounce, nod, blink, FPS } from './lib/anim.js';
import { HF, HX, HZ, WALLZ, CUT, GUARD, KURA, POND, ground } from './sets/world.js';

const WS = [0.0, 0.22, 0.48, 0.72, 0.96, 1.18, 1.76, 2.08, 2.46, 2.8, 3.0, 3.34, 3.56, 3.66, 3.92, 4.28, 4.58, 4.88, 5.08, 5.78, 6.0, 6.2, 6.58, 6.78, 7.02, 7.26, 7.68, 7.94, 8.48, 8.68, 9.02, 9.78, 9.98, 10.36, 11.06, 11.22, 11.34, 11.56, 11.72, 12.42, 12.6, 13.26, 13.42, 14.24, 14.5, 14.82, 15.48, 15.68, 16.46, 16.72, 16.92, 17.2, 17.44, 18.18, 18.5, 18.74, 19.36, 19.6, 19.74, 19.88, 20.18, 20.66, 20.94, 21.22, 21.94, 22.2, 22.44, 23.26, 23.46, 23.64, 23.88, 24.2, 24.46, 24.7, 24.96, 25.28, 25.7, 25.98, 26.26, 26.62, 27.36, 27.5, 27.58, 27.72, 28.46, 28.58, 29.42, 29.58, 29.8, 30.46, 31.02, 31.7, 32.36, 32.76, 33.22, 33.54, 33.72, 33.96, 34.6, 34.72, 34.82, 35.04, 35.9, 36.16, 36.36, 37.2, 37.32, 37.46, 37.74, 38.78, 39.06, 39.38, 39.56, 40.22, 40.4, 40.52, 40.88, 41.88, 42.06, 42.8, 43.0, 43.22, 43.56, 43.9, 44.18, 44.4, 45.16, 45.5, 46.28, 46.5, 47.24, 47.38, 47.74, 48.02, 48.34, 48.68, 48.96, 49.26, 49.58, 49.98, 50.44, 50.9, 51.2, 51.46, 51.64, 52.88, 53.5, 53.74, 54.58, 54.98, 55.48, 55.68, 56.5, 56.74, 57.16, 57.48, 57.74, 57.86, 58.02, 58.28, 58.56, 59.26, 59.76, 59.96, 60.12, 60.24, 60.62, 60.78, 60.92, 61.54, 61.76, 61.92, 62.14, 62.34, 63.18, 63.28, 63.78, 63.92, 64.38, 64.8, 64.92, 65.12, 65.38, 65.7, 65.9, 66.08, 66.4, 66.7, 67.4, 67.54, 67.76, 68.04, 68.32, 68.5, 68.82, 69.08, 69.46, 69.72, 69.9, 70.1, 70.54, 70.76, 70.96, 71.24, 71.54, 71.76, 71.96, 72.68, 72.82, 72.94, 73.18, 73.36, 73.64, 74.18, 74.86, 75.1, 75.48, 75.84, 76.16, 76.5, 76.74, 77.0, 77.3, 77.66, 77.88, 78.26, 79.54, 79.84, 80.4, 81.02, 81.28, 81.72, 82.02, 82.24, 82.46, 83.06, 83.14, 83.3, 83.58, 84.06, 84.98, 85.1, 85.36, 85.76, 85.92, 86.14, 86.42, 86.7, 87.44, 87.62, 87.84, 88.02, 88.34, 88.64, 89.02];
const WE_ = [0.22, 0.48, 0.72, 0.96, 1.18, 1.76, 2.08, 2.46, 2.8, 3.0, 3.26, 3.56, 3.66, 3.92, 4.28, 4.58, 4.88, 5.08, 5.44, 6.0, 6.2, 6.58, 6.78, 7.02, 7.26, 7.68, 7.94, 8.22, 8.68, 9.02, 9.36, 9.98, 10.36, 10.72, 11.22, 11.34, 11.56, 11.72, 12.02, 12.6, 12.92, 13.42, 14.1, 14.5, 14.82, 15.14, 15.68, 16.04, 16.72, 16.92, 17.2, 17.44, 17.84, 18.5, 18.74, 19.22, 19.6, 19.74, 19.88, 20.18, 20.66, 20.94, 21.22, 21.56, 22.2, 22.44, 22.94, 23.46, 23.64, 23.88, 24.2, 24.46, 24.7, 24.96, 25.28, 25.7, 25.98, 26.26, 26.62, 27.14, 27.5, 27.58, 27.72, 28.04, 28.58, 29.16, 29.58, 29.8, 30.02, 30.74, 31.36, 32.08, 32.76, 33.22, 33.54, 33.72, 33.96, 34.28, 34.72, 34.82, 35.04, 35.54, 36.16, 36.36, 36.92, 37.32, 37.46, 37.74, 38.4, 39.06, 39.38, 39.56, 40.06, 40.4, 40.52, 40.88, 41.34, 42.06, 42.36, 43.0, 43.22, 43.56, 43.9, 44.18, 44.4, 44.66, 45.5, 45.86, 46.5, 46.92, 47.38, 47.74, 48.02, 48.34, 48.68, 48.96, 49.26, 49.58, 49.98, 50.44, 50.9, 51.2, 51.46, 51.64, 52.0, 53.14, 53.74, 54.08, 54.86, 55.3, 55.68, 56.08, 56.74, 56.98, 57.48, 57.74, 57.86, 58.02, 58.28, 58.56, 59.0, 59.44, 59.96, 60.12, 60.24, 60.62, 60.78, 60.92, 61.24, 61.76, 61.92, 62.14, 62.34, 62.76, 63.28, 63.54, 63.92, 64.38, 64.68, 64.92, 65.12, 65.38, 65.7, 65.9, 66.08, 66.4, 66.7, 67.12, 67.54, 67.76, 68.04, 68.32, 68.5, 68.82, 69.08, 69.46, 69.72, 69.9, 70.1, 70.54, 70.76, 70.96, 71.24, 71.54, 71.76, 71.96, 72.32, 72.82, 72.94, 73.18, 73.36, 73.64, 74.18, 74.84, 75.1, 75.48, 75.84, 76.16, 76.5, 76.74, 77.0, 77.3, 77.66, 77.88, 78.26, 79.28, 79.84, 80.4, 80.8, 81.28, 81.72, 82.02, 82.24, 82.46, 82.82, 83.14, 83.3, 83.58, 84.06, 84.54, 85.1, 85.36, 85.76, 85.92, 86.14, 86.42, 86.7, 87.04, 87.62, 87.84, 88.02, 88.34, 88.64, 89.02, 89.48];
const TEXT = ["He", "builds", "a", "floor", "that", "screams", "when", "anyone", "walks", "on", "it,", "and", "the", "whole", "castle", "thinks", "he's", "lost", "it.", "The", "Lord", "sleeps", "in", "a", "palace", "full", "of", "enemies,", "and", "every", "month,", "someone", "sneaks", "in.", "The", "guards", "have", "a", "plan.", "More", "men.", "More", "lanterns.", "More", "watch", "shifts.", "More", "money.", "He", "has", "a", "different", "plan.", "Plain", "wooden", "boards,", "laid", "in", "the", "hallway", "outside", "the", "Lord's", "bedroom.", "The", "guards", "laugh.", "Is", "that", "a", "hallway", "or", "a", "chicken", "coop?", "A", "floor", "doesn't", "catch", "thieves,", "one", "of", "them", "says.", "He", "shrugs.", "Walk", "on", "it.", "Chirp.", "Chirp.", "Chirp.", "Every", "step", "sounds", "like", "a", "bird.", "But", "it", "gets", "weirder.", "One", "guard", "tiptoes,", "and", "the", "floor", "sings.", "Another", "tries", "to", "slide,", "and", "it", "sings", "louder.", "That", "night,", "someone", "in", "black", "slips", "over", "the", "wall.", "Soft", "shoes.", "No", "sound.", "He", "crosses", "the", "whole", "garden", "without", "a", "single", "twig", "snapping.", "He", "steps", "into", "the", "hallway.", "Chirp.", "He", "freezes.", "Chirp.", "Chirp.", "He", "runs.", "Behind", "him,", "every", "guard", "in", "the", "castle", "wakes", "up.", "Wait.", "There", "are", "no", "birds", "in", "the", "hallway.", "Why", "does", "the", "floor", "sing?", "You", "see,", "under", "every", "board,", "there's", "an", "iron", "nail", "and", "a", "small", "metal", "clamp.", "He", "cut", "each", "hole", "a", "little", "too", "wide,", "so", "the", "nail", "rubs", "against", "the", "clamp", "whenever", "the", "board", "bends.", "Think", "of", "a", "door", "hinge", "nobody", "oiled.", "Even", "the", "lightest", "step", "bends", "the", "wood,", "and", "metal", "on", "metal", "squeaks.", "400", "years", "later,", "visitors", "still", "walk", "down", "that", "hallway,", "and", "the", "floor", "still", "sings.", "The", "guards", "tried", "to", "stay", "awake", "all", "night.", "He", "built", "a", "floor", "that", "never", "sleeps."];

// ---- voice drive: per-frame camera speed built from the narration's word timings (measured on the reference short:
// each spoken phrase is one camera pulse that speeds up into the phrase and eases out at its end; pauses hold still)
const PHR = (() => { const r = []; let a = 0; for (let i = 0; i < TEXT.length; i++) { const last = i === TEXT.length - 1; const gap = last ? 1 : WS[i + 1] - WE_[i];
  if (last || gap >= 0.12 || /[.,?!]$/.test(TEXT[i])) { const chars = TEXT.slice(a, i + 1).join('').length; r.push({ s: WS[a], e: WE_[i], rate: chars / Math.max(0.25, WE_[i] - WS[a]) }); a = i + 1; } } return r; })();
const VMEAN = PHR.reduce((x, p) => x + p.rate, 0) / PHR.length;
const VCUM = (() => { const n = 2800, v = new Float32Array(n), c = new Float32Array(n + 1);
  for (const p of PHR) { const f0 = p.s * 30, f1 = p.e * 30, sp = Math.pow(p.rate / VMEAN, 1.3);
    for (let f = Math.floor(f0); f <= Math.ceil(f1); f++) { const u = clamp((f - f0) / Math.max(1, f1 - f0)); if (f >= 0 && f < n) v[f] = Math.max(v[f], sp * Math.pow(Math.sin(Math.PI * u), 1.6)); } }
  for (let f = 0; f < n; f++) c[f + 1] = c[f] + v[f]; return c; })();
const VD = f => { const a = Math.max(0, Math.min(2799, Math.floor(f))), t = f - Math.floor(f); return VCUM[a] + (VCUM[a + 1] - VCUM[a]) * clamp(t); };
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
export const TOTAL = 2697;                                       // 89.89 s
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
  return { pos, tgt, fov, roll: hold.roll || 0, near: extra.near ?? hold.near };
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
// ---------- places and shared motion ----------
const Y = HF;                                                     // the hallway floor
const SIT = 0.46;                                                 // a sitting card sinks so the hips rest on the floor
const ghW = (x, y, z) => [GUARD.x + x, GUARD.y + y, GUARD.z + z];  // guardhouse local -> world (no rotation)
const gy = (x, z) => ground(x, z);
const CH = (f, x, z, f0, big = false) => [x, z, f0, big];          // a chirp at a board
const BLINK = 1;
// a walker along the hallway (x), its chirps at each step
const hallWalk = (f, f0, x0, v, dir = 1) => x0 + dir * Math.max(0, f - f0) / 30 * v;
const stepChirps = (f0, x0, v, dir, z, period, n, big = false) => Array.from({ length: n }, (_, k) => [x0 + dir * v * (k * period) / 30, z, f0 + k * period, big]);

const LIST = [
  // 1 — "He builds a floor that [screams] when anyone walks on it," : the carpenter kneels, nailing a board; a guard steps on it: CHIRP
  { at: (f, w) => { const pos = [3.4, Y + 0.5, 1.2]; const st = F(5) - 4; const gx = Math.min(hallWalk(f, st - 26, -3.6, 1.0), -0.6);
    return { cam: camera(f, -30, L(1), { pos, tgt: aim([0.9, Y + 0.6, 1.0], pos, 56, 0.4, 0.5), fov: 56 }, {}, {}, { push: [0, L(1), 0.22] }),
      state: { time: 'day', chirps: [[-0.7, 1.95, st, true], [-0.6, 1.9, st + 14, false]] },
      chars: { jinbei: ch('jinbei', [0.9, Y - SIT, 1.0], [3.4, 1.95], { l: 'sit', e: beat(f, [[0, { smug: 0.75, determined: 0.25 }], [st + 4, { smug: 1 }]]), a: (Math.floor(f / 7) % 2 && f < st) ? ['hold', 'up'] : ['hold', 'down'], faceCam: f > st + 4 ? 0.8 : 0, wink: f > st + 10 && f < st + 20 }),
        goro: ch('goro', [gx, Y, 1.95], f < st + 2 ? [10, 1.95] : [3.4, 1.95], { e: f < st ? { happy: 1 } : { surprised: 1 }, l: f < st ? steps(f, 9) : 'stand', a: f < st ? ['down', 'down'] : ['up', 'up'], hl: hop(f, st, 0.14), vis: f > st && f < st + 12 ? 'O' : undefined }) },
      opts: { focus: 3, focusRange: 5 }, sun: [1, 0, 1, 14] }; } },
  // 2 — "and the whole [castle] thinks he's lost it." : out on the gravel, guards double over laughing; one twirls a finger at his temple
  { at: (f, w) => { const pos = [-4.2, Y + 1.3, 1.6]; return { cam: camera(f, L(1), L(2), { pos, tgt: aim([-6.4, 1.4, 7.2], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [6, 0.4, 0] }),
      state: { time: 'day' },
      chars: { heishiro: ch('heishiro', [-7.6, 0, 7.4], [-4.2, 1.6], { e: { smug: 0.5, suspicious: 0.5 }, a: ['chin', 'cross'], tl: 6 }),
        bunta: ch('bunta', [-6.0, 0, 6.6], [-4.2, 1.6], { e: { laugh: 1 }, a: ['cheeks', 'cheeks'], hl: hop(f, F(15), 0.08), ln: Math.round(3 * Math.sin(f / 4)) }),
        kiku: ch('kiku', [-4.9, 0, 7.6], [-4.2, 1.6], { e: { laugh: 0.75, smug: 0.25 }, a: ['point', 'down'], hl: hop(f, F(16) + 3, 0.08) }) },
      opts: { focus: 6.5, focusRange: 10 }, sun: [-6, 0, 7, 16] }; } },
  // 3 — "The [Lord] sleeps in a palace full of enemies," : night, the bedroom: the lord nods off on his futon; armed shadows slide across the shoji
  { at: (f, w) => { const pos = [-2.2, Y + 1.25, -5.6]; return { cam: camera(f, L(2), L(3), { pos, tgt: aim([0.4, Y + 0.7, -3.2], pos, 54, 0.5, 0.46), fov: 54 }, { pos: [3, 1, 6] }, {}, { push: [L(2), L(3), 0.2] }),
      state: { time: 'night', indoor: true, shoji: 0.8, lights: 1, enemies: clamp((f - F(24)) / 14), enemyDrift: 0.6 * clamp((f - F(24)) / 40) },
      chars: { lord: ch('lord', [0.5, Y + 0.16 - SIT, -3.2], [-2.2, -5.6], { l: 'sit', e: { tired: 0.5, dreamy: 0.5 }, blink: 1, tl: 8 * Math.sin(f / 22), hl: -0.02 + 0.02 * Math.sin(f / 22), a: ['down', 'down'], p: {}, noBeat: true }) },
      opts: { focus: 3, focusRange: 5 }, sun: [0, Y, -3, 14] }; } },
  // 4 — "and every [month], someone sneaks in." : the moon over the wall; a dark figure slips along its top
  { at: (f, w) => { const k = clamp((f - L(3)) / (L(4) - L(3))); const pos = [2.4, 1.9, 26.4]; const kx = lerp(-5, 1.5, k);
    return { cam: camera(f, L(3), L(4), { pos, tgt: [-0.6, 5.6, WALLZ], fov: 54 }, { pos: [6, 4, -14] }),
      state: { time: 'night', lights: 1 },
      chars: { kuro: ch('kuro', [kx, 6.02, WALLZ], [kx + 5, WALLZ], { e: { determined: 0.5, suspicious: 0.5 }, l: steps(f, 8), a: ['hold', 'down'], ln: 6, noRim: false, small: true }) },
      opts: { focus: 14, focusRange: 20 }, sun: [0, 0, WALLZ, 20] }; } },
  // 5 — "The [guards] have a plan." : the guard captain plants his spear before the guardhouse
  { at: (f, w) => { const pos = ghW(1.4, 1.55, 6.6); return { cam: camera(f, L(4), L(5), { pos, tgt: aim(ghW(0, 1.6, 3.4), pos, 52, 0.5, 0.4), fov: 52 }, { pos: [6, 6, 6] }, {}, { push: [L(4), L(5), 0.18] }),
      state: { time: 'day' },
      chars: { okubo: ch('okubo', ghW(0, 0, 3.4), ghW(1.4, 0, 6.6), { e: beat(f, [[0, { stern: 0.75, determined: 0.25 }], [F(37), { determined: 0.5, smug: 0.5 }]]), a: ['hold', 'fists'], hl: hop(f, F(37), 0.1) }) },
      opts: { focus: 3.3, focusRange: 5 }, sun: [GUARD.x, 0, GUARD.z, 18] }; } },
  // 6 — "[More] men." : four guards march into line in step
  { at: (f, w) => { const pos = ghW(-6.5, 1.0, 8.8); const k = clamp((f - L(5) + 6) / 22); return { cam: camera(f, L(5), L(6), { pos, tgt: aim(ghW(-1.6, 1.3, 4.6), pos, 50, 0.5, 0.42), fov: 50 }, { pos: [3, 0, 2] }),
      state: { time: 'day' },
      chars: Object.fromEntries([['goro', 0], ['heishiro', 1], ['kiku', 2], ['bunta', 3]].map(([n, i]) => [n, ch(n, ghW(-3.6 + i * 1.2 + (1 - k) * 4, 0, 4.4 + (i % 2) * 0.4), ghW(-10, 0, 4.4), { e: { determined: 0.75, stern: 0.25 }, l: k < 1 ? steps(f, 9, i * 2) : 'stand', a: ['down', 'down'], face: k < 1 ? ghW(-12, 0, 4.4) : ghW(-6.5, 0, 8.8), small: true })])),
      opts: { focus: 5, focusRange: 8 }, sun: [GUARD.x, 0, GUARD.z, 18] }; } },
  // 7 — "[More] lanterns." : dusk: down the veranda the lanterns flare on one by one; the round guard holds his up
  { at: (f, w) => { const pos = [-11.0, Y + 1.6, 3.9]; return { cam: camera(f, L(6), L(7), { pos, tgt: aim([-9.6, Y + 1.5, 1.6], pos, 54, 0.4, 0.4), fov: 54 }, { pos: [-4, 2, 4] }),
      state: { time: 'dusk', lights: clamp((f - L(6) + 4) / 14) },
      chars: { goro: ch('goro', [-9.6, Y, 1.6], [-11.0, 3.9], { e: { delighted: 0.75, happy: 0.25 }, a: ['down', 'up'], p: { R: 'chochin' }, hl: hop(f, F(42), 0.08) }) },
      opts: { focus: 3.6, focusRange: 8 }, sun: [-10, 0, 2, 16] }; } },
  // 8 — "More watch [shifts]." : the shift board's name tags flip over; the small guard yawns
  { at: (f, w) => { const pos = ghW(1.6, 1.7, 1.6); return { cam: camera(f, L(7), L(8), { pos, tgt: aim(ghW(1.7, 1.7, -1.6), pos, 50, 0.42, 0.4), fov: 50 }, { pos: [-1, 0, 2] }),
      state: { time: 'dusk', lights: 1, tags: clamp((f - L(7)) / 24) },
      chars: { kiku: ch('kiku', ghW(2.0, 0.52, -0.8), ghW(1.6, 1.6), { e: beat(f, [[0, { tired: 0.75, neutral: 0.25 }], [F(45), { tired: 1 }]]), a: ['down', 'chin'], vis: f > F(44) && f < F(45) + 8 ? 'O' : undefined, blink: f > F(45) + 6 ? 1 : undefined }) },
      opts: { focus: 2.2, focusRange: 3 }, sun: [GUARD.x, 0, GUARD.z, 14] }; } },
  // 9 — "More [money]." : a tray of gold koban heaps up; the captain grins
  { at: (f, w) => { const pos = ghW(2.4, 1.5, 2.8); return { cam: camera(f, L(8), L(9), { pos, tgt: aim(ghW(1.1, 1.0, 0.0), pos, 50, 0.5, 0.55), fov: 50 }, { pos: [0.6, 0.3, 0.6] }, {}, { push: [L(8), L(9), 0.2] }),
      state: { time: 'dusk', lights: 1, coins: clamp((f - L(8) + 4) / 14) },
      chars: { okubo: ch('okubo', ghW(0.7, 0.52, -0.6), ghW(2.6, 2.4), { e: { smug: 0.5, delighted: 0.5 }, a: ['present', 'down'], p: {}, faceCam: 0.6 }) },
      opts: { focus: 2.2, focusRange: 3 }, sun: [GUARD.x, 0, GUARD.z, 14] }; } },
  // 10 — "[He] has a different plan." : the carpenter turns to us with his steel square, smug
  { at: (f, w) => { const pos = [3.1, Y + 1.5, 4.4]; return { cam: camera(f, L(9), L(10), { pos, tgt: aim([2.0, Y + 1.45, 1.4], pos, 48, 0.5, 0.4), fov: 48 }, { pos: [8, 2, 6] }, {}, { push: [L(9), L(10), 0.18] }),
      state: { time: 'day' },
      chars: { jinbei: ch('jinbei', [2.0, Y, 1.4], [3.1, 4.4], { e: beat(f, [[0, { smug: 0.5, determined: 0.5 }], [F(51), { smug: 1 }]]), a: ['hip', 'down'], faceCam: 1, hl: hop(f, F(50), 0.08), wink: f > F(52) && f < F(52) + 10 }) },
      opts: { focus: 3.2, focusRange: 4 }, sun: [2, 0, 1, 14] }; } },
  // 11 — "Plain wooden [boards], laid in the hallway outside the Lord's bedroom." : down the long hallway, the carpenter lays boards by the shoji
  { at: (f, w) => { const pos = [12.6, Y + 1.25, 2.0]; const k = VK(f, L(10), L(11)); return { cam: camera(f, L(10), L(11), { pos, tgt: [4.0, Y + lerp(0.6, 0.9, k), 0.8], fov: 50 }, { pos: [6, 3, 6] }),
      state: { time: 'day' },
      chars: { jinbei: ch('jinbei', [5.4, Y - SIT, 1.0], [12.6, 2.0], { l: 'sit', e: { determined: 0.75, happy: 0.25 }, a: (Math.floor(f / 8) % 2) ? ['hold', 'up'] : ['hold', 'down'] }) },
      opts: { focus: 7, focusRange: 10 }, sun: [5, 0, 1, 18] }; } },
  // 12 — "The guards [laugh]." : at the end of the hallway the guards burst out laughing
  { at: (f, w) => { const pos = [-10.6, Y + 1.3, 2.0]; return { cam: camera(f, L(11), L(12), { pos, tgt: aim([-15.0, 1.3, 4.6], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [6, 0, 0] }),
      state: { time: 'day' },
      chars: { goro: ch('goro', [-14.6, 0, 4.2], [-11.4, 1.9], { e: { laugh: 1 }, a: ['cheeks', 'cheeks'], hl: hop(f, F(66), 0.1) }), bunta: ch('bunta', [-16.2, 0, 5.0], [-11.4, 1.9], { e: { laugh: 0.75, happy: 0.25 }, a: ['up', 'cheeks'], hl: hop(f, F(66) + 4, 0.08) }),
        heishiro: ch('heishiro', [-13.2, 0, 5.6], [-11.4, 1.9], { e: { smug: 1 }, a: ['cross', 'cross'] }) },
      opts: { focus: 4.5, focusRange: 6 }, sun: [-15, 0, 4, 16] }; } },
  // 13 — "Is that a hallway or a chicken coop?" : the round guard flaps his elbows like a chicken
  { at: (f, w) => { const pos = [-12.6, 1.55, 6.9]; return { cam: camera(f, L(12), L(13), { pos, tgt: aim([-14.6, 1.5, 4.2], pos, 48, 0.5, 0.4), fov: 48 }, { pos: [1, 0, 2] }, {}, { push: [L(12), L(13), 0.2] }),
      state: { time: 'day' },
      chars: { goro: ch('goro', [-14.6, 0, 4.2], [-12.6, 6.9], { talk: [67, 74], e: beat(f, [[0, { smug: 0.5, laugh: 0.5 }], [F(73), { laugh: 1 }]]), a: f > F(73) ? ((Math.floor(f / 4) % 2) ? ['hip', 'hip'] : ['shrug', 'shrug']) : ['point', 'down'], faceCam: 0.5, hl: hop(f, F(73), 0.1) }) },
      opts: { focus: 3.4, focusRange: 4 }, sun: [-15, 0, 4, 14] }; } },
  // 14 — "A floor doesn't catch [thieves]," one of them says. : the tall guard, arms crossed, looks down his nose
  { at: (f, w) => { const pos = [-11.0, 1.75, 7.8]; return { cam: camera(f, L(13), L(14), { pos, tgt: aim([-13.2, 1.8, 5.6], pos, 46, 0.5, 0.38), fov: 46 }, { pos: [-1, 0, 1] }, {}, { push: [L(13), L(14), 0.16] }),
      state: { time: 'day' },
      chars: { heishiro: ch('heishiro', [-13.2, 0, 5.6], [-11.0, 7.8], { talk: [75, 79], e: beat(f, [[0, { suspicious: 0.75, smug: 0.25 }], [F(80), { smug: 0.75, suspicious: 0.25 }]]), a: ['cross', 'cross'], tl: -6, faceCam: 0.3 }) },
      opts: { focus: 3.2, focusRange: 4 }, sun: [-13, 0, 6, 14] }; } },
  // 15 — "He [shrugs]." : the carpenter shrugs, unbothered
  { at: (f, w) => { const pos = [-6.6, Y + 1.5, 3.4]; return { cam: camera(f, L(14), L(15), { pos, tgt: aim([-9.0, Y + 1.45, 1.3], pos, 48, 0.5, 0.4), fov: 48 }, { pos: [2, 0, 2] }),
      state: { time: 'day' },
      chars: { jinbei: ch('jinbei', [-9.0, Y, 1.3], [-6.6, 3.4], { e: { smug: 0.5, tired: 0.5 }, a: f > F(85) - 2 ? ['shrug', 'shrug'] : ['hip', 'down'], hl: hop(f, F(85), 0.1), faceCam: 0.6 }) },
      opts: { focus: 3.2, focusRange: 4 }, sun: [-9, 0, 1, 14] }; } },
  // 16 — "[Walk] on it." : he waves the guard onto the boards
  { at: (f, w) => { const pos = [-9.4, 2.2, 7.8]; return { cam: camera(f, L(15), L(16), { pos, tgt: aim([-10.3, 1.5, 2.2], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [0.5, 0, 0.5] }),
      state: { time: 'day' },
      chars: { jinbei: ch('jinbei', [-9.6, Y, 1.4], [-11.0, 3.0], { talk: [86, 88], e: { smug: 0.75, happy: 0.25 }, a: ['present', 'down'] }),
        goro: ch('goro', [-11.0, 0, 3.0], [-9.6, 1.4], { e: { suspicious: 0.5, smug: 0.5 }, a: ['down', 'down'] }) },
      opts: { focus: 3.6, focusRange: 5 }, sun: [-10, 0, 2, 14] }; } },
  // 17 — "Chirp. Chirp. Chirp." : at board level: three steps, three chirps; he hops at every one
  { at: (f, w) => { const pos = [-7.4, Y + 0.35, 1.9]; const s0 = F(89) - 4; const gx = clamp(-12.2 + Math.max(0, f - s0 + 14) / 30 * 0.9, -12.2, -9.9);
    const steps3 = [F(89), F(90), F(91)].map((ff, i) => [-11.8 + i * 0.7, 1.4, ff - 2, true]);
    return { cam: camera(f, L(16), L(17), { pos, tgt: aim([-10.6, Y + 0.7, 1.4], pos, 58, 0.5, 0.52), fov: 58 }, { pos: [1, 0.5, 1] }),
      state: { time: 'day', chirps: steps3 },
      chars: { goro: ch('goro', [gx, Y, 1.4], [0, 1.4], { e: beat(f, [[0, { suspicious: 0.5, neutral: 0.5 }], [F(89), { surprised: 1 }], [F(91), { delighted: 0.5, surprised: 0.5 }]]), l: steps(f, 9), a: ['up', 'up'], hl: hop(f, F(89), 0.12) + hop(f, F(90), 0.12) + hop(f, F(91), 0.12), vis: [F(89), F(90), F(91)].some(a => f > a && f < a + 8) ? 'O' : undefined }) },
      opts: { focus: 3.4, focusRange: 5 }, sun: [-11, 0, 1, 14] }; } },
  // 18 — "Every step sounds like a [bird]." : guards walking the hallway, a trail of little birds and notes behind every foot
  { at: (f, w) => { const pos = [-3.4, Y + 1.7, 3.8]; const xg = hallWalk(f, L(17) - 9, -12, 1.1), xh = hallWalk(f, L(17) - 9, -13.4, 1.0);
    return { cam: camera(f, L(17), L(18), { pos, tgt: aim([-8.4, Y + 1.2, 1.2], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [-2, 1, 1] }),
      state: { time: 'day', chirps: [...stepChirps(L(17) - 9, -12, 1.1, 1, 1.0, 10, 9), ...stepChirps(L(17) - 4, -13.4, 1.0, 1, 1.7, 11, 8)] },
      chars: { goro: ch('goro', [xg, Y, 1.0], [10, 1], { e: { delighted: 1 }, l: steps(f, 10), a: ['up', 'down'] }), heishiro: ch('heishiro', [xh, Y, 1.7], [10, 1.7], { e: { surprised: 0.5, confused: 0.5 }, l: steps(f, 11, 3), a: ['down', 'down'] }),
        bunta: ch('bunta', [-6.2, 0, 4.6], [-8, 1], { e: { surprised: 0.75, happy: 0.25 }, a: ['cheeks', 'cheeks'] }) },
      opts: { focus: 5.4, focusRange: 8 }, sun: [-8, 0, 1, 16] }; } },
  // 19 — "[But] it gets weirder." : the carpenter, an eyebrow up, straight at us
  { at: (f, w) => { const pos = [-2.4, Y + 1.55, 3.2]; return { cam: camera(f, L(18), L(19), { pos, tgt: aim([-3.2, Y + 1.5, 1.2], pos, 44, 0.5, 0.4), fov: 44 }, { pos: [1, 0, 1] }, {}, { push: [L(18), L(19), 0.24] }),
      state: { time: 'day' },
      chars: { jinbei: ch('jinbei', [-3.2, Y, 1.2], [-2.4, 3.2], { e: beat(f, [[0, { suspicious: 0.5, smug: 0.5 }], [F(101), { suspicious: 0.75, smug: 0.25 }]]), a: ['hip', 'down'], faceCam: 1, tl: beat(f, [[0, 0], [F(101), 7]]) }) },
      opts: { focus: 2.2, focusRange: 3 }, sun: [-2, 0, 1, 12] }; } },
  // 20 — "One guard [tiptoes], and the floor sings." : the small guard creeps on tiptoe, arms out; chirp — he flinches
  { at: (f, w) => { const pos = [3.0, Y + 0.9, 2.1]; const x = hallWalk(f, L(19) - 6, -1.2, 0.45); const ch1 = F(107) + 2;
    return { cam: camera(f, L(19), L(20), { pos, tgt: aim([x, Y + 0.85, 1.2], pos, 52, 0.5, 0.45), fov: 52 }, { pos: [-1, 0.5, 1] }),
      state: { time: 'day', chirps: [[x + 0.1, 1.2, ch1, true]] },
      chars: { kiku: ch('kiku', [x, Y + 0.04, 1.2], [6, 1.2], { e: f < ch1 ? { scared: 0.5, determined: 0.5 } : { scared: 1 }, l: f < ch1 ? steps(f, 14) : 'stand', a: ['present', 'present'], ln: -4, hl: hop(f, ch1, 0.14), grit: f < ch1, faceCam: f > ch1 + 4 ? 0.7 : 0 }) },
      opts: { focus: 4.6, focusRange: 6 }, sun: [0, 0, 1, 14] }; } },
  // 21 — "Another tries to [slide], and it sings louder." : the big guard skates down the boards in his socks; a storm of chirps
  { at: (f, w) => { const pos = [8.4, Y + 1.0, 2.1]; const x = hallWalk(f, F(111), -2.0, 3.4); const chirps = Array.from({ length: 10 }, (_, k) => [-1.4 + k * 0.7, 1.3, F(111) + k * 6, true]);
    return { cam: camera(f, L(20), L(21), { pos, tgt: aim([Math.min(x, 6), Y + 1.0, 1.3], pos, 56, 0.5, 0.45), fov: 56 }, { pos: [-2, 0, 1] }),
      state: { time: 'day', chirps },
      chars: { bunta: ch('bunta', [Math.min(x, 6.4), Y, 1.3], [12, 1.3], { e: f < F(113) ? { determined: 0.5, smug: 0.5 } : { scared: 0.75, surprised: 0.25 }, l: 'stand', a: f < F(113) ? ['present', 'hip'] : ['up', 'up'], ln: f > F(111) ? -8 : 0, hl: hop(f, F(115), 0.1) }) },
      opts: { focus: 4, focusRange: 6 }, sun: [3, 0, 1, 16] }; } },
  // 22 — "That night, someone in [black] slips over the wall." : from the moon down to the wall top; a figure in black drops over
  { at: (f, w) => { const k = E.inOutCubic(clamp((f - L(21) + 9) / 50)); const pos = [lerp(-30, -6.5, k), lerp(42, 3.2, k), lerp(-10, 26, k)]; const drop = clamp((f - F(123)) / 16);
    return { cam: { pos, tgt: [lerp(0, -1.6, k), lerp(20, 4.2, k), lerp(WALLZ + 60, WALLZ - 1, k)], fov: lerp(60, 50, k) },
      state: { time: 'night', lights: 1 },
      chars: { kuro: ch('kuro', [-1.6, lerp(6.02, 0.0, E.inQuad(drop)) + Math.sin(drop * Math.PI) * 0.6, lerp(WALLZ, WALLZ - 2.4, drop)], [-1.6, 0], { e: { determined: 0.75, suspicious: 0.25 }, a: drop > 0 && drop < 1 ? ['up', 'up'] : ['hold', 'down'], l: drop >= 1 ? 'stand' : 'walk', small: true }) },
      opts: { focus: 22, focusRange: 30 }, sun: [0, 0, WALLZ, 30] }; } },
  // 23 — "Soft shoes. No sound." : at moss level: his wrapped feet land without a sound; a finger to his lips
  { at: (f, w) => { const pos = [-0.4, 0.45, 29.0]; return { cam: camera(f, L(22), L(23), { pos, tgt: aim([-1.6, 0.9, 31.4], pos, 52, 0.5, 0.5), fov: 52 }, { pos: [1, 1, -2] }, {}, { push: [L(22), L(23), 0.18] }),
      state: { time: 'night', lights: 1 },
      chars: { kuro: ch('kuro', [-1.6, 0, 31.4], [-0.4, 29], { e: beat(f, [[0, { determined: 0.75, suspicious: 0.25 }], [F(128), { smug: 0.5, suspicious: 0.5 }]]), l: steps(f, 14), a: f > F(128) - 4 ? ['chin', 'down'] : ['hold', 'hold'], ln: 4, faceCam: f > F(128) ? 0.8 : 0 }) },
      opts: { focus: 2.6, focusRange: 4 }, sun: [-1.6, 0, 31, 12] }; } },
  // 24 — "He crosses the whole [garden] without a single twig snapping." : crouched, he flits past the stone lantern and the pond
  { at: (f, w) => { const k = clamp((f - L(23) + 9) / (L(24) - L(23) + 9)); const px = lerp(-1.0, 1.4, k), pz = lerp(26, 6, k); const pos = [px + 5.2, 1.4, pz + 4.6];
    return { cam: camera(f, L(23), L(24), { pos, tgt: aim([px, 0.8, pz], pos, 54, 0.45, 0.45), fov: 54 }, { pos: [2, 3, 3] }, {}, { noPush: true }),
      state: { time: 'night', lights: 1 },
      chars: { kuro: ch('kuro', [px, 0, pz], [px + 0.2, pz - 3], { e: { determined: 0.5, suspicious: 0.5 }, l: steps(f, 6), a: ['hold', 'down'], ln: 9, look: [0.4, 0] }) },
      opts: { focus: 6.5, focusRange: 8 }, sun: [px, 0, pz, 20] }; } },
  // 25 — "He [steps] into the hallway." : low at the veranda edge, a wrapped foot comes up onto the boards
  { at: (f, w) => { const pos = [2.4, Y + 0.3, 3.6]; const k = clamp((f - F(141)) / 14); return { cam: camera(f, L(24), L(25), { pos, tgt: aim([0.4, Y + 0.6, 2.0], pos, 52, 0.5, 0.5), fov: 52 }, { pos: [0, 2, 3] }),
      state: { time: 'night', lights: 1, shoji: 0.7 },
      chars: { kuro: ch('kuro', [0.4, lerp(0.02, Y, E.outCubic(k)), lerp(3.4, 1.9, k)], [0.4, 0], { e: { determined: 0.75, suspicious: 0.25 }, l: k > 0 && k < 1 ? 'walk' : 'stand', a: ['hold', 'down'], ln: 8, look: [0, 0.3] }) },
      opts: { focus: 2.6, focusRange: 4 }, sun: [1.6, 0, 2, 12] }; } },
  // 26 — "[Chirp]. He freezes." : CHIRP — he freezes mid-step, eyes wide, a bead of sweat
  { at: (f, w) => { const pos = [2.6, Y + 1.45, 2.2]; const c0 = F(145); return { cam: camera(f, L(25), L(26), { pos, tgt: aim([0.4, Y + 1.4, 1.5], pos, 46, 0.5, 0.4), fov: 46 }, { pos: [0.4, -0.6, 0.4] }, {}, { push: [c0, L(26), 0.28] }),
      state: { time: 'night', lights: 1, shoji: 0.7, chirps: [[0.4, 1.5, c0 - 1, true]] },
      chars: { kuro: ch('kuro', [0.4, Y, 1.5], [0.4, -2], { e: f < c0 ? { determined: 1 } : { scared: 0.75, surprised: 0.25 }, l: 'walk', a: f < c0 ? ['hold', 'down'] : ['up', 'down'], ln: 8, hl: hop(f, c0, 0.12), faceCam: f > c0 + 6 ? 0.8 : 0, look: f > c0 + 6 ? [0, 0] : [-0.4, 0.3] }) },
      opts: { focus: 2.4, focusRange: 3 }, sun: [1.6, 0, 1.5, 12] }; } },
  // 27 — "Chirp, chirp. He [runs]." : two more chirps under his feet — he bolts down the hallway, chirping all the way
  { at: (f, w) => { const pos = [-3.2, Y + 1.3, 3.6]; const r0 = F(151) - 2; const x = r0 < f ? hallWalk(f, r0, 0.4, 4.2) : 0.4;
    return { cam: camera(f, L(26), L(27), { pos, tgt: aim([Math.min(x, 8), Y + 1.0, 1.4], pos, 54, 0.55, 0.45), fov: 54 }, { pos: [2, 0, 1] }),
      state: { time: 'night', lights: 1, shoji: 0.7, chirps: [[0.3, 1.4, F(148) - 1, true], [0.6, 1.5, F(149) - 1, true], ...Array.from({ length: 8 }, (_, k) => [0.6 + k * 0.9, 1.4, r0 + k * 6, true])] },
      chars: { kuro: ch('kuro', [Math.min(x, 9), Y, 1.4], f < r0 ? [0.4, -2] : [16, 1.4], { e: f < r0 ? { scared: 1 } : { scared: 0.5, grit: 0.5 }, l: f < r0 ? 'stand' : steps(f, 5), a: f < r0 ? ['up', 'down'] : ['up', 'up'], ln: f > r0 ? -10 : 0, hl: hop(f, F(148), 0.1) + hop(f, F(149), 0.1) }) },
      opts: { focus: 5, focusRange: 8 }, sun: [3, 0, 1.5, 16] }; } },
  // 28 — "Behind him, every guard in the castle [wakes] up." : lanterns flare; guards burst out of the guardhouse; the lord sits bolt upright behind the shoji
  { at: (f, w) => { const pos = [-14.6, 1.6, 20.2]; const k = clamp((f - F(154)) / 30); return { cam: camera(f, L(27), L(28), { pos, tgt: aim([-20.8, 1.4, 15.4], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [10, 3, -6] }),
      state: { time: 'night', lights: lerp(0.5, 1.3, clamp((f - F(155)) / 10)), shoji: 1 },
      chars: { okubo: ch('okubo', ghW(lerp(-0.6, 2.6, k), 0, lerp(2.6, 4.2, k)), [-10.5, 22], { e: { angry: 0.75, determined: 0.25 }, a: ['hold', 'up'], l: k > 0 && k < 1 ? steps(f, 7) : 'stand', hl: hop(f, F(155), 0.12) }),
        goro: ch('goro', ghW(lerp(0.6, 4.2, k), 0, lerp(2.2, 3.6, k)), [-10.5, 22], { e: { scared: 0.5, surprised: 0.5 }, a: ['down', 'up'], p: { R: 'chochin' }, l: k > 0 && k < 1 ? steps(f, 7, 3) : 'stand', hl: hop(f, F(156), 0.12) }),
        bunta: ch('bunta', ghW(lerp(-2.0, 0.6, k), 0, lerp(2.4, 5.0, k)), [-10.5, 22], { e: { surprised: 0.75, scared: 0.25 }, a: ['up', 'up'], l: k > 0 && k < 1 ? steps(f, 8, 5) : 'stand', vis: 'O' }) },
      opts: { focus: 7, focusRange: 10 }, sun: [GUARD.x, 0, GUARD.z, 20] }; } },
  // 29 — "Wait. There are no birds in the hallway. Why does the floor [sing]?" : the empty moonlit hallway; the small guard peers up at the rafters for birds
  { at: (f, w) => { const pos = [7.2, Y + 1.5, 2.1]; const k = VK(f, L(28), L(29)); return { cam: camera(f, L(28), L(29), { pos, tgt: [0, Y + lerp(2.3, 0.4, E.inOutSine(clamp((f - F(169)) / 30))), 1.0], fov: 54 }, { pos: [-4, 2, 6] }, {}, { push: [L(28), L(29), 0.18] }),
      state: { time: 'night', lights: 1, shoji: 0.6 },
      chars: { kiku: ch('kiku', [2.4, Y, 1.4], [7.2, 2.1], { e: beat(f, [[0, { confused: 0.75, suspicious: 0.25 }], [F(169), { confused: 1 }]]), a: ['shrug', 'shrug'], look: beat(f, [[0, [-0.3, -0.7]], [F(164), [0.4, -0.7]], [F(169), [0, 0.5]]]), faceCam: f > F(172) ? 0.7 : 0 }) },
      opts: { focus: 5, focusRange: 6 }, sun: [2, 0, 1, 14] }; } },
  // 30 — "You see, under every [board], there's an iron nail and a small metal clamp." : the board lifts away in the air: under it, the joist, the clamp, the nail
  { at: (f, w) => { const lift = 0.6 * E.outBack(clamp((f - F(176)) / 24)); const pos = [CUT.x + 0.5, Y + 0.36, CUT.z + 0.15]; const look = [CUT.x, Y - 0.07 + 0.25 * lift, CUT.z - 0.55];
    return { cam: camera(f, L(29), L(30), { pos, tgt: look, fov: 46, near: 0.02 }, { pos: [3, 1, 2] }, {}, { push: [F(181), L(30), 0.4], pushMax: 0.5 }),
      state: { time: 'day', lift, macro: lift > 0.05 },
      chars: { jinbei: ch('jinbei', [CUT.x - 0.9, Y - SIT, 1.9], [CUT.x, CUT.z], { l: 'sit', e: { happy: 0.5, smug: 0.5 }, a: ['point', 'down'], faceCam: 0.3, detail: true }) },
      opts: { focus: 0.9, focusRange: 1.5 }, sun: [CUT.x, 0, CUT.z, 8] }; } },
  // 31 — "He cut each hole a little too [wide], so the nail rubs against the clamp whenever the board bends." : macro: the nail in a too-wide hole; the board bends, iron rubs on iron
  { at: (f, w) => { const pos = [CUT.x + 0.3, Y - 0.04, CUT.z - 0.36]; const bend = f > F(203) ? 0.008 * (0.5 + 0.5 * Math.sin((f - F(203)) / 3)) : 0;
    return { cam: camera(f, L(30), L(31), { pos, tgt: [CUT.x, Y - 0.1, CUT.z - 0.6], fov: 50, near: 0.005 }, { pos: [0.4, 0.3, 0.4] }, {}, { push: [L(30), L(31), 0.25], pushMax: 0.05, driftMax: 0.004 }),
      state: { time: 'day', lift: 0, macro: true, bend, squeak: f > F(199) ? clamp((f - F(199)) / 8) * (f > F(203) ? Math.abs(Math.sin((f - F(203)) / 3)) : 0.6) : 0 }, chars: {},
      opts: { focus: 0.4, focusRange: 0.4, dof: 0.5, ink: 0.7 }, sun: [CUT.x, 0, CUT.z, 4] }; } },
  // 32 — "Think of a door [hinge] nobody oiled." : at the storehouse, the small guard heaves the old door; it groans on its rusty hinges
  { at: (f, w) => { const pos = [KURA.x - 5.6, 1.5, KURA.z + 1.6]; const op = clamp((f - F(210)) / 40);
    return { cam: camera(f, L(31), L(32), { pos, tgt: aim([KURA.x - 2.5, 1.5, KURA.z - 0.2], pos, 52, 0.52, 0.42), fov: 52 }, { pos: [-3, 2, 3] }),
      state: { time: 'day', door: op },
      chars: { kiku: ch('kiku', [KURA.x - 3.0, 0, KURA.z + 0.7], [KURA.x - 2.5, KURA.z - 0.6], { e: f > F(210) ? { grit: 0.75, scared: 0.25 } : { determined: 1 }, grit: f > F(210), a: ['present', 'present'], ln: -6, faceCam: f > F(212) ? 0.5 : 0 }) },
      opts: { focus: 3.2, focusRange: 4 }, sun: [KURA.x, 0, KURA.z, 14] }; } },
  // 33 — "Even the lightest [step] bends the wood, and metal on metal squeaks." : from under the floor: a light step bends the board, the clamp rubs, notes leak up
  { at: (f, w) => { const pos = [CUT.x - 0.3, Y - 0.13, CUT.z - 0.78]; const ph = Math.max(0, f - F(217)); const bend = 0.01 * Math.max(0, Math.sin(ph / 5));
    return { cam: camera(f, L(32), L(33), { pos, tgt: [CUT.x, Y - 0.08, CUT.z - 0.6], fov: 50, near: 0.005 }, { pos: [-0.2, -0.1, -0.2] }, {}, { push: [L(32), L(33), 0.2], pushMax: 0.08, driftMax: 0.01 }),
      state: { time: 'day', macro: true, bend, squeak: bend > 0.002 ? 1 : 0, chirps: ph > 0 ? [[CUT.x, CUT.z - 0.6, F(217) + 4, false], [CUT.x, CUT.z - 0.6, F(222), true]] : [] }, chars: {},
      opts: { focus: 0.35, focusRange: 0.5, dof: 0.6, ink: 0.7 }, sun: [CUT.x, 0, CUT.z, 4] }; } },
  // 34 — "400 years later, visitors still walk down that hallway, and the floor still [sings]." : today: a tour group in socks, a visitor filming, chirps
  { at: (f, w) => { const pos = [5.0, Y + 1.5, 2.2]; const xm = hallWalk(f, L(33) - 9, -4.6, 0.55), xh = hallWalk(f, L(33) - 9, -2.8, 0.55);
    return { cam: camera(f, L(33), L(34), { pos, tgt: aim([-1.4, Y + 1.25, 1.3], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [6, 4, 8] }),
      state: { time: 'modern', modern: true, chirps: [...stepChirps(L(33) - 9, -4.6, 0.55, 1, 1.1, 16, 9), ...stepChirps(L(33) - 1, -2.8, 0.55, 1, 1.6, 18, 7)] },
      chars: { haru: ch('haru', [xh, Y, 1.6], [5, 2.2], { e: { happy: 0.75, delighted: 0.25 }, l: steps(f, 13), a: ['down', 'up'], talk: [229, 239] }),
        mei: ch('mei', [xm, Y, 1.0], [5, 2.2], { e: beat(f, [[0, { delighted: 0.75, happy: 0.25 }], [F(239), { surprised: 0.5, delighted: 0.5 }]]), l: steps(f, 15, 4), a: ['down', 'up'], hl: hop(f, F(239), 0.08) }) },
      opts: { focus: 5.6, focusRange: 8 }, sun: [0, 0, 1, 16] }; } },
  // 35 — "The guards tried to stay [awake] all night." : night at the guardhouse: the guards asleep on their feet and on the step
  { at: (f, w) => { const pos = ghW(1.0, 1.5, 8.0); return { cam: camera(f, L(34), L(35), { pos, tgt: aim(ghW(1.1, 1.1, 3.1), pos, 54, 0.5, 0.42), fov: 54 }, { pos: [-8, 4, 6] }),
      state: { time: 'night', lights: 0.8 },
      chars: { okubo: ch('okubo', ghW(-0.6, 0, 3.2), ghW(1.2, 7.2), { e: { tired: 0.75, dreamy: 0.25 }, blink: f > F(244) ? 1 : 0.5, a: ['hold', 'down'], tl: 10 * Math.sin(f / 26), hl: -0.02 }),
        goro: ch('goro', ghW(1.4, 0.52 - SIT, 2.8), ghW(1.2, 7.2), { l: 'sit', e: { dreamy: 0.5, happy: 0.5 }, blink: 1, a: ['down', 'down'], p: { R: 'chochin' }, tl: -12 }),
        bunta: ch('bunta', ghW(2.8, 0, 3.4), ghW(1.2, 7.2), { e: { tired: 1 }, blink: 1, a: ['down', 'down'], tl: 14, vis: 'O' }) },
      opts: { focus: 4.6, focusRange: 6 }, sun: [GUARD.x, 0, GUARD.z, 14] }; } },
  // 36 — "He built a floor that never [sleeps]." : on the moonlit veranda the carpenter sits, smug; one chirp; the camera drifts back down the empty hallway
  { at: (f, w) => { const k = E.inOutSine(clamp((f - F(250)) / 60)); const pos = [lerp(1.6, 7.6, k), Y + lerp(1.2, 1.7, k), lerp(4.0, 2.0, k)];
    return { cam: camera(f, L(35), TOTAL + 40, { pos, tgt: aim([-0.4, Y + 0.8, 2.1], pos, 54, 0.5, 0.45), fov: 54 }, { pos: [3, 3, 4] }, {}, { noPush: true }),
      state: { time: 'night', lights: 1, shoji: 0.5, chirps: [[-2.6, 1.2, F(253), true]] },
      chars: { jinbei: ch('jinbei', [-0.4, Y - SIT, 2.1], [1.6, 4.0], { l: 'sit', e: beat(f, [[0, { smug: 0.75, dreamy: 0.25 }], [F(252), { smug: 1 }]]), a: ['down', 'hip'], faceCam: 0.8, wink: f > F(253) && f < F(253) + 12 }) },
      opts: { focus: 3, focusRange: 6 }, sun: [0, 0, 2, 14] }; } },
];
function L(i) { return LANDS[i]; }
const LANDS = [0, F(11), F(19), F(28), F(34), F(39), F(41), F(43), F(46), F(48), F(53), F(64), F(67), F(75), F(84), F(86), F(89), F(92), F(98), F(102), F(109), F(117), F(126), F(130), F(140), F(145), F(148), F(152), F(161), F(174), F(188), F(207), F(214), F(226), F(240), F(248)];
const withBeat = at => (f, w) => { const r = at(f, w); const k = r.chars && Object.keys(r.chars)[0]; if (k && !NODRIFT && !r.chars[k].noBeat && r.chars[k].l !== 'sit') r.chars[k] = { ...r.chars[k], hl: (r.chars[k].hl || 0) + VBEAT(f) }; return r; };
export const SHOTS = LIST.map((s, i) => ({ id: String(i + 1).padStart(2, '0'), ...s, at: withBeat(s.at), land: LANDS[i], from: i === 0 ? 0 : LANDS[i] - 9, to: i === LIST.length - 1 ? TOTAL - 1 : LANDS[i + 1] - 2 }));
export const THUMB = null;
export { WS, WE_, TEXT, words };
