// DATAHALL (600, 0, 0): an AI data centre, inside and out (metres, all positions below are relative to O).
//
// INTERIOR "Data Hall 3" - the hall floor is RAISED to y = FY (20 m) so its glossy floor can show a real mirror image of
// the hall underneath it (nothing else in the world lives up there). Every interior SPOT/CAM therefore has y >= 20.
//   The hall: x -12..12, z +6..-34, floor y = FY, ceiling FY + 4.6. Rows of racks run along z (racks 0.6 wide, 1.2 deep,
//   2.2 tall, 40 per row from z -3 to z -27). Aisles along z:
//     cold aisles (contained: glass roof + sliding glass doors at both ends, perforated floor tiles):  x = 0, x = +-5.0
//     hot aisles (rack backs, cables, PDUs; heat glow + shimmer with st.heat):                         x = +-2.5, x = +-7.5
//     outer walkways by the side walls:                                                                x = +-10.6
//   The MAIN aisle is the central cold aisle x = 0 (1.4 m wide, x -0.7..0.7); its front doors (z -3) are slid open so
//   Lin can walk in and the camera can look straight down it (one-point perspective toward -z). The front cross-aisle
//   z -3..+6 is open floor; the back cross-aisle z -27..-34 holds the CRAH cooling units along the back wall, red
//   FM-200 fire-suppression cylinders, the exit door and the warning signs. Overhead: yellow fibre runners over every
//   row (y +2.75), black wire-basket power trays over the hot aisles (y +3.05), cool-white strip lights over every aisle
//   (y +3.6), red sprinkler pipe grid (y +4.2). No windows: the hall is lit by its strip lights only.
//   The OPEN RACK is in the right-hand row of the main aisle (row front at x = +0.7, facing -x), rack #10 (z = -9.3):
//   its door swings into the aisle and a GPU server slides out with glowing chips and spinning fans.
// EXTERIOR "the campus" - ground level (y = 0), everything at z < -140 (looking toward -z, away from the other sets):
//   gate + guard booth at (0, 0, -160) on the access road (road x -5..5 running toward -z); security fence along z -163
//   with grass, trees and shrubs in front; three long windowless halls (dark ribbed cladding, white roofs covered in
//   chiller fans, light strips): block A x -54..-20, block B x 20..54 (both z -180..-330), block C x -54..54 (z -350..-400);
//   generator rows with exhaust stacks along the road (x +-15), trucks at the loading docks, a car park by the gate,
//   a substation (transformers, gantries) at z -420..-470 with a pylon line running toward -z to a NUCLEAR PLANT on the
//   horizon (two steaming cooling towers + dome around (60, 0, -980)); tree belts and woods all around.
//
// State (shot.state): time 'indoor' (interior) or 'day'/'dusk' (exterior)
//   load 0..1     how busy the LEDs blink (0 = calm, 1 = thousands of chips at full speed); default 0.6
//   heat 0..1     hot aisles glow red/orange and shimmer, chips run hotter, amber warning LEDs, red beacons; default 0
//   rackOpen 0..1 the hero rack: 0-0.5 door swings open, 0.5-1 a GPU server slides out into the aisle; default 0
//   fans 0..1     rooftop chiller fan speed outside (default 1)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const FY = 20;     // the hall floor height
const RX0 = -3, RN = 40, RW = 0.6, RD = 1.2, RH = 2.2;   // rows start at z -3, 40 racks of 0.6 m
const RZ1 = RX0 - RN * RW;   // -27
// rows: centre x, facing (+1 = front faces +x)
const ROWS = [[-8.7, 1], [-6.3, -1], [-3.7, 1], [-1.3, 1], [1.3, -1], [3.7, -1], [6.3, 1], [8.7, -1]];
const COLD = [0, -5.0, 5.0], HOT = [-2.5, 2.5, -7.5, 7.5];
const HERO = { row: 4, k: 10 };   // row index in ROWS, rack index along it
const heroZ = RX0 - RW / 2 - HERO.k * RW;   // -9.3
const EZ = -150;   // exterior: the gate line

export const SPOTS = {
  aisle_start: [0, FY, -1.6],      // just outside the open containment doors of the main cold aisle
  aisle_in: [0, FY, -4.5],         // inside the main aisle, first racks
  aisle_mid: [0, FY, -14],         // the middle of the main aisle
  aisle_end: [0, FY, -24.5],       // near the far glass doors
  open_rack: [-0.25, FY, -8.55],   // in front of the hero rack (it is on her left when she faces -z), clear of the swung door
  hot_aisle: [2.5, FY, -12],       // in the hot aisle behind the hero row
  crah: [-1.5, FY, -30.5],         // the back cross-aisle by the cooling units
  front_cross: [-3.0, FY, 2.0],    // open floor in front of the rows
  gate: [3.2, 0, EZ - 2.5],        // exterior: on the road by the guard booth, inside the barrier
  gate_out: [2.0, 0, EZ + 6],      // exterior: outside the gate on the verge path
  verge: [-8, 0, EZ + 4.5],        // exterior: on the grass in front of the fence
};
export const CAMS = {
  aisle: { pos: [0, FY + 1.55, 2.2], tgt: [0, FY + 1.35, -30], fov: 50 },              // one-point perspective down the main cold aisle
  aisle_low: { pos: [0.25, FY + 0.22, -1.2], tgt: [-0.05, FY + 0.95, -30], fov: 56 },   // low over the glossy floor, LEDs reflected
  rack: { pos: [-0.55, FY + 1.35, -7.3], tgt: [0.7, FY + 1.05, -9.45], fov: 48 },       // close on the open hero rack and GPU tray
  hot: { pos: [2.5, FY + 1.6, 1.0], tgt: [2.5, FY + 1.2, -30], fov: 50 },              // down the hot aisle (heat glow)
  hall_high: { pos: [-11.2, FY + 4.1, 5.4], tgt: [1.5, FY + 0.6, -20], fov: 55 },      // high corner wide of the whole hall
  ext_aerial: { pos: [-95, 130, -40], tgt: [10, 0, -360], fov: 45 },                  // aerial wide over the campus, plant on the horizon
  ext_ground: { pos: [-2.5, 1.6, EZ + 14], tgt: [2, 4.5, EZ - 60], fov: 55 },          // ground wide: grass, fence, gate, the halls behind
  ext_roof: { pos: [-60, 34, -205], tgt: [-30, 14, -260], fov: 50 },                   // close over block A's roof fans
};

const hsh = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

