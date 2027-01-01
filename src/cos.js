// COS: the curved shopping arcade with the Cultural Street above it, wrapped round the back of the OAT.
// Curve: fitted to the map outline (within 0.25 m). Bays, stairs and levels: the architects' plans and sections (Arkitekturel Grids, 2011).
// Look: the architects' photos and a newer campus photo (loc8tiet). Shop names: OpenStreetMap. Guessed: the order of some shops, the rear walls, everything behind the shutters.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const COS = 47;
const C = [-528.1, -38.8], R = 139.3, STEP = 2.6, N = 18, A0 = 157.6, G = 0.45, F1 = 4.65, D2 = Math.PI / 180, STAIRS = [5, 11], OPEN = 15; // bays 15 to 17 have an open terrace upstairs
const BRICK = '#a0654e', CREAM = '#dccdb4', WHITE = '#e9e7e1', SOFFIT = '#d6c9b0', STEEL = '#6f3527', SHUT = '#8b8f8c';
const SHOPS = [['Bombay Munchery', '#7a1f1a'], ['Wrapchik', '#c4571a'], ['Honey Cafe', '#2b2320'], ['Iqbal Juice Corner', '#2f6b33'], ['Laundry', '#24507c'], 0, ['Sips and Bites', '#5a2540'], ['Pizza Nation', '#a3241c'], ['Chai Nagri', '#3b2a20'], ['Dessert Club', '#934766'], ["Kabir's Store", '#1f4f8a'], 0, ['Stationery Store', '#2c4a63'], ['Fashion Point', '#7b2d58'], ['Shadow', '#1d1d20'], null, ['Rudra Enterprise', '#8a3a1c'], null];

