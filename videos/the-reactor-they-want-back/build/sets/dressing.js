// DRESSING: nature + clutter for the PLANT place (origin O = (0, 0, 0)), built over what sets/world.js makes there.
// Goal (user: "background is too empty, couldn't copy grass, trees and other details"): reference density from
// ../../reference_study3 (notes: out/dressing/NOTES.md): tall bright lime grass with sunlit tips in every foreground,
// round broadleaf trees whose leaf clusters glow yellow-green on the sun side and go dark blue-green underneath,
// shrubs and weeds along every fence and kerb, flowers in the verges, tree lines along the fields and the river,
// rocks and stumps, lamps, bins, benches, cones, pickups, barrels, puddles. Everything repeated is an InstancedMesh.
//
// Layout (metres, +x east, -z north = "into" the plant, the walkway camera looks north):
//   z +60 .. -10   south lawn / meadow between the camera side and the walkway: tall grass, trees, a gravel car park
//                  with two pickups + a covered car at x 14..30, z -2..+8, lamp posts along the walkway's south kerb
//                  (z -9.7, every 14 m), bench + bins at x 8, a dirt path to the car park.
//   z -10.2..-16.2 the concrete walkway (world.js). Kept clear between x -6 and +6 (people stand at x -1.9, 0.6).
//   z -16.4..-21.6 verge (world.js grass) + flowers, weeds, dandelions, nettles; shrubs and bushes along the fence.
//   z -22          chain-link fence (world.js) x -60..57.6. GATE at x -63 (rolling gate, guard booth, barrier arm,
//                  cones) on an access road (x -63, z +40 .. -70) into the yard.
//   z -25..-71     concrete yard (world.js), clutter added (cones, pallets, jerrycans, a pickup).
//   z -71..-205    grass between the plant and the river: trees, shrubs, rocks; UNIT 2 (sealed, dead) to the west:
//                  dome at (-96, -104) and a cooling tower at (-92, -168), both stained, NO steam, no lights.
//   z -205..-239   the RIVER (runs east-west, 34 m wide, glossy water), grassy berms with mud edges, reeds, rocks.
//   z -239..-300   north bank: riverside path (gravel) on the berm, a wooden railing along the water, a wooden
//                  deck/pier at x -14..-2 jutting over the water, benches, lamp posts, trees behind.
//                  From here the towers (and Unit 2's dead tower) stand across the water; the sunset sits behind them
//                  at dusk (sun from +x).
//   further out:   tree lines along field borders and both river banks, low hills on the horizon ring.
// World.js's old water plane at z -150 (it ran under the towers) is hidden; its three full-res trees on the plant
// verge are hidden and re-planted as instanced LODs (same spots).
import * as THREE from 'three';

export const SPOTS = {
  walk_kenji: [-1.9, 0, -13.6], walk_rosa: [0.6, 0, -13.1],           // the walkway pair (main test camera)
  river_kenji: [-8.4, 0.62, -241.2], river_rosa: [-7.0, 0.62, -241.0],  // on the deck by the railing, towers across the water
  river_path_a: [6.0, 0.45, -244.2], river_path_b: [7.3, 0.45, -244.0],  // on the riverside path by the railing
  gate_a: [-61.2, 0, -16.6], gate_b: [-64.6, 0, -16.9],               // in front of the plant gate
};
export const CAMS = {
  walk_medium: { pos: [-0.7, 1.0, -9.9], tgt: [-0.9, 1.6, -13.5], fov: 56 },
  walk_wide: { pos: [-3.5, 1.25, -4.5], tgt: [-1.0, 2.2, -14.0], fov: 52 },
  river_wide: { pos: [-22.0, 2.4, -252.0], tgt: [-4.0, 10.0, -180.0], fov: 52 },
  river_medium: { pos: [-11.6, 1.45, -246.6], tgt: [-4.5, 3.0, -228.0], fov: 46 },
  river_two_reactors: { pos: [-46.0, 3.2, -250.0], tgt: [-30.0, 16.0, -170.0], fov: 50 },
  gate: { pos: [-58.5, 1.3, -9.5], tgt: [-63.0, 1.8, -19.0], fov: 50 },
  aerial: { pos: [58.0, 62.0, 70.0], tgt: [-10.0, 6.0, -130.0], fov: 50 },
};

