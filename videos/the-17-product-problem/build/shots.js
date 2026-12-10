// The shots of "The Mud Blade", locked to the user's narration take (Crabey's voice 2, used as sent).
// The camera moves with the narrator's voice (speeds up on fast phrases, holds still on pauses); characters react on
// every phrase; every fact gets a prop; arms travel through eased in-betweens (main.html) like a rigged puppet.
import * as THREE from 'three';
import { K, E, S, clamp, lerp, bounce, nod, blink, FPS } from './lib/anim.js';
import { KF, GF, HEARTH, ANVIL, TROUGH, BENCH, GHEARTH, GANVIL, COINS, TEST, DAIS, DUMMY } from './sets/world.js';

const WS = [0.0, 0.24, 0.5, 0.78, 1.12, 1.46, 1.66, 2.3, 2.44, 2.76, 2.94, 3.14, 3.34, 3.92, 4.12, 4.32, 4.66, 4.94, 5.28, 5.48, 6.16, 6.36, 6.6, 6.98, 7.2, 7.38, 7.58, 7.86, 8.28, 8.56, 9.4, 9.64, 9.9, 10.3, 10.9, 11.1, 11.22, 12.1, 12.4, 12.68, 13.46, 13.58, 13.82, 14.06, 14.34, 14.56, 15.14, 15.24, 15.5, 16.08, 16.2, 16.4, 17.04, 17.5, 18.08, 18.32, 19.18, 19.46, 20.32, 20.52, 21.26, 21.52, 21.74, 21.98, 22.24, 22.84, 23.14, 23.34, 23.54, 23.78, 23.92, 24.08, 24.26, 24.7, 24.82, 24.96, 25.2, 25.48, 25.66, 25.8, 26.1, 26.56, 27.08, 27.9, 28.04, 28.24, 28.52, 28.76, 29.0, 29.32, 29.62, 30.4, 30.54, 30.8, 31.04, 31.34, 32.18, 32.28, 32.38, 32.54, 33.18, 33.28, 34.08, 34.24, 34.48, 35.16, 35.18, 35.3, 35.54, 36.38, 36.46, 36.78, 36.98, 37.24, 37.54, 37.68, 38.06, 38.82, 38.94, 39.54, 39.72, 39.92, 40.26, 40.92, 41.12, 41.54, 41.74, 42.22, 42.68, 42.96, 43.64, 43.74, 43.94, 44.56, 44.66, 44.96, 45.16, 45.6, 46.0, 46.16, 46.32, 46.92, 47.06, 47.38, 47.94, 48.24, 48.68, 49.32, 49.64, 50.04, 50.3, 50.88, 51.08, 51.44, 51.68, 51.96, 52.14, 52.5, 53.16, 53.5, 53.86, 54.06, 54.26, 54.48, 55.02, 55.24, 55.68, 55.9, 56.22, 57.18, 57.52, 57.74, 58.02, 58.26, 58.54, 59.16, 59.66, 59.98, 60.9, 61.1, 61.44, 62.18, 62.46, 62.7, 63.04, 63.34, 63.62, 63.86, 64.08, 64.48, 65.02, 65.72, 66.12, 66.4, 66.5, 66.8, 67.5, 67.76, 68.06, 68.24, 68.58, 69.1, 69.88, 69.88, 70.24, 70.6, 70.82, 71.02, 71.44, 71.98, 72.16, 72.36, 72.78, 73.0, 73.18, 73.52, 74.14, 74.3, 74.54, 74.78, 74.94, 75.06, 75.34, 75.58, 75.78, 75.92, 76.62, 76.76, 76.94, 77.22, 77.54, 77.96, 78.14, 78.94, 79.12, 79.34, 79.62, 79.76, 79.88, 80.2, 80.54, 80.72, 81.16, 81.38, 81.58, 81.92, 82.22, 82.72, 82.96, 83.64, 83.78, 83.9, 84.04, 84.64, 84.88, 85.08, 85.9, 86.18, 86.5, 87.34, 87.56, 87.88, 88.1, 88.28, 88.74, 88.92, 89.28, 89.52, 89.74, 90.64, 91.38, 92.08, 92.52, 92.9, 93.14, 93.32, 93.9, 94.1, 94.32, 94.48, 94.64, 94.9, 95.76, 95.98, 96.22, 96.38, 96.52, 96.66, 96.92, 97.28, 97.48];
const WE_ = [0.24, 0.5, 0.78, 1.12, 1.46, 1.66, 1.98, 2.44, 2.76, 2.94, 3.14, 3.34, 3.66, 4.12, 4.32, 4.66, 4.94, 5.28, 5.48, 5.84, 6.36, 6.6, 6.98, 7.2, 7.38, 7.58, 7.86, 8.28, 8.56, 9.0, 9.64, 9.9, 10.3, 10.76, 11.1, 11.22, 11.7, 12.4, 12.68, 13.14, 13.58, 13.82, 14.06, 14.34, 14.56, 14.76, 15.24, 15.5, 16.08, 16.2, 16.4, 16.7, 17.5, 17.76, 18.32, 18.82, 19.46, 20.08, 20.52, 20.96, 21.52, 21.74, 21.98, 22.24, 22.64, 23.14, 23.34, 23.54, 23.78, 23.92, 24.08, 24.26, 24.5, 24.82, 24.96, 25.2, 25.48, 25.66, 25.8, 26.1, 26.56, 27.08, 27.62, 28.04, 28.24, 28.52, 28.76, 29.0, 29.32, 29.62, 30.04, 30.54, 30.8, 31.04, 31.34, 31.94, 32.28, 32.38, 32.54, 32.88, 33.28, 33.9, 34.24, 34.48, 34.76, 35.18, 35.3, 35.54, 36.08, 36.46, 36.78, 36.98, 37.24, 37.54, 37.68, 38.06, 38.6, 38.94, 39.54, 39.72, 39.92, 40.26, 40.66, 41.12, 41.54, 41.74, 42.22, 42.68, 42.96, 43.3, 43.74, 43.94, 44.24, 44.66, 44.96, 45.16, 45.6, 46.0, 46.16, 46.32, 46.64, 47.06, 47.38, 47.78, 48.24, 48.68, 49.32, 49.64, 50.04, 50.3, 50.58, 51.08, 51.44, 51.68, 51.96, 52.14, 52.5, 53.0, 53.5, 53.86, 54.06, 54.26, 54.48, 54.72, 55.24, 55.68, 55.9, 56.22, 56.9, 57.52, 57.74, 58.02, 58.26, 58.54, 59.16, 59.66, 59.98, 60.46, 61.1, 61.44, 61.94, 62.46, 62.7, 62.98, 63.34, 63.62, 63.86, 64.08, 64.48, 65.02, 65.36, 65.94, 66.4, 66.5, 66.8, 67.24, 67.76, 68.06, 68.24, 68.58, 69.1, 69.32, 69.88, 70.24, 70.6, 70.82, 71.02, 71.44, 71.76, 72.16, 72.36, 72.78, 73.0, 73.18, 73.52, 73.88, 74.3, 74.54, 74.78, 74.94, 75.06, 75.34, 75.58, 75.78, 75.92, 76.44, 76.76, 76.94, 77.22, 77.54, 77.96, 78.14, 78.58, 79.12, 79.34, 79.62, 79.76, 79.88, 80.2, 80.54, 80.72, 81.1, 81.38, 81.58, 81.92, 82.22, 82.72, 82.96, 83.48, 83.78, 83.9, 84.04, 84.32, 84.88, 85.08, 85.6, 86.18, 86.5, 87.02, 87.56, 87.88, 88.1, 88.28, 88.56, 88.92, 89.28, 89.52, 89.74, 90.22, 90.9, 91.66, 92.3, 92.9, 93.14, 93.32, 93.6, 94.1, 94.32, 94.48, 94.64, 94.9, 95.46, 95.98, 96.22, 96.38, 96.52, 96.66, 96.92, 97.28, 97.48, 97.86];
const TEXT = ["He", "covers", "a", "perfect", "sword", "in", "mud,", "then", "throws", "it", "into", "a", "fire,", "and", "the", "samurai", "think", "he's", "ruined", "it.", "The", "best", "warriors", "in", "the", "land", "keep", "losing", "their", "swords.", "Hard", "steel", "stays", "sharp,", "but", "it", "snaps.", "Soft", "steel", "bends,", "but", "it", "never", "holds", "an", "edge.", "The", "other", "swordsmiths", "have", "a", "plan.", "Harder", "steel,", "hotter", "fires,", "longer", "hammering,", "more", "money.", "He", "has", "a", "different", "plan.", "A", "thin", "coat", "of", "clay", "on", "the", "edge,", "and", "a", "thick", "coat", "on", "the", "back.", "The", "samurai", "laugh.", "Is", "that", "a", "sword", "or", "a", "pottery", "class?", "Mud", "doesn't", "make", "steel", "sharper,", "one", "of", "them", "says.", "He", "shrugs.", "Watch", "the", "water.", "But", "it", "gets", "weirder.", "He", "heats", "the", "blade", "until", "it", "glows", "orange,", "then", "plunges", "it", "into", "cold", "water.", "A", "scream", "of", "steam", "fills", "the", "forge.", "When", "it", "clears,", "the", "blade", "has", "curved", "all", "on", "its", "own.", "He", "broke", "it,", "someone", "whispers.", "The", "lord", "orders", "a", "test.", "Each", "sword", "must", "cut", "through", "thick", "bamboo,", "then", "strike", "a", "block", "of", "iron.", "The", "rival's", "blade", "cuts", "beautifully.", "Then", "it", "hits", "the", "iron", "and", "shatters", "into", "pieces.", "His", "blade", "cuts,", "hits", "the", "iron,", "and", "comes", "out", "with", "one", "tiny", "nick.", "Wait,", "it's", "the", "same", "steel.", "Why", "didn't", "his", "break?", "You", "see,", "steel", "turns", "hard", "when", "it", "cools", "fast,", "and", "stays", "soft", "when", "it", "cools", "slowly.", "The", "thin", "clay", "on", "the", "edge", "lets", "it", "cool", "fast,", "so", "the", "edge", "becomes", "hard", "as", "glass.", "The", "thick", "clay", "on", "the", "back", "slows", "it", "down,", "so", "the", "spine", "stays", "soft", "and", "springy.", "Think", "of", "a", "helmet.", "Hard", "shell", "outside,", "soft", "cushion", "inside.", "A", "hard", "edge", "to", "cut,", "a", "soft", "back", "to", "survive.", "Mud,", "fire,", "water.", "That's", "all", "it", "took.", "They", "tried", "to", "make", "steel", "stronger.", "He", "taught", "it", "to", "be", "two", "things", "at", "once."];

