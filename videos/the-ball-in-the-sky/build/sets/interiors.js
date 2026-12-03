// Inside the top of the tower (all in the tower's own frame, so they sway with it): ordinary office floors, the 90th-floor
// office (coffee cups, desk plants, pendant lamps over the meeting table) and the double-height damper hall where the
// 660-ton gold ball hangs on eight cable bundles above eight hydraulic dampers. Plus the engineers' site office cabin.
import * as THREE from 'three';
import { M, mesh, box, boxB, cyl, sph, tbox, signTex, wallWithHoles } from '../lib/build.js';
import { canvasTex, rng, painted, planks } from '../lib/paint.js';
import { slab, loft, profile } from './world.js';

export const LV = { office: 421.2, ceil: 425.4, hall: 429.6, roof: 447 };
export const BALL = { pivot: new THREE.Vector3(0, 446, 0), L: 9, R: 2.75 };         // ball centre at rest: y = 437
export function ballPos(phi) { return new THREE.Vector3(Math.sin(phi) * BALL.L, BALL.pivot.y - Math.cos(phi) * BALL.L, 0); }
export const CUPS = [[-9.4, 9.3], [-6.2, 9.1], [-3.0, 9.4], [4.2, -9.2], [7.4, -9.0]];                   // coffee cups on desks (x, z), 90th floor
export const DESKPLANT = [10.4, 9.2];                                                              // the plant the worker grabs
export function buildInteriors(T) {
  const r = rng(7070); const G = new THREE.Group(); T.add(G); const add = (...o) => { o.forEach(x => G.add(x)); return o[0]; };
  const slabM = M(painted(7100, '#8e9096', { grimeAmt: 0.1 }), { rough: 0.8 }); const spanM = M('#3e4852', { rough: 0.5, metal: 0.3 });
  const levels = [396, 400.2, 404.4, 408.6, 412.8, 417.0, LV.office, LV.ceil, LV.hall, LV.roof];
  for (const y of levels) { add(slab(18.3, 0.5, slabM, y - 0.5)); add(new THREE.Mesh(loft([y - 0.9, y + 0.05], 96, () => 18.62), spanM)); }
  add(slab(18.6, 1.0, slabM, LV.roof));
  // ---------- ordinary floors: a core, desks under rows of ceiling panels ----------
  const coreM = M(painted(7110, '#d8d2c6', { grimeAmt: 0.1 }), { rough: 0.85 });
  add(boxB(12, LV.hall - 396, 12, coreM, 0, 396, 0));
  const panelG = new THREE.BoxGeometry(1.2, 0.05, 0.6); const panelM = M('#fffaf0', { emissive: '#fff2dc', ei: 1.4 }); const pts = [];
  for (const y of [400.2, 404.4, 408.6, 412.8, 417.0, LV.office, LV.ceil]) for (let x = -15; x <= 15; x += 3.2) for (let z = -15; z <= 15; z += 3.2) { if (Math.abs(x) < 7 && Math.abs(z) < 7) continue; pts.push([x, y - 0.55, z]); }
  const panels = new THREE.InstancedMesh(panelG, panelM, pts.length); { const mm = new THREE.Matrix4(); pts.forEach((p, i) => { mm.makeTranslation(...p); panels.setMatrixAt(i, mm); }); } panels.castShadow = false; add(panels);
  const deskG = new THREE.BoxGeometry(1.6, 0.75, 0.8).translate(0, 0.375, 0); const deskM = M('#e8e2d6', { rough: 0.6 }); const dp = [];
  for (const y of [396, 400.2, 404.4, 408.6, 412.8, 417.0]) for (let x = -14; x <= 14; x += 2.4) for (const z of [-13, -10, 10, 13]) if (r() < 0.8) dp.push([x, y, z]);
  const desks = new THREE.InstancedMesh(deskG, deskM, dp.length); { const mm = new THREE.Matrix4(); dp.forEach((p, i) => { mm.makeTranslation(...p); desks.setMatrixAt(i, mm); }); } desks.castShadow = true; add(desks);
  // ---------- the 90th floor office ----------
  const O = new THREE.Group(); G.add(O); const y0 = LV.office;
  const carpet = canvasTex('carpet', 512, 512, (c, w) => { const rr = rng(3); c.fillStyle = '#4a5a6e'; c.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { c.fillStyle = rr() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'; c.fillRect(rr() * w, rr() * w, 2, 2); } c.strokeStyle = 'rgba(0,0,0,0.12)'; for (let k = 0; k <= 8; k++) { c.beginPath(); c.moveTo(k * w / 8, 0); c.lineTo(k * w / 8, w); c.stroke(); c.beginPath(); c.moveTo(0, k * w / 8); c.lineTo(w, k * w / 8); c.stroke(); } }, { repeat: [8, 8] });
  O.add(mesh(new THREE.PlaneGeometry(36, 36), M(carpet, { rough: 0.95 }), 0, y0 + 0.01, 0, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  for (const [face, rot] of [[[0, 6.01], 0], [[0, -6.01], Math.PI], [[6.01, 0], Math.PI / 2], [[-6.01, 0], -Math.PI / 2]]) { // elevator doors + floor number on the core
    for (const dx of [-2, 2]) O.add(boxB(1.4, 2.4, 0.06, M('#b8bcc4', { metal: 0.8, rough: 0.25 }), face[0] + Math.cos(rot) * dx, y0, face[1] - Math.sin(rot) * dx, { rot: [0, rot, 0] }));
    O.add(boxB(1.2, 0.5, 0.04, M(signTex('90', { w: 256, h: 128, bg: '#2a3038', fg: '#f2e6c8', border: null, font: 'bold 80px DejaVu Sans', seed: 2 })), face[0], y0 + 2.7, face[1], { rot: [0, rot, 0] })); }
  const chairM = M('#2a2c32', { rough: 0.6 }), monM = M('#1e2024', { rough: 0.3, metal: 0.3 }), scrM = M('#9ac8f0', { emissive: '#6aa8e0', ei: 0.8 });
  const deskRows = []; for (let x = -15; x <= 15; x += 3.2) for (const z of [9.2, -9.2, 12.6, -12.6]) deskRows.push([x, z]);
  for (const [x, z] of deskRows) { const g = new THREE.Group(); g.position.set(x, y0, z); O.add(g); g.add(boxB(1.8, 0.04, 0.9, M(planks(7200 + Math.round(x * 7 + z), { base: '#c8a878', n: 3, nails: false, gaps: false, varnish: true }), { rough: 0.45 }), 0, 0.72, 0));
    for (const sx of [-0.85, 0.85]) g.add(boxB(0.05, 0.72, 0.8, M('#8a8c90', { metal: 0.6, rough: 0.4 }), sx, 0, 0));
    const s = Math.sign(z); g.add(boxB(0.6, 0.4, 0.04, monM, 0.2, 0.9, -s * 0.28)); g.add(boxB(0.56, 0.34, 0.01, scrM, 0.2, 0.93, -s * 0.255)); g.add(boxB(0.4, 0.02, 0.14, M('#e8e8e4'), 0.2, 0.76, s * 0.05));
    g.add(boxB(0.5, 0.45, 0.5, chairM, 0.1, 0, s * 0.75)); g.add(boxB(0.5, 0.6, 0.08, chairM, 0.1, 0.45, s * 1.0));
    if (r() < 0.6) g.add(boxB(0.22, 0.02, 0.3, M('#f4f2ec'), -0.5, 0.76, 0.1, { rot: [0, r(), 0] })); }
  // coffee cups (they slide when the tower sways), desk plants, a meeting table with pendant lamps
  const cupG = new THREE.Group(); O.add(cupG); const cups = CUPS.map(([x, z]) => { const c = new THREE.Group(); c.position.set(x, y0 + 0.76, z); cupG.add(c); c.add(cyl(0.045, 0.04, 0.1, M('#f6f4ee', { rough: 0.3 }), 0, 0, 0)); c.add(cyl(0.041, 0.041, 0.005, M('#4a2a18', { rough: 0.15 }), 0, 0.088, 0)); c.add(mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 12), M('#f6f4ee'), 0.055, 0.05, 0)); c.add(cyl(0.075, 0.075, 0.008, M('#f6f4ee'), 0, -0.004, 0)); c.userData.p0 = c.position.clone(); return c; });
  const leafM = new THREE.MeshStandardMaterial({ color: '#3f8a46', roughness: 0.8 }); const potM = M('#c4683e', { rough: 0.8 });
  function plant(x, z, s = 1) { const p = new THREE.Group(); p.position.set(x, y0 + 0.76, z); O.add(p); p.add(cyl(0.11 * s, 0.08 * s, 0.2 * s, potM, 0, 0, 0)); for (let k = 0; k < 9; k++) { const l = mesh(new THREE.SphereGeometry(0.1 * s, 8, 6), leafM, 0, 0.32 * s, 0); l.scale.set(0.5, 1.8, 0.25); l.rotation.set((r() - 0.5) * 0.9, k * 0.7, (r() - 0.5) * 0.9); l.position.set(Math.sin(k * 0.7) * 0.06 * s, (0.3 + r() * 0.08) * s, Math.cos(k * 0.7) * 0.06 * s); l.userData.ink = false; p.add(l); } return p; }
  const deskPlant = plant(...DESKPLANT, 1.3); plant(-12.4, 12.6); plant(4.6, -12.6); plant(13.8, -9.2, 1.1);
  for (const [x, z] of [[-16, 16], [16, 16], [-16, -16], [16, -16]]) { const big = new THREE.Group(); big.position.set(x * 0.95, y0, z * 0.95); O.add(big); big.add(cyl(0.32, 0.26, 0.6, potM, 0, 0, 0)); for (let k = 0; k < 14; k++) { const l = mesh(new THREE.SphereGeometry(0.3, 8, 6), leafM, 0, 0, 0); l.scale.set(0.45, 2, 0.3); l.rotation.set((r() - 0.5) * 1.1, k * 0.45, (r() - 0.5) * 1.1); l.position.set(Math.sin(k) * 0.15, 1.0 + r() * 0.4, Math.cos(k) * 0.15); l.userData.ink = false; big.add(l); } }
  O.add(boxB(4, 0.05, 1.6, M(planks(7300, { base: '#7a5a3a', n: 5, varnish: true }), { rough: 0.35 }), -13, y0 + 0.72, 0)); for (const sx of [-1.8, 1.8]) O.add(boxB(0.08, 0.72, 1.2, M('#2a2c32'), -13 + sx, y0, 0));
  const lamps = [-14.4, -13, -11.6].map(x => { const g = new THREE.Group(); g.position.set(x, LV.ceil - 0.5, 0); O.add(g); g.add(cyl(0.006, 0.006, 1.3, M('#1e1e22'), 0, -1.3, 0)); g.add(mesh(new THREE.ConeGeometry(0.26, 0.24, 18, 1, true), M('#2a3a2a', { rough: 0.5, side: THREE.DoubleSide }), 0, -1.38, 0)); g.add(sph(0.07, M('#fff2d0', { emissive: '#ffe0a0', ei: 4 }), 0, -1.46, 0)); return g; });
  O.add(boxB(3, 1.6, 0.05, M(canvasTex('wbd', 512, 256, (c, w, h) => { c.fillStyle = '#f6f6f2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a5ab0'; c.lineWidth = 5; c.beginPath(); c.moveTo(40, 200); c.bezierCurveTo(140, 40, 240, 220, 470, 70); c.stroke(); c.fillStyle = '#c83a3a'; c.font = 'bold 34px DejaVu Sans'; c.fillText('Q3 TARGETS', 40, 50); })), 0, y0 + 1.0, 6.03));
  const offLights = [[-10, 0], [10, 0], [0, 11]].map(([x, z]) => { const l = new THREE.PointLight('#fff0dc', 50, 22, 1.6); l.position.set(x, LV.ceil - 0.8, z); O.add(l); return l; });
  // ---------- the damper hall ----------
  const H = new THREE.Group(); G.add(H); const hy = LV.hall;
  H.add(mesh(new THREE.CircleGeometry(18.2, 96), M(painted(7400, '#5c5e64', { grimeAmt: 0.05 }), { rough: 0.28, metal: 0.1 }), 0, hy + 0.01, 0, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  H.add(cyl(4.4, 4.6, 1.4, M(painted(7410, '#6a6e76', { grimeAmt: 0.2 }), { rough: 0.7 }), 0, hy, 0, { seg: 48 })); H.add(mesh(new THREE.TorusGeometry(4.5, 0.1, 6, 64), M('#e8b23a', { rough: 0.5 }), 0, hy + 1.4, 0, { rot: [Math.PI / 2, 0, 0] }));
  const railM = M('#c8ccd2', { metal: 0.7, rough: 0.3 }); for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; H.add(cyl(0.04, 0.04, 1.1, railM, Math.cos(a) * 7.5, hy, Math.sin(a) * 7.5)); }
  H.add(mesh(new THREE.TorusGeometry(7.5, 0.05, 6, 96), railM, 0, hy + 1.1, 0, { rot: [Math.PI / 2, 0, 0] }));
  const railGlass = mesh(new THREE.CylinderGeometry(7.5, 7.5, 1.0, 96, 1, true), M('#a8c8d8', { transparent: true, opacity: 0.18, side: THREE.DoubleSide, rough: 0.05 }), 0, hy + 0.55, 0, { cast: false }); railGlass.userData.fx = true; H.add(railGlass);
  // the steel frame the cables hang from
  const steel = M('#5a6470', { metal: 0.6, rough: 0.45 }); for (const a of [0, Math.PI / 4, Math.PI / 2, Math.PI * 0.75]) H.add(box(34, 1.4, 0.7, steel, 0, BALL.pivot.y - 0.2, 0, { rot: [0, a, 0] }));
  H.add(cyl(2.4, 2.4, 0.9, steel, 0, BALL.pivot.y - 0.9, 0, { seg: 32 }));
  // the ball: 41 steel plates welded into a sphere, painted gold
  const plateT = canvasTex('plates', 256, 1024, (c, w, h) => { c.fillStyle = '#d8a83a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 41; i++) { const y = i * h / 41; c.fillStyle = i % 2 ? '#d0a034' : '#ddb046'; c.fillRect(0, y, w, h / 41); c.fillStyle = 'rgba(80,50,10,0.55)'; c.fillRect(0, y, w, 3); c.fillStyle = 'rgba(255,240,190,0.25)'; c.fillRect(0, y + 3, w, 2); } }, { repeat: [1, 1] });
  const ballG = new THREE.Group(); H.add(ballG); const ball = mesh(new THREE.SphereGeometry(BALL.R, 64, 48), M(plateT, { metal: 0.85, rough: 0.28 }), 0, 0, 0); ballG.add(ball);
  ballG.add(mesh(new THREE.TorusGeometry(BALL.R * 0.98, 0.12, 8, 64), M('#8a6a2a', { metal: 0.8, rough: 0.4 }), 0, 0, 0, { rot: [Math.PI / 2, 0, 0] }));
  const cables = [], dampers = []; const cableM = M('#2a2c30', { metal: 0.7, rough: 0.4 }); const barrelM = M('#3a3e44', { metal: 0.5, rough: 0.4 }), rodM = M('#d8dce2', { metal: 0.9, rough: 0.2 });
  for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; const c = mesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 8), cableM, 0, 0, 0); H.add(c); cables.push({ m: c, top: new THREE.Vector3(Math.cos(a) * 1.7, BALL.pivot.y - 1.2, Math.sin(a) * 1.7), att: new THREE.Vector3(Math.cos(a) * 1.3, BALL.R * 0.83, Math.sin(a) * 1.3) });
    const b = mesh(new THREE.CylinderGeometry(0.18, 0.18, 1, 10), barrelM, 0, 0, 0), rd = mesh(new THREE.CylinderGeometry(0.08, 0.08, 1, 8), rodM, 0, 0, 0); H.add(b, rd);
    dampers.push({ b, rd, base: new THREE.Vector3(Math.cos(a) * 4.0, hy + 1.4, Math.sin(a) * 4.0), att: new THREE.Vector3(Math.cos(a) * 1.9, -BALL.R * 0.72, Math.sin(a) * 1.9) }); }
  const up = new THREE.Vector3(0, 1, 0); function between(m, a, b) { const d = b.clone().sub(a); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(up, d.clone().normalize()); m.scale.set(1, d.length(), 1); }
  function setBall(phi) { const c = ballPos(phi); ballG.position.copy(c); ballG.rotation.set(0, 0, phi); const q = ballG.quaternion;
    for (const cb of cables) between(cb.m, cb.top, cb.att.clone().applyQuaternion(q).add(c));
    for (const d of dampers) { const end = d.att.clone().applyQuaternion(q).add(c); const dir = end.clone().sub(d.base); const mid = d.base.clone().add(dir.clone().multiplyScalar(0.55)); between(d.b, d.base, mid); between(d.rd, mid.clone().sub(dir.clone().multiplyScalar(0.05)), end); } }
  setBall(0);
  // the lift lobby wall (west), its sign and the tear-off calendar; benches; the info plaque; uplights on the ball
  const wallM = M(painted(7420, '#e2dccf', { grimeAmt: 0.08 }), { rough: 0.85 }); H.add(boxB(0.5, LV.roof - hy, 16, wallM, -13, hy, 0));
  for (const z of [-3.5, 3.5]) H.add(boxB(0.06, 2.6, 1.6, M('#b8bcc4', { metal: 0.8, rough: 0.25 }), -12.72, hy, z));
  H.add(boxB(0.05, 1.0, 5.6, M(signTex('88F  SKY DAMPER', { w: 1024, h: 180, bg: '#1e2228', fg: '#e8c870', border: '#c8a24a', font: 'bold 96px DejaVu Sans', seed: 4 })), -12.72, hy + 3.4, 0, { rot: [0, Math.PI / 2, 0] }));
  const MONTHS = ['MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV'];
  const pageT = MONTHS.map((mo, i) => canvasTex('cal' + mo, 512, 640, (c, w, h) => { c.fillStyle = '#f6f2e8'; c.fillRect(0, 0, w, h); c.fillStyle = '#c83a32'; c.fillRect(0, 0, w, 150); c.fillStyle = '#fff'; c.font = 'bold 110px DejaVu Sans'; c.textAlign = 'center'; c.fillText(mo, w / 2, 118);
    c.fillStyle = '#2a2a30'; c.font = 'bold 40px DejaVu Sans'; for (let d = 0; d < 31; d++) { const col = d % 7, row = Math.floor(d / 7); c.fillText(String(d + 1), 50 + col * 68, 220 + row * 84); } c.strokeStyle = '#c83a32'; c.lineWidth = 3; c.strokeRect(10, 160, w - 20, h - 170); }, { repeat: [1, 1] }));
  const cal = new THREE.Group(); cal.position.set(-12.72, hy + 1.5, -8.6); cal.rotation.y = Math.PI / 2; H.add(cal); cal.add(boxB(1.3, 1.7, 0.06, M('#2a2a30'), 0, 0, -0.03));
  const pageMs = pageT.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide })); const under = mesh(new THREE.PlaneGeometry(1.2, 1.5), pageMs[1], 0, 0.8, 0.012, { cast: false }); cal.add(under);
  const flyG = new THREE.PlaneGeometry(1.2, 1.5); flyG.translate(0, -0.75, 0); const fly = mesh(flyG, pageMs[0], 0, 1.55, 0.02, { cast: false }); cal.add(fly);
  for (const [x, z, a] of [[-6, 12, 0.3], [6, 12, -0.3], [-6, -12, -0.3 + Math.PI], [9, -10, Math.PI + 0.5]]) H.add(boxB(2.4, 0.45, 0.6, M(planks(7430 + x, { base: '#8a5a32', n: 3, varnish: true })), x, hy, z, { rot: [0, a, 0] }));
  const plaque = new THREE.Group(); plaque.position.set(8.5, hy, 3); plaque.rotation.y = -1.1; H.add(plaque); plaque.add(boxB(0.08, 1.0, 0.08, steel, 0, 0, 0)); plaque.add(box(1.4, 0.9, 0.06, M(signTex('660 t', { w: 512, h: 330, bg: '#1e2228', fg: '#e8c870', border: '#c8a24a', font: 'bold 150px DejaVu Sans', seed: 5, sub: '5.5 m  ·  41 PLATES' })), 0, 1.35, 0, { rot: [-0.3, 0, 0] }));
  const hallLights = []; for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.4; const s = new THREE.SpotLight('#ffd8a0', 38, 18, 0.55, 0.7, 1.4); s.position.set(Math.cos(a) * 4.8, hy + 1.6, Math.sin(a) * 4.8); s.target.position.set(0, 437, 0); H.add(s, s.target); hallLights.push(s);
    H.add(cyl(0.18, 0.24, 0.22, M('#2a2c30', { metal: 0.6 }), Math.cos(a) * 4.8, hy + 1.4, Math.sin(a) * 4.8)); }
  const hallFill = new THREE.PointLight('#fff0dc', 140, 34, 1.3); hallFill.position.set(0, LV.roof - 2, 9); H.add(hallFill);
  // ---------- the site office cabin (built into the given group, local frame: x 0..9 long, z -2..2, window wall at z = -2) ----------
  const cabinParts = {};
  function buildCabin(C) { const clad = M(canvasTex('clad', 512, 256, (c, w, h) => { c.fillStyle = '#e8e2d2'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(x, 0, 3, h); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x + 4, 0, 2, h); } c.fillStyle = 'rgba(90,70,50,0.25)'; c.fillRect(0, h * 0.85, w, h * 0.15); }, { repeat: [4, 1] }), { rough: 0.7 });
    C.add(boxB(9.4, 0.4, 4.4, M('#4a4c52'), 4.5, 0, 0)); C.add(boxB(9.4, 0.2, 4.4, clad, 4.5, 3.2, 0));
    const back = wallWithHoles(9, 2.8, 0.15, [{ x0: 6.5, x1: 7.5, y0: 0, y1: 2.1 }], clad); back.position.set(0, 0.4, 2.1); C.add(back);
    const front = wallWithHoles(9, 2.8, 0.15, [{ x0: 1.2, x1: 7.8, y0: 0.9, y1: 2.4 }], clad); front.position.set(0, 0.4, -2.1); C.add(front);
    for (const x of [0, 9]) C.add(boxB(0.15, 2.8, 4.3, clad, x, 0.4, 0));
    const win = mesh(new THREE.PlaneGeometry(6.6, 1.5), M('#a8c8d8', { transparent: true, opacity: 0.12, rough: 0.05, side: THREE.DoubleSide }), 4.5, 2.05, -2.1, { cast: false }); win.userData.fx = true; C.add(win);
    for (let k = 0; k <= 3; k++) C.add(boxB(0.06, 1.5, 0.08, M('#3a3e44'), 1.2 + k * 2.2, 1.3, -2.1));
    const floorT = M(planks(7500, { base: '#8a6a4a', n: 8, varnish: true }), { rough: 0.5 }); C.add(mesh(new THREE.PlaneGeometry(9, 4.2), floorT, 4.5, 0.41, 0, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    C.add(mesh(new THREE.PlaneGeometry(9, 4.2), M('#f2eee4'), 4.5, 3.2, 0, { rot: [Math.PI / 2, 0, 0], cast: false }));
    // the model table and the tower model with its little gold ball behind clear acrylic
    C.add(boxB(2.2, 0.05, 1.3, M(planks(7510, { base: '#6a4a2e', n: 4, varnish: true }), { rough: 0.4 }), 4.4, 0.95, 0.2)); for (const [x, z] of [[-1, -0.55], [1, -0.55], [-1, 0.55], [1, 0.55]]) C.add(boxB(0.06, 0.55, 0.06, M('#2a2c32'), 4.4 + x, 0.4, 0.2 + z));
    const mdl = new THREE.Group(); mdl.position.set(4.4, 1.0, 0.2); C.add(mdl); const sc = 1 / 380; mdl.add(boxB(0.5, 0.06, 0.5, M('#2a2c32'), 0, 0, 0));
    const mT = canvasTex('modelT', 256, 512, (c, w, h) => { c.fillStyle = '#5a8aa0'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 10) { c.fillStyle = '#e8ecf0'; c.fillRect(x, 0, 2, h); } for (let y = 0; y < h; y += 8) { c.fillStyle = 'rgba(40,60,70,0.5)'; c.fillRect(0, y, w, 2); } }, { repeat: [3, 4] });
    const mg = loft([12, 124, 124.01, 262, 262.01, 396], 48); mg.scale(sc, sc, sc); const mm = mesh(mg, M(mT, { rough: 0.3, metal: 0.3 }), 0, 0.06, 0); mdl.add(mm);
    const acr = mesh(new THREE.CylinderGeometry(18.5 * sc * 1.15, 18.5 * sc * 1.15, 74 * sc, 24, 1, true), M('#c8e0ea', { transparent: true, opacity: 0.2, side: THREE.DoubleSide, rough: 0.05 }), 0, 0.06 + 433 * sc, 0, { cast: false }); acr.userData.fx = true; mdl.add(acr);
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.78; mdl.add(cyl(0.003, 0.003, 74 * sc, M('#d4d8de', { metal: 0.6 }), Math.cos(a) * 18.5 * sc, 0.06 + 396 * sc, Math.sin(a) * 18.5 * sc)); }
    mdl.add(cyl(19 * sc, 19 * sc, 0.006, M('#d4d8de', { metal: 0.6 }), 0, 0.06 + 470 * sc, 0)); const mPiv = new THREE.Group(); mPiv.position.set(0, 0.06 + 468 * sc, 0); mdl.add(mPiv);
    mPiv.add(cyl(0.0015, 0.0015, 0.09, M('#2a2a2a'), 0, -0.09, 0)); mPiv.add(sph(0.045, M('#e8b23a', { metal: 0.85, rough: 0.25 }), 0, -0.135, 0));
    cabinParts.mPiv = mPiv; cabinParts.model = mdl;
    // the typhoon track map, the whiteboard of the rival's plan, drawings and a shelf
    const mapT = canvasTex('typhoonmap', 1024, 640, (c, w, h) => { c.fillStyle = '#7ab0d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8d8a0'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.45, 0); c.bezierCurveTo(w * 0.5, h * 0.3, w * 0.38, h * 0.55, w * 0.46, h); c.lineTo(0, h); c.fill();
      c.fillStyle = '#d2452a'; c.beginPath(); c.arc(w * 0.44, h * 0.42, 14, 0, 7); c.fill(); c.fillStyle = '#1e2228'; c.font = 'bold 34px DejaVu Sans'; c.fillText('KAZE TOWER', w * 0.25, h * 0.36);
      const yrs = ['2019', '2020', '2021', '2022', '2023', '2024']; yrs.forEach((yr, i) => { const sx = w * (0.95 - (i % 3) * 0.06), sy = h * (0.15 + i * 0.14); c.strokeStyle = '#c83a32'; c.setLineDash([14, 10]); c.lineWidth = 5; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(w * 0.7, h * (0.2 + i * 0.07), w * 0.46, h * 0.42); c.stroke(); c.setLineDash([]);
        c.save(); c.translate(sx, sy); for (let a = 0; a < 2; a++) { c.rotate(Math.PI); c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 0.9); c.strokeStyle = '#2a3a8a'; c.lineWidth = 7; c.stroke(); } c.fillStyle = '#2a3a8a'; c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.restore(); c.fillStyle = '#1e2228'; c.font = 'bold 26px DejaVu Sans'; c.fillText(yr, sx - 30, sy + 50); });
      c.fillStyle = '#1e2228'; c.font = 'bold 54px DejaVu Sans'; c.fillText('TYPHOON TRACKS', w * 0.52, h * 0.94); }, { repeat: [1, 1] });
    C.add(box(2.4, 1.5, 0.04, M(mapT, { rough: 0.8 }), 8.9, 2.0, 0.3, { rot: [0, -Math.PI / 2, 0] }));
    C.add(box(2.2, 1.2, 0.04, M(canvasTex('rivalwb', 512, 300, (c, w, h) => { c.fillStyle = '#f6f6f2'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2a30'; c.font = 'bold 40px DejaVu Sans'; c.fillText('STORM PLAN', 30, 60); c.strokeStyle = '#2a5ab0'; c.lineWidth = 6; c.strokeRect(40, 110, 120, 160); c.strokeRect(300, 90, 60, 180); c.beginPath(); c.moveTo(330, 140); c.lineTo(330, 175); c.stroke(); c.fillStyle = '#e8b23a'; c.beginPath(); c.arc(330, 188, 14, 0, 7); c.fill(); c.fillStyle = '#c83a32'; c.font = 'bold 30px DejaVu Sans'; c.fillText('?!', 400, 160); }), { rough: 0.6 }), 2.4, 2.0, 2.02, { rot: [0, Math.PI, 0] }));
    C.add(boxB(1.6, 1.8, 0.4, M(planks(7520, { base: '#9a7a52', n: 4 })), 0.95, 0.4, 1.7)); for (let k = 0; k < 10; k++) C.add(boxB(0.35, 0.05, 0.3, M(['#2a5ab0', '#f4f2ec', '#e8b23a'][k % 3]), 0.6 + (k % 3) * 0.4, 0.8 + Math.floor(k / 3) * 0.45, 1.7));
    C.add(boxB(1.4, 0.05, 0.75, M(planks(7530, { base: '#6a4a2e', n: 3, varnish: true })), 7.6, 1.15, 1.4)); C.add(box(0.6, 0.02, 0.45, M('#3a6ab8'), 7.5, 1.21, 1.35, { rot: [0, 0.2, 0] })); C.add(cyl(0.045, 0.04, 0.1, M('#f6f4ee'), 7.9, 1.2, 1.3));
    const cl = new THREE.PointLight('#fff0dc', 22, 9, 1.6); cl.position.set(4.5, 2.9, 0); C.add(cl); cabinParts.light = cl; C.add(boxB(1.2, 0.05, 0.4, M('#fffaf0', { emissive: '#fff2dc', ei: 2 }), 4.5, 3.13, 0));
    return C; }
  // ---------- state ----------
  let vis = true;
  const api = { G, O, H, cups, deskPlant, lamps, cal, fly, under, pageMs, ballG, setBall, cabinParts, buildCabin, MONTHS,
    setVisible(v) { vis = v; G.visible = v; },
    inside(x, y, z) { return y > 395 && y < 449 && Math.abs(x) < 19 && Math.abs(z) < 19; },
    reset() { this.setVisible(true); offLights.forEach(l => (l.visible = false)); hallLights.forEach(l => (l.visible = false)); hallFill.visible = false; if (cabinParts.light) cabinParts.light.visible = false; deskPlant.visible = true;
      cups.forEach(c => { c.position.copy(c.userData.p0); c.rotation.set(0, 0, 0); }); lamps.forEach(l => l.rotation.set(0, 0, 0)); setBall(0); fly.visible = true; fly.rotation.set(0, 0, 0); fly.position.set(0, 1.55, 0.02); },
    apply(st, f, sw) { const t = f / 30; const room = st.lights || st.room;
      offLights.forEach(l => (l.visible = room === 'office')); hallLights.forEach(l => (l.visible = room === 'hall')); hallFill.visible = room === 'hall'; if (cabinParts.light) cabinParts.light.visible = room === 'cabin';
      setBall(st.ball || 0);
      // the office reacts to the sway: cups slide along the desks, lamps hang true while the floor tilts under them
      const slide = st.slide || 0; cups.forEach((c, i) => { const k = 0.6 + 0.35 * Math.sin(i * 2.1); c.position.copy(c.userData.p0); c.position.x += slide * k; c.rotation.z = -slide * 0.4 * (st.wobble || 0) * Math.sin(t * 9 + i); });
      lamps.forEach((l, i) => (l.rotation.z = -sw + (st.lampSwing || 0) * Math.sin(t * 2.2 + i * 0.4)));
      if (st.plantGone) deskPlant.visible = false;
      // the tear-off calendar: page i shows, the page above it flies off as k goes 0..1
      if (st.cal) { const [i, k] = st.cal; under.material = pageMs[Math.min(pageMs.length - 1, i + 1)]; fly.material = pageMs[i]; fly.visible = k < 1; fly.rotation.set(-k * 2.2, k * 0.6, k * 0.4); fly.position.set(k * 0.9, 1.55 + k * 0.6, 0.02 + k * 1.2); } else { under.material = pageMs[1]; fly.material = pageMs[0]; }
      if (cabinParts.mPiv) cabinParts.mPiv.rotation.z = st.modelSwing || 0;
      return room === 'hall' ? hallLights.map(l => ({ pos: l.getWorldPosition(new THREE.Vector3()), range: 9 })) : []; },
  };
  return api;
}
