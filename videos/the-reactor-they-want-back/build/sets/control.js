// CONTROL - a big 1970s nuclear plant control room (metres, built relative to O = CONTROL (480, 0, 0)).
// Layout (looking from the room's front wall toward the board, i.e. toward -z; +x is to the right):
//   - THE BOARD: a horseshoe of benchboard sections (sloped desk at 0.8-1.02 m with switches, lamp pairs and mimic
//     lines; vertical panel 1.02-2.32 m with edgewise meters, round dials, strip-chart recorders, mimic diagram and
//     status lamps; an annunciator tile band 2.32-2.68 m; a hood with a downlight strip). Eight straight sections
//     along the back (front lip at z -8.3, x -5..5) and three on each wing turned 40 deg toward the room
//     (left wing ends near (-7.9, -5.9), right wing near (7.9, -5.9)). Tall auxiliary cabinets on both side walls
//     (left x -8.35 for z -5.5..-3.0, right x 8.35 for z -5.5..-1.8).
//   - KEY PROPS on the centre of the back board: section 3 (x -0.625): the "PORV" indicator plate with OPEN (red) /
//     CLOSED (green) lamps and a pressurizer mimic, and the big "PRESSURIZER LEVEL" gauge; section 4 (x 0.625):
//     REACTOR POWER and TURBINE SPEED gauges and the 12-lamp STARTUP PERMISSIVES strip; section 5 (x 1.875): the
//     CONTROL ROD POSITION display (core map + 8 group bar graphs). In era 'now' a big status screen hangs above the
//     board centre (y 2.95-3.75) and flat screens are fitted over four panel sections and on the desks.
//   - OPERATORS' DESK: two steel desks side by side at z -4.6 (x -1.05 / 1.05), chairs on their +z side facing the
//     board; phones, binders, log books, ashtray, mugs, a desk lamp. Clear floor (vinyl) between the board lip
//     (z -8.3) and the desks (z -5.1) for standing operators.
//   - SUPERVISOR'S DESK at (5.3, 0, -0.6), facing the board; filing cabinets and a procedure-binder rack on the
//     front/left walls; DOORWAY in the left wall (x -9, z -2.15..-1.05) into a lit corridor, EXIT sign above.
//   - Ceiling 3.9 m, acoustic tiles with fluorescent troffers; carpet in the middle, vinyl tiles elsewhere.
// No windows: the 'indoor' sun stands in for the overhead key (walls and ceiling do not cast).
// State (st.*, every frame): era '1979'|'now'|'idle', alarm 0..1, valveLight 'closed'|'open'|'off' (the PORV
// lamps; 'closed' = green CLOSED lit), level 0..1 (pressurizer level needle), rods 0..1, rpm 0..1, power 0..1,
// startup 0..1 (permissive lamps turning green one by one), approval true/false (status screen text, era 'now').
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const SPOTS = {
  panel_1: [-2.3, 0, -7.7], panel_2: [1.4, 0, -7.7], panel_3: [3.4, 0, -7.65], panel_wingL: [-5.6, 0, -6.6], panel_wingR: [5.6, 0, -6.6],
  porv: [-0.55, 0, -7.75], level: [-0.2, 0, -7.75], rods: [2.15, 0, -7.7],
  desk_sit: [-1.0, 0.47, -3.78], desk_sit2: [1.05, 0.47, -3.78], desk_stand: [0.05, 0, -3.55],
  supervisor: [5.3, 0, 0.25], supervisor_sit: [5.3, 0.47, 0.12],
  doorway: [-8.1, 0, -1.6], doorway_out: [-9.6, 0, -1.6], center: [0.2, 0, -6.4],
};
export const CAMS = {
  wide: { pos: [0.6, 1.72, 2.6], tgt: [-0.3, 1.45, -8], fov: 58 },
  wide_left: { pos: [5.6, 1.8, 1.9], tgt: [-3.0, 1.35, -7.4], fov: 56 },
  panel_medium: { pos: [-0.6, 1.58, -4.9], tgt: [-0.7, 1.5, -8.9], fov: 50 },
  porv_close: { pos: [-0.78, 1.44, -8.45], tgt: [-0.93, 1.41, -8.97], fov: 34 },
  level_close: { pos: [-0.33, 1.74, -8.42], tgt: [-0.355, 1.74, -8.97], fov: 34 },
  rods_close: { pos: [1.875, 1.58, -7.65], tgt: [1.875, 1.56, -8.97], fov: 44 },
  power_close: { pos: [0.62, 1.7, -7.95], tgt: [0.625, 1.66, -8.97], fov: 40 },
  startup_close: { pos: [0.62, 1.4, -7.95], tgt: [0.625, 1.27, -8.97], fov: 40 },
  status_screen: { pos: [0.2, 1.7, -5.2], tgt: [0.0, 3.25, -9.0], fov: 46 },
  desk_medium: { pos: [2.5, 1.5, -1.5], tgt: [-0.1, 0.95, -4.6], fov: 50 },
  supervisor: { pos: [2.2, 1.55, -3.2], tgt: [5.3, 1.2, -0.2], fov: 50 },
  doorway: { pos: [-3.6, 1.6, -4.2], tgt: [-8.8, 1.25, -1.6], fov: 50 },
};

const D2R = Math.PI / 180;
const BY = 0.80, BRISE = 0.22, BRUN = 0.66, VY0 = 1.02, VY1 = 2.32, VZ = -0.67, H = 3.9;
const BANG = Math.atan2(BRISE, BRUN), BLEN = Math.hypot(BRISE, BRUN);
const Yax = new THREE.Vector3(0, 1, 0), Xax = new THREE.Vector3(1, 0, 0), ONE = new THREE.Vector3(1, 1, 1);
const qBench = new THREE.Quaternion().setFromAxisAngle(Xax, -(Math.PI / 2 - BANG));
const nBench = new THREE.Vector3(0, Math.cos(BANG), Math.sin(BANG));
const LAMP = { red: '#ff2a18', green: '#20ff4a', amber: '#ffa516', white: '#fff2d6', blue: '#3a90ff' };

// instanced plane/box material that shows one cell of an atlas per instance (attribute aCell)
function atlasify(mat, cols, rows) {
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aCell;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv = (uv + vec2(mod(aCell, ${cols}.0), ${rows - 1}.0 - floor(aCell / ${cols}.0))) / vec2(${cols}.0, ${rows}.0);\n#endif`);
  };
  mat.customProgramCacheKey = () => 'ctlAtlas' + cols + 'x' + rows; return mat;
}
function fit(c, text, maxW, px, weight = 'bold', fam = 'DejaVu Sans') { let s = px; do { c.font = `${weight} ${s}px ${fam}`; s -= 1; } while (c.measureText(text).width > maxW && s > 6); }
function plate(c, x, y, w, h, text, { bg = '#1c1e1d', fg = '#eeeee4', px = null, lines = null } = {}) {
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 1.5, y + 2, w, h); c.fillStyle = bg; c.fillRect(x, y, w, h);
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(x, y, w, 1.2); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  const ls = lines || [text]; const lh = h / ls.length;
  ls.forEach((t, i) => { fit(c, t, w * 0.9, px || Math.round(lh * 0.62)); c.fillText(t, x + w / 2, y + lh * (i + 0.55)); });
}
function grain(c, w, h, r, n = 4000, a = 0.05) { for (let i = 0; i < n; i++) { c.fillStyle = r() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(40,30,20,${a})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); } }
const pick = (r, a) => a[Math.floor(r() * a.length)];

const SYS = ['REACTOR COOLANT', 'PRESSURIZER', 'MAKEUP & PURIFICATION', 'DECAY HEAT REMOVAL', 'MAIN FEEDWATER', 'EMERGENCY FEEDWATER', 'MAIN STEAM', 'CONDENSATE',
  'TURBINE GENERATOR', 'ELECTRICAL DISTRIBUTION', 'CONTAINMENT', 'RADIATION MONITORING', 'CORE FLOODING', 'INTERMEDIATE COOLING', 'CIRCULATING WATER', 'DIESEL GENERATORS', 'SPENT FUEL COOLING', 'NUCLEAR SERVICES'];
const ANN = ['RC PUMP 1A|TRIP', 'PZR LEVEL|HI', 'PZR PRESS|LO', 'RCDT TEMP|HI', 'MS ISOL|ACTUATED', 'FW PUMP 1A|TRIP', 'CONT PRESS|HI', 'BWST LEVEL|LO', 'ESF|ACTUATED', 'RCP SEAL|LEAK', 'REACTOR|TRIP',
  'TURBINE|TRIP', 'HPI|ACTUATED', 'OTSG A|LEVEL LO', 'COND VAC|LO', 'DH PUMP|OVERLOAD', 'RCS FLOW|LO', 'CRDM|FAULT', 'NI POWER|RANGE HI', 'EFW|ACTUATED', 'SUMP LEVEL|HI', 'RAD MON|ALARM', 'PORV|OUTLET TEMP HI',
  'LETDOWN|ISOLATED', 'MU TANK|LEVEL LO', 'GEN BKR|OPEN', 'DIESEL|START', '4KV BUS|UNDERVOLT', 'CORE FLOOD|TANK LO', 'OTSG B|LEVEL LO', 'HOTWELL|LEVEL LO', 'CCW|FLOW LO', 'SEAL INJ|FLOW LO', 'RC DRAIN|TANK HI',
  'QUENCH TK|PRESS HI', 'STACK RAD|HI', 'FAN COOLER|TRIP', 'NSR|COMPUTER', 'ICS|TRANSFER', 'ROD|ASYMMETRY'];
const UNITS = ['PSIG', 'DEG F', 'GPM', '%', 'IN', 'AMPS', 'KV', 'MW', 'LBS/HR', 'FT', 'CPS', 'MR/HR'];
const TAGS = ['RC-P1A', 'MU-V16', 'FW-V5A', 'MS-V2B', 'DH-P1B', 'CO-P2A', 'EF-V12', 'NS-P1', 'RC-V2', 'IC-V4', 'MU-P1C', 'BS-V1A', 'CF-V1B', 'SW-P2'];

