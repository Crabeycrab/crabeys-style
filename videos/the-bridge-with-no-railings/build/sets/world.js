// The open world of "The Bridge With No Railings" (one map, metres): a deep canyon running along z, the bridge across it at z = 0,
// the village on the east rim, a pine road on the west rim, the railed bridge down the canyon at z = -180, a frost pond above the village.
import * as THREE from 'three';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { M, mesh, box, boxB, cyl, sph, tbox, signTex, plane } from '../lib/build.js';
import { brick, planks, roofTiles, painted, canvasTex, rng, strokes, grime } from '../lib/paint.js';

RectAreaLightUniformsLib.init();
// ---------- the canyon ----------
export const CZ = z => 9 * Math.sin(z / 70) + 3 * Math.sin(z / 23 + 0.4) - (9 * Math.sin(0) + 3 * Math.sin(0.4)); // centre line x(z), 0 at the bridge
export const HW = z => 15.5 + 2.2 * Math.sin(z / 41) + 1.2 * Math.sin(z / 13 + 2);                                // half width at the rim
const DEPTH = 165;
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return (hash(xi, yi) * (1 - u) + hash(xi + 1, yi) * u) * (1 - v) + (hash(xi, yi + 1) * (1 - u) + hash(xi + 1, yi + 1) * u) * v; }
function fbm(x, y, o = 5) { let a = 0, f = 1, w = 0.5; for (let i = 0; i < o; i++) { a += w * vnoise(x * f, y * f); f *= 2.03; w *= 0.5; } return a; }
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function ground(x, z) { // terrain height
  const d = Math.abs(x - CZ(z)), hw = HW(z);
  let h = 1.2 * fbm(x / 40, z / 40) - 0.6;                                           // rolling plateau
  const far = Math.max(0, d - 70); h += far * 0.18 + 60 * ss(110, 260, d) * fbm(x / 90 + 7, z / 90, 4) + 45 * ss(160, 320, d); // hills, then mountains
  h += 30 * ss(250, 480, Math.abs(z)) * fbm(x / 70, z / 70 + 3, 3);
  if (Math.abs(x - 62) < 14 && Math.abs(z - 48) < 14) h = Math.min(h, 0.15 + 0.4 * ss(9, 14, Math.hypot(x - 62, z - 48)));  // frost pond hollow
  if (x > 14 && x < 90 && Math.abs(z) < 70) h *= 0.35;                                                                       // the village sits on flatter ground
  if (d < hw + 2) {                                                                                                          // the gorge
    const t = d / hw; let s = ss(0.16, 1.02, t); s = Math.pow(s, 0.42);
    const ledge = 0.035 * Math.sin(s * 23 + fbm(z / 9, x / 9) * 3) + 0.06 * (fbm(z / 14, d / 6) - 0.5);
    const wall = -DEPTH * (1 - Math.min(1, s + ledge));
    h = Math.min(h, wall + 0.3 * DEPTH * ss(1.0, 1.15, t));
  }
  return h;
}
function groundColor(x, y, z, slope) {
  if (y < -DEPTH + 3) return [0.22, 0.24, 0.26];                                       // wet floor rock
  if (slope > 0.55 || y < -2) { const band = Math.floor((y + 400) / 7 + fbm(x / 20, z / 20) * 2); const pal = [[0.62, 0.38, 0.24], [0.72, 0.52, 0.34], [0.55, 0.32, 0.22], [0.78, 0.64, 0.46], [0.48, 0.36, 0.3], [0.66, 0.44, 0.3]]; const c = pal[((band % pal.length) + pal.length) % pal.length]; const n = 0.85 + 0.3 * fbm(x / 3, y / 2 + z / 3, 3); return c.map(v => v * n); }
  if (y > 70) return [0.92, 0.93, 0.97];                                                // snow on the far peaks
  const g = fbm(x / 25, z / 25, 3), dry = fbm(x / 60 + 5, z / 60, 2);
  return [0.28 + 0.2 * dry - 0.05 * g, 0.42 + 0.14 * g - 0.08 * dry, 0.18 + 0.06 * g].map(v => v * (0.9 + 0.2 * fbm(x / 2, z / 2, 2)));
}
function buildTerrain() {
  const us = []; for (let u = -320; u < -34; u += 6) us.push(u); for (let u = -34; u <= 34; u += 0.45) us.push(u); for (let u = 40; u <= 320; u += 6) us.push(u);
  const zs = []; for (let z = -560; z < -230; z += 6) zs.push(z); for (let z = -230; z < -130; z += 1.5) zs.push(z); for (let z = -130; z < -50; z += 3) zs.push(z); for (let z = -50; z <= 50; z += 0.8) zs.push(z); for (let z = 53; z <= 560; z += 4) zs.push(z);
  const nx = us.length, nz = zs.length; const pos = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const z = zs[j], x = CZ(z) + us[i], y = ground(x, z); const k = (j * nx + i) * 3; pos[k] = x; pos[k + 1] = y; pos[k + 2] = z; }
  const idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let v = 0; v < nx * nz; v++) { const c = groundColor(pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2], 1 - n.getY(v)); col.set(c, v * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 })); m.receiveShadow = true; m.castShadow = true; m.userData.ink = false;
  return m;
}