// ---- voice drive: per-frame camera speed built from the narration's word timings (measured on the reference short:
// each spoken phrase is one camera pulse that speeds up into the phrase and eases out at its end; pauses hold still)
const PHR = (() => { const r = []; let a = 0; for (let i = 0; i < TEXT.length; i++) { const last = i === TEXT.length - 1; const gap = last ? 1 : WS[i + 1] - WE_[i];
  if (last || gap >= 0.12 || /[.,?!]$/.test(TEXT[i])) { const chars = TEXT.slice(a, i + 1).join('').length; r.push({ s: WS[a], e: WE_[i], rate: chars / Math.max(0.25, WE_[i] - WS[a]) }); a = i + 1; } } return r; })();
const VMEAN = PHR.reduce((x, p) => x + p.rate, 0) / PHR.length;
const VCUM = (() => { const n = 3450, v = new Float32Array(n), c = new Float32Array(n + 1);
  for (const p of PHR) { const f0 = p.s * 30, f1 = p.e * 30, sp = Math.pow(p.rate / VMEAN, 1.3);
    for (let f = Math.floor(f0); f <= Math.ceil(f1); f++) { const u = clamp((f - f0) / Math.max(1, f1 - f0)); if (f >= 0 && f < n) v[f] = Math.max(v[f], sp * Math.pow(Math.sin(Math.PI * u), 1.6)); } }
  for (let f = 0; f < n; f++) c[f + 1] = c[f] + v[f]; return c; })();
