// Five places built by hand from photos and satellite pictures: main building, main gate, G Block, library entrance, Kravings.
// Sizes were worked out from the photos (known camera spot and lens) and checked against the satellite picture. Photos are never used as textures.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { pieces } from './shaders.js';
import { buildTwins } from './agira.js';
import { buildAcademic } from './academic.js';
import { buildCentral } from './central.js';
import { buildBlocks } from './blocks.js';
import { buildHalls } from './halls.js';
import { buildCourts } from './courts.js';
import { buildOAT } from './oat.js';
import { buildTAN } from './tan.js';
import { buildCOS } from './cos.js';
import { buildAnantam } from './anantam.js';

const HP = Math.PI / 2;
/* walls these places draw themselves, so the general window pattern stays off them */
export const plainWall = { 39: (e) => (e.n[0] > 0.9 && e.L > 22) || (e.n[1] > 0.9 && e.a[0] > 58 && e.a[1] < 218 && e.a[1] > 214), 200: (e) => e.n[1] > 0.5 || Math.abs(e.n[0]) > 0.5, 34: (e) => e.n[0] < -0.2 };

/* Kravings has its doors at the back of a splayed recess */
export function kravingsPlan(p, edges) {
  const E = edges(p), i = E.findIndex((e) => e.n[0] < -0.9 && e.L > 15), e = E[i], m = e.L / 2, q = p.slice();
  q.splice(i + 1, 0, e.at(m - 3.2), e.at(m - 1.55, -2.6), e.at(m + 1.55, -2.6), e.at(m + 3.2)); return { p: q, e };
}

/* small helpers shared by the five */
function kit(api) {
  const { sc, out } = api, leaves = { ball: [], hedge: [] }, cars = [];
  const put = (g, m, name) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.name = name || 'landmark'; sc.add(o); return o; };
  /* a flat shape pushed along: s = [[across, up], …] */
  const slab = (k, s, u, v, t, mat, turn = 0) => { const g = new T.ExtrudeGeometry(new T.Shape(s.map((q) => new T.Vector2(...q))), { depth: t, bevelEnabled: false }); g.translate(0, 0, -t / 2); g.rotateY(turn); const q = k.Q(u, v); g.rotateY(-k.th); g.translate(q[0], 0, q[1]); return put(g, mat); };
  /* raised lettering laid out word by word between two points */
  const words = (k, str, u0, u1, y, v, h, o = {}) => {
    const c = document.createElement('canvas'), g = c.getContext('2d'), F = `${o.wt || 700} 100px ${o.font || 'Georgia,"Times New Roman",serif'}`; g.font = F; const sp = o.sp ?? 0; g.letterSpacing = sp + 'px'; const W = str.split(' '), ww = W.map((w) => g.measureText(w).width - sp), gap = 34 + sp, tot = ww.reduce((a, b) => a + b, 0) + gap * (W.length - 1), s = (u1 - u0) / tot; let x = u0;
    W.forEach((w, i) => { const L = ww[i] * s, d = (g2, cw, ch) => { g2.font = `${o.wt || 700} ${(100 * cw) / (ww[i] * 1.06)}px ${o.font || 'Georgia,"Times New Roman",serif'}`; g2.letterSpacing = (sp * cw) / (ww[i] * 1.06) + 'px'; g2.textAlign = 'left'; g2.textBaseline = 'alphabetic'; g2.fillText(w, cw * 0.028, ch * 0.8); };
      for (const [dz, col, dx] of o.flat ? [[0, o.fg, 0]] : [[0, o.edge || '#5d5a55', 0.012], [0.03, o.edge || '#5d5a55', 0.006], [0.055, o.fg || '#d9dadb', 0]]) k.T('', x + L / 2 + dx, y - dx, v + dz, L * 1.06, h * 1.5, { fg: col, draw: (a, b, e) => { a.fillStyle = col; d(a, b, e); }, ry: o.ry }); x += L + gap * s; });
  };
  /* a clear sheet with holes cut in it */
  const pierced = (k, u, y, v, w, h, draw, col, ry = 0) => { const c = document.createElement('canvas'); c.width = Math.round((w / h) * 512); c.height = 512; const g = c.getContext('2d'); draw(g, c.width, 512, 512 / h); const t = new T.CanvasTexture(c); t.anisotropy = 8; const m = pieces({ color: col, alphaMap: t, alphaTest: 0.5, side: T.DoubleSide }, 'prc'); for (const o of [0, 0.05, 0.1]) { const q = k.Q(u, v - o), e = put(new T.PlaneGeometry(w, h), m, 'jali'); e.position.set(q[0], y, q[1]); e.rotation.y = -k.th + ry; e.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: t, alphaTest: 0.5, side: T.DoubleSide }); } };
  /* window in a projecting frame: outer size w × h, centre at u, y */
  const win = (k, u, y, w, h, o = {}) => {
    const d = o.d ?? 0.28, t = o.t ?? 0.09, c = o.c || '#e6e4dd', v0 = o.v || 0, ry = o.ry || 0; k.B(u, y, v0 + 0.03, w - t, h - t, 0.05, '#12181b', { k: 'g' });
    for (const s of [-1, 1]) { k.B(u + (s * (w - t)) / 2, y, v0 + d / 2, t, h, d, c); k.B(u, y + (s * (h - t)) / 2, v0 + d / 2 + (s < 0 ? 0.05 : 0), w + (s < 0 ? 0.1 : 0), t, d + (s < 0 ? 0.1 : 0), c); }
    const n = o.n ?? 2; for (let i = 1; i < n; i++) k.B(u - w / 2 + (i * w) / n, y, v0 + 0.08, 0.05, h - t, 0.05, o.f || '#d8d5cb', { s: 1 }); if (o.bar) k.B(u, y + h * (o.bar - 0.5), v0 + 0.08, w - t, 0.05, 0.05, o.f || '#d8d5cb', { s: 1 }); if (o.curtain) k.B(u - w * 0.22, y, v0 + 0.055, w * 0.38, h - 0.16, 0.02, o.curtain, { s: 1 }); void ry;
  };
  const acUnit = (k, u, y, v = 0.24) => { k.B(u, y, v, 0.86, 0.6, 0.34, '#d6d5cf'); k.C(u - 0.13, y, v + 0.175, 0.23, 0.02, '#3b3e41', { rx: HP, s: 1 }); k.C(u - 0.13, y, v + 0.19, 0.06, 0.02, '#c9c8c2', { rx: HP, s: 1 }); k.B(u, y - 0.36, v - 0.05, 0.7, 0.04, 0.4, '#55585a', { s: 1 }); };
  const car = (k, u, v, ry, c, kind = 0) => { cars.push([...k.Q(u, v), ry - k.th, c, kind]); const a = ry, w = 4.3, d = 1.8, cs = Math.cos(a), sn = Math.sin(a), P = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => k.Q(u + (x * cs + z * sn) / 2, v + (-x * sn + z * cs) / 2)); api.solid(P, 1.6); };
  const ball = (x, y, z, r, h = r) => leaves.ball.push([x, y, z, r, h]);
  const hedge = (x, z, w, h, d, ry, y = 0) => leaves.hedge.push([x, y, z, w, h, d, ry]);
  /* clipped cloud tree: a bent dark trunk and flat leafy cushions */
  const topiary = (x, z, s, pads) => { let p = [0, 0, 0]; for (const q of [[0.1, 0.45, 0.02], [-0.08, 0.95, 0.06]]) { const a = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...a); api.box(x + ((p[0] + q[0]) / 2) * s, ((p[1] + q[1]) / 2) * s, z + ((p[2] + q[2]) / 2) * s, 0.09 * s, L * s * 1.05, 0.09 * s, '#4a4037', 0, { k: 'c', rz: -Math.atan2(a[0], a[1]) }); p = q; }
    for (const [a, b, c, r, h] of pads) { const L = Math.hypot(a - p[0], b - p[1], c - p[2]), ry = -Math.atan2(c - p[2], a - p[0]), hz = Math.hypot(a - p[0], c - p[2]); api.box(x + ((a + p[0]) / 2) * s, ((b + p[1]) / 2) * s, z + ((c + p[2]) / 2) * s, 0.055 * s, L * s, 0.055 * s, '#4a4037', ry, { k: 'c', rz: -Math.atan2(hz, b - p[1]) }); ball(x + a * s, b * s, z + c * s, r * s, h * s); } };
  const pot = (k, u, v, y = 0, s = 1, c = '#d9d6ce') => { k.C(u, y + 0.17 * s, v, 0.17 * s, 0.34 * s, c); const q = k.Q(u, v); ball(q[0], y + 0.62 * s, q[1], 0.27 * s, 0.32 * s); };
  const lantern = (k, u, v, h = 3.3) => { k.B(u, 0.3, v, 0.42, 0.6, 0.42, '#b9b4a8'); k.C(u, h / 2 + 0.3, v, 0.045, h - 0.5, '#17191b'); k.C(u, h - 0.02, v, 0.09, 0.12, '#17191b'); k.B(u, h + 0.17, v, 0.26, 0.28, 0.26, '#efe6cf', { k: 'e2' }); k.B(u, h + 0.33, v, 0.52, 0.26, 0.52, '#c7b48a', { k: 'r' }); };

  const finish = () => {
    let sd = 991; const rn = () => ((sd = (sd * 48271) % 2147483647) / 2147483647);
    const leafy = (kind, N, size) => { const p = [], n = [], c = []; for (let i = 0; i < N; i++) { let q, m; if (kind === 'ball') { const y = rn() * 2 - 1, a = rn() * 6.283, r = Math.sqrt(1 - y * y); m = [Math.cos(a) * r, y, Math.sin(a) * r]; const k = 0.93 + rn() * 0.1; q = m.map((v) => v * k); } else { const f = rn(), a = rn() - 0.5, b = rn(), s = rn() < 0.5 ? -1 : 1, j = () => (rn() - 0.5) * 0.07; if (f < 0.4) { q = [a, 1 + j(), b - 0.5]; m = [0, 1, 0]; } else if (f < 0.86) { q = [a, b, s * (0.5 + j())]; m = [0, 0.25, s]; } else { q = [s * (0.5 + j()), b, a]; m = [s, 0.25, 0]; } }
      const t = [rn() - 0.5, rn() - 0.5, rn() - 0.5], b = [rn() - 0.5, rn() - 0.5, rn() - 0.5], L = (v) => { const l = Math.hypot(...v) || 1; return v.map((w) => (w / l) * size * (0.7 + rn() * 0.6)); }, T1 = L(t), B1 = L(b); for (const [x, y] of [[-1, 0], [0, -0.42], [1, 0], [-1, 0], [1, 0], [0, 0.42]]) p.push(...q.map((v, h) => v + T1[h] * x + B1[h] * y)); const g = 0.55 + rn() * 0.75, y = rn() < 0.12 ? 1.6 : 1; for (let h = 0; h < 6; h++) { n.push(m[0] + t[0] * 0.7, m[1] + t[1] * 0.7, m[2] + t[2] * 0.7); c.push(0.085 * g * y, 0.15 * g, 0.028 * g); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.normalizeNormals();
      const core = (kind === 'ball' ? new T.SphereGeometry(0.93, 14, 10) : new T.BoxGeometry(0.96, 0.96, 0.92).translate(0, 0.48, 0)).toNonIndexed(); core.deleteAttribute('uv'); core.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(core.attributes.position.count * 3).map((_, i) => [0.03, 0.058, 0.012][i % 3]), 3)); return mergeGeometries([g, core]); };
    const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), Z = new T.Vector3(), lm = () => pieces({ vertexColors: true, side: T.DoubleSide, roughness: 0.75 }, 'topi');
    const inst = (g, m, L, f, name) => { if (!L.length) return; const I = new T.InstancedMesh(g, m, L.length); L.forEach((q, i) => I.setMatrixAt(i, f(q))); I.castShadow = I.receiveShadow = true; I.name = name; I.computeBoundingSphere(); sc.add(I); return I; };
    inst(leafy('ball', 1900, 0.062), lm(), leaves.ball, ([x, y, z, r, h]) => M.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, x * 7, 0)), Z.set(r, h, r)), 'topiary');
    inst(leafy('hedge', 800, 0.045), lm(), leaves.hedge, ([x, y, z, w, h, d, ry]) => M.compose(P.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), Z.set(w, h, d)), 'hedge');
    /* cars: a rounded body, dark cabin glass, wheels and lights */
    for (const kind of [0, 1]) {
      const L = cars.filter((c) => c[4] === kind); if (!L.length) continue; const H = kind ? 1.5 : 1.68, parts = [], tint = [];
      const add = (g, c, body) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, k = new T.Color(c); g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(n * 3).map((_, i) => [k.r, k.g, k.b][i % 3]), 3)); (body ? tint : parts).push(g); };
      const ex = (s, w, bv = 0.05) => { const g = new T.ExtrudeGeometry(new T.Shape(s.map((q) => new T.Vector2(...q))), { depth: w - bv * 2, bevelThickness: bv, bevelSize: bv, bevelSegments: 3, steps: 1 }); g.translate(0, 0, -w / 2 + bv); return g; };
      const arch = (x) => Array.from({ length: 9 }, (_, i) => [x + Math.cos((i / 8) * Math.PI) * 0.4, 0.36 + Math.sin((i / 8) * Math.PI) * 0.4]);
      add(ex([[2.08, 0.36], ...arch(1.32), ...arch(-1.28), [-2.05, 0.36], [-2.1, 0.62], [-2.04, 0.96], [-1.9, 1.02], [0.95, 1.02], [1.75, 0.92], [2.05, 0.78], [2.12, 0.55]], 1.72, 0.07), '#fff', 1);
      add(ex([[-1.98, 0.98], [-1.78, H - 0.14], [-1.55, H - 0.05], [0.2, H - 0.05], [0.42, H - 0.12], [1.12, 0.98]], 1.5, 0.05), '#0d1114'); add(ex([[-1.82, H - 0.12], [-1.6, H], [0.15, H], [0.42, H - 0.1], [0.1, H - 0.06], [-1.55, H - 0.06]], 1.46, 0.03), '#fff', 1);
      for (const s of [-1, 1]) { for (const [a, b, w] of [[-0.52, -0.5, 0.07], [-1.5, -1.38, 0.1]]) { const g = new T.BoxGeometry(w, H - 1.05, 0.02); g.rotateZ((a - b) * 0.8); g.translate((a + b) / 2, (H + 0.95) / 2, s * 0.755); add(g, '#fff', 1); } for (const x of [1.32, -1.28]) { const w = new T.CylinderGeometry(0.335, 0.335, 0.22, 22); w.rotateX(HP); w.translate(x, 0.335, s * 0.76); add(w, '#121314'); const h = new T.CylinderGeometry(0.21, 0.21, 0.02, 14); h.rotateX(HP); h.translate(x, 0.335, s * 0.875); add(h, '#9a9da0'); } add(new T.BoxGeometry(0.16, 0.13, 0.4).translate(2.06, 0.76, s * 0.6), '#e9edf0'); add(new T.BoxGeometry(0.1, 0.3, 0.22).translate(-2.07, 0.88, s * 0.72), '#8e1512'); add(new T.BoxGeometry(0.16, 0.13, 0.17).translate(0.82, 1.06, s * 0.92), '#fff', 1); add(new T.BoxGeometry(2.3, 0.02, 0.015).translate(-0.2, 0.78, s * 0.865), '#4a4d50'); }
      add(new T.BoxGeometry(0.06, 0.22, 1.05).translate(2.13, 0.55, 0), '#17191b'); add(new T.BoxGeometry(0.05, 0.12, 0.48).translate(-2.15, 0.6, 0), '#ece9dc'); add(new T.BoxGeometry(3.7, 0.12, 1.55).translate(0, 0.3, 0), '#101112');
      const f = ([x, z, ry]) => M.compose(P.set(x, 0, z), Q.setFromEuler(E.set(0, ry, 0)), Z.set(1, 1, 1)); inst(mergeGeometries(parts), pieces({ vertexColors: true, roughness: 0.22 }, 'car'), L, f, 'cars'); const I = inst(mergeGeometries(tint), pieces({ vertexColors: true, roughness: 0.25, metalness: 0.15 }, 'car'), L, f, 'cars'), C = new T.Color(); L.forEach((q, i) => I.setColorAt(i, C.set(q[3])));
    }
  };
  void out; return { put, slab, words, pierced, win, acUnit, car, ball, hedge, topiary, pot, lantern, finish };
}

