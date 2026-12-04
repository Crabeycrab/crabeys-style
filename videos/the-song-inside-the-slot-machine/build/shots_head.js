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
