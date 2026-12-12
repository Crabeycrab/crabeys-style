// TOWN: Cedar Bend's main street and a residential lane. Origin O = the STREET place (240, 0, 0); everything below is
// relative to O (metres). The road of sets/world.js runs along -z (asphalt x -7..7, sidewalks x +-7..11, 0.18 high);
// this module rebuilds the near part of it (z +48..-58) as a dense, lived-in small-town main street and adds a lane.
//
//   MAIN STREET (looking -z from z ~ +26: the cooling towers of world.js stand at the far end, z ~ -400)
//     right side (x > 0, facades at x = +11 facing -x, in the sun):  z +46..+20 the motel (set back, parking lot in front,
//       pole sign MOTEL / NO VACANCY by the curb at z +31), z +18..+6 the bank (stone, columns, clock), z +4..-8 HOWARD'S
//       DINER (neon, booths inside, cafe tables outside), z -8..-20 the hardware store (ladders, cans, planters out front),
//       then pharmacy, bakery, books.
//     left side (x < 0, facades at x = -11 facing +x, in light shade): post office, florist, the school bus stop
//       (z +12 on the sidewalk), barber, toys, antiques, ice cream, thrift.
//     sidewalks: trees in grates, planters, benches, lamps, hydrants, bins, bikes, parking meters, news boxes, wooden
//       power poles with wires; parked cars along both curbs (x +-5.4), driving cars in the inner lanes (x +-1.75).
//   LANE (Maple Lane, a T at the top of main street): the lane runs along x at z 66..72. North side houses face +z
//     (south, toward the camera of the usual lane shots, the towers rising behind them):
//       Kenji's house  x 24.5..35.5, front wall z 50, porch z 50..52.6 (floor 0.62), path x 30, driveway x 20.5
//       Rosa's house   x 42.5..53.5, front wall z 50, porch z 50..52.6, picket fence z 63, driveway x 57 (garage behind)
//     neighbours west and east, and a row of houses across the lane (z 86 facing -z). The civil-defence siren pole stands
//     at the corner (x 10, z 64.4).
// State switches (st): cars (seconds the traffic has driven; false = no moving cars; default f / 24), era ('1979':
//   1970s cars, the station wagon packed with an open tailgate in Rosa's drive, no modern cars or dishes), siren (flashing
//   beacon on the pole), vacancy (true = "VACANCY", false = "NO VACANCY"; default false when busy), busy (pickups and
//   work vans with ladders at the motel and along main street), protest (the NOT AGAIN placards by the bank).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const SPOTS = {
  protest: [9.2, 0.18, 7.4],          // Rosa with her NOT AGAIN sign, sidewalk in front of the bank, facing the road
  protest2: [9.6, 0.18, 9.2],         // a supporter beside her
  protest3: [8.7, 0.18, 5.6],         // another supporter
  passer1: [9.4, 0.18, 0.8],          // a passer-by in front of the diner
  passer2: [-9.2, 0.18, 4.0],         // a passer-by across the street (left sidewalk)
  busstop: [-9.6, 0.18, 12.2],        // waiting at the school bus stop
  dinerDoor: [10.2, 0.18, -3.4],      // outside Howard's door
  motelDoor: [24.2, 0, 34.0],         // in front of motel room 6 (ground floor), facing -x
  motelLot: [19.5, 0, 31.5],          // in the motel parking lot
  kenjiPorch: [29.0, 0.62, 51.6],     // on Kenji's porch, by the rocking chair
  kenjiYard: [27.0, 0, 57.0],         // Kenji's front lawn by the swing tree
  rosaPorch: [47.2, 0.62, 51.6],      // on Rosa's porch
  rosaYard: [49.0, 0, 58.5],          // Rosa's front walk
  tailgate: [57.0, 0, 62.4],          // behind the station wagon's open tailgate (1979) in Rosa's drive
  laneMid: [40.0, 0, 68.6],           // the middle of the lane between the two houses
};
export const CAMS = {
  streetWide: { pos: [-2.2, 1.75, 30], tgt: [1.6, 4.2, -30], fov: 50 },
  protestMed: { pos: [3.4, 1.5, 13.8], tgt: [9.1, 1.6, 6.6], fov: 44 },
  streetReverse: { pos: [3.0, 1.7, -24], tgt: [-1.0, 3.2, 20], fov: 52 },
  motelWide: { pos: [8.5, 1.7, 22], tgt: [24, 3.0, 36], fov: 50 },
  laneWide: { pos: [40.5, 1.75, 84.5], tgt: [39.5, 3.3, 52], fov: 50 },
  porchToPorch: { pos: [38.6, 1.45, 60.5], tgt: [38.6, 1.5, 51], fov: 58 },
  carMed: { pos: [53.0, 1.5, 70.5], tgt: [57.0, 1.0, 59.0], fov: 42 },
};

