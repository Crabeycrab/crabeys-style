// The shots of "The Song Inside the Slot Machine", locked to the user's narration take (Crabey's voice 2, used as sent).
// The camera moves with the narrator's voice (speeds up on fast phrases, holds still on pauses); characters react on
// every phrase; every fact gets a prop (the reference study in ../reference_study.md).
import * as THREE from 'three';
import { K, E, S, clamp, lerp, bounce, nod, blink, FPS } from './lib/anim.js';
import { ROAD, HALL, HERO, APT, SEC, LOOP, ROADY, ground } from './sets/world.js';

const WS = [0.0, 0.18, 0.42, 0.72, 1.0, 1.16, 1.52, 1.98, 2.44, 2.74, 2.98, 3.34, 3.58, 3.76, 4.12, 4.34, 5.36, 5.6, 5.9, 6.16, 6.62, 6.98, 7.26, 8.04, 8.24, 8.56, 8.8, 9.5, 9.62, 10.28, 10.38, 10.8, 11.06, 11.42, 11.9, 12.28, 13.2, 13.32, 13.56, 13.94, 14.8, 14.86, 15.02, 15.54, 15.74, 16.14, 16.96, 17.28, 17.5, 18.2, 18.34, 18.44, 18.58, 19.14, 19.38, 19.48, 19.64, 20.3, 20.48, 21.34, 21.42, 22.26, 22.36, 22.48, 22.78, 23.54, 23.66, 23.92, 24.08, 24.28, 24.96, 25.26, 25.46, 25.62, 26.18, 26.34, 26.52, 26.74, 27.04, 27.46, 27.7, 27.86, 28.16, 28.52, 28.82, 28.98, 29.16, 29.68, 30.1, 30.32, 30.64, 30.86, 31.06, 31.24, 31.4, 31.98, 32.06, 32.32, 32.5, 32.88, 33.12, 33.52, 33.72, 33.86, 34.12, 34.42, 34.68, 35.02, 35.28, 35.98, 36.22, 36.4, 36.52, 36.78, 36.92, 37.1, 37.2, 37.36, 37.54, 38.08, 38.28, 38.78, 39.16, 40.2, 40.86, 41.4, 41.96, 42.26, 42.64, 42.96, 43.26, 43.98, 44.2, 44.88, 44.96, 45.06, 45.68, 45.84, 46.12, 47.06, 47.18, 47.6, 47.88, 48.36, 49.12, 49.26, 49.46, 49.64, 49.86, 50.72, 50.9, 51.24, 51.84, 52.0, 52.32, 52.76, 53.18, 53.32, 53.48, 54.08, 54.3, 54.46, 54.62, 55.26, 55.54, 56.1, 56.5, 56.72, 56.94, 57.22, 57.44, 57.8, 58.94, 59.24, 59.4, 59.64, 59.82, 60.02, 60.28, 60.38, 60.7, 61.16, 61.36, 61.5, 61.64, 61.96, 62.34, 62.92, 63.02, 63.52, 63.64, 63.86, 64.18, 64.72, 64.98, 65.56, 65.7, 65.96, 66.24, 66.4, 66.62, 66.9, 67.16, 67.34, 67.56, 68.14, 68.32, 68.56, 68.82, 69.12, 69.56, 69.84, 70.5, 70.62, 70.74, 70.96, 71.18, 71.4, 72.08, 72.24, 72.34, 72.48, 72.68, 73.18, 73.3, 73.48, 74.1, 74.34, 74.5, 74.68, 75.46, 75.64, 75.84, 76.02, 76.32, 76.72, 77.18, 77.96, 78.04, 78.34, 78.56, 79.16, 79.52, 80.1, 80.44, 81.08, 81.22, 81.58, 82.04, 82.34, 82.78, 83.26, 83.66, 84.5, 84.5, 84.76, 84.9, 85.2, 85.58, 85.8, 86.08, 86.28, 87.14, 87.28, 88.02, 88.2, 89.16, 89.34, 90.08, 90.18, 90.56, 90.98, 91.28, 91.5, 92.14, 92.2, 92.54, 92.9];
const WE_ = [0.18, 0.42, 0.72, 1.0, 1.16, 1.52, 1.98, 2.44, 2.74, 2.98, 3.34, 3.58, 3.76, 4.12, 4.34, 4.76, 5.6, 5.9, 6.16, 6.62, 6.98, 7.26, 7.62, 8.24, 8.56, 8.8, 9.08, 9.62, 10.04, 10.38, 10.8, 11.06, 11.42, 11.9, 12.28, 12.78, 13.32, 13.56, 13.94, 14.38, 14.86, 15.02, 15.54, 15.74, 16.14, 16.58, 17.28, 17.5, 17.96, 18.34, 18.44, 18.58, 18.88, 19.38, 19.48, 19.64, 20.08, 20.48, 21.16, 21.42, 21.76, 22.36, 22.48, 22.78, 23.3, 23.66, 23.92, 24.08, 24.28, 24.64, 25.26, 25.46, 25.62, 26.0, 26.34, 26.52, 26.74, 27.04, 27.46, 27.7, 27.86, 28.16, 28.52, 28.82, 28.98, 29.16, 29.68, 30.1, 30.32, 30.64, 30.86, 31.06, 31.24, 31.4, 31.68, 32.06, 32.32, 32.5, 32.88, 33.12, 33.4, 33.72, 33.86, 34.12, 34.42, 34.68, 35.02, 35.28, 35.8, 36.22, 36.4, 36.52, 36.78, 36.92, 37.1, 37.2, 37.36, 37.54, 37.8, 38.28, 38.78, 39.16, 39.7, 40.4, 41.02, 41.68, 42.26, 42.64, 42.96, 43.26, 43.6, 44.2, 44.58, 44.96, 45.06, 45.68, 45.84, 46.12, 46.76, 47.18, 47.6, 47.88, 48.36, 48.8, 49.26, 49.46, 49.64, 49.86, 50.28, 50.9, 51.24, 51.66, 52.0, 52.32, 52.62, 53.18, 53.32, 53.48, 53.76, 54.3, 54.46, 54.62, 54.92, 55.54, 56.1, 56.5, 56.72, 56.94, 57.22, 57.44, 57.8, 58.32, 58.94, 59.4, 59.64, 59.82, 60.02, 60.28, 60.38, 60.7, 60.92, 61.36, 61.5, 61.64, 61.96, 62.34, 62.64, 63.02, 63.24, 63.64, 63.86, 64.18, 64.72, 64.98, 65.32, 65.7, 65.96, 66.24, 66.4, 66.62, 66.9, 67.16, 67.34, 67.56, 67.9, 68.32, 68.56, 68.82, 69.12, 69.56, 69.84, 70.16, 70.62, 70.74, 70.96, 71.18, 71.4, 71.84, 72.24, 72.34, 72.48, 72.68, 73.0, 73.3, 73.48, 74.1, 74.34, 74.5, 74.68, 75.14, 75.64, 75.84, 76.02, 76.32, 76.72, 77.18, 77.62, 78.04, 78.34, 78.56, 78.88, 79.52, 79.78, 80.44, 80.8, 81.22, 81.58, 82.04, 82.34, 82.78, 83.26, 83.66, 84.16, 84.5, 84.76, 84.9, 85.2, 85.58, 85.8, 86.08, 86.28, 86.76, 87.28, 87.6, 88.2, 88.76, 89.34, 89.74, 90.18, 90.56, 90.98, 91.28, 91.5, 91.76, 92.2, 92.54, 92.9, 93.18];
const TEXT = ["A", "man", "walks", "into", "a", "casino", "and", "realizes", "the", "slot", "machines", "are", "just", "songs", "on", "repeat.", "Everyone", "else", "sees", "flashing", "lights", "and", "luck.", "He", "sees", "a", "pattern.", "For", "weeks,", "he", "watches", "and", "records", "spin", "after", "spin.", "The", "other", "gamblers", "laugh.", "Is", "he", "gambling", "or", "taking", "notes?", "Slots", "are", "random,", "one", "of", "them", "says.", "That's", "the", "whole", "point.", "He", "shrugs.", "Hum", "along.", "But", "it", "gets", "weirder.", "He", "takes", "the", "numbers", "home,", "crunches", "them", "for", "nights,", "and", "builds", "a", "small", "program", "for", "his", "phone.", "It", "tells", "him", "the", "exact", "moment", "a", "machine", "is", "about", "to", "pay", "out.", "He", "can't", "be", "everywhere", "at", "once,", "so", "he", "sends", "10", "men", "to", "40", "machines,", "each", "with", "a", "phone", "in", "the", "palm", "of", "his", "hand.", "The", "jackpots", "start", "rolling.", "Win!", "Win!", "Win!", "The", "staff", "scratch", "their", "heads.", "Days", "pass,", "and", "the", "casino's", "books", "look", "strange.", "The", "machines", "are", "bleeding", "money.", "They", "pull", "the", "camera", "footage.", "Tape", "after", "tape.", "The", "same", "men,", "standing", "at", "a", "slot,", "staring", "at", "a", "phone,", "waiting.", "Then", "pressing", "the", "button", "at", "the", "perfect", "second.", "Wait.", "A", "machine", "is", "supposed", "to", "run", "on", "luck.", "How", "can", "a", "phone", "predict", "it?", "You", "see,", "a", "slot", "machine", "can't", "make", "luck.", "It", "follows", "a", "list", "of", "numbers", "made", "by", "a", "formula.", "A", "loop", "that", "looks", "random,", "but", "isn't.", "Think", "of", "a", "song", "on", "repeat.", "If", "you", "know", "the", "melody,", "you", "know", "exactly", "when", "the", "chorus", "drops.", "He", "heard", "the", "chorus", "before", "anyone", "else.", "The", "police", "show", "up.", "Phone's", "taken.", "Handcuffs", "on.", "The", "casino", "fixes", "its", "machines.", "But", "somewhere", "tonight,", "a", "few", "are", "still", "playing", "the", "same", "old", "song.", "Ten", "men.", "Forty", "machines.", "One", "song.", "A", "machine", "never", "runs", "on", "luck.", "It", "runs", "on", "math."];

