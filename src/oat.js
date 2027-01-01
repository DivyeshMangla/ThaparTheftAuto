// Open Air Theatre (OAT), the stepped theatre behind the COS shops.
// Levels and step sizes: the architects' plan and sections (Arkitekturel Grids, 2011). Position and curves: satellite view and map outline.
// Colours and details: the architects' photos. Guessed: the exact line of the patterned ramp under the trees, small steps beside the stage.
import * as T from 'three';
import { pieces } from './shaders.js';
import { inside } from './geometry.js';

const C = [-575.7, -40.5], R0 = 59.1, ROWS = 21, RUN = 1.2, RISE = 0.2, H0 = 0.45, TOP = 4.65; // rows are arcs round C
const STONE = '#b87a63', PALE = '#cbbfad', CREAM = '#e9e1cf', COPE = '#a4604c', RAIL = '#6f3527', CONC = '#b3ada1';
export const GREEN_ROOMS = 53;

export function buildOAT(api, K) {
  const { at, box, solid, out } = api, st = { k: 'ts' }, pl = { k: 'pl' }, s1 = { s: 1 }, D2 = Math.PI / 180;
  const P = (r, a) => [C[0] + Math.cos(a * D2) * r, C[1] + Math.sin(a * D2) * r], floor = (p, h) => (out.floors ||= []).push({ p, h });
  const prism = (p, y0, y1, col, name) => { const g = new T.ExtrudeGeometry(new T.Shape(p.map((q) => new T.Vector2(q[0], -q[1]))), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return K.put(g, pieces({ color: col, side: T.DoubleSide, roughness: 0.9 }), name); };
  const line = (a, b) => ({ k: at(a, Math.atan2(b[1] - a[1], b[0] - a[0])), L: Math.hypot(b[0] - a[0], b[1] - a[1]) });
  /* three-bar railing between two points, each with its own height */
  const rail = (a, b, ya, yb = ya) => { const { k, L } = line(a, b), n = Math.max(1, Math.round(L / 1.8)), rz = Math.atan2(yb - ya, L), l = Math.hypot(L, yb - ya); for (const h of [0.35, 0.65, 0.98]) k.B(L / 2, (ya + yb) / 2 + h, 0, l, 0.05, 0.05, RAIL, { rz }); for (let i = 0; i <= n; i++) k.B((i / n) * L, ya + ((yb - ya) * i) / n + 0.5, 0, 0.06, 1, 0.06, RAIL); };

  /* main rows */
  const seats = [[-624.2, -6.6], [-635.3, -0.6], [-622.8, 23.7], [-620.5, 31.2], P(84.6, 116), P(84.7, 110), P(84.7, 104), P(84.7, 97), [-575.9, 44.4], [-575.9, 18]];
  for (let j = 0; j < ROWS; j++) {
    const r = R0 + (j + 0.5) * RUN, h = H0 + j * RISE, da = 1.25;
    for (let a = 90; a < 148; a += da) {
      const m = P(r, a + da / 2); if (!inside(seats, ...m)) continue; const mid = a + da / 2, pale = j === 11 || Math.abs(mid - 109.4) < 0.7 || Math.abs(mid - 126.9) < 0.7;
      box(m[0], h / 2, m[1], (r + RUN / 2) * da * D2 + 0.03, h, RUN + 0.02, pale ? PALE : STONE, Math.PI / 2 - mid * D2, st);
      floor([P(r - RUN / 2, a), P(r - RUN / 2, a + da), P(r + RUN / 2, a + da), P(r + RUN / 2, a)], h);
    }
  }
  /* end walls that climb with the rows */
  for (let j = 0; j < ROWS; j++) { const h = H0 + j * RISE, z = C[1] + R0 + (j + 0.5) * RUN; box(-575.75, (h + 0.45) / 2, z, 0.3, h + 0.45, RUN + 0.02, CREAM, 0, pl); box(-575.75, h + 0.49, z, 0.38, 0.09, RUN + 0.04, COPE); if (j > 4 && j % 3 === 0) box(-575.58, h / 2, z, 0.06, h - 0.7, j % 2 ? 2.6 : 1.5, '#8d4034'); }
  solid([[-575.9, 18.6], [-575.55, 18.6], [-575.55, 43.6], [-575.9, 43.6]], 5);
  { const { k, L } = line(seats[0], seats[1]), n = 11; for (let i = 0; i < n; i++) { const h = H0 + ((i + 1) / n) * 2.5; k.B(((i + 0.5) * L) / n, (h + 0.4) / 2, -0.15, L / n + 0.02, h + 0.4, 0.3, CREAM, pl); k.B(((i + 0.5) * L) / n, h + 0.44, -0.15, L / n + 0.04, 0.09, 0.38, COPE); } k.S(L / 2, -0.15, L, 0.3, 4); }

  /* walkway behind the rows, level with the first floor of COS */
  const arc = [P(84.6, 116), P(84.7, 110), P(84.7, 104), P(84.7, 97)], w0 = [-635.3, -0.6], w1 = [-622.8, 23.7], back = [[-571.4, 47.6], [-576, 47.7], P(88.2, 97), P(88.2, 104), [-601.6, 45.6], [-606.5, 45.5], [-619.5, 32.5], [-625.5, 28.5], [-625.5, 25.1], [-638, 0.8]];
  prism([w0, w1, [-620.5, 31.2], ...arc, [-575.9, 44.2], [-571.4, 44.2], ...back], 0, TOP, '#bdb3a2', 'oat_walkway');
  for (let i = 0; i < 6; i++) { const f = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], a = i / 6, b = (i + 1) / 6; floor([f(w0, w1, a), f(w0, w1, b), f([-638, 0.8], [-625.5, 25.1], b), f([-638, 0.8], [-625.5, 25.1], a)], TOP); }
  floor([w1, [-620.5, 31.2], [-619.5, 32.5], [-625.5, 28.5], [-625.5, 25.1]], TOP); floor([[-620.5, 31.2], P(84.6, 116), [-606.5, 45.5], [-619.5, 32.5]], TOP); floor([P(84.6, 116), arc[1], P(88.2, 104), [-601.6, 45.6], [-606.5, 45.5]], TOP); floor([arc[1], arc[2], P(88.2, 97), P(88.2, 104)], TOP); floor([arc[2], arc[3], [-576, 47.7], P(88.2, 97)], TOP); floor([arc[3], [-575.9, 44.2], [-576, 47.7]], TOP); floor([[-576, 44.2], [-571.4, 44.2], [-571.4, 47.7], [-576, 47.7]], TOP);
  rail(w0, w1, TOP); rail([-638, 0.8], w0, TOP); rail([-571.5, 47.6], P(88.2, 97), TOP); rail(P(88.2, 97), P(88.2, 104), TOP); rail(P(88.2, 104), [-601.6, 45.6], TOP);

  // Round recessed fixtures on the paved walk, following the curved seating.
  for(let i=0;i<9;i++){
    const q=at(P(85.34,98+i*2.1));
    q.C(0,TOP+.008,0,.145,.023,'#4a4641');
    q.C(0,TOP+.023,0,.103,.015,'#fff1cd',{k:'e'});
  }
  /* upper tier: two blocks of seven rows, with stepped side walls */
  for (const [a, b, n] of [[[-638, 0.8], [-625.9, 24.4], 6], [[-619.5, 32.5], [-606.5, 45.5], 7]]) {
    const { k, L } = line(a, b); for (let j = 0; j < n; j++) { const h = TOP + (j + 1) * RISE, v = (j + 0.5) * RUN; for (let u = 0; u < 6; u++) k.B(((u + 0.5) * L) / 6, h / 2, v, L / 6 + 0.01, h, RUN + 0.02, STONE, st); floor([k.Q(0.3, v - RUN / 2), k.Q(L - 0.3, v - RUN / 2), k.Q(L - 0.3, v + RUN / 2), k.Q(0.3, v + RUN / 2)], h); for (const u of [0.12, L - 0.12]) { k.B(u, (h + 0.75) / 2, v, 0.26, h + 0.75, RUN + 0.02, CREAM, pl); k.B(u, h + 0.79, v, 0.34, 0.09, RUN + 0.04, COPE); } }
    k.B(L / 2, 4, n * RUN + 0.15, L, 8, 0.3, CREAM, pl); k.B(L / 2, 8.05, n * RUN + 0.15, L + 0.1, 0.14, 0.42, COPE); k.B(L / 2, 6.85, n * RUN - 0.02, L, 1.6, 0.06, '#8a4136', { k: 't' }); for (let i = 0; i < Math.floor(L / 2.6); i++) k.B(1.5 + i * 2.6, 6.95, n * RUN - 0.06, 1.1, 0.7, 0.06, '#1c2326', { k: 'g' });
    k.S(L / 2, n * RUN + 0.15, L, 0.4, 9); for (const u of [0.1, L - 0.1]) k.S(u, (n * RUN) / 2, 0.2, n * RUN, 7);
  }
  /* concrete portals over the two stairs down to the shops */
  for (const [p, th] of [[[-624.2, 27.6], 1.0], [[-603.3, 46.2], 0.55]]) { const k = at(p, th); for (const u of [-2.6, 2.6]) for (const v of [0.4, 4.2]) { k.B(u, TOP + 1.6, v, 0.55, 3.2, 0.55, CONC, pl); k.S(u, v, 0.55, 0.55, 8); } k.B(0, TOP + 3.55, 2.3, 7, 0.75, 5.4, CONC, pl); }

  /* stage: raised floor with a bowed front, tall back wall, four fins at each side. u runs along the wall, v towards the seats */
  const g = at([-592.95, -8.35], Math.atan2(14.1, 25.7)), W = 14.65, SH = 1.05, fr = (u) => 17 - 8.5 * (u / 22) ** 2, N = 22, front = Array.from({ length: N + 1 }, (_, i) => -22 + (i * 44) / N), stage = [[0, 0], [W, 0], [20.6, 4.4], ...front.slice().reverse().map((u) => [u, fr(u)]), [-20.6, 4.4], [-W, 0]].map(([u, v]) => g.Q(u, v));
  prism([...Array.from({ length: 23 }, (_, i) => P(R0 + 0.05, 90 + i * 2.49)), [-619.6, -11.2], g.Q(-W, 0), g.Q(W, 0), [-575.9, 9]], 0, 0.25, '#cfc3b0', 'oat_floor'); prism(stage, 0.2, SH, '#c1b9ab', 'oat_stage'); floor(stage, SH);
  { floor([[-597, 4], P(R0, 90), P(R0, 100), P(R0, 110), P(R0, 120)], 0.25); floor([[-605, 2], P(R0, 119), P(R0, 130), P(R0, 144.8), [-619.6, -11.2], g.Q(-W, 0)], 0.25); floor([[-585, 8], P(R0, 101), P(R0, 90), [-575.9, 9], g.Q(W, 0)], 0.25); }
  for (let i = 0; i < N; i++) { const a = g.Q(front[i], fr(front[i])), b = g.Q(front[i + 1], fr(front[i + 1])), { k, L } = line(a, b); k.B(L / 2, 0.62, 0.03, L + 0.03, 0.75, 0.08, '#4b3a34'); k.B(L / 2, SH - 0.02, 0.02, L + 0.04, 0.09, 0.22, COPE); }
  g.B(-1, SH + 0.012, 8.5, 8, 0.024, 6, '#b98d78', st); // the reddish patch in the middle
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = SH - (i + 1) * 0.16, v = fr(17.5) + 0.2 + i * 0.42; g.B(s * 17.5, h / 2, v, 5, h, 0.44, i % 2 ? "#a35041" : "#ae5a49", st); g.B(s * 17.5, h, v + 0.2, 5, 0.03, 0.06, COPE); floor([g.Q(s * 17.5 - 2.5, v - 0.42), g.Q(s * 17.5 + 2.5, v - 0.42), g.Q(s * 17.5 + 2.5, v + 0.22), g.Q(s * 17.5 - 2.5, v + 0.22)], h); }
  g.B(0, 3.05, -0.2, 2 * W, 6.1, 0.4, CREAM, pl); g.B(0, 6.16, -0.2, 2 * W + 0.1, 0.14, 0.52, COPE); g.S(0, -0.2, 2 * W, 0.4, 7);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const u = s * (W + 1.6 + i * 1.95), v = 4 + i * 1.95; g.B(u, 2.75, v, 4, 5.5, 0.3, i%2 ? '#d29b8d' : CREAM, pl);
    g.B(u,SH+.146,v+.16,4,.29,.062,'#a1715f');
    for(const y of [2.5,4.25])g.B(u,y,v+.154,4,.024,.015,'#a78673'); g.B(u, 5.55, v, 4.08, 0.12, 0.4, COPE); g.S(u, v, 4, 0.35, 6); }
  for(let i=-5;i<=5;i++){
    g.B(i*2.59,3.58,.006,.016,5.01,.015,'#b8a895',s1);
    g.B(i*2.59,SH+.006,4.29,.012,.011,8.51,'#90877c',s1);
  }
  g.B(0,SH+.17,.046,2*W,.34,.106,'#985545',st);
  // the ends are closed on the outside, so from the ramps each looks like one stepped white block
  for (const s of [-1, 1]) for (const [a, b] of [[[s * W, -0.2], [s * 18.25, 4]], [[s * 18.25, 4], [s * 24.1, 9.85]]]) { const p = g.Q(...a), q = g.Q(...b), { k, L } = line(p, q); k.B(L / 2, 2.72, 0, L, 5.44, 0.3, CREAM, pl); k.B(L / 2, 5.5, 0, L + 0.05, 0.12, 0.4, COPE); k.S(L / 2, 0, L, 0.35, 6); }
  for (const u of [-9, -3, 4, 10]) { g.B(u, 3.9, 0.06, 0.26, 0.36, 0.14, '#2a2c2e', s1); g.B(u + 1.5, 2.4, 0.03, 0.14, 0.2, 0.05, '#3a3a38', s1); }

  /* green rooms behind the wall */
  const gr = api.D.b.find((b) => b.i === GREEN_ROOMS).p.map(([x, z]) => [x + 1.25, z - 2.2]); // the mapped outline sits a little in front of the stage wall
  prism(gr, 0, 4.45, CREAM, 'oat_green_rooms'); prism(gr, 4.45, 4.6, '#b5aea0', 'oat_green_roof'); solid(gr, 5);
  for (const [x, z] of [[-590.6, -13], [-588.2, -12], [-585.8, -10.4]]) { box(x, 5.35, z, 1.25, 1.5, 1.25, '#17191b', 0, { k: 'c' }); box(x, 6.16, z, 0.6, 0.2, 0.6, '#17191b', 0, { k: 'c' }); }

  /* straight ramp on the FETE side, up to the walkway */
  { const x = -571.3, z0 = 90.5, z1 = 47.6, L = z0 - z1, n = 43, hy = (i) => 0.12 + ((TOP - 0.12) * i) / n; for (let i = 0; i < n; i++) { const z = z0 - ((i + 0.5) * L) / n, h = hy(i + 1), low = h < 2.3; box(x, low ? h / 2 : h - 0.18, z, 2.9, low ? h : 0.36, L / n + 0.02, '#c6b9a5'); for (const s of [-1, 1]) box(x + s * 1.5, low ? (h + 0.25) / 2 : h - 0.1, z, 0.16, low ? h + 0.25 : 0.75, L / n + 0.02, CREAM, 0, pl); floor([[x - 1.45, z - L / n / 2 - 0.03], [x + 1.45, z - L / n / 2 - 0.03], [x + 1.45, z + L / n / 2 + 0.03], [x - 1.45, z + L / n / 2 + 0.03]], h); if (!low && i % 5 === 0) for (const s of [-1, 1]) box(x + s * 1.2, h / 2, z, 0.35, h, 0.35, CREAM, 0, pl); }
    for (const s of [-1, 1]) { rail([x + s * 1.5, z0], [x + s * 1.5, z1], 0.1, TOP); solid([[x + s * 1.5 - 0.08, z0], [x + s * 1.5 + 0.08, z0], [x + s * 1.5 + 0.08, z1], [x + s * 1.5 - 0.08, z1]], 6); } rail([-571.3 + 1.5, z1], [-571.3 + 1.5, 44.2], TOP); }

  /* curved ramp on the tree side, paved in red and yellow */
  { const Q = [[-606.5, -19.4], [-612.5, -18], [-619, -15.6], [-625.5, -11.8], [-631, -7.8], [-635.5, -4.4], [-640, -1.2]], len = Q.slice(1).map((q, i) => Math.hypot(q[0] - Q[i][0], q[1] - Q[i][1])), tot = len.reduce((a, b) => a + b, 0); let s0 = 0;
    for (let i = 0; i < len.length; i++) { const { k, L } = line(Q[i], Q[i + 1]), n = Math.round(L / 1), y = (u) => 0.12 + ((TOP - 0.12) * (s0 + u)) / tot; for (let j = 0; j < n; j++) { const u = ((j + 0.5) * L) / n, h = y(((j + 1) * L) / n); k.B(u, h / 2, 0, L / n + 0.12, h, 2.8, '#9c3f2c'); if (j % 2 === 0) { for (const v of [-0.42, 0.42]) k.B(u, h + 0.012, v, 0.95, 0.024, 0.2, '#d8ab35', s1); for (const e of [-0.4, 0.4]) k.B(u + e, h + 0.012, 0, 0.2, 0.024, 1, '#d8ab35', s1); } for (const v of [-1.22, 1.22]) k.B(u, h + 0.012, v, L / n + 0.1, 0.024, 0.22, '#d8ab35', s1); for (const v of [-1.5, 1.5]) k.B(u, (h + 0.3) / 2, v, L / n + 0.14, h + 0.3, 0.18, CREAM, pl); floor([k.Q(u - L / n / 2 - 0.15, -1.4), k.Q(u + L / n / 2 + 0.15, -1.4), k.Q(u + L / n / 2 + 0.15, 1.4), k.Q(u - L / n / 2 - 0.15, 1.4)], h); }
      for (const v of [-1.5, 1.5]) { rail(k.Q(0, v), k.Q(L, v), y(0) + 0.1, y(L) + 0.1); if (i < len.length - 1 || v < 0) k.S(L / 2, v, L, 0.16, 6); } s0 += L; }
    // landing that joins the ramp to the walkway
    const e = [[-641.4, -2.2], [-641.2, 1.2], [-638, 0.8], [-635.3, -0.6], [-637.6, -3]]; prism(e, 0, TOP, '#bdb3a2', 'oat_landing'); floor(e, TOP); }

  /* poplars and bushes on the mound to the north; open ground kept clear */
  for (let i = 0; i < 9; i++) (out.trees2 ||= []).push([-642 + i * 5.6, -22 - ((i * 7) % 5) + Math.min(0, i - 7) * -0.3, 1.25 + ((i * 3) % 4) * 0.12, 1.9]);
  (out.noTrees ||= []).push([[-645, -3], [-606, -20], [-583, -14], [-569, 0], [-569, 91], [-577, 74], [-600, 60], [-634, 36]]);
  out.places.push({ n: 'OAT (Open Air Theatre)', c: [-600, 14], go: [[-598.5, 33.5], [-594, -6], 2.2], y: 3.45, key: 1 }, { n: 'OAT stage', c: [-593, 0], go: [g.Q(0, 4), [-606, 26], 3.4], y: SH, key: 1 }, { n: 'OAT walkway', c: [-630, 12], go: [[-636.2, 0.9], [-597, 6], TOP - 0.6], y: TOP, key: 1 });
}
