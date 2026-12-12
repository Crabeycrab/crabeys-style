// DIORAMA (1080, 0, 0): the "model hall" - eight real-looking 3D explainer dioramas, each in its own room (bay).
// One long, bright hall runs along -z (x -7..7, height 4.8 m, wood/terrazzo/checker floors), windows on BOTH long
// walls (so the sun of any time preset streams in and draws window pools on the floor), a white beamed ceiling with
// pendant lamps. Solid partition walls every 16 m make eight rooms; in each room the camera looks toward -z (the
// room's back wall) from near its front wall (z = zc + 7). Room k has its centre at z = zc = -16 k:
//   0 CHART    zc =    0  a TV-studio stage: glossy glowing 3D bars 2024..2030 rising (TWh), a white Japan bar with
//                         the red disc and an extruded Japan silhouette, an "=" laser line, a "MORE THAN 2x" arc
//   1 HOUSES   zc =  -16  a big tabletop board: one data-centre block wired to a field of 100 tiny houses that light up
//   2 NAPKIN   zc =  -32  a full-size diner booth by the right-hand window: formica table, two paper napkins
//                         (left: doodle of a student reading the internet, right: the two lines), pen, coffee, sugar...
//   3 MAP      zc =  -48  a big relief map of the eastern/central US on a wooden table, 7 flag pins that pop up
//   4 GEORGIA  zc =  -64  a construction-site diorama: two reactors rising, a half-built cooling tower, tower cranes,
//                         a flip calendar with the year and an LED "OVER BUDGET" counter with growing cash stacks
//   5 SMR      zc =  -80  a factory makes small modular reactor blocks, a conveyor carries them out, they stack up;
//                         a sign "NOT RUNNING IN THE U.S. YET"
//   6 DEAL     zc =  -96  plant -> pylons -> city -> data centre, glowing power pulses one way, gold coins the other,
//                         a 20-year contract that signs itself; a giant concert ticket on a plinth at the right
//   7 TOWN     zc = -112  a model town: tax coins arc from the plant into the school, motel sign flips to NO VACANCY,
//                         the diner lights up
// All positions are relative to O. Tables stand at 0.8 m; presenters stand on the floor beside them (SPOTS).
import * as THREE from 'three';
import { wallWithHoles } from '../lib/build.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import MAPD from './diorama_usmap.js';

export const ZC = { chart: 0, houses: -16, napkin: -32, map: -48, georgia: -64, smr: -80, deal: -96, town: -112 };
const BAYN = Object.keys(ZC);
const HALL = { x: 7, h: 4.8, z0: 8, z1: -120 };