const hsh = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export async function build(K, O) {
  const { prop, need, pbr, tiled, mesh, box, cyl, paint, metal, glowM, glass, canvasTex, rng, L, kits } = K;
  const g = new THREE.Group(); g.position.copy(O); g.name = 'dressing'; K.add(g);
  const RIVER_Z = -222, RIVER_W = 34;
  await need(['island_tree_01', 'island_tree_02', 'island_tree_03', 'tree_small_02', 'searsia_lucida', 'shrub_01', 'shrub_02', 'shrub_03', 'shrub_04', 'wild_rooibos_bush', 'fern_02', 'nettle_plant', 'weed_plant_02',
    'dandelion_01', 'celandine_01', 'flower_gazania', 'flower_ursinia', 'flower_empodium', 'periwinkle_plant', 'grass_medium_02', 'boulder_01', 'namaqualand_boulder_02', 'rock_moss_set_01', 'rock_07', 'stone_01',
    'tree_stump_01', 'dead_tree_trunk', 'modular_wooden_pier', 'wooden_picnic_table', 'old_tyre', 'metal_jerrycan', 'wooden_barrels_01', 'concrete_road_barrier_02', 'painted_wooden_bench', 'wooden_crate_02',
    'street_lamp_01', 'metal_trash_can', 'modular_street_seating', 'covered_car', 'Barrel_01', 'wooden_crate_01', 'cardboard_box_01', 'modular_chainlink_fence', 'small_lpg_tank', 'utility_box_01']);

  // ---------------------------------------------------------------- hide / replace a few world.js things
  { const treeGeos = new Set(); for (const n of ['tree_small_02', 'island_tree_01', 'shrub_02']) kits[n].traverse(o => { if (o.isMesh) treeGeos.add(o.geometry); });
    const wp = new THREE.Vector3(); const hide = [];
    K.S.traverse(o => { if (!o.isMesh) return; const p = o.geometry.parameters;
      if (o.geometry.type === 'PlaneGeometry' && p && p.width === 1400 && p.height === 34) hide.push(o);   // the old river under the towers
      if (treeGeos.has(o.geometry)) { o.getWorldPosition(wp); if (wp.x < 100 && wp.x > -100) hide.push(o); } });
    hide.forEach(o => (o.visible = false)); }

  // ---------------------------------------------------------------- generic: bake a kit into variants of {geo, mat}
  const matCache = new Map();
  function fixMat(m) { if (matCache.has(m)) return matCache.get(m); const c = m.clone(); if (c.transparent || c.alphaMap || m.userData.alpha) { c.transparent = false; c.alphaTest = 0.4; } c.side = THREE.DoubleSide; matCache.set(m, c); return c; }
  function variants(name, { filter = null, split = true } = {}) {
    const src = kits[name]; src.updateMatrixWorld(true); const out = [];
    const nodes = split ? src.children : [src];
    for (const node of nodes) { const parts = []; node.traverse(o => { if (!o.isMesh || (filter && !filter(o))) return; const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); parts.push({ geo, mat: o.material, name: o.name }); });
      if (!parts.length) continue; const bb = new THREE.Box3(); parts.forEach(p => { p.geo.computeBoundingBox(); bb.union(p.geo.boundingBox); });
      const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2; parts.forEach(p => { p.geo.translate(-cx, -bb.min.y, -cz); p.geo.computeBoundingSphere(); });
      out.push({ parts, h: bb.max.y - bb.min.y, w: Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) }); }
    return out;
  }
  // instanced placement, split into ground cells so frustum culling still works
  const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _c = new THREE.Color();
  function inst(parts, list, { cell = 48, cast = true, natural = true, alphaMap = null, tint = null } = {}) {   // list: [{x, y, z, s, sy, ry, col}]
    const cells = new Map(); for (const p of list) { const k = Math.floor(p.x / cell) + ':' + Math.floor(p.z / cell); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(p); }
    const made = [];
    for (const arr of cells.values()) for (const part of parts) {
      const im = new THREE.InstancedMesh(part.geo, part.mat, arr.length);
      arr.forEach((p, i) => { _q.setFromAxisAngle(_up, p.ry || 0); if (p.tilt) _q.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(p.tilt[0], 0, p.tilt[1])));
        _m4.compose(_v.set(p.x, p.y || 0, p.z), _q, _s.set(p.s, p.sy ?? p.s, p.s)); im.setMatrixAt(i, _m4);
        if (p.col || tint) im.setColorAt(i, _c.set(p.col || tint)); });
      im.castShadow = cast && (part.cast ?? true); im.receiveShadow = true; if (natural) im.userData.ink = false;
      const am = part.alphaMap || alphaMap || (part.mat.alphaTest > 0 && part.mat.map) || null; if (am) im.userData.alphaMap = am;
      im.computeBoundingSphere(); g.add(im); made.push(im); }
    return made;
  }
  // scatter a multi-variant kit: list items get spread over the variants
  function scatter(name, list, o = {}) { const vs = o.vs || variants(name, o); vs.forEach(v => v.parts.forEach(p => { p.mat = fixMat(p.mat); if (o.matFn) p.mat = o.matFn(p.mat); p.cast = o.cast ?? true; }));
    const per = vs.map(() => []); list.forEach((p, i) => per[(o.pickFn ? o.pickFn(p, i) : i) % vs.length].push(p)); vs.forEach((v, k) => per[k].length && inst(v.parts, per[k], o)); return vs; }

  // ---------------------------------------------------------------- foliage shading: sphere normals, no back-face flip
  // leaves light like one soft ball per tree (bright yellow-green on the sun side, dark blue-green underneath, the
  // reference's look) because their normals point out of the crown; both faces keep that normal.
  function foliage(m, key) { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', '')); };
    m.customProgramCacheKey = () => 'foliage' + key; return m; }
  // alpha from a black-background leaf atlas (the 1k glTF leaves are jpg, the leaf shape was in the geometry)
  function keyed(tex, key, thr = 22) {
    const img = tex.image; const w = img.width, h = img.height; const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); c.drawImage(img, 0, 0);
    const d = c.getImageData(0, 0, w, h); const a = d.data; let sr = 0, sg = 0, sb = 0, n = 0;
    for (let i = 0; i < a.length; i += 4) { const mx = Math.max(a[i], a[i + 1], a[i + 2]); if (mx > thr + 25) { sr += a[i]; sg += a[i + 1]; sb += a[i + 2]; n++; } }
    sr /= n; sg /= n; sb /= n;
    for (let i = 0; i < a.length; i += 4) { const mx = Math.max(a[i], a[i + 1], a[i + 2]); const al = Math.max(0, Math.min(1, (mx - thr) / 18)); a[i + 3] = al * 255; if (al < 0.5) { a[i] = sr; a[i + 1] = sg; a[i + 2] = sb; } }
    c.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(cv); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t;
  }

  // ---------------------------------------------------------------- real trees, rebuilt as level-of-detail instances
  // Each leaf (or leaf sprig) of the scanned tree becomes one alpha-keyed quad (its own UV rectangle); a share of
  // them is kept and grown so the crown stays full. Twig pieces are kept largest-first; the trunk mesh stays real.
  function subset(geo, triKeep) { const idx = geo.index.array; const map = new Int32Array(geo.attributes.position.count).fill(-1); let nv = 0; const ni = [];
    for (let t = 0; t < idx.length / 3; t++) if (triKeep(t)) for (let k = 0; k < 3; k++) { const v = idx[t * 3 + k]; if (map[v] < 0) map[v] = nv++; ni.push(map[v]); }
    const out = new THREE.BufferGeometry(); for (const [name, at] of Object.entries(geo.attributes)) { const arr = new at.array.constructor(nv * at.itemSize);
      for (let v = 0; v < map.length; v++) if (map[v] >= 0) for (let c = 0; c < at.itemSize; c++) arr[map[v] * at.itemSize + c] = at.array[v * at.itemSize + c];
      out.setAttribute(name, new THREE.BufferAttribute(arr, at.itemSize, at.normalized)); }
    out.setIndex(ni); return out; }
  function components(geo) { const idx = geo.index.array; const nv = geo.attributes.position.count; const par = new Int32Array(nv); for (let i = 0; i < nv; i++) par[i] = i;
    const f = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    for (let t = 0; t < idx.length; t += 3) { const a = f(idx[t]), b = f(idx[t + 1]), c = f(idx[t + 2]); par[b] = a; par[f(c)] = a; }
    const lab = new Int32Array(nv); const ids = new Map(); for (let v = 0; v < nv; v++) { const r = f(v); if (!ids.has(r)) ids.set(r, ids.size); lab[v] = ids.get(r); } return { lab, n: ids.size }; }
  function compBoxes(geo, cc) { const p = geo.attributes.position.array; const bx = new Float32Array(cc.n * 6); for (let i = 0; i < cc.n; i++) { bx[i * 6] = bx[i * 6 + 1] = bx[i * 6 + 2] = 1e9; bx[i * 6 + 3] = bx[i * 6 + 4] = bx[i * 6 + 5] = -1e9; }
    for (let v = 0; v < cc.lab.length; v++) { const o = cc.lab[v] * 6; for (let k = 0; k < 3; k++) { bx[o + k] = Math.min(bx[o + k], p[v * 3 + k]); bx[o + 3 + k] = Math.max(bx[o + 3 + k], p[v * 3 + k]); } } return bx; }
  function leafQuads(geo) {   // one quad per component, fitted by least squares pos = A [u v 1]
    const cc = components(geo); const P = geo.attributes.position.array, U = geo.attributes.uv.array; const n = cc.n; const S = new Float64Array(n * 18);
    const umn = new Float32Array(n).fill(9), umx = new Float32Array(n).fill(-9), vmn = new Float32Array(n).fill(9), vmx = new Float32Array(n).fill(-9);
    for (let v = 0; v < cc.lab.length; v++) { const c = cc.lab[v], o = c * 18; const u = U[v * 2], w = U[v * 2 + 1];
      S[o] += u * u; S[o + 1] += u * w; S[o + 2] += u; S[o + 3] += w * w; S[o + 4] += w; S[o + 5] += 1;
      for (let k = 0; k < 3; k++) { const x = P[v * 3 + k]; S[o + 6 + k * 3] += u * x; S[o + 7 + k * 3] += w * x; S[o + 8 + k * 3] += x; }
      umn[c] = Math.min(umn[c], u); umx[c] = Math.max(umx[c], u); vmn[c] = Math.min(vmn[c], w); vmx[c] = Math.max(vmx[c], w); }
    const quads = []; const M3 = new THREE.Matrix3();
    for (let c = 0; c < n; c++) { const o = c * 18; M3.set(S[o], S[o + 1], S[o + 2], S[o + 1], S[o + 3], S[o + 4], S[o + 2], S[o + 4], S[o + 5]); if (Math.abs(M3.determinant()) < 1e-14) continue; M3.invert();
      const A = [0, 1, 2].map(k => new THREE.Vector3(S[o + 6 + k * 3], S[o + 7 + k * 3], S[o + 8 + k * 3]).applyMatrix3(M3));
      const at = (u, w) => new THREE.Vector3(A[0].x * u + A[0].y * w + A[0].z, A[1].x * u + A[1].y * w + A[1].z, A[2].x * u + A[2].y * w + A[2].z);
      const uv = [[umn[c], vmn[c]], [umx[c], vmn[c]], [umx[c], vmx[c]], [umn[c], vmx[c]]]; const pts = uv.map(([u, w]) => at(u, w));
      if (pts[0].distanceTo(pts[2]) > 3) continue; quads.push({ pts, uv }); }
    return quads; }
  const TREES = {};
  function treeKit(name, { leafMat: lm = /leaves/, trunkMat = null, tint = '#ffffff', thr = 22 }) {
    const src = kits[name]; src.updateMatrixWorld(true); const leaves = [], twigs = [], trunks = [];
    src.traverse(o => { if (!o.isMesh) return; const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); const nm = o.material.name;
      if (lm.test(nm)) leaves.push({ geo, mat: o.material }); else if (/branch|twig/.test(nm) && !(trunkMat && trunkMat.test(nm))) twigs.push({ geo, mat: o.material }); else trunks.push({ geo, mat: o.material }); });
    const bb = new THREE.Box3(); trunks.concat(leaves).forEach(p => { p.geo.computeBoundingBox(); bb.union(p.geo.boundingBox); });
    const cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2; [...leaves, ...twigs, ...trunks].forEach(p => p.geo.translate(-cx, -bb.min.y, -cz));
    const quads = leaves.flatMap(p => leafQuads(p.geo)); const lb = new THREE.Box3(); quads.forEach(q => q.pts.forEach(p => lb.expandByPoint(p)));
    const center = lb.getCenter(new THREE.Vector3()), rad = lb.getSize(new THREE.Vector3()).multiplyScalar(0.5);
    const lmat = foliage(new THREE.MeshStandardMaterial({ map: keyed(leaves[0].mat.map, name, thr), alphaTest: 0.5, side: THREE.DoubleSide, vertexColors: true, roughness: 0.75, envMapIntensity: 0.6, color: tint }), name);
    const twigParts = twigs.map(p => { const cc = components(p.geo); const bx = compBoxes(p.geo, cc); const size = new Float32Array(cc.n); for (let i = 0; i < cc.n; i++) size[i] = Math.hypot(bx[i * 6 + 3] - bx[i * 6], bx[i * 6 + 4] - bx[i * 6 + 1], bx[i * 6 + 5] - bx[i * 6 + 2]);
      const order = [...size.keys()].sort((a, b) => size[b] - size[a]); return { geo: p.geo, mat: fixMat(p.mat), cc, order }; });
    TREES[name] = { quads, center, rad, lmat, twigParts, trunks: trunks.map(p => ({ geo: p.geo, mat: fixMat(p.mat) })), h: bb.max.y - bb.min.y, lods: {} };
    return TREES[name];
  }
  function leafGeo(T, keep, scale, seed) {
    const pos = [], nor = [], uvs = [], col = [], idx = []; const r = rng(seed); const sph = new THREE.Vector3(), fn = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    for (const q of T.quads) { if (r() > keep) continue; const c = q.pts[0].clone().add(q.pts[2]).multiplyScalar(0.5); const k = scale * (0.85 + r() * 0.3);
      const pts = q.pts.map(p => p.clone().sub(c).multiplyScalar(k).add(c)); e1.subVectors(pts[1], pts[0]); e2.subVectors(pts[3], pts[0]); fn.crossVectors(e1, e2).normalize();
      sph.subVectors(c, T.center).divide(T.rad); const d = Math.min(1.2, sph.length()); sph.normalize(); if (fn.dot(sph) < 0) fn.negate();
      const nn = sph.clone().multiplyScalar(0.78).addScaledVector(fn, 0.22).normalize(); const ao = 0.42 + 0.58 * smooth(0.15, 1.0, d) * (0.75 + 0.25 * Math.max(0, sph.y));
      const b = pos.length / 3; pts.forEach((p, i) => { pos.push(p.x, p.y, p.z); nor.push(nn.x, nn.y, nn.z); uvs.push(...q.uv[i]); col.push(ao, ao, ao); }); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeBoundingSphere(); return geo; }
  const LOD = { near: { keep: 0.34, scale: 1.55, twig: 0.05, trunk: 1 }, mid: { keep: 0.11, scale: 2.35, twig: 0.012, trunk: 0.35 }, far: { keep: 0.03, scale: 3.9, twig: 0, trunk: 0 } };
  const barkM = new THREE.MeshStandardMaterial({ color: '#5a4636', roughness: 0.95 });
  function treeParts(name, lod) { const T = TREES[name]; if (T.lods[lod]) return T.lods[lod]; const L0 = LOD[lod]; const parts = [];
    parts.push({ geo: leafGeo(T, L0.keep, L0.scale, 7), mat: T.lmat, alphaMap: T.lmat.map });
    if (L0.twig > 0) for (const tp of T.twigParts) { const nk = Math.max(1, Math.floor(tp.order.length * L0.twig)); const keepC = new Uint8Array(tp.cc.n); for (let i = 0; i < nk; i++) keepC[tp.order[i]] = 1;
      const idx = tp.geo.index.array; parts.push({ geo: subset(tp.geo, t => keepC[tp.cc.lab[idx[t * 3]]]), mat: tp.mat }); }
    if (L0.trunk >= 1) T.trunks.forEach(p => parts.push(p));
    else if (L0.trunk > 0) T.trunks.forEach(p => { const cc = components(p.geo); const bx = compBoxes(p.geo, cc); const sz = [...Array(cc.n).keys()].map(i => bx[i * 6 + 4] - bx[i * 6 + 1] + 0.5 * (bx[i * 6 + 3] - bx[i * 6])); const order = [...sz.keys()].sort((a, b) => sz[b] - sz[a]);
      const keepC = new Uint8Array(cc.n); order.slice(0, Math.max(1, Math.ceil(cc.n * L0.trunk))).forEach(i => (keepC[i] = 1)); const idx = p.geo.index.array; parts.push({ geo: subset(p.geo, t => keepC[cc.lab[idx[t * 3]]]), mat: p.mat }); });
    else { const cg = new THREE.CylinderGeometry(0.1, 0.2, T.center.y, 6, 1, true); cg.translate(0, T.center.y / 2, 0); parts.push({ geo: cg, mat: barkM }); }
    parts.forEach(p => p.geo.computeBoundingSphere()); T.lods[lod] = parts; return parts; }
  // place trees: list [{x, z, s, ry, sp}] (sp = species name); the LOD is picked from distance to the nearest "stage"
  const STAGES = [[0, -14], [-8, -240], [-63, -18], [0, -60]];
  function plant(list) { const by = {};
    for (const t of list) { const d = Math.min(...STAGES.map(([x, z]) => Math.hypot(t.x - x, t.z - z))); const lod = t.lod || (d < 55 ? 'near' : d < 150 ? 'mid' : 'far');
      const k = t.sp + ':' + lod; (by[k] = by[k] || []).push({ x: t.x, y: t.y || 0, z: t.z, s: t.s, ry: t.ry ?? hsh(t.x, t.z) * 6.28, col: t.col }); }
    for (const [k, arr] of Object.entries(by)) { const [sp, lod] = k.split(':'); inst(treeParts(sp, lod), arr, { cell: lod === 'far' ? 220 : 60, cast: lod !== 'far' }); } }

  treeKit('island_tree_01', { tint: '#e2f08a' }); treeKit('island_tree_02', { tint: '#e8f28a' }); treeKit('island_tree_03', { tint: '#dcef86' }); treeKit('tree_small_02', { tint: '#e6f39a', thr: 26 });
  const SPECIES = ['island_tree_01', 'island_tree_02', 'island_tree_03', 'tree_small_02'];
  const leafCol = (x, z) => { const h = hsh(x * 0.37, z * 0.71); return new THREE.Color().setRGB(0.86 + 0.24 * h, 0.95 + 0.1 * hsh(z, x), 0.7 + 0.35 * hsh(x + 3, z)); };
  const trees = []; const T = (x, z, s, sp, o = {}) => trees.push({ x, z, s, sp: sp || SPECIES[Math.floor(hsh(x, z * 1.3) * 4)], col: leafCol(x, z), ...o });

  // ---------------------------------------------------------------- tree placement
  { const r = rng(101);
    // the plant verge: re-plant world.js's three trees + more along the fence and the walkway's south side
    T(-20, -14 + 0.0, 2.4, 'tree_small_02'); T(30, -11, 2.2, 'island_tree_01'); T(44, -16, 2.3, 'tree_small_02');
    for (const [x, z, s] of [[-14, -6.5, 2.4], [12, -6.0, 2.6], [-28, -7.5, 2.3], [24, -7.0, 2.2], [-40, -5.5, 2.6], [38, -6, 2.5], [-52, -8, 2.4], [52, -7, 2.4], [-7.5, 1.5, 2.7], [6, 4, 2.5], [-20, 6, 2.6], [18, 12, 2.8], [-34, 10, 2.5], [34, 4, 2.4], [-2, 14, 2.6]]) T(x, z, s * (0.9 + r() * 0.25));
    // inside the fence, by the yard edges (between the yard and the fence) and around the buildings
    for (const [x, z, s] of [[-58, -27, 2.2], [-30, -30, 2.0], [60, -30, 2.3], [70, -40, 2.4], [-72, -40, 2.2], [-70, -60, 2.5], [72, -64, 2.3], [-24, -100, 2.4], [8, -96, 2.6], [40, -110, 2.4], [62, -92, 2.5], [-70, -86, 2.3], [-8, -122, 2.2]]) T(x, z, s);
    // south meadow and the lanes beyond: loose clumps
    for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 300, z = 16 + r() * 120; if (Math.abs(x + 63) < 8) continue; T(x, z, 2.0 + r() * 1.2); }
    // river banks: tree lines on both sides, gaps where the viewpoint looks across
    for (let x = -260; x < 260; x += 5 + r() * 5) { if (x > -40 && x < 24) { if (r() < 0.65) continue; }
      T(x, RIVER_Z - RIVER_W / 2 - 9 - r() * 14, 2.0 + r() * 1.3); if (Math.abs(x + 10) > 60 || r() < 0.3) T(x + r() * 3, RIVER_Z + RIVER_W / 2 + 8 + r() * 12, 2.0 + r() * 1.2); }
    for (let x = -260; x < 260; x += 8 + r() * 8) T(x, RIVER_Z - RIVER_W / 2 - 26 - r() * 30, 2.2 + r() * 1.3);
    // field-border tree lines (the world's field patches are 150 m squares: borders at x = -1200 + 150 k, z = 600 - 150 k)
    for (let k = -4; k <= 4; k++) { const bx = -1200 + 150 * Math.round((k * 150 + 1200) / 150); if (r() < 0.25) continue;
      for (let z = 150; z > -700; z -= 7 + r() * 9) { if (z > -40 && z < 40 && Math.abs(bx) < 200) continue; if (z < -200 && z > -245) continue; if (r() < 0.18) continue; T(bx + (r() - 0.5) * 4, z, 2.1 + r() * 1.3, null, { lod: 'far' }); } }
    for (let j = -4; j <= 3; j++) { const bz = 600 - 150 * (j + 4); if (bz > -10 && bz < 10) continue; if (r() < 0.2) continue;
      for (let x = -700; x < 700; x += 7 + r() * 9) { if (Math.abs(bz - RIVER_Z) < 30) continue; if (bz < 0 && bz > -200 && Math.abs(x) < 120) continue; if (r() < 0.2) continue; T(x, bz + (r() - 0.5) * 4, 2.1 + r() * 1.3, null, { lod: 'far' }); } }
    // north bank behind the riverside path
    for (const [x, z, s] of [[-30, -256, 2.6], [-20, -262, 2.8], [-4, -258, 2.4], [16, -257, 2.7], [30, -264, 2.5], [-44, -250, 2.4], [40, -252, 2.3]]) T(x, z, s);
  }
  plant(trees);

  // small trees / big shrubs (searsia, whole model is light enough to instance as is)
  const searsia = variants('searsia_lucida');
  // ---------------------------------------------------------------- ground: lawns, the river, berms, paths
  const grassG = pbr('grass_ground', { color: '#a6d860', normal: 1 }); grassG.map.repeat.set(1, 1);
  const lawn = (w, d, x, z, y = 0.025, tile = 5) => g.add(mesh(tiled(new THREE.PlaneGeometry(w, d), w, d, tile), grassG, x, y, z, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  lawn(300, 134, 0, RIVER_Z + RIVER_W / 2 + 67, 0.025);   // plant side, north of the yard to the river
  lawn(300, 80, 0, RIVER_Z - RIVER_W / 2 - 40, 0.025);    // north bank
  lawn(300, 70, 0, 25 + 35 - 15, 0.03);                    // south lawn z -10 .. +80 (on top of world's aerial grass)
  // the river: glossy, deep blue, gently moving normals, sky reflections; mirrored towers under a thin water film
  const waterM = new THREE.MeshPhysicalMaterial({ color: '#2a5f86', roughness: 0.06, metalness: 0.0, envMapIntensity: 1.35, clearcoat: 1, clearcoatRoughness: 0.04, transparent: true, opacity: 0.86 });
  waterM.onBeforeCompile = sh => { sh.uniforms.uTime = K.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPw;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPw = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPw; uniform float uTime;\nfloat wv(vec2 p){ return sin(p.x*.9+uTime*1.3)*.5+sin(p.y*1.7-uTime*.9+p.x*.3)*.35+sin((p.x+p.y)*3.1+uTime*2.1)*.15; }')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec2 q = vWPw.xz*vec2(.35,1.1); float e=.05; float h0=wv(q), hx=wv(q+vec2(e,0.)), hz=wv(q+vec2(0.,e)); vec3 wn = normalize(vec3(-(hx-h0)/e*.035, 1., -(hz-h0)/e*.035)); normal = normalize((viewMatrix*vec4(wn,0.)).xyz); }'); };
  const water = mesh(new THREE.PlaneGeometry(1400, RIVER_W + 2), waterM, 0, 0.06, RIVER_Z, { rot: [-Math.PI / 2, 0, 0], cast: false }); water.userData.ink = false; water.renderOrder = 2; g.add(water);
  // river bed under the film (dark blue-green), so the water reads deep
  g.add(mesh(new THREE.PlaneGeometry(1400, RIVER_W + 2), new THREE.MeshBasicMaterial({ color: '#14303c' }), 0, 0.035, RIVER_Z, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  // berms along both banks: grass top, mud slope into the water (profile across the bank, extruded along x)
  const mud = pbr('brown_mud_leaves_01', { color: '#c8b090' });
  function berm(side) { const prof = [[0, 0.03], [3, 0.45], [5.5, 0.55], [8, 0.4], [10.5, 0.03]]; const z0 = RIVER_Z + side * (RIVER_W / 2 + 10.5);
    const segX = 120, len = 1400; const pos = [], uv = [], idx = [];
    for (let i = 0; i <= segX; i++) { const x = -len / 2 + len * i / segX; prof.forEach(([d, y], j) => { const wob = j > 0 && j < prof.length - 1 ? 0.12 * Math.sin(x * 0.21 + j) + 0.08 * Math.sin(x * 0.67) : 0; pos.push(x, y + wob, z0 - side * d); uv.push(x / 4, d / 4); }); }
    for (let i = 0; i < segX; i++) for (let j = 0; j < prof.length - 1; j++) { const a = i * prof.length + j, b = a + prof.length; side > 0 ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(mesh(geo, grassG, 0, 0, 0, { cast: false }));
    // mud edge: a strip from the berm foot down under the water
    const mg = tiled(new THREE.PlaneGeometry(len, 3.2), len, 3.2, 3); const me = mesh(mg, mud, 0, 0.045, RIVER_Z + side * (RIVER_W / 2 + 0.6), { rot: [-Math.PI / 2, 0, 0], cast: false }); g.add(me); }
  berm(1); berm(-1);
  // dirt and gravel paths
  const dirtM = pbr('dirt_floor', { color: '#d8b48a' }), gravM = pbr('gravel', { color: '#d8cdbc' }), pathM = pbr('grass_path_2', { color: '#e6dcc0' });
  const strip = (w, d, x, z, m, y = 0.04, ry = 0, tile = 3) => { const p = mesh(tiled(new THREE.PlaneGeometry(w, d), w, d, tile), m, x, y, z, { rot: [-Math.PI / 2, 0, ry], cast: false }); p.userData.ink = false; g.add(p); return p; };
  strip(3.0, 1400, 0, RIVER_Z - RIVER_W / 2 - 15.5, pathM, 0.05, Math.PI / 2);   // riverside path along the north bank (x along the river)
  strip(2.2, 26, 8.5, 3.0, pathM, 0.045);                                          // dirt path from the walkway south across the lawn
  strip(22, 14, 22, 3.0, gravM, 0.05, 0, 2.5);                                     // gravel car park
  strip(7, 120, -63, -10, K.pbr('asphalt_02', { color: '#b0b0b4' }), 0.03, 0, 5);  // access road to the gate
  strip(2.4, 60, -40, -130, pathM, 0.045, 0.4);                                    // a worn track behind the plant toward Unit 2
  // puddles (glossy, reflect the sky) on the walkway's edge, the car park and the road
  const pudM = new THREE.MeshPhysicalMaterial({ color: '#3a4652', roughness: 0.02, metalness: 0.1, envMapIntensity: 1.6, clearcoat: 1 });
  const puddle = (x, z, r0, seed) => { const sh = new THREE.Shape(); const rr = rng(seed); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; const rad = r0 * (0.75 + 0.35 * Math.sin(a * 3 + seed) * rr() + 0.2 * rr()); const px = Math.cos(a) * rad * 1.4, py = Math.sin(a) * rad; i ? sh.lineTo(px, py) : sh.moveTo(px, py); }
    const p = mesh(new THREE.ShapeGeometry(sh), pudM, x, 0.058, z, { rot: [-Math.PI / 2, 0, hsh(seed) * 3], cast: false }); p.userData.ink = false; g.add(p); };
  [[9.5, -10.6, 0.5, 1], [-9, -15.6, 0.45, 2], [18, 1.5, 1.1, 3], [25, 5, 0.8, 4], [-62, -4, 0.9, 5], [-64, 8, 1.2, 6], [-62.5, -30, 0.8, 7], [4, -244.6, 0.5, 8], [20, -244.3, 0.6, 9], [14.5, -13.7, 0.35, 10]].forEach(([x, z, r0, s]) => puddle(x, z, r0, s));

  // ---------------------------------------------------------------- grass: tall lime blades (the reference's grass)
  // clumps of 9-14 curved blades: dark base, lime middle, pale yellow sunlit tips; normals lean up so a field
  // lights like the reference (bright in sun, never black on the back faces)
  function bladeClump(seed, H = 0.75) { const r = rng(seed); const pos = [], nor = [], col = [], idx = []; const nb = 9 + Math.floor(r() * 6);
    for (let b = 0; b < nb; b++) { const a = r() * 6.283, lean = 0.12 + r() * 0.5, h = H * (0.45 + r() * 0.65), w = 0.016 + r() * 0.014; const ox = Math.cos(a) * 0.06 * r(), oz = Math.sin(a) * 0.06 * r();
      const dx = Math.cos(a), dz = Math.sin(a); const px = -dz, pz = dx; const base = pos.length / 3; const tw = (r() - 0.5) * 0.6; const dry = r() < 0.12;
      for (let k = 0; k <= 4; k++) { const t = k / 4; const bend = lean * t * t * h; const ww = w * (1 - t * 0.92); const cx = ox + dx * bend, cz = oz + dz * bend, cy = h * t * (1 - 0.18 * lean * t);
        const px2 = px * Math.cos(tw * t) - dx * Math.sin(tw * t) * 0.2, pz2 = pz * Math.cos(tw * t) - dz * Math.sin(tw * t) * 0.2;
        pos.push(cx - px2 * ww, cy, cz - pz2 * ww, cx + px2 * ww, cy, cz + pz2 * ww);
        const n = new THREE.Vector3(dx * 0.35, 1, dz * 0.35).normalize(); nor.push(n.x, n.y, n.z, n.x, n.y, n.z);
        const c = dry ? [0.06 + 0.5 * t, 0.07 + 0.42 * t, 0.02 + 0.12 * t] : [0.012 + 0.5 * t * t + 0.06 * t, 0.05 + 0.55 * t + 0.25 * t * t, 0.006 + 0.02 * t + 0.12 * t * t * t]; col.push(...c, ...c); }
      for (let k = 0; k < 4; k++) { const i = base + k * 2; idx.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeBoundingSphere(); return geo; }
  const bladeM = foliage(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide, envMapIntensity: 0.5 }), 'blades');
  bladeM.onBeforeCompile = (sh => { const prev = bladeM.onBeforeCompile; return s2 => { prev(s2); s2.uniforms.uTime = K.uTime; s2.vertexShader = s2.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
      { vec2 ip = vec2(instanceMatrix[3].x, instanceMatrix[3].z); float ph = ip.x*.31 + ip.y*.17 - uTime*1.7; float k = position.y*position.y*1.6; transformed.x += k*(.05 + .05*sin(ph)); transformed.z += k*.03*sin(ph*.7+1.); }
      #endif`); }; })();
  const clumps = [0, 1, 2, 3].map(i => bladeClump(11 + i * 7, 0.78));
  function blades(list, o = {}) { const per = clumps.map(() => []); list.forEach((p, i) => per[i % clumps.length].push(p)); per.forEach((arr, k) => arr.length && inst([{ geo: clumps[k], mat: bladeM, cast: false }], arr, { cast: false, cell: o.cell || 30 })); }
  const tuft = (x, z, s, r) => ({ x, z, s: s * (0.8 + r() * 0.5), sy: s * (0.7 + r() * 0.7), ry: r() * 6.28, col: new THREE.Color().setRGB(0.85 + r() * 0.3, 0.9 + r() * 0.2, 0.8 + r() * 0.4) });
  { const r = rng(202); const L = [];
    const area = (n, fx, s = 1, skip = null) => { for (let i = 0; i < n; i++) { const [x, z] = fx(r); if (skip && skip(x, z)) continue; L.push(tuft(x, z, s, r)); } };
    const clearPark = (x, z) => (x > 10.5 && x < 33.5 && z > -4.5 && z < 10.5) || (Math.abs(x + 63) < 4.2) || (Math.abs(x - 8.5) < 1.4 && z > -10 && z < 16);
    area(5200, r => [(r() - 0.5) * 120, -10.15 + r() * 9.5], 1.05, clearPark);                 // strip in front of the walkway (camera side)
    area(5200, r => [(r() - 0.5) * 120, -0.6 + r() * 30], 1.0, clearPark);                    // south meadow near
    area(3500, r => [(r() - 0.5) * 240, 30 + r() * 50], 1.1, clearPark);                      // south meadow far
    area(4200, r => [(r() - 0.5) * 118, -21.7 + r() * 5.3], 0.95, (x, z) => Math.abs(x - 6) < 1.6 && z < -17.5);   // verge (with world.js grass)
    area(1600, r => [-60 - r() * 2.8 + 0 * r(), -10 + (r() - 0.5) * 30], 1.0);               // road shoulder east... (kept off the road itself)
    area(1500, r => [(r() - 0.5) * 150, -22.2 - r() * 2.6], 0.9);                            // inside the fence foot
    area(4200, r => [(r() - 0.5) * 300, RIVER_Z - RIVER_W / 2 - 3.5 - r() * 9], 1.15, (x, z) => (x > -15 && x < -1 && z > -245));  // north berm (river side of the path)
    area(3800, r => [(r() - 0.5) * 300, RIVER_Z - RIVER_W / 2 - 17.5 - r() * 22], 1.1);       // north bank behind the path
    area(3600, r => [(r() - 0.5) * 300, RIVER_Z + RIVER_W / 2 + 1 + r() * 12], 1.1);           // south berm
    area(2600, r => [(r() - 0.5) * 260, -72 - r() * 110], 1.2);                               // plant meadow toward the river (sparser)
    blades(L);
    // real scanned grass clumps mixed in (grass_medium_02, grown 2.4x)
    const G2 = []; for (let i = 0; i < 3600; i++) { const x = (r() - 0.5) * 120, z = r() < 0.55 ? -21.6 + r() * 5.2 : -10.15 + r() * 9; if (clearPark(x, z)) continue; G2.push({ x, z, s: 2.0 + r() * 1.2, ry: r() * 6.28, col: new THREE.Color().setRGB(1.25, 1.35, 0.9) }); }
    for (let i = 0; i < 1600; i++) { const x = (r() - 0.5) * 120, z = RIVER_Z - RIVER_W / 2 - 3 - r() * 10; G2.push({ x, z, s: 2.0 + r() * 1.2, ry: r() * 6.28, col: new THREE.Color().setRGB(1.25, 1.35, 0.9) }); }
    scatter('grass_medium_02', G2, { cast: false, cell: 30 });
  }

  // ---------------------------------------------------------------- flowers, weeds, ferns, shrubs, bushes
  { const r = rng(303); const bright = c => m => { const n = m.clone(); n.color = new THREE.Color(c); return n; };
    const pts = (n, fx, s0, s1, skip) => { const a = []; for (let i = 0; i < n; i++) { const [x, z] = fx(r); if (skip && skip(x, z)) continue; a.push({ x, z, s: s0 + r() * (s1 - s0), ry: r() * 6.28 }); } return a; };
    const verge = r => [(r() - 0.5) * 118, -21.4 + r() * 4.9], front = r => [(r() - 0.5) * 120, -9.9 + r() * 9], bank = r => [(r() - 0.5) * 240, RIVER_Z - RIVER_W / 2 - 3 - r() * 9], meadow = r => [(r() - 0.5) * 120, r() * 40];
    const noPark = (x, z) => (x > 10.5 && x < 33.5 && z > -4.5 && z < 10.5) || Math.abs(x + 63) < 4.2 || (Math.abs(x - 8.5) < 1.4 && z > -10 && z < 16);
    scatter('dandelion_01', [...pts(500, verge, 2.2, 3.2), ...pts(400, front, 2.2, 3.4, noPark), ...pts(300, meadow, 2.4, 3.6, noPark), ...pts(200, bank, 2.2, 3.2)], { cast: false, matFn: bright('#ffffff') });
    scatter('celandine_01', [...pts(400, verge, 2.6, 3.8), ...pts(300, front, 2.6, 3.8, noPark), ...pts(300, meadow, 2.8, 4.0, noPark), ...pts(200, bank, 2.6, 3.6)], { cast: false });
    scatter('flower_ursinia', [...pts(260, verge, 1.8, 2.6), ...pts(200, meadow, 2, 2.8, noPark), ...pts(160, front, 1.8, 2.6, noPark)], { cast: false });
    scatter('flower_empodium', [...pts(200, verge, 2, 2.8), ...pts(220, meadow, 2.2, 3.0, noPark), ...pts(120, bank, 2, 2.8)], { cast: false });
    scatter('periwinkle_plant', [...pts(220, verge, 1.6, 2.4), ...pts(160, front, 1.6, 2.4, noPark)], { cast: false });
    scatter('flower_gazania', [...pts(60, verge, 0.35, 0.5), ...pts(60, meadow, 0.35, 0.5, noPark)], { cast: false });
    scatter('nettle_plant', [...pts(260, verge, 3.0, 4.6), ...pts(240, bank, 3.4, 5.0), ...pts(150, r => [(r() - 0.5) * 118, -22.3 - r() * 1.5], 3.2, 4.8)], { cast: false });
    scatter('weed_plant_02', [...pts(300, verge, 2.4, 3.8), ...pts(220, front, 2.4, 3.8, noPark), ...pts(160, r => [(r() - 0.5) * 118, -16.25 + (r() - 0.5) * 0.25], 2, 3)], { cast: false });
    scatter('fern_02', [...pts(90, verge, 1.1, 1.7), ...pts(120, bank, 1.2, 1.9), ...pts(60, r => [(r() - 0.5) * 120, -9.9 + r() * 2], 1.0, 1.5, noPark)], { cast: false });
    // bushes: along the fence (both sides), around tree feet, on the banks
    const bush = []; for (let x = -60; x < 58; x += 2.2 + r() * 3.2) { if (Math.abs(x - 6) < 2.5 || Math.abs(x + 9) < 3.4) { continue; } bush.push({ x, z: -21.2 - r() * 0.4, s: 0.9 + r() * 0.7, ry: r() * 6.28 }); if (r() < 0.5) bush.push({ x: x + 1, z: -23.2 - r() * 0.8, s: 1.0 + r() * 0.8, ry: r() * 6.28 }); }
    for (let i = 0; i < 90; i++) bush.push({ x: (r() - 0.5) * 260, z: RIVER_Z - RIVER_W / 2 - 8 - r() * 16, s: 1.1 + r() * 0.9, ry: r() * 6.28 });
    for (let i = 0; i < 70; i++) bush.push({ x: (r() - 0.5) * 260, z: RIVER_Z + RIVER_W / 2 + 4 + r() * 16, s: 1.1 + r() * 0.9, ry: r() * 6.28 });
    for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 110, z = -0.5 + r() * 40; if (!noPark(x, z)) bush.push({ x, z, s: 1.1 + r() * 0.9, ry: r() * 6.28 }); }
    scatter('shrub_02', bush.filter((_, i) => i % 3 === 0), { matFn: bright('#e8ffb0') }); scatter('shrub_04', bush.filter((_, i) => i % 3 === 1).map(p => ({ ...p, s: p.s * 2.2 })), { matFn: bright('#e8ffa8') });
    scatter('wild_rooibos_bush', bush.filter((_, i) => i % 3 === 2).map(p => ({ ...p, s: p.s * 2.4 })), { matFn: bright('#f0ffb0') });
    scatter('shrub_03', pts(300, verge, 2.2, 3.4).concat(pts(200, bank, 2.4, 3.6)), { cast: false, matFn: bright('#f0ffc0') });
    scatter('shrub_01', [{ x: -40, z: -23.3, s: 1.3, ry: 0 }, { x: 30, z: -23.4, s: 1.2, ry: 0.1 }, { x: -30, z: -9.6, s: 1.1, ry: 3.1 }, { x: 44, z: -9.6, s: 1.2, ry: 3.2 }, { x: -18, z: -246.5, s: 1.3, ry: 0 }], { matFn: bright('#e8ffb0') });
    // small trees
    const sl = []; for (const [x, z] of [[-11, -24.5], [16, -24.8], [-46, -9.4], [-33, -24], [48, -24.5], [-4, -248.5], [-26, -247.5], [22, -247.8], [-56, -14], [56, -12], [-70, -20], [-56, -24.5]]) sl.push({ x, z, s: 1.6 + r() * 0.5, ry: r() * 6.28 });
    for (let i = 0; i < 40; i++) sl.push({ x: (r() - 0.5) * 260, z: RIVER_Z + (r() < 0.5 ? -1 : 1) * (RIVER_W / 2 + 6 + r() * 14), s: 1.6 + r() * 0.7, ry: r() * 6.28 });
    scatter('searsia_lucida', sl, { vs: searsia, matFn: m => { const n = m.clone(); if (/leaves|twig/.test(m.name)) n.color = new THREE.Color('#f2ffb0'); return n; } });
    // reeds along both water edges (tall, thin, darker blades)
    const reedG = bladeClump(91, 1.7); const reedM = bladeM; const reeds = [];
    for (let i = 0; i < 1500; i++) { const side = r() < 0.55 ? -1 : 1; const x = (r() - 0.5) * 320; if (side < 0 && x > -16 && x < 0) continue; reeds.push({ x, z: RIVER_Z + side * (RIVER_W / 2 - 0.3 + r() * 1.8), s: 0.9 + r() * 0.6, sy: 1 + r() * 0.6, ry: r() * 6.28, col: new THREE.Color().setRGB(0.7 + r() * 0.2, 0.85, 0.55) }); }
    inst([{ geo: reedG, mat: reedM }], reeds, { cast: false, cell: 40 });
    // rocks, boulders, stumps, logs, an old tyre
    const rocks = []; for (let i = 0; i < 70; i++) rocks.push({ x: (r() - 0.5) * 260, z: RIVER_Z + (r() < 0.5 ? -1 : 1) * (RIVER_W / 2 + r() * 2.2), s: 0.5 + r() * 0.9, ry: r() * 6.28, y: -0.1 });
    for (const [x, z, s] of [[-22, -20.8, 0.6], [13, -21.2, 0.5], [-47, -20.5, 0.7], [37, -8.5, 0.6], [-12, -8.8, 0.45], [-9.8, -246.5, 0.55], [3.5, -247.2, 0.6], [-25, 3, 0.8], [40, 14, 0.9]]) rocks.push({ x, z, s, ry: r() * 6.28 });
    scatter('rock_moss_set_01', rocks, { pickFn: (p, i) => i }); scatter('boulder_01', [{ x: -15.5, z: -244.8, s: 0.8, ry: 1 }, { x: 28, z: -238.5, s: 1.1, ry: 2 }, { x: -50, z: -237.8, s: 1.3, ry: 0.4 }, { x: 52, z: -206.5, s: 1.2, ry: 3 }, { x: -30, z: -9.0, s: 0.7, ry: 2 }]);
    scatter('namaqualand_boulder_02', [{ x: -66, z: -21, s: 0.9, ry: 0.4 }, { x: 60, z: -203.5, s: 1.0, ry: 1.4 }, { x: -36, z: -205.6, s: 1.1, ry: 2.2 }]);
    scatter('stone_01', pts(260, r => [(r() - 0.5) * 120, -21.6 + r() * 5.2], 3, 7).concat(pts(200, r => [(r() - 0.5) * 120, RIVER_Z - RIVER_W / 2 - 14 - r() * 3], 3, 6)), { cast: false });
    scatter('tree_stump_01', [{ x: -26, z: -9.2, s: 1.2, ry: 0.5 }, { x: 34, z: -20.8, s: 1.1, ry: 1.2 }, { x: -36, z: -246, s: 1.3, ry: 2 }, { x: 12, z: 22, s: 1.3, ry: 3 }]);
    scatter('dead_tree_trunk', [{ x: -44, z: -244.5, s: 1.5, ry: 0.3 }, { x: 22, z: 10.5, s: 1.4, ry: 1.9 }, { x: 46, z: -207, s: 1.6, ry: 0.1 }]);
    prop('old_tyre', { x: 41, z: -20.6, ry: 0.6, parent: g }).rotation.x = -1.35;
  }

  // ---------------------------------------------------------------- props and clutter
  const coneM = new THREE.MeshPhysicalMaterial({ color: '#ff5a14', roughness: 0.35, clearcoat: 0.6 }), coneW = new THREE.MeshStandardMaterial({ color: '#f4f4f0', roughness: 0.3 });
  const coneGeo = new THREE.LatheGeometry([[0.001, 0.72], [0.035, 0.72], [0.14, 0.05], [0.15, 0.05], [0.15, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 20);
  const bandGeo = new THREE.CylinderGeometry(0.075, 0.105, 0.14, 20, 1, true); bandGeo.translate(0, 0.42, 0);
  const coneBase = new THREE.BoxGeometry(0.38, 0.04, 0.38); coneBase.translate(0, 0.02, 0);
  const cones = [[5.6, -16.6], [7.0, -16.75], [-58.6, -20.5], [-60.2, -12.0], [-60.4, -14.5], [-61.0, -26], [-61.2, -29.5], [-6.5, -25.0], [-4.0, -25.2], [13.0, -27.0], [26.5, 8.6], [-66.5, -11.5], [-66.3, -15.0]].map(([x, z]) => ({ x, z, s: 1, ry: hsh(x, z) * 6 }));
  inst([{ geo: coneGeo, mat: coneM }, { geo: bandGeo, mat: coneW }, { geo: coneBase, mat: coneM }], cones, { natural: false });
  // lamp posts along the walkway (south kerb) and the riverside path; warm bulbs glow; practical lights at dusk
  const bulbs = [];
  const lamp = (x, z, ry) => { prop('street_lamp_01', { x, z, ry, s: 1.15, parent: g }); };
  for (const x of [-49, -35, -21, -7.5, 9.5, 23, 37, 51]) lamp(x, -9.6, Math.PI / 2);
  for (const x of [-38, -22, 4, 20, 36]) lamp(x, -246.6, Math.PI / 2);
  // find the lamp head on the street_lamp_01 kit and put a glowing bulb + a practical light under each head
  { const kb = new THREE.Box3().setFromObject(kits.street_lamp_01); const head = []; kits.street_lamp_01.traverse(o => { if (o.isMesh && /glass|bulb|light/i.test(o.name + (o.material && o.material.name))) head.push(o); });
    if (head.length) { kits.street_lamp_01.updateMatrixWorld(true); }
    g.children.filter(c => c.isGroup && c.children[0] && c.children[0].children.some(m => m.isMesh && m.geometry === kits.street_lamp_01.getObjectByProperty('isMesh', true).geometry)).forEach(w => {
      w.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(w); const top = new THREE.Vector3((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2);
      // the head hangs out from the pole: find the far end from the pole base
      const base = w.position; let far = null, fd = -1; w.traverse(m => { if (!m.isMesh) return; const bb = new THREE.Box3().setFromObject(m); const c = bb.getCenter(new THREE.Vector3()); const d = Math.hypot(c.x - base.x, c.z - base.z) + (c.y > b.max.y - 1.5 ? 1 : 0); if (d > fd) { fd = d; far = bb; } });
      const hc = far.getCenter(new THREE.Vector3()); const bulb = mesh(new THREE.SphereGeometry(0.12, 12, 8), glowM('#ffe7b8', 2.6), hc.x, far.min.y + 0.02, hc.z, { cast: false }); bulb.userData.ink = false; bulb.userData.glow = { color: '#ffd9a0', intensity: 0.5, range: 6 }; g.add(bulb); bulbs.push(bulb);
      L(O.x + hc.x, far.min.y - 0.2, O.z + hc.z, '#ffd8a0', 1.2, 12); }); }
  // bins and benches by the walkway, a picnic table on the lawn
  for (const [x, z] of [[-4.2, -9.5], [14.8, -9.5], [-27.8, -9.6], [32, -9.6]]) prop('metal_trash_can', { pick: ['metal_trash_can', 'metal_trash_can_lid', 'metal_trash_can_handle_left', 'metal_trash_can_handle_right'], x, z, parent: g });
  prop('modular_street_seating', { x: 4.6, z: -9.2, ry: Math.PI, s: 0.85, parent: g }); prop('modular_street_seating', { x: -17.5, z: -9.2, ry: Math.PI, s: 0.85, parent: g });
  prop('wooden_picnic_table', { x: -12, z: 4, ry: 0.3, parent: g }); prop('wooden_picnic_table', { x: 2, z: 9, ry: -0.2, parent: g });
  // car park: two pickups (built here) and a covered car
  function pickup(x, z, ry, col) { const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; g.add(p);
    const body = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.25, metalness: 0.4, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 }), trim = paint('#1b1c1f', 0.5), chrome = metal('#d8dadc', 0.15), rubber = paint('#151515', 0.9);
    p.add(box(1.9, 0.62, 5.2, body, 0, 0.82, 0)); p.add(box(1.86, 0.72, 1.9, body, 0, 1.49, 0.45)); p.add(box(1.88, 0.06, 1.75, body, 0, 1.88, 0.45));
    const gl = glass(); p.add(box(1.7, 0.5, 0.06, gl, 0, 1.55, 1.42)); p.add(box(1.7, 0.45, 0.06, gl, 0, 1.55, -0.52)); for (const s of [-1, 1]) p.add(box(0.06, 0.46, 1.5, gl, s * 0.94, 1.56, 0.45));
    p.add(box(1.92, 0.08, 2.1, trim, 0, 1.14, -1.55)); for (const s of [-1, 1]) p.add(box(0.08, 0.36, 2.1, body, s * 0.92, 1.3, -1.55)); p.add(box(1.9, 0.36, 0.08, body, 0, 1.3, -2.58));
    p.add(box(1.96, 0.18, 0.16, chrome, 0, 0.6, 2.62)); p.add(box(1.96, 0.18, 0.16, chrome, 0, 0.6, -2.62)); p.add(box(1.6, 0.3, 0.04, metal('#9aa0a4', 0.3), 0, 0.95, 2.6));
    for (const s of [-1, 1]) { const hl = box(0.34, 0.16, 0.04, glowM('#fff6e0', 1.3), s * 0.7, 1.0, 2.62); hl.userData.ink = false; p.add(hl); const tl = box(0.16, 0.3, 0.04, glowM('#ff3020', 0.9), s * 0.86, 1.05, -2.62); tl.userData.ink = false; p.add(tl); }
    for (const [wx, wz] of [[-0.86, 1.65], [0.86, 1.65], [-0.86, -1.6], [0.86, -1.6]]) { p.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 24), rubber, wx, 0.42, wz, { rot: [0, 0, Math.PI / 2] })); p.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.32, 16), chrome, wx, 0.42, wz, { rot: [0, 0, Math.PI / 2] })); }
    p.add(box(1.7, 0.3, 4.4, trim, 0, 0.36, 0)); return p; }
  pickup(15.5, 2.2, 0.08, '#b8322a'); pickup(19.5, 2.0, -0.05, '#2f5d8a'); prop('covered_car', { x: 24.5, z: 2.6, ry: 0.04, parent: g });
  pickup(-30, -62, 1.4, '#e8e4da'); pickup(66, -30, 2.9, '#3c6e3a');
  // the gate on the access road (x -63) in the fence line: rolling chain-link gate, guard booth, barrier arm, signs
  { const gx = -63; prop('modular_chainlink_fence', { pick: ['modular_chainlink_fence', 'modular_chainlink_fence_post'], x: gx - 5.6, z: -22, parent: g }); prop('modular_chainlink_fence', { pick: ['modular_chainlink_fence', 'modular_chainlink_fence_post'], x: gx - 11.2, z: -22, parent: g });
    const post = metal('#8a8e92', 0.4); for (const dx of [-3.7, 3.4]) g.add(cyl(0.12, 0.12, 3.0, post, gx + dx, 0, -22)); g.add(box(7.4, 0.1, 0.1, post, gx - 0.15, 2.95, -22));
    const gate = prop('modular_chainlink_fence', { pick: ['modular_chainlink_fence'], x: gx - 4.0, z: -22.3, parent: g }); gate.scale.set(1.25, 1.0, 1.0);   // the gate panel rolled half open to the west
    const booth = new THREE.Group(); booth.position.set(gx - 6.2, 0, -18.2); g.add(booth); booth.add(K.pbox(2.4, 2.6, 2.2, K.pbr('brushed_concrete', { color: '#e8e2d6' }), 1, 0, 0, 0)); booth.add(box(2.7, 0.14, 2.5, paint('#2a4e7a', 0.5), 0, 2.67, 0));
    const bw = box(1.6, 0.9, 0.05, glowM('#ffe2b0', 1.25), 0, 1.6, 1.11); bw.userData.ink = false; booth.add(bw); booth.add(box(0.05, 0.9, 1.4, glass(), 1.21, 1.6, 0)); L(O.x + gx - 6.2, 2.0, O.z - 16.8, '#ffe0b0', 1.0, 6);
    const arm = new THREE.Group(); arm.position.set(gx + 3.0, 0, -19.5); g.add(arm); arm.add(K.pbox(0.4, 1.0, 0.4, paint('#d8d4cc', 0.5), 1, 0, 0, 0));
    const stripes = canvasTex('dressArm', 256, 16, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#d8261e' : '#f6f4ee'; c.fillRect(i * 32, 0, 32, h); } });
    arm.add(mesh(new THREE.BoxGeometry(5.6, 0.1, 0.08), new THREE.MeshStandardMaterial({ map: stripes, roughness: 0.4 }), -2.8, 0.95, 0));
    const sign = (txt, sub, x, y, z, w = 2.2, h = 1.2, bg = '#c8261e') => { const t = canvasTex('dressSign' + txt, 512, 280, (c, W, H) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, W, H); c.fillStyle = bg; c.fillRect(0, 0, W, 90); c.fillStyle = '#fff'; c.font = 'bold 64px DejaVu Sans'; c.textAlign = 'center'; c.fillText(txt, W / 2, 68); c.fillStyle = '#1e1e22'; c.font = 'bold 40px DejaVu Sans'; sub.split('|').forEach((s, i) => c.fillText(s, W / 2, 150 + i * 50)); c.strokeStyle = '#222'; c.lineWidth = 6; c.strokeRect(3, 3, W - 6, H - 6); });
      g.add(box(w, h, 0.04, new THREE.MeshStandardMaterial({ map: t, roughness: 0.45 }), x, y, z)); };
    sign('DANGER', 'AUTHORIZED|PERSONNEL ONLY', gx + 5.2, 1.5, -21.9); sign('STOP', 'ALL VEHICLES|REPORT TO GATE', gx - 6.2, 1.6, -17.07, 1.4, 0.8);
    sign('NOTICE', 'RESTRICTED AREA|NO TRESPASSING', 26, 1.4, -21.88, 2.0, 1.1, '#e0a020');
    // riverside sign
    const rs = canvasTex('dressRiverSign', 512, 256, (c, W, H) => { c.fillStyle = '#5a3a22'; c.fillRect(0, 0, W, H); c.fillStyle = '#f2e6c8'; c.font = 'bold 60px DejaVu Serif'; c.textAlign = 'center'; c.fillText('RIVERSIDE', W / 2, 100); c.font = 'bold 40px DejaVu Serif'; c.fillText('OVERLOOK', W / 2, 160); c.fillRect(60, 190, W - 120, 6); });
    g.add(box(1.4, 0.7, 0.05, new THREE.MeshStandardMaterial({ map: rs, roughness: 0.6 }), -16.2, 1.5, -246.9)); for (const dx of [-0.55, 0.55]) g.add(box(0.08, 1.85, 0.08, paint('#4a301c', 0.7), -16.2 + dx, 0.95 - 0.95 + 0.92, -246.95));
  }
  // yard / verge clutter
  for (const [x, z, r0] of [[-60.5, -25.5, 0.2], [-59.7, -26, 1.2], [36, -24.5, 0.6], [37, -25.1, 2.0], [-44, -24.6, 0.4]]) prop('Barrel_01', { x, z, ry: r0, s: 1.15, parent: g });
  prop('wooden_barrels_01', { pick: [/barrel0/], x: 40, z: -9.0, ry: 0.4, parent: g });
  for (const [x, z] of [[33.5, -25.4], [34.2, -25.2]]) prop('metal_jerrycan', { x, z, ry: hsh(x) * 3, parent: g });
  prop('wooden_crate_02', { x: -42.6, z: -25.2, ry: 0.3, s: 1.2, parent: g }); prop('wooden_crate_02', { x: -42.4, y: 0.62, z: -25.0, ry: -0.2, s: 1.2, parent: g });
  prop('concrete_road_barrier_02', { x: -58.8, z: -3.5, ry: Math.PI / 2, parent: g }); prop('concrete_road_barrier_02', { x: -67.2, z: -3.5, ry: Math.PI / 2, parent: g });
  prop('cardboard_box_01', { x: 34.5, z: -9.4, ry: 0.4, parent: g }); prop('utility_box_01', { x: -11.6, z: -21.4, parent: g }); prop('small_lpg_tank', { x: 38, z: -24.8, parent: g });

  // ---------------------------------------------------------------- the riverside viewpoint: a deck, railings, benches
  { const deckM = pbr('brushed_concrete', { color: '#8a5a34' }); const plank = canvasTex('dressPlanks', 512, 512, (c, w, h) => { const r = rng(5); for (let i = 0; i < 16; i++) { const l = 34 + r() * 14; c.fillStyle = `hsl(${24 + r() * 8},${45 + r() * 12}%,${l}%)`; c.fillRect(0, i * 32, w, 31); c.fillStyle = 'rgba(30,16,8,0.8)'; c.fillRect(0, i * 32 + 30, w, 2);
      for (let k = 0; k < 30; k++) { c.fillStyle = `rgba(${r() < 0.5 ? '255,220,180' : '40,20,10'},0.08)`; c.fillRect(r() * w, i * 32 + r() * 30, 40 + r() * 120, 1 + r() * 2); } c.fillStyle = 'rgba(20,10,5,0.6)'; c.fillRect(r() * w, i * 32, 2, 30); } }, { repeat: [1, 1] });
    plank.wrapS = plank.wrapT = THREE.RepeatWrapping;
    const pm = new THREE.MeshStandardMaterial({ map: plank, roughness: 0.62, envMapIntensity: 0.6 });
    const dx0 = -14, dx1 = -2, dz0 = -246.2, dz1 = -233.5, dy = 0.6;   // the deck juts out over the water
    const dg = new THREE.PlaneGeometry(dx1 - dx0, dz1 - dz0); { const uv = dg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (dx1 - dx0) / 4, uv.getY(i) * (dz1 - dz0) / 4); }
    const deck = mesh(dg, pm, (dx0 + dx1) / 2, dy, (dz0 + dz1) / 2, { rot: [-Math.PI / 2, 0, Math.PI / 2], cast: false }); g.add(deck); deck.userData.ink = false;
    g.add(box(dx1 - dx0, 0.25, dz1 - dz0, paint('#4a2e1a', 0.8), (dx0 + dx1) / 2, dy - 0.27, (dz0 + dz1) / 2));
    const postM = paint('#5a3a22', 0.65);
    for (let x = dx0; x <= dx1 + 0.01; x += 2) for (const z of [dz0 + 2.5, (dz0 + dz1) / 2, dz1]) g.add(cyl(0.14, 0.14, dy + 1.6, postM, x, -1.0, z));
    // railing around the deck's water sides and along the riverside path
    const rail = (x0, z0, x1, z1, y0 = dy) => { const len = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0); const n = Math.ceil(len / 2);
      for (let i = 0; i <= n; i++) { const t = i / n; g.add(box(0.12, 1.05, 0.12, postM, x0 + (x1 - x0) * t, y0, z0 + (z1 - z0) * t)); }
      for (const h of [0.55, 1.02]) { const b = box(len, 0.08, 0.1, postM, (x0 + x1) / 2, y0 + h, (z0 + z1) / 2); b.rotation.y = -a; g.add(b); } };
    rail(dx0, dz1, dx1, dz1); rail(dx0, dz1, dx0, dz0 + 3.6); rail(dx1, dz1, dx1, dz0 + 3.6);
    for (const [a, b] of [[-90, dx0], [dx1, 90]]) rail(a, -243.0, b, -243.0, 0.45);
    // benches facing the water and a lamp on the deck
    prop('painted_wooden_bench', { x: 12, y: 0.45, z: -244.6, ry: Math.PI, s: 1.3, parent: g }); prop('painted_wooden_bench', { x: -26, y: 0.45, z: -244.6, ry: Math.PI, s: 1.3, parent: g });
    prop('wooden_picnic_table', { x: 30, y: 0.4, z: -248.5, ry: 1.5, parent: g }); prop('metal_trash_can', { pick: ['metal_trash_can', 'metal_trash_can_lid'], x: -18.5, y: 0.45, z: -245.2, parent: g });
    prop('covered_car', { x: -40, z: -256, ry: 1.52, parent: g }); pickup(-48, -256.5, 1.62, '#c8a23a');
  }

  // ---------------------------------------------------------------- UNIT 2: sealed reactor (dome + one cooling tower, no steam, no lights)
  { const dead = pbr('concrete_wall_008', { side: THREE.DoubleSide, color: '#c6beb2', normal: 2.5 });
    const stain = canvasTex('dressStain', 512, 512, (c, w, h) => { c.fillStyle = '#c8c0b4'; c.fillRect(0, 0, w, h); const r = rng(77); for (let i = 0; i < 260; i++) { const x = r() * w, len = 40 + r() * 260; const gr = c.createLinearGradient(0, 0, 0, len); gr.addColorStop(0, 'rgba(70,66,60,0.35)'); gr.addColorStop(1, 'rgba(70,66,60,0)'); c.fillStyle = gr; c.fillRect(x, 0, 3 + r() * 10, len); }
      for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(90,96,70,${0.1 + r() * 0.15})`; c.beginPath(); c.arc(r() * w, h - r() * 60, 20 + r() * 50, 0, 7); c.fill(); } }, { repeat: [6, 2] });
    const towerM = new THREE.MeshStandardMaterial({ map: stain, normalMap: dead.normalMap, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.5 });
    const x = -92, z = -168; const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30, y = t * 62; const rad = 15 - 7.2 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62) + (t > 0.8 ? (t - 0.8) * 10 : 0); pts.push(new THREE.Vector2(rad, y)); }
    const lg = new THREE.LatheGeometry(pts, 96); g.add(mesh(lg, towerM, x, 6, z));
    for (let k = 0; k < 44; k++) { const a = k / 44 * Math.PI * 2; const leg = K.pbox(0.7, 6.4, 0.7, pbr('brushed_concrete', { color: '#b8b0a4' }), 2, x + Math.cos(a) * 14.6, 0, z + Math.sin(a) * 14.6); leg.rotation.z = 0.28 * Math.cos(a * 3); g.add(leg); }
    g.add(mesh(new THREE.CircleGeometry(14.8, 64), paint('#1a1a1c', 0.95), x, 6.05, z, { rot: [-Math.PI / 2, 0, 0], cast: false }));
    const dx = -96, dz = -104; const domeM = new THREE.MeshStandardMaterial({ map: stain, normalMap: dead.normalMap, roughness: 0.9, envMapIntensity: 0.5 });
    g.add(mesh(tiled(new THREE.CylinderGeometry(12, 12, 16, 64, 1, true), 75, 16, 6), domeM, dx, 8, dz)); g.add(mesh(new THREE.SphereGeometry(12, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), domeM, dx, 16, dz));
    // its own little dead turbine building with dark windows, a rusty stack, a fence and a SEALED sign
    const hall = new THREE.Group(); hall.position.set(-104, 0, -136); g.add(hall); hall.add(K.pbox(24, 11, 14, pbr('brushed_concrete', { color: '#b4ac9e' }), 5, 0, 0, 0)); hall.add(K.pbox(24.6, 0.8, 14.6, metal('#5a5650', 0.7), 1, 0, 11, 0));
    for (let k = 0; k < 6; k++) hall.add(box(2.4, 3.6, 0.1, paint('#202428', 0.3), -9 + k * 3.6, 6.5, 7.02));
    const st = canvasTex('dressSealed', 512, 200, (c, w, h) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f3f7a'; c.font = 'bold 70px DejaVu Sans'; c.textAlign = 'center'; c.fillText('UNIT 2', w / 2, 82); c.fillStyle = '#b8261e'; c.font = 'bold 50px DejaVu Sans'; c.fillText('SEALED SINCE 1979', w / 2, 160); });
    hall.add(box(6, 2.3, 0.05, new THREE.MeshStandardMaterial({ map: st, roughness: 0.5 }), 0, 1.6, 7.06));
    for (let k = 0; k < 10; k++) prop('modular_chainlink_fence', { pick: ['modular_chainlink_fence', 'modular_chainlink_fence_post'], x: -122 + k * 5.6, z: -94, parent: g });
  }

  // ---------------------------------------------------------------- horizon hills (low, green, hazed by the fog)
  { const pos = [], idx = []; const N = 160; const r = rng(9);
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; const R = 820 + 120 * Math.sin(a * 3 + 1) + 60 * Math.sin(a * 7); const h = 40 + 55 * Math.max(0, Math.sin(a * 5 + 0.7)) + 30 * Math.max(0, Math.sin(a * 11 + 2)) + 12 * r();
      pos.push(Math.cos(a) * R, -2, Math.sin(a) * R - 150, Math.cos(a) * (R + 60), h, Math.sin(a) * (R + 60) - 150, Math.cos(a) * (R + 160), h * 0.6, Math.sin(a) * (R + 160) - 150); }
    for (let i = 0; i < N; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(mesh(geo, new THREE.MeshStandardMaterial({ color: '#5f8a48', roughness: 1, side: THREE.DoubleSide }), 0, 0, 0, { cast: false })); }

  return {
    apply(st, f) { const dusk = st.time === 'dusk'; bulbs.forEach(b => { b.material.color.set('#ffe7b8').multiplyScalar(dusk ? 3.2 : 1.6); b.userData.glow.intensity = dusk ? 0.9 : 0.3; }); },
  };
}
