import { foyer } from './residenceDetails.js';
// Agira Hall (Hostel A), from a July 2025 photo with GPS, a resident's tour video, the satellite roof and photos of its twin buildings.
// Sizes come from matching the photo to the map outline (about 5 px off in 1600). The west, north and outer east walls are partly guessed.
import * as T from 'three';
import { pieces } from './shaders.js';
const OUT = [[-489, 382.5], [-475.6, 383.8], [-469.4, 324.4], [-465.3, 324.6], [-465.3, 329.8], [-448.6, 329.7], [-448.4, 366.5], [-450.8, 366.7], [-450.8, 380], [-434.5, 380], [-435, 333.3], [-441.1, 333.5], [-440.9, 329.7], [-431.9, 329.8], [-431, 316.4], [-465, 316.4], [-465.2, 321.9], [-469.3, 321.4], [-468.4, 312.7], [-480.6, 311.1]];
const F1 = 4.25, FH = 3.05, N = 8, TOP = F1 + FH * N, H = 30.9;
const GREY = '#8d949b', DARK = '#565c65', CREAM = '#e9e2c6', SLAB = '#efe9d4', IRON = '#17181b', WHITE = '#e9e9e4', GRAN = '#2a2d31';

/* The same tower stands six times: Agira (A), Neeram (D), Vyom (O), Vahni (Q), Dhriti (PG 1) and Pavani (PG 2).
   V: move = [turn, x, z] onto the twin's own outline, scr = screen colour, box = lounge box colours bottom to top for the
   stacks west near the hall, west far, east far, east near; cur = curtain colour by floor; palms, benches, slab (a plain grey name stone) and dry (no fountain) as in each hall's own photos. */
const DB = ['#f0a184', '#35a862', '#e58f9c', '#6fb0de'], DF = ['#6fb0de', '#f0a184', '#35a862', '#e58f9c'], VB = ['#8db6da', '#c99a85', '#86a888', '#c4707b'], VN = ['#c99a85', '#86a888', '#c4707b', '#8db6da'];
export const TWINS = {
  4: { name: 'Agira Hall', pa: 'ਅਗਿਰਾ ਹਾਲ', hi: 'अगिरा', tag: 'The Lights of Happiness', palms: 1 },
  0: { name: 'Neeram Hall', title: 'Neeram Hall (D)', pa: 'ਨੀਰਮ ਹਾਲ', hi: 'नीरम', tag: 'Where Serenity Dwells', move: [-0.0008, -428.3, 1.14], cars: ['#17191c', '#a9acae'], benches: 1, pole: 1 },
  2: { name: 'Vyom Hall', title: 'Vyom Hall (O)', pa: 'ਵਯੋਮ ਹਾਲ', hi: 'व्योम', move: [-0.0008, -207.24, -5.29], bare: 1, lawn: 1, scr: '#c4937f', cur: ['#b8862e', '#7f9a34', '#b8862e', '#a8504e'], benches: 1, pole: 1, dry: 1, cars: ['#e8eaea', '#e8eaea'] },
  14: { name: 'Vahni Hall', title: 'Vahni Hall (Q)', move: [-0.0004, 297.72, -6.06], bare: 1, lawn: 1, scr: '#74787c', box: [VB, VN, VB, VN], cur: ['#b8862e', '#7f9a34', '#b8862e', '#a8443a', '#b8862e', '#7f9a34', '#b8862e', '#7f9a34'], slab: 1, door: 'HOSTEL-Q' },
  10: { interior: true, name: 'Dhriti Hall', title: 'Dhriti Hall (PG 1)', pa: 'ਧ੍ਰਿਤੀ ਹਾਲ', hi: 'धृति', move: [0, 205.35, 8.7], scr: '#55595f', box: [DB, DF, DF, DB], cur: ['#a8443a', '#7f9a34', '#c07a30', '#a8443a', '#8d3a44', '#a8443a', '#7f9a34', '#a8443a'], slab: 2 },
  5: { name: 'Pavani Hall', title: 'Pavani Hall (PG 2)', pa: 'ਪਾਵਨੀ ਹਾਲ', hi: 'पावनी', move: [0, 121.1, 12.6], scr: '#55595f', box: [DF, DB, DB, DF], cur: ['#a8443a', '#7f9a34', '#c07a30', '#a8443a'], slab: 2 },
};
export function buildTwins(api, K) {
  for (const i in TWINS) {
    const V = TWINS[i], [th, tx, tz] = V.move || [0, 0, 0], c = Math.cos(th), s = Math.sin(th), W = ([x, z]) => [c * x - s * z + tx, s * x + c * z + tz], o = { places: [], palms: [] };
    buildAgira({ ...api, W, out: o, at: (p, h = 0) => api.at(W(p), h + th), solid: (p, h) => api.solid(p.map(W), h), pool: (p, y, col) => api.pool(p.map(W), y, col), box: (x, y, z, w, h, d, col, ry = 0, q) => { const r = W([x, z]); api.box(r[0], y, r[1], w, h, d, col, ry - th, q); } }, K, V);
    const out = api.out, add = (k, L) => (out[k] ||= []).push(...L), pt = (q) => { const r = W(q); return [...r, ...q.slice(2)]; };
    add('floors', o.floors); add('palms', o.palms.map(pt)); add('trees2', o.trees2.map(pt)); add('keep', o.keep.map((p) => p.map(W))); if (o.noTrees) add('noTrees', o.noTrees.map((p) => p.map(W))); add('places', o.places.map((p) => ({ ...p, c: W(p.c), go: [W(p.go[0]), W(p.go[1]), p.go[2]] })));
  }
}

