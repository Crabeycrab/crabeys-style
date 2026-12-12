// Animation helpers (SKILL.md §4-6): named easing per track, damped springs, bouncy head reactions,
// blinks, talking mouths from word timings, walk cycle. Everything in frames at 30 fps; seeded randomness.
export const FPS = 24;   // this video renders at 24 fps (long story video; 13 h of CPU render at 30 fps was too slow)
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const E = {
  linear: t => t,
  outCubic: t => 1 - (1 - t) ** 3, inCubic: t => t ** 3, inOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  outQuint: t => 1 - (1 - t) ** 5, inQuad: t => t * t, outQuad: t => 1 - (1 - t) * (1 - t), inOutCubic: t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  outBack: (t, s = 1.4) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2,
  // switch move: fast burst peaking early, long ease-out (~11 f to peak speed, ~10 f settle)
  switch: t => 1 - (1 - t) ** 4,
};
// damped spring step response (overshoot then settle)
export function spring(t, { k = 180, c = 12 } = {}) { if (t <= 0) return 0; const w = Math.sqrt(k), z = c / (2 * w); if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t); const wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); }
// keyframe track: keys [[frame, value, easeName], ...]; value number or array; ease applies to the segment ending at that key
export function K(f, keys) {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1, e] = keys[i]; const [f0, v0] = keys[i - 1];
    if (f <= f1) { const ez = typeof e === 'function' ? e : E[e || 'inOutSine']; const t = ez(clamp((f - f0) / Math.max(1e-6, f1 - f0))); return Array.isArray(v0) ? v0.map((a, j) => lerp(a, v1[j], t)) : lerp(v0, v1, t); }
  }
  return keys[keys.length - 1][1];
}
// spring-driven transition from a to b starting at frame f0 (in frames); values number|array
export function S(f, f0, a, b, o = {}) { const t = Math.max(0, (f - f0) / FPS); const s = spring(t, o); return Array.isArray(a) ? a.map((x, i) => lerp(x, b[i], s)) : lerp(a, b, s); }
export function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

// Bouncy head reaction (never a shake): dip, hop up (ease-out), fall (ease-in), squash, 1-2 rebounds at half height.
export function bounce(f, f0, { h = 0.15, hopF = 10, rebounds = 2, headH = 0.5 } = {}) {
  const t = f - f0; if (t < -3 || t > 40) return { y: 0, sx: 1, sy: 1 };
  if (t < 0) { const d = Math.sin(((t + 3) / 3) * Math.PI) * 0.03 * headH; return { y: -d, sx: 1.03, sy: 0.97 }; }  // anticipation dip
  let start = 0, height = h * headH, dur = hopF;
  for (let i = 0; i <= rebounds; i++) {
    if (t < start + dur) { const u = (t - start) / dur; const y = 4 * height * u * (1 - u); const v = Math.abs(1 - 2 * u); const st = 1 + 0.06 * (height / (h * headH)) * (1 - v) ; return { y, sx: 1 / st, sy: st }; }
    // landing squash 2-3 frames
    if (t < start + dur + 2.5) { const k = 1 - (t - start - dur) / 2.5; const sq = 0.08 * (height / (h * headH)) * k; return { y: 0, sx: 1 + sq, sy: 1 - sq }; }
    start += dur + 2.5; height *= 0.5; dur = Math.max(6, dur * 0.7);
  }
  return { y: 0, sx: 1, sy: 1 };
}
export function nod(f, f0, { depth = 0.09, down = 9, up = 9, headH = 0.5 } = {}) { const t = f - f0; if (t < 0 || t > down + up + 10) return { y: 0, sx: 1, sy: 1, pitch: 0 }; let y; if (t < down) y = -depth * E.inOutSine(t / down); else if (t < down + up) y = -depth * (1 - E.outCubic((t - down) / up)); else y = depth * 0.25 * Math.sin(((t - down - up) / 10) * Math.PI); return { y: y * headH * 0.4, sx: 1, sy: 1, pitch: y * 2 }; }
export function sag(f, f0, { depth = 0.1, dur = 12 } = {}) { const t = f - f0; if (t < 0) return { y: 0, sx: 1, sy: 1 }; const u = clamp(t / dur); return { y: -depth * 0.3 * E.inOutSine(u) + Math.sin(clamp((t - dur) / 8) * Math.PI) * 0.006, sx: 1, sy: 1 - 0.03 * E.inOutSine(u) }; }
// combine head motions
export function addHead(...hs) { return hs.reduce((a, b) => ({ y: (a.y || 0) + (b.y || 0), sx: (a.sx || 1) * (b.sx || 1), sy: (a.sy || 1) * (b.sy || 1) }), { y: 0, sx: 1, sy: 1 }); }

// Blinks: 2 frames closed (sometimes half-lid first), every 2-4 s, seeded per character.
export function blink(f, seed, extra = []) {
  const r = rng(seed); let t = Math.floor(r() * 50);
  const times = [...extra]; while (t < 2000) { times.push(t); t += 60 + Math.floor(r() * 60); }
  for (const b of times) { const d = f - b; if (d === 0) return 0.6; if (d === 1 || d === 2) return 1; if (d === 3) return 0.4; }
  return 0;
}
// Talking: mouth shape every 2-3 frames from the letters of the words being spoken.
const VMAP = { a: 'A', e: 'E', i: 'E', o: 'O', u: 'O', y: 'E', m: 'M', b: 'M', p: 'M', f: 'F', v: 'F', l: 'L', t: 'L', d: 'L', n: 'L', s: 'E', z: 'E', r: 'O', w: 'O', h: 'A', k: 'A', g: 'A', c: 'E', j: 'E', q: 'O', x: 'E' };
export function viseme(f, words) { // words: [{word, start, end}] in seconds
  const s = f / FPS;
  for (const w of words) { if (s >= w.start && s < w.end + 0.03) { const letters = w.word.toLowerCase().replace(/[^a-z]/g, ''); if (!letters) return null; const step = Math.floor((f - w.start * FPS) / 2.5); const ch = letters[Math.min(letters.length - 1, Math.floor(step * letters.length / Math.max(1, (w.end - w.start) * FPS / 2.5)))]; return VMAP[ch] || 'A'; } }
  return null;
}
// Walk: 11 frames per step; returns foot targets (card x/y) and body bob for a character walking in place on its card.
export function walk(f, { step = 11, stride = 0.22, lift = 0.07, phase = 0 } = {}) {
  const p = ((f + phase) / step) % 2; const ph = p * Math.PI; // 0..2pi over two steps
  const L = Math.sin(ph), R = Math.sin(ph + Math.PI);
  const footL = [-0.06 + L * stride * 0.5, 0.03 + Math.max(0, Math.cos(ph)) * lift];
  const footR = [0.06 + R * stride * 0.5, 0.03 + Math.max(0, -Math.cos(ph)) * lift];
  const bob = -Math.abs(Math.cos(ph)) * 0.025; // lowest at contact
  return { footL, footR, bob, rock: Math.sin(ph) * 0.06, armSwing: Math.sin(ph) * 0.35 };
}
