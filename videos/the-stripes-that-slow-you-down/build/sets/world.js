// The world of "The Stripes That Slow You Down" (one map, metres). A two-lane highway runs dead straight across a white
// salt desert from z = +3000 toward -z, then makes ONE gentle right turn (radius RT, 38 degrees) starting at z = 0 and
// runs on straight. Traffic keeps right: the truck's lane is the x < 0 lane while it heads -z. The ladder of 200 white
// stripes lies across that lane just before the turn (far apart first, closer and closer). The government's signs stand
// further back along the road. The road crew camps on the far shoulder; a wrecked semi lies in the salt past the turn.
// Everything that rolls (the semi, the crew trucks, the wreck) is modelled for real: painted body panels with clearcoat,
// chrome, glass, rubber, working head and tail lights. Off-map at FENCE: the picket fence for the explanation.
import * as THREE from 'three';
import { M, mesh, box, boxB, cyl, sph, plane } from '../lib/build.js';
import { canvasTex, rng, painted } from '../lib/paint.js';
import { uTime } from './nature.js';

export const LANE = 1.8, RW = 3.6, RT = 520, TURN = 38 * Math.PI / 180, ZSTART = 3000;
export const FENCE = new THREE.Vector3(2400, 0, 400);
// the ladder: 200 stripes, spacing shrinking geometrically from 2.6 m to 0.75 m toward the turn
export const STRIPES = (() => { const out = []; const r = Math.pow(0.75 / 2.6, 1 / 198); let z = 40; const gaps = []; for (let k = 0; k < 199; k++) gaps.push(2.6 * Math.pow(r, k)); gaps.reverse(); out.push(z); for (const g of gaps) { z += g; out.push(z); } return out.reverse(); })();   // [0] is the first stripe a driver meets (far end)
// road centreline as distance s from the start (z = ZSTART), heading -z, then the right-hand curve, then straight
const LS = ZSTART, LC = RT * TURN;
export function roadAt(s) { // centre point and heading (unit vector) at distance s
  if (s <= LS) return { p: new THREE.Vector3(0, 0, ZSTART - s), d: new THREE.Vector3(0, 0, -1) };
  if (s <= LS + LC) { const th = (s - LS) / RT; return { p: new THREE.Vector3(-RT * (1 - Math.cos(th)), 0, -RT * Math.sin(th)), d: new THREE.Vector3(-Math.sin(th), 0, -Math.cos(th)) }; }
  const e = roadAt(LS + LC); const u = s - LS - LC; return { p: e.p.clone().addScaledVector(e.d, u), d: e.d.clone() };
}
export const rightOf = d => new THREE.Vector3(d.z, 0, -d.x);
export function laneAt(s, off = -LANE) { const { p, d } = roadAt(s); return { p: p.clone().addScaledVector(rightOf(d), -off), d }; }   // off < 0: the right-hand lane (x < 0 on the straight)
export const sOfZ = z => ZSTART - z;
export function ground() { return 0; }
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

