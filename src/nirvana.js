import {netting} from './outdoor.js';
// Nirvana Park as rebuilt in 2025: its boundary fence, pond, island, terraces and paths; and the FETE ground's edges.
// Layout traced from the satellite view (Nov 2024). Looks from the contractor's film (Oct 2025), drone clips and student videos.
// Guessed: the hut's position, where the dark wavy fence starts and ends, and heights.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { pieces } from './shaders.js';
import { inside, edgeDist } from './geometry.js';

const TERRA = '#b5634a', CAP = '#cf8a72', GRAN = '#2c3034', PATH = 2.2;
const PATHS = [
  [[-350, 214], [-346, 232], [-346, 250], [-337, 259], [-328, 263], [-318, 270], [-306, 282], [-290, 296], [-262, 302], [-232, 300.5], [-215, 291], [-203, 278], [-193, 272], [-186, 270]],
  [[-337, 259], [-326, 256], [-316, 254], [-314, 244]],
  [[-310, 236], [-302, 231], [-291, 238]], [[-302, 231], [-302, 218], [-303, 200], [-303, 187], [-296, 183], [-277, 183], [-264, 187], [-240, 203], [-212, 206], [-198, 213], [-192, 218]],
  [[-350, 214], [-354, 196], [-340, 186], [-303, 187]],
  [[-192, 253], [-186, 270], [-176, 262.5], [-140, 260], [-132, 264]], [[-176, 262.5], [-172, 274], [-160, 273], [-132, 279], [-119, 274], [-108, 286], [-98, 300]], [[-180, 282.5], [-139, 283], [-126, 303], [-118, 334]], [[-161, 273], [-161, 282.5]],
  [[-95, 214], [-98, 240]], [[-108, 225], [-97, 227]], [[-150, 194], [-122, 196], [-86, 198.5], [-78, 219], [-34, 219]],
];

// One batch of bent grass blades, broad canna leaves and flower spikes.
// Keep gaps at path intersections, including the walks towards TAN and PG.
function borders(D,park,run,put,at){
  const pos=[],colors=[],indices=[];
  let seed=1387;
  const rand=()=>((seed=seed*48271%2147483647)/2147483647);
  const paths=[];
  for(const r of D.roads)for(let i=1;i<r.p.length;i++){
    const a=r.p[i-1],b=r.p[i];
    if(Math.max(a[0],b[0])<-380||Math.min(a[0],b[0])>0||Math.max(a[1],b[1])<140||Math.min(a[1],b[1])>430)continue;
    paths.push([[a,b],(r.w||(/path|foot/.test(r.t)?2.3:7))/2+.62]);
  }
  const clear=(x,z)=>inside(park,x,z)&&!inside(D.pond,x,z)&&edgeDist(D.pond,x,z)>1.8
    &&!paths.some(([p,w])=>edgeDist(p,x,z)<w)
    &&!D.b.some(b=>inside(b.p,x,z)||edgeDist(b.p,x,z)<1);
  function leaf(x,z,h,r,width,t,color){
    const a=Math.cos(t),b=Math.sin(t),base=pos.length/3;
    for(const [u,y,w] of [[0,0,-.18],[0,0,.18],[.39,.71,-1],[.39,.71,1],[1,1,0]]){
      pos.push(x+a*r*u-b*w*width,y*h,z+b*r*u+a*w*width);
      colors.push(...color.map(v=>v*(.38+y*.68)));
    }
    for(const i of [0,1,2,2,1,3,2,3,4])indices.push(base+i);
  }
  let count=0;
  function clump(x,z){
    if(!clear(x,z))return;
    const tall=count++%11<3;
    const size=.76+.31*rand();
    for(let i=0;i<21;i++){
      const h=(.54+rand()*.49)*(tall?1.25:.7)*size;
      const bx=x+(rand()-.5)*.36,bz=z+(rand()-.5)*.36;
      leaf(bx,bz,h,.18+rand()*.34,tall?.07:.024,i*2.4+rand(),tall?[.086,.208,.045]:[.245,.178,.094]);
      if(i%5===0)leaf(bx,bz,h+.21,.18,tall?.034:.019,i*2.4,tall?[.7,.079,.028]:[.57,.42,.3]);
    }
  }
  for(const p of PATHS.slice(4,9))run(p,.64,([x,z],[dx,dz])=>{
    const offset=2.14+rand()*.39;
    clump(x+dz*offset,z-dx*offset);
  });
  // A planted edge along the irregular northern outline. Leave the service
  // courts open rather than extrapolating the existing wire fence through TAN.
  run(park.slice(3,10),.87,([x,z],[dx,dz])=>clump(x+dz*1.65,z-dx*1.65));
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  put(g,pieces({vertexColors:true,side:T.DoubleSide,roughness:.91},'parkBorder'),'Nirvana planting');
  for(const [x,z,angle] of [[-170,260.1,-.07],[-149,258.4,-.07],[-160,284.9,Math.PI]]){
    const k=at([x,z],angle);
    for(const s of [-1,1]){
      k.B(.76*s,.24,0,.16,.48,.58,'#aca99d',{k:'pl'});
      k.B(.76*s,.66,-.25,.16,.84,.14,'#aca99d',{k:'pl'});
    }
    for(let i=0;i<4;i++)k.B(0,.486,-.16+i*.123,2.08,.063,.108,'#355b43');
    for(let i=0;i<3;i++)k.B(0,.64+.15*i,-.2,2.08,.126,.05,'#315843');
    k.S(0,0,2.08,.6,1);
  }
}

