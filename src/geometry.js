// Learning Laboratory, modelled in metres from the architects' published plan and section.
// x = east, z = south, y = up. Origin = north-west corner of the podium.
// Runs in the browser and in Node (tools/bake.mjs), so both see identical vertices.
import { ShapeUtils, Vector2 } from 'three';

/* Browsers differ in the last digit of sines and distances, which can add or drop a sliver of wall. The saved light needs the same corners
   everywhere, so those results are rounded to twelve decimals here. */
const real = globalThis.Math, even = (f) => (...a) => real.round(f(...a) * 1e12) / 1e12;
const Math = Object.defineProperties({}, Object.getOwnPropertyDescriptors(real)); Math.hypot = (...a) => real.sqrt(a.reduce((t, v) => t + v * v, 0)); for (const k of ['sin', 'cos', 'tan', 'acos', 'asin', 'atan', 'atan2']) Math[k] = even(real[k]);

export const DECK = 9; // podium height: architects' elevation scaled by the plan (8.4 to 9.3), checked against a person in the road photo
export const SEATS = 20, TUBE_Y = 7.1; // seat tiers in the big steps; height of the tube lights under the deck
const T = 0.55; // deck thickness

/* ---------- plan ---------- */
export const DECK_POLY = [[0, 0], [132, 0], [254.8, 32.5], [254.8, 45.2], [132, 45.2], [132, 131.8], [-122.6, 131.8], [-122.6, 123.6], [0, 100.7]];
export const STAIR = { x0: 78.4, x1: 104.6, z0: 50.8, z1: 70.6 };
export const SOF = 0.95; // depth of the sloping slab under the steps
export const CSED = { c: [101.6, 32.76], th: Math.atan2(-6.8, 19.1), w: 9, h: 4.75 }; // main doors, in the red wall facing the pool
export const TOWERS = [
  { n: 'north', top: 31.8, split: 2.9, p: [[30.4, 0], [107.1, 0], [107.1, 30.8], [88, 37.6], [30.4, 14.9]], k: ['flat', 'end', 'facet', 'diag', 'end'] },
  { n: 'cs', top: 28, split: 6, p: [[0, 50.8], [61.7, 50.8], [61.7, 74.7], [18, 92.2], [10.1, 88.3], [0, 85]], k: ['flat', 'end', 'diag', 'facet', 'facet', 'end'] },
  { n: 'library', top: 31.5, split: 8, p: [[51.4, 117.8], [111.6, 92.8], [131.8, 101.4], [131.8, 131.8], [51.4, 131.8]], k: ['diag', 'facet', 'end', 'flat', 'end'] },
];
export const VOIDS = [
  [[0.4, 0.4], [30.4, 0.4], [30.4, 14.9], [88, 37.6], [84.5, 40.4], [14.7, 12.2], [0.4, 17.5]],
  [[61.7, 50.8], [104.6, 50.8], [104.6, 61.7], [20, 94.6], [18, 92.2], [61.7, 74.7]],
  [[15.8, 131.4], [15.8, 125.2], [23, 125.2], [108.5, 89.8], [111.6, 92.8], [51.4, 117.8], [51.4, 131.4]],
  [[-20.2, 111.6], [0.3, 111.6], [0.3, 117.8]],
  [[136, 24], [165.8, 32.2], [149.7, 38.4]],
];
/* what stands under the deck, read off the architects' ceiling plan */
const turned = (c, th, w, d) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + (a * w * Math.cos(th) - b * d * Math.sin(th)) / 2, c[1] + (a * w * Math.sin(th) + b * d * Math.cos(th)) / 2]);
const poolC = [110.8, 62.3], poolR = 11.6, poolA = Math.acos((104.95 - 110.8) / 11.6);
export const POOL = { c: poolC, r: poolR, p: Array.from({ length: 41 }, (_, i) => { const a = -poolA + (i / 40) * 2 * poolA; return [poolC[0] + Math.cos(a) * poolR, poolC[1] + Math.sin(a) * poolR]; }) };
export const KIOSK = { c: [113.9, 75.15], th: 0.749 }; KIOSK.p = turned(KIOSK.c, KIOSK.th, 14, 4.7);
export const PAV = { c: [61.9, 94.3], th: -0.373, w: 48.3, d: 13.3 }; PAV.p = turned(PAV.c, PAV.th, PAV.w, PAV.d); // lecture rooms LP 105 to 107
export const HALL = [4, 47, 28.3, 40.3]; // x0, x1, z0, z1
export const SPIRALS = [{ c: [34.8, 120.8], r0: 3.9, r1: 7, end: -0.62, sweep: 5.17 }, { c: [7.97, 10.6], r0: 2.3, r1: 4.8, end: 1.22, sweep: 5.17, bridge: 1 }];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const deckY = (x) => DECK * Math.min(clamp((x + 122.6) / 112.6, 0, 1), clamp((254.8 - x) / 112.8, 0, 1));
export const inside = (p, x, z) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
};
export const edgeDist = (p, x, z) => {
  let best = 1e9;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length], dx = b[0] - a[0], dz = b[1] - a[1];
    const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
    best = Math.min(best, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t));
  }
  return best;
};
/* tube lights hung under the deck: [x, z, turn] */
export const TUBES = (() => { const L = []; for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const x = 8.4 * i + (j % 2) * 4.2, z = 8.4 * j + 0.2; if (x < 1 || x > 131 || !inside(DECK_POLY, x, z) || [...VOIDS, ...TOWERS.map((t) => t.p)].some((p) => inside(p, x, z) || edgeDist(p, x, z) < 2) || edgeDist(PAV.p, x, z) < 0.5 || inside(PAV.p, x, z) || (x > HALL[0] && x < HALL[1] && z > HALL[2] && z < HALL[3])) continue; L.push([x, z, (i + j) % 3 ? 0.39 : -0.39]); } return L; })();
let seed = 7;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

