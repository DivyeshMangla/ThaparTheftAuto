import { reception, noticeboard } from './residenceDetails.js';
// The two older courtyard hostels: Amritam Hall (B) and Prithvi Hall (C).
// Outlines and courtyards come from the map and satellite roof; fronts from July 2025 photos with GPS; courtyards from the
// hostel directory's photos and residents' tour videos. A branch hides the middle of Prithvi's motto: 'Living' is a guess. The outer walls away from the entrance are partly guessed.
import * as T from 'three';
import { pieces } from './shaders.js';

const GREY = '#8c95a3', WHITE = '#e8e8e4', RED = '#8f2a26', GRAN = '#25282b', FR = '#e9e9e4';
/* hall: left front corner, turn and size. way: the passage from the lobby to the courtyards. cy: fountains */
export const COURTS = {
  3: {
    name: 'Amritam Hall', title: 'Amritam Hall (B)', pa: 'ਅੰਮ੍ਰਿਤਮ ਹਾਲ', hi: 'अमृतम', tag: 'The Flowing Essence of Life', fl: 3, fh: 3.3, top: 11.1, style: 'B',
    hall: { p: [-598.6, 395.9], th: 0.135, w: 13, h: 11.9, d: 13, gl: 8.7, a: 0.6, in: 2.5 }, way: { u: [8, 11.2], v: -36, side: [4.4, 15.4] },
    links: [[-605, 350, -600, 330], [-566, 352, -555, 334]], glass: [[-549, 359, 9], [-590, 361, 5]], cy: [[-600, 324.5, 'round'], [-553, 328, 'round'], [-604.5, 357, 'round'], [-566, 359, 'palms']], tanks: [-538.5, 346.5],
  },
  1: {
    name: 'Prithvi Hall', title: 'Prithvi Hall (C)', pa: 'ਪ੍ਰਿਥਵੀ ਹਾਲ', hi: 'पृथ्वी', tag: 'The Living Foundation', tagBg: '#33261a', fl: 2, fh: 3.35, top: 8, style: 'C',
    hall: { p: [-787.8, 397], th: 0.134, w: 12.6, h: 8.2, d: 14, gl: 5.6, a: 0.5, in: 3 }, way: { u: [5.4, 8.8], v: -37, side: [2.6, 12] },
    glass: [[-703, 337, 14], [-716, 335, 7]], cy: [[-795, 331, 'diamond'], [-752, 329.5, 'diamond'], [-798, 362, 'diamond'], [-756, 362, 'trees']], tanks: [-776, 318],
  },
};

