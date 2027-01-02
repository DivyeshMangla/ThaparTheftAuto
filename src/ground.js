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
  // Stop lawn clumps growing through the local sports surfaces and synthetic track.
  const at = (x, z) => { const i = Math.floor(((x - RECT[0]) / RECT[2]) * ca.width), j = Math.floor(((z - RECT[1]) / RECT[3]) * ca.height); return i < 0 || j < 0 || i >= ca.width || j >= ca.height ? 9 : surf[j * ca.width + i]; };
  /* courts, track and road paint */
  const [cb, gb] = mk(4096, RECT), W = "#e8e6de";
  // Lane widths measured across the straight. Keep the turn centres fixed for all lanes.
  function oval(r){
    gb.beginPath();
    gb.arc(-721.5,-25,r,Math.PI,2*Math.PI);
    gb.arc(-721.5,60.5,r,0,Math.PI);
    gb.closePath();
    gb.stroke();
  }
  gb.lineWidth=12;gb.strokeStyle='#beb6a5';oval(41.6);
  gb.lineWidth=9.76;gb.strokeStyle='#a34d3c';oval(41.6);
  gb.fillStyle='#a34d3c';gb.fillRect(-767.98,-54,9.76,29);
  gb.fillRect(-774,-21,1.5,76);
  gb.strokeStyle='#e0c7b5';gb.lineWidth=.18;
  for(let i=0;i<=8;i++){
    const r=36.72+i*1.22;
    oval(r);
    gb.beginPath();gb.moveTo(-721.5-r,-25);gb.lineTo(-721.5-r,-54);gb.stroke();
  }
  gb.fillStyle='#b59468';gb.fillRect(-483.3,-140,9,26);
  gb.fillStyle='#c6ad82';gb.fillRect(-480.3,-138,3,22);
  for (const r of D.roads) if (/secondary|tertiary/.test(r.t)) { gb.setLineDash([3, 5]); line(gb, r.p, 0.3, W); gb.setLineDash([]); }
  // Faded edge paint on the wider avenues. Keep the narrower service lanes unmarked.
  for(const r of D.roads){
    if(!['tertiary','residential','unclassified'].includes(r.t)||widthOf(r)<5.8)continue;
    for(let i=1;i<r.p.length;i++){
      const [x,z]=r.p[i-1],[a,b]=r.p[i],L=Math.hypot(a-x,b-z);
      if(L<16)continue;
      const dx=(a-x)/L,dz=(b-z)/L;
      for(const side of [-1,1]){
        const offset=(widthOf(r)/2-.52)*side;
        const point=t=>[x+dx*t-dz*offset,z+dz*t+dx*offset];
        line(gb,[point(3),point(L-3)],.115,'rgba(221,211,181,.61)');
      }
    }
  }
  /* shade: red near buildings, green under trees */
  const [co, go] = mk(1024, RECT); go.fillStyle = '#000'; go.fillRect(RECT[0], RECT[1], RECT[2], RECT[3]); go.globalCompositeOperation = 'lighter';
  for (const [bl, al] of [[7, 0.62], [2, 0.38]]) { go.filter = `blur(${bl}px)`; for (const b of D.b) if (b.p[0][0] > RECT[0] - 50 && b.p[0][0] < RECT[0] + RECT[2] + 50) poly(go, b.p, `rgba(255,0,0,${al * Math.min(1, 0.5 + (b.f || 2) * 0.1)})`); } go.filter = 'none';
  poly(go, DECK_POLY, 'rgb(0,0,255)'); go.globalCompositeOperation = 'difference'; for (const v of VOIDS) poly(go, v, 'rgb(0,0,255)'); go.globalCompositeOperation = 'lighter'; // blue: roofed over by the podium
  for (const t of camp?.trees || []) { const r = 2.4 * t.s, g = go.createRadialGradient(t.x, t.z, 0, t.x, t.z, r); g.addColorStop(0, 'rgba(0,130,0,.8)'); g.addColorStop(1, 'rgba(0,130,0,0)'); go.fillStyle = g; go.fillRect(t.x - r, t.z - r, r * 2, r * 2); }
  // Bake localized ground contact into the existing occlusion map. Raised gardens
  // must not cast a second footprint on the roads below.
  const contact=(x,z,r,alpha)=>{
    if(x<RECT[0]||x>RECT[0]+RECT[2]||z<RECT[1]||z>RECT[1]+RECT[3])return;
    const g=go.createRadialGradient(x,z,0,x,z,r);
    g.addColorStop(0,'rgba(0,185,0,'+alpha+')');
    g.addColorStop(.46,'rgba(0,94,0,'+alpha*.67+')');
    g.addColorStop(1,'rgba(0,0,0,0)');
    go.fillStyle=g;go.fillRect(x-r,z-r,2*r,2*r);
  };
  for(const t of camp?.understory||[])if(t.y<.3)contact(t.x,t.z,.56+1.27*t.s,.74);
  for(const t of camp?.trees||[])if(t.y<.3)contact(t.x,t.z,1.43,.86);
  const [cw, gw] = mk(4096, WIDE); gw.fillStyle = '#000'; gw.fillRect(...WIDE); draw(gw);
  const V = (R) => new T.Vector4(...R);
  return { at, near: { a: tx(ca), b: tx(cb, 1), rect: V(RECT) }, far: { a: tx(cw), rect: V(WIDE) }, occ: tx(co) };
}
