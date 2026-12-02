// The police station lobby + the cell block behind it. Real scale (metres). x right, y up, z toward the street.
// Interior: x -3.6..3.6, z -3..3, ceiling 3.0. Front wall (street) at z=3 with the door and the blinded window.
// Cell block behind the back wall: a corridor (x -3.3..-1.3) running to z=-10, two cells on each side.
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { M, mesh, box, boxB, cyl, sph, tbox, wallWithHoles, signTex, plane } from '../lib/build.js';
import { brick, paintedWall, planks, checker, setts, settsRough, roofTiles, painted, canvasTex, rng, strokes, grime, knit, leatherTex } from '../lib/paint.js';
import { Card, cardLight } from '../lib/engine.js';
import { makeCrowd } from '../chars/cast.js';
import { E, clamp, bounce as hop, blink, rng as arng } from '../lib/anim.js';

RectAreaLightUniformsLib.init();
const r0 = rng(4242);

export function buildLobby() {
  const S = new THREE.Scene(); const life = []; // life: per-frame updaters (everything alive)
  const add = (...o) => { o.forEach(x => S.add(x)); return o[0]; };
  // ---------- sky seen through the window/door ----------
  S.background = canvasTex('skyMorning', 16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3f6fc4'); g.addColorStop(0.55, '#8fb5e6'); g.addColorStop(1, '#f2d6a2'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  S.background.mapping = THREE.EquirectangularReflectionMapping;
  // ---------- floor, ceiling ----------
  const floorTex = checker(11, { n: 8 }); floorTex.repeat.set(7.2 / 2.4, 6 / 2.4);
  const floor = add(mesh(new THREE.PlaneGeometry(7.2, 6.0), M(floorTex, { rough: 0.45 }), 0, 0, 0, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  // worn path door -> desk, grime along the walls (decal)
  const wear = canvasTex('lobbyWear', 1024, 853, (c, w, h) => { const r = rng(7); c.clearRect(0, 0, w, h); c.lineCap = 'round';
    for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(235,225,200,${0.03 + r() * 0.03})`; c.lineWidth = 60 + r() * 60; c.beginPath(); c.moveTo(w * 0.17 + (r() - 0.5) * 40, h); c.quadraticCurveTo(w * 0.35, h * 0.55, w * 0.55 + (r() - 0.5) * 60, h * 0.25); c.stroke(); }
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(40,30,20,${0.05 + r() * 0.08})`; c.beginPath(); c.ellipse(r() * w, r() < 0.5 ? r() * 30 : h - r() * 30, 30 + r() * 60, 10 + r() * 20, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 25; i++) { c.strokeStyle = 'rgba(20,20,20,0.18)'; c.lineWidth = 2; const x = r() * w, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + r() * 40, y + (r() - 0.5) * 10); c.stroke(); } // scuffs
  }, { repeat: [1, 1] });
  const wearM = new THREE.MeshStandardMaterial({ map: wear, transparent: true, depthWrite: false, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 });
  const wearP = add(plane(7.2, 6.0, wearM, 0, 0.002, 0, { rot: [-Math.PI / 2, 0, 0] })); wearP.userData.fx = true;
  const ceilTex = painted(3, '#efe6d0', { grimeAmt: 0.05 }); ceilTex.repeat.set(3, 3);
  add(mesh(new THREE.PlaneGeometry(7.4, 6.2), M(ceilTex, { rough: 0.95 }), 0, 3.0, 0, { rot: [Math.PI / 2, 0, 0], cast: false }));
  // ---------- walls ----------
  const wallTex = (seed, len) => { const t = paintedWall(seed, { top: '#efe2c2', bottom: '#2e6a50', split: 0.37 }); t.repeat.set(len / 2.6, 1); return t; };
  const plaster = M('#e6dcc4', { rough: 0.95 });
  const extBrick = brick(21, { base: '#9c4a36', rows: 30, cols: 8, paint: '#2f5e46', paintTo: 0.97 }); extBrick.repeat.set(7.2 / 2.6, 1);
  // front wall (z=3): interior paint on -z face, exterior painted brick on +z face
  const fMats = [plaster, plaster, plaster, plaster, M(extBrick, { rough: 0.9 }), M(wallTex(31, 7.2), { rough: 0.55 })];
  const front = wallWithHoles(7.6, 3.4, 0.28, [{ x0: 0.85, x1: 1.85, y0: 0, y1: 2.1 }, { x0: 2.35, x1: 4.75, y0: 0.9, y1: 2.35 }], fMats, { uvW: 7.6, uvH: 3.4 });
  front.position.set(-3.8, 0, 3.14); add(front);
  const bMats = [plaster, plaster, plaster, plaster, M(wallTex(32, 7.2), { rough: 0.55 }), M(painted(9, '#c9cdb8', { grimeAmt: 0.4 }), { rough: 0.9 })];
  const back = wallWithHoles(7.6, 3.4, 0.28, [{ x0: 0.5, x1: 2.5, y0: 0, y1: 2.4 }], bMats, { uvW: 7.6, uvH: 3.0 }); back.position.set(-3.8, 0, -3.14); add(back);
  const sideL = tbox(0.28, 3.4, 6.6, paintedWall(33, { top: '#efe2c2', bottom: '#2e6a50', split: 0.37 }), 1 / 2.6, -3.74, 0, 0); sideL.material.map.repeat.set(1, 1); add(sideL);
  const lt = paintedWall(33, { top: '#efe2c2', bottom: '#2e6a50', split: 0.37 }); lt.repeat.set(6.0 / 2.6, 1);
  const lMats = [M(lt, { rough: 0.55 }), M(lt, { rough: 0.55 }), plaster, plaster, plaster, plaster];
  S.remove(sideL); const sideLw = wallWithHoles(6.6, 3.4, 0.28, [], lMats, { uvW: 2.6, uvH: 3.0 }); sideLw.rotation.y = Math.PI / 2; sideLw.position.set(-3.74, 0, 3.3); add(sideLw);
  const rMats = [M(lt, { rough: 0.55 }), M(lt, { rough: 0.55 }), plaster, plaster, plaster, plaster];
  const sideR = wallWithHoles(6.6, 3.4, 0.28, [{ x0: 1.3, x1: 2.3, y0: 0, y1: 2.1 }], rMats, { uvW: 2.6, uvH: 3.0 }); sideR.rotation.y = Math.PI / 2; sideR.position.set(3.74, 0, 3.3); add(sideR);
  // fix wall UVs to real scale (repeat per 2.6 m)
  [front, back, sideLw, sideR].forEach(g => g.children.forEach(m => { const mm = Array.isArray(m.material) ? m.material : [m.material]; mm.forEach(x => { if (x.map) { x.map = x.map.clone(); x.map.repeat.set(7.6 / 2.6, 1); x.map.needsUpdate = true; } }); }));
  // skirting, dado rail, cornice (dark varnished wood / plaster)
  const wood = M(planks(5, { base: '#6b4325', n: 3, varnish: true }), { rough: 0.4 });
  const trims = [[0, -2.98, 7.2, 'x'], [0, 2.98, 7.2, 'x'], [-3.58, 0, 6, 'z'], [3.58, 0, 6, 'z']];
  for (const [x, z, len, ax] of trims) { const sx = ax === 'x' ? len : 0.04, sz = ax === 'x' ? 0.04 : len;
    add(boxB(sx, 0.16, sz, wood, x, 0, z)); add(boxB(sx + (ax === 'x' ? 0 : 0.01), 0.05, sz + (ax === 'x' ? 0.01 : 0), wood, x, 1.08, z)); add(boxB(sx + 0.02, 0.12, sz + 0.02, M('#f2ead6'), x, 2.88, z)); }
  // ---------- front door (opens inward; hinge at x=-2.95) ----------
  const doorPivot = new THREE.Group(); doorPivot.position.set(-2.95, 0, 2.98); add(doorPivot);
  const doorM = M(planks(8, { base: '#2f5e46', n: 6, vertical: true, nails: false }), { rough: 0.5 });
  const leaf = boxB(1.0, 2.08, 0.05, doorM, 0.5, 0.01, 0); doorPivot.add(leaf);
  doorPivot.add(boxB(0.6, 0.7, 0.055, M('#bcd2df', { rough: 0.1, transparent: true, opacity: 0.35 }), 0.5, 1.2, 0, { cast: false }));
  doorPivot.add(sph(0.035, M('#d9b44a', { rough: 0.25, metal: 0.8 }), 0.88, 1.0, -0.06));
  const doorSign = plane(0.5, 0.12, M(signTex('POLICE', { w: 512, h: 120, bg: '#f3ead2', fg: '#1f3b6e', border: null, seed: 3 })), 0.5, 1.72, -0.03, { rot: [0, Math.PI, 0] }); doorPivot.add(doorSign);
  add(boxB(1.12, 0.08, 0.3, M('#f2ead6'), -2.45, 2.1, 3.0)); // lintel trim
  // door bell on a spring above the door
  const bellPivot = new THREE.Group(); bellPivot.position.set(-2.2, 2.08, 2.92); add(bellPivot);
  bellPivot.add(box(0.012, 0.12, 0.012, M('#555'), 0, -0.06, 0)); const bell = cyl(0.03, 0.06, 0.07, M('#d9b44a', { rough: 0.2, metal: 0.9 }), 0, -0.2, 0); bellPivot.add(bell);
  // ---------- window with frame, sill, glass and venetian blinds ----------
  const wx0 = -1.45, wx1 = 0.95, wy0 = 0.9, wy1 = 2.35;
  const frameM = M('#f0ead8', { rough: 0.5 });
  add(boxB(2.5, 0.06, 0.34, frameM, (wx0 + wx1) / 2, wy0 - 0.06, 2.86)); // sill
  for (const x of [wx0, (wx0 + wx1) / 2, wx1]) add(boxB(0.06, wy1 - wy0, 0.1, frameM, x, wy0, 3.0));
  add(boxB(2.46, 0.06, 0.1, frameM, (wx0 + wx1) / 2, wy1 - 0.03, 3.0)); add(boxB(2.46, 0.05, 0.1, frameM, (wx0 + wx1) / 2, (wy0 + wy1) / 2, 3.0));
  const glass = add(plane(2.4, 1.45, new THREE.MeshPhysicalMaterial({ color: '#dfeaf2', roughness: 0.05, transparent: true, opacity: 0.12, depthWrite: false }), (wx0 + wx1) / 2, (wy0 + wy1) / 2, 3.04)); glass.userData.fx = true;
  // gold lettering on the glass (reads from outside)
  const slatM = M('#e9e2cf', { rough: 0.6 }); const slats = [];
  const blindsLow = 1.32; // raised partly
  for (let y = wy1 - 0.08; y > blindsLow; y -= 0.055) { const s = box(2.42, 0.004, 0.05, slatM, (wx0 + wx1) / 2, y, 2.9); s.rotation.x = -0.42; add(s); slats.push(s); }
  add(box(2.46, 0.05, 0.07, slatM, (wx0 + wx1) / 2, blindsLow - 0.02, 2.9)); // bottom rail
  add(box(2.5, 0.06, 0.08, M('#d8d0bb'), (wx0 + wx1) / 2, wy1 + 0.02, 2.9));
  for (const x of [-0.75, 0.25]) add(box(0.004, wy1 - blindsLow, 0.004, M('#bba'), x, (wy1 + blindsLow) / 2, 2.93, { cast: false })); // cords
  // ---------- the front desk ----------
  const deskFront = planks(12, { base: '#b37a3e', n: 10, vertical: true, varnish: true, nails: false });
  const desk = new THREE.Group(); add(desk);
  const dx0 = -0.6, dx1 = 2.9, dz0 = -1.95, dz1 = -1.2;
  desk.add(tbox(dx1 - dx0, 1.0, 0.06, deskFront, 1 / 2.2, (dx0 + dx1) / 2, 0, dz1, { rough: 0.35 }));
  desk.add(tbox(0.06, 1.0, dz1 - dz0, deskFront, 1 / 2.2, dx0, 0, (dz0 + dz1) / 2, { rough: 0.35 }));
  desk.add(tbox(0.06, 1.0, dz1 - dz0, deskFront, 1 / 2.2, dx1, 0, (dz0 + dz1) / 2, { rough: 0.35 }));
  const topM = M(planks(13, { base: '#7a4a24', n: 4, varnish: true, nails: false }), { rough: 0.3 });
  desk.add(tbox(dx1 - dx0 + 0.12, 0.05, dz1 - dz0 + 0.14, planks(13, { base: '#7a4a24', n: 4, varnish: true, nails: false }), 1 / 2, (dx0 + dx1) / 2, 1.0, (dz0 + dz1) / 2 + 0.03, { rough: 0.3 }));
  desk.add(boxB(dx1 - dx0, 0.1, 0.05, M('#5a3518', { rough: 0.4 }), (dx0 + dx1) / 2, 0, dz1 + 0.02)); // kick plinth
  // raised panel mouldings on the desk front
  for (let i = 0; i < 4; i++) { const cx = dx0 + 0.45 + i * 0.87; desk.add(boxB(0.7, 0.03, 0.02, M('#8a5a2b', { rough: 0.35 }), cx, 0.25, dz1 + 0.04)); desk.add(boxB(0.7, 0.03, 0.02, M('#8a5a2b', { rough: 0.35 }), cx, 0.82, dz1 + 0.04)); desk.add(boxB(0.03, 0.6, 0.02, M('#8a5a2b', { rough: 0.35 }), cx - 0.335, 0.25, dz1 + 0.04)); desk.add(boxB(0.03, 0.6, 0.02, M('#8a5a2b', { rough: 0.35 }), cx + 0.335, 0.25, dz1 + 0.04)); }
  const TY = 1.05; // desk top height
  const platH = 0.24; // raised floor behind the counter so the sergeant stands tall
  add(tbox(dx1 - dx0 + 0.6, platH, 1.0, planks(14, { base: '#6b4325', n: 5, varnish: true }), 1 / 1.6, (dx0 + dx1) / 2 + 0.3, 0, -2.45, { rough: 0.45 }));
  // props on the desk
  const brass = M('#d6ae4a', { rough: 0.22, metal: 0.9 });
  const bellBase = cyl(0.055, 0.06, 0.02, M('#2b2b2e', { rough: 0.4 }), 2.72, TY, -1.34); add(bellBase); const deskBell = add(sph(0.05, brass, 2.72, TY + 0.025, -1.34)); deskBell.scale.y = 0.75; add(cyl(0.006, 0.006, 0.03, brass, 2.72, TY + 0.06, -1.34));
  const penCup = add(cyl(0.035, 0.03, 0.1, M('#3d5c8a', { rough: 0.5 }), 0.25, TY, -1.38));
  const pen = add(cyl(0.006, 0.006, 0.15, M('#1f4fa8', { rough: 0.4 }), 0.25, TY + 0.06, -1.38)); pen.rotation.z = 0.25;
  const chainPts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; chainPts.push(new THREE.Vector3(0.25 + 0.03 * Math.sin(t * 3), TY + 0.13 - t * 0.12 + Math.sin(t * Math.PI) * -0.02, -1.38 + t * 0.07)); }
  const chain = add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(chainPts), 24, 0.0025, 5), M('#b8b0a0', { metal: 0.9, rough: 0.3 }))); chain.castShadow = true;
  add(boxB(0.32, 0.03, 0.24, M('#c8a46a'), 2.4, TY, -1.6)); for (let i = 0; i < 6; i++) add(boxB(0.29, 0.004, 0.21, M(i % 2 ? '#f6f2e6' : '#eae4d2'), 2.4 + (r0() - 0.5) * 0.02, TY + 0.03 + i * 0.006, -1.6, { cast: false })); // in-tray + forms
  add(boxB(0.1, 0.07, 0.06, M('#2b2b2e'), 1.45, TY, -1.5)); add(boxB(0.12, 0.012, 0.09, M('#4a2a7a'), 1.3, TY, -1.48)); // rubber stamp + ink pad
  // ledger open
  const ledger = canvasTex('ledger', 512, 340, (c, w, h) => { c.fillStyle = '#f4efdd'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9ab'; for (let y = 30; y < h; y += 18) { c.beginPath(); c.moveTo(10, y); c.lineTo(w - 10, y); c.stroke(); } c.strokeStyle = '#c33'; c.beginPath(); c.moveTo(60, 0); c.lineTo(60, h); c.stroke(); c.fillStyle = '#334'; c.font = '14px DejaVu Sans'; const r = rng(3); for (let y = 44; y < h - 20; y += 18) for (let x = 70; x < w - 40; x += 30 + r() * 30) c.fillRect(x, y - 6, 12 + r() * 20, 2); c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(w / 2 - 3, 0, 6, h); });
  add(boxB(0.5, 0.02, 0.33, M(ledger, { rough: 0.8 }), 1.0, TY, -1.62));
  // desk lamp (green banker's lamp) with a real warm light
  const lampG = new THREE.Group(); lampG.position.set(-0.25, TY, -1.7); add(lampG);
  lampG.add(cyl(0.08, 0.09, 0.03, brass, 0, 0, 0)); lampG.add(cyl(0.012, 0.012, 0.32, brass, 0, 0.03, 0));
  const shade = mesh(new THREE.CylinderGeometry(0.06, 0.13, 0.1, 20, 1, true), M('#1f6b4a', { rough: 0.3, side: THREE.DoubleSide }), 0, 0.36, 0.05); shade.rotation.x = 0.25; lampG.add(shade);
  const bulb = sph(0.03, M('#fff1c8', { emissive: '#ffd27a', ei: 6 }), 0, 0.33, 0.05, { cast: false }); lampG.add(bulb);
  const deskLight = new THREE.SpotLight('#ffc56e', 6, 4, 1.0, 0.6, 2); deskLight.position.set(-0.25, TY + 0.33, -1.65); deskLight.target.position.set(0.3, TY, -1.4); deskLight.castShadow = true; deskLight.shadow.mapSize.set(1024, 1024); deskLight.shadow.bias = -0.002; add(deskLight, deskLight.target);
  // radio with a glowing dial
  add(boxB(0.32, 0.18, 0.15, M(planks(41, { base: '#6b3f1f', n: 3 }), { rough: 0.5 }), 2.65, TY, -1.78)); add(plane(0.12, 0.05, M('#ffcf7a', { emissive: '#ffb040', ei: 1.5 }), 2.6, TY + 0.11, -1.70, { ink: false }));
  add(cyl(0.012, 0.012, 0.02, M('#ddd'), 2.75, TY + 0.06, -1.70)).rotation.x = Math.PI / 2;
  // rotary phone
  add(boxB(0.2, 0.08, 0.2, M('#1c1c20', { rough: 0.3 }), 0.55, TY, -1.75)); const hs = add(boxB(0.24, 0.05, 0.06, M('#1c1c20', { rough: 0.3 }), 0.55, TY + 0.09, -1.75));
  // nameplate
  add(boxB(0.36, 0.08, 0.04, M(signTex('SGT. MARLOW', { w: 512, h: 112, bg: '#2a2a2e', fg: '#e8d9a0', border: '#c9a54a', seed: 9, font: 'bold 52px DejaVu Sans' })), 1.45, TY, -1.23));
  // her mug
  add(cyl(0.04, 0.04, 0.1, M('#d9573f', { rough: 0.4 }), 2.1, TY, -1.7));
  // ---------- behind the desk: chair, pigeonholes, clock, corkboard, signs ----------
  const chairM = M(planks(51, { base: '#7a4a24', n: 3 }), { rough: 0.5 });
  add(boxB(0.46, 0.05, 0.44, chairM, 2.3, 0.48 + platH, -2.5)); add(boxB(0.46, 0.5, 0.04, chairM, 2.3, 0.53 + platH, -2.73)); add(cyl(0.03, 0.03, 0.45, M('#333'), 2.3, 0.03 + platH, -2.5)); add(cyl(0.25, 0.25, 0.03, M('#333'), 2.3, platH, -2.5));
  const ph = new THREE.Group(); ph.position.set(1.0, 1.25, -2.98); add(ph);
  ph.add(boxB(1.6, 1.0, 0.3, M(planks(61, { base: '#8a5a2b', n: 4, varnish: true }), { rough: 0.45 }), 0, 0, 0.15));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { ph.add(boxB(0.36, 0.28, 0.02, M('#2a1a0e'), -0.6 + i * 0.4, 0.06 + j * 0.31, 0.31)); if (r0() < 0.7) { const n = 1 + Math.floor(r0() * 4); for (let k = 0; k < n; k++) ph.add(boxB(0.3, 0.012, 0.2, M(r0() < 0.3 ? '#e9d9a8' : '#f4efe2'), -0.6 + i * 0.4 + (r0() - 0.5) * 0.03, 0.07 + j * 0.31 + k * 0.014, 0.42)); if (r0() < 0.3) { const p = ph.add(boxB(0.22, 0.2, 0.02, M('#e9d9a8'), -0.6 + i * 0.4, 0.07 + j * 0.31, 0.4)); } } }
  // wall clock with ticking hands
  const clockG = new THREE.Group(); clockG.position.set(2.45, 2.35, -2.95); add(clockG);
  const face = canvasTex('clockface', 512, 512, (c, w) => { c.fillStyle = '#f7f1df'; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, 7); c.fill(); c.fillStyle = '#222'; c.font = 'bold 60px DejaVu Serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; c.fillText(String(i), w / 2 + Math.cos(a) * w * 0.38, w / 2 + Math.sin(a) * w * 0.38); } for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; c.fillRect(w / 2 + Math.cos(a) * w * 0.46 - 2, w / 2 + Math.sin(a) * w * 0.46 - 2, 4, 4); } });
  clockG.add(cyl(0.22, 0.22, 0.06, M('#3a2a1a', { rough: 0.4 }), 0, -0.03, 0, { rot: [Math.PI / 2, 0, 0] })); const cf = plane(0.4, 0.4, M(face, { rough: 0.6 }), 0, 0, 0.035); clockG.add(cf);
  const hand = (len, w, c) => { const g = new THREE.Group(); g.add(box(w, len, 0.006, M(c), 0, len / 2 - 0.02, 0)); g.position.z = 0.045; clockG.add(g); return g; };
  const hHour = hand(0.11, 0.016, '#1b1b1b'), hMin = hand(0.16, 0.011, '#1b1b1b'), hSec = hand(0.17, 0.004, '#b22');
  // corkboard with pinned notices
  const cork = canvasTex('cork', 512, 420, (c, w, h) => { const r = rng(5); c.fillStyle = '#b98b55'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '90,60,30' : '220,180,120'},0.35)`; c.fillRect(r() * w, r() * h, 2, 2); } const notes = [['WANTED', '#f3ead2', 'BIKE THIEF'], ['LOST CAT', '#f8e27a', 'GINGER, ANSWERS TO BISCUIT'], ['ROTA', '#d8ecf6', 'TUE: MARLOW'], ['NOTICE', '#f6d0c8', 'NO LOITERING']]; notes.forEach(([t, bg, s], i) => { const x = 20 + (i % 2) * 250 + r() * 20, y = 20 + Math.floor(i / 2) * 200 + r() * 15; c.save(); c.translate(x + 105, y + 85); c.rotate((r() - 0.5) * 0.12); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(-100, -80, 214, 174); c.fillStyle = bg; c.fillRect(-105, -85, 210, 170); c.fillStyle = '#2a2a3a'; c.font = 'bold 34px DejaVu Sans'; c.textAlign = 'center'; c.fillText(t, 0, -40); c.font = '15px DejaVu Sans'; c.fillText(s, 0, 0); for (let k = 0; k < 4; k++) c.fillRect(-80 + r() * 20, 20 + k * 14, 120 + r() * 30, 3); c.fillStyle = '#c33'; c.beginPath(); c.arc(0, -75, 7, 0, 7); c.fill(); c.restore(); }); c.strokeStyle = '#6b4a2a'; c.lineWidth = 18; c.strokeRect(0, 0, w, h); });
  add(boxB(0.78, 0.64, 0.03, M(cork, { rough: 0.9 }), -0.25, 1.4, -2.97));
  add(plane(1.3, 0.3, M(signTex('ENQUIRIES', { w: 1024, h: 230, bg: '#1f3b6e', fg: '#f3ead2', seed: 12, font: 'bold 150px DejaVu Sans' }), { rough: 0.5 }), 1.0, 2.55, -2.84));
  add(boxB(1.36, 0.36, 0.04, M('#c9a54a', { metal: 0.6, rough: 0.35 }), 1.0, 2.37, -2.88));
  add(plane(0.6, 0.4, M(signTex('PLEASE WAIT', { w: 600, h: 400, bg: '#f3ead2', fg: '#8a2a2a', seed: 14, font: 'bold 74px DejaVu Sans', sub: 'TO BE SEEN', border: '#8a2a2a' }), { rough: 0.6 }), 3.56, 1.6, -1.0, { rot: [0, -Math.PI / 2, 0] }));
  // ---------- archway to the cells, barred gate ----------
  const archM = M(painted(77, '#d9cdb0'), { rough: 0.8 });
  add(boxB(0.14, 2.5, 0.34, archM, -3.37, 0, -3.1)); add(boxB(0.14, 2.5, 0.34, archM, -1.23, 0, -3.1)); add(boxB(2.28, 0.18, 0.34, archM, -2.3, 2.4, -3.1));
  add(plane(1.4, 0.28, M(signTex('CELLS', { w: 700, h: 140, bg: '#2a2a2e', fg: '#f2c94c', seed: 16, font: 'bold 96px DejaVu Sans', border: '#f2c94c' }), { rough: 0.5 }), -2.3, 2.75, -2.95));
  const iron = M('#2b2d33', { rough: 0.45, metal: 0.7 });
  const gate = new THREE.Group(); gate.position.set(-3.3, 0, -3.05); add(gate);
  for (let x = 0.06; x < 2.0; x += 0.13) gate.add(cyl(0.012, 0.012, 2.35, iron, x, 0.02, 0));
  for (const y of [0.15, 1.0, 1.9, 2.32]) gate.add(boxB(2.0, 0.04, 0.03, iron, 1.0, y, 0));
  gate.add(boxB(0.12, 0.2, 0.08, M('#4a4a52', { metal: 0.6, rough: 0.4 }), 1.85, 1.0, 0.05)); // lock box
  // ---------- left wall: bench, water cooler, coat stand, plant ----------
  const benchM = M(planks(71, { base: '#8a5a2b', n: 2 }), { rough: 0.55 });
  for (let i = 0; i < 3; i++) add(boxB(0.12, 0.035, 1.8, benchM, -3.3 + i * 0.13, 0.45, 0.9));
  for (let i = 0; i < 2; i++) add(boxB(0.04, 0.4, 1.8, benchM, -3.5, 0.55 + i * 0.22, 0.9));
  for (const z of [0.1, 1.7]) { add(boxB(0.04, 0.45, 0.04, iron, -3.4, 0, z)); add(boxB(0.04, 0.45, 0.04, iron, -3.12, 0, z)); add(boxB(0.32, 0.03, 0.04, iron, -3.26, 0.2, z)); }
  add(boxB(0.32, 0.2, 0.22, M('#9a6a3a'), -3.2, 0.48, 1.5)); // a parcel left on the bench
  // water cooler with a blue bottle and bubbles
  const wc = new THREE.Group(); wc.position.set(-3.3, 0, -0.75); add(wc);
  wc.add(boxB(0.34, 0.95, 0.34, M('#e8e8e2', { rough: 0.5 }), 0, 0, 0)); wc.add(boxB(0.36, 0.06, 0.36, M('#d0d0ca'), 0, 0.95, 0));
  wc.add(boxB(0.06, 0.06, 0.05, M('#3a72c8'), -0.06, 0.6, 0.18)); wc.add(boxB(0.06, 0.06, 0.05, M('#c83a3a'), 0.06, 0.6, 0.18));
  const bottle = cyl(0.13, 0.13, 0.42, new THREE.MeshPhysicalMaterial({ color: '#7fb6e8', roughness: 0.1, transmission: 0.5, transparent: true, opacity: 0.75, thickness: 0.2 }), 0, 1.01, 0); wc.add(bottle);
  const bubbles = []; for (let i = 0; i < 5; i++) { const b = sph(0.012 + r0() * 0.01, M('#e6f4ff', { rough: 0.1, transparent: true, opacity: 0.7 }), 0, 1.05, 0, { cast: false }); b.userData.fx = true; wc.add(b); bubbles.push({ b, ph: r0() * 4, x: (r0() - 0.5) * 0.14 }); }
  for (let i = 0; i < 4; i++) wc.add(cyl(0.035, 0.03, 0.08, M('#f4f4f0'), 0.1 + i * 0.01, 1.43 + i * 0.012, 0.1)); // paper cups
  // coat stand with her cap, a coat and a dripping umbrella (left of the door)
  const cs = new THREE.Group(); cs.position.set(-3.25, 0, 2.45); add(cs);
  cs.add(cyl(0.025, 0.03, 1.8, M('#5a3518', { rough: 0.4 }), 0, 0.05, 0)); cs.add(cyl(0.2, 0.22, 0.05, M('#5a3518'), 0, 0, 0));
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; const hk = cyl(0.01, 0.01, 0.18, M('#5a3518'), Math.cos(a) * 0.07, 1.68, Math.sin(a) * 0.07); hk.rotation.z = Math.cos(a) * 0.9; hk.rotation.x = -Math.sin(a) * 0.9; cs.add(hk); }
  const cap = new THREE.Group(); cap.position.set(0.12, 1.86, 0); cs.add(cap); cap.add(cyl(0.13, 0.12, 0.08, M('#1d2a48', { rough: 0.6 }), 0, 0, 0)); cap.add(cyl(0.16, 0.16, 0.012, M('#141414', { rough: 0.2 }), 0.05, -0.005, 0)); cap.add(box(0.05, 0.04, 0.01, M('#d6dbe2', { metal: 0.8, rough: 0.3 }), 0.13, 0.04, 0)); cap.rotation.z = -0.3;
  const coat = mesh(new THREE.CylinderGeometry(0.1, 0.26, 1.05, 10, 1, true), M('#3a2f2a', { rough: 0.8, side: THREE.DoubleSide }), -0.05, 1.12, 0.06); coat.rotation.z = 0.05; cs.add(coat);
  const umb = new THREE.Group(); umb.position.set(0.18, 0.02, 0.12); umb.rotation.z = -0.22; cs.add(umb);
  umb.add(cyl(0.01, 0.01, 0.9, M('#222'), 0, 0, 0)); umb.add(mesh(new THREE.ConeGeometry(0.07, 0.6, 8, 1, true), M('#b8323a', { rough: 0.35, side: THREE.DoubleSide }), 0, 0.55, 0, { rot: [Math.PI, 0, 0] }));
  const puddleT = canvasTex('puddle', 256, 256, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 10, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(200,210,230,0.8)'); g.addColorStop(1, 'rgba(200,210,230,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const puddle = add(plane(0.4, 0.3, new THREE.MeshStandardMaterial({ map: puddleT, transparent: true, roughness: 0.02, metalness: 0.2, depthWrite: false }), -3.1, 0.004, 2.5, { rot: [-Math.PI / 2, 0, 0] })); puddle.userData.fx = true;
  const drip = add(sph(0.008, M('#cfe6ff', { rough: 0.05 }), -3.07, 0.3, 2.55, { cast: false })); drip.userData.fx = true;
  // rubber plant in the front-right corner by the window
  const plant = new THREE.Group(); plant.position.set(3.15, 0, 2.55); add(plant);
  plant.add(cyl(0.2, 0.16, 0.4, M(painted(81, '#b8583a', { spots: 6 }), { rough: 0.8 }), 0, 0, 0)); plant.add(cyl(0.19, 0.19, 0.02, M('#3a2618', { rough: 1 }), 0, 0.38, 0, { ink: false }));
  const leafM = M('#2f6b3a', { rough: 0.35 }); const leaves = [];
  for (let i = 0; i < 16; i++) { const h = 0.5 + i * 0.07; const a = i * 2.4; const lf = new THREE.Group(); lf.position.set(Math.cos(a) * 0.05, h, Math.sin(a) * 0.05); lf.rotation.y = -a; const l = mesh(new THREE.SphereGeometry(0.11, 12, 8), i % 3 ? leafM : M('#3d7a40', { rough: 0.35 }), 0.12, 0, 0); l.scale.set(1.1, 0.12, 0.5); l.rotation.z = 0.5 - i * 0.02; lf.add(l); plant.add(lf); leaves.push(lf); }
  plant.add(cyl(0.012, 0.016, 1.6, M('#4a5a2a'), 0, 0.38, 0));
  // ---------- right wall: filing cabinet, noticeboard, staff door, photo ----------
  const fc = new THREE.Group(); fc.position.set(3.3, 0, -2.3); add(fc);
  fc.add(boxB(0.48, 1.32, 0.62, M(painted(91, '#7f8a7a', { grimeAmt: 0.3 }), { rough: 0.5, metal: 0.3 }), 0, 0, 0));
  const drawers = []; for (let i = 0; i < 4; i++) { const d = boxB(0.02, 0.28, 0.56, M('#8a9686', { rough: 0.45, metal: 0.3 }), -0.25, 0.05 + i * 0.32, 0); fc.add(d); fc.add(boxB(0.03, 0.03, 0.12, M('#ccc', { metal: 0.9, rough: 0.2 }), -0.27, 0.2 + i * 0.32, 0)); fc.add(boxB(0.005, 0.05, 0.08, M('#f4efe2'), -0.265, 0.26 + i * 0.32, 0)); drawers.push(d); }
  add(boxB(0.3, 0.2, 0.25, M('#c8a46a'), 3.3, 1.32, -2.3)); // box of files on top
  const notice = canvasTex('notice', 512, 600, (c, w, h) => { c.fillStyle = '#1f3b6e'; c.fillRect(0, 0, w, h); c.fillStyle = '#f3ead2'; c.font = 'bold 44px DejaVu Sans'; c.textAlign = 'center'; c.fillText('NEIGHBOURHOOD', w / 2, 70); c.fillText('WATCH', w / 2, 120); c.fillStyle = '#f2c94c'; c.beginPath(); c.arc(w / 2, 300, 120, 0, 7); c.fill(); c.fillStyle = '#1f3b6e'; c.beginPath(); c.ellipse(w / 2, 300, 90, 50, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, 300, 38, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(w / 2, 300, 18, 0, 7); c.fill(); c.fillStyle = '#f3ead2'; c.font = '26px DejaVu Sans'; c.fillText('WE KEEP AN EYE OUT', w / 2, 500); });
  add(plane(0.5, 0.6, M(notice, { rough: 0.7 }), 3.56, 1.75, 0.2, { rot: [0, -Math.PI / 2, 0] }));
  const staff = boxB(0.05, 2.08, 1.0, M(planks(93, { base: '#2f5e46', n: 6, vertical: true, nails: false }), { rough: 0.5 }), 3.6, 0, 1.3); add(staff);
  add(plane(0.36, 0.1, M(signTex('STAFF ONLY', { w: 512, h: 140, bg: '#f3ead2', fg: '#2a2a3a', seed: 18, font: 'bold 70px DejaVu Sans', border: null })), 3.57, 1.65, 1.3, { rot: [0, -Math.PI / 2, 0] }));
  add(sph(0.035, brass, 3.56, 1.0, 0.9));
  const photo = canvasTex('photo', 300, 240, (c, w, h) => { c.fillStyle = '#d8c8a0'; c.fillRect(0, 0, w, h); c.fillStyle = '#6b5a40'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(40 + i * 55, 110, 22, 0, 7); c.fill(); c.fillRect(22 + i * 55, 130, 36, 80); } c.strokeStyle = '#3a2a1a'; c.lineWidth = 16; c.strokeRect(0, 0, w, h); });
  add(plane(0.42, 0.33, M(photo, { rough: 0.6 }), 3.57, 1.95, -1.4, { rot: [0, -Math.PI / 2, 0] }));
  // ---------- ceiling fan and pendant lamps ----------
  const fan = new THREE.Group(); fan.position.set(0.7, 3.0, 0.1); add(fan);
  fan.add(cyl(0.012, 0.012, 0.45, brass, 0, -0.45, 0)); fan.add(cyl(0.09, 0.1, 0.12, M('#3a2a1a', { rough: 0.4 }), 0, -0.56, 0));
  const blades = new THREE.Group(); blades.position.y = -0.52; fan.add(blades);
  for (let i = 0; i < 4; i++) { const b = box(0.62, 0.012, 0.13, M(planks(97, { base: '#6b4325', n: 2, nails: false }), { rough: 0.45 }), 0.4, 0, 0); const bg = new THREE.Group(); bg.rotation.y = i * Math.PI / 2; b.rotation.x = 0.12; bg.add(b); blades.add(bg); }
  const practicals = [];
  for (const [x, z] of [[-1.7, 0.9], [2.0, 0.9]]) {
    add(cyl(0.006, 0.006, 0.55, M('#333'), x, 2.45, z)); add(mesh(new THREE.SphereGeometry(0.16, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M('#e8dfc6', { rough: 0.5, side: THREE.DoubleSide }), x, 2.48, z));
    const b = add(sph(0.05, M('#fff6dc', { emissive: '#ffd890', ei: 4 }), x, 2.43, z, { cast: false }));
    const pl = new THREE.PointLight('#ffd28a', 1.2, 6, 2); pl.position.set(x, 2.35, z); add(pl);
    practicals.push({ pos: new THREE.Vector3(x, 2.35, z), color: '#ffd28a', range: 2.5, amt: 0.3 });
  }
  practicals.push({ pos: new THREE.Vector3(-0.25, TY + 0.33, -1.65), color: '#ffc56e', range: 1.6, amt: 0.5 });
  // ---------- the cell block ----------
  const cellG = new THREE.Group(); add(cellG);
  const cwM = M(painted(101, '#b9c7b0', { grimeAmt: 0.45, spots: 10 }), { rough: 0.85 });
  const conc = canvasTex('concrete', 1024, 1024, (c, w) => { const r = rng(2); c.fillStyle = '#8a8a84'; c.fillRect(0, 0, w, w); strokes(c, 0, 0, w, w, '#ffffff', 600, r, 0.04, 40); strokes(c, 0, 0, w, w, '#000000', 600, r, 0.05, 40); for (let i = 0; i < 20; i++) { c.strokeStyle = 'rgba(40,40,40,0.3)'; c.beginPath(); c.moveTo(r() * w, r() * w); c.lineTo(r() * w, r() * w); c.stroke(); } c.fillStyle = '#c8a020'; c.fillRect(w * 0.47, 0, w * 0.06, w); }); conc.repeat.set(2, 6);
  cellG.add(mesh(new THREE.PlaneGeometry(2.0, 7.2), M(conc, { rough: 0.6 }), -2.3, 0.001, -6.6, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  cellG.add(mesh(new THREE.PlaneGeometry(9.6, 7.4), M('#cfd6c6', { rough: 0.9 }), -2.3, 2.8, -6.6, { rot: [Math.PI / 2, 0, 0], cast: false }));
  cellG.add(tbox(9.6, 2.8, 0.25, painted(103, '#b9c7b0', { grimeAmt: 0.5 }), 1 / 3, -2.3, 0, -10.2)); // end wall
  cellG.add(tbox(0.25, 2.8, 7.4, painted(104, '#b9c7b0', { grimeAmt: 0.5 }), 1 / 3, -5.75, 0, -6.6)); cellG.add(tbox(0.25, 2.8, 7.4, painted(105, '#b9c7b0', { grimeAmt: 0.5 }), 1 / 3, 1.15, 0, -6.6));
  // high barred window at the corridor end with a sunbeam
  cellG.add(boxB(0.6, 0.45, 0.1, M('#f6e6b8', { emissive: '#ffe2a0', ei: 2.5 }), -2.3, 2.1, -10.05, { cast: false }));
  for (let x = -2.5; x <= -2.1; x += 0.1) cellG.add(cyl(0.01, 0.01, 0.45, iron, x, 2.1, -10.0));
  const cells = []; // [side, z0]
  function cells_fill_lights() { return cells.map(c => { const p = new THREE.PointLight('#e8f0ff', 0, 3.2, 2); p.position.set((c.xBars + c.xBack) / 2, 2.4, c.zc); cellG.add(p); return p; }); }
  for (const side of [-1, 1]) for (const zc of [-4.5, -7.6]) {
    const xBars = side < 0 ? -3.3 : -1.3, xBack = side < 0 ? -5.6 : 1.0; const g = new THREE.Group(); cellG.add(g);
    // floor, side walls
    g.add(mesh(new THREE.PlaneGeometry(2.3, 2.8), M(conc, { rough: 0.7 }), (xBars + xBack) / 2, 0.001, zc, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    for (const dz of [-1.45, 1.45]) g.add(boxB(Math.abs(xBack - xBars) + 0.1, 2.8, 0.14, cwM, (xBars + xBack) / 2, 0, zc + dz));
    // bars front
    for (let z = zc - 1.38; z <= zc + 1.38; z += 0.12) g.add(cyl(0.016, 0.016, 2.6, iron, xBars, 0.02, z));
    for (const y of [0.1, 1.25, 2.35, 2.62]) g.add(boxB(0.05, 0.05, 2.9, iron, xBars, y, zc));
    // bunk + mattress + blanket, a tin cup, tally marks
    const bx = xBack - side * -0.45; g.add(boxB(0.75, 0.05, 1.9, iron, (xBack * 0.75 + xBars * 0.25), 0.45, zc)); g.add(boxB(0.7, 0.12, 1.85, M('#c8c2b0', { rough: 1 }), (xBack * 0.75 + xBars * 0.25), 0.5, zc)); g.add(boxB(0.72, 0.03, 1.0, M('#6b7a8a', { rough: 1 }), (xBack * 0.75 + xBars * 0.25), 0.62, zc + 0.3));
    for (const dz of [-0.9, 0.9]) g.add(boxB(0.04, 0.45, 0.04, iron, (xBack * 0.75 + xBars * 0.25), 0, zc + dz));
    cells.push({ side, zc, xBars, xBack });
  }
  // fluorescent tubes (off until the reveal)
  const tubes = []; const tubeLights = [];
  for (const z of [-4.2, -6.6, -8.9]) { const t = boxB(0.12, 0.05, 1.2, M('#e8ecef', { emissive: '#dff2ff', ei: 0 }), -2.3, 2.72, z, { cast: false }); cellG.add(t); cellG.add(boxB(0.2, 0.03, 1.3, M('#cfcfcf'), -2.3, 2.77, z)); tubes.push(t);
    const rl = new THREE.RectAreaLight('#e6f2ff', 0, 0.3, 1.3); rl.position.set(-2.3, 2.69, z); rl.lookAt(-2.3, 0, z); cellG.add(rl); tubeLights.push(rl); }
  const cellFills = cells_fill_lights();
  const cellDim = new THREE.PointLight('#8aa0c8', 0.5, 9, 2); cellDim.position.set(-2.3, 2.2, -9.3); cellG.add(cellDim);
  // ---------- exterior seen through the window and door ----------
  const ext = new THREE.Group(); add(ext);
  const pave = canvasTex('pave', 1024, 1024, (c, w) => { const r = rng(55); c.fillStyle = '#6d6a66'; c.fillRect(0, 0, w, w); const n = 4, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { c.fillStyle = `rgb(${150 + r() * 30},${144 + r() * 30},${136 + r() * 25})`; c.fillRect(x * s + 3, y * s + 3, s - 6, s - 6); strokes(c, x * s, y * s, s, s, '#ffffff', 10, r, 0.06, 40); } });
  pave.repeat.set(24 / 3, 2.2 / 3);
  ext.add(mesh(new THREE.PlaneGeometry(24, 2.2), M(pave, { rough: 0.5 }), 0, 0.02, 4.4, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  ext.add(boxB(24, 0.14, 0.25, M('#8f8b86', { rough: 0.7 }), 0, -0.12, 5.55));
  const road = setts(61, { n: 10 }); road.repeat.set(24 / 2.2, 6 / 2.2); const roadR = settsRough(61); roadR.repeat.copy(road.repeat);
  const roadM = M(road, { rough: 0.35, rmap: roadR }); const roadMesh = ext.add(mesh(new THREE.PlaneGeometry(24, 6), roadM, 0, -0.1, 8.6, { rot: [-Math.PI / 2, 0, 0], cast: false })); roadMesh.userData.ink = false;
  ext.add(mesh(new THREE.PlaneGeometry(24, 5.4), M(pave, { rough: 0.5 }), 0, 0.0, 14.3, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  // the street edge over the drop: low stone wall + iron railing
  ext.add(tbox(24, 0.55, 0.35, brick(501, { base: '#9a9488', mortar: '#5a5650', rows: 6, cols: 8 }), 1 / 1.2, 0, 0, 16.9, { rough: 0.85 }));
  for (let x = -12; x <= 12; x += 0.18) ext.add(cyl(0.012, 0.012, 0.9, M('#24262c', { metal: 0.6, rough: 0.4 }), x, 0.55, 16.9));
  ext.add(boxB(24, 0.04, 0.05, M('#24262c', { metal: 0.6, rough: 0.4 }), 0, 1.42, 16.9));
  // harbour far below: water, quay and masts in the haze (no ink on water)
  const sea = mesh(new THREE.PlaneGeometry(300, 120), new THREE.MeshStandardMaterial({ color: '#3d7fb0', roughness: 0.12, metalness: 0.1 }), 0, -12, 110, { rot: [-Math.PI / 2, 0, 0], cast: false }); sea.userData.ink = false; ext.add(sea);
  for (let i = 0; i < 14; i++) { const mx = -40 + i * 6 + r0() * 3; ext.add(cyl(0.08, 0.1, 9 + r0() * 5, M('#e8e0cc'), mx, -12, 70 + r0() * 8, { cast: false })); ext.add(boxB(3.5, 1.0, 1.4, M(['#f2f0e8', '#c8323a', '#2f5e8a'][i % 3]), mx, -12.4, 70 + r0() * 8, { cast: false })); }
  S.fog = new THREE.Fog('#cfdcec', 30, 160);
  // opposite row of houses (complete boxes with roofs)
  const houseCols = ['#d9c9a0', '#b9775a', '#cfd8c4', '#e3b26a', '#a8b8cc', '#d8a8a0'];
  for (let i = 0; i < 7; i++) {
    const hx = -10.5 + i * 3.5, hw = 3.45, hh = 6.6 + (i % 3) * 0.5, hc = houseCols[i % houseCols.length];
    const hb = new THREE.Group(); hb.position.set(hx + (i % 2) * 0.6, -4.6 - (i % 3) * 0.5, 21.0 + (i % 2) * 1.5); // downhill side: roofs below street level ext.add(hb);
    hb.add(tbox(hw, hh, 4.0, brick(200 + i, { base: hc, mortar: '#7a6a5a', rows: 30, cols: 6, grimeAmt: 0.3 }), 1 / 2.4, 0, 0, 0, { rough: 0.85 }));
    const roof = mesh(new THREE.CylinderGeometry(0.01, 2.6, 1.6, 4, 1), M(roofTiles(300 + i), { rough: 0.8 }), 0, hh + 0.8, 0, { rot: [0, Math.PI / 4, 0] }); roof.scale.set(hw / 3.6, 1, 4.0 / 3.6); hb.add(roof);
    hb.add(boxB(0.4, 1.0, 0.4, M(brick(400 + i, { base: '#8a4a36' })), 0.8, hh + 0.4, 0.5)); hb.add(cyl(0.08, 0.08, 0.3, M('#b8583a'), 0.8, hh + 1.4, 0.5));
    for (let fl = 0; fl < 3; fl++) for (let k = 0; k < 2; k++) { const wy = 1.0 + fl * 2.3, wxx = -0.8 + k * 1.6; if (fl === 0 && k === 0) { hb.add(boxB(0.95, 2.1, 0.1, M(['#2f5e46', '#7a2a2a', '#1f3b6e'][i % 3], { rough: 0.5 }), wxx, 0, -2.02)); continue; }
      hb.add(boxB(0.9, 1.3, 0.12, M('#2e3a4a', { rough: 0.15, metal: 0.3, envI: 1 }), wxx, wy, -2.0)); hb.add(boxB(1.04, 0.1, 0.18, M('#f0ead8'), wxx, wy - 0.08, -2.03)); hb.add(boxB(1.0, 0.08, 0.14, M('#f0ead8'), wxx, wy + 1.3, -2.03));
      if ((i + fl + k) % 3 === 0) hb.add(boxB(0.85, 0.25, 0.25, M('#c8323a'), wxx, wy - 0.05, -2.1)); // window box
    }
    if (i === 3) { hb.add(boxB(3.0, 0.5, 0.12, M(signTex('NEWSAGENT', { w: 1024, h: 170, bg: '#1f5e4a', fg: '#f3ead2', seed: 31, font: 'bold 96px DejaVu Serif' })), 0, 2.5, -2.05)); }
  }
  // ---------- lights ----------
  const sunDir = new THREE.Vector3(-0.36, 0.47, 0.81).normalize(); // toward the sun: front-left, morning
  const sun = new THREE.DirectionalLight('#ffe9c4', 3.4); sun.position.copy(sunDir).multiplyScalar(30); sun.target.position.set(0, 0, 0); add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 80 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
  const hemi = new THREE.HemisphereLight('#9fb4e8', '#6b5a70', 0.45); add(hemi);
  // sky light through the window (cool) and warm bounce off the sunlit floor patch
  const skyIn = new THREE.RectAreaLight('#cfe0ff', 2.2, 2.4, 1.4); skyIn.position.set(-0.25, 1.65, 2.85); skyIn.lookAt(-0.25, 1.0, 0); add(skyIn);
  const doorIn = new THREE.RectAreaLight('#cfe0ff', 1.6, 1.0, 2.0); doorIn.position.set(-2.45, 1.05, 2.85); doorIn.lookAt(-2.45, 0.8, 0); add(doorIn);
  const bounce = new THREE.RectAreaLight('#ffcf95', 2.2, 2.6, 2.4); bounce.position.set(0.6, 0.05, 0.4); bounce.lookAt(0.6, 3, 0.4); add(bounce);
  // ---------- light shafts through the window (soft volumetric beam with blind stripes) ----------
  const beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { t: { value: 0 }, dir: { value: sunDir.clone().negate() }, k: { value: 0.11 }, slat: { value: 0.055 }, low: { value: blindsLow }, open: { value: 0.6 } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float t,k,slat,low,open; uniform vec3 dir; varying vec3 vW;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
      void main(){ float s = (vW.z - 3.0)/dir.z; vec3 pw = vW - dir*s; // point on the window plane this ray came through
        float stripe = pw.y > low ? smoothstep(0.25,0.45, abs(fract(pw.y/slat)-0.5)*2.0*open + (1.-open)*0.2) : 1.0;
        float fadeIn = smoothstep(0.0, 0.6, -s) * smoothstep(0.0,0.5, vW.y);
        float n = 0.75 + 0.25*sin(vW.x*3.1 + t*0.3)*sin(vW.y*2.3 - t*0.2);
        gl_FragColor = vec4(vec3(1.0,0.86,0.62)*k*stripe*fadeIn*n, 1.0); }` });
  const beamGeo = (x0, x1, y0, y1) => { const d = sunDir.clone().negate(); const pts = []; for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) { const a = new THREE.Vector3(x, y, 3.0); const L = y / -d.y; pts.push(a, a.clone().add(d.clone().multiplyScalar(L))); }
    const g = new THREE.BufferGeometry(); const v = []; const P = i => pts[i].toArray(); const quad = (a, b, c, e) => v.push(...P(a), ...P(b), ...P(c), ...P(a), ...P(c), ...P(e));
    quad(0, 2, 3, 1); quad(2, 4, 5, 3); quad(4, 6, 7, 5); quad(6, 0, 1, 7); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return g; };
  const beam = new THREE.Mesh(beamGeo(wx0 + 0.05, wx1 - 0.05, wy0 + 0.02, wy1 - 0.05), beamMat); beam.userData.fx = true; beam.renderOrder = 5; add(beam);
  const beam2 = new THREE.Mesh(beamGeo(-2.9, -1.95, 0.02, 2.08), beamMat.clone()); beam2.material.uniforms.low.value = 99; beam2.material.uniforms.k.value = 0.07; beam2.userData.fx = true; add(beam2);
  // dust motes floating in the beams
  const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.004, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff3d0', transparent: true, opacity: 0.85 }), 260); motes.userData.fx = true; add(motes);
  const moteSeed = []; for (let i = 0; i < 260; i++) moteSeed.push([r0(), r0(), r0(), r0()]);
  const dm = new THREE.Matrix4(), dv = new THREE.Vector3();
  // ---------- story props ----------
  const props = {};
  const noteTex = canvasTex('banknote', 256, 120, (c, w, h) => { c.fillStyle = '#9fcf8f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3d6b3a'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#3d6b3a'; c.beginPath(); c.arc(w / 2, h / 2, 30, 0, 7); c.fill(); c.fillStyle = '#9fcf8f'; c.font = 'bold 40px DejaVu Serif'; c.textAlign = 'center'; c.fillText('20', w / 2, h / 2 + 14); c.fillStyle = '#3d6b3a'; c.font = 'bold 26px DejaVu Serif'; c.fillText('20', 34, 36); c.fillText('20', w - 34, h - 18); });
  props.notes = new THREE.Group(); for (let i = 0; i < 6; i++) { const n = plane(0.15, 0.07, M(noteTex, { rough: 0.8, side: THREE.DoubleSide }), 0, 0.003 + i * 0.0015, 0, { rot: [-Math.PI / 2, 0, -0.45 + i * 0.17] }); n.castShadow = true; props.notes.add(n); }
  props.notes.position.set(0.5, TY + 0.001, -1.35); props.notes.visible = false; add(props.notes);
  // the suitcase: battered tan leather, straps, brass corners, faded stickers, luggage tag
  const leather = leatherTex();
  props.suitcase = new THREE.Group(); add(props.suitcase); props.suitcase.visible = false;
  props.suitcase.add(tbox(0.62, 0.42, 0.2, leather, 1.6, 0, 0, 0, { rough: 0.6 }));
  for (const x of [-0.18, 0.18]) props.suitcase.add(boxB(0.04, 0.425, 0.205, M('#6b4321', { rough: 0.5 }), x, -0.002, 0));
  for (const [x, y] of [[-0.3, 0], [0.3, 0], [-0.3, 0.4], [0.3, 0.4]]) props.suitcase.add(boxB(0.035, 0.035, 0.21, brass, x, y - 0.01, 0));
  props.suitcase.add(mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16, Math.PI), M('#5a3518', { rough: 0.4 }), 0, 0.42, 0));
  props.suitcase.add(boxB(0.05, 0.07, 0.004, M('#f4e8c8'), 0.08, 0.36, 0.11, { rot: [0, 0, 0.3] }));
  // the plain wooden chair she brings (seat 0.46)
  props.chair = new THREE.Group(); add(props.chair); props.chair.visible = false; props.chair.position.set(0.3, 0, 0.45); props.chair.rotation.y = Math.atan2(-2.6, -3.45);
  const cw = M(planks(111, { base: '#a26a36', n: 2, nails: false }), { rough: 0.5 });
  props.chair.add(boxB(0.46, 0.04, 0.44, cw, 0, 0.44, 0)); for (const [x, z] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) props.chair.add(boxB(0.04, 0.44, 0.04, cw, x, 0, z));
  for (const x of [-0.2, 0.2]) props.chair.add(boxB(0.04, 0.5, 0.04, cw, x, 0.48, -0.2)); for (const y of [0.62, 0.78, 0.94]) props.chair.add(boxB(0.42, 0.06, 0.025, cw, 0, y, -0.2));
  // ---------- the cell crowd: cut-out extras pressed against the bars (hidden until the reveal) ----------
  const crowd = makeCrowd(); const crowdCards = []; const cr = arng(808);
  cells.forEach((cell, ci) => { [-1.0, -0.35, 0.3, 0.95].forEach((dz, k) => { const spec = crowd[(ci * 4 + k) % crowd.length]; if (!spec) return; const c = new Card(spec.spec, { w: 1.9, h: 2.4 }); const inward = cell.side < 0 ? -1 : 1;
    c.group.position.set(cell.xBars + inward * (0.14 + cr() * 0.08), 0, cell.zc + dz + (cr() - 0.5) * 0.15); c.group.visible = false; add(c.group); crowdCards.push({ c, spec, cell, delay: Math.floor(cr() * 12), seed: Math.floor(cr() * 999) }); }); });
  // ---------- state + per-frame life ----------
  const state = { door: 0, cellLights: 0, fanSpeed: 0.9, clockT: 8 * 3600 + 40 * 60 };
  life.push(t => {
    blades.rotation.y = t * state.fanSpeed;                                    // fan turning (steady -> linear)
    const ct = state.clockT + t; const sec = Math.floor(ct % 60);              // ticking second hand (steps)
    hSec.rotation.z = -sec / 60 * Math.PI * 2; hMin.rotation.z = -((ct / 60) % 60) / 60 * Math.PI * 2; hHour.rotation.z = -((ct / 3600) % 12) / 12 * Math.PI * 2;
    doorPivot.rotation.y = -state.door * 1.35;
    bellPivot.rotation.z = Math.sin(t * 9) * 0.35 * Math.max(0, state.bellSwing || 0);
    bubbles.forEach(({ b, ph, x }) => { const u = ((t * 0.35 + ph) % 4); b.visible = u < 1; b.position.set(x, 1.05 + u * 0.38, 0.02); });
    const dp = (t * 0.7) % 1; drip.position.y = 0.32 - dp * dp * 0.32; drip.visible = dp < 0.95;
    leaves.forEach((lf, i) => (lf.rotation.z = Math.sin(t * 0.6 + i) * 0.01));
    const d = sunDir.clone().negate();
    for (let i = 0; i < 260; i++) { const [a, b, c, e] = moteSeed[i]; const inDoor = i > 200; const x = inDoor ? -2.9 + a * 0.95 : wx0 + a * (wx1 - wx0), y = inDoor ? 0.1 + b * 1.9 : wy0 + b * (wy1 - wy0); const L = (0.15 + c * 0.8) * (y / -d.y);
      dv.set(x, y, 3.0).add(d.clone().multiplyScalar(L)); dv.x += Math.sin(t * 0.3 + e * 9) * 0.08; dv.y += Math.sin(t * 0.21 + a * 7) * 0.06 + (e - 0.5) * 0.1; dv.z += Math.cos(t * 0.25 + b * 5) * 0.06; dm.makeTranslation(dv.x, dv.y, dv.z); motes.setMatrixAt(i, dm); }
    motes.instanceMatrix.needsUpdate = true;
    beamMat.uniforms.t.value = t; beam2.material.uniforms.t.value = t; beam2.visible = state.door > 0.05; beam2.material.uniforms.k.value = 0.07 * Math.min(1, state.door * 1.5);
    // cell lights: flicker-on
    const L = state.cellLights; tubes.forEach((tb, i) => { const on = L <= 0 ? 0 : (L >= 1 ? 1 : (Math.sin(L * 60 + i * 3) > 0.2 - L ? 1 : 0.05)); tb.material.emissiveIntensity = on * 3; tubeLights[i].intensity = on * 22; cellFills.forEach(c => (c.intensity = (L >= 1 ? 1 : (on ? 0.8 : 0)) * 2.2)); });
  });
  function crowdUpdate(f, on, full, cam) {
    for (const p of crowdCards) { const { c, spec, cell, delay, seed } = p; c.group.visible = true;
      const toCorr = new THREE.Vector3(-2.3, 0, c.group.position.z).sub(c.group.position).normalize();
      const toCam = new THREE.Vector3().subVectors(cam.position, c.group.position); toCam.y = 0; toCam.normalize(); const th = Math.atan2(toCam.x, toCam.z); const right = new THREE.Vector3(Math.cos(th), 0, -Math.sin(th));
      const yaw = Math.atan2(toCorr.dot(right), toCorr.dot(toCam)) * 0.75; const d = Math.sin(yaw) >= 0 ? 1 : -1;
      const react = full + delay; const lit = f > on + delay * 0.5;
      const reach = E.outBack(clamp((f - react) / 8)); const sway = Math.sin((f + seed) / (9 + seed % 5)) * 0.04;
      const pose = { yaw, expr: lit ? spec.react : { tired: 1 }, blink: blink(f, seed), look: [d * 0.4, 0.1],
        armL: { target: [d * (0.3 + 0.25 * reach) , 1.15 + 0.2 * reach + sway], hand: spec.handL || 'open', holds: spec.holdL }, armR: { target: [d * (0.38 + 0.22 * reach), 1.3 + 0.15 * reach - sway], hand: spec.handR || 'open', holds: spec.holdR },
        headBounce: hop(f, react, { h: 0.1 + (seed % 5) * 0.02, rebounds: 1 }), lean: 0.12 * reach, viseme: lit && (f + seed) % 40 < 18 ? ['A', 'O', 'E'][Math.floor((f + seed) / 3) % 3] : null };
      c.update(pose, cardLight(cam, sunDir, c.group.position, [{ pos: new THREE.Vector3(-2.3, 2.7, c.group.position.z), color: '#dff2ff', range: 3, amt: 0.4 * state.cellLights }], {}), cam);
    }
  }
  function crowdHide() { crowdCards.forEach(p => (p.c.group.visible = false)); }
  return { scene: S, sun, sunDir, practicals, life, state, props, crowd: crowdUpdate, crowdHide, anchors: { platH, deskTop: TY, pen, penCup, desk: { x0: dx0, x1: dx1, z0: dz0, z1: dz1 }, cells, gate, doorPivot }, update(t, f, st) { life.forEach(fn => fn(t)); crowdHide(); for (const k of ['notes', 'suitcase', 'chair']) props[k].visible = false; } };
}