export const SPOTS = {
  chartLeft: [-6.1, 0, -1.6], chartStage: [-5.0, 0.14, -1.6], chartRight: [6.0, 0, -1.6],
  housesLeft: [-3.0, 0, -16.6], housesFront: [0.6, 0, -14.0], housesRight: [3.0, 0, -16.6],
  napkinSeatL: [4.62, 0.45, -33.0], napkinSeatR: [4.62, 0.45, -31.0], napkinAisle: [3.3, 0, -32.4], counter: [-3.4, 0, -31.0],
  mapLeft: [-2.75, 0, -48.6], mapFront: [0.4, 0, -45.6], mapRight: [2.75, 0, -48.6],
  georgiaLeft: [-2.9, 0, -64.6], georgiaFront: [0.9, 0, -61.8], georgiaRight: [2.9, 0, -64.6],
  smrLeft: [-2.9, 0, -80.6], smrFront: [0.8, 0, -77.8], smrRight: [2.9, 0, -80.6],
  dealLeft: [-3.1, 0, -96.6], dealFront: [-0.4, 0, -94.2], ticketSide: [2.4, 0, -97.4],
  townLeft: [-2.9, 0, -112.6], townFront: [0.6, 0, -109.8], townRight: [2.9, 0, -112.6],
};
const C = (pos, tgt, fov, near) => ({ pos, tgt, fov, ...(near ? { near } : {}) });
export const CAMS = {
  chartWide: C([0, 1.7, 7.0], [0, 1.85, -3.4], 52), chartClose: C([2.6, 2.6, 1.4], [3.1, 2.7, -3.6], 40), chartLow: C([-5.2, 0.7, 2.2], [0.5, 2.1, -3.6], 46),
  chartJapan: C([3.2, 3.1, 0.6], [3.7, 3.25, -3.6], 34),
  housesWide: C([0, 2.1, -9.6], [0, 0.85, -17.2], 46), housesClose: C([1.15, 1.35, -14.6], [0.35, 0.86, -16.9], 40, 0.03), housesDC: C([-0.6, 1.12, -15.2], [-1.45, 0.92, -16.9], 42, 0.03),
  napkinWide: C([0.6, 1.55, -26.4], [4.6, 0.9, -32.2], 48), napkinTop: C([4.55, 1.33, -31.62], [4.98, 0.76, -32.18], 44, 0.02), napkinDoodle: C([4.62, 1.2, -32.2], [5.0, 0.76, -32.62], 40, 0.02), napkinChart: C([4.58, 1.2, -31.55], [4.98, 0.76, -32.06], 40, 0.02),
  napkinBooth: C([2.6, 1.15, -30.0], [5.0, 0.95, -32.4], 50, 0.03),
  mapWide: C([0, 2.6, -41.8], [0, 0.8, -49.2], 46), mapClose: C([0.7, 1.75, -46.6], [0.6, 0.8, -48.9], 44, 0.03), mapPA: C([1.25, 1.25, -47.4], [1.15, 0.84, -48.85], 40, 0.02),
  mapTop: C([0, 3.4, -47.6], [0, 0.78, -49.3], 50, 0.05),
  georgiaWide: C([0, 2.3, -57.8], [0, 0.85, -65.0], 46), georgiaClose: C([0.5, 1.4, -62.4], [0.1, 0.95, -64.9], 44, 0.03), georgiaCounter: C([1.2, 1.22, -62.6], [1.55, 1.0, -64.2], 42, 0.02),
  smrWide: C([0, 2.2, -73.8], [0, 0.85, -81.0], 46), smrClose: C([0.9, 1.3, -78.2], [0.4, 0.92, -80.8], 44, 0.03), smrSign: C([-0.4, 1.12, -78.4], [-0.9, 1.0, -80.0], 40, 0.02),
  dealWide: C([0, 2.2, -89.8], [0.4, 0.85, -97.0], 48), dealClose: C([0.2, 1.35, -94.2], [0.0, 0.9, -96.9], 44, 0.03), dealPlant: C([-0.9, 1.2, -94.9], [-1.5, 0.95, -96.9], 42, 0.03),
  ticket: C([2.2, 1.6, -91.6], [4.2, 1.55, -99.2], 42), ticketClose: C([3.3, 1.65, -95.0], [4.2, 1.6, -99.4], 40),
  townWide: C([0, 2.3, -105.8], [0, 0.85, -113.0], 46), townClose: C([0.5, 1.4, -110.3], [0.2, 0.92, -112.9], 44, 0.03), townMotel: C([0.9, 1.05, -110.9], [0.95, 0.9, -112.6], 42, 0.02),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const eOut = t => { t = clamp(t); return 1 - Math.pow(1 - t, 3); };
const eBack = t => { t = clamp(t); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const seg = (v, a, b) => clamp((v - a) / (b - a));
const FONT = (px, w = 800) => `${w} ${px}px Mont, "DejaVu Sans", sans-serif`;

export async function build(K, O) {
  const { THREE: T, pbr, tiled, pbox, mesh, box, cyl, sph, glowM, glass, paint, metal, canvasTex, rng, prop, need } = K;
  try { const ff = new FontFace('Mont', 'url(fonts/Montserrat-ExtraBold.ttf)'); await ff.load(); document.fonts.add(ff); } catch (e) {}
  await need(['desk_lamp_arm_01', 'magnifying_glass_01', 'croissant', 'round_spectacles', 'alarm_clock_01', 'clipboard', 'office_notepads', 'stationery_supplies', 'tool_cart',
    'metal_tool_chest', 'potted_plant_02', 'bar_chair_round_01', 'WoodenChair_01', 'binder_notebook', 'measuring_tape_01', 'hanging_picture_frame_01', 'painted_wooden_shelves', 'plastic_crate_01', 'portable_generator', 'caged_hanging_light', 'vintage_stapler', 'pocket_watch']);
  const root = new T.Group(); root.position.copy(O); K.add(root);
  const shell = new T.Group(); root.add(shell);
  const bays = BAYN.map(() => { const g = new T.Group(); root.add(g); return g; });
  const updaters = [], appliers = [];
  const W = (x, y, z) => [O.x + x, O.y + y, O.z + z];
  const L = (x, y, z, col, i, r) => K.L(...W(x, y, z), col, i, r);
  const noInk = m => { m.traverse(o => (o.userData.ink = false)); return m; };
  const glowObj = (m, color, intensity = 0.6, range = 3) => { m.userData.glow = { color, intensity, range }; return m; };

  // ---------- helpers ----------
  const label = (key, text, w, h, { font = FONT(96), color = '#ffffff', bg = null, k = 1, sub = null, subFont = FONT(40, 700), subColor = null, align = 'center', pad = 0, border = null, radius = 0, res = 512 } = {}) => {
    const cw = Math.round(res * w / Math.max(w, h) * (w > h ? 1 : 1)), chh = Math.round(cw * h / w);
    const tex = canvasTex('dio_' + key, cw, chh, (c, ww, hh) => {
      c.clearRect(0, 0, ww, hh);
      if (bg) { c.fillStyle = bg; if (radius) { c.beginPath(); c.roundRect(0, 0, ww, hh, radius * hh); c.fill(); } else c.fillRect(0, 0, ww, hh); }
      if (border) { c.strokeStyle = border; c.lineWidth = hh * 0.05; c.strokeRect(hh * 0.05, hh * 0.05, ww - hh * 0.1, hh - hh * 0.1); }
      c.fillStyle = color; c.textBaseline = 'middle'; c.textAlign = align; const x = align === 'center' ? ww / 2 : pad * ww;
      const fit = (f, t, maxw) => { let px = parseInt(f.match(/(\d+)px/)[1]); let ff = f; c.font = ff; while (c.measureText(t).width > maxw && px > 8) { px -= 2; ff = f.replace(/\d+px/, px + 'px'); c.font = ff; } };
      fit(font.replace(/\d+px/, Math.round(hh * (sub ? 0.5 : 0.72)) + 'px'), text, ww * 0.92); c.fillText(text, x, sub ? hh * 0.36 : hh * 0.54);
      if (sub) { c.fillStyle = subColor || color; fit(subFont.replace(/\d+px/, Math.round(hh * 0.24) + 'px'), sub, ww * 0.92); c.fillText(sub, x, hh * 0.76); }
    });
    const m = new T.MeshBasicMaterial({ map: tex, transparent: !bg, color: new T.Color(1, 1, 1).multiplyScalar(k), side: T.DoubleSide, depthWrite: !!bg, toneMapped: false });
    const me = new T.Mesh(new T.PlaneGeometry(w, h), m); me.userData.ink = false; me.castShadow = false; return me;
  };
  // a canvas texture that is redrawn when its key changes (signs, counters, napkin drawings)
  const dyn = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const ctx = cv.getContext('2d'); const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; let last = null;
    return { tex, set(key, ...a) { if (key === last) return; last = key; draw(ctx, w, h, ...a); tex.needsUpdate = true; } }; };
  const glossy = (col, r = 0.22, o = {}) => new T.MeshPhysicalMaterial({ color: col, roughness: r, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.1, ...o });
  const plastic = (col, r = 0.35) => new T.MeshStandardMaterial({ color: col, roughness: r, envMapIntensity: 0.9 });
  const wood = pbr('wood_table_001', { rough: 0.7 }); const darkWood = pbr('dark_wood', { rough: 0.6 }); const ply = pbr('plywood', { color: '#e8d6b8' });
  const chrome = metal('#e4e6ea', 0.12); const steel = metal('#b4b8be', 0.32); const darkMetal = metal('#3a3d42', 0.45); const brass = metal('#d8a64a', 0.25); const gold = metal('#ffc640', 0.22);
  // a heavy wooden work table: top centre (x, z), top height h; returns the height of its top surface
  const table = (parent, x, z, w, d, h = 0.8, top = wood) => {
    const g = new T.Group(); g.position.set(x, 0, z); parent.add(g);
    g.add(pbox(w, 0.06, d, top, 1.2, 0, h - 0.06, 0)); g.add(pbox(w - 0.16, 0.12, d - 0.16, darkWood, 1, 0, h - 0.18, 0));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(pbox(0.09, h - 0.06, 0.09, darkWood, 1, sx * (w / 2 - 0.14), 0, sz * (d / 2 - 0.14)));
    for (const sz of [-1, 1]) g.add(pbox(w - 0.3, 0.05, 0.05, darkWood, 1, 0, 0.14, sz * (d / 2 - 0.14)));
    return g;
  };
  // a diorama base board (plywood edges, a top material) on a table top at height y
  const board = (parent, x, y, z, w, d, topMat, tile = 0.5, thick = 0.05) => {
    parent.add(pbox(w, thick, d, ply, 0.6, x, y, z));
    const t = mesh(tiled(new T.PlaneGeometry(w - 0.02, d - 0.02), w, d, tile), topMat, x, y + thick + 0.001, z, { rot: [-Math.PI / 2, 0, 0], cast: false }); parent.add(t); return y + thick + 0.001; };
  const inst = (geo, mat, list, parent, { cast = true, colors = null } = {}) => {   // list of [x, y, z, ry, sx, sy, sz]
    const im = new T.InstancedMesh(geo, mat, list.length); const m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
    list.forEach((p, i) => { e.set(p[7] || 0, p[3] || 0, p[8] || 0); q.setFromEuler(e); m4.compose(new T.Vector3(p[0], p[1], p[2]), q, new T.Vector3(p[4] ?? 1, p[5] ?? p[4] ?? 1, p[6] ?? p[4] ?? 1)); im.setMatrixAt(i, m4); if (colors) im.setColorAt(i, new T.Color(colors[i])); });
    im.castShadow = cast; im.receiveShadow = true; im.userData.ink = false; parent.add(im); return im; };
  const setInst = (im, i, x, y, z, s = 1, ry = 0, rx = 0, sy = null) => { const m4 = new T.Matrix4(); m4.compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, 0)), new T.Vector3(s, sy ?? s, s)); im.setMatrixAt(i, m4); im.instanceMatrix.needsUpdate = true; };
  // simple miniature trees (instanced trunks + leafy blobs), y = ground height
  const blobGeo = (() => { const g = new T.IcosahedronGeometry(1, 2); const p = g.attributes.position; const r = rng(77); for (let i = 0; i < p.count; i++) { const v = new T.Vector3().fromBufferAttribute(p, i); const n = 1 + (Math.sin(v.x * 5.1) * Math.cos(v.y * 4.3 + v.z * 3.7)) * 0.09; p.setXYZ(i, v.x * n, v.y * n, v.z * n); } g.computeVertexNormals(); return g; })();
  const leafM = new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, envMapIntensity: 0.6 });
  const trees = (parent, pts, y, size = 0.06, seed = 3, cols = ['#4f8a2e', '#5e9a34', '#3f7a2a', '#6aa83c', '#2f6a2a']) => {
    const r = rng(seed); const trunks = [], blobs = [], bc = [];
    for (const [x, z, s0] of pts) { const s = (s0 || 1) * size * (0.8 + r() * 0.45); trunks.push([x, y, z, 0, s * 0.16, s * 1.1, s * 0.16]);
      const n = 3; for (let k = 0; k < n; k++) { const a = r() * 6.28, rr = s * 0.32; blobs.push([x + Math.cos(a) * rr * (k ? 1 : 0), y + s * (1.15 + k * 0.32 + r() * 0.1), z + Math.sin(a) * rr * (k ? 1 : 0), r() * 6, s * (0.62 - k * 0.1), s * (0.58 - k * 0.08), s * (0.62 - k * 0.1)]); bc.push(cols[Math.floor(r() * cols.length)]); } }
    const tg = new T.CylinderGeometry(0.5, 0.7, 1, 6); tg.translate(0, 0.5, 0);
    inst(tg, plastic('#6a4a2e', 0.8), trunks, parent); inst(blobGeo, leafM, blobs, parent, { colors: bc }); };
  const pines = (parent, pts, y, size = 0.07, seed = 5) => {
    const r = rng(seed); const cones = [], cc = [], trunks = []; const cols = ['#2e5a2a', '#36632e', '#264f26', '#3d6b33'];
    for (const [x, z] of pts) { const s = size * (0.75 + r() * 0.5); trunks.push([x, y, z, 0, s * 0.1, s * 0.5, s * 0.1]); for (let k = 0; k < 3; k++) { cones.push([x, y + s * (0.25 + k * 0.38), z, r() * 6, s * (0.42 - k * 0.1), s * 0.62, s * (0.42 - k * 0.1)]); cc.push(cols[Math.floor(r() * cols.length)]); } }
    const cg = new T.ConeGeometry(1, 1, 8); cg.translate(0, 0.5, 0); const tg = new T.CylinderGeometry(0.5, 0.6, 1, 5); tg.translate(0, 0.5, 0);
    inst(tg, plastic('#5a3e26', 0.8), trunks, parent); inst(cg, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.8, flatShading: true }), cones, parent, { colors: cc }); };
  // miniature cooling tower (lathe) of height h, top radius rt, optionally only built up to fraction `upTo`
  const towerGeo = (h, rb, upTo = 1, seg = 48) => { const pts = []; const n = 28; for (let i = 0; i <= n; i++) { const t = i / n * upTo; const rad = rb * (1 - 0.42 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62) + (t > 0.8 ? (t - 0.8) * 0.6 : 0)); pts.push(new T.Vector2(rad, t * h)); }
    const g = new T.LatheGeometry(pts, seg); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * rb * 6.28 / 0.12, uv.getY(i) * h * upTo / 0.12); return g; };
  const towerM = pbr('concrete_wall_008', { color: '#f2ebe0', side: T.DoubleSide, normal: 1.4 });
  const domeM = pbr('brushed_concrete', { color: '#f4ede2' });
  // a little nuclear plant model (two towers, a dome, a turbine hall) at (x, y, z), scale s
  const miniPlant = (parent, x, y, z, s = 1, { towers = 2, steam = false, windows = '#ffd9a8' } = {}) => {
    const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g);
    for (let k = 0; k < towers; k++) { const t = mesh(towerGeo(0.32, 0.12), towerM, -0.16 + k * 0.27, 0.02, -0.12 - k * 0.04); g.add(t); g.add(cyl(0.118, 0.118, 0.02, darkMetal, -0.16 + k * 0.27, 0, -0.12 - k * 0.04)); }
    g.add(cyl(0.07, 0.07, 0.09, domeM, 0.2, 0, 0.1)); g.add(mesh(new T.SphereGeometry(0.07, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), domeM, 0.2, 0.09, 0.1));
    g.add(pbox(0.26, 0.08, 0.11, pbr('brushed_concrete', { color: '#d8d0c4' }), 0.3, -0.04, 0, 0.12)); g.add(box(0.27, 0.008, 0.12, darkMetal, -0.04, 0.084, 0.12));
    const win = box(0.22, 0.016, 0.002, glowM(windows, 1.7), -0.04, 0.05, 0.176); noInk(win); g.add(win);
    return g; };

  // =====================================================================  THE HALL (shell)
  const lawn = mesh(tiled(new T.PlaneGeometry(150, 220), 150, 220, 5), pbr('aerial_grass_rock', { color: '#a8cc70' }), 0, -0.03, -56, { rot: [-Math.PI / 2, 0, 0], cast: false }); shell.add(lawn);
  const path = mesh(tiled(new T.PlaneGeometry(3, 140), 3, 140, 2.5), pbr('concrete_pavement'), 9.6, -0.01, -56, { rot: [-Math.PI / 2, 0, 0], cast: false }); shell.add(path);
  shell.add(mesh(tiled(new T.PlaneGeometry(3, 140), 3, 140, 2.5), pbr('concrete_pavement'), -9.6, -0.01, -56, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const wallM = pbr('painted_plaster_wall', { color: '#fbf4ea', normal: 0.6 });
  const LEN = HALL.z0 - HALL.z1; const holes = [];
  const winZ = []; for (let k = 0; k < BAYN.length; k++) for (const dz of [-4.9, 0, 4.9]) winZ.push(-16 * k + dz);
  for (const z of winZ) holes.push({ x0: HALL.z0 - z - 1.25, x1: HALL.z0 - z + 1.25, y0: 0.95, y1: 3.55 });
  for (const s of [-1, 1]) { const wg = wallWithHoles(LEN, HALL.h, 0.26, holes, wallM, { uvW: 2.5, uvH: 2.5 }); wg.position.set(s * (HALL.x + 0.13), 0, HALL.z0); wg.rotation.y = Math.PI / 2; shell.add(wg); }
  { // window frames, sills and glass (merged), skirting and the cornice
    const fr = [], gl = [], sill = [];
    for (const s of [-1, 1]) for (const z of winZ) { const x = s * (HALL.x + 0.02);
      const add = (arr, w, h, d, px, py, pz) => { const g = new T.BoxGeometry(w, h, d); g.translate(px, py, pz); arr.push(g); };
      add(fr, 0.1, 2.7, 0.1, x, 2.25, z - 1.25); add(fr, 0.1, 2.7, 0.1, x, 2.25, z + 1.25); add(fr, 0.1, 0.1, 2.6, x, 3.55, z); add(fr, 0.1, 0.1, 2.6, x, 0.95, z);
      add(fr, 0.06, 2.6, 0.06, x, 2.25, z); add(fr, 0.06, 0.06, 2.5, x, 2.45, z);
      add(sill, 0.36, 0.05, 2.8, x - s * 0.12, 0.93, z);
      const p = new T.PlaneGeometry(2.5, 2.6); p.rotateY(Math.PI / 2); p.translate(x + s * 0.06, 2.25, z); gl.push(p); }
    shell.add(mesh(mergeGeometries(fr), paint('#f4f1ea', 0.35), 0, 0, 0)); shell.add(mesh(mergeGeometries(sill), paint('#e9e4da', 0.3), 0, 0, 0));
    const gm = mesh(mergeGeometries(gl), new T.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, roughness: 0.03, envMapIntensity: 1.5, depthWrite: false }), 0, 0, 0, { cast: false }); gm.userData.ink = false; shell.add(gm);
    const sk = []; for (const s of [-1, 1]) { const g = new T.BoxGeometry(0.03, 0.12, LEN); g.translate(s * (HALL.x - 0.015), 0.06, (HALL.z0 + HALL.z1) / 2); sk.push(g); const c = new T.BoxGeometry(0.12, 0.14, LEN); c.translate(s * (HALL.x - 0.06), HALL.h - 0.07, (HALL.z0 + HALL.z1) / 2); sk.push(c); }
    shell.add(mesh(mergeGeometries(sk), paint('#f2ede4', 0.4), 0, 0, 0, { cast: false }));
  }
  // ceiling with beams, roof
  shell.add(pbox(HALL.x * 2 + 0.6, 0.3, LEN + 0.4, pbr('clay_plaster', { color: '#fbf7f0' }), 2.5, 0, HALL.h, (HALL.z0 + HALL.z1) / 2));
  { const bm = []; for (let z = HALL.z0 - 2; z > HALL.z1; z -= 4) { const g = new T.BoxGeometry(HALL.x * 2, 0.26, 0.22); g.translate(0, HALL.h - 0.13, z); bm.push(g); } shell.add(mesh(mergeGeometries(bm), pbr('clay_plaster', { color: '#f6f0e6' }).clone(), 0, 0, 0)); }
  // partitions (front face = the back wall of the room in front of it)
  const backWall = (k, mat, tile = 2) => { const zc = -16 * k; bays[k].add(pbox(HALL.x * 2, HALL.h, 0.12, mat, tile, 0, 0, zc - 8 + 0.06)); };
  for (let k = 0; k <= BAYN.length; k++) { const z = HALL.z0 - 16 * k; shell.add(pbox(HALL.x * 2, HALL.h, 0.12, wallM, 2.5, 0, 0, z - (k === 0 ? -0.06 : 0.06) + (k === BAYN.length ? 0.12 : 0))); }
  // outside: shrubs along the walls, a few low hedges
  { const r = rng(9); for (let k = 0; k < 26; k++) { const z = 6 - k * 5 - r() * 2; for (const s of [-1, 1]) if (r() < 0.75) prop('shrub_02', { pick: ['shrub_02_a'], x: s * (8.1 + r() * 0.6), z, s: 0.8 + r() * 0.5, ry: r() * 6, parent: shell }); } }
  { const tp = []; const r = rng(11); for (let k = 0; k < 40; k++) tp.push([(r() < 0.5 ? -1 : 1) * (14 + r() * 30), 6 - r() * 130, 1]); trees(shell, tp, 0, 5.5, 12); }
  // ---------- per-room floor, back wall, wainscot, pendant lamps, a little dressing ----------
  const floors = [pbr('concrete_floor_painted', { color: '#3c4452', rough: 0.25 }), pbr('laminate_floor_02', { rough: 0.5 }), null, pbr('laminate_floor_02', { rough: 0.45, color: '#e8d8c4' }),
    pbr('terrazzo_tiles', { rough: 0.35 }), pbr('concrete_floor_painted', { color: '#c8ccd0', rough: 0.4 }), pbr('laminate_floor_02', { rough: 0.5, color: '#f0e2cc' }), pbr('terrazzo_tiles', { rough: 0.35, color: '#f4ece4' })];
  const backCols = ['#2c3a52', '#cfe0d8', '#e8dcc8', '#dfe6ee', '#efe2cf', '#d6e2ea', '#eadbd2', '#e4ecd8'];
  for (let k = 0; k < BAYN.length; k++) { const zc = -16 * k, g = bays[k];
    if (floors[k]) g.add(mesh(tiled(new T.PlaneGeometry(HALL.x * 2, 16), HALL.x * 2, 16, k === 0 ? 3 : 2.2), floors[k], 0, 0.001, zc, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    backWall(k, pbr('painted_plaster_wall', { color: backCols[k], normal: 0.7 }), 2.5);
    // wainscot on the back wall + chair rail
    if (k !== 0) { g.add(pbox(HALL.x * 2, 1.0, 0.04, pbr('wood_table_001', { color: '#b89068', rough: 0.5 }), 1, 0, 0, zc - 8 + 0.14)); g.add(box(HALL.x * 2, 0.06, 0.07, paint('#f2ece2', 0.4), 0, 1.02, zc - 8 + 0.15)); }
    if (k !== 0) for (const x of [-2.6, 2.6]) { prop('hanging_industrial_lamp', { x, y: HALL.h - 1.4, z: zc - 1.4, parent: g }); const b = sph(0.06, glowM('#fff0c8', 2.6), x, HALL.h - 1.38, zc - 1.4); noInk(b); glowObj(b, '#ffe2b8', 0.55, 6); g.add(b); }
    if (k !== 0) L(0, 3.2, zc - 1.4, '#ffe8cc', 2.4, 9);
  }

  // =====================================================================  0 CHART (a TV-studio stage)
  {
    const g = bays[0], zc = 0;
    const gridT = canvasTex('dio_stageGrid', 1024, 512, (c, w, h) => { c.fillStyle = '#0e131c'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,170,230,0.22)'; c.lineWidth = 2; for (let i = 0; i <= 22; i++) { c.beginPath(); c.moveTo(i * w / 22, 0); c.lineTo(i * w / 22, h); c.stroke(); } for (let j = 0; j <= 9; j++) { c.beginPath(); c.moveTo(0, j * h / 9); c.lineTo(w, j * h / 9); c.stroke(); } });
    const stageM = new T.MeshPhysicalMaterial({ map: gridT, color: '#ffffff', roughness: 0.12, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.3 });
    g.add(box(11.2, 0.14, 4.8, [paint('#141923', 0.3), paint('#141923', 0.3), stageM, paint('#141923', 0.3), paint('#141923', 0.3), paint('#141923', 0.3)], 0, 0.07, zc - 3.2));
    const strip = box(11.2, 0.025, 0.03, glowM('#6ad8ff', 2.8), 0, 0.125, zc - 0.79); noInk(strip); g.add(strip);
    // the LED wall behind: grid lines at 200/400/600/800/1000 TWh, emissive
    const H1 = 3.3 / 945;   // metres per TWh
    const wallT = canvasTex('dio_ledWall', 2048, 800, (c, w, h) => { c.fillStyle = '#0b1220'; c.fillRect(0, 0, w, h); const g2 = c.createRadialGradient(w * 0.5, h * 0.4, 50, w * 0.5, h * 0.5, w * 0.6); g2.addColorStop(0, 'rgba(40,90,170,0.55)'); g2.addColorStop(1, 'rgba(10,20,40,0)'); c.fillStyle = g2; c.fillRect(0, 0, w, h);
      const py = v => h - (0.14 + v * H1 - 0.2) / 4.2 * h; c.font = FONT(30, 700); c.textAlign = 'left';
      for (const v of [200, 400, 600, 800, 1000]) { const y = py(v); c.strokeStyle = 'rgba(140,200,255,0.55)'; c.lineWidth = 3; c.setLineDash([18, 12]); c.beginPath(); c.moveTo(140, y); c.lineTo(w - 40, y); c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(170,215,255,0.95)'; c.fillText(v, 30, y + 10); }
      c.fillStyle = 'rgba(170,215,255,0.9)'; c.font = FONT(26, 700); c.fillText('TWh / YEAR', 30, py(1000) - 40); c.font = FONT(22, 600); c.textAlign = 'right'; c.fillStyle = 'rgba(170,215,255,0.6)'; c.fillText('SOURCE: INTERNATIONAL ENERGY AGENCY', w - 40, h - 26); });
    const lw = new T.Mesh(new T.PlaneGeometry(11.4, 4.2), new T.MeshStandardMaterial({ map: wallT, emissiveMap: wallT, emissive: '#ffffff', emissiveIntensity: 1.25, roughness: 0.25, envMapIntensity: 0.4 })); lw.position.set(0, 0.2 + 2.1, zc - 6.4); lw.userData.ink = false; g.add(lw);
    g.add(pbox(11.7, 4.5, 0.2, paint('#1a1f28', 0.5), 1, 0, 0.05, zc - 6.55));
    const title = label('chartTitle', 'DATA CENTERS WORLDWIDE', 6.4, 0.5, { font: FONT(120), color: '#eaf4ff', k: 1.25, sub: null }); title.position.set(-1.2, 4.0, zc - 6.36); g.add(title);
    const title2 = label('chartTitle2', 'ELECTRICITY USED PER YEAR', 4.2, 0.28, { font: FONT(80, 700), color: '#9fd2ff', k: 1.1 }); title2.position.set(-1.2, 3.62, zc - 6.36); g.add(title2);
    // bars
    const vals = [415, 480, 550, 640, 730, 830, 945]; const years = [2024, 2025, 2026, 2027, 2028, 2029, 2030];
    const cA = new T.Color('#2f86ff'), cB = new T.Color('#ff8a1f'); const bars = [];
    const barGeo = new T.BoxGeometry(0.72, 1, 0.72); barGeo.translate(0, 0.5, 0);
    vals.forEach((v, i) => { const x = -4.7 + i * 1.12, z = zc - 3.7; const col = cA.clone().lerp(cB, i / 6);
      const grad = canvasTex('dio_barGrad' + i, 16, 256, (c, w, h) => { const gr = c.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#' + col.clone().multiplyScalar(0.35).getHexString()); gr.addColorStop(0.7, '#' + col.getHexString()); gr.addColorStop(1, '#' + col.clone().lerp(new T.Color('#ffffff'), 0.35).getHexString()); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
      const m = new T.MeshPhysicalMaterial({ map: grad, emissiveMap: grad, emissive: '#ffffff', emissiveIntensity: 0.32, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.3 });
      const bar = mesh(barGeo, [m, m, plastic('#222', 0.5), plastic('#222', 0.5), m, m], x, 0.14, z); g.add(bar);
      const cap = box(0.74, 0.04, 0.74, glowM('#' + col.clone().lerp(new T.Color('#ffffff'), 0.45).getHexString(), 3.2), x, 0, z); noInk(cap); glowObj(cap, '#' + col.getHexString(), 0.45, 3.5); g.add(cap);
      const ring = box(0.86, 0.02, 0.86, glowM('#' + col.getHexString(), 1.8), x, 0.15, z); noInk(ring); g.add(ring);
      const plinth = box(0.84, 0.22, 0.22, glossy('#0d1118', 0.2), x, 0.25, zc - 2.95); g.add(plinth);
      const yl = label('chartY' + i, String(years[i]), 0.72, 0.2, { font: FONT(120), color: '#e6f1ff', k: 1.15 }); yl.position.set(x, 0.25, zc - 2.835); g.add(yl);
      const vl = label('chartV' + i, v + ' TWh', 1.0, 0.3, { font: FONT(110), color: '#ffffff', k: 1.5 }); g.add(vl);
      bars.push({ bar, cap, vl, x, z, h: v * H1, col }); });
    // the "more than 2x" arc from the 2024 top to the 2030 top
    const p0 = new T.Vector3(bars[0].x, 0.14 + bars[0].h + 0.55, bars[0].z), p1 = new T.Vector3(bars[6].x, 0.14 + bars[6].h + 0.45, bars[6].z);
    const arc = new T.QuadraticBezierCurve3(p0, new T.Vector3((p0.x + p1.x) / 2, p1.y + 0.7, bars[0].z), p1);
    const arcGeo = new T.TubeGeometry(arc, 96, 0.025, 8); const arcM = mesh(arcGeo, glowM('#ffe28a', 2.6), 0, 0, 0, { cast: false }); noInk(arcM); g.add(arcM);
    const head = mesh(new T.ConeGeometry(0.08, 0.2, 16), glowM('#ffe28a', 2.6), p1.x, p1.y - 0.06, p1.z, { cast: false, rot: [Math.PI, 0, 0] }); noInk(head); g.add(head);
    const twice = label('chartTwice', 'MORE THAN 2×', 2.2, 0.42, { font: FONT(120), color: '#ffe28a', k: 1.7 }); twice.position.set((p0.x + p1.x) / 2, p1.y + 0.62, bars[0].z + 0.05); g.add(twice);
    // Japan: a white glossy bar with the red disc, the islands extruded on top, a label, an "=" laser line
    const jx = 4.25, jz = zc - 3.7, jh = bars[6].h;
    const jM = new T.MeshPhysicalMaterial({ color: '#f6f4f0', roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.2, emissive: '#ffffff', emissiveIntensity: 0.08 });
    const jbar = mesh(barGeo, jM, jx, 0.14, jz); g.add(jbar);
    const disc = mesh(new T.CircleGeometry(0.22, 48), glossy('#d0122c', 0.2, { emissive: '#d0122c', emissiveIntensity: 0.35 }), 0, 0, 0.361, { cast: false }); jbar.add(disc);
    const jcap = box(0.74, 0.04, 0.74, glowM('#ffd2d8', 3.0), jx, 0, jz); noInk(jcap); glowObj(jcap, '#ff8090', 0.45, 3.5); g.add(jcap);
    const jring = box(0.86, 0.02, 0.86, glowM('#ff6070', 1.8), jx, 0.15, jz); noInk(jring); g.add(jring);
    const jpl = box(0.84, 0.22, 0.22, glossy('#0d1118', 0.2), jx, 0.25, zc - 2.95); g.add(jpl);
    const jyl = label('chartJ', 'JAPAN', 0.72, 0.2, { font: FONT(120), color: '#ffd0d6', k: 1.15 }); jyl.position.set(jx, 0.25, zc - 2.835); g.add(jyl);
    const shapes = MAPD.japan.map(r => { const s = new T.Shape(); for (let i = 0; i < r.length; i += 2) { const x = (r[i] - 137.5) * 0.81 * 0.068, y = (r[i + 1] - 37.5) * 0.068; i ? s.lineTo(x, y) : s.moveTo(x, y); } return s; });
    const jg = new T.ExtrudeGeometry(shapes, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 2 }); jg.translate(0, 0, -0.035);
    const isl = mesh(jg, glossy('#e0162e', 0.18, { emissive: '#ff2040', emissiveIntensity: 0.25 }), jx, 0, jz); g.add(isl);
    const jlab = label('chartJapan', 'JAPAN', 1.5, 0.62, { font: FONT(120), color: '#ffffff', k: 1.5, sub: 'THE WHOLE COUNTRY, TODAY', subColor: '#ffc2ca' }); g.add(jlab);
    const eqM = glowM('#fff2b0', 2.8); const eqs = []; for (let k = 0; k < 7; k++) { const d = box(0.1, 0.022, 0.022, eqM, bars[6].x + 0.42 + k * 0.17, 0, jz); noInk(d); g.add(d); eqs.push(d); }
    const eq = label('chartEq', '=', 0.5, 0.5, { font: FONT(150), color: '#fff2b0', k: 1.8 }); g.add(eq);
    // studio dressing: light stands, flight cases, cables, plants, a monitor desk
    const stand = (x, z, ry) => { const s = new T.Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s);
      for (let k = 0; k < 3; k++) { const a = k * 2.09; const leg = cyl(0.015, 0.015, 0.9, darkMetal, Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25); leg.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); leg.position.y = 0.38; s.add(leg); }
      s.add(cyl(0.022, 0.022, 2.1, darkMetal, 0, 0.6, 0)); const head = new T.Group(); head.position.set(0, 2.75, 0); head.rotation.x = 0.35; s.add(head);
      head.add(mesh(new T.CylinderGeometry(0.16, 0.2, 0.34, 24), darkMetal, 0, 0, 0, { rot: [Math.PI / 2, 0, 0] })); const lens = mesh(new T.CircleGeometry(0.15, 24), glowM('#fff4dc', 3.0), 0, 0, -0.172, { rot: [0, Math.PI, 0], cast: false }); noInk(lens); head.add(lens);
      for (let k = 0; k < 4; k++) head.add(box(0.36, 0.008, 0.12, darkMetal, 0, (k - 1.5) * 0.09, -0.24)); };
    stand(-6.2, zc - 4.6, -0.6); stand(6.2, zc - 4.6, 0.6); stand(-6.3, zc - 0.2, -1.9);
    const caseM = paint('#202226', 0.45); for (const [x, z, h, ry] of [[-6.3, zc - 6.8, 0.7, 0.1], [-6.25, zc - 6.75, 0.5, -0.05], [6.2, zc - 6.7, 0.6, -0.1], [6.0, zc + 2.6, 0.55, 0.3]]) { const c2 = new T.Group(); c2.position.set(x, 0, z); c2.rotation.y = ry; g.add(c2); c2.add(pbox(0.8, h, 0.55, caseM, 1, 0, 0, 0)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) c2.add(box(0.05, h + 0.01, 0.05, steel, sx * 0.39, h / 2, sz * 0.27)); c2.add(box(0.16, 0.02, 0.03, steel, 0, h * 0.7, 0.28)); }
    prop('potted_plant_02', { x: -6.2, z: zc + 1.4, s: 1.3, parent: g }); prop('potted_plant_02', { x: 6.25, z: zc + 0.6, s: 1.2, ry: 2, parent: g });
    const cab = []; for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i <= 12; i++) pts.push(new T.Vector3(-6.2 + i * 0.4 + k * 0.6, 0.012, zc - 4.6 + Math.sin(i * 0.9 + k) * 0.25 + k * 1.4)); cab.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, 0.012, 6)); }
    g.add(mesh(mergeGeometries(cab), paint('#111114', 0.5), 0, 0, 0, { cast: false }));
    L(0, 3.0, zc - 2, '#cfe4ff', 2.2, 10); L(-5.5, 2.6, zc - 4.4, '#fff0d8', 2.0, 7); L(5.5, 2.6, zc - 4.4, '#fff0d8', 2.0, 7);
    appliers.push((st) => {
      const ch = st.chart ?? 1, jp = st.japan ?? 0;
      bars.forEach((b, i) => { const gr = eOut(seg(ch, i * 0.1, i * 0.1 + 0.36)); const h = Math.max(0.001, b.h * gr); b.bar.scale.y = h; b.bar.visible = gr > 0.002; b.cap.position.y = 0.14 + h; b.cap.visible = gr > 0.002;
        const lv = seg(gr, 0.85, 1); b.vl.visible = lv > 0.01; b.vl.material.opacity = lv; b.vl.position.set(b.x, 0.14 + h + 0.28, b.z); });
      const tw = seg(ch, 0.86, 1); arcM.visible = tw > 0.01; arcGeo.setDrawRange(0, Math.floor(arcGeo.index.count * tw / 3) * 3); head.visible = tw > 0.97; twice.visible = tw > 0.5; twice.material.opacity = seg(tw, 0.5, 1);
      const jg2 = eOut(seg(jp, 0, 0.6)); const jh2 = Math.max(0.001, jh * jg2); jbar.scale.y = jh2; jbar.visible = jg2 > 0.002; disc.scale.set(1, 1 / jh2, 1); disc.position.y = Math.max(0, 1 - 0.42 / jh2);
      jcap.position.y = 0.14 + jh2; jcap.visible = jbar.visible; const ip = eBack(seg(jp, 0.45, 0.8)); isl.visible = ip > 0.01; isl.scale.setScalar(Math.max(0.001, ip)); isl.position.y = 0.14 + jh2 + 0.53 * ip;
      jlab.visible = jp > 0.6; jlab.material.opacity = seg(jp, 0.6, 0.85); jlab.position.set(jx, 0.14 + jh2 + 1.36, jz + 0.05);
      const el = seg(jp, 0.75, 1); eqs.forEach((d, k) => { d.visible = el * 7 > k; d.position.y = 0.14 + jh + 0.05; }); eq.visible = el > 0.6; eq.material.opacity = seg(el, 0.6, 1); eq.position.set((bars[6].x + jx) / 2, 0.14 + jh + 0.38, jz + 0.1);
    });
  }

  // ---------- only the room the camera is in is drawn (the hall shell always is); everything is visible again after
  // the frame so rays (sun visibility, feet on floors) always see the whole world
  const prevB = K.S.onBeforeRender, prevA = K.S.onAfterRender; const tmp = new T.Vector3();
  K.S.onBeforeRender = function (r, s, cam, ...a) { if (prevB) prevB.call(this, r, s, cam, ...a); if (!cam || !cam.isPerspectiveCamera) return;
    tmp.copy(cam.position).sub(O); if (Math.abs(tmp.x) > HALL.x + 0.3 || tmp.z > HALL.z0 || tmp.z < HALL.z1) return;
    const k = Math.round(-tmp.z / 16); bays.forEach((b, i) => (b.visible = i === k)); };
  K.S.onAfterRender = function (...a) { if (prevA) prevA.apply(this, a); bays.forEach(b => (b.visible = true)); };

  return {
    apply(st, f) { appliers.forEach(fn => fn(st, f)); },
    update(t) { updaters.forEach(fn => fn(t)); },
  };
}
