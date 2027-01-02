import { auditorium } from './centralDetails.js';
// E and F Blocks, the workshops, the ELC, Venture Lab, TSLAS and the auditorium.
// Outlines from the map, heights and fronts from the photo reports in docs/references. South is +z.
// Guessed: every side without a photo (workshop north-west, ELC north, TSLAS north and east, auditorium north, west and south).
import { HP, kit, pl, rect, s1 } from './sides.js';

export const ACADEMIC = [7, 32, 42, 52, 54, 70, 77, 201];

export function buildAcademic(api, K) {
  const { at, solid, out } = api, { rn, put, sides, pane, wall, quad, P3, done, box, seg, jali } = kit(api, 7703), DARK = '#1b2226';
  const flower = (g, n) => { g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.fillStyle = '#000'; const h = n / 2; for (const x of [0, 1]) for (const y of [0, 1]) { const a = (x + 0.5) * h, b = (y + 0.5) * h; for (const [p, q] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { g.beginPath(); g.ellipse(a + p * h * 0.22, b + q * h * 0.22, q ? h * 0.13 : h * 0.2, q ? h * 0.2 : h * 0.13, 0, 0, 7); g.fill(); } g.fillRect(a - h * 0.47, b - h * 0.47, h * 0.17, h * 0.17); } };
  const weave = (g, n) => { g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.fillStyle = '#000'; const s = n / 4; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x * 3 + y) % 4 !== 1) g.fillRect(x * s + 5, y * s + 7, s - 9 + (x + y) % 2 * 4, s - 14); }, dots = (g, n) => { g.fillStyle = '#fff'; g.fillRect(0, 0, n, n); g.fillStyle = '#000'; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc((x + 0.5) * 16, (y + 0.5) * 16, 3.4, 0, 7); g.fill(); } };
  const rail = (k, u0, u1, y, v, c = '#17191b') => { const L = u1 - u0; k.B((u0 + u1) / 2, y + 1, v, L, 0.06, 0.06, c, s1); for (let u = u0; u <= u1 + 0.01; u += L / Math.max(1, Math.round(L / 0.18))) k.B(u, y + 0.5, v, 0.025, 1, 0.025, c, s1); };
  const kerb = (k, u0, u1, v) => { for (let u = u0, i = 0; u < u1; u += 0.6, i++) k.B(u + 0.3, 0.09, v, 0.6, 0.18, 0.16, i % 2 ? '#e8e7e2' : '#1c1c1d', s1); };
  const scr = { red: jali(1.2, flower, '#b5564f'), grey: jali(1.2, flower, '#b9b9b6'), dark: jali(0.9, weave, '#56534f') };

  /* ───────── E and F Blocks: eight-sided courts behind standing screens ───────── */
  for (const e of [
    { n: 'F Block', w: '#8c2f2b', j: scr.red, jc: '#b5564f', H: 13, tower: 1, P: [[312.8, 182.7], [321.6, 174.7], [334.9, 189.1], [326.5, 196.9], [326.2, 199.9], [334.4, 208.8], [319.5, 222.6], [311.4, 214.1], [308, 213.8], [299.2, 221.8], [285.9, 207.3], [288.4, 205.1], [285.3, 201.5], [285.9, 192.7], [288.8, 189.6], [286.6, 187.2], [301.5, 173.5], [310.1, 182.7]], C: [[309.1, 186.9], [299.1, 195.9], [299.1, 199.3], [308, 209.1], [311.4, 209.5], [321.4, 200.5], [321.4, 197], [312.6, 187.2]] },
    { n: 'E Block', w: '#ecece9', j: scr.grey, jc: '#b9b9b6', H: 12.6, P: [[295.9, 267.1], [299.1, 263.9], [295.7, 260], [295.8, 254.5], [299.3, 251.4], [296.3, 248.4], [309.1, 236], [316.4, 243.5], [320, 244], [327.4, 236.9], [339.6, 249.3], [332.2, 256.4], [332.1, 259.4], [339.3, 266.8], [326.5, 279.1], [319.2, 271.7], [316.4, 271.5], [308.1, 279.5]], C: [[308, 255.6], [316.7, 247.1], [319.9, 247.2], [328.1, 255.5], [328.2, 258.8], [327, 259.9], [319.5, 267.2], [316.2, 267.3], [307.9, 259]] },
  ]) {
    const { H, w, P, C } = e, ST = '#8f9294';
    sides(P).forEach(({ k, L, m, n }, i) => {
      const entry=i===(e.tower?17:2);
      if(entry){
        wall(k,0,L,3.48,H,w);
        const gap=e.tower?1.35:1.24;
        for(const [a,b] of [[0,L/2-gap],[L/2+gap,L]]) if(b-a>.01){
          wall(k,a,b,0,3.48,w);
          k.S((a+b)/2,-.15,b-a,.3,3.48);
        }
        if(!e.tower){
          pane(k,.12,L-.12,2.82,3.46,.04,6,{f:'#e0ded1'});
          for(const s of [-1,1]){
            k.B(L/2+s*gap,1.48,.08,.105,2.85,.17,'#c7c5b8');
            pane(k,L/2+s*1.93-.55,L/2+s*1.93+.55,.16,2.82,.045,2,{bars:[1.11]});
          }
        }
      }else{
        wall(k,0,L,0,H,w);
        k.S(L/2,-.15,L,.3,H);
      } k.B(L / 2, H - 0.3, 0.3, L + 0.5, 1.1, 0.7, w, pl);
      if (L < 16) { if (!e.tower && n[0] < -0.9 && L > 5) { pane(k, L / 2 - 1, L / 2 + 1, 9.1, 10.6, 0.03, 3, { f: '#f2f2ee', bars: [10.25], c: '#6d665a' }); } return; }
      const t = L / 15, V = 1.35, pat = 'PLPPLPPLPPLPPLP'; for (let f = 0; f < 3; f++) for (let i = 0; i < 5; i++) { const u = ((i + 0.5) * L) / 5; pane(k, u - 1.3, u + 1.3, f * 4.1 + 1, f * 4.1 + 2.7, 0.02, 3, { f: '#5b6063' }); }
      for (let i = 0; i < 15; i++) { const a = i * t, u = a + t / 2; for (const s of [0.03, t - 0.03]) k.B(a + s, 5.4, V, 0.07, 10.4, 0.09, ST);
        if (pat[i] === 'P') { e.j.add(k, a + 0.05, a + t - 0.05, 0.35, 10.6, V); for (let y = 0.35; y < 11; y += 2.56) k.B(u, y, V, t, 0.06, 0.07, e.jc, s1); }
        else { for (let y = 0.45; y < 11.9; y += 0.3) k.B(u, y, V + 0.08, t - 0.08, 0.07, 0.24, '#55595b', { rx: 0.5, s: y > 6 ? 0 : 1 }); for (const s of [0.05, t - 0.05]) { k.B(a + s, 6.1, V + 0.1, 0.09, 12, 0.1, ST); k.B(a + s, 11.9, V / 2, 0.08, 0.08, V, ST); k.B(a + s, 11.1, V / 2, 0.07, 0.07, 2.1, ST, { rx: 0.85 }); k.B(a + s, 4.2, V / 2, 0.07, 0.07, V, ST, s1); } k.B(u, 12.05, V / 2, t, 0.07, 0.07, ST); } }
      const q = [k.Q(0, V + 0.2), k.Q(L, V + 0.2), k.Q(L, -1), k.Q(0, -1)]; solid(q, 12); void m;
    });
    // Both portals meet the closing side of the surveyed court polygon.
    const level=e.tower?.75:.16, trim=e.tower?'#934737':'#667779';
    const floor=(k,x,v,l,d,y=level)=>{
      k.B(x,y-.061,v,l,.122,d,'#b7afa0',{k:'pv'});
      put('floors',[{p:[k.Q(x-l/2,v-d/2),k.Q(x+l/2,v-d/2),k.Q(x+l/2,v+d/2),k.Q(x-l/2,v+d/2)],h:y}]);
    };
    const tunnel=e.tower?at([311.45,180.45],Math.PI):at([295.45,257.25],HP);
    const depth=e.tower?6.7:12.6;
    floor(tunnel,0,-depth/2,2.76,depth+.32);
    tunnel.B(0,3.57,-depth/2,2.85,.18,depth,'#ded9d0',pl);
    for(let j=1;j<depth;j+=2.5) tunnel.B(0,3.44,-j,1.18,.055,.17,'#fff0c8',{k:'e'});
    for(const s of [-1,1]){
      tunnel.B(s*1.44,1.74,-depth/2,.16,3.48,depth,'#ede8df',pl);
      tunnel.S(s*1.44,-depth/2,.16,depth,3.48);
      tunnel.B(s*1.34,level+.11,-depth/2,.05,.22,depth,trim);
      if(!e.tower) for(let j=0;j<25;j++)tunnel.B(s*1.35,1.83,-.4-j*.48,.045,3.17,.083,'#b4b5b0');
    }
    if(!e.tower){
      tunnel.B(1.29,1.35,-4,.12,2.38,1.15,'#774631');
      tunnel.C(1.18,1.33,-3.59,.028,.27,'#d5c29e');
    }
    sides(C).forEach(({k,L},i)=>{
      const b=at(k.Q(L,0), k.th+Math.PI), portal=i===C.length-1;
      b.B(L/2,12.29,-1.19,L,.16,2.72,'#d7d1c5',pl);
      b.B(L/2,H-.25,.15,L,.9,.5,e.tower?'#d9cfc8':w,pl);
      for(let f=0;f<3;f++){
        const y=f*4.1;
        if(f){
          wall(b,0,L,y,y+1,trim);
          b.B(L/2,y+1,.02,L,.064,.38,'#ded8c9');
          b.B(L/2,y,-1.2,L,.2,2.4,'#b4b0a6',pl);
        }
        if(f||!portal){
          b.B(L/2,y+2.1,-2.3,L,4.2,.2,'#e5dfce',pl);
          if(!f) b.S(L/2,-2.3,L,.23,4);
        }
        const bays=Math.max(1,Math.round(L/3.35));
        for(let j=0;j<bays;j++){
          const a=j*L/bays,u=a+L/bays/2;
          const post = e.tower && i === C.length-2 && j === 0 ? .61 : a;
          b.B(post,y+2,0,.31,4.12,.31,'#d8d5cb',pl);
          if(!f)b.S(post,0,.31,.31,4);
          if((portal&&!f)||L<2)continue;
          if(j%3===0){
            b.B(u,y+1.27,-2.16,1.08,2.54,.12,'#704738');
            b.B(u,y+1.86,-2.08,.74,.85,.048,'#27343a',{k:'g'});
            b.C(u+.37,y+1.23,-2,.023,.38,'#c9b799');
          }else pane(b,u-.88,u+.88,y+1.27,y+2.68,-2.12,3,{f:trim});
          if(!f)b.B(u,3.94,-1.15,.95,.07,.14,'#ffedc2',{k:'e'});
        }
      }
    });
    out.roof(P,H+.1,'#a29b90',[C]);
    out.places.push({n:'',p:P,c:P[0]});
    const g=e.tower?[310.25,198.1]:[318,257.25], c=at(g);
    put('keep',[P]);
    for(const x of [-6.85,6.85])for(const z of [-6.85,6.85])floor(c,x,z,13.7,13.7);
    c.C(0,level+.24,0,2.15,.48,trim);
    c.C(0,level+.49,0,2.21,.075,'#d1c7b5');
    c.C(0,level+.54,0,1.92,.05,'#67503b');
    c.S(0,0,3.88,3.88,1.6);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      K.ball(g[0]+1.36*Math.cos(a),level+.83,g[1]+1.36*Math.sin(a),.67,.62);
    }
    K.ball(g[0],level+1.54,g[1],1.29,1.52);
    // Inferred courtyard seating, set back from the entrance axis.
    for(const side of [-1,1]){
      const seat=at(e.tower?[g[0]+side*5,g[1]]:[g[0],g[1]+side*5],e.tower?side*HP:side===1?Math.PI:0);
      for(const u of [-.91,.91]){
        seat.B(u,level+.21,0,.16,.42,.56,'#797775');
        seat.B(u,level+.64,-.26,.048,.58,.055,'#494743');
      }
      for(let j=0;j<4;j++){
        seat.B(0,level+.444,-.204+j*.136,2.38,.061,.119,'#99603d');
        seat.B(0,level+.56+j*.111,-.225,2.38,.092,.053,'#915c3d');
      }
      seat.S(0,0,2.38,.55,level+.92);
    }
    const eye=tunnel.Q(.54,-depth-1.42);
    out.places.push({n:e.n+' · Court',c:eye,go:[eye,g,level+1.62],y:level,key:1});

  }
  { // F: white folded stair tower in the north notch
    const k = at([311.45, 182.7], Math.PI), W = '#e6e4de', R = '#8c2f2b', E = 4.7, V = 6.6, M = 4.6; for (const s of [-1, 1]) {
      const f = s < 0 ? seg(k, -E, V, 0, M) : seg(k, 0, M, E, V); k.B(s * E, 6.4, V, 0.5, 12.8, 0.6, W, pl); for (const [y, h] of [[4.5, 0.9], [8.7, 0.6], [12.4, 0.6]]) f.k.B(f.L / 2, y, 0, f.L, h, 0.4, W, pl); f.k.B(f.L / 2, 13.2, 0.15, f.L + 0.4, 1, 0.5, R, pl); for (const [a, b] of [[4.95, 8.4], [9, 12.1]]) { scr.red.add(f.k, 0.25, f.L - 0.2, a, b, 0.05); f.k.B(f.L / 2, (a + b) / 2, -0.5, f.L, b - a, 0.05, '#7f3f3b', pl); }
      const a=s<0?-E:1.94,b=s<0?-1.94:E;
      k.B((a+b)/2,2.31,2.2,b-a,3.38,.22,W,pl);
      k.S((a+b)/2,2.2,b-a,.22,4);
      pane(k,s<0?-1.94:.35,s<0?-.35:1.94,3.01,3.43,2.25,2,{f:'#d9d2bd'});
      for(const d of [.36,1.91]) k.B(s*d,1.92,2.25,.08,2.36,.13,'#d9d2bd');
      k.B(s*1.68,1.86,2.28,.46,2.22,.062,'#3b4448',{k:'g'});
      k.S(s*1.68,2.28,.46,.08,3);
      for (let j = 0; j < 10; j++) k.B(s * (1.3 + j * 0.34), 2.75 + j * 0.16, 4.1, 0.36, 0.34, 1.4, W, pl); k.B(s * 3, 4.45, 4.9, 3.8, 0.05, 0.05, '#17191b', { rz: s * 0.44 }); for (let j = 0; j < 12; j++) k.B(s * (1.3 + j * 0.3), 3.35 + j * 0.142, 4.9, 0.03, 0.95, 0.03, '#17191b', s1);
      for (const y of [4.1, 8.3]) { k.B(s * (E + 1.5), y, 4.6, 3, 0.3, 2.6, W, pl); k.B(s * (E + 1.4), y - 0.5, 4.6, 0.3, 0.9, 2, W, pl); rail(k, s * E - (s < 0 ? 2.9 : 0), s * E + (s > 0 ? 2.9 : 0), y + 0.15, 5.85); } k.B(s * (E + 1.3), 0.45, 5.6, 2.6, 0.9, 1.4, R, pl); const q = k.Q(s * (E + 1.3), 5.6); K.hedge(...q, 2.3, 0.5, 1.1, 0, 0.9); k.B(s * 2.5, 13.68, 2.8, 5, 0.1, 7.4, '#a29b90'); }
    k.B(0, 2, 2.3, 0.7, 2.8, 0.6, W, pl); k.B(0, 8.4, M, 0.12, 7.8, 0.3, W); k.B(0, 0.38, 3.3, 9, 0.75, 2.6, '#8f9391', pl); for (let j = 0; j < 5; j++) k.B(0, 0.075 + j * 0.15, 6.4 - j * 0.36, 8.8, 0.15, 0.4, '#8b8f8e', pl);
    k.S(0,2.3,.7,.6,3); for (const s of [-1, 1]) k.S(s * E, V, 0.6, 0.6, 12);
    for(let j=0;j<=5;j++){
      const a=j===5?2.03:6.24-j*.36,b=j===5?4.8:a+.36;
      put('floors',[{p:[k.Q(-4.4,a),k.Q(4.4,a),k.Q(4.4,b),k.Q(-4.4,b)],h:Math.min(5,j+1)*.15}]);
    }
    const g = at([311.45, 172.5], Math.PI); g.B(0, 0.012, -3, 34, 0.024, 14, '#b3a597', { k: 'pv' }); put('keep', [[g.Q(-17, -10), g.Q(17, -10), g.Q(17, 4), g.Q(-17, 4)]]); const A = [[-8, -1], [8, -1], [0, 3.4]]; A.forEach((a, i) => { const b = A[(i + 1) % 3], f = seg(g, ...a, ...b); kerb(f.k, 0, f.L, 0); }); out.places.push({ n: 'F Block', c: [311, 170], go: [[321, 156], [311, 178], 6], key: 1 });
  }
  { // E: covered walk to the west door
    const k = at([247.9, 257.3]), L = 47.5;
    for(let x=2.65;x<L;x+=6.6) k.B(x,2.99,0,1.25,.05,.21,'#ffefcf',{k:'e'});
     k.B(L / 2, 3.2, 0, L, 0.35, 4.2, '#d4d2ca', pl); k.B(L / 2, 3.1, 0, L + 0.1, 0.14, 4.3, '#6d747a', s1); k.B(L / 2, 0.08, 0, L, 0.16, 3.6, '#aaa69c', { k: 'pv' }); for (let u = 1; u < L - 1; u += 3.3) for (const v of [-1.7, 1.7]) { k.C(u, 1.55, v, 0.17, 3.1, '#a9a59c'); k.S(u, v, 0.3, 0.3, 3); } for (let u = 0; u < L; u += 20) put('floors', [{ p: [k.Q(u, -1.8), k.Q(Math.min(L, u + 20), -1.8), k.Q(Math.min(L, u + 20), 1.8), k.Q(u, 1.8)], h: 0.16 }]); put('keep', [[k.Q(0, -2.2), k.Q(L, -2.2), k.Q(L, 2.2), k.Q(0, 2.2)]]); out.places.push({ n: 'E Block', c: [290, 250], go: [[268, 261], [297, 257], 5.5], key: 1 });
  }

  /* ───────── workshops: one long red building with a passage through the middle ───────── */
  {
    const R = '#8a2724', CR = '#ddd0a8', Y = 3.8, PX = 66.1, k = at([166.5, 136.1]), L = 151.8, P = [[166.5, 105.9], [166.5, 136.1], [318.3, 136.5], [318.4, 106.5], [312.8, 106.5], [312.8, 118.3], [288.5, 118.3], [288.6, 106.4], [245.9, 106.2], [245.9, 122.4], [236.9, 122.4], [236.9, 126.7], [228.3, 126.7], [228.3, 121], [222.2, 121], [222.2, 106.1]];
    const iron='#45403b', br = pl, frame = (u, y, w, h, n, glass = 1) => { const d = 0.5; k.B(u, y, 0.02, w - 0.2, h - 0.2, 0.06, glass ? DARK : '#cfc7ae', glass ? { k: 'g' } : pl); for (const s of [-1, 1]) { k.B(u + (s * w) / 2, y, d / 2, 0.14, h + 0.14, d, CR, pl); k.B(u, y + (s * h) / 2, d / 2, w, 0.14, d, CR, pl); } for (let i = 1; i < n; i++) k.B(u - w / 2 + (i * w) / n, y, d / 2, i % 2 ? 0.05 : 0.12, h, i % 2 ? 0.1 : d, i % 2 ? '#4a2f26' : CR, s1); };
    for (const [a, b] of [[0, PX - 2.6], [PX + 2.6, L]]) {
      k.B((a + b) / 2, Y / 2, -0.15, b - a, Y, 0.3, R, br); k.B((a + b) / 2, Y + 0.06, -0.1, b - a, 0.14, 0.5, CR, pl); const n = Math.round((b - a) / 7.2), w = (b - a) / n;
      for(let i=0;i<n;i++){
        const u=a+(i+.5)*w, near=Math.abs(u-PX)<7, right=u>PX;
        for(const dx of [-1.35,0,1.35])frame(u+dx,3,.65,.65,1,rn()<.7);
        if(near){
          // The labs and workshop have different reveals on either side of the portal.
          frame(u,1.5,4.5,1.3,1);
          const fins=right?[-1.34,-.53,.36,1.37]:[-1.25,-.35,1.22];
          for(const dx of fins)k.B(u+dx,1.5,.38,.105,1.23,.75,CR,pl);
          for(const h of [.85,2.15])k.B(u,h,.56,4.62,.12,.52,CR,pl);
          for(const dx of [-2.25,2.25])k.B(u+dx,1.5,.62,.14,1.43,.4,CR,pl);
          for(const h of [1.2,1.64])k.B(u,h,.098,4.4,.045,.059,'#867663',s1);
          k.B(u,1.5,.085,.78,1.2,.048,'#ae9e79',pl);
          k.B(u,.78,.74,4.6,.04,.08,'#846f55',s1);
        }else if(i%4===3){
          frame(u,1.5,4.5,1.3,1,0);
          k.B(u+1,1.5,.1,1.8,1.1,.06,'#efefec');
        }else frame(u,1.5,4.5,1.3,4);
        if(rn()<.6||near){
          const x=near?u+(right?-.8:.84):u+2.7;
          K.acUnit(k,x,2.8,.72);
          for(const dx of [-.31,.31]){
            k.B(x+dx,2.42,.45,.049,.06,.94,iron,s1);
            k.B(x+dx,2.27,.22,.047,.048,.55,iron,{rx:-.64,s:1});
          }
          for(let j=-3;j<=3;j++)k.B(x-.13+j*.055,2.8,.929,.012,.42,.018,'#9c9e9b',s1);
          k.B(x+.45,2.7,.38,.034,.037,.79,'#b6aea0',s1);
        }
        const drain=u+w/2;
        k.C(drain,Y/2,.12,.06,Y,'#70201c',s1);
        for(const y of [.24,1.84,3.51])k.C(drain,y,.12,.078,.08,'#ac6457',s1);
        k.C(drain,.14,.21,.062,.23,'#672321',{rx:HP,s:1});
      }
    }
    for (let y = 0.1; y < Y; y += 0.1) for (const [a, b] of [[0, PX - 2.6], [PX + 2.6, L]]) k.B((a + b) / 2, y, 0.003, b - a, 0.012, 0.012, '#6f1f1c', s1); // brick courses under the paint
    { const n = at([236.9, 126.7], Math.PI); for (const u of [1.1, 7.4]) n.B(u, Y / 2, -0.15, 2.3, Y, 0.3, R, pl); n.B(4.3, 3.6, -0.15, 4.2, 0.5, 0.3, CR, pl); }
    for (const s of [-1, 1]) { k.B(PX + s * 2.05, 2.6, -0.6, 1.1, 5.2, 1.5, R, br); k.B(PX + s * 1.38, 1.65, 0.1, 0.24, 3.3, 0.4, CR, pl); k.B(PX + s * 1.42, 1.65, -7, 0.14, 3.3, 14, '#e5e1d2', pl); k.S(PX + s * 2.05, -6.7, 1.3, 14.4, 5); } k.B(PX, 4.35, -0.6, 5.2, 1.7, 1.5, R, br); k.B(PX, 3.4, 0.1, 3, 0.24, 0.4, CR, pl); k.B(PX, 5.27, -0.55, 5.4, 0.16, 1.8, CR, pl); k.B(PX, 3.4, -7, 2.9, 0.14, 14, '#e5e1d2', pl); k.B(PX, 0.02, -6.5, 2.8, 0.04, 15, '#9c9a94', pl); k.B(PX, 5.5, -0.3, 0.3, 0.3, 0.3, '#26292b', s1);
    for (let i = 0; i < 5; i++) { const u = PX + (i - 2) * 0.88; k.B(u, 4.72, 0.2, 0.62, 0.62, 0.12, CR, pl); const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>P3(k,u+x*.31,4.72+y*.31,.26));
      for(let j=0;j<4;j++)quad(CR,corners[j],corners[(j+1)%4],P3(k,u,4.72,.55));
    } k.B(PX,3.85,.23,4.49,.56,.096,'#394350'); k.T(['← MECHANICAL ENGINEERING LABS','CENTRAL WORKSHOP →'], PX, 3.85, 0.3, 4.4, 0.49, { bg: '#1f3f9a', fg: '#ffffff', wt: 700 });
    // Twin drinking taps and stone trough in the July 2025 south entrance photograph.
    const tap=PX+3.5, metal='#aaa9a1';
    k.B(tap,.84,.49,1.35,.13,.83,DARK,{k:'tm'});
    k.B(tap,.912,.48,1.17,.021,.61,'#14171a');
    for(const d of [-1,1]){
      k.B(tap+d*.59,.43,.47,.13,.86,.8,DARK,{k:'tm'});
      k.B(tap+d*.84,2.12,.55,.047,.053,1.13,iron,{rx:-.36,s:1});
      const x=tap+d*.3;
      k.C(x,1.23,.26,.036,.37,metal,{rx:HP});
      k.C(x,1.18,.433,.035,.146,metal);
      k.C(x,1.284,.345,.025,.123,metal);
      k.B(x,1.353,.344,.12,.028,.05,metal);
      k.C(x,.93,.44,.062,.012,metal);
    }
    k.C(tap,.4,.41,.054,.8,'#847f79');
    k.S(tap,.47,1.34,.86,1);
    k.B(PX,5.5,-.14,.27,.17,.026,'#fff2db',{k:'e'});
    for(let j=0;j<6;j++)for(const d of [-1,1])k.B(PX+1.55*d,.102,.62+j*.47,.16,.2,.46,j%2?DARK:CR);
    for(const v of [-2,-6.6,-11]){
      k.B(PX,3.31,v,1.04,.055,.25,'#fff1dd',{k:'e'});
      k.B(PX,.05,v,2.63,.014,.032,'#716d68',s1);
    }
    out.places.push({n:'Workshops · Portal',c:k.Q(PX,1),go:[k.Q(PX+.35,9.6),k.Q(PX,0),2.58],key:1});
    k.B(PX + 3.5, 1.4, 0.05, 1.3, 1, 0.1, '#d9d6cc', pl); k.B(PX + 3.5, 2.35, 0.6, 1.8, 0.1, 1.2, CR, pl); k.B(PX - 5, Y + 1, -3.4, 5, 2, 4, '#e0d9c0', pl); rail(k, PX - 9, PX - 7.4, Y, -1.4, '#a53a30'); k.B(PX + 9, Y + 0.6, -3, 4, 1.2, 3, R, br);
    k.B(L / 2, 0.015, 1.6, L, 0.03, 3.1, '#a9a29a', { k: 'pv' }); for (let u = 4; u < L; u += 9) if (Math.abs(u - PX) > 4) k.B(u, 0.035, 1.6, 0.5, 0.01, 3.4, '#a5483f', { ry: 0.5, s: 1 }); kerb(k, 0, PX - 2.4, 3.3); kerb(k, PX + 2.4, L, 3.3); k.B(PX - 4.4, 4.5, 2.8, 0.26, 9, 0.22, '#aeaaa0', pl); k.S(PX - 4.4, 2.8, 0.4, 0.4, 5); k.C(PX - 3.1, 0.5, 2, 0.32, 1, '#1f6b46');
    // Power pole and the three lines visible over the portal.
    const pole=PX-4.4;
    k.B(pole,.76,2.8,.275,1.52,.243,'#d3cfc1',pl);
    for(const end of [pole-25,pole+25]){
      k.B(end,4.5,2.8,.22,9,.21,'#939086',pl);
      k.S(end,2.8,.22,.21,9);
      for(const h of [8.27,8.56,8.85]){
        k.C(end,h,2.8,.142,.091,iron,s1);
        if(end>pole)k.C(pole+.172,h,2.8,.075,.129,iron,s1);
        for(let j=0;j<10;j++){
          const x=j/10, a=h-2*x*(1-x),b=h-2*(x+.1)*(.9-x);
          k.B(pole+(end-pole)*(x+.05),(a+b)/2,2.8,2.51,.019,.019,iron,{rz:Math.atan((b-a)/((end-pole)/10)),s:1});
        }
      }
    }
    k.C(PX-3.1,1.01,2,.35,.11,'#254e44');
    k.B(PX-3.1,.86,2.31,.38,.163,.04,DARK);
    k.T('USE ME',PX-3.1,.62,2.328,.34,.12,{wt:800});
    k.S(PX-3.1,2,.64,.64,1.05);
    sides(P).forEach(({ k: q, L: l }, i) => { if (i === 1 || i === 11) return; const e = i === 2; q.B(l / 2, Y / 2, -0.15, l, Y, 0.3, e ? '#ebe8e0' : i === 0 || i > 8 ? R : '#ddd8cc', br); for (let u = 2.5; u < l - 1.5; u += 4.5) { pane(q, u - 0.9, u + 0.9, 1, 2.3, 0.03, 3, { f: '#d9d2bd' }); } if (e) for (const u of [4, 9]) { q.B(u, 2.4, 0.3, 1.3, 1.3, 0.6, '#ded9cd', pl); q.B(u, 2.4, 0.55, 1, 1, 0.14, DARK, { k: 'g' }); } });
    { // saw-tooth over the east half, flat roofs elsewhere
      const MG = '#a53a5c', x0 = 245.9, x1 = 318.3, r = at([0, 0]); for (const [z0, z1, a, b] of [[118.3, 131, x0, x1], [106.3, 118.3, x0, 288.6]]) { quad(MG, [a, 3.9, z1], [b, 3.9, z1], [b, 6.6, z0], [a, 6.6, z0]); for (let u = a + 0.5; u < b; u += 1) { const len = Math.hypot(z1 - z0, 2.7); r.B(u, 5.3, (z0 + z1) / 2, 0.06, 0.06, len, '#8f2f4d', { rx: Math.atan2(2.7, z1 - z0), s: 1 }); } const n = at([b, z0], Math.PI); pane(n, 0.3, b - a - 0.3, 4.1, 6.3, 0.02, Math.round((b - a) / 1.6), { f: '#4b4f50' }); n.B((b - a) / 2, 6.6, 0.1, b - a + 0.4, 0.12, 0.6, MG); for (const x of [a, b]) quad('#ebe8e0', [x, 3.8, z1], [x, 3.8, z0], [x, 6.6, z0]); for (let u = a + 8; u < b; u += 12) r.C(u, 6.1, z0 + 4, 0.35, 0.9, '#b9bcbd'); }
      out.roof(rect(x0, x1, 130.9, 136.4), Y, '#6a6660'); out.roof(rect(312.8, 318.4, 106.5, 118.4), Y, '#8b867c'); out.roof([[166.5, 105.9], [166.5, 136], [228.4, 136], [228.3, 121], [222.2, 121], [222.2, 106.1]], Y, '#8f8c85'); out.roof(rect(228.3, 246, 122.4, 136), Y, '#8f8c85'); r.B(196, Y + 0.1, 116, 24, 0.12, 14, '#dcdcd6');
    }
    // Pale steel gate photographed across the service lane, behind the public footpath.
    const gate=at([322.82,129.16]), steel='#77766d', green='#295544';
    gate.B(0,.023,-1.4,8.92,.046,26.2,'#a7a097',{k:'pv'});
    put('keep',[rect(318.35,327.32,114.65,140.86)]);
    for(const u of [-4.37,-2.8,0,2.8,4.37]){
      gate.B(u,1.23,0,.149,2.46,.19,steel);
      gate.B(u,2.47,0,.18,.047,.219,'#9c9989');
    }
    for(const side of [-1,1]){
      for(const [u,w] of [[1.4,2.65],[3.585,1.42]]){
        gate.B(u*side,1.16,0,w,2.16,.083,'#bec1be',pl);
        for(let i=0;i<=6;i++)gate.B(u*side,.08+.36*i,.032,w,.076,.115,steel);
      }
      gate.B(.21*side,1.24,.106,.032,.34,.065,DARK);
      gate.B(side*2.51,1.97,-6,.15,3.94,.22,green);
      gate.B(side*2.51,.29,-6,.43,.58,.54,'#888679',pl);
      gate.S(side*2.51,-6,.43,.54,3.94);
    }
    gate.S(0,0,8.94,.2,2.44);
    gate.B(0,3.96,-6,5.43,.22,.21,green);
    gate.C(0,3.78,-6,.109,.19,steel);
    out.places.push({n:'ELC · Service court',c:gate.Q(0,1),go:[gate.Q(-.6,14),gate.Q(.2,-1),3.64],key:1});
    box(166.5, 228.3, 106, 136, 5); box(237, 246, 122.4, 136.2, 5); box(245.9, 288.6, 106.3, 136.4, 6); box(288.5, 318.4, 118.3, 136.5, 6); box(312.8, 318.4, 106.5, 118.4, 4); put('keep', [rect(166, 319, 136, 139.6), rect(230.5, 234.7, 119, 138)]);
    out.places.push({ n: 'Workshops', c: [232, 141], go: [[233, 153], [232.3, 136], 3], key: 1 }, { n: '', p: P, c: [240, 125] });
  }

  /* ───────── ELC: white towers, woven dark screens, open frame on the roof ───────── */
  {
    const W = '#ecece8', F = 4.1, B = 12.3, T = 16.3, GR = '#a9a49a', P = [[346.5, 134.7], [337.3, 134.6], [337.4, 130.5], [327.3, 130.4], [327.3, 126.5], [331.9, 126.6], [332.1, 104.5], [326.8, 104.4], [326.9, 94.3], [346.9, 94.5]], S = sides(P), groove = (k, L) => { for (const y of [4.05, 4.3, 8.1, 8.35, 12.1, 12.35]) k.B(L / 2, y, 0.005, L, 0.035, 0.02, '#b9b9b4', s1); };
    const screen = (k, a, b, y0, y1, v = 0.12) => { k.B((a + b) / 2, (y0 + y1) / 2, v - 0.1, b - a, y1 - y0, 0.04, '#2b2b2c'); scr.dark.add(k, a, b, y0, y1, v); const n = Math.max(1, Math.round((b - a) / 1.3)); for (let i = 0; i <= n; i++) k.B(a + ((b - a) * i) / n, (y0 + y1) / 2, v + 0.02, 0.05, y1 - y0, 0.05, '#3a3836', s1); for (let y = y0; y <= y1 + 0.01; y += (y1 - y0) / Math.max(1, Math.round((y1 - y0) / 2.05))) k.B((a + b) / 2, y, v + 0.02, b - a, 0.05, 0.05, '#3a3836', s1); }, frameTop = (k, L) => { k.B(L / 2, T - 0.3, -0.25, L, 0.6, 0.5, W, pl); for (const u of [0.25, L - 0.25]) k.B(u, (B + T) / 2, -0.25, 0.5, T - B, 0.5, W, pl); };
    S.forEach(({ k, L }, i) => {
      if (i === 0) { wall(k, 0, L, F, B, W); groove(k, L); frameTop(k, L); wall(k, 0, 0.5, 0, F, W); wall(k, L - 0.7, L, 0, F, W); pane(k, 0.5, L - 0.7, 0.1, 3.5, -0.1, 7, { f: '#cfd3d2', c: '#4f6a68' }); wall(k, 0, L, 3.5, F, W); screen(k, L - 1.3, L - 0.6, 4.4, 15.4, 0.1); }
      else if(i===1){
        // West-facing entry between the two screened faces. See E and f13–14.
        const m=L/2, aluminum='#d2d6d5', basalt='#726e6a';
        wall(k,0,L,0,B,W);
        screen(k,.1,L-.5,4.4,B+.4);
        frameTop(k,L);
        pane(k,.24,L-.24,.12,3.47,.072,4,{f:aluminum,c:'#465d5e',bars:[2.51]});
        k.B(m,3.96,.61,L,.9,1.27,W,pl);
        k.T(['i-Qube','Experiential Learning Center'],m,3.96,1.254,L-.47,.72,{bg:'#eef0ec',fg:'#2f6f4f',wt:700});
        k.C(m,3.499,.74,.124,.033,'#fff5e0',{k:'e'});
        const path=(a,b,v0,v1)=>[k.Q(a,v0),k.Q(b,v0),k.Q(b,v1),k.Q(a,v1)];
        put('keep',[path(0,L,0,10.6)]);
        k.B(m,.059,5.12,L-.04,.118,10.32,'#a59e97',{k:'pv'});
        put('floors',[{p:path(.05,L-.05,0,10.26),h:.118}]);
        for(let j=0;j<11;j++)k.B(m,.121,.35+.94*j,2.51,.008,.021,basalt,s1);
        for(const d of [-1,1]){
          const x=m+d*(m-.435), handle=m+.107*d;
          k.B(m+d*(m-.111),1.78,.54,.2,3.49,1.1,W,pl);
          k.B(handle,1.34,.24,.035,.89,.039,'#afb6ba');
          for(const y of [.94,1.74])k.B(handle,y,.182,.04,.04,.14,aluminum);
          k.B(m+d*.46,.247,.166,.84,.17,.039,aluminum,s1);
          k.B(m+d*1.253,.128,5.06,.094,.019,10.08,basalt);
          k.B(x,.304,5.58,.77,.49,7.93,basalt,pl);
          k.B(x,.55,5.58,.8,.06,7.99,'#aaa49d',{k:'tm'});
          k.B(x,.586,5.58,.65,.031,7.84,'#48372d');
          k.S(x,5.58,.8,7.98,.67);
          K.pot(k,m+d*1.33,1.19,.118,1.14,'#a45136');
          for(let j=0;j<6;j++){
            const v=2.14+j*1.36, [a,b]=k.Q(x,v), h=1.06+.39*Math.sin(j*4+d);
            k.C(x,.578+h/2,v,.046,h,'#644633');
            K.ball(a,.61+h,b,.41,.55);
            for(const side of [-1,1]){
              const [u,w]=k.Q(x+.108*side,v+.23*side);
              K.ball(u,.34+h,w,.32,.36);
            }
          }
          for(let j=0;j<29;j++){
            const v=1.81+j*.268;
            // Small purple rosettes along the inner lip of each bed.
            const u=x-.209*d+.037*Math.cos(j*7);
            for(let leaf=0;leaf<11;leaf++){
              const a=leaf*2.4+j, dx=Math.cos(a), dz=Math.sin(a);
              const len=.076+leaf*.013, h=.89-leaf*.018+.035*Math.sin(leaf+j);
              const edge=side=>P3(k,u+dx*len*.52+side*.041*dz,(.62+h)*.5,v+dz*len*.52-side*.041*dx);
              quad(['#512b42','#72334f','#824962','#473747'][leaf%4],
                P3(k,u,.597,v),edge(1),P3(k,u+len*dx,h,v+len*dz),edge(-1));
            }
          }
        }
        out.places.push({n:'ELC · Entrance',c:k.Q(m,1),go:[k.Q(m,9.95),k.Q(m,0),2.39],key:1});
      }
      else if (i === 2) { wall(k, 0, L, 0, T, W); groove(k, L); screen(k, L - 3.2, L - 0.1, 0.4, B + 0.4); }
      else if (i === 3) { wall(k, 0, L, 0, T, W); groove(k, L); screen(k, 0.5, 1.2, 0.6, 15.6, 0.1); }
      else if (i === 5) { // west recess: five bays, terrace, tall frames
        wall(k, 0, L, 0, B, W); k.B(L / 2, 12.9, 0, L, 1.4, 0.5, GR, pl); frameTop(k, L); const w = L / 5; for (let b = 0; b < 5; b++) { const u = (b + 0.5) * w; pane(k, u - 1.5, u + 1.5, 0.2, 3.1, 0.02, 4, { f: '#cfd3d2', c: '#39494c' }); b === 2 ? pane(k, u - 1, u + 1, 4.25, 6.9, 0.02, 2, { f: '#6a6258' }) : pane(k, u - 1.3, u + 1.3, 5.1, 6.9, 0.02, 4, { f: '#d5d5d0', bars: [6.4] }); pane(k, u - 1.3, u + 1.3, 9.2, 11, 0.02, 4, { f: '#d5d5d0', bars: [10.5] }); }
        k.B(L / 2, 3.95, 1.9, L, 0.35, 3.8, '#d6d3c9', pl); k.B(L / 2, 4.65, 3.7, L, 1, 0.04, '#a8c4c4', { k: 'gl' }); k.B(L / 2, 5.2, 3.7, L, 0.05, 0.06, '#c6c9ca', s1); for (let b = 1; b < 5; b++) { k.B(b * w, 6.6, 3.9, 0.55, 13.2, 0.55, GR, pl); for (const y of [8.2, 12.9]) k.B(b * w, y, 1.95, 0.5, 0.5, 3.9, GR, pl); } k.S(L / 2, 1.9, L, 4, 4);
      } else if (i === 7) { wall(k, 0, L, 0, T, W); screen(k, 1, L - 0.8, 1, 14.6); }
      else if (i === 9) { // east: checkerboard; u runs north from the south end? south end is on the left
        wall(k, 0, L, 0, B, W); frameTop(k, L); const a = 1.6, w = (L - 3) / 4, rib = (x0, x1, y) => { pane(k, x0 + 0.5, x1 - 0.5, y + 1.3, y + 3, 0.03, 6, { f: '#dcdcd7', bars: [y + 2.55] }); }; for (let b = 0; b < 4; b++) { const x0 = a + b * w, x1 = x0 + w; for (const x of [x0, x1]) k.B(x, 8.1, 0.1, 0.3, 16.2, 0.4, W, pl); for (let f = 0; f < 4; f++) { const sc = (b + f) % 2 === 1; if (f === 3) { if (b % 2 === 0) screen(k, x0 + 0.2, x1 - 0.2, B + 0.2, T - 0.7); k.B((x0 + x1) / 2, B, 0.1, w, 0.3, 0.4, W, pl); continue; } k.B((x0 + x1) / 2, f * F + F, 0.1, w, 0.3, 0.4, W, pl); if (f === 0 && b === 0) pane(k, x0 + 0.3, x1 - 0.3, 0.1, 3.5, 0.03, 7, { f: '#cfd3d2', c: '#4f6a68' }); else if (sc) screen(k, x0 + 0.2, x1 - 0.2, f * F + 0.8, f * F + F - 0.15); else rib(x0, x1, f * F); } } screen(k, L - 1.1, L - 0.5, 0.8, 15.4); }
      else { wall(k, 0, L, 0, i === 8 ? B : T, W); groove(k, L); if (i === 8) { frameTop(k, L); for (let f = 0; f < 3; f++) for (const u of [L * 0.3, L * 0.7]) pane(k, u - 1.3, u + 1.3, f * F + 1.2, f * F + 2.9, 0.02, 4, { f: '#d5d5d0' }); } }
    });
    out.roof(P, B, '#c5c3bb'); out.roof([[337.4, 130.5], [327.3, 130.4], [327.3, 126.5], [337.4, 126.5]], T, '#d5d4ce'); { const k = at([337.4, 126.5], -HP); k.B(-2, (B + T) / 2, 0, 4, T - B, 0.3, W, pl); const n = at([337.4, 126.5], Math.PI); n.B(5, (B + T) / 2, 0, 10, T - B, 0.3, W, pl); const a = at([334, 0]); for (let z = 106; z < 125; z += 1.8) { a.B(0, B + 0.55, z, 0.9, 0.95, 1.2, '#dddcd6'); a.C(-0.47, B + 0.6, z, 0.35, 0.03, '#3b3e41', { rz: HP, s: 1 }); } }
    solid(P, 14); const c = at([334, 137]); c.B(1, 0.012, 2, 24, 0.024, 12, '#aaa8a2', { k: 'pv' }); put('keep', [rect(323, 347, 133, 145)]); for(const x of [338.3,340,341.7,343.4]){
      c.C(x-334,.287,-.6,.397,.53,'#985442');
      K.ball(x,.9,136.4,.55,.6);
    }
    out.places.push({ n: 'ELC', c: [333, 138], go: [[312, 153], [336, 128], 8], key: 1 }, { n: '', p: P, c: [337, 114] });
  }

  /* ───────── Venture Lab: white portal to the south, metal roof climbing to a perforated box ───────── */
  {
    const W = '#eeeeea', MT = '#8796a1', G = '#8f9391', Hf = 11.5, Hr = 21.5, FL = [285.5, -18.6], FR = [264.2, -17.7], BR = [252, -39.3], BL = [274.8, -38.5], f = at(FR, Math.atan2(FL[1] - FR[1], FL[0] - FR[0])), L = Math.hypot(FL[0] - FR[0], FL[1] - FR[1]), dot = jali(0.6, dots, '#a3a5a4', { flat: 1 });
    for (const u of [0.45, L - 0.45]) k0(f, u); function k0(k, u) { k.B(u, Hf / 2, 1.2, 0.9, Hf, 4.4, W, pl); } f.B(L / 2, Hf - 0.65, 1.2, L, 1.3, 4.4, W, pl); // Clear entrance and an open centre pair. 0182 shows the depth of the portal.
    const m=L/2, frame='#293236';
    pane(f,.9,L-.9,3.17,Hf-1.3,-.4,10,{k:'gl2',f:frame,t:.063,c:'#223339',bars:[4.6,6,7.4,8.8]});
    for(const [a,b] of [[.9,m-1.1],[m+1.1,L-.9]]){
      pane(f,a,b,.35,3.17,-.4,5,{k:'gl2',f:frame,t:.066,c:'#223339',bars:[1.78]});
      f.S((a+b)/2,-.4,b-a,.11,3.17);
    }
    for(const side of [-1,1]){
      const x=m+side*1.26;
      f.C(x,1.54,-.23,.023,1.21,'#a9acab');
      for(const y of [1,2.08]) f.B(x,y,-.29,.035,.035,.14,'#a9acab');
      f.T(side>0?'SLIDE  →':'←  SLIDE',m+side*1.85,1.36,-.295,.87,.19,{bg:'#e97224',wt:800});
    }
    for (let j = 0; j < 7; j++) f.B(1.5, 1.05 + j * 1.4, -0.3, 1.1, 1.3, 0.05, '#c9cdce', s1);
    f.B(L / 2, 0.17, 1.2, L - 1.6, 0.34, 4.6, '#b6b3ab', { k: 'pv' }); f.B(L / 2, 0.08, 4, L - 3, 0.16, 1, '#b6b3ab', { k: 'pv' }); f.B(L / 2, 0.35, 1.9, 0.5, 0.02, 3.6, '#d9a531', s1); for (const u of [L / 2 - 2.4, L / 2, L / 2 + 2.4]) for (const s of [-0.5, 0.5]) { f.B(u + s, 1, 3.9, 0.05, 0.05, 1.2, '#26292b', s1); for (const v of [3.4, 4.4]) f.B(u + s, 0.6, v, 0.05, 0.9, 0.05, '#26292b', s1); } put('floors', [{ p: [f.Q(1, -0.3), f.Q(L - 1, -0.3), f.Q(L - 1, 3.5), f.Q(1, 3.5)], h: 0.34 }]); f.S(0.45, 1.2, 0.9, 4.4, 11); f.S(L - 0.45, 1.2, 0.9, 4.4, 11);
    { const s = at(f.Q(L - 0.92, 1.3), f.th + HP); s.B(0, 2.9, 0.03, 3, 1.1, 0.05, '#f6f6f4'); s.T('VentureLab', 0.35, 3.08, 0.1, 2.1, 0.5, { fg: '#26357f', wt: 800 }); s.T('THAPAR', 0.15, 2.65, 0.1, 1.5, 0.34, { fg: '#26357f', wt: 800 }); s.B(-1.15, 2.95, 0.08, 0.16, 0.6, 0.04, '#26357f', { rz: 0.4, s: 1 }); s.B(-0.93, 2.98, 0.08, 0.14, 0.5, 0.04, '#3a9b83', { rz: -0.4, s: 1 }); }
    const A = (p, y) => [p[0], y, p[1]]; quad('#c3c9cc', A(FR, Hf), A(FL, Hf), A(BL, Hr), A(BR, Hr)); for (const [a, b] of [[FR, BR], [FL, BL]]) { quad(MT, A(a, 0), A(b, 0), A(b, Hr), A(a, Hf)); const sg = a === FR ? at(b, Math.atan2(a[1] - b[1], a[0] - b[0])) : at(a, Math.atan2(b[1] - a[1], b[0] - a[0])), l = Math.hypot(a[0] - b[0], a[1] - b[1]); for (let u = 0.6; u < l; u += 0.9) { const t = a === FR ? 1 - u / l : u / l, h = Hf + (Hr - Hf) * t; sg.B(u, h / 2, 0.03, 0.05, h, 0.07, '#73828d', s1); } pane(sg, 2, l - 2, 0.9, 2.9, 0.05, Math.round(l / 1.5), { f: '#39424a' }); }
    for (let j = 1; j < 20; j++) { const t = j / 20, a = [FR[0] + (FL[0] - FR[0]) * t, Hf, FR[1] + (FL[1] - FR[1]) * t], b = [BR[0] + (BL[0] - BR[0]) * t, Hr, BR[1] + (BL[1] - BR[1]) * t], n = [0, 0.06, 0]; quad('#aab1b5', a.map((v, i) => v + n[i]), b.map((v, i) => v + n[i]), [b[0] + 0.1, b[1] + 0.06, b[2]], [a[0] + 0.1, a[1] + 0.06, a[2]]); } { const m = at([268, -29.5], f.th); m.B(0, Hf + 6.1, 0, 14, 1.1, 2.6, '#dfe3e4', { rx: 0.42 }); m.B(0, Hf + 6.5, 0.6, 13.4, 0.9, 1.6, '#8fb0bb', { k: 'gl', rx: 0.42 }); }
    const RB = [BR, [252.9, -43.8], [252.7, -49.1], [253, -57], [268.6, -57.2], [275, -58.1], BL]; out.roof(RB, Hr, '#c9cccc');
    sides(RB).forEach(({ k, L: l }, i) => { if (i === 6) return; wall(k, 0, l, 3.6, Hr + 0.5, '#85898a', { v: -0.15 }); dot.add(k, 0, l, 3.6, Hr + 0.5, 0.06); for (let u = 0; u < l; u += 1.23) { k.B(u, 12.5, 0.07, 0.03, 17.8, 0.03, '#7c8080', s1); for (let y = 3.6; y < Hr; y += 3) if (rn() < 0.28) k.B(Math.min(u + 0.6, l - 0.6), Math.min(y + 1.5, Hr - 1), 0.04, 1.2, 2.96, 0.02, ['#77797a', '#a79f93', '#b5b8b8'][Math.floor(rn() * 3)]); } pane(k, 0.3, l - 0.3, 0.3, 3.5, -0.9, Math.max(2, Math.round(l / 1.3)), { f: '#2a2f32', c: '#25373d' }); for (let u = 0.6; u < l + 0.5; u += Math.max(3, (l - 1.2) / Math.ceil(l / 5))) k.B(Math.min(u, l - 0.6), 1.8, -0.4, 1.1, 3.6, 0.8, '#d5d3cc', pl); k.B(l / 2, 0.15, 0.3, l + 0.6, 0.3, 1.4, '#c9c7bf', pl);
      if (i === 2) for (const y of [13.9, 18.1]) { k.B(l / 2, y, 0.9, l, 0.25, 1.7, '#cfd0cc', pl); for (let u = 0.1; u < l; u += 0.24) k.B(u, y + 0.6, 1.72, 0.05, 1.3, 0.14, '#d5d7d6', s1); } });
    /* the two open stair towers behind tall slats */
    for (const [T0, H1, H2] of [[[[252.9, -43.8], [251.5, -44.1], [249.4, -40.9], [246.9, -41.1], [245.9, -42.8], [247, -49.2], [252.7, -49.1]], 20.5, 17], [[[268.6, -57.2], [268.6, -63.3], [273.9, -65.8], [275.4, -64.5], [275.1, -59], [275, -58.1]], 20.5, 17]]) {
      const c = T0.reduce((a, q) => [a[0] + q[0] / T0.length, a[1] + q[1] / T0.length], [0, 0]); solid(T0, 20); sides(T0).forEach(({ k, L: l }, i, all) => { if (i === all.length - 1) return; const n = Math.max(2, Math.round(l / 0.42)); for (let j = 0; j < n; j++) { const q = k.Q(((j + 0.5) * l) / n, 0), d = Math.hypot(q[0] - 264, q[1] + 48), h = d > 16.5 ? H2 : H1; k.B(((j + 0.5) * l) / n, h / 2 + 0.2, 0, 0.1, h, 0.34, '#c9cdcd'); } });
      for (let y = 4.1; y < 20; y += 4.1) { out.roof(T0, y, '#b9b8b2'); const k = at(c); k.B(0, y - 0.1, 0, 2.4, 0.2, 2.4, '#b9b8b2', pl); k.B(0.9, y - 2.1, 0, 1.2, 0.18, 4.8, '#a9a8a2', { rx: 0.86, k: 'pl' }); k.B(-0.9, y - 2.1, 0, 1.2, 0.18, 4.8, '#a9a8a2', { rx: -0.86, k: 'pl' }); }
    }
    // Venture Lab ground atrium. The contractor frames record the features,
    // while the exact locations and dimensions inside this skewed footprint are estimates.
    const atDepth=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    const hall=[FR,FL,BL,BR];
    put('keep',[hall]);
    out.roof(hall,.34,'#b6b8b6');
    for(let i=0;i<3;i++){
      const a=i/3,b=(i+1)/3;
      put('floors',[{p:[atDepth(FR,BR,a),atDepth(FL,BL,a),atDepth(FL,BL,b),atDepth(FR,BR,b)],h:.34}]);
    }
    for(const [a,b] of [[FR,BR],[FL,BL],[BR,BL]]){
      const edge=at(a,Math.atan2(b[1]-a[1],b[0]-a[0])),w=Math.hypot(b[0]-a[0],b[1]-a[1]);
      edge.S(w/2,0,w,.22,12);
      if(a===BR){
        edge.B(w/2,Hr/2,0,w,Hr,.38,'#e1dfdc',pl);
        // Recessed office fronts on the rear galleries, looking into the atrium.
        for(let j=0;j<5;j++){
          const h=.34+4.87*j;
          if(j<4){
            for(const x of [3.16,8.06,13,18]){
              pane(edge,x-2.28,x+2.28,h+.19,h+3.68,.26,4,{f:'#705340',c:'#273d47',bars:[h+2.54]});
              edge.B(x-1.69,h+1.31,.35,1.08,2.49,.07,'#937051');
              edge.C(x-1.27,h+1.23,.43,.022,.43,'#cccac4');
            }
          }
          if(!j) continue;
          edge.B(w/2,h-.13,1.36,w,.26,2.6,frame);
          edge.B(w/2,h-.27,2.51,w-.55,.04,.08,W,{k:'e'});
          rail(edge,.2,w-.2,h,2.62,frame);
        }
        for(const x of [1.2,6.65,12.1,17.55]){
          edge.B(x,Hr/2,2.39,.35,Hr,.35,W);
          edge.S(x,2.39,.35,.35,Hr);
        }
        edge.C(10.2,7.62,1.77,1.73,4.82,'#214e80',{k:'gr'});
        for(let i=0;i<16;i++) edge.C(10.2,5.3+i*.296,1.77,1.735,.014,'#d7d7c9',s1);
      }
    }
    for(let i=1;i<6;i++){
      const t=i/6,p=atDepth(FR,BR,t),q=atDepth(FL,BL,t);
      const tr=at(p,Math.atan2(q[1]-p[1],q[0]-p[0])),h=Hf+(Hr-Hf)*t;
      for(const y of [h-.18,h-1.46]) tr.B(m,y,0,L,.19,.22,W);
      for(let j=0;j<16;j++) tr.B(.67+j*1.33,h-.82,0,.098,1.85,.12,W,{rz:j%2?.8:-.8});
      for(const x of [1.05,L-1.05]){
        tr.B(x,h/2,0,.39,h,.39,W,pl);
        tr.S(x,0,.39,.39,h);
      }
      tr.B(m,h-1.6,0,10,.05,.14,'#fff3da',{k:'e'});
    }
    for(const x of [2.7,12.6]){
      f.B(x,5.34,-10.6,4.7,.32,6.2,frame);
      f.B(x,8.51,-10.6,4.7,.18,6.2,W);
      pane(f,x-2.25,x+2.25,5.5,8.45,-7.53,4,{k:'gl2',c:'#76a79d',f:'#935f39',t:.098});
      for(const s of [-1,1]){
        f.B(x+s*2.25,7,-10.6,.14,3,6.2,'#e0dacc');
        for(const z of [-7.62,-13.55]) f.B(x+s*2.25,10.08,z,.12,9.7,.12,frame);
      }
      f.B(x,6.25,-9.4,3.2,.09,1.15,'#b18358');
      f.B(x,5.15,-10.6,.13,.06,4.4,W,{k:'e'});
    }
    // Stair is a visual connection to the unmodelled upper workplaces.
    for(let j=0;j<28;j++){
      const x=.72-j*.14,z=-3.35-j*.29,y=.34+(j+1)*.174;
      f.B(x,y-.08,z,1.45,.16,.31,frame);
      f.B(x,y-.145,z,1.43,.046,.309,W);
      f.B(x+.66,y+.51,z,.036,1.02,.036,frame);
      f.B(x+.66,y+1.02,z,.052,.052,.39,frame,{rx:.49,ry:.45});
    }
    f.B(-3.06,5.092,-12.3,1.65,.24,2.08,frame);
    f.B(-4.31,5.092,-15.55,1.71,.24,6.51,frame,{ry:.456});
    for(const s of [-1,1]){
      f.B(-4.31+s*.77,6.25,-15.55,.047,.047,6.51,frame,{ry:.456});
      for(let i=0;i<25;i++) f.B(-2.92+s*.77-i*.116,5.73,-12.67-i*.24,.033,1.05,.033,frame,s1);
    }
    for(const x of [2.7,12.6]){
      f.B(x,5.09,-15.94,3.45,.23,4.54,frame);
      for(const s of [-1,1]){
        f.B(x+1.65*s,8.3,-15.94,.16,.16,4.54,frame);
        for(let j=0;j<3;j++) f.B(x+1.65*s,6.72,-14.39-j*1.46,.11,3.54,.11,frame,{rx:j%2?.44:-.44});
      }
      for(const s of [-1,1]) f.B(x+s*1.24,5.88,-9.4,.068,.72,.7,W);
    }
    for(let j=0;j<7;j++) f.S(.51-j*.56,-3.78-j*1.16,1.87,1.2,5.3);
    for(const [x,z] of [[4.9,-5.5],[13,-6.1],[.7,-15.4],[8.4,-15.4]]){
      f.B(x,1.105,z,3.31,.08,1.14,'#b48253');
      f.S(x,z,3.42,2.34,1.27);
      for(const s of [-1,1]){
        for(const dx of [-1.46,1.46]) f.B(x+dx,.71,z+s*.43,.07,.74,.07,frame);
        for(const dx of [-1,0,1]){
          f.B(x+dx,.78,z+s*.88,.46,.069,.44,W);
          f.B(x+dx,1,z+s*1.08,.46,.45,.055,W,{rx:s*.13});
          f.C(x+dx,.55,z+s*.88,.049,.42,frame);
          f.C(x+dx,.365,z+s*.88,.21,.047,frame);
        }
      }
    }
    // Downlights in the underside of the white portal.
    for(let j=0;j<9;j++) f.C(2.3+j*2.1,10.165,1.35,.105,.054,'#fff2dc',{k:'e'});
    for(const side of [-1,1]){
      const u=m+side*9.2;
      for(let j=0;j<9;j++) f.B(u, .355, .18+j*.33,.055,.025,.26,'#615e56',s1);
      for(let j=0;j<5;j++) K.hedge(...f.Q(u+side*2.2,5+j*1.35),1.11,.64+.11*Math.sin(j),1.38,-f.th);
    }
    out.places.push({n:'Venture Lab · Atrium',c:f.Q(m,-2),go:[f.Q(m,-1.4),f.Q(5,-15),5.18],y:.34,key:1});
     solid(RB, 20); dot.build('ventureScreen'); const g = at(f.Q(L / 2, 8), f.th); g.B(0, 0.012, 0, L + 4, 0.024, 8, '#a5705c', { k: 'pv' }); kerb(g, -L / 2 - 2, L / 2 + 2, 4.1); put('keep', [[g.Q(-L / 2 - 2, -4), g.Q(L / 2 + 2, -4), g.Q(L / 2 + 2, 4.3), g.Q(-L / 2 - 2, 4.3)]]); put('noTrees', [[f.Q(-3, 0), f.Q(L + 3, 0), f.Q(L + 3, 26), f.Q(-3, 26)]]); void G;
    out.places.push({ n: 'Venture Lab', c: f.Q(L / 2, 8), go: [f.Q(3, 24), f.Q(L / 2, 0), 5.5], key: 1 }, { n: '', p: [FL, FR, BR, [245.9, -42.8], [247, -49.2], [253, -57], [268.6, -63.3], [274, -65.8], BL], c: [265, -40] });
  }

  /* ───────── TSLAS: brick-red render, ribbon glass, leaning middle, long porch to the south ───────── */
  {
    const R = '#a5432f', RD = '#8c3525', FH = 3.95, H = 12.2, GL = '#33525e';
    const ribbon = (k, a, b, y0, y1, v = 0) => { const L = b - a, n = Math.round(L / 1.15); k.B((a + b) / 2, (y0 + y1) / 2, v, L, y1 - y0, 0.08, GL, { k: 'g' }); for (let i = 0; i <= n; i++) k.B(a + (i * L) / n, (y0 + y1) / 2, v + 0.05, 0.05, y1 - y0, 0.07, '#c5cac9', s1); k.B((a + b) / 2, y0 + 0.5, v + 0.05, L, 0.05, 0.07, '#c5cac9', s1); k.B((a + b) / 2, y0 - 0.06, v + 0.15, L, 0.1, 0.42, R, pl); };
    for (const [x0, x1, z0, z1] of [[288.8, 305.2, -70.4, -42.6], [372.7, 389.2, -71, -42.7]]) {
      const p = rect(x0, x1, z0, z1), q = rect(x0 - 2, x1 + 2, z0 - 2, z1 + 2); for (const { k, L } of sides(p)) { for (let f = 0; f < 3; f++) { wall(k, 0, L, f * FH, f * FH + 0.95, R); ribbon(k, 0.05, L - 0.05, f * FH + 0.95, f * FH + 3.15, -0.12); wall(k, 0, L, f * FH + 3.15, (f + 1) * FH + 0.4, R); } }
      const m = at([(x0 + x1) / 2, (z0 + z1) / 2]); m.B(0, H + 0.1, 0, x1 - x0 + 4, 0.16, z1 - z0 + 4, RD, pl); for (const { k, L } of sides(q)) k.B(L / 2, H + 0.3, 0, L + 0.3, 0.6, 0.3, R, pl); out.roof(rect(x0 - 1.9, x1 + 1.9, z0 - 1.9, z1 + 1.9), H + 0.5, '#b4b4b0'); for (const x of [x0 - 1.1, x1 + 1.1]) for (const z of [z0 - 1.1, z1 + 1.1]) { api.box(x, H / 2, z, 0.75, H, 0.75, R, 0, pl); solid(rect(x - 0.4, x + 0.4, z - 0.4, z + 0.4), 12); } solid(p, 12); out.places.push({ n: '', p, c: [x0, z0] });
    }
    const k = at([305.2, -48.4]), L = 67.5, D = 22, C = L / 2; for (const u of [4.4, L - 4.4]) k.B(u, 4.5, 0.2, 0.8, 9, 2.6, R, pl); k.B(C, 8.45, 0.35, L, 1.15, 2.6, R, pl); k.B(C, 4, -0.35, L - 8, 1, 1, R, pl); k.B(C, 0.45, -1.1, L - 8, 0.9, 0.3, R, pl); // giant frame
    const lean = (a, b, y0, y1, v0, v1) => { const l = Math.hypot(y1 - y0, v1 - v0), t = Math.atan2(v1 - v0, y1 - y0), n = Math.round((b - a) / 1.15); k.B((a + b) / 2, (y0 + y1) / 2, (v0 + v1) / 2, b - a, l, 0.08, GL, { k: 'g', rx: t }); for (let i = 0; i <= n; i++) k.B(a + ((b - a) * i) / n, (y0 + y1) / 2, (v0 + v1) / 2 + 0.06, 0.06, l, 0.07, '#c5cac9', { rx: t, s: 1 }); k.B((a + b) / 2, y0 + (y1 - y0) * 0.3, v0 + (v1 - v0) * 0.3 + 0.06, b - a, 0.05, 0.07, '#c5cac9', s1); };
    lean(4.8, C - 6.5, 0.9, 3.5, -1.1, -0.2); lean(C + 6.5, L - 4.8, 0.9, 3.5, -1.1, -0.2); lean(4.8, L - 4.8, 4.5, 7.9, -0.9, 0.7); pane(k, C - 6.5, C + 6.5, 0.85, 3.5, -1.2, 11, { f: '#c5cac9', c: GL, bars: [2.9] }); for (const u of [C - 6.5, C - 2.2, C + 2.2, C + 6.5]) k.B(u, 6.2, 0.1, 0.45, 3.8, 0.5, R, { rx: 0.44, k: 'pl' });
    for (let u = 0; u <= L; u += 1.2) k.B(u, 9.5, 1.3, 0.04, 1, 0.04, '#2a2422', s1); for (const y of [9.4, 9.75, 10]) k.B(C, y, 1.3, L, 0.04, 0.04, '#2a2422', s1); k.B(C, 10, -3.6, L, 2, 0.1, GL, { k: 'g' }); k.B(C, 11.3, -2.9, L, 0.75, 2.2, R, pl); out.roof([k.Q(0, 1.4), k.Q(L, 1.4), k.Q(L, -3.6), k.Q(0, -3.6)], 9.03, '#68804d'); // terrace
    // DJI 0183, 00:03. Green terrace with a continuous rail, pale mullions,
    // two pitched lights on the canopy. Panel field visible in 0181 preview.
    for(let j=0;j<=64;j++) k.B(j*L/64,10,-3.51,.045,1.95,.08,'#c8c9c2');
    k.B(C,9.52,-3.51,L,.04,.08,'#c8c9c2');
    k.B(C,9.09,1.5,L,.14,.23,'#e1d6be');
    for(let j=0;j<10;j++) k.B(3+j*6.8,9.045,-1.1,.023,.012,4.65,'#4c6942',s1);
    for(const [a,b] of [[-4.15,-12],[-20.96,-12]]){
      const angle=Math.atan2(1.3,b-a);
      for(let j=0;j<4;j++){
        const v=a+(b-a)*(j+.5)/4, y=12.01+(j+.5)*1.3/4;
        for(let i=0;i<32;i++){
          const u=2.75+i*2;
          k.B(u,y,v,1.96,.077,1.92,'#344458',{rx:-angle});
          k.B(u,y+.052,v,.03,.02,1.92,'#a7afb1',{rx:-angle,s:1});
        }
      }
    }
    for(const offset of [-3.1,3.1]){
      const mid=C+offset;
      for(const s of [-1,1]){
        const tip=P3(k,mid,5.04,.72), front=P3(k,mid,4.51,12.36);
        quad(s<0?'#d9d7cc':'#babec1',tip,P3(k,mid+s*3,4.5,.72),P3(k,mid+s*3,4.5,12.36),front);
      }
      k.B(mid,4.455,6.5,6,.1,11.8,'#cbcbc6');
    }
    for(const u of [C-6.56,C+6.56]) k.B(u,4.49,6,.26,.21,13.78,R,pl);
    for(let j=0;j<5;j++) for(const v of [3.2,8.95]){
      const x=C+(j-2)*2.44;
      k.B(x,3.7,v,1.36,.065,.16, DARK);
      k.B(x,3.66,v,1.26,.03,.127,'#ffeaca',{k:'e'});
    }
    for(const s of [-1,1]) for(let j=0;j<5;j++){
      const x=C+s*(8.1+j*1.18);
      K.hedge(...k.Q(x,13.34),1.22,1.02,.71,-k.th);
      if(j%2===0) (out.trees2 ||= []).push([...k.Q(x,15.6),.8,1]);
    }
    quad('#a3a6a6', P3(k, 0, 11.6, -3.4), P3(k, L, 11.6, -3.4), P3(k, L, 12.9, -12), P3(k, 0, 12.9, -12)); quad('#a3a6a6', P3(k, 0, 11.6, -D), P3(k, L, 11.6, -D), P3(k, L, 12.9, -12), P3(k, 0, 12.9, -12)); { const n = at(k.Q(L, -D), Math.PI); for (let f = 0; f < 3; f++) { wall(n, 4, L - 4, f * FH, f * FH + 0.95, R); ribbon(n, 4, L - 4, f * FH + 0.95, f * FH + 3.15, -0.1); wall(n, 4, L - 4, f * FH + 3.15, (f + 1) * FH, R); } for (const a of [0, L - 4]) wall(n, a, a + 4, 3.9, 11.8, R); }
    for (const u of [2, L - 2]) { k.B(u, 7.7, -1.4, 4.2, 7.6, 0.3, R, pl); k.B(u, 3.95, -D / 2, 4, 0.2, D, '#cfc9bd', pl); k.B(u, 0.02, -D / 2, 4, 0.04, D + 3, '#aaa79d', { k: 'pv' }); } for (const u of [4.2, L - 4.2]) { k.B(u, 2, -D / 2, 0.3, 4, D, R, pl); } k.S(C, -D / 2 - 0.6, L - 8.2, D - 1, 12); // open passages at both ends
    k.B(C, 3.85, 6, 13, 0.25, 13.4, '#eeece6', pl); k.B(C, 4.15, 6, 13.4, 0.5, 13.8, R, pl); for (const s of [-1, 1]) { k.B(C + s * 5.8, 1.9, 1.7, 0.6, 3.8, 0.6, R, pl); k.S(C + s * 5.8, 1.7, 0.7, 0.7, 4); k.B(C + s * 4.8, 0.45, 1, 1.9, 0.9, 1.5, R, pl); const q = k.Q(C + s * 4.8, 1); K.hedge(...q, 1.6, 0.5, 1.2, 0, 0.9); } for (let j = 0; j < 5; j++) k.B(C, 0.075 + j * 0.15, 2.4 - j * 0.36, 7.6, 0.15, 0.4, '#a7a29a', pl); k.B(C, 0.38, -0.1, 7.6, 0.76, 2, '#a7a29a', pl); put('floors', [{ p: [k.Q(C - 3.7, -1), k.Q(C + 3.7, -1), k.Q(C + 3.7, 0.9), k.Q(C - 3.7, 0.9)], h: 0.76 }, { p: [k.Q(C - 3.7, 0.9), k.Q(C + 3.7, 0.9), k.Q(C + 3.7, 2.4), k.Q(C - 3.7, 2.4)], h: 0.38 }]);
    k.B(C, 1.9, 12.2, 5, 3.8, 0.5, R, pl); for (const s of [-1, 1]) for (let j = 0; j < 4; j++) k.B(C + s * (3 + j * 1.1), 1.5 - j * 0.42, 12.2, 1.1, 3 - j * 0.84, 0.5, R, pl); k.S(C, 12.2, 13, 0.7, 4); { const g = k.Q(C, 14.5); for (let j = 0; j < 14; j++) K.ball(g[0] + (rn() - 0.5) * 9, 0.5, g[1] + (rn() - 0.5) * 2.5, 1, 0.7); }
    k.B(C, 0.015, 7.2, 30, 0.03, 9, '#b9b2a3', pl); kerb(k, C - 15, C - 7, 2.9); kerb(k, C + 7, C + 15, 2.9); for (let j = 0; j < 16; j++) { const u = j < 8 ? 6 + j * 2.6 : L - 6 - (j - 8) * 2.6; const q = k.Q(u, 1.9); K.ball(q[0], 0.7, q[1], 0.5, 0.7); K.pot(k, u + 1.3, 2.3, 0, 1, '#a5583c'); } put('keep', [[k.Q(C - 15, 2.5), k.Q(C + 15, 2.5), k.Q(C + 15, 12), k.Q(C - 15, 12)]]); put('noTrees', [[k.Q(0, 0), k.Q(L, 0), k.Q(L, 17), k.Q(0, 17)]]);
    { const s = at(k.Q(C + 13.5, 11.5)); for (const u of [-1.3, 1.3]) s.B(u, 0.6, 0, 0.1, 1.2, 0.1, '#1b1c1d'); s.B(0, 1.75, 0, 3.6, 1.3, 0.25, '#f4f4f1', { k: 'e2' }); [['t', '#a5272b', -0.75], ['s', '#e2a92a', -0.3], ['l', '#3f9a50', 0.05], ['a', '#2f6fb5', 0.42], ['s', '#e0762c', 0.9]].forEach(([t, c, u]) => s.T(t, u + 0.25, 1.78, 0.15, 0.55, 1.05, { fg: c, wt: 800 })); s.S(0, 0, 3.6, 0.4, 2); }
    out.places.push({ n: 'TSLAS', c: k.Q(C, 18), go: [k.Q(C + 24, 25), k.Q(C - 2, 0), 5.5], key: 1 }, { n: '', p: [k.Q(0, 0), k.Q(L, 0), k.Q(L, -D), k.Q(0, -D)], c: k.Q(C, -11) });
  }

  /* ───────── auditorium: thin wide roof, tall glass to the east ───────── */
  {
    const W = '#b3a89c', RP = [[120.3, 380.4], [150, 380.6], [149.8, 410.3], [120.1, 410.1]], H = 8.6, S = sides(RP); out.roof(RP, 9.05, '#b5b2aa');
    S.forEach(({ k, L }, i) => {
      const V = -2; k.B(L / 2, 8.85, -0.15, L, 0.36, 0.3, '#c9c2b6', pl); quad('#a39a8e', P3(k, 0, 8.68, 0), P3(k, L, 8.68, 0), P3(k, L - 1.5, 8.2, -1.5), P3(k, 1.5, 8.2, -1.5)); k.B(L / 2, 8.1, -1.6, L - 2.6, 0.22, 0.8, '#bdb4a7', pl); const spans = i === 1 ? [[2,L-6.75],[L-3.85,L-2]] : [[2,L-2]];
      for(const [a,b] of spans){
        k.S((a+b)/2,V-.15,b-a,.3,H);
        k.B((a+b)/2, H / 2 - 0.2, V - 0.15, b-a, H - 0.4, 0.3, W, pl);
        for(const y of [2.6,5.2]) k.B((a+b)/2,y,V+.01,b-a,.03,.02,'#8f867b',s1);
        for(let u=a+3;u<b;u+=3.7) k.B(u,4,V+.01,.03,8,.02,'#8f867b',s1);
      }
      if(i===1){
        k.B(L-5.3,5.75,V-.15,2.9,4.9,.3,W,pl);
        for(const s of [-1,1]){
          k.B(L-5.3+s*1.24,1.94,V,.37,2.7,.048,'#446468',{k:'gl2'});
          k.B(L-5.3+s*1.04,1.94,V,.065,2.72,.14,'#aeb0ae');
          k.S(L-5.3+s*1.24,V,.4,.09,3);
          k.B(L-5.3+s*1.44,1.94,V,.11,2.74,.33,'#aeb0ae');
          k.B(L-5.3+s*.9,3.45,-.5,.62,.047,.37,'#fff1d7',{k:'e'});
        }
      }
      if (i === 1) { const N = (n) => L - n, MB = '#d2cec4'; pane(k, N(8.4), N(3.7), 4.3, 7.8, V + 0.05, 2, { f: MB, t: 0.09, c: '#4a4641', bars: [5.3, 6.3, 7.3] }); pane(k, N(12.5), N(8.9), 4.3, 7.8, V + 0.05, 2, { f: MB, t: 0.09, c: '#4a4641', bars: [5.3, 6.3, 7.3] }); pane(k, N(28), N(17.6), 0.3, 7.9, V + 0.05, 6, { f: MB, t: 0.1, c: '#4a4641', bars: [1.8, 3.3, 4.8, 6.3, 7.4] }); k.B(N(22.8), 4.1, V + 0.14, 0.25, 7.6, 0.16, MB); k.T('AUDITORIUM', N(15), 7.3, V + 0.1, 1.9, 0.48, { bg: '#5f92a8', fg: '#ffffff', wt: 700 });
        const c = N(5.3); for (const s of [-1.7, 1.7]) { k.B(c + s, 2, 0.9, 0.5, 2.8, 0.5, W, pl); k.S(c + s, 0.9, 0.5, 0.5, 4); } k.B(c, 3.85, -0.3, 5, 0.25, 3.8, '#c9c2b6', pl); k.B(c, 3.58, -0.4, 4.4, 0.2, 3.3, W, pl); k.B(c, 0.3, -0.5, 5.4, 0.6, 3.4, '#8b9096', pl); for (let j = 0; j < 4; j++) k.B(c, 0.07 + j * 0.14, 2.8 - j * 0.45, 5.4, 0.14, 0.5, '#6f747a', pl); put('floors', [{ p: [k.Q(c - 2.6, -1.9), k.Q(c + 2.6, -1.9), k.Q(c + 2.6, 1.2), k.Q(c - 2.6, 1.2)], h: 0.6 }, { p: [k.Q(c - 2.6, 1.2), k.Q(c + 2.6, 1.2), k.Q(c + 2.6, 2.9), k.Q(c - 2.6, 2.9)], h: 0.3 }]); pane(k, N(11.3), N(8.8), 1, 2.6, V + 0.05, 2, { f: MB, c: '#4a4641' });
        for (const [v, h] of [[-0.6, 1.5], [0.7, 0.8]]) { k.B(N(13), h / 2, v, 9.2, h, 1.2, W, pl); for (let u = 8.8; u < 17.4; u += 0.7) { const q = k.Q(N(u), v + 0.15); K.ball(q[0], h + 0.15, q[1], 0.55, 0.45); K.ball(q[0], h * 0.5, q[1] + 0.02, 0.45, 0.55); } k.S(N(13), v, 9.2, 1.2, 2); } k.B(c, 0.012, 13, 3.4, 0.024, 20, '#b5b0a4', { k: 'pv' }); put('keep', [[k.Q(c - 1.8, 2.8), k.Q(c + 1.8, 2.8), k.Q(c + 1.8, 23), k.Q(c - 1.8, 23)]]); for (const s of [-1, 1]) { const e = at(k.Q(c + s * 1.9, s > 0 ? 22 : 3.4), k.th + (s > 0 ? -HP : HP)); kerb(e, 0, 18.6, 0); for (let v = 5; v < 21; v += 3.2) { const q = k.Q(c + s * 2.7, v + 1); K.hedge(q[0], q[1], 1, 0.9, 3.1, -k.th); } } for (const u of [N(3), N(7.6), N(18)]) k.B(u, 9.2, -0.4, 0.35, 0.28, 0.25, '#232627', s1);
        for (const s of [-1.1, 1.1]) { k.B(N(21) + s, 1.1, 7, 0.07, 2.3, 0.07, '#17191a'); k.B(N(21) + s, 1.1, 8, 0.07, 2.3, 0.07, '#17191a', { rx: -0.35 }); } k.B(N(21), 2.2, 7.4, 2.4, 0.07, 0.07, '#17191a'); k.B(N(21), 0.6, 7.4, 1.5, 0.06, 0.5, '#2a2d2f');
      } else if (i === 0) { k.B(L * 0.8, 1.35, V + 0.04, 1.2, 2.5, 0.08, '#d0cabd'); pane(k, L * 0.55, L * 0.55 + 1, 5.6, 6.5, V + 0.04, 1, { f: '#d2cec4' }); } else for (const u of [7, 14.8, 22.6]) pane(k, u - 1.9, u + 1.9, 4.6, 7.4, V + 0.05, 3, { f: '#d2cec4', c: '#4a4641', bars: [5.6, 6.6] });
    });
    auditorium(api); out.places.push({ n: 'Auditorium', c: [156, 388], go: [[171, 387], [148, 396], 5], key: 1 }, { n: '', p: RP, c: [135, 395] });
  }
  for (const n in scr) scr[n].build('screen' + n); done('academic');
}