const VD = f => { const a = Math.max(0, Math.min(3449, Math.floor(f))), t = f - Math.floor(f); return VCUM[a] + (VCUM[a + 1] - VCUM[a]) * clamp(t); };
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
export const TOTAL = 2980;                                       // 99.3 s
const PI = Math.PI;
function camera(f, land, next, hold, inn = {}, out = {}, extra = {}) {
  const u = clamp((f - (land - 12)) / 26), ein = 1 - E.switch(u);
  const v = clamp((f - (next - 12)) / 10), eout = E.inCubic(v);
  const add = (a, d1, d2) => a.map((x, i) => x + (d1 ? d1[i] * ein : 0) + (d2 ? d2[i] * eout : 0));
  let pos = add(hold.pos, inn.pos, out.pos), tgt = add(hold.tgt, inn.tgt, out.tgt);
  let fov = hold.fov + (inn.fov || 0) * ein + (out.fov || 0) * eout;
  // camera speed follows the narrator's voice: it advances only while he speaks, faster on fast phrases, and stops on pauses
  if (!extra.push && !extra.noPush && next - land > 24) extra = { ...extra, push: [land - 4, next, NODRIFT ? 0.12 : 0.3] };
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
const steps = (f, period = 10, phase = 0) => 'walk@' + (Math.round((((f + phase) / (2 * period)) % 1) * 8) % 8) / 8;   // a continuous 8-phase gait
const gait = dist => 'walk@' + (Math.round(((dist / 0.6) % 1) * 8) % 8) / 8;   // gait phase from metres walked (one stride = 0.6 m)
const stepBob = (f, period = 10, phase = 0, amt = 0.025) => -Math.abs(Math.sin(((f + phase) / period) * PI)) * amt;
const beat = (f, keys) => { let v = keys[0][1]; for (const [k, x] of keys) if (f >= k) v = x; return v; };
const hop = (f, f0, h = 0.12) => { const b = bounce(f, f0, { h: h * 0.5, headH: 1, rebounds: 0 }); return b.y; };
const words = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push({ word: TEXT[i], start: WS[i], end: WE_[i] }); return r; };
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