export function buildWorld() {
  const S = new THREE.Scene(); const r = rng(5151); const add = (...o) => { o.forEach(x => S.add(x)); return o[0]; };
  // ---------- skies: a low golden sun over the salt, dusk, a moonlit night, a cool dawn ----------
  function sky(name, stops, glow, glowCol, o = {}) { const t = canvasTex('skyR_' + name, 1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([of, col]) => g.addColorStop(of, col)); c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (o.stars) { const rr = rng(9); for (let i = 0; i < 1400; i++) { c.fillStyle = `rgba(255,255,255,${0.2 + rr() * 0.8})`; c.fillRect(rr() * w, rr() * h * 0.47, 1 + rr() * 1.2, 1 + rr() * 1.2); } const mw = c.createLinearGradient(0, 0, w, h * 0.5); mw.addColorStop(0.3, 'rgba(160,170,230,0)'); mw.addColorStop(0.5, 'rgba(170,180,240,0.12)'); mw.addColorStop(0.7, 'rgba(160,170,230,0)'); c.fillStyle = mw; c.fillRect(0, 0, w, h * 0.48); }
      if (glow) { const u = (0.5 + Math.atan2(glow.x, glow.z) / (2 * Math.PI)) % 1, sy = h * (0.5 - Math.asin(glow.y) / Math.PI);
        for (const dx of [-w, 0, w]) { const gl = c.createRadialGradient(u * w + dx, sy, 2, u * w + dx, sy, w * 0.22); gl.addColorStop(0, glowCol[0]); gl.addColorStop(0.1, glowCol[1]); gl.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gl; c.fillRect(0, 0, w, h); } } }, { repeat: [1, 1] });
    t.mapping = THREE.EquirectangularReflectionMapping; return t; }
  const TIMES = {
    day: { dir: new THREE.Vector3(0.62, 0.26, 0.74).normalize(), col: '#ffd49a', int: 4.8, hemi: ['#b8cdf0', '#c8b49a', 0.8], envI: 0.9, fog: '#f2dcc0', fogR: [300, 9000], stops: [[0, '#3f7fd4'], [0.34, '#94c2ee'], [0.45, '#f4e2c4'], [0.5, '#ffdcaa'], [0.53, '#f8e8d4'], [1, '#e8e0d4']], glow: ['rgba(255,246,220,1)', 'rgba(255,206,140,0.7)'], night: 0 },
    dusk: { dir: new THREE.Vector3(-0.8, 0.1, 0.58).normalize(), col: '#ff9e52', int: 2.8, hemi: ['#b89aa8', '#6a5048', 0.7], envI: 0.6, fog: '#c08a84', fogR: [300, 7000], stops: [[0, '#2a2c62'], [0.32, '#5e4482'], [0.44, '#e07a5e'], [0.5, '#ffaa58'], [0.53, '#f4c8a8'], [1, '#c8b0b0']], glow: ['rgba(255,226,170,1)', 'rgba(255,140,70,0.8)'], night: 0.4 },
    night: { dir: new THREE.Vector3(-0.35, 0.58, -0.73).normalize(), col: '#a8c0ff', int: 1.5, hemi: ['#3e5088', '#2a2a3a', 0.7], envI: 0.5, fog: '#101830', fogR: [200, 5000], stops: [[0, '#02051a'], [0.38, '#0c1a46'], [0.5, '#2c3c6e'], [0.55, '#1a2242'], [1, '#14141e']], glow: ['rgba(235,242,255,1)', 'rgba(150,175,255,0.35)'], stars: true, night: 1 },
    dawn: { dir: new THREE.Vector3(-0.55, 0.14, -0.82).normalize(), col: '#ffc2a0', int: 3.2, hemi: ['#a8b8e0', '#a89a9a', 0.85], envI: 0.75, fog: '#e0c8c8', fogR: [300, 8000], stops: [[0, '#4a6aaa'], [0.36, '#a8b8e0'], [0.46, '#f4c8b8'], [0.5, '#ffd0a8'], [0.53, '#f0e0dc'], [1, '#e8e0dc']], glow: ['rgba(255,240,226,1)', 'rgba(255,190,150,0.6)'], night: 0 },
  };
  for (const [k, T] of Object.entries(TIMES)) T.sky = sky(k, T.stops, T.dir, T.glow, { stars: T.stars });
  S.fog = new THREE.Fog('#f2dcc0', 300, 9000);
  const sun = new THREE.DirectionalLight('#ffd49a', 4.8); add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  const hemi = new THREE.HemisphereLight('#b8cdf0', '#c8b49a', 0.8); add(hemi);
  const disc = add(sph(60, new THREE.MeshBasicMaterial({ color: '#fff4d8', fog: false }), 0, 0, 0, { cast: false })); disc.userData.fx = true;
  const state = { sunDir: new THREE.Vector3(), time: 'day', night: 0 };
  function setTime(name) { const T = TIMES[name]; state.time = name; state.night = T.night; state.sunDir.copy(T.dir); sun.color.set(T.col); sun.intensity = T.int; hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity = T.hemi[2];
    S.background = T.sky; S.environment = T.sky; S.environmentIntensity = T.envI ?? 1; S.fog.color.set(T.fog); S.fog.near = T.fogR[0]; S.fog.far = T.fogR[1];
    disc.material.color.set(name === 'night' ? '#eef2ff' : '#fff2d0').multiplyScalar(name === 'night' ? 1.4 : 1.8); disc.scale.setScalar(name === 'night' ? 1.3 : 1); }

  // ---------- the salt flat: polygon crust ridges, world-space tone variation, a faint wet sheen far off ----------
  const saltT = canvasTex('saltcrust', 1024, 1024, (c, w, h) => { const rr = rng(21); c.fillStyle = '#ece8e0'; c.fillRect(0, 0, w, h);
    const pts = []; for (let i = 0; i < 90; i++) pts.push([rr() * w, rr() * h]);
    const img = c.getImageData(0, 0, w, h); const d = img.data;
    for (let y = 0; y < h; y += 1) for (let x = 0; x < w; x += 1) { let a = 1e9, b = 1e9; for (const [px, py] of pts) { for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const dd = (x - px - ox) ** 2 + (y - py - oy) ** 2; if (dd < a) { b = a; a = dd; } else if (dd < b) b = dd; } }
      const e = Math.sqrt(b) - Math.sqrt(a); const ridge = Math.max(0, 1 - e / 7); const i = (y * w + x) * 4; const v = 232 - 26 * Math.min(1, Math.sqrt(a) / 90) + 22 * ridge; d[i] = v; d[i + 1] = v - 4; d[i + 2] = v - 12; }
    c.putImageData(img, 0, 0); for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${rr() < 0.5 ? '255,255,255' : '150,140,130'},0.12)`; c.fillRect(rr() * w, rr() * h, 2, 2); } }, { repeat: [1, 1] });
  const saltM = new THREE.MeshStandardMaterial({ map: saltT, roughness: 0.75, metalness: 0, polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 8 });   // pushed back in depth so the road and shoulders always draw over it
  saltM.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\nfloat hh(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hh(i), hh(i+vec2(1,0)), f.x), mix(hh(i+vec2(0,1)), hh(i+vec2(1,1)), f.x), f.y); }')
      .replace('#include <map_fragment>', `vec4 sA = texture2D(map, vWP.xz / 7.0); vec4 sB = texture2D(map, vWP.xz / 23.0 + 0.37); vec4 sampledDiffuseColor = mix(sA, sB, 0.35);
        float big = vn(vWP.xz / 180.) * 0.6 + vn(vWP.xz / 40.) * 0.4; sampledDiffuseColor.rgb *= 0.9 + 0.14 * big; sampledDiffuseColor.rgb = mix(sampledDiffuseColor.rgb, sampledDiffuseColor.rgb * vec3(1.0, 0.97, 0.93), vn(vWP.xz / 600.));
        diffuseColor *= sampledDiffuseColor;`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(0.8, 0.28, smoothstep(0.62, 0.8, vn(vWP.xz / 900. + 3.)));'); };
  const salt = add(mesh(new THREE.PlaneGeometry(40000, 40000, 200, 200), saltM, 0, 0, 0, { rot: [-Math.PI / 2, 0, 0], cast: false })); salt.userData.ink = false;
  // distant mountains all round the basin
  { const N = 360, rings = 6; const pos = [], idx = []; for (let j = 0; j <= rings; j++) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, rr_ = 6000 + j * 1400; const n = Math.abs(Math.sin(a * 7 + 1.3) * 0.5 + Math.sin(a * 19 + 2) * 0.3 + Math.sin(a * 41) * 0.2);
      const hgt = j === 0 ? 0 : (j === rings ? 300 : (380 + 900 * n) * Math.sin(j / rings * Math.PI) * (0.6 + 0.4 * hash(i, j))); pos.push(Math.sin(a) * rr_, hgt, Math.cos(a) * rr_); }
    for (let j = 0; j < rings; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const mtn = add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#a08470', roughness: 0.95, side: THREE.DoubleSide }))); mtn.userData.ink = false; }

  // ---------- the road: a ribbon along the centreline (asphalt, painted lines), gravel shoulders, reflector studs ----------
  const asphaltT = canvasTex('asphalt2', 512, 2048, (c, w, h) => { const rr = rng(31); c.fillStyle = '#4a4a50'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 30000; i++) { const v = 50 + rr() * 50; c.fillStyle = `rgba(${v},${v},${v + 4},0.55)`; c.fillRect(rr() * w, rr() * h, 2, 2); }
    for (let i = 0; i < 60; i++) { c.strokeStyle = 'rgba(20,20,24,0.45)'; c.lineWidth = 1.5; c.beginPath(); let x = rr() * w, y = rr() * h; c.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (rr() - 0.5) * 50; y += (rr() - 0.5) * 50; c.lineTo(x, y); } c.stroke(); }
    const tw = (x0, x1) => { c.fillStyle = 'rgba(30,30,34,0.35)'; c.fillRect(x0 * w, 0, (x1 - x0) * w, h); }; tw(0.2, 0.34); tw(0.66, 0.8);                // darker tyre tracks
    c.fillStyle = '#f2efe6'; c.fillRect(0.015 * w, 0, 0.012 * w, h); c.fillRect(0.973 * w, 0, 0.012 * w, h);                                          // edge lines
    c.fillStyle = '#f0c030'; c.fillRect(0.485 * w, 0, 0.011 * w, h); c.fillRect(0.504 * w, 0, 0.011 * w, h); }, { repeat: [1, 1] });                  // double yellow centre
  const roadM = new THREE.MeshStandardMaterial({ map: asphaltT, roughness: 0.82, metalness: 0 });
  const gravelT = canvasTex('gravelS', 512, 512, (c, w, h) => { const rr = rng(41); c.fillStyle = '#b8aa96'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 130 + rr() * 100; c.fillStyle = `rgb(${v},${v - 8},${v - 20})`; c.beginPath(); c.arc(rr() * w, rr() * h, 1 + rr() * 2.5, 0, 7); c.fill(); } }, { repeat: [1, 1] });
  const shoulderM = new THREE.MeshStandardMaterial({ map: gravelT, roughness: 0.95 });
  function ribbon(off0, off1, y, mat, vScale, s0 = -2000, s1 = LS + LC + 3000, step = 4) { const pos = [], uv = [], idx = []; let n = 0;
    for (let s = s0; s <= s1; s += step) { const { p, d } = roadAt(s); const rt = rightOf(d); for (const [o, u] of [[off0, 0], [off1, 1]]) { const q = p.clone().addScaledVector(rt, o); pos.push(q.x, y, q.z); uv.push(u, s / vScale); } if (n) { const a = (n - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } n++; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.userData.ink = false; return add(m); }
  ribbon(-RW, RW, 0.03, roadM, 16); ribbon(RW, RW + 2.2, 0.015, shoulderM, 6); ribbon(-RW - 2.2, -RW, 0.015, shoulderM, 6);
  // reflector studs along the centre line (they shine back in headlights at night)
  const studM = new THREE.MeshStandardMaterial({ color: '#fff4d0', emissive: '#ffd070', emissiveIntensity: 0, roughness: 0.3 });
  { const list = []; for (let s = ZSTART - 1600; s < LS + LC + 400; s += 12) list.push(roadAt(s)); const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.03, 0.1), studM, list.length); const mm = new THREE.Matrix4(); list.forEach(({ p }, i) => { mm.makeTranslation(p.x, 0.045, p.z); im.setMatrixAt(i, mm); }); im.castShadow = false; add(im); }
  // guard rail along the outside of the turn, chevron boards on posts
  const railM = M('#c8ccd2', { metal: 0.7, rough: 0.35 });
  { for (let s = LS - 60; s < LS + LC + 60; s += 4) { const { p, d } = roadAt(s); const q = p.clone().addScaledVector(rightOf(d), RW + 2.6); add(boxB(0.12, 0.75, 0.12, M('#7a7e86', { metal: 0.6 }), q.x, 0, q.z)); const { p: p2 } = roadAt(s + 4); const q2 = p2.clone().addScaledVector(rightOf(roadAt(s + 4).d), RW + 2.6); const mid = q.clone().add(q2).multiplyScalar(0.5); const seg = box(0.08, 0.32, q.distanceTo(q2) + 0.05, railM, mid.x, 0.62, mid.z); seg.rotation.y = Math.atan2(q2.x - q.x, q2.z - q.z); add(seg); }
    const chevT = canvasTex('chevron', 256, 256, (c, w) => { c.fillStyle = '#f4c81e'; c.fillRect(0, 0, w, w); c.fillStyle = '#141414'; c.beginPath(); c.moveTo(w * 0.62, w * 0.12); c.lineTo(w * 0.86, w * 0.5); c.lineTo(w * 0.62, w * 0.88); c.lineTo(w * 0.4, w * 0.88); c.lineTo(w * 0.64, w * 0.5); c.lineTo(w * 0.4, w * 0.12); c.fill(); c.strokeStyle = '#141414'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, w - 10); }, { repeat: [1, 1] });
    const chevM = new THREE.MeshStandardMaterial({ map: chevT, roughness: 0.4, emissiveMap: chevT, emissive: '#ffffff', emissiveIntensity: 0 });
    for (let s = LS + 10; s < LS + LC; s += 24) { const { p, d } = roadAt(s); const q = p.clone().addScaledVector(rightOf(d), RW + 3.2); add(boxB(0.08, 1.4, 0.08, M('#6a6a70', { metal: 0.6 }), q.x, 0, q.z)); const b = add(box(0.75, 0.75, 0.03, chevM, q.x, 1.55, q.z)); b.rotation.y = Math.atan2(d.x, d.z) + Math.PI; }
    S.userData.chevM = chevM; }

  // ---------- the ladder of stripes (state ladder: how many are painted, counted from the far end) ----------
  const stripeM = new THREE.MeshStandardMaterial({ color: '#fbfaf4', roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0 });
  const ladder = new THREE.InstancedMesh(new THREE.BoxGeometry(RW - 0.35, 0.012, 0.42), stripeM, STRIPES.length); { const mm = new THREE.Matrix4(); STRIPES.forEach((z, i) => { mm.makeTranslation(-RW / 2 - 0.02, 0.04, z); ladder.setMatrixAt(i, mm); }); }
  ladder.receiveShadow = true; ladder.castShadow = false; ladder.frustumCulled = false; ladder.userData.ink = false; add(ladder);
  const wet = add(box(RW - 0.35, 0.004, 0.42, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.05, metalness: 0 }), -RW / 2 - 0.02, 0.047, 0, { cast: false })); wet.visible = false;   // the stripe being painted, still wet

  // ---------- the government's signs along the road (state signs: how many stand; old: a year of sand and sun) ----------
  const signTex = (k, draw) => canvasTex('gsign' + k, 512, 512, draw, { repeat: [1, 1] });
  const T1 = signTex(1, (c, w) => { c.fillStyle = '#f4c81e'; c.save(); c.translate(w / 2, w / 2); c.rotate(Math.PI / 4); c.fillRect(-w * 0.34, -w * 0.34, w * 0.68, w * 0.68); c.lineWidth = 14; c.strokeStyle = '#141414'; c.strokeRect(-w * 0.3, -w * 0.3, w * 0.6, w * 0.6); c.restore(); c.fillStyle = '#141414'; c.font = 'bold 84px DejaVu Sans'; c.textAlign = 'center'; c.fillText('SLOW', w / 2, w * 0.47); c.fillText('DOWN', w / 2, w * 0.64); });
  const T2 = signTex(2, (c, w) => { c.fillStyle = '#ffffff'; c.fillRect(0, w * 0.15, w, w * 0.7); c.fillStyle = '#d8202a'; c.fillRect(0, w * 0.15, w, w * 0.22); c.fillStyle = '#ffffff'; c.font = 'bold 86px DejaVu Sans'; c.textAlign = 'center'; c.fillText('DANGER', w / 2, w * 0.33); c.fillStyle = '#141414'; c.font = 'bold 92px DejaVu Sans'; c.fillText('AHEAD', w / 2, w * 0.62); c.lineWidth = 12; c.strokeStyle = '#141414'; c.strokeRect(6, w * 0.15 + 6, w - 12, w * 0.7 - 12); });
  const T3 = signTex(3, (c, w) => { c.fillStyle = '#1e4ab0'; c.fillRect(0, w * 0.22, w, w * 0.56); c.lineWidth = 12; c.strokeStyle = '#ffffff'; c.strokeRect(14, w * 0.22 + 14, w - 28, w * 0.56 - 28); c.fillStyle = '#ffffff'; c.font = 'bold 120px DejaVu Sans'; c.textAlign = 'center'; c.fillText('PLEASE', w / 2, w * 0.56); });
  const T4 = signTex(4, (c, w) => { c.fillStyle = '#f4c81e'; c.fillRect(0, w * 0.1, w, w * 0.8); c.fillStyle = '#141414'; c.font = 'bold 70px DejaVu Sans'; c.textAlign = 'center'; c.fillText('SHARP TURN', w / 2, w * 0.36); c.fillText('IN 2 KM', w / 2, w * 0.54); c.beginPath(); c.moveTo(w * 0.3, w * 0.82); c.lineTo(w * 0.3, w * 0.66); c.quadraticCurveTo(w * 0.3, w * 0.6, w * 0.6, w * 0.6); c.lineWidth = 16; c.stroke(); c.beginPath(); c.moveTo(w * 0.72, w * 0.6); c.lineTo(w * 0.58, w * 0.52); c.lineTo(w * 0.58, w * 0.68); c.fill(); });
  const fadeM = (t) => { const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.45, metalness: 0.1, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0 }); return m; };
  const signMs = [T1, T2, T3, T4].map(fadeM);
  const signs = [];   // in order of appearance: [side, z, kind, size]
  const SIGNLIST = [[-1, 1500, 0, 2.2], [1, 1400, 1, 2.6], [-1, 1300, 2, 2.4], [-1, 1200, 0, 3.6], [1, 1100, 3, 3.4], [-1, 1000, 1, 4.2], [1, 900, 2, 4.2], [-1, 820, 0, 5.2], [1, 760, 1, 5.0], [-1, 700, 3, 5.4], [1, 640, 0, 6.0]];
  for (const [side, z, k, sz] of SIGNLIST) { const g = new THREE.Group(); g.position.set(side * (RW + 4.0 + sz * 0.3), 0, z); g.rotation.y = 0; add(g);
    const postM = M('#9aa0a8', { metal: 0.7, rough: 0.35 }); for (const dx of (sz > 3 ? [-sz * 0.3, sz * 0.3] : [0])) g.add(boxB(0.12, sz * 0.75 + 1.2, 0.12, postM, dx, 0, -0.06));
    const face = box(sz, sz, 0.06, signMs[k], 0, sz * 0.75 + 1.2 + sz * 0.15, 0); g.add(face); const back = box(sz * 1.01, sz * 1.01, 0.04, M('#8a9098', { metal: 0.6, rough: 0.4 }), 0, sz * 0.75 + 1.2 + sz * 0.15, -0.05); g.add(back);
    if (k === 0) { face.rotation.z = 0; } const dune = mesh(new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), M('#e2d6c0', { rough: 0.95 }), 0, 0, 0, { cast: false }); dune.scale.set(sz * 0.5, 0.35, sz * 0.25); dune.visible = false; g.add(dune); g.userData = { dune, face, sz };
    signs.push(g); }
  // the bright one: an LED message board on a trailer, flashing SLOW DOWN in amber
  const led = new THREE.Group(); led.position.set(-(RW + 5.5), 0, 580); add(led);
  const ledC = document.createElement('canvas'); ledC.width = 512; ledC.height = 256; const ledT = new THREE.CanvasTexture(ledC); ledT.colorSpace = THREE.SRGBColorSpace; let ledLast = null;
  function drawLed(msg) { if (msg === ledLast) return; ledLast = msg; const c = ledC.getContext('2d'); c.fillStyle = '#08080a'; c.fillRect(0, 0, 512, 256); const tmp = document.createElement('canvas'); tmp.width = 64; tmp.height = 32; const t = tmp.getContext('2d'); t.fillStyle = '#000'; t.fillRect(0, 0, 64, 32); t.fillStyle = '#fff'; t.font = 'bold 13px DejaVu Sans'; t.textAlign = 'center'; t.fillText(msg[0] || '', 32, 14); t.fillText(msg[1] || '', 32, 29);
    const d = t.getImageData(0, 0, 64, 32).data; for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) { const on = d[(y * 64 + x) * 4] > 100; c.fillStyle = on ? '#ffb020' : '#241a0a'; c.beginPath(); c.arc(x * 8 + 4, y * 8 + 4, 3.2, 0, 7); c.fill(); } ledT.needsUpdate = true; }
  drawLed(['SLOW', 'DOWN']);
  { led.add(boxB(2.4, 0.5, 1.6, M('#e8e4dc', { rough: 0.5 }), 0, 0.5, 0)); for (const s of [-1, 1]) led.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 18), M('#1a1a1e', { rough: 0.8 }), s * 0.95, 0.34, 0, { rot: [0, 0, Math.PI / 2] }));
    led.add(boxB(0.14, 3.2, 0.14, M('#8a8e96', { metal: 0.6 }), 0, 1.0, 0)); led.add(boxB(3.4, 1.8, 0.24, M('#1a1a1e', { rough: 0.5 }), 0, 3.6, 0)); const s = plane(3.2, 1.6, new THREE.MeshBasicMaterial({ map: ledT, color: new THREE.Color(2.2, 2.2, 2.2) }), 0, 4.5, 0.13); s.castShadow = false; led.add(s); led.userData.screen = s;
    led.add(boxB(1.6, 0.06, 1.0, M('#1a2a4a', { metal: 0.3, rough: 0.2 }), 0, 5.4, -0.2)); led.add(boxB(2.6, 0.08, 0.08, M('#d8202a'), 0, 1.0, 0.82)); }
  // a crate of money for "More money."
  const cash = new THREE.Group(); cash.position.set(RW + 4.0, 0, 573); cash.visible = false; add(cash);
  { cash.add(boxB(1.4, 0.7, 1.0, M('#8a6a40', { rough: 0.8 }), 0, 0, 0)); const bandT = canvasTex('bills', 256, 128, (c, w, h) => { c.fillStyle = '#7aa874'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3a6a3a'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#e8e0c0'; c.fillRect(w * 0.42, 0, w * 0.16, h); c.fillStyle = '#3a6a3a'; c.beginPath(); c.arc(w * 0.22, h / 2, 26, 0, 7); c.fill(); }, { repeat: [1, 1] });
    const bm = M(bandT, { rough: 0.7 }); const bills = []; for (let i = 0; i < 48; i++) { const b = box(0.32, 0.07, 0.15, bm, -0.5 + (i % 4) * 0.33, 0.74 + Math.floor(i / 16) * 0.075, -0.32 + (Math.floor(i / 4) % 4) * 0.21, { rot: [0, (hash(i) - 0.5) * 0.2, 0] }); cash.add(b); bills.push(b); } cash.userData.bills = bills; }

  // ---------- vehicles, modelled for real ----------
  const paint = (c, cc = 1) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, metalness: 0.35, clearcoat: cc, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
  const chrome = new THREE.MeshStandardMaterial({ color: '#e6e9ee', metalness: 1, roughness: 0.08, envMapIntensity: 1.5 });
  const alu = new THREE.MeshStandardMaterial({ color: '#c8ccd2', metalness: 0.9, roughness: 0.3 });
  const rubber = new THREE.MeshStandardMaterial({ color: '#1a1a1c', roughness: 0.92 });
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#2a3442', metalness: 0.2, roughness: 0.04, transparent: true, opacity: 0.55, envMapIntensity: 1.6, depthWrite: false });
  const blackT = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.6 });
  const treadT = canvasTex('tread', 512, 64, (c, w, h) => { c.fillStyle = '#1c1c1e'; c.fillRect(0, 0, w, h); c.fillStyle = '#0c0c0e'; for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 8, h / 2); c.lineTo(x, h); c.lineTo(x + 6, h); c.lineTo(x + 14, h / 2); c.lineTo(x + 6, 0); c.fill(); } c.fillRect(0, h * 0.48, w, h * 0.04); }, { repeat: [3, 1] });
  const tyreM = new THREE.MeshStandardMaterial({ map: treadT, roughness: 0.9 });
  function wheel(rad, width, rimM, dual = false) { const g = new THREE.Group(); const t = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, width, 28, 1, true), tyreM); t.rotation.z = Math.PI / 2; t.castShadow = true; g.add(t);
    for (const s of [-1, 1]) { const side = new THREE.Mesh(new THREE.RingGeometry(rad * 0.62, rad, 28), rubber); side.position.x = s * width / 2; side.rotation.y = s * Math.PI / 2; g.add(side); const rim = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.62, rad * 0.62, 0.02, 24), rimM); rim.rotation.z = Math.PI / 2; rim.position.x = s * (width / 2 - 0.03); g.add(rim);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.22, rad * 0.26, 0.08, 16), rimM); hub.rotation.z = Math.PI / 2; hub.position.x = s * (width / 2 + 0.01); g.add(hub); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; const n = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.05, 6), chrome); n.rotation.z = Math.PI / 2; n.position.set(s * (width / 2 + 0.03), Math.cos(a) * rad * 0.36, Math.sin(a) * rad * 0.36); g.add(n); } }
    return g; }
  function lamp(w, h, col, k = 0) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: k, roughness: 0.2 })); }
  // the semi: a long-nose tractor with a sleeper and a 16 m box trailer. Local frame: +z is forward, the tractor's front axle at z = 0
  function semi(bodyCol, trailerCol = '#eeeeea', opts = {}) {
    const root = new THREE.Group(); const tr = new THREE.Group(); root.add(tr); const tl = new THREE.Group(); root.add(tl); const body = paint(bodyCol);
    // chassis rails, bumper, grille, hood, fenders
    tr.add(box(0.9, 0.28, 7.2, blackT, 0, 0.85, -2.6)); tr.add(box(2.5, 0.38, 0.32, chrome, 0, 0.62, 1.55));
    const hood = new THREE.Shape(); hood.moveTo(-0.15, 0); hood.lineTo(2.1, 0); hood.lineTo(2.1, 0.55); hood.quadraticCurveTo(2.05, 1.12, 1.4, 1.2); hood.lineTo(-0.15, 1.3); hood.lineTo(-0.15, 0);
    const hg = new THREE.ExtrudeGeometry(hood, { depth: 1.7, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }); hg.translate(0, 0, -0.85); hg.rotateY(-Math.PI / 2); const hm = new THREE.Mesh(hg, body); hm.position.set(0, 1.0, -0.6); hm.castShadow = true; tr.add(hm);
    const grT = canvasTex('grille', 256, 256, (c, w) => { c.fillStyle = '#d8dce2'; c.fillRect(0, 0, w, w); c.fillStyle = '#26282c'; for (let x = 10; x < w - 10; x += 14) c.fillRect(x, 12, 8, w - 24); }, { repeat: [1, 1] });
    tr.add(box(1.3, 1.2, 0.08, new THREE.MeshStandardMaterial({ map: grT, metalness: 0.9, roughness: 0.2 }), 0, 1.6, 1.52)); tr.add(box(1.4, 0.1, 0.1, chrome, 0, 2.25, 1.5));
    for (const s of [-1, 1]) { const fm = body.clone(); fm.side = THREE.DoubleSide; const f = mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.5, 20, 1, true, -Math.PI / 2, Math.PI), fm, s * 1.05, 0.58, 0.2, { rot: [0, 0, Math.PI / 2] }); tr.add(f);
      const hl = lamp(0.36, 0.2, '#fff8e8'); hl.position.set(s * 0.95, 1.18, 1.56); tr.add(hl); tr.userData['hl' + s] = hl; const ind = lamp(0.14, 0.1, '#ffa020', 0.2); ind.position.set(s * 1.18, 1.18, 1.5); tr.add(ind);
      tr.add(cyl(0.11, 0.11, 2.6, chrome, s * 1.0, 1.6, -4.0)); tr.add(cyl(0.2, 0.2, 0.6, chrome, s * 1.0, 1.9, -4.0)); const tank = mesh(new THREE.CylinderGeometry(0.33, 0.33, 1.5, 22), alu, s * 1.15, 0.85, -2.6, { rot: [Math.PI / 2, 0, 0] }); tr.add(tank);
      tr.add(box(0.5, 0.06, 0.4, alu, s * 1.15, 0.45, -1.3)); tr.add(box(0.5, 0.06, 0.4, alu, s * 1.15, 0.85, -1.3)); }
    // cab and sleeper, windscreen, side windows, mirrors, roof lights, visor
    tr.add(boxB(2.45, 0.78, 1.6, body, 0, 1.55, -1.3)); tr.add(box(2.45, 0.1, 1.6, body, 0, 3.27, -1.3)); tr.add(boxB(2.45, 1.0, 0.08, body, 0, 2.3, -2.06)); tr.add(boxB(0.06, 1.0, 1.6, body, 1.195, 2.3, -1.3));   // the cab: lower body, roof, back wall, passenger wall; the driver's window is a real opening
    for (const z of [-0.55, -2.0]) tr.add(boxB(0.1, 1.0, 0.12, body, -1.17, 2.3, z)); tr.add(boxB(2.45, 0.12, 0.1, body, 0, 3.15, -0.52)); tr.add(boxB(2.45, 2.25, 1.8, body, 0, 1.25, -3.0)); tr.add(box(2.4, 0.26, 1.6, body, 0, 3.4, -3.0)); tr.add(boxB(2.2, 0.5, 0.06, M('#2a2a2e'), 0, 1.5, -3.92));
    const ws = mesh(new THREE.PlaneGeometry(2.2, 1.0), glassM, 0, 2.75, -0.48, { rot: [-0.22, 0, 0], cast: false }); ws.userData.ink = false; tr.add(ws); tr.add(box(2.3, 0.08, 0.12, chrome, 0, 3.25, -0.55));
    for (const s of [-1, 1]) { const sw = mesh(new THREE.PlaneGeometry(1.1, 0.8), glassM, s * 1.231, 2.75, -1.25, { rot: [0, s * Math.PI / 2, 0], cast: false }); sw.userData.ink = false; if (s > 0) tr.add(sw);
      tr.add(box(0.05, 0.9, 0.04, chrome, s * 1.55, 2.6, -0.4)); tr.add(box(0.1, 0.42, 0.2, M('#1a1a1e', { metal: 0.5, rough: 0.2 }), s * 1.58, 2.75, -0.42)); tr.add(box(0.36, 0.04, 0.04, chrome, s * 1.4, 3.05, -0.42)); tr.add(box(0.36, 0.04, 0.04, chrome, s * 1.4, 2.4, -0.42)); }
    for (let k = 0; k < 5; k++) { const ml = lamp(0.1, 0.06, '#ffa020', 0.3); ml.position.set(-0.5 + k * 0.25, 3.3, -0.48); tr.add(ml); }
    tr.add(box(1.0, 0.18, 0.12, body, 0, 3.15, -0.42)); tr.add(box(0.18, 0.18, 0.18, chrome, 0, 3.35, -2.2));
    // wheels: steer axle and tandem drive axles; fifth wheel
    const wR = 0.52; const tw = []; for (const s of [-1, 1]) { const w0 = wheel(wR, 0.32, chrome); w0.position.set(s * 1.05, wR, 0); tr.add(w0); tw.push(w0);
      for (const z of [-4.2, -5.55]) for (const d of [0.92, 0.6]) { const w1 = wheel(wR, 0.28, alu); w1.position.set(s * d, wR, z); tr.add(w1); tw.push(w1); }
      tr.add(box(0.06, 0.6, 0.02, rubber, s * 0.85, 0.42, -6.2)); }
    tr.add(boxB(1.2, 0.08, 1.2, M('#2a2a2e', { metal: 0.6 }), 0, 1.18, -4.85));
    // tail and night lights on the tractor
    // trailer: 16 m box, corrugated sides, reflective tape, doors, under-ride bar, landing gear, tandem axles, tail lights
    const trM = new THREE.MeshPhysicalMaterial({ color: trailerCol, roughness: 0.4, metalness: 0.4, clearcoat: 0.4 });
    const corrT = canvasTex('corr', 64, 512, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { c.fillStyle = 'rgba(0,0,0,0.1)'; c.fillRect(0, y, w, 3); c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(0, y + 3, w, 2); } }, { repeat: [40, 1] });
    const trSide = new THREE.MeshPhysicalMaterial({ color: trailerCol, map: corrT, roughness: 0.4, metalness: 0.4, clearcoat: 0.4 });
    tl.add(boxB(2.6, 2.9, 16, [trSide, trSide, trM, trM, trM, trM].map(m => m), 0, 1.25, -12.2));
    if (opts.logo) { for (const s of [-1, 1]) { const lg = plane(9, 1.4, new THREE.MeshStandardMaterial({ map: opts.logo, roughness: 0.4, transparent: true }), s * 1.305, 2.7, -12.2, { rot: [0, s * Math.PI / 2, 0], cast: false }); lg.userData.ink = false; tl.add(lg); } }
    const tapeT = canvasTex('tape', 256, 16, (c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = '#d8202a'; c.fillRect(x, 0, 16, h); c.fillStyle = '#f4f4f4'; c.fillRect(x + 16, 0, 16, h); } }, { repeat: [16, 1] });
    const tapeM = new THREE.MeshStandardMaterial({ map: tapeT, roughness: 0.3, emissiveMap: tapeT, emissive: '#ffffff', emissiveIntensity: 0 });
    for (const s of [-1, 1]) { const tp = plane(15.6, 0.08, tapeM, s * 1.306, 1.38, -12.2, { rot: [0, s * Math.PI / 2, 0], cast: false }); tp.userData.ink = false; tl.add(tp); }
    const tp2 = plane(2.5, 0.08, tapeM, 0, 1.38, -20.21, { rot: [0, Math.PI, 0], cast: false }); tl.add(tp2);
    tl.add(box(2.4, 0.12, 0.12, M('#2a2a2e', { metal: 0.5 }), 0, 0.6, -20.1)); for (const s of [-1, 1]) { tl.add(box(0.1, 0.5, 0.1, M('#2a2a2e'), s * 0.9, 0.85, -20.1)); const tlm = lamp(0.24, 0.24, '#ff2010', 0.4); tlm.position.set(s * 1.0, 1.55, -20.23); tlm.rotation.y = Math.PI; tl.add(tlm); tl.userData['tl' + s] = tlm; tl.add(boxB(0.1, 1.0, 0.1, M('#3a3a3e', { metal: 0.5 }), s * 0.8, 0.25, -7.2)); }
    for (const z of [-17.4, -18.7]) for (const s of [-1, 1]) for (const d of [0.92, 0.6]) { const w1 = wheel(wR, 0.28, alu); w1.position.set(s * d, wR, z); tl.add(w1); tw.push(w1); }
    for (const s of [-1, 1]) tl.add(box(0.06, 0.6, 0.02, rubber, s * 0.85, 0.42, -19.3));
    // real lights: two headlight spots and a dash glow in the cab
    const spots = [-1, 1].map(s => { const L_ = new THREE.SpotLight('#fff2d8', 0, 160, 0.32, 0.55, 1.4); L_.position.set(s * 0.95, 1.2, 1.7); L_.target.position.set(s * 0.6, 0, 40); tr.add(L_, L_.target); return L_; });
    const dash = new THREE.PointLight('#6ad8ff', 0, 1.6, 1.5); dash.position.set(-0.55, 2.3, -0.7); tr.add(dash); const foot = new THREE.PointLight('#ffd8a0', 0, 1.4, 1.5); foot.position.set(-0.6, 1.75, -1.1); tr.add(foot);
    root.userData = { tr, tl, wheels: tw, spots, dash, foot, body, tapeM };
    root.traverse(o => { if (o.isMesh) { o.castShadow = o.castShadow ?? true; o.receiveShadow = true; } });
    return root; }
  const truck = semi('#1e4a8a', '#f2f0ea', { logo: canvasTex('logo', 1024, 160, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#1e4a8a'; c.font = 'bold 110px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RENNICK FREIGHT', w / 2, h / 2 + 4); }, { repeat: [1, 1] }) });
  add(truck); truck.visible = false;
  // the cab interior (seen from inside): dashboard with a live speedometer, steering wheel, seat, pedals, a dark lining
  const cab = new THREE.Group(); truck.userData.tr.add(cab);
  const spC = document.createElement('canvas'); spC.width = 512; spC.height = 512; const spT = new THREE.CanvasTexture(spC); spT.colorSpace = THREE.SRGBColorSpace; let spLast = null;
  function drawSpeedo(v, ghost) { const key = Math.round(v * 2) + ':' + (ghost ? Math.round(ghost) : 0); if (key === spLast) return; spLast = key; const c = spC.getContext('2d'), w = 512;
    c.fillStyle = '#0a0c10'; c.fillRect(0, 0, w, w); c.strokeStyle = '#3a4048'; c.lineWidth = 14; c.beginPath(); c.arc(w / 2, w / 2, 236, 0, 7); c.stroke();
    const ang = k => Math.PI * 0.75 + (k / 160) * Math.PI * 1.5; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let k = 0; k <= 160; k += 10) { const a = ang(k); const big = k % 20 === 0; c.strokeStyle = k >= 100 ? '#ff5a4a' : '#e8f2ff'; c.lineWidth = big ? 6 : 3; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * (big ? 190 : 205), w / 2 + Math.sin(a) * (big ? 190 : 205)); c.lineTo(w / 2 + Math.cos(a) * 222, w / 2 + Math.sin(a) * 222); c.stroke();
      if (big) { c.fillStyle = '#e8f2ff'; c.font = 'bold 34px DejaVu Sans'; c.fillText(String(k), w / 2 + Math.cos(a) * 155, w / 2 + Math.sin(a) * 155); } }
    c.fillStyle = '#6ad8ff'; c.font = '26px DejaVu Sans'; c.fillText('km/h', w / 2, w / 2 + 110); c.font = 'bold 52px DejaVu Sans Mono'; c.fillText(String(Math.round(v)), w / 2, w / 2 + 64);
    const needle = (vv, colr, a_) => { const a = ang(vv); c.globalAlpha = a_; c.strokeStyle = colr; c.lineWidth = 10; c.lineCap = 'round'; c.shadowColor = colr; c.shadowBlur = 16; c.beginPath(); c.moveTo(w / 2 - Math.cos(a) * 30, w / 2 - Math.sin(a) * 30); c.lineTo(w / 2 + Math.cos(a) * 200, w / 2 + Math.sin(a) * 200); c.stroke(); c.shadowBlur = 0; c.globalAlpha = 1; };
    if (ghost) needle(ghost, '#7affb0', 0.55); needle(v, '#ff5a2a', 1); c.fillStyle = '#2a2e34'; c.beginPath(); c.arc(w / 2, w / 2, 26, 0, 7); c.fill(); spT.needsUpdate = true; }
  drawSpeedo(120, 0);
  { const lin = new THREE.MeshStandardMaterial({ color: '#3a3a42', roughness: 0.8, side: THREE.DoubleSide }); const P_ = (w, h, x, y, z, rx, ry) => { const m = plane(w, h, lin, x, y, z, { rot: [rx, ry, 0] }); m.castShadow = false; m.userData.ink = false; cab.add(m); };
    P_(2.3, 3.2, 0, 3.32, -2.0, Math.PI / 2, 0); P_(2.3, 1.7, 0, 2.5, -3.55, 0, 0); for (const s of [-1, 1]) { P_(3.2, 0.62, s * 1.15, 1.95, -2.0, 0, Math.PI / 2); P_(1.6, 1.0, s * 1.15, 2.8, -2.8, 0, Math.PI / 2); P_(3.2, 0.12, s * 1.15, 3.28, -2.0, 0, Math.PI / 2); }
    const dashM = new THREE.MeshStandardMaterial({ color: '#1c1c20', roughness: 0.6 }); cab.add(box(2.2, 0.45, 0.55, dashM, 0, 2.05, -0.75)); cab.add(box(2.2, 0.1, 0.5, dashM, 0, 2.3, -0.8, { rot: [0.25, 0, 0] }));
    const sp = mesh(new THREE.CircleGeometry(0.13, 40), new THREE.MeshBasicMaterial({ map: spT, color: new THREE.Color(1.6, 1.6, 1.6) }), -0.55, 2.2, -1.03, { rot: [Math.PI, 0, 0], cast: false }); sp.rotation.set(-0.2, Math.PI, 0); cab.add(sp); cab.userData.speedo = sp;
    cab.add(mesh(new THREE.TorusGeometry(0.15, 0.02, 10, 40), new THREE.MeshStandardMaterial({ color: '#3a3a40', roughness: 0.5, metalness: 0.4 }), -0.55, 2.2, -1.05, { rot: [-0.2, 0, 0] }));
    const steer = new THREE.Group(); steer.position.set(-0.55, 2.1, -0.98); steer.rotation.x = -0.9; cab.add(steer); steer.add(mesh(new THREE.TorusGeometry(0.24, 0.028, 12, 40), new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.5 }), 0, 0, 0)); steer.add(box(0.46, 0.04, 0.04, M('#2a2a2e'), 0, 0, 0)); steer.add(cyl(0.04, 0.04, 0.5, M('#2a2a2e'), 0, -0.5, 0, { rot: [0, 0, 0] }));
    cab.add(boxB(0.7, 0.14, 0.6, M('#5a3a2a', { rough: 0.7 }), -0.55, 1.6, -1.5)); cab.add(boxB(0.7, 0.9, 0.14, M('#5a3a2a', { rough: 0.7 }), -0.55, 1.6, -1.85));
    cab.add(box(0.9, 0.4, 0.04, new THREE.MeshBasicMaterial({ color: '#0a0a0c' }), 0.3, 2.62, -0.66, { rot: [-0.2, 0, 0] }));
    const pedals = new THREE.Group(); pedals.position.set(-0.55, 1.35, -1.25); cab.add(pedals); const gas = new THREE.Group(); gas.position.set(0.14, 0, 0); pedals.add(gas); gas.add(box(0.09, 0.26, 0.03, alu, 0, 0.11, 0, { rot: [-0.5, 0, 0] })); const brake = box(0.14, 0.12, 0.03, alu, -0.12, 0.12, 0.03, { rot: [-0.3, 0, 0] }); pedals.add(brake);
    cab.add(box(1.0, 0.05, 1.2, M('#1a1a1e', { rough: 0.9 }), -0.4, 1.3, -1.6));
    // the driver's boot (a cartoon foot, the same ink style as the characters) for the pedal close-up
    const leg = new THREE.Group(); leg.position.set(-0.41, 1.62, -1.55); cab.add(leg); leg.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 8), new THREE.MeshBasicMaterial({ color: '#2a1c14' }), 0, -0.15, 0.12, { rot: [0.9, 0, 0] }));
    const boot = mesh(new THREE.CapsuleGeometry(0.045, 0.08, 6, 12), M('#4a3a2a', { rough: 0.6 }), 0, -0.28, 0.3, { rot: [Math.PI / 2 - 0.4, 0, 0] }); leg.add(boot); leg.visible = false;
    cab.userData = { ...cab.userData, gas, brake, leg, steer }; cab.visible = false; }
  // the wreck past the turn: another semi on its side in the salt, trailer jackknifed, skid marks off the road
  const wreck = semi('#b8402a', '#d8d4cc'); add(wreck); { const p = roadAt(LS + 140); const rt = rightOf(p.d); const q = p.p.clone().addScaledVector(rt, -26); wreck.position.set(q.x, 1.3, q.z); wreck.rotation.set(0, Math.atan2(p.d.x, p.d.z) + 0.7, Math.PI / 2);
    wreck.userData.tl.rotation.y = 0.5; wreck.userData.tl.position.x = -1.5; wreck.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.metalness < 0.95) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.85); } }); }
  const skidM = new THREE.MeshBasicMaterial({ color: '#1a1614', transparent: true, opacity: 0.6, depthWrite: false });
  const skids = new THREE.Group(); add(skids);
  for (const off of [-0.9, 0.9]) { const pts = []; for (let k = 0; k <= 30; k++) { const t = k / 30; const s = LS - 60 + t * 200; const { p, d } = roadAt(s); const q = p.clone().addScaledVector(rightOf(d), -LANE + off - t * t * 26); pts.push(new THREE.Vector3(q.x, 0.05, q.z)); }
    const curve = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(curve, 80, 0.14, 4, false); g.scale(1, 0.05, 1); const m = new THREE.Mesh(g, skidM); m.userData.ink = false; m.renderOrder = 2; skids.add(m); }
  // the crew camp on the far shoulder: line-striping truck with a paint tank and beacons, a crew pickup, cones, a survey tripod
  const camp = new THREE.Group(); camp.position.set(RW + 4.2, 0, 175); add(camp); const beacons = [];
  function pickup(col) { const g = new THREE.Group(); const b = paint(col); g.add(boxB(2.0, 0.75, 5.4, b, 0, 0.45, 0)); g.add(boxB(1.9, 0.75, 2.2, b, 0, 1.2, 0.6)); const ws = mesh(new THREE.PlaneGeometry(1.8, 0.62), glassM, 0, 1.6, 1.72, { rot: [-0.4, 0, 0], cast: false }); ws.userData.ink = false; g.add(ws);
    for (const s of [-1, 1]) { const sw = mesh(new THREE.PlaneGeometry(1.8, 0.55), glassM, s * 0.96, 1.62, 0.55, { rot: [0, s * Math.PI / 2, 0], cast: false }); sw.userData.ink = false; g.add(sw); g.add(box(0.06, 0.18, 0.12, chrome, s * 1.05, 1.5, 1.6)); }
    g.add(box(2.06, 0.3, 0.2, chrome, 0, 0.55, 2.72)); g.add(box(1.4, 0.36, 0.06, new THREE.MeshStandardMaterial({ map: canvasTex('grille2', 128, 64, (c, w, h) => { c.fillStyle = '#1a1a1e'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a5e66'; for (let y = 6; y < h; y += 10) c.fillRect(6, y, w - 12, 4); }), metalness: 0.6, roughness: 0.3 }), 0, 0.92, 2.71));
    for (const s of [-1, 1]) { const hl = lamp(0.28, 0.16, '#fff8e8'); hl.position.set(s * 0.72, 0.95, 2.71); g.add(hl); for (const z of [1.7, -1.7]) { const w0 = wheel(0.4, 0.28, alu); w0.position.set(s * 0.92, 0.4, z); g.add(w0); } }
    const bar = new THREE.Group(); bar.position.set(0, 1.62, 0.6); g.add(bar); bar.add(box(1.3, 0.08, 0.25, blackT, 0, 0, 0)); for (const s of [-1, 1]) { const bc = lamp(0.32, 0.14, '#ffa010', 0.3); bc.position.set(s * 0.4, 0.1, 0); bar.add(bc); beacons.push(bc); }
    return g; }
  { const pk = pickup('#f2f0ea'); pk.position.set(1.2, 0, 22); pk.rotation.y = Math.PI; camp.add(pk);
    const st = new THREE.Group(); st.position.set(0.4, 0, -6); st.rotation.y = Math.PI; camp.add(st); const b = paint('#f2a020');
    st.add(boxB(2.2, 0.4, 7.4, blackT, 0, 0.55, -1.0)); st.add(boxB(2.3, 1.85, 2.1, b, 0, 0.75, 1.6)); const ws = mesh(new THREE.PlaneGeometry(2.1, 0.8), glassM, 0, 2.1, 2.66, { rot: [-0.15, 0, 0], cast: false }); ws.userData.ink = false; st.add(ws);
    st.add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.0, 24), alu, 0, 1.75, -1.4, { rot: [Math.PI / 2, 0, 0] })); st.add(boxB(1.2, 1.1, 1.0, M('#e8e4dc'), 0, 0.95, -3.9)); st.add(box(1.8, 0.1, 0.4, M('#2a2a2e'), -1.6, 0.4, -3.4)); st.add(box(0.18, 0.18, 0.18, M('#2a2a2e'), -2.4, 0.25, -3.4));
    const arr = new THREE.Group(); arr.position.set(0, 3.0, -4.3); st.add(arr); arr.add(box(2.0, 1.1, 0.12, blackT, 0, 0, 0)); for (let k = 0; k < 9; k++) { const bl = lamp(0.14, 0.14, '#ffa010', 0.3); bl.position.set(-0.8 + k * 0.2, (k % 2) * 0.1 - 0.05 + (k > 6 ? 0 : 0), -0.07); bl.rotation.y = Math.PI; arr.add(bl); beacons.push(bl); }
    st.add(box(2.36, 0.3, 0.2, chrome, 0, 0.5, 2.7)); for (const s of [-1, 1]) for (const z of [2.0, -2.6, -3.8]) { const w0 = wheel(0.5, 0.3, alu); w0.position.set(s * 1.02, 0.5, z); st.add(w0); }
    for (const s of [-1, 1]) { const bc = lamp(0.24, 0.18, '#ffa010', 0.3); bc.position.set(s * 0.8, 2.72, 1.6); st.add(bc); beacons.push(bc); }
    const coneM = new THREE.MeshStandardMaterial({ color: '#ff5a14', roughness: 0.5 }); for (let k = 0; k < 16; k++) { const z = 70 - k * 12; const c = new THREE.Group(); c.position.set(-RW - 4.2 + 0.0 + (RW + 0.3), 0, z); camp.add(c); c.add(mesh(new THREE.ConeGeometry(0.17, 0.7, 16), coneM, 0, 0.38, 0)); c.add(mesh(new THREE.CylinderGeometry(0.105, 0.135, 0.12, 16, 1, true), M('#f4f4f4', { rough: 0.3 }), 0, 0.42, 0)); c.add(boxB(0.42, 0.04, 0.42, M('#1a1a1c'), 0, 0, 0)); }
    const tri = new THREE.Group(); tri.position.set(-1.5, 0, 6); camp.add(tri); for (let k = 0; k < 3; k++) { const a = k * 2.09; const l = cyl(0.02, 0.02, 1.5, M('#e8b030', { rough: 0.5 }), Math.sin(a) * 0.22, 0, Math.cos(a) * 0.22); l.rotation.set(Math.cos(a) * 0.15, 0, -Math.sin(a) * 0.15); tri.add(l); } tri.add(box(0.22, 0.16, 0.3, M('#f2f0ea'), 0, 1.55, 0)); }
  // ---------- the explanation set (off-map): a picket fence along a path on the salt; its boards can lie down into stripes ----------
  const fence = new THREE.Group(); fence.position.copy(FENCE); add(fence); const boards = [];
  { const wood = M(painted(5301, '#f4f0e8', { grimeAmt: 0.15, streak: 0.03 }), { rough: 0.7 }); for (let k = 0; k < 90; k++) { const z = -60 + k * 1.3; const b = new THREE.Group(); b.position.set(0, 0, z); fence.add(b); b.add(boxB(0.42, 1.15, 0.05, wood, 0, 0, 0)); const tip = mesh(new THREE.ConeGeometry(0.3, 0.22, 4), wood, 0, 1.26, 0, { rot: [0, Math.PI / 4, 0] }); tip.scale.set(1, 1, 0.12); b.add(tip); b.rotation.y = Math.PI / 2; boards.push(b); }
    for (const y of [0.3, 0.9]) fence.add(box(0.06, 0.08, 117, wood, -0.05, y, -2)); const path = mesh(new THREE.PlaneGeometry(2.4, 130), M('#d8ccb4', { rough: 0.95 }), 1.6, 0.012, -2, { rot: [-Math.PI / 2, 0, 0], cast: false }); path.userData.ink = false; fence.add(path); }
  // count-number sprites over the boards ("you can count every board")
  const numTs = Array.from({ length: 9 }, (_, i) => canvasTex('cnt' + i, 128, 128, (c, w) => { c.clearRect(0, 0, w, w); c.font = 'bold 84px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = '#2a1c14'; c.strokeText(String(i + 1), w / 2, w / 2); c.fillStyle = '#fff4c8'; c.fillText(String(i + 1), w / 2, w / 2); }, { repeat: [1, 1] }));
  const counts = numTs.map(t => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false })); s.userData.fx = true; s.visible = false; add(s); return s; });
  // tick marks that pop off each stripe the truck crosses (the sound made visible), and dust from the wreck
  const tickT = canvasTex('tickfx', 256, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#fff4d0'; c.lineWidth = 8; c.lineCap = 'round'; for (const [x0, y0, x1, y1] of [[40, 100, 20, 40], [128, 96, 128, 20], [216, 100, 236, 40]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); } }, { repeat: [1, 1] });
  const ticks = [0, 1, 2, 3].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tickT, transparent: true, depthWrite: false, fog: false })); s.userData.fx = true; s.visible = false; add(s); return s; });

  // ---------- lights ----------
  const lampPos = [];
  const pool = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffa040', 0, 9, 1.6); add(l); return l; });
  function aimSun(target, size) { sun.target.position.set(...target); sun.position.copy(sun.target.position).add(state.sunDir.clone().multiplyScalar(400)); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 10, far: 1200 }); sun.shadow.camera.updateProjectionMatrix();
    disc.position.copy(state.sunDir.clone().multiplyScalar(5200)).add(new THREE.Vector3(target[0], 0, target[2])); }
  // place a semi along the road: front axle at distance s (lane offset), the trailer following the path behind its kingpin
  function placeSemi(t, s, off = -LANE, speed = 0, f = 0) { const a = laneAt(s, off), b = laneAt(s - 4.85, off), k = laneAt(s - 4.85, off), e = laneAt(s - 18.0, off);
    t.position.copy(a.p); t.rotation.set(0, Math.atan2(a.p.x - b.p.x, a.p.z - b.p.z), 0); const tr = t.userData.tr, tl = t.userData.tl; tl.position.set(0, 0, 0); tl.rotation.set(0, 0, 0);
    const kp = new THREE.Vector3(0, 0, -4.85); const yaw = Math.atan2(k.p.x - e.p.x, k.p.z - e.p.z) - t.rotation.y; tl.position.copy(kp); tl.rotation.y = yaw; tl.position.add(new THREE.Vector3(0, 0, 4.85).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
    const spin = -(s / 0.52); for (const w of t.userData.wheels) w.rotation.x = spin; }
  const world = { scene: S, sun, state, setTime, aimSun, ground, practicals: [], truck, cab, wreck, camp, signs, led, cash, fence, boards, ladder, skids,
    get sunDir() { return state.sunDir; },
    groundAt() { return 0; },
    reset() { truck.visible = false; cab.visible = false; cab.userData.leg.visible = false; cash.visible = false; wet.visible = false; counts.forEach(c => (c.visible = false)); ticks.forEach(t => (t.visible = false)); this.practicals = [];
      signs.forEach(g => { g.visible = true; g.userData.dune.visible = false; g.scale.setScalar(1); }); led.visible = true; wreck.visible = true; skids.visible = true; ladder.count = STRIPES.length; boards.forEach(b => (b.rotation.set(0, Math.PI / 2, 0))); },
    // st: time, ladder (stripes painted, from the far end), wet (z of the stripe being painted), signs (how many stand), signPop [i, f0] (pop-in), led (true/msg), cash (0..1),
    //     old (a year later), wreck (bool), truck {s, off, lights, speed, cab, ghost}, foot (0 on gas .. 1 lifted, -1 on brake), boards (0..1 lie down), counts [[i, f0]..], ticks [[z, f0]..]
    apply(st, f) { const t = f / 30; if (st.time) setTime(st.time); const night = state.night;
      ladder.count = Math.round(st.ladder ?? STRIPES.length);
      wet.visible = st.wet !== undefined; if (wet.visible) wet.position.z = st.wet;
      const nS = st.signs ?? signs.length; signs.forEach((g, i) => { g.visible = i < nS; const pop = (st.signPop || []).find(p => p[0] === i); if (pop) { const k = Math.max(0, Math.min(1, (f - pop[1]) / 8)); const sc = k < 1 ? Math.sin(k * Math.PI / 2) * (1 + 0.15 * Math.sin(k * Math.PI)) : 1; g.scale.set(1, Math.max(0.001, sc), 1); g.visible = g.visible && k > 0; }
        g.userData.dune.visible = !!st.old; g.userData.face.material.color.setScalar(st.old ? 0.82 : 1); });
      signMs.forEach(m => (m.emissiveIntensity = night * 0.25)); S.userData.chevM.emissiveIntensity = night * 0.35;
      led.visible = st.led !== false && (st.ledOn ?? true); drawLed(Math.floor(t * 2) % 2 && !st.old ? ['SLOW', 'DOWN'] : (st.old ? ['', ''] : ['', ''])); if (st.ledMsg) drawLed(st.ledMsg);
      cash.visible = (st.cash || 0) > 0; if (cash.visible) cash.userData.bills.forEach((b, i) => (b.visible = i < st.cash * 48));
      wreck.visible = st.wreck !== false; skids.visible = st.wreck !== false; skidM.opacity = st.old ? 0.15 : 0.6;
      studM.emissiveIntensity = night * 1.6; stripeM.emissiveIntensity = 0;
      beacons.forEach((b, i) => (b.material.emissiveIntensity = st.beacons === false ? 0.2 : (Math.floor(t * 3 + i * 0.5) % 2 ? 4 : 0.3)));
      truck.visible = !!st.truck; const TU = truck.userData;
      if (st.truck) { const T = st.truck; placeSemi(truck, T.s, T.off ?? -LANE); const lit = T.lights ?? night > 0.5;
        TU.spots.forEach(L_ => (L_.intensity = lit ? 70 : 0)); for (const s of [-1, 1]) { TU.tr.userData['hl' + s].material.emissiveIntensity = lit ? 6 : 0; TU.tl.userData['tl' + s].material.emissiveIntensity = lit ? 3 : 0.3; }
        TU.tapeM.emissiveIntensity = 0; TU.dash.intensity = T.cab ? 1.2 : 0; TU.foot.intensity = T.leg ? 2.5 : 0; cab.visible = !!T.cab; if (T.cab) { drawSpeedo(T.speed ?? 120, T.ghost); const fo = st.foot ?? 0; cab.userData.gas.rotation.x = 0.25 * (1 - Math.min(1, Math.max(0, fo))); cab.userData.leg.visible = !!T.leg; cab.userData.leg.position.y = 1.62 + 0.09 * Math.max(0, fo); cab.userData.leg.position.x = fo < 0 ? -0.53 : -0.41; cab.userData.steer.rotation.z = Math.sin(t * 0.7) * 0.04; } }
      else TU.spots.forEach(L_ => (L_.intensity = 0));
      // the fence boards lie down into stripes; count numbers pop over the boards
      const bd = st.boards || 0; boards.forEach((b, i) => { const k = Math.max(0, Math.min(1, bd * 1.6 - i / boards.length * 0.6)); b.rotation.set(0, Math.PI / 2, 0); b.rotateX(-k * Math.PI / 2); });
      counts.forEach(c => (c.visible = false)); (st.counts || []).forEach(([i, f0], j) => { const tt = (f - f0) / 24; if (tt < 0 || tt > 1 || j >= counts.length) return; const c = counts[j]; c.visible = true; const b = boards[i]; c.position.set(FENCE.x, 1.6 + tt * 0.4, FENCE.z + b.position.z); c.scale.setScalar(0.45 * Math.sin(Math.min(1, tt * 4) * Math.PI / 2)); c.material.opacity = 1 - Math.max(0, tt - 0.6) / 0.4; });
      ticks.forEach(s => (s.visible = false)); (st.ticks || []).forEach(([z, f0, x], j) => { const tt = (f - f0) / 12; if (tt < 0 || tt > 1 || j >= ticks.length) return; const s = ticks[j]; s.visible = true; s.position.set(x ?? -2.4, 0.35 + tt * 0.5, z); s.scale.set(0.9 * (0.6 + tt * 0.6), 0.45 * (0.6 + tt * 0.6), 1); s.material.opacity = 1 - tt; });
      if (st.fog) { S.fog.near = st.fog[0]; S.fog.far = st.fog[1]; } },
    setHeld() {},
    lightsNow() { const out = []; pool.forEach(pl => { if (pl.intensity > 0.01) out.push({ p: pl.position.clone(), col: pl.color.clone(), i: pl.intensity, r: pl.distance }); });
      if (truck.visible && truck.userData.dash.intensity > 0) { const p = truck.userData.dash.getWorldPosition(new THREE.Vector3()); out.push({ p, col: new THREE.Color('#6ad8ff'), i: 4, r: 1.8, owner: 'dutch' }); } return out; },
    onCam(cam, f) { this.practicals = []; },
    update(t) { uTime.value = t; },
    placeSemi,
  };
  setTime('day'); world.reset();
  return world;
}
