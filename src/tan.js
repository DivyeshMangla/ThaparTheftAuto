// TAN Building: open stair under a tilted canopy, banded white blocks and a deep entrance recess.
// Front: July 2025 photo with GPS. Roof shapes and widths: satellite view. Guessed: the south, east and west walls, and every inside.

import { kit } from './sides.js';

export const TAN = 37;
const WHITE = '#e6e6e3', BAND = '#70757f', SHADE = '#cfcfcb', STEEL = '#5c6167', FH = 3.9;

export function buildTAN(api, K) {
  const kitS = kit(api, 3307), { quad, pane, done } = kitS;
  const { at, box, out } = api, k = at([-22.5, 167], Math.PI), pl = { k: 'pl' }, s1 = { s: 1 }, gl = { k: 'g' }; // u runs west along the front, v north to the road
  const H = 3 * FH + 0.9; // top of the parapet
  const wall = (u0, u1, y0, y1, v, d = 0.35, c = WHITE) => k.B((u0 + u1) / 2, (y0 + y1) / 2, v - d / 2, u1 - u0, y1 - y0, d, c, pl);
  /* window behind flat white sun blades; f is a frame so side walls can use it too */
  const louvre = (f, u, y, w, h, blue) => { f.B(u, y, 0.02, w, h, 0.06, '#1a2125', gl); const n = Math.max(1, Math.round(w / 1.1)); for (let i = 0; i <= n; i++) f.B(u - w / 2 + (i * w) / n, y, 0.07, 0.06, h, 0.08, '#30353a', s1); for (const q of [-0.5, -0.12, 0.26, 0.5]) f.B(u, y + q * h, 0.24, w + 0.16, q === 0.5 ? 0.3 : 0.15, 0.4, blue && q === 0.5 ? '#a9bdc9' : '#eeeeec'); };
  const slit = (f, u, y, h) => f.B(u, y, 0.02, 0.34, h, 0.08, '#23292d', gl);
  const pier = (f, u, h, w = 0.7, d = 0.7, v = 0) => { f.B(u, h / 2, v, w, h, d, WHITE, pl); for (let y = 0.95; y < h - 0.3; y += 1.35) f.B(u, y, v, w + 0.05, 0.42, d + 0.05, BAND); };
  const bands = (f, u0, u1) => { for (const y of [0.95, 2.3, FH + 1.1]) f.B((u0 + u1) / 2, y, 0.03, u1 - u0, 0.36, 0.1, BAND); f.B((u0 + u1) / 2, H + 0.05, -0.1, u1 - u0 + 0.1, 0.14, 0.6, SHADE); };

  /* middle block */
  wall(12.6, 22, 0, H, 0); pier(k, 12.9, H, 0.6, 0.6); pier(k, 21.7, H, 0.6, 0.6); bands(k, 13.2, 21.4);
  for (const u of [15.3, 19.4]) { louvre(k, u, 2.15, 3, 1.75, 1); louvre(k, u, FH + 2.2, 3, 1.55); } for (const u of [14.7, 20]) louvre(k, u, 2 * FH + 2.35, 1.7, 1.5); for (const u of [16.7, 18.1]) slit(k, u, 2 * FH + 2.3, 1.6); k.S(17.3, -0.2, 9.4, 0.5, 4);

  /* right block */
  wall(33, 45, 0, H, 0); k.B(39, H + 0.05, -7, 12, 0.3, 13.6, WHITE, pl); pier(k, 33.3, H, 0.6, 0.6); pier(k, 44.7, H, 0.6, 0.6); bands(k, 33.6, 44.4); for (let f = 0; f < 3; f++) for (const u of [35.4, 41.6]) louvre(k, u, f * FH + 2.2, 2.6, 1.6, !f); for (const u of [38, 39.2]) for (let f = 0; f < 3; f++) slit(k, u, f * FH + 2.2, 1.5); k.S(39, -0.2, 12, 0.5, 4);

  /* recess between them, under a slotted slab */
  { const V = -7, e = at(k.Q(33, V), Math.PI * 1.5), w = at(k.Q(22, 0), Math.PI / 2); // e faces east, w faces west
    for (const [f, L] of [[e, 7], [w, 7]]) { f.B(L / 2, H / 2, -0.15, L, H, 0.3, WHITE, pl); bands(f, 0, L); f.S(L / 2, -0.15, L, 0.4, 4); } for (let f = 0; f < 3; f++) louvre(e, 4.9, f * FH + 2.2, 2.7, 1.6, !f);
    const Y = 1.05, ST = '#232838'; wall(22,33,Y+2.45,H+.3,V,.3);
    for(const [a,b] of [[22,24.85],[26.95,28.05],[30.15,33]]){
      wall(a,b,0,Y+2.45,V+.15,.39,ST);
      k.S((a+b)/2,V,b-a,.39,4);
    }
    for(const u of [25.9,29.1]){
      for(const s of [-1,1]){
        k.B(u+s*1.05,Y+1.23,V+.19,.103,2.46,.16,WHITE);
        k.B(u+s*.997,Y+1.14,V-.44,.056,2.18,1.09,'#64828a',{k:'gl2'});
        k.B(u+s*.997,Y+1.14,V-.969,.076,2.18,.069,WHITE);
        k.C(u+s*.913,Y+1.09,V-.79,.022,.51,STEEL);
      }
      k.B(u,Y+2.42,V+.16,2.13,.11,.18,WHITE);
    }
    k.T('TAN', 27.5, Y + 2.35, V + 0.24, 0.75, 0.5, { bg: '#2b5fa8', fg: '#ffffff', wt: 800 });
    pane(k, 25, 30, FH + 0.9, FH + 3.3, V + 0.1, 3, { f: '#9a9fa3', t: 0.08, bars: [FH + 2.1] }); for (const s of [22.9, 31.9]) for (let i = 0; i < 3; i++) k.B(s, FH + 0.9 + i * 1.15, V + 0.05, 1.7, 0.36, 0.1, BAND); pane(k, 22.25, 23.35, Y + 0.3, 3 * FH, V + 0.3, 2, { f: '#b9bec0', bars: Array.from({ length: 8 }, (_, i) => Y + 1.5 + i * 1.2) });
    wall(23.6, 33, 2 * FH - 0.1, H, V + 2.6, 2.6, WHITE); for (let i = 0; i < 5; i++) { const u = 25.1 + i * 1.6; slit(k, u, 2 * FH + 2.1, 1.7); for (const d of [-0.42, 0, 0.42]) k.B(u, 2 * FH + 2.1 + d, V + 2.68, 0.36, 0.05, 0.05, '#dfe2e2', s1); }
    k.B(27.5, Y / 2, V + 1.9, 11, Y, 3.8, '#3a3d48', { k: 'tm' }); for (let i = 0; i < 7; i++) k.B(27, (0.15 * (i + 1)) / 2, -3.2 + (6 - i) * 0.34 + 0.15, 7.6, 0.15 * (i + 1), 0.36, '#474a55', { k: 'tm' }); k.B(27.5, 0.02, -1.5, 11, 0.04, 3.4, '#bdb8ac', { k: 'pv' });
    const fl = (u0, u1, v0, v1, h) => (out.floors ||= []).push({ p: [k.Q(u0, v0), k.Q(u1, v0), k.Q(u1, v1), k.Q(u0, v1)], h }); fl(22, 33, V, -3.2, Y); for(let j=0;j<7;j++) fl(23.2,30.8,-3.23+j*.34,-2.88+j*.34,1.05-.15*j);
    k.B(31.9, 0.55, 0.2, 1.5, 0.12, 7, '#a9a69e', { rx: 0.15, k: 'pl' }); for (let j = 0; j < 7; j++) fl(31.1, 32.7, -3.2 + j, -2.2 + j, 1.05 - j * 0.15); for (const u of [31.1, 32.7]) { k.B(u, 1.5, 0.2, 0.05, 0.05, 7.1, STEEL, { rx: 0.15 }); for (let j = 0; j < 6; j++) k.B(u, 1.5 - j * 0.2, -2.8 + j * 1.25, 0.05, 1, 0.05, STEEL, s1); }
    const y = H + 0.3; k.B(39.3, y, -6, 13.2, 0.42, 15, WHITE, pl); k.B(27.2, y, -9.2, 11, 0.42, 8.6, WHITE, pl); k.B(27.2, y, 1, 11, 0.42, 1, WHITE, pl); for (let i = 0; i < 7; i++) k.B(22.1 + i * 1.72, y, -2.2, 0.72, 0.42, 5.6, WHITE, pl); }

  /* open stair at the north-east corner, turned 42 degrees from the building */
  { const TOP = 15.1, f = at(k.Q(5.2, -5.2), k.th + 0.73), U = 5.4, D = 3.4; // f faces north-east; u runs towards the building
    k.B(7.6, H / 2, -9.6, 10, H, 7.2, WHITE, pl); k.S(7.6, -9.6, 10, 7.2, 4); k.B(11.1, H / 2, -3.2, 3, H, 6, WHITE, pl); k.S(11.1, -3.2, 3, 6, 4); for (const [a, b] of [[0.15, 2.5], [FH + 0.3, FH + 3.3], [2 * FH + 0.2, 2 * FH + 3.1], [3 * FH, 3 * FH + 0.8]]) pane(k, 10.4, 11.8, a, b, -0.17, 2, { f: '#dfe1e0', bars: [(a + b) / 2] });
    const slab = (u0, u1, v0, v1) => f.B((u0 + u1) / 2, TOP + 0.25, (v0 + v1) / 2, u1 - u0, 0.5, v1 - v0, WHITE, pl); slab(-U - 1.4, -0.6, -6, D + 1.4); slab(5, U + 2.2, -6, D + 1.4); slab(-0.6, 5, -6, -1.4); slab(-0.6, 5, D + 0.5, D + 1.4); for (let i = 0; i < 6; i++) slab(-0.6 + i * 0.98, -0.18 + i * 0.98, -1.4, D + 0.5); // level canopy with five slots
    f.B(0, TOP / 2, -D, 2 * U, TOP, 0.35, SHADE, pl); f.S(0, -D, 2 * U, 0.4, 4); pier(f, -U, TOP, 0.9, 1.1, D); pier(f, U, TOP, 0.9, 1.1, D); pier(f, -U, TOP, 0.8, 0.8, -D); for (const u of [-U, U]) f.S(u, D, 0.9, 1.1, 4);
    const bar = (u0, u1, y0, y1, v) => { const L = Math.hypot(u1 - u0, y1 - y0), a = Math.atan2(y1 - y0, u1 - u0); for (const h of [0.35, 0.6, 0.95]) f.B((u0 + u1) / 2, (y0 + y1) / 2 + h, v, L, 0.045, 0.045, STEEL, { rz: a }); const n = Math.round(L / 1.1); for (let i = 0; i <= n; i++) { const t = i / n; f.B(u0 + (u1 - u0) * t, y0 + (y1 - y0) * t + 0.48, v, 0.045, 0.96, 0.045, STEEL, s1); } };
    const A = -2.9, B = 2.9, a = Math.atan2(FH / 2, B - A), L = (B - A) / Math.cos(a); for (let i = 0; i < 3; i++) { const y = i * FH, m = y + FH / 2; // back flight climbs to the half landing, front flight climbs on to the next floor
      f.B((A + B) / 2, y + FH / 4 - 0.14, -1.7, L, 0.28, 2.6, WHITE, { k: 'pl', rz: a }); f.B((A + B) / 2, m + FH / 4 - 0.14, 1.7, L, 0.28, 2.6, WHITE, { k: 'pl', rz: -a }); for (let j = 0; j < 13; j++) { const t = (j + 0.5) / 13; f.B(A + (B - A) * t, y + (j + 0.4) * 0.15, -1.7, 0.45, 0.16, 2.5, '#c4c1b8', s1); f.B(B - (B - A) * t, m + (j + 0.4) * 0.15, 1.7, 0.45, 0.16, 2.5, '#c4c1b8', s1); }
      f.B((A + B) / 2, m + FH / 4 + 1.9, D, L + 0.3, 0.7, 0.24, WHITE, { k: 'pl', rz: -a }); bar(A, B, y + FH, m, D - 0.35); f.B((B + U) / 2, m - 0.14, 0, U - B, 0.28, 2 * D, SHADE, pl); f.B((A - U) / 2, y + FH - 0.14, 0, U + A, 0.28, 2 * D, SHADE, pl); bar(-U + 0.4, A, y + FH, y + FH, D); bar(B, U - 0.4, m, m, D); { const e = at(f.Q(-U, 0), f.th + Math.PI / 2); for (const h of [0.35, 0.6, 0.95]) e.B(0, y + FH + h, 0, 2 * D - 1.2, 0.045, 0.045, STEEL); } }
    f.B(1, FH / 4, D, 2 * U - 3.2, FH / 2, 0.3, WHITE, pl); f.S(0.4, 0, 2 * U - 2, 2 * D, 2.5); f.B(-4.1, 1.15, D - 0.1, 1.6, 2.3, 0.1, '#20262a', pl); } // solid white wall up to the first half landing

  /* rooms behind, with plain banded walls: the two roofs and the big white sheet are from the satellite view */
  out.building({ i: 3701, p: [[-67.5, 167.4], [-55.5, 167.4], [-55.5, 174.4], [-44.5, 174.4], [-44.5, 167.4], [-35.2, 167.4], [-35.2, 173.8], [-22.8, 173.8], [-22.8, 180], [-67.5, 180]], h: [] }, 'tan', 2, { plain: 1, y0: FH });
  out.building({ i: 3702, p: [[-65.9, 180.1], [-23, 180.1], [-23, 211.8], [-39.5, 211.8], [-40.6, 207.4], [-61, 210.6]], h: [] }, 'tan', 1, { plain: 1, y0: FH });
  { const r = at([-52.9, 194.9], -0.15), A = 10.6, N = -10.9, S = 10.9, hi = 15.8, lo = 10.3, P = (u, y, v) => { const q = r.Q(u, v); return [q[0], y, q[1]]; }, y0 = 2 * FH + 0.9; quad('#e9eae8', P(-A, hi, N), P(A, hi, N), P(A, lo, S), P(-A, lo, S)); for (const u of [-A, A]) quad('#dcdcd8', P(u, y0, N), P(u, y0, S), P(u, lo, S), P(u, hi, N)); quad('#dcdcd8', P(-A, y0, S), P(A, y0, S), P(A, lo, S), P(-A, lo, S)); // one sheet falls from the lobby to the south
    const n = at(r.Q(A, N), r.th + Math.PI); n.B(A, (y0 + hi) / 2, -0.1, 2 * A, hi - y0, 0.2, WHITE, pl); pane(n, 0.8, 2 * A - 0.8, hi - 2.2, hi - 0.5, 0.05, 14, { f: '#dfe1e0' }); const t = Math.atan2(hi - lo, S - N), L = Math.hypot(hi - lo, S - N); for (let u = -A; u <= A + 0.01; u += 1.06) r.B(u, (hi + lo) / 2 + 0.06, 0, 0.07, 0.08, L, '#c6c8c6', { rx: t, s: 1 }); n.B(A, hi + 0.1, 0, 2 * A + 0.5, 0.2, 0.6, '#d4d5d2'); }
  for (let i = 0; i < 10; i++) box(-64.4 + i * 0.32, 2 * FH + 0.9, 184.5 + i * 2.6, 6.2 - i * 0.6, 0.3, 0.25, WHITE); box(-67.3, 2 * FH + 0.9, 196.5, 0.3, 0.35, 32, WHITE); for (const z of [182, 197, 212]) box(-67.3, FH + 0.4, z, 0.4, 2 * FH + 0.8, 0.4, WHITE);

  // Eight framed arrays follow the existing sloped sheet, clear of its ribs.
  const roof=at([-52.9,194.9],-.15),slope=5.5/21.8;
  out.places.push({n:'TAN · Roof view',c:[-53,195],go:[[-79,227],[-50,190],11],y:41,fly:true,key:1});
  for(const u of [-7.2,-2.4,2.4,7.2])for(const v of [-4.65,4.65]){
    const rack=(x,y,z,w,h,d,c)=>roof.B(u+x,13.15-(v+z)*slope+y,v+z,w,h,d*Math.hypot(1,slope),c,{rx:Math.atan(slope)});
    rack(0,.24,0,4.26,.115,8.47,'#a3a8aa');
    rack(0,.311,0,4.16,.054,8.36,'#203453');
    for(let j=-3;j<=3;j++)rack(0,.348,j*1.045,4.17,.024,.033,'#8695a6');
    for(const x of [-1.04,0,1.04])rack(x,.349,0,.028,.025,8.35,'#65778a');
    for(const x of [-1.6,1.6])rack(x,.11,0,.08,.2,8.18,STEEL);
  }
  groundFloor(api,k);
  /* forecourt: cream paving ruled with maroon, low planters and hedges */
  k.B(23, 0.012, 7.6, 58, 0.024, 13.6, '#cbc2ab', { k: 'pv' }); for (let i = 0; i < 20; i++) k.B(-5.5 + i * 3, 0.03, 7.6, 0.34, 0.016, 13.6, '#7d3f3c'); for (const v of [2.6, 5.6, 8.6, 11.6]) k.B(23, 0.032, v, 58, 0.016, 0.34, '#7d3f3c');
  for (const [a, b] of [[13, 21.6], [33.4, 44.6]]) { const L = b - a; k.B((a + b) / 2, 0.3, 2.9, L, 0.6, 0.2, '#c9c8c3', pl); k.B((a + b) / 2, 0.25, 1.9, L, 0.4, 1.8, '#4d4034'); const q = k.Q((a + b) / 2, 1.9); K.hedge(q[0], q[1], L - 0.3, 0.85, 1.5, 0, 0.35); k.S((a + b) / 2, 1.95, L, 2.1, 1.2); }
  for (const [u, r] of [[8.5, 1.05], [19.5, 0.75], [31, 0.7], [37.5, 0.85], [47.5, 0.9]]) { const q = k.Q(u, 10.4); K.ball(q[0], r * 0.95, q[1], r, r * 1.05); K.ball(q[0] + r * 0.4, r * 1.35, q[1] + 0.2, r * 0.7, r * 0.75); }
  (out.keep ||= []).push([[-74, 151.4], [-16, 151.4], [-16, 166.8], [-74, 166.8]]);
  out.places.push({ n: 'TAN Building', c: k.Q(22, 6), go: [k.Q(6.5, 17.5), k.Q(17.5, 0), 6.4], key: 1 });
  done('tan');
}

