// The world of "The Song Inside the Slot Machine" (one map, metres). A new casino of our own, the GOLDEN COMET, in the
// spirit of the reference's neon night (reference_study.md): its facade stands at z = 0 facing +z onto a wet night street
// (sidewalk z 0..5, road z 5..17 sunk to y = -0.15, far sidewalk to z = 21) with a marquee of chasing bulbs, a giant
// reel billboard, a neon blade sign and an arrow pointing at the door. The gaming hall runs behind the facade (x -9..9,
// z 0..-50): a long one-point aisle of glowing machines under warm ceiling strips, red patterned carpet, a giant
// jackpot meter on the back wall, the cashier cage. Across the street (z > 21) Ilya's apartment looks at the casino.
// Off-map sets: the security room (CCTV wall) at x = +300 and the song loop (the explanation) at x = -300.
// The wet road reflects every glowing thing: mirrored, stretched copies of the emissive pieces drawn under a glossy,
// slightly see-through road.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M, mesh, box, boxB, cyl, sph, plane } from '../lib/build.js';
import { canvasTex, rng, painted, planks } from '../lib/paint.js';
import { uTime } from './nature.js';

export const ROAD = [5, 17], HALL = { x: 9, z0: 0, z1: -50, h: 4.8 }, ROADY = -0.15;
export const HERO = [-12, -13.64, -15.28].map(z => ({ x: 3.25, z }));          // three detailed machines (right inner bank, facing -x)
export const APT = { x: 0.5, x1: 8.5, z: 21.3, z1: 27, y: 5.0 };               // Ilya's room, floor at y = 5
export const SEC = new THREE.Vector3(300, 0, 0), LOOP = new THREE.Vector3(-300, 0, 0);
export function ground(x, z) { return (z > ROAD[0] && z < ROAD[1] && Math.abs(x) < 450) ? ROADY : 0; }
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// neon lettering: glowing tubes with a white-hot core on a transparent or dark ground
function neonTex(key, lines, { w = 1024, h = 256, col = '#ff3ad0', bg = null, font = 'bold 150px DejaVu Sans', core = '#fff6fb', lw = 9, border = null, vertical = false } = {}) {
  return canvasTex('neon_' + key, w, h, (c) => { if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); } else c.clearRect(0, 0, w, h);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const draw = (txt, x, y, f, cl) => { c.font = f; for (const [sb, lwk, st] of [[40, 2.2, cl], [16, 1.2, cl], [0, 0.45, core]]) { c.shadowColor = cl; c.shadowBlur = sb; c.strokeStyle = st; c.lineWidth = lw * lwk; c.strokeText(txt, x, y); } c.shadowBlur = 0; };
    if (border) { c.shadowColor = border; c.shadowBlur = 24; c.strokeStyle = border; c.lineWidth = 10; c.strokeRect(18, 18, w - 36, h - 36); c.strokeStyle = '#fff'; c.lineWidth = 3; c.strokeRect(18, 18, w - 36, h - 36); c.shadowBlur = 0; }
    if (vertical) { const n = lines[0].length; for (let i = 0; i < n; i++) draw(lines[0][i], w / 2, h * (i + 0.5) / n, font, col); }
    else lines.forEach((l, i) => { const [txt, f, cl] = Array.isArray(l) ? l : [l, font, col]; draw(txt, w / 2, h * (i + 0.5) / lines.length, f, cl); }); }, { repeat: [1, 1] });
}
// slot symbols atlas: cherry, lemon, bell, BAR, 7, star, diamond, music note (the song)
function symbolsTex() {
  return canvasTex('slotsyms', 1024, 128, (c, w, h) => { c.clearRect(0, 0, w, h); const S = 128; c.lineJoin = 'round'; c.lineCap = 'round';
    const ink = (p) => { c.strokeStyle = '#2a1410'; c.lineWidth = 6; c.stroke(p); };
    const P = (f) => { const p = new Path2D(); f(p); return p; };
    // cherry
    { const o = 0; let p = P(q => { q.arc(o + 44, 84, 22, 0, 7); }); c.fillStyle = '#e8202a'; c.fill(p); ink(p); p = P(q => q.arc(o + 86, 90, 20, 0, 7)); c.fill(p); ink(p);
      c.strokeStyle = '#2e8a2a'; c.lineWidth = 6; c.beginPath(); c.moveTo(o + 44, 62); c.quadraticCurveTo(o + 60, 30, o + 78, 22); c.moveTo(o + 86, 70); c.quadraticCurveTo(o + 84, 40, o + 78, 22); c.stroke();
      c.fillStyle = '#3aa83a'; p = P(q => q.ellipse(o + 92, 24, 18, 9, -0.4, 0, 7)); c.fill(p); ink(p); c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.arc(o + 37, 76, 6, 0, 7); c.fill(); }
    // lemon
    { const o = S; const p = P(q => q.ellipse(o + 64, 66, 44, 32, -0.2, 0, 7)); c.fillStyle = '#ffd21e'; c.fill(p); ink(p); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(o + 50, 54, 12, 6, -0.3, 0, 7); c.fill(); }
    // bell
    { const o = 2 * S; const p = P(q => { q.moveTo(o + 64, 18); q.bezierCurveTo(o + 100, 20, o + 96, 70, o + 108, 96); q.lineTo(o + 20, 96); q.bezierCurveTo(o + 32, 70, o + 28, 20, o + 64, 18); }); c.fillStyle = '#f2b622'; c.fill(p); ink(p);
      const p2 = P(q => q.arc(o + 64, 104, 12, 0, 7)); c.fillStyle = '#e8902a'; c.fill(p2); ink(p2); }
    // BAR
    { const o = 3 * S; c.fillStyle = '#1a1a22'; c.fillRect(o + 10, 36, 108, 56); c.strokeStyle = '#2a1410'; c.lineWidth = 6; c.strokeRect(o + 10, 36, 108, 56); c.fillStyle = '#fff'; c.font = 'bold 42px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BAR', o + 64, 66); }
    // 7
    { const o = 4 * S; c.font = 'bold 120px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 10; c.strokeStyle = '#2a1410'; c.strokeText('7', o + 64, 70); c.fillStyle = '#e8202a'; c.fillText('7', o + 64, 70); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(o + 40, 26, 40, 6); }
    // star
    { const o = 5 * S; const p = P(q => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 50; const x = o + 64 + Math.cos(a) * r, y = 68 + Math.sin(a) * r; i ? q.lineTo(x, y) : q.moveTo(x, y); } q.closePath(); }); c.fillStyle = '#ffcf2a'; c.fill(p); ink(p); }
    // diamond
    { const o = 6 * S; const p = P(q => { q.moveTo(o + 64, 112); q.lineTo(o + 16, 50); q.lineTo(o + 38, 22); q.lineTo(o + 90, 22); q.lineTo(o + 112, 50); q.closePath(); }); c.fillStyle = '#4ad8f0'; c.fill(p); ink(p); c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 3; c.beginPath(); c.moveTo(o + 16, 50); c.lineTo(o + 112, 50); c.moveTo(o + 50, 22); c.lineTo(o + 64, 112); c.stroke(); }
    // music note
    { const o = 7 * S; c.fillStyle = '#9a4af0'; c.strokeStyle = '#2a1410'; c.lineWidth = 6; const p = P(q => { q.ellipse(o + 42, 94, 20, 14, -0.4, 0, 7); }); c.fill(p); ink(p); const p2 = P(q => q.ellipse(o + 92, 82, 20, 14, -0.4, 0, 7)); c.fill(p2); ink(p2);
      c.fillRect(o + 56, 26, 8, 68); c.fillRect(o + 106, 14, 8, 68); c.beginPath(); c.moveTo(o + 56, 26); c.lineTo(o + 114, 14); c.lineTo(o + 114, 30); c.lineTo(o + 56, 42); c.closePath(); c.fill(); ink(new Path2D(`M${o + 56} 26 L${o + 114} 14 L${o + 114} 30 L${o + 56} 42 Z`)); }
  }, { repeat: [1, 1] });
}
// the reels: a shader for every machine screen. Instanced machines spin and stop on their own rhythm (seed per instance);
// the detailed machines get their reel positions from the shot (uPos) so a spin can land exactly on the beat.
function reelMaterial(tSym, hero) {
  const U = { tSym: { value: tSym }, uTime, uPos: { value: new THREE.Vector3(4, 4, 4) }, uBlur: { value: new THREE.Vector3() }, uFlash: { value: 0 }, uBright: { value: 1.6 }, uSeed: { value: 0 }, uTint: { value: new THREE.Color('#ffffff') } };
  return new THREE.ShaderMaterial({ uniforms: U, defines: hero ? { HERO: 1 } : {},
    vertexShader: `attribute float aSeed; varying vec2 vUv; varying float vSeed;
      void main(){ vUv = uv;
      #ifdef USE_INSTANCING
        vSeed = aSeed; vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.);
      #else
        vSeed = 0.; vec4 wp = modelMatrix * vec4(position, 1.);
      #endif
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform sampler2D tSym; uniform float uTime, uFlash, uBright, uSeed; uniform vec3 uPos, uBlur, uTint; varying vec2 vUv; varying float vSeed;
      float h(float n){ return fract(sin(n * 91.7 + 3.1) * 43758.5453); }
      void main(){ float col = floor(vUv.x * 3.); float lu = fract(vUv.x * 3.); float pos, blur;
      #ifdef HERO
        pos = col < .5 ? uPos.x : (col < 1.5 ? uPos.y : uPos.z); blur = col < .5 ? uBlur.x : (col < 1.5 ? uBlur.y : uBlur.z);
      #else
        float cyc = 4.5 + h(vSeed) * 4.; float t = uTime + h(vSeed + 1.) * cyc; float ph = mod(t, cyc); float n = floor(t / cyc);
        float stopAt = 1.3 + col * .35; float base = floor(h(vSeed + n * 3.1 + col * 1.7) * 8.) + 8.;
        float sp = 11.; pos = ph < stopAt ? base - (stopAt - ph) * sp : base - .14 * sin(clamp((ph - stopAt) / .22, 0., 1.) * 3.14159);
        blur = ph < stopAt ? 1. : 0.;
      #endif
        float y = vUv.y * 3. - 1. + pos; vec3 acc = vec3(0.); float wsum = 0.;
        for (int k = 0; k < 4; k++) { float yy = y + blur * float(k) * .09; float sym = mod(floor(yy), 8.); float ly = fract(yy);
          vec4 s = texture2D(tSym, vec2((sym + clamp((lu - .08) / .84, 0., 1.)) / 8., clamp((ly - .06) / .88, 0., 1.)));
          vec3 c = mix(vec3(.97, .95, .9), s.rgb, s.a * step(.06, ly) * step(ly, .94)); acc += c; wsum += 1.; if (blur < .01) break; }
        vec3 c = acc / wsum;
        c *= .42 + .58 * sin(vUv.y * 3.14159);                                  // the reel drum curves away top and bottom
        float sep = smoothstep(0., .04, lu) * smoothstep(1., .96, lu); c = mix(vec3(.06, .03, .03), c, sep);
        float pl = smoothstep(.014, 0., abs(vUv.y - .5)); c = mix(c, vec3(1., .2, .12), pl * .75);
        float fl = uFlash * (.6 + .4 * step(.5, fract(uTime * 5.)));
        c = c * uTint * uBright * (1. + fl * .9) + vec3(1., .8, .3) * fl * .25 * (1. - sep);
        gl_FragColor = vec4(c, 1.); }` });
}
// chasing marquee bulbs (one instanced mesh for every bulb in the world): aIdx is the bulb's place in its chase
function bulbMaterial() {
  return new THREE.ShaderMaterial({ uniforms: { uTime }, vertexShader: `attribute float aIdx; attribute vec3 aCol; varying float vI; varying vec3 vC; varying vec3 vN;
      void main(){ vI = aIdx; vC = aCol; vN = normalize(normalMatrix * mat3(instanceMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform float uTime; varying float vI; varying vec3 vC; varying vec3 vN;
      void main(){ float on = step(.34, fract(vI / 3. - uTime * 2.6)); float rim = .55 + .45 * abs(vN.z);
        gl_FragColor = vec4(vC * mix(.35, 3.2, on) * rim, 1.); }` });
}
// lit windows on every building (world-space grid so window sizes match everywhere)
function windowsMaterial(base, { cw = 1.8, chh = 3.0, lit = 0.5, from = 1.2 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: base, roughness: 0.75, metalness: 0.1 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vWP = (modelMatrix * instanceMatrix * vec4(position, 1.)).xyz; vWN = normalize(mat3(modelMatrix * instanceMatrix) * normal);
      #else
        vWP = (modelMatrix * vec4(position, 1.)).xyz; vWN = normalize(mat3(modelMatrix) * normal);
      #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float vert = step(abs(vWN.y), .5); vec2 g = abs(vWN.x) > .5 ? vec2(vWP.z, vWP.y) : vec2(vWP.x, vWP.y);
        vec2 q = g / vec2(${cw.toFixed(2)}, ${chh.toFixed(2)}); vec2 cell = floor(q), fr = fract(q);
        float win = step(.2, fr.x) * step(fr.x, .8) * step(.22, fr.y) * step(fr.y, .78); vec2 fwq = fwidth(q); float aa = clamp(1.6 - max(fwq.x, fwq.y) * 2.5, 0., 1.); win = mix(.35, win, aa);
        float rnd = fract(sin(dot(cell + floor(vWP.xz / 37.) * 7.13 + floor(vWN.xz * 2.) * 3.1, vec2(12.9898, 78.233))) * 43758.5453);
        float on = step(${(1 - lit).toFixed(2)}, rnd) * step(${from.toFixed(1)}, vWP.y);
        vec3 wc = mix(vec3(1., .72, .42), vec3(.62, .8, 1.), step(.86, rnd)); wc = mix(wc, vec3(1., .45, .8), step(.95, rnd));
        float blind = step(.5, fract(fr.y * 6.)) * step(.7, fract(rnd * 31.));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.04, .05, .09), vert * win);
        totalEmissiveRadiance += vert * win * on * wc * (1.1 + 1.1 * fract(rnd * 13.)) * (1. - .45 * blind); }`);
  };
  return m;
}

export function buildWorld() {
  const S = new THREE.Scene(); const r = rng(9090); const add = (...o) => { o.forEach(x => S.add(x)); return o[0]; };
  const glowers = [];                                   // emissive pieces the wet road reflects
  const G = (o) => { glowers.push(o); return o; };
  // ---------- skies ----------
  function sky(name, stops, o = {}) { const t = canvasTex('skyS_' + name, 1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); stops.forEach(([of, col]) => g.addColorStop(of, col)); c.fillStyle = g; c.fillRect(0, 0, w, h);
      if (o.stars) { const rr = rng(5); for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(255,255,255,${0.2 + rr() * 0.6})`; c.fillRect(rr() * w, rr() * h * 0.38, 1 + rr() * 1.2, 1 + rr() * 1.2); } }
      if (o.glow) { const g2 = c.createLinearGradient(0, h * 0.36, 0, h * 0.52); g2.addColorStop(0, 'rgba(255,80,200,0)'); g2.addColorStop(0.7, 'rgba(255,90,190,0.35)'); g2.addColorStop(1, 'rgba(255,150,120,0.5)'); c.fillStyle = g2; c.fillRect(0, h * 0.36, w, h * 0.16); }
      if (o.moon) { const u = 0.62 * w, v = 0.18 * h; const gl = c.createRadialGradient(u, v, 2, u, v, 70); gl.addColorStop(0, 'rgba(240,240,255,1)'); gl.addColorStop(0.12, 'rgba(230,232,255,0.95)'); gl.addColorStop(0.16, 'rgba(170,170,255,0.25)'); gl.addColorStop(1, 'rgba(120,100,255,0)'); c.fillStyle = gl; c.fillRect(u - 70, v - 70, 140, 140); } }, { repeat: [1, 1] });
    t.mapping = THREE.EquirectangularReflectionMapping; return t; }
  const TIMES = {
    street: { dir: new THREE.Vector3(-0.35, 0.62, 0.7).normalize(), col: '#8c9cff', int: 0.9, hemi: ['#6a56b0', '#1e1630', 0.95], envI: 0.7, fog: '#2c1e4e', fogR: [70, 950], sky: sky('street', [[0, '#05041a'], [0.3, '#16124a'], [0.42, '#3a1f6e'], [0.5, '#a0388a'], [0.53, '#40204e'], [1, '#08060e']], { stars: true, glow: true, moon: true }) },
    hall: { dir: new THREE.Vector3(0.22, 0.93, 0.28).normalize(), col: '#ffd6a0', int: 2.1, hemi: ['#ffc890', '#7a2a24', 1.15], envI: 0.55, fog: '#3a1e1a', fogR: [40, 140] },
    apt: { dir: new THREE.Vector3(0.5, 0.75, 0.45).normalize(), col: '#ffc890', int: 1.6, hemi: ['#8a7ad0', '#4a3a3a', 1.4], envI: 0.5, fog: '#1a1428', fogR: [60, 900] },
    cctv: { dir: new THREE.Vector3(0.1, 0.9, 0.42).normalize(), col: '#a8c0ff', int: 1.5, hemi: ['#7a9ad8', '#283040', 1.7], envI: 0.45, fog: '#0c1020', fogR: [30, 200] },
    loop: { dir: new THREE.Vector3(0.35, 0.8, 0.5).normalize(), col: '#d0a8ff', int: 1.3, hemi: ['#7a5ac8', '#160e2c', 0.95], envI: 0.6, fog: '#140a2a', fogR: [25, 140], sky: sky('loop', [[0, '#05031a'], [0.4, '#1a0e44'], [0.5, '#3a1a6a'], [0.6, '#160c34'], [1, '#05031a']], { stars: true }) },
  };
  for (const T of Object.values(TIMES)) T.sky = T.sky || TIMES.street.sky;
  S.fog = new THREE.Fog('#2c1e4e', 70, 950);
  const sun = new THREE.DirectionalLight('#8c9cff', 1); add(sun, sun.target); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
  const hemi = new THREE.HemisphereLight('#6a56b0', '#1e1630', 0.9); add(hemi);
  const state = { sunDir: new THREE.Vector3(), time: 'street', night: 1 };
  function setTime(name) { const T = TIMES[name]; state.time = name; state.sunDir.copy(T.dir); sun.color.set(T.col); sun.intensity = T.int; hemi.color.set(T.hemi[0]); hemi.groundColor.set(T.hemi[1]); hemi.intensity = T.hemi[2];
    S.background = T.sky; S.environment = T.sky; S.environmentIntensity = T.envI; S.fog.color.set(T.fog); S.fog.near = T.fogR[0]; S.fog.far = T.fogR[1]; }
  const lampPos = [];                                   // fixed lights: the pool of real lights moves to the nearest of these
  const L = (x, y, z, col, i, r, o = {}) => lampPos.push({ p: new THREE.Vector3(x, y, z), col, i, r, ...o });

  // ---------- materials ----------
  const tSym = symbolsTex();
  const gold = M('#e3b23c', { metal: 0.85, rough: 0.28 }), chrome = M('#c8ccd6', { metal: 0.9, rough: 0.2 }), black = M('#141218', { rough: 0.45, metal: 0.3 });
  const asphalt = canvasTex('asph', 1024, 1024, (c, w, h) => { const rr = rng(31); c.fillStyle = '#2a2830'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 30 + rr() * 40; c.fillStyle = `rgba(${v},${v},${v + 8},0.5)`; c.fillRect(rr() * w, rr() * h, 2, 2); }
    for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(10,10,14,0.5)'; c.lineWidth = 2; c.beginPath(); let x = rr() * w, y = rr() * h; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rr() - 0.5) * 60; y += (rr() - 0.5) * 60; c.lineTo(x, y); } c.stroke(); } }, { repeat: [60, 1] });
  // puddles: where the road is wettest it lets more of the reflection through
  const puddleA = canvasTex('puddleA2', 1024, 512, (c, w, h) => { c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, w, h); const rr = rng(77);
    for (let i = 0; i < 110; i++) { const cx = rr() * w, cy = rr() * h, R = 14 + Math.pow(rr(), 2) * 70; c.fillStyle = '#3a3a3a'; c.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * Math.PI * 2; const rad = R * (0.65 + 0.35 * Math.sin(a * 3 + i) * Math.cos(a * 2 - i * 0.7) + 0.25 * rr()); const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad * 0.5; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.fill(); }
    c.filter = 'blur(3px)'; c.drawImage(c.canvas, 0, 0); c.filter = 'none'; c.fillStyle = 'rgba(80,80,80,0.5)'; for (let i = 0; i < 300; i++) c.fillRect(rr() * w, rr() * h, 3 + rr() * 6, 2); }, { repeat: [40, 1.5], srgb: false });
  const roadM = new THREE.MeshStandardMaterial({ map: asphalt, color: '#6a6878', roughness: 0.12, metalness: 0.0, transparent: true, opacity: 0.96, alphaMap: puddleA, envMapIntensity: 1.6 });
  const pave = canvasTex('pave', 512, 512, (c, w, h) => { const rr = rng(41); c.fillStyle = '#3a3640'; c.fillRect(0, 0, w, h); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = `rgb(${70 + rr() * 16},${66 + rr() * 14},${76 + rr() * 16})`; c.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); } for (let i = 0; i < 3000; i++) { c.fillStyle = 'rgba(0,0,0,0.2)'; c.fillRect(rr() * w, rr() * h, 2, 2); } }, { repeat: [1, 1] });
  pave.repeat.set(1, 1);
  const puddleB = puddleA.clone(); puddleB.repeat.set(220, 2.4); puddleB.needsUpdate = true;
  const paveM = new THREE.MeshStandardMaterial({ map: pave, roughness: 0.16, metalness: 0.05, color: '#a49cb4', transparent: true, opacity: 0.97, alphaMap: puddleB, envMapIntensity: 1.3 });

  // ---------- street: road, sidewalks, curbs, far ground ----------
  { const rg = new THREE.PlaneGeometry(900, ROAD[1] - ROAD[0]); rg.rotateX(-Math.PI / 2); const road = add(mesh(rg, roadM, 0, ROADY, (ROAD[0] + ROAD[1]) / 2, { cast: false })); road.userData.ink = false;
    const sw = (z0, z1) => { const g = new THREE.PlaneGeometry(900, z1 - z0); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 900 / 2.4, uv.getY(i) * (z1 - z0) / 2.4); const m = add(mesh(g, paveM, 0, 0, (z0 + z1) / 2, { cast: false })); m.userData.ink = false; };
    sw(-0.0, ROAD[0]); sw(ROAD[1], 21.2);
    for (const z of ROAD) add(box(900, 0.15, 0.25, M('#8a8494', { rough: 0.5 }), 0, ROADY + 0.075, z + (z === ROAD[0] ? -0.12 : 0.12), { cast: false }));
    const far = (z0, z1) => { const g = new THREE.PlaneGeometry(2000, z1 - z0); g.rotateX(-Math.PI / 2); const m = add(mesh(g, M('#1e1a26', { rough: 0.6 }), 0, -0.01, (z0 + z1) / 2, { cast: false })); m.userData.ink = false; };
    far(-1000, -0.01); far(21.2, 1000);
    // lane markings: dashed centre line, solid edge lines
    { const dm = M('#d8d2c0', { rough: 0.35 }); const dash = new THREE.InstancedMesh(new THREE.BoxGeometry(3, 0.012, 0.14), dm, 150); const mm = new THREE.Matrix4(); for (let k = 0; k < 150; k++) { mm.makeTranslation(-450 + k * 6, ROADY + 0.006, 11); dash.setMatrixAt(k, mm); } dash.receiveShadow = true; dash.castShadow = false; dash.userData.ink = false; add(dash);
      for (const z of [5.5, 16.5]) add(box(900, 0.012, 0.12, dm, 0, ROADY, z, { cast: false })).userData.ink = false; }
    // crosswalk stripes and a stop line
    for (let k = 0; k < 8; k++) add(box(0.6, 0.01, 10, M('#d8d4e0', { rough: 0.3 }), -30 + k * 1.1, ROADY + 0.005, 11, { cast: false })).userData.ink = false; }

  // ---------- the GOLDEN COMET: facade (z = 0), marquee, signs, billboard, tower ----------
  const fac = new THREE.Group(); add(fac);
  const clad = M(painted(9101, '#2a1a3a', { grimeAmt: 0.15, streak: 0.03 }), { rough: 0.55, metal: 0.2 });
  const cladLight = M(painted(9102, '#3a2a4e', { grimeAmt: 0.1 }), { rough: 0.5, metal: 0.25 });
  // side blocks of the casino building and the roof over the hall
  fac.add(boxB(13, 15, 56, clad, -15.5, 0, -28)); fac.add(boxB(13, 15, 56, clad, 15.5, 0, -28)); const roofG = new THREE.Group(); fac.add(roofG); roofG.add(boxB(18, 10.2, 56, clad, 0, HALL.h, -28)); fac.add(boxB(18, 4.8, 6, clad, 0, 0, -53));
  // the front: glass storefront into the hall (x -8.6..8.6), lit poster boxes on the solid parts, cladding above
  fac.add(boxB(13.4, 4.4, 0.4, cladLight, -15.5, 0, -0.2)); fac.add(boxB(13.4, 4.4, 0.4, cladLight, 15.5, 0, -0.2)); fac.add(boxB(44, 10.6, 0.4, clad, 0, 4.4, -0.2));
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#ffe0b0', roughness: 0.05, metalness: 0, transmission: 0, transparent: true, opacity: 0.16, envMapIntensity: 1.4, depthWrite: false });
  for (const [x0, x1] of [[-8.6, -2.6], [2.6, 8.6]]) { const g = plane(x1 - x0, 4.0, glassM, (x0 + x1) / 2, 2.2, 0.02); g.userData.ink = false; g.castShadow = false; fac.add(g); for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 3) fac.add(boxB(0.12, 4.4, 0.14, gold, x, 0, 0.02)); }
  fac.add(boxB(17.4, 0.16, 0.16, gold, 0, 4.24, 0.02)); fac.add(boxB(17.4, 0.1, 0.16, gold, 0, 0, 0.02));
  const doors = [-1, 1].map(s => { const d = new THREE.Group(); d.position.set(s * 1.3, 0, 0.05); fac.add(d); const g = plane(2.5, 3.9, glassM, 0, 2.05, 0); g.castShadow = false; g.userData.ink = false; d.add(g); d.add(boxB(2.6, 0.1, 0.08, gold, 0, 0, 0)); d.add(boxB(2.6, 0.1, 0.08, gold, 0, 3.95, 0)); for (const xx of [-1.25, 1.25]) d.add(boxB(0.08, 4.05, 0.08, gold, xx, 0, 0)); d.add(boxB(0.05, 1.2, 0.05, chrome, -s * 1.0, 0.9, 0.08)); return d; });
  const posterTex = (k, a, b, c1, c2) => canvasTex('poster' + k, 512, 768, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c1); g.addColorStop(1, c2); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.12)'; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(w / 2, h * 0.45); c.arc(w / 2, h * 0.45, w, i * 0.45, i * 0.45 + 0.2); c.fill(); }
    c.textAlign = 'center'; c.fillStyle = '#fff6d0'; c.strokeStyle = '#2a0a2a'; c.lineWidth = 10; c.font = 'bold 96px DejaVu Sans'; c.strokeText(a, w / 2, h * 0.3); c.fillText(a, w / 2, h * 0.3); c.font = 'bold 64px DejaVu Sans'; c.strokeText(b, w / 2, h * 0.72); c.fillText(b, w / 2, h * 0.72);
    c.font = 'bold 180px DejaVu Sans'; c.fillStyle = '#ffd040'; c.strokeText('777', w / 2, h * 0.55); c.fillText('777', w / 2, h * 0.55); }, { repeat: [1, 1] });
  for (const [x, k, a, b, c1, c2] of [[-12, 1, 'MEGA', 'JACKPOT', '#c8186a', '#4a0a5a'], [-18.5, 2, 'LUCKY', 'NIGHTS', '#1a5ad8', '#2a0a5a'], [12, 3, 'SLOT', 'TOURNEY', '#e85a14', '#5a0a2a'], [18.5, 4, '1000', 'MACHINES', '#18a878', '#0a2a4a']]) {
    const pm = new THREE.MeshBasicMaterial({ map: posterTex(k, a, b, c1, c2), color: new THREE.Color(1.6, 1.6, 1.6) }); const p = G(plane(2.6, 3.6, pm, x, 2.2, 0.04)); p.castShadow = false; fac.add(p); fac.add(box(2.9, 3.9, 0.14, gold, x, 2.2, -0.04)); L(x, 2.4, 1.2, c1, 2.2, 5, { rim: true }); }
  // marquee canopy over the doors: bulbs underneath, a lit fascia sign on the front with a chasing border
  const canopy = new THREE.Group(); fac.add(canopy);
  canopy.add(boxB(17, 0.9, 4.2, M('#3a1a44', { rough: 0.4, metal: 0.4 }), 0, 4.45, 2.1)); canopy.add(boxB(17.2, 0.12, 4.4, gold, 0, 5.35, 2.1)); canopy.add(boxB(17.2, 0.12, 0.16, gold, 0, 4.4, 4.22));
  const underM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.1, 0.65) }); const under = (plane(16.6, 3.8, underM, 0, 4.44, 2.1, { rot: [Math.PI / 2, 0, 0] })); under.castShadow = false; canopy.add(under);
  for (const x of [-7.6, 7.6]) canopy.add(cyl(0.12, 0.14, 4.45, gold, x, 0, 4.0));
  const fasciaM = new THREE.MeshBasicMaterial({ map: neonTex('fascia', [['1000 SLOTS  ·  OPEN 24 HRS', 'bold 104px DejaVu Sans', '#ffe066']], { w: 2048, h: 192, bg: '#2a0a3a', col: '#ffe066' }), color: new THREE.Color(2.2, 2.2, 2.2) });
  const fascia = G(plane(16, 0.62, fasciaM, 0, 4.9, 4.26)); fascia.castShadow = false; canopy.add(fascia);
  for (const x of [-6, -2, 2, 6]) L(x, 4.1, 2.6, '#ffc070', 5.5, 9);
  // the name: GOLDEN COMET in gold neon on a deep purple panel, a comet streaking across it
  const nameM = new THREE.MeshBasicMaterial({ map: canvasTex('cometname', 2048, 512, (c, w, h) => { c.fillStyle = '#1e0a36'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e3b23c'; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28);
      const tail = c.createLinearGradient(140, 0, 900, 0); tail.addColorStop(0, 'rgba(255,240,180,0)'); tail.addColorStop(1, 'rgba(255,220,120,0.95)'); c.fillStyle = tail; c.beginPath(); c.moveTo(120, 150); c.quadraticCurveTo(600, 80, 960, 96); c.lineTo(960, 120); c.quadraticCurveTo(600, 140, 120, 150); c.fill();
      c.shadowColor = '#ffd060'; c.shadowBlur = 40; c.fillStyle = '#fff8e0'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 22 : 52; c.lineTo(980 + Math.cos(a) * rr, 106 + Math.sin(a) * rr); } c.fill(); c.shadowBlur = 0;
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 230px DejaVu Sans'; for (const [sb, lw, st] of [[50, 22, '#ffb020'], [18, 12, '#ffcf50'], [0, 4, '#fffbe8']]) { c.shadowColor = '#ffb020'; c.shadowBlur = sb; c.strokeStyle = st; c.lineWidth = lw; c.strokeText('GOLDEN COMET', w / 2, h * 0.62); }
      c.shadowBlur = 0; c.font = 'bold 60px DejaVu Sans'; c.fillStyle = '#ff7ad8'; c.fillText('★  CASINO  ★', w / 2, h * 0.88); }, { repeat: [1, 1] }), color: new THREE.Color(2.4, 2.4, 2.4) });
  const nameSign = G(plane(18, 4.5, nameM, 0, 8.0, 0.08)); nameSign.castShadow = false; fac.add(nameSign); fac.add(box(18.4, 4.9, 0.2, gold, 0, 8.0, -0.05)); L(0, 7, 3, '#ffc040', 4, 12);
  // LED strips up the cladding (cyan and magenta), gold fins
  for (const [y, c_] of [[10.6, '#30e8ff'], [11.2, '#ff3ad0'], [14.6, '#30e8ff']]) { const s = G(box(44, 0.09, 0.06, new THREE.MeshBasicMaterial({ color: new THREE.Color(c_).multiplyScalar(2.6) }), 0, y, 0.05)); s.castShadow = false; fac.add(s); }
  for (let x = -21; x <= 21.01; x += 3) if (Math.abs(x) > 9.5) fac.add(boxB(0.18, 6, 0.3, gold, x, 4.6, 0.1));
  // the giant reel billboard (left): three huge reels spinning, JACKPOT header flashing, bulbs all round
  const billScreenM = reelMaterial(tSym, true); billScreenM.uniforms.uBright.value = 2.0;
  const bill = new THREE.Group(); bill.position.set(-15.5, 0, 0.35); fac.add(bill);
  bill.add(box(10.4, 7.2, 0.4, black, 0, 9.4, 0)); const billScreen = G(plane(9.2, 4.6, billScreenM, 0, 8.7, 0.22)); billScreen.castShadow = false; bill.add(billScreen);
  const headM = new THREE.MeshBasicMaterial({ map: neonTex('jackpot', [['JACKPOT!', 'bold 170px DejaVu Sans', '#ff3ad0']], { w: 1024, h: 256, bg: '#14041e', col: '#ff3ad0' }), color: new THREE.Color(2.2, 2.2, 2.2) });
  const billHead = G(plane(9.2, 1.6, headM, 0, 11.95, 0.22)); billHead.castShadow = false; bill.add(billHead); L(-15.5, 8.5, 3, '#ff60c0', 4, 12);
  // vertical blade sign (right): SLOTS in magenta, both faces, on a gold frame sticking out over the sidewalk
  const bladeM = new THREE.MeshBasicMaterial({ map: neonTex('blade', ['SLOTS'], { w: 256, h: 1280, bg: '#16061e', col: '#ff3ad0', font: 'bold 210px DejaVu Sans', vertical: true }), color: new THREE.Color(2.2, 2.2, 2.2), side: THREE.DoubleSide });
  const blade = new THREE.Group(); blade.position.set(13.6, 0, 1.3); fac.add(blade); blade.add(box(0.3, 9.2, 2.3, M('#1a0a22', { rough: 0.4 }), 0, 9.6, 0));
  for (const s of [-1, 1]) { const p = G(plane(2.0, 8.6, bladeM, s * 0.16, 9.6, 0, { rot: [0, s * Math.PI / 2, 0] })); p.castShadow = false; blade.add(p); } L(13.6, 9, 2, '#ff40c8', 4.5, 11);
  // the arrow: a classic bulb arrow pointing down at the door
  const arrow = new THREE.Group(); arrow.position.set(7.6, 9.6, 0.6); arrow.rotation.z = -2.45; fac.add(arrow);
  const arrowShape = new THREE.Shape([[-2.2, -0.35], [1.0, -0.35], [1.0, -0.8], [2.2, 0], [1.0, 0.8], [1.0, 0.35], [-2.2, 0.35]].map(([x, y]) => new THREE.Vector2(x, y)));
  arrow.add(mesh(new THREE.ExtrudeGeometry(arrowShape, { depth: 0.2, bevelEnabled: false }), M('#e83a2a', { rough: 0.35, emissive: '#ff3020', ei: 0.9 }), 0, 0, 0)); L(6.8, 8, 1.5, '#ff5030', 3, 8);
  // hotel tower above the casino with lit windows and a glowing crown
  const towerM = windowsMaterial('#2c2a40', { lit: 0.55, from: 15 }); roofG.add(boxB(26, 46, 26, towerM, 0, 15, -30)); const crown = G(box(26.4, 0.6, 26.4, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 0.6, 2.4) }), 0, 61.3, -30)); roofG.add(crown);
  // neighbours along the casino side: shops with their own neon
  const shopM = windowsMaterial('#3a3448', { lit: 0.5 });
  for (const [x0, x1, h_, sign, sc] of [[-60, -40, 18, 'PAWN · GOLD', '#3aff8a'], [-40, -22.2, 11, 'NOODLES 24H', '#ff4a3a'], [22.2, 38, 13, 'COCKTAILS', '#30e8ff'], [38, 62, 22, 'HOTEL', '#ffb030']]) {
    fac.add(boxB(x1 - x0 - 0.3, h_, 24, shopM, (x0 + x1) / 2, 0, -12.2)); const w_ = Math.min(10, x1 - x0 - 3);
    const sm = new THREE.MeshBasicMaterial({ map: neonTex('shop' + sign, [sign], { w: 1024, h: 192, col: sc, font: 'bold 120px DejaVu Sans' }), color: new THREE.Color(2.2, 2.2, 2.2), transparent: true, depthWrite: false });
    const p = G(plane(w_, w_ * 0.19, sm, (x0 + x1) / 2, 4.6, 0.2)); p.castShadow = false; p.userData.ink = false; fac.add(p);
    fac.add(boxB(x1 - x0 - 1.2, 3.4, 0.1, new THREE.MeshStandardMaterial({ color: '#201a28', emissive: new THREE.Color(sc).multiplyScalar(0.25), roughness: 0.2 }), (x0 + x1) / 2, 0.2, 0.05)); L((x0 + x1) / 2, 4, 1.5, sc, 3, 8, { rim: true }); }

  // ---------- across the street: Ilya's building (his room's window looks at the casino) and neighbours ----------
  const opp = new THREE.Group(); add(opp);
  const brickM = windowsMaterial('#4a2e34', { lit: 0.45, from: 5 });
  opp.add(boxB(14, 5, 9, brickM, 5, 0, 25.6)); opp.add(boxB(14, 5.4, 9, brickM, 5, 7.95, 25.6));                                 // ground floor, upper floors
  opp.add(boxB(2.5, 2.95, 9, brickM, -0.75, 5, 25.6)); opp.add(boxB(3.5, 2.95, 9, brickM, 10.25, 5, 25.6));                       // beside the room
  const wallIn = M(painted(9201, '#5a4a6a', { grimeAmt: 0.2 }), { rough: 0.9 });
  opp.add(boxB(2.0, 2.95, 0.25, brickM, 1.5, 5, APT.z)); opp.add(boxB(2.0, 2.95, 0.25, brickM, 7.5, 5, APT.z)); opp.add(boxB(4.0, 0.7, 0.25, brickM, 4.5, 5, APT.z)); opp.add(boxB(4.0, 0.25, 0.25, brickM, 4.5, 7.7, APT.z));
  for (const x of [2.5, 4.5, 6.5]) opp.add(boxB(0.08, 2.0, 0.1, M('#d8d0c0'), x, 5.7, APT.z + 0.02)); opp.add(boxB(4, 0.08, 0.1, M('#d8d0c0'), 4.5, 6.7, APT.z + 0.02));
  const aptGlass = plane(4, 2.0, new THREE.MeshPhysicalMaterial({ color: '#c0d0ff', transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false, envMapIntensity: 1.2 }), 4.5, 6.7, APT.z + 0.04, { rot: [0, Math.PI, 0] }); aptGlass.castShadow = false; aptGlass.userData.ink = false; opp.add(aptGlass);
  const wash = new THREE.MeshBasicMaterial({ map: neonTex('wash', ['WASH · 24'], { w: 1024, h: 192, col: '#5affd0', font: 'bold 120px DejaVu Sans' }), color: new THREE.Color(2.2, 2.2, 2.2), transparent: true, depthWrite: false, side: THREE.DoubleSide });
  { const p = G(plane(4.2, 0.8, wash, 10.2, 3.9, 21.0, { rot: [0, Math.PI, 0] })); p.castShadow = false; p.userData.ink = false; opp.add(p); opp.add(boxB(12, 3.2, 0.1, new THREE.MeshStandardMaterial({ color: '#1a2a2a', emissive: '#40c8a0', emissiveIntensity: 0.35 }), 5, 0.1, 21.05)); L(10.2, 3.5, 20, '#5affd0', 2.5, 7, { rim: true }); }
  for (const [x0, x1, h_, sign, sc] of [[-60, -30, 20, 'KARAOKE', '#ff4ab0'], [-30, -2, 14, 'DINER', '#ff6a3a'], [12, 34, 16, 'ARCADE', '#7a7aff'], [34, 62, 26, null, null]]) {
    opp.add(boxB(x1 - x0 - 0.3, h_, 12, shopM, (x0 + x1) / 2, 0, 27.2)); if (!sign) continue;
    const sm = new THREE.MeshBasicMaterial({ map: neonTex('opp' + sign, [sign], { w: 1024, h: 192, col: sc, font: 'bold 130px DejaVu Sans' }), color: new THREE.Color(2.2, 2.2, 2.2), transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const p = G(plane(8, 1.5, sm, (x0 + x1) / 2, 5.4, 21.0, { rot: [0, Math.PI, 0] })); p.castShadow = false; p.userData.ink = false; opp.add(p); L((x0 + x1) / 2, 5, 20, sc, 3, 8, { rim: true }); }

  // ---------- Ilya's room: desk at the window, laptop, the phone, notes and red strings on the wall, coffee, a record player ----------
  const apt = new THREE.Group(); add(apt);
  { const fl = M(planks(9210, { base: '#6a4a36', n: 8, nails: false }), { rough: 0.7 }); apt.add(boxB(8, 0.1, 5.7, fl, 4.5, APT.y - 0.1, 24.15)); apt.add(boxB(8, 0.1, 5.7, wallIn, 4.5, APT.y + 2.95, 24.15));
    apt.add(boxB(8, 2.95, 0.2, wallIn, 4.5, APT.y, APT.z1)); for (const x of [APT.x, APT.x1]) apt.add(boxB(0.2, 2.95, 5.7, wallIn, x, APT.y, 24.15));
    const desk = M(planks(9211, { base: '#8a5a3a', n: 3, nails: false }), { rough: 0.6 }); apt.add(boxB(3.4, 0.06, 0.85, desk, 4.5, APT.y + 0.74, 21.9)); for (const [dx, dz] of [[-1.6, -0.35], [1.6, -0.35], [-1.6, 0.35], [1.6, 0.35]]) apt.add(boxB(0.06, 0.74, 0.06, black, 4.5 + dx, APT.y, 21.9 + dz));
    // laptop facing the room: code and a melody graph
    const lap = new THREE.Group(); lap.position.set(4.1, APT.y + 0.8, 21.95); lap.rotation.y = Math.PI; apt.add(lap); lap.add(box(0.36, 0.02, 0.26, M('#9a9aa6', { metal: 0.6, rough: 0.3 }), 0, 0, 0));
    const lapT = canvasTex('laptop', 512, 320, (c, w, h) => { c.fillStyle = '#0c1020'; c.fillRect(0, 0, w, h); c.font = '18px DejaVu Sans Mono'; const lines = ['seq = log.read()', 'm = 2**32  a = 1103515245', 'def next(x): return (a*x+c) % m', 'for s in spins: fit(s)', '>> period found: 4096', '>> chorus @ +3.18 s']; lines.forEach((l, i) => { c.fillStyle = i > 3 ? '#5aff8a' : '#8ac8ff'; c.fillText(l, 14, 30 + i * 24); });
      c.strokeStyle = '#ff4ab0'; c.lineWidth = 3; c.beginPath(); for (let x = 0; x < w; x += 4) { const y = h * 0.78 + Math.sin(x * 0.05) * 22 + Math.sin(x * 0.13) * 10; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.fillStyle = 'rgba(255,220,80,0.9)'; for (let x = 60; x < w; x += 125) c.fillRect(x, h * 0.62, 6, h * 0.32); }, { repeat: [1, 1] });
    const scr = mesh(new THREE.PlaneGeometry(0.36, 0.23), new THREE.MeshBasicMaterial({ map: lapT, color: new THREE.Color(1.6, 1.6, 1.6) }), 0, 0.12, -0.13, { rot: [-0.25, 0, 0], cast: false }); lap.add(scr); lap.add(box(0.37, 0.24, 0.01, M('#9a9aa6', { metal: 0.6, rough: 0.3 }), 0, 0.125, -0.137, { rot: [-0.25, 0, 0] }));
    // desk lamp
    const lamp = new THREE.Group(); lamp.position.set(5.9, APT.y + 0.77, 21.75); apt.add(lamp); lamp.add(cyl(0.09, 0.1, 0.03, black, 0, 0, 0)); lamp.add(cyl(0.012, 0.012, 0.42, black, 0, 0.03, 0)); lamp.add(mesh(new THREE.ConeGeometry(0.11, 0.14, 16, 1, true), M('#2a6a5a', { side: THREE.DoubleSide }), -0.06, 0.45, 0.05, { rot: [0, 0, 0.6] }));
    lamp.add(sph(0.035, new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.2, 2) }), -0.08, 0.41, 0.05)); L(5.85, APT.y + 1.15, 21.9, '#ffb868', 8, 6.5, { rim: true }); L(4.5, APT.y + 2.6, 24.5, '#ffd0a0', 3, 7);
    // papers covering the back wall, red strings between them, mugs and notebooks on the desk, a record player on a shelf
    const paperT = k => canvasTex('paper' + k, 256, 320, (c, w, h) => { const rr = rng(k); c.fillStyle = '#f2ecd8'; c.fillRect(0, 0, w, h); c.font = '22px DejaVu Sans Mono'; c.fillStyle = '#2a2a6a'; for (let i = 0; i < 11; i++) c.fillText(Array.from({ length: 4 }, () => String(Math.floor(rr() * 99)).padStart(2, '0')).join(' '), 14, 34 + i * 26);
      c.strokeStyle = '#d82a2a'; c.lineWidth = 3; c.beginPath(); c.ellipse(60 + rr() * 120, 60 + rr() * 200, 40, 18, 0, 0, 7); c.stroke(); }, { repeat: [1, 1] });
    const pins = []; for (let i = 0; i < 16; i++) { const x = APT.x + 0.8 + (i % 6) * 1.15 + (hash(i, 1) - 0.5) * 0.3, y = APT.y + 0.95 + Math.floor(i / 6) * 0.65 + (hash(i, 2) - 0.5) * 0.2; const p = plane(0.42, 0.52, M(paperT(9300 + (i % 7)), { rough: 0.9 }), x, y, APT.z1 - 0.12, { rot: [0, Math.PI, hash(i, 3) * 0.2 - 0.1] }); p.castShadow = false; apt.add(p); pins.push(new THREE.Vector3(x, y + 0.2, APT.z1 - 0.13)); apt.add(sph(0.02, M('#d82a2a'), x, y + 0.2, APT.z1 - 0.14)); }
    const strM = new THREE.LineBasicMaterial({ color: '#e82a2a' }); for (let i = 0; i < 12; i++) { const a = pins[Math.floor(hash(i, 5) * 16)], b = pins[Math.floor(hash(i, 6) * 16)]; if (a !== b) apt.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), strM)); }
    for (const [x, z] of [[3.2, 21.8], [3.35, 22.05], [5.3, 22.1]]) { apt.add(cyl(0.045, 0.04, 0.1, M(hash(x) > 0.5 ? '#e8e0d0' : '#c84a3a'), x, APT.y + 0.77, z)); }
    for (let k = 0; k < 4; k++) apt.add(box(0.26, 0.03, 0.34, M(['#2a4a8a', '#8a2a2a', '#2a6a4a', '#6a4a2a'][k]), 5.0, APT.y + 0.785 + k * 0.03, 22.0, { rot: [0, k * 0.2, 0] }));
    apt.add(boxB(1.6, 0.05, 0.35, desk, 2.0, APT.y + 1.5, APT.z1 - 0.3)); const rec = new THREE.Group(); rec.position.set(2.0, APT.y + 1.55, APT.z1 - 0.3); apt.add(rec); rec.add(boxB(0.5, 0.1, 0.36, M('#6a3a22', { rough: 0.5 }), 0, 0, 0)); const vinyl = cyl(0.15, 0.15, 0.01, M('#141218', { rough: 0.25 }), -0.05, 0.1, 0, { seg: 32 }); rec.add(vinyl); rec.add(cyl(0.05, 0.05, 0.012, M('#e8302a'), -0.05, 0.1, 0));
    apt.add(boxB(2.0, 0.45, 1.4, M('#3a3a6a', { rough: 0.9 }), 7.2, APT.y, 25.8)); apt.add(boxB(2.0, 0.2, 1.4, M('#e8e0d8', { rough: 0.9 }), 7.2, APT.y + 0.45, 25.8));            // the bed corner
    apt.add(cyl(0.3, 0.3, 0.45, M('#8a6a4a'), 1.6, APT.y, 22.6, { seg: 16 })); L(4.5, APT.y + 1.6, 21.0, '#ff4ad0', 2.2, 4.5, { rim: true });    // the casino's neon through the window
    apt.userData.vinyl = vinyl; }

  // ---------- streetlights (sodium), parked cars ----------
  for (const z of [4.5, 17.5]) for (let x = -63; x <= 63; x += 14) { const s = z < 10 ? 1 : -1; const g = new THREE.Group(); g.position.set(x, 0, z); add(g); g.add(cyl(0.09, 0.12, 7.2, M('#3a3a44', { metal: 0.6, rough: 0.4 }), 0, 0, 0)); g.add(box(0.1, 0.1, 1.6, M('#3a3a44', { metal: 0.6, rough: 0.4 }), 0, 7.1, s * 0.8));
    const head = G(box(0.36, 0.1, 0.6, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.9, 0.8) }), 0, 7.0, s * 1.5)); head.castShadow = false; g.add(head); g.add(box(0.42, 0.14, 0.7, M('#3a3a44'), 0, 7.12, s * 1.5)); L(x, 6.8, z + s * 1.5, '#ffaa58', 7, 15); }
  function car(col, x, z, ry, taxi = false) { const g = new THREE.Group(); g.position.set(x, ROADY, z); g.rotation.y = ry; add(g); const body = M(col, { metal: 0.5, rough: 0.25 });
    g.add(boxB(4.3, 0.75, 1.8, body, 0, 0.32, 0)); g.add(boxB(2.4, 0.62, 1.66, body, -0.2, 1.07, 0)); g.add(boxB(2.3, 0.5, 1.68, M('#1a1e2a', { metal: 0.6, rough: 0.1 }), -0.2, 1.12, 0));
    for (const [dx, dz] of [[-1.4, 0.85], [1.4, 0.85], [-1.4, -0.85], [1.4, -0.85]]) g.add(mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.25, 18), black, dx, 0.34, dz, { rot: [Math.PI / 2, 0, 0] }));
    const tail = G(box(0.05, 0.12, 1.5, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.2, 0.2) }), -2.16, 0.85, 0)); tail.castShadow = false; g.add(tail);
    if (taxi) { const t = G(boxB(0.7, 0.22, 0.3, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.2, 0.8) }), -0.2, 1.69, 0)); t.castShadow = false; g.add(t); } return g; }
  car('#e8b820', -16, 15.6, Math.PI, true); car('#2a3a6a', 26, 15.6, Math.PI); car('#6a1a2a', -34, 6.4, 0);

  // ---------- the police car (state: police {x, z, ry, on}) with flashing red and blue lights that really light the street ----------
  const police = new THREE.Group(); police.visible = false; add(police);
  { const body = M('#f2f2f4', { metal: 0.4, rough: 0.25 }), dark = M('#14161e', { metal: 0.5, rough: 0.3 }); police.add(boxB(4.6, 0.75, 1.86, dark, 0, 0.32, 0)); police.add(boxB(2.2, 0.76, 1.9, body, 0, 0.32, 0)); police.add(boxB(2.5, 0.62, 1.7, body, -0.2, 1.07, 0)); police.add(boxB(2.4, 0.5, 1.72, M('#141a2a', { metal: 0.6, rough: 0.1 }), -0.2, 1.12, 0));
    for (const [dx, dz] of [[-1.5, 0.88], [1.5, 0.88], [-1.5, -0.88], [1.5, -0.88]]) police.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.26, 18), black, dx, 0.35, dz, { rot: [Math.PI / 2, 0, 0] }));
    const pt = new THREE.MeshBasicMaterial({ map: neonTex('policeword', [['POLICE', 'bold 150px DejaVu Sans', '#1a2a6a']], { w: 1024, h: 192, col: '#3a5ad8', core: '#14205a', lw: 3 }), transparent: true }); for (const s of [-1, 1]) police.add(plane(1.8, 0.34, pt, 0.1, 0.72, s * 0.96, { rot: [0, s < 0 ? Math.PI : 0, 0] }));
    police.add(boxB(1.2, 0.1, 0.4, dark, -0.2, 1.69, 0)); }
  const pRed = new THREE.MeshBasicMaterial({ color: '#ff2020' }), pBlue = new THREE.MeshBasicMaterial({ color: '#2060ff' });
  const barR = box(0.55, 0.16, 0.36, pRed, -0.48, 1.86, 0, { cast: false }), barB = box(0.55, 0.16, 0.36, pBlue, 0.08, 1.86, 0, { cast: false }); police.add(barR, barB);
  const polL = [new THREE.PointLight('#ff2a2a', 0, 18, 1.4), new THREE.PointLight('#2a5aff', 0, 18, 1.4)]; polL.forEach(l => add(l));
  const policeRefl = new THREE.Group(); add(policeRefl); policeRefl.matrixAutoUpdate = false;

  // ---------- the gaming hall ----------
  const hall = new THREE.Group(); add(hall);
  const carpet = canvasTex('carpet', 1024, 1024, (c, w, h) => { c.fillStyle = '#8a1424'; c.fillRect(0, 0, w, h); const rr = rng(66);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 256 + 128 + (y % 2) * 128, cy = y * 256 + 128; c.strokeStyle = '#e8b030'; c.lineWidth = 7; for (let k = 0; k < 6; k++) { c.beginPath(); c.ellipse(cx, cy, 90, 34, k * Math.PI / 6, 0, 7); c.stroke(); } c.fillStyle = '#1a8a8a'; c.beginPath(); c.arc(cx, cy, 26, 0, 7); c.fill(); c.fillStyle = '#e8b030'; c.beginPath(); c.arc(cx, cy, 10, 0, 7); c.fill();
      c.fillStyle = '#4a0a3a'; for (const [dx, dy] of [[128, 0], [0, 128]]) { c.beginPath(); c.arc(cx + dx, cy + dy, 34, 0, 7); c.fill(); } }
    for (let i = 0; i < 20000; i++) { c.fillStyle = `rgba(${rr() < 0.5 ? '0,0,0' : '255,200,120'},0.06)`; c.fillRect(rr() * w, rr() * h, 2, 2); } }, { repeat: [6, 17] });
  hall.add(mesh(new THREE.PlaneGeometry(18, 50), M(carpet, { rough: 0.95 }), 0, 0.005, -25, { rot: [-Math.PI / 2, 0, 0], cast: false })).userData.ink = false;
  const panelT = canvasTex('hallwall', 512, 512, (c, w, h) => { c.fillStyle = '#4a0e22'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e3b23c'; c.lineWidth = 8; c.strokeRect(30, 40, w - 60, h - 160); c.lineWidth = 3; c.strokeRect(50, 60, w - 100, h - 200); c.fillStyle = '#2a0614'; c.fillRect(0, h - 90, w, 90); c.fillStyle = '#e3b23c'; c.fillRect(0, h - 94, w, 6); }, { repeat: [12, 1] });
  for (const s of [-1, 1]) { const wl = mesh(new THREE.PlaneGeometry(50, HALL.h), M(panelT, { rough: 0.6 }), s * HALL.x, HALL.h / 2, -25, { rot: [0, -s * Math.PI / 2, 0], cast: false }); hall.add(wl); for (let z = -2; z > -50; z -= 4) hall.add(boxB(0.3, HALL.h, 0.3, gold, s * (HALL.x - 0.12), 0, z)); }
  hall.add(mesh(new THREE.PlaneGeometry(18, HALL.h), M(panelT, { rough: 0.6 }), 0, HALL.h / 2, HALL.z1, { cast: false }));
  const ceil = new THREE.Group(); hall.add(ceil);
  { const cm = mesh(new THREE.PlaneGeometry(18, 50), M('#1e0c12', { rough: 0.7 }), 0, HALL.h, -25, { rot: [Math.PI / 2, 0, 0], cast: false }); ceil.add(cm);
    const stripM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.7, 1.8) });
    for (const x of [-6, 0, 6]) { const s = box(0.4, 0.06, 49, stripM, x, HALL.h - 0.05, -25, { cast: false }); ceil.add(s); ceil.add(box(0.7, 0.1, 49.2, gold, x, HALL.h - 0.02, -25, { cast: false })); for (let z = -4; z > -50; z -= 6) L(x, HALL.h - 0.5, z, '#ffc888', 3.6, 8); }
    for (let z = -6; z > -50; z -= 8) for (const x of [-3, 3]) { ceil.add(sph(0.14, black, x, HALL.h - 0.05, z, { cast: false })); }   // CCTV domes
    for (let z = -4; z > -50; z -= 4) ceil.add(box(18, 0.12, 0.2, gold, 0, HALL.h - 0.06, z, { cast: false })); }
  ceil.traverse(o => { if (o.isMesh) o.castShadow = false; });
  // hanging aisle signs
  for (const [z, txt, cl] of [[-17, 'MELODY 7s', '#ffd040'], [-33, 'HIGH LIMIT', '#ff3ad0']]) { const sm = new THREE.MeshBasicMaterial({ map: neonTex('hang' + txt, [txt], { w: 1024, h: 256, bg: '#1a0620', col: cl, font: 'bold 150px DejaVu Sans', border: '#e3b23c' }), color: new THREE.Color(2, 2, 2), side: THREE.DoubleSide });
    const p = plane(4.2, 1.05, sm, 0, 3.75, z); p.castShadow = false; hall.add(p); for (const x of [-1.9, 1.9]) hall.add(cyl(0.01, 0.01, 0.5, chrome, x, 4.28, z)); L(0, 3.4, z, cl, 2.5, 6, { rim: true }); }
  // the giant progressive jackpot meter on the back wall (state jack: value, jackFlash)
  const jc = document.createElement('canvas'); jc.width = 2048; jc.height = 512; const jctx = jc.getContext('2d'); const jackT = new THREE.CanvasTexture(jc); jackT.colorSpace = THREE.SRGBColorSpace;
  let jackLast = null; function drawJack(v, red) { const key = Math.round(v) + ':' + red; if (key === jackLast) return; jackLast = key; const c = jctx, w = 2048, h = 512; c.fillStyle = '#0a0410'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#e3b23c'; c.lineWidth = 14; c.strokeRect(10, 10, w - 20, h - 20); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'bold 110px DejaVu Sans'; c.shadowColor = '#ff3ad0'; c.shadowBlur = 30; c.fillStyle = '#ff7ae0'; c.fillText('GRAND JACKPOT', w / 2, 110);
    c.font = 'bold 230px DejaVu Sans Mono'; const cl = red ? '#ff3a2a' : '#ffd040'; c.shadowColor = cl; c.shadowBlur = 40; c.fillStyle = cl; c.fillText('$' + Math.max(0, Math.round(v)).toLocaleString('en-US'), w / 2, 330); c.shadowBlur = 0; jackT.needsUpdate = true; }
  drawJack(1204377, false);
  const jackM = new THREE.MeshBasicMaterial({ map: jackT, color: new THREE.Color(2.2, 2.2, 2.2) }); const jackS = plane(9, 2.25, jackM, 0, 3.2, HALL.z1 + 0.1); jackS.castShadow = false; hall.add(jackS); hall.add(box(9.4, 2.6, 0.12, gold, 0, 3.2, HALL.z1 + 0.02)); L(0, 3, HALL.z1 + 2, '#ffc040', 4, 10, { rim: true });
  // the cashier cage (back left)
  const cage = new THREE.Group(); cage.position.set(-6.2, 0, -44); hall.add(cage);
  { cage.add(boxB(5.2, 1.1, 1.0, M('#4a0e22', { rough: 0.5 }), 0, 0, 0)); cage.add(boxB(5.4, 0.08, 1.2, gold, 0, 1.1, 0)); for (let x = -2.5; x <= 2.51; x += 0.25) cage.add(cyl(0.015, 0.015, 1.5, gold, x, 1.18, -0.45)); cage.add(boxB(5.4, 0.12, 0.2, gold, 0, 2.66, -0.45));
    const cs = new THREE.MeshBasicMaterial({ map: neonTex('cashier', ['CASHIER'], { w: 1024, h: 192, bg: '#1a0620', col: '#30e8ff', font: 'bold 130px DejaVu Sans' }), color: new THREE.Color(2, 2, 2) }); const p = plane(3, 0.56, cs, 0, 3.05, -0.45); p.castShadow = false; cage.add(p); L(-6.2, 2.4, -43, '#ffd090', 4, 6);
    cage.add(boxB(5, 2.4, 0.1, M('#2a0a18'), 0, 0, -2.2)); cage.add(box(0.6, 0.06, 0.4, M('#3a7a3a'), 1.2, 1.18, 0.1)); for (let k = 0; k < 6; k++) cage.add(box(0.16, 0.08, 0.07, M('#5a8a4a'), -1.5 + k * 0.17, 1.18, 0.2));
    // the casino's books: a big open ledger on the counter (red figures)
    const ledT = canvasTex('books', 512, 320, (c, w, h) => { c.fillStyle = '#f2ead2'; c.fillRect(0, 0, w, h); c.fillStyle = '#b8a888'; c.fillRect(w / 2 - 3, 0, 6, h); c.font = '22px DejaVu Sans Mono'; for (let i = 0; i < 10; i++) { c.fillStyle = '#2a2a4a'; c.fillText('DAY ' + (i + 1), 16, 30 + i * 28); c.fillStyle = i > 3 ? '#d82020' : '#2a6a2a'; c.fillText((i > 3 ? '-' : '+') + (12000 + i * 9137 * (i > 3 ? 3 : 1)).toLocaleString('en-US'), 280, 30 + i * 28); } c.strokeStyle = '#d82020'; c.lineWidth = 4; c.beginPath(); c.ellipse(380, 240, 110, 60, 0, 0, 7); c.stroke(); }, { repeat: [1, 1] });
    cage.add(box(0.9, 0.03, 0.56, M(ledT, { rough: 0.9 }), -0.8, 1.15, 0.2, { rot: [0, 0.15, 0] })); }

  // machines: back-to-back banks along the centre aisle (inner, facing it), outer faces, and rows on the walls
  const slots = []; const heroZ = HERO.map(h => h.z);
  for (const [x, ry, stools] of [[3.25, -Math.PI / 2, false], [-3.25, Math.PI / 2, false], [3.95, Math.PI / 2, true], [-3.95, -Math.PI / 2, true], [8.25, -Math.PI / 2, true], [-8.25, Math.PI / 2, true]])
    for (let k = 0, z = -3.2; z > -47.5; k++, z -= 0.82) { if (k % 9 === 8) { z -= 1.6; continue; } if (x < -8 && z < -40.5) continue; if (x === 3.25 && heroZ.some(hz => Math.abs(hz - z) < 0.3)) { continue; } slots.push({ x, z, ry, stools, i: slots.length }); }
  // snap the hero machines onto the slot grid of the right inner bank
  const mGeo = (() => { const parts = []; const B = (w, h, d, x, y, z, rx = 0) => { const g = new THREE.BoxGeometry(w, h, d); if (rx) g.rotateX(rx); g.translate(x, y, z); parts.push(g); };
    B(0.74, 0.92, 0.66, 0, 0.46, 0); B(0.74, 0.08, 0.36, 0, 0.98, 0.14, -0.28); B(0.74, 0.86, 0.44, 0, 1.43, -0.11); B(0.74, 0.36, 0.48, 0, 2.06, -0.11); B(0.66, 0.06, 0.12, 0, 0.62, 0.36); return mergeGeometries(parts); })();
  const bezelGeo = new THREE.BoxGeometry(0.66, 0.56, 0.03).translate(0, 1.44, 0.12); const screenGeo = new THREE.PlaneGeometry(0.58, 0.44).translate(0, 1.44, 0.137);
  const topperGeo = new THREE.PlaneGeometry(0.7, 0.3).translate(0, 2.06, 0.135); const lampGeo = new THREE.CylinderGeometry(0.07, 0.08, 0.2, 12).translate(0, 2.34, -0.11);
  const deckGeo = new THREE.PlaneGeometry(0.66, 0.3).rotateX(-Math.PI / 2 + 0.28).translate(0, 1.03, 0.15);
  const stoolSeat = new THREE.CylinderGeometry(0.22, 0.2, 0.12, 18).translate(0, 0.72, 0.85), stoolPole = new THREE.CylinderGeometry(0.035, 0.035, 0.66, 8).translate(0, 0.33, 0.85), stoolBase = new THREE.CylinderGeometry(0.2, 0.24, 0.04, 16).translate(0, 0.02, 0.85);
  const CAB = ['#7a0c1e', '#1a2a7a', '#4a1a6a', '#14141c', '#0e5a4a'];
  const deckT = canvasTex('deck', 512, 256, (c, w, h) => { c.fillStyle = '#16121a'; c.fillRect(0, 0, w, h); const cols = ['#ff3a3a', '#ffd040', '#3aff6a', '#30c8ff', '#ff6ad8']; for (let i = 0; i < 5; i++) { c.fillStyle = cols[i]; c.fillRect(30 + i * 70, 150, 52, 36); } c.fillStyle = '#ffe040'; c.beginPath(); c.arc(w - 70, 160, 40, 0, 7); c.fill(); c.fillStyle = '#20202a'; c.fillRect(30, 40, 160, 60); c.fillStyle = '#ff4040'; c.font = 'bold 34px DejaVu Sans Mono'; c.fillText('0025', 50, 84); }, { repeat: [1, 1] });
  const TOP = ['MELODY 7s', 'LUCKY STAR', 'GOLD RUSH', 'DIAMOND FEVER', 'CHERRY BLAST', 'MOON REELS']; const TOPC = ['#ffd040', '#ff3ad0', '#ffb020', '#30e8ff', '#ff4a4a', '#9a7aff'];
  const topTex = TOP.map((t, i) => neonTex('top' + t, [[t, 'bold 120px DejaVu Sans', TOPC[i]]], { w: 1024, h: 384, bg: '#14061c', col: TOPC[i], border: TOPC[i] }));
  const inst = (geo, mat, list, o = {}) => { const im = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length)); im.count = list.length; const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), cl = new THREE.Color();
    list.forEach((s, i) => { q.setFromEuler(new THREE.Euler(0, s.ry, 0)); mm.compose(new THREE.Vector3(s.x, 0, s.z), q, one); im.setMatrixAt(i, mm); if (o.color) im.setColorAt(i, cl.set(o.color(s, i))); });
    im.castShadow = o.cast ?? true; im.receiveShadow = true; hall.add(im); return im; };
  const cabM = new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.45 });
  inst(mGeo, cabM, slots, { color: s => CAB[Math.floor(hash(s.i, 9) * CAB.length)] }); inst(bezelGeo, gold, slots);
  const screenIM = inst(screenGeo, reelMaterial(tSym, false), slots, { cast: false }); screenIM.geometry = screenGeo.clone(); screenIM.geometry.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(slots.map(s => s.i * 1.37 + 0.5)), 1)); screenIM.userData.ink = false;
  const topIMs = TOP.map((t, k) => inst(topperGeo, new THREE.MeshBasicMaterial({ map: topTex[k], color: new THREE.Color(2.1, 2.1, 2.1) }), slots.filter(s => Math.floor(hash(s.i, 4) * TOP.length) === k), { cast: false }));
  const lampM = new THREE.MeshBasicMaterial({ color: '#ffffff' }); lampM.onBeforeCompile = sh => { sh.uniforms.uTime = uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vK;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vK = instanceMatrix[3].z * 1.7 + instanceMatrix[3].x * 0.9;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vK;').replace('#include <color_fragment>', '#include <color_fragment>\n float on = step(.72, fract(sin(floor(uTime * 3. + vK) * 12.9 + vK) * 4375.5)); diffuseColor.rgb *= mix(.5, 3.0, on);'); };
  inst(lampGeo, lampM, slots, { cast: false, color: s => (hash(s.i, 7) > 0.5 ? '#ff2a2a' : '#ffb020') });
  inst(deckGeo, new THREE.MeshStandardMaterial({ map: deckT, emissiveMap: deckT, emissive: new THREE.Color(1.6, 1.6, 1.6), roughness: 0.4 }), slots, { cast: false });
  const stoolList = slots.filter(s => s.stools); inst(stoolSeat, M('#b81a2a', { rough: 0.45 }), stoolList); inst(stoolPole, chrome, stoolList); inst(stoolBase, chrome, stoolList);
  // highlights for the overhead explainer: the 40 machines and the 10 phones (state marks 0..1)
  const marked = slots.filter(s => Math.abs(s.x) < 4.5).filter((s, i) => hash(s.i, 13) > 0.62).slice(0, 40);
  const markM = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.4, 2.6), transparent: true, opacity: 0, depthWrite: false }); const markIM = inst(new THREE.BoxGeometry(0.84, 0.05, 0.84).translate(0, 2.5, -0.05), markM, marked, { cast: false }); markIM.userData.fx = true;
  for (const s of slots.filter((s, i) => i % 23 === 0)) L(s.x + Math.sin(s.ry) * 0.7, 1.5, s.z, TOPC[Math.floor(hash(s.i, 4) * TOP.length)], 1.6, 3.2);
  // the three detailed machines (heroes): own reels, SPIN button, jackpot lamp, coin tray, a door that opens on the circuit board
  const heroes = HERO.map((hp, n) => { const g = new THREE.Group(); g.position.set(hp.x, 0, hp.z); g.rotation.y = -Math.PI / 2; hall.add(g);
    const body = new THREE.Mesh(mGeo, M(['#1a2a8a', '#7a0c1e', '#4a1a6a'][n], { rough: 0.3, metal: 0.45 })); body.castShadow = body.receiveShadow = true; g.add(body); g.add(new THREE.Mesh(bezelGeo, gold));
    const sm = reelMaterial(tSym, true); const scr = new THREE.Mesh(screenGeo, sm); scr.userData.ink = false; g.add(scr);
    const tp = new THREE.Mesh(topperGeo, new THREE.MeshBasicMaterial({ map: topTex[0], color: new THREE.Color(2.1, 2.1, 2.1) })); g.add(tp);
    const lampMat = new THREE.MeshStandardMaterial({ color: '#ff3a2a', emissive: '#ff2a1a', emissiveIntensity: 0.6, roughness: 0.3 }); g.add(new THREE.Mesh(lampGeo, lampMat));
    const deck = new THREE.Mesh(deckGeo, new THREE.MeshStandardMaterial({ map: deckT, emissiveMap: deckT, emissive: new THREE.Color(1.4, 1.4, 1.4), roughness: 0.4 })); g.add(deck);
    const btnM = new THREE.MeshStandardMaterial({ color: '#3aff6a', emissive: '#2aff5a', emissiveIntensity: 1.2, roughness: 0.3 }); const btn = new THREE.Group(); btn.position.set(0.2, 1.06, 0.2); btn.rotation.x = 0.28; g.add(btn); btn.add(cyl(0.065, 0.065, 0.045, btnM, 0, 0, 0)); btn.add(cyl(0.08, 0.08, 0.015, chrome, 0, -0.01, 0));
    const tray = boxB(0.6, 0.12, 0.2, gold, 0, 0.5, 0.42); g.add(tray);
    const coinG = new THREE.CylinderGeometry(0.03, 0.03, 0.006, 14); const coinM = M('#f2c040', { metal: 0.9, rough: 0.25 }); const coins = new THREE.InstancedMesh(coinG, coinM, 60); coins.castShadow = true; g.add(coins);
    const door = new THREE.Group(); door.position.set(-0.36, 0.1, 0.335); g.add(door); door.add(boxB(0.7, 0.42, 0.03, M(['#1a2a8a', '#7a0c1e', '#4a1a6a'][n], { rough: 0.3, metal: 0.45 }), 0.36, 0, 0)); door.add(box(0.05, 0.1, 0.03, chrome, 0.65, 0.2, 0.03));
    const pcb = canvasTex('pcb', 512, 320, (c, w, h) => { c.fillStyle = '#0e5a32'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8b040'; c.lineWidth = 3; const rr = rng(3); for (let i = 0; i < 60; i++) { c.beginPath(); let x = rr() * w, y = rr() * h; c.moveTo(x, y); x += (rr() - 0.5) * 200; c.lineTo(x, y); y += (rr() - 0.5) * 120; c.lineTo(x, y); c.stroke(); }
      c.fillStyle = '#14141a'; c.fillRect(190, 110, 140, 100); c.fillStyle = '#e8e8e8'; c.font = 'bold 40px DejaVu Sans'; c.fillText('RNG', 222, 175); c.fillStyle = '#c8c8c8'; for (let k = 0; k < 7; k++) { c.fillRect(196 + k * 19, 100, 8, 10); c.fillRect(196 + k * 19, 210, 8, 10); } for (let k = 0; k < 8; k++) { c.fillStyle = '#2a2a2a'; c.fillRect(40 + k * 50, 260, 30, 40); } }, { repeat: [1, 1] });
    g.add(box(0.66, 0.38, 0.02, M(pcb, { rough: 0.5, emissive: '#204a30', ei: 0.4 }), 0, 0.3, 0.3)); g.add(box(0.7, 0.44, 0.04, black, 0, 0.3, 0.27));
    L(hp.x - 0.9, 1.45, hp.z, ['#80a0ff', '#ff7a6a', '#c08aff'][n], 2.2, 3.4, { rim: true, hero: n });
    return { g, sm, lampMat, btn, btnM, coins, door, scr }; });
  // a dome camera's view frame for the CCTV shots (state hud: true), placed in front of the camera in onCam
  const hudT = canvasTex('hud', 1080, 1920, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 6; const m = 70, k = 90; for (const [x, y, sx, sy] of [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]]) { c.beginPath(); c.moveTo(x, y + sy * k); c.lineTo(x, y); c.lineTo(x + sx * k, y); c.stroke(); }
    c.fillStyle = '#ff2a2a'; c.beginPath(); c.arc(m + 40, m + 140, 18, 0, 7); c.fill(); c.font = 'bold 54px DejaVu Sans Mono'; c.fillStyle = 'rgba(255,255,255,0.92)'; c.fillText('REC', m + 72, m + 158); c.fillText('CAM 12', w - m - 250, m + 158); c.fillText('FLOOR B · AISLE 3', m + 20, h - m - 150);
    c.fillStyle = 'rgba(255,255,255,0.06)'; for (let y = 0; y < h; y += 6) c.fillRect(0, y, w, 2); }, { repeat: [1, 1] });
  const hudTime = document.createElement('canvas'); hudTime.width = 512; hudTime.height = 96; const hudTimeT = new THREE.CanvasTexture(hudTime); hudTimeT.colorSpace = THREE.SRGBColorSpace;
  const hud = new THREE.Group(); hud.userData.fx = true; hud.visible = false; add(hud);
  { const a = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: hudT, transparent: true, depthTest: false, depthWrite: false, fog: false })); a.renderOrder = 999; hud.add(a);
    const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.1875), new THREE.MeshBasicMaterial({ map: hudTimeT, transparent: true, depthTest: false, depthWrite: false, fog: false })); b.renderOrder = 1000; hud.add(b); hud.userData.time = b; }

  // ---------- the security room (off-map at SEC): a wall of CCTV monitors, the desk, tapes ----------
  const sec = new THREE.Group(); sec.position.copy(SEC); add(sec);
  const camViews = [0, 1, 2, 3, 4, 5].map(k => canvasTex('cctv' + k, 512, 384, (c, w, h) => { const rr = rng(400 + k); c.fillStyle = '#1e2a2a'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#3a4444'; for (let i = 0; i < 4; i++) c.fillRect(30 + i * 120, 40 + (i % 2) * 10, 70, 140); c.fillStyle = '#6a7a74'; for (let i = 0; i < 4; i++) c.fillRect(40 + i * 120, 60, 50, 34);
      const px = 90 + (k % 3) * 120; c.fillStyle = '#0e1414'; c.beginPath(); c.arc(px, 210, 26, 0, 7); c.fill(); c.fillRect(px - 34, 236, 68, 110); c.fillStyle = '#d8ffe8'; c.fillRect(px + 14, 236, 22, 34); c.fillStyle = 'rgba(200,255,230,0.25)'; c.beginPath(); c.arc(px + 25, 250, 40, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.08)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.5); for (let i = 0; i < 2000; i++) { c.fillStyle = `rgba(255,255,255,${rr() * 0.08})`; c.fillRect(rr() * w, rr() * h, 2, 2); }
      c.font = 'bold 24px DejaVu Sans Mono'; c.fillStyle = '#e8ffe8'; c.fillText('CAM ' + String(3 + k * 4).padStart(2, '0'), 14, 30); c.fillText(`0${2 + (k % 3)}:1${k}:${String(7 + k * 9).padStart(2, '0')}`, w - 150, h - 16); c.fillStyle = '#ff3a3a'; c.fillText('● REC', w - 110, 30); }, { repeat: [1, 1] }));
  const monitors = [];
  { const wall = M(painted(9401, '#4a5a78', { grimeAmt: 0.15 }), { rough: 0.85 }); sec.add(boxB(9, 0.1, 7, M('#14181e', { rough: 0.9 }), 0, -0.1, 0)); sec.add(boxB(9, 0.1, 7, M('#101418'), 0, 3.2, 0)); sec.add(boxB(9, 3.2, 0.2, wall, 0, 0, -3.5)); sec.add(boxB(9, 3.2, 0.2, wall, 0, 0, 3.5)); for (const x of [-4.5, 4.5]) sec.add(boxB(0.2, 3.2, 7, wall, x, 0, 0));
    sec.add(boxB(6.6, 2.5, 0.3, black, 0, 0.55, -3.3)); for (const x of [-2.5, 2.5]) { const pnl = box(1.2, 0.04, 0.6, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.9, 2.4) }), x, 3.08, 0.8, { cast: false }); sec.add(pnl); L(SEC.x + x, 2.7, SEC.z + 0.8, '#b8d0ff', 3, 6); }
    for (let row = 0; row < 3; row++) for (let col = 0; col < 5; col++) { const k = (row * 5 + col) % 6; const mm = new THREE.MeshBasicMaterial({ map: camViews[k], color: new THREE.Color(1.5, 1.7, 1.6) }); const mo = plane(1.15, 0.78, mm, -2.5 + col * 1.25, 0.95 + row * 0.82, -3.13); mo.castShadow = false; sec.add(mo); monitors.push(mo); sec.add(box(1.22, 0.84, 0.06, M('#2a2a30', { rough: 0.4 }), -2.5 + col * 1.25, 0.95 + row * 0.82, -3.17)); }
    sec.add(boxB(5.4, 0.08, 1.1, M('#2a2e36', { rough: 0.4 }), 0, 0.78, -2.2)); sec.add(boxB(5.4, 0.78, 0.08, M('#1a1e26'), 0, 0, -1.7));
    for (const x of [-1.6, 0, 1.6]) { sec.add(box(0.5, 0.025, 0.18, M('#16161a'), x, 0.87, -2.0)); } sec.add(cyl(0.045, 0.04, 0.1, M('#e8e0d0'), 2.2, 0.86, -2.0)); sec.add(cyl(0.045, 0.04, 0.1, M('#c84a3a'), -2.3, 0.86, -1.9));
    for (const x of [-2.4, 0, 2.4]) L(SEC.x + x, 1.6, SEC.z - 2.2, '#7ab4ff', 3.4, 5.5, { rim: true });
    const deskLamp = sph(0.05, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 1.6) }), 2.5, 1.25, -2.4); sec.add(deskLamp); L(SEC.x + 2.5, 1.2, SEC.z - 2.2, '#ffc080', 2.5, 3.5);
    // the tape rack on the side wall and the stack on the desk (state tapes 0..1)
    const tapeG = new THREE.BoxGeometry(0.19, 0.025, 0.105); const tapeM = M('#1a1a20', { rough: 0.4 }); const rack = new THREE.InstancedMesh(new THREE.BoxGeometry(0.025, 0.19, 0.105), tapeM, 180); { const mm = new THREE.Matrix4(); let n = 0; for (let sh = 0; sh < 5; sh++) for (let k = 0; k < 36; k++) { mm.makeTranslation(-4.3, 0.5 + sh * 0.45, -2.2 + k * 0.035 + (hash(k, sh) > 0.92 ? 0.03 : 0)); rack.setMatrixAt(n++, mm); } } rack.position.set(0, 0, 0); sec.add(rack); for (let sh = 0; sh < 5; sh++) sec.add(box(0.3, 0.03, 1.6, M('#4a3a2a'), -4.3, 0.39 + sh * 0.45, -1.6));
    const labelM = new THREE.MeshBasicMaterial({ color: '#f2ead2' }); const stack = new THREE.InstancedMesh(tapeG, tapeM, 24); const labels = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.027, 0.06), labelM, 24); sec.add(stack, labels); sec.userData.stack = [stack, labels]; }

  // ---------- the song loop (off-map at LOOP): the number list, the formula, the loop of numbers, the staff ring and a record on repeat ----------
  const loop = new THREE.Group(); loop.position.copy(LOOP); add(loop);
  const SEQ = (() => { let x = 12345; const out = []; for (let i = 0; i < 24; i++) { x = (1103515245 * x + 12345) % 2147483648; out.push(Math.floor(x / 65536) % 100); } return out; })();
  const CHORUS = [9, 10, 11];
  const ringR = 3.4, ringY = 2.4; const ring = new THREE.Group(); ring.position.set(0, ringY, 0); loop.add(ring); const tiles = [];
  { const gridT = canvasTex('loopgrid', 512, 512, (c, w, h) => { c.fillStyle = '#120a26'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(160,110,255,0.6)'; c.lineWidth = 3; for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); c.beginPath(); c.moveTo(0, x); c.lineTo(w, x); c.stroke(); } }, { repeat: [24, 24] });
    const fl = mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshStandardMaterial({ map: gridT, emissiveMap: gridT, emissive: new THREE.Color(0.6, 0.4, 1.2), roughness: 0.25, metalness: 0.2 }), 0, 0, 0, { rot: [-Math.PI / 2, 0, 0], cast: false }); fl.userData.ink = false; loop.add(fl);
    SEQ.forEach((v, i) => { const ch = CHORUS.includes(i); const t = neonTex('tile' + v + ch, [[String(v).padStart(2, '0'), 'bold 170px DejaVu Sans Mono', ch ? '#ffd040' : '#40e8ff']], { w: 256, h: 256, bg: ch ? '#3a2a06' : '#06223a', col: ch ? '#ffd040' : '#40e8ff', border: ch ? '#ffd040' : '#40e8ff' });
      const m = new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.8, 1.8, 1.8), side: THREE.DoubleSide }); const a = i / SEQ.length * Math.PI * 2; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), m); p.position.set(Math.sin(a) * ringR, 0, Math.cos(a) * ringR); p.rotation.y = a; ring.add(p); tiles.push(p); });
    // the staff ring: five lines and notes running round the same loop, just under the numbers
    const staffT = canvasTex('staff', 2048, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(255,240,255,0.9)'; c.lineWidth = 3; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(0, 24 + k * 20); c.lineTo(w, 24 + k * 20); c.stroke(); }
      for (let i = 0; i < 24; i++) { const x = (i + 0.5) / 24 * w, y = 104 - (SEQ[i] % 9) * 10; const ch = CHORUS.includes(i); c.fillStyle = ch ? '#ffd040' : '#ff7ae0'; c.beginPath(); c.ellipse(x, y, 13, 9, -0.4, 0, 7); c.fill(); c.fillRect(x + 10, y - 56, 4, 56); } }, { repeat: [-1, 1] });
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(ringR + 0.05, ringR + 0.05, 0.55, 96, 1, true), new THREE.MeshBasicMaterial({ map: staffT, transparent: true, color: new THREE.Color(1.6, 1.6, 1.6), side: THREE.DoubleSide, depthWrite: false })); staff.position.y = -0.75; staff.rotation.y = Math.PI / 2 + Math.PI / 24; staff.userData.ink = false; staff.castShadow = false; ring.add(staff); }
  const pointer = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.4, 0.3) })); pointer.rotation.x = Math.PI; pointer.position.set(0, ringY + 0.75, ringR); loop.add(pointer);
  // the record on repeat at the centre
  const record = new THREE.Group(); record.position.set(0, 0, 0); loop.add(record);
  { record.add(boxB(2.4, 0.5, 2.4, M('#5a2e1a', { rough: 0.45 }), 0, 0, 0)); const vt = canvasTex('vinyl', 512, 512, (c, w) => { c.fillStyle = '#121016'; c.fillRect(0, 0, w, w); c.strokeStyle = 'rgba(255,255,255,0.08)'; for (let r_ = 60; r_ < 250; r_ += 5) { c.beginPath(); c.arc(w / 2, w / 2, r_, 0, 7); c.stroke(); }
      c.fillStyle = '#e8302a'; c.beginPath(); c.arc(w / 2, w / 2, 70, 0, 7); c.fill(); c.fillStyle = '#fff2d0'; c.font = 'bold 26px DejaVu Sans'; c.textAlign = 'center'; c.fillText('ON REPEAT', w / 2, w / 2 + 9); c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.moveTo(w / 2, w / 2); c.arc(w / 2, w / 2, 250, -0.4, 0.1); c.fill(); }, { repeat: [1, 1] });
    const disc = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.04, 64), [M('#121016', { rough: 0.3 }), M(vt, { rough: 0.25 }), M('#121016')], 0, 0.52, 0); record.add(disc); record.userData.disc = disc;
    record.add(cyl(0.06, 0.06, 0.25, chrome, 0.95, 0.5, -0.95)); const arm = box(0.05, 0.05, 1.3, chrome, 0.95, 0.76, -0.4, { rot: [0, 0.5, 0] }); record.add(arm); }
  // the formula board and the list of numbers it makes (state list: scroll position)
  const lc = document.createElement('canvas'); lc.width = 512; lc.height = 1024; const lctx = lc.getContext('2d'); const listT = new THREE.CanvasTexture(lc); listT.colorSpace = THREE.SRGBColorSpace; let listLast = null;
  function drawList(sc) { const key = Math.round(sc * 4); if (key === listLast) return; listLast = key; const c = lctx, w = 512, h = 1024; c.fillStyle = '#0a0620'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9a7aff'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12);
    c.textAlign = 'center'; c.font = 'bold 44px DejaVu Sans Mono'; c.fillStyle = '#ffd040'; c.fillText('next =', w / 2, 70); c.fillText('(a·now + c)', w / 2, 125); c.fillText('mod m', w / 2, 180); c.fillStyle = '#9a7aff'; c.fillRect(30, 210, w - 60, 4);
    c.save(); c.beginPath(); c.rect(10, 220, w - 20, h - 230); c.clip(); c.font = 'bold 64px DejaVu Sans Mono'; const off = sc % 1; const base = Math.floor(sc);
    for (let k = -1; k < 11; k++) { const i = ((base + k) % 24 + 24) % 24; const y = 290 + (k - off) * 76; const ch = CHORUS.includes(i); c.fillStyle = ch ? '#ffd040' : '#40e8ff'; c.shadowColor = c.fillStyle; c.shadowBlur = 14; c.fillText(String(SEQ[i]).padStart(2, '0'), w / 2, y); } c.restore(); listT.needsUpdate = true; }
  drawList(0); const board = new THREE.Group(); board.position.set(-4.2, 0, -2.6); board.rotation.y = 0.55; loop.add(board); board.add(boxB(2.2, 4.4, 0.1, black, 0, 0, -0.06)); const listS = plane(2.0, 4.0, new THREE.MeshBasicMaterial({ map: listT, color: new THREE.Color(1.8, 1.8, 1.8) }), 0, 2.2, 0.0); listS.castShadow = false; board.add(listS);
  L(LOOP.x, 3.5, 0, '#9a6aff', 4, 12, { rim: true }); L(LOOP.x - 3.5, 2.5, -2, '#40e8ff', 3, 7); L(LOOP.x + 2, 2.5, 3, '#ff7ae0', 3, 7, { rim: true });

  // ---------- the city: blocks of lit towers all round with neon accents (seen in the wide and aerial shots) ----------
  { const list = []; for (let x = -230; x <= 230; x += 24) for (let z = -230; z <= 250; z += 24) { const jx = x + (r() - 0.5) * 6, jz = z + (r() - 0.5) * 6; if (jz > -70 && jz < 42 && Math.abs(jx) < 75) continue; if (jz > -6 && jz < 30) continue; const far = Math.hypot(jx, jz);
      list.push([jx, jz, 10 + r() * 9, 10 + r() * 9, 14 + r() * (far < 120 ? 40 : 75)]); }
    const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), windowsMaterial('#2a2640', { lit: 0.45 }), list.length); const mm = new THREE.Matrix4(); list.forEach(([x, z, w, d, h], i) => { mm.compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d)); bm.setMatrixAt(i, mm); }); bm.castShadow = false; bm.receiveShadow = true; add(bm);
    const neon = []; list.forEach(([x, z, w, d, h], i) => { if (r() < 0.45) neon.push([x + (r() - 0.5) * w * 0.6, z + d / 2 + 0.2, h * (0.3 + r() * 0.5), 0.5, h * (0.15 + r() * 0.25), ['#ff3ad0', '#30e8ff', '#ffd040', '#7a6aff', '#3aff8a'][i % 5]]); if (r() < 0.5) neon.push([x, z, h + 0.3, w * 0.9, 0.5, ['#ff3ad0', '#30e8ff', '#ffb030'][i % 3], d * 0.9]); });
    const nm = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff' }), neon.length); const cl = new THREE.Color(); neon.forEach(([x, z, y, w, h, c_, d], i) => { mm.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d || 0.3)); nm.setMatrixAt(i, mm); nm.setColorAt(i, cl.set(c_).multiplyScalar(2.4)); }); nm.castShadow = false; add(nm); }

  // ---------- floating note / number sprites (state notes: [[x,y,z,f0,kind,n,rise]], kind 'note' | 'num') ----------
  const noteTs = ['♪', '♫'].map((k, i) => canvasTex('snote' + i, 128, 128, (c, w) => { c.clearRect(0, 0, w, w); const g = c.createRadialGradient(w / 2, w / 2, 4, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,200,255,0.55)'); g.addColorStop(1, 'rgba(255,200,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w);
    c.fillStyle = '#fff4ff'; c.strokeStyle = '#4a1a5a'; c.lineWidth = 6; c.font = 'bold 90px DejaVu Sans'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeText(k, w / 2, w / 2 + 6); c.fillText(k, w / 2, w / 2 + 6); }, { repeat: [1, 1] }));
  const numTs = SEQ.slice(0, 10).map(v => canvasTex('snum' + v, 128, 128, (c, w) => { c.clearRect(0, 0, w, w); c.font = 'bold 76px DejaVu Sans Mono'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#40e8ff'; c.shadowBlur = 18; c.fillStyle = '#c8faff'; c.fillText(String(v).padStart(2, '0'), w / 2, w / 2); }, { repeat: [1, 1] }));
  const notes = []; for (let i = 0; i < 60; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: noteTs[0], transparent: true, depthWrite: false, fog: false })); s.userData.fx = true; s.visible = false; S.add(s); notes.push(s); }
  // a phone glow sprite for the overhead explainer (the 10 phones)
  const glowT = canvasTex('pglow', 128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(200,255,255,1)'); g.addColorStop(0.3, 'rgba(80,240,255,0.7)'); g.addColorStop(1, 'rgba(80,240,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }, { repeat: [1, 1] });
  const phoneGlows = []; for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, depthWrite: false, fog: false, color: new THREE.Color(2, 2, 2) })); s.userData.fx = true; s.visible = false; S.add(s); phoneGlows.push(s); }

  // ---------- the big phone (macro shots): the app counts down to the moment, then says PRESS (state phone) ----------
  const pc = document.createElement('canvas'); pc.width = 360; pc.height = 720; const pctx = pc.getContext('2d'); const phoneT = new THREE.CanvasTexture(pc); phoneT.colorSpace = THREE.SRGBColorSpace; let phoneLast = null;
  function drawPhone(count, press) { const key = count.toFixed(1) + press; if (key === phoneLast) return; phoneLast = key; const c = pctx, w = 360, h = 720; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#120a2a'); g.addColorStop(1, '#2a0a3a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffd040'; c.font = 'bold 40px DejaVu Sans'; c.textAlign = 'center'; c.fillText('HUM ♪', w / 2, 70); c.strokeStyle = '#ff7ae0'; c.lineWidth = 5; c.beginPath(); for (let x = 20; x < w - 20; x += 4) { const y = 180 + Math.sin(x * 0.06) * 30 + Math.sin(x * 0.17) * 12; x > 20 ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.fillStyle = '#ffffff'; c.fillRect(w / 2 + (count % 1 - 0.5) * 200, 130, 4, 100);
    if (press) { c.fillStyle = '#2aff6a'; c.beginPath(); c.arc(w / 2, 440, 120, 0, 7); c.fill(); c.fillStyle = '#0a2a14'; c.font = 'bold 64px DejaVu Sans'; c.fillText('PRESS', w / 2, 462); }
    else { c.strokeStyle = '#40e8ff'; c.lineWidth = 12; c.beginPath(); c.arc(w / 2, 440, 120, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (count % 1 || 1)); c.stroke(); c.fillStyle = '#c8faff'; c.font = 'bold 150px DejaVu Sans'; c.fillText(String(Math.ceil(count)), w / 2, 492); }
    c.fillStyle = 'rgba(255,255,255,0.6)'; c.font = '26px DejaVu Sans'; c.fillText(press ? 'NOW' : 'next payout in', w / 2, 620); phoneT.needsUpdate = true; }
  drawPhone(3, false);
  const phone = new THREE.Group(); phone.visible = false; add(phone);
  { phone.add(box(0.075, 0.155, 0.009, M('#1a1a22', { metal: 0.6, rough: 0.3 }), 0, 0, 0)); const s = plane(0.068, 0.142, new THREE.MeshBasicMaterial({ map: phoneT, color: new THREE.Color(1.05, 1.05, 1.05) }), 0, 0, 0.0047); s.castShadow = false; phone.add(s); }
  const phoneL = new THREE.PointLight('#8ae8ff', 0, 1.2, 1.5); add(phoneL);

  // ---------- light pools on the wet ground: warm spill from the doors and the marquee, sodium pools under the streetlights ----------
  { const poolT = canvasTex('lpool', 256, 256, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.45, 'rgba(255,255,255,0.32)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }, { repeat: [1, 1] });
    const lp = (x, z, sx, sz, col, k, y = 0.012) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: poolT, color: new THREE.Color(col).multiplyScalar(k), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.scale.set(sx, sz, 1); m.userData.fx = true; m.renderOrder = 2; add(m); };
    lp(0, 2.6, 18, 7, '#ffc078', 0.55); lp(0, 7.5, 14, 5, '#ffb060', 0.3, ROADY + 0.012); lp(-15.5, 3, 12, 6, '#ff60c0', 0.35); lp(13.6, 2.6, 5, 6, '#ff40c8', 0.4); lp(-12, 1.3, 3, 2.4, '#c8186a', 0.4); lp(12, 1.3, 3, 2.4, '#e85a14', 0.4);
    for (const z of [4.5, 17.5]) for (let x = -63; x <= 63; x += 14) { const s = z < 10 ? 1 : -1; lp(x, z + s * 1.5, 9, 9, '#ffa040', 0.32, z < 10 ? ROADY + 0.012 : ROADY + 0.012); }
    lp(10.2, 20, 7, 3.5, '#5affd0', 0.3); for (const x of [-45, -16, 23]) lp(x, 20, 10, 3.5, ['#ff4ab0', '#ff6a3a', '#7a7aff'][[-45, -16, 23].indexOf(x)], 0.32); }
  // ---------- the reflections in the wet road: mirrored, stretched copies of every glowing piece ----------
  S.updateMatrixWorld(true);
  const refl = new THREE.Group(); refl.matrixAutoUpdate = false; add(refl);
  const MIR = new THREE.Matrix4().makeTranslation(0, ROADY, 0).multiply(new THREE.Matrix4().makeScale(1, -1, 1)).multiply(new THREE.Matrix4().makeTranslation(0, -ROADY, 0));
  for (const o of glowers) { const c = o.clone(false); c.matrixAutoUpdate = false; c.matrix.copy(MIR).multiply(o.matrixWorld); c.userData = { fx: true }; c.castShadow = false; c.receiveShadow = false; if (c.material) { c.material = c.material.clone(); c.material.side = THREE.DoubleSide; if (c.material.color && !c.material.uniforms) c.material.color.multiplyScalar(0.5); if (c.material.uniforms && o.material.uniforms) c.material.uniforms = o.material.uniforms; } refl.add(c); }
  // the bulbs: every chasing bulb in the world as one instanced mesh (+ its reflection)
  { const B = []; const run = (pts, colr) => pts.forEach((p, i) => B.push([p, i, colr]));
    const rect = (cx, cy, z, w, h, step, colr) => { const pts = []; for (let x = -w / 2; x < w / 2; x += step) pts.push([cx + x, cy + h / 2, z]); for (let y = h / 2; y > -h / 2; y -= step) pts.push([cx + w / 2, cy + y, z]); for (let x = w / 2; x > -w / 2; x -= step) pts.push([cx + x, cy - h / 2, z]); for (let y = -h / 2; y < h / 2; y += step) pts.push([cx - w / 2, cy + y, z]); run(pts, colr); };
    rect(0, 4.9, 4.3, 16.6, 0.82, 0.24, [1, 0.85, 0.5]); rect(-15.5, 9.4, 0.62, 10.0, 6.8, 0.3, [1, 0.8, 0.4]); rect(0, 8.0, 0.18, 18.6, 5.1, 0.3, [1, 0.75, 0.35]);
    { const pts = []; for (let z = 0.4; z < 4.0; z += 0.42) for (let x = -7.8; x <= 7.8; x += 0.52) pts.push([x, 4.38, z]); run(pts, [1, 0.88, 0.62]); }
    { const pts = []; for (let y = 5.2; y <= 14.0; y += 0.3) { pts.push([13.6, y, 2.47]); pts.push([13.6, y, 0.13]); } run(pts, [1, 0.5, 0.9]); }
    { const pts = []; const o = new THREE.Vector3(7.6, 9.6, 0.82); const cz = Math.cos(-2.45), sz = Math.sin(-2.45); for (const [x, y] of [[-2.2, -0.35], [1.0, -0.35], [1.0, -0.8], [2.2, 0], [1.0, 0.8], [1.0, 0.35], [-2.2, 0.35], [-2.2, -0.35]].reduce((a, p, i, arr) => { if (i) { const q = arr[i - 1]; const n = Math.max(1, Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) / 0.25)); for (let k = 0; k < n; k++) a.push([q[0] + (p[0] - q[0]) * k / n, q[1] + (p[1] - q[1]) * k / n]); } return a; }, []))
        pts.push([o.x + x * cz - y * sz, o.y + x * sz + y * cz, o.z]); run(pts, [1, 0.95, 0.7]); }
    const geo = new THREE.SphereGeometry(0.055, 10, 8); geo.setAttribute('aIdx', new THREE.InstancedBufferAttribute(new Float32Array(B.map(b => b[1])), 1)); geo.setAttribute('aCol', new THREE.InstancedBufferAttribute(new Float32Array(B.flatMap(b => b[2])), 3));
    const bm = bulbMaterial(); const bulbs = new THREE.InstancedMesh(geo, bm, B.length); const mm = new THREE.Matrix4(); B.forEach(([p], i) => { mm.makeTranslation(...p); bulbs.setMatrixAt(i, mm); }); bulbs.castShadow = false; bulbs.userData.ink = false; add(bulbs);
    const br = new THREE.InstancedMesh(geo, bm, B.length); B.forEach(([p], i) => { mm.makeTranslation(...p); br.setMatrixAt(i, mm); }); br.matrixAutoUpdate = false; br.matrix.copy(MIR); br.userData.fx = true; add(br); }

  // ---------- lights: a pool of real lights that moves to the lamps nearest the camera; the police lights; the phone ----------
  const pool = [0, 1, 2, 3, 4, 5].map(() => { const l = new THREE.PointLight('#ffb060', 0, 9, 1.6); add(l); return l; });
  function aimSun(target, size) { sun.target.position.set(...target); sun.position.copy(sun.target.position).add(state.sunDir.clone().multiplyScalar(300)); Object.assign(sun.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 10, far: 900 }); sun.shadow.camera.updateProjectionMatrix(); }
  let lastLights = 1, hudOn = false, polOn = 0;
  // spin of a detailed machine: {f0, stops:[f,f,f], to:[sym,sym,sym], from:[sym...]} -> reel positions and blur
  function spinAt(sp, f) { const pos = new THREE.Vector3(), blur = new THREE.Vector3(); for (let c = 0; c < 3; c++) { const to = sp.to[c] + 8 * 4, from = (sp.from || [4, 4, 4])[c]; const f1 = sp.stops[c]; let p, b;
      if (f < sp.f0) { p = from; b = 0; } else if (f < f1) { const u = (f - sp.f0) / (f1 - sp.f0); p = to - 24 * Math.pow(1 - u, 2) - 0.0; b = Math.min(1, 2.4 * (1 - u)); } else { const t = (f - f1) / 6; p = to - 0.16 * Math.sin(Math.min(1, t) * Math.PI) * (t < 1 ? 1 : 0); b = 0; }
      pos.setComponent(c, p); blur.setComponent(c, b); } return { pos, blur }; }
  const world = { scene: S, sun, state, setTime, aimSun, ground, practicals: [], heroes, apt, sec, loop, ring, record, police, doors, hall, ceil, SEQ, CHORUS, slots, marked,
    get sunDir() { return state.sunDir; },
    groundAt(x, z) { return ground(x, z); },
    reset() { police.visible = false; phone.visible = false; hud.visible = false; notes.forEach(n => (n.visible = false)); phoneGlows.forEach(n => (n.visible = false)); ceil.visible = true; this.practicals = []; lastLights = 1; hudOn = false; polOn = 0; phoneL.intensity = 0;
      heroes.forEach(h => { h.sm.uniforms.uPos.value.set(4, 4, 4); h.sm.uniforms.uBlur.value.set(0, 0, 0); h.sm.uniforms.uFlash.value = 0; h.lampMat.emissiveIntensity = 0.6; h.btn.position.y = 1.06; h.btnM.emissiveIntensity = 1.2; h.coins.count = 0; h.door.rotation.y = 0; });
      doors.forEach((d, i) => (d.position.x = (i ? 1 : -1) * 1.3)); markM.opacity = 0; },
    // st: time, lights, heroes [{spin, flash, press, spill, door, sym:[a,b,c]}], jack {v, red}, marks 0..1, phones [[x,z]..], noCeil, police {x,z,ry,on},
    //     phone {pos, rot:[x,y,z], count, press, light}, tapes 0..1, hud, loopRot, list, recordRot, bill {spin|sym}, notes, doors 0..1
    apply(st, f) { const t = f / 30; if (st.time) setTime(st.time); lastLights = st.lights ?? 1;
      (st.heroes || []).forEach((hs, n) => { if (!hs) return; const h = heroes[n]; const U = h.sm.uniforms;
        if (hs.spin) { const { pos, blur } = spinAt(hs.spin, f); U.uPos.value.copy(pos); U.uBlur.value.copy(blur); } else if (hs.sym) U.uPos.value.set(...hs.sym);
        const fl = hs.flash ? (typeof hs.flash === 'number' ? (f >= hs.flash ? 1 : 0) : 1) : 0; U.uFlash.value = fl; h.lampMat.emissiveIntensity = fl ? (Math.floor(f / 4) % 2 ? 6 : 1.5) : 0.6;
        const pr = hs.press ? Math.max(0, 1 - Math.abs(f - hs.press) / 4) : 0; h.btn.position.y = 1.06 - 0.02 * pr; h.btnM.emissiveIntensity = 1.2 + 4 * pr;
        h.door.rotation.y = -(hs.door || 0) * 1.6;
        if (hs.spill !== undefined) { const f0 = hs.spill; const n_ = 60; h.coins.count = n_; const mm = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < n_; i++) { const ti = (f - f0 - i * 0.6) / 30; let p;
            if (ti < 0) p = new THREE.Vector3(0, -5, 0); else { const vx = (hash(i, 1) - 0.5) * 0.5, vz = 0.5 + hash(i, 2) * 0.7, vy = 0.6 + hash(i, 3) * 0.8; const y = 0.62 + vy * ti - 4.9 * ti * ti; const tl = (vy + Math.sqrt(vy * vy + 4 * 4.9 * 0.62)) / 9.8; const tt = Math.min(ti, tl);
              p = new THREE.Vector3(vx * tt, Math.max(0.01 + (i % 5) * 0.006, 0.62 + vy * tt - 4.9 * tt * tt), 0.45 + vz * tt); if (ti > tl) p.y = 0.01 + (i % 7) * 0.006; else if (y < 0.03) p.y = 0.03; }
            q.setFromEuler(new THREE.Euler(hash(i, 4) * 6 + ti * 9, hash(i, 5) * 6, ti * 7)); mm.compose(p, q, new THREE.Vector3(1, 1, 1)); h.coins.setMatrixAt(i, mm); } h.coins.instanceMatrix.needsUpdate = true; } });
      if (st.jack) drawJack(st.jack.v, !!st.jack.red);
      markM.opacity = (st.marks || 0) * (0.65 + 0.35 * Math.sin(t * 6)); ceil.visible = !st.noCeil; roofG.visible = !st.noCeil;
      phoneGlows.forEach((s, i) => { s.visible = !!st.phones && (st.marks || 0) > 0.05; if (!s.visible) return; const m = marked[(i * 4 + Math.floor(t * 0.5)) % marked.length]; const [x, z] = st.phones[i] || [m.x - Math.sin(m.ry) * -0.8, m.z]; s.position.set(x, 1.6, z); s.scale.setScalar(1.3 * st.marks * (0.85 + 0.15 * Math.sin(t * 8 + i))); });
      police.visible = !!st.police; polOn = 0; if (st.police) { const P = st.police; police.position.set(P.x, ROADY, P.z); police.rotation.y = P.ry || 0; polOn = P.on ? 1 : 0; const ph = Math.floor(f / 5) % 2;
        pRed.color.setRGB(polOn && ph ? 4 : 0.5, 0.1, 0.1); pBlue.color.setRGB(0.1, 0.2, polOn && !ph ? 4.5 : 0.6);
        police.updateMatrixWorld(true); polL[0].position.copy(barR.getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(0, 0.3, 0)); polL[1].position.copy(barB.getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(0, 0.3, 0)); }
      polL[0].intensity = polOn * (Math.floor(f / 5) % 2 ? 9 : 0.5); polL[1].intensity = polOn * (Math.floor(f / 5) % 2 ? 0.5 : 10);
      policeRefl.clear(); if (st.police) { const c = police.clone(true); c.matrixAutoUpdate = false; c.matrix.copy(MIR).multiply(police.matrixWorld); c.traverse(o => { o.userData = { fx: true }; o.castShadow = false; }); policeRefl.add(c); }
      phone.visible = !!st.phone && !st.phone.hidden; if (st.phone) { const P = st.phone; phone.position.set(...P.pos); phone.rotation.set(...(P.rot || [0, 0, 0])); phone.scale.setScalar(P.scale || 1); drawPhone(P.count ?? 3, !!P.press); phoneL.position.copy(phone.localToWorld(new THREE.Vector3(0, 0, 0.15))); phoneL.intensity = P.light ?? 0.6; phoneL.color.set(P.press ? '#6aff9a' : '#8ae8ff'); }
      { const [stack, labels] = sec.userData.stack; const n = Math.round((st.tapes || 0) * 24); stack.count = labels.count = n; const mm = new THREE.Matrix4(), q = new THREE.Quaternion(); for (let i = 0; i < n; i++) { const pile = i % 3; const y = 0.85 + Math.floor(i / 3) * 0.027; q.setFromEuler(new THREE.Euler(0, (hash(i, 1) - 0.5) * 0.3, 0)); mm.compose(new THREE.Vector3(-1.3 + pile * 0.26, y, -1.95), q, new THREE.Vector3(1, 1, 1)); stack.setMatrixAt(i, mm); mm.compose(new THREE.Vector3(-1.3 + pile * 0.26, y, -1.95 + 0.03), q, new THREE.Vector3(1, 1, 1)); labels.setMatrixAt(i, mm); } stack.instanceMatrix.needsUpdate = labels.instanceMatrix.needsUpdate = true; }
      monitors.forEach((m, i) => m.material.color.setScalar(1.4 + 0.25 * Math.sin(t * 9 + i * 1.7) * (hash(i, Math.floor(t * 4)) > 0.85 ? 1 : 0.1)));
      hudOn = !!st.hud; if (hudOn) { const c = hudTime.getContext('2d'); c.clearRect(0, 0, 512, 96); c.font = 'bold 56px DejaVu Sans Mono'; c.fillStyle = 'rgba(255,255,255,0.92)'; const s = 7 * 3600 + 14 * 60 + Math.floor(t); c.fillText(`03:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${String(Math.floor((t % 1) * 30)).padStart(2, '0')}`, 10, 66); hudTimeT.needsUpdate = true; }
      ring.rotation.y = st.loopRot ?? t * 0.25; const front = ((Math.round(-ring.rotation.y / (Math.PI * 2) * SEQ.length) % SEQ.length) + SEQ.length) % SEQ.length;
      tiles.forEach((p, i) => { const on = i === front; const ch = CHORUS.includes(i); p.scale.setScalar(on ? 1.35 : 1); p.material.color.setScalar((on ? 3.2 : 1.6) * (ch && (st.chorus || 0) > 0 ? 1 + 1.4 * st.chorus : 1)); });
      record.userData.disc.rotation.y = st.recordRot ?? -t * 3.5; apt.userData.vinyl.rotation.y = -t * 3.5;
      if (st.list !== undefined) drawList(st.list);
      billScreenM.uniforms.uFlash.value = st.bill && st.bill.flash ? 1 : 0;
      if (st.bill && st.bill.spin) { const { pos, blur } = spinAt(st.bill.spin, f); billScreenM.uniforms.uPos.value.copy(pos); billScreenM.uniforms.uBlur.value.copy(blur); }
      else { const ph = t % 4; const k = Math.floor(t / 4); const sp = { f0: 0, stops: [1.6, 2.0, 2.4].map(x => x * 30), to: [4, 4, 4].map((v, c) => (k * 3 + c * 5) % 8), from: [0, 0, 0] }; const { pos, blur } = spinAt(sp, ph * 30); billScreenM.uniforms.uPos.value.copy(pos); billScreenM.uniforms.uBlur.value.copy(blur); }
      headM.color.setScalar(Math.floor(t * 3) % 2 ? 2.6 : 1.2);
      doors.forEach((d, i) => (d.position.x = (i ? 1 : -1) * (1.3 + 2.4 * (st.doors || 0))));
      notes.forEach(n => (n.visible = false)); let ni = 0;
      for (const [x, y, z, f0, kind, n, rise = 1, life = 40] of (st.notes || [])) for (let j = 0; j < n && ni < notes.length; j++) { const tt = (f - f0 - j * 6) / life; if (tt < 0 || tt > 1) continue; const s = notes[ni++]; s.visible = true; const a = j * 2.4 + f0;
        s.material.map = kind === 'num' ? numTs[(j + Math.floor(f0)) % numTs.length] : noteTs[j % 2]; s.position.set(x + Math.cos(a) * 0.3 * tt, y + tt * rise * (0.8 + 0.15 * (j % 3)), z + Math.sin(a) * 0.3 * tt + Math.sin(tt * 6 + j) * 0.08);
        s.scale.setScalar((kind === 'num' ? 0.32 : 0.26) * (0.6 + 0.5 * Math.sin(Math.min(1, tt * 3) * Math.PI / 2))); s.material.opacity = Math.sin(Math.PI * Math.min(1, tt * 1.1)); }
      if (st.fog) { S.fog.near = st.fog[0]; S.fog.far = st.fog[1]; } },
    setHeld() {},
    lightsNow() { const out = []; pool.forEach(pl => { if (pl.intensity > 0.01) out.push({ p: pl.position.clone(), col: pl.color.clone(), i: pl.intensity, r: pl.distance }); });
      polL.forEach(pl => { if (pl.intensity > 0.6) out.push({ p: pl.position.clone(), col: pl.color.clone(), i: pl.intensity, r: pl.distance }); });
      if (phoneL.intensity > 0.01) out.push({ p: phoneL.position.clone(), col: phoneL.color.clone(), i: phoneL.intensity * 4, r: 1.0 }); return out; },
    onCam(cam, f) { const c = cam.position; const near = lampPos.map(l => ({ l, d: l.p.distanceTo(c) })).sort((a, b) => a.d - b.d).slice(0, 6);
      pool.forEach((pl, i) => { const n = near[i]; pl.position.copy(n.l.p); pl.color.set(n.l.col); pl.distance = n.l.r; pl.intensity = n.l.i * lastLights * (1 + 0.05 * Math.sin(f * 0.7 + i * 2)); });
      this.practicals = near.filter(n => n.l.rim && n.d < 14).map(n => ({ pos: n.l.p.clone(), range: n.l.r * 0.7, col: new THREE.Color(n.l.col) }));
      if (polOn) polL.forEach(pl => { if (pl.intensity > 1) this.practicals.push({ pos: pl.position.clone(), range: 9, col: pl.color.clone() }); });
      hud.visible = hudOn; if (hudOn) { const d = 0.5; const hh = 2 * d * Math.tan(cam.fov * Math.PI / 360), ww = hh * cam.aspect; hud.position.copy(cam.position); hud.quaternion.copy(cam.quaternion); hud.children[0].position.set(0, 0, -d); hud.children[0].scale.set(ww, hh, 1); hud.children[1].position.set(-ww * 0.18, hh * 0.38, -d + 0.001); hud.children[1].scale.setScalar(ww * 0.55); } },
    update(t) { uTime.value = t; },
  };
  setTime('street'); world.reset();
  return world;
}
