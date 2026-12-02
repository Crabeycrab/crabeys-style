// Flashback: the third-floor hallway of his old building, evening (shot 13).
// Corridor along -z: x -0.7..0.7, z 0..-6.5, ceiling 2.5. Door 3B on the right wall (x = 0.7) at z -2.2.
import * as THREE from 'three';
import { M, mesh, box, boxB, cyl, sph, tbox, wallWithHoles, signTex, plane } from '../lib/build.js';
import { wallpaper, planks, painted, canvasTex, rng, strokes, grime } from '../lib/paint.js';
import { K, E, S, clamp, lerp, bounce, blink, nod, viseme } from '../lib/anim.js';

export function buildHallway() {
  const S0 = new THREE.Scene(); S0.background = new THREE.Color('#0d0f16'); const add = (...o) => { o.forEach(x => S0.add(x)); return o[0]; }; const r = rng(313);
  const floorT = planks(201, { base: '#6b4a30', n: 9, nails: true }); floorT.repeat.set(1.4 / 1.6, 7 / 1.6);
  add(mesh(new THREE.PlaneGeometry(1.4, 7.4), M(floorT, { rough: 0.6 }), 0, 0, -3.2, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  const runT = canvasTex('runner', 256, 1024, (c, w, h) => { const rr = rng(5); c.fillStyle = '#7a2a34'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8b46a'; c.lineWidth = 8; c.strokeRect(18, -10, w - 36, h + 20); for (let y = 40; y < h; y += 90) { c.fillStyle = '#2f4a6a'; c.beginPath(); c.moveTo(w / 2, y); c.lineTo(w / 2 + 40, y + 40); c.lineTo(w / 2, y + 80); c.lineTo(w / 2 - 40, y + 40); c.closePath(); c.fill(); } strokes(c, 0, 0, w, h, '#000', 400, rr, 0.1, 30); const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(240,220,190,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const runner = add(plane(0.8, 7.0, M(runT, { rough: 0.95 }), 0, 0.006, -3.3, { rot: [-Math.PI / 2, 0, 0] })); runner.userData.ink = false;
  add(mesh(new THREE.PlaneGeometry(1.6, 7.6), M(painted(7, '#cfc4a8', { grimeAmt: 0.1, spots: 8 }), { rough: 0.95 }), 0, 2.5, -3.2, { rot: [Math.PI / 2, 0, 0], cast: false }));
  const wp = wallpaper(19); const wpM = M(wp, { rough: 0.9 });
  const mk = (len, holes) => { const g = wallWithHoles(len, 2.6, 0.15, holes, [M(painted(5, '#d8cdb0')), M(painted(5, '#d8cdb0')), M(painted(5, '#d8cdb0')), M(painted(5, '#d8cdb0')), wpM, wpM], { uvW: 1.6, uvH: 2.6 }); g.children.forEach(m => { m.material = m.material.map(x => { if (x.map) { const y = x.clone(); y.map = x.map.clone(); y.map.repeat.set(len / 1.6, 1); y.map.needsUpdate = true; return y; } return x; }); }); return g; };
  const right = mk(7.4, [{ x0: 1.75, x1: 2.65, y0: 0, y1: 2.05 }, { x0: 5.0, x1: 5.9, y0: 0, y1: 2.05 }]); right.rotation.y = Math.PI / 2; right.position.set(0.78, 0, 0.5); add(right);
  const left = mk(7.4, [{ x0: 3.3, x1: 4.2, y0: 0, y1: 2.05 }]); left.rotation.y = Math.PI / 2; left.position.set(-0.78, 0, 0.5); add(left);
  // peeling wallpaper curls at a seam, damp patch above the skirting
  for (let i = 0; i < 3; i++) { const cu = add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.35, 10, 1, true, 0, Math.PI), M(wp, { rough: 0.9, side: THREE.DoubleSide }), 0.69, 1.6 + i * 0.25, -4.2 + i * 0.05)); cu.rotation.z = 0.2; }
  // skirting + dado rail on both walls
  for (const x of [-0.69, 0.69]) { add(boxB(0.04, 0.14, 7.2, M('#4a3020', { rough: 0.5 }), x, 0, -3.2)); add(boxB(0.03, 0.05, 7.2, M('#4a3020', { rough: 0.5 }), x, 0.95, -3.2)); }
  // end of the corridor: a window (cool dusk light) with a stair banister going down
  add(tbox(1.6, 2.6, 0.15, painted(8, '#d8cdb0', { grimeAmt: 0.5 }), 1 / 2.6, 0, 0, -6.9));
  add(boxB(0.7, 1.0, 0.05, M('#9fb6d8', { emissive: '#7fa0d8', ei: 1.6 }), -0.15, 1.1, -6.82, { cast: false }));
  for (const x of [-0.5, -0.15, 0.2]) add(boxB(0.05, 1.0, 0.08, M('#e8e0cc'), x, 1.1, -6.78)); add(boxB(0.8, 0.06, 0.12, M('#e8e0cc'), -0.15, 1.05, -6.76));
  add(boxB(0.06, 1.0, 1.6, M('#5a3a22', { rough: 0.4 }), 0.35, 0, -5.9)); for (let z = -5.2; z > -6.7; z -= 0.15) add(boxB(0.03, 0.9, 0.03, M('#5a3a22'), 0.35, 0, z));
  const winLight = new THREE.RectAreaLight('#8ab0ff', 3.5, 0.7, 1.0); winLight.position.set(-0.15, 1.6, -6.75); winLight.lookAt(-0.15, 1.2, 0); add(winLight);
  // doors: 3B (right, ajar), 3C (right, far), 3A (left); brass numbers, mats
  const doorM = M(planks(211, { base: '#5a2f24', n: 5, vertical: true, nails: false }), { rough: 0.5 });
  const door3B = new THREE.Group(); door3B.position.set(0.72, 0, -1.25); add(door3B); // hinge at z -1.25, closes toward -z
  const leaf = boxB(0.05, 2.03, 0.9, doorM, 0, 0.01, -0.45); door3B.add(leaf);
  door3B.add(sph(0.03, M('#d6ae4a', { metal: 0.9, rough: 0.25 }), -0.04, 1.0, -0.82));
  door3B.add(plane(0.16, 0.12, M(signTex('3B', { w: 200, h: 150, bg: '#d6ae4a', fg: '#2a1c14', border: null, seed: 3, font: 'bold 110px DejaVu Serif' }), { metal: 0.6, rough: 0.3 }), -0.031, 1.62, -0.45, { rot: [0, -Math.PI / 2, 0] }));
  // the rent notices: two old yellowed ones, the third arrives on "third"
  const noticeTex = (n, col) => canvasTex('notice' + n, 256, 340, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#7a1f1f'; c.font = 'bold 44px DejaVu Sans'; c.textAlign = 'center'; c.fillText('RENT', w / 2, 70); c.font = 'bold 30px DejaVu Sans'; c.fillText('INCREASE', w / 2, 110); c.fillStyle = '#2a2a3a'; c.font = 'bold 60px DejaVu Sans'; c.fillText(['+10%', '+20%', '+40%'][n], w / 2, 200); for (let k = 0; k < 4; k++) c.fillRect(40, 240 + k * 20, 140 + (k * 37) % 40, 5); c.fillStyle = 'rgba(200,180,120,0.3)'; c.fillRect(w / 2 - 30, -5, 60, 26); c.fillRect(w / 2 - 30, h - 20, 60, 26); });
  const notices = [0, 1, 2].map(n => { const p = plane(0.24, 0.32, M(noticeTex(n, ['#e8d8a8', '#efe2b8', '#f8f4ea'][n]), { rough: 0.8, side: THREE.DoubleSide }), -0.032 - n * 0.002, 1.3 + n * 0.02, -0.45 + (n - 1) * 0.06, { rot: [0, -Math.PI / 2, (n - 1) * 0.12] }); door3B.add(p); return p; });
  add(boxB(0.05, 2.03, 0.9, doorM, 0.72, 0.01, -5.0)); add(plane(0.16, 0.12, M(signTex('3C', { w: 200, h: 150, bg: '#d6ae4a', fg: '#2a1c14', border: null, seed: 4, font: 'bold 110px DejaVu Serif' })), 0.69, 1.62, -5.0, { rot: [0, -Math.PI / 2, 0] }));
  add(boxB(0.05, 2.03, 0.9, doorM, -0.72, 0.01, -3.25)); add(plane(0.16, 0.12, M(signTex('3A', { w: 200, h: 150, bg: '#d6ae4a', fg: '#2a1c14', border: null, seed: 5, font: 'bold 110px DejaVu Serif' })), -0.69, 1.62, -3.25, { rot: [0, Math.PI / 2, 0] }));
  for (const [x, z] of [[0.5, -1.7], [-0.5, -3.25]]) add(boxB(0.32, 0.015, 0.6, M('#7a6a3a', { rough: 1 }), x, 0.006, z, { cast: false }));
  // inside flat 3B (seen through the gap): dark, a coat hook and his cardigan
  add(tbox(3, 2.6, 3, painted(9, '#3a3430'), 1, 2.3, 0, -1.7)).material.side = THREE.BackSide;
  // radiator with peeling paint
  const rad = new THREE.Group(); rad.position.set(-0.62, 0.12, -1.6); add(rad); for (let i = 0; i < 9; i++) rad.add(boxB(0.08, 0.6, 0.05, M('#d8d0c0', { rough: 0.5, metal: 0.2 }), 0, 0, i * 0.08));
  // the bare bulb on its flex (swings a little), the main light
  const bulbG = new THREE.Group(); bulbG.position.set(0, 2.5, -2.0); add(bulbG);
  bulbG.add(cyl(0.004, 0.004, 0.55, M('#222'), 0, -0.55, 0)); bulbG.add(cyl(0.025, 0.025, 0.05, M('#3a3a3a'), 0, -0.6, 0));
  const bulb = sph(0.045, M('#fff0c8', { emissive: '#ffd27a', ei: 7 }), 0, -0.66, 0, { cast: false }); bulbG.add(bulb);
  const bulbLight = new THREE.PointLight('#ffc878', 4.5, 7, 2); bulbLight.position.set(0, -0.68, 0); bulbLight.castShadow = true; bulbLight.shadow.mapSize.set(1024, 1024); bulbLight.shadow.bias = -0.004; bulbG.add(bulbLight);
  add(new THREE.HemisphereLight('#4a5a88', '#2a2030', 0.35));
  // dust motes in the bulb light
  const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.003, 5, 4), new THREE.MeshBasicMaterial({ color: '#ffe8c0' }), 80); motes.userData.fx = true; add(motes); const ms = []; for (let i = 0; i < 80; i++) ms.push([r(), r(), r()]); const mm = new THREE.Matrix4();
  const sunDir = new THREE.Vector3(0.1, 1, 0.2).normalize();
  const state = {}; const props = {};
  return { scene: S0, sunDir, practicals: [{ pos: new THREE.Vector3(0, 1.82, -2.0), color: '#ffc878', range: 2.6, amt: 0.55 }, { pos: new THREE.Vector3(-0.15, 1.6, -6.7), color: '#8ab0ff', range: 5, amt: 0.35 }], state, props,
    charLight: { key: '#ffd8a0', shade: '#4a5680', shadeAmt: 0.5, tint: '#ffcc88', tintAmt: 0.15 },
    update(t, f) {
      bulbG.rotation.z = Math.sin(t * 1.3) * 0.04; bulbG.rotation.x = Math.sin(t * 0.9) * 0.03; bulbLight.intensity = 4.5 * (1 + Math.sin(t * 37) * 0.02);
      for (let i = 0; i < 80; i++) { const [a, b, c] = ms[i]; mm.makeTranslation(-0.6 + a * 1.2 + Math.sin(t * 0.3 + c * 9) * 0.05, 0.6 + b * 1.6 + Math.sin(t * 0.2 + a * 7) * 0.05, -1.2 - c * 1.6); motes.setMatrixAt(i, mm); } motes.instanceMatrix.needsUpdate = true;
    },
    shot13(f, land, next, camera) {
      const third = Math.round(32.40 * 30); const tapeK = E.outBack(clamp((f - third + 3) / 6)); const reach = E.inOutSine(clamp((f - land) / 30));
      door3B.rotation.y = -0.2; // ajar: he peeks through the crack
      notices[2].visible = f > third - 14; notices[2].position.x = -0.032 - 0.004 - (1 - tapeK) * 0.12;
      return {
        cam: camera(f, land, next, { pos: [-0.45, 1.5, 0.9], tgt: [0.35, 1.25, -2.4], fov: 52 }, { pos: [0.0, -0.5, 1.2], tgt: [0, 0, 0], fov: 10 }, { pos: [0.1, 0, -0.8] }),
        chars: {
          crimp: { pos: [0.12, 0, -1.55], face: [0.9, -1.75], pose: yaw => { const d = Math.sin(yaw) >= 0 ? 1 : -1; return { expr: f > third ? { smug: 1 } : { smug: 0.6, neutral: 0.4 }, blink: blink(f, 41), headBounce: f > third ? nod(f, third + 2, { depth: 0.1 }) : undefined,
            armR: { target: [d * lerp(0.2, 0.45, reach), lerp(1.0, 1.32, reach)], hand: f > third - 2 ? 'open' : 'dot' }, armL: { target: [d * 0.22, 1.12], hand: 'dot', holds: { type: 'custom', draw: (ctx, h) => { ctx.save(); ctx.strokeStyle = '#2a1c14'; ctx.lineWidth = 0.008; ctx.fillStyle = '#e8e0c8'; ctx.beginPath(); ctx.arc(h[0], -h[1], 0.045, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#7a6a4a'; ctx.beginPath(); ctx.arc(h[0], -h[1], 0.02, 0, 7); ctx.fill(); ctx.restore(); } } }, look: [d * 0.5, 0.1] }; } },
          ned: { pos: [0.93, 0, -2.02], face: [0.0, -1.2], pose: () => ({ expr: f > third + 3 ? { scared: 0.8, sad: 0.2 } : { scared: 0.4, sad: 0.6 }, blink: blink(f, 11), sweat: f > third ? clamp((f - third) / 40) : 0, headBounce: bounce(f, third + 3, { h: 0.1, rebounds: 1 }), armL: { target: [-0.2, 1.3], hand: 'open' }, look: [-0.5, -0.1] }) },
        },
        opts: { focus: 2.6, focusRange: 4, exposure: 1.05, grade: { sat: 0.92, tint: [0.92, 0.97, 1.1], vig: 0.55, bottom: 0.6 } },
      };
    },
  };
}
