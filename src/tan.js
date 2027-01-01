// TAN Building: open stair under a tilted canopy, banded white blocks and a deep entrance recess.
// Front: July 2025 photo with GPS. Roof shapes and widths: satellite view. Guessed: the south, east and west walls, and every inside.

export const TAN = 37;
const WHITE = '#e6e6e3', BAND = '#70757f', SHADE = '#cfcfcb', STEEL = '#5c6167', FH = 3.9;

export function buildTAN(api, K) {
  const { at, box, out } = api, k = at([-22.5, 167], Math.PI), pl = { k: 'pl' }, s1 = { s: 1 }, gl = { k: 'g' }; // u runs west along the front, v north to the road
  const H = 3 * FH + 0.9; // top of the parapet
  const wall = (u0, u1, y0, y1, v, d = 0.35, c = WHITE) => k.B((u0 + u1) / 2, (y0 + y1) / 2, v - d / 2, u1 - u0, y1 - y0, d, c, pl);
  /* window behind flat white sun blades; f is a frame so side walls can use it too */
  const louvre = (f, u, y, w, h, blue) => { f.B(u, y, 0.02, w, h, 0.06, '#1a2125', gl); const n = Math.max(1, Math.round(w / 1.1)); for (let i = 0; i <= n; i++) f.B(u - w / 2 + (i * w) / n, y, 0.07, 0.06, h, 0.08, '#30353a', s1); for (const q of [-0.5, -0.12, 0.26, 0.5]) f.B(u, y + q * h, 0.24, w + 0.16, q === 0.5 ? 0.3 : 0.15, 0.4, blue && q === 0.5 ? '#a9bdc9' : '#eeeeec'); };
  const slit = (f, u, y, h) => f.B(u, y, 0.02, 0.34, h, 0.08, '#23292d', gl);
  const pier = (f, u, h, w = 0.7, d = 0.7, v = 0) => { for (let y = 0, i = 0; y < h - 0.05; y += 0.72, i++) { const e = Math.min(0.72, h - y); f.B(u, y + e / 2, v, w, e, d, i % 2 ? WHITE : WHITE, pl); if (i) f.B(u, y, v, w + 0.05, 0.24, d + 0.05, BAND); } };
  const bands = (f, u0, u1) => { for (const y of [0.55, FH + 0.35, 2 * FH + 0.35]) f.B((u0 + u1) / 2, y, 0.03, u1 - u0, 0.26, 0.1, BAND); f.B((u0 + u1) / 2, H + 0.05, -0.1, u1 - u0 + 0.1, 0.14, 0.6, SHADE); };

  /* middle block */
  wall(12.6, 22, 0, H, 0); pier(k, 12.9, H, 0.6, 0.6); pier(k, 21.7, H, 0.6, 0.6); bands(k, 13.2, 21.4);
  for (const u of [15.3, 19.4]) { louvre(k, u, 2.15, 3, 1.75, 1); louvre(k, u, FH + 2.2, 3, 1.55); } for (const u of [14.7, 20]) louvre(k, u, 2 * FH + 2.35, 1.7, 1.5); for (const u of [16.7, 18.1]) slit(k, u, 2 * FH + 2.3, 1.6); k.S(17.3, -0.2, 9.4, 0.5, 4);

  /* right block */
  wall(33, 45, 0, H, 0); k.B(39, H + 0.05, -7, 12, 0.3, 13.6, WHITE, pl); pier(k, 33.3, H, 0.6, 0.6); pier(k, 44.7, H, 0.6, 0.6); bands(k, 33.6, 44.4); for (let f = 0; f < 3; f++) for (const u of [35.4, 41.6]) louvre(k, u, f * FH + 2.2, 2.6, 1.6, !f); for (const u of [38, 39.2]) for (let f = 0; f < 3; f++) slit(k, u, f * FH + 2.2, 1.5); k.S(39, -0.2, 12, 0.5, 4);

  /* recess between them, under a slotted slab */
  { const V = -7, e = at(k.Q(33, V), Math.PI * 1.5), w = at(k.Q(22, 0), Math.PI / 2); // e faces east, w faces west
    for (const [f, L] of [[e, 7], [w, 7]]) { f.B(L / 2, H / 2, -0.15, L, H, 0.3, WHITE, pl); bands(f, 0, L); f.S(L / 2, -0.15, L, 0.4, 4); } for (let f = 0; f < 3; f++) louvre(e, 4.9, f * FH + 2.2, 2.7, 1.6, !f);
    wall(22, 33, 0, H + 0.3, V, 0.3); k.B(27.5, 1.75, V + 0.06, 8.6, 3.2, 0.1, '#10171a', gl); k.B(27.5, FH + 1.7, V + 0.06, 8.6, 2.6, 0.1, '#1b262b', gl); for (let i = 0; i <= 6; i++) for (const y of [1.75, FH + 1.7]) k.B(23.2 + i * 1.433, y, V + 0.14, 0.08, y < 3 ? 3.2 : 2.6, 0.1, '#8b9095'); k.B(27.5, 3.55, V + 1.1, 9.6, 0.24, 2.4, SHADE, pl);
    wall(22, 33, 2 * FH + 0.3, H, V + 2, 2, WHITE); for (let i = 0; i < 6; i++) slit(k, 23.6 + i * 1.5, 2 * FH + 2.3, 1.7); k.B(27.5, 2 * FH + 0.42, V + 2.03, 11, 0.24, 0.08, BAND); k.S(27.5, V - 0.1, 11, 0.4, 4); k.B(27.5, 0.08, V / 2, 11, 0.16, 7, '#bdb8ac', { k: 'pv' }); (out.floors ||= []).push({ p: [k.Q(22, 0), k.Q(33, 0), k.Q(33, V), k.Q(22, V)], h: 0.16 });
    const y = H + 0.3; k.B(39.3, y, -6, 13.2, 0.42, 15, WHITE, pl); k.B(27.2, y, -9.2, 11, 0.42, 8.6, WHITE, pl); k.B(27.2, y, 1, 11, 0.42, 1, WHITE, pl); for (let i = 0; i < 7; i++) k.B(22.1 + i * 1.72, y, -2.2, 0.72, 0.42, 5.6, WHITE, pl); }

  /* open stair at the north-east corner */
  { const cy = (u) => 15.9 - u * 0.13, rz = Math.atan(0.13), slab = (u0, u1, v0, v1) => k.B((u0 + u1) / 2, cy((u0 + u1) / 2), (v0 + v1) / 2, (u1 - u0) / Math.cos(rz), 0.5, v1 - v0, WHITE, { k: 'pl', rz: -rz });
    slab(-1.6, 9, -12.5, 1.8); slab(13, 14, -12.5, 1.8); slab(9, 13, -12.5, -5); for (let i = 0; i < 6; i++) slab(9, 13, -4.4 + i * 1.15, -3.85 + i * 1.15);
    k.B(6.3, 7.1, -6.6, 12.6, 14.2, 0.3, SHADE, pl); k.S(6.3, -6.6, 12.6, 0.4, 4); k.B(0.15, 7.6, -5.4, 0.3, 15.2, 2.6, WHITE, pl); k.S(0.15, -5.4, 0.4, 2.6, 4); k.B(12.45, 7, -3.4, 0.3, 14, 6.4, WHITE, pl); k.S(12.45, -3.4, 0.4, 6.4, 4); k.B(11.5, 6.5, 0.02, 1.5, 11.6, 0.08, '#6f838e', gl); for (let i = 0; i < 9; i++) k.B(11.5, 1 + i * 1.35, 0.08, 1.5, 0.08, 0.08, '#dfe1e0', s1);
    pier(k, 4.4, 14.9, 1.05, 0.9, 0.1); k.S(4.4, 0.1, 1.1, 0.95, 4);
    const bar = (u0, u1, y0, y1, v) => { const L = Math.hypot(u1 - u0, y1 - y0), a = Math.atan2(y1 - y0, u1 - u0); for (const h of [0.35, 0.6, 0.95]) k.B((u0 + u1) / 2, (y0 + y1) / 2 + h, v, L, 0.045, 0.045, STEEL, { rz: a }); for (let i = 0; i <= Math.round(L / 1.1); i++) { const t = i / Math.round(L / 1.1); k.B(u0 + (u1 - u0) * t, y0 + (y1 - y0) * t + 0.48, v, 0.045, 0.96, 0.045, STEEL, s1); } };
    for (let f = 0; f < 3; f++) { const y = f * FH, a = Math.atan2(FH, 5.6); if (f) { k.B(2, y - 0.14, -2.6, 4, 0.28, 7, SHADE, pl); k.B(11.2, y - 0.14, -4.6, 2.4, 0.28, 3.4, SHADE, pl); k.B(6.6, y - 0.14, -5.3, 7, 0.28, 2, SHADE, pl); bar(0.3, 3.9, y, y, 0.75); }
      k.B(7.2, y + FH / 2 - 0.16, -1.5, 5.6 / Math.cos(a), 0.3, 1.9, WHITE, { k: 'pl', rz: -a }); k.B(7.9, y + FH + 0.05, 0.05, 6.4, 0.95, 0.2, WHITE, pl); for (let i = 0; i < 20; i++) k.B(10 - (i + 0.5) * 0.28, y + (i + 0.6) * (FH / 20), -1.5, 0.29, 0.2, 1.7, '#c4c1b8', s1); { const L = 5.6 / Math.cos(a); for (const h of [0.75, 1.05]) k.B(7.2, y + FH / 2 + h, -0.5, L, 0.045, 0.045, STEEL, { rz: -a }); for (let i = 0; i <= 5; i++) k.B(10 - i * 1.12, y + (i * FH) / 5 + 0.5, -0.5, 0.045, 1, 0.045, STEEL, s1); } }
    k.S(7.2, -1.5, 5.6, 1.9, 4); k.B(2, 3 * FH - 0.14, -2.6, 4, 0.28, 7, SHADE, pl); bar(0.3, 3.9, 3 * FH, 3 * FH, 0.75); }

  /* rooms behind, with plain banded walls: the two roofs and the big white sheet are from the satellite view */
  out.building({ i: 3701, p: [[-67.5, 167.4], [-55.5, 167.4], [-55.5, 174.4], [-44.5, 174.4], [-44.5, 167.4], [-35.2, 167.4], [-35.2, 173.8], [-22.8, 173.8], [-22.8, 180], [-67.5, 180]], h: [] }, 'tan', 3, { plain: 1 });
  out.building({ i: 3702, p: [[-65.9, 180.1], [-23, 180.1], [-23, 211.8], [-39.5, 211.8], [-40.6, 207.4], [-61, 210.6]], h: [] }, 'tan', 2, { plain: 1 });
  { const c = [-52.9, 194.9], r = at(c, -0.15); r.B(0, 2 * FH + 1.7, 0, 21, 0.3, 21.5, '#f3f3f0'); for (let i = -10; i <= 10; i++) r.B(i, 2 * FH + 1.88, 0, 0.08, 0.08, 21.5, '#dcdcd8', s1); r.B(0, 2 * FH + 1.2, 0, 20.4, 1, 21, '#c9c9c4'); }
  for (let i = 0; i < 10; i++) box(-64.4 + i * 0.32, 2 * FH + 0.9, 184.5 + i * 2.6, 6.2 - i * 0.6, 0.3, 0.25, WHITE); box(-67.3, 2 * FH + 0.9, 196.5, 0.3, 0.35, 32, WHITE); for (const z of [182, 197, 212]) box(-67.3, FH + 0.4, z, 0.4, 2 * FH + 0.8, 0.4, WHITE);

  /* forecourt: cream paving ruled with maroon, low planters and hedges */
  k.B(23, 0.012, 7.6, 58, 0.024, 13.6, '#cbc2ab', { k: 'pv' }); for (let i = 0; i < 20; i++) k.B(-5.5 + i * 3, 0.03, 7.6, 0.34, 0.016, 13.6, '#7d3f3c'); for (const v of [2.6, 5.6, 8.6, 11.6]) k.B(23, 0.032, v, 58, 0.016, 0.34, '#7d3f3c');
  for (const [a, b] of [[13, 21.6], [33.4, 44.6]]) { const L = b - a; k.B((a + b) / 2, 0.3, 2.9, L, 0.6, 0.2, '#c9c8c3', pl); k.B((a + b) / 2, 0.25, 1.9, L, 0.4, 1.8, '#4d4034'); const q = k.Q((a + b) / 2, 1.9); K.hedge(q[0], q[1], L - 0.3, 0.85, 1.5, 0, 0.35); k.S((a + b) / 2, 1.95, L, 2.1, 1.2); }
  for (const [u, r] of [[8.5, 1.05], [19.5, 0.75], [31, 0.7], [37.5, 0.85], [47.5, 0.9]]) { const q = k.Q(u, 10.4); K.ball(q[0], r * 0.95, q[1], r, r * 1.05); K.ball(q[0] + r * 0.4, r * 1.35, q[1] + 0.2, r * 0.7, r * 0.75); }
  (out.keep ||= []).push([[-74, 151.4], [-16, 151.4], [-16, 166.8], [-74, 166.8]]);
  out.places.push({ n: 'TAN Building', c: k.Q(22, 6), go: [k.Q(6.5, 17.5), k.Q(17.5, 0), 6.4], key: 1 });
}
