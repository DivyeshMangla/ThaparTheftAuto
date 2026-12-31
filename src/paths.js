// Red cycle tracks, the footpaths beside them, and the strips between: road | trees and shrubs | cycle track | grass and lamps | footpath.
import * as T from 'three';
import { pathMat } from './shaders.js';
const TRACK = 3, WALK = 2.6, AVENUES = [];
const unit = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
const round = (p, R = 4) => { // turn sharp corners into curves
  const o = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const a = p[i - 1], b = p[i], c = p[i + 1], u = unit(b, a), v = unit(b, c); if (-(u[0] * v[0] + u[1] * v[1]) > 0.97) { o.push(b); continue; }
    const r = Math.min(R, Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.48, Math.hypot(c[0] - b[0], c[1] - b[1]) * 0.48), s = [b[0] + u[0] * r, b[1] + u[1] * r], e = [b[0] + v[0] * r, b[1] + v[1] * r];
    for (let k = 0; k <= 6; k++) { const t = k / 6, q = 1 - t; o.push([0, 1].map((d) => q * q * s[d] + 2 * q * t * b[d] + t * t * e[d])); }
  }
  return [...o, p.at(-1)];
};
const walk = (p, step) => { // points every `step` metres: position, right-hand side, distance
  const o = []; let s = 0, next = 0;
  for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = unit(a, b); for (; next <= s + L; next += step) { const u = next - s; o.push({ x: a[0] + t[0] * u, z: a[1] + t[1] * u, n: [-t[1], t[0]], s: next }); } s += L; }
  return o;
};
const trim = (p, d) => { const w = walk(p, 0.5).filter((q, i, a) => q.s >= d && q.s <= a.at(-1).s - d); return w.map((q) => [q.x, q.z]); };

export function planPaths(D) { // before anything is planted or painted
  const cyc = D.roads.filter((r) => r.t === 'cycleway'); if (cyc.length !== 3) throw Error('Expected 3 mapped cycle tracks');
  const [main, link, east] = cyc; for (const r of cyc) r.p = round(r.p); link.p = trim(link.p, 1.4);
  AVENUES.push(main, east);
  for (const r of D.roads) if (r.t === 'service' && !r.w && [[200, 423.1], [97.3, 250], [412, -88]].some(([x, z]) => r.p.some((b, i) => { if (!i) return false; const a = r.p[i - 1], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))); return Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t) < 1.5; }))) r.w = 5.5; // two-way avenues
  // the map has no footpath beside the north-south stretch: assumed to match the rest
  D.roads.push({ t: 'footway', s: 'paved', n: '', w: 0, side: 1, p: [[108.8, 184], [108.2, 336]] }, { t: 'footway', s: 'paved', n: '', w: 0, side: 1, p: [[107.8, 347], [107.8, 410.8], [151.4, 410.84]] });
  for (const r of D.roads) if (r.t === 'footway' && (r.side || r.p.some((q) => walk(main.p, 4).concat(walk(east.p, 4)).some((c) => Math.hypot(c.x - q[0], c.z - q[1]) < 6)))) { r.p = round(r.p, 2.5); r.side = 1; }
}
export function plantPaths({ rn, plant, tr, sh, ok, roadGap, nearSolid }) {
  const free = (x, z, d) => !tr.some((t) => Math.abs(t.x - x) < d && Math.hypot(t.x - x, t.z - z) < d);
  for (const r of AVENUES) for (const q of walk(r.p, 1)) {
    const at = (o) => [q.x + q.n[0] * o, q.z + q.n[1] * o], i = Math.round(q.s);
    if (i % 9 === 4) { const [x, z] = at(2.65 + (rn() - 0.5) * 0.3); if (ok(x, z, 0.6) && free(x, z, 6)) tr.push(plant(x, 0, z, 1.55 + rn() * 0.45, 1.5 + rn() * 0.35)); }
    if (i % 8 === 1) { const [x, z] = at(-7.5 - rn()); if (ok(x, z, 0.8) && free(x, z, 5.5)) tr.push(plant(x, 0, z, 1.7 + rn() * 0.8, 1.2 + rn() * 0.4)); }
    for (let j = 0; j < 3; j++) if (rn() < 0.8) { const [x, z] = at(2.05 + rn() * 1.2); if (roadGap(x, z) > 0.4 && !nearSolid(x, z, 0.5)) sh.push(plant(x, 0, z, 0.6 + rn() * 0.65)); }
  }
}
export const besideTrack = (x, z, d) => AVENUES.some((r) => r.p.some((b, i) => { if (!i) return false; const a = r.p[i - 1], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))); return Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t) < d; }));
export function buildPaths({ D, sc, camp, maps, tex, roadGap, nearSolid }) {
  const ribbon = (r, w, mat, y, off = 0) => {
    const P = walk(r.p, 0.5).map((q) => ({ ...q, x: q.x + q.n[0] * off, z: q.z + q.n[1] * off })), pos = [], uv = [], ix = []; let last = -9;
    P.forEach((q, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], t = unit([a.x, a.z], [b.x, b.z]); for (const s of [-1, 1]) { pos.push(q.x - t[1] * s * w * 0.5, y, q.z + t[0] * s * w * 0.5); uv.push(s * w * 0.5, q.s); }
      if (maps.at(q.x, q.z) === 1) return; if (last === i - 1) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } last = i;
    });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const m = new T.Mesh(g, mat); m.receiveShadow = true; m.name = 'path'; sc.add(m);
  };
  const red = pathMat(tex, 0), tan = pathMat(tex, 1), soil = pathMat(tex, 2);
  for (const r of AVENUES) ribbon(r, 2.1, soil, 0.002, 2.6);
  for (const r of D.roads) if (r.t === 'cycleway') ribbon(r, TRACK, red, 0.012); else if (r.side) ribbon(r, WALK, tan, 0.006);
  for (const r of AVENUES) for (const q of walk(r.p, 10)) { // black lamps between the track and the footpath
    const o = -2.6, x = q.x + q.n[0] * o, z = q.z + q.n[1] * o; if (roadGap(x, z) < 0.25 || nearSolid(x, z, 0.6)) continue;
    camp.box(x, 0.12, z, 0.42, 0.26, 0.42, '#8d8a82'); camp.cyl(x, 2, z, 0.045, 3.8, '#17191b'); camp.cyl(x, 0.55, z, 0.075, 0.7, '#17191b'); camp.cyl(x, 3.98, z, 0.17, 0.3, '#ece8dc'); camp.cyl(x, 4.17, z, 0.24, 0.07, '#17191b');
  }
}