export function buildCourts(api, K) {
  const { at, box, solid, out, edges, pool, sc } = api, pl = { k: 'pl' }, s1 = { s: 1 }, gl = { k: 'g' }, gr = { k: 'gr' }; let sd = 733; const rn = () => ((sd = (sd * 48271) % 2147483647) / 2147483647);
  const floor = (k, u0, u1, v0, v1, h) => (out.floors ||= []).push({ p: [k.Q(u0, v0), k.Q(u1, v0), k.Q(u1, v1), k.Q(u0, v1)], h });

  /* red perforated strips, all in one mesh */
  const S = { p: [], n: [], u: [], i: [] };
  const sheet = (k, u0, u1, y0, y1, v) => { const a = k.Q(u0, v), b = k.Q(u1, v), n = [-Math.sin(k.th), 0, Math.cos(k.th)], m = S.p.length / 3; for (const [q, y, u] of [[a, y0, 0], [b, y0, u1 - u0], [b, y1, u1 - u0], [a, y1, 0]]) { S.p.push(q[0], y, q[1]); S.n.push(...n); S.u.push(u / 0.4, y / 0.4); } S.i.push(m, m + 1, m + 2, m, m + 2, m + 3); };

  /* a frame along one side of an outline: u from its left end seen from outside, v outwards */
  const sides = (p, hole) => edges(p).filter((e) => e.L > 0.3).map((e) => { const m = e.at(e.L / 2, 0.2), into = insideOf(p, m[0], m[1]), s = into === hole ? 1 : -1, n = [e.n[0] * s, e.n[1] * s], u = [n[1], -n[0]], from = e.d[0] * u[0] + e.d[1] * u[1] > 0 ? e.a : e.b; return { k: at(from, Math.atan2(-n[0], n[1])), L: e.L, m, n }; });
  const insideOf = (p, x, z) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
  const pane = (k, a, b, y0, y1, v, n, o = {}) => { const m = (a + b) / 2, w = b - a, h = y1 - y0; k.B(m, (y0 + y1) / 2, v, w, h, 0.06, o.c || '#222c31', gl); if (o.cur) for (let i = 0; i < n; i++) if (rn() < 0.8) k.B(a + ((i + 0.5) * w) / n, (y0 + y1) / 2, v + 0.035, w / n - 0.1, h - 0.1, 0.01, o.cur, s1); for (let i = 0; i <= n; i++) k.B(a + (i * w) / n, (y0 + y1) / 2, v + 0.05, 0.06, h, 0.06, FR, s1); for (const y of [y0, y1, ...(o.bars || [])]) k.B(m, y, v + 0.05, w, 0.07, 0.07, FR); };
  const wall = (k, a, b, y0, y1, c, v = 0) => b - a > 0.02 && k.B((a + b) / 2, (y0 + y1) / 2, v - 0.15, b - a, y1 - y0, 0.3, c, pl);

  for (const id in COURTS) {
    const C = COURTS[id], b = api.D.b.find((q) => q.i === +id), { fl, fh, top, hall: h } = C, B = C.style === 'B', k = at(h.p, h.th), body = fl * fh, HB = B ? body + 0.5 : top;
    const nearHall = (m) => { const dx = m[0] - h.p[0], dz = m[1] - h.p[1], c = Math.cos(h.th), s = Math.sin(h.th), u = dx * c + dz * s, v = -dx * s + dz * c; return u > -1.5 && u < h.w + 1.5 && v > -h.d + 0.6; };
    const isGlass = (m) => C.glass.some(([x, z, r]) => Math.hypot(m[0] - x, m[1] - z) < r);

    /* full-height glass: the mess and lounges */
    const glassy = ({ k: q, L }) => { wall(q, 0, L, 0, 0.35, GREY); const n = Math.max(1, Math.round(L / 1.5)); for (let f = 0; f < fl; f++) pane(q, 0, L, f ? f * fh + 0.35 : 0.35, (f + 1) * fh - 0.35, -0.12, n, { bars: [f * fh + 2.2] }); for (let f = 1; f <= fl; f++) wall(q, 0, L, f * fh - 0.35, f < fl ? f * fh + 0.35 : HB, GREY, 0.05); };

    /* Amritam: deep grey piers, white panels, small windows with yellow curtains */
    const facadeB = ({ k: q, L }, outer) => {
      wall(q, 0, L, 0, body, WHITE, -0.4); wall(q, 0, L, body - 0.25, HB, GREY, 0.02); const n = Math.max(1, Math.round(L / 2.65)), w = L / n;
      for (let i = 0; i <= n; i++) q.B(Math.min(Math.max(i * w, 0.2), L - 0.2), body / 2, -0.17, 0.42, body, 0.5, GREY, pl);
      for (let f = 0; f < fl; f++) { const y = f * fh; q.B(L / 2, y + 0.14, -0.2, L, 0.28, 0.42, GREY, pl);
        for (let i = 0; i < n; i++) { const u = (i + 0.5) * w, s = (i + f) % 2 ? 1 : -1; if (L < 1.6) continue; pane(q, u - w / 2 + 0.3, u + w / 2 - 0.3, y + 1.3, y + 2.75, -0.42, 2, { cur: '#c79a34' }); q.B(u + s * (w / 2 - 0.55), y + 2.02, -0.2, 0.2, 1.75, 0.42, GREY, pl); q.B(u, y + 2.92, -0.2, w - 0.42, 0.2, 0.42, GREY, pl); if (outer && rn() < 0.3) K.acUnit(q, u, y + 0.75, -0.1); } }
      if (outer && L > 6) for (let u = 1.6; u < L - 0.8; u += 5.3) { sheet(q, u - 0.78, u + 0.78, 0.7, body + 0.9, 0.3); for (const s of [-0.78, 0, 0.78]) q.B(u + s, (body + 1.6) / 2, 0.27, 0.06, body + 0.2, 0.08, RED); for (let y = 0.7; y < body + 1; y += fh / 2) q.B(u, y, 0.24, 1.56, 0.05, 0.05, RED, s1); }
      // open roof frame: a beam with square holes on slim posts
      if (outer && L > 4) { const n2 = Math.round(L / 0.9), e = L / n2; for (const y of [top, top + 0.72]) q.B(L / 2, y, -0.15, L, 0.2, 0.3, WHITE, pl); for (let i = 0; i <= n2; i++) q.B(i * e, top + 0.36, -0.15, 0.4, 0.55, 0.3, WHITE, pl); for (let u = 0.3; u < L; u += 5.3) { q.B(u, (HB + top) / 2, -0.15, 0.3, top - HB, 0.3, WHITE, pl); q.B(u, top, -2.4, 0.2, 0.3, 4.4, WHITE, pl); } q.B(L / 2, top, -4.6, L, 0.3, 0.2, WHITE, pl); }
    };

    /* Prithvi, outside: white plaster, wide windows under grey hoods */
    const facadeC = ({ k: q, L }) => {
      wall(q, 0, L, 0, body, WHITE, -0.1); wall(q, 0, L, body - 0.1, top, '#dadbd8', 0.05); q.B(L / 2, top + 0.05, -0.1, L + 0.1, 0.12, 0.45, GREY, pl); if (L < 2.4) return; const n = Math.max(1, Math.round(L / 3.5)), w = L / n;
      for (let i = 0; i <= n; i++) q.B(Math.min(Math.max(i * w, 0.17), L - 0.17), top / 2, 0, 0.34, top, 0.34, GREY, pl);
      for (let f = 0; f < fl; f++) { const y = f * fh; if (f) q.B(L / 2, y - 0.1, -0.02, L, 0.4, 0.28, GREY, pl); for (let i = 0; i < n; i++) { const u = (i + 0.5) * w; pane(q, u - 0.95, u + 0.95, y + 1, y + 2.45, -0.08, 3, { cur: '#a9582c' }); q.B(u, y + 2.58, 0.18, 2.3, 0.09, 0.6, GREY); q.B(u, y + 0.62, -0.06, 1.95, 0.6, 0.12, '#a9604a', { k: 't' }); if (rn() < 0.6) K.acUnit(q, u + 0.4, y + 0.62, 0.16); } }
    };
    /* Prithvi, inside: open corridors on two floors behind grey columns */
    const facadeCourt = ({ k: q, L }) => {
      const D = 2.1, n = Math.max(1, Math.round(L / 3.4)), w = L / n; wall(q, 0, L, 0, body, '#ece9e0', -D); q.B(L / 2, 0.06, -D / 2, L, 0.12, D, '#cfcabd'); floor(q, 0, L, -D, 0, 0.12);
      for (let f = 1; f <= fl; f++) q.B(L / 2, f * fh - 0.12, -D / 2, L, 0.24, D, '#dfddd5', pl); q.B(L / 2, fh + 0.45, -0.1, L, 1.35, 0.16, '#e3e4e0', pl); wall(q, 0, L, body - 0.3, top, '#e3e4e0', 0.06); q.B(L / 2, top + 0.05, -0.1, L, 0.12, 0.5, '#c9cbc9', pl);
      for (let i = 0; i <= n; i++) { const u = Math.min(Math.max(i * w, 0.23), L - 0.23); q.B(u, top / 2, 0.02, 0.46, top, 0.46, '#7e858e', pl); }
      for (let f = 0; f < fl; f++) for (let i = 0; i < n * 2; i++) { const u = ((i + 0.5) * w) / 2; if (L < 3) break; q.B(u, f * fh + 1.16, -D + 0.02, 0.95, 2.1, 0.08, f ? '#8a4a2c' : '#a2281f'); q.B(u, f * fh + 2.62, -D + 0.02, 0.95, 0.5, 0.06, '#1f282d', gl); if (!f && i % 4 === 1) q.B(u, fh - 0.28, -1, 0.9, 0.05, 0.14, '#fff4df', { k: 'e' }); }
    };

    const outer = sides(b.p, false), inner = b.h.map((q) => sides(q, true)), wayTo = (m) => { const dx = m[0] - h.p[0], dz = m[1] - h.p[1], c = Math.cos(h.th), s = Math.sin(h.th); return [dx * c + dz * s, -dx * s + dz * c]; };
    for (const e of outer) { if (nearHall(e.m)) continue; isGlass(e.m) ? glassy(e) : B ? facadeB(e, true) : facadeC(e); const q = e.k; solid([q.Q(0, 0.1), q.Q(e.L, 0.1), q.Q(e.L, -0.5), q.Q(0, -0.5)], 4); }
    /* passages from one courtyard to the next */
    const through = (L, a, b) => { for (const [x0, z0, x1, z1] of L || []) { const rx = b[0] - a[0], rz = b[1] - a[1], sx = x1 - x0, sz = z1 - z0, q = rx * sz - rz * sx, t = ((x0 - a[0]) * sz - (z0 - a[1]) * sx) / q, u = ((x0 - a[0]) * rz - (z0 - a[1]) * rx) / q; if (t > 0 && t < 1 && u > 0 && u < 1) return t; } return null; };
    for (const l of C.links || []) { const hits = []; for (const L of inner) for (const e of L) { const a = e.k.Q(0, 0), b2 = e.k.Q(e.L, 0), t = through([l], a, b2); if (t !== null) hits.push([a[0] + (b2[0] - a[0]) * t, a[1] + (b2[1] - a[1]) * t]); } if (hits.length !== 2) { console.warn('courtyard passage misses', id, l, hits.length); continue; }
      const [p, q] = hits, len = Math.hypot(q[0] - p[0], q[1] - p[1]), g = at(p, Math.atan2(q[1] - p[1], q[0] - p[0])); g.B(len / 2, 0.03, 0, len, 0.06, 3, '#dcd8cd'); g.B(len / 2, 3.06, 0, len, 0.12, 3, '#f1eee6'); for (const s of [-1, 1]) { g.B(len / 2, 1.55, s * 1.55, len - 0.6, 3, 0.14, '#efece4'); g.S(len / 2, s * 1.55, len - 0.6, 0.2, 4); } g.B(len / 2, 2.97, 0, 0.18, 0.04, 1.2, '#fff4df', { k: 'e' }); }
    /* courtyard walls, with a doorway where the passage comes out */
    const vm = C.way.v + 1.6; for (const L of inner) for (const e of L) {
      const p0 = wayTo(e.k.Q(0, 0)), p1 = wayTo(e.k.Q(e.L, 0)), way = (p0[1] - vm) * (p1[1] - vm) < 0 && ((p0[0] + p1[0]) / 2 > -2 && (p0[0] + p1[0]) / 2 < h.w + 8), lk = through(C.links, e.k.Q(0, 0), e.k.Q(e.L, 0)), hit = way || lk !== null, f = way ? (vm - p0[1]) / (p1[1] - p0[1]) : lk ?? 0, g = f * e.L, ok = hit && g > 1.4 && g < e.L - 1.4, D = B || isGlass(e.m) ? 0.5 : 2.4;
      const part = (a, c) => { if (c - a < 0.3) return; const q = at(e.k.Q(a, 0), e.k.th), r = { k: q, L: c - a, m: e.m }; isGlass(e.m) ? glassy(r) : B ? facadeB(r) : facadeCourt(r); solid([q.Q(0, D > 1 ? -D + 0.4 : 0.1), q.Q(c - a, D > 1 ? -D + 0.4 : 0.1), q.Q(c - a, -D), q.Q(0, -D)], 4); };
      if (!ok) { part(0, e.L); continue; } part(0, g - 1.5); part(g + 1.5, e.L); const q = at(e.k.Q(g, 0), e.k.th); q.B(0, (3 + HB) / 2, -0.15, 3.02, HB - 3, 0.3, B ? GREY : '#e3e4e0', pl); for (const s of [-1, 1]) q.B(s * 1.5, 1.5, -0.5, 0.16, 3, 1, B ? GREY : '#7e858e', pl);
    }
    out.roof(b.p, HB - 0.12, B ? '#c3beb2' : '#cbc5b6', b.h); (out.noTrees ||= []).push(b.p);

    /* entrance hall: a grey frame funnelling in to two bays of glass */
    const W = h.w, H = h.h, gz = -h.in, a = h.a, g0 = W * 0.2, g1 = W * 0.8, t1 = H - 0.75, FLR = 0.18, cx = W / 2, GH = B ? GREY : '#7f8b9b', mt = pieces({ color: GH, roughness: 0.85, side: T.DoubleSide });
    { const p = [], ix = []; for (const f of [[[0, 0, 0], [a, 0, 0], [a, t1, 0], [0, H, 0]], [[W - a, 0, 0], [W, 0, 0], [W, H, 0], [W - a, t1, 0]], [[0, H, 0], [a, t1, 0], [W - a, t1, 0], [W, H, 0]], [[a, 0, 0], [g0, 0, gz], [g0, h.gl, gz], [a, t1, 0]], [[g1, 0, gz], [W - a, 0, 0], [W - a, t1, 0], [g1, h.gl, gz]], [[a, t1, 0], [g0, h.gl, gz], [g1, h.gl, gz], [W - a, t1, 0]]]) { const o = p.length / 3; for (const [u, y, v] of f) { const q = k.Q(u, v); p.push(q[0], y, q[1]); } ix.push(o, o + 1, o + 2, o, o + 2, o + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); K.put(g, mt, 'hall_frame'); }
    for (const u of [0.1, W - 0.1]) k.B(u, H / 2, -h.d / 2 - 0.02, 0.2, H, h.d, GH, pl); k.B(cx, H - 0.1, -h.d / 2 - 0.02, W - 0.1, 0.2, h.d, '#d5d2c8'); if (!B) k.B(cx, H - 0.05, 0.12, W + 0.3, 0.55, 0.4, '#a9b1bb', pl); k.B(cx, (HB + H) / 2, -h.d, W, H - HB, 0.3, GH, pl); k.B(cx, h.gl / 2 + 0.6, gz + 0.3, 0.7, h.gl + 1.2, 0.8, GH, pl);
    const rows = B ? [[FLR, 2.6, 'gl'], [2.6, 3.3, 'w'], [3.3, 5.5, 'g'], [5.5, 6.2, 'w'], [6.2, h.gl, 'g']] : [[FLR, 2.55, 'gl'], [2.55, 3.35, 'w'], [3.35, h.gl, 'g']];
    for (const [q0, q1, side] of [[g0, cx - 0.35, 0], [cx + 0.35, g1, 1]]) { const n = B ? 4 : 5, w = (q1 - q0) / n, m = (q0 + q1) / 2; for (const [y0, y1, t] of rows) { const o0 = side && t === 'gl' ? q0 + 2 * w : q0; k.B((o0 + q1) / 2, (y0 + y1) / 2, gz, q1 - o0, y1 - y0, 0.05, t === 'gl' ? '#aebdc2' : t === 'w' ? '#cfdcd4' : '#27333a', { k: t === 'w' ? 'b' : t }); k.B(m, y1, gz + 0.05, q1 - q0, 0.07, 0.09, FR); } for (let i = 0; i <= n; i++) { const lo = side && i === 1 ? 2.55 : FLR; k.B(q0 + i * w, (lo + h.gl) / 2, gz + 0.05, 0.07, h.gl - lo, 0.09, FR); } if (side) k.S((q0 + 2 * w + q1) / 2, gz, q1 - q0 - 2 * w, 0.16, 4); else k.S(m, gz, q1 - q0 + 0.7, 0.16, 4); }
    k.S(g0 / 2, gz / 2, g0, h.in, 4); k.S((W + g1) / 2, gz / 2, W - g1, h.in, 4); k.S(0.1, -h.d / 2, 0.24, h.d, 4); k.S(W - 0.1, -h.d / 2, 0.24, h.d, 4);
    const top0 = B ? GRAN : '#2f5a4c'; k.B(cx, FLR / 2, gz / 2 + 0.5, W - 1, FLR, h.in + 1, top0, gr); floor(k, 0.4, W - 0.4, gz - 0.2, 1, FLR); // Prithvi's plinth is green marble
    for (const u of [2.1, 3.5, W - 3.4, W - 2]) K.pot(k, u, 0.45, FLR, 1.5, B ? '#9a4a34' : '#2e5a48');

    /* lobby and the passage behind it */
    const [w0, w1] = C.way.u, [x0, x1] = C.way.side, V = C.way.v; floor(k, 0.2, W - 0.2, -h.d, gz, FLR); floor(k, w0, w1, V, -h.d + 0.1, FLR); floor(k, x0 - 1.6, x1 + 1.6, V, V + 3.2, FLR);
    k.B(cx, FLR - 0.02, (gz - h.d) / 2, W - 0.4, 0.04, h.d - h.in, '#dcd8cd'); k.B(cx, 3.35, (gz - h.d) / 2 - 0.2, W - 0.4, 0.15, h.d - h.in - 0.4, '#f1eee6'); for (let i = 0; i < 6; i++) k.B(cx + ((i % 3) - 1) * W * 0.28, 3.25, gz - 2.6 - Math.floor(i / 3) * 4.4, 1.2, 0.04, 0.5, '#fff4df', { k: 'e' });
    for (const [p, q] of [[0.2, w0], [w1, W - 0.2]]) { k.B((p + q) / 2, 1.7, -h.d, q - p, 3.3, 0.16, '#efece4'); k.S((p + q) / 2, -h.d, q - p, 0.3, 4); } k.B(0.24, 1.7, (gz - h.d) / 2, 0.06, 3.3, h.d - h.in, '#efece4'); k.B(W - 0.24, 1.7, (gz - h.d) / 2, 0.06, 3.3, h.d - h.in, '#efece4');
    k.B(2.6, FLR + 0.55, -h.d + 2.6, 3, 1.1, 0.8, '#5a3a28'); k.S(2.6, -h.d + 2.6, 3, 0.8, 1); for (const v of [gz - 2.2, gz - 5]) { k.B(W - 1.1, FLR + 0.24, v, 0.9, 0.46, 2.2, '#7b2f2a'); k.B(W - 0.7, FLR + 0.62, v, 0.2, 0.5, 2.2, '#6b2723'); k.S(W - 1.1, v, 0.9, 2.2, 1); }
    k.B((w0 + w1) / 2, 3.2, -h.d, w1 - w0, 0.42, 0.16, '#efece4'); // over the way through
    noticeboard(k,2.74,FLR+1.92,-h.d+.14,B?'#334b5c':'#235544');
    for(let j=1;j<W;j++)k.B(j,FLR+.003,(gz-h.d)/2,.012,.006,h.d+gz,'#b5ad9e');
    for(let j=1;j<h.d+gz;j++)k.B(cx,FLR+.003,gz-j,W-.4,.006,.012,'#b5ad9e');
    for(const x of [1.02,4.51])K.pot(k,x,-h.d+1.31,FLR,1.17,B?'#85402f':'#315b55');
    reception(k,2.6,FLR+1.1,-h.d+2.6,C.name,B?'#284357':'#34554a');
    out.places.push({n:C.name+' · Lobby',c:k.Q(cx+.99,gz-1.53),go:[k.Q(cx+.99,gz-1.53),k.Q(3,-h.d+2),1.85],y:FLR,key:1});
    const len = -h.d - V, mv = (V - h.d) / 2; k.B((w0 + w1) / 2, FLR - 0.02, mv, w1 - w0, 0.04, len, '#dcd8cd'); k.B((w0 + w1) / 2, 3.05, mv, w1 - w0, 0.12, len, '#f1eee6'); k.B((x0 + x1) / 2, FLR - 0.02, V + 1.6, x1 - x0, 0.045, 3.2, '#dcd8cd'); k.B((x0 + x1) / 2, 3.06, V + 1.6, x1 - x0, 0.12, 3.2, '#f1eee6');
    for (const [u, s] of [[w0, -1], [w1, 1]]) { const l = len - 3.2, v = -h.d - l / 2; k.B(u + s * 0.08, 1.55, v, 0.16, 3, l, '#efece4'); k.S(u + s * 0.08, v, 0.2, l, 4); const e = s < 0 ? x0 : x1; k.B((u + e) / 2, 1.55, V + 3.28, Math.abs(e - u), 3, 0.16, '#efece4'); k.S((u + e) / 2, V + 3.28, Math.abs(e - u), 0.2, 4); for (let i = 0; i < Math.floor(l / 3.4); i++) k.B(u - s * 0.02, FLR + 1.05, -h.d - 1.8 - i * 3.4, 0.06, 2.1, 0.95, B ? '#c9a21f' : '#a2281f'); }
    k.B((x0 + x1) / 2, 1.55, V - 0.08, x1 - x0, 3, 0.16, '#efece4'); k.S((x0 + x1) / 2, V - 0.08, x1 - x0, 0.2, 4); for (let v = -h.d - 2; v > V; v -= 5) k.B((w0 + w1) / 2, 2.96, v, 1.2, 0.04, 0.18, '#fff4df', { k: 'e' });

    /* courtyards: lawn, a ring of patterned paving and a fountain */
    b.h.forEach((q) => {
      const c = q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length], [0, 0]), f = C.cy.find(([x, z]) => insideOf(q, x, z)); if (!f) return; const [x, z, t] = f, R = q.map((p) => [c[0] + (p[0] - c[0]) * 0.72, c[1] + (p[1] - c[1]) * 0.72]), pave = B ? '#dcdcd8' : '#a9adae';
      for (const e of edges(R)) if (e.L > 0.5) { const m = e.at(e.L / 2, 0); box(m[0], 0.014, m[1], e.L + 1.2, 0.028, 1.5, pave, e.ry, { k: 'pv' }); }
      const link = (p) => { const L = Math.hypot(p[0] - x, p[1] - z); box((p[0] + x) / 2, 0.012, (p[1] + z) / 2, L, 0.024, 1.4, pave, -Math.atan2(p[1] - z, p[0] - x), { k: 'pv' }); }; for (const i of [0, Math.floor(R.length / 2)]) link(R[i]); if (t !== 'diamond') link(R[Math.floor(R.length / 4)]);
      const ring = (r, n, y, w, col, o = gr, rot = 0) => { for (let i = 0; i < n; i++) { const g = rot + ((i + 0.5) / n) * 6.2832, l = 2 * (r + w / 2) * Math.tan(Math.PI / n) + 0.02; box(x + Math.cos(g) * r, y / 2, z + Math.sin(g) * r, l, y, w, col, -g - Math.PI / 2, o); } }, poly = (r, n, rot = 0) => Array.from({ length: n }, (_, i) => { const g = -rot - (i / n) * 6.2832; return [x + Math.cos(g) * r, z + Math.sin(g) * r]; });
      const spray = (r, n) => { for (let i = 0; i < n; i++) { const g = i * (6.2832 / n), px = x + Math.cos(g) * r, pz = z + Math.sin(g) * r; for (let j = 0; j < 10; j++) { const hh = 0.2 + rn() * 0.5; box(px + (rn() - 0.5) * 0.16, 0.42 + hh / 2, pz + (rn() - 0.5) * 0.16, 0.035, hh, 0.035, '#eef6f8', rn() * 3, { k: 'c', s: 1 }); } } };
      if (t === 'trees') { for (let i = 0; i < 7; i++) (out.trees2 ||= []).push([x + Math.cos(i * 0.9 + 0.4) * (4 + (i % 3) * 3.2), z + Math.sin(i * 0.9 + 0.4) * (3 + (i % 3) * 1.8), 1.2 + rn() * 0.5, 1.2]); }
      else if (t === 'diamond') { box(x, 0.02, z, 9.6, 0.04, 9.6, '#c9cbc9', 0.92, { k: 'pv' }); for (const s of [0, 1, 2, 3]) { const g = 0.92 + s * 1.5708; box(x + Math.cos(-g) * 2.6, 0.24, z + Math.sin(-g) * 2.6, 0.4, 0.48, 5.6, GRAN, g, gr); } pool(poly(3.4, 4, -0.92 + 0.7854), 0.34, '#5b7f8c'); solid(poly(3.9, 4, -0.92 + 0.7854), 1); spray(1.5, 4); out.palms.push([x + 5.2, z - 3.5, 7.5]); }
      else { ring(4.4, 24, 0.05, 3.2, '#cfd0cc', { k: 'pv' }); ring(2.3, 18, B ? 0.95 : 0.6, 0.35, GRAN); pool(poly(2.2, 18), B ? 0.78 : 0.45, '#5b7f8c'); solid(poly(2.5, 14), 1.2); if (t === 'palms') for (const [u, v] of [[-3.6, 1.6], [3.4, 2.4], [-2.6, -3.4], [3.6, -2.4]]) out.palms.push([x + u, z + v, 9.5]); }
      for (const p of q) for (let i = 0; i < 3; i++) { const u = 0.8 + rn() * 0.1; K.ball(c[0] + (p[0] - c[0]) * u + (rn() - 0.5) * 2, 0.4, c[1] + (p[1] - c[1]) * u + (rn() - 0.5) * 2, 0.4 + rn() * 0.35, 0.45 + rn() * 0.3); }
    });

    /* roof tanks */
    for (let i = 0; i < 9; i++) { const q = at(C.tanks, h.th), u = (i % 3) * 2.4 - 2.4, v = Math.floor(i / 3) * 2.4 - 2.4; if (!B && i > 5) break; q.B(u, HB + 0.2, v, 1.9, 0.4, 1.9, '#a7a297'); q.C(u, HB + 1.4, v, 0.95, 2, '#dfe1e1'); q.C(u, HB + 2.48, v, 0.45, 0.18, '#c6c9ca'); }

    /* lawn in front: name stone, flag pole, benches, kerbed path */
    const s = at(k.Q(B ? 4.4 : 6.2, 9.5), h.th), pv = { k: 'pv' }; s.B(0, 0.36, 0, 2.9, 0.72, 0.6, GRAN, gr); s.B(0, 1.42, 0, 2.6, 1.4, 0.28, '#33363a', gr); s.S(0, 0, 2.9, 0.6, 2); for (const u of [-1.75, 1.75]) for (const [y, r] of [[0.6, 0.5], [1.2, 0.44], [1.7, 0.32]]) K.ball(s.Q(u, 0)[0], y, s.Q(u, 0)[1], r, r);
    s.T(C.pa, 0, 1.86, 0.15, 1.8, 0.34, { wt: 400, sz: 0.8, fg: '#e9e9e6' }); s.T(C.name, 0, 1.44, 0.15, 2.2, 0.48, { wt: 600, sz: 0.86, fg: '#f4f4f1' }); s.T(C.hi, -0.86, 0.95, 0.15, 0.44, 0.2, { wt: 600, sz: 0.8, bg: '#4a3a30' }); if (C.tag) s.T(C.tag, 0.42, 0.95, 0.15, 1.5, 0.19, { wt: 700, sz: 0.6, bg: C.tagBg || '#4c4f1c', fg: '#f5f1c8' });
    k.B(cx, 0.012, 3.6, 56, 0.024, 5.2, '#aeaba2', pv); const drive = (u, v) => { const [x, z] = k.Q(u, v); return api.D.roads.some((r) => r.t === 'service' && r.p.some((b, i) => { if (!i) return false; const a = r.p[i - 1], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))); return Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t) < 2.9; })); };
    for (let i = 0; i < 60; i++) if (!drive(cx - 27.5 + i * 0.93, 6.35)) k.B(cx - 27.5 + i * 0.93, 0.12, 6.35, 0.92, 0.26, 0.16, i % 2 ? '#1b1c1e' : '#e6e4dd');
    const f0 = at(k.Q(B ? -6.5 : 11.5, 7.6), h.th); f0.C(0, 0.16, 0, 0.7, 0.32, '#e8e6df'); f0.C(0, 0.42, 0, 0.4, 0.24, '#e8e6df'); f0.C(0, 4, 0, 0.05, 7.4, '#eceded'); f0.C(0, 7.75, 0, 0.09, 0.12, '#c9a24a');
    for (const [u, v] of B ? [[12.5, 14.5], [-9, 14]] : [[10.6, 13.6], [-6, 13]]) { const q = at(k.Q(u, v), h.th + 0.05); for (let i = 0; i < 4; i++) q.B(0, 0.45, -0.18 + i * 0.12, 1.9, 0.04, 0.09, '#17513c'); for (let i = 0; i < 4; i++) q.B(0, 0.58 + i * 0.12, 0.27 + i * 0.02, 1.9, 0.09, 0.04, '#17513c'); for (const e of [-0.85, 0.85]) { q.B(e, 0.22, 0, 0.07, 0.44, 0.5, '#111c18'); q.B(e, 0.7, 0.27, 0.07, 0.6, 0.06, '#111c18'); } q.S(0, 0, 1.9, 0.6, 1); }
    for (let i = 0; i < 9; i++) if (!drive(cx - 24 + i * 5.6 + (i > 3 ? 6 : 0), 5.4)) K.pot(k, cx - 24 + i * 5.6 + (i > 3 ? 6 : 0), 5.4, 0, 1.4, '#9a4a34'); K.car(at(k.Q(W + 11, 2.6), h.th), 0, 0, 0.05, '#c3c6c8');
    out.palms.push([...k.Q(B ? -6 : -2.4, 1.6 + 5.6), B ? 6 : 4.6], ...(B ? [[...k.Q(-13, 7.4), 5.4]] : [[...k.Q(W + 1.5, 7.2), 4.4], [...k.Q(W + 5, 7.5), 4.2]])); (out.trees2 ||= []).push(...(B ? [[...k.Q(17, 11.5), 1.5, 1.35], [...k.Q(24, 9), 2, 1.2], [...k.Q(31, 10), 2.1, 1.2]] : [[...k.Q(-6.5, 12.5), 2, 1.3], [...k.Q(17.5, 10.5), 1.5, 1.3], [...k.Q(-14, 9), 1.8, 1.2]]));
    out.keep.push([k.Q(cx - 28, 1), k.Q(cx + 28, 1), k.Q(cx + 28, 6.2), k.Q(cx - 28, 6.2)]);
    const cy = C.cy.find((q) => q[2] === (B ? 'palms' : 'diamond') && (B || q[1] > 350)); out.places.push({ n: C.title, c: k.Q(cx, 6), go: [k.Q(cx - (B ? 1.5 : 0), 16.8), k.Q(cx, 0), B ? 5.6 : 4], key: 1 }, { n: C.name + ' courtyard', c: [cy[0], cy[1]], go: [[cy[0] + (B ? 9.5 : 10.5), cy[1] + (B ? -0.4 : 4.5)], [cy[0], cy[1]], 2.6], key: 1 });
  }

  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#000'; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { x.beginPath(); x.arc(c * 32 + 16, r * 32 + 16, 9.5, 0, 7); x.fill(); }
  const tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 8; const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(S.p, 3)); ge.setAttribute('normal', new T.Float32BufferAttribute(S.n, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(S.u, 2)); ge.setIndex(S.i);
  const o = K.put(ge, pieces({ color: RED, alphaMap: tx, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.6 }, 'agscr'), 'amritam_strips'); o.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: tx, alphaTest: 0.5, side: T.DoubleSide }); void sc;
}
