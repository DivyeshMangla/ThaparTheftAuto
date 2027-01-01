// Streat beside B Block and the Students Centre behind the south-east end of COS.
// Streat: July 2025 photo and the 2011 aerial picture (its exact spot is an estimate). COS: the architects' plans and section 2. Guessed: the backs of both.
import { HP, kit, rect } from './sides.js';

export function buildCentral(api, K) {
  const { at, solid, out } = api, { put, sides, pane, wall, quad, P3, done } = kit(api, 5519), pl = { k: 'pl' }, s1 = { s: 1 };

  /* ───────── Streat ───────── u = north, v = east, out to the plaza */
  {
    const k = at([159, 304], -HP), CR = '#e9dfbb', R = '#a8473a', W = '#e9e7e0', Y = 0.45, P = [k.Q(-14, 0), k.Q(14, 0), k.Q(14, -23), k.Q(-14, -23)];
    for (const { k: q, L } of sides(P)) wall(q, 0, L, 0, 4, CR); solid(P, 8); out.places.push({ n: '', p: P, c: k.Q(0, -11) });
    // the hall behind rises above the canopy, with a sloping red coping
    const top = (u) => 6.6 - Math.max(0, u + 9) * 0.085 - Math.max(0, -9 - u) * 0.45; for (const v of [-1.2, -22]) for (const [a, b] of [[-13, -9], [-9, 13]]) { quad(CR, P3(k, a, 3.5, v), P3(k, b, 3.5, v), P3(k, b, top(b), v), P3(k, a, top(a), v)); const t = Math.atan2(top(b) - top(a), b - a), L = Math.hypot(b - a, top(b) - top(a)); k.B((a + b) / 2, (top(a) + top(b)) / 2 + 0.06, v, L + 0.1, 0.16, 0.5, R, { rz: t }); }
    for (const u of [-13, 13]) quad(CR, P3(k, u, 3.5, -1.2), P3(k, u, 3.5, -22), P3(k, u, top(u), -22), P3(k, u, top(u), -1.2)); for (const [a, b] of [[-13, -9], [-9, 13]]) quad('#8f8778', P3(k, a, top(a), -1.2), P3(k, b, top(b), -1.2), P3(k, b, top(b), -22), P3(k, a, top(a), -22)); out.roof(P, 4.02, '#8f8778'); k.B(8, 5.2, -1, 0.7, 2.2, 0.7, '#8d8577', { k: 'bk' }); k.B(4, 6.7, -6, 3, 0.16, 1.6, R); for (const u of [3, 5]) k.C(u, 6.1, -6, 0.08, 1.3, R);
    for (let u = -7; u < 12; u += 3) k.B(u, 4.75, -1.03, 0.7, 0.12, 0.06, R, s1);
    // canopy: cream edge, red slats beneath, the left part pushed forward
    k.B(1.5, 3.45, 2.6, 25, 0.3, 5.4, CR, pl); k.B(1.5, 3.62, 5.25, 25.1, 0.1, 0.25, R); k.B(1.5, 3.27, 2.6, 24.6, 0.06, 5, '#7e3529', pl); for (let v = 0.3; v < 5.1; v += 0.4) k.B(1.5, 3.2, v, 24.6, 0.1, 0.08, R, s1);
    k.B(-10.5, 3.5, 8, 7.4, 0.5, 6.4, CR, pl); k.B(-10.5, 3.22, 8, 7, 0.06, 6, '#dcd6c4', pl); for (const u of [-13.8, -11.6, -9.4, -7.2]) for (const v of [5.4, 10.8]) { k.C(u, 1.8, v, 0.13, 3.2, W); k.S(u, v, 0.3, 0.3, 3); } for (let i = 0; i < 9; i++) { const u = -4.9 + i * 2.3; k.C(u, 1.8, 4.9, 0.13, 3.2, W); k.S(u, 4.9, 0.3, 0.3, 3); }
    { const s = (g, w, h) => { g.font = `800 ${h * 0.74}px "Segoe UI",system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = h * 0.09; g.strokeStyle = '#e9b23a'; g.strokeText('STREAT', w / 2, h * 0.54, w * 0.9); g.fillStyle = '#c0301f'; g.fillText('STREAT', w / 2, h * 0.54, w * 0.9); g.fillStyle = '#ffe9a8'; for (let x = w * 0.08; x < w * 0.93; x += h * 0.13) for (const y of [0.4, 0.66]) { g.beginPath(); g.arc(x, h * y, h * 0.018, 0, 7); g.fill(); } }; k.B(-4.8, 3.95, 5.35, 4.2, 1.05, 0.14, '#f5f4ee'); k.T('', -4.8, 3.95, 5.44, 4, 0.95, { draw: s, bg: '#f5f4ee', glow: 0.15 }); }
    // front: bays between white piers, three cream double doors in the middle, food posters beside them
    const food = [['CHAAT', '#7b2a22', '#f0c46a'], ['BURGERS', '#332a26', '#e0a040'], ['ROLLS', '#70401c', '#f3e0b0'], ['SHAKES', '#33465a', '#f0d6da']], bay = 2.3; for (let i = 0; i < 9; i++) { const a = -6.9 + i * bay, u = a + bay / 2; k.B(a, 1.95, 0.08, 0.3, 3, 0.34, W, pl); k.B(u, 3.25, 0.08, bay, 0.4, 0.2, W, pl); if (i >= 2 && i <= 4) pane(k, a + 0.25, a + bay - 0.25, Y, 2.95, 0.06, 2, { f: '#e8deba', t: 0.12, bars: [2.5] }); else { const [t, b, f] = food[i % 4]; k.B(u, 1.75, 0.03, bay - 0.3, 2.6, 0.06, '#20282c', { k: 'g' }); k.T(['', t, ''], u, 1.8, 0.09, bay - 0.5, 2.2, { bg: b, fg: f, wt: 800, draw: (g, w, h) => { for (const [r, c] of [[0.3, f], [0.24, b], [0.17, '#c98a3c']]) { g.fillStyle = c; g.beginPath(); g.arc(w / 2, h * 0.76, w * r, 0, 7); g.fill(); } } }); } } k.B(13.8, 1.95, 0.08, 0.3, 3, 0.34, W, pl); k.B(-10.5, 1.9, 0.02, 6.8, 2.8, 0.08, '#2c3235', { k: 'g' });
    for (let i=0;i<9;i++) {
      const u=-5.75+i*bay;
      k.B(u,3.13,2.4,1.18,.05,.17,'#fff1c9',{k:'e'});
      if(i>=2 && i<=4) for(const s of [-1,1]){
        k.C(u+s*.14,1.58,.24,.023,.58,'#c3b690');
        for(const h of [1.33,1.83]) k.B(u+s*.14,h,.18,.04,.04,.14,'#786547');
        k.B(u+s*.44,.66,.16,.76,.23,.03,'#a99e82');
      }
    }
    for (let j=0;j<7;j++) k.B(-13.8+1.1*j,1.84,.11,.058,2.73,.1,W);
    for (const y of [.54,2.47,3.18]) k.B(-10.5,y,.11,6.65,.07,.1,W);
    // grey stone plinth, three steps, chequered terrace, half-walls on the right
    const pv = { k: 'pv' }; k.B(0, Y / 2, 2.7, 28.2, Y, 5.6, '#8d908f', pv); k.B(-10.5, Y / 2, 8.3, 7.8, Y, 5.8, '#8d908f', pv); k.B(3.5, Y / 2, 10, 20.4, Y - 0.02, 9.2, '#b9ad92', pv); for (let i = 0; i < 20; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) k.B(-6.2 + i, Y + 0.005, 5.9 + j, 0.72, 0.012, 0.72, '#857b67', s1); for (let j = 0; j < 2; j++) { k.B(-10.5, 0.075 + j * 0.15, 12 - j * 0.35, 8, 0.15, 0.5, '#9fa1a0', pl); k.B(3.5, 0.075 + j * 0.15, 15.4 - j * 0.35, 20.4, 0.15, 0.5, '#9fa1a0', pl); }
    for (const [u0, u1, v0, v1, h] of [[-14.1, 0, 0, 5.5, Y], [0, 14.1, 0, 5.5, Y], [-14.4, -6.6, 5.5, 11.3, Y], [-14.4, -6.6, 11.3, 12.2, 0.2], [-6.6, 13.7, 5.4, 14.7, Y], [-6.6, 13.7, 14.7, 15.6, 0.2]]) put('floors', [{ p: [k.Q(u0, v0), k.Q(u1, v0), k.Q(u1, v1), k.Q(u0, v1)], h }]);
    for (const a of [9.1, 11.4]) { k.B(a + 1.15, Y + 0.45, 4.9, 2.1, 0.9, 0.2, CR, pl); k.B(a + 1.15, Y + 0.93, 4.9, 2.1, 0.07, 0.28, R); k.S(a + 1.15, 4.9, 2.1, 0.3, 1.5); } for (const [u, v] of [[-2, 9], [3, 11], [8, 9]]) { k.C(u, Y + 0.72, v, 0.45, 0.05, '#e6e3da'); k.C(u, Y + 0.36, v, 0.05, 0.72, '#55585a'); for (const s of [-0.85, 0.85]) { k.B(u + s, Y + 0.45, v, 0.42, 0.05, 0.42, '#9a3226', s1); k.B(u + s * 1.22, Y + 0.72, v, 0.05, 0.5, 0.42, '#9a3226', s1); k.C(u + s, Y + 0.22, v, 0.03, 0.44, '#55585a', s1); } }
    k.B(-15.3, 0.55, 12.6, 0.7, 1.1, 0.7, '#1f4d43'); k.B(-15.3, 1.2, 12.6, 0.6, 0.2, 0.6, '#c9ccca'); // the green USE ME bin
    k.B(0, 0.014, 18.6, 30, 0.028, 6.2, '#a4917f', pv); put('keep', [[k.Q(-15, -24), k.Q(17, -24), k.Q(17, 22), k.Q(-15, 22)]]); put('noTrees', [[k.Q(-15, 0), k.Q(15, 0), k.Q(15, 24), k.Q(-15, 24)]]);
    out.places.push({ n: 'Streat terrace', c:k.Q(1,12), go:[k.Q(1,12),k.Q(0,0),1.9], y:Y,key:1 },{ n: 'Streat', c: k.Q(0, 8), go: [k.Q(-20, 21), k.Q(-1, 0), 2.6], key: 1 });
  }

  /* ───────── Students Centre and activity hall 10-13, behind the COS terrace ───────── */
  {
    const C = [-528.1, -38.8], A = 118.9, a = (A * Math.PI) / 180, k = at([C[0] + Math.cos(a) * 124, C[1] + Math.sin(a) * 124], a - HP), PE = '#dcb99a', U = 11, D = 10.6, F1 = 4.65, hi = 9.2, lo = 7.9, WH = '#e2d3bb'; // v outwards to the terrace
    const P = [k.Q(-U, 0), k.Q(U, 0), k.Q(U, -D), k.Q(-U, -D)], back = at(k.Q(U, -D), k.th + Math.PI), L = at(k.Q(-U, -D), k.th - HP), R = at(k.Q(U, 0), k.th + HP); void L; void R; solid(P, 9);
    wall(k, -U, U, 0, hi, PE); for (let u = -8.2; u < 9; u += 5.5) pane(k, u - 1.1, u + 1.1, F1 + 0.05, F1 + 2.4, 0.03, 2, { f: '#6f3527' });
    for (const [u, s] of [[-U, -1], [U, 1]]) { quad(PE, P3(k, u, 0, 0), P3(k, u, 0, -D), P3(k, u, lo, -D), P3(k, u, hi, 0)); k.B(u, (hi + lo) / 2 + 0.05, -D / 2, 0.4, 0.16, D + 0.3, '#9a4a38', { rx: -Math.atan2(hi - lo, D) }); for (const y of [1.2, 2.4]) k.B(u + s * 0.02, y, -D / 2, 0.04, 0.05, D, '#c9a486', s1); }
    k.B(0, hi + 0.05, 0, 2 * U + 0.4, 0.16, 0.5, '#9a4a38'); for (let i = 0; i < 9; i++) { const v = -((i + 0.5) * D) / 9; k.B(0, lo + ((hi - lo) * (9 - i - 0.5)) / 9 - 0.5, v, 2 * U - 0.3, 1, D / 9, i % 2 ? '#b98a74' : '#c59a82', pl); } // seats on the roof, facing the theatre
    wall(back, 0, 2 * U, 3.7, lo, PE); back.B(U, lo + 0.05, -0.1, 2 * U + 0.4, 0.16, 0.5, '#9a4a38'); for (let i = 0; i < 4; i++) { const u = 0.6 + i * 5.2; pane(back, u + 0.4, u + 4.8, 0.45, 3.5, 0, 5, { f: '#e0d9c8' }); back.B(u, 1.9, 0.1, 0.5, 3.8, 0.5, WH, pl); pane(back, u + 1.2, u + 3.8, F1 + 0.9, F1 + 2.3, 0.02, 3, { f: '#6f3527' }); } back.B(21.4, 1.9, 0.1, 0.5, 3.8, 0.5, WH, pl);
    back.B(U, F1 - 0.15, 1.2, 2 * U, 0.3, 2.4, WH, pl); for (let u = 0.4; u < 2 * U; u += 4.24) { back.B(u, 2.2, 2.2, 0.36, 4.4, 0.36, WH, pl); back.S(u, 2.2, 0.36, 0.36, 4); } for (const h of [0.35, 0.65, 1]) back.B(U, F1 + h, 2.35, 2 * U, 0.05, 0.05, '#6f3527', s1); for (let u = 0; u <= 2 * U; u += 1.83) back.B(u, F1 + 0.5, 2.35, 0.06, 1, 0.06, '#6f3527', s1);
    back.B(U, 0.02, 6, 2 * U, 0.04, 7.5, '#b9a58e', { k: 'pv' }); { const g = back.Q(U, 7); K.hedge(g[0], g[1], 9, 0.6, 1, -back.th); } for (const u of [5, 17]) { const g = back.Q(u, 7); K.ball(g[0], 0.8, g[1], 0.9, 0.8); } put('keep', [[back.Q(0, 0), back.Q(2 * U, 0), back.Q(2 * U, 9.8), back.Q(0, 9.8)]]); put('noTrees', [[back.Q(-3, -12), back.Q(25, -12), back.Q(25, 12), back.Q(-3, 12)]]);
    out.places.push({ n: 'Students Centre (COS court)', c: back.Q(U, 6) }); void rect;
  }
  done('central');
}