// TAN ground plan. Widths adjusted to fit the mapped shell. Furnishings
// follow the straight-row lecture room photographs, including the tutorial rooms.
function groundFloor({at,out},k){
  const ashColor='#87817a';
  const Y=1.05,stone='#beae97',timber='#a47249',desk='#68342b',metal='#423c39';
  const pad=(f,x,z,w,d,h)=>{
    out.floors.push({p:[f.Q(x-w/2,z-d/2),f.Q(x+w/2,z-d/2),f.Q(x+w/2,z+d/2),f.Q(x-w/2,z+d/2)],h});
  };
  const partition=(f,x,z,w,d,h=4.55,c=WHITE)=>{
    f.B(x,h/2,z,w,h,d,c,{k:'pl'});
    f.S(x,z,w,d,h);
  };
  const visit=(n,f,x,z,a,b)=>out.places.push({n:'TAN · '+n,c:f.Q(x,z),go:[f.Q(x,z),f.Q(a,b),Y+1.57],y:Y,key:1});
  const floor=(f,x,z,w,d)=>{
    f.B(x,Y/2,z,w,Y,d,stone,{k:'gr'});
    pad(f,x,z,w,d,Y);
  };
  floor(k,27.5,-10,11,6.05);
  k.B(27.5,7.7,-10,11,.22,6.1,WHITE);
  for(const x of [23.4,27.5,31.6])for(const z of [-8.7,-11.6]){
    k.C(x,7.56,z,.19,.067,'#ffefcd',{k:'e'});
  }
  for(const x of [22.37,32.63]){
    k.B(x,5.08,-10,.46,1.28,6,'#707782');
    for(let j=0;j<6;j++)k.B(x,3.33,-7.55-j,.31,4.51,.063,WHITE);
  }
  for(let i=0;i<3;i++)floor(k,7.6+i*14.2,-15.5,14.23,5.05);
  k.B(21.8,4.51,-15.5,42.8,.19,5.05,WHITE);
  for(let i=0;i<14;i++)k.B(1.9+i*3.05,4.39,-15.5,1.47,.057,.29,'#fff3cd',{k:'e'});
  for(const x of [23.5,31.4]){
    k.B(x,2.39,-12.67,.54,2.68,.51,'#dad0b9',{k:'tm'});
    k.B(x,1.23,-12.67,.62,.36,.59,'#545355');
    k.S(x,-12.67,.56,.52,4);
  }
  for(let j=0;j<11;j++) k.B(22.5+j,Y+.004,-10,.014,.009,6,'#877d72');
  for(let j=0;j<6;j++) k.B(27.5,Y+.004,-7.5-j,11,.009,.014,'#877d72');
  // North-east service rooms remain closed.
  partition(k,6.55,-9.92,12.1,6.14);
  partition(k,.64,-15.5,.24,5);partition(k,42.99,-15.5,.24,5);
  for(const x of [3.1,7.2]){
    k.B(x,2.23,-13.09,1.37,2.4,.15,desk);
    k.B(x,2.72,-13.19,.43,.68,.07,'#39474a');
  }
  for(const x of [1.4,2.6]){
    k.B(x,2.09,-17.53,1.11,2.08,.83,'#5b3940');
    k.B(x,2.37,-17.09,.87,1.34,.056,'#28353b');
    for(let j=0;j<4;j++)for(let a=0;a<4;a++)k.B(x-.318+a*.21,1.94+j*.3,-17.05,.149,.22,.055,['#aa643e','#bd8d36','#637c66'][a%3]);
    k.S(x,-17.53,1.11,.84,3);
  }
  partition(k,17.36,-26.04,1.58,16.2);
  const room=(name,x,z,angle,w,d,rows,cols,rise)=>{
    const f=at(k.Q(x,z),k.th+angle),front=-d+.08;
    // A broad centre aisle leads straight to the teaching wall.
    for(const s of [-1,1]){
      partition(f,s*(w/2-.081),-d/2,.16,d,4.52,timber);
      for(let i=0;i<d-1;i++)f.B(s*(w/2-.17),2.45,-.75-i,.035,3.98,.044,'#755135');
      f.B(s*(w/2-.2),1.09,-d/2,.065,.32,d,'#483830');
      f.B(s*(w/2-.29),4.27,-d/2,.14,.055,d,'#fff4d6',{k:'e'});
      const b=w/2-1.02;
      partition(f,s*(1.02+b/2),-.083,b,.166,4.52,timber);
      f.B(s*1.054,2.23,-.633,.094,2.36,1.1,desk);
      f.S(s*1.054,-.633,.1,1.1,3.5);
    }
    partition(f,0,front,w,.16,4.52,timber);
    f.B(0,3.92,-.08,2.07,1.13,.19,timber);
    f.T(name.toUpperCase(),0,3.73,.025,1.93,.27,{bg:'#263443',fg:'#eeeadb'});
    f.B(0,4.51,-d/2,w,.17,d,'#f2ebd8');
    const pitch=(d-4.1)/rows;
    const low=Y-rise*(rows-1);
    floor(f,0,-.84,w,1.72);
    for(let j=0;j<rows;j++){
      const v=-1.7-(j+.5)*pitch,h=Y-j*rise;
      f.B(0,h/2,v,w,h,pitch+.008,'#d6c8ad',{k:'gr'});
      pad(f,0,v,w,pitch+.008,h);
      for(const s of [-1,1]){
        const n=s<0?Math.floor(cols/2):Math.ceil(cols/2);
        const sw=Math.min(.65,(w/2-.97)/Math.ceil(cols/2)),width=n*sw,center=s*(.74+width/2);
        f.B(center,h+.76,v-.27,width,.073,.34,desk);
        f.B(center,h+.594,v-.39,width,.3,.054,desk);
        f.S(center,v,width,pitch*.83,h+.94);
        for(let i=0;i<n;i++){
          const u=s*(.74+(i+.5)*sw);
          f.B(u,h+.25,v+.06,.086,.48,.32,metal);
          f.B(u,h+.448,v+.068,.435,.064,.356,'#cd9d65');
          f.B(u,h+.726,v+.249,.444,.494,.055,'#d4ac76',{rx:.093});
          for(let a=-1;a<=1;a++)f.C(u+a*.084,h+.84,v+.291,.019,.013,metal,{rx:Math.PI/2,s:1});
        }
      }
    }
    f.B(0,low/2,-d+1.2,w,low,2.42,'#dacbae',{k:'gr'});
    pad(f,0,-d+1.2,w,2.42,low);
    f.B(0,low+.008,-d+2.19,w,.016,.31,'#515868');
    f.B(0,low+1.69,front+.13,5.9,1.78,.092,metal);
    f.B(0,low+1.69,front+.191,5.76,1.65,.042,'#e6ebe1');
    for(const x of [-2.76,-.08,2.76]) f.B(x,low+1.67,front+.228,.017,1.58,.025,'#a3a4a0');
    for(const x of [-1.2,1.26]) f.B(x,low+.892,front+.267,.16,.033,.036,x>0?'#853636':'#253735');
    for(const s of [-1,1]){
      f.B(3.26*s,low+2.32,front+.189,.32,.53,.22,'#353637');
      f.B(3.26*s,low+2.32,front+.315,.25,.45,.032,'#202224');
    }
    f.B(0,low+.84,front+.25,5.85,.045,.16,ashColor);
    f.B(-2.31,low+.57,front+1.19,.81,1.14,.59,desk);
    f.B(-2.31,low+1.18,front+1.19,.93,.084,.74,timber,{rx:.13});
    f.S(-2.31,front+1.19,.92,.69,2);
    for(const u of [-w*.31,0,w*.31])for(let a=0;a<5;a++)f.C(u,4.406,-1.15-a*(d-2.31)/4,.143,.043,'#fff3d6',{k:'e'});
    visit(name,f,0,-1.21,0,-d);
  };
  room('91 East',17.3,-13,Math.PI,9.4,12.46,7,13,0);
  room('91 West',39,-13,Math.PI,12,12.46,7,13,0);
  for(const [x,n] of [[24.25,1],[36.45,2]])room('120 Hall '+n,x,-18,0,12.2,15.89,10,12,.066);
  for(const [x,n] of [[4.51,1],[12.53,2]])room('Tutorial '+n,x,-18,0,8.02,12.2,9,8,0);
  // Close the service strip up to the southern boundary.
  partition(k,8.51,-32.11,16.02,3.8);
  partition(k,18.65,-37.16,35.93,6.44);
  partition(k,26.4,-41.71,19.82,2.67);
  partition(k,44.06,-15.48,1.93,4.91);
  visit('Lobby',k,26,-8.72,28,-15.55);
}