function buildAgira(api, K, V) {
  const D=V.interior?.53:1.5;
  const RED = V.scr || '#7c2b27', W2 = api.W, bl = (x, y, z, r, h) => { const q = W2([x, z]); K.ball(q[0], y, q[1], r, h); }, hg = (x, z, ...a) => K.hedge(...W2([x, z]), ...a);
  const { at, box, solid, out, sc, pool } = api; let sd = 4177; const rn = () => ((sd = (sd * 48271) % 2147483647) / 2147483647), pl = { k: 'pl' }, gl = { k: 'g' }, s1 = { s: 1 };
  const floor = (k, u0, u1, v0, v1, h) => (out.floors ||= []).push({ p: [k.Q(u0, v0), k.Q(u1, v0), k.Q(u1, v1), k.Q(u0, v1)], h });

  /* red metal screens with a pressed brick-like pattern, all in one mesh */
  const S = { p: [], n: [], u: [], i: [] };
  const sheet = (k, u0, u1, y0, y1, v) => { const a = k.Q(u0, v), b = k.Q(u1, v), n = [-Math.sin(k.th), 0, Math.cos(k.th)], m = S.p.length / 3; for (const [q, y, u] of [[a, y0, u0], [b, y0, u1], [b, y1, u1], [a, y1, u0]]) { S.p.push(q[0], y, q[1]); S.n.push(...n); S.u.push(u / 0.44, y / 0.44); } S.i.push(m, m + 1, m + 2, m, m + 2, m + 3); };
  const screen = (k, u0, u1, y0, y1, v = 0.12, strips = 3) => { sheet(k, u0, u1, y0, y1, v); const w = (u1 - u0) / strips; for (let i = 0; i <= strips; i++) k.B(u0 + i * w, (y0 + y1) / 2, v + 0.05, 0.07, y1 - y0, 0.2, RED); for (let y = y0; y < y1 + 0.1; y += FH) k.B((u0 + u1) / 2, Math.min(y, y1), v - 0.03, u1 - u0, 0.07, 0.06, RED); };

  /* one balcony: slab, door with curtains, railing where no screen covers it */
  const rail = (k, a, b, y, v) => { const m = (a + b) / 2, w = b - a; if (w < 0.25) return; k.B(m, y + 1.08, v, w, 0.06, 0.06, IRON); k.B(m, y + 0.14, v, w, 0.04, 0.04, IRON); for (let u = a + 0.07; u < b; u += 0.15) k.B(u, y + 0.6, v, 0.022, 0.92, 0.022, IRON, s1); };
  const door = (k, u, y, v, w = 2.1) => { const h = 2.35, fl = Math.round((y - F1) / FH), cu = V.cur || ['#b8862e', '#7f9a34', '#b06a2c', '#a8504e'], c = rn() < 0.14 ? '#d2b06a' : cu[fl % cu.length]; k.B(u, y + h / 2, v, w, h, 0.06, '#1b2226', gl); k.B(u - w * 0.26, y + h / 2, v + 0.034, w * 0.42, h - 0.14, 0.01, c); if (rn() < 0.6) k.B(u + w * 0.3, y + h / 2, v + 0.034, w * 0.34, h - 0.14, 0.01, c); for (const i of [-0.5, 0, 0.5]) k.B(u + i * w, y + h / 2, v + 0.05, 0.07, h, 0.05, WHITE); k.B(u, y + h, v + 0.05, w + 0.07, 0.07, 0.05, WHITE); };
  const win = (k, a, b, y0, y1, v, n, curt, bar = 0.72) => { const m = (a + b) / 2, w = b - a, h = y1 - y0; k.B(m, (y0 + y1) / 2, v, w, h, 0.06, '#26343a', gl); if (curt) for (let i = 0; i < n; i++) k.B(a + ((i + 0.5) * w) / n, (y0 + y1) / 2, v + 0.034, w / n - 0.12, h - 0.1, 0.01, curt); for (let i = 0; i <= n; i++) k.B(a + (i * w) / n, (y0 + y1) / 2, v + 0.05, 0.06, h, 0.06, WHITE); for (const y of [y0, y0 + h * bar, y1]) k.B(m, y, v + 0.05, w, 0.06, 0.06, WHITE); };
  const louvre = (k, a, b, y0, y1, v) => { k.B((a + b) / 2, (y0 + y1) / 2, v, b - a, y1 - y0, 0.06, '#cfcbbb'); for (let y = y0 + 0.08; y < y1; y += 0.13) k.B((a + b) / 2, y, v + 0.05, b - a - 0.1, 0.035, 0.06, '#f0ede2', { s: 1, rx: 0.5 }); };
  const grooves = (k, a, b, v) => { for (let i = 0; i <= N; i++) for (const d of [0, -0.42]) k.B((a + b) / 2, F1 + i * FH + d, v + 0.004, b - a - 0.04, 0.055, 0.05, '#6b7178'); };
  const blind = (k, a, b, c = GREY, y0 = 0, y1 = H) => { if (b - a < 0.02) return; k.B((a + b) / 2, (y0 + y1) / 2, -0.15, b - a, y1 - y0, 0.3, c, pl); if (c === GREY) grooves(k, a, b, 0); };
  const fin = (k, u, w = 0.3, c = DARK, d = D + 0.1) => k.B(u, H / 2, -d / 2 + 0.08, w, H, d, c, pl);
  const shaft = (k, a, b, slab = 1) => { const m = (a + b) / 2, w = b - a; k.B(m, (F1 + TOP) / 2, -D - 0.1, w, TOP - F1, 0.2, CREAM, pl); k.B(m, (TOP + H) / 2 - 0.15, -0.35, w, H - TOP + 0.3, 0.3, CREAM, pl); if (slab) for (let i = 0; i <= N; i++) k.B(m, F1 + i * FH - 0.17, -D / 2, w, 0.34, D, SLAB); };

  /* wall pieces, each `w` metres wide; a = where it starts, seen from outside, left to right */
  const P = {
    /* open stair landings where the wings meet: you can see through them */
    O: (k, a, w) => { if(!V.interior)k.B(a + w / 2, F1 / 2 - 0.1, -0.15, w, F1 - 0.2, 0.3, GREY, pl); for (let i = 0; i < N; i++) { const y = F1 + i * FH; k.B(a + w / 2, y - 0.17, -0.72, w, 0.34, 1.44, SLAB); rail(k, a, a + w, y, -0.08); } k.B(a + w / 2, H - 0.35, -0.72, w, 1.1, 1.44, CREAM, pl); for (const s of [0.05, w - 0.05]) k.B(a + s, (F1 + H) / 2, -0.72, 0.1, H - F1, 1.44, CREAM, pl); },
    K: (k, a, w) => { k.B(a + w / 2, H / 2, -0.15, w, H, 0.3, CREAM, pl); },
    G: (k, a, w) => blind(k, a, a + w),
    /* balconies with a stepped red screen: three strips, shifted one strip at the fifth floor */
    S: (k, a, w, dir = 1) => {
      const f = w / 8.15, U = (u) => a + (dir > 0 ? u : 8.15 - u) * f, R = (p, q) => [Math.min(U(p), U(q)), Math.max(U(p), U(q))], mid = F1 + 4 * FH; shaft(k, a + 0.1, a + w - 0.1); fin(k, U(0.15)); fin(k, U(8), 0.28);
      const lo = R(2.97, 7.25), hi = R(1.55, 5.83); screen(k, ...lo, F1 - 0.35, mid - 0.35); screen(k, ...hi, mid - 0.35, H + 0.25); k.B(U(7.75), (F1 + TOP) / 2, -D + 0.25, 0.3, TOP - F1, 0.7, DARK, pl);
      for (let i = 0; i < N; i++) { const y = F1 + i * FH; door(k, U(1.55), y, -D + 0.03); door(k, U(5.6), y, -D + 0.03); const o = i < 4 ? [R(0.3, 2.97), R(7.25, 7.86)] : [R(0.3, 1.55), R(5.83, 7.86)]; for (const q of o) rail(k, ...q, y, -0.06); if (i % 2 === 0 || rn() < 0.4) K.acUnit(k, U(3.3), y + 2.35, -D + 0.24); }
      if (k.yard) { // north wing, courtyard side: a grey outer end, a louvre, then glazed doors towards the middle
        const o = (u) => a + (k.yard === 1 ? u : w - u), Z = (p, q) => [Math.min(o(p), o(q)), Math.max(o(p), o(q))]; k.yard = 2; k.B(...((q) => [(q[0] + q[1]) / 2, F1 / 2, -0.25, q[1] - q[0]])(Z(0, 3.2)), F1, 0.5, GREY, pl); k.B(...((q) => [(q[0] + q[1]) / 2, F1 / 2, -0.42, q[1] - q[0]])(Z(3.2, w)), F1, 0.24, CREAM, pl); louvre(k, ...Z(3.5, 4.5), 0.3, 3.5, -0.28); win(k, ...Z(4.8, w - 0.3), 0.08, 3.5, -0.28, 3); return; }
      k.B(a + w / 2, F1 / 2, -0.42, w, F1, 0.24, CREAM, pl); const c = rn() < 0.7 ? '#c08a2e' : null; win(k, ...R(0.32, 2.66), 0.45, 3.36, -0.28, 3, c); louvre(k, ...R(3.08, 4.24), 0.45, 3.36, -0.28); win(k, ...R(4.56, 7.38), 0.45, 3.36, -0.28, 3, c);
    },
    /* cream wall with two columns of deep-set balconies */
    C: (k, a, w) => {
      const o = [[0.1, 0.4], [0.56, 0.9]].map((q) => q.map((v) => a + v * w)); shaft(k, a, a + w, 0); let p = a; for (const [q, r] of [...o, [a + w, 0]]) { if (q > p) k.B((p + q) / 2, (F1 + H) / 2, -D / 2, q - p, H - F1, D, CREAM, pl); p = r; }
      for (const [q, r] of o) for (let i = 0; i < N; i++) { const y = F1 + i * FH; k.B((q + r) / 2, y - 0.3, -D / 2, r - q, 0.6, D, SLAB); door(k, (q + r) / 2, y, -D + 0.03, Math.min(2.1, r - q - 0.3)); rail(k, q, r, y, -0.1); } for (const [q, r] of o) k.B((q + r) / 2, (TOP + H) / 2 - 0.3, -D / 2, r - q, H - TOP + 0.6, D, CREAM, pl);
      k.B(a + w / 2, F1 / 2, -0.2, w, F1, 0.3, CREAM, pl); win(k, a + w * 0.08, a + w * 0.45, 0.45, 3.36, -0.03, 3); win(k, a + w * 0.55, a + w * 0.92, 0.45, 3.36, -0.03, 3);
    },
    /* the grey end wall with its red strip over a slim slot */
    E: (k, a, w) => { const u0 = a + w * 0.418, u1 = a + w * 0.578; blind(k, a, u0); blind(k, u1, a + w - 0.35); fin(k, a + w - 0.17, 0.34); shaft(k, u0, u1); if (V.bare && w > 11) for (let i = 0; i < N; i++) { const y = F1 + i * FH; rail(k, u0, u1, y, -0.06); k.B(u0 + 0.45, y + 1.1, -D + 0.04, 0.8, 2.2, 0.06, '#a5502b'); } else screen(k, u0, u1, F1 - 0.35, H + 0.2, 0.1, 2); win(k, u0, u1, 0.1, F1 - 0.4, -0.3, 2); },
    /* grey side wall: a stack of open landings and a column of tall windows near one end */
    L: (k, a, w) => {
      const q = [a + w * 0.055, a + w * 0.2, a + w * 0.245, a + w * 0.335]; blind(k, a, q[0]); blind(k, q[1], q[2]); blind(k, q[3], a + w); blind(k, q[0], q[1], GREY, 0, F1); blind(k, q[2], q[3], GREY, 0, F1); shaft(k, q[2], q[3]); for (let i = 0; i < N; i++) { const y = F1 + i * FH; rail(k, q[2], q[3], y, -0.08); k.B((q[0] + q[1]) / 2, y - 0.25, -0.15, q[1] - q[0], 0.7, 0.3, GREY, pl); win(k, q[0], q[1], y + 0.1, y + FH - 0.6, -0.15, 2); } k.B((q[0] + q[1]) / 2, (TOP + H) / 2 - 0.3, -0.15, q[1] - q[0], H - TOP + 0.6, 0.3, GREY, pl);
    },
  };
  /* a lounge box that sticks out over the courtyard, with a railed terrace on its roof */
  const lounge = (k, u, lvl, c = GREY, w = 8) => {
    const y = F1 + lvl * FH, d = 2.2, t = y + FH + 0.15, a = u - w / 2, b = u + w / 2; k.B(u, y - 0.15, d / 2, w, 0.3, d, c, pl); k.B(u, y + FH - 0.05, d / 2, w, 0.4, d, c, pl); for (const s of [-1, 1]) k.B(u + s * (w / 2 - 0.12), y + FH / 2, d / 2, 0.24, FH + 0.3, d, c, pl);
    win(k, a + 0.24, b - 0.24, y + 0.1, y + FH - 0.3, d - 0.2, 7, null, 2); k.B(u, y + 1.5, d - 0.16, w - 0.6, 1.9, 0.01, ['#a9bf4a', '#c98a3e'][lvl % 2 ? 1 : 0], { k: 'b' });
    rail(k, a, b, t, d - 0.06); for (const s of [a + 0.05, b - 0.05]) { k.B(s, t + 1.08, d / 2, 0.06, 0.06, d, IRON); for (let v = 0.15; v < d; v += 0.15) k.B(s, t + 0.55, v, 0.022, 1.05, 0.022, IRON, s1); } K.acUnit(k, u + w * 0.28, t + 0.45, 0.35);
  };

  /* walls all round. Key = index of the outline's side; the last piece fills what is left */
  const A = 8.15, plan = { 0: ['E'], 1: ['S1', 'C', 'S1', 'C', 'S-1', 'C', 'S1', 'G'], 4: ['S1', 'S-1'], 5: ['S1', 'C', 'S-1', 'C', 'G'], 2: ['O'], 16: ['O'], 7: ['L'], 8: ['S1', 'S-1'], 9: ['G5.6', 'C', 'S1', 'S-1', 'S1', 'C'], 13: ['E'], 14: ['S1', 'C', 'C', 'S-1'], 18: ['E'], 19: ['G3', 'S1', 'S-1', 'S1', 'S-1', 'S1', 'K3', 'C', 'S-1', 'G'] }; // west wall, north to south: a row of screens, a blank cream strip, balconies, a screen (Neeram walk-round video)
  const area = OUT.reduce((s, a, i) => { const b = OUT[(i + 1) % OUT.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  const face = (i) => { const a = OUT[i], b = OUT[(i + 1) % OUT.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.sign(area), n = [(t * (b[1] - a[1])) / L, (-t * (b[0] - a[0])) / L], u = [n[1], -n[0]], from = (b[0] - a[0]) * u[0] + (b[1] - a[1]) * u[1] > 0 ? a : b; return { k: at(from, Math.atan2(-n[0], n[1])), L }; };
  OUT.forEach((_, i) => {
    const { k, L } = face(i);
    // Keep the outer bays above both links. Cut the walls and glazing only
    // at the ground-level west and east passages into the entrance hall.
    if(V.interior && (i===1||i===7)){
      const emit=k.B, mid=(376.2-k.Q(0,0)[1])/Math.sin(k.th);
      k.B=(u,y,v,w,h,d,...args)=>{
        const a=u-w/2,b=u+w/2,l=mid-1.14,r=mid+1.14;
        if(y-h/2>=3.04||a>=r||b<=l)return emit(u,y,v,w,h,d,...args);
        if(a<l)emit((a+l)/2,y,v,l-a,h,d,...args);
        if(b>r)emit((b+r)/2,y,v,b-r,h,d,...args);
        const top=y+h/2;
        if(top>3.04)emit((Math.max(l,a)+Math.min(r,b))/2,(3.04+top)/2,v,Math.min(r,b)-Math.max(l,a),top-3.04,d,...args);
      };
    }
    const L0 = plan[i] || ['G']; if (i === 4) k.yard = 1; if (L0.length === 1) return P[L0[0][0]](k, 0, L); const fix = L0.map((q) => (/^[GK]\d/.test(q) ? +q.slice(1) : q === 'G' ? 0 : A)), tot = fix.reduce((a, b) => a + b, 0), hasG = L0.at(-1) === 'G', sc2 = hasG && tot <= L ? 1 : L / tot; let u = 0;
    L0.forEach((q, j) => { const w = q === 'G' ? L - u : fix[j] * sc2; if (w > 0.03) P[q[0]](k, u, w, q[0] === 'S' ? +q.slice(1) : 0); u += w; });
  });
  // two stacks a wing, one floor out of step: west near the hall on 2, 4, 6, 8 and far on 1, 3, 5, 7; east the other way round (Neeram and Dhriti courtyard photos)
  { let n = 0; for (const [f, u, l0] of [[1, 28.5, 1], [1, 45, 0], [5, 12.3, 1], [5, 28.5, 0]]) { for (let l = l0; l < N; l += 2) lounge(face(f).k, u, l, V.box ? V.box[n][l >> 1] : GREY); n++; } }

  /* flat roof with parapet caps, stair heads and the steel water tanks seen from above */
  const flat = (p, y, c) => { const g = new T.ShapeGeometry(new T.Shape(p.map(W2).map((q) => new T.Vector2(q[0], -q[1])))); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return K.put(g, pieces({ color: c, roughness: 0.9, side: T.DoubleSide }), 'agira_roof'); };
  flat(OUT, TOP + 0.35, '#b9b1a0'); OUT.forEach((_, i) => { const { k, L } = face(i); k.B(L / 2, H + 0.05, -0.16, L + 0.1, 0.12, 0.46, i === 0 || i === 7 || i === 18 ? GREY : '#d8d2bd'); k.B(L / 2, (TOP + 0.35 + H) / 2, -0.32, L, H - TOP - 0.35, 0.06, '#c9c2ac'); });
  const tanks = (x, z, th, n) => { const k = at([x, z], th); k.B(0, TOP + 2.2, 0, 6, 3.8, 8.4, GREY, pl); for (let i = 0; i < n; i++) { const u = i % 2 ? 1.4 : -1.4, v = -2.6 + Math.floor(i / 2) * 2.6; k.C(u, TOP + 5.1, v, 1.08, 1.9, '#d9dcdd'); k.C(u, TOP + 6.15, v, 0.5, 0.2, '#c3c7c9'); } };
  tanks(-476.8, 318, 0.1, 6); tanks(-483, 361.5, 0.1, 6); tanks(-445.3, 322.6, 0, 6);
  if(!V.interior)solid(OUT, H);

  /* entrance hall: a grey frame that funnels in to the glass, with a lobby you can walk through */
  const k = at([-470, 381.9]), W = 14.5, HE = 12.7, gz = -3.5, FL = 0.33, m = K.put, grey = () => pieces({ color: GREY, roughness: 0.85, side: T.DoubleSide });
  const quad = (L, col) => { const p = [], ix = []; L.forEach((q, i) => { q.forEach(([u, y, v]) => { const g = k.Q(u, v); p.push(g[0], y, g[1]); }); const o = i * 4; ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); const mt = grey(); if (col) mt.color.set(col); m(g, mt, 'agira_frame'); };
  const a = 0.78, b = 2.36, c = W - 0.78, d = 12.55, t1 = 12, t2 = 10.55; // front opening a..c, glass opening b..d
  quad([[[0, 0, 0], [a, 0, 0], [a, t1, 0], [0, HE, 0]], [[c, 0, 0], [W, 0, 0], [W, HE, 0], [c, t1, 0]], [[0, HE, 0], [a, t1, 0], [c, t1, 0], [W, HE, 0]], [[a, 0, 0], [b, 0, gz], [b, t2, gz], [a, t1, 0]], [[d, 0, gz], [c, 0, 0], [c, t1, 0], [d, t2, gz]]]); quad([[[a, t1, 0], [b, t2, gz], [d, t2, gz], [c, t1, 0]]], '#6f767e');
  for (const s of [0, 1]) { const u = s ? W - 0.05 : 0.05; k.B(u, HE / 2, -8, 0.1, HE, 16, GREY, pl); for (const y of [F1, F1 - 0.42, F1 + FH, F1 + FH - 0.42, 10.4]) k.B(s ? W : 0, y, -8, 0.05, 0.03, 15.9, '#5d636a'); for (const y of [3.05, 6.1, 9.15]) k.B(s ? W - a / 2 : a / 2, y, 0.004, a, 0.03, 0.05, '#5d636a'); }
  k.B(W / 2, HE - 0.1, -8, W, 0.2, 15.98, '#a7a294'); for (const v of [-0.15, -15.85]) k.B(W / 2, HE + 0.2, v, W, 0.5, 0.3, GREY, pl); 
  k.B(7.41, 5.85, gz + 0.35, 0.77, 11.7, 0.9, GREY, pl);
  for (const [g0, side] of [[b, 0], [7.8, 1]]) {
    const g1 = side ? d : 7.02, w = g1 - g0, n = 5, e = w / n; const rows = [[FL, 2.54, 'gl', '#aebdc2'], [2.54, 3.31, 'g', '#1c2326'], [3.31, 4.18, 'b', '#d9dfcd'], [4.18, 6.32, 'g', '#2b343a'], [6.32, 7.43, 'b', '#d5dccb'], [7.43, 8.38, 'b', '#a9c3cf'], [8.38, t2, 'g', '#46545d']];
    for (const [y0, y1, kind, col] of rows) { const open = side && kind === 'gl'; const x0 = open ? g0 + 2 * e : g0; k.B((x0 + g1) / 2, (y0 + y1) / 2, gz, g1 - x0, y1 - y0, 0.05, col, { k: kind }); k.B((g0 + g1) / 2, y1, gz + 0.05, w, 0.07, 0.08, WHITE); }
    for (let i = 0; i <= n; i++) { const low = side && i === 1 ? 2.54 : FL; k.B(g0 + i * e, (low + t2) / 2, gz + 0.05, 0.07, t2 - low, 0.08, WHITE); } if (side) for (const [u, r] of [[g0 + 0.06, 1.25], [g0 + 2 * e - 0.06, -1.25]]) { const x = u + (Math.cos(r) * e * (r > 0 ? 1 : -1)) / 2, z = gz - (Math.abs(Math.sin(r)) * e) / 2; k.B(x, 1.43, z, e, 2.2, 0.04, '#aebdc2', { k: 'gl', ry: r > 0 ? r : r }); k.B(x, 1.35, z + 0.05, 0.03, 0.9, 0.03, '#c9ccce', { s: 1 }); }
  }
  /* black granite platform, steps and planters */
  const gr = { k: 'gr' }; k.B(W / 2, FL / 2, -1.6, W - 0.1, FL, 3.9, GRAN, gr); k.B(8.3, 0.08, 0.95, 6.2, 0.165, 1.4, GRAN, gr); k.B(8.3, 0.245, 0.6, 6.2, 0.165, 0.7, GRAN, gr); floor(k, 5.2, 11.4, 0.95, 1.65, 0.165); floor(k, 5.2, 11.4, 0.3, 0.95, FL);
  for (const [u, w] of [[2.9, 4.2], [13, 3]]) { k.B(u, 0.22, 0.8, w, 0.44, 1.1, GRAN, gr); K.hedge(...k.Q(u, 0.8), w - 0.3, 0.42, 0.75, 0, 0.42); k.S(u, 0.8, w, 1.1, 0.9); }
  /* lobby: two storeys high under a deep cream grid, two tiers of glass on the courtyard side */
  const CR = '#efe9d8', bb = { k: 'b' }; floor(k, 0.2, W - 0.2, -15.9, 0.3, FL); k.B(W / 2, FL - 0.02, -9.7, W - 0.2, 0.04, 12.4, '#dcd9d0', bb); k.B(W / 2, 7.2, -9.75, W - 0.2, 0.16, 12.5, CR, bb);
  for (let i = 0; i < 6; i++) k.B(0.5 + i * 2.7, 6.68, -9.75, 0.42, 0.9, 12.3, CR, bb); for (let i = 0; i < 6; i++) k.B(W / 2, 6.68, -4.1 - i * 2.3, W - 0.4, 0.9, 0.42, CR, bb);
  for (const s of [0, 1]) { const x = s ? W - 0.2 : 0.2, d = s ? -1 : 1; if(V.interior){
      k.B(x,3.7,-11.275,.1,6.9,9.15,CR,bb);
      k.B(x,3.7,-4.125,.1,6.9,1.15,CR,bb);
      k.B(x,5,-5.7,.1,4.3,2,CR,bb);
      for(const v of [-6.71,-4.69])k.B(x,1.58,v,.23,2.5,.092,WHITE);
      k.B(x,2.847,-5.7,.23,.08,2.1,WHITE);
      k.S(x,-11.275,.14,9.15,6);k.S(x,-4.125,.14,1.15,6);
    }else k.B(x, 3.7, -9.7, 0.1, 6.9, 12.3, CR, bb); for (const v of V.interior?[-7.35,-11]:[-6.4,-11]) k.B(x + d * 0.35, 3.7, v, 0.6, 6.9, 0.9, CR, bb); k.B(x + d * 0.2, 4, -9.7, 0.4, 0.8, 12.2, CR, bb); k.B(x + d * 0.12, FL + 1.15, -8.7, 0.06, 2.3, 1.9, '#aebdc2', { k: 'gl' }); for (const v of [-9.65, -8.7, -7.75]) k.B(x + d * 0.14, FL + 1.15, v, 0.08, 2.3, 0.07, WHITE); k.B(x + d * 0.14, FL + 2.3, -8.7, 0.08, 0.08, 1.97, WHITE); }
  for (const v of [-6.4, -9.9, -13.2]) { k.B(W / 2, 5.75, v, 5.2, 0.07, 0.1, '#fff4df', { k: 'e' }); for (const s of [-2.4, 2.4]) k.B(W / 2 + s, 6.3, v, 0.015, 1.1, 0.015, '#8a8a86', s1); }
  foyer(k,FL,V.name,V.scr||'#723635');
  out.places.push({n:V.name+' · Lobby',c:[-461.38,376.52],go:[[-461.38,376.52],[-466,371],1.87],y:FL,key:1});
  const b0 = at([-470, 365.9]), RB = [[0.9, 6.85], [7.65, 13.6]];
  k.B(W / 2, 3.95, -15.85, W - 0.2, 0.9, 0.3, CR, pl); k.B(W / 2, (6.2 + HE) / 2, -15.8, W, HE - 6.2, 0.3, CREAM, pl); for (const [u, w] of [[0.45, 0.9], [W - 0.45, 0.9], [7.25, 0.8]]) k.B(u, HE / 2, -16.05, w, HE, 0.7, GREY, pl); k.B(W / 2, HE - 0.15, -16.05, W, 1.1, 0.7, GREY, pl);
  for (const [q, r] of RB) { const e = (r - q) / 6, op = q > 7; for (const [y0, y1, a0] of [[FL, 3.5, op ? q + 2 * e : q], [4.4, 6.2, q]]) { k.B((a0 + r) / 2, (y0 + y1) / 2, -15.9, r - a0, y1 - y0, 0.05, '#aebdc2', { k: 'gl' }); for (let i = 0; i <= 6; i++) if (q + i * e > a0 - 0.01 || i === 0) k.B(q + i * e, (y0 + y1) / 2, -15.85, 0.07, y1 - y0, 0.08, WHITE); for (const y of [y0, y1]) k.B((a0 + r) / 2, y, -15.85, r - a0, 0.07, 0.08, WHITE); } k.B((q + r) / 2, 2.75, -15.85, r - q, 0.07, 0.08, WHITE); louvre(k, q + 2.3, r - 2.3, 7.4, 11.8, -16); }
  const kr = at([-455.5, 365.5], Math.PI); for (const [u0, u1, lo] of [[0.95, 3.1, 0.35], [4.3, 5.4, 4.2], [7.75, 10, 0.35], [11.2, 13.5, 0.35]]) screen(kr, u0, u1, lo, HE - 0.7, 0.1, 3); void b0;
  const sofa = (u, v, w, c) => { k.B(u, FL + 0.24, v, w, 0.44, 0.85, c, pl); k.B(u, FL + 0.62, v - 0.34, w, 0.5, 0.2, c, pl); for (const s of [-1, 1]) k.B(u + (s * w) / 2, FL + 0.38, v, 0.18, 0.62, 0.85, c, pl); k.S(u, v, w, 0.9, 1); }; sofa(4.2, -14.6, 2.2, '#57151d'); sofa(11.4, -14.6, 2.2, '#57151d'); sofa(13.1, -13.2, 1.3, '#6f7476');
  for (const [u, v, w] of [[4.2, -13.4, 3.6], [11.6, -13.2, 1.4], [2, -11.9, 1.5]]) { k.B(u, FL + 0.28, v, w, 0.44, 0.75, '#eceae4', pl); k.B(u, FL + 0.03, v, w - 0.1, 0.06, 0.65, '#1b1c1e'); k.S(u, v, w, 0.8, 1); }
  k.B(13.5, FL + 0.95, -11.9, 0.55, 1.9, 1.5, '#1f7a4c', pl); for (let i = 1; i < 4; i++) k.B(13.2, FL + i * 0.48, -11.9, 0.02, 0.02, 1.48, '#135536'); for (const v of [-12.15, -11.65]) k.B(13.2, FL + 0.95, v, 0.02, 1.86, 0.02, '#135536'); k.S(13.5, -11.9, 0.7, 1.6, 2); k.B(0.95, FL + 1.6, -11, 0.05, 0.9, 1.3, '#20302c'); for (const [u, v] of [[1.3, -12.9], [1.4, -7.3], [6.6, -15.2], [13, -15.3]]) K.pot(k, u, v, FL, 1.25, '#b5202a');
  if (V.door) for (const u of [3.9, 10.9]) k.T(V.door, u, 2.9, gz + 0.09, 1.3, 0.26, { wt: 700, fg: '#c9a040' });
  for (const [u, w] of [[3.95, 7.5], [11.95, 4.5]]) k.S(u, -15.9, w, 0.4, 3);
  if(!V.interior){k.S(0.1, -8, 0.2, 16, 9); k.S(W - 0.1, -8, 0.2, 16, 9);} k.S(1.3, -1.7, 2.1, 3.4, 9); k.S(13.4, -1.7, 1.9, 3.4, 9); k.S(5.05, gz, 5.4, 0.15, 9); k.S(11.1, gz, 2.8, 0.15, 9);

  /* the red-screened walkways that tie the hall to both wings */
  for (const [x0, x1, z] of [[-475, -470, 379.2], [-455.5, -450.9, 377.8]]) { const q = at([x0, z]), w = x1 - x0; screen(q, 0, w, 0.3, 10.4, 0, 3); for (let i = 0; i < 3; i++) { const y = i ? F1 + (i - 1) * FH : 0.15; q.B(w / 2, y - 0.1, -2, w, 0.25, 3.4, SLAB); if (i) { rail(q, 0, w, y, -0.35); rail(q, 0, w, y, -3.6); } } q.B(w / 2, 10.3, -2, w, 0.2, 3.6, SLAB); if(V.interior){
      floor(q,-.9,w+.75,-3.65,-.34,.176);
    }else q.S(w / 2, -1.8, w, 3.8, 9); }

  /* name stone, flag pole, forecourt */
  if (V.slab) { const s = at([-446.5, 385.6]); s.B(0, 1.05, 0, 1.5, 2.1, 0.35, V.slab === 1 ? '#8b8f92' : '#3a3d40', pl); s.S(0, 0, 1.5, 0.5, 2); s.T(V.name, 0, 1.35, 0.185, 0.95, 0.42, { wt: 600, bg: '#1d1f21', fg: '#ecebe6' }); }
  else {
    const s = at([-462.75, 394.5], -0.12); s.B(0, 0.31, 0, 2.75, 0.62, 0.62, '#17191b', gr); s.B(0, 1.32, 0, 2.6, 1.42, 0.3, '#33363a', gr); s.S(0, 0, 2.7, 0.6, 2); for (const u of [-1.75, 1.78]) for (const [y, r] of [[0.55, 0.52], [1.15, 0.46], [1.6, 0.34]]) K.ball(...[s.Q(u, 0)[0], y, s.Q(u, 0)[1]], r, r * 0.95);
    s.T(V.pa, 0, 1.76, 0.16, 1.7, 0.34, { wt: 400, sz: 0.8, fg: '#e9e9e6' }); s.T(V.name, 0, 1.34, 0.16, 2.1, 0.46, { wt: 600, sz: 0.86, fg: '#f4f4f1' }); if (!V.pole) s.T('', -0.3, 1.6, 0.165, 0.14, 0.2, { draw: (g, w, h) => { g.fillStyle = '#e9b9a4'; g.beginPath(); g.moveTo(w * 0.55, 0); g.bezierCurveTo(w * 1.1, h * 0.5, w * 0.95, h, w * 0.5, h); g.bezierCurveTo(0, h, 0, h * 0.55, w * 0.55, 0); g.fill(); } });
    s.T(V.hi, -0.86, 0.86, 0.16, 0.42, 0.2, { wt: 600, sz: 0.8, bg: V.pole ? '#1d1f21' : '#4a3a30' }); if (V.tag) s.T(V.tag, 0.42, 0.86, 0.16, 1.4, 0.2, { wt: 700, sz: 0.62, bg: V.pole ? '#1d1f21' : '#4c4f1c', fg: '#f5f1c8' });
    const p = V.pole ? at([-462.7, 400]) : s, [u, v] = V.pole ? [0, 0] : [-4.9, -2.2]; if (V.pole) p.C(0, 0.08, 0, 1.5, 0.16, '#c9c6bc'); p.C(u, 0.16, v, 0.75, 0.32, '#e8e6df'); p.C(u, 0.42, v, 0.42, 0.24, '#e8e6df'); p.C(u, 4, v, 0.05, 7.4, '#eceded'); p.C(u, 7.75, v, 0.09, 0.12, '#c9a24a'); p.S(u, v, 0.8, 0.8, 1);
  }
  if (V.benches) for (const x of [-480, -472.5, -455, -449.5, -441]) { const q = at([x, 393.6]); q.B(0, 0.44, 0, 1.7, 0.05, 0.42, '#1f4a3a'); q.B(0, 0.8, -0.24, 1.7, 0.4, 0.05, '#1f4a3a', { rx: -0.15 }); for (const a of [-0.75, 0.75]) q.B(a, 0.3, 0, 0.06, 0.6, 0.46, '#183a2e'); q.S(0, 0, 1.7, 0.5, 1); }
  const g = at([-461.5, 388.4]); g.B(0, 0.01, 0, 77, 0.02, 8.9, '#a9a69d', { k: 'pv' }); g.B(-13.6 + 5.1, 0.006, -7, 5, 0.02, 9, '#a9a69d', { k: 'pv' }); g.B(8.3, 0.006, -7, 4.6, 0.02, 9, '#a9a69d', { k: 'pv' });
  const kerb = (x0, x1, z) => { const n = Math.round((x1 - x0) / 0.9), w = (x1 - x0) / n; for (let i = 0; i < n; i++) box(x0 + (i + 0.5) * w, 0.11, z, w - 0.01, 0.24, 0.16, i % 2 ? '#1b1c1e' : '#e6e4dd'); }; kerb(-450.6, -433.5, 383.4); kerb(-489, -476.2, 386.2); kerb(-499.5, -423.5, 392.95);
  hg(-442, 382.2, 16.4, 0.62, 1.5, 0); hg(-483, 385.1, 12, 0.6, 1.2, 0.1 * -1);
  for (let i = 0; i < 26; i++) { const x = -495 + rn() * 66, z = 393.6 + rn() * 0.8; if (Math.abs(x + 463) > 2.4) bl(x, 0.16, z, 0.2 + rn() * 0.12, 0.2); }
  if (V.palms) out.palms.push([-454.2, 393.9, 7.2], [-449.6, 395, 8.4], [-479.5, 395.4, 7.6], [-441, 396, 7.4]); (out.trees2 ||= []).push([-469.8, 395.2, 0.62, 0.95], [-457.4, 395.8, 0.6, 1], [-487, 397, 1.5, 1.4], [-433, 399, 1.6, 1.4]);
  K.car(at([-429, 372]), 0, 0, 1.62, V.cars?.[0] || '#3a3e43'); K.car(at([-429, 365]), 0, 0, 1.55, V.cars?.[1] || '#e8eaea');

  /* courtyard: pale paving, kerbed beds of low plants, and the fountain with its jets */
  const y0 = at([-460.9, 348]); y0.B(0, 0.008, 0, 23.6, 0.02, 36.6, '#ebe9e1', { k: 'pv' });
  const KB = '#4f5a55', shape = (x, z, rx, rz, t0, n = 30) => Array.from({ length: n }, (_, i) => { const t = -(i / n) * 6.2832, e = 1 - 0.2 * Math.cos(t - t0); return [x + Math.cos(t) * rx * e, z + Math.sin(t) * rz * e]; });
  const ring = (q, h, w, col) => q.forEach((a, i) => { const b = q[(i + 1) % q.length]; box((a[0] + b[0]) / 2, h / 2, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.06, h, w, col, -Math.atan2(b[1] - a[1], b[0] - a[0]), { k: 'gr' }); });
  const bed = (x, z, rx, rz, t, tall) => { const q = shape(x, z, rx, rz, t); ring(q, 0.42, 0.34, KB); if (tall) ring(q.slice(0, 9), 0.78, 0.5, KB); solid(q, 1); const n = Math.round(rx * rz * 7); for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / n) * 0.72; bl(x + Math.cos(a) * rx * r, 0.4 + rn() * 0.06, z + Math.sin(a) * rz * r, 0.3 + rn() * 0.14, 0.13 + rn() * 0.1); } pool(shape(x, z, rx * 0.94, rz * 0.94, t), 0.3, '#4a3b2c'); };
  for (const q of [[-462.7, 363.8, 4.6, 1.2, 1.57], [-456, 357.4, 1.9, 1.7, 3.6, 1], [-463.6, 356.4, 1.3, 2, 1.57], [-450.2, 349.5, 1.2, 4, 3.14], [-470, 348.5, 1.4, 4.4, 0], [-455.2, 338.6, 1.5, 3.4, 1.9, 1], [-464.2, 337.6, 2.3, 3.1, 1.2], [-450.6, 332.6, 1.5, 2, 3.9], [-467.4, 332.4, 1.5, 1.7, 5.5]]) bed(...q);
  if (V.dry) bed(-460, 347, 2.6, 3.2, 4); else {
    const q = shape(-460, 347, 3.5, 4.3, 4); ring(q, 0.5, 0.5, GRAN); pool(shape(-460, 347, 3.3, 4.1, 4), 0.36, '#3f5560'); solid(q, 1);
    for (let i = 0; i < 6; i++) { const t = i * 1.257, x = -460 + (i < 5 ? Math.cos(t) * 1.7 : 0), z = 347 + (i < 5 ? Math.sin(t) * 2.2 : 0); for (let j = 0; j < 14; j++) { const h = 0.25 + rn() * 0.5, r = (0.9 - h) * 0.25, t2 = rn() * 6.28; box(x + Math.cos(t2) * r, 0.36 + h / 2, z + Math.sin(t2) * r, 0.045, h, 0.045, '#eef6f8', t2, { k: 'c', rz: (rn() - 0.5) * 0.25 }); } box(x, 0.375, z, 0.9, 0.02, 0.9, '#e3eef0', 0, { k: 'c' }); }
  }
  if (V.lawn) (out.noTrees ||= []).push([[-488, 393], [-437, 393], [-443, 428], [-482, 428]]);
  (out.keep ||= []).push([[-502, 383], [-421, 383], [-421, 393], [-502, 393]], [[-470, 330], [-449, 330], [-449, 368], [-470, 368]]);
  out.places.push({ n: V.title || V.name, c: [-462, 388], go: [[-464.2, 401.7], [-462.3, 381.8], 6.4], key: 1 }, { n: V.name + ' courtyard', c: [-459, 350], go: [[-461.5, 364], [-458.6, 340], 4.4], key: 1 });

  /* the screens, once all pieces are known */
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#000'; for (let r = 0; r < 4; r++) for (let c2 = -1; c2 < 4; c2++) { const X = c2 * 85.33 + (r % 2 ? 42.7 : 0) + 11, Y = r * 64 + 13; x.beginPath(); x.moveTo(X, Y + 5); x.quadraticCurveTo(X + 32, Y - 9, X + 64, Y + 5); x.lineTo(X + 55, Y + 37); x.quadraticCurveTo(X + 32, Y + 27, X + 9, Y + 37); x.closePath(); x.fill(); }
  const tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 8; const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(S.p, 3)); ge.setAttribute('normal', new T.Float32BufferAttribute(S.n, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(S.u, 2)); ge.setIndex(S.i);
  const o = K.put(ge, pieces({ color: RED, alphaMap: tx, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.6 }, 'agscr'), 'agira_screens'); o.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: tx, alphaTest: 0.5, side: T.DoubleSide }); void sc;
}
