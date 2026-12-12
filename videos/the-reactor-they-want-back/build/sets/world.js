// The world of "How AI Companies Build Their Brain" (metres), REALISTIC like the user's reference short about AI and
// nuclear power (user, 2026-12-11: "our 3D background looks very cartoonish, everyone else's look realistic, make it
// realistic and full of things"): real scanned PBR materials (colour, normal, roughness, AO), real sky photos (HDRI) for
// the sky and the lighting, and real CC0 props everywhere (Poly Haven, assets/ph via get_assets.py). No ink lines on
// the world; only the flat 2D characters keep their outlines.
//   PLANT  (0, 0, 0)    a nuclear plant at sunset: two cooling towers with steam, reactor dome, turbine hall,
//                       transformers, electricity poles with cables, a chain-link fence on a grassy verge, flood lights,
//                       barrels, crates, a cable drum, a river and farm fields
//   DINER  (120, 0, 0)  a retro diner full of things: checker floor, plaster walls with a green wainscot, a window with
//                       the towers outside, a round table with a tea set, green chairs, a counter with a cash register,
//                       a TV, a microwave, plants, shelves, a wall clock, a framed newspaper, a calendar, hanging lamps
//   STREET (240, 0, 0)  a small-town main street: brick storefronts, concrete sidewalks, asphalt, street lamps,
//                       hydrants, bins, benches, trees, covered cars, manholes, utility boxes, the towers at the end
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { M, mesh, box, boxB, cyl, sph, plane } from '../lib/build.js';
import { canvasTex, rng, checker } from '../lib/paint.js';
import { uTime } from './nature.js';

export const PLANT = new THREE.Vector3(0, 0, 0), DINER = new THREE.Vector3(120, 0, 0), STREET = new THREE.Vector3(240, 0, 0);
// extra places, each built by its own module sets/<file>.js (export async function build(K, O) -> { apply(st, f)?, update(t)? })
export const KITCHEN = new THREE.Vector3(360, 0, 0), CONTROL = new THREE.Vector3(480, 0, 0), DATAHALL = new THREE.Vector3(600, 0, 0),
  GYM = new THREE.Vector3(720, 0, 0), TURBINE = new THREE.Vector3(840, 0, 0), EXPLAIN = new THREE.Vector3(960, 0, 0), DIORAMA = new THREE.Vector3(1080, 0, 0);
const MODULES = [['dressing', new THREE.Vector3(0, 0, 0)], ['town', STREET], ['kitchen', KITCHEN], ['control', CONTROL], ['datahall', DATAHALL], ['gym', GYM], ['turbine', TURBINE], ['explain', EXPLAIN], ['diorama', DIORAMA]];
export function ground() { return 0; }
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const PH = 'assets/ph/';
const TL = new THREE.TextureLoader();

