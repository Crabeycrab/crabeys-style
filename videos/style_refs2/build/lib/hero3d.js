// A 3D toon character in the look of the user's second reference clip (2026-12-11, "their characters are 3D as well"):
// real 3D bodies rendered with a hard 2-3 step toon ramp (flat light side, a lilac shadow side, a thin bright rim),
// a thick black outline from an inverted hull, a big round lavender-white head with the face DRAWN on it (half-lidded
// eyes, thick short brows, a small mouth, anime feeling symbols), a slim human body with long thin arms and natural
// four-finger hands, cloth in flat two-tone colours. Our own hero (style, not their character): a flame-shaped dark
// tuft, a red-orange tank top with a white band, grey joggers, white sneakers, red sweatbands.
import * as THREE from 'three';

const ramp = (() => { const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
// toon material: base colour on the lit side, a tinted shade on the dark side (the clip's shadows lean lilac, never grey)
function toon(col, shade = '#8f86c6', k = 0.45) {
  const m = new THREE.MeshToonMaterial({ color: col, gradientMap: ramp });
  m.onBeforeCompile = sh => { sh.uniforms.uShade = { value: new THREE.Color(shade) }; sh.uniforms.uK = { value: k };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uShade; uniform float uK;')
      .replace('#include <opaque_fragment>', `float lum = dot(outgoingLight, vec3(0.299,0.587,0.114)); float base = dot(diffuseColor.rgb, vec3(0.299,0.587,0.114)) + 1e-3;
        float lit = clamp(lum / base, 0.0, 1.6); vec3 shadeCol = diffuseColor.rgb * mix(vec3(1.0), uShade * 1.25, uK);
        outgoingLight = mix(shadeCol * 0.82, outgoingLight, smoothstep(0.45, 0.62, lit));
        #include <opaque_fragment>`); };
  return m;
}
const INKM = new THREE.MeshBasicMaterial({ color: '#141018', side: THREE.BackSide });
function inked(geo, mat, w = 0.012) {   // the mesh plus a black inverted hull a little bigger = a thick outline
  const g = new THREE.Group(); const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.userData.code = 0; g.add(m);
  const hull = new THREE.Mesh(geo, INKM); hull.userData.fx = true; hull.userData.hullW = w; hull.onBeforeRender = () => {};
  const p = geo.attributes.position, n = geo.attributes.normal, arr = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { arr[i * 3] = p.getX(i) + n.getX(i) * w; arr[i * 3 + 1] = p.getY(i) + n.getY(i) * w; arr[i * 3 + 2] = p.getZ(i) + n.getZ(i) * w; }
  const hg = geo.clone(); hg.setAttribute('position', new THREE.BufferAttribute(arr, 3)); hull.geometry = hg; g.add(hull); return g;
}
const SKIN = '#eeecf7', SKIN_SH = '#a89ed8';

// the face, painted on a canvas and wrapped on a shell just outside the head
function faceTex(e) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  const cx = 256, cy = 270, ink = '#120e16';   // the front of the head (+z) sits at u = 0.25 on three's sphere
  const L = (pts, w) => { x.strokeStyle = ink; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
  const E = { neutral: 'half', smug: 'half', tired: 'half', angry: 'angry', determined: 'angry', surprised: 'wide', scared: 'wide', happy: 'happy', sad: 'sad' }[e] || 'half';
  for (const s of [-1, 1]) {
    const ex = cx + s * 46, ey = cy;
    if (E === 'wide') { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(ex, ey, 17, 21, 0, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = ink; x.stroke(); x.fillStyle = ink; x.beginPath(); x.arc(ex, ey, 6, 0, 7); x.fill(); }
    else if (E === 'happy') L([[ex - 14, ey + 4], [ex, ey - 12], [ex + 14, ey + 4]], 7);
    else {
      x.fillStyle = ink; x.beginPath(); x.ellipse(ex, ey + 4, 11, 15, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex - 4, ey, 3.5, 0, 7); x.fill();
      const tilt = E === 'angry' ? s * 6 : E === 'sad' ? -s * 6 : 0; x.fillStyle = '#eeecf7'; x.beginPath(); x.moveTo(ex - 20, ey - 30); x.lineTo(ex + 20, ey - 30); x.lineTo(ex + 20, ey - 3 + tilt); x.lineTo(ex - 20, ey - 3 - tilt); x.fill();
      L([[ex - 18, ey - 3 - tilt], [ex + 18, ey - 3 + tilt]], 6);
    }
    const bt = { angry: 9, determined: 7, sad: -9 }[e] || 0; let by = ey - 34; if (e === 'smug' && s < 0) by -= 8;
    L([[ex - s * 18, by + bt], [ex + s * 15, by - bt * 0.6]], 9);
  }
  const my = cy + 52;
  if (E === 'angry') { x.fillStyle = '#fff'; x.fillRect(cx - 20, my - 6, 40, 16); x.lineWidth = 4; x.strokeStyle = ink; x.strokeRect(cx - 20, my - 6, 40, 16); for (const k of [-1, 0, 1]) L([[cx + k * 9, my - 6], [cx + k * 9, my + 10]], 2.5); L([[cx - 20, my + 2], [cx + 20, my + 2]], 2.5); }
  else if (E === 'wide') { x.fillStyle = '#7a1428'; x.beginPath(); x.ellipse(cx, my + 4, 8, 11, 0, 0, 7); x.fill(); x.lineWidth = 4; x.strokeStyle = ink; x.stroke(); }
  else if (E === 'happy') { x.fillStyle = '#7a1428'; x.beginPath(); x.moveTo(cx - 20, my - 4); x.quadraticCurveTo(cx, my + 26, cx + 20, my - 4); x.closePath(); x.fill(); x.lineWidth = 4; x.strokeStyle = ink; x.stroke(); }
  else if (e === 'smug') L([[cx - 10, my], [cx + 6, my + 5], [cx + 18, my - 5]], 5);
  else if (E === 'sad') L([[cx - 11, my + 4], [cx, my - 3], [cx + 11, my + 4]], 5);
  else L([[cx - 10, my], [cx + 10, my]], 5);
  if (['angry', 'happy', 'sad'].includes(E)) { x.fillStyle = 'rgba(255,160,186,0.75)'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 62, cy + 26, 16, 8, 0, 0, 7); x.fill(); } }
  if (E === 'angry') { x.strokeStyle = '#e02234'; x.lineWidth = 6; const vx = cx + 74, vy = cy - 74; for (const a of [0.8, 2.37, 3.93, 5.5]) { const px = vx + Math.cos(a) * 12, py = vy + Math.sin(a) * 12; x.beginPath(); x.moveTo(px + Math.cos(a + 1) * 8, py + Math.sin(a + 1) * 8); x.quadraticCurveTo(vx + Math.cos(a) * 4, vy + Math.sin(a) * 4, px + Math.cos(a - 1) * 8, py + Math.sin(a - 1) * 8); x.stroke(); } }
  if (E === 'wide') { x.fillStyle = '#a8e0ff'; x.strokeStyle = ink; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 92, cy - 70); x.quadraticCurveTo(cx - 80, cy - 46, cx - 92, cy - 40); x.quadraticCurveTo(cx - 104, cy - 46, cx - 92, cy - 70); x.fill(); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

export function buildHero() {
  const root = new THREE.Group(); const J = {};
  const skin = toon(SKIN, SKIN_SH, 0.55), shirt = toon('#e8562e', '#8a2a3a', 0.5), band = toon('#f6f2ea', '#b8a8c8', 0.5), pants = toon('#8a8e9c', '#4a4a6a', 0.5), shoe = toon('#f4f4f8', '#a8a8c8', 0.5), red = toon('#d8263a', '#7a1a3a', 0.5), dark = toon('#1c1820', '#000000', 0.2);
  const add = (p, o, pos) => { if (pos) o.position.set(...pos); p.add(o); return o; };
  // hips and legs
  const hips = add(root, new THREE.Group(), [0, 0.78, 0]); J.hips = hips;
  add(hips, inked(new THREE.CylinderGeometry(0.15, 0.14, 0.16, 24), pants, 0.01), [0, 0.02, 0]);
  for (const s of [-1, 1]) {
    const leg = add(hips, new THREE.Group(), [s * 0.075, 0, 0]); J['leg' + s] = leg;
    add(leg, inked(new THREE.CapsuleGeometry(0.078, 0.58, 6, 16), pants, 0.011), [0, -0.35, 0]);
    add(leg, inked(new THREE.CylinderGeometry(0.082, 0.082, 0.06, 20), pants, 0.009), [0, -0.655, 0]);
    const sh = inked(new THREE.CapsuleGeometry(0.075, 0.12, 6, 16), shoe, 0.012); sh.rotation.x = Math.PI / 2; sh.scale.set(1.05, 1, 0.85); add(leg, sh, [0, -0.73, 0.05]);
    add(leg, inked(new THREE.BoxGeometry(0.16, 0.025, 0.26), red, 0.006), [0, -0.79, 0.05]);
  }
  // torso: a slim chest that narrows to the waist (lathe), the tank top over it with a white band
  const prof = (k) => [[0.0, 0], [0.13 * k, 0], [0.128 * k, 0.1], [0.145 * k, 0.24], [0.18 * k, 0.36], [0.175 * k, 0.43], [0.09 * k, 0.48], [0.0, 0.49]].map(([r, y]) => new THREE.Vector2(r, y));
  const chest = add(root, new THREE.Group(), [0, 0.82, 0]); J.chest = chest;
  const tg = new THREE.LatheGeometry(prof(1.0), 32); tg.scale(1, 1, 0.72); add(chest, inked(tg, skin, 0.01));
  // the tank top: body up to the chest, a scooped neckline (skin and collarbones show above it), two straps over the shoulders
  const sg = new THREE.LatheGeometry([[0, -0.02], [0.142, -0.02], [0.137, 0.1], [0.154, 0.24], [0.188, 0.34], [0.12, 0.36], [0, 0.36]].map(([r, y]) => new THREE.Vector2(r, y)), 32); sg.scale(1, 1, 0.76); add(chest, inked(sg, shirt, 0.012));
  for (const s of [-1, 1]) { const st = new THREE.BoxGeometry(0.05, 0.13, 0.15); const m = inked(st, shirt, 0.008); m.rotation.z = s * 0.35; add(chest, m, [s * 0.11, 0.405, 0]); }
  for (const s of [-1, 1]) { const cb = new THREE.CylinderGeometry(0.006, 0.006, 0.1, 6); const m = new THREE.Mesh(cb, new THREE.MeshBasicMaterial({ color: '#2a2030' })); m.rotation.z = s * 1.35; m.position.set(s * 0.055, 0.448, 0.105); chest.add(m); }
  const bg = new THREE.CylinderGeometry(0.163, 0.152, 0.05, 32); bg.scale(1, 1, 0.75); add(chest, inked(bg, band, 0.006), [0, 0.15, 0]);
  // neck and head (the face shell carries the drawn features)
  add(chest, inked(new THREE.CylinderGeometry(0.042, 0.052, 0.1, 16), skin, 0.008), [0, 0.5, 0]);
  const head = add(chest, new THREE.Group(), [0, 0.7, 0]); J.head = head;
  const hg = new THREE.SphereGeometry(0.23, 48, 32); hg.scale(1, 0.98, 0.94); add(head, inked(hg, skin, 0.016));
  const fg = new THREE.SphereGeometry(0.2335, 48, 32); fg.scale(1, 0.98, 0.94); const fm = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false }); const face = new THREE.Mesh(fg, fm); face.userData.fx = true; head.add(face); J.face = face;
  // the signature tuft: a dark flame-shaped lick of hair
  const tuft = new THREE.Shape(); tuft.moveTo(-0.035, 0); tuft.quadraticCurveTo(-0.06, 0.1, 0.01, 0.15); tuft.quadraticCurveTo(-0.005, 0.09, 0.03, 0.085); tuft.quadraticCurveTo(0.06, 0.07, 0.035, 0);
  const tg2 = new THREE.ExtrudeGeometry(tuft, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2 }); tg2.translate(0, 0, -0.015); add(head, inked(tg2, dark, 0.01), [0, 0.2, 0]);
  // arms: shoulder -> elbow -> wrist, thin and long, sweatband, a hand with four fingers
  for (const s of [-1, 1]) {
    const sh = add(chest, new THREE.Group(), [s * 0.19, 0.4, 0]); J['sh' + s] = sh;
    add(sh, inked(new THREE.SphereGeometry(0.05, 20, 14), skin, 0.008));
    add(sh, inked(new THREE.CapsuleGeometry(0.043, 0.24, 6, 14), skin, 0.009), [0, -0.15, 0]);
    const el = add(sh, new THREE.Group(), [0, -0.3, 0]); J['el' + s] = el;
    add(el, inked(new THREE.CapsuleGeometry(0.038, 0.22, 6, 14), skin, 0.009), [0, -0.13, 0]);
    add(el, inked(new THREE.CylinderGeometry(0.043, 0.043, 0.05, 16), red, 0.007), [0, -0.22, 0]);
    const hand = add(el, new THREE.Group(), [0, -0.29, 0]); J['hand' + s] = hand;
    const palm = new THREE.SphereGeometry(0.045, 16, 12); palm.scale(0.7, 1.0, 1.1); add(hand, inked(palm, skin, 0.007), [0, -0.02, 0]);
    for (let k = 0; k < 4; k++) { const fgm = new THREE.CapsuleGeometry(0.011, 0.045, 4, 8); add(hand, inked(fgm, skin, 0.005), [0, -0.075, -0.027 + k * 0.018]); }
    const th = inked(new THREE.CapsuleGeometry(0.012, 0.03, 4, 8), skin, 0.005); th.rotation.x = 0.8; add(hand, th, [0.0, -0.03, 0.045]);
  }
  root.traverse(o => { if (o.isMesh && !o.userData.fx) o.castShadow = true; });
  const api = {
    root, J,
    expr(e) { const t = faceTex(e); fm.map = t; fm.needsUpdate = true; },
    // pose: angles in radians; arms 'down' | 'hip' | 'punch' | 'up' | 'point' | 'fold'
    pose({ armL = 'down', armR = 'down', headYaw = 0, headTilt = 0, lean = 0, step = 0 } = {}) {
      const A = { down: [0.0, 0.12, 0.1], hip: [0.25, 0.55, -1.6], punch: [-1.45, 0.1, 0.05], up: [-2.9, 0.2, 0.2], point: [-1.5, 0.55, 0.0], fold: [-0.3, -0.4, -1.9] };
      for (const [s, a] of [[-1, armL], [1, armR]]) { const [fx, out, bend] = A[a]; J['sh' + s].rotation.set(fx, 0, s * out); J['el' + s].rotation.set(bend < 0 ? bend : -bend * 0.3, 0, 0); }
      J.head.rotation.set(headTilt, headYaw, 0); J.chest.rotation.x = lean; J['leg-1'].rotation.x = step; J['leg1'].rotation.x = -step;
    },
  };
  api.expr('neutral'); api.pose(); return api;
}
