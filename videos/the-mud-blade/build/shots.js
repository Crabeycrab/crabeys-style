// The shots of "The Ten-Second Mechanic", locked to the user's narration take (Crabey's voice 2, used as sent).
// The camera moves with the narrator's voice (speeds up on fast phrases, holds still on pauses); characters react on
// every phrase; every fact gets a prop. Framing follows the town reference: close on the people, the street packed behind.
import * as THREE from 'three';
import { K, E, S, clamp, lerp, bounce, nod, blink, FPS } from './lib/anim.js';
import { SW, RD, FAR, OTTO, BENNY, BAY, BAYB, WAIT } from './sets/world.js';

const WS = [0.0, 0.24, 0.5, 0.92, 1.1, 1.22, 1.44, 1.84, 2.28, 2.6, 2.9, 3.18, 4.0, 4.08, 4.3, 4.68, 5.26, 5.6, 5.74, 6.46, 6.58, 7.28, 7.46, 8.26, 8.52, 9.34, 9.54, 10.4, 10.64, 10.88, 11.06, 11.2, 11.38, 11.54, 11.92, 12.6, 12.88, 13.42, 13.54, 13.76, 14.12, 14.38, 15.18, 15.7, 15.84, 16.08, 16.3, 16.48, 17.16, 18.26, 18.52, 18.88, 19.84, 20.26, 20.84, 21.3, 22.46, 23.08, 23.36, 23.52, 23.92, 24.12, 24.22, 24.38, 24.86, 25.22, 25.54, 25.72, 25.84, 26.0, 26.18, 26.32, 26.46, 26.72, 27.5, 27.82, 28.22, 29.12, 29.2, 29.54, 29.86, 30.26, 30.52, 31.44, 31.56, 32.24, 32.64, 32.86, 33.32, 33.48, 34.46, 35.06, 35.18, 35.56, 35.82, 35.96, 36.14, 36.36, 36.68, 37.02, 37.34, 37.62, 37.9, 38.18, 38.58, 39.5, 39.64, 40.6, 40.68, 41.46, 41.58, 41.8, 42.02, 42.2, 42.38, 42.56, 43.38, 43.82, 44.26, 44.56, 44.72, 45.42, 46.14, 46.28, 46.78, 46.96, 47.52, 47.8, 48.58, 49.44, 49.88, 50.0, 50.26, 50.74, 50.9, 51.04, 51.24, 51.52, 52.28, 52.5, 52.6, 52.98, 53.58, 53.74, 53.94, 54.36, 54.44, 54.7, 54.96, 55.34, 55.9, 56.36, 56.68, 57.18, 57.56, 57.76, 57.9, 58.1, 58.62, 58.78, 59.12, 59.42, 59.66, 60.16, 60.52, 60.88, 61.14, 61.4, 61.82, 61.94, 62.36, 62.6, 62.78, 63.44, 63.56, 64.56, 64.68, 65.68, 65.9, 66.12, 66.34, 66.68, 67.4, 67.54, 68.36, 68.54, 68.94, 69.64, 69.78, 70.0, 70.58, 70.7, 71.18, 71.52, 72.18, 72.38, 72.64, 72.98, 73.26, 73.82, 73.96, 74.32, 75.4, 75.92, 76.28, 76.6, 76.88, 77.06, 77.3, 77.82, 78.56, 78.92, 79.12, 79.24, 79.44, 79.72, 80.4, 80.66, 80.9, 81.14, 81.34, 81.5, 81.74, 82.3, 82.46, 82.92, 83.14, 83.42, 83.76, 83.98, 84.4, 84.78, 85.08, 85.34, 85.7, 85.9, 86.04, 86.76, 86.8, 87.18, 87.46, 87.72, 87.98, 88.58, 88.68, 88.86, 89.1, 89.36, 89.62, 89.82, 90.52, 90.72, 91.06, 91.46, 91.76, 92.06, 92.36, 92.74, 93.58, 93.7, 93.94, 94.22, 94.5, 94.92, 95.38, 95.46, 95.68, 95.88, 96.14, 96.42, 96.64, 97.0, 97.62, 97.86, 98.16, 98.64, 98.8, 99.16, 99.4, 99.8, 100.02, 100.2, 100.64, 100.86, 101.64, 101.8, 101.98, 102.52, 102.66, 102.92, 103.3, 104.48, 104.64, 104.82, 105.08, 105.3, 105.6, 106.08, 106.4, 107.12, 107.46, 107.62, 107.84, 108.18, 109.0, 109.18, 109.66, 109.94, 110.32, 110.74, 110.94];
const WE_ = [0.24, 0.5, 0.92, 1.1, 1.22, 1.44, 1.84, 2.28, 2.6, 2.9, 3.18, 3.62, 4.08, 4.3, 4.68, 5.26, 5.6, 5.74, 6.04, 6.58, 6.9, 7.46, 7.86, 8.52, 8.88, 9.54, 10.02, 10.64, 10.88, 11.06, 11.2, 11.38, 11.54, 11.92, 12.24, 12.88, 13.32, 13.54, 13.76, 14.12, 14.38, 14.82, 15.44, 15.84, 16.08, 16.3, 16.48, 16.68, 17.5, 18.52, 18.88, 19.42, 20.26, 20.84, 21.3, 21.68, 23.08, 23.36, 23.52, 23.92, 24.12, 24.22, 24.38, 24.86, 25.22, 25.54, 25.72, 25.84, 26.0, 26.18, 26.32, 26.46, 26.72, 27.16, 27.82, 28.22, 28.94, 29.2, 29.54, 29.86, 30.26, 30.52, 30.92, 31.56, 31.96, 32.64, 32.86, 33.14, 33.48, 33.98, 34.8, 35.18, 35.56, 35.82, 35.96, 36.14, 36.36, 36.68, 37.02, 37.34, 37.62, 37.9, 38.18, 38.58, 39.14, 39.64, 40.04, 40.68, 41.34, 41.58, 41.8, 42.02, 42.2, 42.38, 42.56, 42.76, 43.82, 44.26, 44.56, 44.72, 45.14, 45.88, 46.28, 46.54, 46.96, 47.34, 47.8, 48.24, 49.16, 49.88, 50.0, 50.26, 50.58, 50.9, 51.04, 51.24, 51.52, 51.96, 52.5, 52.6, 52.98, 53.38, 53.74, 53.94, 54.22, 54.44, 54.7, 54.96, 55.26, 55.9, 56.36, 56.68, 57.18, 57.56, 57.76, 57.9, 58.1, 58.38, 58.78, 59.12, 59.42, 59.66, 59.94, 60.52, 60.88, 61.14, 61.4, 61.64, 61.94, 62.36, 62.6, 62.78, 63.06, 63.56, 64.2, 64.68, 65.24, 65.9, 66.12, 66.34, 66.68, 67.04, 67.54, 67.9, 68.54, 68.94, 69.22, 69.78, 70.0, 70.38, 70.7, 71.18, 71.52, 71.84, 72.38, 72.64, 72.98, 73.26, 73.48, 73.96, 74.32, 74.76, 75.92, 76.28, 76.6, 76.88, 77.06, 77.3, 77.82, 78.22, 78.76, 79.12, 79.24, 79.44, 79.72, 80.14, 80.66, 80.9, 81.14, 81.34, 81.5, 81.74, 82.1, 82.46, 82.68, 83.14, 83.42, 83.76, 83.98, 84.4, 84.78, 85.08, 85.34, 85.7, 85.9, 86.04, 86.44, 86.8, 87.18, 87.46, 87.72, 87.98, 88.32, 88.68, 88.86, 89.1, 89.36, 89.62, 89.82, 90.14, 90.72, 91.06, 91.46, 91.76, 92.06, 92.36, 92.74, 93.34, 93.7, 93.94, 94.22, 94.5, 94.74, 95.24, 95.46, 95.68, 95.88, 96.14, 96.42, 96.64, 96.88, 97.62, 97.86, 98.16, 98.46, 98.8, 99.16, 99.4, 99.72, 100.02, 100.2, 100.64, 100.86, 101.32, 101.8, 101.98, 102.32, 102.66, 102.92, 103.3, 103.92, 104.64, 104.82, 105.08, 105.3, 105.6, 106.08, 106.4, 106.84, 107.46, 107.62, 107.84, 108.18, 108.64, 109.18, 109.66, 109.94, 110.32, 110.74, 110.94, 111.4];
const TEXT = ["The", "best", "mechanic", "in", "the", "city", "fixes", "any", "car", "in", "10", "seconds,", "and", "his", "customers", "refuse", "to", "pay", "him.", "Dead", "battery?", "10", "seconds.", "Leaking", "radiator?", "10", "seconds.", "Blown", "engine", "in", "a", "rush", "hour", "traffic", "jam?", "10", "seconds,", "and", "he's", "already", "eating", "lunch.", "Then,", "he", "hands", "over", "the", "bill.", "$50.", "A", "customer", "squints.", "$50", "for", "10", "seconds?", "He", "tries", "to", "explain", "that", "it", "took", "10", "years", "to", "learn", "how", "to", "do", "it", "in", "10", "seconds.", "Nobody", "cares.", "Soon,", "the", "reviews", "start", "rolling", "in", "online.", "One", "star.", "Barely", "touched", "it.", "Did", "nothing.", "Meanwhile,", "his", "apprentice", "at", "the", "shop", "next", "door", "fixes", "the", "same", "car", "in", "three", "hours.", "He", "sweats.", "He", "sighs.", "He", "drops", "a", "wrench", "on", "his", "foot.", "The", "customers", "bring", "him", "coffee,", "donuts,", "a", "tip,", "a", "hug.", "He", "watches,", "stunned.", "He's", "worse", "than", "me,", "and", "he", "gets", "paid", "double?", "But", "it", "gets", "weirder.", "The", "next", "day,", "a", "car", "rolls", "in,", "smoking.", "A", "whole", "crowd", "gathers", "in", "the", "waiting", "room.", "He", "already", "knows", "the", "fix,", "so", "he", "doesn't", "touch", "it.", "He", "stares", "at", "the", "engine.", "He", "groans.", "He", "squints.", "Taps", "a", "pipe", "and", "mutters,", "Oh", "no,", "this", "one's", "bad.", "Ten", "minutes", "later,", "he", "tightens", "one", "bolt.", "The", "owner", "wipes", "a", "tear.", "You", "poor", "thing.", "She", "pays", "double", "and", "leaves", "a", "five-star", "review.", "Wait,", "it", "was", "the", "same", "fix.", "Why", "pay", "more", "for", "the", "same", "thing?", "You", "see,", "people", "don't", "measure", "the", "result.", "They", "measure", "the", "effort", "they", "can", "see.", "A", "fast", "fix", "looks", "like", "nothing,", "and", "a", "slow", "one", "looks", "like", "work.", "One", "travel", "website", "once", "showed", "flight", "results", "instantly,", "and", "people", "didn't", "trust", "them.", "Then,", "it", "added", "a", "loading", "bar", "that", "said,", "Searching", "hundreds", "of", "flights,", "and", "trust", "went", "up,", "even", "though", "nothing", "else", "changed.", "A", "month", "later,", "his", "bill", "is", "$100,", "and", "his", "shop", "has", "a", "three-week", "waiting", "list.", "Fixing", "it", "took", "10", "seconds.", "Getting", "paid", "took", "10", "minutes", "of", "groaning."];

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
export const TOTAL = 3350;                                       // 111.65 s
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
const ENG = [BAY.x, 1.0, BAY.z + 0.2 + 1.75];                   // the open engine bay of the car in OTTO'S bay (front faces the street)
const ENG2 = [BAYB.x, 1.0, BAYB.z + 1.75];                       // the yellow car in BENNY'S bay
const OT = [BAY.x + 0.4, 0, BAY.z + 3.4];                       // where Otto stands at the engine (facing -z)
const BN = [BAYB.x + 0.3, 0, BAYB.z + 3.3];                     // where Benny stands at his engine
const GL = WAIT.x - 2.2;                                        // the waiting-room glass (x)
const DAY = { time: 'day' }, MORN = { time: 'morning' }, EVE = { time: 'evening' };
const O = (focus, range = 6, extra = {}) => ({ focus, focusRange: range, bloom: 0.3, ...extra });
const JAM = [-14, 0, 6.8];                                       // the broken-down car in the traffic jam (faces +x)

