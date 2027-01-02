// Thapar Polytechnic College, B, C and D Blocks and the grey ECE block beside D.
// Outlines from the map; fronts from the 2011 and 2023 photos and the satellite picture listed in docs/references/polytechnic and bcd-blocks.
// Guessed: the Polytechnic's west side, the north sides of B and C, C's floor count and most of D.
import { HP, kit, pl, rect, s1 } from './sides.js';

export const BLOCKS = [36, 43, 121];

export function buildBlocks(api, K) {
  const { at, solid, out } = api, { rn, put, sides, pane, wall, done, box } = kit(api, 5501);

  /* ───────── Polytechnic: blue-grey and cream slabs, maroon fins, glass entrance to the east ───────── */
  {
    const BG = '#7d9aa2', CR = '#cfc8ae', BE = '#b5a796', MA = '#4a1f22', BK = '#313a40', WF = '#e9e8e2', F = 3.5, HI = 14.2, LO = 7.4;
    const P = [[-52, -261.7], [-53.2, -255.1], [-50.2, -254.6], [-50.7, -250.7], [-64.9, -250.7], [-81.8, -250.8], [-81.8, -248.9], [-95.5, -249], [-95.5, -252.5], [-101.6, -252.5], [-101.6, -255.5], [-109.2, -255.5], [-109.2, -251.4], [-129.3, -251.5], [-129.2, -283.8], [-105.3, -283.7], [-105.3, -271.3], [-78.2, -271.2], [-78.2, -273.9], [-64.7, -273.9], [-64.7, -268.2], [-59.3, -268.1], [-59.3, -271.2], [-50, -271.1], [-50, -261.7]];
    const S = sides(P), w4 = (k, u, y, w = 1.9, h = 1.7) => { pane(k, u - w / 2, u + w / 2, y, y + h, 0.02, 2, { f: WF, t: 0.09, bars: [y + h * 0.62] }); k.B(u, y - 0.06, 0.12, w + 0.3, 0.08, 0.28, '#dcd8cb', s1); };
    const lines = (k, L, y0, y1) => { for (let y = y0 + 0.9; y < y1 - 0.2; y += 0.9) k.B(L / 2, y, 0.005, L, 0.03, 0.02, '#8f8b7e', s1); }, slabs = (k, a, b, H) => k.B((a + b) / 2, H + 0.08, 0.3, b - a + 0.6, 0.18, 1.5, '#e2dfd4', pl), ledge = (k, a, b, y) => k.B((a + b) / 2, y, 0.3, b - a, 0.1, 0.62, '#ece9df', pl);
    const plain = (k, L, H, o = {}) => { const mid = H > 9 ? 2 * F : F; wall(k, 0, L, 0, mid, o.lo || BE); wall(k, 0, L, mid, H, o.hi || CR); lines(k, L, 0, H); slabs(k, 0, L, H); if (L < 3.4 || o.blank) return; const n = Math.max(1, Math.round(L / (o.bay || 4.4))); for (let f = 0; f * F < H - 1; f++) for (let i = 0; i < n; i++) { const u = ((i + 0.5) * L) / n; w4(k, u, f * F + 1); if (f < 2) ledge(k, u - 1.3, u + 1.3, f * F + 2.95); if (o.ac && rn() < 0.3) K.acUnit(k, u + 1.5, f * F + 1.1, 0.2); } };
    S.forEach(({ k, L, m }, i) => {
      const H = m[0] < -64.75 ? HI : LO;
      if (i === 18) { // tall bay with three fins
        wall(k, 0, L, 0, 2 * F, BE); wall(k, 0, L, 2 * F, HI + 0.5, CR); lines(k, L, 0, HI); slabs(k, 0, L, HI + 0.5);
        for (const u of [0.4, 6.3, 12.6]) { k.B(u, 5.45, 0.55, 0.42, 10.9, 1.25, MA, pl); k.B(u, 12.7, 0.9, 0.1, 3.6, 0.1, WF, s1); }
        for (const u of [3.35, 9.45]) for (let f = 0; f < 4; f++) { w4(k, u, f * F + 0.95, 2.6, 1.8); ledge(k, u - 2.7, u + 2.7, f * F + 3.05); }
      } else if (i === 16) { // north slab: windows between fins, blue-grey strip, dark glazed recess
        wall(k, 0, 13, 0, 2 * F, BE); wall(k, 0, 13, 2 * F, HI, CR); lines(k, 13, 0, HI); wall(k, 13, 18.4, 0, HI, BG, { v: 0.35 }); k.B(15.7, HI / 2, 0.1, 5.4, HI, 0.5, BG, pl); wall(k, 18.4, L, 0, HI, '#55605f', { v: -0.9 }); slabs(k, 0, L, HI);
        for (const u of [4.4, 9]) k.B(u, 5.45, 0.5, 0.4, 10.9, 1.1, MA, pl); for (const u of [2.2, 6.7, 11.1]) for (let f = 0; f < 4; f++) { w4(k, u, f * F + 0.95, 2.2); if (f < 2) ledge(k, u - 1.8, u + 1.8, f * F + 3.05); }
        for (let f = 0; f < 4; f++) { pane(k, 15, 16.4, f * F + 1.5, f * F + 2.6, 0.38, 2, { f: WF }); k.B((18.4 + L) / 2, (f + 1) * F - 0.15, -0.35, L - 18.4, 0.3, 1.1, '#d8d4c8', pl); pane(k, 19, L - 0.6, f * F + (f ? 0.9 : 0.15), f * F + 2.9, -0.85, 5, { f: '#3a4246', bars: [f * F + 1.9] }); }
      } else if (i === 15) { plain(k, L, H, { bay: 6 }); const near = k.Q(0.9, 0)[1] < k.Q(L - 0.9, 0)[1] ? 0.9 : L - 0.9; k.B(near, H / 2, 0.5, 1.8, H, 1.3, BG, pl); }
      else if (i === 22) { wall(k, 0, L, 0, H, BG); lines(k, L, 0, H); slabs(k, 0, L, H); for (let f = 0; f < 2; f++) { w4(k, L * 0.58, f * F + 1, 2.4); pane(k, 0.9, 1.6, f * F + 2.1, f * F + 2.8, 0.02, 1, { f: WF }); } }
      else if (i === 20) { wall(k, 0, L, 0, H, BE); slabs(k, 0, L, H); for (let f = 0; f < 2; f++) { pane(k, 0.6, L - 0.6, f * F + 0.95, f * F + 2.75, 0.02, 4, { f: WF, t: 0.08, bars: [f * F + 2.1] }); ledge(k, 0.3, L - 0.3, f * F + 3.05); } }
      else if (i === 23) { // striped stone beside the door
        for (let j = 0; j < 18; j++) k.B(L / 2, (j + 0.5) * (H / 18), -0.13 + (j % 2) * 0.03, L, H / 18, 0.3, j % 2 ? '#8d9294' : '#2a2e31', { k: 'tm' }); slabs(k, 0, L, H); pane(k, L * 0.55, L * 0.55 + 0.9, 4.6, 5.5, 0.05, 1, { f: '#f4f4f0', t: 0.12 });
      } else if (i === 0) { // glass entrance, two floors
        wall(k, 0, L, H - 0.6, H, CR, { v: -0.4 }); pane(k, 0.1, L - 0.1, 0.75, 3.5, -0.4, 6, { f: '#c9ced0', k: 'g', c: '#324349', bars: [2.85] }); pane(k, 0.1, L - 0.1, 3.9, 6.8, -0.4, 6, { f: '#c9ced0', c: '#2c3d47', bars: [5.3] }); k.B(L / 2, 3.7, -0.3, L, 0.4, 0.5, '#d8d4c8', pl); k.B(L / 2, H + 0.25, 1.9, L + 7.5, 0.36, 5, '#e6e3d9', pl);
        for (let j = 0; j < 5; j++) k.B(L / 2, 0.075 + j * 0.15, 2.9 - j * 0.35, L - 0.2, 0.15, 0.36, '#2c2e30', { k: 'tm' }); k.B(L / 2, 0.36, 0.5, L - 0.2, 0.72, 1.9, '#3a3c3e', { k: 'tm' }); k.B(L / 2, 0.5, 2.5, 1.1, 1, 1.9, '#b9b2a2', pl); const q = k.Q(L / 2, 2.5); K.hedge(...q, 0.9, 0.5, 1.7, -k.th, 0.95); for (const u of [0.6, L - 0.6]) for (const v of [0.2, 1]) K.pot(k, u, v, 0.72, 1, '#8c4a34'); K.words(k, 'THAPAR POLYTECHNIC COLLEGE', 0.3, L - 0.3, H - 0.3, -0.35, 0.42, { flat: 1, fg: '#3a1c1c', wt: 700 });
        const m=L/2;
        for(const sign of [-1,1]){
          const x=m+sign*(m-.15);
          k.B(x,3.62,.25,.33,7.24,1.43,CR,pl);
          k.S(x,.25,.33,1.43,7.24);
          k.B(m+sign*.125,1.86,-.23,.045,.78,.055,'#b2b6b9',s1);
          const nx=m+sign*L*.28;
          k.B(nx,2.13,-.33,.45,.59,.045,'#48443b');
          k.T('NOTICE',nx,2.29,-.29,.41,.14,{bg:'#f6f4ed',fg:'#383633'});
          k.T('',nx,2.085,-.29,.41,.27,{bg:'#f6f4ed',draw:(g,w,h)=>{
            g.fillStyle='#888783';
            for(let j=0;j<7;j++)g.fillRect(w*.1,h*(.08+j*.12),w*(j===6?.48:.8),h*.028);
          }});
          k.B(m+sign*.56,1.01,2.49,.085,.1,2,'#4c4b49',{k:'tm'});
        }
        k.S(m,2.5,1.1,1.9,1.45);
        for(let j=0;j<6;j++){
          const b=3.075-j*.35,a=j===5?-.35:b-.35;
          put('floors',[{p:[k.Q(.15,a),k.Q(L-.15,a),k.Q(L-.15,b),k.Q(.15,b)],h:.15*Math.min(j+1,5)}]);
          if(j<5)k.B(m,.15*(j+1),b,L-.22,.018,.043,'#b4b3a9',s1);
        }
        for(const x of [m-2,m+2])k.B(x,H+.044,1.71,.83,.045,.32,'#ffefd2',{k:'e'});
      } else if (i === 2) { wall(k, 0, L, 0, H, BE); slabs(k, 0, L, H); for (let j = 0; j < 5; j++) k.B(L - 0.4, 0.75 + j * 1.45, 0.45, 0.3, 1.35, 1.3, '#767d80', pl); }
      else if (i === 6) { // black frame round dark blue glass, slot of small windows
        for(const x of [.5,L-2.9]){
          for(let h=1.1;h<H;h+=1.1)k.B(x,h,.755,.9,.024,.025,'#5e6264',s1);
          k.B(x,.19,.39,.98,.38,.87,'#55575a',{k:'tm'});
        }
        for(let x=1;x<L-3.4;x+=1.3)k.B(x,H-.45,.756,.023,.88,.02,'#626566',s1);
        out.places.push({n:'Polytechnic · South facade',c:k.Q(L/2,0),go:[k.Q(L/2,21),k.Q(L/2,0),6],key:1});
        wall(k, 0, L, 0, H, BK); pane(k, 1.1, L - 3.4, 0.5, H - 1, 0.05, 7, { f: '#55636b', c: '#1a2b3c', bars: [3.5, 7, 10.5] }); for (const u of [0.5, L - 2.9]) k.B(u, H / 2, 0.35, 0.9, H, 0.8, BK, pl); k.B((L - 2.4) / 2, H - 0.45, 0.35, L - 2.4, 0.9, 0.8, BK, pl); for (let j = 0; j < 9; j++) pane(k, L - 1.9, L - 0.9, 0.9 + j * 1.45, 1.8 + j * 1.45, 0.02, 1, { f: WF }); slabs(k, 0, L, H); for (let f = 0; f < 3; f++) K.acUnit(k, L - 0.35, 1.2 + f * F, 0.2);
      } else if (i === 3) { wall(k, 0, L, 0, H, BE); slabs(k, 0, L, H); for (let f = 0; f < 2; f++) w4(k, L * 0.45, f * F + 1, 1.8); K.acUnit(k, L * 0.8, 4.6, 0.2); }
      else if (i === 10) { wall(k, 0, L, 0, H, '#5b6464'); slabs(k, 0, L, H); for (let f = 0; f < 4; f++) pane(k, 0.8, L - 0.8, f * F + 0.2, f * F + 2.8, 0.02, 4, { f: '#3a4246', bars: [f * F + 2.1] }); }
      else plain(k, L, H, { ac: i === 12 || i === 4, blank: L < 3.4, hi: i === 13 ? BG : CR });
    });
    { const k = at([-64.7, -250.7], -HP), L = 17.5; k.B(L / 2, (LO + HI) / 2, -0.15, L, HI - LO, 0.3, CR, pl); k.B(L / 2, HI + 0.08, 0.2, L, 0.18, 1.1, '#e2dfd4', pl); } // the tall part seen over the low one
    const hi = [[-64.7, -250.8], ...P.slice(5, 20)], lo = [P[0], P[1], P[2], P[3], [-64.7, -250.7], [-64.7, -268.2], ...P.slice(21)]; out.roof(hi, HI + 0.05, '#b9b4a6'); out.roof(lo, LO + 0.05, '#b9b4a6'); solid(P, 14); for (const [x, z] of [[-112, -262], [-118, -275], [-88, -260]]) { const k = at([x, z]); k.C(0, HI + 1, 0, 0.9, 1.9, '#1d1f21'); k.B(3, HI + 1.2, 0, 3.4, 2.4, 3, CR, pl); }
    /* paving, lawn beds, hedges and lamps */
    const g = at([-46.5, -262]); g.B(0, 0.012, 0, 11, 0.024, 26, '#cfc6b2', { k: 'pv' }); g.B(-34, 0.012, -15.5, 72, 0.024, 4, '#cfc6b2', { k: 'pv' }); const r = at([-105.4, -251]); r.B(0, 0.012, 3, 7, 0.024, 8, '#cfc6b2', { k: 'pv' });
    put('keep', [rect(-52, -41, -275, -249), rect(-116.5, -44.5, -279.5, -275.5), rect(-109, -102, -252, -244)]); for (const x of [-98, -86, -74]) { const b = at([x, -282.5]); b.C(0, 0.1, 0, 2.3, 0.2, '#c9c0ac'); for (let i = 0; i < 16; i++) { const t = i * 0.3927; K.ball(x + Math.cos(t) * 1.7, 0.4, -282.5 + Math.sin(t) * 1.7, 0.45, 0.35); } K.ball(x, 0.9, -282.5, 0.8, 0.9); }
    for (let x = -112; x < -56; x += 4) K.hedge(x + 2, -274.9 + (x > -80 && x < -62 ? -1.2 : 0), 3.9, 0.65, 0.7, 0); for (const x of [-60, -82, -104]) { const l = at([x, -280.5]); l.C(0, 2.3, 0, 0.06, 4.6, '#26292b'); for (let j = 0; j < 5; j++) l.B(0.12 + j * 0.24, 4.6 + Math.sin(j * 0.6) * 0.4, 0, 0.28, 0.06, 0.06, '#26292b', { s: 1, rz: 0.9 - j * 0.45 }); l.C(1.3, 4.72, 0, 0.18, 0.2, '#f2ead2', { k: 'e2' }); }
    out.places.push({ n: 'Polytechnic College', c: [-42, -259], go: [[-31, -263], [-52, -258.6], 4.2], key: 1 }, { n: 'Polytechnic lawn', c: [-82, -285], go: [[-52, -296], [-80, -272], 6] }, { n: '', p: P, c: [-88, -262] });
  }

  /* ───────── B, C and D Blocks: open verandas behind dark-red posts ───────── */
  {
    const CR = '#e8cf98', RED = '#a8402f', BACK = '#cfccc0', BR = '#5a2f22', Y = [0.3, 4.7, 9.4], DARK = '#1d2224';
    /* one deep veranda front: n bays between u a and b */
    const veranda = (k, a, b, n, floors, o = {}) => {
      const w = (b - a) / n, D = 2.65, H = floors === 3 ? 13.95 : 9.45, L = b - a, m = (a + b) / 2;
      for (let f = 0; f < floors; f++) {
        const y = Y[f], t = f === 2 ? 13.2 : Y[f + 1] - 0.15; k.B(m, (y + t) / 2, -D - 0.1, L, t - y, 0.2, BACK, pl); k.B(m, y - 0.1, -D / 2, L, 0.2, D, '#b5ad9b', pl);
        for (let i = 0; i < n; i++) { const u = a + (i + 0.5) * w, q = (i + f) % 3; if (q === 0) { k.B(u - 0.5, y + 1.05, -D + 0.04, 1, 2.1, 0.08, BR, s1); pane(k, u - 1, u, y + 2.3, y + 2.75, -D + 0.04, 2, { f: BR }); } else pane(k, u - 0.9, u + 0.9, y + 0.95, y + 2.3, -D + 0.04, 3, { f: BR }); }
      }
      const door = o.door ?? -1;
      for (let i = 0; i <= n; i++) { const u = a + i * w; k.B(u, H / 2, 0, 0.5, H, 0.5, RED, pl); for (const s of [-1, 1]) if (i + s >= 0 && i + s <= n) k.B(u + s * 0.36, H / 2, -0.1, 0.2, H, 0.5, CR, pl); }
      for (let i = 0; i < n; i++) { const u = a + (i + 0.5) * w; if (i !== door) k.B(u, 0.62, 0, w - 0.4, 0.65, 0.16, CR, pl); else k.B(u, 0.14, 1, 1.7, 0.1, 2.1, '#a9a59a', { rx: 0.14, k: 'pl' }); K_port(k, u, 4, w); }
      const band = (y0, y1, c, v = 0, d = 0.24) => k.B(m, (y0 + y1) / 2, v, L, y1 - y0, d, c, pl);
      band(2.9, 2.98, RED, 0.06); band(2.95, 5.05, CR); band(5.05, 5.75, CR); k.B(m, 5.08, 0.2, L, 0.12, 0.5, '#d9c492', pl); band(7.6, 9.15, CR); band(9.15, 9.45, RED, 0.08);
      if (floors === 3) { band(9.45, 10.3, CR); band(12, 13.2, CR); band(13.2, 13.95, RED, 0.06); if (o.glazed) for (let i = 0; i < n; i++) pane(k, a + i * w + 0.45, a + (i + 1) * w - 0.45, 10.3, 12, -0.02, 3, { f: '#f0efe8', t: 0.08 }); } else band(9.45, 9.9, CR);
      const q = (u, v) => k.Q(u, v); for (let u = a; u < b - 0.01; u += 15) { const e = Math.min(b, u + 15); put('floors', [{ p: [q(u, -D), q(e, -D), q(e, -0.1), q(u, -0.1)], h: 0.3 }]); }
      // Keep the ramp, parapets and piers aligned with the rendered bays.
      k.S(m,-D-.1,L,.2,4);
      k.B(m,.425,-D+.025,L,.25,.06,'#7a695c');
      for(let i=0;i<=n;i++) k.S(a+i*w,0,.79,.51,4);
      for(let i=0;i<n;i++){
        const u=a+(i+.5)*w;
        if(i!==door) {
          k.S(u,0,w,.22,1);
          k.B(u,.97,0,w-.46,.055,.24,'#b99f79');
        } else {
          for(let j=0;j<6;j++){
            const v=-.12+j*.36;
            put('floors',[{p:[q(u-.86,v),q(u+.86,v),q(u+.86,v+.36),q(u-.86,v+.36)],h:.29-.047*j}]);
          }
        }
        if(i%2===0) k.B(u,4.52,-1.34,1.22,.084,.16,'#fff1cf',{k:'e'});
        if(i%3===0){
          k.B(u-.5,1.37,-D+.103,.87,1.96,.035,'#794333');
          for(const h of [.86,1.85]) k.B(u-.5,h,-D+.13,.68,.79,.032,BR);
          k.B(u-.18,1.37,-D+.18,.16,.04,.09,'#c3ad81');
          k.B(u+.65,1.84,-D+.062,1.01,.9,.11,BR);
          k.B(u+.65,1.84,-D+.126,.93,.82,.027,'#315048');
          for(let j=0;j<5;j++){
            const x=u+.35+j%3*.29, y=2.01-Math.floor(j/3)*.35;
            k.B(x,y,-D+.146,.227,.302,.01,j===3?'#e8c38c':'#e9e5d8');
            for(let r=0;r<4;r++) k.B(x,y+.092-r*.045,-D+.154,.16,.011,.006,'#8b8478',s1);
          }
        } else k.B(u,1.23,-D+.1,2,.07,.29,'#b2a58e',pl);
      }
    };
    const K_port = (k, u, y) => { k.C(u, y, 0.13, 0.5, 0.05, '#8c3526', { rx: HP, s: 1 }); k.C(u, y, 0.15, 0.4, 0.05, DARK, { rx: HP, s: 1 }); };
    /* plain face: small windows between slim red posts */
    const slim = (k, L, H, o = {}) => { wall(k, 0, L, 0, H, CR); k.B(L / 2, H - 0.35, 0.05, L, 0.7, 0.2, RED, pl); const fl = H > 12 ? 3 : 2; for (let f = 1; f < fl; f++) k.B(L / 2, Y[f] - 0.15, 0.04, L, 0.22, 0.14, RED, pl); if (L < 2.5) return; const n = Math.max(1, Math.round(L / 3.43)), w = L / n; for (let i = 0; i <= n; i++) k.B(Math.min(Math.max(i * w, 0.13), L - 0.13), H / 2, 0.08, 0.26, H, 0.22, RED, pl); for (let f = 0; f < fl; f++) for (let i = 0; i < n; i++) { const u = (i + 0.5) * w; if (o.door && f === 0 && i === (n >> 1)) { k.B(u, 1.3, 0.03, 1.7, 2.6, 0.1, BR); continue; } o.sq ? pane(k, u - 0.45, u + 0.45, Y[f] + 1.5, Y[f] + 2.4, 0.02, 1, { f: BR }) : pane(k, u - 0.95, u + 0.95, Y[f] + 1, Y[f] + 2.4, 0.02, 3, { f: BR }); if (!o.sq) k.B(u, Y[f] + 2.6, 0.25, 2.3, 0.09, 0.6, '#d9c492', pl); if (rn() < 0.12) K.acUnit(k, u, Y[f] + 0.55, 0.2); } };
    const top = (p, H, c = '#b7ad98') => out.roof(p, H, c), ring = (p, H, skip = [], o = {}) => { const S = sides(p); S.forEach((s, i) => { if (!skip.includes(i)) slim(s.k, s.L, H, o); }); return S; };

    /* B Block */
    const H3 = 13.95, B = [[281.7, 273.5], [281.8, 269.8], [276.1, 269.8], [276.1, 272.8], [129.8, 271.8], [129.8, 274.7], [125.9, 274.7], [125.9, 275.7], [119.9, 275.6], [119.9, 285.3], [126.4, 285.3], [126.5, 292], [127.8, 293.1], [129.7, 293.1], [130.5, 291.9], [130.5, 285.4], [234.5, 286.2], [234.6, 291.9], [247.4, 292], [266.3, 292.1], [266.3, 290.3], [272, 290.3], [272, 286.1], [295.5, 288.2], [296.5, 280.4], [296.7, 275.8], [294.8, 271.6]];
    const bw = [[129.8, 271.8], ...B.slice(5, 17), [234.6, 291.9], [272, 292], [272, 272.8]], be = [[272, 272.8], B[3], B[2], B[1], B[0], B[26], B[25], B[24], B[23], B[22]];
    sides(B).forEach(({ k, L, m }, i) => {
      if (i === 15) { // the long south front: from the west, red-post bays, stair block, cream strip, twenty bays
        veranda(k, 34, 104, 20, 3, { door: 9 }); veranda(k, 0.5, 25.5, 7, 3); k.B(28, 7.1, 0.35, 5, 14.2, 1.5, CR, pl); k.B(28, 13.6, 0.4, 5.1, 0.7, 1.6, RED, pl); k.B(28, 1.5, 1.12, 1.9, 2.6, 0.06, BR); for (const y of [5.6, 10.2]) { k.B(28, y + 0.9, 1.11, 2.4, 1.8, 0.05, DARK); for (let j = 0; j < 6; j++) for (const s of [-1, 1]) k.B(28 - 1 + j * 0.4, y + 0.9, 1.15, 0.05, 2, 0.05, '#c6a878', { s: 1, rz: s * 0.5 }); }
        wall(k, 30.5, 34, 0, 14.1, CR); k.B(32.2, 13.6, 0.05, 3.6, 0.7, 0.2, RED, pl); for (const y of Y) pane(k, 31.9, 32.6, y + 1.5, y + 2.3, 0.02, 1, { f: BR });
        for (let i2 = 0; i2 < 18; i2++) { const q = k.Q(37.5 + i2 * 3.5 + (i2 > 7 ? 2.4 : 0), 2.4); K.ball(q[0], 1.5, q[1], 0.5, 1.35); K.ball(q[0], 0.5, q[1], 0.42, 0.55); }
        const c = at(k.Q(28, 0), k.th); for (let v = 2; v < 27; v += 3.4) for (const s of [-1.3, 1.3]) { c.C(s, 1.5, v, 0.11, 3, '#ecebe5'); c.S(s, v, 0.25, 0.25, 3); } c.B(0, 3.08, 13.4, 3.5, 0.16, 25.5, '#dedbd1', pl); c.B(0, 0.06, 13.4, 3, 0.12, 25.5, '#b5ad9b', { k: 'pv' }); put('keep', [[c.Q(-1.7, 0.5), c.Q(1.7, 0.5), c.Q(1.7, 26.3), c.Q(-1.7, 26.3)]]); return;
      }
      if (i === 16 || i === 17) return; // joined to the link
      if (i === 18) { // window group with close white fins, square holes above
        wall(k, 0, L, 0, 14.1, CR); k.B(L / 2, 13.6, 0.05, L, 0.7, 0.2, RED, pl); for (const y of Y) { pane(k, 1, 12.4, y + 0.9, y + 2.5, 0.02, 12, { f: BR }); for (let j = 0; j <= 19; j++) k.B(1 + j * 0.6, y + 1.7, 0.25, 0.07, 1.9, 0.5, '#efeee8', s1); for (let j = 0; j < 9; j++) k.B(1.6 + j * 1.27, y + 3.1, 0.02, 0.45, 0.45, 0.05, DARK, s1); for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) k.B(14 + a * 1.1, y + 1.2 + b * 1.1, 0.02, 0.6, 0.6, 0.05, DARK, s1); } return;
      }
      if (m[0] > 272 || (i > 21 && m[0] > 271)) { const H = 8.6; wall(k, 0, L, 0, H, CR); k.B(L / 2, H - 0.25, 0.05, L, 0.5, 0.2, RED, pl); const n = Math.floor(L / 2.1); for (let j = 0; j < n; j++) { const u = ((j + 0.5) * L) / n; pane(k, u - 0.3, u + 0.3, 1, 7, 0.02, 1, { f: BR, bars: [3, 5] }); } return; }
      slim(k, L, H3, { door: i === 3 });
    });
    top(bw, 13.9); top(be, 8.55); box(120, 130.5, 275.5, 292.5, 14); box(130, 234.5, 272, 283, 14); box(234.5, 272, 272.5, 292, 14); box(155.5, 164.6, 283, 286.6, 14); solid(be, 9);
    for (const [x, z, h] of [[228, 279, 9], [232, 276, 7], [224, 275, 6]]) { const k = at([x, z]); for (const [a, b] of [[-0.35, -0.3], [0.35, -0.3], [0, 0.4]]) k.C(a, 13.9 + h / 2, b, 0.04, h, '#c9cbcc'); for (let y = 1; y < h; y += 1) k.B(0, 13.9 + y, -0.3, 0.7, 0.04, 0.04, '#c9cbcc', s1); for (let j = 0; j < 3; j++) k.B(Math.cos(j * 2.1) * 0.6, 13.9 + h - 0.9, Math.sin(j * 2.1) * 0.6, 0.28, 1.7, 0.16, '#eceded', { ry: -j * 2.1 }); k.B(1.6, 14.7, 0, 1, 1.5, 0.8, '#d5d6d3'); }
    /* link running south from B */
    { const A = [[247.1, 321.7], [247.4, 292], [234.6, 291.9], [234.4, 321.6]], S = sides(A), w = at([234.5, 286.3], HP); veranda(w, 3, 35.3, 10, 3, { glazed: 1 }); wall(w, 0, 3, 0, 14.1, CR); w.B(1.5, 13.6, 0.05, 3, 0.7, 0.2, RED, pl); slim(S[0].k, S[0].L, H3); slim(S[3].k, S[3].L, H3, { door: 1 }); top([[247.1, 321.7], [247.4, 291.9], [234.6, 286.2], [234.4, 321.6]], 13.92); box(237.4, 247.2, 291, 321.6, 14); }
    out.places.push({n:'B Block · Veranda',c:[198,284.6],go:[[198,284.6],[185,283],1.92],y:.3,key:1});
    /* C Block */
    const C = [[122.1, 235.5], [168.4, 235.5], [233.1, 235.6], [233.1, 241.6], [267.9, 241.7], [267.9, 239.7], [273.9, 239.7], [273.9, 235.5], [287.1, 235.5], [287.1, 222.5], [128.1, 222.4], [128.1, 225.9], [122.1, 225.9]];
    sides(C).forEach(({ k, L }, i) => { if (i === 0) { veranda(k, 0.3, 30.4, 9, 3, { door: 4 }); slim(at(k.Q(30.4, 0), k.th), L - 30.4, H3); } else if (i === 1) { slim(k, 6, H3); veranda(at(k.Q(6, 0), k.th), 0, L - 6, 17, 3, { door: 8 }); } else slim(k, L, H3, { door: i === 9 }); });
    top(C, 13.9); box(122, 287, 222.5, 232.7, 14); box(233.1, 268, 232, 241.6, 14); box(152.5, 174.4, 232, 236, 14); box(268, 287, 232, 235.5, 14);
    out.places.push({n:'C Block · Veranda',c:[203.7,234.2],go:[[203.7,234.2],[213,233],1.92],y:.3,key:1});
    /* D Block */
    const D1 = [[128.5, 182], [183.6, 181.7], [183.5, 167.7], [128.2, 168.3]], D2 = [[221.8, 183.9], [231.4, 184], [231.4, 181], [235.3, 181.1], [235.1, 186.9], [272, 187.3], [272.2, 167.9], [229.3, 167.4], [229.2, 178], [221.8, 177.9]];
    // The west bar ends in a blank return. The east bar has a long glazed group.
    for (const p of [D1,D2]) {
      const east=p===D2, S=ring(p,9.9,east?[6]:[1],{sq:1,door:1});
      const {k,L}=S[east?6:1];
      wall(k,0,L,0,9.9,CR);
      k.B(L/2,9.55,.05,L,.7,.2,RED,pl);
      if(east) for(const y of [.3,4.7]){
        for(let i=0;i<4;i++){
          const a=1+i*(L-2)/4,b=a+(L-2)/4;
          pane(k,a+.16,b-.16,y+1,y+2.62,.06,8,{f:BR,bars:[y+2.2]});
          k.B((a+b)/2,y+.96,.19,b-a,.085,.43,'#b69973');
          for(let j=0;j<8;j++) k.B(a+(j+.5)*(b-a)/8,y+3.29,.027,.39,.39,.07,DARK);
          k.B(a,y+2.1,.15,.25,4.4,.34,RED,pl);
        }
      }
      top(p,9.85);solid(p,10);
    }
    out.places.push({n:'D Block · North wing',c:[251,154],go:[[251,154],[253,168],3.4],key:1});
    /* links between the three: red ribbed on the west, cream with square holes on the east */
    for (const [x0, x1, z0, z1, red] of [[152.5, 174.3, 235.5, 272, 1], [236.7, 247.7, 241.6, 272.7, 0], [153.7, 174.3, 181.8, 222.4, 1], [234.6, 247.6, 187, 222.5, 0]]) { const H = 9.8, L = z1 - z0; for (const k of [at([x0, z0], HP), at([x1, z1], -HP)]) { wall(k, 0, L, 0, H, red ? RED : CR); k.B(L / 2, H - 0.2, 0.05, L, 0.4, 0.3, CR, pl); if (red) for (let u = 0.5; u < L; u += 0.9) k.B(u, H / 2, 0.1, 0.34, H - 0.5, 0.24, '#96382a', pl); else for (const y of [2.1, 6.6]) for (let u = 1.2; u < L - 0.6; u += 1.5) k.B(u, y, 0.02, 0.55, 0.55, 0.05, DARK, s1); k.B(L / 2, 1.2, 0.24, 1.8, 2.4, 0.08, BR); } top(rect(x0, x1, z0, z1), H - 0.05); box(x0, x1, z0, z1, 10); }
    out.places.push({ n: 'B Block', c: [200, 292], go: [[207, 309], [188, 286], 5.5], key: 1 }, { n: 'C Block', c: [200, 240], go: [[222, 256], [196, 236], 5.5], key: 1 }, { n: 'D Block', c: [205, 180], go: [[203, 205], [180, 182], 4.5], key: 1 }, { n: '', p: B, c: [210, 280] }, { n: '', p: C, c: [205, 229] }, { n: '', p: D1, c: [156, 175] }, { n: '', p: D2, c: [250, 177] });
  }

  /* ───────── grey ECE block ───────── */
  {
    const G = '#98a3ab', GO = '#c39a45', H = 12.6, P = [[121.5, 191.1], [121.3, 209.9], [146.3, 210.2], [146.5, 191.4]], maze = (g, w, h, m) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#000'; const s = 0.3 * m; for (let y = 0, r = 0; y < h; y += s, r++) for (let x = 0, c = 0; x < w; x += s, c++) { const q = (r * 7 + c * 13 + ((r * c) % 5)) % 4; if (q < 2) g.fillRect(x + s * 0.18, y + s * 0.18, s * 1.1, s * 0.5); else if (q === 2) g.fillRect(x + s * 0.18, y + s * 0.18, s * 0.5, s * 1.1); } };
    sides(P).forEach(({ k, L }, i) => {
      wall(k, 0, L, 0, H, G); k.B(L / 2, H + 0.1, 0.35, L + 0.8, 0.9, 1, '#3b444b', pl); for (const y of [4.2, 8.4]) k.B(L / 2, y, 0.005, L, 0.04, 0.03, '#7f8a92', s1);
      if (i === 0) { // west: gold screens, department board; u runs from the north end, the notes from the south
        const U = (s) => L - s; k.B(U(2.7), 10.2, 0.02, 1.6, 3.2, 0.06, '#1b2125'); k.B(U(2.7), 9.1, 0.1, 1.6, 0.9, 0.06, '#e9ecef'); k.T(['Department of Electronics', '& Communication Engineering', '(DECE)'], U(2.7), 11.1, 0.12, 2.6, 0.95, { bg: '#f1f2f2', fg: '#1d2b55', wt: 700 }); k.B(U(4), 8.2, -0.02, 1, 7.6, 0.06, '#23272a'); K.pierced(k, U(4), 8.2, 0.14, 1, 7.6, maze, GO); pane(k, U(4.5), U(2.3), 4.9, 6.5, 0.16, 3, { f: '#f0f0ec', t: 0.08 }); k.B(U(3.4), 6.7, 0.5, 2.7, 0.1, 0.9, '#7f8a92', pl);
        k.B(U(14), 7.2, -0.02, 8, 9, 0.06, '#23272a'); K.pierced(k, U(14), 7.2, 0.14, 8, 9, maze, GO); pane(k, U(8.9), U(6), 1, 2.6, 0.02, 3, { f: '#f0f0ec' });
      } else if (i === 1) { // south: open stair against a projecting wall
        k.B(4.5, H / 2, 1.2, 0.35, H, 2.6, G, pl); wall(k, 4.5, 15.5, 0, H, '#8e99a1', { v: 0.05 }); for (let f = 0; f < 3; f++) { const y = f * 4.2; for (const [s, a, v] of [[1, 0, 2.1], [-1, 2.1, 4]]) { const n = 12; for (let j = 0; j < n; j++) { const u = s > 0 ? 6.5 + j * 0.42 : 11.6 - j * 0.42; k.B(u, y + a + (j + 0.5) * 0.175 - 0.1, v, 0.44, 0.34, 1.7, '#b6b3aa', pl); k.B(u, y + a + j * 0.175 + 0.75, v + 0.82, 0.03, 0.95, 0.03, '#15181a', s1); } k.B(9, y + a + 2.1, v + 0.82, 5.5, 0.05, 0.05, '#15181a', { rz: s * 0.395, s: 1 }); } k.B(12.9, y + 2.05, 3, 2, 0.2, 3.9, '#b6b3aa', pl); k.B(5.5, y + 4.1, 3, 1.9, 0.2, 3.9, '#b6b3aa', pl); k.B(1.8, y + 2, 0.02, 1.6, 1.6, 0.06, '#1e2629', { k: 'g' }); } k.S(9, 2.6, 9, 4.8, 12); k.T(['EIED','Electrical & Instrumentation','Engineering'], 2.3, 3.5, 0.08, 3.4, 1, { bg: '#1f4f9c', fg: '#ffffff', wt: 700 }); for (let f = 0; f < 3; f++) for (const u of [18, 21.8]) pane(k, u - 1.1, u + 1.1, f * 4.2 + 1, f * 4.2 + 2.6, 0.02, 3, { f: '#f0f0ec' });
      } else { const n = Math.round(L / 4); for (let f = 0; f < 3; f++) for (let j = 0; j < n; j++) { const u = ((j + 0.5) * L) / n; pane(k, u - 1.1, u + 1.1, f * 4.2 + 1, f * 4.2 + 2.6, 0.02, 3, { f: '#f0f0ec' }); k.B(u, f * 4.2 + 2.8, 0.4, 2.6, 0.1, 0.8, '#7f8a92', pl); } }
    });
    out.roof(P, H + 0.3, '#aeb0ac'); solid(P, 12); out.places.push({ n: 'ECE Department', c: [115, 200], go: [[104, 210], [121, 200], 6], key: 1 }, { n: '', p: P, c: [134, 200] });
  }
  done('blocks');
}
