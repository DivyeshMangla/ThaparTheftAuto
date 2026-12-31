// Puts OpenStreetMap and the juniors' tracing into the library's own coordinates (metres, x east, z south).
import fs from 'fs';
const D = new URL('../../data/', import.meta.url), rd = (f) => JSON.parse(fs.readFileSync(new URL(f, D)));
const j = rd('juniors_map.json'), osm = rd('osm/campus_overpass_2026-12-31.json').elements;
const la0 = 30.3545, lo0 = 76.366, kx = 111320 * Math.cos((la0 * Math.PI) / 180), ky = 110850;
const N = new Map(osm.filter((e) => e.type === 'node').map((e) => [e.id, e]));
const M = [1.286095491733701, 0.0009395415449003941, -1026.941924155029, -537.951003062127]; // juniors' units to metres: 94 buildings, median error 0.65 m
const fit = (s, t) => { // turn and shift only, no scaling
  const n = s.length, c = (p, k) => p.reduce((a, q) => a + q[k], 0) / n, m = [c(s, 0), c(s, 1)], w = [c(t, 0), c(t, 1)]; let a = 0, b = 0;
  s.forEach((q, i) => { const x = q[0] - m[0], y = q[1] - m[1], u = t[i][0] - w[0], v = t[i][1] - w[1]; a += x * u + y * v; b += x * v - y * u; });
  const h = Math.hypot(a, b); a /= h; b /= h; return [a, b, w[0] - a * m[0] + b * m[1], w[1] - b * m[0] - a * m[1]];
};
const ap = (M, q) => [M[0] * q[0] - M[1] * q[1] + M[2], M[1] * q[0] + M[0] * q[1] + M[3]], r = (q) => q.map((v) => +v.toFixed(2));
// podium corners on the map, and the same corners in the architects' plan
const A = [[265.4, -91.7], [393.7, -109.6], [518, -82.2], [516.2, -94.5], [410.3, 19.9], [162.5, 42.5], [163.9, 51.8]], B = [[0, 0], [132, 0], [254.8, 45.2], [254.8, 32.5], [132, 131.8], [-122.6, 123.6], [-122.6, 131.8]];
const F = fit(A, B); console.log('podium corners off by', A.map((a, i) => { const q = ap(F, a); return Math.hypot(q[0] - B[i][0], q[1] - B[i][1]).toFixed(1); }).join(' '), 'm; turn', (Math.atan2(F[1], F[0]) * 57.296).toFixed(2));
const J = (q) => r(ap(F, ap(M, q))), geo = (e) => (e.geometry || (e.nodes || []).map((n) => N.get(n)).filter(Boolean)).map((p) => r(ap(F, [(p.lon - lo0) * kx, (la0 - p.lat) * ky])));
const inside = (p, x, z) => { let c = false; for (let i = 0, k = p.length - 1; i < p.length; k = i++) if (p[i][1] > z !== p[k][1] > z && x < ((p[k][0] - p[i][0]) * (z - p[i][1])) / (p[k][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const area = (p) => { let a = 0; p.forEach((q, i) => { const s = p[(i + 1) % p.length]; a += q[0] * s[1] - s[0] * q[1]; }); return a / 2; }, wind = (p) => (area(p) > 0 ? p : p.slice().reverse());
const mid = (p) => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];
const out = { credit: '(c) OpenStreetMap contributors, ODbL', J: [M, F], b: [], roads: [], areas: [], walls: {}, trees: [] };
for (const b of j.buildings) if (b.i !== 60) out.b.push({ i: b.i, n: b.n || '', s: b.s, f: b.f, p: wind(b.p.map(J)), h: (b.h || []).map((h) => wind(h.map(J)).reverse()) });
const had = out.b.length, clean = (p) => p.filter((q, i) => { const s = p[(i + 1) % p.length]; return Math.hypot(q[0] - s[0], q[1] - s[1]) > 0.15; });
for (const e of osm) {
  const t = e.tags || {}; if (e.type !== 'way') continue; let g = geo(e); if (g.length < 2) continue; const closed = Math.hypot(g[0][0] - g.at(-1)[0], g[0][1] - g.at(-1)[1]) < 0.5;
  if (t.building && g.length > 3 && t.name !== 'Main Block') {
    g = wind(clean(g.slice(0, -1))); const c = mid(g); if (Math.abs(area(g)) < 20 || out.b.some((b) => inside(b.p, ...c) || inside(g, ...mid(b.p)) || Math.hypot(mid(b.p)[0] - c[0], mid(b.p)[1] - c[1]) < 9)) continue;
    out.b.push({ i: 1000 + out.b.length, n: t.name || '', s: 'osm', f: +t['building:levels'] || 0, p: g, h: [] });
  } else if (t.highway && !(t.area === 'yes')) out.roads.push({ t: t.highway, s: t.surface || '', n: t.name || '', w: +t.width || 0, p: g });
  else if (closed && (t.leisure || t.natural || t.landuse || t.amenity)) out.areas.push({ t: t.leisure || t.natural || t.landuse || t.amenity, s: t.sport || '', n: t.name || '', p: g.slice(0, -1) });
  if (t.barrier === 'wall') (out.walls.osm ||= []).push(g);
}
for (const k in j.walls) out.walls[k] = j.walls[k].map((l) => l.map(J));
for (let i = 0; i < j.trees.length; i += 2) out.trees.push(...J([j.trees[i], j.trees[i + 1]]).map((v) => +v.toFixed(1)));
out.pond = j.pond.map(J); out.open = j.open.map((p) => p.map(J));
out.campus = geo(osm.find((e) => e.id === 395256540)).slice(0, -1);
fs.writeFileSync(new URL('../public/campus.json', import.meta.url), JSON.stringify(out));
console.log(had, 'traced buildings +', out.b.length - had, 'from the map;', out.roads.length, 'roads;', out.areas.length, 'areas;', out.trees.length / 2, 'trees');
const xs = out.campus.map((q) => q[0]), zs = out.campus.map((q) => q[1]); console.log('campus x', Math.min(...xs), Math.max(...xs), 'z', Math.min(...zs), Math.max(...zs));
const G = (la, lo) => r(ap(F, [(lo - lo0) * kx, (la0 - la) * ky])); console.log('from GPS photos:', Object.entries({ waterbody: [30.355077, 76.369935], streat: [30.352656, 76.371095], sbi: [30.352698, 76.37026], canteen: [30.352901, 76.369122], pond: [30.352286, 76.371596], kravings: [30.353601, 76.366601], gblock: [30.353523, 76.369997], cblock: [30.353488, 76.37005], aud: [30.352311, 76.371056], tan: [30.354027, 76.36864], elc: [30.35449, 76.372275], fblock: [30.354323, 76.372079], mech: [30.354411, 76.371379] }).map(([k, v]) => k + ' ' + G(...v).map(Math.round)).join('; '));
console.log(out.areas.map((a) => [a.t, a.s, a.n, ...mid(a.p).map(Math.round)].join()).join('; ').slice(0, 2500));
console.log(out.b.filter((b) => b.s !== 'home' && b.i < 1000).map((b) => [b.i, b.n || b.s, ...mid(b.p).map(Math.round)].join()).join('; '));