/* ---------- mesh builder: polygons cut to a regular grid so light can be stored at the corners ---------- */
class Mesh {
  constructor() { this.pos = []; this.nor = []; this.tan = []; this.uv = []; this.idx = []; this.map = new Map(); }
  vert(p, n, t, uv) {
    const k = p.map((v) => Math.round(v * 200)).join() + '|' + n.map((v) => Math.round(v * 50)).join();
    let i = this.map.get(k);
    if (i === undefined) {
      i = this.pos.length / 3;
      this.map.set(k, i);
      this.pos.push(...p); this.nor.push(...n); this.tan.push(...t); this.uv.push(...uv);
    }
    return i;
  }
}
const clipHalf = (poly, ax, v, sgn) => {
  const o = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], da = (a[ax] - v) * sgn, db = (b[ax] - v) * sgn;
    if (da >= 0) o.push(a);
    if (da * db < 0) { const t = da / (da - db); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return o;
};
/* outline + holes in 2D (u,v); place(u,v) gives {p,n}; t = tangent */
function face(m, outline, holes, L, place, n, t) {
  const V = (q) => new Vector2(q[0], q[1]);
  let o = outline.map(V);
  if (ShapeUtils.isClockWise(o)) o.reverse();
  const hs = holes.map((h) => { const r = h.map(V); if (!ShapeUtils.isClockWise(r)) r.reverse(); return r; });
  const all = [o, ...hs].flat();
  for (const tri of ShapeUtils.triangulateShape(o, hs)) {
    const q = tri.map((i) => [all[i].x, all[i].y]);
    const u0 = Math.min(...q.map((a) => a[0])), u1 = Math.max(...q.map((a) => a[0])), v0 = Math.min(...q.map((a) => a[1])), v1 = Math.max(...q.map((a) => a[1]));
    for (let i = Math.floor(u0 / L); i * L < u1; i++) {
      const s = clipHalf(clipHalf(q, 0, i * L, 1), 0, (i + 1) * L, -1);
      if (s.length < 3) continue;
      for (let j = Math.floor(v0 / L); j * L < v1; j++) {
        const c = clipHalf(clipHalf(s, 1, j * L, 1), 1, (j + 1) * L, -1);
        if (c.length < 3) continue;
        const ids = c.map((a) => m.vert(place(a[0], a[1]), n, t, a));
        for (let k = 1; k + 1 < ids.length; k++) {
          let [a, b, d] = [ids[0], ids[k], ids[k + 1]];
          if (a === b || b === d || a === d) continue;
          const P = (i) => m.pos.slice(i * 3, i * 3 + 3), A = P(a), B = P(b), D = P(d);
          const e = B.map((x, i) => x - A[i]), f = D.map((x, i) => x - A[i]);
          const cr = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
          if (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] < 0) [b, d] = [d, b];
          m.idx.push(a, b, d);
        }
      }
    }
  }
}
const rect = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];

