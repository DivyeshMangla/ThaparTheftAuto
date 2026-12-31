// The campus: every mapped building with a facade style taken from photos, and the well-known spots in detail.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ANANTAM } from './anantam.js';
import { inside, edgeDist, DECK_POLY, TOWERS, DECK } from './geometry.js';
import { facade, pieces, glassMat, lit, waterMat } from './shaders.js';
import { buildLandmarks, plainWall, kravingsPlan } from './landmarks.js';

const W0 = '#d9d2c3';
export const STYLES = { // sizes in metres
  tower: { wall: '#8f9194', mode: 'strip', acc: '#8e2f27', k: 3, fh: 3.2, bay: 3.3, ww: 1.9, wh: 2.1, sill: 0.15, d: 0.5, band: '#c9c7c0', bandH: 0.18, roof: '#a8a49b', balc: '#c4c1b8', rail: 1 },
  vyom: { wall: '#85888b', mode: 'strip', acc: '#a5826a', k: 2, fh: 3.2, bay: 3.2, ww: 1.8, wh: 2.1, sill: 0.15, d: 0.5, roof: '#a8a49b', balc: '#b9b6ad', rail: 1 },
  anantam: { wall: '#7c2a22', mode: 'louvre', fh: 3.3, bay: 3.2, ww: 1.1, wh: 2.2, sill: 0.4, d: 0.35, lit: 0.18, frame: '#5a2018', roof: '#8c857b', dirt: 0.4 },
  tejas: { wall: '#e3e2dc', mode: 'blocks', acc: '#7d8a72', acc2: '#8e5f57', fh: 3.3, bay: 3.1, ww: 1.5, wh: 1.5, d: 0.3, roof: '#a9a69e', chaj: 1, ac: 1 },
  vyan: { wall: '#ddd3bd', fh: 3.3, bay: 3.6, ww: 2.1, wh: 1.4, band: '#bdb8ab', bandH: 0.35, roof: '#a65a3a', chaj: 1, ac: 1 },
  pink: { wall: '#c58a7c', mode: 'strip', acc: '#b9babb', k: 4, fh: 3.5, bay: 3.1, ww: 1.15, wh: 1.3, sill: 1.1, roof: '#aaa59a', chaj: 1 },
  white: { wall: '#e6e5e0', fh: 3.4, bay: 3.4, ww: 1.5, wh: 1.6, roof: '#b2aea5', chaj: 1, ac: 1 },
  arch: { wall: '#e5e4de', arch: 1, fh: 3.4, bay: 2.9, ww: 1.0, wh: 1.9, sill: 0.8, roof: '#b2aea5' },
  strip: { wall: '#d6d1c1', fh: 3.4, bay: 5.2, ww: 5.0, wh: 1.35, pan: 4, sill: 1.0, d: 0.6, roof: '#aaa69b', dirt: 1.3, ledge: 0.7 },
  frf: { wall: '#dcdad4', mode: 'blocks', acc: '#dcdad4', acc2: '#dcdad4', band: '#a04a3b', bandH: 0.3, fh: 3.2, bay: 4.2, ww: 2.6, wh: 2.1, sill: 0.15, d: 0.5, roof: '#a7a39a', balc: '#c9c6be', rail: 1 },
  gblock: { wall: '#dcc0ab', fh: 3.7, bay: 3.2, ww: 1.3, wh: 1.4, roof: '#a9a497', frame: '#efece4', chaj: 1, ac: 1, dirt: 1.2 },
  acad: { wall: '#d8c79d', fh: 3.8, bay: 3.8, ww: 3.4, wh: 1.7, pan: 4, sill: 0.95, d: 0.45, band: '#b98a63', bandH: 0.5, frame: '#7a4032', roof: '#b0a894', ledge: 0.8, dirt: 1.2 },
  cblock: { wall: '#83898e', fh: 3.7, bay: 4.2, ww: 1.7, wh: 1.4, mode: 'strip', acc: '#c4ad7c', k: 4, roof: '#a39f95', chaj: 1, dirt: 1.2 },
  fblock: { wall: '#87382f', mode: 'strip', acc: '#b9b4ab', k: 2, fh: 3.8, bay: 3.0, ww: 1.5, wh: 1.8, roof: '#aaa69b', frame: '#e4e1d8' },
  tan: { wall: '#dedfde', band: '#80868b', bandH: 0.55, fh: 3.9, bay: 4.2, ww: 2.7, wh: 1.0, sill: 1.35, pan: 3, frame: '#3a3f44', roof: '#b6b3ab', dirt: 0.8 },
  mech: { wall: '#8a3d36', fh: 4.6, bay: 4.4, ww: 2.7, wh: 1.7, sill: 1.1, pan: 3, frame: '#d8cb9d', band: '#d8cb9d', roof: '#a8543f', d: 0.35, chaj: 2 },
  tslas: { wall: '#a8452b', fh: 3.9, bay: 6, ww: 5.8, wh: 1.9, sill: 1.1, pan: 5, frame: '#6d2b1c', roof: '#8d8b86', d: 0.3, dirt: 0.5 },
  elc: { wall: '#dcdcd8', fh: 4, bay: 9, ww: 0.8, wh: 2.6, pan: 1, roof: '#b9b6ae' },
  aud: { wall: '#c9bea4', fh: 7.6, bay: 5.6, ww: 5.1, wh: 4.2, sill: 2.4, pan: 5, d: 0.35, roof: '#a9a598', frame: '#7d8488' },
  main: { wall: '#d9c794', fh: 4.2, bay: 4.4, ww: 4.0, wh: 1.7, sill: 1.35, pan: 4, d: 0.7, band: '#c9b27c', bandH: 0.4, frame: '#7c3527', roof: '#b9ae92', ledge: 1.1, dirt: 1.1 },
  bank: { wall: '#cfb68f', fh: 4.6, bay: 4.4, ww: 1.6, wh: 1.6, sill: 1.1, roof: '#aaa089', chaj: 1 },
  canteen: { wall: '#dcdcd6', mode: 'brick', fh: 4.6, bay: 4.2, ww: 1.4, wh: 1.6, roof: '#a5a196', dirt: 0.8 },
  krav: { wall: '#6f787d', mode: 'panel', acc: '#a53a22', band: '#a9b0b3', fh: 6.4, bay: 3.4, ww: 3.2, wh: 3.7, sill: 0.35, pan: 3, frame: '#8d9599', roof: '#b1b4b4', lit: 0.8, dirt: 0.2, d: 0.12 },
  cos: { wall: '#94513a', mode: 'brick', fh: 4.4, bay: 4.2, ww: 3.0, wh: 2.7, sill: 0.1, pan: 3, lit: 0.6, d: 0.6, band: '#d9cfb8', bandH: 0.5, roof: '#c4b89d' },
  health: { wall: '#8d92a4', fh: 4, bay: 4.4, ww: 2.2, wh: 1.5, roof: '#a5a19a', chaj: 1, ac: 1 },
  venture: { wall: '#5e6e79', mode: 'slab', band: '#667782', bandH: 0.24, fh: 4.4, bay: 5, ww: 0.1, wh: 0.12, sill: 0.2, roof: '#bfc3c4' },
  gur: { wall: '#eee7d8', arch: 1, fh: 5, bay: 3.4, ww: 1.3, wh: 2.9, sill: 0.4, roof: '#e6dfcf' },
  shed: { wall: '#b7aa93', fh: 4.4, bay: 4.6, ww: 2.2, wh: 1.2, sill: 1.9, roof: '#8e6552' },
  brick: { wall: '#96503d', mode: 'brick', fh: 3.6, bay: 3.8, ww: 1.8, wh: 1.4, band: '#d6cdb8', bandH: 0.22, roof: '#a7a196', chaj: 1 },
  home1: { wall: '#dccfb2', fh: 3.3, bay: 3.6, ww: 1.4, wh: 1.4, roof: '#aaa497', chaj: 1 }, home2: { wall: '#c9b8a4', fh: 3.3, bay: 3.8, ww: 1.5, wh: 1.4, roof: '#a39e92', chaj: 1 },
  home3: { wall: '#b98d72', fh: 3.3, bay: 3.5, ww: 1.3, wh: 1.4, roof: '#9e998d' }, home4: { wall: '#dcdbd4', fh: 3.3, bay: 3.6, ww: 1.5, wh: 1.4, roof: '#aba79d' },
};
// building number: [style, floors, name]
const KNOWN = {
  0: ['tower', 9, 'Neeram Hall (D)'], 1: ['white', 4, 'Prithvi Hall (C)'], 2: ['vyom', 9, 'Vyom Hall (O)'], 3: ['white', 4, 'Amritam Hall (B)'], 4: ['tower', 9, 'Agira Hall (A)'], 5: ['tower', 9, 'Hostel tower'], 10: ['vyom', 9, 'Hostel tower'], 14: ['vyom', 9, 'Vahni Hall (Q)'],
  6: ['anantam', 8, 'Anantam Hall (M)'], 9: ['anantam', 8, 'Anantam Hall (M)'], 16: ['anantam', 1, 'Anantam podium'], 17: ['anantam', 8, 'Anantam Hall (M)'], 21: ['anantam', 8, 'Anantam Hall (M)'], 22: ['anantam', 8, 'Anantam Hall (M)'],
  27: ['tejas', 7, 'Tejas Hall (J)'], 29: ['tejas', 7, 'Tejas Hall (J)'], 30: ['vyan', 4, 'Vyan Hall (H)'], 31: ['frf', 8, 'Faculty housing'], 35: ['frf', 6, 'Faculty housing'], 40: ['frf', 8, 'Faculty housing'], 48: ['frf', 8, 'Faculty housing'], 50: ['frf', 8, 'Faculty housing'], 51: ['frf', 8, 'Faculty housing'], 55: ['frf', 8, 'Faculty housing'], 56: ['frf', 8, 'Faculty housing'],
  7: ['aud', 1, 'Auditorium'], 8: ['home1', 2, 'Guest House'], 15: ['gur', 1, 'Gurudwara'], 18: ['shed', 1, 'Shop'], 19: ['bank', 1, 'SBI Bank'], 20: ['canteen', 1, 'G Block Canteen'], 25: ['gblock', 2, 'G Block'], 39: ['gblock', 3, 'G Block'], 36: ['cblock', 3, 'C Block'], 38: ['tan', 2, 'TAN annexe'], 37: ['tan', 4, 'TAN Building'],
  43: ['acad', 2, 'B, C and D Blocks'], 32: ['white', 3, 'E Block'], 33: ['white', 4, 'H Block'], 42: ['fblock', 3, 'F Block'], 34: ['krav', 1, 'Kravings'], 44: ['arch', 3, 'Vasudha Hall (G)'], 46: ['arch', 3, 'Vasudha Hall (G)'], 57: ['arch', 3, 'Vasudha Hall (E)'], 47: ['cos', 1, 'COS Complex'], 49: ['strip', 7, 'Ananta Hall (N)'], 59: ['white', 5, 'Ira Hall (I)'],
  52: ['mech', 1, 'Mechanical Workshop'], 201: ['mech', 1, 'Mechanical Workshop'], 53: ['shed', 1, 'OAT stage'], 54: ['elc', 4, 'ELC'], 61: ['home1', 1, 'Sports Office'], 67: ['health', 2, 'Health Centre'], 70: ['venture', 2, 'Venture Lab'], 77: ['tslas', 3, 'TSLAS'], 91: ['brick', 2, 'SAI Labs'], 100: ['home1', 3, 'Energy & Environment'], 107: ['frf', 4, ''], 111: ['frf', 4, ''], 81: ['home1', 2, ''], 82: ['home1', 2, ''],
  108: ['pink', 3, 'Ambaram Hall (K)'], 118: ['pink', 3, 'Viyat Hall (L)'], 121: ['brick', 3, 'Polytechnic College'], 200: ['main', 2, 'Main Building (Directorate)'],
};
const mid = (p) => [p.reduce((a, q) => a + q[0], 0) / p.length, p.reduce((a, q) => a + q[1], 0) / p.length];