export function buildLandmarks(api) {
  const { at, box, solid, out, edges, pool, B, J, TURN, mats, kravE } = api, K = kit(api), gl = { k: 'g' }, floor = (k, u0, u1, v0, v1, h) => (out.floors ||= []).push({ p: [k.Q(u0, v0), k.Q(u1, v0), k.Q(u1, v1), k.Q(u0, v1)], h });
  const line = (P, f, step) => { let run = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step)); for (let j = 0; j < n; j++) f(a[0] + ((b[0] - a[0]) * (j + 0.5)) / n, a[1] + ((b[1] - a[1]) * (j + 0.5)) / n, L / n, -Math.atan2(b[1] - a[1], b[0] - a[0]), run++); } };
  const grow = (P, d) => P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] + ((b[1] - a[1]) / L) * d, p[1] - ((b[0] - a[0]) / L) * d]; });

  /* ───────── 1. main building ───────── u = east, v = south */
  {
    const k = at([0, 0]), F = 337.8, CR = '#e6dbb4', RD = '#8f5247', DR = '#7d4037', WH = '#e8e6de', H = 9.4;
    // hall in red Agra stone, with three carved wave lines under the coping
    k.B(230.4, 6.5, 331.5, 8.8, 13, 17, '#a06a5d', { k: 'ts' }); k.B(230.4, 13.1, 331.5, 9.1, 0.28, 17.3, DR);
    k.B(230.4, 11.72, 340.03, 8.8, 0.07, 0.1, DR); k.B(225.97, 11.72, 331.5, 0.1, 0.07, 17, DR);
    for (let j = 0; j < 3; j++) { for (let i = 0; i < 44; i++) { const u = 226.1 + i * 0.2, t = u * 2.05; k.B(u, 12.08 + j * 0.3 + Math.sin(t) * 0.1, 340.03, 0.215, 0.085, 0.1, '#8a4a3d', { rz: Math.atan(Math.cos(t) * 0.205) }); } for (let i = 0; i < 84; i++) { const v = 323.2 + i * 0.2, t = v * 2.05; k.B(225.97, 12.08 + j * 0.3 + Math.sin(t) * 0.1, v, 0.1, 0.085, 0.215, '#8a4a3d', { rx: -Math.atan(Math.cos(t) * 0.205) }); } }
    // one cream frame round three tall windows
    k.B(232.05, 9.75, 340.25, 5.5, 0.34, 0.6, CR); for (const u of [229.47, 231.32, 233.07]) k.B(u, 7.0, 340.25, 0.34, 5.3, 0.6, CR);
    for (const [u, w] of [[230.4, 1.5], [232.2, 1.42], [234.02, 1.56]]) { k.B(u, 7, 340.06, w, 5.2, 0.06, '#141c21', { k: 'g' }); for (let i = 1; i < 5; i++) k.B(u, 4.4 + i * 1.05, 340.12, w, 0.05, 0.06, '#2a2f31'); }
    // the pale marble fin, rising towards the front
    K.slab(k, [[323, 13.1], [323, 0], [341.5, 0], [341.5, 17], [335, 14.7]], 235.15, 0, 0.72, mats.marble(), -HP); k.S(235.15, 340.6, 0.72, 1.8, 6);
    k.C(235.15, 18.6, 336.4, 0.035, 7.2, '#a9aaa8'); k.C(235.15, 17.7, 341, 0.02, 1.5, '#a9aaa8'); for (const y of [14.1, 15.2]) { k.B(234.65, y, 337.6, 0.3, 0.5, 0.12, '#6b4a40'); for (const d of [-0.17, 0, 0.17]) k.C(234.5, y + d, 337.6, 0.09, 0.07, '#8a4a3a', { rz: HP, s: 1 }); }
    // buff stone wall, tall stair window, thin red frame
    k.B(237.55, 7.2, 332.2, 4.1, 14.4, 16.4, '#bd9f88', { k: 'tb' }); k.B(240.3, 7.2, 331.9, 1.4, 14.4, 15.8, '#151d22', gl); for (let i = 0; i < 11; i++) k.B(240.3, 1.2 + i * 1.25, 339.86, 1.4, 0.06, 0.07, '#34393b'); k.B(240.3, 10.6, 339.83, 1.34, 1.15, 0.03, '#d3cfae');
    k.B(241.45, 7.2, 332.35, 0.9, 14.4, 16.9, RD, { k: 'tb' }); k.B(238.7, 14.62, 332.35, 6.4, 0.46, 16.9, RD); k.S(238.7, 333, 6.4, 15, 13);
    // left wing: windows set back behind white fins with red edges
    const wing = (a, b, f, k) => { const w = b - a, m = (a + b) / 2; k.B(m, 8.36, F + 0.36, w, 2.08, 0.74, CR, { k: 'pl' }); k.B(m, 9.44, F + 0.36, w + 0.1, 0.13, 0.86, DR); f(m, w, k); };
    wing(206.1, 226, (m, w, k) => {
      k.B(m, 4.4, F + 0.36, w, 1.66, 0.74, CR, { k: 'pl' }); k.B(m, 0.72, F + 0.36, w, 1.44, 0.74, CR, { k: 'pl' }); for (const y of [5.27, 7.29, 1.48, 3.54]) k.B(m, y, F + 0.42, w, 0.09, 0.8, DR);
      for (const [y, h] of [[6.28, 1.95], [2.51, 2.0]]) { k.B(m, y, F + 0.05, w, h, 0.06, '#d8d6cc'); const n = Math.round(w / 1.3); for (let i = 0; i <= n; i++) { const u = m - w / 2 + (i * w) / n; k.B(u, y, F + 0.4, 0.13, h, 0.7, WH); k.B(u, y, F + 0.77, 0.09, h, 0.05, DR); if (i < n) { k.B(u + w / n * 0.56, y - 0.06, F + 0.1, 0.78, h - 0.3, 0.05, '#171e21', gl); k.B(u + (w / n) * 0.56, y + 0.35, F + 0.14, 0.78, 0.05, 0.04, '#e4e2da', { s: 1 }); k.B(u + (w / n) * 0.56, y - 0.06, F + 0.14, 0.05, h - 0.3, 0.04, '#e4e2da', { s: 1 }); } } }
    }, k);
    // right wing: ribbon windows, yellow panels between slim red posts, small windows at the bottom, blank end
    const east = (a, b, end) => (m0, w0, k) => {
      const w = b - a, m = (a + b) / 2, YL = '#d3ba72'; if (end) k.B(b + end / 2, 3.7, F + 0.36, end, 7.4, 0.74, CR, { k: 'pl' }); k.B(m, 4, F + 0.3, w, 2.1, 0.5, YL, { k: 'pl' }); k.B(m, 0.75, F + 0.3, w, 1.5, 0.5, CR, { k: 'pl' });
      for (const y of [5.05, 7.3]) k.B(m, y, F + 0.42, w, 0.11, 0.8, DR); for (const y of [1.52, 2.95]) k.B(m, y, F + 0.4, w, 0.07, 0.6, DR); k.B(m, 6.18, F + 0.1, w, 2.15, 0.06, '#1a2226', gl); k.B(m, 2.24, F + 0.1, w, 1.4, 0.06, '#1a2226', gl);
      const n = Math.round(w / 0.78); for (let i = 0; i <= n; i++) k.B(a + (i * w) / n, 6.18, F + 0.2, i % 3 ? 0.07 : 0.13, 2.15, 0.16, '#6d3128'); k.B(m, 6.62, F + 0.18, w, 0.06, 0.08, '#6d3128'); for (let i = 0; i < n; i++) if ((i * 7) % 5 < 2) k.B(a + ((i + 0.5) * w) / n, 5.9, F + 0.14, 0.66, 1.4, 0.03, i % 2 ? '#8d8a80' : '#a59c86', { s: 1 });
      const q = Math.round(w / 1.12); for (let i = 0; i <= q; i++) { k.B(a + (i * w) / q, 3.35, F + 0.64, 0.1, 3.7, 0.24, '#8a4033'); if (i < q && i % 3 === 2) k.B(a + ((i + 0.5) * w) / q, 2.24, F + 0.16, w / q, 1.4, 0.06, YL); }
    };
    const th = Math.atan2(7.4, 22.6), bent = at([252.8 + F * Math.sin(th), F - F * Math.cos(th)], th); wing(241.9, 252.9, east(241.9, 252.9, 0), k); wing(0, 23.8, east(0, 19.6, 4.2), bent); // the outer part swings forward
    k.B(206.1, 9.44, 330, 0.3, 0.13, 16, DR); bent.B(23.75, 9.44, F - 9, 0.3, 0.13, 19, DR); // coping on the ends
    for (const [x, z] of [[246, 333], [262, 331]]) { k.C(x, 10.3, z, 0.9, 0.12, '#cfcfca', { rx: 0.8 }); k.C(x, 9.6, z, 0.06, 1.4, '#777'); }

    // porch: long flat canopy on thick tapering piers, pierced brick screens at the ends
    const y0 = 3.62, y1 = 4.32, pu = [221, 226.4, 231.4, 236.4, 241.6, 246.3], V = 347.5;
    const edge = []; for (let i = 0; i <= 16; i++) { const t = i / 16; edge.push([222.2 + t * 22.8, 348 - 1.5 * Math.sin(Math.PI * t)]); } const porch = [[218.6, 340.2], [248.6, 340.2], ...edge.slice().reverse()];
    for (const [y, c, d] of [[y0 + 0.06, '#d9d3c2', 0.16], [y1 - 0.06, '#8f8578', 0.1]]) { const g = new T.ExtrudeGeometry(new T.Shape(porch.map(([x, z]) => new T.Vector2(x, -z))), { depth: d, bevelEnabled: false }); g.rotateX(-HP); g.translate(0, y, 0); K.put(g, mats.plaster(c), 'porch'); }
    const rimAt = (a, b, c = '#8c463c') => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = at(a, Math.atan2(b[1] - a[1], b[0] - a[0])); q.B(L / 2, (y0 + y1) / 2, 0, L + 0.08, y1 - y0 + 0.1, 0.24, c); return q; }; rimAt([218.6, 340.2], edge[0]); rimAt(edge[16], [248.6, 340.2]); edge.forEach((e, i) => i && rimAt(edge[i - 1], e));
    for (const u of pu) { K.slab(k, [[-0.34, 0], [0.34, 0], [0.5, y0 + 0.1], [-0.5, y0 + 0.1]], u, 344.6, 0.62, mats.pier()); K.slab(k, [[-3.7, y0 + 0.1], [2.8, y0 + 0.1], [0.4, y0 - 0.24], [-0.6, y0 - 0.24]], u, 344.6, 0.5, mats.soffit(), -HP); k.S(u, 344.6, 0.7, 0.7, 3.6); }
    const scale = (g, w, h, m) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#000'; const s = 0.3 * m; for (let r = 0, y = s * 0.55; y < h - s * 0.3; y += s * 0.8, r++) for (let x = s * (r % 2 ? 0.5 : 1); x < w - s * 0.3; x += s) { g.beginPath(); g.arc(x, y, s * 0.37, Math.PI, 0); g.lineTo(x + s * 0.16, y + s * 0.3); g.lineTo(x - s * 0.16, y + s * 0.3); g.closePath(); g.fill(); } };
    for (const [a, b] of [[221.4, 226], [242, 245.9]]) { const u = (a + b) / 2, w = b - a; K.pierced(k, u, 1.95, 343.6, w, 3.2, scale, '#7d3a30'); k.B(u, 0.2, 343.6, w, 0.4, 0.3, '#7d3a30'); for (const q of [a, b]) k.B(q, 1.8, 343.6, 0.16, 3.6, 0.22, '#7d3a30'); k.S(u, 343.6, w, 0.4, 3.4); }
    k.B(233.6, 0.15, 342.6, 14.6, 0.3, 5.2, '#8b8783'); k.B(233.6, 0.07, 345.5, 14.6, 0.14, 0.8, '#77736f'); k.B(230.9, 1.95, 340.12, 8.6, 3.3, 0.1, '#10161a', gl); k.B(237.6, 1.95, 340.55, 3.9, 3.3, 0.06, '#b99b84', { k: 'tb' }); for (const u of [226.6, 229, 231.4, 233.8]) k.B(u, 1.95, 340.22, 0.16, 3.3, 0.16, '#4b2a24');
    { const W = ['THAPAR', 'INSTITUTE', 'OF', 'ENGINEERING', '&', 'TECHNOLOGY'], n = W.reduce((a, w) => a + w.length + 1, -1), pt = (x) => [x, 348 - 1.5 * Math.sin((Math.PI * (x - 222.2)) / 22.8)]; let c = 0; for (const w of W) { const a = pt(223.4 + (c / n) * 20.6), b = pt(223.4 + ((c + w.length) / n) * 20.6), q = at(a, Math.atan2(b[1] - a[1], b[0] - a[0])); K.words(q, w, 0, Math.hypot(b[0] - a[0], b[1] - a[1]), 3.99, 0.22, 0.5, { wt: 700 }); c += w.length + 1; } }
    for (const [u, v, s] of [[236.9, 344.9, 1], [237.7, 344.7, 1.15], [238.5, 344.9, 0.9], [239.3, 344.6, 1.2], [240.1, 344.9, 1], [222.2, 345.4, 1.1], [223.6, 345.6, 0.95], [225, 345.5, 1.1], [243, 345.5, 1], [244.6, 345.6, 1.1]]) K.pot(k, u, v, 0.02, s);

    // the blue pond, traced from the satellite picture, with a broad red stone rim and round islands
    const C = new T.CatmullRomCurve3([[220.9, 358.3], [222.7, 354], [227.9, 352.4], [233.7, 352.4], [239.3, 353.4], [244, 355.5], [245.6, 358.3], [244.2, 361], [241.6, 361.5], [238.4, 360.6], [235.9, 361], [233.6, 363], [229.5, 364.6], [224.7, 363.8], [221.7, 361.7]].map(([x, z]) => new T.Vector3(x, 0, z)), true), P = C.getSpacedPoints(80).slice(0, -1).map((q) => [q.x, q.z]);
    pool(P, 0.2, '#1a5f9e'); line(P, (x, z, L, r) => box(x, 0.24, z, L + 0.08, 0.46, 0.12, '#2467b0', r), 0.7); line(grow(P, 0.55), (x, z, L, r, i) => box(x, 0.49, z, L - 0.012, 0.09, 1.1, ['#9a5140', '#a45a47', '#8f4a3b', '#a05643'][(i * 7) % 4], r), 0.62); line(grow(P, 0.98), (x, z, L, r) => box(x, 0.22, z, L + 0.1, 0.44, 0.14, '#7e3f33', r), 0.8); solid(grow(P, 1), 1);
    for (const B0 of [[[225.2, 358.6], [228.4, 356.2], [232.6, 356.6], [236, 358.4], [235.2, 359.6], [232, 358.9], [228.8, 359.2], [226.4, 360.6]], [[237.4, 356], [240.6, 356], [243, 357.6], [242.6, 359.2], [240.4, 358.4], [237.8, 357.8]]]) { const c = new T.CatmullRomCurve3(B0.map(([x, z]) => new T.Vector3(x, 0, z)), true).getSpacedPoints(36).slice(0, -1).map((q) => [q.x, q.z]); out.roof(c, 0.5, '#55432f'); line(c, (x, z, L, r) => box(x, 0.25, z, L + 0.08, 0.5, 0.14, '#2467b0', r), 0.6); line(grow(c, 0.1), (x, z, L, r, i) => box(x, 0.54, z, L, 0.1, 0.7, ['#9a5140', '#a45a47', '#8f4a3b'][i % 3], r), 0.55); line(grow(c, -0.55), (x, z) => K.ball(x, 0.62, z, 0.28, 0.2), 0.7); }
    line(grow(P, 1.5), (x, z, L, r, i) => (x < 238 && z > 361.6) || (z > 362 && x > 238) ? 0 : K.hedge(x, z, L + 0.16, 0.62 + (i % 3) * 0.03, 0.95, r), 1.05);
    const pads = [[[-0.5, 0.98, 0.05, 0.3, 0.17], [0.32, 1.18, -0.05, 0.3, 0.19], [-0.02, 1.62, 0, 0.42, 0.22]], [[0.42, 0.9, 0.1, 0.27, 0.17], [-0.35, 1.2, 0, 0.29, 0.18], [0.12, 1.55, 0.05, 0.36, 0.22]]]; [[224.2, 351.2, 1.7], [230.5, 349.9, 1.55], [236.6, 350, 1.75], [242.6, 351.6, 1.55], [247.7, 355.5, 1.75]].forEach(([x, z, s], i) => K.topiary(x, z, s, pads[i % 2]));
    K.topiary(207.4, 363.2, 2.25, [[0.35, 1.0, 0.1, 0.33, 0.2], [-0.62, 1.12, 0, 0.5, 0.2], [0.55, 0.62, 0.1, 0.24, 0.17], [0, 1.78, 0, 0.72, 0.27]]);
    out.palms.push([209, 352.8, 11.5], [251.2, 343, 7.4], [255.6, 343.4, 8.8], [279.5, 349, 6]); K.car(k, 251.5, 349.4, 0.06, '#e9e9e7'); K.car(k, 257.6, 348.6, 0.1, '#eceae6', 1); K.car(k, 264, 349.6, 0.3, '#e4e4e2'); K.car(k, 270.4, 351.4, 0.3, '#8f9599', 1);
    k.B(214, 0.45, 350.5, 0.6, 0.9, 0.6, '#1f4d43'); k.B(214, 0.93, 350.5, 0.66, 0.1, 0.66, '#1a4038');
    out.places.push({ n: 'Main Building (Dean and Academic Office)', c: [234, 346], go: [[204.5, 375.5], [233.5, 344], 9], key: 1 }); out.pondK = 1;
    floor(k, 226.3, 240.9, 340, 345.2, 0.3); floor(k, 226.3, 240.9, 345.2, 345.95, 0.14);
  }

  /* ───────── 2. main gate ───────── u = out to the road, v = to the left as you face the gate */
  {
    const k = at([428, 423.4], 0.04), RD = '#92483c', CR = '#e8ddb8', f = { ry: HP };
    for (const s of [-1, 1]) {
      const v = s * 5.7, e = 1.3; for (const a of [-1, 1]) for (const b of [-1, 1]) k.B(a * (e - 0.24), 1.27, v + b * (e - 0.24), 0.5, 2.54, 0.5, RD, { k: 'pl' });
      for (const a of [-1, 1]) for (const [B0, w, d] of [[(y, h, c, o, t = 0) => k.B(a * (e - 0.1 + t), y, v, 0.12, h, 1.7, c, o), 0, 0], [(y, h, c, o, t = 0) => k.B(0, y, v + a * (e - 0.1 + t), 1.7, h, 0.12, c, o), 0, 0]]) { B0(0.48, 0.96, CR, { k: 'pl' }); B0(0.6, 0.07, RD, {}, 0.03); B0(1.0, 0.09, '#1b1c1e', {}, 0.08); void w; void d; }
      for (const a of [-1, 1]) { k.B(a * (e - 0.14), 1.75, v, 0.05, 1.42, 1.62, '#1c2529', { k: 'gl2' }); k.B(0, 1.75, v + a * (e - 0.14), 1.62, 1.42, 0.05, '#1c2529', { k: 'gl2' }); for (const b of [-0.8, 0, 0.8]) { k.B(a * (e - 0.12), 1.75, v + b, 0.07, 1.42, 0.06, '#d9d7cf'); k.B(b, 1.75, v + a * (e - 0.12), 0.06, 1.42, 0.07, '#d9d7cf'); } }
      k.B(0, 0.8, v, 1.6, 0.05, 0.9, '#6d5a42'); k.B(-0.4, 1.35, v, 0.5, 0.5, 0.5, '#2a3340'); k.B(0, 2.6, v, 3.7, 0.13, 3.7, '#e6e2d6'); k.B(0, 3.06, v, 3.86, 0.8, 3.86, '#a9604c', { k: 'rt' });
      for (let i = 0; i < 20; i++) for (const a of [-1, 1]) { const q = -1.83 + i * 0.1926; k.C(a * 1.9, 2.66, v + q, 0.085, 0.14, '#e9e5da', { rz: HP, s: 1 }); k.C(q, 2.66, v + a * 1.9, 0.085, 0.14, '#e9e5da', { rx: HP, s: 1 }); } k.S(0, v, 2.6, 2.6, 3);
    }
    // air cooler on its stand, notices
    k.B(1.72, 1.36, 6.1, 0.5, 0.62, 0.56, '#e4e4e0'); k.B(1.98, 1.4, 6.1, 0.02, 0.44, 0.46, '#6b7072'); for (let i = 0; i < 6; i++) k.B(2, 1.23 + i * 0.07, 6.1, 0.02, 0.02, 0.46, '#d9d9d5', { s: 1 }); for (const a of [-0.2, 0.2]) for (const b of [-0.22, 0.22]) k.B(1.72 + a, 0.52, 6.1 + b, 0.04, 1.04, 0.04, '#cfccc2'); k.T('PLEASE SHOW ID', 1.24, 1.9, 5.2, 0.6, 0.24, { ry: HP, bg: '#eeece4', fg: '#20304a' });
    // white spear gate: one leaf with a notice board, a cream post, a shorter leaf
    const leaf = (a, b, h0, h1, u = -3.4) => { const n = Math.round(Math.abs(b - a) / 0.135); for (let i = 0; i <= n; i++) { const t = i / n, h = h0 + (h1 - h0) * t * t, v = a + (b - a) * t; k.B(u, h / 2 + 0.1, v, 0.028, h, 0.028, '#dedbd0'); k.B(u, h + 0.17, v, 0.07, 0.16, 0.07, '#dedbd0', { k: 'r', s: 1 }); } const m = (a + b) / 2, w = Math.abs(b - a); for (const y of [0.16, 0.95, Math.min(h0, h1) - 0.12]) k.B(u, y, m, 0.05, 0.05, w, '#dedbd0'); k.S(u, m, 0.3, w, 2); };
    leaf(-1.9, 0.9, 1.72, 2.25); leaf(-2.2, -4.4, 1.72, 2.1); k.B(-3.4, 1.02, -2.05, 0.26, 2.04, 0.26, CR); k.T(['NO ENTRY WITHOUT', 'IDENTITY CARD'], -3.33, 0.6, 0.1, 1.45, 0.62, { ry: HP, bg: '#ded8c8', fg: '#9a3a2c' });
    for (let i = 0; i < 3; i++) { k.C(-4.6, 0.4, 2.6 + i * 0.5, 0.05, 0.8, '#c8552f'); k.B(-4.6, 0.05, 2.6 + i * 0.5, 0.36, 0.1, 0.36, '#2a2a2a'); } k.C(-6, 3.6, 1.4, 0.05, 7.2, '#a5a9ab');
    // rail between the right booth and the guard room, barrier
    leaf(-7.2, -8.3, 1.5, 1.7, -0.2); k.B(-0.2, 0.28, -7.7, 0.3, 0.56, 1.3, CR); k.B(-0.2, 1, -8.45, 0.4, 2.2, 0.4, RD); k.B(3.1, 0.62, -5.3, 0.42, 1.24, 0.42, '#c96a4c'); k.B(3.33, 0.9, -5.3, 0.03, 0.34, 0.22, '#26282a'); { const a = 0.14; for (let i = 0; i < 9; i++) { const l = 1 + i * 0.52; k.B(3.1, Math.cos(a) * l, -5.3 - Math.sin(a) * l, 0.09, 0.52, 0.07, i % 3 === 2 ? '#b5412f' : '#e6e2d8', { rx: -a }); } }
    // guard room with the bright red roof band and the blue sign
    k.B(-1, 1.5, -10.7, 3.6, 3, 4.2, '#dedbd3', { k: 'pl' }); k.B(-0.7, 3.12, -10.7, 4.9, 0.72, 5.1, '#a8453a', { k: 'pl' }); k.B(-0.7, 2.74, -10.7, 4.8, 0.06, 5, '#bdbab2'); k.B(0.83, 1.75, -11.1, 0.06, 1.5, 2.3, '#171b1e', gl); for (const v of [-12.2, -11.45, -10.7, -9.95]) k.B(0.88, 1.75, v, 0.1, 1.5, 0.1, '#3a2621'); for (const y of [1, 2.02, 2.5]) k.B(0.88, y, -11.1, 0.1, 0.07, 2.35, '#3a2621'); k.B(1.05, 0.92, -11.1, 0.5, 0.1, 2.9, '#c3c0b8'); k.B(0.82, 1.1, -8.95, 0.04, 2.2, 0.5, '#1a1c1e');
    k.T(['MAIN GATE', 'ਮੇਨ ਗੇਟ'], 0.86, 2.28, -9.52, 0.78, 0.52, { ry: HP, bg: '#27306e', wt: 700, sz: 0.7 }); k.T(['ENTRY FOR', 'STUDENTS AND', 'STAFF ONLY'], 0.86, 1.72, -9.52, 0.68, 0.46, { ry: HP, bg: '#d9c3a4', fg: '#8a3a2c' }); k.C(1, 2.55, -12.5, 0.05, 0.22, '#d9d9d6', { rz: HP }); k.S(-1, -10.7, 3.8, 4.4, 3.4);
    // white wall with the list of notices
    k.B(1.2, 1.5, -13.9, 0.25, 3, 1.7, '#dcdad4'); k.T('', 1.34, 1.72, -13.9, 1.3, 2.3, { ry: HP, bg: '#eceae5', draw: (g, w, h) => { g.fillStyle = '#4b4f58'; for (let i = 0; i < 34; i++) g.fillRect(w * 0.08, h * (0.05 + i * 0.027), w * (0.45 + ((i * 37) % 40) / 100), h * 0.009); } }); k.S(1.2, -13.9, 0.3, 1.7, 3);
    // name board: black panel in a red frame with an arched top, gold letters
    const c = -20.8, W = 4.9, n = 72, arch = (o) => (Math.abs(o) < 0.62 ? Math.sqrt(1 - (o / 0.62) ** 2) * 0.72 : 0), S = (w, y0, g) => { const p = [[-w, y0], [w, y0]]; for (let i = 0; i <= n; i++) { const o = 1 - (2 * i) / n; p.push([o * w, 2.62 - g + arch(o * (w / W)) * (g ? 0.93 : 1)]); } return p; };
    K.slab(k, S(W, 0.35, 0), 1.1, c, 0.55, mats.paint('#a4483a'), HP); K.slab(k, S(W - 0.32, 1.12, 0.3), 1.36, c, 0.08, mats.paint('#14161a', 0.35), HP); k.B(1.1, 0.62, c, 0.9, 0.55, W * 2 + 0.4, '#9a4335');
    k.T('ti', 1.42, 2.72, c, 0.62, 0.55, { ry: HP, fg: '#c5362b', wt: 800, sz: 0.95 }); [['THAPAR TECHNOLOGY CAMPUS', 2.17, 6.9, 0.36], ['THAPAR INSTITUTE OF ENGINEERING & TECHNOLOGY', 1.74, 7.3, 0.22], ['THAPAR POLYTECHNIC COLLEGE', 1.4, 4.5, 0.22]].forEach(([t, y, w, h]) => K.words({ ...k, T: (s, a, b, d, e, g, o) => k.T(s, 1.41 + d, b, c - a, e, g, { ...o, ry: HP }) }, t, -w / 2, w / 2, y, 0, h, { font: '"Segoe UI",Arial,sans-serif', wt: 700, fg: '#dba53c', flat: 1 })); k.S(1.1, c, 0.8, W * 2, 3);
    // bed with a red plinth, white posts and a railing that dips and rises
    k.B(3.2, 0.2, c, 4.6, 0.4, 12, '#5a4a36'); k.B(5.55, 0.28, c, 0.36, 0.56, 12.4, '#93402f'); k.B(5.55, 0.6, c, 0.46, 0.08, 12.5, '#b9a394'); for (let p = 0; p <= 4; p++) { const v = c - 6 + p * 3; k.B(5.55, 1.05, v, 0.16, 0.95, 0.16, '#e0dcd0'); k.B(5.55, 1.58, v, 0.22, 0.14, 0.22, '#e0dcd0', { k: 'r' }); if (p < 4) for (let i = 1; i < 21; i++) { const t = i / 21, h = 0.46 + 0.24 * (p % 2 ? 1 - Math.sin(t * Math.PI) : Math.sin(t * Math.PI)); k.B(5.55, 0.64 + h / 2, v + t * 3, 0.026, h, 0.026, '#e0dcd0'); k.B(5.55, 0.68 + h, v + t * 3, 0.055, 0.1, 0.055, '#e0dcd0', { k: 'r', s: 1 }); } if (p < 4) for (const y of [0.76, 1.02]) k.B(5.55, y, v + 1.5, 0.035, 0.035, 3, '#e0dcd0'); }
    for (let i = 0; i < 15; i++) { const q = k.Q(2.3 + (i % 3) * 1, c - 5.2 + i * 0.75); K.ball(q[0], 0.62, q[1], 0.34 + (i % 4) * 0.07, 0.3); } for (const v of [-5.6, 5.6]) { const q = k.Q(2.2, c + v); K.ball(q[0], 1.05, q[1], 0.95, 0.8); } k.S(5.55, c, 0.5, 12.4, 1.5); k.C(6.5, 3.4, c + 2.2, 0.06, 6.8, '#a9aeb1'); k.B(6.5, 0.2, c + 2.2, 0.5, 0.4, 0.5, '#9a968c');
    for (let i = 0; i < 25; i++) k.B(6.15, 0.11, c - 6 + i * 0.5, 0.22, 0.24, 0.49, i % 2 ? '#dcdad2' : '#232528');
    // black and white kerbs sweeping past the booths, lantern posts
    const kerb = (P) => { for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.B((a[0] + b[0]) / 2, 0.13, (a[1] + b[1]) / 2, L + 0.02, 0.26, 0.24, i % 2 ? '#232528' : '#dcdad2', { ry: -Math.atan2(b[1] - a[1], b[0] - a[0]) }); } }, arc = (q, m) => Array.from({ length: m + 1 }, (_, i) => { const t = i / m, a = 1 - t; return [0, 1].map((j) => a * a * q[0][j] + 2 * a * t * q[1][j] + t * t * q[2][j]); });
    kerb(arc([[1.9, 4.25], [2.6, 7.4], [7.4, 9.6]], 12)); kerb(arc([[7.4, 9.6], [9.4, 10.6], [9.8, 13]], 8)); kerb(arc([[1.9, -4.3], [2, -5.6], [2.4, -7.4]], 6)); kerb(arc([[2.6, -8.7], [3.2, -11], [3.6, -14.2]], 10)); K.lantern(k, 3.5, 8.6); K.lantern(k, 1.7, -7.3);
    // zebra crossing, black and yellow speed strip, white edge line
    for (let i = 0; i < 13; i++) k.B(9.7, 0.012, -7 + i * 1.18, 3.2, 0.02, 0.56, '#cfcbbf'); for (let i = 0; i < 26; i++) k.B(7.2, 0.045, -7.4 + i * 0.56, 0.42, 0.08, 0.55, i % 2 ? '#c9a63c' : '#28292b'); { const P = arc([[-2, 4], [4.6, 4.4], [6.2, 8.6]], 14); for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); k.B((a[0] + b[0]) / 2, 0.012, (a[1] + b[1]) / 2, L + 0.02, 0.02, 0.13, '#d9d6cb', { ry: -Math.atan2(b[1] - a[1], b[0] - a[0]) }); } }
    k.T(['THAPAR INSTITUTE', 'VISITORS THIS WAY'], 3.6, 1.7, 12.2, 1.3, 0.9, { ry: HP, bg: '#2f6fb4' }); for (const v of [11.6, 12.8]) k.B(3.55, 1.05, v, 0.06, 2.1, 0.06, '#dcdad2');
    out.clear = [[437, 403, 11]]; out.gateRoad = [k.Q(-14, 0), k.Q(16, 0)]; out.gateApron = [k.Q(6.4, -7), k.Q(6.4, 6.5)]; out.gatePave = [[k.Q(-1, 7.2), k.Q(2.2, 7.4), k.Q(7.2, 9.8), k.Q(9.6, 13), k.Q(9.6, 17), k.Q(-1, 17)]];
    out.places.push({ n: 'Main Gate', c: k.Q(2, 0), go: [k.Q(16.5, 3.2), k.Q(0, -1.8), 2], key: 1 }, { n: 'Main Gate name board', c: k.Q(4, c), go: [k.Q(16, c + 2), k.Q(1, c), 1.8], key: 1 });
  }

  /* ───────── 3. G Block, east front ───────── u = to the right as you face it, v = out */
  if (B[39]) {
    const E = B[39].E.filter((e) => plainWall[39](e)), e = E.find((q) => q.n[0] > 0.9), w2 = E.find((q) => q.n[1] > 0.9), M = e.L / 2, k = at(e.at(M), Math.atan2(-e.d[1], -e.d[0])), WH = '#eeefec', RD = '#8c3f36', H = 12;
    // white stair tower with five slot windows
    k.B(1.1, 6.05, 0.1, 3.2, 12.1, 0.6, WH, { k: 'pl' }); for (const y of [1.4, 3.35, 5.3, 7.2, 9.05]) K.win(k, 1.15, y, 1.2, 0.72, { v: 0.4, d: 0.2, t: 0.13, n: 1 });
    // red ground and first floors, dark flat eaves
    k.B((-M - 0.5) / 2, 3.3, 0.07, M - 0.5, 6.6, 0.2, RD, { k: 'pl' }); k.B((2.7 - M) / 2 - 0.1, 11.75, 0.75, M + 2.9, 0.42, 2.1, '#d3d4d1', { k: 'pl' }); k.B((2.7 - M) / 2 - 0.1, 11.5, 0.75, M + 2.8, 0.1, 2, '#4d525a');
    // long window boxes, three windows each
    const strip = (y0, y1) => { const y = (y0 + y1) / 2, h = y1 - y0, u = -2.85, w = 4.7, d = 0.8; for (const q of [y0 + 0.05, y1 - 0.05]) k.B(u, q, d / 2 + 0.1, w, 0.1, d, WH); k.B(u, y0 - 0.02, d / 2 + 0.1, w - 0.04, 0.05, d - 0.05, '#5b5f66'); k.B(u - w / 2 + 0.05, y, d / 2 + 0.1, 0.1, h, d, WH); k.B(u, y1 - 0.12, d / 2 + 0.05, w - 0.1, 0.04, d - 0.1, '#6d7178'); k.B(u, y, 0.13, w - 0.1, h - 0.1, 0.05, '#d5d3ca'); for (let i = 0; i < 3; i++) { const c = u - 1.55 + i * 1.56; if (i) k.B(c - 0.78, y, 0.45, 0.22, h - 0.1, 0.65, WH); k.B(c, y - 0.04, 0.19, 1.15, h - 0.22, 0.05, '#1c2529', gl); for (const a of [-0.55, -0.2, 0.2, 0.55]) k.B(c + a, y - 0.04, 0.24, 0.06, h - 0.22, 0.06, '#e3e1d6'); k.B(c, y1 - 0.5, 0.24, 1.15, 0.06, 0.06, '#e3e1d6'); if (y0 < 6) for (const a of [-0.55, 0.55]) { k.B(c + a * 0.9, y - 0.18, 0.5, 0.05, h - 0.66, 0.42, '#d6d4ca', { ry: a > 0 ? 0.25 : -0.25 }); } } };
    strip(8.45, 10.1); strip(5.06, 6.75); for (const u of [-7.3, -10.4]) { K.win(k, u, 9.25, 1.15, 1.35, { c: WH, d: 0.45, v: 0.02, bar: 0.7 }); K.win(k, u, 5.85, 1.15, 1.35, { c: WH, v: 0.17, bar: 0.7 }); } K.win(k, -10.4, 1.7, 1.2, 1.5, { c: WH, v: 0.17 }); k.C(-9.4, 3.1, 0.35, 0.04, 0.5, '#d8d5cc', { rx: HP }); k.B(-9.4, 3.05, 0.65, 0.3, 0.1, 0.36, '#d8d5cc');
    // porch: ribbed red-brown canopy on two concrete posts
    const a = -8.8, b = -0.6, m = (a + b) / 2, w = b - a; k.B(m, 3.62, 2.65, w, 0.56, 5.1, '#6f3a31'); for (let i = 0; i < 4; i++) { const y = 3.4 + i * 0.165; k.B(m, y, 5.24, w + 0.06, 0.13, 0.08, '#8b4a3d'); for (const u of [a - 0.02, b + 0.02]) k.B(u, y, 2.7, 0.08, 0.13, 5.1, '#8b4a3d'); } k.B(m, 3.32, 2.6, w - 0.15, 0.06, 4.95, '#3c3534'); k.B(m, 3.94, 2.65, w + 0.16, 0.06, 5.3, '#a86654'); for (const [u, v] of [[-2, 1.6], [-4.6, 1.6], [-7.2, 1.6], [-3.3, 3.6], [-6, 3.6]]) k.C(u, 3.28, v, 0.11, 0.03, '#efe9dc', { k: 'c' });
    for (const u of [-3, -5.15]) { k.C(u, 1.65, 4.35, 0.17, 3.3, '#a8a59c', { rz: -0.035 }); k.S(u, 4.35, 0.4, 0.4, 3); } k.T('', -4.7, 3.64, 5.3, 1.35, 0.36, { bg: '#16181b', draw: (g, W, h) => { g.fillStyle = '#d9b14a'; g.font = `700 ${h * 0.78}px "Segoe UI",Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('G-BLOCK', W / 2, h * 0.54); } });
    k.B(-3.6, 1.62, 0.22, 5.6, 3.24, 0.12, '#0b0f12', gl); for (const u of [-6.45, -4.6, -2.75, -0.85]) k.B(u, 1.62, 0.32, 0.1, 3.24, 0.14, '#191b1d'); k.B(-3.68, 1.2, 0.34, 1.7, 2.3, 0.03, '#7a7668', { s: 1 }); k.B(m, 0.06, 2.8, w, 0.12, 5.4, '#77787a'); k.B(-6.2, 0.42, 5.75, 5.4, 0.84, 0.55, '#1c1e21'); k.B(-6.2, 0.86, 5.75, 5.5, 0.05, 0.65, '#2b2e31'); k.S(-6.2, 5.75, 5.4, 0.6, 1); k.B(-0.35, 0.3, 1.2, 1, 0.6, 0.5, '#5b554d'); { const q = k.Q(-0.35, 1.2); K.ball(q[0], 0.8, q[1], 0.45, 0.35); } out.palms.push([...k.Q(-10.9, 3), 4.6]);
    // cream wall: big and small framed windows in columns, cables, pipes and air conditioners
    const mid2 = [4.05, 7.2, 10.4]; k.B(7.5, 11.55, 0.06, 9.6, 0.95, 0.16, '#dcd9d0', { k: 'pl' }); mid2.forEach((u, i) => { K.win(k, u, 9, 1.2, 1.25, { curtain: '#b9b2a0' }); K.win(k, u, 7.2, 0.72, 0.66, { d: 0.12, n: 1 }); K.win(k, u, 5.55, 1.25, 1.3, { curtain: i === 1 ? '#6d6a60' : '#8f968c' }); K.win(k, u, 3.7, 0.74, 0.68, { d: 0.12, n: 1 }); K.win(k, u + 0.05, 1.65, 1.35, 1.45, { f: '#6b5d50' }); k.B(u - 0.72, 7.2, 0.03, 0.03, 8.5, 0.03, '#2b2b2c'); k.C(u + 1.05, 4.2, 0.07, 0.045, 8.4, '#c4a893'); });
    k.B(7.2, 5.35, 0.24, 0.62, 0.4, 0.5, '#cfcdc4'); for (const [u, y] of [[3.6, 2.85], [5, 2.8], [9.5, 2.75], [11, 2.8], [10, 0.6]]) K.acUnit(k, u, y); k.B(7.4, 4.35, 0.03, 9.2, 0.03, 0.03, '#2b2b2c'); k.B(5.4, 4.6, 0.04, 0.035, 3.2, 0.035, '#39322d'); k.B(5.9, 6.2, 0.04, 1, 0.035, 0.035, '#39322d'); k.C(2.95, 6, 0.08, 0.05, 12, '#b08d78'); k.B(2.55, 0.6, 1.3, 0.05, 1.2, 0.05, '#8c2c25'); k.B(2.55, 0.75, 1.3, 0.3, 0.26, 0.3, '#a32c24'); k.T('!', 2.5, 1.9, 0.43, 0.3, 0.4, { bg: '#d9b822', fg: '#222', wt: 800 });
    // the wing at right angles: two long rows of deep white sun fins
    if (w2) { const g = at(w2.at(w2.L / 2), Math.atan2(-w2.d[1], -w2.d[0])), L = w2.L, U = L - 0.9; for (const [y0, y1] of [[4.85, 6.75], [0.45, 2.5]]) { const y = (y0 + y1) / 2, h = y1 - y0; for (const q of [y0, y1]) g.B(0, q, 0.55, U, 0.1, 1.1, '#d9d9d5'); g.B(0, y, 0.05, U, h, 0.06, '#c9b9a8'); const n = Math.round(U / 1.15); for (let i = 0; i <= n; i++) { const u = -U / 2 + (i * U) / n; g.B(u, y, 0.52, 0.08, h, 1, '#e3e3df'); if (i < n) g.B(u + U / n / 2, y - 0.1, 0.1, U / n - 0.25, h - 0.6, 0.05, '#1b2326', gl); } }
      for (let u = -U / 2 + 1.1; u < U / 2; u += 2.9) { K.win(g, u, 7.75, 0.7, 0.85, { d: 0.12, n: 1 }); K.win(g, u, 3.7, 0.7, 0.8, { d: 0.12, n: 1 }); K.win(g, u + 1.4, 9.4, 1.2, 1.2, { curtain: '#a9a290' }); } for (let i = 0; i < 4; i++) K.acUnit(g, -U / 2 + 1.6 + i * 3.8, 0.02 + (i % 2) * 7.3 + 0.35, 0.3 + (i % 2 ? 0 : 1)); g.C(-U / 2 - 0.15, 6, 0.1, 0.06, 12, '#c9a58d'); }
    K.car(k, 2.3, 4.4, HP, '#a9adb0', 1); K.car(k, 6.1, 4.6, HP, '#ecebe8'); K.car(k, -10.6, 7.2, 0.15, '#17191c', 1); K.car(k, -13.5, 13.5, 0.05, '#e6e6e4');
    floor(k, a, b, 0.2, 5.5, 0.12); out.gRoad = [k.Q(-16, 15), k.Q(3.4, 14.4)]; out.places.push({ n: 'G Block', c: k.Q(0, 8), go: [k.Q(1.5, 27), k.Q(-0.5, 0), 4.6], key: 1 }); out.gk = k;
  }

  /* ───────── 4. library entrance: the tall south wall ───────── u = east, v = south */
  {
    const k = at([0, 0]), Z = 131.8, ST = '#8d877c'; K.words(k, 'LIBRARY', 98.2, 101.9, 2.74, Z + 0.05, 0.34, { sp: 62, fg: '#ecebe6', edge: '#7a4a3e', wt: 400 });
    // shallow dark water along the foot of the wall
    const w = [[100.6, Z + 0.02], [128.6, Z + 0.02], [128.6, Z + 3.3], [100.6, Z + 3.3]]; pool(w, 0.11, '#1d2422'); for (let i = 0; i < 24; i++) k.B(101.2 + i * 1.167, 0.09, Z + 3.5, 1.15, 0.2, 0.42, ['#a09a8d', '#98917f', '#a8a294'][i % 3]); for (const x of [100.4, 128.8]) k.B(x, 0.09, Z + 1.85, 0.42, 0.2, 3.7, ST); solid(w, 1);
    // tree in a bed of pale pebbles
    k.B(95.4, 0.08, Z + 2.6, 5.6, 0.16, 3.4, '#6b6358'); for (const [u, v, a, b] of [[95.4, 0.85, 6, 0.24], [95.4, 4.35, 6, 0.24], [92.5, 2.6, 0.24, 3.6], [98.3, 2.6, 0.24, 3.6]]) k.B(u, 0.11, Z + v, a, 0.22, b, '#a29c8f'); let q = 5; const r = () => ((q = (q * 48271) % 2147483647) / 2147483647); for (let i = 0; i < 520; i++) k.C(92.8 + r() * 5.2, 0.17 + r() * 0.05, Z + 1.05 + r() * 3.1, 0.05 + r() * 0.06, 0.07, ['#c9c0ae', '#b5a992', '#ddd6c8', '#9d9484'][i % 4], { rx: r(), s: 1 }); (out.trees2 ||= []).push([95.2, Z + 2.7, 1.45, 1.75], [66, Z + 3.4, 1.5, 1.7]); k.S(95.2, Z + 2.7, 0.6, 0.6, 3);
    // glass doors in a gap in the fins
    k.B(88.3, 2.46, Z + 0.35, 4.6, 0.14, 0.8, '#7d4538'); for (const u of [86.1, 90.5]) k.B(u, 1.2, Z + 0.3, 0.12, 2.42, 0.62, '#7d4538'); k.B(88.3, 0.05, Z + 1.4, 4.2, 0.03, 1.9, '#33363a');
    // white chair by the tree, curved lamp post, bins
    { const c = at([91.4, Z + 2.2], 0.25); c.B(0, 0.44, 0, 0.5, 0.05, 0.48, '#e6e6e2'); c.B(0, 0.78, -0.24, 0.5, 0.62, 0.05, '#e6e6e2', { rx: -0.14 }); for (const a of [-1, 1]) { c.B(a * 0.27, 0.66, 0, 0.05, 0.05, 0.5, '#e6e6e2'); for (const b of [-0.2, 0.2]) c.B(a * 0.23, 0.32, b, 0.05, 0.66, 0.05, '#e6e6e2'); } } for (const u of [84, 108, 126]) { k.C(u, 2.9, Z + 7.2, 0.05, 5.8, '#3d4144'); for (let i = 0; i < 7; i++) { const a = (i / 7) * 1.7; k.B(u, 5.8 + Math.sin(a) * 0.7, Z + 7.2 - 0.7 + Math.cos(a) * 0.7, 0.06, 0.2, 0.06, '#3d4144', { rx: -a }); } k.B(u, 6.45, Z + 6.2, 0.2, 0.07, 0.6, '#dcdad2'); }
    for (let i = 0; i < 26; i++) K.hedge(52 + i * 1.02, Z + 8.6, 1.1, 0.5, 0.7, 0);
    out.libPave = [[46, Z - 0.5], [133, Z - 0.5], [133, Z + 8.4], [46, Z + 8.4]]; out.places.push({ n: 'Library south wall', c: [98, Z + 5], go: [[101.5, Z + 15.5], [99.5, Z], 7.6], key: 1 });
  }

  /* ───────── 5. Kravings ───────── u = to the right as you face it, v = out */
  if (kravE) {
    const e = kravE, k = at(e.at(e.L / 2), Math.atan2(-e.d[1], -e.d[0])), Y = 0.45, RD = '#9a4a38', GY = '#d3d6d4', FR = '#a3abad', half = e.L / 2, top = 6.4;
    const sheet = (u0, u1, y0, y1, c, dk, step, v = 0.1) => { const w = u1 - u0, n = Math.max(1, Math.round(w / step)); k.B((u0 + u1) / 2, (y0 + y1) / 2, v - 0.05, w, y1 - y0, 0.12, c); for (let i = 0; i <= n; i++) k.B(u0 + (i * w) / n, (y0 + y1) / 2, v + 0.03, 0.055, y1 - y0, 0.055, dk); };
    // grey ribbed band and thin coping
    sheet(-half, half, 4.45, top, GY, '#b2b7b6', 0.3, 0.16); k.B(0, top + 0.03, -0.05, e.L + 0.1, 0.09, 0.6, '#d4d6d4'); k.B(0, 4.43, 0.1, e.L, 0.07, 0.34, '#8f9796'); k.B(0, 4.56, -1.35, 6.5, 0.12, 2.8, '#c9cbc8'); for (let i = 0; i < 9; i++) k.B(0, 4.49, -0.2 - i * 0.28, 6, 0.03, 0.04, '#a9adab'); k.B(0, top - 0.12, -1.35, 6.5, 0.12, 2.8, '#b1b4b4');
    for (const s of [-1, 1]) {
      const P = (a, b) => (s < 0 ? [-b, -a] : [a, b]); for (const [a, b] of [[3.2, 3.95], [6.8, 8.75], [half - 0.42, half]]) sheet(...P(a, b), Y, 4.42, RD, '#853c2c', 0.2);
      for (const [a, b, n] of [[3.95, 6.8, 3], [8.75, half - 0.42, 2]]) { const [u0, u1] = P(a, b), w = u1 - u0, m = (u0 + u1) / 2; k.B(m, 2.43, 0.03, w, 3.96, 0.05, '#1b2529', { k: 'gl2' }); k.B(m, Y + 0.02, -0.7, w, 0.04, 1.4, '#8f8a80'); for (let i = 0; i <= n; i++) k.B(u0 + (i * w) / n, 2.43, 0.1, 0.075, 3.96, 0.12, FR); for (const y of [Y + 0.04, 2.95, 3.5, 4.4]) k.B(m, y, 0.1, w, 0.075, 0.12, FR); k.B(m, 4.2, -1, w * 0.8, 0.05, 0.1, '#fff1d6', { k: 'e' }); if (n === 3) { for (const d of [-0.7, 0.7]) { k.C(m + d, Y + 0.72, -0.75, 0.38, 0.04, '#cdbb9a'); k.C(m + d, Y + 0.36, -0.75, 0.04, 0.7, '#3a3d40'); for (const c of [-0.55, 0.55]) k.B(m + d + c, Y + 0.45, -0.75, 0.34, 0.8, 0.36, c < 0 ? '#c8642c' : '#e6e3dc'); } } else k.T(['TODAY\'S', 'SPECIAL'], m + 0.1 * s, 2.7, 0.07, 0.8, 1.2, { bg: '#2d86bd', fg: '#f4d64a', wt: 800 }); }
      // splayed red walls into the doorway
      const L = Math.hypot(1.65, 2.6), a = Math.atan2(2.6, 1.65); for (let i = 0; i <= 15; i++) { const t = i / 15, u = s * (3.2 - 1.65 * t), v = -2.6 * t; k.B(u - s * 0.02, 2.45, v + 0.05, 0.06, 4, 0.06, '#853c2c', { ry: -s * a }); } k.B(s * 2.375, 2.45, -1.3, L, 4, 0.08, RD, { ry: -s * a });
      // ramp with its blue-grey railing, black plinth
      const rl = half - 4.5, dr = Math.atan2(Y, rl), um = s * (4.5 + rl / 2); k.B(um, Y / 2 - 0.02, 1.25, rl / Math.cos(dr), 0.06, 1.9, '#8b8a86', { rz: -s * dr }); k.B(s * (4.5 + rl / 4), Y / 4, 1.25, rl / 2, Y * 0.5, 1.85, '#202326'); k.B(s * (half / 2 + 1.6), 0.24, 0.2, half - 3.2, 0.48, 0.2, '#1a1c1f'); const n = 44; for (let i = 0; i <= n; i++) { const t = i / n, u = s * (4.55 + rl * t), y = Y * (1 - t); k.B(u, y + 0.5, 2.25, 0.035, 0.94, 0.035, '#67829a'); } for (const y of [0.06, 0.98]) k.B(um, Y / 2 + y, 2.25, rl / Math.cos(dr), 0.06, 0.06, '#67829a', { rz: -s * dr }); for (let i = 0; i <= 8; i++) k.B(s * 4.5, Y + 0.45, 2.25 + i * 0.13, 0.04, 1.05, 0.05, '#6f8aa2'); k.B(s * 4.5, Y + 1, 2.77, 0.07, 0.06, 1.1, '#6f8aa2'); k.B(s * 4.5, 0.1, 2.77, 0.07, 0.06, 1.1, '#6f8aa2'); k.S(um, 2.25, rl, 0.14, 1.2); k.S(s * 4.5, 2.77, 0.14, 1.1, 1.2);
    }
    // doors at the back of the recess
    k.B(0, 2.45, -2.5, 3.1, 4, 0.05, '#172024', { k: 'gl2' }); k.B(0, 0.4, -4.2, e.L - 0.3, 0.1, 8.2, '#a9a398'); k.B(0, 4.44, -4.05, e.L - 0.3, 0.06, 8.1, '#8f9291'); k.B(0, 2.4, -8.2, e.L - 0.3, 4.1, 0.1, '#b9b2a4'); for (const s of [-1, 1]) k.B(s * (half - 0.2), 2.4, -4.2, 0.1, 4.1, 8, '#b9b2a4');
    for (let i = 0; i < 6; i++) { const u = (i - 2.5) * 3.2; k.B(u, 1, -6.4, 2.9, 1.1, 0.7, '#2b2e31'); k.B(u, 1.57, -6.4, 3, 0.06, 0.85, '#d8d4ca'); k.B(u, 3.35, -7.9, 2.9, 0.7, 0.12, ['#1d5f8e', '#b5412a', '#2c7a45', '#c98a22', '#6a3a7a', '#a8323a'][i], { k: 'b' }); k.B(u, 2.3, -8.05, 2.6, 1, 0.08, '#ffe9c4', { k: 'e' }); k.B(u, 4.3, -3.8, 0.14, 0.05, 5, '#fff1d6', { k: 'e' }); k.C(u + 0.6, 3.5, -3, 0.2, 0.24, ['#e08a2c', '#c8442f', '#3f8f7a'][i % 3]); if (Math.abs(u) > 2) for (const v of [-2.6, -4.6]) { k.C(u, 1.17, v, 0.42, 0.04, '#cdbb9a'); k.C(u, 0.8, v, 0.04, 0.72, '#3a3d40'); for (const c of [-0.6, 0.6]) k.B(u + c, 0.9, v, 0.36, 0.85, 0.38, c < 0 ? '#c8642c' : '#e6e3dc'); } } for (const u of [-1.52, -0.82, 0, 0.82, 1.52]) k.B(u, u ? 2.45 : 1.62, -2.42, 0.08, u ? 4 : 2.3, 0.1, FR); for (const y of [2.78, 3.5, 4.38]) k.B(0, y, -2.42, 3.1, 0.08, 0.1, FR); for (const u of [-0.1, 0.1]) k.B(u, 1.55, -2.34, 0.03, 0.6, 0.04, '#d5d7d6'); k.B(-1.15, 1.2, -2.3, 0.42, 0.7, 0.03, '#eceae2'); k.B(1.15, 2.1, -2.36, 0.3, 0.36, 0.02, '#f1efe8');
    // black granite floor and steps
    k.B(0, Y / 2, 0.05, 8.9, Y, 5, '#1d1f22', { k: 'gr' }); k.B(0, 0.15, 2.8, 8.9, 0.3, 0.55, '#1d1f22', { k: 'gr' }); k.B(0, 0.075, 3.15, 9, 0.15, 0.55, '#1d1f22', { k: 'gr' });
    k.B(0, 0.008, 8.6, 24, 0.02, 14.6, '#b9b6ae', { k: 'pv' });
    // white tube frame standing in front of the doors
    { const W = '#f0f0ec', a = 1.65, h = 2.85, v0 = 0.15, v1 = 1.4, t = 0.065; for (const v of [v0, v1]) { for (const u of v === v1 ? [-a, -0.8, 0.8, a] : [-a, a]) k.B(u, Y + h / 2, v, t, h, t, W); k.B(0, Y + h, v, a * 2 + t, t, t, W); k.B(0, Y + h - 0.42, v, a * 2 + t, t, t, W); for (const s of [-1, 1]) k.B(s * 1.22, Y + 0.03, v, 0.85, t, t, W); } k.B(0, Y + h - 0.21, v1, t, 0.42, t, W); for (const u of [-a, a]) for (const y of [0.03, h - 0.42, h]) k.B(u, Y + y, (v0 + v1) / 2, t, t, v1 - v0, W); for (const u of [-a, a]) k.B(u, Y + h / 2, (v0 + v1) / 2, t, h, t, W); }
    // sign: each letter its own colour, a chef's hat on the first a, a whisk on the g
    k.B(0, 5.45, 0.36, 6.1, 1.06, 0.14, '#eeeeea'); for (const u of [-2.6, 0, 2.6]) k.B(u, 6.15, 0.3, 0.05, 0.5, 0.05, '#c9cbc9');
    k.T('', 0, 5.45, 0.44, 6.06, 1.02, { bg: '#f1f1ed', glow: 0.18, draw: (g, w, h) => {
      const C = ['#6e2a2c', '#d97a35', '#b8322c', '#8a7440', '#2f9a86', '#3f9a55', '#6cb52e', '#2f78c4'], S0 = 'Cooper Black,"Rockwell Extra Bold",Rockwell,Georgia,serif'; let x = w * 0.2; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
      [...'Kravings'].forEach((c, i) => { const s = i ? 0.72 : 0.86; g.font = `800 ${h * s}px ${S0}`; g.save(); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowOffsetX = h * 0.012; g.shadowOffsetY = h * 0.018; g.shadowBlur = h * 0.02; g.fillStyle = C[i]; g.fillText(c, x, h * 0.72); g.restore(); const m = g.measureText(c).width;
        if (i === 2) { g.fillStyle = '#e8b22c'; for (const [a, b, r] of [[0.28, 0.17, 0.085], [0.5, 0.12, 0.1], [0.74, 0.17, 0.085]]) { g.beginPath(); g.arc(x + m * a, h * b, h * r, 0, 7); g.fill(); } g.fillRect(x + m * 0.22, h * 0.17, m * 0.58, h * 0.15); g.fillStyle = '#c9931c'; g.fillRect(x + m * 0.22, h * 0.285, m * 0.58, h * 0.02); }
        if (i === 6) { g.strokeStyle = C[6]; g.lineWidth = h * 0.05; g.beginPath(); g.moveTo(x + m * 0.8, h * 0.3); g.lineTo(x + m * 1.12, h * 0.13); g.stroke(); g.fillStyle = '#dcefc9'; g.beginPath(); g.arc(x + m * 0.45, h * 0.24, h * 0.085, 0, 7); g.fill(); } x += m + h * 0.055; });
      g.fillStyle = '#3a3d40'; g.font = `italic 600 ${h * 0.135}px Georgia,serif`; g.fillText('Your happy place', w * 0.225, h * 0.9); } });
    k.B(2.55, 4.72, 0.3, 0.92, 0.27, 0.06, '#e6e2d4'); k.T('SMART', 2.55, 4.72, 0.34, 0.86, 0.22, { bg: '#e0a32c', fg: '#4a3310', wt: 800 });
    k.B(2.75, Y + 0.95, 0.75, 0.78, 1.85, 0.05, '#e6e6e0', { ry: -0.35 }); k.T(['EAT', 'FRESH', 'SUBS'], 2.76, Y + 0.96, 0.8, 0.74, 1.78, { ry: -0.35, bg: '#1f7a3c', fg: '#f3d23a', wt: 800, sz: 0.5 }); k.B(3.55, Y + 0.75, 0.35, 0.5, 1.5, 0.04, '#dfe5ea'); solid(B[34].b.p, 6); floor(k, -4.45, 4.45, -2.4, 2.55, Y); floor(k, -4.45, 4.45, 2.55, 3.08, 0.3); floor(k, -4.5, 4.5, 3.08, 3.43, 0.15);
    out.places.push({ n: 'Kravings', c: k.Q(0, 9), go: [k.Q(-0.8, 12.5), k.Q(0, 0), 3.6], key: 1 }); out.kk = k;
  }
  buildTwins(api, K);
  buildCentral(api, K); buildAcademic(api, K); buildBlocks(api, K); buildHalls(api, K); buildCourts(api, K);
  buildOAT(api, K);
  buildTAN(api, K);
  buildCOS(api, K);
  for (const h of out.lowHedges || []) K.hedge(...h); // Nirvana's round garden
  buildAnantam(api, K);
  out.landFinish = K.finish;
}
