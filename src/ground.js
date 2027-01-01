// Draws the ground maps from the campus plan: what is road, paving, sand or grass, painted courts, and where it is shaded.
import * as T from 'three';
import { DECK_POLY, VOIDS } from './geometry.js';
export const RECT = [-1010, -345, 1510, 810], WIDE = [-2450, -2140, 4400, 4400];
const ROAD = { secondary: 13, secondary_link: 8, tertiary: 9, unclassified: 6.5, residential: 6, service: 4.6, track: 3.5, footway: 2.6, path: 2, cycleway: 3, crossing: 3 };
export const widthOf = (r) => r.w || ROAD[r.t] || 0, onFoot = (r) => /footway|path|cycleway/.test(r.t);
export function groundMaps(D, camp) {
  const mk = (w, R) => { const c = document.createElement('canvas'); c.width = w; c.height = Math.round((w * R[3]) / R[2]); const g = c.getContext('2d', { willReadFrequently: true }), k = w / R[2]; g.setTransform(k, 0, 0, k, -R[0] * k, -R[1] * k); return [c, g]; };
  const line = (g, p, w, s) => { g.strokeStyle = s; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); };
  const poly = (g, p, s) => { g.fillStyle = s; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); };
  const draw = (g) => {
    for (const a of D.areas) if (/construction|parking|motorcycle/.test(a.t)) poly(g, a.p, a.t === 'construction' ? '#00f' : a.n ? '#00f' : '#0f0'); else if (a.n === 'Fete Area') { // open ground: thin grass with bare, trodden soil, mostly in the southern part
      g.save(); g.beginPath(); a.p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.clip(); let s = 31; const r = () => ((s = (s * 48271) % 2147483647) / 2147483647), blob = (x, z, w, h, al) => { g.fillStyle = `rgba(0,0,255,${al})`; g.beginPath(); for (let i = 0; i <= 14; i++) { const t = i * 0.4488, k = 0.65 + r() * 0.6; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(t) * w * k, z + Math.sin(t) * h * k); } g.fill(); };
      for (let i = 0; i < 420; i++) { const x = -560 + r() * 172, z = r() < 0.12 ? -50 + r() * 50 : 6 + r() * 118; blob(x, z, 1 + r() * r() * 9, 1 + r() * r() * 7, 0.35 + r() * 0.6); }
      for (let i = 0; i < 26; i++) { blob(-452 + r() * 3, 48 + i * 1.6, 2, 2, 1); blob(-403 + r() * 9, 8 + i * 4, 5, 4, 0.8); blob(-549 + r() * 6, 6 + i * 3.4, 3.4, 3, 0.7); blob(-480 + r() * 62, 58 + r() * 16, 6, 3, 0.9); } g.restore();
    }
    for (const f of camp?.paved || []) poly(g, f, '#0f0'); for (const f of camp?.sand || []) poly(g, f, '#00f');
    for (const r of D.roads) if (onFoot(r) && widthOf(r)) line(g, r.p, widthOf(r) - (r.side || r.t === 'cycleway' ? 0.5 : 0), '#0f0'); // tracks and side paths get their own sharp surface on top
    for (const r of D.roads) if (!onFoot(r) && widthOf(r)) line(g, r.p, widthOf(r), '#f00');
  };
  const tx = (c, srgb) => { const t = new T.CanvasTexture(c); t.anisotropy = 8; t.premultiplyAlpha = false; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; };
  const [ca, ga] = mk(4096, RECT); ga.fillStyle = '#000'; ga.fillRect(RECT[0], RECT[1], RECT[2], RECT[3]); draw(ga);
  const px = ga.getImageData(0, 0, ca.width, ca.height).data, surf = new Uint8Array(ca.width * ca.height); for (let i = 0; i < surf.length; i++) surf[i] = px[i * 4] > 110 ? 1 : px[i * 4 + 1] > 110 ? 2 : px[i * 4 + 2] > 110 ? 3 : 0;
  const at = (x, z) => { const i = Math.floor(((x - RECT[0]) / RECT[2]) * ca.width), j = Math.floor(((z - RECT[1]) / RECT[3]) * ca.height); return i < 0 || j < 0 || i >= ca.width || j >= ca.height ? 9 : surf[j * ca.width + i]; };
  /* courts, track and road paint */
  const [cb, gb] = mk(4096, RECT), W = 'rgba(232,230,222,1)', box = (p) => { const c = [0, 1].map((k) => p.reduce((a, q) => a + q[k], 0) / p.length); let L = 0, d = [1, 0]; p.forEach((q, i) => { const s = p[(i + 1) % p.length], l = Math.hypot(s[0] - q[0], s[1] - q[1]); if (l > L) { L = l; d = [(s[0] - q[0]) / l, (s[1] - q[1]) / l]; } }); let a = 0, b = 0; p.forEach((q) => { a = Math.max(a, Math.abs((q[0] - c[0]) * d[0] + (q[1] - c[1]) * d[1])); b = Math.max(b, Math.abs((q[1] - c[1]) * d[0] - (q[0] - c[0]) * d[1])); }); return { c, d, a, b }; };
  const local = (g, o, f) => { g.save(); g.transform(o.d[0], o.d[1], -o.d[1], o.d[0], o.c[0], o.c[1]); f(g); g.restore(); };
  for (const a of D.areas) {
    const o = box(a.p);
    if (a.t === 'track') { line(gb, [...a.p, a.p[0]], 9, '#9a4433'); for (let i = -3; i <= 3; i += 1.5) { const c = o.c; line(gb, [...a.p, a.p[0]].map((q) => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]); return [q[0] + ((q[0] - c[0]) / l) * i, q[1] + ((q[1] - c[1]) / l) * i]; }), 0.32, W); } }
    if (a.s === 'tennis') { poly(gb, a.p, '#3f6b4c'); local(gb, o, (g) => { g.fillStyle = '#2f5f8a'; g.fillRect(-12, -5.6, 24, 11.2); g.strokeStyle = W; g.lineWidth = 0.34; g.strokeRect(-11.9, -5.5, 23.8, 11); g.strokeRect(-11.9, -4.1, 23.8, 8.2); g.strokeRect(-6.4, -4.1, 12.8, 8.2); }); }
    if (a.s === 'basketball') { poly(gb, a.p, '#7a4a38'); local(gb, o, (g) => { g.strokeStyle = W; g.lineWidth = 0.34; g.strokeRect(-o.a + 1, -o.b + 1, o.a * 2 - 2, o.b * 2 - 2); g.beginPath(); g.arc(0, 0, 1.8, 0, 7); g.moveTo(0, -o.b + 1); g.lineTo(0, o.b - 1); g.stroke(); }); }
    if (a.s === 'volleyball') { poly(gb, a.p, '#a98a62'); local(gb, o, (g) => { g.strokeStyle = W; g.lineWidth = 0.32; g.strokeRect(-9, -4.5, 18, 9); }); }
    if (a.s === 'soccer') local(gb, o, (g) => { g.strokeStyle = W; g.lineWidth = 0.4; const A = o.a - 3, B = o.b - 3; g.strokeRect(-A, -B, A * 2, B * 2); g.beginPath(); g.moveTo(0, -B); g.lineTo(0, B); g.moveTo(9.15, 0); g.arc(0, 0, 9.15, 0, 7); g.stroke(); for (const s of [-1, 1]) g.strokeRect(s > 0 ? A - 16.5 : -A, -20, 16.5, 40); });
    if (a.s === 'cricket') local(gb, o, (g) => { g.fillStyle = '#b39a6c'; g.fillRect(-11, -9, 22, 18); g.fillStyle = '#c9b48a'; g.fillRect(-10, -1.5, 20, 3); });
  }
  for (const r of D.roads) if (/secondary|tertiary/.test(r.t)) { gb.setLineDash([3, 5]); line(gb, r.p, 0.3, W); gb.setLineDash([]); }
  /* shade: red near buildings, green under trees */
  const [co, go] = mk(1024, RECT); go.fillStyle = '#000'; go.fillRect(RECT[0], RECT[1], RECT[2], RECT[3]); go.globalCompositeOperation = 'lighter';
  for (const [bl, al] of [[7, 0.62], [2, 0.38]]) { go.filter = `blur(${bl}px)`; for (const b of D.b) if (b.p[0][0] > RECT[0] - 50 && b.p[0][0] < RECT[0] + RECT[2] + 50) poly(go, b.p, `rgba(255,0,0,${al * Math.min(1, 0.5 + (b.f || 2) * 0.1)})`); } go.filter = 'none';
  poly(go, DECK_POLY, 'rgb(0,0,255)'); go.globalCompositeOperation = 'difference'; for (const v of VOIDS) poly(go, v, 'rgb(0,0,255)'); go.globalCompositeOperation = 'lighter'; // blue: roofed over by the podium
  for (const t of camp?.trees || []) { const r = 2.4 * t.s, g = go.createRadialGradient(t.x, t.z, 0, t.x, t.z, r); g.addColorStop(0, 'rgba(0,130,0,.8)'); g.addColorStop(1, 'rgba(0,130,0,0)'); go.fillStyle = g; go.fillRect(t.x - r, t.z - r, r * 2, r * 2); }
  const [cw, gw] = mk(4096, WIDE); gw.fillStyle = '#000'; gw.fillRect(...WIDE); draw(gw);
  const V = (R) => new T.Vector4(...R);
  return { at, near: { a: tx(ca), b: tx(cb, 1), rect: V(RECT) }, far: { a: tx(cw), rect: V(WIDE) }, occ: tx(co) };
}