// ---------------- atlases (one texture, one cell per instance) ----------------
function edgeAtlas(K) {   // 8x8 edgewise meters, cell 128x384
  return K.canvasTex('ctlEdgeAtlas', 1024, 3072, (c) => { const r = K.rng(71);
    for (let k = 0; k < 64; k++) { const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 384; c.save(); c.translate(x0, y0);
      c.fillStyle = '#111'; c.fillRect(0, 0, 128, 384); const g = c.createLinearGradient(0, 0, 128, 0); g.addColorStop(0, '#e4dfcf'); g.addColorStop(0.5, '#f6f2e6'); g.addColorStop(1, '#ddd7c6'); c.fillStyle = g; c.fillRect(6, 6, 116, 372);
      c.fillStyle = '#222'; c.textAlign = 'center'; c.font = 'bold 17px DejaVu Sans'; c.fillText(pick(r, UNITS), 64, 30);
      const top = 48, bot = 350; const zone = r(); if (zone < 0.7) { c.fillStyle = 'rgba(40,170,70,0.75)'; const a = top + (bot - top) * (0.3 + r() * 0.2); c.fillRect(80, a, 12, (bot - top) * 0.3); c.fillStyle = 'rgba(220,40,30,0.8)'; c.fillRect(80, top, 12, (bot - top) * (0.1 + r() * 0.1)); }
      c.strokeStyle = '#1a1a1a'; c.lineWidth = 2; c.beginPath(); c.moveTo(76, top); c.lineTo(76, bot); c.stroke(); const max = pick(r, [100, 150, 200, 250, 500, 1000, 2500]);
      for (let i = 0; i <= 50; i++) { const y = bot - (bot - top) * i / 50; const L = i % 10 === 0 ? 22 : i % 5 === 0 ? 15 : 8; c.lineWidth = i % 5 === 0 ? 2 : 1; c.beginPath(); c.moveTo(76, y); c.lineTo(76 - L, y); c.stroke();
        if (i % 10 === 0) { c.font = 'bold 15px DejaVu Sans'; c.textAlign = 'right'; c.fillText(String(Math.round(max * i / 50)), 50, y + 5); } }
      const v = 0.25 + r() * 0.55, py = bot - (bot - top) * v; c.fillStyle = '#0c0c0c'; c.beginPath(); c.moveTo(118, py - 7); c.lineTo(60, py - 1.5); c.lineTo(60, py + 1.5); c.lineTo(118, py + 7); c.fill();
      if (r() < 0.4) { const sy = bot - (bot - top) * (v + 0.1 + r() * 0.15); c.fillStyle = '#c8201a'; c.beginPath(); c.moveTo(122, sy - 5); c.lineTo(100, sy); c.lineTo(122, sy + 5); c.fill(); }
      const gl = c.createLinearGradient(0, 0, 128, 384); gl.addColorStop(0, 'rgba(255,255,255,0.22)'); gl.addColorStop(0.35, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.fillRect(6, 6, 116, 372); c.restore(); } });
}
function dialAtlas(K) {   // 8x8 round dials, cell 256
  return K.canvasTex('ctlDialAtlas', 2048, 2048, (c) => { const r = K.rng(83);
    for (let k = 0; k < 64; k++) { const cx = (k % 8) * 256 + 128, cy = Math.floor(k / 8) * 256 + 128; c.fillStyle = '#121212'; c.fillRect(cx - 128, cy - 128, 256, 256);
      const g = c.createRadialGradient(cx - 30, cy - 40, 10, cx, cy, 124); g.addColorStop(0, r() < 0.8 ? '#fbf8ee' : '#f2f2f2'); g.addColorStop(1, '#ddd6c4'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, 122, 0, 7); c.fill();
      const ang = v => (225 - 270 * v) * D2R, P = (v, R) => [cx + Math.cos(ang(v)) * R, cy - Math.sin(ang(v)) * R]; const max = pick(r, [10, 100, 150, 600, 2500, 3000, 800]);
      if (r() < 0.75) { c.lineWidth = 12; c.strokeStyle = 'rgba(30,160,70,0.75)'; c.beginPath(); c.arc(cx, cy, 95, -ang(0.35), -ang(0.75), false); c.stroke(); c.strokeStyle = 'rgba(215,35,25,0.85)'; c.beginPath(); c.arc(cx, cy, 95, -ang(0.85), -ang(1), false); c.stroke(); }
      c.strokeStyle = '#151515'; for (let i = 0; i <= 50; i++) { const L = i % 10 === 0 ? 20 : i % 5 === 0 ? 14 : 7; c.lineWidth = i % 5 === 0 ? 3 : 1.5; const [a, b] = P(i / 50, 104), [d, e] = P(i / 50, 104 - L); c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
      c.fillStyle = '#151515'; c.font = 'bold 19px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i <= 5; i++) { const [a, b] = P(i / 5, 70); c.fillText(String(Math.round(max * i / 5)), a, b); }
      c.font = 'bold 17px DejaVu Sans'; c.fillText(pick(r, UNITS), cx, cy + 40); c.font = '13px DejaVu Sans'; c.fillText(pick(r, TAGS), cx, cy + 62);
      const v = 0.15 + r() * 0.7; const [nx, ny] = P(v, 100); c.strokeStyle = '#0a0a0a'; c.lineWidth = 5; c.beginPath(); c.moveTo(cx - (nx - cx) * 0.18, cy - (ny - cy) * 0.18); c.lineTo(nx, ny); c.stroke(); c.strokeStyle = '#c81e16'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx + (nx - cx) * 0.78, cy + (ny - cy) * 0.78); c.lineTo(nx, ny); c.stroke();
      c.fillStyle = '#222'; c.beginPath(); c.arc(cx, cy, 11, 0, 7); c.fill(); const gl = c.createLinearGradient(cx - 120, cy - 120, cx + 60, cy + 60); gl.addColorStop(0, 'rgba(255,255,255,0.3)'); gl.addColorStop(0.45, 'rgba(255,255,255,0)'); c.fillStyle = gl; c.beginPath(); c.arc(cx, cy, 122, 0, 7); c.fill(); } });
}
function recAtlas(K) {   // 4x4 strip-chart recorders, cell 512x384
  return K.canvasTex('ctlRecAtlas', 2048, 1536, (c) => { const r = K.rng(97);
    for (let k = 0; k < 16; k++) { const x0 = (k % 4) * 512, y0 = Math.floor(k / 4) * 384; c.save(); c.translate(x0, y0);
      c.fillStyle = '#2a2c2c'; c.fillRect(0, 0, 512, 384); c.fillStyle = '#3c3f3e'; c.fillRect(0, 0, 512, 52); c.fillStyle = '#e8e4d0'; c.font = 'bold 26px DejaVu Sans'; c.textAlign = 'left'; c.fillText(pick(r, TAGS).replace('-', '-T') + '  ' + pick(r, UNITS), 18, 36);
      c.fillStyle = '#d02018'; c.beginPath(); c.arc(480, 26, 9, 0, 7); c.fill();
      const px0 = 20, py0 = 66, pw = 472, ph = 300; const g = c.createLinearGradient(0, py0, 0, py0 + ph); g.addColorStop(0, '#e9ecd8'); g.addColorStop(0.5, '#f8f8ec'); g.addColorStop(1, '#dfe2cc'); c.fillStyle = g; c.fillRect(px0, py0, pw, ph);
      c.strokeStyle = 'rgba(60,140,90,0.45)'; c.lineWidth = 1; for (let i = 0; i <= 20; i++) { c.beginPath(); c.moveTo(px0 + pw * i / 20, py0); c.lineTo(px0 + pw * i / 20, py0 + ph); c.stroke(); } const off = r() * 30;
      for (let j = 0; j < 14; j++) { const y = py0 + ((j * 24 + off) % ph); c.beginPath(); c.moveTo(px0, y); c.lineTo(px0 + pw, y); c.stroke(); } c.lineWidth = 2; c.strokeStyle = 'rgba(40,110,70,0.6)'; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(px0 + pw * i / 4, py0); c.lineTo(px0 + pw * i / 4, py0 + ph); c.stroke(); }
      c.fillStyle = 'rgba(40,90,60,0.8)'; c.font = '14px DejaVu Sans'; c.textAlign = 'center'; for (let i = 0; i <= 4; i++) c.fillText(String(i * 25), px0 + pw * i / 4, py0 + 16);
      const n = 1 + Math.floor(r() * 3); for (let p = 0; p < n; p++) { const col = ['#c81e1e', '#1e3cc8', '#178a3a'][p]; c.strokeStyle = col; c.lineWidth = 2.6; c.beginPath(); let x = px0 + pw * (0.25 + r() * 0.5); const jump = r() < 0.3 ? py0 + ph * (0.2 + r() * 0.5) : -1;
        for (let y = py0 + 20; y < py0 + ph; y += 4) { x += (r() - 0.5) * 7 + Math.sin(y * 0.05 + p) * 1.2; if (jump > 0 && Math.abs(y - jump) < 3) x += (r() < 0.5 ? -1 : 1) * pw * 0.25; x = Math.max(px0 + 6, Math.min(px0 + pw - 6, x)); if (y === py0 + 20) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); c.fillStyle = col; c.fillRect(x - 5, py0 + 6, 10, 12); }
      const sh = c.createLinearGradient(0, py0, 0, py0 + ph); sh.addColorStop(0, 'rgba(0,0,0,0.3)'); sh.addColorStop(0.12, 'rgba(0,0,0,0)'); sh.addColorStop(0.88, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.3)'); c.fillStyle = sh; c.fillRect(px0, py0, pw, ph); c.restore(); } });
}
function annAtlas(K) {   // 8x5 annunciator window labels, cell 128x100
  return K.canvasTex('ctlAnnAtlas', 1024, 500, (c) => { for (let k = 0; k < 40; k++) { const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 100; c.fillStyle = '#e9e6dc'; c.fillRect(x0, y0, 128, 100);
    const g = c.createRadialGradient(x0 + 64, y0 + 50, 5, x0 + 64, y0 + 50, 80); g.addColorStop(0, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(160,150,130,0.35)'); c.fillStyle = g; c.fillRect(x0, y0, 128, 100);
    c.strokeStyle = '#2a2a2a'; c.lineWidth = 5; c.strokeRect(x0 + 2.5, y0 + 2.5, 123, 95); c.fillStyle = '#141414'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const ls = ANN[k % ANN.length].split('|'); ls.forEach((t, i) => { fit(c, t, 108, 21); c.fillText(t, x0 + 64, y0 + 50 + (i - (ls.length - 1) / 2) * 26); }); } });
}

export async function build(K, O) {
  const { pbr, tiled, pbox, mesh, box, cyl, sph, glowM, glass, paint, metal, canvasTex, rng, L, prop } = K;
  await K.need(['metal_office_desk', 'binder_notebook', 'office_notepads', 'vintage_telephone_wall_clock', 'korean_fire_extinguisher_01', 'clipboard', 'cigarette_pack', 'potted_plant_02', 'drawer_cabinet', 'desk_lamp_arm_01', 'wall_clock', 'metal_trash_can']);
  const g = new THREE.Group(); g.position.copy(O); K.add(g);
  const r0 = rng(4242);
  const era = { '1979': new THREE.Group(), now: new THREE.Group(), idle: new THREE.Group(), modern: new THREE.Group(), chairs: new THREE.Group() };
  Object.values(era).forEach(e => g.add(e));
  const glows = [];   // [mat, baseColor] glowing materials dimmed when the room is shut down

  // ---------------- room shell ----------------
  const wallM = pbr('painted_plaster_wall', { color: '#ece6d6', normal: 0.6 }); const wallLow = pbr('painted_plaster_wall', { color: '#8e9c88', normal: 0.6, rough: 0.8 });
  const nocast = o => { o.castShadow = false; return o; };
  g.add(nocast(pbox(18.2, 1.0, 0.15, wallLow, 1.5, 0, 0, -9.48))); g.add(nocast(pbox(18.2, H - 1.0, 0.15, wallM, 2, 0, 1.0, -9.48)));
  g.add(nocast(pbox(18.2, 1.0, 0.15, wallLow, 1.5, 0, 0, 3.28))); g.add(nocast(pbox(18.2, H - 1.0, 0.15, wallM, 2, 0, 1.0, 3.28)));
  for (const [z0, z1] of [[-9.5, -2.15], [-1.05, 3.3]]) { const d = z1 - z0; g.add(nocast(pbox(0.15, 1.0, d, wallLow, 1.5, -9.07, 0, (z0 + z1) / 2))); g.add(nocast(pbox(0.15, H - 1.0, d, wallM, 2, -9.07, 1.0, (z0 + z1) / 2))); }
  g.add(nocast(pbox(0.15, H - 2.15, 1.1, wallM, 2, -9.07, 2.15, -1.6)));
  g.add(nocast(pbox(0.15, 1.0, 12.8, wallLow, 1.5, 9.07, 0, -3.1))); g.add(nocast(pbox(0.15, H - 1.0, 12.8, wallM, 2, 9.07, 1.0, -3.1)));
  for (const [x, z, w, d] of [[0, -9.39, 18, 0.03], [0, 3.19, 18, 0.03], [-8.98, -5.8, 0.03, 7.3], [-8.98, 1.1, 0.03, 4.3], [8.98, -3.1, 0.03, 12.6]]) g.add(nocast(box(w, 0.1, d, paint('#2b2b28', 0.5), x, 0.05, z)));   // cove base
  for (const [x, z, w, d] of [[0, -9.38, 18, 0.05], [0, 3.18, 18, 0.05], [-8.97, -5.8, 0.05, 7.3], [-8.97, 1.1, 0.05, 4.3], [8.97, -3.1, 0.05, 12.6]]) g.add(nocast(box(w, 0.05, d, paint('#c9c1aa', 0.5), x, 1.0, z)));   // chair rail
  // floor: vinyl tiles everywhere, a blue-grey carpet in the middle
  g.add(mesh(tiled(new THREE.PlaneGeometry(18, 12.8), 18, 12.8, 1.8), pbr('old_linoleum_flooring_01', { color: '#e8e2d4', rough: 0.55, envI: 0.8 }), 0, 0, -3.1, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(mesh(tiled(new THREE.PlaneGeometry(9.0, 6.4), 9, 6.4, 2.5), pbr('dirty_carpet', { color: '#8aa0b4', normal: 0.8 }), 0.4, 0.006, -2.7, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  g.add(nocast(box(9.06, 0.012, 0.06, metal('#9a9890', 0.4), 0.4, 0.006, -5.9))); g.add(nocast(box(9.06, 0.012, 0.06, metal('#9a9890', 0.4), 0.4, 0.006, 0.5)));
  // ceiling: acoustic tiles in a T-bar grid, fluorescent troffers
  const ceilT = canvasTex('ctlCeil', 512, 512, (c, w) => { const r = rng(5); c.fillStyle = '#f1efe8'; c.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(90,85,75,${0.08 + r() * 0.2})`; c.beginPath(); c.arc(r() * w, r() * w, 0.6 + r() * 1.6, 0, 7); c.fill(); }
    c.strokeStyle = '#d8d6d0'; c.lineWidth = 10; c.strokeRect(0, 0, w, w); c.strokeStyle = '#b8b6b0'; c.lineWidth = 2; c.strokeRect(5, 5, w - 10, w - 10); }, { repeat: [30, 21.3] });
  g.add(mesh(new THREE.PlaneGeometry(18, 12.8), new THREE.MeshStandardMaterial({ map: ceilT, roughness: 0.95 }), 0, H, -3.1, { rot: [Math.PI / 2, 0, 0], cast: false }));
  const louver = canvasTex('ctlLouver', 256, 128, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 5, w / 2, h / 2, w * 0.6); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#d8dce4'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,125,135,0.9)'; c.lineWidth = 3; for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(i * w / 12, 0); c.lineTo(i * w / 12, h); c.stroke(); } for (let j = 1; j < 4; j++) { c.beginPath(); c.moveTo(0, j * h / 4); c.lineTo(w, j * h / 4); c.stroke(); } c.strokeStyle = '#9a9ea6'; c.lineWidth = 10; c.strokeRect(0, 0, w, h); });
  const trofPos = []; for (const x of [-6.6, -3.3, 0, 3.3, 6.6]) for (const z of [-7.6, -5.1, -2.6, -0.1, 2.3]) trofPos.push([x, z]);
  const trofM = new THREE.MeshBasicMaterial({ map: louver, color: '#ffffff' }); const trof = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 0.04, 0.6), trofM, trofPos.length); trof.castShadow = false;
  const m4 = new THREE.Matrix4(); trofPos.forEach(([x, z], i) => { m4.makeTranslation(x, H - 0.02, z); trof.setMatrixAt(i, m4); trof.setColorAt(i, new THREE.Color(2.2, 2.2, 2.25)); }); trof.userData.ink = false; g.add(trof);
  for (const [x, z] of [[-3.3, -6.3], [3.3, -6.3], [0, -3.8], [-5.5, -1.3], [5.5, -1.3], [0, 1.2]]) L(O.x + x, H - 0.4, O.z + z, '#f2f4ff', 2.4, 9.5);

  // ---------------- shared instanced parts ----------------
  const I = { lamp: [], meter: [], dial: [], rec: [], ann: [], knob: [], grip: [], toggle: [], button: [], hood: [] };
  const lamps = I.lamp, tiles = I.ann;
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion();
  const M = (pos, q = new THREE.Quaternion(), s = ONE) => new THREE.Matrix4().compose(pos, q, s);

  // ---------------- board sections ----------------
  const secs = [];
  function addSec(cx, cz, a, w, type) { const q = new THREE.Quaternion().setFromAxisAngle(Yax, a); const m = M(new THREE.Vector3(cx, 0, cz), q); const sg = new THREE.Group(); sg.position.set(cx, 0, cz); sg.quaternion.copy(q); g.add(sg); secs.push({ i: secs.length, cx, cz, a, w, type, q, m, sg }); }
  for (let k = 0; k < 8; k++) addSec(-4.375 + 1.25 * k, -8.3, 0, 1.25, 'bench');
  for (const s of [-1, 1]) { const a = -s * 40 * D2R; const xa = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)); for (let k = 0; k < 3; k++) { const c = new THREE.Vector3(5 * s, 0, -8.3).addScaledVector(xa, s * 1.25 * (k + 0.5)); addSec(c.x, c.z, a, 1.25, 'bench'); } }
  for (const z of [-4.9, -3.65]) addSec(-8.35, z, Math.PI / 2, 1.25, 'tall');
  for (const z of [-4.9, -3.65, -2.4]) addSec(8.35, z, -Math.PI / 2, 1.25, 'tall');
  const KEY = { porv: 3, power: 4, rods: 5 };   // back-board indices of the story props
  const panelM = (base, seed) => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.42, envMapIntensity: 0.8 });
  const bodyM = paint('#cfc6ac', 0.5), benchBody = paint('#7f9886', 0.45), darkM = paint('#2a2d2b', 0.5), trimM = metal('#8c8c86', 0.35), railM = metal('#c8c8c2', 0.22);
  const lowerT = canvasTex('ctlLower', 512, 280, (c, w, h) => { const r = rng(8); c.fillStyle = '#7f9886'; c.fillRect(0, 0, w, h); grain(c, w, h, r, 3000, 0.05); c.strokeStyle = 'rgba(20,30,20,0.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke(); c.strokeRect(6, 6, w - 12, h - 12);
    for (const x of [w / 2 - 26, w / 2 + 14]) { c.fillStyle = '#444'; c.fillRect(x, h * 0.42, 12, 40); c.fillStyle = 'rgba(255,255,255,0.3)'; c.fillRect(x + 2, h * 0.42 + 2, 3, 36); } c.fillStyle = 'rgba(30,20,10,0.25)'; c.fillRect(0, h - 30, w, 30); });
  const lowerM = new THREE.MeshStandardMaterial({ map: lowerT, roughness: 0.5 });
  const hoodM = paint('#d8d0b8', 0.6);

  // painted panel faces: base paint, mimic, labels, engraved plates; elements recorded for the 3D instances
  function vertFace(sec, reserved, extra) {
    const w = sec.w, CW = 1024, CH = Math.round(1024 * (VY1 - VY0) / w), tall = sec.type === 'tall'; const y0 = tall ? 0.12 : VY0, y1 = tall ? 2.36 : VY1; const CHt = tall ? Math.round(1024 * (y1 - y0) / w) : CH;
    const px = x => (x + w / 2) / w * CW, py = y => (y1 - y) / (y1 - y0) * CHt; const r = rng(100 + sec.i * 13);
    const free = (x0, ya, x1, yb) => !reserved.some(q => x0 < q[2] && x1 > q[0] && ya < q[3] && yb > q[1]);
    const items = [];   // [kind, x, y, extra]
    const sys = SYS[sec.i % SYS.length]; const lineCols = ['#2a62c8', '#d0302a', '#2a9a4a', '#e0a81a', '#7a3aa8', '#1a9ab0'];
    const lc1 = lineCols[Math.floor(sec.i / 2) % lineCols.length], lc2 = lineCols[(Math.floor(sec.i / 3) + 2) % lineCols.length];
    const rows = tall ? [[2.05, 'rec'], [1.72, 'meters'], [1.40, 'dials'], [1.08, 'mimic'], [0.74, 'switches'], [0.42, 'meters2']] : [[2.03, r() < 0.45 ? 'rec' : 'meters'], [1.70, r() < 0.55 ? 'dials' : 'meters'], [1.40, 'mimic'], [1.12, 'strip']];
    for (const [yc, kind] of rows) {
      if (kind === 'meters' || kind === 'meters2') { const n = Math.floor((w - 0.12) / 0.072); for (let k = 0; k < n; k++) { const x = -w / 2 + 0.06 + 0.036 + k * 0.072; if (free(x - 0.03, yc - 0.1, x + 0.03, yc + 0.12)) items.push(['meter', x, yc]); } }
      if (kind === 'dials') { const n = Math.floor((w - 0.1) / 0.18); for (let k = 0; k < n; k++) { const x = -w / 2 + 0.05 + 0.09 + k * ((w - 0.1) / n); if (free(x - 0.08, yc - 0.09, x + 0.08, yc + 0.11)) items.push(['dial', x, yc]); } }
      if (kind === 'rec') { const n = r() < 0.5 ? 3 : 2; const pitch = (w - 0.1) / n; for (let k = 0; k < n; k++) { const x = -w / 2 + 0.05 + pitch * (k + 0.5); if (n === 3) { if (free(x - 0.17, yc - 0.13, x + 0.17, yc + 0.13)) items.push(['rec', x, yc]); } else if (free(x - 0.17, yc - 0.13, x + 0.17, yc + 0.13)) { items.push(['rec', x - 0.13, yc]); items.push(['meter', x + 0.1, yc]); items.push(['meter', x + 0.172, yc]); } } }
      if (kind === 'mimic') { for (let x = -w / 2 + 0.12; x < w / 2 - 0.1; x += 0.2 + r() * 0.08) if (free(x - 0.05, yc - 0.08, x + 0.05, yc + 0.1)) items.push([r() < 0.75 ? 'valve' : 'pump', x, yc - 0.02]); }
      if (kind === 'strip') { for (let x = -w / 2 + 0.05; x < w / 2 - 0.04; x += 0.038) if (free(x - 0.02, yc - 0.03, x + 0.02, yc + 0.05)) items.push(['slamp', x, yc]); }
      if (kind === 'switches') { for (let x = -w / 2 + 0.12; x < w / 2 - 0.08; x += 0.16) if (free(x - 0.06, yc - 0.06, x + 0.06, yc + 0.1)) items.push(['vswitch', x, yc]); }
    }
    const tex = canvasTex('ctlV' + sec.i, CW, CHt, (c) => {
      const base = tall ? '#cfc8b0' : '#d6cdb2'; c.fillStyle = base; c.fillRect(0, 0, CW, CHt); grain(c, CW, CHt, r, 9000, 0.045);
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.03})`; c.fillRect(r() * CW, 0, 2 + r() * 8, CHt); }
      const sh = c.createLinearGradient(0, 0, 0, CHt); sh.addColorStop(0, 'rgba(60,50,30,0.12)'); sh.addColorStop(0.2, 'rgba(0,0,0,0)'); sh.addColorStop(0.85, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(60,50,30,0.15)'); c.fillStyle = sh; c.fillRect(0, 0, CW, CHt);
      c.strokeStyle = 'rgba(40,35,25,0.55)'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, CW - 3, CHt - 3);
      plate(c, CW * 0.1, py(y1 - 0.025), CW * 0.8, 0.05 / w * CW, sys);
      // mimic pipes
      const mY = tall ? 1.08 : 1.40; c.lineCap = 'butt';
      for (const [yy, col] of [[mY - 0.02, lc1], [mY + 0.085, lc2]]) { c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, py(yy) + 1.5); c.lineTo(CW, py(yy) + 1.5); c.stroke(); c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.moveTo(0, py(yy)); c.lineTo(CW, py(yy)); c.stroke(); }
      for (let k = 0; k < 3; k++) { const x = px(-w / 2 + 0.15 + r() * (w - 0.3)); c.strokeStyle = lc2; c.lineWidth = 8; c.beginPath(); c.moveTo(x, py(mY + 0.085)); c.lineTo(x, py(mY - 0.02)); c.stroke(); }
      for (const [kind, x, y] of items) {
        if (kind === 'meter') { c.fillStyle = 'rgba(20,18,15,0.35)'; c.fillRect(px(x - 0.032), py(y + 0.088), 0.064 / w * CW, 0.18 / w * CW); plate(c, px(x - 0.03), py(y - 0.092), 0.06 / w * CW, 0.022 / w * CW, pick(r, TAGS), { px: 11 }); }
        if (kind === 'dial') { c.fillStyle = 'rgba(20,18,15,0.3)'; c.beginPath(); c.arc(px(x) + 2, py(y) + 3, 0.071 / w * CW, 0, 7); c.fill(); plate(c, px(x - 0.06), py(y - 0.078), 0.12 / w * CW, 0.022 / w * CW, pick(r, TAGS) + ' ' + pick(r, UNITS), { px: 11 }); }
        if (kind === 'rec') { c.fillStyle = 'rgba(20,18,15,0.35)'; c.fillRect(px(x - 0.165) + 3, py(y + 0.125) + 4, 0.33 / w * CW, 0.25 / w * CW); }
        if (kind === 'valve' || kind === 'pump') { const X = px(x), Y = py(mY - 0.02), s = 15; c.fillStyle = '#1a1a1a';
          if (kind === 'valve') { c.beginPath(); c.moveTo(X - s, Y - s * 0.7); c.lineTo(X + s, Y + s * 0.7); c.lineTo(X + s, Y - s * 0.7); c.lineTo(X - s, Y + s * 0.7); c.closePath(); c.fill(); c.fillStyle = lc1; c.beginPath(); c.moveTo(X - s + 4, Y - s * 0.45); c.lineTo(X, Y); c.lineTo(X - s + 4, Y + s * 0.45); c.fill(); }
          else { c.beginPath(); c.arc(X, Y, s * 1.1, 0, 7); c.fill(); c.fillStyle = '#e8e2d0'; c.beginPath(); c.arc(X, Y, s * 0.8, 0, 7); c.fill(); c.fillStyle = lc1; c.beginPath(); c.moveTo(X - s * 0.5, Y - s * 0.6); c.lineTo(X + s * 0.7, Y); c.lineTo(X - s * 0.5, Y + s * 0.6); c.fill(); }
          plate(c, X - 0.045 / w * CW, py(mY + 0.03 + 0.05), 0.09 / w * CW, 0.02 / w * CW, pick(r, TAGS), { px: 10 }); }
        if (kind === 'slamp') { c.fillStyle = '#202020'; c.beginPath(); c.arc(px(x), py(y), 0.016 / w * CW, 0, 7); c.fill(); c.fillStyle = '#efeadc'; c.fillRect(px(x - 0.016), py(y + 0.045), 0.032 / w * CW, 0.018 / w * CW); c.fillStyle = '#222'; c.font = 'bold 8px DejaVu Sans'; c.textAlign = 'center'; c.fillText(pick(r, ['HI', 'LO', 'ON', 'TRIP', 'AUTO', 'OPEN', 'RUN']), px(x), py(y + 0.03)); }
        if (kind === 'vswitch') { plate(c, px(x - 0.05), py(y + 0.095), 0.1 / w * CW, 0.022 / w * CW, pick(r, TAGS), { px: 11 }); c.fillStyle = '#111'; c.beginPath(); c.arc(px(x), py(y), 0.03 / w * CW, 0, 7); c.fill(); }
      }
      // field details: dymo tape, a handwritten note, a little grime around the meters
      for (let k = 0; k < 2; k++) { const x = r() * CW * 0.8, y = CHt * (0.15 + r() * 0.7); c.fillStyle = r() < 0.5 ? '#151515' : '#b81c18'; c.fillRect(x, y, 70 + r() * 40, 14); c.fillStyle = '#fff'; c.font = 'bold 10px DejaVu Sans Mono'; c.textAlign = 'left'; c.fillText(pick(r, ['DO NOT USE', 'SEE PROC 2202', 'CAL 3/79', 'SPARE', 'INOP', 'ALT IND']), x + 5, y + 11); }
      if (r() < 0.5) { const x = r() * CW * 0.75, y = CHt * (0.4 + r() * 0.4); c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.2); c.fillStyle = '#f4e58a'; c.fillRect(0, 0, 70, 56); c.strokeStyle = '#2a3a8a'; c.lineWidth = 1.4; for (let l = 0; l < 4; l++) { c.beginPath(); c.moveTo(6, 12 + l * 11); for (let q = 0; q < 8; q++) c.lineTo(8 + q * 7, 12 + l * 11 + (r() - 0.5) * 5); c.stroke(); } c.fillStyle = 'rgba(220,220,200,0.7)'; c.fillRect(18, -5, 32, 12); c.restore(); }
      if (extra) extra(c, px, py, CW, CHt);
    });
    return { tex, items, y0, y1 };
  }
  function benchFace(sec, reserved, extra) {
    const w = sec.w, CW = 1024, CH = Math.round(1024 * BLEN / w); const px = x => (x + w / 2) / w * CW, pt = t => (1 - t) * CH; const r = rng(300 + sec.i * 7);
    const free = (x0, t0, x1, t1) => !reserved.some(q => x0 < q[2] && x1 > q[0] && t0 < q[3] && t1 > q[1]);
    const items = []; const pitch = 0.15; const n = Math.floor((w - 0.06) / pitch);
    for (let k = 0; k < n; k++) { const x = -w / 2 + 0.03 + pitch * (k + 0.5); if (free(x - 0.06, 0.55, x + 0.06, 0.98)) items.push(['sw', x, 0.66]); }
    const front = pick(r, ['sw', 'pb', 'tog']); if (front === 'sw') { for (let k = 0; k < n; k++) { const x = -w / 2 + 0.03 + pitch * (k + 0.5); if (r() < 0.8 && free(x - 0.06, 0.12, x + 0.06, 0.48)) items.push(['sw', x, 0.22]); } }
    else if (front === 'pb') { for (let x = -w / 2 + 0.08; x < w / 2 - 0.06; x += 0.075) if (free(x - 0.03, 0.15, x + 0.03, 0.45)) { items.push(['pb', x, 0.3]); } }
    else { for (let x = -w / 2 + 0.06; x < w / 2 - 0.05; x += 0.05) if (free(x - 0.02, 0.15, x + 0.02, 0.45)) items.push(['tog', x, 0.3]); }
    const lc = ['#2a62c8', '#d0302a', '#2a9a4a', '#e0a81a'][sec.i % 4];
    const tex = canvasTex('ctlB' + sec.i, CW, CH, (c) => { c.fillStyle = '#a3bca8'; c.fillRect(0, 0, CW, CH); grain(c, CW, CH, r, 6000, 0.05);
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.03})`; c.fillRect(0, r() * CH, CW, 1 + r() * 4); }
      c.fillStyle = 'rgba(40,30,20,0.18)'; c.fillRect(0, CH - 40, CW, 40); c.strokeStyle = 'rgba(30,40,30,0.5)'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, CW - 3, CH - 3);
      c.strokeStyle = lc; c.lineWidth = 7; c.beginPath(); c.moveTo(0, pt(0.47)); c.lineTo(CW, pt(0.47)); c.stroke();
      for (const [kind, x, t] of items) {
        if (kind === 'sw') { plate(c, px(x - 0.055), pt(t + 0.31), 0.11 / w * CW, 0.04 / BLEN * CH, '', { lines: [pick(r, TAGS), pick(r, ['PUMP', 'VALVE', 'BKR', 'FAN', 'HTR'])], px: 11 });
          c.fillStyle = '#1b1b1b'; c.fillRect(px(x - 0.045), pt(t + 0.22), 0.09 / w * CW, 0.05 / BLEN * CH); c.fillStyle = '#d8d2c0'; c.font = 'bold 10px DejaVu Sans'; c.textAlign = 'center'; c.fillText('OPEN    CLOSE', px(x), pt(t + 0.09));
          c.fillStyle = '#111'; c.beginPath(); c.arc(px(x), pt(t), 0.034 / w * CW, 0, 7); c.fill(); c.strokeStyle = '#ddd'; c.lineWidth = 1.5; for (const a of [-0.8, 0, 0.8]) { c.beginPath(); c.moveTo(px(x) + Math.sin(a) * 34, pt(t) - Math.cos(a) * 34); c.lineTo(px(x) + Math.sin(a) * 42, pt(t) - Math.cos(a) * 42); c.stroke(); } }
        if (kind === 'pb') { c.fillStyle = '#1b1b1b'; c.fillRect(px(x - 0.028), pt(t + 0.05), 0.056 / w * CW, 0.1 / BLEN * CH); plate(c, px(x - 0.03), pt(t + 0.11), 0.06 / w * CW, 0.025 / BLEN * CH, pick(r, ['START', 'STOP', 'RESET', 'TEST', 'ACK']), { px: 11 }); }
        if (kind === 'tog') { c.fillStyle = '#2a2a2a'; c.beginPath(); c.arc(px(x), pt(t), 10, 0, 7); c.fill(); c.fillStyle = '#e8e2d0'; c.fillRect(px(x - 0.018), pt(t + 0.1), 0.036 / w * CW, 0.022 / BLEN * CH); }
      }
      if (extra) extra(c, px, pt, CW, CH);
    });
    return { tex, items };
  }
  // per-section 3D build
  const vplane = (w, h, mat) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  function vpos(sec, x, y, dz = 0) { return new THREE.Vector3(x, y, (sec.type === 'tall' ? 0.002 : VZ) + dz).applyMatrix4(sec.m); }
  function bpos(sec, x, t, dn = 0) { return new THREE.Vector3(x, BY + BRISE * t, -BRUN * t).addScaledVector(nBench, dn).applyMatrix4(sec.m); }
  const qB = sec => sec.q.clone().multiply(qBench);
  function addLamp(pos, q, col, on, kind = 'std', s = 1) { lamps.push({ m: M(pos, q, new THREE.Vector3(s, s, s)), base: new THREE.Color(col), on, kind, ph: r0(), th: r0() }); }

  const reservedV = { [KEY.porv]: [[-0.6, 1.16, -0.04, 1.64], [0.08, 1.56, 0.5, 1.95]], [KEY.power]: [[-0.6, 1.05, 0.6, 1.95]], [KEY.rods]: [[-0.6, 1.08, 0.6, 2.0]] };
  const reservedB = { [KEY.porv]: [[-0.5, 0.55, -0.25, 0.98]] };
  for (const sec of secs) {
    const w = sec.w, sg = sec.sg;
    if (sec.type === 'bench') {
      sg.add(box(w, 0.1, 0.62, darkM, 0, 0.05, -0.36, { cast: false }));
      const lw = mesh(new THREE.PlaneGeometry(w, 0.68), lowerM, 0, 0.44, -0.04); sg.add(lw); sg.add(box(w - 0.004, 0.68, 0.5, benchBody, 0, 0.44, -0.3, { cast: false }));
      const bf = benchFace(sec, reservedB[sec.i] || []);
      const top = mesh(new THREE.PlaneGeometry(w, BLEN), new THREE.MeshStandardMaterial({ map: bf.tex, roughness: 0.38, envMapIntensity: 0.8 }), 0, BY + BRISE / 2 + 0.001, -BRUN / 2); top.quaternion.copy(qBench); top.position.addScaledVector(nBench, 0.001); sg.add(top);
      const under = box(w, 0.03, BLEN, benchBody, 0, BY + BRISE / 2 - 0.016, -BRUN / 2); under.quaternion.copy(qBench); sg.add(under);
      sg.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, w, 16), railM, 0, BY - 0.005, 0.0, { rot: [0, 0, Math.PI / 2] }));
      const vf = vertFace(sec, reservedV[sec.i] || [], null);
      sg.add(mesh(new THREE.PlaneGeometry(w, VY1 - VY0), Object.assign(panelM(), { map: vf.tex }), 0, (VY0 + VY1) / 2, VZ, { cast: false }));
      sg.add(box(w, VY1 + 0.4, 0.3, bodyM, 0, (VY1 + 0.4) / 2, VZ - 0.16, { cast: false }));
      sg.add(box(w, 0.03, 0.05, trimM, 0, VY0, VZ + 0.01, { cast: false }));
      for (const s of [-1, 1]) sg.add(box(0.018, VY1 - VY0 + 0.36, 0.03, trimM, s * (w / 2 - 0.009), (VY0 + VY1 + 0.36) / 2, VZ + 0.012, { cast: false }));
      // annunciator band (tilted toward the operators) + hood with a downlight strip
      const an = new THREE.Group(); an.position.set(0, VY1 + 0.18, VZ + 0.03); an.rotation.x = 0.2; sg.add(an); an.add(box(w, 0.36, 0.16, darkM, 0, 0, -0.06, { cast: false }));
      an.updateMatrix(); const anM = sec.m.clone().multiply(an.matrix);
      for (let rr = 0; rr < 4; rr++) for (let cc = 0; cc < 15; cc++) { const pos = new THREE.Vector3(-w / 2 + 0.045 + cc * 0.0825, 0.115 - rr * 0.077, 0.025).applyMatrix4(anM); const q = sec.q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Xax, 0.2));
        tiles.push({ m: M(pos, q), cell: Math.floor(r0() * 40), ph: r0(), th: r0(), amber: r0() < 0.35, lit: r0() < 0.05 }); }
      const hood = box(w, 0.1, 0.95, hoodM, 0, VY1 + 0.41, VZ + 0.12, { cast: false }); sg.add(hood);
      I.hood.push({ m: M(new THREE.Vector3(0, VY1 + 0.405, VZ + 0.52).applyMatrix4(sec.m), sec.q, new THREE.Vector3(w - 0.04, 1, 1)) });
      // instances on the vertical board
      for (const [kind, x, y] of vf.items) placeVert(sec, kind, x, y);
      for (const [kind, x, t] of bf.items) placeBench(sec, kind, x, t);
    } else {
      sg.add(box(w, 2.5, 0.6, bodyM, 0, 1.25, -0.3, { cast: false })); sg.add(box(w, 0.12, 0.62, darkM, 0, 0.06, -0.3, { cast: false }));
      const vf = vertFace(sec, [], null); sg.add(mesh(new THREE.PlaneGeometry(w, vf.y1 - vf.y0), Object.assign(panelM(), { map: vf.tex }), 0, (vf.y0 + vf.y1) / 2, 0.002, { cast: false }));
      for (const s of [-1, 1]) sg.add(box(0.02, 2.5, 0.03, trimM, s * (w / 2 - 0.01), 1.25, 0.01, { cast: false }));
      sg.add(box(w, 0.14, 0.66, hoodM, 0, 2.5, -0.27, { cast: false }));
      for (const [kind, x, y] of vf.items) placeVert(sec, kind, x, y);
    }
  }
  function placeVert(sec, kind, x, y) {
    const q = sec.q;
    if (kind === 'meter') I.meter.push({ m: M(vpos(sec, x, y), q), cell: Math.floor(r0() * 64) });
    if (kind === 'dial') I.dial.push({ m: M(vpos(sec, x, y), q), cell: Math.floor(r0() * 64) });
    if (kind === 'rec') I.rec.push({ m: M(vpos(sec, x, y), q), cell: Math.floor(r0() * 16) });
    if (kind === 'valve' || kind === 'pump') { const red = r0() < 0.45; addLamp(vpos(sec, x - 0.018, y + 0.05), q, LAMP.red, red); addLamp(vpos(sec, x + 0.018, y + 0.05), q, LAMP.green, !red); }
    if (kind === 'slamp') addLamp(vpos(sec, x, y), q, pick(r0, [LAMP.white, LAMP.white, LAMP.amber, LAMP.blue, LAMP.white]), r0() < 0.35);
    if (kind === 'vswitch') { I.knob.push({ m: M(vpos(sec, x, y), q) }); I.grip.push({ m: M(vpos(sec, x, y, 0.025), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), (r0() - 0.5) * 1.6))) }); const red = r0() < 0.5; addLamp(vpos(sec, x - 0.02, y + 0.055), q, LAMP.red, red); addLamp(vpos(sec, x + 0.02, y + 0.055), q, LAMP.green, !red); }
  }
  function placeBench(sec, kind, x, t) {
    const q = qB(sec);
    if (kind === 'sw') { const ang = pick(r0, [-0.8, 0, 0.8]); I.knob.push({ m: M(bpos(sec, x, t), q) }); I.grip.push({ m: M(bpos(sec, x, t, 0.025), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ang))) });
      const red = ang < 0 ? true : ang > 0 ? false : r0() < 0.5; addLamp(bpos(sec, x - 0.022, t + 0.17), q, LAMP.red, red); addLamp(bpos(sec, x + 0.022, t + 0.17), q, LAMP.green, !red); if (r0() < 0.3) addLamp(bpos(sec, x, t + 0.17), q, LAMP.amber, r0() < 0.3); }
    if (kind === 'pb') { const col = pick(r0, ['#c8281e', '#1e8a3a', '#202020', '#e0b020', '#e8e4d8']); I.button.push({ m: M(bpos(sec, x, t + 0.01), q), c: new THREE.Color(col) }); }
    if (kind === 'tog') I.toggle.push({ m: M(bpos(sec, x, t, 0.0), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Xax, r0() < 0.5 ? 0.5 : -0.5))) });
  }

  // ---------------- story props ----------------
  const secP = secs[KEY.porv], secW = secs[KEY.power], secR = secs[KEY.rods];
  // PORV plate with pressurizer mimic (high-res, its own plane)
  const porvT = canvasTex('ctlPORV', 1024, 832, (c, w, h) => { const r = rng(9); c.fillStyle = '#1e211f'; c.fillRect(0, 0, w, h); grain(c, w, h, r, 2000, 0.04); c.strokeStyle = '#8a8a82'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#ecebe0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 54px DejaVu Sans'; c.fillText('PRESSURIZER', w / 2, 66);
    // pressurizer vessel with a level, the relief line to the valve and the drain tank
    c.lineWidth = 12; c.strokeStyle = '#d0302a'; c.beginPath(); c.moveTo(250, 180); c.lineTo(250, 140); c.lineTo(600, 140); c.lineTo(600, 230); c.stroke(); c.beginPath(); c.moveTo(600, 420); c.lineTo(600, 560); c.lineTo(860, 560); c.lineTo(860, 640); c.stroke();
    c.fillStyle = '#f0ece0'; c.beginPath(); c.roundRect(170, 170, 160, 400, 70); c.fill(); c.fillStyle = '#2a62c8'; c.beginPath(); c.roundRect(176, 300, 148, 264, [10, 10, 64, 64]); c.fill(); c.strokeStyle = '#141414'; c.lineWidth = 5; c.beginPath(); c.roundRect(170, 170, 160, 400, 70); c.stroke();
    c.strokeStyle = '#d0302a'; c.lineWidth = 12; c.beginPath(); c.moveTo(250, 570); c.lineTo(250, 700); c.lineTo(90, 700); c.stroke(); c.fillStyle = '#ecebe0'; c.font = 'bold 30px DejaVu Sans'; c.fillText('RCS LOOP A', 170, 750);
    c.fillStyle = '#141414'; c.beginPath(); c.moveTo(560, 270); c.lineTo(640, 370); c.lineTo(640, 270); c.lineTo(560, 370); c.closePath(); c.fill(); c.strokeStyle = '#ecebe0'; c.lineWidth = 4; c.stroke(); c.fillStyle = '#ecebe0'; c.fillRect(592, 230, 16, 40); c.fillRect(570, 222, 60, 14);
    c.font = 'bold 74px DejaVu Sans'; c.fillText('PORV', 800, 248); c.font = 'bold 30px DejaVu Sans'; c.fillText('RC-RV2', 800, 300);
    c.fillStyle = '#e6e2d2'; c.fillRect(730, 600, 260, 110); c.fillStyle = '#141414'; c.font = 'bold 34px DejaVu Sans'; c.fillText('RC DRAIN', 860, 640); c.fillText('TANK', 860, 682);
    // lamp windows (the 3D lenses sit over these) and their engraved captions
    for (const [x, t] of [[700, 'OPEN'], [900, 'CLOSED']]) { c.fillStyle = '#0a0a0a'; c.beginPath(); c.arc(x, 420, 64, 0, 7); c.fill(); c.strokeStyle = '#b8b8b0'; c.lineWidth = 6; c.beginPath(); c.arc(x, 420, 64, 0, 7); c.stroke(); c.fillStyle = '#ecebe0'; c.font = 'bold 38px DejaVu Sans'; c.fillText(t, x, 518); }
    c.fillStyle = '#e8c838'; c.fillRect(40, 780, 430, 36); c.fillStyle = '#141414'; c.font = 'bold 22px DejaVu Sans'; c.fillText('SOLENOID SIGNAL - NOT POSITION', 255, 799); });
  { const pw = 0.5, ph = 0.5 * 832 / 1024; const pl = mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: porvT, roughness: 0.35, envMapIntensity: 0.7 }), -0.32, 1.40, VZ + 0.008, { cast: false }); secP.sg.add(pl);
    secP.sg.add(box(pw + 0.02, ph + 0.02, 0.008, trimM, -0.32, 1.40, VZ + 0.002, { cast: false })); }
  const porvLamp = {}; { const lensG = new THREE.CylinderGeometry(0.022, 0.024, 0.026, 32).rotateX(Math.PI / 2).translate(0, 0, 0.013); const domeG = new THREE.SphereGeometry(0.022, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).translate(0, 0, 0.026);
    const bezG = new THREE.CylinderGeometry(0.03, 0.03, 0.012, 32).rotateX(Math.PI / 2).translate(0, 0, 0.006);
    for (const [k, x, col] of [['open', -0.32 - 0.25 + 700 / 1024 * 0.5, LAMP.red], ['closed', -0.32 - 0.25 + 900 / 1024 * 0.5, LAMP.green]]) { const y = 1.40 + 0.5 * 832 / 1024 / 2 - 420 / 1024 * 0.5; const grp = new THREE.Group(); grp.position.set(x, y, VZ + 0.009); secP.sg.add(grp);
      grp.add(mesh(bezG, metal('#9a9a94', 0.3), 0, 0, 0, { cast: false })); const mat = new THREE.MeshBasicMaterial({ color: col }); const lens = mesh(lensG, mat, 0, 0, 0.012, { cast: false }); const dome = mesh(domeG, mat, 0, 0, 0.012, { cast: false }); lens.userData.ink = false; grp.add(lens, dome);
      dome.userData.glow = { color: col, intensity: 0, range: 1.2 }; porvLamp[k] = { mat, base: new THREE.Color(col), dome }; } }
  // a J-handle switch for the PORV block valve on the bench below, with its own tag
  { const tagT = canvasTex('ctlTag', 256, 384, (c, w, h) => { c.fillStyle = '#c8201a'; c.beginPath(); c.roundRect(0, 0, w, h, 20); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 44px DejaVu Sans'; c.fillText('DANGER', w / 2, 90); c.font = 'bold 28px DejaVu Sans'; c.fillText('DO NOT', w / 2, 170); c.fillText('OPERATE', w / 2, 210); c.fillStyle = '#eee'; c.beginPath(); c.arc(w / 2, 32, 14, 0, 7); c.fill(); c.font = '18px DejaVu Sans'; c.fillText('RC-V2 BLOCK', w / 2, 300); });
    const tag = mesh(new THREE.PlaneGeometry(0.055, 0.082), new THREE.MeshStandardMaterial({ map: tagT, roughness: 0.6, side: THREE.DoubleSide }), 0, 0, 0, { cast: false }); tag.position.copy(bpos(secP, -0.38, 0.62, 0.012)).sub(new THREE.Vector3(secP.cx, 0, secP.cz)); tag.quaternion.copy(qBench); tag.rotateZ(0.15); secP.sg.add(tag);
    I.knob.push({ m: M(bpos(secP, -0.38, 0.72), qB(secP)) }); I.grip.push({ m: M(bpos(secP, -0.38, 0.72, 0.025), qB(secP).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.8))) }); }
  // big round gauges with live needles
  function bigGauge(sec, x, y, dia, key, title, unit, max, zones) {
    const t = canvasTex('ctlG' + key, 1024, 1024, (c, w) => { const cx = 512, cy = 512; c.fillStyle = '#151515'; c.fillRect(0, 0, w, w); const gr = c.createRadialGradient(cx - 120, cy - 160, 30, cx, cy, 500); gr.addColorStop(0, '#fffdf4'); gr.addColorStop(1, '#ddd6c2'); c.fillStyle = gr; c.beginPath(); c.arc(cx, cy, 490, 0, 7); c.fill();
      const ang = v => (225 - 270 * v) * D2R, P = (v, R) => [cx + Math.cos(ang(v)) * R, cy - Math.sin(ang(v)) * R];
      for (const [a, b, col] of zones) { c.strokeStyle = col; c.lineWidth = 46; c.beginPath(); c.arc(cx, cy, 372, -ang(a), -ang(b), false); c.stroke(); }
      c.strokeStyle = '#121212'; for (let i = 0; i <= 100; i++) { const L = i % 10 === 0 ? 70 : i % 5 === 0 ? 46 : 24; c.lineWidth = i % 10 === 0 ? 9 : i % 5 === 0 ? 6 : 3; const [a, b] = P(i / 100, 410), [d, e] = P(i / 100, 410 - L); c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
      c.fillStyle = '#121212'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 64px DejaVu Sans'; for (let i = 0; i <= 10; i += (max > 1000 ? 2 : 1)) { const [a, b] = P(i / 10, 290); c.fillText(String(Math.round(max * i / 10)), a, b); }
      c.font = 'bold 56px DejaVu Sans'; title.forEach((tt, i) => c.fillText(tt, cx, cy + 150 + i * 64)); c.font = 'bold 44px DejaVu Sans'; c.fillText(unit, cx, cy - 150);
      if (key === 'level') { c.fillStyle = '#c81e16'; c.font = 'bold 50px DejaVu Sans'; const [a, b] = P(0.92, 200); c.fillText('HIGH', a - 30, b + 10); const [d, e] = P(0.08, 200); c.fillStyle = '#1e5ac8'; c.fillText('LOW', d + 30, e + 10); }
      c.fillStyle = '#555'; c.font = '30px DejaVu Sans'; c.fillText('BAILEY METER CO.', cx, cy + 300); });
    const grp = new THREE.Group(); grp.position.set(x, y, (sec.type === 'tall' ? 0.002 : VZ)); sec.sg.add(grp);
    grp.add(mesh(new THREE.CircleGeometry(dia / 2, 64), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), 0, 0, 0.012, { cast: false }));
    const ring = mesh(new THREE.TorusGeometry(dia / 2 + 0.006, 0.012, 12, 64), metal('#2a2a2a', 0.3), 0, 0, 0.016); grp.add(ring); grp.add(mesh(new THREE.CylinderGeometry(dia / 2 + 0.012, dia / 2 + 0.016, 0.012, 48).rotateX(Math.PI / 2), paint('#1a1a1a', 0.4), 0, 0, 0.006, { cast: false }));
    const gl = mesh(new THREE.CircleGeometry(dia / 2, 48), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, roughness: 0.03, envMapIntensity: 1.6, clearcoat: 1 }), 0, 0, 0.03, { cast: false }); gl.userData.ink = false; grp.add(gl);
    const piv = new THREE.Group(); piv.position.z = 0.018; grp.add(piv); const nd = new THREE.Shape(); const L2 = dia * 0.44; nd.moveTo(-0.004, -L2 * 0.18); nd.lineTo(0.004, -L2 * 0.18); nd.lineTo(0.0012, L2); nd.lineTo(-0.0012, L2); nd.closePath();
    piv.add(mesh(new THREE.ShapeGeometry(nd), new THREE.MeshStandardMaterial({ color: '#c81a12', roughness: 0.4 }), 0, 0, 0.001, { cast: false })); piv.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.008, 20).rotateX(Math.PI / 2), paint('#111', 0.3), 0, 0, 0.004, { cast: false }));
    return v => { piv.rotation.z = (225 - 270 * Math.max(0, Math.min(1.02, v))) * D2R - Math.PI / 2; };
  }
  const setLevel = bigGauge(secP, 0.29, 1.755, 0.27, 'level', ['PRESSURIZER', 'LEVEL'], 'INCHES', 400, [[0, 0.1, 'rgba(30,90,200,0.75)'], [0.25, 0.75, 'rgba(30,160,70,0.75)'], [0.8, 1, 'rgba(210,35,25,0.85)']]);
  const setPower = bigGauge(secW, -0.29, 1.73, 0.26, 'power', ['REACTOR', 'POWER'], '% FULL POWER', 120, [[0.83, 1, 'rgba(210,35,25,0.85)']]);
  const setRpm = bigGauge(secW, 0.29, 1.73, 0.26, 'rpm', ['TURBINE', 'SPEED'], 'RPM', 2000, [[0.88, 1, 'rgba(210,35,25,0.85)'], [0.86, 0.91, 'rgba(30,160,70,0.8)']]);
  // startup permissives strip
  const STEPS = ['RCS PRESS', 'RCS TEMP', 'PZR LEVEL', 'RCP 1A', 'RCP 1B', 'RCP 2A', 'RCP 2B', 'CRD POWER', 'FW FLOW', 'TURB READY', 'GRID SYNC', 'ALL CLEAR'];
  const stT = canvasTex('ctlStartup', 2048, 600, (c, w, h) => { c.fillStyle = '#1e211f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a8a82'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#ecebe0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 66px DejaVu Sans'; c.fillText('STARTUP PERMISSIVES', w / 2, 70);
    STEPS.forEach((s, i) => { const x = (i + 0.5) / 12 * w; c.fillStyle = '#080808'; c.beginPath(); c.arc(x, 300, 62, 0, 7); c.fill(); c.strokeStyle = '#b0b0a8'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#ecebe0'; fit(c, s, 160, 32); c.fillText(s, x, 420); c.font = 'bold 30px DejaVu Sans'; c.fillText(String(i + 1), x, 190); });
    c.strokeStyle = '#2a9a4a'; c.lineWidth = 8; c.beginPath(); c.moveTo(60, 520); c.lineTo(w - 60, 520); c.stroke(); for (let i = 0; i < 12; i++) { c.fillStyle = '#2a9a4a'; c.beginPath(); const x = (i + 0.5) / 12 * w; c.moveTo(x - 14, 505); c.lineTo(x + 14, 520); c.lineTo(x - 14, 535); c.fill(); } });
  { const pw = 1.12, ph = pw * 600 / 2048; secW.sg.add(mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshStandardMaterial({ map: stT, roughness: 0.35 }), 0, 1.26, VZ + 0.006, { cast: false })); }
  const stepLamps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0155, 0.0165, 0.02, 24).rotateX(Math.PI / 2).translate(0, 0, 0.01), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 12); stepLamps.castShadow = false;
  for (let i = 0; i < 12; i++) { const x = -0.56 + (i + 0.5) / 12 * 1.12, y = 1.26 + (300 - 300) / 600 * 0.328 + 0.164 - 300 / 600 * 0.328; m4.makeTranslation(x, y, VZ + 0.007); stepLamps.setMatrixAt(i, m4); stepLamps.setColorAt(i, new THREE.Color(0.5, 0.5, 0.48)); } secW.sg.add(stepLamps);
  // control rod position display: core map (69 rods in 8 groups) + 8 group bar graphs
  const rodT = canvasTex('ctlRods', 2048, 1536, (c, w, h) => { c.fillStyle = '#16191a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a8a82'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#ecebe0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 70px DejaVu Sans'; c.fillText('CONTROL ROD POSITION', w / 2, 80);
    c.font = 'bold 34px DejaVu Sans'; c.fillText('CORE MAP', 480, 170); c.strokeStyle = '#6a6a64'; c.lineWidth = 4; c.beginPath(); c.arc(480, 780, 520, 0, 7); c.stroke();
    for (let gI = 0; gI < 8; gI++) { const x = 1100 + gI * 112; c.fillStyle = '#0a0a0a'; c.fillRect(x - 34, 220, 68, 1080); c.strokeStyle = '#555'; c.lineWidth = 3; c.strokeRect(x - 34, 220, 68, 1080); c.fillStyle = '#ecebe0'; c.font = 'bold 30px DejaVu Sans'; c.fillText('GP', x, 1340); c.fillText(String(gI + 1), x, 1380); }
    c.font = 'bold 26px DejaVu Sans'; c.textAlign = 'right'; for (let i = 0; i <= 10; i++) c.fillText(String(i * 10), 1058, 1290 - i * 106); c.textAlign = 'center'; c.font = 'bold 30px DejaVu Sans'; c.fillText('% WITHDRAWN', 1490, 170);
    c.fillStyle = '#ecebe0'; c.font = 'bold 30px DejaVu Sans'; c.fillText('IN LIMIT = GREEN     OUT = RED', 480, 1460); });
  const rodsW = 1.16, rodsH = rodsW * 1536 / 2048, rodsY = 1.545; secR.sg.add(mesh(new THREE.PlaneGeometry(rodsW, rodsH), new THREE.MeshStandardMaterial({ map: rodT, roughness: 0.35 }), 0, rodsY, VZ + 0.006, { cast: false }));
  const rodPx = (px, py) => [-rodsW / 2 + px / 2048 * rodsW, rodsY + rodsH / 2 - py / 1536 * rodsH];
  const corePos = []; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= 19 && !(i === 0 && j === 0 && false)) corePos.push([i, j]);
  while (corePos.length > 69) corePos.splice(Math.floor(corePos.length / 2), 1);
  const rodGroup = corePos.map(([i, j]) => (Math.abs(i * 7 + j * 3) + (i * i + j * j)) % 8);
  const coreIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.032, 0.032, 0.012).translate(0, 0, 0.006), new THREE.MeshBasicMaterial({ color: '#fff' }), corePos.length); coreIM.castShadow = false;
  corePos.forEach(([i, j], k) => { const [x, y] = rodPx(480 + i * 108, 780 + j * 108); m4.makeTranslation(x, y, VZ + 0.007); coreIM.setMatrixAt(k, m4); coreIM.setColorAt(k, new THREE.Color(0.2, 0.2, 0.2)); }); secR.sg.add(coreIM);
  const segIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.026, 0.0115, 0.008).translate(0, 0, 0.004), new THREE.MeshBasicMaterial({ color: '#fff' }), 8 * 20); segIM.castShadow = false;
  for (let gI = 0; gI < 8; gI++) for (let s = 0; s < 20; s++) { const [x, y] = rodPx(1100 + gI * 112, 1275 - s * 52.5); m4.makeTranslation(x, y, VZ + 0.007); segIM.setMatrixAt(gI * 20 + s, m4); segIM.setColorAt(gI * 20 + s, new THREE.Color(0.1, 0.1, 0.1)); } secR.sg.add(segIM);

  // ---------------- instanced meshes ----------------
  function instMesh(geo, mat, list, { cells = false, colors = false, cast = false, ink = true } = {}) {
    if (!list.length) return null; const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((it, i) => { im.setMatrixAt(i, it.m); if (colors) im.setColorAt(i, it.c || new THREE.Color(1, 1, 1)); });
    if (cells) geo.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(list.map(it => it.cell || 0)), 1)); im.castShadow = cast; im.receiveShadow = true; if (!ink) im.userData.ink = false; g.add(im); im.computeBoundingSphere(); return im;
  }
  const frameGeo = (w, h, d, b) => mergeGeometries([new THREE.BoxGeometry(w, b, d).translate(0, h / 2 - b / 2, d / 2), new THREE.BoxGeometry(w, b, d).translate(0, -h / 2 + b / 2, d / 2), new THREE.BoxGeometry(b, h - 2 * b, d).translate(w / 2 - b / 2, 0, d / 2), new THREE.BoxGeometry(b, h - 2 * b, d).translate(-w / 2 + b / 2, 0, d / 2)]);
  const bezelM = new THREE.MeshStandardMaterial({ color: '#1c1c1c', roughness: 0.32, metalness: 0.3 });
  instMesh(frameGeo(0.058, 0.172, 0.03, 0.007), bezelM, I.meter);
  instMesh(new THREE.PlaneGeometry(0.046, 0.158).translate(0, 0, 0.012), atlasify(new THREE.MeshStandardMaterial({ map: edgeAtlas(K), roughness: 0.35, envMapIntensity: 0.9 }), 8, 8), I.meter, { cells: true });
  instMesh(new THREE.TorusGeometry(0.064, 0.008, 8, 40).translate(0, 0, 0.012), bezelM, I.dial);
  instMesh(new THREE.CylinderGeometry(0.07, 0.072, 0.01, 40).rotateX(Math.PI / 2).translate(0, 0, 0.005), bezelM, I.dial);
  instMesh(new THREE.CircleGeometry(0.062, 40).translate(0, 0, 0.0105), atlasify(new THREE.MeshStandardMaterial({ map: dialAtlas(K), roughness: 0.35, envMapIntensity: 0.9 }), 8, 8), I.dial, { cells: true });
  instMesh(frameGeo(0.33, 0.25, 0.06, 0.02), new THREE.MeshStandardMaterial({ color: '#3a3e3d', roughness: 0.4, metalness: 0.4 }), I.rec);
  const recMat = atlasify(new THREE.MeshBasicMaterial({ map: recAtlas(K), color: new THREE.Color(1.0, 1.0, 0.98) }), 4, 4); instMesh(new THREE.PlaneGeometry(0.29, 0.21).translate(0, 0, 0.02), recMat, I.rec, { cells: true, ink: false });
  const lampGeo = new THREE.CylinderGeometry(0.0105, 0.012, 0.016, 12).rotateX(Math.PI / 2).translate(0, 0, 0.008);
  const lampIM = instMesh(lampGeo, new THREE.MeshBasicMaterial({ color: '#ffffff' }), lamps, { colors: true, ink: false });
  instMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.006, 12).rotateX(Math.PI / 2).translate(0, 0, 0.003), metal('#3a3a38', 0.35), lamps);
  const annIM = instMesh(new THREE.BoxGeometry(0.076, 0.07, 0.012).translate(0, 0, 0.006), atlasify(new THREE.MeshBasicMaterial({ map: annAtlas(K) }), 8, 5), tiles, { cells: true, colors: true, ink: false });
  instMesh(new THREE.CylinderGeometry(0.03, 0.034, 0.016, 20).rotateX(Math.PI / 2).translate(0, 0, 0.008), paint('#161616', 0.35), I.knob);
  { const gs = new THREE.Shape(); gs.moveTo(-0.009, -0.03); gs.lineTo(0.009, -0.03); gs.lineTo(0.013, 0.045); gs.quadraticCurveTo(0, 0.058, -0.013, 0.045); gs.closePath(); const gg = new THREE.ExtrudeGeometry(gs, { depth: 0.022, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }).translate(0, 0, -0.01);
    instMesh(gg, new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.3 }), I.grip); }
  instMesh(new THREE.CylinderGeometry(0.003, 0.004, 0.028, 8).translate(0, 0.014, 0).rotateX(Math.PI / 2), metal('#d8d8d0', 0.2), I.toggle);
  instMesh(new THREE.BoxGeometry(0.034, 0.034, 0.018).translate(0, 0, 0.009), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 }), I.button, { colors: true });
  const hoodIM = instMesh(new THREE.BoxGeometry(1, 0.012, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.96, 1.85) }), I.hood, { ink: false });

  // ---------------- modern screens (era 'now'; dark in 'idle') ----------------
  function screenTex(key, kind) { return canvasTex('ctlScr' + key, 1024, 600, (c, w, h) => { const r = rng(key.length * 31 + 7); c.fillStyle = '#0b1622'; c.fillRect(0, 0, w, h); c.fillStyle = '#16324e'; c.fillRect(0, 0, w, 52); c.fillStyle = '#d8e8f8'; c.font = 'bold 30px DejaVu Sans'; c.textAlign = 'left'; c.fillText(kind, 20, 36); c.textAlign = 'right'; c.fillText('UNIT 1', w - 20, 36);
    if (kind.includes('TREND')) { for (let p = 0; p < 3; p++) { const col = ['#3ad0ff', '#ffb43a', '#5aff7a'][p]; const y0 = 80 + p * 170; c.strokeStyle = 'rgba(120,160,200,0.25)'; c.lineWidth = 1; for (let i = 0; i < 10; i++) { c.beginPath(); c.moveTo(40 + i * 96, y0); c.lineTo(40 + i * 96, y0 + 150); c.stroke(); } c.strokeRect(40, y0, 940, 150);
      c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); let y = y0 + 40 + r() * 70; for (let x = 40; x < 980; x += 6) { y += (r() - 0.5) * 8 + (p === 0 ? -0.15 : 0); y = Math.max(y0 + 8, Math.min(y0 + 142, y)); x === 40 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); c.fillStyle = col; c.font = 'bold 24px DejaVu Sans'; c.textAlign = 'left'; c.fillText(pick(r, TAGS) + '  ' + (r() * 600).toFixed(1) + ' ' + pick(r, UNITS), 50, y0 + 26); } }
    else { c.strokeStyle = '#3ad0ff'; c.lineWidth = 6; c.strokeRect(120, 120, 140, 300); c.strokeStyle = '#ff5a3a'; c.beginPath(); c.moveTo(260, 180); c.lineTo(560, 180); c.lineTo(560, 380); c.lineTo(820, 380); c.stroke(); c.strokeStyle = '#5aff7a'; c.beginPath(); c.moveTo(190, 420); c.lineTo(190, 520); c.lineTo(700, 520); c.stroke();
      for (const [x, y] of [[400, 180], [680, 380], [450, 520]]) { c.fillStyle = r() < 0.5 ? '#5aff7a' : '#ff5a3a'; c.beginPath(); c.moveTo(x - 22, y - 16); c.lineTo(x + 22, y + 16); c.lineTo(x + 22, y - 16); c.lineTo(x - 22, y + 16); c.fill(); }
      c.fillStyle = '#d8e8f8'; c.font = 'bold 26px DejaVu Sans'; c.textAlign = 'left'; for (let i = 0; i < 6; i++) c.fillText(pick(r, TAGS) + '   ' + (r() * 900).toFixed(0), 640 + (i % 2) * 0, 100 + i * 40); c.fillStyle = 'rgba(120,200,255,0.6)'; c.fillRect(840, 300, 140, 200); }
  }); }
  const screens = [];   // {mat, on}
  function screen(parent, w, h, x, y, z, ry, tex, { rx = 0, stand = false } = {}) { const s = new THREE.Group(); s.position.set(x, y, z); s.rotation.set(rx, ry, 0, 'YXZ'); parent.add(s);
    s.add(mesh(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.035), new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.35, metalness: 0.2 }), 0, 0, -0.018));
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.15, 1.15, 1.15) }); const sm = mesh(new THREE.PlaneGeometry(w, h), mat, 0, 0, 0.0005, { cast: false }); sm.userData.ink = false; s.add(sm); screens.push({ mat, base: mat.color.clone(), map: tex });
    if (stand) { s.add(box(0.05, 0.22, 0.03, paint('#1a1a1c', 0.4), 0, -h / 2 - 0.12, -0.05)); } return s; }
  for (const [si, kind] of [[1, 'RCS TRENDS'], [6, 'FEEDWATER OVERVIEW'], [9, 'ELECTRICAL TRENDS'], [12, 'TURBINE OVERVIEW']]) { const sec = secs[si]; const s = screen(era.modern, 0.95, 0.54, 0, 1.86, VZ + 0.075, 0, screenTex('p' + si, kind)); s.position.applyMatrix4(sec.m); s.quaternion.copy(sec.q);
    for (const dx of [-0.3, 0.3]) { const arm = box(0.04, 0.04, 0.07, metal('#555', 0.4), dx, 1.86, VZ + 0.025); arm.position.applyMatrix4(sec.m); arm.quaternion.copy(sec.q); era.modern.add(arm); } }
  // big status screen above the board centre
  const statusN = canvasTex('ctlStatusN', 2048, 860, (c, w, h) => { const r = rng(55); c.fillStyle = '#081420'; c.fillRect(0, 0, w, h); c.fillStyle = '#123050'; c.fillRect(0, 0, w, 110); c.fillStyle = '#e8f2ff'; c.font = 'bold 72px DejaVu Sans'; c.textAlign = 'left'; c.fillText('UNIT 1  PLANT STATUS', 40, 80); c.textAlign = 'right'; c.fillText('MODE 2 - STARTUP', w - 40, 80);
    const tiles2 = [['RX POWER', '2.1 %'], ['RCS PRESS', '2155 PSIG'], ['RCS TAVG', '532 F'], ['PZR LEVEL', '220 IN'], ['SG A LVL', '58 %'], ['SG B LVL', '57 %'], ['TURB SPEED', '0 RPM'], ['GRID', 'OFFLINE']];
    tiles2.forEach(([a, b], i) => { const x = 40 + (i % 4) * 500, y = 150 + Math.floor(i / 4) * 200; c.fillStyle = '#10263c'; c.fillRect(x, y, 470, 170); c.fillStyle = '#8ab4d8'; c.font = 'bold 40px DejaVu Sans'; c.textAlign = 'left'; c.fillText(a, x + 22, y + 56); c.fillStyle = i === 7 ? '#ffb43a' : '#5aff8a'; c.font = 'bold 72px DejaVu Sans'; c.fillText(b, x + 22, y + 140); });
    c.strokeStyle = '#3ad0ff'; c.lineWidth = 5; c.beginPath(); for (let x = 40; x < w - 40; x += 8) { const y = 780 - (x - 40) / (w - 80) * 120 + Math.sin(x * 0.02) * 8 + (r() - 0.5) * 6; x === 40 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); c.strokeStyle = 'rgba(120,160,200,0.3)'; c.lineWidth = 2; c.strokeRect(40, 590, w - 80, 230); });
  const statusA = canvasTex('ctlStatusA', 2048, 860, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05301a'); gr.addColorStop(1, '#021a0e'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = '#3aff7a'; c.lineWidth = 14; c.strokeRect(30, 30, w - 60, h - 60);
    c.fillStyle = '#d8ffe4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 120px DejaVu Sans'; c.fillText('FINAL CHECKS COMPLETE', w / 2, 300); c.fillStyle = '#5aff8a'; c.font = 'bold 150px DejaVu Sans'; c.fillText('APPROVAL GRANTED', w / 2, 520);
    c.fillStyle = '#5aff8a'; c.beginPath(); c.arc(w / 2, 720, 60, 0, 7); c.fill(); c.strokeStyle = '#05301a'; c.lineWidth = 18; c.beginPath(); c.moveTo(w / 2 - 30, 720); c.lineTo(w / 2 - 6, 746); c.lineTo(w / 2 + 34, 694); c.stroke(); });
  const stScr = screen(era.modern, 2.2, 0.924, 0, 3.32, -8.82, 0, statusN, { rx: 0.12 }); const statusScr = screens[screens.length - 1];
  for (const dx of [-0.8, 0.8]) era.modern.add(box(0.04, 0.36, 0.04, metal('#555', 0.4), dx, 3.9 - 0.18, -8.86));

  // ---------------- furniture: operators' desk, chairs, supervisor ----------------
  const desk1 = prop('metal_office_desk', { x: -1.05, z: -4.6, ry: Math.PI, s: 0.95, parent: g }); const desk2 = prop('metal_office_desk', { x: 1.05, z: -4.6, ry: Math.PI, s: 0.95, parent: g });
  const deskTop = 0.79 * 0.95;
  const sup = prop('metal_office_desk', { x: 5.3, z: -0.6, ry: Math.PI, s: 0.95, parent: g });
  // rotary key telephone (1979) and an IP phone (now)
  function oldPhone(col) { const p = new THREE.Group(); const bm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.25 }); p.add(mesh(new RoundedBoxGeometry(0.2, 0.08, 0.22, 3, 0.02), bm, 0, 0.04, 0));
    const dialT = canvasTex('ctlRotary', 256, 256, (c, w) => { c.fillStyle = '#f2efe6'; c.beginPath(); c.arc(128, 128, 126, 0, 7); c.fill(); c.fillStyle = '#222'; c.font = 'bold 22px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 10; i++) { const a = (-60 - i * 28) * D2R; c.fillText(String((i + 1) % 10), 128 + Math.cos(a) * 92, 128 - Math.sin(a) * 92); } c.fillStyle = '#c8201a'; c.beginPath(); c.arc(128, 128, 40, 0, 7); c.fill(); });
    const dl = mesh(new THREE.CircleGeometry(0.055, 32), new THREE.MeshStandardMaterial({ map: dialT, roughness: 0.3 }), 0, 0.085, 0.06, { rot: [-1.1, 0, 0], cast: false }); p.add(dl); p.add(mesh(new THREE.TorusGeometry(0.052, 0.006, 8, 32), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, roughness: 0.05 }), 0, 0.087, 0.062, { rot: [-1.1, 0, 0] }));
    const hs = new THREE.Group(); hs.position.set(0, 0.105, -0.03); p.add(hs); hs.add(mesh(new THREE.CapsuleGeometry(0.02, 0.15, 4, 12), bm, 0, 0, 0, { rot: [0, 0, Math.PI / 2] })); for (const s of [-1, 1]) hs.add(mesh(new RoundedBoxGeometry(0.05, 0.035, 0.06, 2, 0.012), bm, s * 0.1, -0.012, 0));
    for (let i = 0; i < 6; i++) p.add(box(0.022, 0.012, 0.02, new THREE.MeshStandardMaterial({ color: i === 2 ? '#ffd890' : '#f4f2ea', roughness: 0.3, emissive: i === 2 ? '#ffb040' : '#000', emissiveIntensity: 1.5 }), -0.07 + i * 0.028, 0.014, 0.118));
    const pts = []; for (let i = 0; i <= 80; i++) { const t = i / 80; pts.push(new THREE.Vector3(-0.12 - Math.sin(t * Math.PI) * 0.12 + Math.cos(t * 60) * 0.008, 0.08 - t * 0.07 + Math.sin(t * 60) * 0.008, -0.03 + t * 0.06)); }
    p.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.004, 5), bm, 0, 0, 0, { cast: false })); return p; }
  function newPhone() { const p = new THREE.Group(); const bm = paint('#1c1d20', 0.35); p.add(mesh(new RoundedBoxGeometry(0.19, 0.06, 0.2, 2, 0.015), bm, 0, 0.03, 0)); p.add(mesh(new THREE.CapsuleGeometry(0.018, 0.15, 4, 10), bm, -0.06, 0.075, 0, { rot: [Math.PI / 2, 0, 0] }));
    p.add(mesh(new THREE.PlaneGeometry(0.08, 0.05), glowM('#8ad0ff', 1.1), 0.04, 0.0615, -0.03, { rot: [-1.2, 0, 0], cast: false })); return p; }
  function mug(col) { const m = new THREE.Group(); const mm = new THREE.MeshStandardMaterial({ color: col, roughness: 0.25 }); m.add(cyl(0.04, 0.037, 0.095, mm, 0, 0, 0)); m.add(mesh(new THREE.TorusGeometry(0.025, 0.007, 8, 16), mm, 0.045, 0.05, 0)); m.add(mesh(new THREE.CircleGeometry(0.035, 20), paint('#2a1608', 0.1), 0, 0.085, 0, { rot: [-Math.PI / 2, 0, 0], cast: false })); return m; }
  function ashtray() { const a = new THREE.Group(); a.add(cyl(0.065, 0.06, 0.03, new THREE.MeshPhysicalMaterial({ color: '#b8c8c8', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.75, clearcoat: 1 }), 0, 0, 0)); a.add(mesh(new THREE.CircleGeometry(0.05, 20), paint('#5a5650', 1), 0, 0.012, 0, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    for (let i = 0; i < 5; i++) { const b = cyl(0.0045, 0.0045, 0.035, paint(i % 2 ? '#e8e0d0' : '#d89a50', 0.8), Math.cos(i * 1.3) * 0.03, 0.014, Math.sin(i * 1.3) * 0.03); b.rotation.z = 1.4; b.rotation.y = i * 1.3; a.add(b); } return a; }
  function binders(n, x, y, z, ry, parent, seed) { const r = rng(seed); const gp = new THREE.Group(); gp.position.set(x, y, z); gp.rotation.y = ry; parent.add(gp); let px = 0;
    for (let i = 0; i < n; i++) { const w = 0.04 + r() * 0.035, h = 0.29 + r() * 0.03; const col = pick(r, ['#2a4a8a', '#8a2a24', '#e8e2d0', '#2a2a2a', '#3a6a3a', '#c8a030', '#2a62a8']);
      gp.add(mesh(new THREE.BoxGeometry(w, h, 0.26), paint(col, 0.55), px + w / 2, h / 2, 0)); gp.add(mesh(new THREE.PlaneGeometry(w * 0.6, 0.09), paint('#f4f0e4', 0.8), px + w / 2, h * 0.65, 0.131, { cast: false })); px += w + 0.003; } return gp; }
  const D = { y: deskTop };
  // operator desk items (both eras)
  prop('desk_lamp_arm_01', { x: -1.85, y: D.y, z: -4.85, ry: 0.6, s: 0.9, parent: g });
  binders(7, 1.4, D.y, -4.95, 0, g, 11); binders(5, -0.55, D.y, -4.95, 0, g, 12);
  prop('binder_notebook', { pick: ['binder_notebook'], x: -1.25, y: D.y, z: -4.45, ry: 0.15, s: 1.3, parent: g });
  prop('clipboard', { x: 0.85, y: D.y, z: -4.42, ry: -0.3, s: 1.0, parent: g });
  prop('office_notepads', { pick: ['office_notepads_a4_stack', 'office_notepads_yellow_pad'], x: 0.2, y: D.y, z: -4.5, ry: 0.2, parent: g });
  prop('metal_trash_can', { pick: ['metal_trash_can', 'metal_trash_can_lid', 'metal_trash_can_handle_left', 'metal_trash_can_handle_right'], x: 2.45, z: -4.4, s: 0.6, parent: g });
  // 1979 only: rotary phones, ashtrays, cigarettes, mugs, paper piles, a printed log
  { const e = era['1979']; const p1 = oldPhone('#d8cdb0'); p1.position.set(-0.45, D.y, -4.55); p1.rotation.y = 0.25; e.add(p1); const p2 = oldPhone('#2a2a2a'); p2.position.set(1.85, D.y, -4.55); p2.rotation.y = -0.3; e.add(p2); const p3 = oldPhone('#a82a20'); p3.position.set(5.9, D.y, -0.4); p3.rotation.y = -0.3; e.add(p3);
    const a1 = ashtray(); a1.position.set(-1.6, D.y, -4.35); e.add(a1); const a2 = ashtray(); a2.position.set(4.8, D.y, -0.35); e.add(a2); prop('cigarette_pack', { x: -1.48, y: D.y, z: -4.32, ry: 0.5, s: 1.0, parent: e });
    const m1 = mug('#e8e0cc'); m1.position.set(0.55, D.y, -4.35); e.add(m1); const m2 = mug('#c8501e'); m2.position.set(-0.15, D.y, -4.3); e.add(m2);
    const logT = canvasTex('ctlLog', 512, 360, (c, w, h) => { const r = rng(3); c.fillStyle = '#f2eedc'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(80,120,200,0.4)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(0, 30 + i * 24); c.lineTo(w, 30 + i * 24); c.stroke(); } c.strokeStyle = '#c03028'; c.beginPath(); c.moveTo(60, 0); c.lineTo(60, h); c.stroke(); c.strokeStyle = '#1a2a6a'; c.lineWidth = 1.6; for (let i = 0; i < 12; i++) { c.beginPath(); let x = 70; c.moveTo(x, 50 + i * 24); while (x < w - 30 - r() * 80) { x += 6; c.lineTo(x, 50 + i * 24 + (r() - 0.5) * 6); } c.stroke(); } c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(w / 2 - 3, 0, 6, h); });
    e.add(mesh(new THREE.BoxGeometry(0.46, 0.02, 0.32), new THREE.MeshStandardMaterial({ map: logT, roughness: 0.9 }), -0.95, D.y + 0.01, -4.5, { rot: [0, -0.08, 0] }));
    for (let k = 0; k < 6; k++) e.add(mesh(new THREE.PlaneGeometry(0.21, 0.297), paint(k % 3 ? '#f4f1e6' : '#e8ecf4', 0.9), 1.0 + (r0() - 0.5) * 0.3, D.y + 0.003 + k * 0.0015, -4.3 + (r0() - 0.5) * 0.1, { rot: [-Math.PI / 2, 0, r0() - 0.5], cast: false }));
    prop('binder_notebook', { pick: ['binder_notebook'], x: 4.7, y: D.y, z: -0.65, ry: -0.2, s: 1.3, parent: e }); const m3 = mug('#2a4a8a'); m3.position.set(5.55, D.y, -0.3); e.add(m3);
    // a printout of the pressurizer data lying on the board bench next to the PORV
    const po = mesh(new THREE.PlaneGeometry(0.3, 0.4), new THREE.MeshStandardMaterial({ map: logT, roughness: 0.9 }), 0, 0, 0, { cast: false }); po.position.copy(bpos(secP, 0.25, 0.35, 0.004)); po.quaternion.copy(qB(secP)); po.rotateZ(0.25); e.add(po); }
  // now: monitors, keyboards, IP phones on the desks
  { const e = era.modern; for (const [x, z, ry, k] of [[-1.5, -4.85, 0.12, 'RCS TRENDS'], [-0.75, -4.9, 0, 'PLANT OVERVIEW'], [0.75, -4.9, 0, 'FEEDWATER TRENDS'], [1.5, -4.85, -0.12, 'ELECTRICAL OVERVIEW'], [5.3, -0.85, 0, 'SHIFT LOG TRENDS']]) {
      const s = screen(e, 0.58, 0.34, x, D.y + 0.37, z, ry, screenTex('d' + k + x, k), { stand: true }); e.add(box(0.22, 0.01, 0.16, paint('#1a1a1c', 0.4), x, D.y + 0.005, z - 0.02)); e.add(box(0.44, 0.022, 0.14, paint('#202124', 0.5), x, D.y + 0.011, z + 0.36)); }
    const ph = newPhone(); ph.position.set(-0.05, D.y, -4.55); e.add(ph); const ph2 = newPhone(); ph2.position.set(5.9, D.y, -0.45); ph2.rotation.y = -0.3; e.add(ph2); }
  // chairs: 1979 swivel chairs (vinyl), modern mesh chairs; in 'idle' dust covers instead
  function chair(old, col) { const c = new THREE.Group(); const chrome = metal('#c8c8c4', 0.25), blk = paint('#1a1a1c', 0.45);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = box(0.32, 0.03, 0.04, old ? chrome : blk, Math.cos(a) * 0.16, 0.06, Math.sin(a) * 0.16); leg.rotation.y = -a; c.add(leg); c.add(sph(0.025, blk, Math.cos(a) * 0.3, 0.025, Math.sin(a) * 0.3)); }
    c.add(cyl(0.025, 0.025, 0.32, chrome, 0, 0.07, 0)); const cushion = new THREE.MeshStandardMaterial({ color: col, roughness: old ? 0.35 : 0.85 });
    c.add(mesh(new RoundedBoxGeometry(0.5, 0.09, 0.48, 3, 0.035), cushion, 0, 0.43, 0)); const back = mesh(new RoundedBoxGeometry(old ? 0.46 : 0.48, old ? 0.4 : 0.6, 0.07, 3, 0.03), old ? cushion : new THREE.MeshStandardMaterial({ color: '#202226', roughness: 0.9 }), 0, old ? 0.78 : 0.88, 0.25); back.rotation.x = -0.12; c.add(back);
    c.add(box(0.06, 0.4, 0.03, old ? chrome : blk, 0, 0.5, 0.25));
    for (const s of [-1, 1]) { c.add(box(0.04, 0.03, 0.3, old ? chrome : blk, s * 0.27, 0.65, 0.02)); c.add(box(0.03, 0.2, 0.03, old ? chrome : blk, s * 0.27, 0.55, 0.12)); }
    return c; }
  function cover(w, h, d, seed) { const geo = new RoundedBoxGeometry(w, h, d, 6, 0.12); const p = geo.attributes.position; const r = rng(seed); const ph = r() * 6;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = 1 - (y + h / 2) / h; const fl = 1 + 0.22 * t * t; const a = Math.atan2(z, x); const fold = Math.sin(a * 7 + ph) * 0.02 * t + Math.sin(a * 13 + ph * 2) * 0.008;
      p.setXYZ(i, x * fl + Math.cos(a) * fold, y + (y > h * 0.3 ? -0.03 * Math.cos(x * 9) * Math.cos(z * 9) : 0), z * fl + Math.sin(a) * fold); } geo.computeVertexNormals(); geo.translate(0, h / 2, 0);
    return mesh(geo, new THREE.MeshStandardMaterial({ color: '#dedbd2', roughness: 0.95 }), 0, 0, 0); }
  const chairPos = [[-1.0, -3.85, Math.PI + 0.1], [1.05, -3.85, Math.PI - 0.15], [5.3, 0.15, Math.PI + 0.2], [-4.6, -6.9, Math.PI - 0.6], [4.2, -7.0, Math.PI + 0.5]];
  chairPos.forEach(([x, z, ry], i) => { const o = chair(true, ['#5a6e4a', '#8a5a2e', '#5a6e4a', '#2a4a6a', '#8a5a2e'][i]); o.position.set(x, 0, z); o.rotation.y = ry; era['1979'].add(o);
    const n = chair(false, '#2a2c30'); n.position.set(x, 0, z); n.rotation.y = ry + 0.1; era.now.add(n);
    const cv = cover(0.62, 1.02, 0.6, 30 + i); cv.position.set(x, 0, z); cv.rotation.y = ry; era.idle.add(cv); });
  // idle: dust sheets over the supervisor's desk and one console desk, dust motes in the air
  { const sheet = cover(2.0, 0.8, 1.0, 77); sheet.position.set(5.3, 0, -0.6); era.idle.add(sheet); const s2 = cover(2.0, 0.8, 0.95, 78); s2.scale.set(1, 1, 1); s2.position.set(1.05, 0, -4.6); era.idle.add(s2);
    const N = 700, pos = new Float32Array(N * 3); const r = rng(5); for (let i = 0; i < N; i++) { pos[i * 3] = -8 + r() * 16; pos[i * 3 + 1] = 0.3 + r() * 3.2; pos[i * 3 + 2] = -8.5 + r() * 11; }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const dust = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#fff4e0', size: 0.012, transparent: true, opacity: 0.55, depthWrite: false })); dust.userData.fx = true; era.idle.add(dust); }
  // supervisor area, filing cabinets, a procedure binder rack, wall details
  prop('drawer_cabinet', { x: 7.9, z: 2.9, ry: Math.PI, s: 0.75, parent: g }); prop('drawer_cabinet', { x: 7.0, z: 2.9, ry: Math.PI, s: 0.75, parent: g }); prop('drawer_cabinet', { x: -6.6, z: 2.9, ry: Math.PI, s: 0.75, parent: g });
  { const rack = new THREE.Group(); rack.position.set(-8.62, 0, 0.6); rack.rotation.y = Math.PI / 2; g.add(rack); const st = metal('#7a7e78', 0.45);
    for (const s of [-1, 1]) for (const d of [-0.17, 0.17]) rack.add(box(0.035, 2.0, 0.035, st, s * 1.2, 1.0, d)); for (let k = 0; k < 5; k++) { rack.add(box(2.44, 0.025, 0.38, st, 0, 0.12 + k * 0.42, 0)); if (k < 4) binders(28, -1.18, 0.135 + k * 0.42, -0.03, 0, rack, 40 + k); } }
  prop('korean_fire_extinguisher_01', { x: 8.75, z: -0.8, ry: -Math.PI / 2, s: 0.9, parent: g }); prop('potted_plant_02', { x: -8.3, z: 2.6, s: 1.15, parent: g });
  prop('wall_clock', { x: -3.6, y: 3.18, z: -9.38, s: 1.4, parent: g }); prop('wall_clock', { x: 3.6, y: 3.18, z: -9.38, s: 1.4, parent: g });
  { const wp = prop('vintage_telephone_wall_clock', { x: -8.96, y: 1.25, z: -0.5, ry: Math.PI / 2, s: 1.0, parent: g }); }
  // a framed flow diagram and posters on the side walls, a unit sign over the board
  const diaT = canvasTex('ctlDiagram', 1024, 640, (c, w, h) => { const r = rng(21); c.fillStyle = '#f2efe4'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1a1a'; c.font = 'bold 34px DejaVu Sans'; c.textAlign = 'center'; c.fillText('UNIT 2 - SIMPLIFIED FLOW DIAGRAM', w / 2, 50);
    c.lineWidth = 8; c.strokeStyle = '#c82a20'; c.strokeRect(140, 160, 120, 260); c.beginPath(); c.moveTo(260, 220); c.lineTo(420, 220); c.lineTo(420, 160); c.stroke(); c.strokeRect(420, 120, 90, 320); c.strokeStyle = '#2a62c8'; c.beginPath(); c.moveTo(510, 200); c.lineTo(700, 200); c.stroke(); c.strokeRect(700, 150, 220, 120); c.beginPath(); c.moveTo(810, 270); c.lineTo(810, 470); c.lineTo(465, 470); c.lineTo(465, 440); c.stroke();
    c.strokeStyle = '#2a9a4a'; c.beginPath(); c.moveTo(200, 420); c.lineTo(200, 560); c.lineTo(900, 560); c.stroke(); c.fillStyle = '#1a1a1a'; c.font = 'bold 22px DejaVu Sans'; for (const [t, x, y] of [['REACTOR', 200, 450], ['STEAM GEN', 465, 105], ['TURBINE', 810, 140], ['PZR', 330, 205], ['CONDENSER', 640, 500]]) c.fillText(t, x, y); });
  const frame = (w, h, tex, x, y, z, ry) => { const f = new THREE.Group(); f.position.set(x, y, z); f.rotation.y = ry; g.add(f); f.add(box(w + 0.06, h + 0.06, 0.03, paint('#3a2a1a', 0.5), 0, 0, 0)); f.add(mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.3 }), 0, 0, 0.017, { cast: false })); return f; };
  frame(1.5, 0.94, diaT, 8.97 - 0.02, 1.75, 1.2, -Math.PI / 2);
  const posterT = canvasTex('ctlPoster', 512, 700, (c, w, h) => { c.fillStyle = '#f4e8c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8201a'; c.fillRect(0, 0, w, 150); c.fillStyle = '#fff'; c.font = 'bold 64px DejaVu Sans'; c.textAlign = 'center'; c.fillText('SAFETY', w / 2, 70); c.font = 'bold 40px DejaVu Sans'; c.fillText('IS EVERYBODY\'S JOB', w / 2, 125);
    c.fillStyle = '#2a2a2a'; c.font = 'bold 34px DejaVu Sans'; ['THINK', 'CHECK', 'VERIFY', 'REPORT'].forEach((t, i) => { c.fillStyle = ['#2a62c8', '#2a9a4a', '#e0a020', '#c8201a'][i]; c.beginPath(); c.arc(110, 240 + i * 110, 40, 0, 7); c.fill(); c.fillStyle = '#222'; c.textAlign = 'left'; c.fillText(t, 180, 252 + i * 110); }); });
  frame(0.5, 0.68, posterT, -8.97 + 0.02, 1.7, -4.0 + 1.5 + 0.0, Math.PI / 2).position.set(-8.95, 1.75, 0.9 + 1.6 - 1.6 + 1.9);
  const unitT = canvasTex('ctlUnit', 1024, 128, (c, w, h) => { c.fillStyle = '#1c2a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8e2c8'; c.font = 'bold 72px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('UNIT 2  CONTROL ROOM', w / 2, h / 2 + 4); });
  era['1979'].add(mesh(new THREE.PlaneGeometry(2.4, 0.3), new THREE.MeshStandardMaterial({ map: unitT, roughness: 0.4 }), 0, 3.3, -9.38, { cast: false }));
  const unitT2 = canvasTex('ctlUnit1', 1024, 128, (c, w, h) => { c.fillStyle = '#1c2a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8e2c8'; c.font = 'bold 72px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('UNIT 1  CONTROL ROOM', w / 2, h / 2 + 4); });
  const unitNow = mesh(new THREE.PlaneGeometry(2.4, 0.3), new THREE.MeshStandardMaterial({ map: unitT2, roughness: 0.4 }), -5.2, 3.3, -9.38, { cast: false }); era.modern.add(unitNow);
  // doorway: frame, open door leaf, a lit corridor, EXIT sign
  { const dm = paint('#6e7a6c', 0.45); g.add(box(0.2, 2.2, 0.08, dm, -9.0, 1.1, -2.17)); g.add(box(0.2, 2.2, 0.08, dm, -9.0, 1.1, -1.03)); g.add(box(0.2, 0.08, 1.22, dm, -9.0, 2.19, -1.6));
    const leaf = new THREE.Group(); leaf.position.set(-9.1, 0, -2.12); leaf.rotation.y = -1.9; g.add(leaf); leaf.add(box(1.0, 2.1, 0.045, paint('#7d8a7a', 0.4), 0.52, 1.05, 0)); leaf.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 10), metal('#d0d0c8', 0.2), 0.95, 1.0, 0.04, { rot: [Math.PI / 2, 0, 0] }));
    g.add(mesh(new THREE.PlaneGeometry(4, 3.2), pbr('old_linoleum_flooring_01', { color: '#d8d4c8' }), -11.0, 0.001, -1.6, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    const corr = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.27, 1.3) }); g.add(mesh(new THREE.PlaneGeometry(3.2, 3.2), corr, -12.0, 1.6, -1.6, { rot: [0, Math.PI / 2, 0], cast: false })); glows.push([corr, corr.color.clone()]);
    for (const s of [-1, 1]) g.add(mesh(new THREE.PlaneGeometry(4, 3.2), new THREE.MeshStandardMaterial({ color: '#e4e0d4', roughness: 0.8 }), -11, 1.6, -1.6 + s * 1.1, { rot: [0, s > 0 ? Math.PI : 0, 0], cast: false }));
    g.add(mesh(new THREE.PlaneGeometry(4, 2.4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 1.1, 1.12) }), -11, 2.6, -1.6, { rot: [Math.PI / 2, 0, 0], cast: false }));
    const exitT = canvasTex('ctlExit', 256, 96, (c, w, h) => { c.fillStyle = '#1a0806'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3a28'; c.font = 'bold 66px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', w / 2, h / 2 + 3); });
    g.add(box(0.06, 0.2, 0.42, paint('#e8e6de', 0.4), -8.95, 2.42, -1.6)); const ex = mesh(new THREE.PlaneGeometry(0.4, 0.15), new THREE.MeshBasicMaterial({ map: exitT, color: new THREE.Color(2.2, 2.2, 2.2) }), -8.915, 2.42, -1.6, { rot: [0, Math.PI / 2, 0], cast: false }); ex.userData.ink = false; g.add(ex);
    const signT = canvasTex('ctlAuth', 256, 160, (c, w, h) => { c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8201a'; c.fillRect(0, 0, w, 50); c.fillStyle = '#fff'; c.font = 'bold 34px DejaVu Sans'; c.textAlign = 'center'; c.fillText('NOTICE', w / 2, 38); c.fillStyle = '#222'; c.font = 'bold 22px DejaVu Sans'; c.fillText('AUTHORIZED', w / 2, 92); c.fillText('PERSONNEL ONLY', w / 2, 124); });
    g.add(mesh(new THREE.PlaneGeometry(0.4, 0.25), new THREE.MeshStandardMaterial({ map: signT, roughness: 0.5 }), -8.98 + 0.06, 1.62, -2.55, { rot: [0, Math.PI / 2, 0], cast: false })); L(O.x - 11, 2.4, O.z - 1.6, '#f4f6ff', 2.0, 6); }

  // ---------------- alarm beacon (ceiling, above the floor in front of the board) ----------------
  const beacon = new THREE.Group(); beacon.position.set(0, H, -6.2); g.add(beacon); beacon.add(cyl(0.11, 0.11, 0.05, paint('#2a2a2a', 0.4), 0, -0.05, 0));
  const bMat = new THREE.MeshBasicMaterial({ color: '#7a1a14', transparent: true, opacity: 0.92 }); const dome = mesh(new THREE.SphereGeometry(0.09, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), bMat, 0, -0.05, 0, { rot: [Math.PI, 0, 0], cast: false }); dome.userData.ink = false; beacon.add(dome);
  const spin = new THREE.Group(); spin.position.y = -0.1; beacon.add(spin); const beamT = canvasTex('ctlBeam', 64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,80,60,0.9)'); gr.addColorStop(1, 'rgba(255,40,30,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const beamM = new THREE.MeshBasicMaterial({ map: beamT, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (const s of [0, Math.PI]) { const b = mesh(new THREE.ConeGeometry(0.9, 5, 24, 1, true).translate(0, -2.5, 0), beamM, 0, 0, 0, { cast: false }); b.rotation.set(0, 0, 0); const holder = new THREE.Group(); holder.rotation.y = s; holder.add(b); b.rotation.z = Math.PI / 2 - 0.35; b.userData.fx = true; spin.add(holder); }
  dome.userData.glow = { color: '#ff2a1a', intensity: 0, range: 9 };

  // ---------------- per-frame state ----------------
  const sunL = K.S.children.find(o => o.isDirectionalLight), hemiL = K.S.children.find(o => o.isHemisphereLight);
  const tmpC = new THREE.Color(); const RED = new THREE.Color('#ff3a2a');
  return {
    apply(st, f) {
      if (st.era === undefined && st.alarm === undefined && st.rods === undefined) return;   // not a control-room shot
      const E = st.era || '1979', alarm = Math.max(0, Math.min(1, st.alarm || 0)), idle = E === 'idle', t = f / 24;
      era['1979'].visible = E === '1979'; era.now.visible = E === 'now'; era.idle.visible = idle; era.modern.visible = E !== '1979';
      const blink = Math.floor(t * 2.4) % 2 === 0;
      // board lamps
      lamps.forEach((l, i) => { let on = l.on && !idle; if (alarm > 0 && l.th < alarm * 0.35) on = blink !== (l.ph < 0.5); const k = on ? 2.6 : 0.16; tmpC.copy(l.base).multiplyScalar(k); if (!on) tmpC.addScalar(idle ? 0.02 : 0.06); lampIM.setColorAt(i, tmpC); }); lampIM.instanceColor.needsUpdate = true;
      tiles.forEach((tl, i) => { let c = idle ? 0.22 : 0.62; tmpC.setRGB(c, c, c * 0.95); if (!idle && tl.lit) tmpC.setRGB(2.2, 2.1, 1.8); if (alarm > 0 && tl.th < alarm * 0.75) { const on = (Math.floor(t * 3 + tl.ph * 2) % 2 === 0) || tl.th < alarm * 0.25; if (on) tmpC.set(tl.amber ? '#ffae20' : '#ff2a1a').multiplyScalar(2.8); } annIM.setColorAt(i, tmpC); }); annIM.instanceColor.needsUpdate = true;
      for (let i = 0; i < trofPos.length; i++) { const on = !idle || i % 7 === 3; const flick = idle && i % 7 === 3 ? 0.8 + 0.2 * Math.sin(f * 1.7) : 1; trof.setColorAt(i, on ? tmpC.setRGB(2.2 * flick, 2.2 * flick, 2.25 * flick) : tmpC.setRGB(0.35, 0.35, 0.37)); } trof.instanceColor.needsUpdate = true;
      hoodIM.visible = !idle; recMat.color.setScalar(idle ? 0.45 : 1.0); glows.forEach(([m, c]) => m.color.copy(c).multiplyScalar(idle ? 1.6 : 1));
      // PORV lamps
      const vl = st.valveLight === undefined ? 'closed' : st.valveLight; const greenOn = !idle && (vl === 'closed' || vl === 'green' || vl === true), redOn = !idle && (vl === 'open' || vl === 'red');
      for (const [k, on] of [['open', redOn], ['closed', greenOn]]) { const L2 = porvLamp[k]; L2.mat.color.copy(L2.base).multiplyScalar(on ? 3.2 : 0.14); if (!on) L2.mat.color.addScalar(0.05); L2.dome.userData.glow.intensity = on ? 0.35 : 0; }
      setLevel(st.level ?? 0.55); setPower(st.power ?? 0); setRpm(st.rpm ?? 0);
      // rods
      const rods = Math.max(0, Math.min(1, st.rods ?? 0)); const gl = k => Math.max(0, Math.min(1, (rods * 1.75 - k * 0.1) / 1.0));
      for (let gI = 0; gI < 8; gI++) { const lv = gl(gI); for (let s = 0; s < 20; s++) { const on = !idle && s < Math.round(lv * 20); segIM.setColorAt(gI * 20 + s, on ? tmpC.setRGB(2.3, 1.9, 0.6) : tmpC.setRGB(0.08, 0.08, 0.07)); } } segIM.instanceColor.needsUpdate = true;
      rodGroup.forEach((gI, k) => { const out = gl(gI) > 0.05; coreIM.setColorAt(k, idle ? tmpC.setRGB(0.06, 0.06, 0.06) : out ? tmpC.set(LAMP.red).multiplyScalar(2.4) : tmpC.set(LAMP.green).multiplyScalar(2.0)); }); coreIM.instanceColor.needsUpdate = true;
      // startup permissives
      const nOn = idle ? 0 : Math.floor((st.startup || 0) * 12 + 1e-6); for (let i = 0; i < 12; i++) stepLamps.setColorAt(i, i < nOn ? tmpC.set(LAMP.green).multiplyScalar(2.8) : idle ? tmpC.setRGB(0.15, 0.15, 0.15) : tmpC.setRGB(0.55, 0.55, 0.5)); stepLamps.instanceColor.needsUpdate = true;
      // screens
      statusScr.mat.map = st.approval ? statusA : statusN; statusScr.mat.needsUpdate = false; screens.forEach(s => { if (idle) s.mat.color.setRGB(0.012, 0.014, 0.018); else s.mat.color.copy(s.base); });
      statusScr.mat.map.needsUpdate = statusScr.mat.map.needsUpdate;
      // alarm beacon + red room tint
      const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 * 1.5); spin.rotation.y = t * Math.PI * 2 * 1.5; beamM.opacity = alarm * 0.22; bMat.color.set(alarm > 0 ? '#ff2a1a' : '#7a1a14').multiplyScalar(alarm > 0 ? 2.6 : 1); dome.userData.glow.intensity = alarm * 1.4;
      if (sunL && hemiL) {
        if (idle) { sunL.intensity *= 0.32; sunL.color.lerp(tmpC.set('#c8d4ff'), 0.4); hemiL.intensity *= 0.35; hemiL.color.lerp(tmpC.set('#9ab0d8'), 0.5); }
        else { sunL.intensity *= 0.85; hemiL.intensity *= 1.1; }
        if (alarm > 0) { const k = alarm * (0.35 + 0.3 * pulse); sunL.color.lerp(RED, k); hemiL.color.lerp(RED, k * 0.8); }
      }
    },
  };
}