// a real scanned material, tiled every `tile` metres (UVs are scaled to the mesh size by tiled())
const _tex = {};
function pbr(name, { color = null, rough = 1, normal = 1, envI = 0.6, side } = {}) {
  const load = (f, srgb) => { const k = name + f; if (!_tex[k]) { const t = TL.load(`${PH}tex/${name}/${f}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; _tex[k] = t; } return _tex[k]; };
  const m = new THREE.MeshStandardMaterial({ map: load('diff', true), normalMap: load('nor'), roughnessMap: load('rough'), aoMap: load('ao'), roughness: rough, envMapIntensity: envI });
  m.normalScale.set(normal, normal); if (color) m.color.set(color); if (side) m.side = side; return m;
}
// scale a geometry's UVs so the texture repeats every `tile` metres along its world size
function tiled(geo, w, h, tile) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tile, uv.getY(i) * h / tile); return geo; }
function pbox(w, h, d, mat, tile, x, y, z, o = {}) {   // a box with world-scale UVs on every face
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)); const sx = nx > 0.5 ? d : w, sy = ny > 0.5 ? d : h; uv.setXY(i, uv.getX(i) * sx / tile, uv.getY(i) * sy / tile); }
  return mesh(g, mat, x, y + h / 2, z, o);
}

export async function buildWorld() {
  const S = new THREE.Scene(); const add = (...o) => { o.forEach(x => S.add(x)); return o[0]; };
  // ---------- real props ----------
  const GL = new GLTFLoader(); const kits = {};
  const names = ['modular_chainlink_fence', 'modular_electricity_poles', 'utility_box_01', 'utility_box_02', 'flood_lights', 'exterior_aircon_unit', 'Barrel_01', 'wooden_crate_01', 'concrete_road_barrier', 'security_light',
    'metal_trash_can', 'small_lpg_tank', 'shrub_02', 'tree_small_02', 'cardboard_box_01', 'hand_truck', 'street_lamp_01', 'fire_hydrant', 'modular_street_seating', 'water_manhole_cover', 'covered_car', 'island_tree_01',
    'coffee_table_round_01', 'GreenChair_01', 'wall_clock', 'CashRegister_01', 'Television_01', 'hanging_industrial_lamp', 'anthurium_botany_01', 'vintage_microwave', 'tea_set_01', 'Shelf_01', 'trashbag', 'grass_medium_01', 'cement_bag'];
  await Promise.all(names.map(async n => { kits[n] = (await GL.loadAsync(`${PH}models/${n}/${n}.gltf`)).scene; kits[n].updateMatrixWorld(true); }));
  // a copy of a prop (or of only the parts whose names match `pick`), its base at the origin, placed and turned
  function prop(n, { pick = null, x = 0, y = 0, z = 0, ry = 0, s = 1, parent = S } = {}) {
    const src = kits[n]; const g = new THREE.Group();
    src.traverse(o => { if (!o.isMesh) return; if (pick && !pick.some(p => (typeof p === 'string' ? o.name === p : p.test(o.name)))) return;
      const mat = o.material; if (mat && (mat.transparent || mat.alphaMap)) { mat.transparent = false; mat.alphaTest = 0.4; mat.side = THREE.DoubleSide; }
      const m = new THREE.Mesh(o.geometry, mat); o.matrixWorld.decompose(m.position, m.quaternion, m.scale); m.castShadow = true; m.receiveShadow = true; g.add(m); });
    const b = new THREE.Box3().setFromObject(g); const c = b.getCenter(new THREE.Vector3()); g.children.forEach(m => { m.position.x -= c.x; m.position.z -= c.z; m.position.y -= b.min.y; });
    const w = new THREE.Group(); w.add(g); w.position.set(x, y, z); w.rotation.y = ry; w.scale.setScalar(s); parent.add(w); return w;
  }
  // load more Poly Haven props on demand (modules call this before prop())
  async function need(list) { await Promise.all(list.filter(n => !kits[n]).map(async n => { kits[n] = (await GL.loadAsync(`${PH}models/${n}/${n}.gltf`)).scene; kits[n].updateMatrixWorld(true); })); }
  // many grass clumps as instances (real scanned grass)
  function grass(pointsFn, n, seed, parent) {
    const parts = []; kits.grass_medium_01.traverse(o => { if (o.isMesh && /tall|mid/.test(o.name)) parts.push(o); }); parts.forEach(p => { p.material = p.material.clone(); p.material.color = new THREE.Color('#e4ff9a'); });
    const r = rng(seed); const per = Math.ceil(n / parts.length); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
    parts.forEach((p, k) => { const geo = p.geometry.clone(); geo.computeBoundingBox(); const bb = geo.boundingBox; geo.translate(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
      const im = new THREE.InstancedMesh(geo, p.material, per); im.castShadow = false; im.receiveShadow = true; im.userData.ink = false;
      for (let i = 0; i < per; i++) { const [x, z] = pointsFn(r); q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.28); const s = 1.0 + r() * 0.9; m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s * (0.9 + r() * 0.8), s)); im.setMatrixAt(i, m4); }
      parent.add(im); });
  }

  // ---------- real skies (HDRI photos light the scene too) ----------
  const RG = new RGBELoader(); const hdr = {};
  for (const [k, f] of [['dusk', 'belfast_sunset_puresky'], ['day', 'kloofendal_48d_partly_cloudy_puresky']]) { const t = await RG.loadAsync(`${PH}hdri/${f}.hdr`); t.mapping = THREE.EquirectangularReflectionMapping; hdr[k] = t; }
  const TIMES = {
    day: { dir: [-0.45, 0.62, 0.62], col: '#fff3e2', int: 3.4, hemi: ['#cfe0f6', '#8a7a60', 0.35], env: 0.9, bgI: 0.95, sky: 'day', fog: ['#dfe8f0', 160, 1400] },
    dusk: { dir: [0.92, 0.3, 0.25], col: '#ffc890', int: 4.0, hemi: ['#d0b0c8', '#5a4a40', 0.3], env: 0.85, bgI: 1.0, sky: 'dusk', fog: ['#e8c0a8', 200, 1600] },
    indoor: { dir: [0.75, 0.42, 0.5], col: '#fff0dc', int: 3.0, hemi: ['#f6efe6', '#8a7a68', 0.9], env: 1.1, bgI: 0.9, sky: 'day', fog: ['#e6ecf0', 160, 1400] },
  };
  S.fog = new THREE.Fog('#dfe8f0', 160, 1400);
  const sun = new THREE.DirectionalLight('#fff3e2', 3.4); add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
  const hemi = new THREE.HemisphereLight('#cfe0f6', '#8a7a60', 0.35); add(hemi);
  const state = { sunDir: new THREE.Vector3(), time: 'day' };
  function setTime(name) { const T = TIMES[name] || TIMES.day; state.time = name; state.sunDir.set(...T.dir).normalize(); sun.color.set(T.col); sun.intensity = T.int; hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity = T.hemi[2];
    S.background = hdr[T.sky]; S.backgroundIntensity = T.bgI; S.environment = hdr[T.sky]; S.environmentIntensity = T.env; S.fog.color.set(T.fog[0]); S.fog.near = T.fog[1]; S.fog.far = T.fog[2]; }
  const lampPos = []; const L = (x, y, z, col, i, r) => { lampPos.push({ p: new THREE.Vector3(x, y, z), col, i, r }); };
  const glowM = (col, k = 2.2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k) });
  const glass = () => new THREE.MeshPhysicalMaterial({ color: '#9ab4c8', roughness: 0.05, metalness: 0.1, envMapIntensity: 1.6, clearcoat: 1 });
  const paint = (col, r = 0.6) => new THREE.MeshStandardMaterial({ color: col, roughness: r, envMapIntensity: 0.7 });
  const metal = (col, r = 0.35) => new THREE.MeshStandardMaterial({ color: col, roughness: r, metalness: 1, envMapIntensity: 1 });
  const steamTex = canvasTex('aiSteam2', 256, 256, (c, w) => { c.clearRect(0, 0, w, w); const r = rng(13); for (let k = 0; k < 9; k++) { const x = w * (0.28 + r() * 0.44), y = w * (0.28 + r() * 0.44), R = w * (0.14 + r() * 0.14); const g = c.createRadialGradient(x - R * 0.3, y - R * 0.35, 2, x, y, R); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.55, 'rgba(220,220,228,0.8)'); g.addColorStop(1, 'rgba(170,170,186,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); } });

  // =====================================================================  PLANT
  const steams = [];
  { const g = new THREE.Group(); g.position.copy(PLANT); add(g);
    const fieldTex = canvasTex('aiFields2', 2048, 2048, (c, w, h) => { const r = rng(21); const cols = ['#7a9a4a', '#8aa858', '#6a8a3a', '#a8a868', '#748e44', '#b4a470', '#5e7e36'];
      for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const x = i * w / 16, y = j * h / 16; c.fillStyle = cols[Math.floor(r() * cols.length)]; c.fillRect(x, y, w / 16, h / 16); c.strokeStyle = 'rgba(30,40,20,0.12)'; c.lineWidth = 2; for (let k = 0; k < 24; k++) { c.beginPath(); c.moveTo(x, y + k * h / 384); c.lineTo(x + w / 16, y + k * h / 384); c.stroke(); } }
      c.strokeStyle = 'rgba(110,96,70,0.6)'; c.lineWidth = 5; for (let k = 0; k <= 16; k++) { c.beginPath(); c.moveTo(k * w / 16, 0); c.lineTo(k * w / 16, h); c.stroke(); c.beginPath(); c.moveTo(0, k * h / 16); c.lineTo(w, k * h / 16); c.stroke(); } });
    g.add(mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.MeshStandardMaterial({ map: fieldTex, roughness: 1 }), 0, -0.06, -600, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    g.add(mesh(tiled(new THREE.PlaneGeometry(220, 120), 220, 120, 6), pbr('aerial_grass_rock', { color: '#9cc860' }), 0, -0.02, -40, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    g.add(mesh(new THREE.PlaneGeometry(1400, 34), new THREE.MeshStandardMaterial({ color: '#4a6e80', roughness: 0.04, metalness: 0.2, envMapIntensity: 1.6 }), 0, 0.03, -150, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    // concrete yard behind the fence
    g.add(mesh(tiled(new THREE.PlaneGeometry(150, 46), 150, 46, 4), pbr('concrete_floor_02'), 0, 0.0, -48, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    // cooling towers: hyperboloid concrete shells (real weathered concrete), a rim, the open base on legs
    const conc = pbr('concrete_wall_008', { side: THREE.DoubleSide, color: '#f4ece2', normal: 2.5 });
    for (const [x, z] of [[-34, -150], [26, -168]]) {   // far back so the tops and steam sit in frame over the characters
      const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30, y = t * 62; const rad = 15 - 7.2 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62) + (t > 0.8 ? (t - 0.8) * 10 : 0); pts.push(new THREE.Vector2(rad, y)); }
      const lg = new THREE.LatheGeometry(pts, 96); const uv = lg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 18, uv.getY(i) * 12);
      g.add(mesh(lg, conc, x, 6, z));
      for (let k = 0; k < 44; k++) { const a = k / 44 * Math.PI * 2; const leg = pbox(0.7, 6.4, 0.7, pbr('brushed_concrete'), 2, x + Math.cos(a) * 14.6, 0, z + Math.sin(a) * 14.6); leg.rotation.z = 0.28 * Math.cos(a * 3); g.add(leg); }
      g.add(mesh(new THREE.CircleGeometry(14.8, 64), paint('#222226', 0.9), x, 6.05, z, { rot: [-Math.PI / 2, 0, 0], cast: false }));
      for (let k = 0; k < 18; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, color: '#f6f2f4', opacity: 0.9, fog: true })); s.userData = { x, z, k }; g.add(s); steams.push(s); }
    }
    // reactor containment dome and the turbine hall with lit windows, ducts, a stack of pipes
    const domeM = pbr('concrete_wall_008', { color: '#efe6da' });
    g.add(mesh(tiled(new THREE.CylinderGeometry(13, 13, 18, 64, 1, true), 82, 18, 4), domeM, -52, 9, -82)); g.add(mesh(new THREE.SphereGeometry(13, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), pbr('brushed_concrete', { color: '#f2eadf' }), -52, 18, -82));
    const hall = new THREE.Group(); hall.position.set(42, 0, -52); g.add(hall); hall.add(pbox(46, 16, 18, pbr('brushed_concrete', { color: '#d6cec0' }), 5, 0, 0, 0)); hall.add(pbox(47, 1, 19, metal('#6a6e72', 0.6), 1, 0, 16, 0));
    for (let k = 0; k < 10; k++) { const wdw = box(2.6, 4.2, 0.12, glowM('#ffd9a8', 1.2), -20 + k * 4.4, 9, 9.03); wdw.userData.ink = false; hall.add(wdw); }
    for (let k = 0; k < 5; k++) hall.add(mesh(new THREE.CylinderGeometry(0.7, 0.7, 40, 20), metal('#b8bcc0', 0.3), 0, 4 + k * 1.6, 9.8, { rot: [0, 0, Math.PI / 2] }));
    // transformers yard: real utility boxes, an aircon unit on the hall
    for (let k = 0; k < 6; k++) { const t = new THREE.Group(); t.position.set(-46 + k * 6.5, 0, -36); g.add(t); t.add(pbox(4, 3.4, 3, metal('#7e8478', 0.55), 2, 0, 0, 0)); for (let j = 0; j < 3; j++) { t.add(cyl(0.16, 0.26, 1.6, paint('#7a4a34', 0.4), -1.2 + j * 1.2, 3.4, 0)); } prop('utility_box_02', { x: 2.6, z: 1.2, parent: t }); }
    prop('exterior_aircon_unit', { x: 40, y: 16, z: -45, s: 2, parent: g }); prop('exterior_aircon_unit', { x: 52, y: 16, z: -45, s: 2, parent: g });
    // electricity poles marching along the yard with cables
    const poleX = [-56, -36, -16, 4, 24, 44];
    for (const x of poleX) prop('modular_electricity_poles', { pick: [/^preset_01_/], x, z: -26, s: 1.25, parent: g });
    for (let k = 0; k < poleX.length - 1; k++) for (const dy of [7.6, 8.1]) { const a = new THREE.Vector3(poleX[k], dy, -26), b = new THREE.Vector3(poleX[k + 1], dy, -26); const cv = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -1.2, 0)), b); g.add(mesh(new THREE.TubeGeometry(cv, 24, 0.025, 6), paint('#1a1a1c', 0.5), 0, 0, 0, { cast: false })); }
    // the fence: real chain-link panels and posts along the verge
    for (let k = 0; k < 22; k++) prop('modular_chainlink_fence', { pick: ['modular_chainlink_fence', 'modular_chainlink_fence_post'], x: -60 + k * 5.6, z: -22, parent: g });
    // a sign on the fence
    const signT = canvasTex('aiSign2', 1024, 256, (c, w, h) => { c.fillStyle = '#f2f4f6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1f4fa0'; c.lineWidth = 14; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#1f4fa0'; c.font = 'bold 94px DejaVu Sans'; c.textAlign = 'center'; c.fillText('CEDAR BEND', w / 2, 118); c.font = 'bold 52px DejaVu Sans'; c.fillText('GENERATING STATION', w / 2, 196); });
    g.add(box(6, 1.5, 0.05, new THREE.MeshStandardMaterial({ map: signT, roughness: 0.4 }), -9, 1.6, -21.85));
    // everyday clutter on both sides of the fence
    prop('flood_lights', { pick: [/floor_double_a/], x: 12, z: -24.5, ry: 2.6, s: 1.2, parent: g });
    for (const [x, z, r] of [[-14, -25, 0.3], [-13.2, -25.4, 1.1], [-12.5, -24.8, 2]]) prop('Barrel_01', { x, z, ry: r, s: 1.15, parent: g });
    for (const [x, z] of [[17, -25], [17.9, -25.1]]) prop('wooden_crate_01', { x, z, ry: 0.2, s: 1.6, parent: g }); prop('wooden_crate_01', { x: 17.4, y: 0.56, z: -25.05, ry: -0.3, s: 1.6, parent: g });
    prop('concrete_road_barrier', { x: -3, z: -24.8, ry: 0.1, s: 1.1, parent: g }); prop('concrete_road_barrier', { x: -1.2, z: -24.9, ry: -0.05, s: 1.1, parent: g });
    prop('small_lpg_tank', { x: 20, z: -25.6, parent: g }); prop('small_lpg_tank', { x: 20.5, z: -25.9, parent: g }); prop('hand_truck', { x: 21.5, z: -25.3, ry: -0.6, parent: g });
    prop('cement_bag', { x: 8.5, z: -19.6, ry: 0.4, parent: g }); prop('cement_bag', { x: 8.8, y: 0.17, z: -19.5, ry: 1.0, parent: g });
    for (const [x, z, s] of [[-24, -18, 1.4], [26, -17, 1.2], [-36, -19, 1.6]]) prop('shrub_02', { pick: ['shrub_02_a'], x, z, s, parent: g });
    prop('tree_small_02', { x: -20, z: -14, s: 1.8, parent: g }); prop('island_tree_01', { x: 30, z: -12, s: 1.5, parent: g }); prop('tree_small_02', { x: 44, z: -16, s: 2.1, parent: g });
    // a big cable drum by the fence
    const drum = new THREE.Group(); drum.position.set(6, 0, -19.2); g.add(drum); const dw = pbox(0.1, 0.1, 0.1, paint('#b88a4a', 0.8), 1, 0, 0, 0); drum.remove(dw);
    for (const dz of [-0.6, 0.6]) drum.add(mesh(tiled(new THREE.CylinderGeometry(1.2, 1.2, 0.1, 40), 2.4, 2.4, 0.8), pbr('brushed_concrete', { color: '#c8945a' }), 0, 1.2, dz, { rot: [Math.PI / 2, 0, 0] })); drum.add(mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.1, 40), paint('#1c1c20', 0.45), 0, 1.2, 0, { rot: [Math.PI / 2, 0, 0] }));
    g.add(mesh(tiled(new THREE.PlaneGeometry(120, 6), 120, 6, 2.5), pbr('concrete_pavement'), 0, 0.012, -13.2, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    // grass: real clumps all along the verge in front of the fence
    grass(r => { let x, z; do { x = (r() - 0.5) * 80; z = -21.6 + r() * 5.2; } while (Math.abs(x - 6) < 1.6 && z < -17.5); return [x, z]; }, 9000, 5, g);
    L(PLANT.x + 0, 2.2, -21.5, '#fff2d8', 1.4, 10);
  }

  // =====================================================================  DINER
  { const g = new THREE.Group(); g.position.copy(DINER); add(g); const W = 9, D = 7, H = 3.2;
    const fl = checker(91, { a: '#7aa88c', b: '#efe6cf', n: 12 }); fl.repeat.set(1.5, 1.2);
    g.add(mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: fl, roughness: 0.22, envMapIntensity: 0.9, normalMap: pbr('concrete_floor_02').normalMap }), 0, 0, -D / 2, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    const plaster = pbr('clay_plaster', { color: '#ffffff' }), wain = pbr('clay_plaster', { color: '#3f6e52', rough: 0.6 });
    g.add(pbox(W, 1.1, 0.12, wain, 1.5, 0, 0, -D)); g.add(pbox(W, H - 1.1, 0.12, plaster, 1.5, 0, 1.1, -D)); g.add(box(W, 0.08, 0.16, paint('#efe6cf', 0.4), 0, 1.1, -D + 0.06));
    g.add(pbox(0.12, 1.1, D, wain, 1.5, -W / 2, 0, -D / 2)); g.add(pbox(0.12, H - 1.1, D, plaster, 1.5, -W / 2, 1.1, -D / 2));
    // the right wall is built around the window opening (z -5.4..-1.0, y 1.1..2.9) so the view really shows through
    g.add(pbox(0.12, 1.1, D, wain, 1.5, W / 2, 0, -D / 2)); g.add(pbox(0.12, 0.3, D, plaster, 1.5, W / 2, 2.9, -D / 2));
    g.add(pbox(0.12, 1.8, 1.6, plaster, 1.5, W / 2, 1.1, -6.2)); g.add(pbox(0.12, 1.8, 1.0, plaster, 1.5, W / 2, 1.1, -0.5));
    g.add(pbox(W, 0.12, D, pbr('clay_plaster', { color: '#f4ece0' }), 2, 0, H, -D / 2));
    // window in the right wall: the plant outside (a painted view far behind real glass)
    const view = canvasTex('aiView2', 1024, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6a9ad8'); gr.addColorStop(0.55, '#c8dcf0'); gr.addColorStop(0.56, '#7a9a4a'); gr.addColorStop(1, '#5a7a36'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (const x of [380, 600]) { const g2 = c.createLinearGradient(x - 70, 0, x + 70, 0); g2.addColorStop(0, '#b8ae9e'); g2.addColorStop(0.5, '#e6ddce'); g2.addColorStop(1, '#a89e8e'); c.fillStyle = g2; c.beginPath(); c.moveTo(x - 78, 290); c.quadraticCurveTo(x - 32, 200, x - 52, 130); c.lineTo(x + 52, 130); c.quadraticCurveTo(x + 32, 200, x + 78, 290); c.fill(); c.fillStyle = 'rgba(250,250,252,0.85)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(x - 8 + k * 16, 108 - k * 18, 30 + k * 7, 0, 7); c.fill(); } }
      c.fillStyle = '#4a6a2e'; for (let k = 0; k < 18; k++) { c.beginPath(); c.arc(k * 64, 300, 34 + (k % 3) * 8, 0, 7); c.fill(); } });
    g.add(mesh(new THREE.PlaneGeometry(4.4, 1.7), new THREE.MeshBasicMaterial({ map: view }), W / 2 + 0.6, 1.95, -3.2, { rot: [0, -Math.PI / 2, 0], cast: false }));
    const gl = mesh(new THREE.PlaneGeometry(4.2, 1.6), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, roughness: 0.02, envMapIntensity: 1.4 }), W / 2 - 0.03, 1.95, -3.2, { rot: [0, -Math.PI / 2, 0], cast: false }); gl.userData.ink = false; g.add(gl);
    const frame = paint('#efe6cf', 0.4);
    for (const z of [-5.35, -1.05]) g.add(box(0.16, 1.9, 0.14, frame, W / 2 - 0.05, 1.95, z)); g.add(box(0.16, 0.14, 4.4, frame, W / 2 - 0.05, 2.85, -3.2)); g.add(box(0.16, 0.14, 4.4, frame, W / 2 - 0.05, 1.08, -3.2)); g.add(box(0.16, 1.7, 0.1, frame, W / 2 - 0.05, 1.95, -3.2));
    const curt = canvasTex('aiCurt2', 256, 128, (c) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) { c.fillStyle = (x + y) % 2 ? '#c8382e' : '#f4ede2'; c.fillRect(x * 16, y * 16, 16, 16); } }, { repeat: [3, 1] });
    for (let k = 0; k < 18; k++) { const p = mesh(new THREE.PlaneGeometry(0.26, 0.42), new THREE.MeshStandardMaterial({ map: curt, roughness: 0.9, side: THREE.DoubleSide }), W / 2 - 0.18, 2.75, -5.3 + k * 0.245, { rot: [0, -Math.PI / 2 + (k % 2 ? 0.25 : -0.25), 0], cast: false }); g.add(p); }
    // the round table with a tea set, green chairs, a striped round rug
    const rugT = canvasTex('aiRug2', 512, 512, (c, w) => { const cols = ['#b8402e', '#d8a43a', '#2e6aa0', '#efe6d2', '#3a7a52', '#c8642e']; for (let k = 12; k > 0; k--) { c.fillStyle = cols[k % cols.length]; c.beginPath(); c.arc(w / 2, w / 2, k / 12 * w / 2, 0, 7); c.fill(); } const r = rng(4); for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},0.05)`; c.fillRect(r() * w, r() * w, 2, 2); } });
    g.add(mesh(new THREE.CircleGeometry(1.8, 64), new THREE.MeshStandardMaterial({ map: rugT, roughness: 0.98 }), 1.2, 0.01, -3.6, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    const tb = new THREE.Group(); tb.position.set(1.2, 0, -3.6); g.add(tb); tb.add(cyl(0.62, 0.62, 0.05, new THREE.MeshStandardMaterial({ color: '#f2ede4', roughness: 0.25 }), 0, 0.74, 0)); tb.add(cyl(0.05, 0.05, 0.74, metal('#2a2a2e'), 0, 0, 0)); tb.add(cyl(0.32, 0.36, 0.04, metal('#2a2a2e'), 0, 0, 0));
    prop('tea_set_01', { y: 0.79, ry: 0.4, s: 0.9, parent: tb });
    prop('GreenChair_01', { x: 1.6, z: -4.5, ry: 0.4, parent: g }); prop('GreenChair_01', { x: 2.3, z: -4.1, ry: -1.2, parent: g });
    // counter along the back wall: cash register, microwave, a plant, a TV on a shelf
    g.add(pbox(3.2, 1.0, 0.7, pbr('brushed_concrete', { color: '#c8a26a' }), 1, -2.6, 0, -D + 0.4)); g.add(pbox(3.3, 0.06, 0.78, new THREE.MeshStandardMaterial({ color: '#f2ede4', roughness: 0.2 }), 1, -2.6, 1.0, -D + 0.4));
    prop('CashRegister_01', { x: -3.4, y: 1.06, z: -D + 0.42, ry: 0.15, s: 0.9, parent: g }); prop('vintage_microwave', { x: -1.8, y: 1.06, z: -D + 0.36, s: 0.7, parent: g });
    prop('anthurium_botany_01', { pick: ['anthurium_botany_01_a'], x: -1.0, y: 1.06, z: -D + 0.4, s: 1.1, parent: g });
    prop('Shelf_01', { x: -3.6, z: -D + 0.06, y: 1.2, s: 0.9, parent: g }); prop('Television_01', { x: 3.4, y: 2.25, z: -D + 0.3, ry: -0.2, s: 1.0, parent: g }); g.add(pbox(0.9, 0.05, 0.5, paint('#5a3a22', 0.6), 1, 3.4, 2.2, -D + 0.28));
    prop('cardboard_box_01', { x: 3.9, z: -D + 0.5, parent: g }); prop('cardboard_box_01', { x: 3.85, y: 0.34, z: -D + 0.5, ry: 0.4, parent: g }); prop('trashbag', { x: 4.0, z: -1.0, parent: g });
    // wall clock, framed newspaper, calendar, hanging lamps
    prop('wall_clock', { x: -1.2, y: 2.4, z: -D + 0.07, s: 1.6, parent: g });
    const news = canvasTex('aiNews2', 512, 700, (c, w, h) => { c.fillStyle = '#ece5d2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e1e22'; c.font = 'italic bold 40px DejaVu Serif'; c.textAlign = 'center'; c.fillText('The Cedar Bend Ledger', w / 2, 60); c.fillRect(30, 76, w - 60, 4); c.font = 'bold 84px DejaVu Sans'; c.fillText('THE PLANT', w / 2, 180); c.fillText('IS BACK?', w / 2, 270);
      c.fillStyle = '#8a8a8a'; c.fillRect(40, 300, w - 80, 170); c.fillStyle = '#dcd6c6'; for (const x of [150, 300]) { c.beginPath(); c.moveTo(x - 50, 470); c.lineTo(x - 30, 340); c.lineTo(x + 30, 340); c.lineTo(x + 50, 470); c.fill(); } c.fillStyle = '#4a4a4e'; for (let k = 0; k < 9; k++) c.fillRect(40, 500 + k * 20, w - 80, 8); });
    g.add(box(1.0, 1.3, 0.05, paint('#5a3e26', 0.5), 0.6, 2.05, -D + 0.08)); g.add(mesh(new THREE.PlaneGeometry(0.88, 1.18), new THREE.MeshStandardMaterial({ map: news, roughness: 0.85 }), 0.6, 2.05, -D + 0.11, { cast: false }));
    const cal = canvasTex('aiCal2', 256, 320, (c, w, h) => { c.fillStyle = '#fbf8f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8302a'; c.fillRect(0, 0, w, 90); c.fillStyle = '#fff'; c.font = 'bold 72px DejaVu Sans'; c.textAlign = 'center'; c.fillText('2024', w / 2, 72); c.fillStyle = '#555'; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) c.fillRect(14 + i * 34, 110 + j * 40, 26, 30); });
    g.add(mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshStandardMaterial({ map: cal, roughness: 0.9 }), 2.2, 1.95, -D + 0.07, { cast: false }));
    for (const x of [1.2, -2.6]) { prop('hanging_industrial_lamp', { x, y: H - 1.34, z: x > 0 ? -3.6 : -D + 0.6, parent: g }); const bulb = sph(0.06, glowM('#fff0c8', 2.6), x, H - 1.32, x > 0 ? -3.6 : -D + 0.6); bulb.userData.ink = false; bulb.userData.glow = { color: '#ffe0b0', intensity: 0.6, range: 5 }; g.add(bulb); }
    L(DINER.x + 1.2, 2.0, -3.6, '#ffe0b8', 2.0, 7);
  }

  // =====================================================================  STREET
  { const g = new THREE.Group(); g.position.copy(STREET); add(g);
    g.add(mesh(tiled(new THREE.PlaneGeometry(14, 420), 14, 420, 5), pbr('asphalt_02', { color: '#a8a8ac' }), 0, 0, -160, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    for (const s of [-0.14, 0.14]) g.add(mesh(new THREE.PlaneGeometry(0.12, 420), paint('#e8b830', 0.7), s, 0.012, -160, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    for (const s of [-1, 1]) { for (let k = 0; k < 40; k++) g.add(mesh(new THREE.PlaneGeometry(0.14, 3), paint('#efefea', 0.7), s * 3.5, 0.012, -k * 10 + 4, { rot: [-Math.PI / 2, 0, 0], cast: false }));
      g.add(pbox(4, 0.18, 420, pbr('concrete_pavement'), 2.5, s * 9, 0, -160)); g.add(pbox(0.25, 0.2, 420, pbr('brushed_concrete'), 1, s * 7.05, 0, -160)); }
    const bricks = [pbr('brick_wall_005', { color: '#d8b0a0' }), pbr('brown_brick_02'), pbr('brick_wall_005', { color: '#c8c0b8' }), pbr('concrete_tile_facade', { color: '#e8dcc8' })];
    const names = ['BOOKS', 'DINER', 'HARDWARE', 'BAKERY', 'BANK', 'PHARMACY', 'CAFE', 'TOYS', 'BARBER', 'DELI'];
    for (const s of [-1, 1]) for (let k = 0; k < 16; k++) { const z = -k * 12 - 4, h = 8 + hash(k, s) * 5, x = s * 16; const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b); const fm = -s * 5.0;
      b.add(pbox(10, h, 11.7, bricks[(k + (s > 0 ? 2 : 0)) % 4], 2, 0, 0, 0)); b.add(pbox(10.4, 0.45, 12.0, pbr('brushed_concrete', { color: '#efe6d6' }), 1, 0, h, 0));
      for (let r2 = 0; r2 < 3; r2++) for (let j = 0; j < 3; j++) { const wy = 4.3 + r2 * 2.7; if (wy + 1.6 > h) continue; b.add(box(0.1, 1.5, 1.15, glass(), fm - s * 0.02, wy, -3.6 + j * 3.6)); b.add(box(0.14, 0.12, 1.4, paint('#efe6d6', 0.5), fm - s * 0.05, wy - 0.8, -3.6 + j * 3.6)); b.add(box(0.14, 0.12, 1.4, paint('#efe6d6', 0.5), fm - s * 0.05, wy + 0.8, -3.6 + j * 3.6)); }
      b.add(box(0.1, 2.3, 7.2, glass(), fm - s * 0.02, 1.55, 0)); for (const dz of [-3.7, 3.7]) b.add(box(0.2, 2.8, 0.24, paint('#26282c', 0.4), fm - s * 0.08, 1.4, dz)); b.add(box(0.24, 0.3, 7.6, paint('#26282c', 0.4), fm - s * 0.08, 2.75, 0));
      const awnCols = [['#b8342c', '#f2ece2'], ['#22528a', '#f2ece2'], ['#2e6e4a', '#f2ece2'], ['#c88a2a', '#f2ece2']][k % 4];
      const aw = canvasTex('aiAwnR' + (k % 4), 256, 128, (c, w, hh) => { for (let i = 0; i < 12; i++) { c.fillStyle = awnCols[i % 2]; c.fillRect(i * 22, 0, 22, hh); } const r = rng(k); for (let i = 0; i < 1500; i++) { c.fillStyle = 'rgba(0,0,0,0.06)'; c.fillRect(r() * w, r() * hh, 2, 2); } });
      const awn = mesh(new THREE.PlaneGeometry(7.8, 1.5), new THREE.MeshStandardMaterial({ map: aw, roughness: 0.85, side: THREE.DoubleSide }), x + fm - s * 0.75, 3.25, z, { rot: [0, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0] }); awn.rotateX(-0.55); g.add(awn);
      const nm = names[(k + (s > 0 ? 5 : 0)) % names.length]; const sg = canvasTex('aiSgR' + nm, 512, 96, (c, w, hh) => { c.fillStyle = '#1e2632'; c.fillRect(0, 0, w, hh); c.fillStyle = '#efdcae'; c.font = 'bold 58px DejaVu Serif'; c.textAlign = 'center'; c.fillText(nm, w / 2, 66); });
      b.add(mesh(new THREE.PlaneGeometry(5, 0.85), new THREE.MeshStandardMaterial({ map: sg, roughness: 0.5 }), fm - s * 0.06, 3.65, 0, { rot: [0, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0], cast: false }));
      prop('exterior_aircon_unit', { x: x + fm - s * 0.3, y: 6.2, z: z + 4.5, ry: s > 0 ? -Math.PI / 2 : Math.PI / 2, parent: g });
    }
    // sidewalk furniture: lamps, trees, hydrants, bins, benches, boxes, manholes
    for (const s of [-1, 1]) for (let k = 0; k < 12; k++) { const z = -k * 14 - 2; const xs = s * 7.6;
      prop('street_lamp_01', { x: xs, z: z - 6, ry: s > 0 ? -Math.PI / 2 : Math.PI / 2, s: 1.15, parent: g });
      if (k % 2 === 0) prop(k % 4 ? 'island_tree_01' : 'tree_small_02', { x: s * 8.4, z, s: 1.1 + hash(k, s) * 0.3, ry: hash(k) * 6, parent: g });
      if (k % 3 === 1) prop('fire_hydrant', { pick: ['fire_hydrant', 'fire_hydrant_cap_01', 'fire_hydrant_cap_02', 'fire_hydrant_cap_03', 'fire_hydrant_chain'], x: s * 7.5, y: 0.18, z: z - 3, ry: s > 0 ? Math.PI / 2 : -Math.PI / 2, parent: g });
      if (k % 3 === 2) prop('metal_trash_can', { pick: ['metal_trash_can', 'metal_trash_can_lid', 'metal_trash_can_handle_left', 'metal_trash_can_handle_right'], x: s * 10.4, y: 0.18, z: z - 1, parent: g });
      if (k % 4 === 1) prop('modular_street_seating', { x: s * 10.5, y: 0.18, z: z + 3, ry: s > 0 ? -Math.PI / 2 : Math.PI / 2, s: 0.8, parent: g });
      if (k % 5 === 3) { prop('cardboard_box_01', { x: s * 10.6, y: 0.18, z: z + 5, parent: g }); prop('trashbag', { x: s * 10.4, y: 0.18, z: z + 5.6, parent: g }); }
      if (k % 4 === 2) prop('utility_box_01', { x: s * 7.6, y: 0.18, z: z + 4, parent: g });
    }
    for (let k = 0; k < 6; k++) prop('water_manhole_cover', { x: (k % 2 ? 1.6 : -1.8), y: 0.005, z: -k * 30 - 6, s: 1.2, parent: g });
    for (let k = 0; k < 9; k++) prop('covered_car', { x: (k % 2 ? 1 : -1) * 5.3, z: -8 - k * 17, ry: (k % 2 ? 0 : Math.PI) + (hash(k) - 0.5) * 0.06, parent: g });
    // the cooling towers rising beyond the end of the street
    const conc = pbr('concrete_wall_008', { side: THREE.DoubleSide, color: '#e6ded2' });
    for (const [x, z] of [[-14, -380], [26, -410]]) { const pts = []; for (let i = 0; i <= 26; i++) { const t = i / 26; pts.push(new THREE.Vector2(30 - 15 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62) + (t > 0.8 ? (t - 0.8) * 20 : 0), t * 120)); } const lg = new THREE.LatheGeometry(pts, 72); const uv = lg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 30, uv.getY(i) * 20); g.add(mesh(lg, conc, x, 0, z));
      for (let k = 0; k < 10; k++) { const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0.85, fog: true })); s2.userData = { x: STREET.x + x, z: z, k, big: 1 }; g.add(s2); steams.push(s2); } }
    g.add(mesh(tiled(new THREE.PlaneGeometry(900, 900), 900, 900, 8), pbr('aerial_grass_rock', { color: '#b8c4a0' }), 0, -0.05, -300, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  }

  const pool = [0, 1, 2].map(() => { const l = new THREE.PointLight('#fff4e0', 0, 9, 1.6); add(l); return l; });
  function aimSun(target, size) { sun.target.position.set(...target); sun.position.copy(sun.target.position).add(state.sunDir.clone().multiplyScalar(200)); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 10, far: 600 }); sun.shadow.camera.updateProjectionMatrix(); }
  // ---------- the extra places (one module each; a missing or broken module only leaves its place empty) ----------
  const K = { THREE, S, add, prop, need, grass, pbr, tiled, pbox, mesh, box, boxB, cyl, sph, plane, M, glowM, glass, paint, metal, canvasTex, rng, checker, L, steams, steamTex, kits, hash, uTime, PH, TL };
  const mods = [];
  for (const [file, O] of MODULES) { try { const mod = await import(`./${file}.js`); const r = await mod.build(K, O); if (r) mods.push(r); } catch (e) { if (!String(e).includes('Failed to fetch')) console.log('set module', file, 'failed:', e && e.stack || e); } }
  const world = { scene: S, sun, state, setTime, aimSun, ground, practicals: [],
    get sunDir() { return state.sunDir; },
    groundAt() { return 0; },
    reset() { this.practicals = []; },
    apply(st, f) { if (st.time) setTime(st.time); const t = f / 24;
      steams.forEach(s => { const big = s.userData.big ? 2 : 1; const u = ((t * 0.06 + s.userData.k / 18) % 1); const x0 = s.userData.big ? s.userData.x - STREET.x : s.userData.x;
        s.position.set(x0 + Math.sin(s.userData.k * 2.1 + t * 0.3) * (2 + u * 10) * big + u * 16 * big, (s.userData.big ? 120 : 68) + u * 50 * big, s.userData.z + Math.cos(s.userData.k * 1.7) * 3 * big); const sc = (16 + u * 34) * big; s.scale.set(sc, sc * 0.85, 1); s.material.opacity = 0.92 * (1 - u * 0.75); }); mods.forEach(m => m.apply && m.apply(st, f)); },
    setHeld() {},
    lightsNow() { const out = []; pool.forEach(pl => { if (pl.intensity > 0.01) out.push({ p: pl.position.clone(), col: pl.color.clone(), i: pl.intensity, r: pl.distance }); }); return out; },
    onCam(cam, f) { const c = cam.position; const near = lampPos.map(l => ({ l, d: l.p.distanceTo(c) })).sort((a, b) => a.d - b.d).slice(0, pool.length);
      pool.forEach((pl, i) => { const n = near[i]; if (!n) { pl.intensity = 0; return; } pl.position.copy(n.l.p); pl.color.set(n.l.col); pl.distance = n.l.r; pl.intensity = n.l.i; }); this.practicals = []; },
    update(t) { uTime.value = t; mods.forEach(m => m.update && m.update(t)); },
  };
  setTime('day'); world.reset(); aimSun([0, 0, -10], 30);
  return world;
}
