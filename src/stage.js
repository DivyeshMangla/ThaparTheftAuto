// Some browsers (Firefox, Zen) can only prepare surfaces one at a time, about 0.4 s each, freezing the page. So the surfaces that fill most of the
// view get their full finish first; the others start with a simple stand-in of the same colour and switch over later, when a short pause is least noticeable.
import * as T from 'three';
import { BOUNCE, SKY, U } from './shaders.js';

const MAX = 300, A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), M = new T.Matrix4(), Q = new T.Quaternion();
/* up to MAX sample points of a mesh: x, y, z, area */
function sample(o) {
  const out = [], g = o.geometry, p = g.attributes.position;
  if (o.isInstancedMesh) {
    if (!g.boundingBox) g.computeBoundingBox(); const s = g.boundingBox.getSize(new T.Vector3()), n = o.count, step = Math.max(1, Math.ceil(n / MAX));
    for (let i = 0; i < n; i += step) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld).decompose(A, Q, B); const e = [s.x * B.x, s.y * B.y, s.z * B.z].map(Math.abs).sort((a, b) => b - a); out.push(A.x, A.y, A.z, e[0] * e[1] * step); }
  } else {
    const ix = g.index, n = (ix ? ix.count : p.count) / 3, step = Math.max(1, Math.ceil(n / MAX)), at = (v, i) => v.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(o.matrixWorld);
    for (let i = 0; i + 1 <= n; i += step) { at(A, i * 3); at(B, i * 3 + 1); at(C, i * 3 + 2); const x = (A.x + B.x + C.x) / 3, y = (A.y + B.y + C.y) / 3, z = (A.z + B.z + C.z) / 3; out.push(x, y, z, B.sub(A).cross(C.sub(A)).length() / 2 * step); }
  }
  return out;
}

export function stage(R, sc, rt) {
  const groups = new Map(), plain = new Map(), P = new T.Vector3(1e9, 0, 0), D = new T.Vector3(), from = new T.Vector3(1e9, 0, 0), dir = new T.Vector3();
  const simple = (m) => {
    // Canvas signs already contain their artwork. Keep it visible during shader preparation.
    const cut = m.alphaTest > 0 || m.transparent || m.map?.isCanvasTexture, k = [m.color.getHex(), cut && m.map?.uuid, cut && m.alphaMap?.uuid, m.alphaTest, m.side, m.transparent, m.opacity, m.vertexColors, m.depthWrite, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits].join();
    if (!plain.has(k)) {
      const b = new T.MeshBasicMaterial({ color: m.color, map: cut ? m.map : null, alphaMap: cut ? m.alphaMap : null, alphaTest: m.alphaTest, side: m.side, transparent: m.transparent, opacity: m.opacity, vertexColors: m.vertexColors, depthWrite: m.depthWrite, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
      b.onBeforeCompile = (s) => { // sun and sky light only: no shadows or reflections
        s.uniforms.uSunD = U.uSunD; s.vertexShader = s.vertexShader.replace('void main() {', 'varying vec3 vAt;\nvoid main() {').replace('#include <project_vertex>', '#include <project_vertex>\nvAt=mvPosition.xyz;');
        s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying vec3 vAt;uniform vec3 uSunD;\nvoid main() {').replace('#include <opaque_fragment>', `{vec3 n=transpose(mat3(viewMatrix))*normalize(cross(dFdx(vAt),dFdy(vAt)));outgoingLight*=(vec3(17.,15.3,12.8)*max(0.,dot(n,uSunD))+${SKY}*(.5+.5*n.y)*1.25+${BOUNCE}*(.5-.5*n.y)*1.35)*.3183;}\n#include <opaque_fragment>`);
      }; b.customProgramCacheKey = () => 'plain'; plain.set(k, b);
    }
    return plain.get(k);
  };
  sc.updateMatrixWorld();
  sc.traverse((o) => {
    const m = o.material; if (!o.isMesh || Array.isArray(m) || !m?.isMeshStandardMaterial) return;
    const a = o.geometry.attributes, k = [m.uuid, o.isInstancedMesh, !!o.instanceColor, o.receiveShadow, !!a.color, !!a.tangent, !!a.normal, !!a.uv].join(); // one program each
    let g = groups.get(k); if (!g) groups.set(k, (g = { k, m, L: [], v: 0 })); g.L.push({ o, p: o.isInstancedMesh && !o.frustumCulled ? null : sample(o) }); o.material = simple(m);
  });
  // how much of the view each surface fills, looking this way; things behind count a little
  const rank = (cam) => {
    cam.updateMatrixWorld(); P.setFromMatrixPosition(cam.matrixWorld); cam.getWorldDirection(D); if (P.distanceTo(from) < 25 && D.dot(dir) > 0.8) return; from.copy(P); dir.copy(D);
    for (const g of groups.values()) { g.v = 0; for (const { o, p: kept } of g.L) { const p = kept || sample(o); for (let i = 0; i < p.length; i += 4) { const x = p[i] - P.x, y = p[i + 1] - P.y, z = p[i + 2] - P.z, d2 = Math.max(9, x * x + y * y + z * z); g.v += (Math.min(p[i + 3], d2) / d2) * ((x * D.x + y * D.y + z * D.z) / Math.sqrt(d2) > 0.6 ? 1 : 0.03); } } }
  };
  // finish the surface that matters most from where the camera stands; returns how many are left
  const next = (cam) => {
    if (!groups.size) return 0; rank(cam); let best = null; for (const g of groups.values()) if (!best || g.v > best.v) best = g;
    const was = R.getRenderTarget(); R.setRenderTarget(rt); for (const { o } of best.L) { o.material = best.m; R.compile(o, cam, sc); } R.setRenderTarget(was);
    for (const p of R.properties.get(best.m).programs?.values() || []) p.getUniforms(); // waits for it
    groups.delete(best.k); return groups.size;
  };
  return { next, get left() { return groups.size; }, share(cam) { rank(cam); let a = 0; for (const g of groups.values()) a += g.v; return a; } };
}
