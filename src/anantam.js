// Anantam Hall (Hostel M): L-shaped towers round a raised garden deck.
// Look: the 2025 walk-through in docs/references/anantam-hall. Layout and heights: the architects' plan, sections and 3D view, fitted to the mapped outlines (about 2 m off on average).
// Guessed: the deck west of the centre tower, the back walls of the two western towers, which tower is Block B, room layouts behind the screens.
import * as T from 'three';
import { inside, edgeDist } from './geometry.js';
import { pieces } from './shaders.js';
const FH = 3.28, DK = 6.56, SO = 11.95, SL = 13.1, TOP = 31.4, RED = '#8f302a', RED2 = '#7a2823', CON = '#a09a90', CON2 = '#8b867d', PAV = '#a3a19b', FR = '#d9d9d4', IRON = '#5b1f1c';
/* corners: A, B on the straight side (narrow end first), C, D round the cut corner, E back at the narrow end */
import { towers as TW } from './hostelPlan.js';
import {tableSetting,weights} from './hostelAmenities.js';
/* a point of the architects' plan (pixels) in campus metres */
const P = (x, y) => { const s = 0.17332, c = 0.99998, n = 0.005864, dx = x - 53, dy = y - 64; return [-917.4 + s * (c * dx - n * dy), 153.3 + s * (n * dx + c * dy)]; };
const poly = (...q) => q.map((v) => P(...v)), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], mid = (p) => p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]);
export const ANANTAM = [6, 9, 16, 17, 21, 22];