export function buildCOS(api, K) {
  const { at, out, mats } = api, bk = { k: 'bk' }, pl = { k: 'pl' }, s1 = { s: 1 }, gl = { k: 'g' };
  const P = (r, a) => [C[0] + Math.cos(a * D2) * r, C[1] + Math.sin(a * D2) * r], ring = (r0, r1, a0, a1, n = Math.ceil(Math.abs(a1 - a0) / 1.3)) => { const p = []; for (let i = 0; i <= n; i++) p.push(P(r1, a0 + ((a1 - a0) * i) / n)); for (let i = n; i >= 0; i--) p.push(P(r0, a0 + ((a1 - a0) * i) / n)); return p; };
  // Five frontages share the original four-bay arc between fixed OAT stairs.
  const slot = i => i<=5 ? i : i>=11 ? i-1 : 5.5+(i-5.5)*.8;
  const E0 = A0 + STEP / 2, E1 = A0 - (slot(N-1)+.5) * STEP; // the two ends of the arc
  const zone = { p: ring(124.2, 143, E1 - 0.6, E0 + 1.15), floors: [], solids: [] }; zone.x0 = Math.min(...zone.p.map((q) => q[0])); zone.x1 = Math.max(...zone.p.map((q) => q[0])); zone.z0 = Math.min(...zone.p.map((q) => q[1])); zone.z1 = Math.max(...zone.p.map((q) => q[1])); (out.zones ||= []).push(zone);
  const wallOff = (p, y0, y1) => { const x = p.reduce((s, q) => s + q[0], 0) / p.length, z = p.reduce((s, q) => s + q[1], 0) / p.length; zone.solids.push({ p, x, z, y0, y1, r: Math.max(...p.map((q) => Math.hypot(q[0] - x, q[1] - z))) + 0.6 }); }, floor = (p, h) => zone.floors.push({ p, h });
  const brick = mats.brick(BRICK), cream = mats.plaster(CREAM), white = mats.plaster(WHITE), parts = { brick: [], cream: [], white: [] };
  /* a flat shape with thickness, kept in a list and joined at the end */
  const shape = (kind, k, s, u, v, t, turn = 0) => { const g = new T.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 14 }); g.translate(0, 0, -t / 2); g.rotateY(turn); const q = k.Q(u, v); g.rotateY(-k.th); g.translate(q[0], 0, q[1]); g.deleteAttribute('uv'); parts[kind].push(g); };
  const poly = (p) => new T.Shape(p.map((q) => new T.Vector2(...q)));
  /* the white ribs: straight against the wall, then curving out to carry the roof edge */
  const rib = (y0) => { const a = [], b = []; for (let i = 0; i <= 12; i++) { const t = i / 12, y = 6.1 + t * 2.12, o = 1.42 * t * t; a.push([0.44 + o, y]); b.push([0.02 + o * 0.9 + t * 0.04, y]); } return poly([[0.02, y0], [0.4, y0], ...a, ...b.reverse()]); }, ribL = rib(3.35), ribS = rib(4.95);
  const terrace = (i) => i >= OPEN;

  for (let i = 0; i < N; i++) {
    const a = A0 - slot(i) * STEP, k = at(P(R, a), (a - 90) * D2), half=Math.tan(STEP*D2*(i>5&&i<11?.4:.5)), W = 2 * R * half, w = (v) => 2 * (R + v) * half + 0.03, stair = STAIRS.includes(i), open = terrace(i), HO = 2.12; // HO: half the shop opening
    const Z = (u0, u1, v0, v1) => [k.Q(u0, v0), k.Q(u1, v0), k.Q(u1, v1), k.Q(u0, v1)];
    /* raised arcade floor, two steps down to the square, pale edge */
    k.B(0, G / 2, -1.35, w(1.1), G, 5.1, '#b7a893', { k: 'pv' }); k.B(0, G - 0.03, 1.16, w(1.2), 0.1, 0.16, '#ddd6c8'); k.B(0, 0.15, 1.42, w(1.6), 0.3, 0.42, '#c9c0b0', pl); floor(Z(-w(1.2) / 2, w(1.2) / 2, -3.95, 1.24), G); floor(Z(-w(1.63) / 2, w(1.63) / 2, 1.2, 1.65), 0.25);
    /* brick front */
    for (const s of i === N - 1 ? [-1, 1] : [-1]) { // one pier at every joint between bays
      const u = (s * W) / 2; k.B(u, 3.2, -0.42, open ? 1.25 : 2.02, 5.5, 0.92, BRICK, bk); k.B(u, 6, -0.42, open ? 1.35 : 2.08, 0.1, 1, '#cbb9a2'); k.B(u, G + 0.16, -0.42, open ? 1.4 : 2.14, 0.32, 1.04, '#cfc6b6', pl); shape('white', k, ribL, u, 0, 0.3, -Math.PI / 2); wallOff(Z(u - 1, u + 1, -0.9, 0.06), 0, 9);
      k.B(u - 0.72, 2.55, -1.2, 0.42, 4.2, 0.5, CREAM, pl); k.B(u + 0.72, 2.55, -1.2, 0.42, 4.2, 0.5, CREAM, pl);
    }
    if (stair) { // tall brick arch with a cream half-round panel and slim white posts
      const s = new T.Shape(); s.moveTo(-W / 2 + 0.9, 3.7); s.lineTo(-W / 2 + 0.9, 6.35); s.lineTo(W / 2 - 0.9, 6.35); s.lineTo(W / 2 - 0.9, 3.7); s.lineTo(1.98, 3.7); s.lineTo(1.98, 3.85); s.absarc(0, 3.85, 1.98, 0, Math.PI, false); s.lineTo(-1.98, 3.7);
      shape('brick', k, s, 0, -0.42, 0.9);
      const m = new T.Shape(); m.moveTo(2, 3.6); m.lineTo(2, 3.85); m.absarc(0, 3.85, 2, 0, Math.PI, false); m.lineTo(-2, 3.6); shape('cream', k, m, 0, -0.62, 0.3); for (const q of [-1.8, 1.8]) k.C(q, 2.02, -0.16, 0.1, 3.2, WHITE); k.B(0, 6.4, -0.42, W - 1.7, 0.1, 1, '#cbb9a2'); shape('white', k, ribS, -2.45, 0, 0.26, -Math.PI / 2); shape('white', k, ribS, 2.45, 0, 0.26, -Math.PI / 2);
    } else {
      if (open) { k.B(0, 4.25, -0.55, W - 1.2, 1.9, 0.3, CREAM, pl); k.B(0, 5.25, -0.55, W - 1.1, 0.1, 0.42, '#cbb9a2'); k.B(0, 4.3, -0.72, 0.46, 7.6, 0.46, CREAM, pl); wallOff(Z(-0.23, 0.23, -0.95, -0.49), 0, 9); }
      else { k.B(0, 5.3, -0.42, 2 * HO + 0.1, 1.3, 0.92, BRICK, bk); k.B(0, 6, -0.42, 2 * HO, 0.1, 1, '#cbb9a2'); k.B(0, 3.82, -0.62, 2 * HO, 1.66, 0.42, CREAM, pl); for (const s of [-1, 1]) k.B(s * (HO - 0.05), 2.6, -0.3, 0.12, 4.1, 0.5, '#7f4d3b', bk); }
      shape('white', k, ribS, 0, 0, 0.28, -Math.PI / 2);
    }
    /* floor of the street upstairs, its beams, and lamps in the arcade ceiling */
    k.B(0, F1 - 0.2, -2.2, w(-1), 0.4, 3.5, SOFFIT, pl); k.B(-W / 2, F1 - 0.6, -2.4, 0.4, 0.5, 3.1, SOFFIT, pl); k.C(0, F1 - 0.45, -2.3, 0.2, 0.08, '#f4ead2', { k: 'e' }); if (i % 3) k.B(0, F1 - 0.5, -3.45, w(-3), 0.035, 0.035, '#1b1b1c', s1);
    floor(Z(-w(-0.9) / 2, w(-0.9) / 2, -3.95, -0.7), F1); wallOff(Z(-W / 2, W / 2, -0.75, -0.1), F1, 6.1);
    /* beam behind the ribs and the thin curved roof */
    k.B(0, 7.55, -0.5, w(-0.4), 1.05, 0.34, CREAM, pl); const fr = 5.45, cv = 1.62 - fr / 2; k.B(0, 8.33, cv, w(1.4), 0.2, fr, WHITE, pl); k.B(0, 8.4, 1.66, w(1.7), 0.32, 0.12, WHITE); for (const s of [-1, 1]) k.B((s * W) / 4, 8.215, 0.62, 0.62, 0.04, 0.5, '#e8f1f7', { k: 'e' });

    /* shops: glass, shutter or counter, with a board above */
    const vb = -3.95, wb = w(vb); if (!stair) {
      const q = SHOPS[i]; k.B(0, 2.5, vb - 0.12, wb, 4.2, 0.2, CREAM, pl); k.B(0, 4.36, -9.6, wb, 0.5, 11.2, SOFFIT, pl); wallOff(Z(-wb / 2, wb / 2, vb - 11.2, vb), 0, F1 - 0.05);
      if (q) { k.B(0, 1.78, vb + 0.02, 4.1, 2.62, 0.1, '#1a2023', gl); for (const s of [-1, 1]) k.B(s * 2.12, 1.8, vb + 0.06, 0.14, 2.7, 0.18, '#3c3f41'); k.B(0, 3.72, vb + 0.16, 4.5, 0.95, 0.16, q[1]); k.T(q[0], 0, 3.72, vb + 0.25, 4.3, 0.85, { glow: 0.35 }); k.B(0, 3.18, vb + 0.24, 4.4, 0.22, 0.34, SHUT); } else for (let j = 0; j < 27; j++) k.B(0, 0.52 + j * 0.1, vb + 0.03 + (j % 2) * 0.012, 4.2, 0.105, 0.05, j % 2 ? '#80847f' : SHUT, s1);
      if(q){
        const metal='#9c9b90';
        for(const x of [-1.24,0,1.24]) k.B(x,1.8,vb+.109,.06,2.6,.07,metal);
        for(const y of [.62,2.66]) k.B(0,y,vb+.116,4.1,.065,.076,metal);
        for(const x of [-.13,.13]) k.C(x,1.56,vb+.2,.018,.54,'#c4bb99');
        const food=/Munchery|Wrap|Honey|Juice|Bites|Pizza|Chai|Dessert/.test(q[0]);
        if(food){
          k.B(1.61,1.81,vb+.17,.78,1.26,.11,'#75492e');
          k.T(['MENU','•  •  •'],1.61,2.18,vb+.24,.7,.32,{bg:'#273634',fg:'#f9d29a'});
          k.B(1.61,1.57,vb+.232,.7,.87,.013,'#273634');
          for(let j=0;j<7;j++){
            k.B(1.48,1.89-j*.1,vb+.25,.29+j%3*.04,.022,.01,'#ded8c6');
            k.B(1.85,1.89-j*.1,vb+.25,.1,.023,.01,'#f9d29a');
          }
        }
        for(const x of [-1.5,1.5])k.B(x,3.2,vb+.36,.66,.043,.14,'#ffedc1',{k:'e'});
      }
      if (i % 2 === 0 && (i<=5||i>=11)) K.acUnit(k, 2.55, 3.95, vb + 0.2);
      if (q && i % 3 === 0) { k.B(-1.2, 0.95, vb + 0.75, 1.3, 1, 0.7, '#7d3a32', s1); k.B(-1.2, 1.48, vb + 0.75, 1.36, 0.06, 0.76, '#d5d3cc', s1); wallOff(Z(-1.9, -0.5, vb, vb + 1.15), 0, 2); }
      if(q&&i%3===0){
        for(let j=0;j<4;j++) {
          k.C(-1.63+j*.24,1.642,vb+.75,.086,.262,j%2?'#d1b790':'#a99876');
          k.C(-1.63+j*.24,1.78,vb+.75,.092,.03,'#e9e6d7');
        }
      }
      /* upstairs: activity rooms behind the street, or the open terrace */
      if (open) { k.B(0, F1 - 0.05, -9.4, wb, 0.12, 11, '#b0a797', pl); floor(Z(-wb / 2, wb / 2, -15.1, -3.9), F1); for (const u of [-W / 2 + 0.3]) k.B(u, 6.4, -4.2, 0.4, 3.6, 0.4, CREAM, pl); k.B(0, 8, -4.2, wb, 0.42, 0.42, CREAM, pl); k.B(0, F1 + 0.5, -14.95, w(-14.9), 1, 0.24, CREAM, pl); k.B(0, F1 + 1.04, -14.95, w(-14.9), 0.1, 0.34, '#a4604c'); wallOff(Z(-3, 3, -15.1, -14.8), F1, 7); }
      else {
        k.B(0, 6.5, vb - 0.12, wb, 3.7, 0.24, i % 2 ? CREAM : BRICK, i % 2 ? pl : bk); K.win(k, 1.25, 6.4, 1.9, 1.3, { v: vb, n: 3, d: 0.1, c: '#cfc8b8' }); k.B(-1.5, 5.75, vb + 0.03, 1.1, 2.15, 0.1, '#5c4030'); k.B(-1.5, 5.75, vb + 0.06, 0.98, 2.03, 0.08, '#74533d', s1); k.T('Activity Room', -1.5, 7.05, vb + 0.08, 1.3, 0.26, { bg: '#3a3330' }); wallOff(Z(-wb / 2, wb / 2, vb - 11.2, vb), F1, 9);
        const L = 11.1, rx = Math.atan2(0.85, L); k.B(0, 8.75, vb - L / 2, w(-6), 0.22, L / Math.cos(rx), '#b3ada2', { k: 'pl', rx }); k.B(0, 9.22, vb - 11, w(-14.9), 0.5, 0.26, CREAM, pl); k.B(0, 9.5, vb - 11, w(-14.9), 0.1, 0.36, '#a4604c');
      }
      k.B(0, open ? 2.35 : 4.65, -14.95, w(-14.9), open ? 4.6 : 9.2, 0.24, CREAM, pl);
      if (!open && i % 3 === 1) { const h = 9.05; k.B(0.6, h + 0.12, -9, 1.7, 0.24, 1.7, '#a7a196'); k.C(0.6, h + 0.95, -9, 0.62, 1.4, '#17191b'); k.C(0.6, h + 1.7, -9, 0.4, 0.16, '#17191b'); k.B(-1, h + 0.05, -8, 0.05, 0.05, 6, '#d8d8d4', s1); }
    } else { /* stairs from the arcade up to the back of the theatre, with a gallery on each side joining the street */
      const n = 28, y1 = F1, v0 = -4.4, run = 0.36; for (let j = 0; j < n; j++) { const y = G + ((j + 1) * (y1 - G)) / n, v = v0 - (j + 0.5) * run; k.B(0, y - 0.18, v, 2.9, 0.36, run + 0.01, j % 2 ? '#b9ae9c' : '#b3a896', pl); floor(Z(-1.45, 1.45, v - run / 2 - 0.02, v + run / 2 + 0.02), y); }
      const ve = v0 - n * run; k.B(0, F1 - 0.15, (ve - 15.3) / 2, w(-14.6), 0.3, 15.3 + ve, SOFFIT, pl); floor(Z(-2.9, 2.9, -15.4, ve + 0.02), F1); floor(Z(-1.5, 1.5, -4.45, -3.9), G);
      for (const s of [-1, 1]) { const g = (w(-9) / 2 + 1.55) / 2, gw = w(-9) / 2 - 1.55; k.B(s * g, F1 - 0.15, (ve - 3.9) / 2, gw, 0.3, -3.9 - ve + 0.1, SOFFIT, pl); floor(Z(s * 1.6, s * 2.9, ve, -3.8), F1); k.B(s * 1.58, F1 / 2, (ve - 4.2) / 2, 0.16, F1, -4.2 - ve, CREAM, pl); wallOff(Z(s * 1.5, s * 2.9, ve + 0.1, -4), 0, F1 - 0.1); wallOff(Z(s * 1.5, s * 1.62, ve + 0.4, -4), 0, F1 + 1);
        for (const h of [0.35, 0.65, 1]) k.B(s * 1.58, F1 + h, (ve - 4) / 2, 0.05, 0.05, -4 - ve, STEEL); for (let j = 0; j <= 6; j++) k.B(s * 1.58, F1 + 0.5, -4 + ((ve + 4) * j) / 6, 0.06, 1, 0.06, STEEL); k.B(s * (w(-9) / 2 - 0.05), 6.6, -9.5, 0.22, 4.1, 11, CREAM, pl); }
      for (const h of [0.35, 0.65, 1]) k.B(0, F1 + h, -4, 3.1, 0.05, 0.05, STEEL); wallOff(Z(-1.5, 1.5, -4.05, -3.95), F1 - 0.2, F1 + 1); k.B(0, 8.75, -9.4, w(-6), 0.24, 11.2, '#b3ada2', { k: 'pl', rx: 0.076 }); k.T('CULTURAL STREET', 0, 3.05, -4.2, 2.8, 0.36, { bg: '#3a3330' });
    }
  }

  /* projector room on the roof */
  { const a = A0 - 7.5 * STEP, k = at(P(R - 10.4, a), (a - 90) * D2); k.B(0, 10.1, 0, 6.6, 2.5, 5, CREAM, pl); k.B(0, 11.42, 0, 7, 0.16, 5.4, '#b3ada2'); K.win(k, 0, 10.2, 1.2, 1, { v: 2.5, n: 2, d: 0.1 }); K.win(k, 1.8, 10.2, 0.8, 1, { v: 2.5, n: 2, d: 0.1 }); }
  /* the two ends: cream frame, brick corner, shutters below and an open first floor at the south-east */
  for (const [a, s] of [[E1, 1], [E0, -1]]) { const k = at(P(R, a), a * D2 + (s > 0 ? Math.PI : 0)), U = (u) => (s > 0 ? u : -u); // u runs in from the front, v points away from the building
    for (const u of [4.1, 7.6, 11.2, 14.7]) k.B(U(u), 4.3, -0.1, 0.46, 8.4, 0.5, CREAM, pl); for (const [y, h] of [[4.4, 0.9], [8, 0.7]]) k.B(U(8), y, 0.02, 14.4, h, 0.5, CREAM, pl); k.B(U(8.2), 8.42, 0.2, 15, 0.1, 0.9, '#a4604c');
    for (const u of [5.85, 9.4, 12.95]) { for (let j = 0; j < 30; j++) k.B(U(u), 0.4 + j * 0.115, -0.16 + (j % 2) * 0.012, 3.1, 0.12, 0.05, j % 2 ? '#80847f' : SHUT, s1); if (s < 0) { k.B(U(u), 6.3, -0.2, 3.1, 3, 0.2, u > 9 && u < 10 ? BRICK : CREAM, u > 9 && u < 10 ? bk : pl); k.B(U(u), 6.6, -0.08, 1.5, 0.8, 0.08, '#1c2326', gl); } else { k.B(U(u), F1 + 0.95, -0.05, 3.1, 0.07, 0.07, STEEL); k.B(U(u), F1 + 0.6, -0.05, 3.1, 0.05, 0.05, STEEL); } }
    const Z = (u0, u1, v0, v1) => [k.Q(U(u0), v0), k.Q(U(u1), v0), k.Q(U(u1), v1), k.Q(U(u0), v1)]; wallOff(Z(3.95, 15.2, -0.35, 0.25), 0, 9); if (s > 0) { wallOff(Z(0.5, 4, -0.2, 0.1), F1, 7); for (const h of [0.35, 0.65, 1]) k.B(U(2.4), F1 + h, -0.05, 3.2, 0.05, 0.05, STEEL); continue; }
    /* north-west end: a bridge along the wall joins the street to the theatre's curved ramp */
    k.B(U(7.8), F1 - 0.17, 1.35, 15.2, 0.34, 2.3, SOFFIT, pl); floor(Z(0.2, 15.6, -0.6, 2.4), F1); wallOff(Z(0.1, 15, 2.35, 2.5), F1 - 0.3, 6); wallOff(Z(0.1, 0.25, 0, 2.5), F1 - 0.3, 6); for (const u of [0.6, 5.4, 10.2, 14.8]) { k.B(U(u), (F1 - 0.3) / 2, 2.2, 0.36, F1 - 0.3, 0.36, CREAM, pl); wallOff(Z(u - 0.2, u + 0.2, 2, 2.4), 0, 4); }
    for (const h of [0.35, 0.65, 1]) { k.B(U(7.6), F1 + h, 2.42, 14.9, 0.05, 0.05, STEEL); k.B(U(0.18), F1 + h, 1.25, 0.05, 0.05, 2.4, STEEL); } for (let j = 0; j <= 9; j++) k.B(U(0.2 + j * 1.64), F1 + 0.5, 2.42, 0.06, 1, 0.06, STEEL); }

  for (const [kind, m] of [['brick', brick], ['cream', cream], ['white', white]]) { const g = mergeGeometries(parts[kind].map((q) => (q.index ? q.toNonIndexed() : q))); K.put(g, m, 'cos_' + kind); }

  /* floor that joins each stair to the walkway behind the theatre */
  const join = (p) => { const g = new T.ExtrudeGeometry(poly(p.map(([x, z]) => [x, -z])), { depth: 0.35, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, F1 - 0.36, 0); K.put(g, cream, 'cos_link'); (out.floors ||= []).push({ p, h: F1 }); };
  join([[-625.6, 24.2], [-632.6, 27.6], P(124.3, 146.2), P(124.3, 143), [-625.6, 38.6], [-619.3, 32.4]]); join([[-606.6, 45.3], [-612.6, 51.6], P(124.3, 133.1), P(124.3, 130), [-600.4, 49.4], [-601.6, 45.4]]);
  join([[-638.4, 0.2], [-640.4, -2.6], P(124.4, 161.2), P(124.4, 159.7)]);
  for (const [a, b] of [[P(124.3, 130.1), [-600.4, 49.4]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = at(a, Math.atan2(b[1] - a[1], b[0] - a[0])); for (const h of [0.35, 0.65, 1]) k.B(L / 2, F1 + h, 0, L, 0.05, 0.05, STEEL); for (let i = 0; i <= 4; i++) k.B((i * L) / 4, F1 + 0.5, 0, 0.06, 1, 0.06, STEEL); }

  /* square in front: paving, round planters between the ribs, benches, bins, bollards */
  (out.keep ||= []).push(ring(124, 151, E1 - 2.5, E0 + 2.5)); for (let i = 0; i < N; i += 2) if (!STAIRS.includes(i)) { const a = A0 - slot(i) * STEP, k = at(P(R + 5.6, a), (a - 90) * D2); if (i % 4) { k.B(0, 0.45, 0, 2, 0.09, 0.5, '#7d5a42'); for (const s of [-0.8, 0.8]) { k.B(s, 0.22, 0, 0.09, 0.42, 0.44, '#3b3e40', s1); } k.B(0, 0.78, -0.26, 2, 0.34, 0.06, '#7d5a42', { rx: -0.15 }); } else { k.C(0, 0.3, 0, 0.85, 0.6, '#b9ad9a'); const q = k.Q(0, 0); K.ball(q[0], 0.95, q[1], 0.75, 0.62); } if (i % 6 === 0) { k.B(2.4, 0.5, -0.4, 0.5, 0.8, 0.42, '#23664a'); k.B(2.4, 0.95, -0.4, 0.54, 0.14, 0.46, '#1b5039'); } }
  for (let i = 0; i < 14; i++) { const q = P(150.4, A0 - 1 - i * 2.9); api.cyl(q[0], 0.42, q[1], 0.07, 0.84, '#c2451f', s1); api.cyl(q[0], 0.62, q[1], 0.073, 0.12, '#e9e7e1', s1); }
  const m = P(R, 134.2);
  out.places.push({ n: 'COS Complex', c: m, go: [P(R + 17, 139.5), P(R - 2, 131.8), 3.6], key: 1 }, { n: 'COS arcade', c: P(R - 2, 150), go: [P(R - 2.6, 152.6), P(R - 2.6, 143), 2.0], y: G, key: 1 }, { n: 'Cultural Street', c: P(R - 2, 126), go: [P(R - 2.3, 129.5), P(R - 2.5, 120), 6.1], y: F1, key: 1 });
}
