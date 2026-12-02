// The steep wet street outside the station, Tuesday 8:40 am after a night of rain (shot 3).
// Same coordinates as the lobby: station front face at z = 3.28, door x -2.95..-1.95, window x -1.45..0.95.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { M, mesh, box, boxB, cyl, sph, tbox, wallWithHoles, signTex, plane } from '../lib/build.js';
import { brick, planks, setts, settsRough, roofTiles, painted, canvasTex, rng, strokes, grime, leatherTex } from '../lib/paint.js';
import { Card, cardLight } from '../lib/engine.js';
import { makeExtra } from '../chars/cast.js';
import { K, E, S, clamp, lerp, bounce, blink, walk } from '../lib/anim.js';

export function buildStreet() {
  const S0 = new THREE.Scene(); const add = (...o) => { o.forEach(x => S0.add(x)); return o[0]; }; const r = rng(9090);
  // sky: soft gold morning gradient + drifting lit clouds (not drawn: soft volumes, no ink)
  S0.background = canvasTex('skyStreet', 16, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2f63bd'); g.addColorStop(0.45, '#78a6e2'); g.addColorStop(0.8, '#e9cfa0'); g.addColorStop(1, '#f6dcae'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  S0.background.mapping = THREE.EquirectangularReflectionMapping; S0.environment = S0.background;
  S0.fog = new THREE.Fog('#d8dfe8', 40, 220);
  const cloudTex = canvasTex('cloud', 512, 256, (c, w, h) => { const rr = rng(4); for (let i = 0; i < 70; i++) { const x = w * (0.15 + rr() * 0.7), y = h * (0.35 + rr() * 0.4), rad = 30 + rr() * 60; const g = c.createRadialGradient(x, y - rad * 0.3, 2, x, y, rad); g.addColorStop(0, 'rgba(255,248,235,0.9)'); g.addColorStop(0.6, 'rgba(240,228,220,0.55)'); g.addColorStop(1, 'rgba(170,160,190,0)'); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); } }, { repeat: [1, 1] });
  const clouds = []; for (let i = 0; i < 7; i++) { const cl = new THREE.Mesh(new THREE.PlaneGeometry(40 + r() * 30, 14 + r() * 8), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false })); cl.position.set(-80 + i * 28 + r() * 10, 38 + r() * 16, -60 - r() * 30); cl.userData.fx = true; add(cl); clouds.push(cl); }
  // ---------- ground: pavement, kerb, wet setts road (with roughness map so joints shine) ----------
  const pave = canvasTex('pave2', 1024, 1024, (c, w) => { const rr = rng(55); c.fillStyle = '#5d5a57'; c.fillRect(0, 0, w, w); const n = 4, s = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { c.fillStyle = `rgb(${120 + rr() * 30},${116 + rr() * 30},${110 + rr() * 25})`; c.fillRect(x * s + 3, y * s + 3, s - 6, s - 6); strokes(c, x * s, y * s, s, s, '#ffffff', 10, rr, 0.06, 40); if (rr() < 0.3) { c.fillStyle = 'rgba(40,45,60,0.35)'; c.beginPath(); c.ellipse(x * s + s / 2, y * s + s / 2, s * 0.3, s * 0.2, 0, 0, 7); c.fill(); } } });
  pave.repeat.set(40 / 3, 2.3 / 3);
  add(mesh(new THREE.PlaneGeometry(40, 2.3), M(pave, { rough: 0.35, physical: true, clearcoat: 0.6, ccr: 0.25 }), 0, 0.02, 4.4, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  add(boxB(40, 0.14, 0.26, M(painted(3, '#8f8b86', { grimeAmt: 0.4 }), { rough: 0.5 }), 0, -0.12, 5.55));
  const road = setts(61, { n: 10 }); road.repeat.set(40 / 2.2, 8 / 2.2); const roadR = settsRough(61); roadR.repeat.copy(road.repeat);
  const roadM = M(road, { rough: 0.22, rmap: roadR, physical: true, clearcoat: 1.0, ccr: 0.06 }); roadM.envMapIntensity = 1.6;
  const roadMesh = add(mesh(new THREE.PlaneGeometry(40, 8), roadM, 0, -0.1, 9.7, { rot: [-Math.PI / 2, 0, 0], cast: false })); roadMesh.userData.ink = false;
  // gutter with running rainwater
  const gutter = add(mesh(new THREE.PlaneGeometry(40, 0.18), new THREE.MeshStandardMaterial({ color: '#2a3440', roughness: 0.05, metalness: 0.3 }), 0, -0.095, 5.78, { rot: [-Math.PI / 2, 0, 0], cast: false })); gutter.userData.ink = false;
  // the puddle that reflects him (a real planar reflection)
  const pShape = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; const rr = 0.75 + Math.sin(a * 3) * 0.1 + Math.cos(a * 5) * 0.06; pShape[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr * 1.6, Math.sin(a) * rr); }
  const puddle = new Reflector(new THREE.ShapeGeometry(pShape), { textureWidth: 1024, textureHeight: 1024, color: 0x9aa6b4, clipBias: 0.003 });
  puddle.rotation.x = -Math.PI / 2; puddle.position.set(0.1, -0.085, 11.0); puddle.userData.ink = false; add(puddle);
  // ---------- buildings: complete closed boxes with roofs, stepped up the hill to the left ----------
  const slope = 0.0; // the street climbs gently left; the station block sits on the flat
  function building(x0, x1, z0, depth, floors, cfg) {
    const g = new THREE.Group(); add(g); const w = x1 - x0, h = floors * 3.0 + 0.4; const cx = (x0 + x1) / 2; const base = cfg.base || 0;
    const bt = brick(cfg.seed, { base: cfg.brick || '#a5503a', rows: Math.round(h * 9), cols: Math.max(2, Math.round(w * 2.2)), paint: cfg.paint, paintTo: cfg.paintTo || 0 });
    const gfH = cfg.gfOpen ? 3.2 : 0; const body = tbox(w, h - gfH, depth, bt, 1, cx, base + gfH, z0 - depth / 2, { rough: 0.85 }); body.material.map.repeat.set(1, 1);
    if (cfg.gfOpen) g.add(boxB(w, gfH, depth - 0.6, M('#1a1512'), cx, base, z0 - depth / 2 - 0.3, { cast: true }));
    // map whole facade once (texture painted at this building's own proportions)
    const g2 = body.geometry; const uv = g2.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / (w), uv.getY(i) / h); uv.needsUpdate = true; g.add(body);
    // roof: pitched, closed gable ends; ridge along x; chimneys sitting on the roof
    const rh = 1.6; const roofG = new THREE.BufferGeometry(); const d2 = depth / 2 + 0.25, x0r = x0 - 0.2, x1r = x1 + 0.2, zc = z0 - depth / 2, yb = base + h, yt = yb + rh;
    const v = [[x0r, yb, zc + d2], [x1r, yb, zc + d2], [x1r, yt, zc], [x0r, yt, zc], [x0r, yb, zc - d2], [x1r, yb, zc - d2]];
    const idx = [0, 1, 2, 0, 2, 3, 5, 4, 3, 5, 3, 2, 4, 0, 3, 1, 5, 2]; const pos = []; const uvs = []; idx.forEach(i => { pos.push(...v[i]); uvs.push(v[i][0] / 3, (v[i][1] - yb) / 1.2 + (v[i][2] > zc ? 0 : 0.5)); });
    roofG.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); roofG.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); roofG.computeVertexNormals();
    const roof = new THREE.Mesh(roofG, M(roofTiles(cfg.seed + 7, { base: cfg.roof || '#b8583a' }), { rough: 0.8, side: THREE.DoubleSide })); roof.castShadow = roof.receiveShadow = true; g.add(roof);
    g.add(boxB(w + 0.45, 0.12, 0.5, M(painted(cfg.seed + 2, '#e8e0cc')), cx, base + h - 0.15, z0 + 0.05)); // cornice
    for (let i = 0; i < (cfg.chimneys ?? 1); i++) { const chx = x0 + w * (0.25 + i * 0.5); g.add(boxB(0.55, 1.5, 0.55, M(brick(cfg.seed + 30 + i, { base: '#8a4a36', rows: 8, cols: 3 })), chx, yb + 0.4, zc + 0.2)); for (let k = 0; k < 2; k++) g.add(cyl(0.09, 0.11, 0.35, M('#b8583a', { rough: 0.6 }), chx - 0.12 + k * 0.24, yb + 1.9, zc + 0.2)); }
    // upper floor sash windows with sills, lintels, curtains and window boxes
    const winM = M('#26313f', { rough: 0.08, metal: 0.4 });
    for (let fl = 1; fl < floors; fl++) for (let k = 0; k < cfg.wins; k++) {
      const wx = x0 + (k + 0.5) * w / cfg.wins, wy = base + fl * 3.0 + 0.7;
      g.add(boxB(0.95, 1.5, 0.06, winM, wx, wy, z0 + 0.01)); g.add(boxB(1.1, 0.08, 0.22, M('#efe8d6'), wx, wy - 0.08, z0 + 0.08)); g.add(boxB(1.1, 0.16, 0.1, M('#efe8d6'), wx, wy + 1.5, z0 + 0.04));
      g.add(boxB(0.05, 1.5, 0.08, M('#f2ede0'), wx, wy, z0 + 0.05)); g.add(boxB(0.95, 0.05, 0.08, M('#f2ede0'), wx, wy + 0.72, z0 + 0.05));
      if ((k + fl + cfg.seed) % 2 === 0) g.add(boxB(0.42, 1.3, 0.02, M(['#e8d6a8', '#c8d8e8', '#e8b8b0'][(k + fl) % 3], { rough: 0.9 }), wx - 0.22, wy + 0.1, z0 + 0.04, { cast: false }));
      if ((k + fl + cfg.seed) % 3 === 0) { g.add(boxB(0.9, 0.22, 0.22, M('#7a4a24'), wx, wy - 0.3, z0 + 0.14)); for (let q = 0; q < 5; q++) g.add(sph(0.07, M(['#d8323a', '#f2c94c', '#e86aa0'][q % 3], { rough: 0.6 }), wx - 0.36 + q * 0.18, wy - 0.02, z0 + 0.15)); }
    }
    return g;
  }
  // the station: 3 floors, ground floor painted bottle green, door + window + blue POLICE lamp
  const st = building(-3.8, 3.8, 3.28, 7.0, 3, { seed: 21, brick: '#9c4a36', wins: 3, chimneys: 2, gfOpen: true });
  const gfM = M(brick(25, { base: '#9c4a36', rows: 30, cols: 20, paint: '#2f5e46', paintTo: 1 }), { rough: 0.6 });
  const gf = wallWithHoles(7.6, 3.2, 0.1, [{ x0: 0.85, x1: 1.85, y0: 0, y1: 2.1 }, { x0: 2.35, x1: 4.75, y0: 0.9, y1: 2.35 }], gfM, { uvW: 7.6, uvH: 3.2 }); gf.position.set(-3.8, 0, 3.32); add(gf);
  // the doorway is dark inside (closed door leaf), window shows the lit lobby (warm glow)
  add(boxB(1.0, 2.1, 0.05, M(planks(8, { base: '#2f5e46', n: 6, vertical: true, nails: false }), { rough: 0.5 }), -2.45, 0, 3.18));
  add(boxB(2.4, 1.45, 0.04, M('#f0d8a8', { emissive: '#ffcf8a', ei: 0.35, rough: 0.2 }), -0.25, 0.9, 3.18, { cast: false }));
  for (let y = 2.3; y > 1.33; y -= 0.055) add(box(2.42, 0.004, 0.05, M('#e9e2cf'), -0.25, y, 3.22));
  add(boxB(1.6, 0.18, 0.45, M('#efe8d6'), -2.45, 2.1, 3.45)); // door hood
  add(plane(0.9, 0.22, M(signTex('POLICE', { w: 600, h: 140, bg: '#1f3b6e', fg: '#f3ead2', seed: 2, font: 'bold 100px DejaVu Sans' })), -0.25, 2.65, 3.34));
  // blue glass POLICE lamp on a bracket (a real light)
  add(boxB(0.06, 0.06, 0.5, M('#1d1d22', { metal: 0.6, rough: 0.4 }), -2.45, 2.55, 3.55));
  const lampBox = add(boxB(0.32, 0.4, 0.32, M('#4d7fd8', { emissive: '#7fb0ff', ei: 2.2, rough: 0.2 }), -2.45, 2.25, 3.8, { cast: false }));
  add(boxB(0.38, 0.08, 0.38, M('#1d1d22', { metal: 0.6 }), -2.45, 2.65, 3.8)); add(boxB(0.36, 0.05, 0.36, M('#1d1d22', { metal: 0.6 }), -2.45, 2.22, 3.8));
  const lampLight = new THREE.PointLight('#8ab8ff', 2.0, 5, 2); lampLight.position.set(-2.45, 2.4, 3.9); add(lampLight);
  add(plane(0.3, 0.12, M(signTex('POLICE', { w: 300, h: 110, bg: '#d8e6ff', fg: '#1f3b6e', seed: 4, border: null, font: 'bold 70px DejaVu Sans' }), { emissive: '#9fc0ff', ei: 1.2 }), -2.45, 2.42, 3.965));
  add(boxB(0.5, 0.18, 0.4, M(painted(4, '#9a9488', { grimeAmt: 0.5 })), -2.45, 0, 3.5)); // scuffed stone step
  // noticeboard of soggy flyers, bike rack with one rusty bicycle
  const flyers = canvasTex('flyers', 512, 400, (c, w, h) => { const rr = rng(8); c.fillStyle = '#2a2a2e'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { c.save(); c.translate(80 + (i % 3) * 170, 100 + Math.floor(i / 3) * 190); c.rotate((rr() - 0.5) * 0.25); c.fillStyle = ['#f3ead2', '#f8e27a', '#d8ecf6', '#f6d0c8'][i % 4]; c.fillRect(-70, -80, 140, 160); c.fillStyle = 'rgba(60,60,80,0.8)'; c.font = 'bold 24px DejaVu Sans'; c.textAlign = 'center'; c.fillText(['FETE', 'LOST', 'CHOIR', 'ROOM', 'BAND', 'SALE'][i], 0, -40); for (let k = 0; k < 5; k++) c.fillRect(-50, -10 + k * 16, 80 + rr() * 20, 4); c.fillStyle = 'rgba(80,90,110,0.25)'; c.fillRect(-70, 30, 140, 50); c.restore(); } });
  add(boxB(0.8, 0.62, 0.05, M(flyers, { rough: 0.6 }), 1.65, 1.1, 3.33));
  for (let i = 0; i < 4; i++) add(mesh(new THREE.TorusGeometry(0.28, 0.02, 6, 16, Math.PI), M('#2a2c30', { metal: 0.6, rough: 0.4 }), 1.6 + i * 0.4, 0, 3.75, { rot: [0, Math.PI / 2, 0] }));
  const bike = new THREE.Group(); bike.position.set(2.2, 0, 3.75); add(bike); const rust = M('#8a4a2a', { rough: 0.7, metal: 0.4 });
  for (const x of [-0.5, 0.5]) bike.add(mesh(new THREE.TorusGeometry(0.33, 0.025, 8, 24), M('#1e1e22', { rough: 0.6 }), x, 0.34, 0)); bike.add(boxB(0.95, 0.04, 0.04, rust, 0, 0.55, 0)); bike.add(box(0.04, 0.5, 0.04, rust, 0.1, 0.6, 0, { rot: [0, 0, 0.3] })); bike.add(boxB(0.25, 0.05, 0.1, M('#2a1a12'), -0.25, 0.82, 0)); bike.add(box(0.45, 0.03, 0.03, rust, 0.45, 0.95, 0, { rot: [0, Math.PI / 2, 0] }));
  // laundry line between upper windows (sways in the breeze)
  const laundry = []; const lineY = 6.4;
  for (let i = 0; i < 5; i++) { const cl = new THREE.Group(); cl.position.set(-3.0 + i * 1.3, lineY, 3.9); add(cl); const shirt = boxB(0.45, 0.55, 0.01, M(['#f2f0ea', '#4a6fb0', '#e8b33c', '#d8323a', '#f2f0ea'][i], { rough: 0.9 }), 0, -0.55, 0); cl.add(shirt); laundry.push(cl); }
  add(cyl(0.006, 0.006, 7, M('#ddd'), 0.0, lineY, 3.9, { rot: [0, 0, Math.PI / 2], cast: false })).position.set(0, lineY, 3.9);
  // left neighbour: laundromat (machine windows glowing, steam from the wall vent)
  building(-11.4, -3.8, 3.28, 7.0, 3, { seed: 31, brick: '#b9775a', wins: 3, chimneys: 1 });
  add(boxB(6.6, 2.2, 0.05, M('#cfe4ec', { rough: 0.05, metal: 0.2 }), -7.6, 0.5, 3.33, { cast: false }));
  for (let i = 0; i < 5; i++) { add(boxB(0.7, 0.8, 0.5, M('#f2f2ee', { rough: 0.3 }), -9.8 + i * 1.1, 0.5, 2.9)); add(cyl(0.22, 0.22, 0.04, M('#a8d4ff', { emissive: '#bfe2ff', ei: 1.4, rough: 0.1 }), -9.8 + i * 1.1, 0.9, 3.16, { rot: [Math.PI / 2, 0, 0], cast: false })); }
  add(boxB(6.6, 0.55, 0.12, M(signTex('SUDS & SONS LAUNDERETTE', { w: 1400, h: 140, bg: '#2f8f9a', fg: '#f3ead2', seed: 6, font: 'bold 78px DejaVu Sans' })), -7.6, 2.8, 3.38));
  add(boxB(0.4, 0.4, 0.2, M('#8a8e94', { metal: 0.6 }), -4.6, 3.6, 3.36)); // vent
  // right neighbour: the bakery with a striped awning and loaves in the window
  building(3.8, 10.4, 3.28, 7.0, 3, { seed: 41, brick: '#d9c9a0', wins: 3, chimneys: 1 });
  add(boxB(4.6, 1.8, 0.05, M('#e8dcc0', { rough: 0.08, metal: 0.1 }), 6.2, 0.7, 3.33, { cast: false }));
  for (let i = 0; i < 9; i++) { const lf = sph(0.16, M(['#c88a3a', '#b8742a', '#d8a050'][i % 3], { rough: 0.6 }), 4.4 + i * 0.45, 1.05 + (i % 2) * 0.12, 3.1); lf.scale.set(1.4, 0.7, 0.8); add(lf); }
  add(boxB(4.6, 0.12, 0.6, M('#7a4a24'), 6.2, 0.9, 3.0));
  const awnT = canvasTex('awning', 512, 256, (c, w, h) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#f3ead2' : '#c8323a'; c.fillRect(i * w / 12, 0, w / 12, h); } strokes(c, 0, 0, w, h, '#000000', 100, rng(3), 0.08, 40); });
  const awning = add(mesh(new THREE.PlaneGeometry(5.2, 1.4, 8, 2), M(awnT, { rough: 0.8, side: THREE.DoubleSide }), 6.2, 2.75, 3.95, { rot: [-1.0, 0, 0] }));
  add(boxB(5.0, 0.5, 0.1, M(signTex('HUMBLE BAKERY', { w: 1024, h: 120, bg: '#7a2a2a', fg: '#f3ead2', seed: 30, font: 'bold 84px DejaVu Serif' })), 6.2, 3.35, 3.36));
  // further up and down the street (so the world never ends): more stepped facades
  building(-19.2, -11.4, 3.28, 7.0, 3, { seed: 51, brick: '#cfd8c4', wins: 3, base: 0.0 });
  building(10.4, 17.6, 3.28, 7.0, 3, { seed: 61, brick: '#a8b8cc', wins: 3 });
  building(-26.6, -19.2, 3.28, 7.0, 4, { seed: 71, brick: '#e3b26a', wins: 3 });
  // far side of the street: low wall + railing, a plane tree, lamp post, downhill rooftops and the harbour
  add(tbox(40, 0.55, 0.35, brick(501, { base: '#9a9488', mortar: '#5a5650', rows: 6, cols: 8 }), 1 / 1.2, 0, 0, 16.9, { rough: 0.85 }));
  for (let x = -20; x <= 20; x += 0.18) add(cyl(0.012, 0.012, 0.9, M('#24262c', { metal: 0.6, rough: 0.4 }), x, 0.55, 16.9));
  add(mesh(new THREE.PlaneGeometry(40, 5.4), M(pave, { rough: 0.45 }), 0, 0.0, 14.2, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  add(boxB(40, 0.14, 0.26, M('#8f8b86'), 0, -0.12, 11.6));
  // plane tree: branching trunk, lumpy crown of shaded leaf clumps (its shadow keeps the foreground in shade)
  const tree = new THREE.Group(); tree.position.set(-3.6, 0, 14.6); add(tree); const bark = M(painted(91, '#6b5a48', { spots: 20 }), { rough: 0.9 });
  tree.add(cyl(0.22, 0.32, 4.2, bark, 0, 0, 0)); for (let i = 0; i < 5; i++) { const b = cyl(0.07, 0.14, 2.4, bark, 0, 0, 0); b.position.set(0, 3.6, 0); b.rotation.set((r() - 0.5) * 1.2, r() * 6, 0.5 + r() * 0.5); tree.add(b); }
  const leafCols = ['#3f7d3a', '#4f8f3f', '#2f6a32', '#6a9a3a'];
  for (let i = 0; i < 26; i++) { const lc = sph(0.9 + r() * 0.7, M(leafCols[i % 4], { rough: 0.8 }), (r() - 0.5) * 4.4, 5.0 + r() * 2.8, (r() - 0.5) * 3.6, { seg: 10, seg2: 8 }); lc.scale.y = 0.8; tree.add(lc); }
  const lampPost = new THREE.Group(); lampPost.position.set(1.8, 0, 6.0); add(lampPost); lampPost.add(cyl(0.06, 0.09, 3.6, M('#1f2a24', { metal: 0.5, rough: 0.4 }), 0, 0, 0)); lampPost.add(boxB(0.32, 0.45, 0.32, M('#f6e6b8', { rough: 0.3 }), 0, 3.6, 0)); lampPost.add(boxB(0.42, 0.08, 0.42, M('#1f2a24'), 0, 4.05, 0));
  const houseCols = ['#d9c9a0', '#b9775a', '#cfd8c4', '#e3b26a', '#a8b8cc', '#d8a8a0'];
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(); g.position.set(-16 + i * 4.1, -4.6 - (i % 3) * 0.6, 21 + (i % 2) * 1.5); add(g); g.add(tbox(3.9, 6.8, 4.2, brick(200 + i, { base: houseCols[i % 6], rows: 30, cols: 6 }), 1 / 2.4, 0, 0, 0)); const rf = mesh(new THREE.CylinderGeometry(0.01, 2.8, 1.6, 4, 1), M(roofTiles(300 + i)), 0, 7.6, 0, { rot: [0, Math.PI / 4, 0] }); rf.scale.set(1.0, 1, 1.05); g.add(rf); }
  const sea = mesh(new THREE.PlaneGeometry(400, 160), new THREE.MeshStandardMaterial({ color: '#3d7fb0', roughness: 0.1, metalness: 0.1 }), 0, -12, 130, { rot: [-Math.PI / 2, 0, 0], cast: false }); sea.userData.ink = false; add(sea);
  for (let i = 0; i < 16; i++) { const mx = -50 + i * 7 + r() * 3; add(cyl(0.1, 0.12, 10 + r() * 5, M('#e8e0cc'), mx, -12, 75 + r() * 10, { cast: false })); }
  // pigeons on the station gutter (bob and peck)
  const pigeons = []; for (let i = 0; i < 4; i++) { const p = new THREE.Group(); p.position.set(-1.8 + i * 0.7 + r() * 0.2, 9.42, 3.52); add(p); const body = sph(0.11, M('#8d93a0', { rough: 0.7 }), 0, 0.09, 0); body.scale.set(1.3, 0.85, 0.8); p.add(body); const head = sph(0.055, M('#6a7080', { rough: 0.6 }), 0.12, 0.18, 0); p.add(head); p.add(sph(0.03, M('#6a9a7a', { rough: 0.4, metal: 0.3 }), 0.08, 0.13, 0)); p.add(box(0.04, 0.012, 0.02, M('#e0a050'), 0.18, 0.18, 0)); p.rotation.y = r() * 3; pigeons.push({ p, head, ph: r() * 9 }); }
  // steam from the bakery door and the laundromat vent (soft lit puffs that drift downwind)
  const puffTex = canvasTex('puff', 128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }, { repeat: [1, 1] });
  const puffs = []; for (let i = 0; i < 26; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })); sp.userData.fx = true; add(sp); puffs.push({ sp, src: i % 2 ? [-4.6, 3.6, 3.5] : [4.9, 2.1, 3.6], ph: r() }); }
  // gutter drips into the puddle (rings spread)
  const ringTex = canvasTex('ring', 128, 128, (c, w) => { c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 4; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 4, 0, 7); c.stroke(); }, { repeat: [1, 1] });
  const rings = []; for (let i = 0; i < 3; i++) { const rg = plane(0.3, 0.3, new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false }), 0.1 + (i - 1) * 0.5, -0.08, 11.0 + (i - 1) * 0.25, { rot: [-Math.PI / 2, 0, 0] }); rg.userData.fx = true; add(rg); rings.push({ rg, ph: i / 3 }); }
  // ---------- light ----------
  const sunDir = new THREE.Vector3(-0.36, 0.47, 0.81).normalize();
  const sun = new THREE.DirectionalLight('#ffe2b8', 3.6); sun.position.copy(sunDir).multiplyScalar(40); sun.target.position.set(0, 0, 6); add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 100 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  add(new THREE.HemisphereLight('#9fb4e8', '#6b5a70', 0.75));
  // ---------- extras: the baker sweeping the bakery step ----------
  const baker = new Card(makeExtra(77, { color: '#f2f0ea', override: { sleeve: '#f2f0ea', trousers: '#6b4a3a', hat: (ctx, k) => { const { a, b } = k; k.inked(ctx, () => { ctx.beginPath(); ctx.ellipse(0, -b * 0.92, a * 0.75, b * 0.2, 0, 0, 7); }, '#ffffff', 0.009); } } }), { w: 1.8, h: 2.3 });
  baker.group.position.set(5.2, 0, 4.1); add(baker.group);
  const state = {}; const props = {};
  props.suitcase = new THREE.Group(); add(props.suitcase);
  const leather = leatherTex();
  props.suitcase.add(tbox(0.62, 0.42, 0.2, leather, 1.6, 0, 0, 0, { rough: 0.6 }));
  for (const x of [-0.18, 0.18]) props.suitcase.add(boxB(0.04, 0.425, 0.205, M('#6b4321', { rough: 0.5 }), x, -0.002, 0));
  props.suitcase.add(mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16, Math.PI), M('#5a3518', { rough: 0.4 }), 0, 0.42, 0));
  const world = { scene: S0, sun, sunDir, practicals: [{ pos: new THREE.Vector3(-2.45, 2.3, 3.9), color: '#8ab8ff', range: 2.5, amt: 0.35 }], state, props,
    update(t, f, st) {
      clouds.forEach((c, i) => (c.position.x += 0.0));
      clouds.forEach((c, i) => (c.position.x = -80 + i * 28 + t * 0.4));
      laundry.forEach((l, i) => { l.rotation.x = Math.sin(t * 1.3 + i * 0.9) * 0.12 + Math.sin(t * 2.7 + i) * 0.04; l.rotation.z = Math.sin(t * 0.9 + i) * 0.03; });
      awning.rotation.x = -1.0 + Math.sin(t * 1.1) * 0.015;
      pigeons.forEach(({ p, head, ph }) => { const k = Math.max(0, Math.sin(t * 2.1 + ph)); head.position.set(0.12 + k * 0.05, 0.18 - k * 0.1, 0); p.position.y = 9.42 + Math.abs(Math.sin(t * 3 + ph)) * 0.01; });
      puffs.forEach(({ sp, src, ph }, i) => { const u = ((t * 0.18 + ph) % 1); sp.position.set(src[0] + u * 1.6 + Math.sin(t + i) * 0.15, src[1] + u * 2.2, src[2] + u * 0.4); const s = 0.4 + u * 1.4; sp.scale.set(s, s, 1); sp.material.opacity = 0.22 * Math.sin(u * Math.PI); });
      rings.forEach(({ rg, ph }) => { const u = (t * 0.55 + ph) % 1; rg.scale.setScalar(0.2 + u * 1.6); rg.material.opacity = (1 - u) * 0.18; });
    },
    // shot 3: "It's Tuesday morning. He has one suitcase and zero crimes."
    shot3(f, land, next, camera) {
      const set = Math.round(6.70 * 30) + 1; // "one" -> suitcase lands
      const walkEnd = set - 8; const wk = walk(f, { step: 11 }); const k = clamp((f - (land - 10)) / (walkEnd - (land - 10)));
      const pos = [lerp(4.4, 0.65, E.outCubic(k)), -0.1, lerp(10.2, 9.7, E.outCubic(k))]; const walking = k < 1;
      const lower = E.inCubic(clamp((f - (set - 6)) / 6));
      return {
        cam: camera(f, land, next, { pos: [0.7, 0.36, 12.9], tgt: [-0.55, 3.2, 3.0], fov: 66 }, { pos: [-0.4, 4.0, -6.0], tgt: [0, 2.5, 0], fov: -8 }, { pos: [-1.2, 0.3, -4.5], tgt: [-1.4, -0.5, 0] }, { bumps: [set] }),
        chars: {
          ned: { pos, face: walking ? [-3, 9.4] : [0.7, 12.9], pose: yaw => ({ expr: f > set + 4 ? { determined: 0.7, hopeful: 0.3 } : { tired: 0.5, determined: 0.5 }, blink: blink(f, 11), headY: walking ? wk.bob : 0, stoop: walking ? 0.08 : 0,
            legL: walking ? { foot: wk.footL } : {}, legR: walking ? { foot: wk.footR } : {}, armL: { sh: 0.15 + (walking ? wk.armSwing * 0.25 : 0), el: 0.2 },
            armR: { target: [0.22 * (Math.sin(yaw) >= 0 ? 1 : -1), lerp(0.62, 0.48, lower)], hand: 'dot' }, headBounce: f > set ? bounce(f, set + 3, { h: 0.06, rebounds: 1 }) : undefined, squash: f > set ? S(f, set, 0.96, 1, { k: 250, c: 13 }) : 1 }),
            after: (card) => { const hp = card.last.hands[1]; const wp = card.worldPoint(hp[0], hp[1]); const sc = props.suitcase; if (f < set) { sc.position.set(wp.x, Math.max(0, wp.y - 0.44), wp.z + 0.05); sc.rotation.set(0, 0.3, Math.sin(f / 5.5) * 0.04); } else { sc.position.set(wp.x, -0.08 + Math.max(0, 0.03 * Math.sin(clamp((f - set) / 5) * Math.PI)), wp.z + 0.05); sc.rotation.set(0, 0.3, 0); } } },
          baker: null,
        },
        opts: { focus: 4.0, focusRange: 10, exposure: 1.0, grade: { vig: 0.8 } },
        after: (w, cam) => { baker.update({ yaw: -0.9, expr: { happy: 0.4, neutral: 0.6 }, blink: blink(f, 77), armL: { target: [-0.25 + Math.sin(f / 7) * 0.12, 0.55] }, armR: { target: [-0.05 + Math.sin(f / 7) * 0.12, 0.85] }, lean: 0.2 + Math.sin(f / 7) * 0.05 }, cardLight(cam, sunDir, baker.group.position, [], {}), cam); },
      };
    },
  };
  return world;
}