export function buildNirvana({ D, at, box, solid, out, edges, pool, sc, J, TURN }) {
  let sd = 919; const rn = () => ((sd = (sd * 48271) % 2147483647) / 2147483647), gr = { k: 'gr' }, pl = { k: 'pl' }, s1 = { s: 1 };
  const park = D.areas.find((a) => a.n?.startsWith('Nirvana')).p, put = (g, m, n) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.name = n; sc.add(o); return o; };
  const run = (p, step, f) => { let left = step / 2; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; while (left <= L) { f([a[0] + d[0] * left, a[1] + d[1] * left], d); left += step; } left -= L; } };
  for (const p of PATHS) D.roads.push({ t: 'footway', s: 'paved', n: '', w: PATH, p });

  /* the pond: the old outline ran straight across the island, so its shore is put back */
  D.pond.splice(D.pond.findIndex((q) => q[0] === -243.11), 2, [-243.1, 281.3], [-236, 281], [-227.5, 276], [-223.5, 268], [-222.5, 258], [-226, 250.5], [-234, 245.8], [-246, 243.4]);
  pool(D.pond, 0.1, '#53624c'); solid(D.pond, 1);
  const isle = (m) => m[0] > -260 && m[0] < -222 && m[1] > 242.5 && m[1] < 281.4, stones = [], sandy = [-209, 218];
  for (const [x, z] of D.pond) if (!isle([x, z])) { const s = edges(D.pond).find((e) => e.a[0] === x && e.a[1] === z), o = s && (inside(D.pond, ...s.at(0.3, 0.5)) ? -1 : 1), q = s ? s.at(0, o * 0.72) : [x, z]; box(q[0], 0.36, q[1], 0.95, 0.72, 0.95, TERRA, 0, { k: 'c' }); box(q[0], 0.75, q[1], 1.06, 0.085, 1.06, CAP, 0, { k: 'c' }); }
  for (const e of edges(D.pond)) {
    const m = e.at(e.L / 2, 0), s = inside(D.pond, ...e.at(e.L / 2, 0.5)) ? 1 : -1, n = Math.max(1, Math.round(e.L / 1.3)), wall = !isle(m);
    for (let i = 0; i < n; i++) { const u = ((i + 0.5) * e.L) / n, w = e.L / n + 0.16; if (wall) { const q = e.at(u, -s * 0.75); box(q[0], 0.36, q[1], w, 0.72, 0.72, TERRA, e.ry, pl); box(q[0], 0.75, q[1], w + 0.02, 0.08, 0.86, CAP, e.ry, pl); if (i % 2 === 0) box(e.at(u, -s * 0.31)[0], 0.66, e.at(u, -s * 0.31)[1], w, 0.03, 0.04, '#ffe0a8', e.ry, { k: 'e' }); } }
    for (let i = 0; i < e.L * 5; i++) { const q = e.at(rn() * e.L, s * (rn() * 1.7 - 0.25)); stones.push([q[0], 0.1 + rn() * 0.12, q[1], 0.12 + rn() * rn() * 0.24]); }
  }

  /* island: a grassy mound with rocks and shrubs */
  { const c = [-238, 262], g = new T.SphereGeometry(1, 40, 14, 0, 6.2832, 0, Math.PI / 2), p = g.attributes.position, col = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 + Math.sin(p.getX(i) * 5 + p.getZ(i) * 3) * 0.05; p.setXYZ(i, p.getX(i) * 12.5 * k, Math.pow(y, 1.35) * 2.7 - 0.05, p.getZ(i) * 14 * k); const t = 0.75 + rn() * 0.5; col.push(0.115 * t, 0.165 * t, 0.042 * t); } g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.translate(c[0], 0, c[1]); put(g, pieces({ vertexColors: true, roughness: 0.95 }, 'mound'), 'island');
    solid(Array.from({ length: 16 }, (_, i) => [c[0] + Math.cos(-i * 0.3927) * 11, c[1] + Math.sin(-i * 0.3927) * 12.4]), 2); for (let i = 0; i < 46; i++) { const t = rn() * 6.28, r = 0.3 + rn() * 0.65; stones.push([c[0] + Math.cos(t) * r * 12, 2.6 * Math.pow(Math.max(0, 1 - r * r), 0.68) + 0.1, c[1] + Math.sin(t) * r * 13.4, 0.25 + rn() * 0.45]); }
    (out.trees2 ||= []).push([-246, 254, 1.4, 1.2, 0.6], [-243, 271, 1.2, 1.3, 0.6], [-252, 262, 1.8, 1.3]); for (let i = 0; i < 16; i++) out.hedges.push([c[0] + Math.cos(i * 2.4) * (5 + (i % 5) * 1.8), c[1] + Math.sin(i * 2.4) * (5 + (i % 5) * 1.9), 0.8 + rn() * 0.4]); }

  /* fountains: two tall jets and a fan, where the satellite shows spray */
  const jet = (x, z, h) => { for (let i = 0; i < 90; i++) { const f = Math.pow(rn(), 0.7), y = f * h, w = 0.05 + (1 - f) * 0.05, r = 0.05 + f * 0.22, t = rn() * 6.28; box(x + Math.cos(t) * r * rn(), y + 0.2, z + Math.sin(t) * r * rn(), w, h * 0.07, w, '#f2f8fa', t, { k: 'c' }); } box(x, 0.12, z, 2.2, 0.03, 2.2, '#dfe9e8', 0, { k: 'c' }); box(x, 0.2, z, 0.5, 0.3, 0.5, '#2a2c2e', 0, { k: 'c' }); };
  jet(-245.5, 235.5, 9); jet(-222.5, 278.5, 8.5); { const x = -215.5, z = 249; for (let i = 0; i < 14; i++) { const t = (i / 14) * 6.2832; for (let j = 0; j < 14; j++) { const s = (j + rn() * 0.8) / 14, r = s * 2.3, y = 0.2 + s * 5.4 - s * s * 2.2; box(x + Math.cos(t) * r, y, z + Math.sin(t) * r, 0.045, 0.34, 0.045, '#f2f8fa', -t, { k: 'c', rz: -0.45 * s, s: 1 }); } } box(x, 0.2, z, 0.6, 0.3, 0.6, '#2a2c2e', 0, { k: 'c' }); }

  /* sandy clearing by the pond: split-log fence on one side, terracotta wall on the other */
  { const [x, z] = sandy, R = 9.5; (out.sandy ||= []).push(Array.from({ length: 20 }, (_, i) => [x + Math.cos(i * 0.314) * R, z + Math.sin(i * 0.314) * R * 0.78])); for (let i = 0; i < 78; i++) { const t = 3.2 + i * 0.0385, h = 0.62 + rn() * 0.22; if (i > 33 && i < 40) continue; box(x + Math.cos(t) * R, h / 2, z + Math.sin(t) * R * 0.78, 0.11, h, 0.09, ['#7d6a55', '#6e5b47', '#8a7863'][i % 3], t, { k: 'c', rz: (rn() - 0.5) * 0.1 }); } }

  /* round garden: a pale ring path, circles of low planting and a cross of paths */
  { const x = -326.5, z = 230, R = 12.6; for (let i = 0; i < 40; i++) { const t = ((i + 0.5) / 40) * 6.2832; box(x + Math.cos(t) * R, 0.03, z + Math.sin(t) * R, 2.15, 0.06, 1.9, '#c4c0b5', -t - Math.PI / 2, pl); } for (const t of [0.3, 1.87]) box(x, 0.02, z, 22.6, 0.04, 0.9, '#a58c6b', t);
    for (let r = 2; r < 11.4; r += 1.55) { const n = Math.round(r * 5.2), c = Math.round(r / 1.55) % 2; for (let i = 0; i < n; i++) { const t = (i / n) * 6.2832; if (Math.abs(Math.sin(t * 2 + 0.6)) < 0.7 / r) continue; if (c) (out.lowHedges ||= []).push([x + Math.cos(t) * r, z + Math.sin(t) * r, (6.2832 * r) / n + 0.25, 0.3 + rn() * 0.12, 0.55, -t - 1.57]); else if (i % 2) out.lowHedges.push([x + Math.cos(t) * r, z + Math.sin(t) * r, 0.5, 0.2 + rn() * 0.12, 0.5, t]); } } }
  /* stepped black granite seats: rings that climb away from a small lawn */
  const steps = (x, z, a0, a1, r0, n, dr, dh) => { for (let j = 0; j < n; j++) { const r = r0 + j * dr, h = (j + 1) * dh, m = Math.ceil((r * (a1 - a0)) / 2.2), l = (r * (a1 - a0)) / m; for (let i = 0; i < m; i++) { const t = a0 + ((i + 0.5) / m) * (a1 - a0), X = (q) => x + Math.cos(t) * q, Z = (q) => z + Math.sin(t) * q, ry = -t - Math.PI / 2; box(X(r), h / 2, Z(r), l + 0.12, h, 0.5, '#3f4449', ry, gr); box(X(r + dr / 2), h / 2 - 0.02, Z(r + dr / 2), (l * (r + dr)) / r + 0.1, h - 0.04, dr - 0.4, '#4c6229', ry); } const N = 8, ring = (q) => Array.from({ length: N + 1 }, (_, i) => { const t = a0 + (i / N) * (a1 - a0); return [x + Math.cos(t) * q, z + Math.sin(t) * q]; }), fl = ring(r - 0.25).concat(ring(r + dr).reverse()); for (let i = 0; i < N; i++) (out.floors ||= []).push({ p: [fl[i], fl[i + 1], fl[2 * N + 0 - i], fl[2 * N + 1 - i]], h }); } };
  steps(-268, 217, Math.PI * 1.0, Math.PI * 1.5, 9, 5, 2.6, 0.38); steps(-98, 263, Math.PI * 1.12, Math.PI * 1.88, 7, 3, 2, 0.38); pool(Array.from({ length: 14 }, (_, i) => [-273 + Math.cos(-i * 0.449) * 3.4, 211.5 + Math.sin(-i * 0.449) * 5]), 0.05, '#4d6066');

  /* red water tower and the camouflage hut */
  { const k = at([-363, 235.5]), R = '#a83a34'; for (const [u, v] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) { k.B(u, 10, v, 0.45, 20, 0.45, R); k.S(u, v, 0.6, 0.6, 3); } for (let y = 3; y < 20; y += 4) for (const s of [-2.6, 2.6]) { k.B(0, y, s, 5.4, 0.25, 0.25, R); k.B(s, y, 0, 0.25, 0.25, 5.4, R); if (y < 17) { k.B(0, y + 2, s, 0.14, 6.6, 0.14, R, { rz: 0.92 }); k.B(s, y + 2, 0, 0.14, 6.6, 0.14, R, { rx: 0.92 }); } } k.C(0, 22.2, 0, 4.4, 4, '#c2625a'); k.C(0, 24.4, 0, 3.4, 0.5, '#b5544c'); }
  { const k = at([-361, 258], 0.1), L = 4.6; k.B(0, 1.45, 0, L, 2.9, L, '#c9c5a8', pl); k.B(0, 3.02, 0, L + 1.6, 0.3, L + 1.6, '#4f7f69', pl); k.S(0, 0, L, L, 3); for (let f = 0; f < 4; f++) { const q = at(k.Q([0, 1, 0, -1][f] * (L / 2), [1, 0, -1, 0][f] * (L / 2)), 0.1 - f * 1.5708); q.B(-1.3, 1.05, 0.02, 0.85, 2.1, 0.06, '#5a3d28'); q.B(0.7, 1.55, 0.02, 1.5, 1.1, 0.06, '#1d2326', { k: 'g' }); }
    // blotches painted on each side
    for (let f = 0; f < 4; f++) { const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'); for (let i = 0; i < 44; i++) { g.fillStyle = ['#2f5a3c', '#5a3a26', '#3f7050', '#1f3a2a'][i % 4]; g.beginPath(); const x = rn() * 256, y = rn() * 256; for (let j = 0; j < 8; j++) { const t = j * 0.785, r = 8 + rn() * 17; g[j ? 'lineTo' : 'moveTo'](x + Math.cos(t) * r, y + Math.sin(t) * r * 1.5); } g.fill(); } const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(L, 2.9), pieces({ map: tx, transparent: true, roughness: 0.9 })), q = k.Q([0, 1, 0, -1][f] * (L / 2 + 0.012), [1, 0, -1, 0][f] * (L / 2 + 0.012)); m.position.set(q[0], 1.45, q[1]); m.rotation.y = -0.1 + f * 1.5708; sc.add(m); } }

  /* boundary: white-framed wire mesh with a green light strip on top. Gaps are left where a road or path goes through */
  const net = [], led = [], quad = (a, b, y0, y1) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), g = new T.BufferGeometry(), n = [-(b[1] - a[1]) / L, 0, (b[0] - a[0]) / L]; g.setAttribute('position', new T.Float32BufferAttribute([a[0], y0, a[1], b[0], y0, b[1], b[0], y1, b[1], a[0], y1, a[1]], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([...n, ...n, ...n, ...n], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, L / 0.45, 0, L / 0.45, (y1 - y0) / 0.45, 0, (y1 - y0) / 0.45], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); net.push(g); };
  const cross = (a, b) => { const g = []; for (const r of D.roads) for (let i = 1; i < r.p.length; i++) { const c = r.p[i - 1], d = r.p[i], rx = b[0] - a[0], rz = b[1] - a[1], sx = d[0] - c[0], sz = d[1] - c[1], q = rx * sz - rz * sx; if (Math.abs(q) < 1e-6) continue; const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / q, u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / q; if (t > -0.01 && t < 1.01 && u > -0.05 && u < 1.05) g.push([t * Math.hypot(rx, rz), /foot|path|cycle/.test(r.t) ? 1.9 : 3.6]); } return g; };
  const gates = [];
  const fence = (a, b, kind, extra = []) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = at(a, Math.atan2(b[1] - a[1], b[0] - a[0])), G = [...cross(a, b), ...extra].sort((p, q) => p[0] - q[0]); let u = 0; const seg = []; for (const [c, w] of G) { if (c - w > u) seg.push([u, c - w]); u = Math.max(u, c + w); if (c > 2 && c < L - 2) gates.push([k, c, w]); } if (u < L) seg.push([u, L]);
    for (const [p, q] of seg) { const l = q - p; if (l < 0.6) continue; k.S((p + q) / 2, 0, l, 0.3, 2.4);
      if (kind === 'dark') { const n = Math.round(l / 1.2), w = l / n, H = (x) => 1.75 + Math.sin(x * 0.42) * 0.28 + Math.sin(x * 0.19 + 1) * 0.2; for (let i = 0; i < n; i++) { const c = p + (i + 0.5) * w, h = H(c); k.B(c, h / 2, 0, w - 0.02, h, 0.07, i % 3 ? '#33302f' : '#3b3634'); k.B(c, h + 0.02, 0.05, w, 0.035, 0.035, '#ffe9c4', { k: 'e' }); } continue; }
      const n = Math.max(1, Math.round(l / 2.5)), w = l / n; quad(k.Q(p, 0), k.Q(q, 0), 0.32, 2.32); k.B((p + q) / 2, 0.14, 0, l, 0.28, 0.22, '#b9b5aa', pl); for (const y of [0.32, 1.32, 2.32]) k.B((p + q) / 2, y, 0, l, 0.05, 0.05, '#e4e6e3'); for (let i = 0; i <= n; i++) k.B(p + i * w, 1.3, 0, 0.07, 2.2, 0.07, '#e4e6e3'); led.push([k, (p + q) / 2, l]); }
  };
  const P = park, sBig = 290.5; // corner numbers follow the mapped outline
  fence(P[10], P[9], 'mesh', [[Math.abs(P[9][0] + 236), 5.5]]); fence(P[10], P[11], 'mesh'); // north side, west side
  fence(P[11], [-sBig, 311.3], 'mesh'); fence([-sBig, 311.3], [-216, 310.9], 'dark'); fence([-216, 310.9], P[13], 'mesh'); fence(P[13], P[14], 'mesh'); fence(P[14], P[15], 'mesh'); fence(P[15], P[16], 'mesh'); fence(P[16], P[0], 'mesh'); fence(P[0], P[1], 'mesh'); fence(P[1], P[2], 'mesh'); fence(P[2], P[3], 'mesh');
  for (const [k, c, w] of gates) for (const s of [-1, 1]) { k.B(c + s * w, 1.35, 0, 0.42, 2.7, 0.42, '#3a3f44', gr); k.B(c + s * w, 2.76, 0, 0.52, 0.12, 0.52, '#24282b', gr); k.S(c + s * w, 0, 0.5, 0.5, 3); }
  { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#fff'; g.lineWidth = 5; for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + s * 128, 128); g.moveTo(128 + i * 32, 0); g.lineTo(128 + i * 32 + s * 128, 128); g.stroke(); } const tx = new T.CanvasTexture(cv); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 8; const m = put(mergeGeometries(net), pieces({ color: '#c9cdca', alphaMap: tx, transparent: true, side: T.DoubleSide, roughness: 0.5, depthWrite: false }, 'net'), 'nirvana_net'); m.castShadow = false;
    const L = led.map(([k, u, l]) => { const b = new T.BoxGeometry(l, 0.045, 0.045), q = k.Q(u, 0); b.rotateY(-k.th); b.translate(q[0], 2.38, q[1]); return b; }); put(mergeGeometries(L), pieces({ color: '#7fe0a0', emissive: '#35e07a', emissiveIntensity: 1.1 }, 'led'), 'nirvana_led').castShadow = false; }

  /* path lights, tall lamps and granite cube seats */
  const all = PATHS.concat(D.roads.filter((r) => /foot/.test(r.t) && !PATHS.includes(r.p) && r.p.every((q) => inside(park, ...q))).map((r) => r.p));
  all.forEach((p, n) => { run(p, 9, (q, d) => { const x = q[0] - d[1] * 1.45, z = q[1] + d[0] * 1.45; if (!inside(D.pond, x, z)) { box(x, 0.34, z, 0.1, 0.68, 0.1, '#1c1e20', 0, { k: 'c', s: 1 }); box(x, 0.72, z, 0.16, 0.12, 0.16, '#fff1d0', 0, { k: 'e', s: 1 }); } }); run(p, 27, (q, d) => { const x = q[0] + d[1] * 1.7, z = q[1] - d[0] * 1.7; if (inside(D.pond, x, z)) return; box(x, 0.15, z, 0.5, 0.3, 0.5, '#b9b5aa'); box(x, 1.95, z, 0.13, 3.6, 0.13, '#1b1d1f', 0, { k: 'c' }); box(x, 3.8, z, 0.5, 0.12, 0.5, '#1b1d1f', 0, { k: 'c' }); box(x, 3.7, z, 0.36, 0.06, 0.36, '#fff1d0', 0, { k: 'e' }); });
    if (n % 2 === 0) { const i = p.length >> 1, q = p[i], d = p[i - 1], l = Math.hypot(q[0] - d[0], q[1] - d[1]), k = at([q[0] - ((q[1] - d[1]) / l) * 3.4, q[1] + ((q[0] - d[0]) / l) * 3.4], Math.atan2(q[1] - d[1], q[0] - d[0])); for (const u of [-1.9, 0, 1.9]) { k.B(u, 0.42, 0, u ? 0.6 : 1.7, u ? 0.44 : 0.7, u ? 1.4 : 1.4, '#40464a', gr); k.B(u, 0.1, 0, u ? 0.4 : 1.2, 0.2, 1, GRAN, gr); } k.S(0, 0, 4.6, 1.5, 1); } });

  borders(D,park,run,put,at);
  out.places.push({n:'Nirvana · Garden walk',c:[-166,261.8],go:[[-166,261.8],[-147,259],1.35],key:1});
  /* shore stones in one mesh */
  { const g = new T.IcosahedronGeometry(1, 1), I = new T.InstancedMesh(g, pieces({ roughness: 0.8 }, 'stone'), stones.length), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), C = new T.Color(); stones.forEach(([x, y, z, r], i) => { I.setMatrixAt(i, M.compose(new T.Vector3(x, y, z), Q.setFromEuler(E.set(rn(), rn() * 6, rn())), new T.Vector3(r * (0.9 + rn() * 0.5), r * 0.62, r))); I.setColorAt(i, C.set(['#9d968a', '#b3aca0', '#7f7a72', '#c2b9a8', '#8b8175'][i % 5])); }); I.castShadow = I.receiveShadow = true; I.name = 'stones'; I.computeBoundingSphere(); sc.add(I); }

  /* name arch from the earlier map */
  const g = at(J(770, 536), -0.13 + TURN); for (const s of [-1, 1]) { g.B(s * 3.2, 1.6, 0, 0.7, 3.2, 0.7, '#a85a3c'); g.B(s * 3.2, 3.3, 0, 0.9, 0.2, 0.9, '#c98e74'); g.S(s * 3.2, 0, 0.7, 0.7, 3); } g.B(0, 3.7, 0, 8, 0.8, 0.3, '#7a3a26'); g.T('NIRVANA CENTRAL PARK', 0, 3.7, -0.17, 7, 0.62, { ry: Math.PI });
  out.places.push({ n: 'Nirvana Park', c: [-203, 262], go: [[-201.5, 266], [-228, 256], 1.6], key: 1 }, { n: 'Nirvana boundary', c: [-362, 240], go: [[-365.6, 272], [-369.4, 240], 1.5], key: 1 }, { n: 'Nirvana round garden', c: [-326, 246], go: [[-316, 246], [-328, 229], 0.6], key: 1 });

  // Jointed granite edges and recessed markers on the two lawn terraces.
  for(const [x,z,start,end,r,n,d] of [[-268,217,1,1.5,9,5,2.6],[-98,263,1.12,1.88,7,3,2]]){
    for(let i=0;i<n;i++){
      const radius=r+i*d, count=Math.ceil(radius*(end-start)*Math.PI/2.2);
      for(let j=0;j<count;j++){
        const a=(start+(end-start)*j/count)*Math.PI;
        const k=at([x+radius*Math.cos(a),z+radius*Math.sin(a)],a+Math.PI/2);
        const h=.38*(i+1);
        k.B(0,h+.002,0,.023,.008,.49,'#242629',s1);
        if(j%4===2) {
          k.B(0,h-.164,.255,.34,.131,.057,'#242629');
          k.B(0,h-.18,.29,.272,.034,.019,'#ffe0a8',{k:'e'});
        }
      }
    }
  }
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24;
    if(Math.abs(Math.sin(2*a+.6))<.17)continue;
    for(const r of [11.61,13.6]){
      const k=at([-326.5+r*Math.cos(a),230+r*Math.sin(a)],a+Math.PI/2);
      k.B(0,.076,0,r*.131,.15,.125,i%3?'#b77e62':'#ac7057',pl);
    }
  }
  out.places.push({n:'Nirvana · Granite terraces',c:[-265,215],go:[[-265,215],[-280,204],1.66],key:1});
  /* FETE ground: a low kerb between its two halves and along the road sides, and rows of trees */
  const F = D.areas.find((a) => a.n === 'Fete Area').p, kerb = (a, b, c) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = at(a, Math.atan2(b[1] - a[1], b[0] - a[0])), n = c ? Math.round(L / 1.1) : Math.ceil(L / 8); for (let i = 0; i < n; i++) k.B(((i + 0.5) * L) / n, 0.08, 0, L / n - 0.01, c ? 0.24 : 0.18, 0.18, c ? (i % 2 ? '#1e1f21' : '#e2e0d8') : '#c8c1b0'); };
  kerb([-555, 4.4], [-455, 4.1]); kerb(F[8], F[9], 1); kerb(F[7], F[8], 1);
  for (let x = -556; x < -394; x += 9.5) if (!D.trees.some((_, i) => i % 2 === 0 && Math.hypot(D.trees[i] - x, D.trees[i + 1] - 120.5) < 5)) out.trees2.push([x + rn() * 2, 119.8 + rn() * 1.6, 1.5 + rn() * 0.7, 1.15]); for (let z = 12; z < 118; z += 8) if (!D.trees.some((_, i) => i % 2 === 0 && Math.hypot(D.trees[i] + 392, D.trees[i + 1] - z) < 5)) out.trees2.push([-392 + rn(), z + rn() * 2, 1.1 + rn() * 0.5, 1.2]);
  // July 2026 east walk. Keep the two fields clear of temporary festival stalls.
  const walk=at([-388.05,4],Math.atan2(123.24,-2.61)),mesh=netting(sc);
  for(const [a,b] of [[1,27],[31,62],[67,101],[105,119]]) mesh.fence(walk,a,b,0,2.14);
  mesh.finish();
  for(let i=0;i<40;i++){
    walk.B(1.51+i*3,.027,-4,2.99,.058,7.95,i%3?'#c4b7a0':'#bfb39d',{k:'pv'});
    if(i%4===1){
      const u=i*3+1.5,pt=walk.Q(u,-5.85);
      walk.C(u,.17,-5.85,.94,.34,'#b3a99a');
      walk.C(u,.35,-5.85,.77,.035,'#59473a');
      walk.S(u,-5.85,1.5,1.5,3);
      out.trees2.push([...pt,.82,.89]);
    }
  }
  for(const u of [8,20,38,50,74,86,98,113]){
    walk.C(u,2.05,0,.031,4.1,'#3f4842');
    for(let j=0;j<14;j++){
      const w=.56*Math.sqrt(1-(j/14)**2);
      walk.B(u+w/2,1.87+j*.157,.08*Math.sin(.47*j),w,.161,.043,u%3?'#b83a2a':'#e9aa28');
    }
  }
  out.places.push({n:'FETE · East walk',c:walk.Q(14,-2.6),go:[walk.Q(14,-2.6),walk.Q(39,-1.2),1.7],key:1});
  out.places.push({ n: 'FETE Area', c: [-475, 60], go: [[-408, 108], [-520, 30], 2.4], key: 1 });
}