// ---- voice drive: per-frame camera speed built from the narration's word timings (measured on the reference short:
// each spoken phrase is one camera pulse that speeds up into the phrase and eases out at its end; pauses hold still)
const PHR = (() => { const r = []; let a = 0; for (let i = 0; i < TEXT.length; i++) { const last = i === TEXT.length - 1; const gap = last ? 1 : WS[i + 1] - WE_[i];
  if (last || gap >= 0.12 || /[.,?!]$/.test(TEXT[i])) { const chars = TEXT.slice(a, i + 1).join('').length; r.push({ s: WS[a], e: WE_[i], rate: chars / Math.max(0.25, WE_[i] - WS[a]) }); a = i + 1; } } return r; })();
const VMEAN = PHR.reduce((x, p) => x + p.rate, 0) / PHR.length;
const VCUM = (() => { const n = 2900, v = new Float32Array(n), c = new Float32Array(n + 1);
  for (const p of PHR) { const f0 = p.s * 30, f1 = p.e * 30, sp = Math.pow(p.rate / VMEAN, 1.3);
    for (let f = Math.floor(f0); f <= Math.ceil(f1); f++) { const u = clamp((f - f0) / Math.max(1, f1 - f0)); if (f >= 0 && f < n) v[f] = Math.max(v[f], sp * Math.pow(Math.sin(Math.PI * u), 1.6)); } }
  for (let f = 0; f < n; f++) c[f + 1] = c[f] + v[f]; return c; })();
const VD = f => { const a = Math.max(0, Math.min(2899, Math.floor(f))), t = f - Math.floor(f); return VCUM[a] + (VCUM[a + 1] - VCUM[a]) * clamp(t); };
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
export const TOTAL = 2807;                                       // 93.57 s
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
const HZ = HERO.map(h => h.z), SX = 2.35, LX = -2.35;               // the three detailed machines (right bank); where a player stands at a machine
const SCR = n => [3.11, 1.44, HZ[n]];                              // a detailed machine's screen
const BTN = n => [3.05, 1.06, HZ[n] + 0.2];                        // its SPIN button
const AY = APT.y, sx = (x, z) => [SEC.x + x, 0, SEC.z + z], lp = (x, y, z) => [LOOP.x + x, y, LOOP.z + z];
const STREET = { time: 'street' }, HALLS = { time: 'hall' };
const O = (focus, range = 8, extra = {}) => ({ focus, focusRange: range, bloom: 0.45, bloomThreshold: 1.45, ...extra });
const spinN = (f0, len, to, from) => ({ f0, stops: [f0 + len, f0 + len + 6, f0 + len + 12], to, from: from || [2, 5, 1] });
const cyc = (f, f0, per) => f0 + per * Math.floor(Math.max(0, f - f0) / per);   // start of the current repeating spin
const ringAt = f => -2 * PI * (10 / 24) + (F(228) - f) / 30 * 0.9;              // the loop turns so the chorus reaches the pointer on "drops"
const CCTV = { tint: [0.82, 1.06, 0.92], sat: 0.22, contrast: 1.18, lift: [0.02, 0.04, 0.03], vig: 0.45, exposure: 1.05 };