export function build() {
  seed = 7;
  const M = {}, g = (k) => (M[k] ??= new Mesh());
  const fins = [], bars = [], mull = [], cap = []; // instanced parts: {p:[x,y,z], ry, s:[w,h,d], n:[..], tone}

  /* a wall frame from a to b, facing away from `inn` */
  const frame = (a, b, inn, turn) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    let n = [d[1], -d[0]];
    if ((inn[0] - a[0]) * n[0] + (inn[1] - a[1]) * n[1] > 0 !== !!turn) n = [-n[0], -n[1]];
    return { a, b, L, d, n, at: (u, y, o = 0) => [a[0] + d[0] * u + n[0] * o, y, a[1] + d[1] * u + n[1] * o] };
  };
  const wall = (k, f, outline, holes = [], o = 0, L = 1.4, flip = 1) =>
    face(g(k), outline, holes, L, (u, v) => f.at(u, v, o), [f.n[0] * flip, 0, f.n[1] * flip], [f.d[0], 0, f.d[1]]);
  /* the four sides of an opening going back into the wall */
  const reveal = (k, f, u0, u1, y0, y1, dep) => {
    const N = [f.n[0], 0, f.n[1]], D = [f.d[0], 0, f.d[1]], neg = (a) => a.map((v) => -v);
    face(g(k), rect(0, dep, y0, y1), [], 1.4, (q, v) => f.at(u0, v, -q), D, N);
    face(g(k), rect(0, dep, y0, y1), [], 1.4, (q, v) => f.at(u1, v, -q), neg(D), N);
    face(g(k), rect(u0, u1, 0, dep), [], 1.4, (u, q) => f.at(u, y1, -q), [0, -1, 0], D);
    face(g(k), rect(u0, u1, 0, dep), [], 1.4, (u, q) => f.at(u, y0, -q), [0, 1, 0], D);
  };
  const ang = (f) => -Math.atan2(f.d[1], f.d[0]);
  /* sandstone fins: bands about 1.2 m tall, each band turned the other way */
  const jali = (f, u0, u1, y0, y1, open) => {
    const bands = Math.round((y1 - y0) / 1.2), h = (y1 - y0) / bands, pitch = 0.44, n = Math.floor((u1 - u0) / pitch);
    for (let b = 0; b < bands; b++)
      for (let i = 0; i < n; i++) {
        const u = u0 + ((i + 0.5) * (u1 - u0)) / n, gap = open(u / f.L) && rnd() < 0.75;
        const s = b % 2 ? 1 : -1, a = s * (gap ? 1.05 + rnd() * 0.3 : 0.42 + (rnd() - 0.5) * 0.16);
        fins.push({ p: f.at(u, y0 + (b + 0.5) * h, -0.1), ry: ang(f) + a, s: [0.46, h - 0.025, 0.045], n: [f.n[0], 0, f.n[1]], tone: rnd() });
      }
    wall('dark', f, rect(u0, u1, y0, y1), [], -0.55, 2.4);
    reveal('stone', f, u0, u1, y0, y1, 0.55);
  };
  const glazing = (f, u0, u1, y0, y1, pitch, dep) => {
    wall('glass', f, rect(u0, u1, y0, y1), [], -dep, 2.4);
    reveal('steel', f, u0, u1, y0, y1, dep);
    const n = Math.max(1, Math.round((u1 - u0) / pitch));
    for (let i = 0; i <= n; i++)
      mull.push({ p: f.at(u0 + ((u1 - u0) * i) / n, (y0 + y1) / 2, -dep / 2), ry: ang(f), s: [0.09, y1 - y0, dep], n: [f.n[0], 0, f.n[1]], tone: rnd() });
  };
  const atSpiral = (x, z) => SPIRALS.some((s) => { const d = Math.hypot(x - s.c[0], z - s.c[1]); let a = Math.atan2(z - s.c[1], x - s.c[0]) - s.end; a = Math.atan2(Math.sin(a), Math.cos(a)); return d > s.r0 && d < s.r1 + 0.2 && Math.abs(a) < 0.75; }); // gap where a spiral stair arrives
  const railing = (a, b, inn) => {
    const f = frame(a, b, inn), n = Math.floor(f.L / 0.15);
    for (let i = 0; i <= n; i++) {
      const u = (f.L * i) / n, q = f.at(u, 0); if (atSpiral(q[0], q[2])) continue;
      bars.push({ p: [q[0], deckY(q[0]) + 0.52, q[2]], ry: ang(f) + 1.57, rz: (rnd() - 0.5) * 0.14, s: [0.075, 1.0, 0.012], n: [0, 1, 0], tone: rnd() });
    }
    const m = Math.ceil(f.L / 3);
    for (let i = 0; i < m; i++) {
      { const q = f.at((f.L * (i + 0.5)) / m, 0); if (atSpiral(q[0], q[2])) continue; }
      const A = f.at((f.L * i) / m, 0), B = f.at((f.L * (i + 1)) / m, 0), ya = deckY(A[0]), yb = deckY(B[0]);
      cap.push({ p: [(A[0] + B[0]) / 2, (ya + yb) / 2 + 1.06, (A[2] + B[2]) / 2], ry: ang(f), rz: Math.atan2(yb - ya, f.L / m), s: [f.L / m + 0.01, 0.05, 0.22], n: [0, 1, 0], tone: 0.5 });
    }
  };

  /* ---------- towers ---------- */
  for (const w of TOWERS) {
    const c = w.p.reduce((s, q) => [s[0] + q[0] / w.p.length, s[1] + q[1] / w.p.length], [0, 0]);
    w.p.forEach((a, i) => {
      const f = frame(a, w.p[(i + 1) % w.p.length], c), L = f.L, k = w.k[i], top = w.top, D = DECK;
      const split = top - w.split; // split-faced stone above, sawn stone below
      const holes = [], cut = (u0, u1, y0, y1) => holes.push([u0, u1, y0, y1]);
      if (k === 'diag') {
        jali(f, 0.6, L - 0.6, D + 3.3, split, (t) => t > 0.38 && t < 0.85); cut(0.6, L - 0.6, D + 3.3, split);
        glazing(f, 0.6, L - 0.6, D + 0.05, D + 3.2, 1.15, 0.45); cut(0.6, L - 0.6, D + 0.05, D + 3.2);
        for (const [y0, y1] of [[0.08, 2.72], [2.88, 3.75], [3.91, 6.2], [6.36, D - 0.75]]) {
          // Keep the ground-level vestibule free of the continuous glass and mullion grid.
          if (y0 < 1) {
            const [u,r] = w.n === 'library' ? [50.6,4] : w.n === 'north' ? [L-17,3.4] : [L-14,4.2];
            glazing(f, .6, u-r, y0, y1, 1.25, .5);
            glazing(f, u+r, L-.6, y0, y1, 1.25, .5);
          } else glazing(f, .6, L-.6, y0, y1, 1.25, .5);
          cut(.6, L-.6, y0, y1);
        }
      } else if (k === 'end') {
        const y0 = D + 6.2, y1 = top - 0.5, lib = w.n === 'library', cs = w.n === 'cs';
        jali(f, 0.35, L - 0.35, y0, y1, lib ? (t) => rnd() < 0.3 + 0.7 * t : (t) => (cs ? t < 0.22 : t > 0.7)); cut(0.35, L - 0.35, y0, y1);
        if (w.n === 'library') for (const [a, b, dep] of [[2.1, 9.7, 5], [13.1, 15.5, 5]]) { glazing(f, a, b, 0.05, 3, 1.3, dep); cut(a, b, 0.05, 3); } // the open bays at the east end
        if (L > 20) { const u = lib ? 14 : L * (cs ? 0.42 : 0.56), v = u + (lib ? 3.7 : 2.9); glazing(f, u, v, D + 2.5, y0 - 0.03, 1.3, 0.12); cut(u, v, D + 2.5, y0 - 0.03); }
        if (L > 20 && !lib) { const [a, b, t] = cs ? [0.62, 0.92, 1.1] : [0.06, 0.36, 2.5]; glazing(f, L * a, L * b, D + 0.05, D + t, 1.0, 0.25); cut(L * a, L * b, D + 0.05, D + t); }
      } else if (k === 'flat' && w.n === 'library') { // long south wall, measured from the July 2025 photo
        for (const [y0, y1] of [[7.9, 10.3], [11.95, 14.5], [16, 18.75]]) { jali(f, 0.6, L - 0.6, y0, y1, () => true); cut(0.6, L - 0.6, y0, y1); }
        for (const [a, b] of [[0.6, 41.3], [45.7, L - 0.6]]) { jali(f, a, b, 0.04, 2.42, () => true); cut(a, b, 0.04, 2.42); }
        glazing(f, 41.5, 45.5, 0.04, 2.42, 1, 0.35); cut(41.5, 45.5, 0.04, 2.42);
      } else if (k === 'flat' && w.n === 'north') { // road side, measured from the architects' photo: three fin rows, then white marble, a louvre and the lab doors at ground level
        for (const [y0, y1] of [[10.8, 13.5], [15.6, 18.4], [20.8, 23.6]]) { jali(f, 0.6, L - 2, y0, y1, () => true); cut(0.6, L - 2, y0, y1); }
        const m0 = L - 17.6, m1 = L - 2; cut(m0, m1, 0.05, 3.2); wall('marble', f, rect(m0, m1, 0.05, 3.2), [], -0.14, 1.4); reveal('marble', f, m0, m1, 0.05, 3.2, 0.14);
        glazing(f, m0 - 2.7, m0 - 0.05, 0.05, 3.2, 0.3, 0.16); cut(m0 - 2.7, m0 - 0.05, 0.05, 3.2);
        for (let i = 0; i < 6; i++) { const b = m0 - 3.1 - i * 9.2, a = b - 8.5; if (a < 0.5) break; glazing(f, a, b, 0.05, 3.2, 1.06, 0.3); cut(a, b, 0.05, 3.2); }
      } else if (k === 'flat') {
        cut(26.55,34.85,.03,5.9);
        reveal('stone', f,26.55,34.85,.03,5.9,.32);
        const u0 = L * 0.62, u1 = L * 0.93;
        jali(f, u0, u1, split - 4.8, top - 1.2, () => true); cut(u0, u1, split - 4.8, top - 1.2);
        jali(f, L * 0.08, L * 0.46, split - 7.2, split, (t) => t > 0.3); cut(L * 0.08, L * 0.46, split - 7.2, split);
        glazing(f, u0, u1, D + 0.05, D + 2.9, 1.5, 0.2); cut(u0, u1, D + 0.05, D + 2.9);
        glazing(f, L * 0.52, L * 0.52 + 2.2, D + 0.05, D + 2.6, 1.1, 0.12); cut(L * 0.52, L * 0.52 + 2.2, D + 0.05, D + 2.6);
      } else if (L > 14) {
        if (w.n === 'north') { const u = Math.hypot(CSED.c[0] - a[0], CSED.c[1] - a[1]); reveal('stone', f, u - CSED.w / 2, u + CSED.w / 2, 0.03, CSED.h, 0.4); cut(u - CSED.w / 2, u + CSED.w / 2, 0.03, CSED.h); }
        const lib = w.n === 'library', u0 = L * (lib ? 0.38 : 0.12), u1 = L * (lib ? 0.92 : 0.62); // white marble recess at the entrance corner
        cut(u0, u1, D + 0.05, D + 4.6);
        wall('marble', f, rect(u0, u1, D + 0.05, D + 4.6), [], -3.6, 1.4);
        reveal('marble', f, u0, u1, D + 0.05, D + 4.6, 3.6);
        if (!lib) for (const y of [D + 7, D + 10.6]) { glazing(f, L * 0.8, L * 0.8 + 0.9, y, y + 1.9, 0.45, 0.3); cut(L * 0.8, L * 0.8 + 0.9, y, y + 1.9); }
      }
      const part = (k, y0, y1) =>
        wall(k, f, rect(0, L, y0, y1), holes.map(([a, b, c, d]) => [a, b, Math.max(c, y0), Math.min(d, y1)]).filter(([, , c, d]) => d - c > 0.02).map(([a, b, c, d]) => rect(a, b, c === y0 ? c + 0.004 : c, d === y1 ? d - 0.004 : d)));
      part('stone', 0, split);
      part('rough', split, top);
      wall('stone', f, rect(0, L, top - 1.6, top), [], -0.35, 2.4, -1); // inside of the parapet
    });
    face(g('roof'), w.p, [], 4, (x, z) => [x, w.top - 1.6, z], [0, 1, 0], [1, 0, 0]);
    face(g('stone'), w.p, [w.p.map(([x, z]) => [c[0] + (x - c[0]) * 0.985, c[1] + (z - c[1]) * 0.985])], 4, (x, z) => [x, w.top, z], [0, 1, 0], [1, 0, 0]);
  }

  /* ---------- podium: one outline whose notches touch the edges are kept as holes just inside it ---------- */
  const hole2 = VOIDS.concat(TOWERS.map((t) => { const c = t.p.reduce((s, q) => [s[0] + q[0] / t.p.length, s[1] + q[1] / t.p.length], [0, 0]); return t.p.map(([x, z]) => [c[0] + (x - c[0]) * 0.99, c[1] + (z - c[1]) * 0.99]); }));
  const cellIn = (x, z) => inside(DECK_POLY, x, z) && !hole2.some((h) => inside(h, x, z));
  // grid cells, cut exactly by every outline: scan strips between all corner x values
  const polys = [DECK_POLY, ...hole2], xs = new Set([-10, 142]);
  polys.forEach((p) => p.forEach((q) => xs.add(q[0])));
  for (let x = -122.6; x < 254.8; x += 6) xs.add(x);
  const X = [...xs].sort((a, b) => a - b);
  for (let i = 0; i + 1 < X.length; i++) {
    const a = X[i], b = X[i + 1], m = (a + b) / 2, C = [];
    if (b - a < 0.01) continue;
    for (const p of polys) for (let j = 0; j < p.length; j++) {
      const q = p[j], w = p[(j + 1) % p.length];
      if ((q[0] - m) * (w[0] - m) >= 0) continue;
      const at = (x) => q[1] + ((w[1] - q[1]) * (x - q[0])) / (w[0] - q[0]);
      C.push([at(a), at(b), at(m)]);
    }
    C.sort((p, q) => p[2] - q[2]);
    for (let j = 0; j + 1 < C.length; j++) {
      const p = C[j], q = C[j + 1];
      if (q[2] - p[2] < 0.01 || !cellIn(m, (p[2] + q[2]) / 2)) continue;
      const poly = [[a, p[0]], [b, p[1]], [b, q[1]], [a, q[0]]];
      face(g('paving'), poly, [], 1.5, (x, z) => [x, deckY(x), z], [0, 1, 0], [1, 0, 0]);
      face(g('concrete'), poly, [], 2.8, (x, z) => [x, Math.max(0.02, deckY(x) - T), z], [0, -1, 0], [1, 0, 0]);
    }
  }
  /* outer edge: solid stone parapet; ramps stand on stone walls, the middle is open below */
  DECK_POLY.forEach((a, i) => {
    const b = DECK_POLY[(i + 1) % DECK_POLY.length], f = frame(a, b, [66, 66], i === 3 || i === 7); // the ramps' inner sides face the other way
    if (i === 2 || i === 6) return; // the low ends of the ramps
    const n = Math.ceil(f.L / 6);
    for (let j = 0; j < n; j++) {
      const u0 = (f.L * j) / n, u1 = (f.L * (j + 1)) / n, y0 = deckY(f.at(u0, 0)[0]), y1 = deckY(f.at(u1, 0)[0]), mid = f.at((u0 + u1) / 2, 0);
      if (TOWERS.some((t) => edgeDist(t.p, mid[0], mid[2]) < 0.4)) continue;
      const lo = (y) => (Math.min(y0, y1) < DECK - 0.05 ? -0.1 : 3.5), H = 1.2; // the stone edge hangs to 3.5 m above the ground
      wall('stone', f, [[u0, lo(y0)], [u1, lo(y1)], [u1, y1 + H], [u0, y0 + H]], [], 0.02);
      wall('stone', f, [[u0, y0], [u1, y1], [u1, y1 + H], [u0, y0 + H]], [], -0.4, 1.4, -1);
      face(g('stone'), rect(u0, u1, -0.4, 0.02), [], 1.4, (u, o) => { const q = f.at(u, 0, o); q[1] = deckY(q[0]) + H; return q; }, [0, 1, 0], [f.d[0], 0, f.d[1]]);
    }
  });
  /* edges of the openings: slab face and steel railings */
  for (const v of VOIDS) v.forEach((a, i) => {
    const b = v[(i + 1) % v.length], mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = v.reduce((s, q) => [s[0] + q[0] / v.length, s[1] + q[1] / v.length], [0, 0]);
    if (TOWERS.some((t) => edgeDist(t.p, ...mid) < 0.5) || edgeDist(DECK_POLY, ...mid) < 0.6) return;
    const f = frame(a, b, c); f.n = f.n.map((q) => -q); // faces into the opening
    if (!inside(v, mid[0] + f.n[0] * 0.3, mid[1] + f.n[1] * 0.3)) f.n = f.n.map((q) => -q);
    const n = Math.ceil(f.L / 6);
    for (let j = 0; j < n; j++) {
      const u0 = (f.L * j) / n, u1 = (f.L * (j + 1)) / n, y0 = deckY(f.at(u0, 0)[0]), y1 = deckY(f.at(u1, 0)[0]);
      wall('concrete', f, [[u0, Math.max(0, y0 - 2)], [u1, Math.max(0, y1 - 2)], [u1, Math.max(0, y1 - 0.7)], [u0, Math.max(0, y0 - 0.7)]], [], 0.01);
      wall('stone', f, [[u0, Math.max(0, y0 - 0.7)], [u1, Math.max(0, y1 - 0.7)], [u1, y1], [u0, y0]], [], 0.05);
    }
    if (Math.abs(a[0] - STAIR.x1) < 0.1 && Math.abs(b[0] - STAIR.x1) < 0.1) return; // head of the steps
    railing(a, b, c);
  });

  /* ---------- the big steps ---------- */
  {
    // 20 seat-high tiers, with a flight of half-height steps down each side, a slatted rail and a concrete side wall
    const n = SEATS, r = DECK / n, d = (STAIR.x1 - STAIR.x0) / n, z0 = STAIR.z0, z1 = z0 + 1.9, zEnd = (x) => 61.7 + (104.6 - x) * 0.3889 - 0.2, zIn = (x) => zEnd(x) - 2;
    const top = (x0, x1, a, b, y) => face(g('paving'), [[x0, a(x0)], [x1, a(x1)], [x1, b(x1)], [x0, b(x0)]], [], 1.4, (x, z) => [x, y, z], [0, 1, 0], [0, 0, 1]);
    const front = (x, a, b, y0, y1) => face(g('paving'), rect(a(x), b(x), y0, y1), [], 1.4, (z, v) => [x, v, z], [-1, 0, 0], [0, 0, 1]);
    const N0 = () => z0, N1 = () => z1;
    for (let i = 0; i < n; i++) {
      const x0 = STAIR.x0 + d * i, x1 = x0 + d, xm = x0 + d / 2, y = r * (i + 1), h = y - r / 2;
      top(x0, x1, N1, zIn, y); front(x0, N1, zIn, y - r, y - 0.07); face(g('dark'), rect(z1, zIn(x0), y - 0.07, y - 0.02), [], 1.4, (z, v) => [x0 + 0.05, v, z], [-1, 0, 0], [0, 0, 1]); front(x0 - 0.04, N1, zIn, y - 0.03, y);
      for (const [a, b] of [[N0, N1], [zIn, zEnd]]) { top(x0, xm, a, b, h); front(x0, a, b, y - r, h); top(xm, x1, a, b, y); front(xm, a, b, h, y); }
      face(g('stone'), rect(x0, xm, h, y), [], 1.4, (x, v) => [x, v, z1], [0, 0, -1], [1, 0, 0]); face(g('stone'), rect(x0, xm, h, y), [], 1.4, (x, v) => [x, v, zIn(x)], [0, 0, 1], [1, 0, 0]);
    }
    const slope = DECK / (STAIR.x1 - STAIR.x0), S = (x) => (x - STAIR.x0) * slope, xs = STAIR.x0 + SOF / slope;
    for (const [Z, s] of [[N0, -1], [zEnd, 1]]) {
      const L = STAIR.x1 - STAIR.x0, run = (Z(STAIR.x1) - Z(STAIR.x0)) / L, ry = -Math.atan(run), len = Math.hypot(1, run);
for (const o of [0, 0.2]) face(g('concrete'), [[STAIR.x0 - 0.3, 0], [xs, 0], [STAIR.x1, DECK - SOF], [STAIR.x1, DECK], [STAIR.x0, 0.55], [STAIR.x0 - 0.3, 0.55]], [], 2.4, (x, v) => [x, v, Z(x) + s * o], [0, 0, o ? s : -s], [1, 0, 0]);
      const m = 170; for (let i = 0; i <= m; i++) { const x = STAIR.x0 + (L * i) / m; bars.push({ p: [x, S(x) + 0.95, Z(x) + s * 0.1], ry: ry + 1.57, rz: (rnd() - 0.5) * 0.1, s: [0.075, 1.05, 0.012], n: [0, 1, 0], tone: rnd() }); }
      for (let i = 0; i < 9; i++) { const x = STAIR.x0 + (L * (i + 0.5)) / 9; for (const [y, h] of [[1.5, 0.05], [0.5, 0.09]]) cap.push({ p: [x, S(x) + y, Z(x) + s * 0.1], ry, rz: Math.atan(slope / len), s: [(L / 9) * Math.hypot(len, slope) + 0.02, h, 0.16], n: [0, 1, 0], tone: 0.5 }); }
    }
    // a sloping slab, open underneath
    { const q = Math.hypot(slope, 1); face(g('concrete'), [[xs, z0 - 0.2], [STAIR.x1, z0 - 0.2], [STAIR.x1, zEnd(STAIR.x1) + 0.2], [xs, zEnd(xs) + 0.2]], [], 2.4, (x, z) => [x, S(x) - SOF, z], [slope / q, -1 / q, 0], [0, 0, 1]); }
    face(g('concrete'), rect(z0, 61.7, DECK - 1.4, DECK - T), [], 2.4, (z, v) => [104.62, v, z], [1, 0, 0], [0, 0, 1]);
  }

  /* ---------- below the deck: columns and beams ---------- */
  const columns = [];
  const box = (k, x, z, w, d, y0, y1) => {
    for (const [nx, nz, L, o] of [[1, 0, d, w], [-1, 0, d, w], [0, 1, w, d], [0, -1, w, d]])
      face(g(k), rect(-L / 2, L / 2, y0, y1), [], 1.65, (u, v) => (nx ? [x + (nx * o) / 2, v, z + u] : [x + u, v, z + (nz * o) / 2]), [nx, 0, nz], nx ? [0, 0, 1] : [1, 0, 0]);
  };
  for (let x = 4.2; x < 132; x += 8.4) for (let z = 4.2; z < 131; z += 8.4)
    if (cellIn(x, z) && !(Math.abs(x - 30.7) < 4 && z > 42 && z < 51) && !(Math.abs(x - 102.5) < 6 && z > 31 && z < 42) && hole2.every((h) => edgeDist(h, x, z) > 0.8) && !inside(POOL.p, x, z) && !inside(KIOSK.p, x, z) && edgeDist(KIOSK.p, x, z) > 0.8 && !inside(PAV.p, x, z) && edgeDist(PAV.p, x, z) > 0.6 && !(x > HALL[0] - 1 && x < HALL[1] + 1 && z > HALL[2] - 1 && z < HALL[3] + 1) && SPIRALS.every((q) => Math.hypot(x - q.c[0], z - q.c[1]) > q.r1 + 0.8)) { box('concrete', x, z, 0.8, 0.8, 0, DECK - T); columns.push([x, z]); }
  const beam = (fx, fz, dx, dz, len, w, dep) => {
    let run = null;
    const N = [-dz, 0, dx];
    const flush = (t1) => {
      if (run === null || t1 - run < 1) { run = null; return; }
      const y1 = DECK - T, y0 = y1 - dep, t0 = run, P = (t, y, o) => [fx + dx * t - dz * o, y, fz + dz * t + dx * o];
      face(g('concrete'), rect(t0, t1, y0, y1), [], 2.8, (t, y) => P(t, y, w / 2), N, [dx, 0, dz]);
      face(g('concrete'), rect(t0, t1, y0, y1), [], 2.8, (t, y) => P(t, y, -w / 2), N.map((q) => -q), [dx, 0, dz]);
      face(g('concrete'), rect(t0, t1, -w / 2, w / 2), [], 2.8, (t, o) => P(t, y0, o), [0, -1, 0], [dx, 0, dz]);
      run = null;
    };
    for (let t = 0; t <= len; t += 0.5) {
      const x = fx + dx * t, z = fz + dz * t, ok = x > 0 && x < 132 && cellIn(x, z);
      if (ok && run === null) run = t; else if (!ok) flush(t - 0.5);
    }
    flush(len);
  };
  for (let z = 4.2; z < 131; z += 8.4) beam(0, z, 1, 0, 132, 0.45, 0.75);
  for (let x = 4.2; x < 132; x += 8.4) beam(x, 0, 0, 1, 132, 0.45, 0.75);
  for (let c = -132; c < 132; c += 8.4) beam(c, 0, Math.SQRT1_2, Math.SQRT1_2, 187, 0.22, 0.45);
  for (let c = 0; c < 264; c += 8.4) beam(c, 0, -Math.SQRT1_2, Math.SQRT1_2, 187, 0.22, 0.45);

  /* ---------- ground ---------- */
  const flat = (k, poly, y, L) => face(g(k), poly, [], L, (x, z) => [x, y, z], [0, 1, 0], [1, 0, 0]);
  flat('pavers', rect(-1.5, 133.5, -2, 134), 0.03, 1.8);
  flat('lawn', rect(-210, 340, -140, 270), 0, 9);
  for (const r of [rect(-210, 340, 141, 149), rect(-14, 143, -11, -4), rect(-14, -7, -11, 92), rect(143, 150, 54, 141), rect(150, 340, 60, 67), rect(143, 150, -140, -4)]) flat('road', r, 0.045, 3);
  for (const r of [rect(-210, 340, 140.6, 141), rect(-210, 340, 149, 149.4), rect(-14, 143, -4, -3.6), rect(-7, -6.6, -4, 92), rect(150, 340, 59.6, 60)]) flat('kerb', r, 0.14, 3);
  return { meshes: M, inst: { fins, bars, mull, cap }, columns };
}

/* linear albedo per surface, used by the light bake */
export const ALBEDO = { stone: [0.36, 0.125, 0.08], rough: [0.29, 0.095, 0.062], paving: [0.42, 0.165, 0.11], concrete: [0.33, 0.31, 0.28], dark: [0.05, 0.025, 0.02], glass: [0.03, 0.035, 0.04], steel: [0.1, 0.02, 0.015], marble: [0.7, 0.7, 0.69], roof: [0.4, 0.38, 0.35], pavers: [0.46, 0.42, 0.37], lawn: [0.09, 0.12, 0.04], road: [0.09, 0.09, 0.09], kerb: [0.4, 0.38, 0.35] };
export const SUN = (() => { const v = [0.5, 0.62, 0.66], l = Math.hypot(...v); return v.map((q) => q / l); })();