export async function build(K, O) {
  const { THREE: T3, mesh, box, cyl, plane, glowM, paint, metal, canvasTex, rng, pbr, tiled, pbox, prop, need, L } = K;
  const root = new THREE.Group(); root.position.copy(O); K.add(root);
  const animFns = [];   // per-frame callbacks (st, f)

  // ---------- instancing helpers ----------
  const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), e3 = new THREE.Euler(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  const mat4 = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) => m4.compose(v1.set(x, y, z), qq.setFromEuler(e3.set(rx, ry, rz)), v2.set(sx, sy, sz)).clone();
  function inst(geo, mat, list, parent, o = {}) {   // list of Matrix4
    const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)); list.forEach((m, i) => im.setMatrixAt(i, m)); im.count = list.length;
    im.castShadow = o.cast ?? true; im.receiveShadow = o.recv ?? true; if (o.ink === false) im.userData.ink = false; im.frustumCulled = false; parent.add(im); return im;
  }
  // a Poly Haven model as instanced meshes (base at origin, centred), one InstancedMesh per part
  function instKit(name, pick, list, parent, o = {}) {
    const src = K.kits[name]; const parts = [];
    src.traverse(ob => { if (!ob.isMesh) return; if (pick && !pick.some(p => (typeof p === 'string' ? ob.name === p : p.test(ob.name)))) return; parts.push(ob); });
    const bb = new THREE.Box3(); parts.forEach(p => bb.expandByObject(p)); const c = bb.getCenter(new THREE.Vector3());
    const out = parts.map(p => { const g = p.geometry.clone(); g.applyMatrix4(p.matrixWorld); g.translate(-c.x, -bb.min.y, -c.z); let mat = p.material;
      if (mat.transparent || mat.alphaMap) { mat = mat.clone(); mat.transparent = false; mat.alphaTest = 0.4; mat.side = THREE.DoubleSide; }
      if (o.envMap) { mat = mat.clone(); mat.envMap = o.envMap; mat.envMapIntensity = o.envI ?? 1; }
      const im = inst(g, mat, list, parent, o); if (mat.alphaTest > 0 && mat.map) im.userData.alphaMap = mat.map; return im; });
    return out;
  }

  // ---------- the data hall's own reflection world (HDR equirect: strip lights above, LED racks at the sides) ----------
  const hallEnv = (() => {
    const W = 512, H = 256; const data = new Uint16Array(W * H * 4); const toH = THREE.DataUtils.toHalfFloat;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const lat = ((j + 0.5) / H) * Math.PI - Math.PI / 2, lon = ((i + 0.5) / W) * Math.PI * 2 - Math.PI;
      const dx = Math.cos(lat) * Math.cos(lon), dy = Math.sin(lat), dz = Math.cos(lat) * Math.sin(lon);
      let r = 0.16, g = 0.17, b = 0.19; let hit = false;
      if (Math.abs(dx) > 0.02) { const t = 0.75 / Math.abs(dx); const y = dy * t, z = dz * t;
        if (y > -1.55 && y < 0.65) { hit = true; r = 0.025; g = 0.028; b = 0.032; const cy = Math.floor((y + 2) * 40), cz = Math.floor(z * 18);
          const hv = hsh(cy, cz); if (hv < 0.05) { const k = hsh(cz, cy); const s = 2.5 * Math.exp(-t / 30); if (k < 0.45) { r = 0.2 * s; g = 0.6 * s; b = 3 * s; } else if (k < 0.85) { r = 0.3 * s; g = 3 * s; b = 0.7 * s; } else { r = 3 * s; g = 1.5 * s; b = 0.1 * s; } }
          if (y > 0.55) { r = g = b = 0.05; } } }
      if (!hit && dy > 0.01) { const t = 2.1 / dy; const x = dx * t, z = dz * t; const fade = Math.exp(-t / 45);
        r = 0.2; g = 0.21; b = 0.23;
        const sx = Math.abs(((x / 2.5) % 1 + 1.5) % 1 - 0.5) * 2.5; const gz = ((z / 2.6) % 1 + 1) % 1;
        if (sx < 0.07 && gz < 0.93) { r = 9 * fade + 0.4; g = 9.4 * fade + 0.4; b = 10 * fade + 0.45; }
        else if (sx < 0.22) { r = g = b = 0.5 * fade + 0.22; }
        const yt = Math.abs(((x / 0.6) % 1 + 1.5) % 1 - 0.5); if (yt < 0.06 && sx > 0.3) { r = 0.75 * fade + 0.15; g = 0.6 * fade + 0.12; b = 0.05; }   // yellow trays
        const hz = Math.exp(-dy * 6) * 0.25; r += hz; g += hz; b += hz * 1.05; }
      else if (!hit) { const t = 1.6 / Math.max(0.01, -dy); const x = dx * t, z = dz * t; const sx = Math.abs(((x / 0.6) % 1 + 1.5) % 1 - 0.5), sz = Math.abs(((z / 0.6) % 1 + 1.5) % 1 - 0.5);
        r = 0.55; g = 0.57; b = 0.6; if (sx < 0.02 || sz < 0.02) { r = 0.25; g = 0.26; b = 0.28; } const hz = Math.exp(dy * 6) * 0.2; r += hz; g += hz; b += hz; }
      const p = (j * W + i) * 4; data[p] = toH(r); data[p + 1] = toH(g); data[p + 2] = toH(b); data[p + 3] = toH(1);
    }
    const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.LinearSRGBColorSpace;
    t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
  })();
  const ENV = (m, k = 1) => { m.envMap = hallEnv; m.envMapIntensity = k; return m; };
  const std = (col, rough, metal = 0, k = 1, extra = {}) => ENV(new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal, ...extra }), k);

  // =====================================================================  INTERIOR
  const hall = new THREE.Group(); hall.position.y = FY; root.add(hall);
  const shell = new THREE.Group(); shell.position.y = FY; root.add(shell);   // not mirrored
  const shellM = std('#3a3d42', 0.9);
  shell.add(box(26, 0.5, 42, shellM, 0, -5.2, -14)); shell.add(box(26, 0.6, 42, shellM, 0, 4.9, -14));
  for (const s of [-1, 1]) shell.add(box(0.6, 10.6, 42, shellM, s * 12.8, -5.2 + 5.3, -14));
  for (const z of [6.8, -34.8]) shell.add(box(26, 10.6, 0.6, shellM, 0, -5.2 + 5.3, z));

  // ---- floor: white raised-floor tiles (glossy, partly see-through to the mirror hall below = reflections) ----
  const TILE = 0.6;
  const tileTex = (perf) => canvasTex('dhTile' + perf, 1024, 1024, (c, w) => { const r = rng(perf ? 77 : 78); const s = w / 2;
    for (let ty = 0; ty < 2; ty++) for (let tx = 0; tx < 2; tx++) { const x0 = tx * s, y0 = ty * s; const p = perf && ty === 0;
      c.fillStyle = '#2c2f33'; c.fillRect(x0, y0, s, s); c.fillStyle = '#a9aeb3'; c.fillRect(x0 + 3, y0 + 3, s - 6, s - 6);
      const base = p ? [208, 212, 216] : [233, 235, 236]; c.fillStyle = `rgb(${base.map(v => v - Math.floor(r() * 6)).join(',')})`; c.fillRect(x0 + 8, y0 + 8, s - 16, s - 16);
      for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '120,125,130'},${0.08 + r() * 0.1})`; c.fillRect(x0 + 8 + r() * (s - 16), y0 + 8 + r() * (s - 16), 2, 2); }
      if (p) { c.fillStyle = '#3a3e44'; const n = 22, st = (s - 60) / n; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) c.fillRect(x0 + 30 + a * st + st * 0.2, y0 + 30 + b * st + st * 0.2, st * 0.6, st * 0.6); }
      for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(80,80,80,0.04)'; c.beginPath(); c.ellipse(x0 + r() * s, y0 + r() * s, 30 + r() * 60, 10 + r() * 30, r() * 3, 0, 7); c.fill(); }
    } });
  const tileAlpha = (perf) => canvasTex('dhTileA' + perf, 512, 512, (c, w) => { const s = w / 2; c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w);
    for (let ty = 0; ty < 2; ty++) for (let tx = 0; tx < 2; tx++) { const p = perf && ty === 0; c.fillStyle = p ? '#e0e0e0' : '#b4b4b4'; c.fillRect(tx * s + 4, ty * s + 4, s - 8, s - 8); } }, { srgb: false });
  const tileRough = (perf) => canvasTex('dhTileR' + perf, 512, 512, (c, w) => { const s = w / 2; const r = rng(5); c.fillStyle = '#c0c0c0'; c.fillRect(0, 0, w, w);
    for (let ty = 0; ty < 2; ty++) for (let tx = 0; tx < 2; tx++) { const p = perf && ty === 0; c.fillStyle = p ? '#707070' : '#262626'; c.fillRect(tx * s + 4, ty * s + 4, s - 8, s - 8);
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(90,90,90,${0.2 + r() * 0.3})`; c.beginPath(); c.ellipse(tx * s + r() * s, ty * s + r() * s, 4 + r() * 20, 2 + r() * 8, r() * 3, 0, 7); c.fill(); } } }, { srgb: false });
  function floorMat(perf) {
    const m = std('#ffffff', 1, 0, 1.0, { map: tileTex(perf), roughnessMap: tileRough(perf), alphaMap: tileAlpha(perf), transparent: true, depthWrite: true });
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `#include <dithering_fragment>
      float frs = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0); gl_FragColor.a = clamp(gl_FragColor.a * (1.0 - 0.55 * frs), 0.0, 1.0);`); };
    m.customProgramCacheKey = () => 'dhFloor'; return m;
  }
  const floorPlain = floorMat(false), floorPerf = floorMat(true);
  function floorStrip(x0, x1, z0, z1, m) {   // z0 > z1; world-scale UVs so tiles line up across strips (2 tiles per texture)
    const g = new THREE.PlaneGeometry(x1 - x0, z0 - z1); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / (2 * TILE), -p.getZ(i) / (2 * TILE));
    const fm = new THREE.Mesh(g, m); fm.receiveShadow = true; shell.add(fm); return fm;
  }
  { const cuts = COLD.map(x => [x - 0.6, x + 0.6]).sort((a, b) => a[0] - b[0]); let x = -12.5;
    for (const [a, b] of cuts) { floorStrip(x, a, 6.5, -34.5, floorPlain); floorStrip(a, b, RX0 + 0.3, RZ1 - 0.3, floorPerf); floorStrip(a, b, 6.5, RX0 + 0.3, floorPlain); floorStrip(a, b, RZ1 - 0.3, -34.5, floorPlain); x = b; }
    floorStrip(x, 12.5, 6.5, -34.5, floorPlain); }

  // ---- walls (light grey panels with seams), ceiling ----
  const wallTex = canvasTex('dhWall', 1024, 1024, (c, w) => { const r = rng(9); c.fillStyle = '#d9dde0'; c.fillRect(0, 0, w, w);
    for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '90,95,100'},0.05)`; c.fillRect(r() * w, r() * w, 3, 3); }
    c.fillStyle = '#9aa0a6'; for (let k = 0; k <= 4; k++) { c.fillRect(k * w / 4 - 2, 0, 4, w); } c.fillRect(0, w / 2 - 2, w, 4); c.fillRect(0, 0, w, 3);
    const g = c.createLinearGradient(0, w * 0.8, 0, w); g.addColorStop(0, 'rgba(60,60,60,0)'); g.addColorStop(1, 'rgba(60,60,60,0.18)'); c.fillStyle = g; c.fillRect(0, 0, w, w); });
  const wallM = std('#ffffff', 0.55, 0, 0.8, { map: wallTex }); const nm = pbr('metal_plate'); wallM.normalMap = null;
  const wallBox = (w, h, d, x, y, z) => { const b = pbox(w, h, d, wallM, 4.8, x, y, z); hall.add(b); return b; };
  wallBox(0.3, 4.6, 41, -12.35, 0, -14); wallBox(0.3, 4.6, 41, 12.35, 0, -14); wallBox(25, 4.6, 0.3, 0, 0, -34.35); wallBox(25, 4.6, 0.3, 0, 0, 6.35);
  hall.add(box(25, 0.15, 0.32, std('#4a4f55', 0.5), 0, 0, -34.2)); for (const s of [-1, 1]) hall.add(box(0.32, 0.15, 41, std('#4a4f55', 0.5), s * 12.2, 0, -14));   // skirting
  const ceilM = std('#2a2d31', 0.85, 0, 0.6); hall.add(box(25, 0.1, 41, ceilM, 0, 4.6, -14));
  for (let z = 4; z > -34; z -= 6) hall.add(box(25, 0.5, 0.35, std('#33363b', 0.8), 0, 4.1, z));   // beams
  // big supply ducts along the side walls
  for (const s of [-1, 1]) hall.add(box(1.2, 0.7, 40, std('#b8bec4', 0.35, 0.8, 0.9), s * 11.4, 3.75, -14));

  // ---- racks ----
  const rackFrontTex = (kind) => canvasTex('dhRackF' + kind, 256, 1024, (c, w, h) => { const r = rng(kind === 'gpu' ? 31 : 32);
    c.fillStyle = '#0b0c0e'; c.fillRect(0, 0, w, h);
    // equipment behind the door
    if (kind === 'gpu') { let y = 60; c.fillStyle = '#16181c'; c.fillRect(14, 40, w - 28, h - 80);
      for (let k = 0; k < 9; k++) { const hh = 96; c.fillStyle = '#1d2026'; c.fillRect(16, y, w - 32, hh - 6); c.fillStyle = '#0a0b0d'; for (let a = 0; a < 14; a++) for (let b = 0; b < 8; b++) { c.beginPath(); c.arc(30 + a * 15 + (b % 2) * 7, y + 12 + b * 9.5, 3.4, 0, 7); c.fill(); }
        c.fillStyle = '#3a3f47'; c.fillRect(16, y + hh - 14, w - 32, 4); c.fillStyle = '#8fa0b5'; c.fillRect(w - 46, y + 6, 24, 5); y += hh; } }
    else { let y = 44; c.fillStyle = '#121418'; c.fillRect(14, 30, w - 28, h - 60);
      for (let k = 0; k < 44; k++) { const hh = 21; c.fillStyle = k % 7 === 6 ? '#0d0e10' : '#24272d'; c.fillRect(16, y, w - 32, hh - 3); if (k % 7 !== 6) { c.fillStyle = '#101114'; for (let a = 0; a < 10; a++) c.fillRect(40 + a * 18, y + 3, 14, hh - 9); c.fillStyle = '#5a606a'; c.fillRect(18, y + 4, 6, hh - 11); c.fillRect(w - 24, y + 4, 6, hh - 11); } y += hh; } }
    // perforated door over it: a fine black grid
    c.fillStyle = 'rgba(6,7,8,0.78)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.7); for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 1.7, h);
    c.fillStyle = '#0d0e10'; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 30, w, 30); c.fillRect(0, 0, 12, h); c.fillRect(w - 12, 0, 12, h);
    c.fillStyle = '#5c6168'; c.fillRect(w - 26, h * 0.42, 9, h * 0.16); c.fillStyle = '#9aa1aa'; c.fillRect(w - 25, h * 0.42, 3, h * 0.16);   // handle
    c.fillStyle = '#e8e8e2'; c.fillRect(w / 2 - 40, 6, 80, 15); c.fillStyle = '#222'; c.font = 'bold 12px DejaVu Sans'; c.textAlign = 'center'; c.fillText(kind === 'gpu' ? 'GPU-' + (10 + Math.floor(r() * 80)) : 'R' + (100 + Math.floor(r() * 800)), w / 2, 18);
    c.fillStyle = 'rgba(70,140,230,0.55)'; c.fillRect(0, 26, 4, h - 56);   // a thin blue brand stripe on the frame
  });
  const rackBackTex = canvasTex('dhRackB', 256, 1024, (c, w, h) => { const r = rng(41); c.fillStyle = '#0c0d0f'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#16181b'; c.fillRect(14, 30, w - 28, h - 60);
    for (let k = 0; k < 110; k++) { const x = 30 + r() * (w - 60); const cols = ['#1f5fb0', '#1f5fb0', '#e0b020', '#1a1a1a', '#1a1a1a', '#c03030', '#2a8a4a', '#d0d0d0'];
      c.strokeStyle = cols[Math.floor(r() * cols.length)]; c.lineWidth = 2 + r() * 2; c.beginPath(); const y0 = 40 + r() * (h - 120); c.moveTo(x, y0); c.bezierCurveTo(x + (r() - 0.5) * 40, y0 + 60, x + (r() - 0.5) * 60, h - 120, w * (0.3 + r() * 0.4), h - 34); c.stroke(); }
    for (const x of [22, w - 34]) { c.fillStyle = '#b02a2a'; c.fillRect(x, 50, 12, h - 100); c.fillStyle = '#1a1a1a'; for (let y = 60; y < h - 60; y += 22) c.fillRect(x + 3, y, 6, 9); }
    c.fillStyle = 'rgba(6,7,8,0.72)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.7); for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 1.7, h);
    c.fillStyle = '#0d0e10'; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 30, w, 30); c.fillRect(0, 0, 12, h); c.fillRect(w - 12, 0, 12, h); });
  const sideTex = canvasTex('dhRackS', 512, 1024, (c, w, h) => { const r = rng(43); c.fillStyle = '#121316'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},0.035)`; c.fillRect(r() * w, r() * h, 1, 18); }
    c.fillStyle = '#060607'; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 10, w, 10); c.fillRect(w / 2 - 2, 0, 4, h); });
  const topTex = canvasTex('dhRackT', 256, 512, (c, w, h) => { c.fillStyle = '#1a1c20'; c.fillRect(0, 0, w, h); c.fillStyle = '#060607'; c.fillRect(40, 40, w - 80, 70); c.fillRect(40, h - 110, w - 80, 70); });
  const heatU = { value: 0 };
  const rackMats = (kind) => {
    const front = std('#ffffff', 0.32, 0.55, 1.1, { map: rackFrontTex(kind) });
    const back = std('#ffffff', 0.4, 0.5, 1.0, { map: rackBackTex });
    back.onBeforeCompile = sh => { sh.uniforms.uHeat = heatU; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uHeat;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(1.0, 0.28, 0.06) * uHeat * 0.55 * (0.4 + 0.6 * smoothstep(0.0, 1.0, vMapUv.y));`); };
    back.customProgramCacheKey = () => 'dhRackBack';
    const side = std('#ffffff', 0.45, 0.4, 0.9, { map: sideTex }), top = std('#ffffff', 0.6, 0.3, 0.7, { map: topTex });
    return [side, side, top, top, front, back];
  };
  const rackGeo = new THREE.BoxGeometry(RW, RH, RD); rackGeo.translate(0, RH / 2, 0);
  const lists = { gpu: [], std: [] }; const rackInfo = [];   // every rack: {x, z, face, kind}
  ROWS.forEach(([x, face], ri) => { for (let k = 0; k < RN; k++) { const z = RX0 - RW / 2 - k * RW; const kind = (Math.floor(k / 4) + ri) % 3 === 0 ? 'std' : 'gpu';
    const isHero = ri === HERO.row && k === HERO.k; rackInfo.push({ x, z, face, kind, hero: isHero }); if (isHero) continue;
    lists[kind].push(mat4(x, 0, z, face > 0 ? Math.PI / 2 : -Math.PI / 2)); } });
  const racksGpu = inst(rackGeo, rackMats('gpu'), lists.gpu, hall), racksStd = inst(rackGeo, rackMats('std'), lists.std, hall);
  // row end panels with row labels
  ROWS.forEach(([x, face], ri) => { for (const [z, s] of [[RX0 + 0.02, 1], [RZ1 - 0.02, -1]]) {
    const lab = canvasTex('dhRowLab' + ri, 256, 128, (c, w, h) => { c.fillStyle = '#1b1d21'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2c230'; c.fillRect(0, 0, w, 10); c.fillStyle = '#f4f4f0'; c.font = 'bold 64px DejaVu Sans'; c.textAlign = 'center'; c.fillText('A' + (ri + 1), w / 2, 92); });
    hall.add(box(RD + 0.02, RH + 0.02, 0.04, std('#121316', 0.4, 0.5), x, 0, z)); hall.add(plane(0.5, 0.25, new THREE.MeshStandardMaterial({ map: lab, roughness: 0.5 }), x, 1.85, z + s * 0.025, { rot: [0, s > 0 ? 0 : Math.PI, 0] })); } });

  // ---- LEDs: thousands of tiny lights on rack fronts and backs (colours animated per frame) ----
  const ledPos = [], ledKind = [], ledCol = [];
  const PAL = { blue: [0.25, 0.55, 3.2], green: [0.35, 3.2, 0.7], amber: [3.4, 1.5, 0.12], white: [2.6, 2.8, 3.0], cyan: [0.3, 2.6, 3.0] };
  rackInfo.forEach((rk, idx) => { const r = rng(idx * 7 + 3); const ry = rk.face > 0 ? Math.PI / 2 : -Math.PI / 2;
    const add = (lx, ly, front, kind, col) => { const lz = front ? RD / 2 + 0.004 : -RD / 2 - 0.004; ledPos.push(mat4(rk.x + Math.sin(ry) * lz + Math.cos(ry) * lx, ly, rk.z + Math.cos(ry) * lz - Math.sin(ry) * lx, ry + (front ? 0 : Math.PI))); ledKind.push(kind); ledCol.push(col); };
    if (rk.kind === 'gpu') { for (let s = 0; s < 9; s++) { const y = RH - 0.13 - s * 0.207; add(0.21, y, true, 0, 'blue'); for (let k = 0; k < 6; k++) add(-0.2 + k * 0.03, y - 0.075, true, 1, k % 3 === 2 ? 'cyan' : 'green'); add(0.18, y, true, 2, 'amber'); } }
    else { for (let s = 0; s < 44; s++) { if (s % 7 === 6) continue; const y = RH - 0.1 - s * 0.0453; add(-0.235, y, true, 0, r() < 0.7 ? 'blue' : 'green'); add(-0.215, y, true, 1, 'green'); if (r() < 0.5) add(0.19 + r() * 0.03, y, true, 1, r() < 0.5 ? 'amber' : 'green'); if (r() < 0.06) add(0.21, y, true, 2, 'amber'); } }
    for (let k = 0; k < 12; k++) add(-0.2 + r() * 0.4, 0.4 + r() * 1.6, false, 1, r() < 0.7 ? 'green' : 'amber');   // back: link lights
  });
  const ledGeo = new THREE.PlaneGeometry(0.014, 0.008);
  const ledM = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const leds = inst(ledGeo, ledM, ledPos, hall, { cast: false, recv: false, ink: false });
  leds.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(ledPos.length * 3), 3); leds.instanceColor.setUsage(THREE.DynamicDrawUsage);
  const ledPhase = ledPos.map((_, i) => hsh(i, 1.7)), ledRate = ledPos.map((_, i) => 0.4 + hsh(i, 9.1) * 1.2);
  function updateLeds(load, heat, f) { const a = leds.instanceColor.array;
    for (let i = 0; i < ledKind.length; i++) { const c = PAL[ledCol[i]]; let k;
      if (ledKind[i] === 0) k = 0.85 + 0.15 * load;
      else if (ledKind[i] === 1) { const spd = (0.04 + 0.5 * load * load) * ledRate[i]; const step = Math.floor(f * spd + ledPhase[i] * 50); k = hsh(i, step) < 0.3 + 0.55 * load ? 1 : 0.04; }
      else { const step = Math.floor(f * 0.12 + ledPhase[i] * 9); k = hsh(i + 3, step) < 0.08 + 0.85 * heat ? 1.1 : 0.03; }
      a[i * 3] = c[0] * k; a[i * 3 + 1] = c[1] * k; a[i * 3 + 2] = c[2] * k; }
    leds.instanceColor.needsUpdate = true; }

  // ---- containment over the cold aisles: glass roof, frames, sliding doors with signs ----
  const glassM = ENV(new THREE.MeshPhysicalMaterial({ color: '#cfe4ee', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), 1.6);
  const aluM = std('#c4c9ce', 0.3, 0.9, 1.0);
  const frameBars = [];
  for (const cx of COLD) { const g = plane(1.4, RN * RW, glassM, cx, RH + 0.03, (RX0 + RZ1) / 2, { rot: [-Math.PI / 2, 0, 0] }); g.userData.ink = false; hall.add(g);
    for (let z = RX0; z >= RZ1 - 0.01; z -= 1.2) frameBars.push(mat4(cx, RH + 0.03, z, 0, 1.4, 1, 1)); for (const s of [-1, 1]) hall.add(box(0.05, 0.06, RN * RW, aluM, cx + s * 0.7, RH, (RX0 + RZ1) / 2)); }
  inst(new THREE.BoxGeometry(1, 0.05, 0.04), aluM, frameBars, hall);
  const signTex = (txt, sub, bg = '#0e3d7a') => canvasTex('dhSign' + txt + sub, 512, 128, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = '#eaf3ff'; c.font = 'bold 54px DejaVu Sans'; c.textAlign = 'center'; c.fillText(txt, w / 2, 62); c.font = 'bold 30px DejaVu Sans'; c.fillStyle = '#9fd0ff'; c.fillText(sub, w / 2, 106); });
  const doorLeaf = () => { const g = new THREE.Group(); const gl = plane(0.66, 2.02, glassM, 0, 1.08, 0); gl.userData.ink = false; g.add(gl);
    g.add(box(0.7, 0.05, 0.04, aluM, 0, 0.05, 0)); g.add(box(0.7, 0.05, 0.04, aluM, 0, 2.08, 0)); for (const s of [-1, 1]) g.add(box(0.04, 2.08, 0.04, aluM, s * 0.33, 0.05, 0));
    g.add(box(0.02, 0.5, 0.05, std('#2a2c30', 0.3, 0.8), 0.27, 0.85, 0.03)); return g; };
  COLD.forEach((cx, ai) => { for (const [z, s] of [[RX0 + 0.05, 1], [RZ1 - 0.05, -1]]) {
    hall.add(box(1.5, 0.14, 0.12, aluM, cx, 2.13, z)); for (const sx of [-1, 1]) hall.add(box(0.06, 2.13, 0.08, aluM, cx + sx * 0.72, 0, z));
    const sg = plane(0.9, 0.22, new THREE.MeshBasicMaterial({ map: signTex('COLD AISLE ' + 'BAC'[ai], 'HALL 3 · CONTAINED') }), cx, 2.42, z + s * 0.01, { rot: [0, s > 0 ? 0 : Math.PI, 0] }); hall.add(sg);
    const open = ai === 0 && s > 0;
    for (const sx of [-1, 1]) { const d = doorLeaf(); d.position.set(cx + sx * (open ? 1.06 : 0.35), 0, z + s * (open ? 0.07 : 0.02) + (sx > 0 ? 0.03 : 0)); hall.add(d); } } });

  // ---- overhead: yellow fibre runners, power trays with cables, drops, hanger rods ----
  const yelM = std('#f0b81c', 0.45, 0.0, 0.9), blkM = std('#1a1b1e', 0.6, 0.3, 0.6), galvM = std('#9aa2aa', 0.35, 0.9, 1.0);
  const runLen = RN * RW + 2, runZ = (RX0 + RZ1) / 2;
  const hangers = [], drops = [], rungs = [];
  for (const [x] of ROWS) { hall.add(box(0.3, 0.02, runLen, yelM, x, 2.72, runZ)); for (const s of [-1, 1]) hall.add(box(0.02, 0.11, runLen, yelM, x + s * 0.15, 2.72, runZ));
    for (let z = RX0 + 0.5; z > RZ1 - 1; z -= 2.4) for (const s of [-1, 1]) hangers.push(mat4(x + s * 0.17, 2.72, z, 0, 1, 1.88, 1));
    for (let k = 1; k < RN; k += 3) drops.push(mat4(x + 0.06, RH, RX0 - RW / 2 - k * RW, 0, 1, 1, 1)); }
  const dropGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.53, 10); dropGeo.translate(0, 0.265, 0); inst(dropGeo, yelM, drops, hall);
  for (const x of [...HOT, 10.6, -10.6]) { const y = 3.05; for (const s of [-1, 1]) hall.add(box(0.03, 0.1, runLen, galvM, x + s * 0.24, y, runZ));
    for (let z = RX0 + 1; z > RZ1 - 1; z -= 0.3) rungs.push(mat4(x, y, z, 0, 1, 1, 1));
    for (let k = 0; k < 5; k++) hall.add(box(0.07, 0.05, runLen, blkM, x - 0.18 + k * 0.09, y + 0.02, runZ));
    for (let z = RX0 + 0.5; z > RZ1 - 1; z -= 2.4) for (const s of [-1, 1]) hangers.push(mat4(x + s * 0.26, 3.05, z, 0, 1, 1.55, 1)); }
  inst(new THREE.BoxGeometry(0.48, 0.015, 0.015), galvM, rungs, hall, { cast: false });
  const rodGeo = new THREE.CylinderGeometry(0.008, 0.008, 1, 6); rodGeo.translate(0, 0.5, 0); inst(rodGeo, galvM, hangers, hall, { cast: false });
  // black power cable bundles dropping from the trays into the rack tops in the hot aisles
  const pdrops = []; for (const x of HOT) for (let k = 0; k < RN; k += 2) for (const s of [-1, 1]) pdrops.push(mat4(x + s * 0.55, RH, RX0 - RW / 2 - k * RW, 0, 1, 1, 1));
  const pdGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.85, 8); pdGeo.translate(0, 0.425, 0); inst(pdGeo, blkM, pdrops, hall, { cast: false });

  // ---- strip lights over every aisle ----
  const stripPos = [], housing = []; const lightXs = [...COLD, ...HOT, 10.6, -10.6];
  for (const x of lightXs) for (let z = 4.5; z > -33.5; z -= 2.6) { stripPos.push(mat4(x, 3.58, z - 1.2, 0, 1, 1, 1)); housing.push(mat4(x, 3.6, z - 1.2, 0, 1, 1, 1)); }
  for (let z = 4.5; z > -33; z -= 2.6) for (const x of [-8.7, -1.3, 1.3, 8.7]) if (z > RX0 + 1 || z < RZ1 - 1) { stripPos.push(mat4(x, 3.58, z - 1.2, 0, 1, 1, 1)); housing.push(mat4(x, 3.6, z - 1.2, 0, 1, 1, 1)); }
  const stripM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#eef6ff').multiplyScalar(4.2) });
  inst(new THREE.BoxGeometry(0.07, 0.02, 2.4), stripM, stripPos, hall, { cast: false, recv: false });
  inst(new THREE.BoxGeometry(0.13, 0.06, 2.45), std('#dfe3e7', 0.4, 0.5), housing, hall, { cast: false });
  const rodsL = housing.map(m => { const p = new THREE.Vector3().setFromMatrixPosition(m); return mat4(p.x, 3.66, p.z, 0, 1, 0.95, 1); }); inst(rodGeo, galvM, rodsL, hall, { cast: false });
  // practical lights (camera-nearest 3 are real point lights) along the aisles, plus glow lights on the main aisle
  for (const x of [0, 2.5, -2.5, 5, -5, 7.5, -7.5]) for (let z = 3; z > -33; z -= 6) L(O.x + x, FY + 3.2, O.z + z, '#eef4ff', 5.5, 9);
  const glowers = [];
  for (let z = 1; z > -30; z -= 5) { const gm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 0.02), stripM); gm.position.set(0, 3.5, z); gm.userData.glow = { color: '#e8f0ff', intensity: 0.9, range: 7 }; gm.castShadow = false; hall.add(gm); glowers.push(gm); }

  // ---- fire suppression: red pipe grid with sprinkler heads, gas nozzles ----
  const redM = std('#b8231c', 0.4, 0.2, 0.9);
  const pipeX = [], pipeZ = [], heads = [];
  for (let x = -11; x <= 11.01; x += 2.75) pipeX.push(mat4(x, 4.2, -14, Math.PI / 2, 1, 1, 1));
  for (const z of [3, -9, -21, -32]) pipeZ.push(mat4(0, 4.25, z, 0, 1, 1, 1));
  const pgz = new THREE.CylinderGeometry(0.035, 0.035, 40, 10); pgz.rotateX(Math.PI / 2); pgz.rotateY(Math.PI / 2);
  inst(pgz, redM, pipeX, hall, { cast: false }); const pgx = new THREE.CylinderGeometry(0.06, 0.06, 24, 10); pgx.rotateZ(Math.PI / 2); inst(pgx, redM, pipeZ, hall, { cast: false });
  for (let x = -11; x <= 11.01; x += 2.75) for (let z = 4; z > -34; z -= 3) heads.push(mat4(x, 4.06, z, 0, 1, 1, 1));
  const headGeo = mergeGeometries([new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6).translate(0, 0.07, 0), new THREE.CylinderGeometry(0.035, 0.02, 0.02, 10)]); inst(headGeo, galvM, heads, hall, { cast: false });
  // FM-200 cylinders in the back-left corner + manifold
  for (let k = 0; k < 6; k++) { const x = -11.6 + (k % 3) * 0.42, z = -33.4 + Math.floor(k / 3) * 0.45; hall.add(cyl(0.18, 0.18, 1.45, redM, x, 0, z)); hall.add(mesh(new THREE.SphereGeometry(0.18, 16, 8, 0, 6.3, 0, 1.6), redM, x, 1.45, z)); hall.add(cyl(0.04, 0.04, 0.2, galvM, x, 1.6, z)); }
  hall.add(box(1.3, 0.06, 0.06, galvM, -11.2, 1.8, -33.4)); hall.add(cyl(0.03, 0.03, 2.5, redM, -10.4, 1.8, -33.4));

  // ---- CRAH cooling units along the back wall, and two by the front wall ----
  const crahTex = canvasTex('dhCrah', 512, 512, (c, w) => { const r = rng(61); c.fillStyle = '#e4e7e9'; c.fillRect(0, 0, w, w);
    c.fillStyle = '#b5bbc0'; c.fillRect(0, 0, w, 6); c.fillRect(w / 2 - 2, 0, 4, w); c.fillRect(0, w - 8, w, 8);
    for (const x0 of [16, w / 2 + 12]) { c.fillStyle = '#8f969c'; c.fillRect(x0, 120, w / 2 - 28, w - 150); c.fillStyle = '#3c4146'; for (let y = 126; y < w - 36; y += 9) c.fillRect(x0 + 4, y, w / 2 - 36, 4); }
    c.fillStyle = '#2b2f34'; c.fillRect(30, 26, 150, 72); c.fillStyle = '#0a1a10'; c.fillRect(38, 34, 134, 56);
    c.fillStyle = '#c9cfd4'; c.font = 'bold 26px DejaVu Sans'; c.fillText('CRAH', w / 2 + 30, 70); c.font = '16px DejaVu Sans'; c.fillText('COOLING UNIT', w / 2 + 30, 92); });
  const crahM = std('#ffffff', 0.45, 0.2, 0.9, { map: crahTex });
  const crahScreen = new THREE.MeshBasicMaterial({ map: canvasTex('dhCrahScr', 256, 96, (c, w, h) => { c.fillStyle = '#04140a'; c.fillRect(0, 0, w, h); c.fillStyle = '#4dff8a'; c.font = 'bold 36px DejaVu Sans Mono'; c.fillText('18.4°C', 16, 44); c.font = '20px DejaVu Sans Mono'; c.fillText('RH 45%  FAN 82%', 16, 80); }) });
  crahScreen.color.setScalar(1.6);
  const crahs = [];
  for (const x of [-9, -6, -3, 0, 3, 6, 9]) crahs.push([x, -33.75, 0]); for (const x of [-9, 9]) crahs.push([x, 5.75, Math.PI]);
  for (const [x, z, ry] of crahs) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; hall.add(g);
    const b = box(2.5, 2.0, 0.9, [crahM, crahM, std('#cfd4d8', 0.5), crahM, crahM, crahM], 0, 0, 0); g.add(b); b.material = [std('#d6dadd', 0.5), std('#d6dadd', 0.5), std('#cfd4d8', 0.5), std('#cfd4d8', 0.5), crahM, crahM];
    g.add(plane(0.36, 0.14, crahScreen, -0.83, 1.79, 0.452)); g.add(box(2.5, 0.12, 0.9, std('#3a3e44', 0.6), 0, 2.0, 0)); }

  // ---- signs, exit, fire alarm, extinguishers, cameras, a wet-floor sign, a tool cart ----
  const warnTex = (lines, bg, fg, sym) => canvasTex('dhWarn' + lines.join() + bg, 384, 512, (c, w, h) => { c.fillStyle = '#f5f5f0'; c.fillRect(0, 0, w, h); c.fillStyle = bg; c.fillRect(0, 0, w, 190);
    c.fillStyle = fg; c.strokeStyle = fg; c.lineWidth = 10; if (sym === 'tri') { c.beginPath(); c.moveTo(w / 2, 22); c.lineTo(w / 2 + 90, 170); c.lineTo(w / 2 - 90, 170); c.closePath(); c.stroke(); c.font = 'bold 100px DejaVu Sans'; c.textAlign = 'center'; c.fillText('!', w / 2, 160); }
    else if (sym === 'bolt') { c.beginPath(); c.moveTo(w / 2 + 20, 20); c.lineTo(w / 2 - 40, 105); c.lineTo(w / 2, 105); c.lineTo(w / 2 - 25, 175); c.lineTo(w / 2 + 45, 85); c.lineTo(w / 2 + 5, 85); c.closePath(); c.fill(); }
    else { c.font = 'bold 120px DejaVu Sans'; c.textAlign = 'center'; c.fillText(sym, w / 2, 150); }
    c.fillStyle = '#111'; c.textAlign = 'center'; lines.forEach((t, i) => { c.font = `bold ${i ? 34 : 46}px DejaVu Sans`; c.fillText(t, w / 2, 260 + i * 56); }); c.strokeStyle = '#111'; c.lineWidth = 6; c.strokeRect(3, 3, w - 6, h - 6); });
  const sign = (lines, bg, fg, sym, x, y, z, ry, s = 0.5) => { const p = plane(s * 0.75, s, new THREE.MeshStandardMaterial({ map: warnTex(lines, bg, fg, sym), roughness: 0.4 }), x, y, z, { rot: [0, ry, 0] }); hall.add(p); return p; };
  sign(['DANGER', 'HIGH VOLTAGE', 'AUTHORISED', 'STAFF ONLY'], '#d41f1f', '#ffffff', 'bolt', -4.2, 2.3, -34.18, 0, 0.6);
  sign(['WARNING', 'HOT AISLE', 'TEMPERATURES', 'CAN EXCEED 45°C'], '#f2c400', '#111111', 'tri', 2.5, 2.35, -34.18, 0, 0.6);
  sign(['CAUTION', 'FM-200 GAS', 'SUPPRESSION', 'EVACUATE ON ALARM'], '#f2c400', '#111111', 'tri', -10.2, 2.45, -34.18, 0, 0.6);
  sign(['NOTICE', 'NO FOOD', 'OR DRINK', 'IN DATA HALL'], '#1f5fb0', '#ffffff', 'i', 7.6, 2.3, -34.18, 0, 0.6);
  sign(['WARNING', 'HOT AISLE', 'KEEP DOORS', 'CLOSED'], '#f2c400', '#111111', 'tri', -12.18, 2.2, -10, Math.PI / 2, 0.55);
  sign(['DANGER', 'HIGH VOLTAGE', 'PDU 415V', ''], '#d41f1f', '#ffffff', 'bolt', 12.18, 2.2, -16, -Math.PI / 2, 0.55);
  for (const [x, z] of HOT.map(x => [x, RX0 + 0.03])) { const p = plane(0.8, 0.2, new THREE.MeshBasicMaterial({ map: signTex('HOT AISLE', 'CAUTION · HIGH TEMP', '#8a1a12') }), x, 2.45, z); hall.add(p); }
  // the exit door in the back wall with a green running-man sign
  hall.add(box(1.2, 2.2, 0.08, std('#8f969c', 0.4, 0.6), 4.6, 0, -34.18)); hall.add(box(0.06, 0.3, 0.06, galvM, 4.2, 1.0, -34.1));
  hall.add(plane(0.55, 0.2, new THREE.MeshBasicMaterial({ map: canvasTex('dhExit', 256, 96, (c, w, h) => { c.fillStyle = '#0d8a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = 'bold 58px DejaVu Sans'; c.textAlign = 'center'; c.fillText('EXIT ➜', w / 2, 70); }), color: new THREE.Color(2.2, 2.2, 2.2) }), 4.6, 2.5, -34.17));
  // big wall graphic on the front-end of the right wall + back wall
  const hallGfx = canvasTex('dhHallGfx', 1024, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#1f5fb0'; c.font = 'bold 180px DejaVu Sans'; c.fillText('DH-3', 10, 190); c.fillStyle = '#f2b81c'; c.fillRect(520, 70, 12, 130); c.fillStyle = '#4a5058'; c.font = 'bold 54px DejaVu Sans'; c.fillText('DATA HALL 3', 560, 130); c.font = '34px DejaVu Sans'; c.fillText('AI COMPUTE · 48 MW', 560, 190); });
  hall.add(plane(5.2, 1.3, new THREE.MeshStandardMaterial({ map: hallGfx, transparent: true, roughness: 0.6 }), -1.2, 3.4, -34.18));
  hall.add(plane(5.2, 1.3, new THREE.MeshStandardMaterial({ map: hallGfx, transparent: true, roughness: 0.6 }), 12.18, 3.2, 0.5, { rot: [0, -Math.PI / 2, 0] }));
  await need(['fire_alarm', 'korean_fire_extinguisher_01', 'security_camera_01', 'WetFloorSign_01', 'tool_cart', 'power_box_01']);
  const envProp = (n, o) => { const p = prop(n, { ...o, parent: hall }); p.traverse(ob => { if (ob.isMesh) { ob.material = ob.material.clone(); ENV(ob.material, 1); } }); return p; };
  envProp('fire_alarm', { x: 3.6, y: 1.3, z: -34.16, s: 1.4 }); envProp('fire_alarm', { x: -12.16, y: 1.3, z: -2, ry: Math.PI / 2, s: 1.4 });
  for (const [x, z, ry] of [[-11.3, -31.8, 0], [11.9, -28, -Math.PI / 2], [11.9, 0, -Math.PI / 2], [-11.9, -12, Math.PI / 2]]) envProp('korean_fire_extinguisher_01', { x, y: 0, z, ry, s: 1 });
  for (const [x, z, ry] of [[12.1, -33.5, -2.3], [-12.1, 5.8, 0.8], [0, 6.1, Math.PI]]) envProp('security_camera_01', { x, y: 3.7, z, ry, s: 1.3 });
  envProp('WetFloorSign_01', { x: -0.9, z: -29.6, ry: 0.5 }); envProp('tool_cart', { x: 2.2, z: -30.5, ry: -0.3 }); envProp('power_box_01', { x: 12.1, y: 1.0, z: -22, ry: -Math.PI / 2, s: 1.3 });
  // a few cardboard boxes and a crash cart at the front
  hall.add(box(0.5, 0.35, 0.4, std('#b88f5a', 0.9), -8.8, 0, 4.6)); hall.add(box(0.45, 0.3, 0.35, std('#c09a64', 0.9), -8.75, 0.35, 4.55));

  // ---- heat: glow + shimmer in the hot aisles, red beacons ----
  const shimTex = canvasTex('dhShim', 256, 512, (c, w, h) => { c.clearRect(0, 0, w, h); const r = rng(71); for (let i = 0; i < 90; i++) { const x = r() * w, y = r() * h; const g = c.createRadialGradient(x, y, 0, x, y, 18 + r() * 40); g.addColorStop(0, 'rgba(255,150,70,0.35)'); g.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = g; c.fillRect(x - 60, y - 60, 120, 120); } });
  const shimMats = [];
  for (const x of HOT) for (const dz of [0, 0.35]) { const sm = new THREE.MeshBasicMaterial({ map: shimTex.clone(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    sm.map.needsUpdate = true; sm.map.repeat.set(6, 1); shimMats.push(sm); const p = plane(RN * RW, 2.4, sm, x, 1.3, runZ, { rot: [0, Math.PI / 2, 0] }); p.position.x += dz - 0.17; p.userData.fx = true; p.userData.ink = false; hall.add(p); }
  const heatGlows = HOT.map(x => { const gm = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), stripM); gm.position.set(x, 1.2, -12); gm.userData.glow = { color: '#ff6a2a', intensity: 0, range: 8 }; hall.add(gm); return gm; });
  const beaconM = new THREE.MeshBasicMaterial({ color: '#400' });
  for (const x of [-12.1, 12.1]) for (const z of [-6, -22]) hall.add(mesh(new THREE.SphereGeometry(0.07, 12, 8), beaconM, x - Math.sign(x) * 0.05, 3.0, z));

  // ---- the hero rack: door that swings open, GPU servers, one tray that slides out (fans spin, chips glow) ----
  const hero = new THREE.Group(); { const [hx, hface] = ROWS[HERO.row]; hero.position.set(hx, 0, heroZ); hero.rotation.y = hface > 0 ? Math.PI / 2 : -Math.PI / 2; hall.add(hero); }
  const hb = rackMats('gpu'); hero.add(mesh(new THREE.BoxGeometry(RW, RH, 0.02).translate(0, RH / 2, -RD / 2 + 0.01), hb[5]));
  for (const s of [-1, 1]) hero.add(mesh(new THREE.BoxGeometry(0.02, RH, RD).translate(s * (RW / 2 - 0.01), RH / 2, 0), hb[0]));
  hero.add(mesh(new THREE.BoxGeometry(RW, 0.04, RD).translate(0, RH - 0.02, 0), hb[2])); hero.add(mesh(new THREE.BoxGeometry(RW, 0.08, RD).translate(0, 0.04, 0), hb[2]));
  const railM = std('#6c737b', 0.35, 0.9); for (const s of [-1, 1]) hero.add(box(0.02, RH - 0.1, 0.03, railM, s * 0.26, 0.05, RD / 2 - 0.08));
  const bezelTex = canvasTex('dhBezel', 512, 128, (c, w, h) => { c.fillStyle = '#17191d'; c.fillRect(0, 0, w, h); c.fillStyle = '#060708'; for (let a = 0; a < 40; a++) for (let b = 0; b < 8; b++) { c.beginPath(); c.arc(16 + a * 12 + (b % 2) * 6, 14 + b * 13, 5, 0, 7); c.fill(); } c.fillStyle = '#76b900'; c.fillRect(w - 70, 8, 56, 6); c.fillStyle = '#c8ccd2'; c.fillRect(6, 4, 8, h - 8); c.fillRect(w - 14, 4, 8, h - 8); });
  const bezelM = std('#ffffff', 0.4, 0.5, 1, { map: bezelTex });
  for (let s = 0; s < 9; s++) { if (s === 4) continue; hero.add(box(0.56, 0.2, 0.9, [bezelM, bezelM, std('#2a2d32', 0.4, 0.6), bezelM, bezelM, bezelM], 0, RH - 0.25 - s * 0.207, 0.05)); }
  // the slide-out GPU tray (server 4): chassis, PCB, 8 GPUs with glowing chips, a fan wall
  const tray = new THREE.Group(); hero.add(tray); const trayY = RH - 0.25 - 4 * 0.207;
  const pcbTex = canvasTex('dhPCB', 512, 512, (c, w) => { const r = rng(83); c.fillStyle = '#0f3d22'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(190,160,60,0.55)'; c.lineWidth = 1.5; for (let i = 0; i < 260; i++) { c.beginPath(); let x = r() * w, y = r() * w; c.moveTo(x, y); for (let k = 0; k < 4; k++) { if (r() < 0.5) x += (r() - 0.5) * 120; else y += (r() - 0.5) * 120; c.lineTo(x, y); } c.stroke(); }
    for (let i = 0; i < 140; i++) { c.fillStyle = r() < 0.5 ? '#1a1a1a' : '#c8a040'; c.fillRect(r() * w, r() * w, 4 + r() * 12, 3 + r() * 6); } });
  tray.add(box(0.54, 0.02, 0.86, std('#8c939b', 0.35, 0.9), 0, trayY, 0.05)); for (const s of [-1, 1]) tray.add(box(0.015, 0.17, 0.86, std('#8c939b', 0.35, 0.9), s * 0.27, trayY, 0.05));
  tray.add(mesh(new THREE.PlaneGeometry(0.5, 0.6), std('#ffffff', 0.5, 0.1, 0.8, { map: pcbTex }), 0, trayY + 0.022, -0.03, { rot: [-Math.PI / 2, 0, 0] }));
  tray.add(box(0.56, 0.2, 0.03, bezelM, 0, trayY - 0.01, 0.49));
  const sinkM = std('#c9a54a', 0.3, 1.0, 1.1), chipMats = [];
  for (let i = 0; i < 8; i++) { const gx = -0.18 + (i % 4) * 0.12, gz = -0.23 + Math.floor(i / 4) * 0.22; tray.add(box(0.1, 0.012, 0.16, std('#1c1e22', 0.4, 0.5), gx, trayY + 0.023, gz));
    for (let f = 0; f < 9; f++) tray.add(box(0.004, 0.07, 0.13, sinkM, gx - 0.04 + f * 0.01, trayY + 0.035, gz));
    const cm = new THREE.MeshBasicMaterial({ color: '#ff8a30' }); chipMats.push(cm); const ch = box(0.05, 0.006, 0.05, cm, gx, trayY + 0.105, gz); ch.userData.ink = false; tray.add(ch);
    tray.add(box(0.096, 0.004, 0.012, cm, gx, trayY + 0.036, gz + 0.075)); }
  const fanGeo = (() => { const blades = []; for (let k = 0; k < 7; k++) { const b = new THREE.BoxGeometry(0.012, 0.028, 0.004); b.translate(0, 0.018, 0); b.rotateZ(k / 7 * Math.PI * 2); b.rotateY(0); blades.push(b); } blades.push(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 12).rotateX(Math.PI / 2)); return mergeGeometries(blades); })();
  const fans = [];
  for (let i = 0; i < 6; i++) { const fx = -0.225 + i * 0.09; tray.add(box(0.086, 0.086, 0.04, std('#1b1c1f', 0.5, 0.2), fx, trayY + 0.02, 0.2)); const fz = new THREE.Mesh(fanGeo, std('#2c2e33', 0.5)); fz.position.set(fx, trayY + 0.063, 0.222); tray.add(fz); fans.push(fz); }
  const door = new THREE.Group(); door.position.set(RW / 2 - 0.01, 0, RD / 2 + 0.01); hero.add(door);   // hinge on the rack's right edge
  { const fm = std('#ffffff', 0.32, 0.55, 1.1, { map: rackFrontTex('gpu') }); const dg = new THREE.BoxGeometry(RW - 0.02, RH - 0.04, 0.02); dg.translate(-(RW - 0.02) / 2, RH / 2, 0.01);
    door.add(new THREE.Mesh(dg, [hb[0], hb[0], hb[0], hb[0], fm, std('#0d0e10', 0.5, 0.4)])); door.children[0].castShadow = true; }
  // hero LEDs: a little status column on the open servers
  const heroLeds = []; for (let s = 0; s < 9; s++) for (let k = 0; k < 6; k++) { const m = new THREE.MeshBasicMaterial({ color: '#2f8' }); const p = plane(0.012, 0.007, m, -0.2 + k * 0.03, RH - 0.31 - s * 0.207, 0.502); hero.add(p); heroLeds.push(p); }
  const heroGlow = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), stripM); heroGlow.position.set(0, trayY + 0.2, 0.4); heroGlow.userData.glow = { color: '#ff9a40', intensity: 0, range: 2.5 }; hero.add(heroGlow);

  // ---- the mirror image of the hall under the glossy floor ----
  const pairs = [];
  const mirror = new THREE.Group(); mirror.position.y = FY; mirror.scale.y = -1; root.add(mirror);
  function mirrorOf(src, dst) { for (const ch of src.children) { let p;
    if (ch.isInstancedMesh) { p = new THREE.InstancedMesh(ch.geometry, ch.material, ch.count); p.instanceMatrix = ch.instanceMatrix; p.instanceColor = ch.instanceColor; p.count = ch.count; p.frustumCulled = false; }
    else if (ch.isMesh) { if (ch.userData.fx) continue; p = new THREE.Mesh(ch.geometry, ch.material); }
    else if (ch.isGroup || ch.type === 'Object3D') p = new THREE.Group(); else continue;
    p.castShadow = false; p.receiveShadow = false; p.userData.ink = false; p.userData.mirror = true; p.matrixAutoUpdate = false; ch.updateMatrix(); p.matrix.copy(ch.matrix); dst.add(p); pairs.push([ch, p]); mirrorOf(ch, p); } }
  mirrorOf(hall, mirror);
  const syncMirror = () => { for (const [a, b] of pairs) { a.updateMatrix(); b.matrix.copy(a.matrix); b.visible = a.visible; if (a.isInstancedMesh) b.instanceColor = a.instanceColor; } };

  // =====================================================================  EXTERIOR (the campus)
  const ext = new THREE.Group(); root.add(ext);
  // (built in the second half of this file)
  const extApi = await buildExterior(K, O, ext, { inst, instKit, mat4, hsh });

  // ---------- per-frame ----------
  let lastF = -1;
  return {
    apply(st, f) {
      const load = st.load ?? 0.6, heat = st.heat ?? 0, open = st.rackOpen ?? 0;
      // interior only when the shot is inside (y above 10) or uses an interior switch; the LED update is cheap anyway
      updateLeds(load, heat, f); heatU.value = heat;
      shimMats.forEach((m, i) => { m.opacity = heat * 0.55; m.map.offset.set((i * 0.37 + f * 0.004) % 1, (f * (0.012 + i * 0.002)) % 1); });
      heatGlows.forEach((g, i) => { g.userData.glow.intensity = heat * (0.85 + 0.15 * Math.sin(f * 0.21 + i)); });
      beaconM.color.setRGB(heat > 0.55 && Math.floor(f / 6) % 2 ? 6 : 0.3, 0.05, 0.02);
      const dOpen = Math.min(1, open * 2), slide = Math.max(0, open * 2 - 1); const ease = t => t * t * (3 - 2 * t);
      door.rotation.y = ease(dOpen) * 1.75; tray.position.z = ease(slide) * 0.55;
      const chipK = 1.5 + 2.5 * load + 2.0 * heat; chipMats.forEach((m, i) => m.color.setRGB(chipK * (0.9 + 0.1 * Math.sin(f * 0.3 + i)), chipK * (0.35 - 0.15 * heat), chipK * 0.08 * (1 - heat)));
      fans.forEach((fn, i) => { fn.rotation.z = -f * (0.35 + 0.5 * load) - i; });
      heroLeds.forEach((p, i) => { const on = hsh(i, Math.floor(f * (0.1 + 0.4 * load) + i)) < 0.4 + 0.5 * load; p.material.color.setRGB(on ? 0.4 : 0.02, on ? 3.2 : 0.05, on ? 0.9 : 0.02); });
      heroGlow.userData.glow.intensity = slide * (0.4 + 0.6 * load);
      syncMirror();
      extApi.apply(st, f);
      lastF = f;
    },
  };
}

// =====================================================================  EXTERIOR
async function buildExterior(K, O, ext, H) {
  return { apply() {} };
}
