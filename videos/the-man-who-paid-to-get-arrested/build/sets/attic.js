// The smaller room: an attic under sloping beams at sunset (shot 20).
// Room x -1.6..1.6, z -1.4..1.4; roof slopes down to 1.0 m at both sides, ridge 2.6 m. Round window on the end wall (z = -1.4).
import * as THREE from 'three';
import { M, mesh, box, boxB, cyl, sph, tbox, signTex, plane } from '../lib/build.js';
import { planks, painted, canvasTex, rng, strokes, knit, leatherTex } from '../lib/paint.js';
import { K, E, S, clamp, lerp, bounce, blink, nod } from '../lib/anim.js';

export function buildAttic() {
  const S0 = new THREE.Scene(); S0.background = new THREE.Color('#1a1020'); const add = (...o) => { o.forEach(x => S0.add(x)); return o[0]; }; const r = rng(717);
  const fl = planks(301, { base: '#9a6a3a', n: 8 }); fl.repeat.set(3.2 / 1.6, 2.8 / 1.6);
  add(mesh(new THREE.PlaneGeometry(3.4, 3.0), M(fl, { rough: 0.6 }), 0, 0, 0, { rot: [-Math.PI / 2, 0, 0], cast: false }));
  // sloping roof planes (closed), exposed beams, knee walls
  const roofIn = planks(302, { base: '#b08a5a', n: 10, nails: true }); roofIn.repeat.set(2, 2);
  for (const sd of [-1, 1]) { const g = mesh(new THREE.PlaneGeometry(2.2, 3.2), M(roofIn, { rough: 0.8, side: THREE.DoubleSide }), sd * 0.85, 1.8, 0); g.rotation.set(0, sd * Math.PI / 2, 0); g.rotateX(-(Math.PI / 2 - 0.82)); g.position.set(sd * 0.85, 1.82, 0); add(g); }
  for (const sd of [-1, 1]) add(boxB(0.12, 1.0, 3.0, M(painted(310, '#e6d8b8')), sd * 1.62, 0, 0));
  for (let z = -1.2; z <= 1.21; z += 0.6) for (const sd of [-1, 1]) { const b = box(0.1, 2.25, 0.12, M('#6b4325', { rough: 0.6 }), sd * 0.8, 1.83, z); b.rotation.z = sd * 0.75; add(b); }
  add(boxB(0.14, 0.14, 3.0, M('#5a3518', { rough: 0.6 }), 0, 2.55, 0)); // ridge beam
  // end walls; the round window with deep orange sunset beyond
  const endW = painted(311, '#e6d8b8', { grimeAmt: 0.2 });
  const shp = new THREE.Shape(); shp.moveTo(-1.7, 0); shp.lineTo(1.7, 0); shp.lineTo(1.7, 1.0); shp.lineTo(0, 2.7); shp.lineTo(-1.7, 1.0); shp.closePath(); const hole = new THREE.Path(); hole.absarc(0.0, 1.55, 0.42, 0, Math.PI * 2, true); shp.holes.push(hole);
  const endG = new THREE.ExtrudeGeometry(shp, { depth: 0.15, bevelEnabled: false }); endG.computeVertexNormals();
  const endMesh = add(new THREE.Mesh(endG, M(endW, { rough: 0.9 }))); endMesh.position.set(0, 0, -1.55); endMesh.castShadow = endMesh.receiveShadow = true;
  const endMesh2 = add(new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-1.7, 0); s.lineTo(1.7, 0); s.lineTo(1.7, 1.0); s.lineTo(0, 2.7); s.lineTo(-1.7, 1.0); s.closePath(); return s; })(), { depth: 0.15, bevelEnabled: false }), M(endW, { rough: 0.9 }))); endMesh2.position.set(0, 0, 1.4); endMesh2.castShadow = endMesh2.receiveShadow = true;
  add(mesh(new THREE.TorusGeometry(0.43, 0.05, 10, 40), M('#efe8d6', { rough: 0.5 }), 0, 1.55, -1.38)); add(box(0.86, 0.04, 0.04, M('#efe8d6'), 0, 1.55, -1.4)); add(box(0.04, 0.86, 0.04, M('#efe8d6'), 0, 1.55, -1.4));
  // sunset sky beyond the window: deep orange into violet, lit clouds, rooftops silhouetted (not drawn)
  const skyT = canvasTex('sunsetSky', 512, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a2466'); g.addColorStop(0.45, '#c8503a'); g.addColorStop(0.7, '#ff8a2a'); g.addColorStop(1, '#ffc060'); c.fillStyle = g; c.fillRect(0, 0, w, h); const rr = rng(4); for (let i = 0; i < 40; i++) { const x = rr() * w, y = h * (0.25 + rr() * 0.35); const gr = c.createRadialGradient(x, y, 2, x, y, 40 + rr() * 50); gr.addColorStop(0, 'rgba(255,170,110,0.55)'); gr.addColorStop(1, 'rgba(120,60,90,0)'); c.fillStyle = gr; c.fillRect(x - 90, y - 90, 180, 180); } const sun = c.createRadialGradient(w * 0.42, h * 0.74, 4, w * 0.42, h * 0.74, 70); sun.addColorStop(0, '#fff2c0'); sun.addColorStop(0.3, '#ffd070'); sun.addColorStop(1, 'rgba(255,160,60,0)'); c.fillStyle = sun; c.fillRect(0, 0, w, h); c.fillStyle = '#2a1830'; for (let i = 0; i < 9; i++) { const bx = i * 60 - 10, bh = 40 + rr() * 60; c.fillRect(bx, h - bh, 56, bh); c.beginPath(); c.moveTo(bx - 4, h - bh); c.lineTo(bx + 28, h - bh - 30); c.lineTo(bx + 60, h - bh); c.fill(); } });
  add(plane(3, 3, M(skyT, { emissive: '#ffffff', emissiveMap: null, ei: 0 }), 0, 1.5, -4.0)).material = new THREE.MeshBasicMaterial({ map: skyT });
  // the narrow bed (suitcase fits exactly underneath), quilt, pillow; hook with his cardigan; jar with a cutting; a crate table
  const bed = new THREE.Group(); bed.position.set(0.55, 0, 0.1); add(bed); const bw = M(planks(320, { base: '#7a4a24', n: 2 }), { rough: 0.5 });
  bed.add(boxB(0.82, 0.06, 1.95, bw, 0, 0.3, 0)); for (const [x, z] of [[-0.38, -0.92], [0.38, -0.92], [-0.38, 0.92], [0.38, 0.92]]) bed.add(boxB(0.06, 0.3, 0.06, bw, x, 0, z)); bed.add(boxB(0.82, 0.55, 0.06, bw, 0, 0.3, -0.97));
  bed.add(boxB(0.78, 0.14, 1.9, M('#efe8d8', { rough: 1 }), 0, 0.36, 0)); bed.add(boxB(0.8, 0.06, 1.2, M(knit(5, '#3a6a8a'), { rough: 1 }), 0, 0.5, 0.33)); bed.add(boxB(0.5, 0.12, 0.3, M('#f6f2e6', { rough: 1 }), 0, 0.5, -0.75));
  const suit = new THREE.Group(); add(suit); // the suitcase slides under the bed (0.62 x 0.42 x 0.2 lying flat: 0.2 tall < 0.3 clearance)
  const leather = leatherTex(); suit.add(boxB(0.62, 0.2, 0.42, M(leather, { rough: 0.6 }), 0, 0, 0)); for (const x of [-0.18, 0.18]) suit.add(boxB(0.04, 0.205, 0.425, M('#6b4321'), x, -0.002, 0));
  add(boxB(0.36, 0.38, 0.34, M(planks(330, { base: '#c8a46a', n: 3 })), -0.6, 0, -0.9)); add(cyl(0.05, 0.045, 0.14, M('#cfe6e8', { rough: 0.05, transparent: true, opacity: 0.6 }), -0.65, 0.38, -0.9));
  for (let i = 0; i < 4; i++) { const lf = sph(0.04, M('#4f8f3f'), -0.65 + Math.cos(i * 1.6) * 0.04, 0.6 + i * 0.03, -0.9 + Math.sin(i * 1.6) * 0.04); lf.scale.set(1.4, 0.3, 0.7); add(lf); }
  add(cyl(0.012, 0.012, 0.1, M('#6b4325'), -1.45, 1.6, 0.4, { rot: [0, 0, Math.PI / 2] })); const cg = add(mesh(new THREE.CylinderGeometry(0.1, 0.22, 0.6, 10, 1, true), M('#dcaa33', { rough: 0.9, side: THREE.DoubleSide }), -1.38, 1.3, 0.4));
  const candle = add(cyl(0.025, 0.025, 0.12, M('#f6efdc'), -0.6, 0.38, -0.78)); const flame = add(sph(0.015, M('#ffd27a', { emissive: '#ffb040', ei: 8 }), -0.6, 0.52, -0.78, { cast: false })); flame.scale.y = 1.8;
  // light: the low sunset sun through the round window (warm beam), cool violet sky fill, candle
  const sunDir = new THREE.Vector3(0.18, 0.12, -1).normalize(); // toward the sun: low, behind the window
  const sun = new THREE.DirectionalLight('#ff9a4a', 5.0); sun.position.copy(sunDir).multiplyScalar(10); sun.target.position.set(0, 0.5, 0.5); add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 1, far: 20 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -0.001; sun.shadow.normalBias = 0.02;
  add(new THREE.HemisphereLight('#6a5aaa', '#4a2a30', 0.9));
  const fill = new THREE.RectAreaLight('#ff9a5a', 1.4, 0.8, 0.8); fill.position.set(0, 1.55, -1.3); fill.lookAt(0, 0.8, 1); add(fill);
  const candleL = new THREE.PointLight('#ffb050', 0.5, 2, 2); candleL.position.set(-0.6, 0.6, -0.7); add(candleL);
  // dusty sunbeam through the round window
  const beamMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 vW; varying vec2 vUv; void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: 'uniform float t; varying vec3 vW; varying vec2 vUv; void main(){ float r = length(vUv-0.5)*2.; float a = smoothstep(1.0,0.4,r)*0.06*(0.8+0.2*sin(vW.x*4.+t)); gl_FragColor=vec4(vec3(1.,0.62,0.32)*a,1.); }' });
  const beam = add(mesh(new THREE.CylinderGeometry(0.4, 0.55, 3.2, 24, 1, true), beamMat, 0, 0, 0, { cast: false })); beam.userData.fx = true; beam.position.set(-0.25, 1.15, 0.1); beam.lookAt(-0.25 + sunDir.x, 1.15 + sunDir.y, 0.1 + sunDir.z); beam.rotateX(Math.PI / 2);
  const motes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.003, 5, 4), new THREE.MeshBasicMaterial({ color: '#ffd8a0' }), 120); motes.userData.fx = true; add(motes); const ms = []; for (let i = 0; i < 120; i++) ms.push([r(), r(), r()]); const mm = new THREE.Matrix4();
  const state = {}; const props = {};
  const sunsetLight = { key: '#ffb070', shade: '#5a4a8a', shadeAmt: 0.45, tint: '#ff9a5a', tintAmt: 0.16, rims: [] };
  return { scene: S0, sunDir, practicals: [{ pos: new THREE.Vector3(0, 1.55, -1.4), color: '#ffbd78', range: 3.2, amt: 0.55 }, { pos: new THREE.Vector3(-0.6, 0.55, -0.78), color: '#ffb050', range: 1.0, amt: 0.3 }], state, props, charLight: sunsetLight,
    update(t) { flame.scale.y = 1.8 + Math.sin(t * 13) * 0.25; candleL.intensity = 0.5 + Math.sin(t * 17) * 0.08; beamMat.uniforms.t.value = t; cg.rotation.y = Math.sin(t * 0.5) * 0.02;
      for (let i = 0; i < 120; i++) { const [a, b, c] = ms[i]; mm.makeTranslation(-0.6 + a * 0.9 + Math.sin(t * 0.3 + c * 9) * 0.05, 0.6 + b * 1.2 + Math.sin(t * 0.2 + a * 7) * 0.05, -1.2 + c * 2.2); motes.setMatrixAt(i, mm); } motes.instanceMatrix.needsUpdate = true; },
    // 20: "He leaves, rents a smaller room, and keeps the pen."
    shot20(f, land, next, camera) {
      const slideStart = Math.round(48.70 * 30) - 2, slid = Math.round(49.36 * 30) + 4, click = Math.round(50.50 * 30);
      const sk = E.outCubic(clamp((f - slideStart) / (slid - slideStart)));
      suit.position.set(lerp(-0.3, 0.55, sk), 0.0, 0.4); suit.rotation.y = 0;
      const sitK = E.inOutSine(clamp((f - slid) / 12));
      return {
        cam: camera(f, land, next, { pos: [-0.35, 1.15, 1.25], tgt: [0.28, 1.02, -0.65], fov: 58 }, { pos: [-0.2, 0.9, -0.1], tgt: [0, 0.6, 0], fov: 10 }, {}, { push: [click - 6, click + 30, 0.14] }),
        chars: { ned: { pos: [0.22, 0, -0.2], face: [-0.3, 1.5], pose: yaw => ({ sit: sitK > 0.5 ? 'chair' : undefined, seatH: 0.42, hipY: sitK > 0 && sitK <= 0.5 ? lerp(0.68, 0.48, sitK * 2) : undefined, lean: f < slid ? 0.3 : 0.05,
          expr: f > click - 2 ? { smug: 1 } : { happy: 0.5, neutral: 0.5 }, blink: blink(f, 11), headBounce: f > click ? bounce(f, click, { h: 0.07, rebounds: 1 }) : undefined,
          armR: f > slid ? { target: [0.2, 0.95 + (f > click - 6 ? 0.08 : 0)], hand: 'dot', holds: { type: 'pen', ang: -0.5, click: f > click && f < click + 4, chain: true } } : { target: [0.35, 0.35], hand: 'dot' }, armL: { target: [-0.2, 0.6] } }) } },
        opts: { focus: 1.6, focusRange: 3, exposure: 1.22, grade: { vig: 0.6, bottom: 0.62, sat: 1.1 } },
      };
    },
  };
}
