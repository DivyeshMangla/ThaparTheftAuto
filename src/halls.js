import { nameStone } from './signage.js';
import { reception, noticeboard } from './residenceDetails.js';
import {garden} from './anantaGarden.js';
import {ANANTA_BEDS} from './hostelPlan.js';
// Vyan Hall (H), Ananta Hall (N) and H Block.
// Outlines come from the map, roofs and wing positions from the November 2024 satellite picture, fronts from the hostel directory, loc8tiet and the 2023 tour.
// Guessed: Vyan's far walls and window order, which floors Ananta's court rooms sit on, and every side of H Block except the entrance stretch.
import * as T from 'three';
import { pieces } from './shaders.js';

const pl = { k: 'pl' }, gl = { k: 'g' }, s1 = { s: 1 }, WH = '#e9e9e5', FR = '#e6e6e0', HP = Math.PI / 2;
export const HALLS = [30, 33, 49];

export function buildHalls(api, K) {
  const { at, solid, out, box } = api; let sd = 9173; const rn = () => ((sd = (sd * 48271) % 2147483647) / 2147483647);
  const put = (o, x) => (out[o] ||= []).push(...x), rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  /* slopes and gables: loose quads, one mesh a colour */
  const Q = {}; const quad = (c, ...p) => { const g = (Q[c] ||= []); for (const i of [0, 1, 2, 0, 2, 3]) g.push(...p[Math.min(i, p.length - 1)]); };
  const P3 = (k, u, y, v) => { const q = k.Q(u, v); return [q[0], y, q[1]]; };
  /* each side of an outline: u from its left end seen from outside, v outwards */
  const sides = (p) => { const A = p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0), t = Math.sign(A); return p.map((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(t * (b[1] - a[1])) / L, (-t * (b[0] - a[0])) / L]; return { k: at(t > 0 ? b : a, Math.atan2(-n[0], n[1])), L }; }); };
  const pane = (k, a, b, y0, y1, v, n = 2, o = {}) => { const m = (a + b) / 2, w = b - a, h = y1 - y0, f = o.f || FR; k.B(m, (y0 + y1) / 2, v, w, h, 0.06, o.c || '#222b30', { k: o.k || 'g' }); if (o.cur) for (let i = 0; i < n; i++) if (rn() < 0.6) k.B(a + ((i + 0.5) * w) / n, (y0 + y1) / 2, v + 0.035, w / n - 0.08, h - 0.08, 0.01, o.cur, s1); for (let i = 0; i <= n; i++) k.B(a + (i * w) / n, (y0 + y1) / 2, v + 0.05, 0.055, h, 0.06, f, s1); for (const y of [y0, y1, ...(o.bars || [])]) k.B(m, y, v + 0.05, w + 0.05, 0.06, 0.06, f, s1); };

  /* ───────── Vyan Hall: four three-storey wings with red roofs round a low centre ───────── */
  {
    const SKY = '#8fb0d2', BRICK = '#a5524a', RED = '#b04a40', FH = 3.25, H = 9.75, BK = '#24282b';
    const facade = (k, L, o = {}) => {
      k.B(L / 2, H / 2, -0.15, L, H, 0.3, WH, pl); k.B(L / 2, H + 0.1, 0, L, 0.25, 0.5, '#dcdcd7', pl); if (L < 2.2) return; const n = Math.max(1, Math.round(L / 3.9)), w = L / n;
      for (let i = 0; i <= n; i++) k.B(Math.min(Math.max(i * w, 0.17), L - 0.17), H / 2, 0.06, 0.34, H, 0.16, '#f0f0ec', pl); for (let f = 1; f < 3; f++) k.B(L / 2, f * FH - 0.12, 0.01, L, 0.05, 0.05, '#bfc0bc', s1);
      for (let i = 0; i < n; i++) { const u = (i + 0.5) * w, t = (i + (o.s || 0)) % 4;
        for (let f = 0; f < 3; f++) { const y = f * FH;
          if (t === 0) { pane(k, u - 0.5, u + 0.5, y + 1.75, y + 2.35, 0.02, 2, { f: BK }); }
          else if (t === 2) { pane(k, u - w / 2 + 0.45, u + w / 2 - 0.45, y + 0.15, y + 2.45, 0.02, 3, { f: BK, cur: '#8c6f52' }); k.B(u, y + 0.02, 0.5, w - 0.1, 0.18, 1.1, '#dcdcd7', pl); k.B(u, y + 0.6, 1, w - 0.1, 1, 0.12, SKY, pl); }
          else { pane(k, u - w / 2 + 0.4, u + w / 2 - 0.4, y + 1.05, y + 2.3, 0.02, 4, { f: BK, cur: '#a5a197' }); k.B(u, y + 2.48, 0.22, w - 0.4, 0.1, 0.5, '#efefeb', pl); if (rn() < 0.25) K.acUnit(k, u, y + 0.62, 0.2); } }
        if (t === 2) { for (const s of [-1, 1]) k.B(u + s * (w / 2 - 0.1), H / 2 + 0.3, 0.55, 0.2, H + 0.6, 1, SKY, pl); k.B(u, H + 0.3, 0.55, w, 0.5, 1.1, SKY, pl); } }
    };
    /* a wing: ridge along v = 0; each half runs from a to b and is W deep; the flat end carries the tanks */
    const wing = (p, th, halves, E) => {
      const k = at(p, th), R = H + 2.5;
      for (const [s, a, b, W] of halves) {
        const c = [at(k.Q(s > 0 ? a : b, s * W), s > 0 ? th : th + Math.PI), at(k.Q(b, s > 0 ? W : 0), th - HP), at(k.Q(a, s > 0 ? 0 : -W), th + HP)]; facade(c[0], b - a, { s: 1 }); facade(c[1], W, { s: 3 }); facade(c[2], W, { s: 3 }); k.S((a + b) / 2, (s * W) / 2, b - a, W, 9);
        quad(RED, P3(k, a - 0.4, R, 0), P3(k, b + 0.4, R, 0), P3(k, b + 0.4, H + 0.12, s * (W + 0.7)), P3(k, a - 0.4, H + 0.12, s * (W + 0.7))); for (const u of [a, b]) quad(WH, P3(k, u, H, 0), P3(k, u, R - 0.05, 0), P3(k, u, H + 0.1, s * W)); quad(WH, P3(k, a, H, 0), P3(k, b, H, 0), P3(k, b, R - 0.05, 0), P3(k, a, R - 0.05, 0));
        for (let u = a + 0.4; u < b; u += 1.1) { const L = Math.hypot(W + 0.7, R - H - 0.12); k.B(u, (R + H + 0.12) / 2 + 0.05, (s * (W + 0.7)) / 2, 0.05, 0.05, L, '#963c34', { rx: s * Math.atan2(R - H - 0.12, W + 0.7), s: 1 }); }
        k.B((a + b) / 2, H + 0.02, s * (W + 0.72), b - a + 0.8, 0.3, 0.12, SKY);
      }
      const [u0, u1, v0, v1] = E, f = sides([k.Q(u0, v0), k.Q(u1, v0), k.Q(u1, v1), k.Q(u0, v1)]); for (const e of f) facade(e.k, e.L); k.S((u0 + u1) / 2, (v0 + v1) / 2, u1 - u0, v1 - v0, 9); out.roof([k.Q(u0, v0), k.Q(u1, v0), k.Q(u1, v1), k.Q(u0, v1)], H + 0.16, '#bdb8ac'); for (let i = 0; i < 4; i++) k.C(u0 + 1.4 + (i % 2) * 2.2, H + 0.95, (v0 + v1) / 2 - 1.2 + Math.floor(i / 2) * 2.4, 0.75, 1.5, i % 3 ? '#1c1d1f' : '#d8d8d4');
    };
    wing([-444, 249], Math.PI, [[1, 0, 22, 9], [-1, 4, 26.7, 9.4]], [26.7, 31.5, -9, -1]); wing([-443, 175.6], Math.PI, [[1, 4, 26.3, 9], [-1, 0, 22, 9.4]], [26.3, 31.5, 0, 7.5]);
    wing([-424.3, 247.9], 0.506, [[-1, 0.7, 23.7, 7.7], [1, -1.3, 29, 9.5]], [29, 34.3, 1, 9]); wing([-424.3, 177.9], -0.506, [[1, 0.7, 23.7, 7.7], [-1, -1.3, 29, 9.5]], [29, 34.3, -9, -1]);
    for (const m of [0, 1]) { const p = [[-445, 240.3], [-425, 239], [-423.5, 248], [-428.5, 256], [-445, 257]].map(([x, z]) => [x, m ? 425.8 - z : z]); for (const e of sides(p)) facade(e.k, e.L, { s: 1 }); out.roof(p, H + 0.16, '#aeb0ad'); solid(p, 9); }
    /* the low centre, under one long sky-blue fascia */
    const C = rect(-448.5, -428, 193.4, 231), TOP = 7.8; out.roof(C, TOP, '#c0bbae'); solid(C, 6); for (const z of [[184.5, 193.6], [230.8, 241.5]]) { const l = rect(-432.9, -428.2, ...z); out.roof(l, TOP, '#c0bbae'); solid(l, 6); const w = at([-432.9, z[0]], HP); w.B((z[1] - z[0]) / 2, TOP / 2, -0.15, z[1] - z[0], TOP, 0.3, WH, pl); pane(w, 0.8, z[1] - z[0] - 0.8, 3.4, 4.6, 0.03, 6, { f: BK }); }
    { const e = at([-428, 241.5], -HP), L = 57; e.B(L / 2, TOP / 2, -0.15, L, TOP, 0.3, WH, pl); e.B(L / 2, 7.45, 0.5, L, 1.25, 1.3, SKY, pl); for (let i = 0; i < 14; i++) { const u = (i + 0.5) * (L / 14); pane(e, u - 1.7, u + 1.7, 5.7, 6.7, 0.03, 5, { f: BK }); e.B(u + L / 28, 3.4, 0.12, 0.4, 6.8, 0.5, WH, pl); } }
    sides(C).forEach(({ k, L }, i) => { if (i === 1) return; k.B(L / 2, TOP / 2, -0.15, L, TOP, 0.3, WH, pl); k.B(L / 2, TOP - 0.35, 0.25, L, 0.8, 0.7, SKY, pl); const n = Math.round(L / 4.4); for (let j = 0; j < n; j++) { const u = ((j + 0.5) * L) / n; pane(k, u - 1.5, u + 1.5, 1, 2.9, 0.03, 4, { f: BK }); k.B(u, 3.1, 0.25, 3.3, 0.1, 0.6, WH, pl); k.B(u + L / n / 2, TOP / 2, 0.05, 0.35, TOP, 0.2, WH, pl); } });
    for (const z of [201, 205.5]) for (let i = 0; i < 4; i++) { const k = at([-444 + i * 2.6, z]); k.B(0, TOP + 0.35, 0, 2, 0.6, 2.8, '#d9dcda'); k.B(0, TOP + 0.68, 0, 1.8, 0.06, 2.6, '#8fa9b3', gl); }
    /* entrance strip: deep brick-red fascia that bends with the plan */
    const S = [[-428, 192.2], [-422.3, 192.4], [-417.4, 201.1], [-418.9, 205.3], [-418.9, 216], [-417.9, 221.7], [-422.7, 230.3], [-428, 230.8]]; out.roof(S, 4.15, '#bcb6a9');
    sides(S).forEach(({ k, L }, i) => {
      if (i === 7) return; k.B(L / 2, 3.65, 0.12, L + 0.3, 1.35, 0.55, BRICK, pl); k.B(L / 2, 4.05, 0.42, L + 0.3, 0.06, 0.08, '#8c433c', s1);
      if (i === 5) { k.B(0.6, 1.5, -0.3, 1.2, 3, 0.9, BRICK, pl); k.B(L / 2, 1.5, -2.1, L, 3, 0.2, '#deded9', pl); for (const a of [1.9, 5.6]) { pane(k, a, a + 1.4, 1.1, 2.3, -1.96, 1, { f: BK }); k.B(a + 2.1, 1.15, -1.95, 1.1, 2.3, 0.1, BK); } k.B(L / 2, 0.12, -0.9, L, 0.24, 2.4, '#c9c7c0', pl); k.B(5, 1.5, -0.25, 0.4, 3, 0.4, WH, pl); return; } // the recessed corner at the south end
      if (i === 3) return; k.B(L / 2, 1.5, -0.15, L, 3, 0.3, WH, pl); const n = Math.round(L / 2.3); for (let j = 0; j < n; j++) { const u = ((j + 0.5) * L) / n; if (i === 1 && j < 1) continue; pane(k, u - 0.42, u + 0.42, 0.95, 2.35, 0.03, 1, { f: BK }); k.B(u + 0.95, 1.5, 0.06, 0.25, 3, 0.14, '#f1f1ed', pl); }
    });
    { // porch and the glass wall with a lit hall behind
      const k = at([-418.9, 216], -HP), L = 10.7; for (const s of [0.25, L - 0.25]) k.B(s, 1.5, -1, 0.5, 3, 2, WH, pl); k.B(L / 2, 2.85, -1.8, L, 0.35, 0.25, WH, pl); pane(k, 0.5, 4.2, 0.3, 2.65, -1.8, 4, { k: 'gl', c: '#aebdc2', bars: [1.05, 2.05] }); pane(k, 6.3, L - 0.5, 0.3, 2.65, -1.8, 4, { k: 'gl', c: '#aebdc2', bars: [1.05, 2.05] }); pane(k, 4.2, 6.3, 2.1, 2.65, -1.8, 2, { k: 'gl', c: '#aebdc2' });
      for (const s of [-1, 1]) { k.B(5.25 + s * 1.35, 1.2, -2.2, 0.05, 1.8, 0.85, '#aebdc2', { k: 'gl' }); k.B(5.25 + s * 1.35, 1.2, -1.8, 0.07, 1.8, 0.07, FR); }
      k.B(L / 2, 0.15, 0.6, L, 0.3, 15, '#6a6d6c', { k: 'tm' }); k.B(L / 2, 0.08, 5.4 + 2.9, L - 1, 0.16, 0.5, '#55595a', { k: 'tm' }); put('floors', [{ p: [k.Q(0.4, -8.8), k.Q(L - 0.4, -8.8), k.Q(L - 0.4, 8.1), k.Q(0.4, 8.1)], h: 0.3 }]);
      k.B(L / 2, 1.65, -8.8, L, 3, 0.1, '#e9e2cf'); for (const s of [0.1, L - 0.1]) k.B(s, 1.65, -5.4, 0.1, 3, 6.8, '#ece7da'); k.B(L / 2, 3, -5.4, L, 0.1, 7, '#f1efe8'); for (let i = 0; i < 6; i++) k.B(2 + (i % 3) * 3.3, 2.93, -4 - Math.floor(i / 3) * 3, 1.2, 0.05, 0.14, '#fff4df', { k: 'e' }); k.B(2.5, 0.85, -7.6, 3, 1.1, 0.8, '#7a4a30'); k.S(2.5, -7.6, 3, 0.8, 1); for (const u of [5.5, 8]) { k.B(u, 1.35, -8.7, 1, 2.1, 0.08, '#5a3222'); }
      k.B(L/2,.14,-7.94,L,.3,1.75,'#6a6d6c',{k:'tm'});
      noticeboard(k,2.4,2.18,-8.56,'#435e46');
      reception(k,2.5,1.4,-7.6,'Vyan Hall','#853e34');
      for(const u of [5.5,8]){
        k.B(u,1.96,-8.64,.66,.58,.04,'#394448',gl);
        k.C(u+.34,1.39,-8.58,.026,.31,'#c7b385');
      }
      out.places.push({n:'Vyan Hall · Lobby',c:k.Q(5.25,-3),go:[k.Q(5.25,-3),k.Q(3,-7.6),1.82],y:.3,key:1});
      for (const [u0, u1] of [[0, 4.2], [6.3, L]]) k.S((u0 + u1) / 2, -1.8, u1 - u0, 0.3, 3); k.S(0.1, -5, 0.3, 8, 3); k.S(L - 0.1, -5, 0.3, 8, 3); k.S(L / 2, -8.9, L, 0.3, 3);
      k.B(L / 2, 3.1, 4, L + 0.8, 0.14, 8.2, '#eceae3'); k.B(L / 2, 3.7, 8.1, L + 1.2, 1.4, 0.35, BRICK, pl); for (const s of [-0.5, L + 0.5]) k.B(s, 3.7, 4, 0.35, 1.4, 8.3, BRICK, pl); out.roof([k.Q(-0.5, 0), k.Q(L + 0.5, 0), k.Q(L + 0.5, 8), k.Q(-0.5, 8)], 4.3, '#bcb6a9');
      for (const u of [0.3, L - 0.3]) for (const v of [3.4, 7.7]) { k.B(u, 1.5, v, 0.5, 3, 0.5, WH, pl); k.S(u, v, 0.5, 0.5, 3); } for (const u of [3, 7.7]) for (const v of [1.5, 5.5]) k.B(u, 3, v, 0.35, 0.04, 0.35, '#fff4df', { k: 'e' });
      nameStone(k,'Vyan',-2.6,8.5);
      K.words(k, 'Hostel - H', 3.2, 7.5, 3.72, 8.3, 0.75, { fg: '#2b120b', edge: '#ff9a3c', wt: 700 }); for (let i = 0; i < 120; i++) { const s = i % 2, h = rn(), w = 0.25 + h * 1.1, q = k.Q((s ? L + 0.1 : -0.1) + (rn() - 0.5) * w * 1.6, 8.3 - rn() * 0.35); K.ball(q[0], 0.4 + h * 3.9, q[1], 0.1 + rn() * 0.13, 0.14 + rn() * 0.2); } K.pot(k, 0.9, -1.1, 0.3, 1, '#b5202a');
      const b = at([-402.4, 210.5]); b.C(0, 0.012, 0, 8.2, 0.024, '#b9b2a4'); b.C(0, 0.04, 0, 4.6, 0.06, '#d8d5cb'); for (let i = 0; i < 26; i++) { const t = (i / 26) * 6.2832; K.hedge(...b.Q(Math.cos(t) * 4.9, Math.sin(t) * 4.9), 1.35, 0.75, 0.85, HP - t, 0.4); } const ring = Array.from({ length: 16 }, (_, i) => b.Q(Math.cos(i * 0.3927) * 5.2, Math.sin(i * 0.3927) * 5.2)); solid(ring, 1);
      for (let i = 0; i < 9; i++) { const t = i * 0.7; K.pot(b, Math.cos(t) * 3, Math.sin(t) * 3, 0.06, 0.9 + rn() * 0.5, ['#7fa3a8', '#a86a50', '#8fb0b5'][i % 3]); } out.palms.push([...b.Q(0, 0), 1.5]);
      const g = at([-412.5, 210.6]); g.B(1.5, 0.01, 0, 9, 0.02, 13, '#b9b2a4', { k: 'pv' }); for (const [x, z] of [[-412, 222], [-412.5, 200], [-409, 228], [-408, 195]]) { K.ball(x, 1, z, 0.62, 0.75); K.ball(x, 0.4, z, 0.35, 0.5); }
      put('keep', [ring, [g.Q(-3, -6.5), g.Q(6, -6.5), g.Q(6, 6.5), g.Q(-3, 6.5)]]); put('noTrees', [[[-420, 190], [-392, 190], [-392, 232], [-420, 232]]]);
    }
    out.places.push({ n: 'Vyan Hall (H)', c: [-412, 211], go: [[-388, 220], [-419, 209], 4.2], key: 1 }, { n: '', p: [[-472, 259], [-399, 274], [-394, 160], [-474, 168]], c: [-432, 213] });
  }

  /* ───────── Ananta Hall: six floors of patterned concrete screens over an open ground floor ───────── */
  {
    const x0 = -141.2, x1 = -76.1, z0 = 55.7, z1 = 104.5, cx0 = -130, cz1 = 91, G = 4.6, FH = 3.3, N = 6, H = G + N * FH, CON = '#a9a8a3', O = rect(x0, x1, z0, z1), pass = [-117.5, -100.5], wp = [71.5, 88.5];
    /* screens: one mesh for each of three patterns */
    const S = [0, 1, 2].map(() => ({ p: [], n: [], u: [], i: [] })), sheet = (t, k, a, b, y0, y1, v) => { const s = S[t], A = k.Q(a, v), B = k.Q(b, v), n = [-Math.sin(k.th), 0, Math.cos(k.th)], m = s.p.length / 3; for (const [q, y, u] of [[A, y0, 0], [B, y0, b - a], [B, y1, b - a], [A, y1, 0]]) { s.p.push(q[0], y, q[1]); s.n.push(...n); s.u.push(u / 1.2, (y - y0) / 1.2); } s.i.push(m, m + 1, m + 2, m, m + 2, m + 3); };
    sides(O).forEach(({ k, L }, side) => {
      const n = Math.round(L / 7.2), w = L / n; for (let f = 0; f < N; f++) { const y = G + f * FH; k.B(L / 2, y + 0.02, -0.1, L + 1.1, 0.36, 1.3, CON, pl);
        for (let i = 0; i < n; i++) { const a = i * w, b = a + w; if ((f === 4 && i === n - 1) || rn() < 0.04) { pane(k, a + 0.3, b - 0.3, y + 0.3, y + FH - 0.3, -0.3, 4, { f: '#8b8f90' }); k.B(a + 0.15, y + FH / 2, -0.3, 0.3, FH, 0.6, CON, pl); k.B(b - 0.15, y + FH / 2, -0.3, 0.3, FH, 0.6, CON, pl); continue; } const t = Math.floor(rn() * 3);
          // A single perforated plane avoids parallax interference between identical masks.
          const m=(a+b)/2;
          sheet(t,k,a+.056,b-.056,y+.2,y+FH-.16,.024);
          k.B(m,y+FH*.5,-.35,w-.12,FH-.39,.058,'#39444a',{k:'g'});
          for(const x of [a+w/3,a+2*w/3])k.B(x,y+FH/2,-.14,.074,FH-.35,.36,'#959590');
          k.B(a,y+FH/2,-.12,.114,FH-.35,.42,'#aaa9a3',pl);
          k.B(m,y+.238,.052,w-.105,.079,.167,'#c5c2b9',pl);
          k.B(m,y+FH-.195,.066,w-.12,.068,.15,'#74726c');
          for(const x of [a+.21,b-.21])for(const h of [.4,FH-.4])
            k.B(x,y+h,.048,.066,.066,.038,'#77776f',{s:1}); } }
      for(let f=0;f<=N;f++){
        const y=G+f*FH;
        k.B(L/2,y-.16,.555,L,.057,.071,'#76746e');
        for(let i=1;i<n;i++)k.B(i*w,y,.557,.027,.3,.028,'#747570',{s:1});
      }
      k.B(L/2,H+1.05,-.15,L+.98,.105,1.1,'#c9c7bf',pl);
      k.B(L / 2, H + 0.45, -0.15, L + 0.9, 1.1, 1, CON, pl); k.B(L / 2, G - 0.45, -0.35, L, 0.9, 0.7, CON, pl); // roof edge, and the beam over the open floor
      for (let i = 0; i <= n; i++) { const u = Math.min(Math.max(i * w, 0.5), L - 0.5), q = k.Q(u, -0.6); if ((q[1] > 100 && q[0] > pass[0] - 0.5 && q[0] < pass[1] + 0.5) || (q[0] < -138 && q[1] > wp[0] - 0.5 && q[1] < wp[1] + 0.5)) continue; k.B(u, 1.9, -0.6, 0.9, 3.8, 0.6, CON, pl); k.S(u, -0.6, 0.9, 0.6, 4); }
    });
    const mk = (t) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#000'; const tri = (...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); }; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64, y = j * 64; if (t === 0) { tri([x + 8, y + 54], [x + 32, y + 12], [x + 56, y + 54]); } else if (t === 1) { tri([x + 32, y + 6], [x + 56, y + 32], [x + 32, y + 58], [x + 8, y + 32]); } else { g.fillRect(x + 8, y + (i % 2 ? 6 : 24), 20, 34); g.fillRect(x + 38, y + (i % 2 ? 24 : 6), 18, 34); } } const q = new T.CanvasTexture(c); q.wrapS = q.wrapT = T.RepeatWrapping; q.anisotropy = 8; return q; };
    S.forEach((s, t) => { const ge = new T.BufferGeometry(), tx = mk(t); ge.setAttribute('position', new T.Float32BufferAttribute(s.p, 3)); ge.setAttribute('normal', new T.Float32BufferAttribute(s.n, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(s.u, 2)); ge.setIndex(s.i); const o = K.put(ge, pieces({ color: ['#b4b5b4', '#aaacac', '#bcbcb9'][t], alphaMap: tx, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.85 }, 'anjali'), 'ananta_screens'); o.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: tx, alphaTest: 0.5, side: T.DoubleSide }); });
    for (const [k, W, D] of [[at([(x0 + cx0) / 2, 80], HP), 17, cx0 - x0], [at([-109, (cz1 + z1) / 2]), 17, z1 - cz1]]) { for (let i = -2; i <= 2; i++) k.B(i * 4, G - 0.45, 0, 0.35, 0.85, D * 1.2, CON, { k: 'pl', ry: 0.55 }); for (const v of [-D / 2 + 0.5, D / 2 - 0.5]) { k.B(0, G - 0.5, v, W, 1, 0.6, CON, pl); for (const u of [-4.3, 4.3]) { k.B(u, 2, v, u ? 1.1 : 0.55, 4, 0.9, CON, pl); k.S(u, v, 1, 0.9, 4); } } k.B(0, 0.02, 0, W, 0.04, D, '#a39f97', { k: 'pv' }); for (const u of [-6.4, 6.4]) for (const v of [-2, 2]) { k.B(u, 0.26, v, 0.55, 0.44, 2.2, '#efeeea', pl); k.S(u, v, 0.6, 2.2, 1); } for (const u of [-5, 0, 5]) k.B(u, 3.55, 0, 0.1, 0.06, 2.4, '#fff4df', { k: 'e' }); }
    garden(api,K);
    out.places.push({n:'Ananta · Roof view',c:[-135,79],go:[[-164,86],[-110,79],20],y:49,fly:true,key:1});
    // Four raised beds along the west roof. Keep these in the exterior pass
    // so the planting remains visible beyond the room streaming distance.
    for(const {x,z,size} of ANANTA_BEDS){
      box(x,H+.21,z,4.28,.5,4.28,'#aaa79d',0,pl);
      box(x,H+.47,z,size,.12,size,'#d3cfc4');
      box(x,H+.54,z,4.08,.05,4.08,'#504537');
      for(const dx of [-1,1])for(const dz of [-1,1])
        K.hedge(x+dx,z+dz,2,.45+.06*dx*dz,2,0,H+.54);
    }
    for(const x of [-137,-133,-129,-125,-121,-97,-93,-89,-85,-81])
      K.ball(x,.55,106.2,.73,.5+.12*Math.sin(x));
    { // red stone forecourt, lane wall and name stone on the west side (tour view HN1)
      const k = at([-145.3, 80], HP); k.B(0, 0.015, 0, 18, 0.03, 8.4, '#a9665c', { k: 'ts' }); k.B(0, 0.025, 0, 1.5, 0.03, 8.4, '#c9cbc4', { k: 'tm' }); for (let i = 0; i < 8; i++) K.pot(k, (i < 4 ? -8.4 : 8.4) + rn() * 0.5, -3 + (i % 4) * 2, 0, 1.2, '#b0402c'); for (const u of [-11.5, -15, 11.5, 16]) { const q = k.Q(u, -2); K.ball(q[0], 0.7, q[1], 0.9, 0.8); }
      const w = at([-156.2, 64], HP), L = 62; w.B(L / 2, 0.95, 0, L, 1.9, 0.24, '#a3a29e', pl); w.S(L / 2, 0, L, 0.4, 2); for (let i = 0; i <= 15; i++) w.B((i * L) / 15, 1.1, 0, 0.42, 2.25, 0.42, '#aeada8', pl); for (const y of [2.1, 2.3, 2.5]) w.B(L / 2, y, 0, L, 0.02, 0.02, '#6f7274', s1); for (let i = 0; i < 9; i++) { const q = w.Q(3 + i * 7 + rn() * 2, -1); K.ball(q[0], 0.6, q[1], 0.8 + rn() * 0.4, 0.7); }
      for (const u of [30, 31.1, 32.2]) { w.B(u, 0.5, -1.1, 0.75, 1, 0.75, '#2358a8'); w.B(u, 1.03, -1.1, 0.82, 0.08, 0.82, '#2f6cc4'); }
      for(const s of [-1,1]){
        k.B(s*.9,.036,0,.076,.015,8.38,'#736662',{k:'gr'});
        for(const a of [1.5,5.97]){
          k.C(s*a,.398,3.83,.078,.79,'#343b3d');
          k.C(s*a,.82,3.83,.076,.11,'#ffebc0',{k:'e'});
          k.C(s*a,.889,3.83,.093,.033,'#333433');
          k.S(s*a,3.83,.16,.16,.91);
        }
        for(let i=0;i<6;i++)k.B(s*4.5,.035,-3.94+i*1.53,7.18,.013,.024,'#814538');
      }
      for(const u of [30,31.1,32.2]){
        w.B(u,.65,-1.49,.48,.28,.032,'#dce5e2');
        w.B(u,1.117,-1.1,.32,.09,.088,'#20282b');
        for(const s of [-1,1])w.C(u+s*.322,.113,-.8,.108,.069,'#242629',{rz:HP});
        w.S(u,-1.1,.76,.76,1.1);
      }
      out.places.push({n:'Ananta · West walk',c:[-153,80],go:[[-153,80],[-140,80],1.79],key:1});
      nameStone(at([-146,101.5],HP),'Ananta'); put('keep', [rect(-149.4, -141, 71, 89)]); }
    out.places.push({n:'Ananta · South facade',c:[-109,116],go:[[-117,115],[-107,104],7.5],key:1});
    put('keep', [O]); out.places.push({ n: 'Ananta Hall (N)', c: [-146, 80], go: [[-153, 86], [-141, 79], 5], key: 1 }, { n: 'Ananta Hall courtyard', c: [-108, 79], go: [[-124.5, 80.5], [-96, 84], 8.3], key: 1 }, { n: '', p: O, c: [-108.6, 80] });
  }

  /* ───────── H Block: a white two-storey hall under a long metal roof ───────── u runs south along the entrance side, v outwards to the west */
  {
    const k = at([345.6, 250.4], Math.atan2(61.1, 17.9)), L = 63.7, D = 27, H = 8.9, R = 11.2, DP = '#c9c0ae', e0 = 34;
    for (const [a, b, v] of [[0, L, 0], [0, L, -D]]) k.B((a + b) / 2, H / 2, v + (v ? 0.15 : -0.15), b - a, H, 0.3, WH, pl); for (const u of [0.15, L - 0.15]) k.B(u, H / 2, -D / 2, 0.3, H, D, WH, pl); k.S(L / 2, -D / 2, L, D, 9);
    for (const s of [0, 1]) { const v = s ? -D - 0.6 : 0.6; quad('#d6dad8', P3(k, -0.5, R, -D / 2), P3(k, L + 0.5, R, -D / 2), P3(k, L + 0.5, H + 0.1, v), P3(k, -0.5, H + 0.1, v)); const a = Math.atan2(R - H - 0.1, D / 2 + 0.6), l = Math.hypot(R - H - 0.1, D / 2 + 0.6); for (let u = 0; u <= L; u += 0.9) k.B(u, (R + H + 0.1) / 2 + 0.03, (v - D / 2) / 2, 0.05, 0.05, l, '#bcc3c3', { rx: s ? -a : a, s: 1 }); k.B(L / 2, H + 0.02, v + (s ? -0.1 : 0.1), L + 1, 0.22, 0.22, '#b9c2c4'); }
    for (const u of [0, L]) quad(WH, P3(k, u, H, 0), P3(k, u, R - 0.05, -D / 2), P3(k, u, H, -D));
    const win = (q, u, y, blind) => { const f = '#f0f0ee'; q.B(u, y + 0.85, 0.02, 2, 1.7, 0.06, '#39464c', gl); if (blind) for (let i = 0; i < 7; i++) q.B(u, y + 0.15 + i * 0.24, 0.055, 1.9, 0.1, 0.01, '#8b9196', s1); for (const [a, w] of [[-1, 0.08], [1, 0.08]]) q.B(u + a, y + 0.85, 0.06, w, 1.75, 0.1, f); for (const h of [0, 1.15, 1.7]) q.B(u, y + h, 0.06, 2.08, 0.08, 0.1, f); q.B(u, y + 1.42, 0.06, 0.06, 0.55, 0.08, f, s1); for (const a of [-0.5, 0.5]) q.B(u + a, y + 0.57, 0.06, 0.06, 1.15, 0.08, f, s1); if (rn() < 0.35) for (const a of [-1, 1]) q.B(u + a * 0.9, y + 0.58, 0.28, 0.05, 1.05, 0.5, '#dfe3e3', s1); };
    const joints = (q, W) => { for (const y of [3.1, 6]) q.B(W / 2, y, 0.012, W, 0.03, 0.02, '#cbcbc6', s1); for (let u = 3; u < W; u += 6.2) q.B(u, H / 2, 0.012, 0.03, H, 0.02, '#cfcfca', s1); }, pipe = (q, u, c = DP, h = H) => { q.C(u, h / 2, 0.14, 0.075, h, c); for (let y = 1; y < h; y += 2.2) q.B(u, y, 0.1, 0.24, 0.06, 0.2, '#a9a294', s1); };
    /* entrance stretch, measured from the photo */
    { const u = (x) => e0 + x; k.B(u(-4.2), 4.45, 0.03, 4.4, 8.5, 0.05, '#3a3d3f'); for (let y = 0.3; y < 8.7; y += 0.16) k.B(u(-4.2), y, 0.08, 4.4, 0.05, 0.11, '#d3d4d0', { rx: 0.5, s: 1 }); for (const a of [-6.4, -2]) k.B(u(a), 4.45, 0.08, 0.1, 8.6, 0.16, '#dfe0dc'); k.B(u(-4.4), H + 1.1, 0.1, 6, 2.1, 0.14, '#c6d4da'); for (let i = 0; i < 26; i++) k.B(u(-7.3 + i * 0.23), H + 1.1, 0.19, 0.05, 2.1, 0.05, '#dbe6ea', s1);
      k.B(u(0), 1.68, 0.02, 2, 2.66, 0.06, '#181d20', gl); for (const a of [-1, 0, 1]) k.B(u(a), 1.68, 0.07, 0.08, 2.7, 0.1, '#eeeeec'); k.B(u(0), 3, 0.07, 2.08, 0.08, 0.1, '#eeeeec'); k.B(u(-0.5), 0.85, 0.08, 0.9, 1, 0.05, '#e8e8e5'); k.B(u(0), 3.33, 0.05, 0.62, 0.22, 0.05, '#232629'); k.T('H-BLOCK', u(0), 3.33, 0.085, 0.58, 0.18, { wt: 800, sz: 0.85 });
      win(k, u(0), 5.9); k.B(u(3.1), H / 2, 0.18, 0.65, H, 0.36, '#d5d7d1'); for (let i = 0; i < 3; i++) k.B(u(2.7), 0.06 + i * 0.12, 0.95 - i * 0.28, 6, 0.12, 1.7 - i * 0.56 + 0.2, '#22282a', { k: 'gr' });
      for(const a of [-.12,.12]){
        k.C(u(a),1.58,.178,.018,.64,'#ced5d5');
        for(const y of [1.29,1.87]) k.B(u(a),y,.123,.04,.04,.127,'#959d9e');
      }
      for(let i=0;i<3;i++){
        const z=1.9-i*.56;
        k.B(u(2.7),.115+i*.12,z,6,.018,.035,'#aaa9a6');
        put('floors',[{p:[k.Q(u(-.3),z-.56),k.Q(u(5.7),z-.56),k.Q(u(5.7),z),k.Q(u(-.3),z)],h:.12+i*.12}]);
      }
      k.B(u(-1.15),1.23,.24,.23,.15,.18,'#8e2125');
      k.C(u(-1.15),1.24,.36,.109,.037,'#b52c30',{rx:HP});
      pipe(k, u(-1.72)); pipe(k, u(4.75)); pipe(k, u(-1.15), '#9a2431', 3.9); K.acUnit(k, u(3.95), 1.75, 0.24); for (const a of [3.95, 4.95, 6.3, 7.2, 8.1]) K.acUnit(k, u(a), 0.4, 0.5);
      for (const a of [-7.6, -6.4]) { const q = at(k.Q(u(a), 3.2), k.th); q.B(0, 0.75, 0, 1, 0.05, 1.5, '#1f3763', { rx: 0.6 }); for(let i=-2;i<=2;i++) q.B(i*.222,.78,.02,.016,.018,1.51,'#b5c0cc',{rx:.6});
        for(let i=-3;i<=3;i++) q.B(0,.78-i*.13,.02+i*.19,1,.018,.014,'#a7b8c7');
        q.B(0, 0.35, -0.3, 0.06, 0.7, 0.06, '#8d9193'); } k.C(u(-0.6), 0.55, 2.2, 0.32, 1.1, '#1f4aa0'); k.C(u(-0.6), 1.15, 2.2, 0.33, 0.14, '#2a5bbd'); k.S(u(-0.6), 2.2, 0.7, 0.7, 1);
      k.B(u(6),.025,.52,5.69,.05,1.05,'#a8aaa5',pl);
      k.S(u(6),.52,5.7,1.05,1.15);
      for(const a of [4.95,6.3,7.2,8.1]) {
        k.C(u(a),1.02,.14,.03,1.33,'#88867e');
        k.B(u(a),1.69,.14,.19,.24,.14,'#a7a8a4');
      }
      k.B(u(1), 0.012, 5, 10, 0.024, 8, '#9a8b7c', { k: 'pv' }); }
    for (let u = 3.4; u < L - 2; u += 6.2) { if (u > e0 - 9 && u < e0 + 3.5) continue; win(k, u, 1, rn() < 0.6); win(k, u, 5.9, rn() < 0.3); pipe(k, u + 2.6); } joints(k, L);
    const b = at(k.Q(L, -D), k.th + Math.PI), n = at(k.Q(0, -D), k.th + HP), s = at(k.Q(L, 0), k.th - HP); for (let u = 4; u < L - 2; u += 6.2) { win(b, u, 1, rn() < 0.5); win(b, u, 5.9, rn() < 0.3); pipe(b, u + 3); } joints(b, L); for (const q of [n, s]) { joints(q, D); for (const u of [6, 13.5, 21]) win(q, u, 5.9); for (const u of [6, 21]) win(q, u, 1, 1); q.B(13.5, 1.4, 0.03, 2, 2.6, 0.08, '#5b6468'); }
    for (let i = 0; i < 5; i++) { const u = 3.4 + i * 4.9; n.B(u, 1.15, 1.6, 3.4, 2, 1.7, '#dadcd9'); n.B(u, 1.15, 2.47, 2.9, 1.5, 0.04, '#8c9296'); n.S(u, 1.6, 3.4, 1.7, 3); }
    out.places.push({ n:'H Block · Steps',c:k.Q(e0,7),go:[k.Q(e0-3,8),k.Q(e0+.6,0),1.84],key:1 },{ n: 'H Block', c: k.Q(e0, 4), go: [k.Q(e0 + 1.5, 15), k.Q(e0 + 0.5, 0), 4.4], key: 1 }, { n: '', p: [k.Q(0, 0), k.Q(L, 0), k.Q(L, -D), k.Q(0, -D)], c: k.Q(L / 2, -D / 2) });
  }

  for (const c in Q) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(Q[c], 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((Q[c].length / 3) * 2), 2)); g.computeVertexNormals(); K.put(g, pieces({ color: c, side: T.DoubleSide, roughness: 0.75 }), 'halls_slopes'); }
}