const LIST = [
  // 1 — "The best mechanic in the city fixes any car in ten [seconds]," : in front of his garage on a packed street, arms crossed, the sign over him
  { at: (f, w) => { const pos = [9.0, 1.5, 3.1]; return { cam: camera(f, -30, L(1), { pos, tgt: aim([5.2, 1.4, 1.5], pos, 54, 0.5, 0.42), fov: 54 }, {}, {}, { push: [0, L(1), 0.18] }),
      state: { ...DAY, car: { hood: 0.4 } },
      chars: { otto: ch('otto', [5.4, 0, 1.6], [9.0, 3.1], { e: beat(f, [[0, { smug: 0.5, neutral: 0.5 }], [F(10), { smug: 1 }]]), a: ['cross', 'cross'], faceCam: 0.7, wink: f > F(11) && f < F(11) + 12, hl: hop(f, F(10), 0.04) }) },
      opts: O(4.8, 8), sun: [5, 0, 1.6, 14] }; } },
  // 2 — "and his customers refuse to [pay] him." : the customer folds his arms, nose up, invoice held away
  { at: (f, w) => { const pos = [3.2, 1.5, 4.6]; return { cam: camera(f, L(1), L(2), { pos, tgt: aim([2.5, 1.4, 1.2], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [2, 0.5, 2] }),
      state: { ...DAY, car: { hood: 0.4 } },
      chars: { gerald: ch('gerald', [2.5, 0, 1.2], [6, 1.6], { e: beat(f, [[0, { suspicious: 0.75, stern: 0.25 }], [F(15), { disgusted: 0.5, stern: 0.5 }]]), a: ['down', 'cross'], faceCam: 0.5, tl: -6 }),
        otto: ch('otto', [4.6, 0, 0.5], [2.5, 1.2], { e: { neutral: 0.5, confused: 0.5 }, a: ['present', 'down'], p: { R: 'invoice' }, small: true }) },
      opts: O(3.6, 6), sun: [3, 0, 1.2, 14] }; } },
  // 3 — "Dead [battery]? Ten seconds." : one touch on the battery terminal with the ratchet: done; he steps back, wrench spun
  { at: (f, w) => { const pos = [2.4, 1.55, -1.2]; return { cam: camera(f, L(2), L(3), { pos, tgt: aim([BAY.x + 0.4, 1.3, BAY.z + 3.3], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [-2, 1, 3] }),
      state: { ...DAY, car: { hood: 1, bolt: clamp((f - F(20)) / 8) } },
      chars: { otto: ch('otto', OT, [BAY.x + 0.6, BAY.z + 1.8], { e: beat(f, [[0, { determined: 1 }], [F(21), { smug: 1 }]]), a: f < F(21) ? ['down', 'hold'] : ['hip', 'up'], faceCam: f > F(21) ? 0.7 : 0.3, hl: hop(f, F(21), 0.05) }) },
      opts: O(3.0, 5), sun: [BAY.x, 0, BAY.z + 3, 12] }; } },
  // 4 — "Leaking [radiator]? Ten seconds." : from inside the engine bay looking up at him: a twist of the cap, a thumbs-up
  { at: (f, w) => { const pos = [BAY.x + 2.2, 1.0, BAY.z + 2.5]; return { cam: camera(f, L(3), L(4), { pos, tgt: aim([OT[0], 1.3, OT[2]], pos, 58, 0.5, 0.42), fov: 58, near: 0.05 }, { pos: [0.5, 0.4, 0.6] }, {}, { driftMax: 0.1 }),
      state: { ...DAY, car: { hood: 1 } },
      chars: { otto: ch('otto', OT, [BAY.x + 2.2, BAY.z + 2.5], { e: beat(f, [[0, { determined: 0.75, neutral: 0.25 }], [F(25), { smug: 1 }]]), a: f < F(25) ? ['hold', 'down'] : ['up', 'hip'], faceCam: 0.6, wink: f > F(26) && f < F(26) + 10 }) },
      opts: O(1.6, 3), sun: [BAY.x, 0, BAY.z + 3, 10] }; } },
  // 5 — "Blown engine in a rush-hour traffic [jam]? Ten seconds," : the street jammed solid, one car smoking; he's at its hood
  { at: (f, w) => { const pos = [-6.5, 2.6, 2.4]; return { cam: camera(f, L(4), L(5), { pos, tgt: aim([-11.2, 1.0, 6.8], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [6, 3, 2] }),
      state: { ...DAY, traffic: true, jam: { hood: 1, smoke: clamp(1 - (f - F(35)) / 14) } },
      chars: { otto: ch('otto', [-11.0, 0, 7.6], [-12, 6.8], { e: beat(f, [[0, { determined: 1 }], [F(36), { smug: 1 }]]), a: f < F(35) ? ['hold', 'down'] : ['hip', 'up'], faceCam: f > F(35) ? 0.6 : 0.2 }) },
      opts: O(6.4, 8), sun: [-11, 0, 7, 16] }; } },
  // 6 — "and he's already eating [lunch]." : outside the diner on the bench, a fat sandwich, perfectly calm
  { at: (f, w) => { const pos = [29.6, 1.3, 4.2]; return { cam: camera(f, L(5), L(6), { pos, tgt: aim([31.4, 1.25, 1.2], pos, 52, 0.5, 0.42), fov: 52 }, { pos: [-3, 1, 1] }),
      state: { ...DAY },
      chars: { otto: ch('otto', [31.4, 0, 1.3], [29.6, 4.2], { e: beat(f, [[0, { happy: 0.5, smug: 0.5 }], [F(40), { dreamy: 0.5, happy: 0.5 }]]), a: ['hold', 'down'], p: { R: 'sandwich' }, faceCam: 0.7, vis: Math.floor(f / 6) % 2 ? 'O' : undefined }) },
      opts: O(3.4, 6), sun: [31, 0, 1.2, 12] }; } },
  // 7 — "Then he hands over the [bill]." : at the bay door, he holds out the invoice
  { at: (f, w) => { const pos = [3.9, 1.5, 5.3]; return { cam: camera(f, L(6), L(7), { pos, tgt: aim([3.9, 1.35, 1.0], pos, 52, 0.5, 0.42), fov: 52 }, { pos: [2, 1, 2] }),
      state: { ...DAY, car: { hood: 0 } },
      chars: { otto: ch('otto', [4.6, 0, 0.9], [3.2, 1.1], { e: { smug: 0.5, neutral: 0.5 }, a: ['present', 'hip'], p: { R: 'invoice' }, faceCam: 0.4 }),
        gerald: ch('gerald', [3.2, 0, 1.1], [4.6, 0.9], { e: { suspicious: 0.5, neutral: 0.5 }, a: ['down', 'down'], p: {}, faceCam: 0.3 }) },
      opts: O(3.6, 6), sun: [4, 0, 1, 12] }; } },
  // 8 — "[$50]." : the A-frame board on the sidewalk: ANY FIX $50, DONE IN 10 SECONDS
  { at: (f, w) => { const pos = [11.6, 1.1, 3.4]; return { cam: camera(f, L(7), L(8), { pos, tgt: [12.6, 0.75, 1.6], fov: 44 }, { pos: [-1, 0.4, 1] }),
      state: { ...DAY, price: { v: 50 } }, chars: {}, opts: O(2.0, 4) }; } },
  // 9 — "A customer [squints]." : his eyes narrow to slits over the invoice
  { at: (f, w) => { const pos = [3.9, 1.55, 3.2]; return { cam: camera(f, L(8), L(9), { pos, tgt: aim([3.2, 1.5, 1.1], pos, 46, 0.5, 0.38), fov: 46 }, { pos: [1, 0.3, 1] }, {}, { driftMax: 0.1 }),
      state: { ...DAY }, chars: { gerald: ch('gerald', [3.2, 0, 1.1], [3.9, 3.2], { e: { suspicious: 1 }, a: ['down', 'hold'], faceCam: 0.8, look: [0, 0.2], hl: hop(f, F(50), 0.03) }) },
      opts: O(2.2, 4), sun: [3.2, 0, 1.1, 10] }; } },
  // 10 — "Fifty dollars for ten [seconds]?" : he waves the invoice, outraged
  { at: (f, w) => { const pos = [4.5, 1.5, 3.8]; return { cam: camera(f, L(9), L(10), { pos, tgt: aim([3.2, 1.45, 1.1], pos, 50, 0.48, 0.4), fov: 50 }, { pos: [-1, 0.3, 1] }),
      state: { ...DAY }, chars: { gerald: ch('gerald', [3.2, 0, 1.1], [4.6, 0.9], { e: beat(f, [[0, { angry: 0.5, surprised: 0.5 }], [F(54), { angry: 1 }]]), a: Math.floor(f / 6) % 2 ? ['up', 'hip'] : ['point', 'hip'], talk: [51, 54], faceCam: 0.55, hl: hop(f, F(54), 0.05) }) },
      opts: O(2.8, 4), sun: [3.2, 0, 1.1, 10] }; } },
  // 11 — "He tries to explain that it took ten [years] ... Nobody cares." : he explains with both hands; the customer turns away, bored
  { at: (f, w) => { const pos = [3.9, 1.5, 5.4]; return { cam: camera(f, L(10), L(11), { pos, tgt: aim([3.8, 1.4, 1.0], pos, 52, 0.5, 0.42), fov: 52 }, { pos: [2, 1, 2] }),
      state: { ...DAY },
      chars: { otto: ch('otto', [4.6, 0, 0.9], [3.2, 1.1], { e: beat(f, [[0, { determined: 0.5, hopeful: 0.5 }], [F(74), { sad: 0.5, tired: 0.5 }]]), a: f < F(74) ? (Math.floor(f / 8) % 2 ? ['present', 'present'] : ['up', 'present']) : ['shrug', 'shrug'], faceCam: 0.4 }),
        gerald: ch('gerald', [3.2 - Math.max(0, f - F(73)) / 30 * 0.9, 0, 1.1], f < F(73) ? [4.6, 0.9] : [-5, 1.5], { e: f < F(74) ? { tired: 0.75, neutral: 0.25 } : { smug: 0.5, tired: 0.5 }, a: ['down', 'hold'], l: f > F(73) ? steps(f, 10) : 'stand', faceCam: 0.3 }) },
      opts: O(3.8, 6), sun: [4, 0, 1, 12] }; } },
  // 12 — "Soon, the reviews start rolling in [online]." : over the kid's shoulder: the phone, one-star reviews dropping in
  { at: (f, w) => { const pos = [-3.0, 1.18, 2.2]; const n = 1 + Math.floor(clamp((f - L(11)) / (L(12) - L(11) - 6)) * 3.99);
    return { cam: camera(f, L(11), L(12), { pos, tgt: [-3.0, 1.05, 1.82], fov: 40, near: 0.02 }, { pos: [0.1, 0.1, 0.2] }, {}, { driftMax: 0.02, pushMax: 0.05 }),
      state: { ...DAY, phone: { pos: [-3.0, 1.05, 1.8], rot: [-0.15, 0, 0], mode: 'bad', n } }, chars: {}, opts: O(0.4, 2, { dof: 0.5 }) }; } },
  // 13 — "One [star]. Barely touched it. Did nothing." : back in his bay he reads them, crestfallen; one gold star hangs over him
  { at: (f, w) => { const pos = [2.6, 1.6, -1.0]; return { cam: camera(f, L(12), L(13), { pos, tgt: aim([BAY.x, 1.55, BAY.z + 4.1], pos, 50, 0.5, 0.4), fov: 50 }, { pos: [-1, 0.3, 1] }),
      state: { ...DAY, car: { hood: 0 }, stars: [[BAY.x + 0.64, 2.4, BAY.z + 4.1, F(84)]] },
      chars: { otto: ch('otto', [BAY.x, 0, BAY.z + 4.1], [2.6, -1.0], { e: beat(f, [[0, { confused: 0.5, sad: 0.5 }], [F(86), { sad: 1 }]]), a: ['down', 'phone'], p: { R: 'phone_review' }, faceCam: 0.6, tl: -5 }) },
      opts: O(3.0, 5) }; } },
  // 14 — "Meanwhile, his apprentice at the shop [next] door fixes the same car in three hours." : the camera slides next door: two garages side by side; he's buried in an engine
  { at: (f, w) => { const u_ = clamp((f - L(13) + 4) / 44), k = u_ * u_ * (3 - 2 * u_); const pos = [lerp(9.0, 18.4, k), 1.75, lerp(5.6, 3.4, k)]; return { cam: camera(f, L(13), L(14), { pos, tgt: aim([lerp(9.0, BN[0], k), 1.2, lerp(-1.0, BN[2], k)], pos, 52, 0.5, 0.45), fov: 52 }, {}, {}, { noPush: true }),
      state: { ...DAY, car: { hood: 0 }, car2Hood: 1 },
      chars: { benny: ch('benny', BN, [BAYB.x, BAYB.z], { e: { determined: 0.5, tired: 0.5 }, a: Math.floor(f / 9) % 2 ? ['hold', 'down'] : ['hold', 'up'], ln: -10, faceCam: 0.2 }),
        otto: ch('otto', [12.6, 0, 0.6], [19, -1], { e: { confused: 0.5, suspicious: 0.5 }, a: ['cross', 'cross'], small: true }) },
      opts: O(8, 8), sun: [16, 0, -2, 18] }; } },
  // 15 — "He [sweats]. He sighs." : close: sweat running down, a long sigh
  { at: (f, w) => { const pos = [BN[0] - 0.9, 1.65, BN[2] + 2.2]; return { cam: camera(f, L(14), L(15), { pos, tgt: aim([BN[0], 1.7, BN[2]], pos, 48, 0.5, 0.36), fov: 48 }, { pos: [1, 0.3, 1] }),
      state: { ...DAY, car2Hood: 1, drops: [[BN[0] + 0.05, 2.0, BN[2] + 0.2, F(105)]] },
      chars: { benny: ch('benny', BN, [BN[0] - 0.9, BN[2] + 2.2], { e: beat(f, [[0, { tired: 0.75, determined: 0.25 }], [F(107), { tired: 1 }]]), a: f > F(107) ? ['droop', 'droop'] : ['down', 'hold'], blink: f > F(107) && f < F(107) + 14 ? 1 : undefined, vis: f > F(107) ? 'O' : undefined, faceCam: 0.7, tl: f > F(107) ? -6 : 0, hl: f > F(107) ? -0.04 : 0 }) },
      opts: O(2.2, 4) }; } },
  // 16 — "He drops a wrench on his [foot]." : clang: he hops on one leg, the wrench on the floor, a star of pain
  { at: (f, w) => { const pos = [BN[0] + 2.0, 1.2, BN[2] + 2.4]; return { cam: camera(f, L(15), L(16), { pos, tgt: aim([BN[0], 1.2, BN[2]], pos, 54, 0.5, 0.45), fov: 54 }, { pos: [-1, 0.5, 1] }),
      state: { ...DAY, car2Hood: 1, stars: f > F(114) ? [[BN[0] + 0.62, 0.45, BN[2] + 0.4, F(114)]] : [] },
      chars: { benny: ch('benny', BN, [BN[0] + 2.0, BN[2] + 2.4], { e: f < F(114) ? { surprised: 1 } : { scared: 0.5, angry: 0.5 }, a: f < F(114) ? ['hold', 'down'] : ['up', 'fists'], p: f < F(114) ? undefined : {}, hl: f > F(114) ? Math.abs(Math.sin((f - F(114)) / 5)) * 0.14 : 0, l: f > F(114) ? 'walk' : 'stand', faceCam: 0.7, grit: f > F(114) }) },
      opts: O(2.6, 4) }; } },
  // 17 — "The customers bring him coffee. Donuts. A tip. A [hug]." : the crowd showers him: a coffee, a donut box, a hug
  { at: (f, w) => { const pos = [BN[0] - 1.2, 1.5, BN[2] + 4.0]; return { cam: camera(f, L(16), L(17), { pos, tgt: aim([BN[0] - 0.3, 1.3, BN[2] + 0.4], pos, 56, 0.5, 0.42), fov: 56 }, { pos: [2, 1, 2] }),
      state: { ...DAY, car2Hood: 1 },
      chars: { benny: ch('benny', BN, [BN[0] - 1.2, BN[2] + 4], { e: beat(f, [[0, { surprised: 0.5, happy: 0.5 }], [F(124), { delighted: 1 }]]), a: f > F(124) ? ['up', 'up'] : ['down', 'hold'], p: {}, faceCam: 0.6, hl: hop(f, F(125), 0.08) }),
        rhea: ch('rhea', [BN[0] - 1.3, 0, BN[2] + 0.7], [BN[0], BN[2]], { e: { happy: 1 }, a: ['present', 'down'], small: true }),
        milo: ch('milo', [BN[0] + 1.0, 0, BN[2] + 0.9], [BN[0], BN[2]], { e: { delighted: 1 }, a: ['present', 'down'], p: { R: 'donutbox' }, small: true }),
        maude: ch('maude', [BN[0] + 0.55, 0, BN[2] - 0.35], [BN[0], BN[2]], { e: { happy: 0.5, dreamy: 0.5 }, a: f > F(124) ? ['wave', 'wave'] : ['down', 'hold'], small: true }) },
      opts: O(3.8, 6) }; } },
  // 18 — "He watches, [stunned]." : from his own bay he stares next door, jaw open
  { at: (f, w) => { const pos = [10.6, 1.6, 2.4]; return { cam: camera(f, L(17), L(18), { pos, tgt: aim([12.6, 1.55, -0.4], pos, 50, 0.5, 0.4), fov: 50 }, { pos: [-1, 0.3, 1] }),
      state: { ...DAY, car2Hood: 1 }, chars: { otto: ch('otto', [12.6, 0, -0.4], [19, -2], { e: { surprised: 1 }, a: ['down', 'down'], faceCam: 0.4, vis: 'O', hl: hop(f, F(128), 0.05) }) },
      opts: O(2.8, 5) }; } },
  // 19 — "He's worse than me, and he gets paid [double]?" : he jabs a finger next door, outraged
  { at: (f, w) => { const pos = [11.4, 1.55, 2.8]; return { cam: camera(f, L(18), L(19), { pos, tgt: aim([12.6, 1.5, -0.4], pos, 48, 0.5, 0.38), fov: 48 }, { pos: [1, 0.3, 0.6] }),
      state: { ...DAY, car2Hood: 1 }, chars: { otto: ch('otto', [12.6, 0, -0.4], [19, -2], { e: beat(f, [[0, { angry: 0.5, confused: 0.5 }], [F(136), { angry: 1 }]]), a: ['point', 'hip'], talk: [129, 137], faceCam: 0.6, hl: hop(f, F(137), 0.05) }) },
      opts: O(2.6, 4) }; } },
  // 20 — "But it gets weirder. The next day, a car rolls in, [smoking]." : morning: the green car rolls into his bay trailing smoke
  { at: (f, w) => { const u = clamp((f - L(19)) / (L(20) - L(19) - 10)); const z = lerp(4.6, BAY.z + 0.2, E.outCubic ? E.outCubic(u) : u); const pos = [6.8, 1.9, 9.5];
    return { cam: camera(f, L(19), L(20), { pos, tgt: aim([BAY.x, 1.2, z - 0.5], pos, 54, 0.5, 0.45), fov: 54 }, { pos: [4, 2, 2] }),
      state: { ...MORN, car: { z, hood: 0, smoke: 1 } }, chars: {}, opts: O(7, 8), sun: [BAY.x, 0, 0, 20] }; } },
  // 21 — "A whole crowd [gathers] in the waiting room." : behind the glass they line up, faces pressed close
  { at: (f, w) => { const pos = [GL - 1.8, 1.5, WAIT.z + 2.6]; return { cam: camera(f, L(20), L(21), { pos, tgt: aim([GL + 1.4, 1.3, WAIT.z], pos, 56, 0.5, 0.42), fov: 56 }, { pos: [-1, 0.5, 2] }),
      state: { ...MORN, car: { hood: 1, smoke: 0.6 } },
      chars: { maude: ch('maude', [GL + 0.8, 0, WAIT.z - 1.4], [GL - 3, WAIT.z], { e: { scared: 0.5, hopeful: 0.5 }, a: ['cheeks', 'cheeks'], faceCam: 0.4 }),
        rhea: ch('rhea', [GL + 1.3, 0, WAIT.z + 0.1], [GL - 3, WAIT.z], { e: { suspicious: 0.5, tired: 0.5 }, a: ['down', 'hold'], faceCam: 0.3 }),
        milo: ch('milo', [GL + 0.7, 0, WAIT.z + 1.2], [GL - 3, WAIT.z], { e: { delighted: 1 }, a: ['down', 'phone'], p: { R: 'phone_review' }, faceCam: 0.3 }),
        gerald: ch('gerald', [GL + 1.9, 0, WAIT.z + 2.3], [GL - 3, WAIT.z], { e: { smug: 0.5, suspicious: 0.5 }, a: ['cross', 'cross'], p: {}, small: true }) },
      opts: O(3.6, 6) }; } },
  // 22 — "He already knows the [fix], so he doesn't touch it." : a sly smile, hands behind his back
  { at: (f, w) => { const pos = [BAY.x + 1.9, 1.6, BAY.z + 5.2]; return { cam: camera(f, L(21), L(22), { pos, tgt: aim([OT[0], 1.6, OT[2]], pos, 48, 0.5, 0.38), fov: 48 }, { pos: [1, 0.3, 1] }),
      state: { ...MORN, car: { hood: 1, smoke: 0.4 } }, chars: { otto: ch('otto', OT, [BAY.x, BAY.z], { e: beat(f, [[0, { smug: 0.75, neutral: 0.25 }], [F(163), { smug: 1 }]]), a: ['hip', 'hip'], faceCam: 0.75, wink: f > F(164) && f < F(164) + 14 }) },
      opts: O(2.4, 4) }; } },
  // 23 — "He stares at the engine. He [groans]." : he leans over the engine and groans like the world is ending; the crowd winces behind the glass
  { at: (f, w) => { const pos = [BAY.x - 1.6, 1.5, BAY.z + 5.4]; return { cam: camera(f, L(22), L(23), { pos, tgt: aim([OT[0], 1.4, OT[2]], pos, 54, 0.45, 0.42), fov: 54 }, { pos: [-1, 0.5, 1] }),
      state: { ...MORN, car: { hood: 1, smoke: 0.3 } },
      chars: { otto: ch('otto', OT, [BAY.x, BAY.z], { e: beat(f, [[0, { suspicious: 0.75, neutral: 0.25 }], [F(173), { sad: 0.75, scared: 0.25 }]]), a: f > F(173) ? ['cheeks', 'cheeks'] : ['chin', 'down'], ln: f > F(173) ? 8 : 4, vis: f > F(173) && f < F(173) + 20 ? 'O' : undefined, faceCam: 0.45 }),
        maude: ch('maude', [GL + 0.8, 0, WAIT.z - 1.4], [GL - 3, WAIT.z], { e: { scared: 1 }, a: ['cheeks', 'cheeks'], small: true }) },
      opts: O(3.0, 5) }; } },
  // 24 — "He squints, taps a [pipe], and mutters, 'Oh no. This one's bad.'" : squint, tap tap on a hose, a grave little shake
  { at: (f, w) => { const pos = [BAY.x + 1.9, 1.55, BAY.z + 5.7]; return { cam: camera(f, L(23), L(24), { pos, tgt: aim([OT[0], 1.5, OT[2]], pos, 48, 0.5, 0.4), fov: 48 }, { pos: [0.5, 0.3, 0.6] }),
      state: { ...MORN, car: { hood: 1, smoke: 0.2, tap: f > F(176) && f < F(178) + 8 } },
      chars: { otto: ch('otto', OT, [BAY.x, BAY.z], { e: beat(f, [[0, { suspicious: 1 }], [F(181), { sad: 0.5, scared: 0.5 }]]), a: f > F(176) && f < F(180) ? ['point', 'down'] : ['chin', 'down'], talk: [181, 185], faceCam: 0.65, tl: f > F(181) ? 6 * Math.sin((f - F(181)) / 4) : 0 }) },
      opts: O(2.4, 4) }; } },
  // 25 — "Ten minutes later, he tightens one [bolt]." : macro on the engine: one bolt, a quarter turn of the ratchet
  { at: (f, w) => { const b = [BAY.x + 0.15, 1.18, BAY.z + 0.2 + 1.71 + 0.1]; const pos = [b[0] + 0.45, b[1] + 0.42, b[2] + 0.55]; return { cam: camera(f, L(24), L(25), { pos, tgt: [b[0] + 0.12, b[1] + 0.08, b[2]], fov: 40, near: 0.02 }, {}, {}, { noPush: true, still: true }),
      state: { ...MORN, car: { hood: 1, bolt: clamp((f - F(191)) / 14) * 0.25 } }, chars: {}, opts: O(0.55, 1, { dof: 0.6 }) }; } },
  // 26 — "The owner wipes a [tear]. 'You poor thing.'" : she dabs her eyes with a lace hanky
  { at: (f, w) => { const pos = [BAY.x + 3.6, 1.45, BAY.z + 6.2]; return { cam: camera(f, L(25), L(26), { pos, tgt: aim([BAY.x + 2.2, 1.35, BAY.z + 4.4], pos, 48, 0.5, 0.4), fov: 48 }, { pos: [1, 0.3, 1] }),
      state: { ...MORN, car: { hood: 0.3 } }, chars: { maude: ch('maude', [BAY.x + 2.2, 0, BAY.z + 4.4], [OT[0], OT[2]], { e: { sad: 0.75, hopeful: 0.25 }, a: ['down', 'wipe'], talk: [198, 200], faceCam: 0.6, blink: f > F(195) && f < F(195) + 10 ? 1 : undefined, tl: -6 }),
        otto: ch('otto', OT, [BAY.x + 2.2, BAY.z + 4.4], { e: { tired: 0.75, smug: 0.25 }, a: ['droop', 'down'], small: true }) },
      opts: O(2.4, 5) }; } },
  // 27 — "She pays double, and leaves a five-star [review]." : her phone: five gold stars pop in, one by one
  { at: (f, w) => { const P = [BAY.x + 2.4, 1.2, BAY.z + 4.9]; const pos = [P[0], P[1] + 0.1, P[2] + 0.42]; return { cam: camera(f, L(26), L(27), { pos, tgt: P, fov: 40, near: 0.02 }, {}, {}, { noPush: true, still: true }),
      state: { ...MORN, phone: { pos: P, rot: [-0.2, 0, 0], mode: 'good', n: 1 + Math.floor(clamp((f - F(207)) / 20) * 2.99) }, stars: [0, 1, 2, 3, 4].map(k => [P[0], P[1] + 0.13, P[2] + 0.06, F(207) + k * 4]) }, chars: {}, opts: O(0.42, 1, { dof: 0.6 }) }; } },
  // 28 — "Wait. It was the same [fix]. Why pay more for the same thing?" : he turns to us, scratching his head, one eyebrow up
  { at: (f, w) => { const pos = [BAY.x + 0.9, 1.6, BAY.z + 7.3]; return { cam: camera(f, L(27), L(28), { pos, tgt: aim([OT[0], 1.6, OT[2] + 0.6], pos, 48, 0.5, 0.38), fov: 48 }, { pos: [0.5, 0.3, 1] }),
      state: { ...MORN, car: { hood: 1 } }, chars: { otto: ch('otto', [OT[0], 0, OT[2] + 0.6], [BAY.x + 0.9, BAY.z + 7.3], { e: beat(f, [[0, { confused: 1 }], [F(216), { suspicious: 0.5, confused: 0.5 }]]), a: ['down', 'scratch'], faceCam: 0.85, hl: hop(f, F(210), 0.04) }) },
      opts: O(2.4, 4) }; } },
  // 29 — "You see, people don't measure the [result]. They measure the effort they can see." : from the bay, through the glass: the crowd watching every groan
  { at: (f, w) => { const pos = [GL - 2.4, 1.45, WAIT.z - 1.2]; return { cam: camera(f, L(28), L(29), { pos, tgt: aim([GL + 1.0, 1.3, WAIT.z + 0.4], pos, 56, 0.5, 0.42), fov: 56 }, { pos: [-1, 0.5, 1] }),
      state: { ...MORN, car: { hood: 1 } },
      chars: { maude: ch('maude', [GL + 0.8, 0, WAIT.z - 0.9], [GL - 3, WAIT.z], { e: { hopeful: 0.75, sad: 0.25 }, a: ['wipe', 'down'], faceCam: 0.4 }),
        rhea: ch('rhea', [GL + 1.4, 0, WAIT.z + 0.4], [GL - 3, WAIT.z], { e: { suspicious: 0.5, happy: 0.5 }, a: ['down', 'hold'], faceCam: 0.3 }),
        milo: ch('milo', [GL + 0.7, 0, WAIT.z + 1.5], [GL - 3, WAIT.z], { e: { delighted: 1 }, a: ['down', 'phone'], p: { R: 'phone_review' }, faceCam: 0.3 }) },
      opts: O(3.2, 6) }; } },
  // 30 — "A fast fix looks like [nothing]," : his bay from the street: job done, he leans on the lift, idle, dreamy
  { at: (f, w) => { const pos = [BAY.x - 1.0, 1.45, BAY.z + 7.6]; return { cam: camera(f, L(29), L(30), { pos, tgt: aim([OT[0], 1.3, OT[2]], pos, 52, 0.5, 0.42), fov: 52 }, { pos: [0, 2, 3] }),
      state: { ...DAY, car: { hood: 0 }, car2Hood: 1 },
      chars: { otto: ch('otto', OT, [BAY.x - 1.0, BAY.z + 7.6], { e: f < F(242) ? { neutral: 0.5, smug: 0.5 } : { dreamy: 1 }, a: ['hip', 'hip'], faceCam: 0.6, tl: -4 }) },
      opts: O(4.6, 6) }; } },
  // 30b — "and a slow one looks like [work]." : next door, Benny drenched in sweat, still wrenching
  { at: (f, w) => { const pos = [BN[0] - 1.1, 1.5, BN[2] + 3.4]; return { cam: camera(f, L(30), L(31), { pos, tgt: aim([BN[0], 1.3, BN[2]], pos, 52, 0.5, 0.42), fov: 52 }, { pos: [1, 0.3, 1] }),
      state: { ...DAY, car2Hood: 1, drops: [[BN[0], 2.0, BN[2] + 0.2, F(244)], [BN[0] + 0.1, 2.05, BN[2] + 0.2, F(247)]] },
      chars: { benny: ch('benny', BN, [BN[0] - 1.1, BN[2] + 3.4], { e: { tired: 0.75, determined: 0.25 }, a: Math.floor(f / 8) % 2 ? ['hold', 'up'] : ['hold', 'down'], ln: -8, faceCam: 0.4 }) },
      opts: O(3.6, 5) }; } },
  // 31 — "One travel website once showed flight results [instantly], and people didn't trust them." : the waiting-room TV: results in 0.2 s; the nurse doesn't buy it
  { at: (f, w) => { const tv = [GL + 0.3, 2.4, WAIT.z + 1.0]; const pos = [GL + 4.1, 1.85, WAIT.z + 3.0]; return { cam: camera(f, L(31), L(32), { pos, tgt: aim([GL + 1.0, 1.95, WAIT.z + 0.8], pos, 52, 0.5, 0.42), fov: 52 }, { pos: [1, 0.3, 1] }),
      state: { ...MORN, tv: { mode: 'instant' } },
      chars: { rhea: ch('rhea', [GL + 1.8, 0, WAIT.z + 0.9], [GL + 0.3, WAIT.z + 1.0], { e: beat(f, [[0, { neutral: 0.5, suspicious: 0.5 }], [F(259), { suspicious: 1 }]]), a: ['down', 'hold'], faceCam: 0.5 }) },
      opts: O(1.8, 4) }; } },
  // 32 — "Then it added a [loading] bar that said 'searching hundreds of flights,' and trust went up, even though nothing else changed." : the bar crawls across; everyone nods, satisfied
  { at: (f, w) => { const tv = [GL + 0.3, 2.4, WAIT.z + 1.0]; const pos = [GL + 4.1, 1.85, WAIT.z + 3.2]; const p = clamp((f - F(266)) / (F(275) - F(266)));
    return { cam: camera(f, L(32), L(33), { pos, tgt: aim([GL + 1.0, 1.9, WAIT.z + 1.0], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [1, 0.3, 1] }),
      state: { ...MORN, tv: { mode: 'loading', p } },
      chars: { rhea: ch('rhea', [GL + 1.8, 0, WAIT.z + 0.9], [GL + 0.3, WAIT.z + 1.0], { e: f > F(276) ? { happy: 0.75, smug: 0.25 } : { hopeful: 1 }, a: ['down', 'hold'], faceCam: 0.4, hl: hop(f, F(277), 0.04) }),
        milo: ch('milo', [GL + 1.2, 0, WAIT.z + 1.6], [GL + 0.3, WAIT.z + 1.0], { e: f > F(276) ? { delighted: 1 } : { hopeful: 1 }, a: f > F(276) ? ['up', 'down'] : ['down', 'down'], p: {}, faceCam: 0.3, hl: hop(f, F(277) + 4, 0.06) }) },
      opts: O(2.0, 4) }; } },
  // 33 — "A month later, his bill is [100] dollars, and his shop has a three-week waiting list." : golden evening: $100 on the board, a line out the door
  { at: (f, w) => { const pos = [15.2, 1.7, 4.4]; return { cam: camera(f, L(33), L(34), { pos, tgt: aim([9.8, 1.25, 1.3], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [3, 2, 2] }),
      state: { ...EVE, price: { v: 100, wait: true }, car: { hood: 0 } },
      chars: { gerald: ch('gerald', [10.4, 0, 1.0], [5, 1.0], { e: { hopeful: 0.5, tired: 0.5 }, a: ['down', 'hold'], p: {} }),
        rhea: ch('rhea', [9.0, 0, 1.3], [5, 1.0], { e: { neutral: 1 }, a: ['down', 'hold'] }),
        maude: ch('maude', [7.7, 0, 1.0], [5, 1.0], { e: { happy: 1 }, a: ['down', 'down'] }),
        milo: ch('milo', [11.7, 0, 1.4], [5, 1.0], { e: { delighted: 1 }, a: ['down', 'phone'], p: { R: 'phone_review' } }) },
      opts: O(5.6, 8), sun: [10, 0, 1.4, 14] }; } },
  // 34 — "Fixing it took ten seconds. Getting paid took ten minutes of [groaning]." : leaning in his bay door, he groans for show, then winks
  { at: (f, w) => { const pos = [4.6, 1.6, 4.8]; return { cam: camera(f, L(34), TOTAL + 40, { pos, tgt: aim([3.8, 1.55, 0.6], pos, 50, 0.5, 0.38), fov: 50 }, { pos: [2, 1, 2] }, {}, { push: [L(34), TOTAL, 0.12] }),
      state: { ...EVE, price: { v: 100, wait: true }, car: { hood: 0 } },
      chars: { otto: ch('otto', [3.8, 0, 0.6], [4.6, 4.8], { e: beat(f, [[0, { smug: 0.75, happy: 0.25 }], [F(304), { sad: 0.5, tired: 0.5 }], [F(308), { smug: 1 }]]), a: f > F(304) && f < F(308) ? ['cheeks', 'cheeks'] : ['cross', 'cross'], vis: f > F(305) && f < F(308) ? 'O' : undefined, faceCam: 0.8, wink: f > F(309) && f < F(309) + 16, hl: hop(f, F(309), 0.05) }) },
      opts: O(4.2, 6), sun: [4, 0, 0.6, 12] }; } },
];
function L(i) { return LANDS[i]; }
const LANDS = [0, 12, 19, 23, 27, 37, 42, 48, 49, 52, 56, 76, 83, 90, 105, 109, 116, 126, 129, 138, 150, 158, 168, 175, 187, 193, 201, 210, 223, 237, 243, 250, 263, 284, 299].map((w, i) => (i ? F(w) : 0));
const withBeat = at => (f, w) => { const r = at(f, w); const k = r.chars && Object.keys(r.chars)[0]; if (k && !NODRIFT && !r.chars[k].noBeat && r.chars[k].l !== 'sit') r.chars[k] = { ...r.chars[k], hl: (r.chars[k].hl || 0) + VBEAT(f) }; return r; };
export const SHOTS = LIST.map((s, i) => ({ id: String(i + 1).padStart(2, '0'), ...s, at: withBeat(s.at), land: LANDS[i], from: i === 0 ? 0 : LANDS[i] - 9, to: i === LIST.length - 1 ? TOTAL - 1 : LANDS[i + 1] - 2 }));
export const THUMB = null;
export { WS, WE_, TEXT, words };
