// Small building kit: walls by outline side, framed windows, loose sloping faces.
import * as T from 'three';
import { pieces } from './shaders.js';

export const pl = { k: 'pl' }, s1 = { s: 1 }, HP = Math.PI / 2;
export const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
export function kit(api, seed = 4211) {
  const { at, out, sc } = api; let sd = seed; const rn = () => ((sd = (sd * 48271) % 2147483647) / 2147483647);
  const put = (o, x) => (out[o] ||= []).push(...x);
  /* each side of an outline: u from its left end seen from outside, v outwards */
  const sides = (p) => { const A = p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), t = Math.sign(A); return p.map((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(t * (b[1] - a[1])) / L, (-t * (b[0] - a[0])) / L]; return { k: at(t > 0 ? b : a, Math.atan2(-n[0], n[1])), L, n, m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; }); };
  /* glass between u a..b and y y0..y1 with n panes and optional cross bars */
  const pane = (k, a, b, y0, y1, v, n = 2, o = {}) => { const m = (a + b) / 2, w = b - a, h = y1 - y0, f = o.f || '#e6e6e0', t = o.t || 0.055; k.B(m, (y0 + y1) / 2, v, w, h, 0.06, o.c || '#222b30', { k: o.k || 'g' }); if (o.cur) for (let i = 0; i < n; i++) if (rn() < 0.6) k.B(a + ((i + 0.5) * w) / n, (y0 + y1) / 2, v + 0.035, w / n - 0.08, h - 0.08, 0.01, o.cur, s1); for (let i = 0; i <= n; i++) k.B(a + (i * w) / n, (y0 + y1) / 2, v + 0.05, t, h, 0.06, f, s1); for (const y of [y0, y1, ...(o.bars || [])]) k.B(m, y, v + 0.05, w + 0.05, t, 0.06, f, s1); };
  const wall = (k, a, b, y0, y1, c, o = {}) => k.B((a + b) / 2, (y0 + y1) / 2, (o.v || 0) - 0.15, b - a, y1 - y0, 0.3, c, o.k ? { k: o.k } : pl);
  const Q = {}, quad = (c, ...p) => { const g = (Q[c] ||= []); for (const i of [0, 1, 2, 0, 2, 3]) g.push(...p[Math.min(i, p.length - 1)]); }, P3 = (k, u, y, v) => { const q = k.Q(u, v); return [q[0], y, q[1]]; };
  /* a gabled sheet roof over a rectangle of k: ridge along u */
  const gable = (k, u0, u1, v0, v1, y, rise, c, o = 0.5) => { const m = (v0 + v1) / 2; quad(c, P3(k, u0 - o, y + rise, m), P3(k, u1 + o, y + rise, m), P3(k, u1 + o, y, v1 + o), P3(k, u0 - o, y, v1 + o)); quad(c, P3(k, u0 - o, y + rise, m), P3(k, u1 + o, y + rise, m), P3(k, u1 + o, y, v0 - o), P3(k, u0 - o, y, v0 - o)); };
  const done = (name) => { for (const c in Q) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(Q[c], 3)); g.computeVertexNormals(); const m = new T.Mesh(g, pieces({ color: c, side: T.DoubleSide, roughness: 0.7 }, 'sheet')); m.castShadow = m.receiveShadow = true; m.name = name; sc.add(m); } };
  /* a wall seen from outside between two points of k */
  const seg = (k, u0, v0, u1, v1) => { const a = k.Q(u0, v0), b = k.Q(u1, v1); return { k: at(a, Math.atan2(b[1] - a[1], b[0] - a[0])), L: Math.hypot(u1 - u0, v1 - v0) }; };
  /* pierced screens that share one repeating picture: add(k, u0, u1, y0, y1, v), then build() */
  const jali = (size, draw, col, o = {}) => {
    const P = [], U = [], c = document.createElement('canvas'); c.width = c.height = 128; draw(c.getContext('2d'), 128); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
    return { add(k, u0, u1, y0, y1, v) { for (const d of o.flat ? [0] : [0, 0.08]) { const a = k.Q(u0, v - d), b = k.Q(u1, v - d), A = [a[0], y0, a[1]], B = [b[0], y0, b[1]], C = [b[0], y1, b[1]], D = [a[0], y1, a[1]], w = (u1 - u0) / size, h = (y1 - y0) / size; P.push(...A, ...B, ...C, ...A, ...C, ...D); U.push(0, 0, w, 0, w, h, 0, 0, w, h, 0, h); } },
      build(name) { if (!P.length) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.computeVertexNormals(); const m = new T.Mesh(g, pieces({ color: col, alphaMap: t, alphaTest: 0.5, side: T.DoubleSide }, 'prc')); m.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: t, alphaTest: 0.5, side: T.DoubleSide }); m.castShadow = m.receiveShadow = true; m.name = name; sc.add(m); } };
  };
  const box = (x0, x1, z0, z1, h) => api.solid(rect(x0, x1, z0, z1), h);
  return { rn, put, sides, pane, wall, quad, P3, gable, done, box, rect, seg, jali };
}
