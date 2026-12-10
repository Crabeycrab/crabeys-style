// temporary: six set previews (no characters)
const V = (time, pos, tgt, fov = 52) => ({ at: (f, w) => ({ cam: { pos, tgt, fov }, state: { time, week: 3 }, chars: {}, opts: { focus: 4, focusRange: 8, bloom: 0.35 }, sun: [tgt[0], 0, tgt[2], 10] }) });
const LIST = [
  V('night', [1.2, 1.6, 0.8], [-0.4, 1.2, -3.0]),
  V('day', [61.8, 1.7, 1.2], [59.2, 0.9, -3.0], 54),
  V('studio', [126, 6.0, 9.5], [120, 3.0, 0], 50),
  V('day', [181, 1.4, 1.5], [179, 1.0, -8], 55),
  V('dusk', [241.5, 1.6, 0.8], [239.6, 0.8, -3.4]),
  V('party', [303, 2.0, 1.5], [299, 1.6, -8], 56),
];
export const SHOTS = LIST.map((s, i) => ({ id: String(i + 1).padStart(2, '0'), ...s, land: i * 10, from: i * 10, to: i * 10 + 9 }));
export const THUMB = null;
export { WS, WE_, TEXT, words };
