// Agira Hall (Hostel A), from a July 2025 photo with GPS, a resident's tour video, the satellite roof and photos of its twin buildings.
// Sizes come from matching the photo to the map outline (about 5 px off in 1600). The west, north and outer east walls are partly guessed.
import * as T from 'three';
import { pieces } from './shaders.js';
const OUT = [[-489, 382.5], [-475.6, 383.8], [-469.4, 324.4], [-465.3, 324.6], [-465.3, 329.8], [-448.6, 329.7], [-448.4, 366.5], [-450.8, 366.7], [-450.8, 380], [-434.5, 380], [-435, 333.3], [-441.1, 333.5], [-440.9, 329.7], [-431.9, 329.8], [-431, 316.4], [-465, 316.4], [-465.2, 321.9], [-469.3, 321.4], [-468.4, 312.7], [-480.6, 311.1]];
const F1 = 4.25, FH = 3.05, N = 8, TOP = F1 + FH * N, H = 30.9, D = 1.5;
const GREY = '#8d949b', DARK = '#565c65', CREAM = '#e9e2c6', SLAB = '#efe9d4', RED = '#7c2b27', IRON = '#17181b', WHITE = '#e9e9e4', GRAN = '#2a2d31';

export function buildAgira(api, K) {
  const { at, box, solid, out, sc, pool } = api; let sd = 4177; const rn = () => ((sd = (sd * 48271) % 2147483647) / 2147483647), pl = { k: 'pl' }, gl = { k: 'g' }, s1 = { s: 1 };
  const floor = (k, u0, u1, v0, v1, h) => (out.floors ||= []).push({ p: [k.Q(u0, v0), k.Q(u1, v0), k.Q(u1, v1), k.Q(u0, v1)], h });

  /* red metal screens with a pressed brick-like pattern, all in one mesh */
  const S = { p: [], n: [], u: [], i: [] };
  const sheet = (k, u0, u1, y0, y1, v) => { const a = k.Q(u0, v), b = k.Q(u1, v), n = [-Math.sin(k.th), 0, Math.cos(k.th)], m = S.p.length / 3; for (const [q, y, u] of [[a, y0, u0], [b, y0, u1], [b, y1, u1], [a, y1, u0]]) { S.p.push(q[0], y, q[1]); S.n.push(...n); S.u.push(u / 0.44, y / 0.44); } S.i.push(m, m + 1, m + 2, m, m + 2, m + 3); };
  const screen = (k, u0, u1, y0, y1, v = 0.12, strips = 3) => { sheet(k, u0, u1, y0, y1, v); const w = (u1 - u0) / strips; for (let i = 0; i <= strips; i++) k.B(u0 + i * w, (y0 + y1) / 2, v + 0.05, 0.07, y1 - y0, 0.2, RED); for (let y = y0; y < y1 + 0.1; y += FH) k.B((u0 + u1) / 2, Math.min(y, y1), v - 0.03, u1 - u0, 0.07, 0.06, RED); };

  /* one balcony: slab, door with curtains, railing where no screen covers it */
  const rail = (k, a, b, y, v) => { const m = (a + b) / 2, w = b - a; if (w < 0.25) return; k.B(m, y + 1.08, v, w, 0.06, 0.06, IRON); k.B(m, y + 0.14, v, w, 0.04, 0.04, IRON); for (let u = a + 0.07; u < b; u += 0.15) k.B(u, y + 0.6, v, 0.022, 0.92, 0.022, IRON, s1); };
  const door = (k, u, y, v, w = 2.1) => { const h = 2.35, c = ['#b8662b', '#c98434', '#7f9a34', '#9a4a2c', '#d2b06a'][Math.floor(rn() * 5)]; k.B(u, y + h / 2, v, w, h, 0.06, '#1b2226', gl); k.B(u - w * 0.26, y + h / 2, v + 0.034, w * 0.42, h - 0.14, 0.01, c); if (rn() < 0.6) k.B(u + w * 0.3, y + h / 2, v + 0.034, w * 0.34, h - 0.14, 0.01, c); for (const i of [-0.5, 0, 0.5]) k.B(u + i * w, y + h / 2, v + 0.05, 0.07, h, 0.05, WHITE); k.B(u, y + h, v + 0.05, w + 0.07, 0.07, 0.05, WHITE); };
  const win = (k, a, b, y0, y1, v, n, curt, bar = 0.72) => { const m = (a + b) / 2, w = b - a, h = y1 - y0; k.B(m, (y0 + y1) / 2, v, w, h, 0.06, '#26343a', gl); if (curt) for (let i = 0; i < n; i++) k.B(a + ((i + 0.5) * w) / n, (y0 + y1) / 2, v + 0.034, w / n - 0.12, h - 0.1, 0.01, curt); for (let i = 0; i <= n; i++) k.B(a + (i * w) / n, (y0 + y1) / 2, v + 0.05, 0.06, h, 0.06, WHITE); for (const y of [y0, y0 + h * bar, y1]) k.B(m, y, v + 0.05, w, 0.06, 0.06, WHITE); };
  const louvre = (k, a, b, y0, y1, v) => { k.B((a + b) / 2, (y0 + y1) / 2, v, b - a, y1 - y0, 0.06, '#cfcbbb'); for (let y = y0 + 0.08; y < y1; y += 0.13) k.B((a + b) / 2, y, v + 0.05, b - a - 0.1, 0.035, 0.06, '#f0ede2', { s: 1, rx: 0.5 }); };
  const grooves = (k, a, b, v) => { for (let i = 0; i <= N; i++) for (const d of [0, -0.42]) k.B((a + b) / 2, F1 + i * FH + d, v + 0.004, b - a - 0.04, 0.055, 0.05, '#6b7178'); };
  const blind = (k, a, b, c = GREY, y0 = 0, y1 = H) => { if (b - a < 0.02) return; k.B((a + b) / 2, (y0 + y1) / 2, -0.15, b - a, y1 - y0, 0.3, c, pl); if (c === GREY) grooves(k, a, b, 0); };
  const fin = (k, u, w = 0.3, c = DARK, d = D + 0.1) => k.B(u, H / 2, -d / 2 + 0.08, w, H, d, c, pl);
  const shaft = (k, a, b, slab = 1) => { const m = (a + b) / 2, w = b - a; k.B(m, (F1 + TOP) / 2, -D - 0.1, w, TOP - F1, 0.2, CREAM, pl); k.B(m, (TOP + H) / 2 - 0.15, -0.35, w, H - TOP + 0.3, 0.3, CREAM, pl); if (slab) for (let i = 0; i <= N; i++) k.B(m, F1 + i * FH - 0.17, -D / 2, w, 0.34, D, SLAB); };

  /* wall pieces, each `w` metres wide; a = where it starts, seen from outside, left to right */
  const P = {
    G: (k, a, w) => blind(k, a, a + w),
    /* balconies with a stepped red screen: three strips, shifted one strip at the fifth floor */
    S: (k, a, w, dir = 1) => {
      const f = w / 8.15, U = (u) => a + (dir > 0 ? u : 8.15 - u) * f, R = (p, q) => [Math.min(U(p), U(q)), Math.max(U(p), U(q))], mid = F1 + 4 * FH; shaft(k, a + 0.1, a + w - 0.1); fin(k, U(0.15)); fin(k, U(8), 0.28);
      const lo = R(2.97, 7.25), hi = R(1.55, 5.83); screen(k, ...lo, F1 - 0.35, mid - 0.35); screen(k, ...hi, mid - 0.35, H + 0.25); k.B(U(7.75), (F1 + TOP) / 2, -D + 0.25, 0.3, TOP - F1, 0.7, DARK, pl);
      for (let i = 0; i < N; i++) { const y = F1 + i * FH; door(k, U(1.55), y, -D + 0.03); door(k, U(5.6), y, -D + 0.03); const o = i < 4 ? [R(0.3, 2.97), R(7.25, 7.86)] : [R(0.3, 1.55), R(5.83, 7.86)]; for (const q of o) rail(k, ...q, y, -0.06); if (i % 2 === 0 || rn() < 0.4) K.acUnit(k, U(3.3), y + 2.35, -D + 0.24); }
      k.B(a + w / 2, F1 / 2, -0.42, w, F1, 0.24, CREAM, pl); const c = rn() < 0.7 ? '#c08a2e' : null; win(k, ...R(0.32, 2.66), 0.45, 3.36, -0.28, 3, c); louvre(k, ...R(3.08, 4.24), 0.45, 3.36, -0.28); win(k, ...R(4.56, 7.38), 0.45, 3.36, -0.28, 3, c);
    },
    /* cream wall with two columns of deep-set balconies */
    C: (k, a, w) => {
      const o = [[0.1, 0.4], [0.56, 0.9]].map((q) => q.map((v) => a + v * w)); shaft(k, a, a + w, 0); let p = a; for (const [q, r] of [...o, [a + w, 0]]) { if (q > p) k.B((p + q) / 2, (F1 + H) / 2, -D / 2, q - p, H - F1, D, CREAM, pl); p = r; }
      for (const [q, r] of o) for (let i = 0; i < N; i++) { const y = F1 + i * FH; k.B((q + r) / 2, y - 0.3, -D / 2, r - q, 0.6, D, SLAB); door(k, (q + r) / 2, y, -D + 0.03, Math.min(2.1, r - q - 0.3)); rail(k, q, r, y, -0.1); } for (const [q, r] of o) k.B((q + r) / 2, (TOP + H) / 2 - 0.3, -D / 2, r - q, H - TOP + 0.6, D, CREAM, pl);
      k.B(a + w / 2, F1 / 2, -0.2, w, F1, 0.3, CREAM, pl); win(k, a + w * 0.08, a + w * 0.45, 0.45, 3.36, -0.03, 3); win(k, a + w * 0.55, a + w * 0.92, 0.45, 3.36, -0.03, 3);
    },
    /* the grey end wall with its red strip over a slim slot */
    E: (k, a, w) => { const u0 = a + w * 0.418, u1 = a + w * 0.578; blind(k, a, u0); blind(k, u1, a + w - 0.35); fin(k, a + w - 0.17, 0.34); shaft(k, u0, u1); screen(k, u0, u1, F1 - 0.35, H + 0.2, 0.1, 2); win(k, u0, u1, 0.1, F1 - 0.4, -0.3, 2); },
    /* grey side wall: a stack of open landings and a column of tall windows near one end */
    L: (k, a, w) => {
      const q = [a + w * 0.055, a + w * 0.2, a + w * 0.245, a + w * 0.335]; blind(k, a, q[0]); blind(k, q[1], q[2]); blind(k, q[3], a + w); blind(k, q[0], q[1], GREY, 0, F1); blind(k, q[2], q[3], GREY, 0, F1); shaft(k, q[2], q[3]); for (let i = 0; i < N; i++) { const y = F1 + i * FH; rail(k, q[2], q[3], y, -0.08); k.B((q[0] + q[1]) / 2, y - 0.25, -0.15, q[1] - q[0], 0.7, 0.3, GREY, pl); win(k, q[0], q[1], y + 0.1, y + FH - 0.6, -0.15, 2); } k.B((q[0] + q[1]) / 2, (TOP + H) / 2 - 0.3, -0.15, q[1] - q[0], H - TOP + 0.6, 0.3, GREY, pl);
    },
  };
  /* a grey lounge box that sticks out over the courtyard */
  const lounge = (k, u, lvl, w = 6.4) => { const y = F1 + lvl * FH, d = 2.2; k.B(u, y - 0.15, d / 2, w, 0.3, d, GREY, pl); k.B(u, y + FH - 0.05, d / 2, w, 0.4, d, GREY, pl); for (const s of [-1, 1]) k.B(u + s * (w / 2 - 0.12), y + FH / 2, d / 2, 0.24, FH + 0.3, d, GREY, pl); win(k, u - w / 2 + 0.24, u + w / 2 - 0.24, y + 0.1, y + FH - 0.3, d - 0.2, 5, null, 0.3); };

  /* walls all round. Key = index of the outline's side; the last piece fills what is left */
  const A = 8.15, plan = { 0: ['E'], 1: ['S1', 'C', 'S1', 'C', 'S-1', 'C', 'S1', 'G'], 4: ['S1', 'S-1'], 5: ['S1', 'C', 'S-1', 'C', 'G'], 7: ['L'], 8: ['S1', 'S-1'], 9: ['G5.6', 'C', 'S1', 'S-1', 'S1', 'C'], 13: ['E'], 14: ['S1', 'C', 'C', 'S-1'], 18: ['E'], 19: ['G4', 'S1', 'C', 'S-1', 'C', 'S1', 'C', 'S-1', 'G'] };
  const area = OUT.reduce((s, a, i) => { const b = OUT[(i + 1) % OUT.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  const face = (i) => { const a = OUT[i], b = OUT[(i + 1) % OUT.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.sign(area), n = [(t * (b[1] - a[1])) / L, (-t * (b[0] - a[0])) / L], u = [n[1], -n[0]], from = (b[0] - a[0]) * u[0] + (b[1] - a[1]) * u[1] > 0 ? a : b; return { k: at(from, Math.atan2(-n[0], n[1])), L }; };
  OUT.forEach((_, i) => {
    const { k, L } = face(i), L0 = plan[i] || ['G']; if (L0.length === 1) return P[L0[0][0]](k, 0, L); const fix = L0.map((q) => (/^G\d/.test(q) ? +q.slice(1) : q === 'G' ? 0 : A)), tot = fix.reduce((a, b) => a + b, 0), hasG = L0.at(-1) === 'G', sc2 = hasG && tot <= L ? 1 : L / tot; let u = 0;
    L0.forEach((q, j) => { const w = q === 'G' ? L - u : fix[j] * sc2; if (w > 0.03) P[q[0]](k, u, w, q[0] === 'S' ? +q.slice(1) : 0); u += w; });
  });
  lounge(face(1).k, 28.5, 5); lounge(face(1).k, 45, 3); lounge(face(5).k, 12.3, 5); lounge(face(5).k, 28.5, 4);

  /* flat roof with parapet caps, stair heads and the steel water tanks seen from above */
  const flat = (p, y, c) => { const g = new T.ShapeGeometry(new T.Shape(p.map((q) => new T.Vector2(q[0], -q[1])))); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return K.put(g, pieces({ color: c, roughness: 0.9, side: T.DoubleSide }), 'agira_roof'); };
  flat(OUT, TOP + 0.35, '#b9b1a0'); OUT.forEach((_, i) => { const { k, L } = face(i); k.B(L / 2, H + 0.05, -0.16, L + 0.1, 0.12, 0.46, i === 0 || i === 7 || i === 18 ? GREY : '#d8d2bd'); k.B(L / 2, (TOP + 0.35 + H) / 2, -0.32, L, H - TOP - 0.35, 0.06, '#c9c2ac'); });
  const tanks = (x, z, th, n) => { const k = at([x, z], th); k.B(0, TOP + 2.2, 0, 6, 3.8, 8.4, GREY, pl); for (let i = 0; i < n; i++) { const u = i % 2 ? 1.4 : -1.4, v = -2.6 + Math.floor(i / 2) * 2.6; k.C(u, TOP + 5.1, v, 1.08, 1.9, '#d9dcdd'); k.C(u, TOP + 6.15, v, 0.5, 0.2, '#c3c7c9'); } };
  tanks(-476.8, 318, 0.1, 6); tanks(-483, 361.5, 0.1, 6); tanks(-445.3, 322.6, 0, 6);
  solid(OUT, H);

  /* entrance hall: a grey frame that funnels in to the glass, with a lobby you can walk through */
  const k = at([-470, 381.9]), W = 14.5, HE = 12.7, gz = -3.5, FL = 0.33, m = K.put, grey = () => pieces({ color: GREY, roughness: 0.85, side: T.DoubleSide });
  const quad = (L, col) => { const p = [], ix = []; L.forEach((q, i) => { q.forEach(([u, y, v]) => { const g = k.Q(u, v); p.push(g[0], y, g[1]); }); const o = i * 4; ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); const mt = grey(); if (col) mt.color.set(col); m(g, mt, 'agira_frame'); };
  const a = 0.78, b = 2.36, c = W - 0.78, d = 12.55, t1 = 12, t2 = 10.55; // front opening a..c, glass opening b..d
  quad([[[0, 0, 0], [a, 0, 0], [a, t1, 0], [0, HE, 0]], [[c, 0, 0], [W, 0, 0], [W, HE, 0], [c, t1, 0]], [[0, HE, 0], [a, t1, 0], [c, t1, 0], [W, HE, 0]], [[a, 0, 0], [b, 0, gz], [b, t2, gz], [a, t1, 0]], [[d, 0, gz], [c, 0, 0], [c, t1, 0], [d, t2, gz]]]); quad([[[a, t1, 0], [b, t2, gz], [d, t2, gz], [c, t1, 0]]], '#6f767e');
  for (const s of [0, 1]) { const u = s ? W - 0.05 : 0.05; k.B(u, HE / 2, -8, 0.1, HE, 16, GREY, pl); for (const y of [F1, F1 - 0.42, F1 + FH, F1 + FH - 0.42, 10.4]) k.B(s ? W : 0, y, -8, 0.05, 0.03, 15.9, '#5d636a'); for (const y of [3.05, 6.1, 9.15]) k.B(s ? W - a / 2 : a / 2, y, 0.004, a, 0.03, 0.05, '#5d636a'); }
  k.B(W / 2, HE - 0.1, -8, W, 0.2, 15.98, '#a7a294'); for (const v of [-0.15, -15.85]) k.B(W / 2, HE + 0.2, v, W, 0.5, 0.3, GREY, pl); k.B(W / 2, (FH + F1 + HE) / 2 + 0.8, -15.9, W, HE - F1 - FH + 1.6, 0.2, GREY, pl);
  k.B(7.41, 5.85, gz + 0.35, 0.77, 11.7, 0.9, GREY, pl);
  for (const [g0, side] of [[b, 0], [7.8, 1]]) {
    const g1 = side ? d : 7.02, w = g1 - g0, n = 5, e = w / n; const rows = [[FL, 2.54, 'gl', '#aebdc2'], [2.54, 3.31, 'g', '#1c2326'], [3.31, 4.18, 'b', '#d9dfcd'], [4.18, 6.32, 'g', '#2b343a'], [6.32, 7.43, 'b', '#d5dccb'], [7.43, 8.38, 'b', '#a9c3cf'], [8.38, t2, 'g', '#46545d']];
    for (const [y0, y1, kind, col] of rows) { const open = side && kind === 'gl'; const x0 = open ? g0 + 2 * e : g0; k.B((x0 + g1) / 2, (y0 + y1) / 2, gz, g1 - x0, y1 - y0, 0.05, col, { k: kind }); k.B((g0 + g1) / 2, y1, gz + 0.05, w, 0.07, 0.08, WHITE); }
    for (let i = 0; i <= n; i++) { const low = side && i === 1 ? 2.54 : FL; k.B(g0 + i * e, (low + t2) / 2, gz + 0.05, 0.07, t2 - low, 0.08, WHITE); } if (side) for (const [u, r] of [[g0 + 0.06, 1.25], [g0 + 2 * e - 0.06, -1.25]]) { const x = u + (Math.cos(r) * e * (r > 0 ? 1 : -1)) / 2, z = gz - (Math.abs(Math.sin(r)) * e) / 2; k.B(x, 1.43, z, e, 2.2, 0.04, '#aebdc2', { k: 'gl', ry: r > 0 ? r : r }); k.B(x, 1.35, z + 0.05, 0.03, 0.9, 0.03, '#c9ccce', { s: 1 }); }
  }
  /* black granite platform, steps and planters */
  const gr = { k: 'gr' }; k.B(W / 2, FL / 2, -1.6, W - 0.1, FL, 3.9, GRAN, gr); k.B(8.3, 0.08, 0.95, 6.2, 0.165, 1.4, GRAN, gr); k.B(8.3, 0.245, 0.6, 6.2, 0.165, 0.7, GRAN, gr); floor(k, 5.2, 11.4, 0.95, 1.65, 0.165); floor(k, 5.2, 11.4, 0.3, 0.95, FL);
  for (const [u, w] of [[2.9, 4.2], [13, 3]]) { k.B(u, 0.22, 0.8, w, 0.44, 1.1, GRAN, gr); K.hedge(...k.Q(u, 0.8), w - 0.3, 0.42, 0.75, 0, 0.42); k.S(u, 0.8, w, 1.1, 0.9); }
  /* lobby */
  floor(k, 0.2, W - 0.2, -15.9, 0.3, FL); k.B(W / 2, FL - 0.02, -9.7, W - 0.2, 0.04, 12.4, '#d8d2c4', { k: 'b' }); k.B(W / 2, 4, -9.75, W - 0.2, 0.2, 12.5, '#efece4'); for (const s of [0.2, W - 0.2]) k.B(s, 2.1, -9.7, 0.1, 3.8, 12.3, '#eeebe3');
  for (let i = 0; i < 6; i++) k.B(2.4 + (i % 3) * 4.8, 3.88, -6.5 - Math.floor(i / 3) * 5, 1.2, 0.04, 0.6, '#fff4df', { k: 'e' }); for (const u of [3.6, 10.9]) k.B(u, 2.1, -10, 0.55, 3.8, 0.55, '#efece4');
  for (const [u, v] of [[2.4, -6], [2.4, -8.4], [12.2, -6.4]]) { k.B(u, FL + 0.74, v, 1.6, 0.05, 0.8, '#e8e2d2'); for (const s of [-0.7, 0.7]) k.B(u + s, FL + 0.37, v, 0.05, 0.72, 0.7, '#d9d9d6'); for (const s of [-1, 1]) { k.B(u, FL + 0.47, v + s * 0.85, 0.48, 0.07, 0.48, '#1c1d1f'); k.B(u, FL + 0.8, v + s * 1.08, 0.46, 0.55, 0.06, '#1c1d1f'); k.C(u, FL + 0.24, v + s * 0.85, 0.04, 0.45, '#2a2b2d'); } k.S(u, v, 1.6, 0.8, 1); }
  for (const v of [-9, -12.4]) { k.B(13.5, FL + 0.24, v, 0.85, 0.46, 2.4, '#7d7f80'); k.B(13.9, FL + 0.6, v, 0.2, 0.5, 2.4, '#6f7172'); k.S(13.5, v, 0.9, 2.4, 1); } k.B(2, FL + 0.5, -12.5, 2.6, 1, 0.9, '#4b2c22'); k.S(2, -12.5, 2.6, 0.9, 1);
  for (const s of [0, 1]) { const u = s ? 11.6 : 2.9; k.B(u, 2.1, -15.9, 5.4, 3.6, 0.05, '#aebdc2', { k: 'gl' }); for (let i = 0; i <= 4; i++) k.B(u - 2.7 + i * 1.35, 2.1, -15.85, 0.07, 3.6, 0.08, WHITE); k.S(u, -15.9, 5.6, 0.2, 3); } k.B(W / 2, 3.2, -15.85, 3.4, 0.08, 0.08, WHITE);
  k.S(0.1, -8, 0.2, 16, 9); k.S(W - 0.1, -8, 0.2, 16, 9); k.S(1.3, -1.7, 2.1, 3.4, 9); k.S(13.4, -1.7, 1.9, 3.4, 9); k.S(5.05, gz, 5.4, 0.15, 9); k.S(11.1, gz, 2.8, 0.15, 9);

  /* the red-screened walkways that tie the hall to both wings */
  for (const [x0, x1, z] of [[-475, -470, 379.2], [-455.5, -450.9, 377.8]]) { const q = at([x0, z]), w = x1 - x0; screen(q, 0, w, 0.3, 10.4, 0, 3); for (let i = 0; i < 3; i++) { const y = i ? F1 + (i - 1) * FH : 0.15; q.B(w / 2, y - 0.1, -2, w, 0.25, 3.4, SLAB); if (i) { rail(q, 0, w, y, -0.35); rail(q, 0, w, y, -3.6); } } q.B(w / 2, 10.3, -2, w, 0.2, 3.6, SLAB); q.S(w / 2, -1.8, w, 3.8, 9); }

  /* name stone, flag pole, forecourt */
  const s = at([-462.75, 394.5], -0.12); s.B(0, 0.31, 0, 2.75, 0.62, 0.62, '#17191b', gr); s.B(0, 1.32, 0, 2.6, 1.42, 0.3, '#33363a', gr); s.S(0, 0, 2.7, 0.6, 2); for (const u of [-1.75, 1.78]) for (const [y, r] of [[0.55, 0.52], [1.15, 0.46], [1.6, 0.34]]) K.ball(...[s.Q(u, 0)[0], y, s.Q(u, 0)[1]], r, r * 0.95);
  s.T('ਅਗਿਰਾ ਹਾਲ', 0, 1.76, 0.16, 1.7, 0.34, { wt: 400, sz: 0.8, fg: '#e9e9e6' }); s.T('Agira Hall', 0, 1.34, 0.16, 2.1, 0.46, { wt: 600, sz: 0.86, fg: '#f4f4f1' }); s.T('', -0.3, 1.6, 0.165, 0.14, 0.2, { draw: (g, w, h) => { g.fillStyle = '#e9b9a4'; g.beginPath(); g.moveTo(w * 0.55, 0); g.bezierCurveTo(w * 1.1, h * 0.5, w * 0.95, h, w * 0.5, h); g.bezierCurveTo(0, h, 0, h * 0.55, w * 0.55, 0); g.fill(); } });
  s.T('अगिरा', -0.86, 0.86, 0.16, 0.42, 0.2, { wt: 600, sz: 0.8, bg: '#4a3a30' }); s.T('The Lights of Happiness', 0.42, 0.86, 0.16, 1.4, 0.2, { wt: 700, sz: 0.62, bg: '#4c4f1c', fg: '#f5f1c8' });
  s.C(-4.9, 0.16, -2.2, 0.75, 0.32, '#e8e6df'); s.C(-4.9, 0.42, -2.2, 0.42, 0.24, '#e8e6df'); s.C(-4.9, 4, -2.2, 0.05, 7.4, '#eceded'); s.C(-4.9, 7.75, -2.2, 0.09, 0.12, '#c9a24a');
  const g = at([-461.5, 388.4]); g.B(0, 0.01, 0, 77, 0.02, 8.9, '#a9a69d', { k: 'pv' }); g.B(-13.6 + 5.1, 0.006, -7, 5, 0.02, 9, '#a9a69d', { k: 'pv' }); g.B(8.3, 0.006, -7, 4.6, 0.02, 9, '#a9a69d', { k: 'pv' });
  const kerb = (x0, x1, z) => { const n = Math.round((x1 - x0) / 0.9), w = (x1 - x0) / n; for (let i = 0; i < n; i++) box(x0 + (i + 0.5) * w, 0.11, z, w - 0.01, 0.24, 0.16, i % 2 ? '#1b1c1e' : '#e6e4dd'); }; kerb(-450.6, -433.5, 383.4); kerb(-489, -476.2, 386.2); kerb(-499.5, -423.5, 392.95);
  K.hedge(-442, 382.2, 16.4, 0.62, 1.5, 0); K.hedge(-483, 385.1, 12, 0.6, 1.2, 0.1 * -1);
  for (let i = 0; i < 26; i++) { const x = -495 + rn() * 66, z = 393.6 + rn() * 0.8; if (Math.abs(x + 463) > 2.4) K.ball(x, 0.16, z, 0.2 + rn() * 0.12, 0.2); }
  out.palms.push([-454.2, 393.9, 7.2], [-449.6, 395, 8.4], [-479.5, 395.4, 7.6], [-441, 396, 7.4]); (out.trees2 ||= []).push([-469.8, 395.2, 0.62, 0.95], [-457.4, 395.8, 0.6, 1], [-487, 397, 1.5, 1.4], [-433, 399, 1.6, 1.4]);
  K.car(at([-429, 372]), 0, 0, 1.62, '#3a3e43'); K.car(at([-429, 365]), 0, 0, 1.55, '#e8eaea');

  /* courtyard: fountain with jets, kerbed planting beds */
  const y0 = at([-459.4, 348]); y0.B(0, 0.008, 0, 20.6, 0.02, 36, '#85898b', { k: 'pv' }); y0.B(-3.4, 0.016, -9, 12, 0.02, 15, '#cfc4a8', { k: 'pv' });
  const ring = (x, z, rx, rz, h, w, col) => { const n = 30; for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * 6.2832, L = Math.hypot(rx * Math.sin(t), rz * Math.cos(t)) * (6.2832 / n) + 0.06; box(x + Math.cos(t) * rx, h / 2, z + Math.sin(t) * rz, L, h, w, col, -Math.atan2(rz * Math.cos(t), -rx * Math.sin(t)), { k: 'gr' }); } }, oval = (x, z, rx, rz) => Array.from({ length: 24 }, (_, i) => [x + Math.cos(-i * 0.2618) * rx, z + Math.sin(-i * 0.2618) * rz]);
  ring(-459.4, 347, 3.4, 4.5, 0.5, 0.45, GRAN); pool(oval(-459.4, 347, 3.2, 4.3), 0.36, '#5f7f8b'); solid(oval(-459.4, 347, 3.6, 4.7), 1); for (let i = 0; i < 7; i++) { const t = i * 1.047, x = -459.4 + (i < 6 ? Math.cos(t) * 1.9 : 0), z = 347 + (i < 6 ? Math.sin(t) * 2.7 : 0); for (let j = 0; j < 16; j++) { const h = 0.35 + rn() * 0.85, r = (1.25 - h) * 0.17, t2 = rn() * 6.28; box(x + Math.cos(t2) * r, 0.36 + h / 2, z + Math.sin(t2) * r, 0.045, h, 0.045, '#eef6f8', t2, { k: 'c', rz: (rn() - 0.5) * 0.25 }); } box(x, 0.375, z, 1.1, 0.02, 1.1, '#e3eef0', 0, { k: 'c' }); }
  for (const [x, z, rx, rz] of [[-463.8, 354.2, 1.9, 2.6], [-453, 354.6, 2.3, 2.6], [-456.2, 339.6, 1.7, 2.5], [-467.2, 346, 1.5, 4.4], [-458.6, 363, 4.6, 1.8]]) { ring(x, z, rx, rz, 0.42, 0.3, GRAN); solid(oval(x, z, rx, rz), 1); for (let i = 0; i < 9; i++) { const t = i * 2.4, r = Math.sqrt(i / 9) * 0.8; K.ball(x + Math.cos(t) * rx * r, 0.55 + rn() * 0.15, z + Math.sin(t) * rz * r, 0.42 + rn() * 0.2, 0.4); } out.trees2.push([x, z, 0.75 + rn() * 0.3, 1.3]); }
  (out.keep ||= []).push([[-502, 383], [-421, 383], [-421, 393], [-502, 393]], [[-470, 330], [-449, 330], [-449, 368], [-470, 368]]);
  out.places.push({ n: 'Agira Hall', c: [-462, 388], go: [[-464.2, 401.7], [-462.3, 381.8], 6.4], key: 1 }, { n: 'Agira Hall courtyard', c: [-459, 350], go: [[-461.5, 364], [-458.6, 340], 4.4], key: 1 });

  /* the screens, once all pieces are known */
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#000'; for (let r = 0; r < 4; r++) for (let c2 = -1; c2 < 4; c2++) { const X = c2 * 85.33 + (r % 2 ? 42.7 : 0) + 11, Y = r * 64 + 13; x.beginPath(); x.moveTo(X, Y + 5); x.quadraticCurveTo(X + 32, Y - 9, X + 64, Y + 5); x.lineTo(X + 55, Y + 37); x.quadraticCurveTo(X + 32, Y + 27, X + 9, Y + 37); x.closePath(); x.fill(); }
  const tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 8; const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(S.p, 3)); ge.setAttribute('normal', new T.Float32BufferAttribute(S.n, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(S.u, 2)); ge.setIndex(S.i);
  const o = K.put(ge, pieces({ color: RED, alphaMap: tx, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.6 }, 'agscr'), 'agira_screens'); o.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: tx, alphaTest: 0.5, side: T.DoubleSide }); void sc;
}
