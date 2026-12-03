// Curtain-wall facade shader shared by the tower and the city: glass panes, mullions, spandrel bands, roofs,
// and lit windows at night. Coordinates come from the UV (metres along the facade, metres up) or from world space.
import * as THREE from 'three';
export const FU = { uNight: { value: 0 }, uFlash: { value: 0 } };
const HASH = `float fh(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }`;
export function facadeMaterial({ glass = '#2e5468', frame = '#c9ced6', span = '#3c4650', roof = '#7a7c80', bay = 3.0, floor = 4.2, lit = 0.55, world = false, instanced = false, glassMetal = 0.75 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, metalness: 0.2 });
  const u = { uGlass: { value: new THREE.Color(glass) }, uFrame: { value: new THREE.Color(frame) }, uSpan: { value: new THREE.Color(span) }, uRoof: { value: new THREE.Color(roof) },
    uBay: { value: bay }, uFloorH: { value: floor }, uLit: { value: lit }, uGM: { value: glassMetal } };
  m.userData.u = u;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u, FU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      varying vec2 vF; varying vec3 vNW; varying vec3 vTint; varying float vSeed;
      ${instanced ? 'attribute vec3 aTint; attribute float aSeed;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec4 wq = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          wq = instanceMatrix * wq;
        #endif
        wq = modelMatrix * wq; vec3 nw = normalize(mat3(modelMatrix) * normal); vNW = nw;
        ${world ? 'vF = vec2(abs(nw.x) > .5 ? wq.z : wq.x, wq.y);' : 'vF = uv;'}
        ${instanced ? 'vTint = aTint; vSeed = aSeed;' : 'vTint = vec3(1.); vSeed = 0.;'} }`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vF; varying vec3 vNW; varying vec3 vTint; varying float vSeed; float isGlass; float isLit;
      uniform vec3 uGlass, uFrame, uSpan, uRoof; uniform float uBay, uFloorH, uLit, uNight, uGM, uFlash; ${HASH}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec2 cell = floor(vF / vec2(uBay, uFloorH)); vec2 fr = fract(vF / vec2(uBay, uFloorH));
        float roofF = step(.6, vNW.y);
        float mull = 1. - step(.06, fr.x) * step(fr.x, .94); float span = (1. - step(.27, fr.y)) * (1. - mull);
        float h = fh(cell + vSeed * 17.31);
        vec3 g = uGlass * (.8 + .4 * h); vec3 c = mix(g, uFrame, mull); c = mix(c, uSpan, span);
        float blind = step(.72, fh(cell * 1.7 + 9.1 + vSeed)) * step(.6, fr.y);           // some windows have their blinds half down
        c = mix(c, uFrame * .8, blind * (1. - mull) * .6);
        c *= vTint; c = mix(c, uRoof * (.85 + .3 * fh(floor(vF * .5))), roofF);
        diffuseColor.rgb = c; isGlass = (1. - mull) * (1. - span) * (1. - roofF) * (1. - blind * .6);
        isLit = step(1. - uLit, fh(cell * 1.37 + 3.1 + vSeed * 5.)); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor = mix(.55, .07, isGlass);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
      metalnessFactor = mix(.25, uGM, isGlass);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { float warm = fh(floor(vF / vec2(uBay, uFloorH)) + 2.2); vec3 lc = mix(vec3(1., .78, .48), vec3(.85, .92, 1.), step(.7, warm));
        totalEmissiveRadiance += isGlass * isLit * uNight * lc * (1.1 + .5 * warm); }`);
  };
  return m;
}