const LIST = [
  // 1 — "A man walks into a [casino]" : night street, the camera glides down out of the neon onto the wet sidewalk as Ilya walks to the doors
  { at: (f, w) => { const k = VK(f, 0, L(1) - 4); const x = Math.min(-1.0, -7.5 + f / 30 * 1.45); const pos = [lerp(9, 4.6, k), lerp(9.5, 2.3, k), lerp(19, 12.2, k)];
    return { cam: camera(f, -30, L(1), { pos, tgt: aim([x + 0.8, 1.2, 2.6], pos, 58, 0.5, 0.42), fov: 58 }, {}, {}, { noPush: true, driftMax: 0.4 }),
      state: { ...STREET, doors: clamp((f - 38) / 20) },
      chars: { ilya: ch('ilya', [x, 0, 2.7], f < 44 ? [x + 5, 2.7] : [0, -2], { l: f < 44 ? steps(f, 9) : 'stand', hl: f < 44 ? stepBob(f, 9) : 0, e: beat(f, [[0, { determined: 0.5, smug: 0.5 }], [30, { smug: 1 }]]), a: ['down', 'hold'], small: true }) },
      opts: O(11, 14), sun: [0, 0, 3, 20] }; } },
  // 2 — "and [realizes] the slot machines are just songs on repeat." : the long aisle; little notes float out of every machine; he hears them
  { at: (f, w) => { const pos = [-0.5, 1.5, -4.6]; const n = (x, z, f0) => [x, 1.55, z, f0, 'note', 3, 0.9, 46];
    return { cam: camera(f, L(1), L(2), { pos, tgt: aim([0.2, 1.4, -8.6], pos, 56, 0.5, 0.4), fov: 56 }, { pos: [3, 2.5, 8] }),
      state: { ...HALLS, notes: [n(2.85, -10.5, F(9)), n(-2.85, -12.1, F(10)), n(2.85, -15.3, F(12)), n(-2.85, -7.2, F(13)), n(2.85, -6.4, F(14)), n(-2.85, -16.4, F(15)), n(2.85, -19, F(15) + 6)] },
      chars: { ilya: ch('ilya', [0.2, 0, -8.6], beat(f, [[0, [0, -2]], [F(9), [3, -10]], [F(12), [-3, -12]], [F(14), [0, -2]]]), { e: beat(f, [[0, { suspicious: 0.5, neutral: 0.5 }], [F(7), { surprised: 1 }], [F(13), { dreamy: 0.75, smug: 0.25 }]]), a: f > F(13) ? ['down', 'chin'] : ['down', 'hold'], faceCam: 0.3 }) },
      opts: O(4.2, 9) }; } },
  // 3 — "Everyone else sees [flashing] lights and luck." : the neighbours at their machines, faces lit by the screens, lamps flashing
  { at: (f, w) => { const pos = [-1.4, 1.45, -17.4]; return { cam: camera(f, L(2), L(3), { pos, tgt: aim([2.3, 1.35, -14.4], pos, 54, 0.5, 0.42), fov: 54 }, { pos: [-1, 1, 5] }),
      state: { ...HALLS, heroes: [null, { spin: spinN(F(16) - 6, 18, [4, 4, 4]), flash: F(19) }, { spin: spinN(cyc(f, F(16), 26), 14, [(Math.floor(f / 26) * 3) % 8, 2, 6]) }], notes: [[2.9, 1.5, HZ[1], F(19), 'note', 3, 0.8, 40]] },
      chars: { sal: ch('sal', [SX, 0, HZ[1]], [3.25, HZ[1]], { e: beat(f, [[0, { hopeful: 1 }], [F(19), { delighted: 1 }]]), a: f > F(19) ? ['up', 'up'] : ['hold', 'down'], hl: hop(f, F(19) + 2, 0.12), faceCam: 0.45, vis: f > F(19) ? 'O' : undefined }),
        pruitt: ch('pruitt', [SX, 0, HZ[2]], [3.25, HZ[2]], { e: { hopeful: 0.5, determined: 0.5 }, a: ['down', 'hold'], faceCam: 0.4, tl: 4 * Math.sin(f / 9) }) },
      opts: O(3.6, 6) }; } },
  // 4 — "He sees a [pattern]." : from inside the glass of his machine: his eyes narrow; the numbers rise off the reels in a wave
  { at: (f, w) => { const pos = [2.78, 1.6, -12.55]; return { cam: camera(f, L(3), L(4), { pos, tgt: aim([SX, 1.62, HZ[0]], pos, 50, 0.5, 0.36), fov: 50 }, { pos: [-1.5, 0.3, 1] }, {}, { driftMax: 0.15, pushMax: 0.25 }),
      state: { ...HALLS, heroes: [{ spin: spinN(F(23) - 8, 14, [3, 7, 2]) }], notes: [[2.95, 1.45, HZ[0] + 0.1, F(24), 'num', 6, 0.7, 44], [2.95, 1.6, HZ[0] - 0.2, F(25), 'num', 4, 0.6, 40]] },
      chars: { ilya: ch('ilya', [SX, 0, HZ[0]], [3.25, HZ[0]], { e: beat(f, [[0, { suspicious: 0.75, neutral: 0.25 }], [F(26), { smug: 0.5, determined: 0.5 }]]), a: ['down', 'hold'], look: [0.1, -0.05], noRim: false }) },
      opts: O(0.8, 2.5, { dof: 1 }) }; } },
  // 5 — "For [weeks], he watches and records spin after spin." : spin after spin, his pencil going; the camera dollies past along the aisle
  { at: (f, w) => { const pos = [0.4, 1.55, -15.2]; const s0 = cyc(f, F(27), 22); return { cam: camera(f, L(4), L(5), { pos, tgt: aim([SX, 1.3, HZ[0]], pos, 52, 0.48, 0.42), fov: 52 }, { pos: [-2, 0.4, -3] }),
      state: { ...HALLS, heroes: [{ spin: spinN(s0, 12, [(s0 / 22 * 3) % 8, (s0 / 22 * 5 + 1) % 8, (s0 / 22 * 7 + 2) % 8]) }], notes: [[2.9, 1.5, HZ[0], s0 + 14, 'num', 2, 0.5, 26]] },
      chars: { ilya: ch('ilya', [SX, 0, HZ[0]], [3.25, HZ[0]], { e: { determined: 0.75, neutral: 0.25 }, a: Math.floor(f / 6) % 2 ? ['hold', 'hold'] : ['chin', 'hold'], faceCam: 0.35, look: [0.15, 0.1] }) },
      opts: O(3.8, 6) }; } },
  // 6 — "The other gamblers [laugh]." : in a row down the bank: the old lady and the big man double up laughing, he keeps writing
  { at: (f, w) => { const pos = [0.5, 1.5, -18.0]; return { cam: camera(f, L(5), L(6), { pos, tgt: aim([2.2, 1.25, -13.6], pos, 52, 0.5, 0.42), fov: 52 }, { pos: [2, 1, 2] }),
      state: { ...HALLS, heroes: [{ sym: [3, 5, 2] }, { sym: [1, 6, 0] }, { sym: [2, 2, 5] }] },
      chars: { pruitt: ch('pruitt', [SX, 0, HZ[2]], [SX, HZ[0]], { e: { laugh: 0.75, smug: 0.25 }, a: ['cheeks', 'down'], hl: hop(f, F(38), 0.07), ln: Math.round(3 * Math.sin(f / 4)) }),
        sal: ch('sal', [SX, 0, HZ[1]], [SX, HZ[0]], { e: { laugh: 1 }, a: ['point', 'cheeks'], hl: hop(f, F(37), 0.1), ln: Math.round(4 * Math.sin(f / 3.5)) }),
        ilya: ch('ilya', [SX, 0, HZ[0]], [3.25, HZ[0]], { e: { determined: 1 }, a: ['hold', 'hold'], tl: 3 }) },
      opts: O(4.5, 6) }; } },
  // 7 — "Is he [gambling] or taking notes?" : the big man, pointing over at the notebook
  { at: (f, w) => { const pos = [0.95, 1.6, -15.3]; return { cam: camera(f, L(6), L(7), { pos, tgt: aim([SX, 1.55, HZ[1]], pos, 50, 0.52, 0.36), fov: 50 }, { pos: [-1, 0.5, -2] }),
      state: { ...HALLS, heroes: [{ sym: [3, 5, 2] }, { sym: [1, 6, 0] }] },
      chars: { sal: ch('sal', [SX, 0, HZ[1]], [SX, HZ[0]], { e: { smug: 0.5, laugh: 0.5 }, a: ['point', 'down'], talk: [40, 45], faceCam: 0.55 }),
        ilya: ch('ilya', [SX, 0, HZ[0]], [3.25, HZ[0]], { e: { determined: 1 }, a: ['hold', 'hold'] }) },
      opts: O(2.2, 4) }; } },
  // 8 — "[Slots] are random," ... "That's the whole point." : the old lady, prim and sure, wagging a finger
  { at: (f, w) => { const pos = [1.05, 1.35, -16.7]; return { cam: camera(f, L(7), L(8), { pos, tgt: aim([SX, 1.32, HZ[2]], pos, 50, 0.5, 0.36), fov: 50 }, { pos: [-1, 0.3, -2] }),
      state: { ...HALLS, heroes: [{ sym: [3, 5, 2] }, { sym: [1, 6, 0] }, { sym: [2, 2, 5] }] },
      chars: { pruitt: ch('pruitt', [SX, 0, HZ[2]], [SX, HZ[0]], { e: beat(f, [[0, { stern: 0.75, smug: 0.25 }], [F(53), { smug: 1 }]]), a: Math.floor(f / 5) % 2 ? ['point', 'hip'] : ['up', 'hip'], talk: [[46, 48], [53, 56]], faceCam: 0.55, hl: hop(f, F(53), 0.05) }) },
      opts: O(2.0, 4) }; } },
  // 9 — "He [shrugs]. 'Hum along.'" : he shrugs without looking up; a little tune floats off his headphones
  { at: (f, w) => { const pos = [0.85, 1.65, -10.9]; return { cam: camera(f, L(8), L(9), { pos, tgt: aim([SX, 1.6, HZ[0]], pos, 50, 0.5, 0.36), fov: 50 }, { pos: [-0.5, 0.4, 2] }),
      state: { ...HALLS, heroes: [{ sym: [3, 5, 2] }], notes: [[SX, 1.75, HZ[0], F(59), 'note', 5, 0.9, 42]] },
      chars: { ilya: ch('ilya', [SX, 0, HZ[0]], [3.25, HZ[0]], { e: beat(f, [[0, { smug: 0.5, neutral: 0.5 }], [F(57), { smug: 1 }], [F(59), { dreamy: 0.5, smug: 0.5 }]]), a: f > F(57) && f < F(59) + 6 ? ['shrug', 'shrug'] : ['down', 'hold'], hl: hop(f, F(57), 0.06), talk: [59, 60], faceCam: 0.6, wink: f > F(60) && f < F(60) + 12 }) },
      opts: O(2.0, 4) }; } },
  // 10 — "But it gets [weirder]." : out on the street, he walks out of the glow and the camera rises with the billboard reels
  { at: (f, w) => { const t = Math.max(0, f - L(9)); const z = Math.min(4.2, 0.6 + t / 30 * 1.3); const pos = [6.5, 2.0, 15.5]; return { cam: camera(f, L(9), L(10), { pos, tgt: aim([0.8, 2.2, z], pos, 58, 0.5, 0.5), fov: 58 }, { pos: [-4, 3, -4] }, {}, { tilt: [L(9), L(10), [0, 2.4, 0]] }),
      state: { ...STREET, doors: clamp(1 - t / 25) },
      chars: { ilya: ch('ilya', [0.8, 0, z], z < 4.1 ? [0.8, 10] : [6.5, 15.5], { l: z < 4.1 ? steps(f, 9) : 'stand', hl: z < 4.1 ? stepBob(f, 9) : 0, e: { determined: 0.5, smug: 0.5 }, a: ['down', 'hold'], small: true }) },
      opts: O(13, 14), sun: [0, 0, 4, 20] }; } },
  // 11 — "He takes the numbers [home]," : across the street the camera floats up to his lit window; he's already at the desk
  { at: (f, w) => { const k = VK(f, L(10) - 6, L(11)); const pos = [lerp(4.0, 4.4, k), lerp(1.9, 6.4, k), lerp(12.5, 17.6, k)];
    return { cam: camera(f, L(10), L(11), { pos, tgt: aim([4.5, AY + 1.25, 22.6], pos, 52, 0.5, 0.42), fov: 52 }, {}, {}, { noPush: true }),
      state: { time: 'apt' },
      chars: { ilya: ch('ilya', [4.6, AY, 22.65], [4.4, 17], { e: { determined: 0.75, tired: 0.25 }, a: ['hold', 'down'], small: true, look: [0, 0.15] }) },
      opts: O(8, 6), sun: [4.5, 0, 22, 10] }; } },
  // 12 — "crunches them for [nights]," : at the desk, papers and red strings all over the wall, cold coffee, heavy eyes
  { at: (f, w) => { const pos = [2.0, AY + 1.35, 21.75]; return { cam: camera(f, L(11), L(12), { pos, tgt: aim([4.6, AY + 1.3, 22.65], pos, 54, 0.5, 0.4), fov: 54 }, { pos: [1, 0.5, -1] }),
      state: { time: 'apt', notes: [[4.4, AY + 0.95, 22.3, F(71), 'num', 5, 0.8, 40]] },
      chars: { ilya: ch('ilya', [4.6, AY, 22.65], [4.1, 21.9], { e: beat(f, [[0, { tired: 0.75, determined: 0.25 }], [F(73), { tired: 1 }]]), blink: f > F(73) ? 0.5 : undefined, a: Math.floor(f / 7) % 2 ? ['hold', 'chin'] : ['hold', 'hold'], tl: 4 * Math.sin(f / 30), faceCam: 0.35 }) },
      opts: O(2.6, 4) }; } },
  // 13 — "and builds a small program for his [phone]." : the phone on the desk: the app wakes up — HUM ♪ — a melody and a countdown
  { at: (f, w) => { const P = [4.0, AY + 0.86, 22.05]; const pos = [4.12, AY + 0.98, 22.42]; return { cam: camera(f, L(12), L(13), { pos, tgt: aim(P, pos, 38, 0.5, 0.45), fov: 38 }, { pos: [0.1, 0.3, 0.4] }, {}, { driftMax: 0.05, pushMax: 0.06 }),
      state: { time: 'apt', phone: { pos: P, rot: [-0.35, Math.PI, 0], count: 3 - clamp((f - F(78)) / 45) * 2.99, light: 0.8 } },
      chars: { ilya: ch('ilya', [4.4, AY, 22.9], [4.0, 22.05], { e: { smug: 0.75, determined: 0.25 }, a: ['phone', 'down'], p: { R: 'slotphone' }, detail: true, small: true }) },
      opts: O(0.4, 0.6, { dof: 1 }) }; } },
  // 14 — "It tells him the exact moment a machine is about to [pay out]." : at the machine: 3 … 2 … 1 … PRESS — and the reels land
  { at: (f, w) => { const fp = F(93); const P = [1.95, 1.28, -11.62]; const pos = [1.45, 1.42, -11.0]; return { cam: camera(f, L(13), L(14), { pos, tgt: aim([2.9, 1.35, -12.05], pos, 50, 0.55, 0.45), fov: 50 }, { pos: [-1, 0.3, 2] }, {}, { driftMax: 0.1, pushMax: 0.35 }),
      state: { ...HALLS, phone: { pos: P, rot: [0, -0.55, 0.05], count: Math.max(0.01, 3 * (1 - (f - F(84)) / (fp - F(84)))), press: f >= fp, light: 0.9 }, heroes: [{ spin: { f0: F(86), stops: [fp - 10, fp - 5, fp], to: [4, 4, 4], from: [2, 5, 1] }, flash: fp + 2, press: fp }] },
      chars: { ilya: ch('ilya', [SX, 0, HZ[0] + 0.15], [3.25, HZ[0]], { e: beat(f, [[0, { determined: 1 }], [fp + 2, { smug: 1 }]]), a: ['phone', 'down'], p: { R: 'slotphone' }, detail: true }) },
      opts: O(1.2, 2.5) }; } },
  // 15 — "He can't be [everywhere] at once," : high over the hall: rows and rows of machines, one man in the middle, looking both ways
  { at: (f, w) => { const pos = [7.5, 4.3, -5.5]; return { cam: camera(f, L(14), L(15), { pos, tgt: aim([0, 0.9, -22], pos, 58, 0.5, 0.45), fov: 58 }, { pos: [-4, -1.5, 2] }),
      state: { ...HALLS },
      chars: { ilya: ch('ilya', [0, 0, -20], beat(f, [[0, [3, -20]], [F(97), [-3, -20]], [F(99), [3, -20]]]), { e: { confused: 0.5, determined: 0.5 }, a: ['down', 'hold'], small: true, faceCam: 0.3 }) },
      opts: O(16, 14) }; } },
  // 16 — "so he sends [10] men to 40 machines," : the roof comes off: forty machines light up cyan, ten phones glow among them
  { at: (f, w) => { const a = (f - L(15)) / 30 * 0.06; const pos = [Math.sin(a) * 4, 26, -10 + Math.cos(a) * 2]; return { cam: camera(f, L(15), L(16), { pos, tgt: [0, 0, -25], fov: 52 }, { pos: [6, -16, 6] }, {}, { noPush: true }),
      state: { ...HALLS, noCeil: true, marks: clamp((f - F(106)) / 14), phones: [] },
      chars: { ilya: ch('ilya', [0, 0, -20], [0, -30], { a: ['point', 'down'], small: true }), teo: ch('teo', [-0.6, 0, -24 + clamp((f - F(103)) / 40) * -6], [0, -40], { l: steps(f, 9), small: true }),
        bram: ch('bram', [0.6, 0, -23 + clamp((f - F(104)) / 40) * -12], [0, -40], { l: steps(f, 9, 3), small: true }), kip: ch('kip', [0, 0, -22 + clamp((f - F(105)) / 40) * -18], [0, -40], { l: steps(f, 9, 5), small: true }) },
      opts: O(26, 20, { dof: 0.4 }) }; } },
  // 17 — "each with a phone in the [palm] of his hand." : one of the ten at his machine, phone in hand, its glow on his face
  { at: (f, w) => { const pos = [-0.9, 1.5, -22.0]; const z = -20.42; return { cam: camera(f, L(16), L(17), { pos, tgt: aim([LX, 1.5, z], pos, 50, 0.5, 0.38), fov: 50 }, { pos: [2, 0.6, 2] }),
      state: { ...HALLS, phone: { pos: [LX - 0.1, 1.4, z - 0.25], hidden: true, count: 2.4, light: 0.9 } },
      chars: { teo: ch('teo', [LX, 0, z], [-3.25, z], { e: { determined: 0.75, suspicious: 0.25 }, a: ['down', 'phone'], faceCam: 0.45, look: [0.2, 0.25] }),
        bram: ch('bram', [LX, 0, z - 5.7], [-3.25, z - 5.7], { e: { determined: 1 }, a: ['down', 'phone'], small: true }) },
      opts: O(1.9, 4) }; } },
  // 18 — "The jackpots start [rolling]." : 7-7-7 on the screen, the lamp goes wild, the coins pour out
  { at: (f, w) => { const fj = F(121); const pos = [1.55, 0.95, -16.7]; return { cam: camera(f, L(17), L(18), { pos, tgt: aim([2.6, 1.3, HZ[2]], pos, 54, 0.5, 0.45), fov: 54 }, { pos: [-1, 1, 1] }),
      state: { ...HALLS, heroes: [null, null, { spin: { f0: F(119) - 10, stops: [fj - 8, fj - 4, fj], to: [4, 4, 4], from: [2, 5, 1] }, flash: fj, spill: fj + 2, press: F(119) - 10 }] },
      chars: { kip: ch('kip', [SX - 0.1, 0, HZ[2] + 0.2], [3.25, HZ[2]], { e: beat(f, [[0, { hopeful: 1 }], [fj, { delighted: 1 }]]), a: f > fj ? ['up', 'up'] : ['phone', 'down'], hl: hop(f, fj + 2, 0.14), faceCam: 0.5 }) },
      opts: O(1.6, 3) }; } },
  // 19 — "Win! Win! Win!" : the camera slides down the row: three machines, three jackpots, three crew members, one on every word
  { at: (f, w) => { const k = VK(f, L(18) - 4, L(19)); const pos = [0.75, 1.5, lerp(-10.6, -15.0, k)]; const W3 = [F(123), F(124), F(125)];
    return { cam: camera(f, L(18), L(19), { pos, tgt: aim([2.5, 1.35, lerp(-12.4, -16.2, k)], pos, 54, 0.5, 0.42), fov: 54 }, {}, {}, { noPush: true }),
      state: { ...HALLS, heroes: W3.map(fw => ({ spin: { f0: fw - 22, stops: [fw - 10, fw - 5, fw], to: [4, 4, 4], from: [1, 3, 6] }, flash: fw, spill: fw + 1 })) },
      chars: { teo: ch('teo', [SX, 0, HZ[0]], [3.25, HZ[0]], { e: f > W3[0] ? { delighted: 1 } : { determined: 1 }, a: f > W3[0] ? ['up', 'fists'] : ['down', 'phone'], hl: hop(f, W3[0] + 1, 0.12), faceCam: 0.4 }),
        bram: ch('bram', [SX, 0, HZ[1]], [3.25, HZ[1]], { e: f > W3[1] ? { delighted: 1 } : { determined: 1 }, a: f > W3[1] ? ['fists', 'up'] : ['down', 'phone'], hl: hop(f, W3[1] + 1, 0.12), faceCam: 0.4 }),
        kip: ch('kip', [SX, 0, HZ[2]], [3.25, HZ[2]], { e: f > W3[2] ? { laugh: 1 } : { delighted: 0.5, hopeful: 0.5 }, a: f > W3[2] ? ['up', 'up'] : ['down', 'phone'], hl: hop(f, W3[2] + 1, 0.12), faceCam: 0.4 }) },
      opts: O(2.6, 4) }; } },
  // 20 — "The staff scratch their [heads]." : the floor manager and the security chief under the jackpot meter, baffled
  { at: (f, w) => { const pos = [0.7, 1.62, -40.2]; return { cam: camera(f, L(19), L(20), { pos, tgt: aim([-0.2, 1.5, -44.2], pos, 52, 0.5, 0.4), fov: 52 }, { pos: [3, 1, 6] }),
      state: { ...HALLS, jack: { v: 1204377 - (f - L(19)) * 2100 } },
      chars: { vance: ch('vance', [-0.8, 0, -44.4], [0, -10], { e: { confused: 1 }, a: f > F(127) ? ['down', 'scratch'] : ['down', 'down'], faceCam: 0.7, hl: hop(f, F(128), 0.04) }),
        odile: ch('odile', [0.55, 0, -44.9], [0, -10], { e: { confused: 0.5, suspicious: 0.5 }, a: f > F(128) ? ['scratch', 'down'] : ['cross', 'cross'], faceCam: 0.6 }) },
      opts: O(4.2, 6) }; } },
  // 21 — "Days pass, and the casino's [books] look strange." : at the cashier cage: the ledger, red figure after red figure
  { at: (f, w) => { const pos = [-4.5, 1.6, -41.3]; return { cam: camera(f, L(20), L(21), { pos, tgt: aim([-6.7, 1.35, -43.3], pos, 50, 0.48, 0.42), fov: 50 }, { pos: [2, 0.4, 2] }),
      state: { ...HALLS, jack: { v: 1100000 - (f - L(20)) * 2600, red: true } },
      chars: { vance: ch('vance', [-6.1, 0, -42.9], [-7.0, -43.8], { e: beat(f, [[0, { suspicious: 0.75, neutral: 0.25 }], [F(136), { confused: 0.5, scared: 0.5 }]]), a: ['hold', 'chin'], tl: -4, faceCam: 0.4, look: [0, 0.3] }) },
      opts: O(2.8, 4) }; } },
  // 22 — "The machines are [bleeding] money." : the giant jackpot meter falls and falls in red; he clutches his face
  { at: (f, w) => { const pos = [1.4, 2.0, -38.6]; return { cam: camera(f, L(21), L(22), { pos, tgt: aim([0, 2.7, -49.8], pos, 50, 0.5, 0.42), fov: 50 }, { pos: [-3, 0.5, 3] }),
      state: { ...HALLS, jack: { v: 940000 - Math.pow(Math.max(0, f - L(21)), 1.5) * 300, red: true }, heroes: [{ sym: [4, 4, 4], flash: 1 }] },
      chars: { vance: ch('vance', [1.9, 0, -41.2], [0, -50], { e: { scared: 1 }, a: ['cheeks', 'cheeks'], faceCam: 0.7, hl: hop(f, F(142), 0.08) }) },
      opts: O(3.0, 10) }; } },
  // 23 — "They pull the camera [footage]." : the security room, blue with monitors: she brings the tapes up
  { at: (f, w) => { const pos = [SEC.x + 0.4, 1.55, SEC.z - 2.55]; return { cam: camera(f, L(22), L(23), { pos, tgt: aim(sx(-0.1, -0.9).map((v, i) => i === 1 ? 1.45 : v), pos, 56, 0.5, 0.42), fov: 56 }, { pos: [0.3, 0.5, 1.5] }),
      state: { time: 'cctv', tapes: clamp((f - F(146)) / 50) * 0.3 },
      chars: { odile: ch('odile', sx(-0.6, -1.2), [SEC.x, SEC.z - 3], { e: { determined: 0.75, tired: 0.25 }, a: ['hold', 'down'], faceCam: 0.65 }),
        vance: ch('vance', sx(0.95, -0.7), [SEC.x, SEC.z - 3], { e: { suspicious: 1 }, a: ['cross', 'cross'], faceCam: 0.5 }) },
      opts: O(2.0, 4) }; } },
  // 24 — "[Tape] after tape, the same men," : over her shoulder: every screen, the same faces; the tapes pile up
  { at: (f, w) => { const pos = [SEC.x + 0.35, 1.7, SEC.z + 0.6]; return { cam: camera(f, L(23), L(24), { pos, tgt: [SEC.x - 0.3, 1.55, SEC.z - 3.1], fov: 54 }, { pos: [0.5, 0.2, 1] }),
      state: { time: 'cctv', tapes: 0.3 + 0.7 * clamp((f - L(23)) / (L(24) - L(23))) },
      chars: { odile: ch('odile', sx(-0.75, -1.25), [SEC.x - 0.4, SEC.z - 3], { e: { suspicious: 0.75, determined: 0.25 }, a: ['hold', 'down'], small: true }) },
      opts: O(1.8, 3) }; } },
  // 25 — "standing at a slot, staring at a phone, [waiting]." : the dome camera's view: one of them, still, eyes on the phone
  { at: (f, w) => { const pos = [1.2, 4.35, -24.9]; return { cam: camera(f, L(24), L(25), { pos, tgt: aim([LX, 1.1, -28.2], pos, 44, 0.5, 0.45), fov: lerp(48, 38, clamp((f - L(24)) / 120)) }, {}, {}, { still: true, noPush: true }),
      state: { ...HALLS, hud: true, phone: { pos: [LX - 0.1, 1.4, -28.45], hidden: true, count: 1.6, light: 0.9 } },
      chars: { bram: ch('bram', [LX, 0, -28.2], [-3.25, -28.2], { e: { determined: 0.5, tired: 0.5 }, a: ['down', 'phone'], look: [0.2, 0.3], blink: f > F(162) && f < F(162) + 4 ? 1 : 0, ln: 0 }) },
      opts: O(4.5, 4, { grade: CCTV, bloom: 0.25 }) }; } },
  // 26 — "Then pressing the button at the perfect [second]." : the thumb comes down on SPIN exactly on the beat — jackpot
  { at: (f, w) => { const fp = F(171); const pos = [2.15, 1.32, -12.95]; return { cam: camera(f, L(25), L(26), { pos, tgt: aim(BTN(1), pos, 40, 0.45, 0.6), fov: 40 }, { pos: [-0.6, 0.4, 0.6] }, {}, { driftMax: 0.06, pushMax: 0.2 }),
      state: { ...HALLS, heroes: [null, { spin: { f0: fp, stops: [fp + 8, fp + 12, fp + 16], to: [4, 4, 4], from: [3, 1, 6] }, flash: fp + 17, press: fp, spill: fp + 18 }] },
      chars: { bram: ch('bram', [SX - 0.15, 0, HZ[1] - 0.25], [3.25, HZ[1]], { e: beat(f, [[0, { determined: 1 }], [fp + 17, { smug: 1 }]]), a: ['down', 'phone'], detail: true }) },
      opts: O(0.7, 1.6, { dof: 1 }) }; } },
  // 27 — "[Wait]." ... "A machine is supposed to run on luck. How can a phone predict it?" : she freezes; then both stare at the screens
  { at: (f, w) => { const k = VK(f, F(173), F(186)); const pos = [SEC.x + lerp(-0.3, 0.5, k), 1.6, SEC.z - lerp(2.4, 2.7, k)]; return { cam: camera(f, L(26), L(27), { pos, tgt: aim(sx(lerp(-0.6, 0.1, k), lerp(-1.2, -0.9, k)).map((v, i) => i === 1 ? 1.55 : v), pos, lerp(44, 56, k), 0.5, 0.4), fov: lerp(44, 56, k) }, { pos: [0.1, 0.1, 0.4] }, {}, { noPush: true }),
      state: { time: 'cctv', tapes: 1 },
      chars: { odile: ch('odile', sx(-0.6, -1.2), [SEC.x, SEC.z - 3], { e: beat(f, [[0, { surprised: 1 }], [F(181), { confused: 1 }]]), a: f > F(181) ? ['chin', 'down'] : ['up', 'down'], faceCam: 0.75, hl: hop(f, F(172), 0.06) }),
        vance: ch('vance', sx(0.95, -0.7), [SEC.x, SEC.z - 3], { e: beat(f, [[0, { suspicious: 1 }], [F(178), { confused: 1 }]]), a: f > F(181) ? ['down', 'scratch'] : ['cross', 'cross'], faceCam: 0.6 }) },
      opts: O(1.6, 4) }; } },
  // 28 — "You see, a slot machine can't make [luck]." : back on the floor the camera pushes into the machine's glass…
  { at: (f, w) => { const k = VK(f, L(27) - 4, L(28)); const pos = [lerp(0.9, 2.95, Math.pow(k, 1.6)), 1.45, lerp(-12.3, -12.05, k)]; return { cam: camera(f, L(27), L(28), { pos, tgt: SCR(0), fov: lerp(52, 40, k) }, {}, {}, { noPush: true, still: true, near: 0.02 }),
      state: { ...HALLS, heroes: [{ spin: spinN(cyc(f, L(27), 24), 12, [(Math.floor(f / 24) * 3) % 8, 1, 6]) }] },
      chars: {}, opts: O(1.5, 3) }; } },
  // 29 — "It follows a list of numbers made by a [formula]," : …and comes out in the machine's mind: the formula, the list it spits out
  { at: (f, w) => { const pos = lp(-1.6, 2.4, 2.2); return { cam: camera(f, L(28), L(29), { pos, tgt: lp(-4.0, 2.3, -2.4), fov: 52 }, { pos: [2, 0.5, 2] }),
      state: { time: 'loop', list: (f - L(28)) / 30 * 2.2, loopRot: ringAt(f) },
      chars: {}, opts: O(4, 8) }; } },
  // 30 — "a [loop] that looks random but isn't." : the numbers run round a ring and come back again, the same order every time
  { at: (f, w) => { const a = 0.6 - (f - L(29)) / 30 * 0.12; const pos = lp(Math.sin(a) * 8.5, 5.6, Math.cos(a) * 8.5); return { cam: camera(f, L(29), L(30), { pos, tgt: lp(0, 1.8, 0), fov: 50 }, { pos: [3, 2, 0] }),
      state: { time: 'loop', loopRot: ringAt(f), list: 6 },
      chars: {}, opts: O(8, 10) }; } },
  // 31 — "Think of a [song] on repeat. If you know the melody," : the record on repeat; the same tune runs round the ring
  { at: (f, w) => { const pos = lp(1.6, 1.25, 4.6); return { cam: camera(f, L(30), L(31), { pos, tgt: lp(0, 0.9, 0), fov: 50 }, { pos: [3, 2, 2] }),
      state: { time: 'loop', loopRot: ringAt(f), notes: [lp(0, 0.7, 0).map((v, i) => v).concat([F(213), 'note', 6, 1.6, 50]), lp(-0.6, 0.7, 0.3).concat([F(220), 'note', 5, 1.6, 50])] },
      chars: {}, opts: O(4.6, 6) }; } },
  // 32 — "you know exactly when the chorus [drops]." : the gold numbers reach the pointer right on the word — burst
  { at: (f, w) => { const pos = lp(0.4, 2.6, 7.4); return { cam: camera(f, L(31), L(32), { pos, tgt: lp(0, 2.5, ringAt(0) * 0 + 3.4), fov: 46 }, { pos: [-2, 1, 1] }),
      state: { time: 'loop', loopRot: ringAt(f), chorus: clamp((f - F(226)) / 10), notes: [lp(0, 2.6, 3.5).concat([F(229), 'note', 8, 1.8, 40]), lp(0, 2.6, 3.5).concat([F(229) + 3, 'num', 4, 1.4, 40])] },
      chars: {}, opts: O(4, 6) }; } },
  // 33 — "He heard the [chorus] before anyone else." : back at his machine, eyes closed, headphones on, humming; the reels obey
  { at: (f, w) => { const pos = [1.05, 1.62, -11.3]; const fp = F(234); return { cam: camera(f, L(32), L(33), { pos, tgt: aim([SX, 1.62, HZ[0]], pos, 48, 0.5, 0.36), fov: 48 }, { pos: [-1, 0.5, 2] }),
      state: { ...HALLS, heroes: [{ spin: { f0: fp - 22, stops: [fp - 10, fp - 5, fp], to: [7, 7, 7], from: [1, 3, 6] }, flash: fp }], notes: [[SX, 1.85, HZ[0], F(231), 'note', 7, 1.0, 46]] },
      chars: { ilya: ch('ilya', [SX, 0, HZ[0]], [3.25, HZ[0]], { e: { dreamy: 0.75, smug: 0.25 }, blink: 1, a: ['down', 'chin'], tl: 6 * Math.sin(f / 11), faceCam: 0.55 }) },
      opts: O(1.9, 4) }; } },
  // 34 — "The [police] show up." : red and blue wash over the casino front; the car pulls in; the crew come out into it
  { at: (f, w) => { const u = clamp((f - (L(33) - 12)) / 60); const px = lerp(34, 5, 1 - Math.pow(1 - u, 2.4)); const pos = [11.5, 1.7, 13.5]; return { cam: camera(f, L(33), L(34), { pos, tgt: aim([2.5, 1.4, 4.5], pos, 56, 0.5, 0.42), fov: 56 }, { pos: [4, 3, 2] }),
      state: { ...STREET, police: { x: px, z: 7.1, ry: PI, on: true }, doors: 1 },
      chars: { ilya: ch('ilya', [0.6, 0, 2.4], [px, 7], { e: beat(f, [[0, { smug: 0.5, neutral: 0.5 }], [F(238) + 6, { surprised: 1 }]]), a: ['down', 'hold'] }),
        teo: ch('teo', [-0.9, 0, 1.6], [px, 7], { e: { scared: 1 }, a: ['down', 'phone'], hl: hop(f, F(238) + 8, 0.06) }),
        reyes: ch('reyes', [px + 0.8, 0, 5.2], [0.6, 2.4], { e: { stern: 1 }, a: ['down', 'down'], small: true }) },
      opts: O(10, 10), sun: [2, 0, 4, 18] }; } },
  // 35 — "Phones taken. [Handcuffs] on." : the officer holds up a confiscated phone, then the cuffs; he just smiles
  { at: (f, w) => { const pos = [2.1, 1.65, 8.2]; return { cam: camera(f, L(34), L(35), { pos, tgt: aim([1.2, 1.5, 3.3], pos, 52, 0.5, 0.4), fov: 52 }, { pos: [2, 0.6, 2] }),
      state: { ...STREET, police: { x: 5, z: 7.1, ry: PI, on: true }, doors: 1 },
      chars: { reyes: ch('reyes', [2.4, 0, 3.9], [0.4, 3.0], { e: { stern: 0.75, smug: 0.25 }, a: f < F(243) ? ['down', 'up'] : ['down', 'present'], p: { R: f < F(243) ? 'slotphone' : 'handcuffs' }, faceCam: 0.45 }),
        ilya: ch('ilya', [0.4, 0, 3.0], [2.4, 3.9], { e: beat(f, [[0, { neutral: 0.5, smug: 0.5 }], [F(244), { smug: 1 }]]), a: f > F(243) ? ['cross', 'cross'] : ['down', 'down'], faceCam: 0.4 }),
        teo: ch('teo', [-1.2, 0, 2.2], [2.4, 3.9], { e: { sad: 1 }, a: ['up', 'up'], small: true }) },
      opts: O(4.6, 6), sun: [1, 0, 3, 14] }; } },
  // 36 — "The casino [fixes] its machines." : the cabinet door open on the circuit board; the manager points at the little RNG chip
  { at: (f, w) => { const pos = [1.75, 0.95, -10.9]; return { cam: camera(f, L(35), L(36), { pos, tgt: aim([2.9, 0.45, -12.0], pos, 50, 0.45, 0.55), fov: 50 }, { pos: [-1, 1, 1] }),
      state: { ...HALLS, heroes: [{ sym: [0, 0, 0], door: clamp((f - L(35) + 6) / 20) }] },
      chars: { vance: ch('vance', [SX - 0.3, 0, HZ[0] - 1.0], [3.0, HZ[0]], { e: { determined: 0.75, smug: 0.25 }, a: ['point', 'down'], faceCam: 0.45 }) },
      opts: O(1.8, 3) }; } },
  // 37 — "But somewhere [tonight], a few are still playing the same old song." : up and away over the neon city; a few notes still rising
  { at: (f, w) => { const k = VK(f, L(36) - 6, L(37) + 6); const pos = [lerp(6, 34, k), lerp(2.5, 70, k), lerp(14, 95, k)]; const nn = (x, z, d) => [x, 16, z, L(36) + d, 'note', 4, 14, 90];
    return { cam: camera(f, L(36), L(37), { pos, tgt: [0, lerp(6, 4, k), -12], fov: 56 }, {}, {}, { noPush: true, driftMax: 0.5 }),
      state: { ...STREET, notes: [nn(0, -20, 10), nn(-48, -8, 30), nn(46, -8, 55), nn(-90, -110, 20).map((v, i) => (i === 1 ? 40 : v)), nn(110, 80, 40).map((v, i) => (i === 1 ? 30 : v))] },
      chars: {}, opts: O(40, 60, { dof: 0.4 }) }; } },
  // 38 — "Ten men. Forty machines. One [song]." : the floor plan again: ten glows, forty lights, and one note rising out of the middle
  { at: (f, w) => { const a = (f - L(37)) / 30 * 0.05; const pos = [Math.sin(a + 0.3) * 6, 24, -12 + Math.cos(a) * 2]; return { cam: camera(f, L(37), L(38), { pos, tgt: [0, 0, -25], fov: 52 }, { pos: [10, 20, 30] }, {}, { noPush: true }),
      state: { ...HALLS, noCeil: true, marks: clamp((f - F(264)) / 10), phones: f > F(262) ? [] : undefined, notes: [[0, 2.5, -25, F(266), 'note', 1, 8, 60]] },
      chars: {}, opts: O(24, 20, { dof: 0.4 }) }; } },
  // 39 — "A machine never runs on luck. It runs on [math]." : out front, the billboard's reels stop on three notes; the old lady looks up, converted
  { at: (f, w) => { const pos = [-9.2, 1.4, 9.5]; const fs = F(276); return { cam: camera(f, L(38), TOTAL + 40, { pos, tgt: aim([-14, 6.5, 0.4], pos, 60, 0.5, 0.42), fov: 60 }, { pos: [6, 12, 10] }, {}, { push: [L(38), F(277), 0.12] }),
      state: { ...STREET, bill: { spin: { f0: F(268), stops: [fs - 12, fs - 6, fs], to: [7, 7, 7], from: [1, 4, 2] }, flash: f > fs } },
      chars: { pruitt: ch('pruitt', [-11.6, 0, 4.2], [-15.5, 0], { e: beat(f, [[0, { suspicious: 0.75, stern: 0.25 }], [fs + 2, { surprised: 0.75, hopeful: 0.25 }]]), a: f > fs ? ['up', 'down'] : ['hip', 'hip'], look: [0, -0.4], hl: hop(f, fs + 2, 0.06) }) },
      opts: O(4.2, 14), sun: [-12, 0, 3, 16] }; } },
];
function L(i) { return LANDS[i]; }
const LANDS = [0, 7, 16, 23, 27, 36, 40, 46, 57, 61, 65, 70, 74, 82, 95, 101, 109, 119, 123, 126, 131, 139, 144, 149, 155, 164, 172, 187, 195, 205, 212, 223, 230, 237, 241, 245, 250, 262, 268].map((w, i) => (i ? F(w) : 0));
const withBeat = at => (f, w) => { const r = at(f, w); const k = r.chars && Object.keys(r.chars)[0]; if (k && !NODRIFT && !r.chars[k].noBeat && r.chars[k].l !== 'sit') r.chars[k] = { ...r.chars[k], hl: (r.chars[k].hl || 0) + VBEAT(f) }; return r; };
export const SHOTS = LIST.map((s, i) => ({ id: String(i + 1).padStart(2, '0'), ...s, at: withBeat(s.at), land: LANDS[i], from: i === 0 ? 0 : LANDS[i] - 9, to: i === LIST.length - 1 ? TOTAL - 1 : LANDS[i + 1] - 2 }));
export const THUMB = null;
export { WS, WE_, TEXT, words };