export function buildWorld() {
  const S = new THREE.Scene(); const add = (...o) => { o.forEach(x => S.add(x)); return o[0]; }; const r = rng(2024);
  // ---------- dawn sky (real gradient, glow around the low sun in the east), clouds lit from below ----------
  const sunDir = new THREE.Vector3(0.86, 0.2, 0.34).normalize();
  const sunAz = Math.atan2(sunDir.x, sunDir.z);
  S.background = canvasTex('dawnsky', 1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1f2f6e'); g.addColorStop(0.32, '#5a6bb0'); g.addColorStop(0.45, '#d88fa0'); g.addColorStop(0.5, '#ffb36a'); g.addColorStop(0.53, '#ffd59a'); g.addColorStop(1, '#3a3050'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const u = (0.5 + sunAz / (2 * Math.PI)) % 1; const sy = h * (0.5 - Math.asin(sunDir.y) / Math.PI);
    for (const dx of [-w, 0, w]) { const gl = c.createRadialGradient(u * w + dx, sy, 2, u * w + dx, sy, w * 0.28); gl.addColorStop(0, 'rgba(255,240,200,1)'); gl.addColorStop(0.08, 'rgba(255,200,120,0.9)'); gl.addColorStop(1, 'rgba(255,150,100,0)'); c.fillStyle = gl; c.fillRect(0, 0, w, h); } }, { repeat: [1, 1] });
  S.background.mapping = THREE.EquirectangularReflectionMapping; S.environment = S.background;
  S.fog = new THREE.Fog('#e8b8a4', 160, 900);
  const sunDisc = add(sph(6, new THREE.MeshBasicMaterial({ color: '#fff4d8', fog: false }), 0, 0, 0, { cast: false })); sunDisc.position.copy(sunDir.clone().multiplyScalar(700)); sunDisc.userData.fx = true; sunDisc.material.color.multiplyScalar(4);
  const cloudTex = canvasTex('dawncloud', 512, 256, (c, w, h) => { const rr = rng(9); for (let i = 0; i < 80; i++) { const x = w * (0.1 + rr() * 0.8), y = h * (0.35 + rr() * 0.35), rad = 25 + rr() * 55; const g = c.createRadialGradient(x, y + rad * 0.3, 2, x, y, rad); g.addColorStop(0, 'rgba(255,190,150,0.85)'); g.addColorStop(0.5, 'rgba(230,150,170,0.6)'); g.addColorStop(1, 'rgba(120,100,160,0)'); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); } }, { repeat: [1, 1] });
  const clouds = []; for (let i = 0; i < 16; i++) { const a = r() * Math.PI * 2, d = 380 + r() * 200; const cl = new THREE.Mesh(new THREE.PlaneGeometry(140 + r() * 120, 40 + r() * 30), new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false })); cl.position.set(Math.sin(a) * d, 70 + r() * 90, Math.cos(a) * d); cl.lookAt(0, cl.position.y, 0); cl.userData.fx = true; add(cl); clouds.push({ cl, a, d }); }
  // ---------- terrain, river, mist ----------
  add(buildTerrain());
  const rv = []; const rw = []; for (let z = -560; z <= 560; z += 4) { const x = CZ(z); rv.push(x - 2.6, -DEPTH + 0.6, z, x + 2.6, -DEPTH + 0.6, z); }
  for (let i = 0; i < rv.length / 6 - 1; i++) { const a = i * 2; rw.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rv, 3)); rg.setIndex(rw); rg.computeVertexNormals();
  const river = add(new THREE.Mesh(rg, new THREE.MeshStandardMaterial({ color: '#5aa8d8', roughness: 0.08, metalness: 0.2, emissive: '#2a6a9a', emissiveIntensity: 0.35 }))); river.userData.ink = false;
  const mistTex = canvasTex('mist', 256, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,235,230,0.5)'); g.addColorStop(1, 'rgba(255,235,230,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, { repeat: [1, 1] });
  const mists = []; for (let i = 0; i < 14; i++) { const z = -120 + i * 18; const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(CZ(z), -DEPTH + 7 + r() * 6, z); m.userData.fx = true; add(m); mists.push(m); }
  // ---------- pines (instanced, natural colour variation, on the plateau and ledges) ----------
  const pineG = new THREE.ConeGeometry(1, 1, 8); const trunkG = new THREE.CylinderGeometry(0.12, 0.18, 1, 6);
  const pts = []; for (let i = 0; i < 1400; i++) { const x = -300 + r() * 600, z = -520 + r() * 1040; const d = Math.abs(x - CZ(z)); if (d < HW(z) + 3 || (x > 12 && x < 95 && Math.abs(z) < 75) || Math.abs(z) < 7 && Math.abs(x) < 120 || (x < -12 && Math.abs(z - 0.0) < 6)) continue; const y = ground(x, z); if (y > 70) continue; pts.push([x, y, z, 0.7 + r() * 0.8]); }
  const pine = new THREE.InstancedMesh(pineG, new THREE.MeshStandardMaterial({ color: '#2f5a34', roughness: 0.85 }), pts.length * 3); const trunk = new THREE.InstancedMesh(trunkG, M('#5a3a24'), pts.length);
  const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(); const cc = new THREE.Color();
  pts.forEach(([x, y, z, s], i) => { const H = 9 * s; mm.compose(ps.set(x, y + 1.2 * s, z), q.identity(), sc.set(1, 2.4 * s, 1)); trunk.setMatrixAt(i, mm);
    for (let k = 0; k < 3; k++) { mm.compose(ps.set(x, y + 2 * s + k * H * 0.24 + H * 0.2, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 3), sc.set((2.6 - k * 0.7) * s, H * 0.45, (2.6 - k * 0.7) * s)); pine.setMatrixAt(i * 3 + k, mm); pine.setColorAt(i * 3 + k, cc.setHSL(0.33 + (r() - 0.5) * 0.06, 0.35 + r() * 0.15, 0.2 + r() * 0.1 + k * 0.03)); } });
  pine.castShadow = pine.receiveShadow = true; trunk.castShadow = true; add(pine, trunk);
  // ---------- the bridge (z = 0): stone abutments, timber truss, plank deck, removable railings ----------
  const deckL = 34, deckW = 3.2; const bridge = new THREE.Group(); add(bridge);
  const plankT = planks(41, { base: '#a8794a', n: 12, nails: true }); const oldT = planks(42, { base: '#8a6a4a', n: 12, nails: true });
  for (let i = 0; i < 136; i++) { const x = -deckL / 2 + 0.125 + i * 0.25; const p = boxB(0.235, 0.09, deckW + (r() - 0.5) * 0.08, M(i % 7 === 3 ? oldT : plankT, { rough: 0.8 }), x + (r() - 0.5) * 0.01, -0.09, (r() - 0.5) * 0.04); p.rotation.y = (r() - 0.5) * 0.012; bridge.add(p); }
  for (const z of [-1.4, 1.4]) bridge.add(boxB(deckL + 1, 0.3, 0.3, M(planks(43, { base: '#6b4a2e', n: 3 }), { rough: 0.8 }), 0, -0.4, z)); // stringers
  for (let i = 0; i <= 8; i++) { const x = -deckL / 2 + i * deckL / 8; const ki = cyl(0.14, 0.14, 4.5, M('#5a3a22', { rough: 0.8 }), x, -4.6, 0); bridge.add(ki); for (const z of [-1.4, 1.4]) { const br = box(0.18, 0.18, 6.4, M('#5a3a22', { rough: 0.8 }), x + (i % 2 ? 2.1 : -2.1), -2.6, z, { rot: [0, Math.PI / 2, 0.62 * (i % 2 ? 1 : -1)] }); bridge.add(br); } }
  bridge.add(boxB(deckL, 0.3, 0.3, M('#5a3a22'), 0, -4.8, 0));
  for (const sx of [-1, 1]) { const ab = new THREE.Group(); ab.position.set(sx * (deckL / 2 + 1.2), 0, 0); bridge.add(ab); ab.add(tbox(3.2, 6, 5.2, brick(500 + sx, { base: '#9a948a', mortar: '#5a5650', rows: 14, cols: 6 }), 1 / 1.4, 0, -6.1, 0, { rough: 0.9 })); for (const z of [-2.3, 2.3]) ab.add(tbox(0.5, 1.0, 0.5, brick(510, { base: '#a8a298', mortar: '#5a5650', rows: 4, cols: 2 }), 1, 0, 0, z)); }
  // railings: 16 sections per side (posts + top rail + mid rail), each removable
  const railM = M(planks(44, { base: '#d9a86a', n: 2, nails: false }), { rough: 0.6 }); const railings = [];
  for (const z of [-1.55, 1.55]) for (let i = 0; i < 16; i++) { const x0 = -deckL / 2 + i * deckL / 16, x1 = x0 + deckL / 16; const g = new THREE.Group(); g.position.set((x0 + x1) / 2, 0, z); bridge.add(g);
    g.add(boxB(0.16, 1.45, 0.16, railM, -(x1 - x0) / 2 + 0.08, 0, 0)); g.add(boxB(x1 - x0, 0.14, 0.12, railM, 0, 1.32, 0)); g.add(boxB(x1 - x0, 0.1, 0.08, railM, 0, 0.75, 0)); g.add(boxB(x1 - x0, 0.08, 0.06, railM, 0, 0.3, 0));
    if (i === 15) g.add(boxB(0.16, 1.45, 0.16, railM, (x1 - x0) / 2 - 0.08, 0, 0));
    railings.push({ g, x: (x0 + x1) / 2, z, side: z > 0 ? 1 : -1 }); }
  const pile = new THREE.Group(); add(pile); pile.position.set(21.5, 0, 4.0); // pulled-off railing pieces stack up here
  const pileParts = []; for (let i = 0; i < 24; i++) { const p = boxB(2.0, 0.14, 0.12, railM, (r() - 0.5) * 0.3, i * 0.13, (r() - 0.5) * 0.6, { rot: [0, (r() - 0.5) * 0.5, 0] }); p.visible = false; pile.add(p); pileParts.push(p); }
  // the "torn" section in Bram's hands (shot 1): a loose railing piece
  const loose = new THREE.Group(); add(loose); loose.add(boxB(2.1, 0.14, 0.12, railM, 0, 1.0, 0)); loose.add(boxB(2.1, 0.1, 0.08, railM, 0, 0.45, 0)); loose.add(boxB(0.16, 1.35, 0.16, railM, -1.0, 0, 0)); loose.visible = false;
  // ---------- the village on the east rim ----------
  const houseCols = ['#e9dcc0', '#d9c39a', '#f0e6d2', '#c9b48e', '#e2c8b0'];
  function house(x, z, w, d, fl, ry, seed, opt = {}) {
    const g = new THREE.Group(); g.position.set(x, ground(x, z) - 0.3, z); g.rotation.y = ry; add(g); const h = fl * 2.8 + 0.4;
    g.add(tbox(w, 1.4, d, brick(600 + seed, { base: '#9a948a', mortar: '#4a4640', rows: 6, cols: 6 }), 1 / 1.6, 0, 0, 0, { rough: 0.9 }));
    g.add(tbox(w * 0.99, h - 1.4, d * 0.99, painted(610 + seed, houseCols[seed % houseCols.length], { grimeAmt: 0.3 }), 1 / 2, 0, 1.4, 0, { rough: 0.9 }));
    for (let k = -1; k <= 1; k += 2) g.add(boxB(0.16, h - 1.4, 0.16, M('#4a3020'), k * w / 2, 1.4, d / 2 + 0.02)); g.add(boxB(w, 0.16, 0.16, M('#4a3020'), 0, 1.4, d / 2 + 0.02));
    const roof = mesh(new THREE.CylinderGeometry(0.01, 1, 1, 4, 1), M(roofTiles(620 + seed, { base: opt.roof || '#5a6070' }), { rough: 0.8 }), 0, h + 1.0, 0, { rot: [0, Math.PI / 4, 0] }); roof.scale.set(w * 0.78, 2.0, d * 0.78); g.add(roof);
    g.add(boxB(0.6, 1.6, 0.6, M(brick(630 + seed, { base: '#8a7a6a', rows: 8, cols: 3 })), w * 0.25, h + 0.4, 0)); g.add(cyl(0.12, 0.14, 0.3, M('#b8583a'), w * 0.25, h + 2.0, 0));
    for (let fl2 = 0; fl2 < fl; fl2++) for (let k = 0; k < Math.max(1, Math.floor(w / 2.4)); k++) { const wx = -w / 2 + (k + 0.5) * w / Math.max(1, Math.floor(w / 2.4)), wy = 0.9 + fl2 * 2.8; if (fl2 === 0 && k === 0) { g.add(boxB(0.95, 2.0, 0.1, M(['#7a2a2a', '#2f5e46', '#2c4a8a'][seed % 3], { rough: 0.5 }), wx, 0, d / 2 + 0.03)); continue; }
      const lit = (seed + k + fl2) % 3 === 0; g.add(boxB(0.8, 1.1, 0.08, lit ? M('#ffd8a0', { emissive: '#ffb870', ei: 1.6 }) : M('#2e3a4a', { rough: 0.1, metal: 0.3 }), wx, wy, d / 2 + 0.02, { cast: false }));
      g.add(boxB(0.95, 0.08, 0.14, M('#efe6d0'), wx, wy - 0.06, d / 2 + 0.05)); if ((seed + k) % 2) g.add(boxB(0.3, 1.1, 0.04, M(['#3a6a8a', '#8a3a2a', '#3a7a4a'][k % 3]), wx - 0.6, wy, d / 2 + 0.05)); }
    return g;
  }
  const houses = [[24, 10, 5, 4.5, 1, -1.57, 1, { roof: '#7a4a3a' }], [27, -9, 6, 5, 2, -1.57, 2], [33, 4, 5, 5, 2, -1.4, 3], [36, -14, 7, 5, 2, -1.7, 4], [42, 14, 6, 5, 2, -1.6, 5], [46, -4, 9, 6, 3, -1.57, 6, { roof: '#6a3a3a' }],
    [52, 10, 5, 4.5, 2, -1.3, 7], [55, -16, 6, 5, 2, -1.8, 8], [60, 20, 5, 5, 1, -1.2, 9], [64, -8, 6, 5, 2, -1.5, 10], [70, 6, 7, 5, 2, -1.6, 11], [74, -20, 5, 5, 2, -1.9, 12], [80, 14, 6, 5, 2, -1.4, 13], [84, -6, 5, 4, 1, -1.6, 14],
    [30, 24, 5, 4, 1, -2.2, 15], [38, 30, 6, 5, 2, -2.4, 16], [48, 34, 5, 5, 2, -2.0, 17], [32, -26, 6, 5, 2, -0.9, 18], [44, -30, 5, 4, 1, -1.2, 19], [58, -34, 6, 5, 2, -1.0, 20]];
  houses.forEach(h => house(...h));
  // the mayor's hall (bigger, with a balcony and a flag) and the merchant's market cart
  const hall = house(46, -4, 9, 6, 3, -1.57, 6, { roof: '#6a3a3a' });
  hall.add(boxB(9.2, 0.6, 0.12, M(signTex('TOWN HALL', { w: 1024, h: 120, bg: '#2a3a6a', fg: '#f3e2a8', seed: 5, font: 'bold 84px DejaVu Serif' })), 0, 3.0, 3.08));
  const flag = mesh(new THREE.PlaneGeometry(1.6, 1.0, 8, 4), M('#c93a32', { side: THREE.DoubleSide, rough: 0.8 }), 0.8, 10.6, 0); hall.add(cyl(0.05, 0.05, 3, M('#ddd'), 0, 9.0, 0)); hall.add(flag);
  // roads (dirt with ruts) from the bridgehead into the village
  const roadT = canvasTex('dirtroad', 512, 512, (c, w) => { const rr = rng(4); c.fillStyle = '#8a7258'; c.fillRect(0, 0, w, w); strokes(c, 0, 0, w, w, '#5a4630', 600, rr, 0.12, 30); strokes(c, 0, 0, w, w, '#c8b08a', 300, rr, 0.08, 30); c.fillStyle = 'rgba(70,55,40,0.5)'; c.fillRect(w * 0.28, 0, w * 0.06, w); c.fillRect(w * 0.66, 0, w * 0.06, w); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${rr() < 0.5 ? '200,190,170' : '60,50,40'},0.6)`; c.beginPath(); c.arc(rr() * w, rr() * w, 1 + rr() * 3, 0, 7); c.fill(); } }); roadT.repeat.set(1, 20);
  const road = add(mesh(new THREE.PlaneGeometry(4.2, 80), M(roadT, { rough: 0.95 }), 56, 0.06, 0, { rot: [-Math.PI / 2, 0, Math.PI / 2], cast: false })); road.userData.ink = false;
  const roadW = add(mesh(new THREE.PlaneGeometry(4.2, 120), M(roadT, { rough: 0.95 }), -78, 0.06, 0, { rot: [-Math.PI / 2, 0, Math.PI / 2], cast: false })); roadW.userData.ink = false; roadW.position.y = ground(-78, 0) + 0.08;
  // the bridgehead square: the accident board, the keeper's workbench, a lamp post, crates
  const boardCanvas = document.createElement('canvas'); boardCanvas.width = 640; boardCanvas.height = 800; const bctx = boardCanvas.getContext('2d'); const boardTex = new THREE.CanvasTexture(boardCanvas); boardTex.colorSpace = THREE.SRGBColorSpace;
  function setBoard(lines, chalk = '#f6f2e6') { const c = bctx, w = 640, h = 800; c.fillStyle = '#2c3a30'; c.fillRect(0, 0, w, h); const rr = rng(3); for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(255,255,255,0.03)'; c.fillRect(rr() * w, rr() * h, 30, 2); }
    c.fillStyle = '#e8b33c'; c.font = 'bold 54px DejaVu Sans'; c.textAlign = 'center'; c.fillText('CARTS LOST', w / 2, 90); c.fillStyle = chalk; lines.forEach((l, i) => { c.font = `bold ${l.size || 60}px DejaVu Sans`; c.fillText(l.t, w / 2, 190 + i * 130); }); c.strokeStyle = '#7a5a3a'; c.lineWidth = 30; c.strokeRect(0, 0, w, h); boardTex.needsUpdate = true; }
  setBoard([{ t: 'WEEK 1: _' }]);
  const boardG = new THREE.Group(); boardG.position.set(19.6, 0, -4.2); boardG.rotation.y = -1.25; add(boardG);
  boardG.add(boxB(1.6, 2.0, 0.1, M(boardTex, { rough: 0.8 }), 0, 0.9, 0)); for (const x of [-0.75, 0.75]) boardG.add(boxB(0.12, 2.9, 0.12, M('#5a3a22'), x, 0, -0.08));
  const bench = new THREE.Group(); bench.position.set(22.5, 0, 6.5); add(bench); bench.add(boxB(2.2, 0.08, 0.8, M(planks(45, { base: '#8a5a2b', n: 3 })), 0, 0.9, 0)); for (const [x, z] of [[-1, -0.3], [1, -0.3], [-1, 0.3], [1, 0.3]]) bench.add(boxB(0.08, 0.9, 0.08, M('#5a3a22'), x, 0, z));
  bench.add(boxB(0.5, 0.25, 0.3, M('#6a6e78', { metal: 0.6, rough: 0.4 }), 0.6, 0.98, 0)); bench.add(cyl(0.03, 0.03, 0.4, M('#3a3a40', { metal: 0.7 }), -0.4, 0.98, 0.1, { rot: [0, 0, Math.PI / 2] }));
  for (let i = 0; i < 5; i++) add(boxB(0.6, 0.5, 0.6, M(planks(46 + i, { base: ['#b88a5a', '#a87a4a'][i % 2], n: 3 })), 25 + (i % 3) * 0.7, (i > 2 ? 0.5 : 0), 9 + Math.floor(i / 3) * 0.1, { rot: [0, r() * 0.5, 0] }));
  const lamp = new THREE.Group(); lamp.position.set(18.6, 0, 2.8); add(lamp); lamp.add(cyl(0.06, 0.09, 3.2, M('#1f2a24', { metal: 0.5 }), 0, 0, 0)); lamp.add(boxB(0.34, 0.45, 0.34, M('#ffe0a0', { emissive: '#ffc070', ei: 2.5 }), 0, 3.2, 0, { cast: false })); lamp.add(boxB(0.42, 0.08, 0.42, M('#1f2a24'), 0, 3.65, 0));
  const lampL = new THREE.PointLight('#ffc070', 2.0, 7, 2); lampL.position.set(18.6, 3.4, 2.8); add(lampL);
  // signs (shot 31) and the merchant's cart
  const safeSign = new THREE.Group(); safeSign.position.set(19.2, 0, 3.8); safeSign.rotation.y = -1.9; add(safeSign);
  safeSign.add(boxB(2.4, 0.9, 0.08, M(signTex('SAFEST BRIDGE', { w: 900, h: 340, bg: '#f3e8cc', fg: '#2a3a6a', seed: 8, font: 'bold 110px DejaVu Serif', sub: 'IN THE WORLD', border: '#c93a32' })), 0, 1.4, 0)); for (const x of [-1, 1]) safeSign.add(boxB(0.1, 1.9, 0.1, M('#5a3a22'), x, 0, -0.06)); safeSign.visible = false;
  // ---------- carts and mules (3D props) ----------
  function makeCart(color, seed) {
    const g = new THREE.Group(); const rr = rng(seed); const wood = M(planks(700 + seed, { base: color, n: 4 }), { rough: 0.7 });
    const body = new THREE.Group(); g.add(body); body.add(boxB(1.5, 0.12, 2.0, wood, 0, 0.75, 0)); for (const x of [-0.75, 0.75]) body.add(boxB(0.08, 0.5, 2.0, wood, x, 0.87, 0)); body.add(boxB(1.5, 0.5, 0.08, wood, 0, 0.87, -1.0)); body.add(boxB(1.5, 0.5, 0.08, wood, 0, 0.87, 1.0));
    for (let i = 0; i < 3; i++) body.add(boxB(0.5 + rr() * 0.3, 0.4, 0.5, M(['#c8a46a', '#d8c8a0', '#a8c070'][i]), (rr() - 0.5) * 0.6, 0.87, -0.5 + i * 0.5)); // goods
    const wheels = []; for (const x of [-0.85, 0.85]) { const w = new THREE.Group(); w.position.set(x, 0.6, 0.1); const t = mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 24), M('#3a2a1c', { rough: 0.6 }), 0, 0, 0, { rot: [0, Math.PI / 2, 0] }); w.add(t); for (let k = 0; k < 6; k++) w.add(box(0.05, 1.05, 0.05, M('#5a3a22'), 0, 0, 0, { rot: [k * Math.PI / 6, 0, 0] })); g.add(w); wheels.push(w); }
    for (const x of [-0.45, 0.45]) g.add(box(0.07, 0.07, 1.8, wood, x, 0.85, 1.9)); // shafts
    // the mule: body, legs, neck, head, ears, tail (stylised, ink outlined like a prop)
    const mule = new THREE.Group(); mule.position.set(0, 0, 2.6); g.add(mule); const fur = M(['#7a6a5a', '#8a7058', '#6a5a4e'][seed % 3], { rough: 0.85 });
    const torso = sph(0.45, fur, 0, 1.15, 0); torso.scale.set(0.85, 0.9, 1.55); mule.add(torso);
    const legs = []; for (const [x, z] of [[-0.22, 0.45], [0.22, 0.45], [-0.22, -0.45], [0.22, -0.45]]) { const l = new THREE.Group(); l.position.set(x, 1.0, z); l.add(cyl(0.06, 0.07, 1.0, fur, 0, -1.0, 0)); l.add(cyl(0.08, 0.09, 0.1, M('#2a2018'), 0, -1.0, 0)); mule.add(l); legs.push(l); }
    const neck = cyl(0.17, 0.24, 0.7, fur, 0, 1.25, 0.6); neck.rotation.x = 0.7; mule.add(neck); const head = sph(0.22, fur, 0, 1.75, 0.95); head.scale.set(0.8, 0.85, 1.5); mule.add(head);
    for (const x of [-0.1, 0.1]) { const e = mesh(new THREE.ConeGeometry(0.06, 0.4, 6), fur, x, 2.0, 0.85); e.rotation.z = x * 2; mule.add(e); }
    mule.add(sph(0.025, M('#111'), -0.15, 1.82, 1.1)); mule.add(sph(0.025, M('#111'), 0.15, 1.82, 1.1)); const tail = cyl(0.03, 0.04, 0.6, fur, 0, 1.0, -0.75); tail.rotation.x = -0.3; mule.add(tail);
    // reins from the mule's head back to the driver's seat
    const reinPts = [new THREE.Vector3(0, 1.7, 3.6), new THREE.Vector3(0, 1.3, 2.0), new THREE.Vector3(0, 1.15, 0.9)];
    const reins = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(reinPts), 12, 0.012, 4), M('#4a2a1a'), 0, 0, 0); g.add(reins);
    g.userData = { wheels, legs, mule, body, tail };
    return g;
  }
  const carts = [makeCart('#a8794a', 1), makeCart('#8a5a3a', 2), makeCart('#b88a5a', 3), makeCart('#7a5a3a', 4)]; carts.forEach(c => { c.visible = false; add(c); });
  function poseCart(c, x, z, heading, dist, fall) { // heading: angle the cart faces; dist: metres travelled (wheel roll); fall: optional tumble
    c.visible = true; c.position.set(x, fall ? fall.y : Math.max(0, ground(x, z)) * 0, z); c.rotation.set(fall ? fall.rx : 0, heading, fall ? fall.rz : 0);
    c.userData.wheels.forEach(w => (w.rotation.x = dist / 0.55)); c.userData.legs.forEach((l, i) => (l.rotation.x = Math.sin(dist * 2.6 + (i % 2 ? Math.PI : 0) + (i > 1 ? 1.2 : 0)) * 0.35)); c.userData.tail.rotation.z = Math.sin(dist * 3) * 0.2; }
  // ---------- the railed bridge down the canyon (z = -180), always fully railed ----------
  const bridge2 = bridge.clone(true); bridge2.position.set(CZ(-180), 0, -180); bridge2.scale.set((HW(-180) * 2 + 2) / deckL, 1, 1); bridge2.position.y = ground(CZ(-180) + HW(-180) + 6, -180) - 0.2; add(bridge2);
  const cart2 = makeCart('#9a6a3a', 9); add(cart2); cart2.visible = false;
  // ---------- the frost pond above the village (ice example) ----------
  const ice = add(mesh(new THREE.CircleGeometry(8.5, 48), new THREE.MeshPhysicalMaterial({ color: '#cfe6f2', roughness: 0.08, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.05 }), 62, 0.18, 48, { rot: [-Math.PI / 2, 0, 0], cast: false })); ice.userData.ink = false;
  const frostT = canvasTex('frostrim', 512, 512, (c, w) => { const rr = rng(6); c.clearRect(0, 0, w, w); for (let i = 0; i < 2500; i++) { const a = rr() * Math.PI * 2, d = w * (0.33 + rr() * 0.17); c.fillStyle = `rgba(240,248,255,${0.3 + rr() * 0.5})`; c.fillRect(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d, 2 + rr() * 3, 2 + rr() * 3); } for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1; c.beginPath(); const x = w / 2 + (rr() - 0.5) * w * 0.5, y = w / 2 + (rr() - 0.5) * w * 0.5; c.moveTo(x, y); c.lineTo(x + (rr() - 0.5) * 60, y + (rr() - 0.5) * 60); c.stroke(); } });
  const frost = add(plane(22, 22, new THREE.MeshStandardMaterial({ map: frostT, transparent: true, depthWrite: false, roughness: 0.6 }), 62, 0.2, 48, { rot: [-Math.PI / 2, 0, 0] })); frost.userData.fx = true;
  for (let i = 0; i < 60; i++) { const a = r() * Math.PI * 2, d = 8.6 + r() * 1.5; const reed = cyl(0.015, 0.02, 0.8 + r() * 0.7, M(['#8a8a5a', '#a89a6a', '#6a7a4a'][i % 3]), 62 + Math.cos(a) * d, 0.1, 48 + Math.sin(a) * d); reed.rotation.set((r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3); add(reed); }
  for (let i = 0; i < 12; i++) { const a = r() * Math.PI * 2, d = 9.5 + r() * 2; const rk = sph(0.3 + r() * 0.4, M('#8a8680', { rough: 0.95 }), 62 + Math.cos(a) * d, 0.1, 48 + Math.sin(a) * d); rk.scale.y = 0.6; rk.userData.ink = false; add(rk); }
  // ---------- light: low dawn sun from the east, sky fill, lamp ----------
  const sun = new THREE.DirectionalLight('#ffc890', 3.8); add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.04;
  const hemi = new THREE.HemisphereLight('#9aa8e0', '#7a5a5a', 0.7); add(hemi);
  // the shadow camera follows the shot (focus point + size), set by the shot each frame
  function aimSun(target, size) { sun.target.position.set(...target); sun.position.copy(sun.target.position).add(sunDir.clone().multiplyScalar(220)); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 20, far: 600 }); sun.shadow.camera.updateProjectionMatrix(); }
  aimSun([0, 0, 0], 40);
  const state = {};
  const world = { scene: S, sun, sunDir, practicals: [{ pos: new THREE.Vector3(18.6, 3.4, 2.8), color: '#ffc070', range: 4, amt: 0.4 }], state, aimSun, railings, pileParts, loose, carts, poseCart, makeCart, cart2, bridge, bridge2, setBoard, safeSign, flag, ground, CZ, HW,
    charLight: { key: '#ffe0b8', shade: '#5a6aa0', shadeAmt: 0.42 },
    update(t) { flag.rotation.y = Math.sin(t * 2.1) * 0.15; const p = flag.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(t * 5 + x * 3) * 0.08 * (x + 0.8)); } p.needsUpdate = true;
      clouds.forEach(({ cl, a, d }, i) => { const aa = a + t * 0.002; cl.position.x = Math.sin(aa) * d; cl.position.z = Math.cos(aa) * d; cl.lookAt(0, cl.position.y, 0); });
      mists.forEach((m, i) => { m.position.x = CZ(m.position.z) + Math.sin(t * 0.1 + i) * 2; m.material.opacity = 0.5 + 0.3 * Math.sin(t * 0.2 + i); }); },
    // railings: n sections still standing per side counted from the east (n = 16 = all)
    setRailings(standing, side = null) { railings.forEach((rl, i) => { const k = i % 16; rl.g.visible = 16 - k <= standing; }); },
  };
  return world;
}
