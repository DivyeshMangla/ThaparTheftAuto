// Under and around the Learning Laboratory podium: pool and Waterbody Cafe, library and CSED doors, lecture pavilions, spiral stairs.
// Positions are read off the architects' plan (0.21 m per picture dot); looks are from their photos and the official 360 tour.
import { inside, edgeDist, DECK, DECK_POLY, VOIDS, TOWERS, POOL, PAV, HALL, KIOSK, SPIRALS, TUBES, TUBE_Y, CSED } from './geometry.js';

const RED = '#7a2f26', CON = '#a9a498', PALE = '#d8d4ca', DARK = '#1b1c1f', STEEL = '#b9bcbc', WOOD = '#9a5a30', gl = { k: 'gr' }, clear = { k: 'gl' }, e1 = { k: 'e' }, e2 = { k: 'e2' }, s1 = { s: 1 };
const open = (x, z, m = 0.4) => x > 1 && x < 131 && inside(DECK_POLY, x, z) && ![...VOIDS, ...TOWERS.map((t) => t.p)].some((p) => inside(p, x, z) || edgeDist(p, x, z) < m);

export function buildUndercroft({ at, out, pool, solid, rn }) {
  const k = at([0, 0]), place = (n, c, go) => out.places.push({ n, c, go, key: 1 }), hedge = (x, z, h) => (out.hedges ||= []).push([x, z, h]);
  const table = (x, z, a) => { // white table, oak legs, white shell chairs
    const q = at([x, z], a); q.B(0, 0.74, 0, 1.5, 0.04, 0.8, '#eceae4'); for (const i of [-1, 1]) for (const j of [-1, 1]) q.B(i * 0.64, 0.36, j * 0.32, 0.055, 0.72, 0.055, '#b98a55', { ...s1, rz: i * 0.08 });
    for (const [u, s] of [[-0.38, -1], [0.38, -1], [-0.38, 1], [0.38, 1]]) { const v = s * 0.72; q.B(u, 0.45, v, 0.44, 0.035, 0.42, '#e9e8e4', s1); q.B(u, 0.68, v + s * 0.2, 0.42, 0.34, 0.03, '#e9e8e4', { ...s1, rx: s * 0.18 }); for (const i of [-1, 1]) for (const j of [-1, 1]) q.B(u + i * 0.18, 0.22, v + j * 0.16, 0.02, 0.44, 0.02, '#b6b9ba', s1); }
    q.S(0, 0, 1.5, 0.8, 0.8);
  };

  /* ---------- the pool: raised black stone wall, dark water, fountains ---------- */
  const inK = (x, z) => inside(KIOSK.p, x, z);
  pool(POOL.p, 0.4, '#1f3436');
  for (let i = 0; i < POOL.p.length; i++) {
    const a = POOL.p[i], b = POOL.p[(i + 1) % POOL.p.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.2)), th = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (inK(...m)) continue; const q = at(m, th);
    for (let j = 0; j < n; j++) { const u = ((j + 0.5) / n - 0.5) * L; q.B(u, 0.25, 0, L / n - 0.012, 0.5, 0.42, ['#232427', '#1c1d20', '#28292c'][(i + j) % 3], { k: 'gr' }); q.B(u, 0.52, 0, L / n - 0.008, 0.06, 0.52, '#2c2d30', { k: 'gr' }); }
  }
  solid(POOL.p, 1);
  for (let i = 0; i < 22; i++) { // upright jets in a ring, as in the night photo
    const a = -1.9 + (i / 21) * 3.8, x = POOL.c[0] + Math.cos(a) * 8.3, z = POOL.c[1] + Math.sin(a) * 8.3; if (inK(x, z) || edgeDist(KIOSK.p, x, z) < 1.2) continue;
    const h = 2 + 0.3 * Math.sin(i * 1.9); k.C(x, 0.44, z, 0.09, 0.12, '#3a3c3e', s1);
    for (let j = 0; j < 34; j++) { const f = j / 34, w = 0.035 + 0.05 * f; k.B(x + (rn() - 0.5) * 0.3 * f, 0.5 + f * h, z + (rn() - 0.5) * 0.3 * f, w, h * 0.1, w, '#eef5f6', { ...s1, k: 'c', ry: rn() * 3 }); }
    k.B(x, 0.405, z, 0.7, 0.012, 0.7, '#8fa4a5', { ...s1, k: 'c' });
  }

  /* ---------- Waterbody Cafe: a glass counter at the water's edge ---------- */
  {
    const q = at(KIOSK.c, KIOSK.th), w = 13.8, d = 4.5, h = 3.1;
    q.B(0, 0.28, 0, w + 0.2, 0.56, d + 0.2, '#8d8880', { k: 'gr' }); q.B(0, h + 0.62, 0, w + 0.5, 0.26, d + 0.7, '#2b2d30'); q.B(0, h + 0.47, 0, w, 0.06, d, '#e9e6de');
    for (const s of [-1, 1]) { // glass towards the water, open counter towards the tables
      for (let i = 0; i <= 9; i++) q.B(-w / 2 + (i * w) / 9, h / 2 + 0.5, (s * d) / 2, 0.07, h, 0.1, '#3a3d40'); if (s < 0) q.B(0, h / 2 + 0.5, (s * d) / 2, w, h, 0.04, '#a9bbc0', clear);
      q.B((s * w) / 2, h / 2 + 0.5, 0, 0.05, h, d, '#a9bbc0', clear); q.B(0, 3.05, s * (d / 2 + 0.1), w, 0.62, 0.1, '#1f2326'); q.T('WATERBODY CAFE', 0, 3.05, s * (d / 2 + 0.16), 6.4, 0.6, { ry: s > 0 ? 0 : Math.PI, glow: 0.8 });
    }
    q.B(0, 0.85, d / 2 - 0.25, w - 0.6, 0.62, 0.55, '#e8e5de'); q.B(0, 1.19, d / 2 - 0.2, w - 0.4, 0.06, 0.75, '#c9c5bb', { k: 'gr' }); q.B(0, 1.75, -0.7, w - 2, 1.3, 0.06, WOOD); for (let i = 0; i < 5; i++) { q.B(-5 + i * 2.5, 2.55, -0.62, 2.2, 0.62, 0.05, ['#d8a13a', '#e7e2d6', '#a7432f', '#e7e2d6', '#3e6b52'][i], e2); q.C(-5 + i * 2.5, 2.7, 1.3, 0.13, 0.2, '#f1ede2', e1); }
    for (let i = 0; i < 26; i++) q.B(-5.6 + i * 0.45, 1.35 + (i % 2) * 0.5, -0.5, 0.16, 0.24, 0.16, ['#c9402f', '#e0b43c', '#4a7a55', '#efeae0', '#7a4a2a'][i % 5], s1); q.B(-4.4, 1.42, d / 2 - 0.3, 0.9, 0.42, 0.5, '#3a3d40'); q.B(3.6, 1.4, d / 2 - 0.3, 1.5, 0.4, 0.5, '#a9bbc0', clear);
    q.B(0, 0.14, d / 2 + 0.75, w, 0.28, 0.5, '#8d8880', { k: 'gr' }); q.S(0, 0.2, w + 0.2, d + 1.6, 3);
    for (const [u, v] of [[-5.4, 6.2], [-1.9, 6.4], [1.8, 6.1], [-7.4, 9], [-3.6, 9.3], [8.8, 3.2], [9.6, 6.2], [-9.6, 5.4]]) { const p = q.Q(u, v); if (open(p[0], p[1], 1)) table(p[0], p[1], KIOSK.th + (rn() - 0.5) * 0.5); }
    place('Waterbody Cafe', q.Q(0, 5), [q.Q(1.2, 11.2), q.Q(-1, 0), 2]); place('Waterbody pool', [124, 66], [[129.4, 74.5], [108, 60], 1.4]);
  }
  /* planting beds between the cafe and the library, from the plan */
  for (const [x, z, r] of [[109.4, 87.4, 2.2], [118, 90.6, 2.1]]) { for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.2832, q = at([x + Math.cos(a) * r, z + Math.sin(a) * r], a + Math.PI / 2); q.B(0, 0.2, 0, r * 0.4, 0.4, 0.2, '#8d8880', { k: 'gr' }); } k.C(x, 0.3, z, r, 0.1, '#4a3a2c'); for (let i = 0; i < 6; i++) hedge(x + Math.cos(i * 1.05) * r * 0.6, z + Math.sin(i * 1.05) * r * 0.6, 0.62); solid(Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.628) * r, z + Math.sin(i * 0.628) * r]), 1); }

  /* ---------- planted strips along the slanted glass walls, with a gap at each door ---------- */
  const strip = (a, b, o, gaps, w = 1.5) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = at(a, Math.atan2(b[1] - a[1], b[0] - a[0]));
    let u = 1; for (const [g0, g1] of [...gaps, [L - 1, L]]) { const n = g0 - u; if (n > 1) { q.B(u + n / 2, 0.08, o, n, 0.16, w, '#4b3d2e'); for (const v of [-1, 1]) q.B(u + n / 2, 0.11, o + (v * w) / 2, n, 0.22, 0.12, '#8d8880'); q.S(u + n / 2, o, n, w, 0.7); for (let i = 0.6; i < n - 0.3; i += 0.7) { const p = q.Q(u + i, o + (rn() - 0.5) * 0.5); hedge(p[0], p[1], 0.75 + rn() * 0.7); } } u = g1; }
    return q;
  };
  /* a run of glass doors: pairs of leaves with tall handles; col = frame colour */
  const doors = (q, u, v, n, w, h, col, s = 1) => { for (let i = 0; i < n; i++) { const x = u + (i - (n - 1) / 2) * w; for (const e of [-1, 1]) { q.B(x + (e * w) / 4, h / 2, v, w / 2 - 0.05, h, 0.05, '#10171a', gl); q.B(x + e * (w / 2 - 0.045), h / 2, v + s * 0.03, 0.09, h, 0.13, col); q.B(x + e * 0.045, h / 2, v + s * 0.03, 0.07, h, 0.12, col); q.C(x + e * 0.13, 1.15, v + s * 0.13, 0.018, 1.1, '#c9cccc', s1); } for (const y of [0.09, h - 0.05]) q.B(x, y, v + s * 0.03, w, y < 1 ? 0.18 : 0.1, 0.13, col); } };

  /* ---------- library: red steel doors in the long slanted wall ---------- */
  {
    const t = TOWERS[2].p, L = Math.hypot(t[1][0] - t[0][0], t[1][1] - t[0][1]), D = 50.6, q = strip(t[0], t[1], -1.75, [[D - 4.2, D + 4.2]]), V = -0.12;
    doors(q, D, V, 3, 2.5, 2.62, RED, -1); q.B(D, 2.78, V - 0.1, 8.1, 0.22, 0.5, RED); for (const s of [-1, 1]) q.B(D + s * 4, 1.4, V - 0.1, 0.24, 2.8, 0.5, RED);
    q.B(D, 0.05, V - 1.3, 7, 0.03, 1.8, '#3a3b3c'); for (const [u, w] of [[D + 0.55, 'ENTRY'], [D + 3.05, 'EXIT']]) q.T(w, u, 1.62, V - 0.07, 0.42, 0.42, { ry: Math.PI, sz: 0.3, draw: (g, W, H) => { g.fillStyle = '#c3211f'; g.beginPath(); [[0.3, 0.04], [0.86, 0.12], [0.98, 0.6], [0.56, 0.98], [0.04, 0.7]].forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a * W, b * H)); g.fill(); } });
    q.T('LIBRARY', D, 3.28, V - 0.45, 3.6, 0.62, { ry: Math.PI, glow: 0.5 }); { const p = at(q.Q(D - 3.1, V - 1.9), q.th + 0.35); for (const s of [-1, 1]) p.B(s * 0.28, 0.75, 0, 0.04, 1.55, 0.04, '#8a6a45', { ...s1, rz: s * 0.1 }); p.B(0, 1.1, -0.05, 0.62, 0.85, 0.03, '#efece2', { rx: 0.12 }); }
    /* bag racks beside the doors */
    for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const u = D + s * (6.6 + j * 2.15), v = -3.9; for (let y = 0; y < 4; y++) q.B(u, 0.2 + y * 0.48, v, 2, 0.035, 0.48, '#8c9296'); for (const w of [-1, 1]) q.B(u + w, 0.9, v, 0.04, 1.8, 0.48, '#6d7377'); for (let y = 0; y < 3; y++) for (let i = 0; i < 5; i++) if (rn() < 0.75) q.B(u - 0.78 + i * 0.39, 0.4 + y * 0.48, v, 0.3, 0.35, 0.27, ['#20242c', '#2f3f5c', '#5a2a26', '#3b4a38', '#6a6a68', '#1c1c1e'][Math.floor(rn() * 6)], { ...s1, ry: rn() * 0.3 }); q.S(u, v, 2.1, 0.6, 1.9); }
    q.T('BAGS HERE', D + 7.7, 2.05, -4.16, 1.5, 0.28, { ry: Math.PI, bg: '#22272b' });
    place('Library doors', q.Q(D, -5), [q.Q(D - 3, -13), q.Q(D + 0.8, 0), 1.9]); place('Library bag area', q.Q(D + 7, -5), [q.Q(D + 11.5, -8.6), q.Q(D + 4.5, -1), 1.3]); void L;
  }

  /* a tall glass front: door leaves below, fixed panes above; col = frame colour */
  const front = (q, w, h, n, V, pane, seeThrough) => {
    if (seeThrough) { for (let i = 0; i < n * 2; i++) { const x = -w / 2 + ((i + 0.5) * w) / n / 2, e = i % 2 ? -1 : 1, lw = w / n / 2; for (const s of [-1, 1]) q.B(x + s * (lw / 2 - 0.045), 1.2, V, 0.08, 2.4, 0.08, STEEL); for (const y of [0.09, 2.38]) q.B(x, y, V, lw, y < 1 ? 0.16 : 0.1, 0.08, STEEL); for (const s of [-1, 1]) q.C(x + e * (lw / 2 - 0.13), 1.15, V + s * 0.1, 0.018, 0.9, '#d5d7d7', s1); } q.B(0, h / 2, V, w, h, 0.02, '#4d5a5c', clear); } else doors(q, 0, V, n, w / n, 2.6, STEEL);
    const m = seeThrough ? 2.42 : 2.62; q.B(0, m + 0.12, V + 0.05, w, 0.24, 0.24, STEEL); if (pane) q.B(0, (m + h) / 2 + 0.12, V, w, h - m - 0.24, 0.05, '#10171a', gl); for (let i = 0; i <= n * 2; i++) q.B(-w / 2 + (i * w) / n / 2, (m + h) / 2 + 0.1, V + 0.04, 0.07, h - m - 0.2, 0.13, STEEL); q.B(0, h - 0.05, V + 0.05, w, 0.12, 0.2, STEEL);
  };
  /* ---------- CSED: silver glass doors in the red wall facing the pool, with the hall behind them (360 tour) ---------- */
  {
    const q = at(CSED.c, CSED.th), D = 9, u0 = -8, u1 = 5.5, H = 8, um = (u0 + u1) / 2, W = u1 - u0; front(q, CSED.w, CSED.h, 4, -0.25, false, true);
    q.B(um, 0.05, -0.42 - D / 2, W, 0.06, D, '#a59f93', { k: 'pl' }); q.B(um, H, -0.42 - D / 2, W, 0.1, D, '#b7b2a6', { k: 'pl' }); q.B(um, H / 2, -0.42 - D, W, H, 0.12, '#c9c5b9', { k: 'pl' }); q.B(u1, H / 2, -0.42 - D / 2, 0.12, H, D, '#d9d6cc', { k: 'pl' });
    for (let i = 0; i < 12; i++) { const v = -0.8 - i * 0.74; q.B(u0, H / 2, v, 0.08, H, 0.72, ['#8a4a2a', '#93502e', '#7f4426'][i % 3]); q.B(u0 + 0.1, H / 2, v + 0.37, 0.2, H, 0.07, '#6d3a21'); } q.B(u0 + 0.12, 3, -0.42 - D / 2, 0.3, 0.5, D, CON, { k: 'pl' }); for (const s of [-1, 1]) { const a = s < 0 ? u0 : CSED.w / 2, b = s < 0 ? -CSED.w / 2 : u1; q.B((a + b) / 2, H / 2, -0.5, b - a, H, 0.1, CON, { k: 'pl' }); }
    { const n = 20; for (let i = 0; i < n; i++) q.B(-2.4 + i * 0.32, 0.14 + i * 0.165, -7.9, 0.34, 0.3, 1.8, '#c4c0b5', { k: 'pl' }); for (let i = 0; i <= n; i++) q.B(-2.4 + i * 0.32, 0.85 + i * 0.165, -6.98, 0.03, 0.95, 0.03, '#eceae4', s1); } // concrete stair
    for (const [u, v] of [[-2.6, -3.2], [0.6, -4.6], [3.7, -2.9], [4.3, -5.4]]) { const p = q.Q(u, v); table(p[0], p[1], CSED.th + (rn() - 0.5) * 0.6); }
    for (const v of [-2.6, -5.4]) q.B(um, H - 0.35, v, 5, 0.06, 0.1, '#fff6e6', e1); q.B(0, 0.05, 1.2, 5.4, 0.03, 1.7, '#3a3b3c');
    place('CSED', q.Q(0, 3), [q.Q(2.6, 10), q.Q(0.3, 0), 2.6]);
    const a = TOWERS[0].p[4], n = at(a, Math.atan2(22.7, 57.6)); strip(a, TOWERS[0].p[3], 1.75, [[13, 21]]); doors(n, 17, 0.12, 3, 2.2, 2.62, RED); n.B(17, 2.78, 0.22, 7, 0.22, 0.5, RED); n.B(17, 0.05, 1.4, 6, 0.03, 1.8, '#3a3b3c'); place('CSED side doors', n.Q(17, 5), [n.Q(20, 6.2), n.Q(16.8, 0), 2]);
  }
  /* ---------- lecture theatre block: silver doors between the two big theatres, red doors on the slanted side ---------- */
  {
    const q = at([30.7, 50.8], Math.PI), V = 0.14; front(q, 8.3, 5.9, 4, V, true, false); for (const s of [-1, 1]) q.B(s * 4.5, 2.95, V + 0.2, 0.7, 5.9, 0.7, CON, { k: 'pl' }); q.B(0, 0.05, 1.5, 7, 0.03, 1.9, '#3a3b3c'); place('LT Area', q.Q(0, 4), [q.Q(-3.4, 9.2), q.Q(0.5, 0), 3]);
    const t = TOWERS[1].p, d = 14, r = strip(t[3], t[2], 1.75, [[d - 4.6, d + 4.6]]); doors(r, d, 0.12, 4, 2.1, 2.62, RED); r.B(d, 2.78, 0.22, 8.8, 0.22, 0.5, RED); r.B(d, 0.05, 1.4, 7, 0.03, 1.8, '#3a3b3c'); place('LT side doors', r.Q(d, 5), [r.Q(d + 6, 9), r.Q(d, 0), 2.4]);
  }
  /* ---------- stone benches in the open space below the big steps ---------- */
  const bench = (x, z, a, L = 2.4) => { const q = at([x, z], a); q.B(0, 0.2, 0, L - 0.16, 0.4, 0.42, '#6b665c', { k: 'pl' }); q.B(0, 0.44, 0, L, 0.1, 0.52, '#7d776b', { k: 'gr' }); q.S(0, 0, L, 0.52, 0.8); };
  for (const [x, zs] of [[93.4, [53.6, 57.4, 61.4]], [97, [53.6, 57.4, 61.2]], [100.6, [53.6, 57.4]]]) for (const z of zs) bench(x, z, Math.PI / 2);
  bench(30.6, 111.4, 0.2, 1.7); place('Under the library stairs', [99, 48.6], [[107.2, 46.6], [96, 57], 1.6]);

  /* ---------- lecture pavilions under the deck ---------- */
  const mural = (g, w, h) => {
    g.fillStyle = '#efede6'; g.fillRect(0, 0, w, h); const hill = (y, a, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= 40; x++) g.lineTo((x / 40) * w, h * (y + a * Math.sin(x * 0.35 + y * 9))); g.lineTo(w, h); g.fill(); };
    hill(0.42, 0.03, '#d5d3c3'); hill(0.52, 0.02, '#f4f2ec'); hill(0.72, 0.03, '#d9d8ca'); hill(0.82, 0.02, '#f4f2ec'); g.strokeStyle = '#8f9290'; g.lineWidth = h * 0.003; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(((i * 0.618) % 1) * w, h * (i % 2 ? 0.24 : 0.68) + ((i * 7) % 5) * h * 0.008, h * (0.035 + (i % 4) * 0.007), Math.PI, 0); g.stroke(); }
    const P = ['#c9402f', '#e0b43c', '#4a7a55', '#4c79a8', '#d77a3a']; for (let i = 0; i < 44; i++) { g.fillStyle = P[i % 5]; g.beginPath(); g.arc(((i * 0.377) % 1) * w, h * (0.05 + ((i * 0.231) % 0.1)), h * 0.007, 0, 7); g.fill(); }
    g.fillStyle = '#a8432f'; g.fillRect(0.36 * w, 0.29 * h, 0.14 * w, 0.13 * h); g.fillRect(0.53 * w, 0.24 * h, 0.16 * w, 0.17 * h); g.fillStyle = '#8d3627'; g.fillRect(0.64 * w, 0.24 * h, 0.05 * w, 0.17 * h); for (let i = 0; i < 26; i++) { g.fillStyle = ['#5b7a4a', '#d77a3a', '#7d9a5a', '#c2573a'][i % 4]; g.beginPath(); g.arc((0.29 + i * 0.0165) * w, 0.445 * h, h * (0.018 + (i % 3) * 0.007), 0, 7); g.fill(); }
    g.fillStyle = '#3a3d3c'; g.textAlign = 'left'; g.font = `600 ${h * 0.03}px Georgia,serif`; ['1956', '1985', '2007', '2011', '2013', '2020', '2024', '2025'].forEach((y, i) => { g.fillText(y, (0.03 + i * 0.123) * w, h * (0.56 + (i % 2) * 0.015)); g.fillRect((0.03 + i * 0.123) * w, h * 0.585, w * 0.06, h * 0.004); g.fillRect((0.03 + i * 0.123) * w, h * 0.598, w * 0.045, h * 0.004); });
  };
  {
    const q = at(PAV.c, PAV.th), w = PAV.w, d = PAV.d, h = 3.9; q.B(0, h + 0.12, 0, w + 0.3, 0.24, d + 0.3, CON, { k: 'pl' });
    const rooms = [[-w / 2, -8.6], [-3.2, 8.2], [13.4, w / 2]], lob = [[-8.6, -3.2], [8.2, 13.4]];
    for (const [a, b] of rooms) q.B((a + b) / 2, h / 2, 0, b - a, h, d, '#e2dfd6', { k: 'pl' });
    for (const [a, b] of lob) { q.B((a + b) / 2, h / 2, 0, b - a - 0.02, h, d - 3, '#8f8b82', { k: 'pl' }); q.B((a + b) / 2, h - 0.1, 0, b - a, 0.05, 0.12, '#fff3da', e1); for (const s of [-1, 1]) { const n = 3; for (let i = 0; i <= n; i++) q.B(a + ((b - a) * i) / n, h / 2, (s * d) / 2, 0.08, h, 0.12, '#a3a7a7'); for (const y of [0.06, 2.35, h - 0.04]) q.B((a + b) / 2, y, (s * d) / 2, b - a, 0.08, 0.12, '#a3a7a7'); q.B((a + b) / 2, h / 2, (s * d) / 2 - s * 0.02, b - a, h, 0.04, '#8fa3a6', clear); } }
    for (const s of [-1, 1]) { q.T('', 2.5, h / 2, s * (d / 2 + 0.03), 11.2, h - 0.12, { ry: s > 0 ? 0 : Math.PI, bg: '#efede6', draw: mural }); const tag = (t, u) => { q.B(u, 1.72, s * (d / 2 + 0.09), 1.15, 0.26, 0.02, '#b8402c'); q.T(t, u, 1.72, s * (d / 2 + 0.105), 1.1, 0.24, { ry: s > 0 ? 0 : Math.PI, sz: 0.75 }); }; tag('LP 107', -5.9); tag('LP 105 & 106', 10.8); }
    q.S(0, 0, w, d, h); place('Lecture rooms LP 105-107', q.Q(2, 9), [q.Q(-1.4, 12), q.Q(-0.6, 6), 2.1]);
  }
  { // the north-west pavilion: two glass-sided rooms
    const [x0, x1, z0, z1] = HALL, w = x1 - x0, h = 3.9, q = at([(x0 + x1) / 2, (z0 + z1) / 2]), d = z1 - z0; q.B(0, h + 0.12, 0, w + 0.3, 0.24, d + 0.3, CON, { k: 'pl' }); q.B(0, 0.04, 0, w, 0.05, d, '#8c8a85');
    for (const u of [-w / 2, 0, w / 2]) q.B(u, h / 2, 0, 0.25, h, d, '#dedbd2', { k: 'pl' });
    for (const s of [-1, 1]) { const n = 26; for (let i = 0; i <= n; i++) q.B(-w / 2 + (i * w) / n, h / 2, (s * d) / 2, 0.07, h, 0.12, '#8d9294'); for (const y of [0.08, 2.35, h - 0.05]) q.B(0, y, (s * d) / 2, w, 0.08, 0.12, '#8d9294'); q.B(0, h / 2, (s * d) / 2, w, h, 0.04, '#9fb0b5', clear); }
    for (const [s, n] of [[-1, 1], [1, 2]]) { for (let i = 0; i < 4; i++) for (const v of [-2.6, 2.6]) { const u = s * (3 + i * 5); q.B(u, 0.74, v, 2.6, 0.05, 1.1, '#e9e6de'); for (const a of [-1, 1]) { q.B(u + a * 1.1, 0.37, v, 0.05, 0.72, 0.9, '#8d9294', s1); q.B(u + a * 0.6, 0.46, v + 1, 0.45, 0.05, 0.42, ['#d77a3a', '#e9e8e4'][i % 2], s1); q.B(u + a * 0.6, 0.72, v + 1.2, 0.43, 0.36, 0.03, ['#d77a3a', '#e9e8e4'][i % 2], s1); } } for (let i = 0; i < 5; i++) q.B(s * (2.5 + i * 4.2), h - 0.14, 0, 0.1, 0.05, d * 0.8, '#fff3da', e1); q.B(s * (w / 2 - 0.2), 1.9, 0, 0.05, 1.3, 4, '#f1f0ea', e2); q.T('ACTIVITY SPACE ' + n, s * 5.4, 3.1, d / 2 + 0.09, 4.4, 0.42, { bg: '#22272b' }); place('Activity Space ' + n, q.Q(s * 6, d / 2 + 2), [q.Q(s * 13, d / 2 + 3.6), q.Q(s * 4.5, d / 2 - 1.6), 1.7]); }
    q.S(0, 0, w, d, h);
  }

  /* ---------- the concrete spiral stairs up to the deck ---------- */
  for (const { c, r0, r1, end, sweep, bridge } of SPIRALS) {
    const N = Math.round(DECK / 0.165), da = sweep / N, rise = DECK / N, zn = { p: [], floors: [], solids: [] }, R = r1 + 0.6, ang = (i) => end + sweep - i * da, P = (r, a) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r];
    for (let i = 0; i < 48; i++) zn.p.push(P(R, (i / 48) * 6.28319)); Object.assign(zn, { x0: c[0] - R, x1: c[0] + R, z0: c[1] - R, z1: c[1] + R });
    zn.floors.push({ p: zn.p.filter(([x, z]) => inside(DECK_POLY, x, z) && !VOIDS.some((v) => inside(v, x, z))), h: DECK });
    if (bridge) { // a short landing across to the deck
      const q = at(c, end - 0.2), L = R - r0; q.B(r0 + L / 2, DECK - 0.18, -0.3, L, 0.34, 2.4, '#b3aea2', { k: 'pl' }); zn.floors.push({ p: [q.Q(r0, -1.5), q.Q(R + 0.2, -1.5), q.Q(R + 0.2, 1.1), q.Q(r0, 1.1)], h: DECK });
      const m = q.Q(r0 + 0.9, -1.42), p = [q.Q(r0, -1.5), q.Q(r0 + 1.8, -1.5), q.Q(r0 + 1.8, -1.34), q.Q(r0, -1.34)]; q.B(r0 + 0.9, DECK + 0.35, -1.42, 1.8, 1.4, 0.17, '#bcb7ab', { k: 'pl' }); zn.solids.push({ p, x: m[0], z: m[1], r: 1.3, y0: DECK - 0.4, y1: DECK + 1 });
    }
    for (let i = 0; i < N; i++) {
      const a = ang(i + 0.5), y = rise * (i + 1), q = at(c, a), rm = (r0 + r1) / 2, arc = (r) => 2 * r * Math.tan(da / 2) + 0.03;
      q.B(rm, y - rise / 2, 0, r1 - r0, rise, arc(rm) + 0.12, '#b3aea2', { k: 'pl' }); q.B(rm, y - 0.32, 0, r1 - r0, 0.3, arc(rm) + 0.08, CON, { k: 'pl', rx: Math.atan2(rise, da * rm) });
      for (const [r, h] of [[r0, 1.35], [r1, 1.6]]) { const L = arc(r), sl = Math.atan2(rise, da * r); q.B(r, y - 0.42 + h / 2, 0, 0.17, h, L / Math.cos(sl) + 0.02, '#bcb7ab', { k: 'pl', rx: sl }); const p = [P(r - 0.05, a - da / 2), P(r + 0.05, a - da / 2), P(r + 0.05, a + da / 2), P(r - 0.05, a + da / 2)], m = P(r, a); zn.solids.push({ p, x: m[0], z: m[1], r: 0.7, y0: y - 0.6, y1: y + 1 }); }
      zn.floors.push({ p: [P(r0, a - da * 0.6), P(r1, a - da * 0.6), P(r1, a + da * 0.6), P(r0, a + da * 0.6)], h: y });
      if (i % 11 === 10 && i > 14 && i < N - 3) { const m = P(r1 - 0.5, a); k.C(m[0], (y - 0.45) / 2, m[1], 0.24, y - 0.45, CON); zn.solids.push({ p: [[m[0] - 0.2, m[1] - 0.2], [m[0] + 0.2, m[1] - 0.2], [m[0] + 0.2, m[1] + 0.2], [m[0] - 0.2, m[1] + 0.2]], x: m[0], z: m[1], r: 0.8, y0: 0, y1: y - 0.5 }); }
    }
    (out.zones ||= []).push(zn);
  }
  { const c = SPIRALS[0].c; place('Spiral stair', [c[0], c[1] - 9], [[c[0] + 15.5, c[1] + 7], [c[0], c[1]], 3.6]); }

  /* ---------- hanging tube lights and red sprinkler pipes ---------- */
  for (const [x, z, a] of TUBES) { const q = at([x, z], a); q.B(0, TUBE_Y + 0.02, 0, 2.6, 0.05, 0.08, '#fff6e6', e1); q.B(0, TUBE_Y + 0.07, 0, 2.62, 0.05, 0.1, '#d8d6d0', s1); for (const s of [-1, 1]) q.B(s * 1.1, TUBE_Y + 0.7, 0, 0.012, 1.25, 0.012, '#55585a', s1); }
  for (const [a, b] of [[[4, 46.3], [130, 46.3]], [[22, 99.5], [106, 66.8]], [[121, 47], [121, 95]], [[38, 118], [105, 90.4]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 3), q = at(a, Math.atan2(b[1] - a[1], b[0] - a[0])); for (let i = 0; i < n; i++) { const u = ((i + 0.5) * L) / n, p = q.Q(u, 0); if (open(p[0], p[1], 0.2)) q.B(u, 7.5, 0, L / n + 0.01, 0.11, 0.11, '#8e2320', { ...s1, k: 'b' }); } }
}
