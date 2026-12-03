// quick framing helper: node proj.mjs '{"pos":[..],"tgt":[..],"fov":50}' name:x,y,z,h ...  -> screen x/y (0..1) of feet, eyes, head top
import * as THREE from './node_modules/three/build/three.module.js';
const c = JSON.parse(process.argv[2]);
export function aim(sub, pos, fov, sx = 0.5, sy = 0.38) { const S = new THREE.Vector3(...sub), P = new THREE.Vector3(...pos); const d = S.clone().sub(P); const dist = d.length(); const fwd = d.normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize(); const up = new THREE.Vector3().crossVectors(right, fwd); const th = Math.tan(fov * Math.PI / 360), tw = th * 1080 / 1920;
  return S.sub(right.multiplyScalar((2 * sx - 1) * tw * dist)).sub(up.multiplyScalar((1 - 2 * sy) * th * dist)).toArray().map(v => +v.toFixed(2)); }
if (c.aim) { c.tgt = aim(c.aim.slice(0, 3), c.pos, c.fov, c.aim[3], c.aim[4]); console.log('tgt', JSON.stringify(c.tgt)); } const cam = new THREE.PerspectiveCamera(c.fov, 1080 / 1920, 0.05, 2000);
cam.position.set(...c.pos); if (c.up) cam.up.set(...c.up); cam.lookAt(...c.tgt); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
const sp = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return [((v.x + 1) / 2).toFixed(2), ((1 - v.y) / 2).toFixed(2), v.z < 1 ? '' : 'BEHIND']; };
for (const a of process.argv.slice(3)) { const [n, s] = a.split(':'); const [x, y, z, h = 1.7] = s.split(',').map(Number);
  console.log(n.padEnd(8), 'feet', sp(x, y, z).join(' '), ' eyes', sp(x, y + h * 0.84, z).join(' '), ' top', sp(x, y + h * 1.02, z).join(' ')); }