export function buildCampus(D, sc, tex, X) {
  let sd = 77; const rn = () => ((sd = (sd * 48271) % 2147483647) / 2147483647), out = { solids: [], places: [], palms: [], hedges: [], mask: {}, small: [] };
  const [Mj, F] = D.J, ap = (M, q) => [M[0] * q[0] - M[1] * q[1] + M[2], M[1] * q[0] + M[0] * q[1] + M[3]], J = (x, y) => ap(F, ap(Mj, [x, y])), TURN = Math.atan2(F[1], F[0]);

  /* boxes and cylinders, grouped in squares of 160 m so that far ones can be skipped */
  const CH = new Map(), chunk = (kind, x, z, small) => { const k = kind + '|' + Math.floor(x / 160) + '|' + Math.floor(z / 160) + '|' + (small ? 1 : 0); if (!CH.has(k)) CH.set(k, []); return CH.get(k); };
  const box = (x, y, z, w, h, d, c, ry = 0, o = {}) => chunk(o.k || 'b', x, z, o.s).push([x, y, z, w, h, d, c, ry, o.rx || 0, o.rz || 0]);
  const cyl = (x, y, z, r, h, c, o = {}) => box(x, y, z, r * 2, h, r * 2, c, o.ry || 0, { ...o, k: o.k || 'c' });
  const solid = (p, h = 3) => { const c = mid(p); out.solids.push({ p, h, x: c[0], z: c[1], r: Math.max(...p.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1]))) + 0.6 }); };
  /* a place to build in: u and v in metres from a point, turned by an angle */
  const at = (p, th = 0) => {
    const c = Math.cos(th), s = Math.sin(th), Q = (u, v) => [p[0] + u * c - v * s, p[1] + u * s + v * c];
    return { Q, th, B: (u, y, v, w, h, d, col, o = {}) => { const q = Q(u, v); box(q[0], y, q[1], w, h, d, col, -th + (o.ry || 0), o); }, C: (u, y, v, r, h, col, o) => { const q = Q(u, v); cyl(q[0], y, q[1], r, h, col, { ry: -th, ...o }); },
      S: (u, v, w, d, h) => solid([Q(u - w / 2, v - d / 2), Q(u + w / 2, v - d / 2), Q(u + w / 2, v + d / 2), Q(u - w / 2, v + d / 2)], h), T: (t, u, y, v, w, h, o = {}) => { const q = Q(u, v); sign(t, q[0], y, q[1], -th + (o.ry || 0), w, h, o); } };
  };
  function sign(t, x, y, z, ry, w, h, o = {}) { // faces +z when ry is 0
    const c = document.createElement('canvas'); c.width = Math.min(2048, Math.round((512 * w) / Math.max(h, w / 8))); c.height = Math.round((c.width * h) / w); const g = c.getContext('2d'), L = [].concat(t);
    if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); } o.draw?.(g, c.width, c.height);
    g.fillStyle = o.fg || '#f4f1ea'; g.textAlign = 'center'; g.textBaseline = 'middle';
    L.forEach((s, i) => { const lh = c.height / L.length; g.font = `${o.wt || 600} ${lh * (o.sz || 0.62)}px "Segoe UI","Nirmala UI",system-ui,sans-serif`; g.fillText(s, c.width / 2, lh * (i + 0.53), c.width * 0.92); });
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), pieces({ map: tx, transparent: !o.bg, roughness: 0.5, ...(o.glow ? { emissive: '#fff', emissiveMap: tx, emissiveIntensity: o.glow } : {}) })); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; sc.add(m); return m;
  }

  /* walls and roofs */
  const G = {}, roofs = { p: [], c: [] };
  const wallTo = (k) => (G[k] ||= { pos: [], nor: [], tan: [], uv: [], wl: [] });
  const quadWall = (g, a, b, y0, H, n, fl, seed) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / L, 0, (b[1] - a[1]) / L];
    for (const [q, u, v] of [[b, L, 0], [a, 0, 0], [a, 0, 1], [b, L, 0], [a, 0, 1], [b, L, 1]]) { g.pos.push(q[0], v ? y0 + H : y0, q[1]); g.nor.push(n[0], 0, n[1]); g.tan.push(...t); g.uv.push(u, v ? H : 0); g.wl.push(L, H, seed, fl); }
  };
  const roof = (p, y, c, holes = []) => {
    const v = (q) => new T.Vector2(q[0], q[1]), all = p.concat(...holes), C = new T.Color(c);
    for (const t of T.ShapeUtils.triangulateShape(p.map(v), holes.map((h) => h.map(v)))) {
      let [a, b, d] = t.map((i) => all[i]); if ((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0) [b, d] = [d, b];
      for (const q of [a, b, d]) { roofs.p.push(q[0], y, q[1]); roofs.c.push(C.r, C.g, C.b); }
    }
  };
  const edges = (p) => p.map((a, i) => { const b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-3, d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; return { a, b, L, d, n: [d[1], -d[0]], ry: -Math.atan2(d[1], d[0]), at: (u, o = 0) => [a[0] + d[0] * u + d[1] * o, a[1] + d[1] * u - d[0] * o] }; });
  const near = (p) => { const c = mid(p); return c[0] > -1000 && c[0] < 480 && c[1] > -330 && c[1] < 450; };
  function building(b, k, fl, o = {}) {
    const S = STYLES[k], y0 = o.y0 || 0, par = o.par ?? 0.9, H = fl * S.fh + par, seed = ((b.i * 7.13) % 5) + 0.17, g = wallTo(k), E = edges(b.p), det = near(b.p) && !o.plain;
    for (const e of E) if (e.L > 0.05) {
      const bare = plainWall[b.i]?.(e) && !o.plain; if (!bare || b.i !== 34) quadWall(g, e.a, e.b, y0, H, e.n, bare ? 0 : fl, seed); if (!det || e.L < 0.8 || (bare && b.i !== 39)) continue;
      const m = e.at(e.L / 2, -0.12), cw = new T.Color(S.wall).multiplyScalar(0.94).getStyle(); box(m[0], y0 + H - par / 2 + 0.04, m[1], e.L + 0.1, par + 0.08, 0.26, cw, e.ry); if (bare) continue;
      if (S.ledge) for (let f = 1; f <= fl; f++) { const q = e.at(e.L / 2, S.ledge / 2); box(q[0], y0 + f * S.fh - 0.08, q[1], e.L + S.ledge, 0.16, S.ledge, S.band || S.wall, e.ry); }
      if (e.L < 2.2) continue; const nb = Math.max(1, Math.round((e.L - 0.5) / S.bay)), bw = e.L / nb, ww = Math.min(S.ww, bw - 0.3);
      for (let f = 0; f < fl; f++) for (let i = 0; i < nb; i++) {
        const u = (i + 0.5) * bw, y = y0 + f * S.fh; if (S.mode === 'strip' && i % (S.k || 3) === Math.floor((S.k || 3) / 2)) { if (S.balc) continue; if (f === fl - 1) { const q = e.at(u, 0.12); box(q[0], y0 + H / 2 + 0.4, q[1], bw * 0.72, H - 1, 0.24, S.acc, e.ry); } continue; }
        if (S.balc && f > 0 && (i + b.i) % 2 === 0 && e.L > 7) { const q = e.at(u, 0.6); box(q[0], y + 0.02, q[1], bw * 0.96, 0.16, 1.2, S.balc, e.ry); const r = e.at(u, 1.15); box(r[0], y + 1.08, r[1], bw * 0.96, 0.06, 0.06, '#34373b', e.ry); box(r[0], y + 0.6, r[1], bw * 0.96, 0.03, 0.03, '#34373b', e.ry, { s: 1 }); for (let j = 0; j <= 8; j++) { const w = e.at(u + (j / 8 - 0.5) * bw * 0.94, 1.15); box(w[0], y + 0.58, w[1], 0.03, 1, 0.03, '#34373b', e.ry, { s: 1 }); } }
        else if (S.chaj && y0 === 0) { const q = e.at(u, 0.26); box(q[0], y + (S.sill ?? 0.95) + S.wh + 0.12, q[1], ww + 0.4, 0.09, 0.52, S.chaj === 2 ? S.frame : cw, e.ry); if (S.chaj === 2) for (const s of [-1, 1]) { const w = e.at(u + (s * (ww + 0.3)) / 2, 0.24); box(w[0], y + S.sill + S.wh / 2, w[1], 0.14, S.wh + 0.3, 0.48, S.frame, e.ry); } }
        if (S.ac && rn() < 0.16) { const q = e.at(u + ww / 2 + 0.55, 0.24); box(q[0], y + 0.7, q[1], 0.82, 0.58, 0.32, '#d2d1cb', e.ry, { s: 1 }); const r = e.at(u + ww / 2 + 0.48, 0.41); cyl(r[0], y + 0.7, r[1], 0.21, 0.03, '#3a3d40', { ry: e.ry, rx: Math.PI / 2, s: 1 }); }
      }
      if (rn() < 0.7) { const q = e.at(0.35, 0.08); cyl(q[0], y0 + H / 2, q[1], 0.055, H, '#9b978d', { s: 1 }); }
    }
    for (const h of b.h || []) for (const e of edges(h)) if (e.L > 0.05) quadWall(g, e.a, e.b, y0, H, e.n, fl, seed);
    roof(b.p, y0 + H - par, S.roof, b.h || []);
    if (det) { // tanks, stair heads and solar panels
      const xs = b.p.map((q) => q[0]), zs = b.p.map((q) => q[1]), y = y0 + H - par, n = Math.min(14, ((Math.max(...xs) - Math.min(...xs)) * (Math.max(...zs) - Math.min(...zs))) / 260); let long = E.reduce((a, e) => (e.L > a.L ? e : a));
      for (let i = 0, t = 0; i < n && t < 90; t++) {
        const x = Math.min(...xs) + rn() * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + rn() * (Math.max(...zs) - Math.min(...zs)); if (!inside(b.p, x, z) || edgeDist(b.p, x, z) < 2.4 || (b.h || []).some((h) => inside(h, x, z) || edgeDist(h, x, z) < 2)) continue; i++;
        const r = rn(); if (r < 0.42) { cyl(x, y + 0.95, z, 0.62, 1.3, '#1c1d1f'); cyl(x, y + 1.68, z, 0.42, 0.22, '#1c1d1f'); box(x, y + 0.15, z, 1.5, 0.3, 1.5, '#a19b8e', long.ry); } else if (r < 0.6 && fl > 1) box(x, y + 1.25, z, 3.4, 2.5, 3, S.wall, long.ry); else for (let j = 0; j < 4; j++) box(x + j * 1.9 * Math.cos(long.ry), y + 0.75, z - j * 1.9 * Math.sin(long.ry), 1.8, 0.05, 1.5, '#1a2740', long.ry, { rx: 0.35 });
      }
    }
    if (y0 === 0) solid(b.p, H); return { E, H, S };
  }
  /* front wall of a building as seen from a direction */
  const front = (p, dir) => { const c = mid(p); return edges(p).filter((e) => e.n[0] * dir[0] + e.n[1] * dir[1] > 0.75 && e.L > 3).sort((a, b) => { const m = (e) => { const q = e.at(e.L / 2); return (q[0] - c[0]) * dir[0] + (q[1] - c[1]) * dir[1]; }; return m(b) + b.L * 0.4 - m(a) - a.L * 0.4; })[0]; };

  const B = {};
  let kravE = null; { const b = D.b.find((q) => q.i === 34); if (b && !b.cut) { const g = kravingsPlan(b.p, edges); b.p = g.p; b.cut = 1; kravE = g.e; } }
  for (const b of D.b) {
    let [k, f, n] = KNOWN[b.i] || []; const c = mid(b.p);
    if (!k) { const s = b.s; f = b.f || 2; k = s === 'gate' ? null : s === 'pump' ? 'shed' : /^(osm|home)$/.test(s) ? 'home' + ((b.i % 4) + 1) : 'brick'; if (s === 'pump') f = 1; n = b.n; if (/Block|Shiv/.test(b.n) && s === 'osm') { k = 'acad'; f = 2; } }
    if (b.i === 4 || ANANTAM.includes(b.i)) continue; // built by hand in agira.js and anantam.js
    if (!k || (b.i >= 1000 && inside(DECK_POLY, ...c))) continue;
    B[b.i] = { ...building(b, k, f, k === 'krav' ? { par: 0.05 } : k === 'main' ? { par: 1 } : {}), b, c, k }; if (n) out.places.push({ n, p: b.p, c });
  }

  /* hostel towers: the grey entrance frame between the wings, and the name stone on the lawn */
  const T0 = { 0: 'Neeram Hall', 1: 'Prithvi Hall', 2: 'Vyom Hall', 3: 'Amritam Hall', 14: 'Vahni Hall' };
  for (const i in T0) if (B[i]) {
    const { b, c } = B[i], zs = b.p.map((q) => q[1]); let z = Math.min(...zs) - 2; while (z < Math.max(...zs) && !inside(b.p, c[0], z)) z += 0.5; const k = at([c[0], z - 1.6], Math.PI), g = '#8a8d90';
    for (const s of [-1, 1]) k.B(s * 6.6, 5.9, 0, 1.6, 11.8, 4.4, g); k.B(0, 11.2, 0.5, 14.8, 1.5, 5.4, g); k.B(0, 5.3, -0.5, 1.1, 10.6, 1, g); k.B(0, 5.2, -0.9, 12, 10.4, 0.2, '#101518', { k: 'g' });
    for (let y = 0; y < 5; y++) k.B(0, 0.15 + y * 2.55, -0.72, 12, 0.1, 0.12, '#d6d8d8'); for (let u = -5; u <= 5; u += 1.25) k.B(u, 5.2, -0.72, 0.07, 10.4, 0.1, '#d6d8d8'); k.S(0, 0, 14.6, 4.4, 12);
    k.B(5, 1.3, 12, 4.2, 1.9, 0.5, '#26282b'); k.B(5, 0.2, 12, 5, 0.4, 1.2, '#5b5751'); k.T(T0[i], 5, 1.45, 12.27, 3.8, 0.9, { wt: 400 }); k.S(5, 12, 4.4, 0.8, 2);
    for (const s of [-1, 1]) out.palms.push([...k.Q(s * 10, 6), 6 + rn() * 2], [...k.Q(s * 14, 9), 6 + rn() * 2]);
  }
  const stone = (t, x, z, th) => { const k = at([x, z], th); k.B(0, 1.05, 0, 3.6, 1.5, 0.45, '#3b3b3c'); k.B(0, 0.18, 0, 4.2, 0.36, 1, '#6a655d'); k.T(t, 0, 1.15, 0.24, 3.2, 0.7, { wt: 400 }); k.S(0, 0, 3.6, 0.6, 2); };

  /* SBI: cream arcade with blue signs */
  if (B[19]) {
    const e = front(B[19].b.p, [0, -1]) || B[19].E[0], q = e.at(e.L / 2), k = at(q, Math.atan2(-e.d[1], -e.d[0])), sb = (g, w, h) => { g.fillStyle = '#29b0e6'; g.beginPath(); g.arc(h * 0.55, h * 0.5, h * 0.3, 0, 7); g.fill(); g.fillStyle = '#22408f'; g.beginPath(); g.arc(h * 0.55, h * 0.5, h * 0.1, 0, 7); g.fill(); g.fillRect(h * 0.51, h * 0.5, h * 0.08, h * 0.32); };
    k.B(0, 3.3, 0.9, 7, 0.16, 1.8, '#d8c6a4'); k.T('SBI', 0, 4.05, 0.75, 6.4, 1.2, { bg: '#22408f', wt: 800, glow: 0.25, draw: sb }); k.B(0, 4.05, 0.35, 6.4, 1.2, 0.7, '#1b3372'); k.T('State Bank of India', -6.6, 3.2, 0.32, 4.4, 0.8, { bg: '#22408f', glow: 0.25, draw: sb }); k.T('ATM', 6.4, 3.2, 0.32, 3, 0.8, { bg: '#1f7fc4', glow: 0.25 });
    k.B(0, 1.35, 0.1, 2.6, 2.7, 0.12, '#11171a', { k: 'g' }); for (const u of [-3.4, 3.4]) k.B(u, 1.65, 1.65, 0.4, 3.3, 0.4, '#d8c6a4'); out.places.push({ n: 'SBI Bank', c: k.Q(0, 8), go: [k.Q(0, 13), q, 3], key: 1 });
  }
  /* G Block canteen: white brick arch, blue board */
  if (B[20]) {
    const e = front(B[20].b.p, [0, -1]) || B[20].E[0], q = e.at(e.L / 2), k = at(q, Math.atan2(-e.d[1], -e.d[0])), w = '#dcdcd6'; for (const s of [-1, 1]) k.B(s * 3.3, 2.7, 0.5, 1, 5.4, 1, w); for (let r = 0; r < 3; r++) for (let i = 0; i <= 18; i++) { const a = (i / 18) * Math.PI, R = 3.7 - r * 0.42; k.B(Math.cos(a) * R, 5.4 + Math.sin(a) * R, 0.5 - r * 0.15, 0.66 - r * 0.07, 0.4, 1, w, { rz: a + Math.PI / 2 }); }
    k.B(0, 6.5, 0, 6, 2.4, 0.2, '#cfcfc9'); k.T(['GOURMET AFFAIRS', 'G BLOCK'], 0, 4.4, 1.05, 6.2, 1.9, { bg: '#1c2f7c', glow: 0.2 }); k.B(0, 1.5, 0.08, 3.4, 3, 0.1, '#11171a', { k: 'g' }); k.B(0, 3.25, 1, 5.8, 0.14, 1.6, w); out.places.push({ n: 'G Block Canteen', c: k.Q(0, 8), go: [k.Q(0, 13), q, 3], key: 1 });
  }
  /* TAN: open stair at the corner under a big flat canopy */
  if (B[37]) { const e = front(B[37].b.p, [0, 1]) || B[37].E[0], k = at(e.at(3), Math.atan2(-e.d[1], -e.d[0])), w = '#dedfde'; k.B(0, 18.4, 2.5, 13, 0.5, 9, w); for (const [u, v] of [[-4.5, 5], [4.5, 5], [-4.5, 0.6], [4.5, 0.6]]) k.B(u, 9.1, v, 0.6, 18.2, 0.6, w, { rz: u > 0 ? -0.05 : 0.05 }); for (let f = 0; f < 4; f++) { k.B(0, 3.9 * f + 0.1, 4.6, 9, 0.2, 1.8, '#c9cac8'); k.B(0, 3.9 * f + 2, 2.6, 9.4, 0.22, 1.7, '#c9cac8', { rz: f % 2 ? 0.4 : -0.4 }); k.B(0, 3.9 * f + 2.9, 3.4, 9.4, 0.08, 0.08, '#6d7276', { rz: f % 2 ? 0.4 : -0.4 }); } }
  /* ELC: tall plain slabs either side of a dark glass slot */
  if (B[54]) { const k = at(B[54].c, TURN); for (const [u, h, w] of [[-9, 22, 7], [5, 19, 6], [14, 14, 4]]) { k.B(u, h / 2, -6, w, h, 1, '#dfdfdb'); k.B(u, h / 2, 6, w, h, 1, '#dfdfdb'); k.B(u, h - 0.4, 0, w, 0.8, 12, '#dfdfdb'); } k.B(-2, 9, 0, 6, 18, 9, '#15191b', { k: 'g' }); }
  /* Venture Lab: blue-gray cladding, light sloped roof and white-framed glazed entry */
  if (B[70]) {
    const { b, H } = B[70], e = front(b.p, [0, -1]) || B[70].E.reduce((a, q) => q.L > a.L ? q : a);
    const k = at(e.at(e.L / 2), Math.atan2(-e.d[1], -e.d[0]));
    const w = Math.max(8, Math.min(e.L - 1.2, 21)), h = H - 0.6;
    // Tall glass entrance sits inside a simple white portal. No perforated screen is evidenced in the supplied view.
    k.B(0, h / 2 + 0.18, 0.16, w - 1.35, h - 0.36, 0.12, '#16272e', { k: 'g' });
    for (const u of [-w / 2, w / 2]) k.B(u, h / 2 + 0.18, 0.48, 0.72, h + 0.12, 0.78, '#f1f0eb');
    k.B(0, h + 0.24, 0.48, w + 0.72, 0.72, 0.78, '#f1f0eb');
    for (const u of [-w * 0.28, 0, w * 0.28]) k.B(u, h / 2 + 0.18, 0.27, 0.07, h - 0.36, 0.12, '#aab4b8');
    k.B(-w * 0.29, 1.5, 0.35, 1.55, 3, 0.5, '#0e181d', { k: 'g' });
    // The shallow sheet roof is a broad light plane over the dark blue-gray volume.
    const depth = Math.max(16, Math.min(34, Math.max(...b.p.map((q) => q[1])) - Math.min(...b.p.map((q) => q[1]))));
    k.B(0, H + 0.55, depth * 0.18, Math.max(w + 2, Math.min(32, e.L + 2)), 0.2, depth, '#d2d4d4', { rx: 0.09 });
    // Low paved threshold ties the framed entrance to its approach.
    k.B(0, 0.08, 3.1, w + 3, 0.16, 5.5, '#d6d1c7');
    k.T('VENTURE LAB', w * 0.29, H - 1.1, 0.78, Math.min(5.2, w * 0.32), 0.52, { bg: '#34424a', fg: '#f2f2ef', wt: 700 });
    const place = out.places.find((p) => p.n === 'Venture Lab');
    if (place) { place.go = [k.Q(0, 15), k.Q(0, 0), 2.7]; place.key = 1; }
  }
  /* TSLAS: deep eaves and a shallow faceted glass entrance frontage */
  if (B[77]) {
    const p = B[77].b.p, c = B[77].c, H = B[77].H;
    const roofP = p.map(([x, z]) => [c[0] + (x - c[0]) * 1.07, c[1] + (z - c[1]) * 1.09]);
    roof(roofP, H + 0.35, '#8f3a24');
    for (const edge of edges(roofP)) { const q = edge.at(edge.L / 2, -0.1); box(q[0], H + 0.05, q[1], edge.L, 0.6, 0.25, '#a8452b', edge.ry); }
    const e = front(p, [0, -1]) || B[77].E.reduce((a, q) => q.L > a.L ? q : a), k = at(e.at(e.L / 2), Math.atan2(-e.d[1], -e.d[0]));
    const w = Math.max(10, Math.min(e.L - 1.2, 28)), h = H - 1.05, panels = 5, pw = w / panels;
    // Five shallow angled panes create the wide curved/faceted glass face shown in official TSLAS images.
    for (let i = 0; i < panels; i++) {
      const u = -w / 2 + (i + 0.5) * pw, bulge = 0.82 * (1 - Math.pow((u / (w / 2)), 2));
      const angle = -0.2 * (u / (w / 2));
      k.B(u, h / 2 + 0.35, 0.14 + bulge, pw + 0.05, h - 0.7, 0.12, '#18272c', { k: 'g', ry: angle });
      k.B(u - pw / 2, h / 2 + 0.35, 0.23 + bulge, 0.1, h - 0.7, 0.18, '#6d2b1c', { ry: angle });
    }
    for (let floor = 1; floor < 3; floor++) k.B(0, floor * 3.9 + 0.35, 0.38, w + 0.12, 0.14, 0.24, '#a8452b');
    k.B(-w * 0.34, 1.65, 0.55, 1.75, 3.3, 0.55, '#10191d', { k: 'g' });
    k.T('tslas', w * 0.34, 2.5, 0.78, 3.2, 0.75, { bg: '#7d3025', fg: '#f5eee5', wt: 700 });
    const place = out.places.find((q) => q.n === 'TSLAS');
    if (place) { place.go = [k.Q(0, 16), k.Q(0, 0), 2.8]; place.key = 1; }
  }
  /* auditorium: thin wide roof */
  if (B[7]) { const p = B[7].b.p, c = B[7].c, g = p.map(([x, z]) => [c[0] + (x - c[0]) * 1.08, c[1] + (z - c[1]) * 1.08]); roof(g, B[7].H + 0.3, '#a9a598'); for (const e of edges(g)) { const q = e.at(e.L / 2, -0.1); box(q[0], B[7].H + 0.02, q[1], e.L, 0.56, 0.25, '#8d8877', e.ry); } }
  /* COS: brick piers with white curved brackets, shop boards */
  if (B[47]) {
    const N = ['JUICE BAR', 'COFFEE', 'MOMOS', 'PHOTOCOPY', 'ICE CREAM', 'PIZZA', 'STATIONERY', 'MAGGI POINT'], C = ['#b8281c', '#2a1a14', '#0f6a4a', '#1f3fa0', '#a8386a', '#c05a18']; let m = 0;
    for (const e of B[47].E) if (e.L > 2.5) { const n = Math.max(1, Math.round(e.L / 4.2)); for (let i = 0; i <= n; i++) { const u = Math.min(Math.max((e.L * i) / n, 0.5), e.L - 0.5); for (const [o, y, h, rx, w] of [[0.3, 2.4, 4.8, 0, 1], [0.8, 5.4, 1.4, 0, 0.26], [1.15, 6.5, 1.4, 0.35, 0.26], [1.8, 7.4, 1.3, 0.85, 0.26]]) { const q = e.at(u, o); box(q[0], y, q[1], w, h, w > 0.5 ? 0.7 : 0.36, w > 0.5 ? '#94472f' : '#e9e6de', e.ry + Math.PI, { rx }); } if (i < n && e.L > 4) { const q = e.at((e.L * (i + 0.5)) / n, 0.75); sign(N[m % 8], q[0], 3.7, q[1], e.ry + Math.PI, Math.min(3.1, (e.L / n) * 0.8), 0.7, { bg: C[m++ % 6], glow: 0.35 }); } } const q = e.at(e.L / 2, 1.2); box(q[0], 7.95, q[1], e.L + 1, 0.2, 2.6, '#dcd3bd', e.ry); }
    const c = B[47].c; out.places.push({ n: 'COS Complex', c, go: [[c[0] + 34, c[1] + 12], c, 3], key: 1 });
  }
  /* open air theatre: a fan of stone steps round the stage */
  if (B[53]) { const c = B[53].c; for (let j = 0; j < 15; j++) { const r = 21 + j * 1.9, h = 0.35 + j * 0.34, n = Math.ceil((r * 1.55) / 3); for (let i = 0; i < n; i++) { const t = 1.3 + TURN + ((i + 0.5) / n) * 1.52, x = c[0] + Math.cos(t) * r, z = c[1] + Math.sin(t) * r; if (out.solids.some((s) => Math.hypot(s.x - x, s.z - z) < s.r + 1 && (inside(s.p, x, z) || edgeDist(s.p, x, z) < 1.2))) continue; box(x, h / 2, z, 3.1, h, 1.9, j % 4 === 3 ? '#a9644c' : '#b98a72', Math.PI / 2 - t); } } out.places.push({ n: 'Open Air Theatre', c: [c[0] - 6, c[1] + 22], go: [[c[0] + Math.cos(1.1) * 28, c[1] + Math.sin(1.1) * 28], [c[0] + Math.cos(2.2) * 33, c[1] + Math.sin(2.2) * 33], 1.5], key: 1 }); }

  function pool(p, y, c) { const g = new T.BufferGeometry(), v = p.map((q) => new T.Vector2(...q)), a = []; for (const t of T.ShapeUtils.triangulateShape(v, [])) { let [i, j, k] = t; if ((p[j][0] - p[i][0]) * (p[k][1] - p[i][1]) - (p[j][1] - p[i][1]) * (p[k][0] - p[i][0]) > 0) [j, k] = [k, j]; for (const q of [i, j, k]) a.push(p[q][0], y, p[q][1]); } g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, waterMat(c)); m.receiveShadow = true; sc.add(m); return m; }

  /* gates */
  const tiled = (k, u, y, v, w, h, c) => k.B(u, y + h / 2, v, w, h, w, c, { k: 'r' });
  { // Bhadson Road gate beside TSLAS: guard room, iron leaves, black granite block
    const k = at(J(1306, 311), 0.245 + TURN), W = '#d3cdc0', q9 = Math.PI / 2; k.B(-0.5, 1.45, 5.6, 3.4, 2.9, 2.8, W); k.B(-0.3, 3.05, 5.5, 4.8, 0.3, 4.6, '#b9b3a7'); k.B(1.22, 1.7, 5.6, 0.06, 1.2, 1.7, '#1c2529', { k: 'g' }); k.S(-0.5, 5.6, 3.4, 2.8, 3);
    for (let i = 0; i < 24; i++) { k.B(0.4, 1.2, 4.05 - i * 0.145, 0.04, 2.2, 0.04, '#2a2c30', { s: 1 }); k.B(0.4 - i * 0.15, 1.2, -3.9, 0.04, 2.2, 0.04, '#2a2c30', { s: 1 }); } for (const y of [0.25, 1.2, 2.25]) { k.B(0.4, y, 2.35, 0.07, 0.07, 3.5, '#2a2c30'); k.B(-1.4, y, -3.9, 3.6, 0.07, 0.07, '#2a2c30'); }
    k.B(0.4, 0.4, -5.9, 3.2, 0.8, 3.2, '#cbbfa6'); k.B(0.4, 2, -5.9, 1.9, 2.5, 1.9, '#17181b'); k.S(0.4, -5.9, 3.2, 3.2, 3); k.T(['THAPAR INSTITUTE', 'OF ENGINEERING', '& TECHNOLOGY'], 1.37, 2.3, -5.9, 1.7, 1, { ry: q9, fg: '#cfae62' }); k.T('TSLAS', 1.4, 2.75, -9, 1.6, 0.5, { ry: q9, bg: '#f3efe6', fg: '#b0452c' }); out.places.push({ n: 'Bhadson Road Gate', c: k.Q(2, 0), go: [k.Q(17, -5), k.Q(0, 0), 2], key: 1 });
  }
  { // western gate: red hut between two pairs of cream slatted gates
    const k = at(J(287.6, 547), Math.PI + 0.02 + TURN), D1 = '#1d1e21'; k.B(0, 1.25, 0, 2.3, 2.5, 2.3, '#8f3a2c'); k.B(1.17, 1.6, 0, 0.06, 0.95, 1.1, '#1c2529', { k: 'g' }); tiled(k, 0, 2.5, 0, 3.5, 1.2, '#a5604a'); k.S(0, 0, 2.3, 2.3, 3);
    for (const s of [-1, 1]) { for (const v of [2.45, 7.8]) k.B(0, 1.2, s * v, 0.28, 2.5, 0.28, D1); for (let i = 0; i < 9; i++) if (s > 0) k.B(0, 0.3 + i * 0.22, 5.1, 0.06, 0.15, 5.1, '#d9cfb4'); else { k.B(0, 0.3 + i * 0.22, -6.5, 0.06, 0.15, 2.5, '#d9cfb4'); k.B(-1.25, 0.3 + i * 0.22, -2.6, 2.5, 0.15, 0.06, '#d9cfb4'); } }
    out.places.push({ n: 'Back Gate', c: k.Q(2, 0), go: [k.Q(16, 4), k.Q(0, 0), 2], key: 1 });
  }
  /* boundary walls */
  const WL = { arch: [2.3, '#94452f', '#d9ccae'], brick: [2.4, '#8a4432', '#a9a08e'], iron: [0.6, '#d9d5ca', '#c6c1b4'], plaster: [2.5, '#c9bfa8', '#aba28d'], red: [1.7, '#a4503f', '#c08a78'] };
  for (const t in WL) for (const l of D.walls[t] || []) for (let i = 1; i < l.length; i++) {
    const a = l[i - 1], b = l[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / 3.2), th = Math.atan2(b[1] - a[1], b[0] - a[0]), k = at(a, th), [h, c, cap] = WL[t];
    for (let j = 0; j < n; j++) { const u = ((j + 0.5) * L) / n, w = L / n; k.B(u, h / 2, 0, w + 0.02, h, 0.24, c, { k: t === 'brick' || t === 'arch' ? 't' : 'b' }); k.B(u, h + 0.05, 0, w + 0.02, 0.1, 0.34, cap); k.B(u - w / 2, h / 2 + 0.1, 0, 0.38, h + 0.2, 0.38, t === 'arch' ? cap : c); if (t === 'iron') { for (let m = 0; m < 20; m++) k.B(u - w / 2 + (m * w) / 20, 1.5, 0, 0.035, 1.7, 0.035, '#2b2d31', { s: 1 }); k.B(u, 2.25, 0, w, 0.05, 0.05, '#2b2d31'); } }
    k.S(L / 2, 0, L, 0.5, 2.4);
  }

  /* Nirvana: terracotta wall round the pond, sloping bank, path lamps, sign */
  pool(D.pond, 0.1, '#25331e');
  { const p = D.pond, c = mid(p); for (const e of edges(p)) { const n = Math.max(1, Math.round(e.L / 1.2)); for (let i = 0; i < n; i++) { const u = ((i + 0.5) * e.L) / n, s = inside(p, ...e.at(u, 0.5)) ? -1 : 1, q = e.at(u, s * 1.35), r = e.at(u, s * 0.6); box(q[0], 0.31, q[1], e.L / n + 0.12, 0.62, 0.36, '#a85a3c', e.ry); box(q[0], 0.66, q[1], e.L / n + 0.14, 0.09, 0.48, '#c98e74', e.ry); box(r[0], 0.12, r[1], e.L / n + 0.3, 0.1, 1.5, '#9d9786', e.ry); } } solid(p.map(([x, z]) => [c[0] + (x - c[0]) * 1.05, c[1] + (z - c[1]) * 1.05]), 1);
    const g = at(J(770, 536), -0.13 + TURN); for (const s of [-1, 1]) { g.B(s * 3.2, 1.6, 0, 0.7, 3.2, 0.7, '#a85a3c'); g.B(s * 3.2, 3.3, 0, 0.9, 0.2, 0.9, '#c98e74'); } g.B(0, 3.7, 0, 8, 0.8, 0.3, '#7a3a26'); g.T('NIRVANA CENTRAL PARK', 0, 3.7, -0.17, 7, 0.62, { ry: Math.PI }); for (const s of [-1, 1]) g.S(s * 3.2, 0, 0.7, 0.7, 3);
    out.places.push({ n: 'Nirvana Park', c, go: [(() => { let q = c, m = 1; while (inside(p, ...q) || edgeDist(p, ...q) < 4) { m += 1; q = [c[0] + m, c[1] + m * 0.45]; } return q; })(), c, 1.5], key: 1 }); }
  /* COS square, football stand and pool */
  { const a = D.areas.find((q) => q.t === 'swimming_pool'); if (a) { pool(a.p, 0.12, '#1f7ea6'); for (const e of edges(a.p)) { const q = e.at(e.L / 2, 0.9); box(q[0], 0.09, q[1], e.L + 3.4, 0.18, 1.8, '#d9d5c8', e.ry); } solid(a.p, 1); } }

  /* under and around the library podium */
  {
    const gl = { k: 'g' }, k = at([0, 0]), room = (x, z, w, d, t, o = {}) => { // glass room with a lit ceiling
      const h = o.h || 3.4, q = at([x, z]); q.B(0, 0.04, 0, w, 0.08, d, o.floor || '#8f877c'); q.B(0, h + 0.1, 0, w + 0.2, 0.2, d + 0.2, '#3a3d40'); for (const s of [-1, 1]) { q.B(0, h / 2, (s * d) / 2, w, h, 0.05, '#9fb0b5', { k: 'gl' }); q.B((s * w) / 2, h / 2, 0, 0.05, h, d, '#9fb0b5', { k: 'gl' }); for (let u = -w / 2; u <= w / 2 + 0.01; u += w / Math.round(w / 1.6)) q.B(u, h / 2, (s * d) / 2, 0.06, h, 0.09, '#23272a'); for (let v = -d / 2; v <= d / 2 + 0.01; v += d / Math.round(d / 1.6)) q.B((s * w) / 2, h / 2, v, 0.09, h, 0.06, '#23272a'); }
      for (let u = -w / 2 + 1.2; u < w / 2; u += 2.4) q.B(u, h - 0.06, 0, 0.12, 0.05, d * 0.8, '#fff3da', { k: 'e' }); if (t) { const s = o.side || 1; q.B(0, h - 0.35, s * (d / 2 + 0.08), Math.min(w, t.length * 0.42 + 1), 0.62, 0.08, o.bg || '#22272b'); q.T(t, 0, h - 0.35, s * (d / 2 + 0.13), Math.min(w, t.length * 0.42 + 1) * 0.95, 0.56, { ry: s > 0 ? 0 : Math.PI, glow: 0.7 }); } q.S(0, 0, w, d, h); return q; };
    const table = (q, u, v, c = '#a47c52') => { q.C(u, 0.74, v, 0.42, 0.04, c); q.C(u, 0.38, v, 0.04, 0.72, '#33363a', { s: 1 }); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5; q.B(u + Math.cos(a) * 0.72, 0.45, v + Math.sin(a) * 0.72, 0.4, 0.05, 0.4, '#9c5a3c', { s: 1 }); q.B(u + Math.cos(a) * 0.9, 0.7, v + Math.sin(a) * 0.9, 0.04, 0.36, 0.38, '#9c5a3c', { ry: -a, s: 1 }); q.B(u + Math.cos(a) * 0.72, 0.22, v + Math.sin(a) * 0.72, 0.05, 0.44, 0.05, '#4a4d50', { s: 1 }); } };
    // Waterbody Cafe, where the map has it, beside a shallow pool
    let q = room(116, 43.4, 13, 5.6, 'WATERBODY CAFE', { side: 1, floor: '#a5804f' }); q.B(0, 0.55, -1.4, 9, 1.1, 0.7, '#8a5a34'); q.B(0, 2.2, -2.6, 9, 0.9, 0.08, '#e8b83a', { k: 'e2' }); for (let i = 0; i < 5; i++) q.C(-4 + i * 2, 2.5, 0.6, 0.18, 0.24, '#e08a2c', { k: 'e' }); q.B(0, 3.1, 3.5, 13, 0.08, 1.6, '#2c4a3c', { rx: 0.22 });
    for (let i = 0; i < 4; i++) { table(q, -5 + i * 3.3, 5.4); table(q, -3.6 + i * 3.3, 7.8); }
    pool([[110, 55.5], [127, 55.5], [127, 62.5], [110, 62.5]].reverse(), 0.16, '#26474c'); for (const [x, z, w, d] of [[118.5, 55.3, 17.8, 0.4], [118.5, 62.7, 17.8, 0.4], [109.8, 59, 0.4, 7.4], [127.2, 59, 0.4, 7.4]]) k.B(x, 0.16, z, w, 0.32, d, '#8d8478'); solid([[109.6, 55.1], [127.4, 55.1], [127.4, 62.9], [109.6, 62.9]], 1);
    out.places.push({ n: 'Waterbody Cafe', c: [116, 49], go: [[127, 52.2], [113, 43.5], 1.6, 1], key: 1 });
    // lecture theatre foyer with the campus mural
    q = room(40, 41, 9, 4.6, 'LT & LP', { side: -1 }); k.B(48.6, 1.7, 41, 8, 3.4, 4.6, '#ddd9d0'); k.S(48.6, 41, 8, 4.6, 3.4); for (const s of [-1, 1]) sign('', 48.6, 1.75, 41 + s * 2.33, s > 0 ? 0 : Math.PI, 7.6, 3, { bg: '#e6e2d8', draw: (g, w, h) => { g.fillStyle = '#a8432f'; [[0.36, 0.42, 0.1, 0.13], [0.48, 0.36, 0.12, 0.19], [0.62, 0.43, 0.08, 0.12]].forEach(([a, b, c, d]) => g.fillRect(a * w, b * h, c * w, d * h)); g.fillStyle = '#c9695a'; g.fillRect(0.3 * w, 0.55 * h, 0.44 * w, 0.03 * h); g.fillStyle = '#46515a'; for (let i = 0; i < 60; i++) g.fillRect((0.05 + ((i * 0.137) % 0.9)) * w, (0.7 + ((i * 0.071) % 0.2)) * h, 0.02 * w, 0.006 * h); g.fillStyle = '#5b7a4a'; for (let i = 0; i < 22; i++) { g.beginPath(); g.arc((0.06 + i * 0.042) * w, 0.54 * h, 0.016 * w * (1 + (i % 3) * 0.4), 0, 7); g.fill(); } } });
    out.places.push({ n: 'LT Area', c: [40, 37], go: [[35, 32.5], [42.5, 40], 1.9, 1], key: 1 });
    // activity spaces
    for (const [n, x, z] of [['ACTIVITY SPACE 1', 74, 84.2], ['ACTIVITY SPACE 2', 60, 90.6]]) { q = room(x, z, 11, 5.4, n, { side: -1, floor: '#77807c' }); for (let i = 0; i < 3; i++) table(q, -3.4 + i * 3.4, 0.2, '#d8d4ca'); q.B(-5.2, 1.6, 0, 0.06, 1.2, 3, '#f0efea', { k: 'e2' }); out.places.push({ n: n[0] + n.slice(1).toLowerCase().replace('space', 'Space'), c: [x, z - 5], go: [[x + 6, z - 9], [x, z], 1.6, 1], key: 1 }); }
    // library entrance under the podium, with the bag racks outside
    { const t = TOWERS[2].p, a = t[1], b = t[2], th = Math.atan2(b[1] - a[1], b[0] - a[0]), L = Math.hypot(b[0] - a[0], b[1] - a[1]), e = at([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], th + Math.PI);
      e.B(0, 1.9, 0.2, L * 0.62, 3.8, 0.16, '#11171a', gl); for (let i = 0; i <= 8; i++) e.B((i / 8 - 0.5) * L * 0.62, 1.9, 0.32, 0.08, 3.8, 0.12, '#5e2a22'); e.B(0, 2.7, 0.34, L * 0.62, 0.08, 0.12, '#5e2a22'); e.B(0, 4.15, 0.9, L * 0.66, 0.5, 1.7, '#8f3a2a'); e.T('BAG AREA', 0, 4.15, 1.78, 3.4, 0.4, { glow: 0.7 }); e.B(0, 0.05, 2.2, 5, 0.03, 1.8, '#33363a');
      for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const u = s * (6.4 + j * 0.05), v = 2.2 + j * 2.1; for (let y = 0; y < 4; y++) e.B(u, 0.2 + y * 0.48, v, 0.5, 0.04, 1.9, '#8c9296'); for (const w of [-0.95, 0.95]) e.B(u, 0.9, v + w, 0.5, 1.8, 0.04, '#6d7377'); for (let y = 0; y < 4; y++) for (let i = 0; i < 4; i++) if (rn() < 0.8) e.B(u, 0.4 + y * 0.48, v - 0.7 + i * 0.46, 0.3, 0.36, 0.34, ['#20242c', '#2f3f5c', '#5a2a26', '#3b4a38', '#6a6a68', '#1c1c1e'][Math.floor(rn() * 6)], { s: 1, ry: rn() * 0.3 }); e.S(u, v, 0.6, 2, 2); }
      e.T('BAGS HERE', 6.4, 2.35, 1.2, 1.8, 0.34, { bg: '#22272b' }); out.places.push({ n: 'Library bag area', c: e.Q(0, 5), go: [e.Q(-3, 11), e.Q(3.4, 0), 1.9, 1], key: 1 }); }
    // CSED door on the west tower
    { const e = at([44, 50.8], Math.PI); e.B(0, 1.9, 0.16, 8, 3.8, 0.14, '#11171a', gl); for (let i = 0; i <= 5; i++) e.B(-4 + i * 1.6, 1.9, 0.26, 0.08, 3.8, 0.12, '#5e2a22'); e.B(0, 4.1, 0.7, 9, 0.5, 1.4, '#8f3a2a'); e.T('COMPUTER SCIENCE & ENGINEERING', 0, 4.1, 1.42, 8, 0.42, { glow: 0.7 }); out.places.push({ n: 'CSED', c: e.Q(0, 4), go: [e.Q(1, 6.4), e.Q(0.2, 0), 2.4, 1], key: 1 }); }
  }
  for (const [n, i, x, z] of [['Vasudha Hall', 46, -14, 0], ['Ananta Hall', 49, -10, 0], ['Ira Hall', 59, -8, 0]]) if (B[i]) { const p = B[i].b.p, xm = Math.min(...p.map((q) => q[0])); stone(n, xm + x + 6, B[i].c[1] + z, Math.PI * 1.5 + 0); }

  /* street lamps and benches come from the road list, in main.js, through these */
  Object.assign(out, { box, cyl, at, solid, sign, J, TURN, pool, roof, edges, mid, building });

  /* surfaces used by hand-built places: laid stone, stained plaster, roof tiles (drawn in world metres) */
  const ground0 = (key, frag, o = {}) => pieces(o, key, (s) => { s.uniforms.tK = { value: X.concrete_wall_008 }; s.uniforms.tK2 = { value: X.sandstone_cracks }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKn;').replace('#include <project_vertex>', '#include <project_vertex>\nvKn=normal;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKn;uniform sampler2D tK,tK2;float hK(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}').replace('#include <color_fragment>', `#include <color_fragment>\n{vec3 w=wPos();vec2 q=abs(vKn.y)>.7?w.xz:vec2(abs(vKn.x)>.5?w.z:w.x,w.y);${frag}}`); });
  const laid = (key, w, h, joint, vary, o) => ground0('laid' + key, `float row=floor(q.y/${h.toFixed(3)}),wd=${w.toFixed(3)}*(.8+.45*hK(vec2(row,3.1)));vec2 b=vec2(q.x/wd+hK(vec2(row,7.7)),q.y/${h.toFixed(3)});vec2 i=floor(b),e=(.5-abs(fract(b)-.5))*vec2(wd,${h.toFixed(3)});float a=max(fwidth(q.x),fwidth(q.y)),j=1.-smoothstep(.004,.012+a,min(e.x,e.y));float t=hK(i);vec3 g=texture2D(${key === 'marb' ? 'tK' : 'tK2'},q*.35+t*7.).rgb;float l=dot(g,vec3(.33))/${key === 'marb' ? '.45' : '.38'};
diffuseColor.rgb*=(1.-${joint.toFixed(2)}*j*clamp(1.4-a*22.,.15,1.))*(1.+${vary.toFixed(2)}*(t-.5))*mix(1.,l,${key === 'marb' ? '.4' : '.38'})*mix(vec3(1.),vec3(1.05,.97,.93),hK(i+9.)*${(vary * 2).toFixed(2)});${key === 'marb' ? 'float v=abs(sin((q.x*1.7+q.y*.9+t*20.)+3.*texture2D(tK,q*.13+t).r*4.));diffuseColor.rgb*=mix(.78,1.,smoothstep(0.,.16,v));' : ''}`, o);
  const plaster = () => ground0('plas', 'float l=dot(texture2D(tK,q*.23).rgb,vec3(.33))/.45,m=dot(texture2D(tK,q*.031+.3).rgb,vec3(.33))/.45,st=dot(texture2D(tK,vec2(q.x*.42,q.y*.03)).rgb,vec3(.33))/.45;diffuseColor.rgb*=mix(1.,l,.25)*mix(1.,m,.2)*(1.-.16*smoothstep(.95,.7,st))*(1.-.22*exp(-max(q.y,0.)*2.2))*1.06;');
  const tiles = () => ground0('tile', 'float r=q.y/.105,a=max(fwidth(q.x),fwidth(q.y))*6.,c=q.x/.21+.5*mod(floor(r),2.);float s=mix(.78,1.12,fract(r))*(1.-.35*smoothstep(.32,.5,abs(fract(c)-.5)));diffuseColor.rgb*=mix(s,.93,clamp(a,0.,1.))*(.86+.28*hK(vec2(floor(c),floor(r))));');
  buildLandmarks({ sc, at, box, cyl, solid, sign, out, edges, pool, B, J, TURN, kravE, mats: { marble: () => { const m = laid('marb', 0.78, 0.92, 0.3, 0.16); m.color.set('#c9cac8'); return m; }, pier: () => { const m = plaster(); m.color.set('#93858a'); return m; }, soffit: () => { const m = plaster(); m.color.set('#d9d3c2'); return m; }, paint: (c, r = 0.75) => pieces({ color: c, roughness: r }) } });

  out.finish = () => {
    out.landFinish();
    for (const k in G) { const g = new T.BufferGeometry(), a = G[k]; for (const [n, v, c] of [['position', a.pos, 3], ['normal', a.nor, 3], ['tang', a.tan, 3], ['wuv', a.uv, 2], ['wl', a.wl, 4]]) g.setAttribute(n, new T.Float32BufferAttribute(v, c)); const m = new T.Mesh(g, facade(STYLES[k], { d: X.concrete_wall_008, n: X.concrete_wall_008N })); m.castShadow = m.receiveShadow = true; m.name = 'wall_' + k; sc.add(m); }
    { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(roofs.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(roofs.c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, pieces({ vertexColors: true, roughness: 0.95 })); m.castShadow = m.receiveShadow = true; m.name = 'roofs'; sc.add(m); }
    const bx = new T.BoxGeometry(1, 1, 1), geo = { b: bx, c: new T.CylinderGeometry(0.5, 0.5, 1, 14), g: bx, gl: bx, e: bx, e2: bx, t: bx, r: new T.CylinderGeometry(0.02, 0.7071, 1, 4).rotateY(Math.PI / 4) }; for (const q of ['ts', 'tb', 'tm', 'pl', 'gr', 'gl2', 'pv']) geo[q] = bx; geo.rt = new T.CylinderGeometry(0.002, 0.7071, 1, 4, 1).rotateY(Math.PI / 4).toNonIndexed(); geo.rt.computeVertexNormals();
    const mat = { b: pieces(), c: null, g: glassMat(), gl: pieces({ roughness: 0.05, transparent: true, opacity: 0.2, depthWrite: false }), e: pieces({ emissive: '#ffe9c4', emissiveIntensity: 2.2 }), e2: pieces({ emissive: '#8a6a20', emissiveIntensity: 0.7 }), t: pieces(), r: null }; mat.c = mat.r = mat.b;
    Object.assign(mat, { t: laid('brick', 0.6, 0.3, 0.4, 0.3), ts: laid('agra', 0.92, 0.74, 0.3, 0.42), tb: laid('buff', 1.35, 1.02, 0.28, 0.13), tm: laid('marb', 0.78, 0.92, 0.22, 0.12), pl: plaster(), gr: pieces({ roughness: 0.16 }, 'gran'), rt: tiles(), pv: laid('pave', 0.24, 0.12, 0.35, 0.3), gl2: pieces({ roughness: 0.05, transparent: true, opacity: 0.42, depthWrite: false }) });
    const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(0, 0, 0, 'YXZ'), P = new T.Vector3(), Z = new T.Vector3(), C = new T.Color(); let n = 0;
    for (const [key, L] of CH) { const [k, , , s] = key.split('|'), I = new T.InstancedMesh(geo[k], mat[k], L.length); n += L.length; L.forEach((b, i) => { E.set(b[8], b[7], b[9]); I.setMatrixAt(i, M.compose(P.set(b[0], b[1], b[2]), Q.setFromEuler(E), Z.set(b[3], b[4], b[5]))); I.setColorAt(i, C.set(b[6])); }); I.castShadow = !/^(gl|gl2|e|e2)$/.test(k); I.receiveShadow = true; I.name = 'bits_' + k; I.computeBoundingSphere(); if (s === '1') { I.userData.c = I.boundingSphere.center; I.userData.r = I.boundingSphere.radius; out.small.push(I); } sc.add(I); }
    out.count = n;
  };
  return out;
}