export function buildAnantam(api, K) {
  const { at, box, out } = api; let sd = 6311; const rn = () => ((sd = (sd * 48271) % 2147483647) / 2147483647), pl = { k: 'pl' }, gr = { k: 'gr' }, s1 = { s: 1 };
  const zone = { x0: -912, x1: -728, z0: 144, z1: 288, floors: [], solids: [] }; (out.zones ||= []).push(zone);
  const floor = (p, h, holes) => zone.floors.push({ p, h, holes }), solid = (p, y0, y1) => { const c = mid(p); zone.solids.push({ p, y0, y1, x: c[0], z: c[1], r: Math.max(...p.map((q) => Math.hypot(q[0] - c[0], q[1] - c[1]))) + 0.6 }); }, rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const post = (x, z, w, d, y0, y1) => solid(rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2), y0, y1);

  /* quads gathered per material: u, v in metres */
  const Q = {}, quad = (n, k, u0, u1, y0, y1, v, m = 1, my = m) => { if (u1 - u0 < 0.05 || y1 - y0 < 0.05) return; const S = (Q[n] ||= { p: [], n: [], u: [], i: [] }), a = k.Q(u0, v), b = k.Q(u1, v), j = S.p.length / 3; for (const [q, y, u] of [[a, y0, u0], [b, y0, u1], [b, y1, u1], [a, y1, u0]]) { S.p.push(q[0], y, q[1]); S.n.push(-Math.sin(k.th), 0, Math.cos(k.th)); S.u.push(u / m, y / my); } S.i.push(j, j + 1, j + 2, j, j + 2, j + 3); };
  const face = (a, b, ref) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); let n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; if ((ref[0] - a[0]) * n[0] + (ref[1] - a[1]) * n[1] > 0) n = [-n[0], -n[1]]; const rev = (b[0] - a[0]) * n[1] - (b[1] - a[1]) * n[0] < 0; return { k: at(rev ? b : a, Math.atan2(-n[0], n[1])), L, r: (s, t) => (rev ? [L - t, L - s] : [s, t]) }; };
  /* red skin: pressed metal sheet with tall uneven slots, and fins standing off it */
  const skin = (k, u0, u1, y0, y1, step = 1.28, odd = 0) => { quad('slot', k, u0, u1, y0, y1, 0, 1.6); const n = Math.max(1, Math.round((u1 - u0) / step)); for (let i = 0; i <= n; i++) { const o = rn() * (y1===TOP?.085:0), u = u0 + (i * (u1 - u0)) / n, d = (i + odd) % 3 === 0 ? 0.49 : 0.286; k.B(u, (y0 + y1 + o) / 2, d / 2, 0.075, y1 - y0 + o, d, i % 2 ? RED : RED2); }
    // Folded fin returns, inset window bands and panel joints, clipped at the tower openings.
    const m=(u0+u1)/2,w=u1-u0;
    k.B(m,(y0+y1)/2,-.29,w-.03,y1-y0-.08,.045,'#413737');
    for(let level=0;level<10;level++){
      const base=level*FH,lo=Math.max(y0+.06,base+.81),hi=Math.min(y1-.06,base+2.76);
      if(hi>lo)k.B(m,(hi+lo)/2,-.23,w-.06,hi-lo,.045,'#35414a',{k:'g'});
      if(base>y0+.14&&base<y1-.14)k.B(m,base,.022,w,.049,.058,'#622522');
    }
    for(let i=1;i<n;i++){
      const x=u0+i*w/n, d=(i+odd)%3===0?.49:.286;
      k.B(x+.026,(y0+y1)/2,d,.132,y1-y0,.034,i%3?'#9d3a30':'#88322c');
    }
    for (const y of [y0 + 0.05, y1 - 0.05]) k.B((u0 + u1) / 2, y, 0.02, u1 - u0, 0.1, 0.1, RED2); };
  const bars = (k, u0, u1, y0, h = 1.1, v = 0, col = IRON) => { quad('rail', k, u0, u1, y0, y0 + h, v, 1.6, h * 1.0001); k.B((u0 + u1) / 2, y0 + h, v, u1 - u0, 0.07, 0.1, col); };
  const flat = (p, y, mat, holes = [], up = 1, m = 1) => { const s = new T.Shape(p.map((q) => new T.Vector2(q[0], -q[1]))); for (const h of holes) s.holes.push(new T.Path(h.map((q) => new T.Vector2(q[0], -q[1])))); const g = new T.ShapeGeometry(s); g.rotateX(-Math.PI / 2); if (up < 0) { const I = g.index.array; for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.computeVertexNormals(); } g.translate(0, y, 0); const uv = g.attributes.uv, po = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, po.getX(i) / m, po.getZ(i) / m); return K.put(g, mat, 'anantam_flat'); };
  const tex = (w, h, draw, col = 1) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (col) t.colorSpace = T.SRGBColorSpace; return t; };
  const stain = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { const x = rn() * w, y = rn() * h, r = 8 + rn() * w * 0.16; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); q.addColorStop(0, `rgba(${rn() < 0.6 ? '30,26,24' : '235,225,215'},${a * rn()})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } } };
  const concrete = tex(512, 512, (g, w, h) => { g.fillStyle = '#a7a197'; g.fillRect(0, 0, w, h); stain(g, w, h, 70, 0.16); g.strokeStyle = 'rgba(50,46,42,.35)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); } g.fillStyle = 'rgba(40,36,32,.5)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) g.fillRect(i * 128 + 62, j * 128 + 62, 4, 4); });
  const conM = () => pieces({ map: concrete, roughness: 0.88, side: T.DoubleSide }, 'ancon'), con = (k, u0, u1, y0, y1, v = 0) => quad('con', k, u0, u1, y0, y1, v, 4.8);

  /* ---- towers ---- */
  const cores = [], links = [];
  for (const [id, p] of Object.entries(TW)) {
    const [A, B, C, D, E] = p, ref = mid(p), L = Math.hypot(B[0] - A[0], B[1] - A[1]), U = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], s = Math.sign(U[0] * (ref[1] - A[1]) - U[1] * (ref[0] - A[0])), V = [-U[1] * s, U[0] * s], at2 = (u, w) => [A[0] + U[0] * u + V[0] * w, A[1] + U[1] * u + V[1] * w];
    const uc = L * 0.585, un = L * 0.735, nd = 13, du = (q) => (q[0] - A[0]) * U[0] + (q[1] - A[1]) * U[1], dw = (q) => (q[0] - A[0]) * V[0] + (q[1] - A[1]) * V[1];
    const G = mix(E, D, (uc - du(E)) / (du(D) - du(E))); cores.push([A, at2(uc, 0), G, E]);
    const run = (a, b, f) => { const q = face(a, b, ref); f(q.k, q.L, q.r); };
    /* straight side, with the framed opening in front of the gap */
    run(A, B, (k, l, r) => { let [a, b] = r(0, uc); skin(k, a, b, 0.25, SL); skin(k, a, b, SL, TOP, 1.28, 1); [a, b] = r(uc, un); skin(k, a, b, SL, 16.8); skin(k, a, b, 29.6, TOP); for (const u of [a, b]) k.B(u, 23.2, -0.3, 0.14, 12.8, 0.8, RED2); for (const y of [16.8, 29.6]) k.B((a + b) / 2, y, -0.3, b - a, 0.14, 0.8, RED2); [a, b] = r(un, l); skin(k, a, b, SL, TOP); [a, b] = r(uc, l); k.B((a + b) / 2, (SO + SL) / 2, -0.25, b - a, SL - SO, 0.7, '#b9b4aa', pl); });
    for (const [a, b] of [[B, C], [C, D]]) run(a, b, (k, l) => { skin(k, 0, l, SL, TOP); k.B(l / 2, (SO + SL) / 2, -0.25, l + 0.1, SL - SO, 0.7, '#b9b4aa', pl); });
    run(D, G, (k, l) => { skin(k, 0, l, SL, TOP); k.B(l / 2, (SO + SL) / 2, -0.25, l, SL - SO, 0.7, '#b9b4aa', pl); });
    for (const [a, b] of [[G, E], [E, A]]) run(a, b, (k, l) => { skin(k, 0, l, 0.25, SL, 1.28, 1); skin(k, 0, l, SL, TOP); });
    /* gap walls: bare concrete with a grid of windows */
    const gap = (a, b, f) => { const q = face(a, b, f); con(q.k, 0, q.L, SO, TOP - 0.8); const n = Math.max(1, Math.round(q.L / 3.2)), w = q.L / n; for (let y = SL + 0.1; y < TOP - 3; y += FH) for (let i = 0; i < n; i++) { const u = (i + 0.5) * w; q.k.B(u, y + 1.45, 0.03, w * 0.62, 2, 0.06, '#1d2529', { k: 'g' }); q.k.B(u,y+1.45,.084,.065,2.03,.079,'#716c66');
      q.k.B(u,y+1.98,.088,w*.62,.061,.086,'#716c66');
      q.k.B(u,y+.41,.135,w*.68,.09,.31,'#c3b9ac',pl);
      q.k.B(u - w * 0.36, y + 1.45, 0.12, 0.14, 2.4, 0.3, CON); q.k.B(u, y + 2.62, 0.14, w, 0.14, 0.34, CON); if (rn() < 0.35) K.acUnit(q.k, u + w * 0.1, y + 0.1, 0.24); } };
    gap(at2(uc, 0), at2(uc, nd), at2(uc - 5, 5)); gap(at2(uc, nd), at2(un, nd), at2((uc + un) / 2, nd + 5)); gap(at2(un, 0), at2(un, nd), at2(un + 5, 5));
    /* under the hanging end */
    flat([at2(uc, 0), B, C, D, G], SO, conM(), [], -1, 4.8);
    for (let i = 0; i < 5; i++) { const w = 2 + i * 5.9; if (w > dw(D) - 2.2) break; const c = at2(L * 0.8, w), q = at(c, Math.atan2(U[1], U[0])); q.B(0, SO / 2, 0, 5, SO, 0.75, CON, pl); solid([q.Q(-2.5, -0.4), q.Q(2.5, -0.4), q.Q(2.5, 0.4), q.Q(-2.5, 0.4)], 0, SO); if (i % 2) { q.B(0, 0.22, 1.7, 4.4, 0.44, 1.1, CON2, pl); K.hedge(...q.Q(0, 1.7), 4, 0.5, 0.8, -q.th, 0.42); solid([q.Q(-2.2, 1.1), q.Q(2.2, 1.1), q.Q(2.2, 2.3), q.Q(-2.2, 2.3)], 0, 0.9); } }
    // External switchback under the overhang. Match both flights to the actual deck height.
    const patch = (a,b,c,d) => [at2(a,c),at2(b,c),at2(b,d),at2(a,d)];
    const span = (a,b,c,d,y,h,color) => {
      const [x,z]=at2((a+b)/2,(c+d)/2);
      box(x,y-h/2,z,b-a,h,d-c,color,-Math.atan2(U[1],U[0]));
    };
    const start=uc+3.6, stop=start+4.2;
    for(let j=0;j<2;j++) {
      const v=4.2+j*1.5;
      for(let step=0;step<16;step++){
        const a=start+(j?15-step:step)*4.2/16, b=a+4.2/16, y=(j*16+step+1)*DK/32;
        span(a,b,v,v+1.5,y,.18,CON2);
        floor(patch(a-.005,b+.005,v,v+1.5),y);
        const edge=j?v+1.5:v;
        span(a,b,edge-.05,edge+.05,y+1,.98,CON);
      }
    }
    for(const v of [4.2,5.7,7.2])solid(patch(start,stop,v-.04,v+.04),0,DK+1);
    span(stop,stop+1.55,4.2,7.2,DK/2,.2,CON);
    floor(patch(stop,stop+1.55,4.2,7.2),DK/2);
    span(stop+1.5,stop+1.6,4.2,7.2,DK/2+1,1,CON);
    solid(patch(stop+1.5,stop+1.6,4.2,7.2),0,DK);
    const link=patch(uc+.45,start,-3.5,11.5);
    links.push(link);
    span(uc+.45,start,-3.5,11.5,DK,.24,CON);
    span(uc-.05,uc+.45,8.3,11.5,DK,.24,CON);
    floor(link,DK);floor(patch(uc-.1,uc+.5,8.3,11.5),DK);
    for(const [u,a,b] of [[uc+.45,.5,8.3],[start,.5,5.7],[start,7.2,11.5]]){
      span(u-.05,u+.05,a,b,DK+1.05,1.05,RED);
      solid(patch(u-.05,u+.05,a,b),DK,DK+1);
    }
    { const q = at(at2(L * 0.24, dw(E) * 0.45), Math.atan2(U[1], U[0]));  for (let i = 0; i < 9; i++) q.B(-8 + i * 2, TOP - 0.6, 6 * s + (i % 2), 1.1, 1.1, 0.9, '#d3d1ca'); for (let i = 0; i < 4; i++) { const c = at2(L * 0.86, 5 + i * 4.2); box(c[0], TOP - 0.3, c[1], 1.9, 1.8, 1.9, '#d9d8d2', 0, { k: 'c' }); } }
  }

  /* ---- garden deck on columns ---- */
  const deck = [[-889, 152.3], [-770, 152.3], [-732.6, 152.3], [-732.6, 283.6], [-907.6, 283.6], [-907.6, 246.8], [-889, 246.8]];
  const H = [poly([521, 72], [760, 72], [521, 161]), poly([444, 204], [500, 183], [553, 326], [444, 326]), poly([552, 214], [632, 258], [804, 258], [804, 92], [868, 74], [922, 74], [922, 330], [594, 330]), poly([1007, 230], [1106, 230], [1106, 505]), poly([460, 458], [604, 510], [604, 344], [920, 344], [920, 686], [703, 606], [482, 606]), poly([448, 797], [440, 765], [523, 728], [523, 624], [698, 621], [757, 645], [757, 797]), poly([933, 512], [1092, 512], [1108, 570], [1072, 627], [933, 627]), [[-884.5, 155], [-862, 155], [-856, 163], [-860.5, 174], [-884.5, 174]], [[-904.5, 250.5], [-884.6, 250.5], [-884.6, 277], [-893, 280], [-904.5, 273.5]], [[-881, 209], [-859, 207], [-855, 240], [-881, 243]]];
  const red = tex(1024, 1024, (g, w, h) => { g.fillStyle = '#a5574c'; g.fillRect(0, 0, w, h); for (let r = 0; r < 32; r++) for (let c = -1; c < 6; c++) { const x = c * 170.7 + ((r * 67) % 170), v = rn(); g.fillStyle = `rgba(${v < 0.5 ? '70,30,28' : '225,150,135'},${rn() * 0.22})`; g.fillRect(x, r * 32, 169, 31); } stain(g, w, h, 90, 0.3); g.strokeStyle = 'rgba(45,22,20,.6)'; g.lineWidth = 1.6; for (let r = 0; r < 32; r++) { g.beginPath(); g.moveTo(0, r * 32); g.lineTo(w, r * 32); g.stroke(); for (let c = 0; c < 6; c++) { const x = c * 170.7 + ((r * 67) % 170); g.beginPath(); g.moveTo(x, r * 32); g.lineTo(x, r * 32 + 32); g.stroke(); } } });
  const cut = cores.map((c) => { const m = mid(c); return c.map((q) => [m[0] + (q[0] - m[0]) * 0.985, m[1] + (q[1] - m[1]) * 0.985]); });
  const inD = (x, z) => inside(deck, x, z) && !H.some((h) => inside(h, x, z)) && !cores.some((c) => inside(c, x, z));
  const stairHoles = Object.values(TW).map(([a,b,,,e]) => {
    const L = Math.hypot(b[0]-a[0],b[1]-a[1]), c=(b[0]-a[0])/L, s=(b[1]-a[1])/L;
    const sign = Math.sign((e[1]-a[1])*c-(e[0]-a[0])*s);
    return [[9,8.55],[13.75,8.55],[13.75,10.95],[9,10.95]].map(([u,v])=>[a[0]+u*c-v*s*sign,a[1]+u*s+v*c*sign]);
  });
  const holes = [...H,...stairHoles];
  flat(deck, DK, pieces({ map: red, roughness: 0.85 }, 'andeck'), holes, 1, 5.12); flat(deck, DK - 0.55, conM(), holes, -1, 4.8); floor(deck, DK, [...H, ...cut]);
  const along = (p, ref, f) => p.forEach((a, i) => { const b = p[(i + 1) % p.length], q = face(a, b, ref || a); f(q, a, b); });
  /* edges: concrete beam, red kerb, bar railing; no railing where a tower stands */
  for (const h of H) h.forEach((a, i) => { const b = h[(i + 1) % h.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = at(a, Math.atan2(b[1] - a[1], b[0] - a[0])); k.B(L / 2, DK - 0.55, 0, L + 0.3, 1.1, 0.36, CON, pl); const n = Math.max(1, Math.round(L / 3)); let st = null; for (let j = 0; j <= n; j++) { const u = ((j + 0.5) * L) / n, m = k.Q(Math.min(u, L), 0), free = j < n && !cores.some((c) => inside(c, ...m) || edgeDist(c, ...m) < 1.2) && (inD(...k.Q(u, 0.8)) || inD(...k.Q(u, -0.8))); if (free && st === null) st = (j * L) / n; if (!free && st !== null) { const e = (j * L) / n; bars(k, st, e, DK, 1.1); k.B((st + e) / 2, DK + 0.06, 0, e - st, 0.16, 0.34, RED2); st = null; } } });
  /* outer edge: fins from the ground, open where people pass or look out */
  const OPEN = [[[-790, 152.3], [-768.5, 152.3]], [[-768.5, 152.3], [-734, 152.3], 1], [[-850, 283.6], [-822, 283.6]], [[-732.6, 160], [-732.6, 198], 1], [[-732.6, 254], [-732.6, 274], 1]], cen = [-820, 218];
  deck.forEach((a, i) => { const b = deck[(i + 1) % deck.length], { k, L } = face(a, b, i === 5 ? [-880, 260] : cen); if (L < 1) return; const n = Math.round(L / 3); for (let j = 0; j < n; j++) { const u0 = (j * L) / n, u1 = ((j + 1) * L) / n, m = k.Q((u0 + u1) / 2, 0); if (Object.values(TW).some((p) => edgeDist(p, ...m) < 1.6) && cores.some((c) => edgeDist(c, ...m) < 1.8)) continue; const op = OPEN.some(([p, q]) => Math.abs((q[0] - p[0]) * (m[1] - p[1]) - (q[1] - p[1]) * (m[0] - p[0])) < 40 && m[0] >= Math.min(p[0], q[0]) - 0.5 && m[0] <= Math.max(p[0], q[0]) + 0.5 && m[1] >= Math.min(p[1], q[1]) - 0.5 && m[1] <= Math.max(p[1], q[1]) + 0.5), stair = i < 2 && m[0] > -752 && m[0] < -748; k.B((u0 + u1) / 2, DK - 0.55, -0.1, u1 - u0 + 0.02, 1.1, 0.4, CON, pl); if (!stair) { skin(k, u0, u1, DK - 0.75, DK + 0.12, 1.5); bars(k, u0, u1, DK, 1.1, -0.06); } if (!op) { skin(k, u0, u1, 0.3, DK - 0.7, 1.5); solid([k.Q(u0, -0.2), k.Q(u1, -0.2), k.Q(u1, 0.3), k.Q(u0, 0.3)], 0, 5); } } });
  /* round columns */
  const MESS = [-768.4, -736.2, 163.4, 194.6], GYM = [-760.4, -742.2, 256.4, 273], CARE = [-807, -797.6, 238, 246.4], inR = (r, x, z, o = 0.6) => x > r[0] - o && x < r[1] + o && z > r[2] - o && z < r[3] + o, col = (x, z, h = DK - 0.6, r = 0.36) => { box(x, h / 2, z, r * 2, h, r * 2, '#a8a39a', 0, { k: 'c' }); post(x, z, 0.6, 0.6, 0, h); };
  for (let x = -902; x < -734; x += 8.6) for (let z = 157; z < 283; z += 8.4) if (inD(x, z) && !cores.some((c) => edgeDist(c, x, z) < 1.4) && !Object.values(TW).some((p) => inside(p, x, z)) && !(Math.abs(x + 780) < 9 && z < 160)) col(x, z);

  /* red steel trellis over the courts */
  const trellis = (p, y, step, dir) => { const c = Math.cos(dir), s = Math.sin(dir), D2 = p.map((q) => -q[0] * s + q[1] * c); along(p, null, ({ k, L }) => k.B(L / 2, y, 0, L + 0.2, 0.42, 0.24, RED)); for (let d = Math.min(...D2) + step * 0.6; d < Math.max(...D2) - 0.2; d += step) { const X = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], da = D2[i] - d, db = D2[(i + 1) % p.length] - d; if (da * db < 0) { const q = mix(a, b, da / (da - db)); X.push(q[0] * c + q[1] * s); } }); X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) { const m = (X[i] + X[i + 1]) / 2; box(m * c - d * s, y + 0.02, m * s + d * c, X[i + 1] - X[i], 0.3, 0.14, RED, -dir); } } };
  trellis(poly([728, 344], [920, 344], [920, 500], [820, 422], [728, 487]), 5.75, 1.45, 0.006); trellis(poly([708, 608], [920, 608], [920, 684]), 5.75, 1.45, 0.006); trellis(poly([525, 626], [690, 624], [636, 665], [456, 795], [525, 727]), 5.75, 1.45, 0.006);
  for (const q of [[730, 485], [775, 455], [820, 424], [870, 460], [917, 498], [770, 380], [845, 380], [762, 628], [815, 648], [868, 667], [640, 662], [590, 698], [540, 734], [490, 770], [590, 645]]) col(...P(...q), 5.55);

  /* ---- ground: pale slabs, dry fountain, basketball yard, planting ---- */
  const gp = at([-820, 218]); gp.B(0, 0.008, 0, 176, 0.02, 133, PAV, { k: 'pv' }); gp.B(37, 0.008, -71.5, 16, 0.02, 11, PAV, { k: 'pv' });
  { const [cx, cz] = [-783, 218.6], R = 12, n = 48; for (let i = 0; i < n; i++) { const t = (i / n) * 6.2832, x = cx + Math.cos(t) * R, z = cz + Math.sin(t) * R; box(x, 0.24, z, (R * 6.2832) / n + 0.1, 0.48, 0.7, '#6d6f71', -t - Math.PI / 2, { k: 'pl' }); } box(cx, 0.1, cz, R * 2 - 0.4, 0.1, R * 2 - 0.4, '#c3beb2', 0, { k: 'c' }); for (let i = 0; i < 26; i++) { const t = i * 2.4, r = Math.sqrt(i / 26) * 10; box(cx + Math.cos(t) * r, 0.28, cz + Math.sin(t) * r, 0.05, 0.3, 0.05, '#26282a', 0, { k: 'c' }); } solid(Array.from({ length: 20 }, (_, i) => [cx + Math.cos(i * 0.314) * 12.3, cz + Math.sin(i * 0.314) * 12.3]), 0, 0.9); }
  { const [cx, cz] = P(548, 762), c = at([cx, cz - 1]); const line = (u, v, w, d) => c.B(u, 0.022, v, w, 0.008, d, '#cfcdc6'); for (const s of [-1, 1]) { line(0, s * 6.2, 24, 0.06); line(s * 12, 0, 0.06, 12.4); line(s * 9, 1.8, 6, 0.05); line(s * 9, -1.8, 6, 0.05); line(s * 6, 0, 0.05, 3.6); c.B(s * 13, 0.35, 0, 0.6, 0.7, 0.6, CON2, pl); c.B(s * 13, 1.8, 0, 0.16, 3, 0.16, RED2); c.B(s * 12.4, 3.2, 0, 1.4, 0.14, 0.14, RED2); c.B(s * 11.7, 3.3, 0, 0.05, 1.05, 1.8, '#dfe5e6', { k: 'gl' }); for (const o of [-1, 1]) { c.B(s * 11.7, 3.3, o * 0.9, 0.08, 1.05, 0.06, RED2); c.B(s * 11.7, 3.3 + o * 0.52, 0, 0.08, 0.06, 1.8, RED2); } for (let i = 0; i < 12; i++) { const t = i * 0.5236; c.B(s * 11.4 + Math.cos(t) * 0.22, 3.05, Math.sin(t) * 0.22, 0.12, 0.02, 0.02, '#c8452b', { ry: Math.PI / 2 - t }); } const q = c.Q(s * 13, 0); post(q[0], q[1], 0.7, 0.7, 0, 3); } }
  const bed = (x, z, w, d, n = 0, bl = 1) => { box(x, 0.12, z, w, 0.24, d, '#4a4034'); for (const s of [-1, 1]) { box(x, 0.16, z + (s * d) / 2, w + 0.2, 0.32, 0.18, CON2, 0, pl); box(x + (s * w) / 2, 0.16, z, 0.18, 0.32, d, CON2, 0, pl); } for (let i = 0; i < w * d * 0.55; i++) K.ball(x + (rn() - 0.5) * (w - 0.7), 0.38 + rn() * 0.2, z + (rn() - 0.5) * (d - 0.6), 0.32 + rn() * 0.28, 0.3 + rn() * 0.3); post(x, z, w, d, 0, 0.8); for (let i = 0; i < n; i++) (out.trees2 ||= []).push([x + ((i + 0.5) / n - 0.5) * w, z, 1.05 + rn() * 0.45, 1.2]); if (bl) { box(x, 0.23, z + d / 2 + 0.75, Math.min(w, 5), 0.46, 0.6, '#b3aea4', 0, pl); post(x, z + d / 2 + 0.75, Math.min(w, 5), 0.6, 0, 0.8); } };
  bed(-795, 197.8, 9, 3, 2); bed(-776.5, 198.5, 7, 2.6, 1); bed(-806, 204, 6, 2.6, 0); bed(-790, 237.5, 8, 2.6, 2); bed(-776, 240, 7, 2.4, 1); bed(-826, 238.5, 9, 3, 2); bed(-842, 236, 6, 3, 1); bed(-843, 190, 6, 8, 2, 0); bed(-829, 192.5, 5, 6, 1, 0); bed(-868, 217, 10, 4, 2); bed(-868, 233, 10, 4, 2); bed(-846, 262, 3, 7, 1, 0); bed(-826, 161, 9, 5, 2, 0); bed(-740, 214, 2.4, 9, 1, 0);
  for (const [x, z, h] of [[-799, 238, 5.6], [-796, 241, 4.6], [-811, 243, 5], [-845, 259, 5.4], [-771, 197, 5.2]]) out.palms.push([x, z, h]);

  /* ---- glass rooms under the deck ---- */
  const prop=(x,y,z,w,h,d,col,shape)=>box(x,y,z,shape===4?h:w,shape===4?w:h,d,'#'+col.toString(16).padStart(6,'0'),0,
    shape===4?{k:'c',rz:Math.PI/2,s:1}:shape===1?{k:'c',s:1}:s1);
  weights(prop,-745.5,265.8);
  post(-745.5,265.8,2.8,.6,0,1.1);
  for(const dx of [-1.4,0,1.4])post(-745.5+dx,263.8,.35,1.53,0,.61);
  const HR = DK - 0.6, hall = (r, fl, gapSide, g0, g1) => { const [x0, x1, z0, z1] = r, w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; box(cx, 0.02, cz, w, 0.05, d, fl); box(cx, HR - 0.05, cz, w, 0.1, d, '#dcd9d0');
    for (const [a, b, id] of [[[x0, z1], [x1, z1], 's'], [[x0, z0], [x1, z0], 'n'], [[x0, z0], [x0, z1], 'w'], [[x1, z0], [x1, z1], 'e']]) { const { k, L } = face(a, b, [cx, cz]), n = Math.round(L / 1.6), door = id === gapSide; for (let i = 0; i < n; i++) { const u = ((i + 0.5) * L) / n, q = k.Q(u, 0), t = id === 's' || id === 'n' ? q[0] : q[1], op = door && t > g0 && t < g1; if (!op) k.B(u, 1.3, 0, L / n, 2.6, 0.03, '#a9b9be', { k: 'gl' }); k.B(u, 4.2, 0, L / n, 3.2, 0.04, i % 5 === 2 ? '#7f8f94' : '#b9c3c2', { k: 'gl2' }); if (!op) solid([k.Q(u - L / n / 2, -0.08), k.Q(u + L / n / 2, -0.08), k.Q(u + L / n / 2, 0.08), k.Q(u - L / n / 2, 0.08)], 0, HR); k.B((i * L) / n, HR / 2, 0.02, 0.07, HR, 0.14, FR); } for (const y of [0.05, 2.62, 4.2, HR - 0.1]) if (!(door && y < 0.1)) k.B(L / 2, y, 0.02, L, 0.08, 0.12, FR); } };
  { const [x0, x1, z0, z1] = MESS; hall(MESS, '#d8d0bf', 'w', 184, 188);
    for (let x = x0 + 5; x < x1 - 2; x += 8.4) for (const z of [170, 178.5, 187]) if (!(x > -756 && z < 175)) col(x, z, HR, 0.42);
    const tab = (x, z, y = 0) => { tableSetting(prop,x,y+.765,z,3.2,Math.floor(Math.abs(x+z))); box(x, y + 0.74, z, 3.2, 0.05, 0.8, '#efeeea'); for (const s of [-1.5, 1.5]) box(x + s, y + 0.37, z, 0.05, 0.72, 0.7, '#e4e3df'); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const cx = x - 1.2 + i * 0.8; box(cx, y + 0.45, z + s * 0.68, 0.42, 0.05, 0.42, '#f1efe9', 0, s1); box(cx, y + 0.68, z + s * 0.88, 0.42, 0.42, 0.05, '#f1efe9', 0, s1); box(cx, y + 0.22, z + s * 0.68, 0.3, 0.42, 0.3, '#6e6a62', 0, { s: 1, k: 'c' }); } post(x, z, 3.2, 1.9, y, y + 1); };
    for (const x of [-762, -757.5, -753]) for (const z of [181, 190.5]) tab(x, z); for (const z of [181, 184.5, 190.5]) tab(-745, z); tab(-762, 174); tab(-762, 169);
    /* serving counter and its sign */
    const c = at([-747, z0 + 0.4]); c.B(0, 1.5, 0, 17, 3, 0.2, '#efece5'); c.B(0, 0.5, 2.6, 15, 1, 0.8, '#f0eee8'); c.B(0, 1.03, 2.6, 15.2, 0.06, 0.95, '#cfd2d2', gr); c.S(0, 1.4, 16, 3.4, 3); post(-747, z0 + 1.8, 16, 3.4, 0, 3); for (let i = 0; i < 7; i++) c.B(-6 + i * 2, 1.15, 2.6, 1.2, 0.18, 0.55, '#b9bdbe', gr); c.B(0, 2.72, 2.2, 14, 0.66, 0.12, '#3b2a20'); c.T('HOME FAVOURITES', 0, 2.72, 2.27, 5.4, 0.56, { fg: '#f2b51d', wt: 800, sz: 0.8 });
    /* upper floor and the curved white stair up to it */
    const Y = FH - 0.1; box(-747, Y - 0.13, 169.2, 21, 0.26, 11.2, '#e9e6de'); floor(rect(-757.5, -736.5, 163.6, 174.8), Y); { const k = at([-747, 174.8]); bars(k, -10.5, 7.2, Y, 1.05, 0, '#c9c7c0'); const w = at([-757.5, 169.2], -Math.PI / 2); bars(w, -5.6, 5.6, Y, 1.05, 0, '#c9c7c0'); } for (const [x, z] of [[-752, 167], [-746.5, 167], [-741, 167], [-752, 171.5], [-746.5, 171.5]]) tab(x, z, Y);
    const [sx, sz] = [-738.6 - 1.4, 177.6]; const n = 16, r0 = 1.3, r1 = 3.1, a0 = Math.PI * 1.06, a1 = -Math.PI / 2 + 0.12; for (let i = 0; i < n; i++) { const t0 = a0 + ((a1 - a0) * i) / n, t1 = a0 + ((a1 - a0) * (i + 1)) / n, q = (r, t) => [sx + Math.cos(t) * r, sz + 0.4 + Math.sin(t) * r], h = ((i + 1) * Y) / n, tm = (t0 + t1) / 2, m = q((r0 + r1) / 2, tm); box(m[0], h - 0.1, m[1], r1 - r0, 0.2, ((r0 + r1) / 2) * Math.abs(t1 - t0) * 1.35, '#4d544f', -tm); floor([q(r0, t0), q(r1, t0), q(r1, t1), q(r0, t1)], h); if (h > 0.7) solid([q(r0, t0), q(r1, t0), q(r1, t1), q(r0, t1)], 0, h - 0.4); for (const r of [r0 - 0.06, r1 + 0.06]) { const e = q(r, tm); box(e[0], h + 0.3, e[1], 0.12, 1.5, r * Math.abs(t1 - t0) * 1.12, '#efede7', -tm); } }
    for (let i = 0; i < 9; i++) box(-764 + (i % 3) * 5.2, HR - 0.14, 179 + Math.floor(i / 3) * 5.4, 2.8, 0.05, 0.12, '#fff4e0', 0, { k: 'e' }); }
  { const [x0, x1, z0, z1] = GYM; hall(GYM, '#3f6488', 'w', 262, 266); for (const x of [-755, -748]) for (const z of [261, 269]) col(x, z, HR, 0.36); box(x1 - 0.3, 1.5, 264, 0.06, 2.2, 13, '#c9d3d6', 0, gr); for (let i = 0; i < 7; i++) { const x = -756.5 + (i % 4) * 3.6, z = i < 4 ? 258.6 : 271; box(x, 0.25, z, 0.7, 0.3, 1.9, '#1c1d1f'); box(x, 1.05, z - 0.7, 0.06, 1.7, 0.06, '#d3d6d8'); box(x + 0.5, 1.05, z - 0.7, 0.06, 1.7, 0.06, '#d3d6d8'); box(x + 0.25, 1.5, z - 0.7, 1.5, 0.05, 0.05, '#8d9194'); for (const s of [-0.45, 0.95]) box(x + s, 1.5, z - 0.7, 0.4, 0.08, 0.4, '#1c1d1f', 0, { k: 'c', rz: Math.PI / 2 }); post(x, z, 1, 1.9, 0, 1.4); } for (let i = 0; i < 4; i++) box(-755 + i * 3.4, HR - 0.14, 265, 0.12, 0.05, 6, '#ffe2ac', 0, { k: 'e' }); const k = at([x0, 268.5], Math.PI / 2); k.T('GYM', 0, 3.1, 0.12, 1.6, 0.5, { bg: '#7d1f33', wt: 800 }); void z0; void z1; }
  hall(CARE, '#cfc8b9', 'n', -804, -801); { const k = at([-802.3, 238], Math.PI); k.T('CARE TAKER OFFICE', 0, 3, 0.12, 4, 0.42, { bg: '#7d1f33' }); box(-802, 0.75, 243.5, 2.4, 0.06, 0.9, '#b58a5c'); post(-802, 243.5, 2.4, 0.9, 0, 1); }

  /* ---- deck garden: red planters, block seats, small trees ---- */
  const tub = (x, z, w, d, n = 0) => { const y = DK; for (const s of [-1, 1]) { box(x, y + 0.3, z + (s * d) / 2, w + 0.24, 0.6, 0.24, '#a5443a', 0, pl); box(x + (s * w) / 2, y + 0.3, z, 0.24, 0.6, d, '#a5443a', 0, pl); } box(x, y + 0.24, z, w, 0.48, d, '#4a4034'); for (let i = 0; i < w * d * 0.8; i++) K.ball(x + (rn() - 0.5) * (w - 0.6), y + 0.7 + rn() * 0.15, z + (rn() - 0.5) * (d - 0.5), 0.4 + rn() * 0.25, 0.34); post(x, z, w, d, y, y + 0.9); for (let i = 0; i < n; i++) out.trees2.push([x + ((i + 0.5) / n - 0.5) * (w - 1), z + (rn() - 0.5) * Math.max(0, d - 2), 0.62 + rn() * 0.2, 1.3, y + 0.35]); };
  const seat = (x, z, w = 1.5, d = 0.95) => { box(x, DK + 0.23, z, w, 0.46, d, rn() < 0.5 ? '#b0503f' : '#9c4438', 0, pl); post(x, z, w, d, DK, DK + 0.8); };
  tub(-751, 157.3, 15, 2.2, 3); tub(-758, 162.5, 2, 7, 1); tub(-749.6, 164, 1.8, 6.5, 0); tub(-742, 163, 1.8, 7, 1); tub(-748, 179, 12, 1.8, 2); for (let i = 0; i < 4; i++) for (const x of [-754.4, -746.4, -743.8 + 6]) if (x < -737) seat(x, 161.5 + i * 2.9); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) seat(-756 + i * 3.4, 171.5 + j * 2.6, 1.5, 1);
  tub(-749, 258.5, 20, 2, 3); tub(-749, 264, 18, 1.6, 0); tub(-749, 275, 20, 3, 3); for (let i = 0; i < 5; i++) seat(-757 + i * 4, 269.5); tub(-860, 246, 8, 1.6, 1); tub(-845, 226.5, 5, 1.4, 0); tub(-895, 260, 0.01, 0.01);

  /* outside stair up to the deck, along the road side */
  { const n = 26, x0 = -731.5, dx = -0.68; let x = x0; for (let i = 0; i < n; i++) { const w = i === 12 ? 2 : 0.68, h = ((i + 1) * DK) / n, c = x - w / 2; box(c, h / 2, 149.9, w, h, 4, '#a4584c', 0, pl); floor(rect(c - w / 2 - 0.02, c + w / 2, 147.9, 151.9), h); if (h > 0.6) solid(rect(c - w / 2, c + w / 2, 147.9, 151.9), 0, h - 0.3); for (const z of [147.8, 152]) if (z < 150 || h < DK - 1) box(c, h + 0.15, z, w + 0.02, 1.9, 0.1, RED); x -= w; } floor(rect(x - 3.2, x + 0.05, 147.9, 152.6), DK); box(x - 1.6, DK - 0.3, 150, 3.2, 0.6, 4.6, CON, 0, pl); col(x - 2.8, 148.4, DK - 0.6); const k = at([x - 3.2, 147.8], Math.PI); bars(k, -3.2, 0, DK, 1.1); void dx; }

  /* ---- road side: fence, guard cabin, name stone ---- */
  const fence = (a, b, cap = 1) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = at(a, Math.atan2(b[1] - a[1], b[0] - a[0])); k.B(L / 2, 0.27, 0, L, 0.54, 0.26, '#a03d38', pl); quad('rail', k, 0, L, 0.5, 2.1, 0, 2.4, 1.6001); k.B(L / 2, 2.1, 0, L, 0.06, 0.07, RED2); void cap; api.solid([k.Q(0, -0.2), k.Q(L, -0.2), k.Q(L, 0.2), k.Q(0, 0.2)], 2); solid([k.Q(0, -0.2), k.Q(L, -0.2), k.Q(L, 0.2), k.Q(0, 0.2)], 0, 2.1); };
  fence([-776.6, 145.6], [-734, 145.6]); fence([-838, 145.6], [-784.4, 145.6]); fence([-850, 286.2], [-822, 286.2]);
  { const k = at([-778.8, 147.8], Math.PI); k.B(0, 0.6, 0, 3.6, 1.2, 2.6, '#3d434d'); k.B(0, 1.85, 0, 3.5, 1.4, 2.5, '#a9b9be', { k: 'gl' }); for (const u of [-1.8, 1.8]) for (const v of [-1.3, 1.3]) k.B(u, 1.45, v, 0.2, 2.9, 0.2, '#c3c5c3'); k.B(0, 1.9, 1.3, 0.08, 1.4, 0.08, '#c3c5c3'); k.B(0, 2.8, 0, 4.2, 0.24, 3.2, '#c3c5c3'); k.B(0, 1.2, 0, 1.6, 0.06, 0.8, '#5a4632'); post(-778.8, 147.8, 3.8, 2.8, 0, 3);
    // Lightweight framing, service shelf and light under the cabin fascia.
    for(const s of [-1,1]){
      for(const h of [1.19,2.31,2.56]) {
        k.B(0,h,s*1.273,3.6,.067,.095,'#d2d2c8');
        k.B(s*1.77,h,0,.09,.067,2.61,'#d2d2c8');
      }
      k.B(s*.895,1.88,1.29,.062,1.35,.082,'#d2d2c8');
      k.B(s*1.79,1.88,0,.082,1.35,.062,'#d2d2c8');
    }
    k.B(0,1.085,1.45,3.62,.096,.38,'#232b33',gr);
    k.B(0,2.654,1.41,1.86,.043,.151,'#ffeace',{k:'e'});
    k.B(-.62,1.4,.38,.074,.35,.075,'#2e3234');
    k.B(-.62,1.63,.38,.63,.38,.07,'#24282b');
    k.B(.46,1.264,.34,.51,.057,.32,'#ece4cd');
    k.B(0,.114,1.33,3.62,.22,.21,'#20292d',gr);
    out.places.push({n:'Anantam · Gate',c:[-781,140],go:[[-782.2,139.3],[-779.5,147.6],1.81],key:1});
   }
  { const k = at([-783.9, 146.6], Math.PI * 0.5); k.B(0.9, 1.25, 0, 1.9, 1.9, 0.08, RED2); for (let i = 0; i < 8; i++) k.B(0.1 + i * 0.24, 1.25, 0.05, 0.05, 1.9, 0.05, RED); }
  { const k = at([-797.5, 144.7], Math.PI - 0.06); k.B(0, 0.42, 0, 2.9, 0.84, 0.75, '#1d1f22', gr); k.B(0, 1.45, 0, 2.7, 1.25, 0.32, '#2d3034', gr); k.T('ਅਨੰਤਮ ਹਾਲ', 0, 1.82, 0.17, 1.8, 0.34, { wt: 400, sz: 0.8, fg: '#ecece8' }); k.T('Anantam Hall', 0, 1.42, 0.17, 2.3, 0.44, { wt: 600, sz: 0.84, fg: '#f4f4f1' }); k.T('अनंतम', -0.85, 1.02, 0.17, 0.5, 0.18, { wt: 600, sz: 0.8, bg: '#4a3a30' }); k.S(0, 0, 3, 0.8, 2); post(-797.5, 144.7, 3, 0.8, 0, 2); }
  out.trees2.push([-790.5, 142.9, 1.25, 1.1], [-774, 143, 1.35, 1.2], [-803, 142.8, 1.2, 1.1], [-816, 143, 1.5, 1.3], [-828, 143, 1.4, 1.2], [-760, 143, 1.3, 1.2]);
  (out.keep ||= []).push(rect(-908, -732, 151.5, 284.5), rect(-787, -774, 140.5, 153));
  out.places.push({n:'Anantam · North facade',c:[-794,121],go:[[-816,121],[-785,159],14],key:1});
  out.places.push({ n: 'Anantam Hall (M)', c: [-785, 148], go: [[-797, 118], [-786, 153], 9], key: 1 }, { n: 'Anantam courtyard', c: [-800, 215], go: [[-797.5, 188.8], [-786, 216], 5], key: 1 }, { n: 'Anantam garden deck', c: [-750, 185], go: [[-764, 180], [-790, 212], DK + 3], y: DK, key: 1 }, { n: 'Anantam mess', c: [-752, 180], go: [[-766.5, 186.2], [-747, 168], 2.4], key: 1 }, { n: 'Anantam basketball yard', c: [-832, 270], go: [[-843, 281], [-826, 268], 3], key: 1 });

  /* textures, then one mesh per material */
  const slot = tex(512, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#000'; const R = 8; for (let r = 0; r < R; r++) { const n = 14, y0 = (r * h) / R + 9, y1 = ((r + 1) * h) / R - 9, c = w / n, J = Array.from({ length: n }, () => [(rn() - 0.5) * 13, (rn() - 0.5) * 13]); for (let i = 0; i < n; i++) { const a = J[i], b = J[(i + 1) % n]; g.beginPath(); g.moveTo(i * c + 7 + a[0], y0); g.lineTo((i + 1) * c - 7 + b[0], y0); g.lineTo((i + 1) * c - 7 + b[1], y1); g.lineTo(i * c + 7 + a[1], y1); g.fill(); } } }, 0);
  const barsT = tex(256, 16, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; for (let i = 0; i < 10; i++) g.fillRect(i * 25.6 + 6, 0, 9, h); }, 0);
  for (const n in Q) { const S = Q[n], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(S.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(S.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(S.u, 2)); g.setIndex(S.i); const al = n === 'slot' ? slot : n === 'rail' ? barsT : null, m = al ? pieces({ color: n === 'slot' ? RED : IRON, alphaMap: al, alphaTest: 0.45, side: T.DoubleSide, roughness: 0.65 }, 'an' + n) : n === 'con' ? conM() : conM(), o = K.put(g, m, 'anantam_' + n); if (al) o.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaMap: al, alphaTest: 0.45, side: T.DoubleSide }); }
}