export async function build(K, O) {
  const { prop, need, pbr, paint, metal, glowM, canvasTex, rng, L, kits } = K;
  await need(['painted_wooden_bench', 'planter_box_01', 'planter_box_02', 'planter_box_03', 'potted_plant_02', 'outdoor_table_chair_set_01', 'Rockingchair_01',
    'standing_chalkboard_01', 'wooden_ladder', 'vintage_suitcase', 'watering_can_metal_01', 'plastic_monobloc_chair_01', 'shrub_03', 'shrub_04', 'planter_pot_clay']);
  const root = new THREE.Group(); root.position.copy(O); K.add(root);
  const SS = new THREE.Group(); root.add(SS);   // main street static (merged at the end)
  const LS = new THREE.Group(); root.add(LS);   // lane static (merged at the end)
  const PR = new THREE.Group(); root.add(PR);   // props (kept as they are)
  const DYN = new THREE.Group(); root.add(DYN); // switchable things
  const R = rng(4242); const TAU = Math.PI * 2;

  // ---------- hide what this module rebuilds: the near blocks of world.js's street, its dead-looking trees (heavy), covered cars ----------
  const street = K.S.children.find(o => o.isGroup && o !== root && o.position.distanceTo(O) < 0.01);
  if (street) { const heavy = new Set(); for (const n of ['tree_small_02', 'island_tree_01', 'covered_car']) kits[n] && kits[n].traverse(o => o.isMesh && heavy.add(o.geometry));
    for (const c of street.children) { const p = c.position; if (Math.abs(p.x) > 9.7 && Math.abs(p.x) < 40 && p.z > -58.5 && p.z < 60) c.visible = false; }
    street.traverse(o => { if (o.isMesh && heavy.has(o.geometry)) o.visible = false; }); }

  // ---------- helpers ----------
  const tex = {}; const TL = K.TL || new THREE.TextureLoader();
  function img(path, srgb = true, rep = true) { if (!tex[path]) { const t = TL.load(path); if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; tex[path] = t; } return tex[path]; }
  function uvBox(w, h, d, tile) { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal;
    for (let i = 0; i < uv.count; i++) { const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)); const sx = nx > 0.5 ? d : w, sy = ny > 0.5 ? d : h; uv.setXY(i, uv.getX(i) * sx / tile, uv.getY(i) * sy / tile); } return g; }
  // a box, base at y (bottom), centred on x/z; tile > 0 gives world-scale UVs
  function bx(p, w, h, d, mat, x, y, z, o = {}) { const g = o.tile ? uvBox(w, h, d, o.tile) : new THREE.BoxGeometry(w, h, d); const m = new THREE.Mesh(g, mat); m.position.set(x, y + h / 2, z);
    if (o.rx) m.rotation.x = o.rx; if (o.ry) m.rotation.y = o.ry; if (o.rz) m.rotation.z = o.rz; m.castShadow = o.cast ?? true; m.receiveShadow = true; if (o.ink === false) m.userData.ink = false; p.add(m); return m; }
  function cy(p, rt, rb, h, mat, x, y, z, o = {}) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, o.seg ?? 16), mat); m.position.set(x, y + h / 2, z); if (o.rx) m.rotation.x = o.rx; if (o.rz) m.rotation.z = o.rz; if (o.ry) m.rotation.y = o.ry; m.castShadow = o.cast ?? true; m.receiveShadow = true; p.add(m); return m; }
  function pl(p, w, h, mat, x, y, z, o = {}) { const g = new THREE.PlaneGeometry(w, h); if (o.tile) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / o.tile, uv.getY(i) * h / o.tile); }
    const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); if (o.rx !== undefined) m.rotation.x = o.rx; if (o.ry !== undefined) m.rotation.y = o.ry; if (o.rz !== undefined) m.rotation.z = o.rz; m.castShadow = o.cast ?? false; m.receiveShadow = true; if (o.ink === false) m.userData.ink = false; if (o.alpha) m.userData.alphaMap = o.alpha; p.add(m); return m; }
  const ground = (p, w, d, mat, x, z, y = 0.01, tile = 0) => pl(p, w, d, mat, x, y, z, { rx: -Math.PI / 2, tile });
  // tube along points (wires, ropes, rails)
  function tube(p, pts, r, mat, seg = 24) { const cv = new THREE.CatmullRomCurve3(pts); const m = new THREE.Mesh(new THREE.TubeGeometry(cv, seg, r, 6), mat); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; }
  function sag(a, b, s, n = 10) { const out = []; for (let i = 0; i <= n; i++) { const t = i / n; out.push(a.clone().lerp(b, t).add(new THREE.Vector3(0, -s * 4 * t * (1 - t), 0))); } return out; }
  const PH = 'assets/ph/';
  const P = (n, o) => prop(n, { parent: PR, ...o });

  // ---------- materials ----------
  const M = {
    brickO: pbr('red_bricks_04', { color: '#ffd9c0', normal: 1.4 }), brickR: pbr('red_brick_03', { color: '#ffc8b0', normal: 1.3 }), brickY: pbr('yellow_bricks', { color: '#fff4dc' }),
    brickMix: pbr('brick_wall_005', { color: '#ffe4d4' }), stone: pbr('white_sandstone_blocks_02', { color: '#fff8ee' }), plCream: pbr('painted_plaster_wall', { color: '#f6e7c6' }),
    plBlue: pbr('painted_plaster_wall', { color: '#b8d2e6' }), plMint: pbr('painted_plaster_wall', { color: '#cfe8d2' }), plPink: pbr('painted_plaster_wall', { color: '#f2c8c0' }),
    conc: pbr('concrete_pavement'), concB: pbr('brushed_concrete', { color: '#e6e0d6' }), asph: pbr('asphalt_02', { color: '#9a9a9e' }), deck: pbr('wood_floor_deck', { color: '#c8c4bc' }),
    lawn: pbr('leafy_grass', { color: '#b6e27a', normal: 1.2 }), gravel: pbr('gravel_road', { color: '#8a6a52' }), garageDoor: pbr('wooden_garage_door', { color: '#f4f0e8' }),
    trim: paint('#f6f2e8', 0.45), trimG: paint('#2f5a44', 0.4), trimR: paint('#9a2e26', 0.4), trimN: paint('#1f2f4a', 0.4), trimK: paint('#26282c', 0.35), cream: paint('#efe2c4', 0.5),
    chrome: metal('#e8eaee', 0.12), alu: metal('#b8bcc2', 0.3), iron: paint('#1c1e20', 0.5), brass: metal('#c8a050', 0.25), rubber: paint('#141414', 0.92), wood: paint('#7a5232', 0.7),
    white: paint('#f8f6f0', 0.5), black: paint('#18181a', 0.6), poleWood: paint('#5e4a36', 0.85), wire: paint('#121212', 0.6),
    glassShop: new THREE.MeshPhysicalMaterial({ color: '#dfe9f0', roughness: 0.03, metalness: 0.0, transparent: true, opacity: 0.22, envMapIntensity: 2.2, clearcoat: 1, depthWrite: false }),
    glassDark: new THREE.MeshPhysicalMaterial({ color: '#27343e', roughness: 0.05, metalness: 0.3, envMapIntensity: 1.8, clearcoat: 1 }),
  };
  const bark = new THREE.MeshStandardMaterial({ map: img(PH + 'models/island_tree_02/textures/island_tree_02_branches_diff_1k.jpg'), normalMap: img(PH + 'models/island_tree_02/textures/island_tree_02_branches_nor_gl_1k.jpg', false), roughness: 0.95, color: '#d8d0c4' });

  // ---------- painted textures ----------
  // a cluster of sunlit leaves (alpha), the building block of every tree crown, hedge and bush
  function leafTex(key, pal, n = 150, shape = 1) { return canvasTex(key, 512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); const r = rng(key.length * 31 + n);
    for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * w * 0.4; const x = w / 2 + Math.cos(a) * d, y = h / 2 + Math.sin(a) * d * 0.92; const L = w * (0.06 + r() * 0.05) * shape, Wd = L * (0.38 + r() * 0.12);
      c.save(); c.translate(x, y); c.rotate(r() * TAU); const col = pal[Math.floor(r() * pal.length)]; c.fillStyle = col; c.beginPath(); c.moveTo(-L, 0); c.quadraticCurveTo(0, -Wd * 1.25, L, 0); c.quadraticCurveTo(0, Wd * 1.25, -L, 0); c.fill();
      c.strokeStyle = 'rgba(255,255,220,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-L * 0.9, 0); c.lineTo(L * 0.85, 0); c.stroke(); c.fillStyle = 'rgba(0,30,0,0.18)'; c.beginPath(); c.moveTo(-L, 0); c.quadraticCurveTo(0, Wd * 1.25, L, 0); c.quadraticCurveTo(0, Wd * 0.4, -L, 0); c.fill(); c.restore(); } }, { aniso: 4 }); }
  const LEAF = leafTex('twLeafA', ['#9bd448', '#86c63c', '#6fb234', '#b8e25e', '#5c9e2c', '#a4d850', '#4f8c28']);
  const LEAF2 = leafTex('twLeafB', ['#7fc040', '#69ac36', '#97cf4a', '#558f2c', '#aed858', '#466f22'], 170, 0.85);
  const HEDGE = leafTex('twLeafH', ['#4f8f2e', '#5ea036', '#3f7a26', '#6cae3c', '#35691f'], 260, 0.55);
  // flowers among leaves (window boxes, beds, planters)
  const FLOW = canvasTex('twFlow', 512, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const r = rng(77); const pal = ['#e8283c', '#ff5a8a', '#ffd23c', '#ffffff', '#c03ad0', '#ff8a2a', '#e8283c'];
    for (let i = 0; i < 160; i++) { const x = r() * w, y = h * 0.35 + r() * h * 0.62; c.fillStyle = ['#3e7a26', '#4f9030', '#62a83a'][i % 3]; c.beginPath(); c.ellipse(x, y, 14 + r() * 10, 6 + r() * 5, r() * 3, 0, TAU); c.fill(); }
    for (let i = 0; i < 120; i++) { const x = 10 + r() * (w - 20), y = h * 0.12 + r() * h * 0.6, rr = 6 + r() * 7; const col = pal[Math.floor(r() * pal.length)]; c.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * rr * 0.6, y + Math.sin(a) * rr * 0.6, rr * 0.55, 0, TAU); c.fill(); } c.fillStyle = '#ffe680'; c.beginPath(); c.arc(x, y, rr * 0.3, 0, TAU); c.fill(); } }, { aniso: 4 });
  const GRASS = canvasTex('twGrass', 256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const r = rng(9); for (let i = 0; i < 90; i++) { const x = w * 0.1 + r() * w * 0.8, ht = h * (0.4 + r() * 0.55), b = (r() - 0.5) * 40; c.strokeStyle = ['#7cbf3c', '#5fa52f', '#9ad04c', '#4a8a26', '#b2dc64'][i % 5]; c.lineWidth = 3 + r() * 3; c.beginPath(); c.moveTo(x, h); c.quadraticCurveTo(x + b * 0.3, h - ht * 0.6, x + b, h - ht); c.stroke(); } }, { aniso: 4 });
  // window panes: a room behind the glass (curtains, blinds, a lamp) that the sky reflects in
  const paneTex = (k, curtain, room, blinds) => canvasTex('twPane' + k, 128, 192, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, room[0]); g.addColorStop(1, room[1]); c.fillStyle = g; c.fillRect(0, 0, w, h); const r = rng(k * 7 + 3);
    if (blinds) { for (let y = 0; y < h * 0.62; y += 7) { c.fillStyle = blinds; c.fillRect(0, y, w, 5); c.fillStyle = 'rgba(0,0,0,0.15)'; c.fillRect(0, y + 5, w, 2); } }
    if (curtain) for (const side of [0, 1]) { for (let i = 0; i < 6; i++) { const x = side ? w - 34 + i * 6 : i * 6; c.fillStyle = i % 2 ? curtain : shade(curtain, 0.82); c.fillRect(x, 0, 6, h); } }
    c.fillStyle = 'rgba(255,240,200,0.25)'; if (r() < 0.5) { c.beginPath(); c.arc(w * (0.35 + r() * 0.3), h * 0.55, 10, 0, TAU); c.fill(); } });
  function shade(hex, k) { const c = new THREE.Color(hex).multiplyScalar(k); return '#' + c.getHexString(); }
  const paneMats = [['#f4ecd8', ['#5a4a40', '#2a2420']], ['#e8a8a0', ['#4a4440', '#262220']], [null, ['#3e4a52', '#1c2226'], '#e8e4da'], ['#c8dcc0', ['#4a4238', '#221e1a']], ['#f0d890', ['#504438', '#2a221c']], [null, ['#2e3438', '#16181a']]]
    .map(([cu, room, bl], i) => { const m = new THREE.MeshPhysicalMaterial({ map: paneTex(i, cu, room, bl), roughness: 0.04, metalness: 0.1, envMapIntensity: 1.5, clearcoat: 1, clearcoatRoughness: 0.03 }); return m; });
  // lettering on signs
  function signT(key, text, { w = 1024, h = 160, bg = '#1f4a34', fg = '#f6e6b0', font = 'bold 96px DejaVu Serif', border = '#d8b860', sub = null, subFont = 'bold 34px DejaVu Sans', shadow = true } = {}) {
    return canvasTex('twS' + key, w, h, (c) => { if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); const r = rng(key.length); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},0.04)`; c.fillRect(r() * w, r() * h, 2 + r() * 8, 2); } } else c.clearRect(0, 0, w, h);
      if (border) { c.strokeStyle = border; c.lineWidth = h * 0.05; c.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12); }
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font; const y = sub ? h * 0.42 : h * 0.53;
      if (shadow) { c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillText(text, w / 2 + 4, y + 4); } c.fillStyle = fg; c.fillText(text, w / 2, y);
      if (sub) { c.font = subFont; c.fillText(sub, w / 2, h * 0.8); } }); }
  const sm = (t, rough = 0.45, o = {}) => new THREE.MeshStandardMaterial({ map: t, roughness: rough, envMapIntensity: 0.8, ...o });

  // ---------- trees: a real bark trunk and a crown of sunlit leaf clusters (cheap cards, lit as one soft volume) ----------
  const crownMat = (map) => { const m = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75, vertexColors: true, envMapIntensity: 0.9, emissive: new THREE.Color('#1c3a08'), emissiveIntensity: 0.55 });
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = gl_FrontFacing ? 1.0 : -1.0; vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal; vec3 geometryNormal = normal;'); };
    m.customProgramCacheKey = () => 'twCrown'; return m; };
  const CM = { a: crownMat(LEAF), b: crownMat(LEAF2), h: crownMat(HEDGE) };
  // cards spread over blobs; normals point out of the whole crown (soft volume light), inner cards darker (occlusion)
  function crownGeo(blobs, per, size, seed, centre) { const r = rng(seed); const pos = [], nor = [], uv = [], col = [], idx = []; const cc = centre || new THREE.Vector3();
    const q = new THREE.Quaternion(), e = new THREE.Euler(); let vi = 0;
    for (const b of blobs) for (let i = 0; i < per; i++) { const u = r() * TAU, v = Math.acos(2 * r() - 1), rr = Math.pow(r(), 0.35);
      const p = new THREE.Vector3(Math.sin(v) * Math.cos(u) * b.rx * rr, Math.cos(v) * b.ry * rr, Math.sin(v) * Math.sin(u) * b.rz * rr).add(b.c);
      e.set(r() * TAU, r() * TAU, r() * TAU); q.setFromEuler(e); const s = size * (0.75 + r() * 0.5);
      const out = p.clone().sub(cc); const nOut = out.clone().normalize(); const dk = Math.min(1, out.length() / (b.rx + b.c.clone().sub(cc).length() * 0.6 + 0.01));
      const k = 0.55 + 0.45 * Math.pow(dk, 0.8) + (nOut.y > 0 ? nOut.y * 0.12 : 0);
      for (const [a, bb] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const vtx = new THREE.Vector3(a * s / 2, bb * s / 2, 0).applyQuaternion(q).add(p); pos.push(vtx.x, vtx.y, vtx.z);
        const n = vtx.clone().sub(cc).normalize().multiplyScalar(0.8).add(new THREE.Vector3(0, 0, 1).applyQuaternion(q).multiplyScalar(0.2)).normalize(); nor.push(n.x, n.y, n.z); uv.push((a + 1) / 2, (bb + 1) / 2); col.push(k, k, k * 0.97); }
      idx.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3); vi += 4; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g; }
  // a few tree designs, each geometry shared by every tree of its kind
  const treeKinds = [];
  for (let t = 0; t < 3; t++) { const r = rng(100 + t * 17); const H0 = 3.0 + t * 0.4, top = 7.4 + t * 0.9; const blobs = [];
    blobs.push({ c: new THREE.Vector3(0, top - 1.6, 0), rx: 2.6 + t * 0.3, ry: 1.9, rz: 2.6 + t * 0.3 });
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + r(); const d = 1.6 + r() * 1.0; blobs.push({ c: new THREE.Vector3(Math.cos(a) * d, H0 + 1.4 + r() * (top - H0 - 2.2), Math.sin(a) * d), rx: 1.4 + r() * 0.7, ry: 1.1 + r() * 0.5, rz: 1.4 + r() * 0.7 }); }
    const cc = new THREE.Vector3(0, (H0 + top) / 2 + 0.3, 0);
    const branches = []; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + r(); branches.push([a, 0.5 + r() * 0.35, 2.2 + r() * 1.2]); }
    treeKinds.push({ geo: crownGeo(blobs, 46, 1.25, 300 + t, cc), H0, branches, mat: t === 1 ? CM.b : CM.a }); }
  function tree(p, x, z, kind = 0, s = 1, ry = 0, o = {}) { const T = treeKinds[kind % treeKinds.length]; const g = new THREE.Group(); g.position.set(x, o.y || 0, z); g.rotation.y = ry; g.scale.setScalar(s); p.add(g);
    cy(g, 0.13, 0.2, T.H0 + 0.6, bark, 0, 0, 0, { seg: 10 }); cy(g, 0.22, 0.32, 0.35, bark, 0, 0, 0, { seg: 10 });
    for (const [a, tilt, len] of T.branches) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, len, 7), bark); b.position.set(Math.cos(a) * Math.sin(tilt) * len / 2, T.H0 + Math.cos(tilt) * len / 2, Math.sin(a) * Math.sin(tilt) * len / 2);
      b.lookAt(new THREE.Vector3(Math.cos(a) * Math.sin(tilt) * len, T.H0 + Math.cos(tilt) * len, Math.sin(a) * Math.sin(tilt) * len)); b.rotateX(Math.PI / 2); b.castShadow = true; g.add(b); }
    const cr = new THREE.Mesh(T.geo, o.mat || T.mat); cr.castShadow = true; cr.receiveShadow = true; cr.userData.ink = false; cr.userData.alphaMap = (o.mat || T.mat).map; cr.userData.keep = true; g.add(cr); return g; }
  // a bush / hedge of leaf cards over a box or a round blob
  function bush(p, x, y, z, rx, ry, rz, n, seed, mat = CM.h, size = 0.55) { const g = crownGeo([{ c: new THREE.Vector3(0, 0, 0), rx, ry, rz }], n, size, seed, new THREE.Vector3(0, -ry * 0.6, 0));
    const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; m.userData.ink = false; m.userData.alphaMap = mat.map; m.userData.keep = true; p.add(m); return m; }
  function hedge(p, x0, x1, z, h, d, seed, alongZ = false) { const len = Math.abs(x1 - x0), cx = (x0 + x1) / 2; const n = Math.round(len * 26);
    const blobs = []; for (let i = 0; i < Math.ceil(len / 1.2); i++) blobs.push({ c: new THREE.Vector3(-len / 2 + 0.6 + i * 1.2, 0, 0), rx: 0.75, ry: h / 2, rz: d / 2 });
    const g = crownGeo(blobs, Math.round(n / blobs.length), 0.5, seed, new THREE.Vector3(0, -h * 0.4, 0)); const m = new THREE.Mesh(g, CM.h); m.position.set(alongZ ? z : cx, h / 2, alongZ ? cx : z); if (alongZ) m.rotation.y = Math.PI / 2;
    m.castShadow = true; m.receiveShadow = true; m.userData.ink = false; m.userData.alphaMap = HEDGE; m.userData.keep = true; p.add(m);
    bx(p, alongZ ? d * 0.7 : len - 0.3, h * 0.85, alongZ ? len - 0.3 : d * 0.7, paint('#2c4a1c', 0.9), alongZ ? z : cx, 0, alongZ ? cx : z, { ink: false }); return m; }
  // flowers: crossed cards of blooms over leaves (beds, window boxes, planters)
  const flowMat = new THREE.MeshStandardMaterial({ map: FLOW, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7, emissive: new THREE.Color('#200808'), emissiveIntensity: 0.4 });
  function flowers(p, x, y, z, len, ht = 0.35, alongZ = false, n = 0) { const k = n || Math.max(2, Math.round(len / 0.35)); for (let i = 0; i < k; i++) { const t = (i + 0.5) / k - 0.5; const a = (i * 2.399) % TAU;
      const m = pl(p, 0.55, ht, flowMat, alongZ ? x + Math.sin(a) * 0.04 : x + t * len, y + ht / 2, alongZ ? z + t * len : z + Math.sin(a) * 0.05, { ry: (alongZ ? Math.PI / 2 : 0) + Math.sin(a) * 0.8, ink: false, alpha: FLOW }); m.userData.keep = true; } }
  // lawn tufts: instanced crossed blades (thousands, cheap)
  const tuftGeo = (() => { const gs = []; for (let k = 0; k < 3; k++) { const g = new THREE.PlaneGeometry(0.34, 0.2); g.translate(0, 0.1, 0); g.rotateY(k * Math.PI / 3); gs.push(g); } return mergeGeometries(gs); })();
  const tuftMat = new THREE.MeshStandardMaterial({ map: GRASS, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, color: '#e8ffd0' });
  function tufts(p, x0, x1, z0, z1, n, seed, sc = 1) { const r = rng(seed); const im = new THREE.InstancedMesh(tuftGeo, tuftMat, n); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < n; i++) { q.setFromAxisAngle(up, r() * TAU); const s = sc * (0.6 + r() * 0.8); m4.compose(new THREE.Vector3(x0 + r() * (x1 - x0), 0, z0 + r() * (z1 - z0)), q, new THREE.Vector3(s, s * (0.7 + r() * 0.6), s)); im.setMatrixAt(i, m4); }
    im.receiveShadow = true; im.userData.ink = false; im.userData.alphaMap = GRASS; p.add(im); return im; }

  // =====================================================================  MAIN STREET
  // shop interiors seen through the glass: a lit back wall painted with the shop's goods
  function interiorTex(kind, seed) { return canvasTex('twInt' + kind, 1024, 512, (c, w, h) => { const r = rng(seed); const wall = { diner: '#f2e2c0', hardware: '#e4e0d4', bank: '#e8dcc6', pharm: '#eef2f0', bakery: '#f6e4cc', books: '#d8c4a4', florist: '#eef2e4', barber: '#e8eef2', toys: '#f4e6d4', antiq: '#d8c8b0', ice: '#fde6ee', thrift: '#eae2d6', post: '#e6e8e4', office: '#e6e2da' }[kind] || '#e8e0d0';
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, shade(wall, 1.0)); g.addColorStop(0.7, shade(wall, 0.85)); g.addColorStop(1, shade(wall, 0.55)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,250,230,0.5)'; for (let i = 0; i < 4; i++) { const x = w * (0.12 + i * 0.25); const lg = c.createRadialGradient(x, 30, 4, x, 60, 160); lg.addColorStop(0, 'rgba(255,248,220,0.7)'); lg.addColorStop(1, 'rgba(255,248,220,0)'); c.fillStyle = lg; c.fillRect(x - 170, 0, 340, 240); c.fillStyle = '#fffbe8'; c.fillRect(x - 40, 0, 80, 10); }
    const goods = ['#c8302a', '#2a6ab0', '#e8b030', '#3a8a4a', '#f0ece0', '#8a4ab0', '#e86a2a', '#2aa0a0'];
    const shelves = (x0, x1, y0, rows, rh, small) => { for (let j = 0; j < rows; j++) { const y = y0 + j * rh; c.fillStyle = '#6a5038'; c.fillRect(x0, y + rh - 8, x1 - x0, 8); for (let x = x0 + 4; x < x1 - 10;) { const bw = small ? 8 + r() * 14 : 14 + r() * 26, bh = rh * (0.45 + r() * 0.42); c.fillStyle = goods[Math.floor(r() * goods.length)]; c.fillRect(x, y + rh - 8 - bh, bw, bh); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x + 2, y + rh - 8 - bh, 3, bh); x += bw + 2; } } };
    if (kind === 'diner') { c.fillStyle = '#c8302a'; c.fillRect(0, h * 0.62, w, 26); c.fillStyle = '#e8e4dc'; c.fillRect(0, h * 0.67, w, h * 0.33); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#1a1a1a' : '#f2eee6'; c.fillRect(i * 64, h * 0.9, 64, h * 0.1); }
      c.fillStyle = '#2a2a2a'; c.fillRect(w * 0.3, h * 0.14, w * 0.4, h * 0.26); c.fillStyle = '#f6f0d8'; c.font = 'bold 30px DejaVu Sans'; c.textAlign = 'center'; c.fillText('BREAKFAST ALL DAY', w / 2, h * 0.21); c.font = '22px DejaVu Sans'; for (let k = 0; k < 4; k++) c.fillText(['EGGS & HASH  4.95', 'PANCAKES  3.50', 'BLT & FRIES  6.25', 'PIE OF THE DAY  2.75'][k], w / 2, h * 0.27 + k * 24);
      for (let i = 0; i < 3; i++) { c.fillStyle = '#e8e8ec'; c.fillRect(60 + i * 330, h * 0.44, 150, 60); c.fillStyle = '#f4c070'; c.fillRect(70 + i * 330, h * 0.47, 40, 30); c.fillStyle = '#d06070'; c.fillRect(120 + i * 330, h * 0.47, 40, 30); } }
    else if (kind === 'bank') { c.fillStyle = '#5a3a24'; c.fillRect(0, h * 0.55, w, h * 0.45); c.fillStyle = '#7a5434'; for (let i = 0; i < 5; i++) c.fillRect(30 + i * 200, h * 0.58, 170, h * 0.36); c.fillStyle = '#c8a050'; for (let i = 0; i < 5; i++) for (let k = 0; k < 6; k++) c.fillRect(40 + i * 200 + k * 28, h * 0.32, 4, h * 0.24); c.fillStyle = '#2a4a3a'; c.fillRect(w * 0.4, h * 0.08, w * 0.2, h * 0.12); }
    else if (kind === 'florist') { for (let i = 0; i < 60; i++) { c.fillStyle = ['#e83a5a', '#ffd23c', '#ffffff', '#c03ad0', '#ff8a2a', '#3a8a3a', '#2e6a2a'][i % 7]; c.beginPath(); c.arc(r() * w, h * 0.3 + r() * h * 0.5, 14 + r() * 24, 0, TAU); c.fill(); } }
    else if (kind === 'barber') { c.fillStyle = '#ffffff'; c.fillRect(80, 60, w - 160, 160); c.fillStyle = 'rgba(160,200,220,0.6)'; c.fillRect(90, 70, w - 180, 140); for (let i = 0; i < 3; i++) { c.fillStyle = '#8a1a1a'; c.fillRect(150 + i * 280, h * 0.5, 120, 150); c.fillStyle = '#c8c8c8'; c.fillRect(190 + i * 280, h * 0.78, 40, 100); } }
    else if (kind === 'post') { c.fillStyle = '#6a5038'; c.fillRect(0, h * 0.55, w, h * 0.45); for (let j = 0; j < 4; j++) for (let i = 0; i < 18; i++) { c.fillStyle = '#c8a050'; c.fillRect(20 + i * 56, 40 + j * 60, 48, 50); c.fillStyle = '#3a2a1a'; c.fillRect(26 + i * 56, 48 + j * 60, 36, 30); } }
    else { const small = kind === 'pharm' || kind === 'books' || kind === 'toys'; shelves(10, w * 0.47, 40, 4, 80, small); shelves(w * 0.53, w - 10, 40, 4, 80, small);
      if (kind === 'bakery' || kind === 'ice') { c.fillStyle = '#f8f4ec'; c.fillRect(0, h * 0.6, w, h * 0.4); c.fillStyle = 'rgba(200,220,230,0.6)'; c.fillRect(20, h * 0.6, w - 40, 60); for (let i = 0; i < 24; i++) { c.fillStyle = kind === 'ice' ? ['#ffd0e0', '#fff0c0', '#c08060', '#d0f0d0'][i % 4] : ['#d8a050', '#c07a3a', '#f0d8a0'][i % 3]; c.beginPath(); c.arc(40 + i * 40, h * 0.66, 14, 0, TAU); c.fill(); } } }
    const fg = c.createLinearGradient(0, h * 0.8, 0, h); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,0.35)'); c.fillStyle = fg; c.fillRect(0, 0, w, h); }); }
  const AW = [['#c8302a', '#f6f0e4'], ['#1f5a96', '#f6f0e4'], ['#2a7a4a', '#f6f0e4'], ['#e0a020', '#f6f0e4'], ['#7a2a5a', '#f4ead8'], ['#e06a2a', '#fbf2e2']];
  function awningMats(k) { const [a, b] = AW[k % AW.length];
    const t = canvasTex('twAwn' + k, 512, 256, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? b : a; c.fillRect(i * w / 16, 0, w / 16 + 1, h); } const r = rng(k); for (let i = 0; i < 3000; i++) { c.fillStyle = `rgba(0,0,0,${0.03 + r() * 0.04})`; c.fillRect(r() * w, r() * h, 2, 1); } const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0.06)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
    const v = canvasTex('twAwnV' + k, 512, 64, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? b : a; c.beginPath(); c.moveTo(i * w / 16, 0); c.lineTo((i + 1) * w / 16, 0); c.lineTo((i + 1) * w / 16, h * 0.62); c.quadraticCurveTo((i + 0.5) * w / 16, h * 1.05, i * w / 16, h * 0.62); c.fill(); } });
    return [new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide }), new THREE.MeshStandardMaterial({ map: v, roughness: 0.85, side: THREE.DoubleSide, alphaTest: 0.5 }), v]; }

  // one building on main street. side +1: right (x > 0, faces -x), -1: left. Local frame: x along the facade (viewer's
  // left to right), y up, z toward the street (front face z = 0, body to z = -10).
  const signsOut = {};
  function building(side, z0, z1, o) { const len = Math.abs(z1 - z0), zc = (z0 + z1) / 2; const F = new THREE.Group(); F.position.set(side * (11 + (o.setback || 0)), 0, zc); F.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2; SS.add(F);
    const H = o.h || 9, gh = o.gh || 4.0, wall = o.wall || M.brickO, tr = o.trim || M.trim, D = o.depth || 10; const hx = len / 2;
    // body above the shop, the block behind the shop room, the room itself (floor, ceiling, side walls, painted back wall)
    bx(F, len, H - gh, D, wall, 0, gh, -D / 2, { tile: 2.2 }); bx(F, len, gh, D - 3.4, wall, 0, 0, -3.4 - (D - 3.4) / 2, { tile: 2.2 });
    if (o.shop !== false) { const it = sm(interiorTex(o.kind || 'office', z0 * 7 + side), 0.9, { emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.0 }); it.emissiveMap = it.map; it.emissiveIntensity = 0.55;
      pl(F, len - 0.6, gh - 0.3, it, 0, (gh - 0.3) / 2, -3.35);
      ground(F, len - 0.6, 3.4, o.kind === 'diner' ? sm(K.checker ? K.checker(5, { a: '#1a1a1a', b: '#f2eee6', n: 8 }) : null, 0.3) : M.deck, 0, -1.7, 0.02, 1.2);
      pl(F, len - 0.6, 3.4, M.cream, 0, gh - 0.3, -1.7, { rx: Math.PI / 2 }); for (const s of [-1, 1]) pl(F, 3.4, gh - 0.3, sm(null, 0.8, { color: '#d8cdb8' }), s * (hx - 0.3), (gh - 0.3) / 2, -1.7, { ry: -s * Math.PI / 2 });
      for (let i = 0; i < Math.floor(len / 3); i++) { const lp = bx(F, 0.9, 0.04, 0.5, glowM('#fff6e0', 1.5), -hx + 1.5 + i * 3, gh - 0.36, -1.5, { cast: false }); lp.userData.ink = false; } }
    // pilasters, kickplate, display windows with mullions, a door, the sign band and the shop cornice
    const sf = o.sfMat || tr; for (const s of [-1, 1]) bx(F, 0.42, gh, 0.3, o.pil || sf, s * (hx - 0.21), 0, 0.05, { tile: 1 });
    const door = o.door ?? (hx * 0.45); const dw = 1.1;
    if (o.shop !== false) { const segs = [[-hx + 0.42, door - dw / 2], [door + dw / 2, hx - 0.42]];
      for (const [a, b] of segs) { if (b - a < 0.2) continue; const w = b - a, cx2 = (a + b) / 2; bx(F, w, 0.6, 0.22, sf, cx2, 0, 0.02); bx(F, w, 0.06, 0.32, sf, cx2, 0.6, 0.04);
        pl(F, w, 2.15, M.glassShop, cx2, 0.66 + 1.075, 0.05, { ink: false }).userData.keep = true;
        const nm = Math.max(1, Math.round(w / 1.7)); for (let i = 0; i <= nm; i++) bx(F, 0.07, 2.2, 0.1, o.mull || M.trimK, a + i * w / nm, 0.62, 0.06); bx(F, w, 0.08, 0.12, o.mull || M.trimK, cx2, 2.78, 0.06); }
      // the door, set back a little, glass with a push bar, a transom above
      bx(F, dw + 0.16, 2.6, 0.08, o.mull || M.trimK, door, 0.18, -0.55); pl(F, dw - 0.2, 2.0, M.glassShop, door, 1.25, -0.5, { ink: false }).userData.keep = true; bx(F, dw - 0.24, 0.05, 0.05, M.brass, door, 1.05, -0.45);
      for (const s of [-1, 1]) bx(F, 0.05, 2.6, 0.6, sf, door + s * (dw / 2 + 0.05), 0.0, -0.25); ground(F, dw + 0.1, 0.6, M.concB, door, -0.25, 0.185);
      bx(F, len - 0.84, 0.08, 0.14, o.mull || M.trimK, 0, 2.9, 0.06); }
    // sign band
    const sb = bx(F, len - 0.84, 0.72, 0.16, sf, 0, 2.98, 0.08); if (o.sign) { const st = o.sign; const sw = Math.min(len - 1.4, st.w || len * 0.72); pl(F, sw, 0.58, sm(signT(st.key, st.text, st.opt), 0.4), 0, 3.34, 0.165, { ink: false }); }
    bx(F, len, 0.18, 0.42, tr, 0, 3.7, 0.12); bx(F, len - 0.2, 0.1, 0.32, tr, 0, 3.88, 0.08);
    // awning
    if (o.awning !== undefined && o.awning !== null) { const [am, vm, vt] = awningMats(o.awning); const aw = (o.awningW || len - 1.2), dep = 1.55, drop = 0.62;
      const ap = pl(F, aw, Math.hypot(dep, drop), am, 0, 2.85 - drop / 2, dep / 2 + 0.1, { rx: -Math.PI / 2 + Math.atan2(drop, dep), cast: true }); ap.rotation.x = -(Math.PI / 2 - Math.atan2(drop, dep)); ap.castShadow = true;
      pl(F, aw, 0.32, vm, 0, 2.85 - drop - 0.14, dep + 0.1, { cast: true, alpha: vt });
      for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(dep, -drop); sh.lineTo(dep, -drop - 0.3); sh.lineTo(0, -0.08); const sg = new THREE.Mesh(new THREE.ShapeGeometry(sh), am); sg.position.set(s * aw / 2, 2.85, 0.1); sg.rotation.y = -Math.PI / 2; sg.castShadow = true; F.add(sg); }
      for (const s of [-0.48, 0.48]) bx(F, 0.03, 0.03, dep, M.iron, s * aw, 2.85 - drop - 0.02, dep / 2 + 0.1, { rx: Math.atan2(drop, dep) }); }
    // upper floors: windows with frames, sills, lintels; optional flower boxes and a bay
    const rows = Math.max(1, Math.floor((H - gh - 0.9) / 2.9)); const nw = o.nw || Math.max(2, Math.floor(len / 2.7)); const ww = o.ww || 1.05, wh = o.wh || 1.75;
    for (let r2 = 0; r2 < rows; r2++) for (let i = 0; i < nw; i++) { const x = -hx + (i + 0.5) * len / nw, y0 = gh + 0.95 + r2 * 2.9; if (o.bay && r2 === 0 && Math.abs(x) < len * 0.3) continue;
      const pm = paneMats[Math.floor(R() * paneMats.length)]; pl(F, ww, wh, pm, x, y0 + wh / 2, 0.015); const fr = o.wtrim || tr;
      bx(F, ww + 0.16, 0.08, 0.08, fr, x, y0 + wh, 0.04); bx(F, ww + 0.16, 0.08, 0.08, fr, x, y0 - 0.08, 0.04); for (const s of [-1, 1]) bx(F, 0.08, wh + 0.08, 0.08, fr, x + s * (ww / 2 + 0.04), y0 - 0.04, 0.04);
      bx(F, ww, 0.05, 0.05, fr, x, y0 + wh * 0.5, 0.03); bx(F, ww + 0.34, 0.08, 0.2, o.sill || M.stone, x, y0 - 0.16, 0.08);
      if (o.lintel !== false) bx(F, ww + 0.42, o.arch ? 0.34 : 0.24, 0.1, o.lintelMat || M.stone, x, y0 + wh + 0.06, 0.05);
      if (o.boxes && r2 === 0) { bx(F, ww + 0.1, 0.22, 0.24, o.boxMat || M.trimG, x, y0 - 0.38, 0.18); flowers(F, x, y0 - 0.16, 0.2, ww + 0.05, 0.3); }
      if (o.shutters) for (const s of [-1, 1]) { const shm = o.shutters; bx(F, 0.42, wh + 0.04, 0.04, shm, x + s * (ww / 2 + 0.32), y0 - 0.02, 0.04); } }
    if (o.bay) { const bw = len * 0.5, by = gh + 0.4, bh = 2.6; bx(F, bw, bh, 0.8, tr, 0, by, 0.4); for (let i = 0; i < 3; i++) { const x = -bw / 2 + (i + 0.5) * bw / 3; pl(F, bw / 3 - 0.3, 1.7, paneMats[i % paneMats.length], x, by + 1.35, 0.805); }
      bx(F, bw + 0.2, 0.22, 1.0, tr, 0, by + bh, 0.45); bx(F, bw + 0.1, 0.25, 0.9, tr, 0, by - 0.2, 0.4); }
    // cornice: frieze, brackets, dentils, a projecting crown; an optional name block on the parapet
    const cm = o.cornice || tr; bx(F, len, 0.5, 0.1, cm, 0, H - 0.95, 0.05); bx(F, len + 0.1, 0.32, 0.6, cm, 0, H - 0.4, 0.28); bx(F, len + 0.14, 0.1, 0.7, cm, 0, H - 0.08, 0.3);
    for (let i = 0; i <= Math.floor(len / 1.1); i++) bx(F, 0.16, 0.42, 0.42, cm, -hx + 0.2 + i * (len - 0.4) / Math.floor(len / 1.1), H - 0.82, 0.21);
    for (let i = 0; i < Math.floor(len / 0.24); i++) bx(F, 0.09, 0.1, 0.1, cm, -hx + 0.12 + i * 0.24, H - 0.5, 0.15);
    if (o.date) { bx(F, 2.2, 0.8, 0.14, cm, 0, H, 0.02); pl(F, 1.9, 0.55, sm(signT('date' + o.date, o.date, { w: 512, h: 150, bg: '#ece4d2', fg: '#6a5a48', font: 'bold 96px DejaVu Serif', border: null, shadow: false }), 0.7), 0, H + 0.4, 0.095); }
    // blade sign
    if (o.blade) { const b = o.blade; const bt = sm(signT('bl' + b.text, b.text, { w: 512, h: 160, bg: b.bg || '#1f3a5a', fg: b.fg || '#f6ecd0', font: b.font || 'bold 80px DejaVu Serif', border: b.border || '#e0c070' }), 0.4);
      const g2 = new THREE.Group(); g2.position.set(b.x ?? (-hx + 0.9), b.y || 4.9, 0); F.add(g2); bx(g2, 0.05, 0.05, 1.25, M.iron, 0, 0.7, 0.62); bx(g2, 0.04, 0.04, 0.9, M.iron, 0, 0.3, 0.45, { rx: -0.45 });
      const bp = bx(g2, 0.06, 0.62, 1.0, sm(null, 0.5, { color: b.bg || '#1f3a5a' }), 0, 0.05, 0.7); for (const s of [-1, 1]) pl(g2, 1.0, 0.62, bt, s * 0.035, 0.36, 0.7, { ry: s * Math.PI / 2, ink: false }); }
    if (o.extra) o.extra(F, len, H, gh);
    return F; }

  const SIGN = (key, text, bg, fg, font, border, w) => ({ key, text, w, opt: { bg, fg, font: font || 'bold 92px DejaVu Serif', border: border === undefined ? '#d8b860' : border } });
  // ---- right side (x > 0): bank, Howard's diner, hardware, pharmacy, bakery, books
  building(1, 6, 18, { kind: 'bank', h: 10.5, gh: 4.4, wall: M.stone, trim: M.stone, sfMat: M.stone, pil: M.stone, mull: M.brass, nw: 4, wh: 2.0, lintelMat: M.stone, awning: null, door: 0,
    sign: SIGN('bank', 'CEDAR BEND SAVINGS BANK', '#e8e0d0', '#2a3a4a', 'bold 74px DejaVu Serif', null), date: '1911', cornice: M.stone,
    extra: (F, len) => { for (const x of [-4.2, -1.4, 1.4, 4.2]) { cy(F, 0.26, 0.3, 3.9, M.stone, x, 0.1, 0.55, { seg: 20 }); bx(F, 0.72, 0.18, 0.72, M.stone, x, 0.0, 0.55); bx(F, 0.7, 0.22, 0.7, M.stone, x, 3.95, 0.55); }
      bx(F, len - 0.4, 0.5, 1.3, M.stone, 0, 4.15, 0.55); bx(F, len, 0.2, 1.4, M.stone, 0, 0, 0.6, { tile: 1.5 });
      const ck = canvasTex('twClock', 256, 256, (c, w) => { c.fillStyle = '#f8f4e8'; c.beginPath(); c.arc(w / 2, w / 2, w * 0.46, 0, TAU); c.fill(); c.strokeStyle = '#1a1a1a'; c.lineWidth = 8; c.stroke(); c.fillStyle = '#1a1a1a'; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; c.fillRect(w / 2 + Math.cos(a) * w * 0.38 - 4, w / 2 + Math.sin(a) * w * 0.38 - 4, 8, 8); } c.lineWidth = 9; c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w / 2 + 50, w / 2 - 40); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(w / 2, w / 2); c.lineTo(w / 2 - 8, w / 2 - 90); c.stroke(); });
      const cg = new THREE.Group(); cg.position.set(len / 2 - 0.6, 5.0, 0.9); F.add(cg); cy(cg, 0.05, 0.05, 1.1, M.iron, 0, -0.2, -0.45, { rx: Math.PI / 2 }); cy(cg, 0.42, 0.42, 0.18, M.iron, 0, 0.0, 0, { rz: Math.PI / 2, seg: 28 });
      for (const s of [-1, 1]) { const f2 = new THREE.Mesh(new THREE.CircleGeometry(0.37, 28), sm(ck, 0.4)); f2.position.set(s * 0.1, 0.0, 0); f2.rotation.y = s * Math.PI / 2; cg.add(f2); } } });
  building(1, -8, 4, { kind: 'diner', h: 8.2, gh: 4.0, wall: M.brickO, trim: M.trim, sfMat: paint('#c8302a', 0.25), pil: M.chrome, mull: M.chrome, awning: 0, door: -2.6, boxes: true,
    sign: SIGN('diner', "HOWARD'S DINER", '#c8302a', '#fff6e4', 'bold italic 104px DejaVu Serif', '#f6f0e4', 8.4),
    extra: (F, len, H) => { // neon on the parapet, OPEN sign, a menu board on the sidewalk
      const nt = canvasTex('twNeon', 1024, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = 'bold italic 150px DejaVu Serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff4060'; c.shadowBlur = 30; c.fillStyle = '#ffd0da'; c.fillText('Diner', w / 2, h / 2); c.shadowBlur = 0; c.fillStyle = '#fff4f6'; c.fillText('Diner', w / 2, h / 2); });
      const nb = bx(F, 4.6, 1.3, 0.12, M.trimK, 0, H + 0.05, -0.1); const n2 = pl(F, 4.4, 1.1, new THREE.MeshBasicMaterial({ map: nt, transparent: true, color: new THREE.Color(1.8, 1.5, 1.6), depthWrite: false }), 0, H + 0.7, -0.02, { ink: false }); n2.userData.keep = true;
      const ot = canvasTex('twOpen', 256, 128, (c, w, h) => { c.fillStyle = '#100808'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ff3030'; c.lineWidth = 7; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#ff5050'; c.font = 'bold 70px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OPEN', w / 2, h / 2 + 2); });
      const op = pl(F, 0.8, 0.4, new THREE.MeshBasicMaterial({ map: ot, color: new THREE.Color(1.7, 1.7, 1.7) }), 2.6, 2.2, 0.0, { ink: false }); op.userData.keep = true;
      // booths and counter stools inside, seen through the windows
      for (let i = 0; i < 3; i++) { const x = -len / 2 + 2.2 + i * 2.9; if (Math.abs(x + 2.6) < 0.9) continue; bx(F, 1.5, 1.05, 0.5, paint('#b8282a', 0.35), x, 0, -2.6); bx(F, 0.9, 0.06, 0.75, paint('#f0ece4', 0.2), x, 0.74, -1.85); cy(F, 0.05, 0.05, 0.74, M.chrome, x, 0, -1.85); bx(F, 1.5, 0.5, 0.5, paint('#b8282a', 0.35), x, 0, -1.1);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 8, 0, TAU, 0, Math.PI / 2), glowM('#ffe8c0', 1.4)); lamp.position.set(x, 3.2, -1.85); lamp.userData.ink = false; F.add(lamp); } } });
  building(1, -20, -8, { kind: 'hardware', h: 9.6, gh: 4.0, wall: M.brickR, trim: M.cream, sfMat: M.trimG, awning: 2, door: 3.2, boxes: false,
    sign: SIGN('hw', "MILLER'S HARDWARE", '#2a5a3a', '#fff2cc', 'bold 86px DejaVu Sans'), blade: { text: 'HARDWARE', bg: '#c8302a', fg: '#ffffff', font: 'bold 72px DejaVu Sans', x: 5.0 }, date: '1924' });
  building(1, -32, -20, { kind: 'pharm', h: 8.4, wall: M.plCream, trim: M.trim, sfMat: M.trimN, awning: 1, sign: SIGN('ph', 'CEDAR DRUG CO.', '#1f3a5a', '#f6ecd0'), shutters: M.trimN, boxes: true, bay: true });
  building(1, -44, -32, { kind: 'bakery', h: 9.8, wall: M.brickO, trim: M.trim, sfMat: paint('#e8a030', 0.35), awning: 5, sign: SIGN('bk', 'SUNRISE BAKERY', '#f6e6c4', '#8a3a1a', 'bold italic 90px DejaVu Serif', '#8a3a1a'), boxes: true });
  building(1, -58, -44, { kind: 'books', h: 8.0, wall: M.plBlue, trim: M.trim, sfMat: M.trimN, awning: 1, sign: SIGN('bo', 'PAGE TURNER BOOKS', '#f4efe4', '#1f3a5a', 'bold 80px DejaVu Serif', '#1f3a5a'), shutters: M.trimN });
  // ---- left side (x < 0): post office, florist, barber, toys, antiques, ice cream, thrift
  building(-1, 18, 44, { kind: 'post', h: 7.6, wall: M.brickR, trim: M.trim, sfMat: M.trim, awning: null, nw: 7, sign: SIGN('po', 'UNITED STATES POST OFFICE', '#f4efe4', '#1a2a4a', 'bold 64px DejaVu Serif', null, 14), date: 'CEDAR BEND PA', door: 0, lintel: true });
  building(-1, 6, 18, { kind: 'florist', h: 8.6, wall: M.plMint, trim: M.trim, sfMat: paint('#2a6a4a', 0.35), awning: 2, sign: SIGN('fl', "ROSIE'S FLOWERS", '#f6f0e4', '#2a6a4a', 'bold italic 92px DejaVu Serif', '#2a6a4a'), boxes: true, shutters: M.trimG });
  building(-1, -8, 6, { kind: 'barber', h: 10.2, wall: M.brickO, trim: M.trim, sfMat: M.trimN, awning: 0, sign: SIGN('ba', 'MAIN STREET BARBER', '#1f2f4a', '#f6ecd0'), blade: { text: 'BARBER', bg: '#f4f0e6', fg: '#1f2f4a', x: 5.6 }, date: '1898', boxes: true,
    extra: (F, len) => { const bt = canvasTex('twPole', 128, 256, (c, w, h) => { for (let i = -6; i < 14; i++) { c.fillStyle = ['#d0202a', '#ffffff', '#1f4aa0', '#ffffff'][((i % 4) + 4) % 4]; c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32 - 60); c.lineTo(w, i * 32 - 28); c.lineTo(0, i * 32 + 32); c.fill(); } });
      const pg = new THREE.Group(); pg.position.set(-len / 2 + 0.9, 2.1, 0.32); F.add(pg); cy(pg, 0.11, 0.11, 0.85, new THREE.MeshStandardMaterial({ map: bt, roughness: 0.2, emissive: '#ffffff', emissiveMap: bt, emissiveIntensity: 0.25 }), 0, 0, 0, { seg: 20 }); cy(pg, 0.13, 0.13, 0.1, M.chrome, 0, 0.85, 0); cy(pg, 0.13, 0.13, 0.1, M.chrome, 0, -0.1, 0); } });
  building(-1, -20, -8, { kind: 'toys', h: 8.0, wall: M.plPink, trim: M.trim, sfMat: paint('#3a7ac0', 0.35), awning: 3, sign: SIGN('to', 'TOYS & HOBBIES', '#fff4e0', '#c8302a', 'bold 90px DejaVu Sans', '#3a7ac0'), shutters: paint('#3a7ac0', 0.4) });
  building(-1, -32, -20, { kind: 'antiq', h: 10.4, wall: M.brickMix, trim: M.cream, sfMat: paint('#5a2a3a', 0.35), awning: 4, sign: SIGN('an', 'ANTIQUES & COLLECTIBLES', '#5a2a3a', '#f4e4c0', 'bold 70px DejaVu Serif'), date: '1902' });
  building(-1, -44, -32, { kind: 'ice', h: 8.4, wall: M.plCream, trim: M.trim, sfMat: paint('#e86a8a', 0.35), awning: 5, sign: SIGN('ic', 'SCOOPS ICE CREAM', '#fdf0f4', '#c83a6a', 'bold italic 90px DejaVu Serif', '#c83a6a'), boxes: true });
  building(-1, -58, -44, { kind: 'thrift', h: 9.2, wall: M.brickY, trim: M.trim, sfMat: M.trimG, awning: 2, sign: SIGN('th', 'SECOND CHANCE THRIFT', '#2a5a3a', '#f6ecd0', 'bold 72px DejaVu Serif') });

  // ---- the motel (right side, set back behind its parking lot): two storeys of rooms, a walkway, the office, the pole sign
  const MO = new THREE.Group(); MO.position.set(24, 0, 33); SS.add(MO);   // local x: along the street (+z world), z: toward the street (-x world)
  MO.rotation.y = -Math.PI / 2;
  { const len = 26, D = 9, H1 = 3.0; const wallM = pbr('painted_plaster_wall', { color: '#f4e8d0' }); const doorCols = ['#2a7a8a', '#c8502a', '#2a7a8a', '#c8502a', '#2a7a8a', '#c8502a', '#2a7a8a', '#c8502a'];
    bx(MO, len, H1 * 2 + 0.4, D, wallM, 0, 0, -D / 2, { tile: 2 }); bx(MO, len + 0.4, 0.35, D + 0.6, M.trimR, 0, H1 * 2 + 0.4, -D / 2 + 0.3);
    // walkway slab, posts, railing, stairs
    bx(MO, len, 0.22, 1.8, M.concB, 0, H1, 0.9); bx(MO, len, 0.12, 1.9, M.concB, 0, 0, 0.95); for (let i = 0; i <= 8; i++) { const x = -len / 2 + 0.2 + i * (len - 0.4) / 8; bx(MO, 0.14, H1 * 2 + 0.4, 0.14, M.white, x, 0, 1.7); }
    bx(MO, len, 0.06, 0.06, M.white, 0, H1 + 1.05, 1.72); bx(MO, len, 0.05, 0.05, M.white, 0, H1 + 0.55, 1.72); for (let i = 0; i < 104; i++) bx(MO, 0.025, 0.85, 0.025, M.white, -len / 2 + 0.12 + i * 0.25, H1 + 0.22, 1.72);
    for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) { const x = -len / 2 + 1.6 + i * 3.1, y = k * (H1 + 0.22) + (k ? 0 : 0.12); const n = k * 8 + i + 1;
      bx(MO, 0.95, 2.1, 0.06, paint(doorCols[i], 0.35), x, y, 0.03); bx(MO, 1.1, 0.08, 0.1, M.white, x, y + 2.1, 0.03); sph(MO, 0.03, M.brass, x + 0.36, y + 1.0, 0.08);
      const nt = canvasTex('twRoom' + n, 64, 64, (c) => { c.fillStyle = '#f6f2e8'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#1a1a1a'; c.font = 'bold 40px DejaVu Sans'; c.textAlign = 'center'; c.fillText(String(n), 32, 46); }); pl(MO, 0.18, 0.18, sm(nt, 0.6), x, y + 1.75, 0.07);
      pl(MO, 1.5, 1.2, paneMats[(i + k) % paneMats.length], x + 1.35, y + 1.5, 0.02); bx(MO, 1.62, 0.07, 0.12, M.white, x + 1.35, y + 0.86, 0.05); bx(MO, 0.7, 0.4, 0.35, M.alu, x + 1.35, y + 0.35, 0.17);
      const lp = sph(MO, 0.08, glowM('#fff0d0', 1.6), x - 0.75, y + 2.25, 0.12); lp.userData.ink = false; }
    function sph(p, r, mat, x, y, z) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), mat); m.position.set(x, y, z); p.add(m); return m; }
    // stairs at the left end
    for (let i = 0; i < 14; i++) bx(MO, 1.0, 0.08, 0.3, M.concB, -len / 2 - 0.6, i * 0.22, 1.6 - i * 0.27 + 0.6); bx(MO, 0.05, 3.2, 0.05, M.white, -len / 2 - 1.1, 0, 1.9, { rx: 0.0 });
    // the office (front, single storey) with a lit window and an OFFICE sign
    const OF = new THREE.Group(); OF.position.set(len / 2 - 3.2, 0, 4.6); MO.add(OF); bx(OF, 6, 3.4, 4.2, wallM, 0, 0, -2.1, { tile: 2 }); bx(OF, 6.6, 0.3, 4.8, M.trimR, 0, 3.4, -2.0);
    pl(OF, 3.2, 1.6, M.glassShop, -0.8, 1.6, 0.02, { ink: false }).userData.keep = true; pl(OF, 3.0, 1.5, sm(interiorTex('office', 3), 0.9, { emissive: '#ffffff', emissiveIntensity: 0.0 }), -0.8, 1.6, -0.5); bx(OF, 1.0, 2.2, 0.08, M.trimR, 1.9, 0, 0.02);
    pl(OF, 2.4, 0.5, sm(signT('office', 'OFFICE', { w: 512, h: 112, bg: '#9a2e26', fg: '#fff4e0', font: 'bold 76px DejaVu Sans', border: '#fff4e0' }), 0.4), 0.2, 3.05, 0.04, { ink: false });
    // the lot: asphalt with parking stripes, wheel stops
    ground(MO, len + 4, 13, M.asph, 0, 7.6, 0.012, 5); for (let i = 0; i <= 9; i++) { const x = -len / 2 + 1.4 + i * 2.8; ground(MO, 0.1, 5.0, M.white, x, 4.4, 0.02); bx(MO, 1.6, 0.12, 0.2, M.concB, x + 1.4, 0, 2.3); }
    // ice machine and a soda machine glowing under the walkway
    bx(MO, 0.9, 1.9, 0.75, paint('#f2f2f4', 0.3), -len / 2 + 0.7, 0.12, 0.5); const vt = canvasTex('twSoda', 128, 256, (c, w, h) => { c.fillStyle = '#c81a1a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = 'bold 30px DejaVu Sans'; c.save(); c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.fillText('ICE COLD', 0, 10); c.restore(); c.fillStyle = '#ffe8e8'; for (let i = 0; i < 6; i++) c.fillRect(w - 30, 30 + i * 28, 20, 18); });
    bx(MO, 0.9, 1.85, 0.8, paint('#c81a1a', 0.3), -len / 2 + 1.75, 0.12, 0.5); pl(MO, 0.8, 1.7, new THREE.MeshBasicMaterial({ map: vt, color: new THREE.Color(1.25, 1.25, 1.25) }), -len / 2 + 1.75, 1.1, 0.905, { ink: false }).userData.keep = true; }
  // pole sign by the street
  const VAC = {};
  { const g = new THREE.Group(); g.position.set(12.3, 0, 31.5); g.rotation.y = -Math.PI / 2; SS.add(g); for (const s of [-1, 1]) cy(g, 0.11, 0.11, 7.4, M.trimR, s * 1.0, 0, 0);
    const st = canvasTex('twMotel', 512, 256, (c, w, h) => { c.fillStyle = '#1f5a6a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd04a'; c.lineWidth = 12; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#ffd04a'; c.font = 'bold 128px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MOTEL', w / 2, h * 0.44); c.font = 'bold 34px DejaVu Sans'; c.fillStyle = '#ffffff'; c.fillText('CEDAR INN  ·  TV  ·  A/C', w / 2, h * 0.8); });
    bx(g, 3.6, 1.8, 0.4, paint('#1f5a6a', 0.4), 0, 5.4, 0); for (const s of [-1, 1]) { const m = pl(g, 3.4, 1.65, new THREE.MeshStandardMaterial({ map: st, roughness: 0.4, emissive: '#ffffff', emissiveMap: st, emissiveIntensity: 0.35 }), 0, 6.3, s * 0.205, { ry: s > 0 ? 0 : Math.PI, ink: false }); }
    const bulbs = []; for (let i = 0; i < 18; i++) { const x = -1.7 + i * 0.2; for (const yy of [5.42, 7.18]) bulbs.push([x, yy]); } for (const [x, yy] of bulbs) for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), glowM('#fff0b0', 2.4)); b.position.set(x, yy, s * 0.22); b.userData.ink = false; g.add(b); }
    // VACANCY / NO VACANCY panel (the NO lights up or goes dark)
    bx(g, 2.4, 0.7, 0.25, M.trimK, 0, 4.3, 0); const vt = (k, t, col) => canvasTex('twVac' + k, 512, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.font = 'bold 92px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = col; c.shadowBlur = 22; c.fillStyle = col; c.fillText(t, w / 2, h / 2); c.shadowBlur = 0; c.fillStyle = '#ffffff'; c.globalAlpha = 0.55; c.fillText(t, w / 2, h / 2); });
    const vOn = new THREE.MeshBasicMaterial({ map: vt('on', 'VACANCY', '#ff3a3a'), transparent: true, depthWrite: false, color: new THREE.Color(2.2, 1.6, 1.6) });
    const noOn = new THREE.MeshBasicMaterial({ map: vt('no', 'NO', '#ff3a3a'), transparent: true, depthWrite: false, color: new THREE.Color(2.2, 1.6, 1.6) }), noOff = new THREE.MeshBasicMaterial({ map: vt('noOff', 'NO', '#5a2020'), transparent: true, depthWrite: false, color: new THREE.Color(0.6, 0.5, 0.5) });
    VAC.no = []; for (const s of [-1, 1]) { const ry = s > 0 ? 0 : Math.PI; const a = pl(g, 1.55, 0.4, vOn, s * 0.25, 4.62, s * 0.13, { ry, ink: false }); a.userData.keep = true; const b2 = pl(g, 0.6, 0.4, noOn, -s * 0.85, 4.62, s * 0.13, { ry, ink: false }); b2.userData.keep = true; VAC.no.push(b2); }
    VAC.on = noOn; VAC.off = noOff; DYN.add(g.parent === SS ? new THREE.Group() : new THREE.Group()); }
  // planting strip and a low hedge along the motel lot
  hedge(SS, 11.6, 11.6, 0, 0.7, 0.7, 77, false);

  // =====================================================================  SIDEWALK LIFE
  // trees in iron grates, both sides (beyond the rebuilt blocks too, replacing world.js's leafless ones)
  const grateM = paint('#262624', 0.6);
  for (const s of [-1, 1]) for (let k = 0; k < 15; k++) { const z = 40 - k * 15 - (s > 0 ? 6 : 0); if (s > 0 && z > 18 && z < 46) continue; const x = s * 8.6;
    if (k < 7) { bx(SS, 1.3, 0.03, 1.3, grateM, x, 0.18, z); }
    tree(PR, x, z, (k + (s > 0 ? 1 : 0)) % 3, 0.92 + ((k * 7) % 5) * 0.06, k * 1.3, { y: 0.18 }); }
  // the existing street lamps stay; more lamps in the new blocks
  for (const s of [-1, 1]) for (const z of [8, 22, 36]) P('street_lamp_01', { x: s * 7.6, y: 0.18, z, ry: s > 0 ? -Math.PI / 2 : Math.PI / 2, s: 1.15 });
  // hanging flower baskets on the lamps
  for (const s of [-1, 1]) for (const z of [8, 22, 36, -8, -22, -36, -50]) { bush(PR, s * 7.6, 3.1, z, 0.36, 0.26, 0.36, 26, z * 3 + s, CM.h, 0.32); flowers(PR, s * 7.6, 3.0, z, 0.5, 0.32, false, 2); flowers(PR, s * 7.6, 3.0, z, 0.5, 0.32, true, 2); }
  // benches, planters, bins, news boxes, bikes, parking meters, hydrants
  const newsBox = (x, z, col, ry, label) => { const g = new THREE.Group(); g.position.set(x, 0.18, z); g.rotation.y = ry; SS.add(g); bx(g, 0.5, 0.72, 0.45, paint(col, 0.35), 0, 0.28, 0); cy(g, 0.03, 0.03, 0.3, M.iron, -0.18, 0, 0); cy(g, 0.03, 0.03, 0.3, M.iron, 0.18, 0, 0);
    pl(g, 0.38, 0.22, M.glassShop, 0, 0.74, 0.228, { ink: false }); pl(g, 0.4, 0.12, sm(signT('nb' + label, label, { w: 256, h: 64, bg: col, fg: '#ffffff', font: 'bold 34px DejaVu Sans', border: null }), 0.4), 0, 0.92, 0.228); bx(g, 0.52, 0.04, 0.47, paint(col, 0.3), 0, 1.0, 0); };
  newsBox(-10.4, 9.0, '#1f4aa0', Math.PI / 2, 'GAZETTE'); newsBox(-10.4, 8.3, '#c8302a', Math.PI / 2, 'TODAY'); newsBox(10.4, -10.0, '#e8b020', -Math.PI / 2, 'LEDGER');
  for (const [x, z, ry] of [[-10.2, 3.0, Math.PI / 2], [10.3, 12.4, -Math.PI / 2], [-10.3, -26, Math.PI / 2], [10.3, -38, -Math.PI / 2], [-10.3, 30, Math.PI / 2]]) P('painted_wooden_bench', { x, y: 0.18, z, ry, s: 1.35 });
  for (const [x, z, k] of [[10.5, 16.2, 2], [10.5, 5.6, 2], [-10.5, 16.8, 1], [-10.5, 6.6, 1], [10.5, -21.0, 3], [-10.5, -9.0, 2], [10.5, -33, 1], [-10.5, -33, 3], [-10.5, -45, 2], [10.5, -45, 2]]) {
    P('planter_box_0' + k, { x, y: 0.18, z, ry: Math.PI / 2, s: 1.4 }); bush(PR, x, 0.18 + (k === 3 ? 1.2 : 0.62), z, 0.4, 0.25, 0.75, 34, z * 13 + k, CM.h, 0.38); flowers(PR, x, 0.18 + (k === 3 ? 1.15 : 0.55), z, 1.1, 0.38, true, 4); }
  for (const [x, z] of [[-7.7, 14.0], [7.7, -15.0], [-7.7, -40], [7.7, 25.0]]) P('metal_trash_can', { pick: ['metal_trash_can', 'metal_trash_can_lid', 'metal_trash_can_handle_left', 'metal_trash_can_handle_right'], x, y: 0.18, z, s: 1.0 });
  for (const [x, z] of [[7.5, 14.6], [-7.5, -5.0], [7.5, -30.5]]) P('fire_hydrant', { pick: ['fire_hydrant', 'fire_hydrant_cap_01', 'fire_hydrant_cap_02', 'fire_hydrant_cap_03', 'fire_hydrant_chain'], x, y: 0.18, z, ry: -Math.sign(x) * Math.PI / 2 });
  // parking meters along both curbs
  for (const s of [-1, 1]) for (let z = 18; z > -58; z -= 5.5) { if (Math.abs(z - 8) < 1 || Math.abs(z + 8) < 1) continue; const g = new THREE.Group(); g.position.set(s * 7.45, 0.18, z); SS.add(g); cy(g, 0.03, 0.035, 1.1, M.iron, 0, 0, 0, { seg: 8 });
    bx(g, 0.16, 0.26, 0.12, paint('#7a8288', 0.35), 0, 1.1, 0); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8, 0, TAU, 0, Math.PI / 2), M.chrome); dome.position.set(0, 1.36, 0); g.add(dome); pl(g, 0.1, 0.08, M.glassDark, 0, 1.28, s * -0.061, { ry: s > 0 ? Math.PI : 0 }); }
  // bicycles at a rack in front of the bakery / books and one leaning on the toy shop
  function bike(p, x, y, z, ry, col) { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g); const fm = paint(col, 0.35);
    for (const wx of [-0.52, 0.52]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 6, 28), M.rubber); t.position.set(wx, 0.35, 0); g.add(t); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.008, 4, 24), M.alu); rim.position.set(wx, 0.35, 0); g.add(rim);
      for (let k = 0; k < 8; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.6, 3), M.alu); sp.position.set(wx, 0.35, 0); sp.rotation.z = k / 8 * Math.PI; g.add(sp); } }
    const bar = (a, b, r = 0.018, m = fm) => { const d = b.clone().sub(a); const c2 = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 6), m); c2.position.copy(a).add(b).multiplyScalar(0.5); c2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); c2.castShadow = true; g.add(c2); };
    const V = (a, b) => new THREE.Vector3(a, b, 0); bar(V(-0.52, 0.35), V(-0.05, 0.38)); bar(V(-0.05, 0.38), V(-0.17, 0.82)); bar(V(-0.52, 0.35), V(-0.17, 0.82)); bar(V(-0.05, 0.38), V(0.38, 0.8)); bar(V(-0.17, 0.82), V(0.38, 0.8)); bar(V(0.52, 0.35), V(0.4, 0.92));
    const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.5, 6), M.alu); hb.position.set(0.4, 0.95, 0); hb.rotation.x = Math.PI / 2; g.add(hb); bx(g, 0.24, 0.05, 0.1, M.black, -0.2, 0.86, 0); return g; }
  for (let i = 0; i < 3; i++) { bike(PR, 10.0, 0.18, -38 - i * 0.9, Math.PI / 2 + 0.1, ['#c8302a', '#2a6ab0', '#2a8a5a'][i]); } bx(SS, 0.05, 0.75, 3.0, M.alu, 10.25, 0.18, -39.0);
  bike(PR, -10.55, 0.18, -15.0, -Math.PI / 2 + 0.06, '#e8b020');
  // bus stop: a small glass shelter, a SCHOOL BUS STOP sign
  { const g = new THREE.Group(); g.position.set(-9.9, 0.18, 12.2); SS.add(g); const fr = paint('#1f3a2a', 0.4); for (const [x, z] of [[-0.75, -1.4], [-0.75, 1.4], [0.6, -1.4], [0.6, 1.4]]) bx(g, 0.07, 2.35, 0.07, fr, x, 0, z);
    bx(g, 1.65, 0.08, 3.1, fr, -0.07, 2.35, 0, { rz: -0.06 }); pl(g, 2.75, 1.8, M.glassShop, -0.78, 1.25, 0, { ry: Math.PI / 2, ink: false }).userData.keep = true; for (const s of [-1, 1]) pl(g, 1.3, 1.8, M.glassShop, -0.07, 1.25, s * 1.4, { ink: false }).userData.keep = true;
    bx(g, 0.42, 0.05, 2.4, M.wood, -0.45, 0.45, 0); for (const z of [-1, 1]) bx(g, 0.05, 0.45, 0.05, M.iron, -0.45, 0, z);
    const sg = canvasTex('twBus', 256, 320, (c, w, h) => { c.fillStyle = '#f6c21a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1a1a1a'; c.lineWidth = 10; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#1a1a1a'; c.font = 'bold 52px DejaVu Sans'; c.textAlign = 'center'; c.fillText('SCHOOL', w / 2, 80); c.fillText('BUS', w / 2, 140); c.fillText('STOP', w / 2, 200);
      c.fillRect(48, 228, 160, 54); c.fillStyle = '#f6c21a'; c.fillRect(58, 236, 40, 22); c.fillRect(108, 236, 40, 22); c.fillRect(158, 236, 40, 22); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(80, 290, 12, 0, TAU); c.arc(176, 290, 12, 0, TAU); c.fill(); });
    cy(g, 0.03, 0.03, 2.9, M.alu, 1.2, 0, 1.75, { seg: 8 }); const sp = pl(g, 0.5, 0.62, sm(sg, 0.4), 1.2, 2.55, 1.75, { ry: Math.PI / 2 }); const sp2 = pl(g, 0.5, 0.62, sm(sg, 0.4), 1.2, 2.55, 1.75, { ry: -Math.PI / 2 }); sp2.position.x -= 0.01; }
  // crosswalks and painted stop lines
  for (const zc of [16.5, -60.5, 48]) for (let i = 0; i < 12; i++) ground(SS, 0.6, 3.0, M.white, -6.3 + i * 1.15, zc, 0.016);
  // wooden power poles with wires along the left curb, and service drops to the buildings
  const poles = []; for (let k = 0; k < 7; k++) { const z = 44 - k * 28; poles.push(z); const g = new THREE.Group(); g.position.set(-7.35, 0.18, z); SS.add(g); cy(g, 0.12, 0.17, 10.2, M.poleWood, 0, 0, 0, { seg: 10 });
    bx(g, 0.12, 0.12, 2.4, M.poleWood, 0, 9.2, 0, { ry: Math.PI / 2 }); bx(g, 2.4, 0.12, 0.12, M.poleWood, 0, 9.2, 0); for (const d of [-1.05, 0, 1.05]) cy(g, 0.04, 0.05, 0.22, paint('#3a5a6a', 0.2), 0, 9.32, d * (d === 0 ? 0 : 1)); cy(g, 0.25, 0.25, 0.8, paint('#8a9094', 0.4), 0.3, 7.6, 0, { seg: 12 }); }
  for (let k = 0; k < poles.length - 1; k++) for (const d of [-1.05, 0, 1.05]) tube(SS, sag(new THREE.Vector3(-7.35, 9.55, poles[k] + d), new THREE.Vector3(-7.35, 9.55, poles[k + 1] + d), 0.7), 0.012, M.wire);
  for (let k = 0; k < poles.length - 1; k++) tube(SS, sag(new THREE.Vector3(-7.05, 8.0, poles[k]), new THREE.Vector3(-7.05, 8.0, poles[k + 1]), 0.9), 0.016, M.wire);
  for (const [z0, z1, x1] of [[44, 34, -11.2], [16, 2, -11.2], [16, 10, 11.2], [-12, -2, 11.2], [-12, -30, -11.2], [-40, -50, 11.2]]) tube(SS, sag(new THREE.Vector3(-7.35, 9.0, z0), new THREE.Vector3(x1, 7.2, z1), 0.6), 0.01, M.wire);
  // street name and stop signs at the T with Maple Lane
  function streetSign(x, z, a, b) { const g = new THREE.Group(); g.position.set(x, 0.18, z); SS.add(g); cy(g, 0.035, 0.035, 3.2, M.alu, 0, 0, 0, { seg: 8 }); const mk = t => sm(signT('st' + t, t, { w: 512, h: 112, bg: '#1e6a3a', fg: '#ffffff', font: 'bold 72px DejaVu Sans', border: '#ffffff', shadow: false }), 0.35);
    const s1 = bx(g, 1.1, 0.24, 0.03, mk(a), 0, 3.0, 0); const s2 = bx(g, 1.1, 0.24, 0.03, mk(b), 0, 3.28, 0, { ry: Math.PI / 2 }); return g; }
  streetSign(-7.6, 49.5, 'MAPLE LN', 'MAIN ST'); streetSign(7.6, 49.5, 'MAPLE LN', 'MAIN ST');
  const stopT = canvasTex('twStop', 256, 256, (c, w) => { c.fillStyle = '#ffffff'; c.beginPath(); for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * TAU; c.lineTo(w / 2 + Math.cos(a) * w * 0.49, w / 2 + Math.sin(a) * w * 0.49); } c.fill(); c.fillStyle = '#c81a1a'; c.beginPath(); for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * TAU; c.lineTo(w / 2 + Math.cos(a) * w * 0.45, w / 2 + Math.sin(a) * w * 0.45); } c.fill(); c.fillStyle = '#fff'; c.font = 'bold 76px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('STOP', w / 2, w / 2 + 3); });
  { const g = new THREE.Group(); g.position.set(7.6, 0.18, 47.5); SS.add(g); cy(g, 0.035, 0.035, 2.3, M.alu, 0, 0, 0, { seg: 8 }); const s = new THREE.Mesh(new THREE.CircleGeometry(0.38, 8), sm(stopT, 0.4, { transparent: false })); s.position.set(0, 2.3, -0.03); s.rotation.y = Math.PI; g.add(s); }
  // the road at the T and the sidewalk corners
  ground(SS, 14, 22, M.asph, 0, 61, 0.004, 5); ground(SS, 0.12, 14, paint('#e8b830', 0.7), 0, 57, 0.014);

  // =====================================================================  CARS
  const carPaint = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: o.r ?? 0.32, metalness: o.m ?? 0.35, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.25 });
  const CG = { glass: new THREE.MeshPhysicalMaterial({ color: '#1e262e', roughness: 0.04, metalness: 0.25, envMapIntensity: 1.7, clearcoat: 1 }), tire: paint('#151515', 0.9), rim: metal('#c4c8cc', 0.22), blk: paint('#1a1a1c', 0.55),
    head: glowM('#fff6e0', 2.6), tail: glowM('#ff1a10', 1.9), tailOff: paint('#8a1a14', 0.3), ind: glowM('#ffa020', 1.6), plate: sm(canvasTex('twPlate', 128, 64, (c, w, h) => { c.fillStyle = '#f2f0e8'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f3a7a'; c.fillRect(0, 0, w, 12); c.font = 'bold 30px DejaVu Sans'; c.textAlign = 'center'; c.fillText('KYS 1979', w / 2, 46); }), 0.4) };
  // one car, x forward (length), y up, z across; kinds: sedan, suv, pickup, van, wagon70, sedan70, truck (box van)
  function car(kind, color, o = {}) { const g = new THREE.Group(); const pm = carPaint(color, o); const old = kind.endsWith('70'); const chrome = M.chrome;
    const S = { sedan: { L: 4.75, W: 1.82, wb: 1.42, r: 0.33 }, suv: { L: 4.7, W: 1.9, wb: 1.42, r: 0.37 }, pickup: { L: 5.6, W: 2.0, wb: 1.75, r: 0.4 }, van: { L: 5.3, W: 2.0, wb: 1.6, r: 0.36 }, wagon70: { L: 5.5, W: 1.98, wb: 1.6, r: 0.36 }, sedan70: { L: 5.3, W: 1.95, wb: 1.55, r: 0.35 } }[kind];
    const { L, W, wb, r } = S; const hl = L / 2; const ax = [-wb, wb]; if (kind === 'pickup') { ax[0] = -1.75; ax[1] = 1.55; }
    const ext = (shape, w, bev = 0.05) => { const e = new THREE.ExtrudeGeometry(shape, { depth: w, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 3, curveSegments: 10 }); e.translate(0, 0, -w / 2); return e; };
    // lower body with wheel arches
    const base = r * 0.95, belt = { sedan: 0.98, suv: 1.12, pickup: 1.12, van: 1.05, wagon70: 0.98, sedan70: 0.95 }[kind]; const ar = r + 0.08;
    const sh = new THREE.Shape(); sh.moveTo(-hl, base); sh.lineTo(ax[0] - ar, base); sh.absarc(ax[0], r, ar, Math.PI, 0, true); sh.lineTo(ax[1] - ar, base); sh.absarc(ax[1], r, ar, Math.PI, 0, true); sh.lineTo(hl, base);
    if (old) { sh.lineTo(hl + 0.02, belt - 0.12); sh.lineTo(hl - 0.08, belt - 0.02); sh.lineTo(-hl + 0.1, belt + 0.02); sh.lineTo(-hl, belt - 0.15); }
    else if (kind === 'van') { sh.lineTo(hl, belt - 0.2); sh.quadraticCurveTo(hl - 0.1, belt + 0.05, hl - 0.6, belt + 0.12); sh.lineTo(-hl, belt + 0.1); }
    else { sh.lineTo(hl + 0.05, belt - 0.32); sh.quadraticCurveTo(hl, belt - 0.12, hl - 0.25, belt - 0.08); sh.lineTo(hl * 0.3, belt); sh.lineTo(-hl + 0.3, belt + 0.03); sh.quadraticCurveTo(-hl - 0.02, belt, -hl, belt - 0.3); }
    sh.lineTo(-hl, base); const body = new THREE.Mesh(ext(sh, W - 0.1), pm); body.castShadow = true; body.receiveShadow = true; g.add(body);
    // greenhouse (glass) with a painted roof cap and pillars
    const gw = W - 0.26; let gh2; const roofY = { sedan: 1.44, suv: 1.72, pickup: 1.86, van: 2.05, wagon70: 1.42, sedan70: 1.38 }[kind];
    const G = new THREE.Shape();
    if (kind === 'sedan') { G.moveTo(hl * 0.36, belt); G.lineTo(-0.05, roofY); G.lineTo(-1.05, roofY); G.lineTo(-1.75, belt + 0.02); }
    else if (kind === 'sedan70') { G.moveTo(hl * 0.3, belt); G.lineTo(0.0, roofY); G.lineTo(-1.15, roofY); G.lineTo(-1.6, belt + 0.02); }
    else if (kind === 'suv') { G.moveTo(hl * 0.45, belt); G.lineTo(0.55, roofY); G.lineTo(-2.0, roofY); G.lineTo(-2.25, belt + 0.02); }
    else if (kind === 'wagon70') { G.moveTo(hl * 0.36, belt); G.lineTo(0.15, roofY); G.lineTo(-2.55, roofY); G.lineTo(-2.62, belt + 0.02); }
    else if (kind === 'pickup') { G.moveTo(1.45, belt); G.lineTo(0.7, roofY); G.lineTo(-0.35, roofY); G.lineTo(-0.42, belt); }
    else { G.moveTo(hl - 0.62, belt + 0.1); G.lineTo(hl - 1.25, roofY); G.lineTo(-hl + 0.05, roofY); G.lineTo(-hl + 0.02, belt + 0.1); }
    G.closePath(); const gm = new THREE.Mesh(ext(G, gw, 0.04), CG.glass); g.add(gm);
    const pts = G.getPoints(); const top = pts.filter(p => p.y > roofY - 0.01); const rx0 = Math.min(...top.map(p => p.x)), rx1 = Math.max(...top.map(p => p.x));
    bx(g, rx1 - rx0 + 0.12, 0.07, gw + 0.1, pm, (rx0 + rx1) / 2, roofY + 0.01, 0); if (kind === 'van' || kind === 'suv' || kind === 'wagon70') { for (const s of [-1, 1]) bx(g, rx1 - rx0 - 0.2, 0.04, 0.04, kind === 'wagon70' ? chrome : CG.blk, (rx0 + rx1) / 2, roofY + 0.1, s * gw * 0.42); }
    // pillars: B (and C for long roofs) as body-colour strips on the glass sides
    const pil = kind === 'van' ? [hl - 1.5, 0.2] : kind === 'pickup' ? [] : kind === 'wagon70' ? [-0.75, -1.85] : kind === 'suv' ? [-0.55, -1.45] : [-0.55]; for (const px of pil) for (const s of [-1, 1]) bx(g, 0.1, roofY - belt, 0.02, pm, px, belt, s * (gw / 2 + 0.045));
    if (kind === 'pickup') { // bed with walls and a tailgate
      for (const s of [-1, 1]) bx(g, 2.15, 0.45, 0.08, pm, -1.55, belt - 0.02, s * (W / 2 - 0.08)); bx(g, 0.08, 0.45, W - 0.12, pm, -hl + 0.06, belt - 0.02, 0); bx(g, 2.1, 0.04, W - 0.2, CG.blk, -1.55, belt - 0.02, 0); }
    // wood-grain panels on the 70s wagon
    if (kind === 'wagon70') { const wt = canvasTex('twWoodPanel', 512, 64, (c, w, h) => { c.fillStyle = '#7a4a26'; c.fillRect(0, 0, w, h); const rr = rng(5); for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(${rr() < 0.5 ? '40,20,8' : '160,110,60'},0.35)`; c.lineWidth = 1 + rr() * 2; c.beginPath(); const y = rr() * h; c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + rr() * 8 - 4, w * 0.6, y + rr() * 8 - 4, w, y); c.stroke(); } c.strokeStyle = '#e8e4dc'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); });
      for (const s of [-1, 1]) pl(g, L - 1.9, 0.38, sm(wt, 0.35, { clearcoat: 1 }), -0.25, base + 0.28, s * (W / 2 + 0.01), { ry: s > 0 ? 0 : Math.PI }); }
    // bumpers, grille, lights, plate, mirrors, handles
    const bm = old ? chrome : (kind === 'pickup' || kind === 'van' ? CG.blk : pm);
    for (const s of [-1, 1]) bx(g, 0.16, 0.2, W + 0.02, bm, s * (hl + 0.04), base + 0.02, 0);
    bx(g, 0.06, 0.26, W * 0.5, old ? chrome : CG.blk, hl + 0.04, base + 0.24, 0); if (old) for (let i = 0; i < 6; i++) bx(g, 0.07, 0.02, W * 0.5, CG.blk, hl + 0.045, base + 0.27 + i * 0.035, 0);
    for (const s of [-1, 1]) { if (old) cy(g, 0.085, 0.085, 0.05, CG.head, hl + 0.06, base + 0.27 + 0.085, s * (W / 2 - 0.25), { rz: Math.PI / 2, seg: 14 }); else bx(g, 0.06, 0.1, 0.38, CG.head, hl + 0.02, belt - 0.27, s * (W / 2 - 0.28));
      bx(g, 0.05, old ? 0.14 : 0.12, old ? 0.36 : 0.3, o.brake === false ? CG.tailOff : CG.tail, -hl - 0.03, (old ? base + 0.26 : belt - 0.25), s * (W / 2 - 0.22)); bx(g, 0.05, 0.05, 0.12, CG.ind, hl + 0.03, base + 0.24, s * (W / 2 - 0.12)); }
    pl(g, 0.32, 0.16, CG.plate, hl + 0.13, base + 0.12, 0, { ry: Math.PI / 2 }); pl(g, 0.32, 0.16, CG.plate, -hl - 0.13, base + 0.14, 0, { ry: -Math.PI / 2 });
    for (const s of [-1, 1]) { bx(g, 0.18, 0.12, 0.12, kind === 'van' || old ? chrome : pm, hl * 0.32, belt + 0.02, s * (W / 2 + 0.06)); for (const hx2 of [0.1, -0.85]) bx(g, 0.16, 0.03, 0.02, old ? chrome : pm, hx2, belt - 0.12, s * (W / 2 + 0.005)); bx(g, L - 1.2, 0.03, 0.02, old ? chrome : CG.blk, -0.1, base + 0.08, s * (W / 2 - 0.02)); }
    // wheels: tyre, rim, hub; kept for spinning
    g.userData.wheels = []; for (const wx of ax) for (const s of [-1, 1]) { const wg = new THREE.Group(); wg.position.set(wx, r, s * (W / 2 - 0.16)); g.add(wg); const t = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.24, 22), CG.tire); t.rotation.x = Math.PI / 2; t.castShadow = true; wg.add(t);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.64, r * 0.64, 0.25, 16), CG.rim); rim.rotation.x = Math.PI / 2; wg.add(rim); for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.05, r * 1.15, 0.02), CG.blk); sp.position.z = s * 0.126; sp.rotation.z = k / 5 * Math.PI; wg.add(sp); } g.userData.wheels.push(wg); }
    // the van's ladder rack (busy contractors)
    if (o.ladder) { for (const lx of [-1.6, 0.4]) bx(g, 0.06, 0.08, W - 0.2, CG.blk, lx, roofY + 0.07, 0); const lad = new THREE.Group(); lad.position.set(-0.6, roofY + 0.17, 0.35); g.add(lad); for (const s of [-1, 1]) bx(lad, 3.6, 0.06, 0.05, M.alu, 0, 0, s * 0.2); for (let i = 0; i < 12; i++) bx(lad, 0.03, 0.03, 0.4, M.alu, -1.7 + i * 0.31, 0.015, 0); }
    if (o.sign) { const st2 = sm(signT('van' + o.sign, o.sign, { w: 512, h: 128, bg: null, fg: o.signCol || '#1a3a6a', font: 'bold 62px DejaVu Sans', border: null, shadow: false }), 0.4, { transparent: true }); for (const s of [-1, 1]) pl(g, 2.4, 0.6, st2, -0.6, belt + 0.15, s * (W / 2 + 0.005), { ry: s > 0 ? 0 : Math.PI }); }
    if (o.light) { bx(g, 0.3, 0.1, 1.2, CG.blk, -0.6, roofY + 0.06, 0); for (const s of [-1, 1]) { const b = bx(g, 0.24, 0.1, 0.5, glowM(s > 0 ? '#ff2020' : '#2a50ff', 2.5), -0.6, roofY + 0.08, s * 0.32); g.userData.bar = (g.userData.bar || []).concat(b); } }
    g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); g.userData.L = L; g.userData.r = r; return g; }
  const parked = (p, kind, col, x, z, ry, o) => { const c = car(kind, col, o); c.position.set(x, 0, z); c.rotation.y = ry; p.add(c); return c; };
  // groups switched by the state
  const MODERN = new THREE.Group(), SEVENTIES = new THREE.Group(), BUSY = new THREE.Group(), QUIET = new THREE.Group(), PROTEST = new THREE.Group(), MODERNX = new THREE.Group(); [MODERN, SEVENTIES, BUSY, QUIET, PROTEST, MODERNX].forEach(gg => DYN.add(gg));
  // parked along the main street curbs (heading the way of their lane)
  const modCols = ['#b8202a', '#f2f2f0', '#1f3a6a', '#3a3c40', '#8a9aa6', '#2a5a3a', '#d8c8a0', '#101012', '#e86a2a', '#6a1a2a'];
  const oldCols = ['#8a5a2a', '#c8a040', '#5a7a3a', '#a83a2a', '#e8dcc0', '#3a5a7a', '#6a4a2a', '#d07a2a'];
  const kinds = ['sedan', 'suv', 'sedan', 'pickup', 'sedan', 'suv'];
  let ci = 0; for (const s of [-1, 1]) for (let z = 42; z > -60; z -= 6.4) { if (s > 0 && z > 18) continue; if (Math.abs(z - 16.5) < 3.5) continue; if ((ci * 7) % 5 === 3) { ci++; continue; } const ry = s > 0 ? Math.PI / 2 : -Math.PI / 2;
    parked(MODERN, kinds[ci % kinds.length], modCols[ci % modCols.length], s * 5.35, z, ry); parked(SEVENTIES, ci % 3 === 0 ? 'wagon70' : 'sedan70', oldCols[ci % oldCols.length], s * 5.35, z, ry); ci++; }
  // traffic in the inner lanes
  const traffic = []; const addT = (grp, kind, col, lane, z0, v, o) => { const c = car(kind, col, o); grp.add(c); traffic.push({ c, lane, z0, v, grp }); };
  addT(MODERN, 'sedan', '#c81e2a', 1.75, -10, -8.5); addT(MODERN, 'suv', '#f4f4f2', -1.75, 6, 9.0); addT(MODERN, 'pickup', '#1f3a6a', 1.75, -70, -8.0); addT(MODERN, 'sedan', '#3a3c40', -1.75, -60, 9.5);
  addT(SEVENTIES, 'sedan70', '#a83a2a', 1.75, -10, -8.5); addT(SEVENTIES, 'wagon70', '#c8a040', -1.75, 6, 9.0); addT(SEVENTIES, 'sedan70', '#3a5a7a', 1.75, -70, -8.0);
  // motel lot: quiet (a couple of cars) or busy (contractors' pickups and ladder vans)
  const lotX = 20.6, lotZ = [22.4, 25.2, 28.0, 30.8, 33.6, 36.4, 39.2, 42.0, 44.8];
  parked(QUIET, 'sedan', '#8a9aa6', lotX, lotZ[2] + 1.4, Math.PI); parked(QUIET, 'suv', '#2a5a3a', lotX, lotZ[6] + 1.4, Math.PI);
  const busyV = [['pickup', '#f2f2f0'], ['van', '#f4f4f4', { ladder: true, sign: 'KEYSTONE ELECTRIC', signCol: '#1a3a7a' }], ['pickup', '#b81a1a'], ['pickup', '#2a2c30'], ['van', '#f4f4f4', { ladder: true, sign: 'SUSQUEHANNA PIPE & STEEL', signCol: '#a81a1a' }], ['pickup', '#8a9aa6'], ['van', '#e8e4d8', { ladder: true }], ['pickup', '#1f3a6a']];
  busyV.forEach(([k, c, o], i) => parked(BUSY, k, c, lotX + (k === 'pickup' ? -0.2 : 0), lotZ[i] + 1.4, Math.PI, o));
  parked(BUSY, 'van', '#f4f4f4', 5.35, -14.0, Math.PI / 2, { ladder: true, sign: 'KEYSTONE ELECTRIC', signCol: '#1a3a7a' }); parked(BUSY, 'pickup', '#d8d4cc', -5.35, -1.0, -Math.PI / 2); parked(BUSY, 'pickup', '#3a5a3a', 5.35, 0.6, Math.PI / 2);
  // the protest placards (Rosa holds her own; these lean and stand around the protest spot)
  { const plac = (t, bg, fg, w = 0.9, h = 0.62) => sm(canvasTex('twPl' + t, 512, 360, (c, W2, H2) => { c.fillStyle = bg; c.fillRect(0, 0, W2, H2); const r = rng(t.length); for (let i = 0; i < 300; i++) { c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(r() * W2, r() * H2, 4, 2); } c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const ls = t.split('|'); c.font = `bold ${ls.length > 1 ? 104 : 120}px DejaVu Sans`; ls.forEach((l, k) => c.fillText(l, W2 / 2, H2 / 2 + (k - (ls.length - 1) / 2) * 118)); }), 0.8);
    const stake = (x, z, ry, tilt, mat, w, h) => { const g = new THREE.Group(); g.position.set(x, 0.18, z); g.rotation.set(0, ry, tilt); PROTEST.add(g); bx(g, 0.05, 1.5, 0.03, M.wood, 0, 0, -0.03); bx(g, w, h, 0.02, paint('#f4f0e6', 0.8), 0, 1.0, 0); pl(g, w - 0.02, h - 0.02, mat, 0, 1.0 + h / 2, 0.012); pl(g, w - 0.02, h - 0.02, mat, 0, 1.0 + h / 2, -0.012, { ry: Math.PI }); };
    stake(10.55, 8.6, -Math.PI / 2 + 0.25, 0.22, plac('NOT|AGAIN', '#d01a1a', '#ffffff'), 1.0, 0.7); stake(10.6, 11.3, -Math.PI / 2 - 0.2, -0.2, plac('REMEMBER|1979', '#f4f0e6', '#1a1a1a'), 0.8, 0.56); stake(10.5, 5.0, -Math.PI / 2 + 0.1, 0.18, plac('NO|RESTART', '#f6d21a', '#1a1a1a'), 0.8, 0.56);
    bx(PROTEST, 0.6, 0.02, 0.45, paint('#d01a1a', 0.8), 10.2, 0.19, 12.6, { ry: 0.3 }); }
  // modern street details hidden in 1979
  bx(MODERNX, 0.6, 1.1, 0.5, paint('#2a4a8a', 0.5), -10.6, 0.18, 20.5); // a recycling bin by the post office

  // =====================================================================  MAPLE LANE
  // road, sidewalks, grass verges
  ground(LS, 130, 6.2, M.asph, 22, 69, 0.004, 5); for (let x = -36; x < 85; x += 4) ground(LS, 2.0, 0.12, M.white, x, 69, 0.012);
  for (const [zc, zs] of [[63.75, 1.5], [74.25, 1.5]]) { bx(LS, 122, 0.12, zs, M.conc, 24, 0, zc, { tile: 1.5 }); }
  bx(LS, 122, 0.14, 0.18, M.concB, 24, 0, 65.9); bx(LS, 122, 0.14, 0.18, M.concB, 24, 0, 72.1);
  ground(LS, 122, 1.2, M.lawn, 24, 65.0, 0.02, 2.5); ground(LS, 122, 0.6, M.lawn, 24, 73.0, 0.02, 2.5);
  // the big lawn the yards sit on (north side) and across the lane (south side)
  ground(LS, 130, 30, M.lawn, 22, 48, 0.008, 3); ground(LS, 130, 24, M.lawn, 22, 87, 0.008, 3);
  tufts(LS, -30, 85, 52.5, 63, 9000, 11, 1.0); tufts(LS, -30, 85, 75, 86, 5000, 12, 1.0); tufts(LS, -30, 85, 64.4, 65.7, 1500, 13, 0.8);

  // ---------- a house: siding walls, gable roof of shingles, porch, door, windows with shutters, chimney ----------
  const sidingTex = (k, col) => canvasTex('twSiding' + k, 512, 512, (c, w, h) => { const n = 16; const r = rng(k.length * 13); for (let i = 0; i < n; i++) { const y = i * h / n; const g = c.createLinearGradient(0, y, 0, y + h / n); g.addColorStop(0, shade(col, 0.82)); g.addColorStop(0.12, shade(col, 1.0)); g.addColorStop(1, shade(col, 0.94)); c.fillStyle = g; c.fillRect(0, y, w, h / n); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, y, w, 2); }
    for (let i = 0; i < 1200; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '60,50,40'},0.035)`; c.fillRect(r() * w, r() * h, 6 + r() * 30, 1); } });
  const shingleTex = (k, col) => canvasTex('twShingle' + k, 512, 512, (c, w, h) => { const r = rng(k.length * 7); c.fillStyle = shade(col, 0.6); c.fillRect(0, 0, w, h); const rows = 14, tw = w / 6;
    for (let j = 0; j < rows; j++) for (let i = -1; i < 7; i++) { const x = i * tw + (j % 2) * tw / 2, y = j * h / rows; c.fillStyle = shade(col, 0.75 + r() * 0.4); c.fillRect(x + 1, y + 1, tw - 2, h / rows - 2); for (let k2 = 0; k2 < 30; k2++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},0.08)`; c.fillRect(x + r() * tw, y + r() * h / rows, 2, 2); } c.fillStyle = 'rgba(0,0,0,0.35)'; c.fillRect(x, y + h / rows - 3, tw, 3); } });
  const shutterTex = canvasTex('twShutter', 64, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); for (let y = 8; y < h - 8; y += 9) { c.fillStyle = 'rgba(0,0,0,0.28)'; c.fillRect(6, y + 6, w - 12, 3); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(6, y, w - 12, 2); } c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 4; c.strokeRect(3, 3, w - 6, h - 6); });
  const doorTex = canvasTex('twDoor', 128, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 4; for (const [x, y, ww, hh] of [[14, 110, 42, 60], [72, 110, 42, 60], [14, 186, 42, 58], [72, 186, 42, 58]]) c.strokeRect(x, y, ww, hh); c.fillStyle = '#2a3440'; c.fillRect(16, 14, 96, 80); c.fillStyle = '#ffffff'; c.fillRect(62, 14, 4, 80); c.fillRect(16, 52, 96, 4); });
  function house(p, x, zf, o) { const g = new THREE.Group(); g.position.set(x, 0, zf); if (o.flip) g.rotation.y = Math.PI; p.add(g);   // local: front wall at z = 0 facing +z, body to z = -D
    const W = o.w || 10, D = o.d || 9, H = o.h || 5.8, fh = 0.62, pitch = o.pitch || 0.62, ov = 0.45; const sid = sm(sidingTex(o.key, o.col), 0.7); sid.bumpMap = sid.map; sid.bumpScale = 1.2;
    const tr = M.trim; bx(g, W + 0.1, fh, D + 0.1, M.brickR, 0, 0, -D / 2, { tile: 1.5 });
    const wall = bx(g, W, H - fh, D, sid, 0, fh, -D / 2); { const uv = wall.geometry.attributes.uv, n = wall.geometry.attributes.normal; for (let i = 0; i < uv.count; i++) { const sx = Math.abs(n.getX(i)) > 0.5 ? D : W; uv.setXY(i, uv.getX(i) * sx / 3.2, uv.getY(i) * (H - fh) / 3.2); } }
    for (const s of [-1, 1]) { bx(g, 0.16, H - fh, 0.16, tr, s * (W / 2 + 0.02), fh, 0.02); bx(g, 0.16, H - fh, 0.16, tr, s * (W / 2 + 0.02), fh, -D - 0.02); }
    // gable roof, ridge along x; gable triangles of siding at both ends
    const rh = (D / 2 + ov) * Math.tan(pitch) * (D / 2) / (D / 2 + ov); const sl = (D / 2 + ov) / Math.cos(pitch); const rm = sm(shingleTex(o.key + 'r', o.roof || '#5a5a60'), 0.85); rm.bumpMap = rm.map; rm.bumpScale = 1.5;
    for (const s of [-1, 1]) { const rg = uvBox(W + ov * 2, 0.14, sl, 2.8); const rf = new THREE.Mesh(rg, rm); rf.rotation.x = s * pitch; rf.position.set(0, H + rh / 2 + 0.02, -D / 2 + s * (D / 4 + ov / 2)); rf.castShadow = true; rf.receiveShadow = true; g.add(rf);
      bx(g, W + ov * 2 + 0.02, 0.18, 0.06, tr, 0, H - (ov * Math.tan(pitch)) - 0.08, -D / 2 + s * (D / 2 + ov - 0.02)); }
    bx(g, W + ov * 2 + 0.04, 0.12, 0.3, sm(null, 0.8, { color: shade(o.roof || '#5a5a60', 0.7) }), 0, H + rh - 0.02, -D / 2);
    for (const s of [-1, 1]) { const tsh = new THREE.Shape(); tsh.moveTo(-D / 2, 0); tsh.lineTo(D / 2, 0); tsh.lineTo(0, rh); tsh.closePath(); const tg = new THREE.ShapeGeometry(tsh); const uv = tg.attributes.uv, ps = tg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / 3.2, ps.getY(i) / 3.2);
      const tm = new THREE.Mesh(tg, sid); tm.position.set(s * W / 2, H, -D / 2); tm.rotation.y = s * Math.PI / 2; tm.castShadow = true; g.add(tm); pl(g, 0.6, 0.6, paneMats[2], s * (W / 2 + 0.01), H + rh * 0.4, -D / 2, { ry: s * Math.PI / 2 }); }
    // chimney
    bx(g, 0.75, H + rh + 1.0 - 2, 0.75, M.brickR, o.chim ?? (W / 2 - 1.2), 2, -D / 2 - 0.6, { tile: 1.2 }); bx(g, 0.9, 0.14, 0.9, M.concB, o.chim ?? (W / 2 - 1.2), H + rh + 1.0, -D / 2 - 0.6);
    // windows (front, ground and upper), shutters, flower boxes
    const win = (wx, wy, ww, wh, face = 0) => { const sh = o.shut; const z = 0.012; pl(g, ww, wh, paneMats[Math.floor(R() * 5)], wx, wy + wh / 2, z);
      bx(g, ww + 0.22, 0.12, 0.1, tr, wx, wy + wh, 0.05); bx(g, ww + 0.3, 0.07, 0.2, tr, wx, wy - 0.09, 0.08); for (const s of [-1, 1]) bx(g, 0.1, wh, 0.08, tr, wx + s * (ww / 2 + 0.05), wy, 0.04); bx(g, ww, 0.05, 0.05, tr, wx, wy + wh / 2, 0.03); bx(g, 0.04, wh, 0.04, tr, wx, wy, 0.03);
      if (sh) for (const s of [-1, 1]) { const m = new THREE.MeshStandardMaterial({ map: shutterTex, color: sh, roughness: 0.5 }); pl(g, 0.45, wh + 0.05, m, wx + s * (ww / 2 + 0.35), wy + wh / 2, 0.03); } };
    for (const [wx, wy, ww, wh] of o.wins) win(wx, wy, ww, wh);
    // side windows
    for (const s of [-1, 1]) for (const zz of [-2.2, -D + 2.2]) { pl(g, 1.0, 1.4, paneMats[Math.floor(R() * 5)], s * (W / 2 + 0.012), 1.6 + 0.7, zz, { ry: s * Math.PI / 2 }); bx(g, 0.08, 0.1, 1.2, tr, s * (W / 2 + 0.03), 3.0, zz); bx(g, 0.12, 0.07, 1.25, tr, s * (W / 2 + 0.05), 1.55, zz); }
    // front door with a storm-door frame, a porch light, a house number
    const dx = o.doorX ?? 0; bx(g, 1.22, 2.32, 0.1, tr, dx, fh, 0.04); bx(g, 1.0, 2.15, 0.06, new THREE.MeshStandardMaterial({ map: doorTex, color: o.door || '#2a5a3a', roughness: 0.35 }), dx, fh, 0.07);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), M.brass); kn.position.set(dx + 0.38, fh + 1.0, 0.12); g.add(kn);
    const lamp = new THREE.Group(); lamp.position.set(dx + 0.85, fh + 1.85, 0.1); g.add(lamp); bx(lamp, 0.16, 0.3, 0.16, M.iron, 0, 0, 0.0); const lb = bx(lamp, 0.12, 0.2, 0.12, glowM('#fff2d0', 1.3), 0, 0.05, 0.0); lb.userData.ink = false;
    const num = canvasTex('twNum' + o.num, 128, 64, (c) => { c.fillStyle = '#1a1a1a'; c.fillRect(0, 0, 128, 64); c.fillStyle = '#e8d8a0'; c.font = 'bold 46px DejaVu Serif'; c.textAlign = 'center'; c.fillText(String(o.num), 64, 48); }); pl(g, 0.34, 0.17, sm(num, 0.4), dx - 0.85, fh + 1.9, 0.02);
    // porch: deck, posts, beam, roof, railing with balusters, steps, lattice skirt
    if (o.porch) { const [px0, px1] = o.porch, pw = px1 - px0, pcx = (px0 + px1) / 2, pd = 2.6; bx(g, pw, 0.1, pd, M.deck, pcx, fh - 0.1, pd / 2, { tile: 1.6 }); bx(g, pw, fh - 0.1, 0.06, sm(canvasTex('twLattice', 128, 128, (c, w) => { c.fillStyle = '#3a3a3a'; c.fillRect(0, 0, w, w); c.strokeStyle = '#f4f0e6'; c.lineWidth = 10; for (let i = -4; i < 8; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + w, w); c.stroke(); c.beginPath(); c.moveTo(i * 32 + w, 0); c.lineTo(i * 32, w); c.stroke(); } }, { repeat: [6, 1] }), 0.7), pcx, 0, pd - 0.03);
      const posts = Math.max(2, Math.round(pw / 2.2) + 1); for (let i = 0; i < posts; i++) { const px = px0 + 0.12 + i * (pw - 0.24) / (posts - 1); bx(g, 0.16, 2.5, 0.16, tr, px, fh, pd - 0.12); bx(g, 0.26, 0.16, 0.26, tr, px, fh, pd - 0.12); }
      bx(g, pw + 0.1, 0.22, 0.2, tr, pcx, fh + 2.5, pd - 0.12); const pr = uvBox(pw + 0.5, 0.1, pd + 0.5, 2.8); const prm = new THREE.Mesh(pr, rm); prm.position.set(pcx, fh + 2.82, pd / 2 - 0.05); prm.rotation.x = 0.22; prm.castShadow = true; g.add(prm); bx(g, pw + 0.5, 0.16, 0.06, tr, pcx, fh + 2.56, pd + 0.2);
      const st0 = dx - 0.75, st1 = dx + 0.75; for (const [a, b] of [[px0 + 0.2, st0], [st1, px1 - 0.2]]) { if (b - a < 0.3) continue; bx(g, b - a, 0.07, 0.1, tr, (a + b) / 2, fh + 0.85, pd - 0.12); bx(g, b - a, 0.06, 0.08, tr, (a + b) / 2, fh + 0.08, pd - 0.12); for (let q = a + 0.1; q < b - 0.05; q += 0.14) bx(g, 0.04, 0.78, 0.04, tr, q, fh + 0.1, pd - 0.12); }
      for (const [a, b] of [[0.2, pd - 0.25]]) for (const sx of [px0 + 0.12, px1 - 0.12]) { bx(g, 0.07, 0.07, b - a, tr, sx, fh + 0.85, (a + b) / 2); for (let q = a + 0.1; q < b; q += 0.14) bx(g, 0.04, 0.78, 0.04, tr, sx, fh + 0.1, q); }
      for (let i = 0; i < 3; i++) bx(g, 1.5, fh / 3, 0.32, M.deck, dx, i * fh / 3, pd + 0.16 + (2 - i) * 0.3, { tile: 1.6 }); for (const s of [-1, 1]) bx(g, 0.08, fh + 0.9, 0.9, tr, dx + s * 0.78, 0, pd + 0.45); }
    // foundation plantings: mulch bed, shrubs, flowers
    const bed = sm(null, 0.95, { color: '#5a3a26' }); for (const [a, b] of o.beds || []) { ground(g, b - a, 1.1, bed, (a + b) / 2, 0.55 + (o.porch ? 2.6 : 0), 0.025); for (let q = a + 0.5; q < b; q += 1.3) bush(g, q, 0.42, 0.6 + (o.porch ? 2.6 : 0), 0.5, 0.42, 0.42, 40, Math.round(q * 31 + x), CM.h, 0.4); flowers(g, (a + b) / 2, 0.02, 1.0 + (o.porch ? 2.6 : 0), b - a - 0.3, 0.42); }
    if (o.extra) o.extra(g, W, D, H, fh);
    return g; }
  // ---- Kenji's house: a modest storey-and-a-half, pale blue-grey siding, dark green shutters, a deep porch with a rocking chair
  house(LS, 30, 50, { key: 'kenji', col: '#b4c8d4', roof: '#4a4c52', w: 11, d: 9, h: 5.6, door: '#2a5a3a', shut: '#2f5a44', num: 112, doorX: -1.2, porch: [-5.5, 5.5],
    wins: [[-3.6, 1.45, 1.2, 1.55], [1.4, 1.45, 1.2, 1.55], [3.7, 1.45, 1.2, 1.55], [-2.6, 3.6, 1.0, 1.2], [2.6, 3.6, 1.0, 1.2]], beds: [[-5.4, -2.2], [0.0, 5.4]], chim: -3.8,
    extra: (g) => { P('Rockingchair_01', { x: 30 + 2.6, y: 0.62, z: 50 + 1.3, ry: 0.4 }); P('potted_plant_02', { pick: ['potted_plant_02_pot', 'potted_plant_02_leaves'], x: 30 - 2.2, y: 0.62, z: 52.2, s: 1.0 }); P('plastic_monobloc_chair_01', { x: 30 + 4.3, y: 0.62, z: 51.2, ry: -0.3 });
      bx(g, 0.5, 0.45, 0.5, M.wood, 3.5, 0.62, 1.3); } });
  // ---- Rosa's house: a two-storey foursquare, butter-yellow siding, white trim, red door, picket fence, the driveway on its east side
  house(LS, 48, 50, { key: 'rosa', col: '#f2dc8c', roof: '#6a4a3a', w: 11, d: 9.5, h: 6.6, door: '#b8282a', shut: '#f6f2e8', num: 114, doorX: 0.0, porch: [-5.5, 5.5], pitch: 0.5,
    wins: [[-3.2, 1.45, 1.2, 1.6], [3.2, 1.45, 1.2, 1.6], [-3.2, 4.15, 1.1, 1.45], [0.0, 4.15, 0.9, 1.3], [3.2, 4.15, 1.1, 1.45]], beds: [[-5.4, -1.2], [1.2, 5.4]], chim: 3.6,
    extra: (g) => { P('painted_wooden_bench', { x: 48 - 3.4, y: 0.62, z: 51.8, ry: 0, s: 1.35 }); P('potted_plant_02', { pick: ['potted_plant_02_pot', 'potted_plant_02_leaves'], x: 48 + 1.2, y: 0.62, z: 52.3 }); P('watering_can_metal_01', { x: 48 + 2.0, y: 0.62, z: 52.2, ry: 1.0 }); } });
  // ---- neighbours along the lane (north side) and across it (south side, facing -z)
  house(LS, 13, 50, { key: 'nbA', col: '#e8e2d6', roof: '#3a3c40', w: 10, d: 9, h: 5.6, door: '#1f3a6a', shut: '#1f3a6a', num: 110, porch: [-2.2, 2.2], wins: [[-3.2, 1.45, 1.2, 1.55], [3.2, 1.45, 1.2, 1.55], [-2.2, 3.6, 1.0, 1.2], [2.2, 3.6, 1.0, 1.2]], beds: [[-4.8, -2.4], [2.4, 4.8]] });
  house(LS, 66, 50, { key: 'nbB', col: '#c8d8c0', roof: '#4a3e36', w: 10, d: 9, h: 6.2, door: '#7a2a2a', shut: '#3a3a3a', num: 116, porch: [-4.9, 4.9], wins: [[-3.0, 1.45, 1.2, 1.55], [3.0, 1.45, 1.2, 1.55], [-3.0, 4.0, 1.1, 1.3], [3.0, 4.0, 1.1, 1.3]], beds: [[-4.8, -1.0]] });
  house(LS, 82, 50, { key: 'nbC', col: '#e6c8b4', roof: '#3a3c40', w: 9, d: 9, h: 5.6, door: '#2a4a6a', shut: '#2a4a6a', num: 118, porch: [-2.0, 2.0], wins: [[-2.8, 1.45, 1.1, 1.5], [2.8, 1.45, 1.1, 1.5], [0, 3.6, 1.0, 1.2]], beds: [] });
  house(LS, -4, 50, { key: 'nbD', col: '#d8d8dc', roof: '#4a4c52', w: 9, d: 9, h: 5.6, door: '#8a6a2a', shut: '#3a4a5a', num: 108, porch: [-2.0, 2.0], wins: [[-2.8, 1.45, 1.1, 1.5], [2.8, 1.45, 1.1, 1.5], [0, 3.6, 1.0, 1.2]], beds: [[-4.2, -2.2]] });
  for (const [x, k, c, r, n] of [[18, 'sA', '#d4c4e0', '#3a3c40', 111], [34, 'sB', '#f4f0e6', '#5a3a2a', 113], [50, 'sC', '#b8d0e0', '#3a3c40', 115], [66, 'sD', '#e8d0a0', '#4a4c52', 117], [2, 'sE', '#c8dcc8', '#3a3c40', 109]])
    house(LS, x, 88, { key: k, col: c, roof: r, flip: true, w: 10, d: 9, h: 5.8, door: '#2a3a5a', shut: '#2a3a4a', num: n, porch: [-3.0, 3.0], wins: [[-3.4, 1.45, 1.2, 1.55], [3.4, 1.45, 1.2, 1.55], [-2.4, 3.6, 1.0, 1.2], [2.4, 3.6, 1.0, 1.2]], beds: [[-4.6, -1.8], [1.8, 4.6]] });
  // walks and driveways
  for (const [x, w] of [[28.8, 1.3], [48, 1.3], [13, 1.2], [66, 1.2], [82, 1.2], [-4, 1.2]]) ground(LS, w, 10.4, M.conc, x, 58.2, 0.03, 1.2);
  for (const [x, z0, z1] of [[20.6, 36, 63], [57.6, 36, 63], [74.5, 40, 63], [5.5, 40, 63]]) { ground(LS, 3.2, z1 - z0, M.concB, x, (z0 + z1) / 2, 0.035, 2); ground(LS, 3.2, 2.4, M.concB, x, 64.6, 0.04, 2); }
  for (const x of [18, 34, 50, 66]) { ground(LS, 1.2, 10, M.conc, x, 80, 0.03, 1.2); ground(LS, 3.2, 14, M.concB, x + 6, 83, 0.035, 2); }
  // garages at the back of the drives
  for (const [x, col] of [[20.6, '#b4c8d4'], [57.6, '#f2dc8c']]) { const sid = sm(sidingTex('gar' + x, col), 0.7); bx(LS, 4.0, 2.9, 6.0, sid, x, 0, 39, { tile: 3.2 }); pl(LS, 2.8, 2.2, M.garageDoor, x, 1.1, 42.02, { tile: 2.8 });
    const rg = new THREE.Mesh(uvBox(4.6, 0.12, 6.6, 2.8), sm(shingleTex('gr' + x, '#4a4c52'), 0.85)); rg.position.set(x, 3.15, 39); rg.rotation.z = 0.0; LS.add(rg); bx(LS, 3.2, 0.14, 0.12, M.trim, x, 2.25, 42.06); }
  // Rosa's white picket fence along the front of her yard, with a gate at the walk
  { const fenceM = M.white; const pk = new THREE.Shape(); pk.moveTo(-0.045, 0); pk.lineTo(0.045, 0); pk.lineTo(0.045, 0.92); pk.lineTo(0, 1.02); pk.lineTo(-0.045, 0.92); pk.closePath(); const pg = new THREE.ExtrudeGeometry(pk, { depth: 0.022, bevelEnabled: false });
    const runs = [[42.6, 47.2], [48.8, 55.9]]; for (const [a, b] of runs) { const n = Math.floor((b - a) / 0.14); const im = new THREE.InstancedMesh(pg, fenceM, n); const m4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) { m4.makeTranslation(a + i * 0.14 + 0.07, 0, 63.05); im.setMatrixAt(i, m4); } im.castShadow = true; im.receiveShadow = true; LS.add(im);
      for (const y of [0.22, 0.72]) bx(LS, b - a, 0.08, 0.04, fenceM, (a + b) / 2, y, 63.0); for (let q = a; q <= b + 0.01; q += (b - a) / Math.ceil((b - a) / 2.3)) { bx(LS, 0.1, 1.1, 0.1, fenceM, q, 0, 63.02); bx(LS, 0.14, 0.06, 0.14, fenceM, q, 1.1, 63.02); } }
    for (let i = 0; i < 2; i++) bx(LS, 0.7, 0.08, 0.04, fenceM, 47.6 + i * 0.85, 0.3 + i * 0.0, 63.4 + i * 0.3, { ry: 0.9 }); }
  // Kenji's low hedge along his front, broken by his walk; hedges between yards
  hedge(LS, 24.6, 28.0, 63.0, 0.85, 0.7, 31); hedge(LS, 29.6, 35.6, 63.0, 0.85, 0.7, 32); hedge(LS, 39.0, 39.0 + 0.01, 0, 1.2, 0.8, 33); hedge(LS, 51, 62, 39.3, 1.3, 0.8, 34, true);
  // trees: the big one with Kenji's swing, maples along the verge, back-yard trees behind the houses
  tree(PR, 25.4, 56.6, 2, 1.25, 0.6); { const sw = new THREE.Group(); sw.position.set(25.4, 0, 56.6); PR.add(sw); const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 3.4, 8), bark); limb.position.set(1.4, 4.45, 0.3); limb.rotation.z = Math.PI / 2 - 0.12; limb.castShadow = true; sw.add(limb);
    const rope = paint('#d8c8a0', 0.9); for (const dz of [-0.25, 0.25]) cy(sw, 0.012, 0.012, 3.85, rope, 2.3, 0.62, 0.3 + dz, { seg: 5 }); bx(sw, 0.3, 0.05, 0.62, M.wood, 2.3, 0.6, 0.3); ground(sw, 1.4, 1.2, sm(null, 1, { color: '#8a6a4a' }), 2.3, 0.3, 0.03); }
  for (const [x, z, k, s] of [[37.2, 65.0, 0, 0.95], [60.5, 65.0, 1, 1.0], [8.5, 65.0, 2, 0.9], [76.5, 65.0, 0, 1.0], [44.0, 73.0, 1, 1.0], [26.5, 73.0, 0, 0.92], [60.0, 73.0, 2, 1.05], [10.0, 73.0, 1, 0.95],
    [36, 36, 2, 1.4], [52, 33, 0, 1.5], [24, 32, 1, 1.35], [66, 34, 2, 1.45], [8, 35, 0, 1.3], [80, 34, 1, 1.4], [44, 26, 1, 1.6], [30, 22, 0, 1.5], [58, 22, 2, 1.6], [16, 20, 2, 1.45], [72, 22, 0, 1.5]])
    tree(PR, x, z, k, s, x * 0.37);
  // mailboxes at the curb, the siren pole at the corner
  function mailbox(x, z, col, flag) { const g = new THREE.Group(); g.position.set(x, 0, z); LS.add(g); bx(g, 0.1, 1.05, 0.1, M.wood, 0, 0, 0); bx(g, 0.5, 0.05, 0.25, M.wood, 0, 1.0, 0);
    const sh = new THREE.Shape(); sh.moveTo(-0.11, 0); sh.lineTo(0.11, 0); sh.lineTo(0.11, 0.13); sh.absarc(0, 0.13, 0.11, 0, Math.PI, false); sh.closePath(); const e = new THREE.ExtrudeGeometry(sh, { depth: 0.48, bevelEnabled: false, curveSegments: 10 }); e.translate(0, 0, -0.24);
    const mb = new THREE.Mesh(e, paint(col, 0.35)); mb.position.set(0, 1.05, 0); mb.castShadow = true; g.add(mb); if (flag) bx(g, 0.02, 0.22, 0.05, paint('#d01a1a', 0.4), 0.12, 1.15, -0.1); }
  mailbox(22.6, 64.2, '#1a1a1a', true); mailbox(55.6, 64.2, '#f4f0e6', false); mailbox(11.2, 64.2, '#2a3a5a', false); mailbox(64.2, 64.2, '#1a1a1a', true); mailbox(80.2, 64.2, '#6a6a6a', false);
  const SIREN = {}; { const g = new THREE.Group(); g.position.set(10.0, 0, 64.4); LS.add(g); cy(g, 0.13, 0.17, 9.0, M.poleWood, 0, 0, 0, { seg: 10 }); cy(g, 0.35, 0.22, 0.6, paint('#c8c4b8', 0.5), 0, 8.4, 0, { seg: 16 });
    for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.12, 0.55, 14, 1, true), paint('#c8c4b8', 0.5)); h.position.set(Math.cos(a) * 0.4, 8.7, Math.sin(a) * 0.4); h.rotation.set(0, -a, Math.PI / 2); h.material.side = THREE.DoubleSide; g.add(h); }
    bx(g, 0.4, 0.5, 0.3, paint('#8a9094', 0.5), 0, 3.0, 0.2); bx(g, 0.5, 0.06, 0.06, M.iron, 0.3, 3.9, 0.12);
    const bOn = glowM('#ff2a12', 3.2), bOff = new THREE.MeshStandardMaterial({ color: '#7a1a10', roughness: 0.2 }); const bea = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.26, 16), bOff); bea.position.set(0.55, 4.06, 0.12); g.add(bea); bx(g, 0.34, 0.04, 0.34, M.iron, 0.55, 3.92, 0.12);
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 10), new THREE.MeshBasicMaterial({ color: '#ff4020', transparent: true, opacity: 0.35, depthWrite: false })); halo.position.copy(bea.position); halo.userData.ink = false; halo.userData.fx = true; g.add(halo); Object.assign(SIREN, { bea, bOn, bOff, halo }); }
  // lane life: a recycling bin and a satellite dish (modern), a kid's bike and a 1979 sedan (seventies), the wagon packed to leave
  bx(MODERNX, 0.6, 1.05, 0.7, paint('#2a5a9a', 0.5), 23.4, 0, 64.3); bx(MODERNX, 0.6, 1.05, 0.7, paint('#3a3c40', 0.5), 56.0, 0, 64.6);
  { const d = new THREE.Group(); d.position.set(33.5, 5.4, 46.8); MODERNX.add(d); const dish = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 8, 0, TAU, 0, 0.9), paint('#e8e8e6', 0.4)); dish.material.side = THREE.DoubleSide; dish.rotation.x = -1.0; d.add(dish); bx(d, 0.04, 0.5, 0.04, M.alu, 0, -0.45, -0.2); }
  parked(MODERN, 'suv', '#8a9aa6', 20.6, 56.5, -Math.PI / 2 + Math.PI); parked(MODERN, 'sedan', '#b8202a', 57.6, 55.5, Math.PI / 2); parked(MODERN, 'sedan', '#f2f2f0', 74.5, 54, Math.PI / 2);
  parked(SEVENTIES, 'sedan70', '#5a7a3a', 20.6, 56.5, Math.PI / 2); parked(SEVENTIES, 'sedan70', '#c8a040', 74.5, 54, Math.PI / 2);
  bike(SEVENTIES, 51.5, 0.02, 59.0, 0.6, '#c8302a').rotation.z = 1.35;
  // the station wagon: nose up the drive, tailgate down toward the lane, suitcases, boxes, a roof rack piled high
  const WAG = car('wagon70', '#8a5a2a'); WAG.position.set(57.6, 0, 58.6); WAG.rotation.y = Math.PI / 2; SEVENTIES.add(WAG);
  { const tg = new THREE.Group(); tg.position.set(-2.78, 0.42, 0); WAG.add(tg); bx(tg, 0.75, 0.07, 1.7, carPaint('#8a5a2a'), -0.375, 0, 0); bx(tg, 0.72, 0.012, 1.55, sm(null, 0.9, { color: '#3a2a1a' }), -0.37, 0.07, 0); bx(tg, 0.04, 0.12, 1.4, M.chrome, -0.74, -0.06, 0);
    const lift = new THREE.Group(); lift.position.set(-2.62, 1.42, 0); WAG.add(lift); }
  for (const [x, y, z, ry, s] of [[-2.0, 0.85, 0.35, 0.05, 0.9], [-1.95, 0.85, -0.45, -0.08, 0.85], [-2.1, 1.12, 0.0, 0.2, 0.8]]) prop('vintage_suitcase', { pick: [/^vintage_suitcase_01/], x, y, z, ry: ry + Math.PI / 2, s, parent: WAG });
  for (const [x, y, z, ry] of [[-1.4, 0.85, 0.5, 0.1], [-1.35, 0.85, -0.4, -0.3], [-1.45, 1.19, 0.1, 0.4], [-3.0, 0.5, 0.35, 0.2]]) prop('cardboard_box_01', { x, y, z, ry, s: 1.25, parent: WAG });
  prop('vintage_suitcase', { pick: [/^vintage_suitcase_02/], x: -3.2, y: 0.49, z: -0.4, ry: Math.PI / 2 + 0.1, s: 0.9, parent: WAG });
  { const rack = new THREE.Group(); rack.position.set(-1.1, 1.5, 0); WAG.add(rack); for (const s of [-1, 1]) bx(rack, 2.2, 0.04, 0.04, M.chrome, 0, 0, s * 0.75); for (const x of [-0.9, 0.9]) bx(rack, 0.04, 0.04, 1.5, M.chrome, x, 0, 0);
    const tarp = paint('#2a5a8a', 0.85); bx(rack, 1.6, 0.42, 1.2, tarp, 0, 0.04, 0); for (const x of [-0.5, 0.5]) bx(rack, 0.03, 0.44, 1.24, paint('#d8c8a0', 0.9), x, 0.04, 0); }
  // suitcases waiting on Rosa's walk
  prop('vintage_suitcase', { pick: [/^vintage_suitcase_02/], x: 54.6, y: 0.04, z: 60.8, ry: 0.3, s: 0.9, parent: SEVENTIES }); prop('cardboard_box_01', { x: 55.2, y: 0.04, z: 61.6, ry: 0.5, s: 1.3, parent: SEVENTIES });
  // a 1979 police car with its light bar, at the corner (siren beat)
  const COP = car('sedan70', '#f2f0e8', { light: true }); COP.position.set(14.5, 0, 69.6); COP.rotation.y = Math.PI; SEVENTIES.add(COP); for (const s of [-1, 1]) pl(COP, 2.0, 0.32, sm(signT('police', 'POLICE', { w: 512, h: 96, bg: null, fg: '#1a2a5a', font: 'bold 76px DejaVu Sans', border: null, shadow: false }), 0.4, { transparent: true }), -0.3, 0.75, s * 0.99, { ry: s > 0 ? 0 : Math.PI });
  // the busy days on the lane: a contractor's pickup at the curb
  parked(BUSY, 'pickup', '#f2f2f0', 40.0, 70.6, 0);

  // ---------- merge the static geometry into a few big meshes per material (fast to draw) ----------
  function mergeStatic(grp) { grp.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(); const buckets = new Map(); const kill = [];
    grp.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.userData.keep || o.material.transparent || Array.isArray(o.material)) return; const k = o.material.uuid + (o.castShadow ? 'c' : 'n') + (o.userData.ink === false ? 'i' : '');
      if (!buckets.has(k)) buckets.set(k, []); buckets.get(k).push(o); kill.push(o); });
    for (const list of buckets.values()) { const geos = list.map(o => { let g2 = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); for (const a of Object.keys(g2.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g2.deleteAttribute(a); if (!g2.attributes.uv) g2.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g2.attributes.position.count * 2), 2)); g2.morphAttributes = {}; g2.applyMatrix4(inv.clone().multiply(o.matrixWorld)); return g2; });
      const mg = mergeGeometries(geos, false); if (!mg) continue; const mm = new THREE.Mesh(mg, list[0].material); mm.castShadow = list[0].castShadow; mm.receiveShadow = true; if (list[0].userData.ink === false) mm.userData.ink = false; root.add(mm); }
    for (const o of kill) o.parent.remove(o); }
  mergeStatic(SS); mergeStatic(LS);

  // practical lights: the diner, the motel sign, porch lights
  L(O.x + 10.5, 2.6, O.z - 2, '#ffd8a8', 1.2, 7); L(O.x + 12.3, 5.0, O.z + 31.5, '#ffe8b0', 1.0, 8); L(O.x + 29, 2.6, O.z + 51.5, '#ffe8c8', 0.8, 5); L(O.x + 48, 2.6, O.z + 51.5, '#ffe8c8', 0.8, 5);

  return {
    apply(st, f) {
      const era79 = st.era === '1979' || st.era === 1979; MODERN.visible = !era79; MODERNX.visible = !era79; SEVENTIES.visible = era79;
      BUSY.visible = !!st.busy && !era79; QUIET.visible = !st.busy || era79; PROTEST.visible = !!st.protest && !era79;
      const vac = st.vacancy !== undefined ? !!st.vacancy : !st.busy; VAC.no.forEach(m => (m.material = vac ? VAC.off : VAC.on));
      // traffic: cars drive their lanes and wrap around; wheels turn
      const t = st.cars === false ? null : (typeof st.cars === 'number' ? st.cars : f / 24);
      for (const tr of traffic) { tr.c.visible = t !== null; if (t === null) continue; const span = 280, zmin = -210; let z = tr.z0 + tr.v * t; z = ((z - zmin) % span + span) % span + zmin;
        tr.c.position.set(tr.lane, 0, z); tr.c.rotation.y = tr.v < 0 ? Math.PI / 2 : -Math.PI / 2; const ang = Math.abs(tr.v) * t / tr.c.userData.r; tr.c.userData.wheels.forEach(w => (w.rotation.z = -ang)); }
      // siren beacon flashing (and the police light bar)
      const on = !!st.siren && Math.floor(f / 5) % 2 === 0; SIREN.bea.material = on ? SIREN.bOn : SIREN.bOff; SIREN.halo.visible = on; SIREN.bea.userData.glow = on ? { color: '#ff3018', intensity: 1.2, range: 8 } : null;
      COP.visible = era79 && !!st.siren; (COP.userData.bar || []).forEach((b, i) => (b.visible = Math.floor(f / 4 + i) % 2 === 0));
    },
  };
}
