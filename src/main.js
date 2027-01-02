import * as T from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { EffectComposer, RenderPass, EffectPass, SMAAEffect, BloomEffect, HueSaturationEffect, BrightnessContrastEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { build, SUN, DECK_POLY, VOIDS, TOWERS, STAIR, SOF, SEATS, DECK, deckY, inside, edgeDist } from './geometry.js';
import { giMaterial } from './stone.js';
import { U, lit, groundMat, skyDome, pieces, GI } from './shaders.js';
import { stage } from './stage.js';
import { createHostels } from './hostels.js';
import { buildCampus } from './campus.js';
import { growTrees } from './trees.js';
import { planPaths, plantPaths, buildPaths, besideTrack } from './paths.js';
import { groundMaps, RECT, WIDE, widthOf, onFoot } from './ground.js';

const $ = (i) => document.getElementById(i), q = new URLSearchParams(location.search);
// Default to QHD. Preserve explicit DPR overrides for diagnostics and lighter devices.
const quality=q.get('quality') || (q.has('dpr')?'adaptive':'2k');
const study=quality==='2k';
const locked=study || quality==='control';
const ratio = () => locked ? Math.min(2560 / innerWidth, 1440 / innerHeight)
  : Math.min(devicePixelRatio, +(q.get('dpr') || 1.25));
const R = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance', stencil: false });
R.setPixelRatio(ratio());
R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = T.NoToneMapping;
document.body.prepend(R.domElement);
const sc = new T.Scene(), cam = new T.PerspectiveCamera(58, 1, 0.15, 4200), sunV = new T.Vector3(...SUN);
sc.fog = new T.FogExp2(0xb4bdc6, study ? 0.00112 : 0.0006);

const tl = new T.TextureLoader(), tex = (n, c) => tl.loadAsync('/tex/light/' + n + '.jpg').then((t) => { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (c) t.colorSpace = T.SRGBColorSpace; return t; });
const names = ['sandstone_cracks', 'concrete_wall_008', 'forrest_ground_01', 'asphalt_02', 'concrete_pavers_02'], X = {};
const jobs = names.flatMap((n) => [tex(n + '_diff', 1).then((t) => (X[n] = t)), tex(n + '_nor').then((t) => (X[n + 'N'] = t))]);
if (study) {
  for (const n of ['concrete_wall_008','asphalt_02','concrete_pavers_02']) {
    jobs.push(tl.loadAsync('/tex/'+n+'_rough.jpg').then(t => {
      t.wrapS=t.wrapT=T.RepeatWrapping;
      t.anisotropy=8;
      X[n+'R']=t;
    }));
  }
}
const gl = new GLTFLoader(), P = {};
for (const n of ['shrub_a']) jobs.push(gl.loadAsync('/models/' + n + '.glb').then((g) => (P[n] = g.scene)));
let sky; jobs.push(new HDRLoader().loadAsync('/tex/light/sky.hdr').then((t) => (sky = t)));
let bake, meta, D; jobs.push(fetch('/bake.bin').then((r) => r.arrayBuffer()).then((b) => (bake = new Float32Array(b))), fetch('/bake.json').then((r) => r.json()).then((j) => (meta = j)), fetch('/campus.json').then((r) => r.json()).then((j) => (D = j)));
await Promise.all(jobs); $('msg').textContent = 'Building the campus…'; await new Promise((r) => setTimeout(r, 30));

/* sky: turn the photo sky so its sun sits where our sun is */
{
  const d = sky.image.data, w = sky.image.width, h = sky.image.height, half = d instanceof Uint16Array, val = (i) => (half ? T.DataUtils.fromHalfFloat(d[i]) : d[i]);
  let best = 0, bi = 0; for (let i = 0; i < w * h; i++) { const v = val(i * 4); if (v > best) { best = v; bi = i; } }
  const az = ((bi % w) / w) * Math.PI * 2 - Math.PI, yaw = az - Math.atan2(SUN[2], SUN[0]);
  const cl = half ? T.DataUtils.toHalfFloat(6) : 6; const e = d.slice(); for (let i = 0; i < w * h * 4; i++) if (i % 4 < 3 && val(i) > 6) e[i] = cl;
  const env = new T.DataTexture(e, w, h, sky.format, sky.type); env.mapping = T.EquirectangularReflectionMapping; env.colorSpace = sky.colorSpace; env.minFilter = env.magFilter = T.LinearFilter; env.flipY = sky.flipY; env.needsUpdate = true;
  sc.environmentRotation.y = yaw; sc.environmentIntensity = study ? 1.93 : 2.6; const pm = new T.PMREMGenerator(R); sc.environment = pm.fromEquirectangular(env).texture;
  sky.wrapS = T.RepeatWrapping; sky.needsUpdate = true; sc.add(skyDome(sky, yaw));
}
const sun = new T.DirectionalLight(new T.Color(1, 0.9, 0.755), study ? 15.5 : 17); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, { left: -95, right: 95, top: 95, bottom: -95, near: 1, far: 420 }); sun.shadow.bias = -0.00012; sun.shadow.normalBias = 0.07; sun.shadow.radius = 2; sc.add(sun, sun.target);

/* library: the baked light on every corner */
const S = X.sandstone_cracks, SN = X.sandstone_cracksN, red = (h) => new T.Color(h), gi = (p, o) => lit(giMaterial(p, o), 'L');
const slab = (c, w, h, rough, scale, r = 0.85) => gi({ color: red(c), roughness: r }, { kind: 'slab', diff: S, nor: SN, w, h, rough, scale });
const scan = (n, scale, c = '#fff', rough = 1, r = 0.9) => gi({ color: red(c), roughness: r }, { kind: 'scan', diff: X[n], nor: X[n + 'N'], scale, rough });
const MAT = {
  stone: slab('#a26254', 0.6, 1.15, 0.22, 0.45), rough: slab('#94564a', 0.62, 0.66, 1.5, 0.55, 0.92), paving: slab('#b3674b', 0.32, 1.7, 0.2, 0.4, 0.78),
  concrete: scan('concrete_wall_008', 0.3, '#fff4e6', 0.7), marble: slab('#dcdad5', 0.9, 0.6, 0.05, 0.3, 0.45), pavers: slab('#b3a896', 0.3, 1.5, 0.12, 0.4, 0.82), roof: gi({ color: '#a8a095', roughness: 0.95 }),
  dark: gi({ color: '#2a1714', roughness: 0.8 }), glass: gi({ color: '#0c1114', roughness: 0.06, metalness: 0, envMapIntensity: 1.6 }), steel: gi({ color: '#7d3226', roughness: 0.45 }),
};
const W = build(), inst = {};
for (const k in W.meshes) {
  if (/^(lawn|road|kerb)$/.test(k)) continue; // the campus ground replaces these
  const m = W.meshes[k], g = new T.BufferGeometry(), [o, n] = meta.off[k];
  const N = m.pos.length / 3, fits = n === N; if (!fits) console.warn('Light bake is out of date for', k, '- using plain light. Run node tools/bake.mjs');
  for (const [a, b, c] of [['position', m.pos, 3], ['normal', m.nor, 3], ['tang', m.tan, 3], ['wuv', m.uv, 2]]) g.setAttribute(a, new T.Float32BufferAttribute(b, c));
  g.setAttribute('gi', new T.BufferAttribute(fits ? bake.slice(o * 3, (o + n) * 3) : new Float32Array(N * 3).fill(0.8), 3)); g.setIndex(m.idx);
  const me = new T.Mesh(g, MAT[k]); me.receiveShadow = true; me.castShadow = !['lawn', 'road', 'pavers', 'kerb', 'glass'].includes(k); me.name = k; sc.add(me);
}
const M4 = new T.Matrix4(), Qn = new T.Quaternion(), Eu = new T.Euler(0, 0, 0, 'YXZ'), C = new T.Color();
const finMat = gi({ color: '#a05c4e', roughness: 0.75 }, { kind: 'fin', diff: S });
for (const [k, mat] of [['fins', finMat], ['bars', MAT.steel], ['mull', MAT.steel], ['cap', MAT.steel]]) {
  const L = W.inst[k], g = new T.BoxGeometry(1, 1, 1), [o, n] = meta.io[k]; const fits = n === L.length; if (!fits) console.warn('Light bake is out of date for', k, '- using plain light. Run node tools/bake.mjs');
  g.setAttribute('gi', new T.InstancedBufferAttribute(fits ? bake.slice(o * 3, (o + n) * 3) : new Float32Array(L.length * 3).fill(0.8), 3)); g.setAttribute('tang', new T.Float32BufferAttribute(new Float32Array(72).map((_, i) => +(i % 3 === 0)), 3)); g.setAttribute('wuv', g.attributes.uv);
  const I = new T.InstancedMesh(g, mat, L.length);
  L.forEach((p, i) => { Eu.set(0, p.ry, p.rz || 0); I.setMatrixAt(i, M4.compose(new T.Vector3(...p.p), Qn.setFromEuler(Eu), new T.Vector3(...p.s))); const t = 0.78 + p.tone * 0.4; I.setColorAt(i, C.setRGB(t, t * (0.97 + 0.05 * p.tone), t)); });
  I.castShadow = I.receiveShadow = true; I.name = k; sc.add(I); inst[k] = I;
}


/* campus */
const camp = buildCampus(D, sc, tex, X), J = camp.J, inC = (x, z) => inside(D.campus, x, z), nearSolid = (x, z, r) => camp.solids.some((s) => Math.abs(s.x - x) < s.r + r && Math.abs(s.z - z) < s.r + r && (inside(s.p, x, z) || edgeDist(s.p, x, z) < r));
{ // paved squares in front of the busy places
  const sq = (n, w, d) => { const p = camp.places.find((a) => a.n === n && a.key); return p && [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]) => [p.c[0] + a, p.c[1] + b]); };
  camp.paved = [sq('Kravings', 9, 14), sq('SBI Bank', 12, 6), sq('G Block Canteen', 9, 6), sq('Streat', 15, 9), [[-1, -1], [133, -1], [133, 131], [-1, 131]]].filter(Boolean); camp.sand = camp.sandy || [];
  camp.paved.push(camp.libPave, ...camp.gatePave, ...camp.keep, [[-476, 376], [-450, 376], [-450, 384], [-476, 384]], [[219, 339], [249, 339], [249, 347.6], [219, 347.6]]);
  const lane = (w, ...p) => D.roads.push({ t: 'service', w, s: '', n: '', p }); lane(9, ...camp.gateRoad); lane(7.5, ...camp.gateApron); if (camp.gRoad) { const [a, b] = camp.gRoad; lane(21, a, b); lane(6, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], [97, (a[1] + b[1]) / 2 + 1]); }
  planPaths(D); camp.places.push({ n: 'Cycle track', c: [240, 414], go: [[301, 416.1], [230, 415.7], 0.9], key: 1, treed: 1 });
}
let sd = 5; const rn = () => ((sd = (sd * 48271) % 2147483647) / 2147483647);
const M4b = new T.Matrix4(), plant = (x, y, z, s, tall = 1) => { const v = 0.78 + rn() * 0.4; return { x, y, z, s, tall, m: new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, rn() * 6.3, 0)), new T.Vector3(s, s * tall, s)), c: new T.Color(v * (0.92 + rn() * 0.16), v, v * (0.85 + rn() * 0.15)) }; };
const roadGap = (() => { const seg = new Map(), K = (x, z) => Math.floor(x / 24) + ',' + Math.floor(z / 24); for (const r of D.roads) { const w = widthOf(r) / 2; if (!w) continue; for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12), done = new Set(); for (let j = 0; j <= n; j++) { const x = a[0] + ((b[0] - a[0]) * j) / n, z = a[1] + ((b[1] - a[1]) * j) / n; for (const dx of [-24, 0, 24]) for (const dz of [-24, 0, 24]) { const k = K(x + dx, z + dz); if (!done.has(k)) { done.add(k); if (!seg.has(k)) seg.set(k, []); seg.get(k).push([a, b, w]); } } } } }
  return (x, z) => { let d = 99; for (const [a, b, w] of seg.get(K(x, z)) || []) { const ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1))); d = Math.min(d, Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t) - w); } return d; }; })();
const views = camp.places.filter((p) => p.go && !p.treed).map((p) => { const [a, b] = p.go, L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(1, 34 / L); return [a, [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]]; });
const inView = (x, z, r) => views.some(([a, b]) => { const ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz))); return Math.hypot(x - a[0] - ux * t, z - a[1] - uz * t) < r; }); // keep the well-known fronts clear
const GROWN = growTrees(), tr = [], sh = [];
{
  const ok = (x, z, g = 1) => roadGap(x, z) > g && !inView(x, z, 7) && !nearSolid(x, z, 2.2) && !(inside(DECK_POLY, x, z) || edgeDist(DECK_POLY, x, z) < 3);
  for (let i = 0; i < D.trees.length; i += 2) { const x = D.trees[i], z = D.trees[i + 1]; if (ok(x, z, 0.4)) tr.push(plant(x, 0, z, 1.35 + rn() * rn() * 1.9, 1.05 + rn() * 0.45)); }
  const park = D.areas.find((a) => a.n.startsWith('Nirvana'))?.p; if (park) { const xs = park.map((p) => p[0]), zs = park.map((p) => p[1]); for (let i = 0; i < 900; i++) { const x = Math.min(...xs) + rn() * (Math.max(...xs) - Math.min(...xs)), z = Math.min(...zs) + rn() * (Math.max(...zs) - Math.min(...zs)); if (inside(park, x, z) && ok(x, z, 1.2) && !inside(D.pond, x, z) && !D.open.some((o) => inside(o, x, z)) && !tr.some((t) => Math.hypot(t.x - x, t.z - z) < 5.5)) tr.push(plant(x, 0, z, 1.5 + rn() * 1.5, 1.25 + rn() * 0.5)); } }
  for (let i = 0; i < 2600; i++) { const x = -1700 + rn() * 2900, z = -1150 + rn() * 2400; if (!inC(x, z) && roadGap(x, z) > 2) tr.push(plant(x, 0, z, 1.4 + rn() * 1.6, 1 + rn() * 0.5)); }
  for (const [x, z, s, t, ty] of camp.trees2 || []) { tr.push(plant(x, ty || 0, z, s, t)); } for (const h of camp.hedges) sh.push(plant(h[0], h[2] < 0.72 ? 0.2 : 0, h[1], h[2] * 0.8)); for (const e of [[60.5, 0], [-6, 1]]) void e;
  for (let i = 0; i < 260; i++) { const x = 136 + rn() * 115; sh.push(plant(x, 0, 47 + rn() * 4, 0.6 + rn() * 0.6)); }
  for (const s of camp.solids) if (s.h > 5 && inC(s.x, s.z)) for (const e of camp.edges(s.p)) for (let u = 1.5; u < e.L - 1; u += 2.6) { if (rn() < 0.55) continue; const p = e.at(u, 1.6 + rn() * 0.6); if (roadGap(...p) > 0.6 && !inView(p[0], p[1], 6) && !nearSolid(p[0], p[1], 0.9)) sh.push(plant(p[0], 0, p[1], 0.5 + rn() * 0.45)); }
  plantPaths({ rn, plant, tr, sh, ok, roadGap, nearSolid });
  for (let i = tr.length; i--; ) if (camp.keep.concat(camp.noTrees || []).some((p) => inside(p, tr[i].x, tr[i].z)) && !camp.trees2.some((t) => t[0] === tr[i].x && t[1] === tr[i].z)) tr.splice(i, 1);
  // which tree stands where: groups of the same kind, small ones by signs are frangipani
  const grove = (x, z) => Math.sin(x * 0.021 + 1.3) * Math.cos(z * 0.027) + 0.6 * Math.sin(x * 0.053 - z * 0.041), near = (list, x, z, d) => list.some((s) => Math.abs(s.x - x) < s.r + d && Math.abs(s.z - z) < s.r + d && s.h > 5 && edgeDist(s.p, x, z) < d), Eq = new T.Quaternion(), Ee = new T.Euler();
  for (const t of tr) { const g = grove(t.x, t.z), u = rn(); t.k = t.s < 0.9 ? 'frangi' : t.tall > 1.6 ? 'tall' : inC(t.x, t.z) && near(camp.solids, t.x, t.z, 7) && u < 0.45 ? 'mast' : g > 0.75 ? (u < 0.8 ? 'tall' : 'neem') : g < -0.55 ? (u < 0.75 ? 'mango' : 'neem') : u < 0.62 ? 'neem' : u < 0.82 ? 'mango' : 'tall';
    const want = { neem: 7, mango: 6, tall: 11.5, mast: 6, frangi: 2.4 }[t.k] * (0.72 + 0.26 * Math.min(2.2, t.s) * (t.k === 'frangi' ? 1.6 : 1)) * (0.9 + rn() * 0.22), s = want / GROWN[t.k].userData.h; t.m.compose(new T.Vector3(t.x, t.y, t.z), Eq.setFromEuler(Ee.set(0, rn() * 6.3, 0)), new T.Vector3(s * (0.92 + rn() * 0.2), s, s * (0.92 + rn() * 0.2))); }
  // Cluster understory around established trunks. Preserve sight lines and planted courts.
  const excluded=[...camp.keep,...(camp.noTrees||[]),...camp.paved,...camp.sand];
  for(const t of tr){
    if(t.y!==0||t.s<1.3||!inC(t.x,t.z)||t.k==='mast'||t.k==='frangi')continue;
    const angle=t.x*.413+t.z*.317;
    if(Math.sin(angle)<.46||inView(t.x,t.z,6))continue;
    for(let j=0;j<4;j++){
      const phi=angle+j*.71, r=1.12+.57*Math.cos(angle+2*j);
      const x=t.x+Math.cos(phi)*r,z=t.z+Math.sin(phi)*r;
      if(roadGap(x,z)<.83||nearSolid(x,z,1.1)||excluded.some(p=>inside(p,x,z)))continue;
      sh.push(plant(x,0,z,.43+.12*Math.sin(3*phi),.64+.26*Math.sin(phi)));
    }
  }
  camp.understory=sh;
  camp.trees = tr;
}
/* town round the campus: simple houses along its streets */
{ let n = 0; for (const r of D.roads) { if (!/residential|unclassified|tertiary/.test(r.t)) continue; for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], b = r.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; for (let u = 6; u < L - 5; u += 12.5) for (const s of [-1, 1]) { if (rn() < 0.12 || n > 1500) continue; const o = widthOf(r) / 2 + 8.2, x = a[0] + dx * u - dz * s * o, z = a[1] + dz * u + dx * s * o; if (x < -1650 || x > 1150 || z < -1100 || z > 1200 || inC(x, z) || edgeDist(D.campus, x, z) < 12 || roadGap(x, z) < 6.6 || nearSolid(x, z, 9)) continue; const w = 4.6 + rn() * 1.2, d = 5 + rn() * 1.4, Q = (p, q) => [x + dx * p - dz * q, z + dz * p + dx * q], p = [Q(-w, -d), Q(w, -d), Q(w, d), Q(-w, d)]; camp.building({ i: n, p, h: [] }, 'home' + (1 + Math.floor(rn() * 4)), 1 + Math.floor(rn() * 2.7), { plain: 1 }); n++; } } } }

const maps = groundMaps(D, camp); U.tOcc.value = maps.occ; U.uRect.value.set(...RECT);
const GT = { g: X.forrest_ground_01, gn: X.forrest_ground_01N, r: X.asphalt_02, rn: X.asphalt_02N, p: X.concrete_pavers_02, pn: X.concrete_pavers_02N, rr:X.asphalt_02R, pr:X.concrete_pavers_02R };
{
  const flat = (g, m, n) => { g.rotateX(Math.PI / 2); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) [ix[i], ix[i + 1]] = [ix[i + 1], ix[i]]; g.computeVertexNormals(); const e = new T.Mesh(g, m); e.position.y = -0.02; e.receiveShadow = true; e.name = n; sc.add(e); };
  const r = (R) => [[R[0], R[1]], [R[0] + R[2], R[1]], [R[0] + R[2], R[1] + R[3]], [R[0], R[1] + R[3]]].map((p) => new T.Vector2(...p)), out = new T.Shape(r([-6000, -6000, 12000, 12000])); out.holes.push(new T.Path(r(RECT)));
  flat(new T.ShapeGeometry(new T.Shape(r(RECT))), groundMat(GT, maps.near), 'ground'); flat(new T.ShapeGeometry(out), groundMat(GT, maps.far, 1), 'ground');
}
// Follow the surveyed road tangents. The gutter stops wherever a path or junction interrupts the kerb.
camp.places.push({n:'Campus · Cycle avenue',c:[104,212],go:[[104,212],[103,248],1.65],key:1},
  {n:'Campus · Avenue crossing',c:[97,252],go:[[97,252],[102,227],1.86],key:1});
/* kerbs and street lamps */
for (const r of D.roads) {
  if (onFoot(r) || /track|secondary/.test(r.t) || !widthOf(r)) continue; const w = widthOf(r) / 2 + 0.1; let run = 9, distance=0;
  for (let i = 1; i < r.p.length; i++) {
    const a = r.p[i - 1], b = r.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) continue; const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, ry = -Math.atan2(dz, dx), n = Math.max(1, Math.round(L / 1.5));
    for (let j = 0; j < n; j++) for (const s of [-1, 1]) { const u = ((j + 0.5) * L) / n, x = a[0] + dx * u - dz * s * w, z = a[1] + dz * u + dx * s * w; if (!inC(x, z) || roadGap(x, z) < 0.02 || maps.at(x - dz * s * 0.5, z + dx * s * 0.5) === 1 || camp.clear.some((c) => Math.hypot(x - c[0], z - c[1]) < c[2]) || inside(DECK_POLY, x, z)) continue;
      const len=L/n, chain=distance+u, phase=Math.sin(chain*2.13+x*.17);
      const block=(a,h,b,width,height,depth,color,detail=0)=>
        camp.box(x+dx*a+dz*s*b,h,z+dz*a-dx*s*b,width,height,depth,color,ry,{s:detail});
      const curb=r.t==='service'?(phase>.4?'#aaa294':'#9e978a'):
        Math.floor(chain/1.5)%2?(phase>.5?'#d3ccbe':'#c9c4ba'):'#5c5954';
      block(0,.052,0,len-.012,.185,.192,curb);
      if(len<.86||w<2.22||w>5.2||r.t==='crossing')continue;
      block(0,.003,.248,len-.012,.012,.295,phase>.3?'#797570':'#726e68',1);
      block(0,.011,.112,len-.018,.006,.052,'#464440',1);
      if(Math.floor((chain+s*6)/25)===Math.floor((chain+s*6-len)/25)||u<2||L-u<2)continue;
      block(0,.014,.282,.764,.017,.359,'#42423f',1);
      block(0,.025,.282,.674,.011,.297,'#212424',1);
      for(let t=-5;t<=5;t++)block(t*.06,.034,.282,.024,.016,.3,'#5a5852',1);
    }
    distance+=L;
    for (let u = 0; u < L; u += 1) if (++run % 30 === 0) { const s = run % 60 ? 1 : -1, x = a[0] + dx * u - dz * s * (w + 1), z = a[1] + dz * u + dx * s * (w + 1); if (!inC(x, z) || roadGap(x, z) < 0.5 || besideTrack(x, z, 4.5) || nearSolid(x, z, 0.8) || inView(x, z, 5) || inside(DECK_POLY, x, z)) continue; camp.cyl(x,.124,z,.191,.25,'#948c81');
      camp.cyl(x,.47,z,.089,.59,'#3b4143');
      camp.cyl(x, 3.1, z, 0.06, 6.2, '#4b5054');
      camp.box(x+dz*s*1.35,6.086,z-dx*s*1.35,.21,.045,.51,'#f3e9d5',ry);
      camp.box(x+dz*s*.41,5.948,z-dx*s*.41,.047,.05,.955,'#4b5054',ry,{rx:s*.5}); camp.box(x + dz * s * 0.7, 6.2, z - dx * s * 0.7, 0.07, 0.07, 1.5, '#4b5054', ry); camp.box(x + dz * s * 1.35, 6.15, z - dx * s * 1.35, 0.26, 0.09, 0.62, '#d8d6cc', ry); }
  }
}
buildPaths({ D, sc, camp, maps, tex: GT, roadGap, nearSolid });
camp.finish();

/* plants: real scans up close, lighter scans further out, flat pictures of the same scan in the distance */
const sets = [];
function layer(src, max, o = {}) { // returns fill(list): shows these plants
  src.updateMatrixWorld(true); const parts = [];
  src.traverse((m) => {
    if (!m.isMesh) return; const leaf = m.material.alphaTest > 0, mt = m.material.clone(); mt.metalness = 0; mt.envMapIntensity = leaf ? 1 : 0.7;
    if (leaf) { mt.side = T.DoubleSide; mt.alphaTest = 0.35; mt.roughness = 0.75; mt.color.set(o.tint || '#fff');
      mt.onBeforeCompile = (s) => { if (o.soft) { s.uniforms.uTime = U.uTime; s.vertexShader = s.vertexShader.replace('void main() {', 'uniform float uTime;\nvoid main() {').replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec3 b=instanceMatrix[3].xyz;float w=uTime*1.5+b.x*.4+b.z*.3;transformed.xz+=vec2(sin(w+position.y*.7),cos(w*.8+position.x*1.3))*.012*position.y;transformed.y+=sin(uTime*3.1+position.x*5.+position.z*4.)*.012;}'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); } s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.15,1.25,.5)*directionalLights[0].color*.11*max(0.,dot(-normal,directionalLights[0].direction));`); }; }
    const I = new T.InstancedMesh(m.geometry, mt, max); lit(mt, 'leaf' + leaf + (o.soft ? 's' : ''), o.soft ? (s) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', GI(leaf ? '.85' : '.7')); } : undefined); I.castShadow = o.cast ?? true; I.receiveShadow = true; I.frustumCulled = false; I.count = 0; I.setColorAt(0, C.set('#fff')); sc.add(I); parts.push([I, m.matrixWorld.clone()]);
  });
  return (list) => { for (const [I, mw] of parts) { I.count = Math.min(max, list.length); for (let i = 0; i < I.count; i++) { const p = list[i]; I.setMatrixAt(i, M4.copy(p.m).multiply(mw)); I.setColorAt(i, p.c); } I.instanceMatrix.needsUpdate = I.instanceColor.needsUpdate = true; } };
}
function pictures(src, max, tint) { // four side views of the scan on one sheet, shown on boards that turn to the camera
  const bb = new T.Box3().setFromObject(src), sz = bb.getSize(new T.Vector3()), w = Math.max(sz.x, sz.z) * 1.05, h = sz.y, N = 512, s2 = new T.Scene(), cl = src.clone(true);
  cl.traverse((m) => { if (m.isMesh) m.material = new T.MeshBasicMaterial({ map: m.material.map, alphaTest: m.material.alphaTest, vertexColors: m.material.vertexColors, side: T.DoubleSide, color: m.material.alphaTest ? tint : '#fff' }); }); s2.add(cl);
  const rt = new T.WebGLRenderTarget(N * 4, N, { colorSpace: T.SRGBColorSpace, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, samples: 4 }), c = new T.OrthographicCamera(-w / 2, w / 2, h, 0, 0.1, 40);
  R.setClearColor('#39421f', 0); R.setRenderTarget(rt); R.clear(); R.autoClear = false;
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; c.position.set((bb.min.x + bb.max.x) / 2 + Math.sin(a) * 15, bb.min.y, (bb.min.z + bb.max.z) / 2 + Math.cos(a) * 15); c.rotation.y = a; rt.viewport.set(i * N, 0, N, N); rt.scissor.set(i * N, 0, N, N); rt.scissorTest = true; R.setRenderTarget(rt); R.render(s2, c); }
  R.setRenderTarget(null); R.autoClear = true; R.setClearColor('#000', 1);
  const g = new T.PlaneGeometry(w, h); g.translate(0, h / 2, 0); const mt = new T.MeshLambertMaterial({ map: rt.texture, alphaTest: 0.42, color: new T.Color(1.06, 1.12, 1.08) });
  mt.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
vMapUv.x=(vMapUv.x+floor(fract(instanceMatrix[3][0]*.37+instanceMatrix[3][2]*.71)*4.))*.25;`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
      .replace('#include <project_vertex>', `vec3 c0=instanceMatrix[3].xyz;float sc0=length(instanceMatrix[0].xyz),sy0=length(instanceMatrix[1].xyz);vec2 td=normalize(cameraPosition.xz-c0.xz);
vec3 wpos=c0+vec3(td.y,0.,-td.x)*position.x*sc0+vec3(0.,position.y*sy0,0.);vec4 mvPosition=viewMatrix*vec4(wpos,1.);gl_Position=projectionMatrix*mvPosition;`)
      .replace('#include <defaultnormal_vertex>', 'vec2 tn=normalize(cameraPosition.xz-instanceMatrix[3].xz);vec3 transformedNormal=normalize(mat3(viewMatrix)*(vec3(tn.y,0.,-tn.x)*(uv.x-.5)*1.5+vec3(tn.x,0.,tn.y)*.45+vec3(0.,.25+uv.y*.7,0.)));').replace('#include <worldpos_vertex>', '').replace('#include <shadowmap_vertex>', '');
  };
  lit(mt, 'board', (s) => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '{vec4 c=texture2D(map,vMapUv,-1.);float l=dot(c.rgb,vec3(.3,.6,.1));c.rgb*=mix(.5,1.12,smoothstep(.15,.9,vMapUv.y))*mix(.62,1.25,smoothstep(.02,.13,l));diffuseColor*=c;}').replace('wPos()+n*.5', 'wPos()+uSunD*11.').replace('#include <lights_fragment_maps>', GI('.3')); }); const dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: rt.texture, alphaTest: 0.42, side: T.DoubleSide });
  dm.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
vMapUv.x=(vMapUv.x+floor(fract(instanceMatrix[3][0]*.37+instanceMatrix[3][2]*.71)*4.))*.25;`).replace('#include <project_vertex>', `vec3 c0=instanceMatrix[3].xyz;float sc0=length(instanceMatrix[0].xyz),sy0=length(instanceMatrix[1].xyz);vec2 td=normalize(uSunD.xz);
vec3 wpos=c0+vec3(td.y,0.,-td.x)*position.x*sc0+vec3(0.,position.y*sy0,0.);vec4 mvPosition=viewMatrix*vec4(wpos,1.);gl_Position=projectionMatrix*mvPosition;`).replace('void main() {', 'uniform vec3 uSunD;\nvoid main() {'); s.uniforms.uSunD = U.uSunD; };
  const I = new T.InstancedMesh(g, mt, max); I.customDepthMaterial = dm; I.castShadow = true; I.frustumCulled = false; I.count = 0; I.setColorAt(0, C.set('#fff')); sc.add(I);
  return (list) => { I.count = Math.min(max, list.length); for (let i = 0; i < I.count; i++) { I.setMatrixAt(i, list[i].m); I.setColorAt(i, list[i].c); } I.instanceMatrix.needsUpdate = I.instanceColor.needsUpdate = true; };
}

let farTrees; const V3 = new T.Vector3();
{
  const byKind = Object.keys(GROWN).map((k) => { const all = tr.filter((t) => t.k === k); return { k, all, full: layer(GROWN[k], 34, { tint: '#fff', soft: 1 }), far: pictures(GROWN[k], Math.max(1, all.length), '#fff') }; });
  const tf = (skip) => byKind.forEach((b) => b.far(skip ? b.all.filter((p) => !skip.has(p)) : b.all)); farTrees = tf;
  const kids = []; P.shrub_a.traverse((m) => m.isMesh && kids.push(m)); const single = (m) => { const g = new T.Group(), c = m.clone(); c.position.set(0, 0, 0); g.add(c); return g; };
  const sl = kids.map((m) => layer(single(m), 20, { tint: '#cfd8a0' }));
  // lawn: clumps of blades that shrink away with distance so there is no visible edge
  const bp = [], bn = [], bc = []; for (let i = 0; i < 95; i++) { const a = rn() * 6.3, r = Math.sqrt(rn()) * 0.42, bx = Math.cos(a) * r, bz = Math.sin(a) * r, d = rn() * 6.3, h = 0.045 + rn() * 0.065, w = 0.006 + rn() * 0.006, lx = Math.cos(d + 1.3) * h * 0.6, lz = Math.sin(d + 1.3) * h * 0.6, cx = Math.cos(d) * w, cz = Math.sin(d) * w; bp.push(bx - cx, 0, bz - cz, bx + cx, 0, bz + cz, bx + lx, h, bz + lz); const t = 0.8 + rn() * 0.5, y = rn() < 0.16 ? 1.7 : 1; for (const s of [0.85, 0.85, 1.5]) { bn.push(lx, 0.35, lz); bc.push(0.098 * t * s * y, 0.168 * t * s, 0.034 * t * s); } }
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(bp, 3)); bg.setAttribute('normal', new T.Float32BufferAttribute(bn, 3)); bg.setAttribute('color', new T.Float32BufferAttribute(bc, 3));
  const lawn = new T.InstancedMesh(bg, pieces({ vertexColors: true, side: T.DoubleSide, roughness: 0.7 }, 'lawn', (s) => { s.uniforms.uTime = U.uTime; s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', 'normal=normalize(vNormal);'); s.vertexShader = s.vertexShader.replace('void main() {', 'uniform float uTime;\nvoid main() {').replace('#include <begin_vertex>', `vec3 transformed=position;{vec3 b=instanceMatrix[3].xyz;float k=smoothstep(17.,8.,distance(b,cameraPosition));transformed.y*=k;transformed.xz+=position.y*k*.5*vec2(sin(uTime*1.6+b.x*.6+b.z*.4),cos(uTime*1.3+b.z*.7));}`).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(normal*vec3(1.,1.,1.)+vec3(0.,.25,0.));'); }), 2600);
  lawn.receiveShadow = true; lawn.frustumCulled = false; lawn.count = 0; sc.add(lawn);
  const sportsSurface = (x,z) => {
    if(Math.abs(x+478.8)<5.1 && Math.abs(z+127)<13.6) return true;
    if(x < -672 && x > -776 && z>-74 && z<110){
      const r=Math.hypot(x+721.5,z-Math.max(-25,Math.min(60.5,z)));
      return (r>35.2 && r<48.4) || (x<-757 && z>-55 && z<56);
    }
    return x> -457 && x< -255 && z>-73 && z<81 && camp.sportsPads.some(([a,b,w,d])=>Math.abs(x-a)<w && Math.abs(z-b)<d);
  };
  const hs = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const cell = new Map(); for (const [L, k] of [[tr, 't'], [sh, 's']]) for (const p of L) { const c = k + Math.floor(p.x / 40) + ',' + Math.floor(p.z / 40); if (!cell.has(c)) cell.set(c, []); cell.get(c).push(p); }
  const around = (k, x, z, far) => { const L = [], n = Math.ceil(far / 40); for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (const p of cell.get(k + (Math.floor(x / 40) + i) + ',' + (Math.floor(z / 40) + j)) || []) { const d = Math.hypot(p.x - x, p.z - z); if (d < far) L.push([d, p]); } return L.sort((a, b) => a[0] - b[0]); };
  let lastFar = '';
  farTrees.all = () => tf();
  sets.push((x, z, y) => {
    const g = (l) => l.map((p) => p[1]), t = y > 45 ? [] : around('t', x, z, 55).slice(0, 26), near = new Set(g(t));
    byKind.forEach((b) => b.full(g(t).filter((p) => p.k === b.k))); const key = [...near].map((p) => p.x.toFixed(1)).join(); if (key !== lastFar) { lastFar = key; tf(near.size ? near : null); }
    const s = y > 30 ? [] : g(around('s', x, z, 55)); sl.forEach((f, i) => f(s.filter((_, j) => j % sl.length === i)));
    const solidNear = camp.solids.filter((s) => Math.hypot(s.x - x, s.z - z) < s.r + 18); let c = 0; if (y < 14) for (let i = -28; i <= 28; i++) for (let j = -28; j <= 28; j++) { const a = Math.round(x / 0.62) + i, b = Math.round(z / 0.62) + j, u = hs(a, b), v = hs(b, a + 9), px = (a + u) * 0.62, pz = (b + v) * 0.62; if (c >= 2600 || Math.hypot(px - x, pz - z) > 17 || maps.at(px, pz) !== 0 || sportsSurface(px,pz) || roadGap(px, pz) < 0.25 || (inside(DECK_POLY, px, pz) && deckY(px) > 0.3) || solidNear.some((s) => inside(s.p, px, pz))) continue; const s = 0.8 + hs(a + 3, b) * 0.5; lawn.setMatrixAt(c++, M4b.makeRotationY(u * 6.3).scale(V3.set(s, 0.7 + hs(a, b + 5) * 0.8, s)).setPosition(px, -0.02, pz)); }
    lawn.count = c; lawn.instanceMatrix.needsUpdate = true;
  });
}
/* palms: a ringed trunk and a crown of drooping, feathered fronds */
{
  const v = [], n = []; const L = 2.7; for (let f = 0; f < 26; f++) { const a = f * 2.4, up = 1.15 - (f / 26) * 1.55, ca = Math.cos(a), sa = Math.sin(a); const at = (t) => { const r = L * t, h = up * r - 0.34 * r * r; return [ca * r * 0.92, h, sa * r * 0.92]; }; for (let i = 1; i < 46; i++) { const t = i / 46, p = at(t), q = at(t + 0.024), l = 0.74 * Math.sin(Math.min(1, t * 1.25 + 0.12) * Math.PI * 0.92) + 0.08; for (const s of [-1, 1]) { const tip = [p[0] - sa * s * l + ca * 0.22, p[1] - l * 0.42, p[2] + ca * s * l + sa * 0.22]; v.push(...p, ...q, ...tip); for (let k = 0; k < 3; k++) n.push(ca * 0.2, 1, sa * 0.2); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3));
  const N = camp.palms.length, F = new T.InstancedMesh(g, pieces({ color: '#5f7a33', side: T.DoubleSide }), N), tg = new T.CylinderGeometry(0.13, 0.21, 1, 10), K = new T.InstancedMesh(tg, pieces({ color: '#8a8071' }), N), Q0 = new T.Quaternion();
  camp.palms.forEach(([x, z, h], i) => { const s = 0.85 + rn() * 0.35; F.setMatrixAt(i, M4b.compose(new T.Vector3(x, h, z), Q0.setFromEuler(new T.Euler(0, rn() * 6, 0)), new T.Vector3(s, s, s))); K.setMatrixAt(i, M4b.compose(new T.Vector3(x, h / 2, z), Q0.identity(), new T.Vector3(1, h, 1))); });
  for (const m of [F, K]) { m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); sc.add(m); }
}
/* one shadow map for the whole campus. The trees go in first; the rest follows while you play, nearest first, a few milliseconds a frame.
   This also hands each far part of the campus to the graphics chip before you get there. */
let bringIn, prepare, later = null;
{
  const S0 = 4096, rt = new T.WebGLRenderTarget(S0, S0, { depthTexture: new T.DepthTexture(S0, S0, T.FloatType) }), c = new T.OrthographicCamera(-800, 800, 800, -800, 1, 2600), m = new T.Vector3(-255, 0, 55); c.position.copy(m).addScaledVector(sunV, 1300); c.lookAt(m); c.updateMatrixWorld();
  farTrees.all(); U.tFar.value = X.asphalt_02;
  const draw = (set) => { const was = sc.children.map((o) => o.visible); for (const o of sc.children) if (!o.isLight) o.visible = o.visible && set.has(o); U.tFar.value = X.asphalt_02; R.autoClear = false; R.setRenderTarget(rt); R.render(sc, c); R.setRenderTarget(null); R.autoClear = true; U.tFar.value = rt.depthTexture; sc.children.forEach((o, i) => (o.visible = was[i])); };
  // painted signs are left out: too small to show in the distant shadows, and loading all of them at once is slow
  const casts = sc.children.filter((o) => !o.isLight && o.visible && o.name !== 'ground' && o.geometry?.type !== 'SphereGeometry' && !(o.material?.map?.isCanvasTexture && !o.isInstancedMesh)), early = new Set(casts.filter((o) => o.isInstancedMesh && !o.frustumCulled)), P0 = new T.Vector3();
  // prepare every material at once in the background; the first draw would do it one by one and freeze the page
  prepare = async (passes) => {
    const all = q.get('prep') ? q.get('prep') === '1' : R.extensions.has('KHR_parallel_shader_compile'); // Firefox cannot do this in the background, so there the surfaces are finished in stages
    if (!all) {
      later = stage(R, sc, rt); R.setRenderTarget(rt); R.clear(); draw(early);
      const t = performance.now(), all = later.share(cam); while (later.left && performance.now() - t < 5000 && later.share(cam) > all * 0.04) { later.next(cam); $('msg').textContent = 'Preparing materials… ' + Math.min(99, Math.round((performance.now() - t) / 50)) + '%'; await new Promise((r) => setTimeout(r)); }
      return;
    }
    const shade = new T.Scene(), seen = new Set(), flip = { [T.FrontSide]: T.BackSide, [T.BackSide]: T.FrontSide, [T.DoubleSide]: T.DoubleSide };
    sc.traverse((o) => { // the plain materials three.js uses to draw the near shadows
      const a = o.material; if (!o.isMesh || !o.castShadow || Array.isArray(a)) return; const cut = a.alphaTest > 0, k = o.customDepthMaterial ? o.customDepthMaterial.uuid + o.isInstancedMesh : [a.side, cut && !!a.map && a.map.uuid, cut && !!a.alphaMap && a.alphaMap.uuid, o.isInstancedMesh, !!o.instanceColor].join(); if (seen.has(k)) return; seen.add(k);
      const d = o.customDepthMaterial || new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: flip[a.side], map: a.map, alphaMap: a.alphaMap, alphaTest: a.alphaTest }); if (o.customDepthMaterial) d.side = flip[a.side];
      const m = o.isInstancedMesh ? new T.InstancedMesh(o.geometry, d, 1) : new T.Mesh(o.geometry, d); if (o.instanceColor) m.instanceColor = o.instanceColor; shade.add(m);
    });
    const found = (p) => { const out = new T.Scene(), done = new Set(), tri = new T.PlaneGeometry(), walk = (o, d) => { if (!o || typeof o !== 'object' || done.has(o) || d > 4 || o.isTexture || o.isWebGLRenderTarget || o.isWebGLRenderer || o.isScene || o.isCamera || ArrayBuffer.isView(o)) return; done.add(o); if (o.isMaterial) { out.add(new T.Mesh(tri, o)); return; } if (o.isMesh) return walk(o.material, d); for (const v of o instanceof Map || o instanceof Set ? o.values() : Object.values(o)) walk(v, d + 1); }; walk(p, 0); return out; };
    const wait = []; R.setRenderTarget(rt); wait.push(R.compileAsync(sc, c)); const fog = sc.fog; sc.fog = null; wait.push(R.compileAsync(shade, c, sc)); sc.fog = fog; // shadows are drawn without haze
const idle = /Kawase|Adaptive|^CopyMaterial/, warm = (L, to) => { const g = new T.Scene(), tri = new T.PlaneGeometry(); L.forEach((m) => g.add(new T.Mesh(tri, m))); R.setRenderTarget(to); wait.push(R.compileAsync(g, cam)); };
    passes.forEach((p, i) => { const L = found(p).children.map((o) => o.material).filter((m) => !idle.test(m.name)), last = i === passes.length - 1 ? p.fullscreenMaterial : null; warm(L.filter((m) => m !== last), comp.inputBuffer); if (last) warm([last], null); }); R.setRenderTarget(null);
    await Promise.all(wait); R.setRenderTarget(rt); R.clear(); draw(early);
  };
  U.mFar.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); window.__far = rt;
  const todo = casts.filter((o) => !early.has(o)).map((o) => { const g = o.geometry; if (!o.isInstancedMesh && g && !g.boundingSphere) g.computeBoundingSphere(); const b = o.boundingSphere || g?.boundingSphere, at = b ? b.center.clone().applyMatrix4(o.matrixWorld) : new T.Vector3(); return { o, at, r: b ? b.radius : 0 }; });
  bringIn = (ms) => { // returns true while there is more to bring in
    if (!todo.length) return false; P0.set(x, 0, z); for (const q of todo) q.d = Math.max(0, q.at.distanceTo(P0) - q.r); todo.sort((a, b) => b.d - a.d);
    const t = performance.now(); do draw(new Set([todo.pop().o])); while (todo.length && performance.now() - t < ms); return true;
  };
}
/* the sharp surface pictures, one at a time, decoded off the main thread */
async function sharpen() {
  const swap = async (t, url) => { const b = await createImageBitmap(await (await fetch(url)).blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); await new Promise((r) => requestAnimationFrame(r)); t.dispose(); t.image = b; t.flipY = false; t.needsUpdate = true; await new Promise((r) => setTimeout(r, 120)); };
  for (const n of ['sandstone_cracks', 'concrete_pavers_02', 'asphalt_02', 'forrest_ground_01', 'concrete_wall_008']) for (const [k, e] of [['', '_diff'], ['N', '_nor']]) try { await swap(X[n + k], '/tex/' + n + e + '.jpg'); } catch (e) { console.warn('kept the light picture of', n, e); }
}

/* people-height camera, floors and walls */
const hostels = createHostels(sc,camp);
const VIEWS = {
  1: { n: 'East ramp', p: [172, 0, 41.5], l: [70, 13, 47], f: 62 }, 2: { n: 'Library, long face', p: [119, 0, 58], l: [93, 18, 98], f: 60 }, 3: { n: 'Between the towers', p: [22.5, 0, 95.8], l: [75, 13, 70], f: 58 },
  4: { n: 'Under the podium', p: [74, 0, 82], l: [92, 3.4, 58], f: 66, g: 1 }, 5: { n: 'The big steps', p: [73, 0, 58], l: [100, 8.4, 56], f: 66, g: 1 }, 6: { n: 'West ramp', p: [-70, 0, 126], l: [40, 13.5, 85], f: 60 },
};
let yaw = 0, pitch = 0, x = 172, z = 41, y = 0, vy = 0, onDeck = true, anchor = null, plantKey = '', adapt = 1, snap = true;
const look = (v) => { snap = true; fly = false; onDeck = !v.g; x = v.p[0]; z = v.p[2]; y = onDeck ? deckY(x) : 0; const e = y + 1.65; yaw = Math.atan2(-(v.l[0] - x), -(v.l[2] - z)); pitch = Math.atan2(v.l[1] - e, Math.hypot(v.l[0] - x, v.l[2] - z)); cam.fov = v.f; cam.updateProjectionMatrix(); $('ui').textContent = v.n; hold = 4; };
const goTo = (p) => { const [a, l, h] = p.go; look({ n: p.n, p: [a[0], 0, a[1]], l: [l[0], h - (p.y || 0), l[1]], f: 62, g: 1 }); y = p.y || 0; };
let hold = 0, wt = 0, drawn = 0; const whereAmI = () => { if (fly || (wt += 1) % 20) return; if (hold > 0) { hold -= 0.33; return; } let b = 45, n = ''; for (const p of camp.places) if (p.n) { const d = p.p ? edgeDist(p.p, x, z) : Math.hypot(p.c[0] - x, p.c[1] - z); if (d < b) { b = d; n = p.n; } } $('ui').textContent = n; };
const inStair = (x, z) => x > STAIR.x0 && x < STAIR.x1 + 0.4 && z > STAIR.z0 + 0.3 && z < 61.4 + (104.6 - x) * 0.3889;
const stairY = (x, z) => { const side = z < STAIR.z0 + 1.9 || z > 59.5 + (104.6 - x) * 0.3889, n = side ? SEATS * 2 : SEATS; return DECK * Math.min(1, Math.max(0, (Math.floor(((x - STAIR.x0) / (STAIR.x1 - STAIR.x0)) * n) + 1) / n)); };
const underStair = (x, y) => (DECK * (x - STAIR.x0)) / (STAIR.x1 - STAIR.x0) - SOF > y + 1.85; // room to stand below the steps
const blocked = (x, z) => camp.solids.some((s) => s.h > 0.6 && Math.abs(s.x - x) < s.r && Math.abs(s.z - z) < s.r && (inside(s.p, x, z) || edgeDist(s.p, x, z) < 0.3));
const lift = (a, b) => camp.floors.reduce((m, f) => (Math.abs(f.p[0][0] - a) < 25 && Math.abs(f.p[0][1] - b) < 25 && f.h > m && inside(f.p, a, b) ? f.h : m), 0); // steps and raised floors
/* places with more than one walking level: floors with a height, solids from y0 to y1 */
const zoneAt = (a, b) => (camp.zones || []).find((q) => a > q.x0 && a < q.x1 && b > q.z0 && b < q.z1 && (!q.p || inside(q.p, a, b)));
const level = (q, a, b) => {
  let h = 0; for (const f of q.floors) if (f.h > h && f.h <= y + 0.7 && inside(f.p, a, b) && !f.holes?.some((o) => inside(o, a, b))) h = f.h;
  return q.solids.some((s) => s.y1 > h + 0.5 && s.y0 < h + 1.6 && Math.abs(s.x - a) < s.r && Math.abs(s.z - b) < s.r && (inside(s.p, a, b) || edgeDist(s.p, a, b) < 0.28)) ? null : h;
};
const ground = (nx, nz) => { // height you may stand at, or null
  const roomHeight = hostels.ground(nx,nz,y,blocked);
  if (roomHeight !== undefined) return roomHeight;
  const podium = camp.podiumGround(nx,nz,y,blocked);
  if (podium !== undefined) return podium;
  const zn = zoneAt(nx, nz); if (zn) return level(zn, nx, nz);
  if (nx < -1600 || nx > 1100 || nz < -1000 || nz > 1100) return null;
  for (const t of TOWERS) if (inside(t.p, nx, nz) || edgeDist(t.p, nx, nz) < 0.35) return null;
  if (inStair(nx, nz) && !underStair(nx, y)) return y < 0.1 && nx > STAIR.x0 + 3 ? null : stairY(nx, nz);
  const d = inside(DECK_POLY, nx, nz), v = VOIDS.some((p) => inside(p, nx, nz)), h = deckY(nx), up = y > 0.5 || (d && h < 0.65);
  if (up && d && !v) return edgeDist(DECK_POLY, nx, nz) < 0.6 && nx > -122 && nx < 254 ? null : VOIDS.some((p) => edgeDist(p, nx, nz) < 0.35) && !inStair(x, z) && nx < 104 ? null : h;
  if (up && !d && edgeDist(DECK_POLY, nx, nz) > 4) return blocked(nx, nz) ? null : lift(nx, nz); // steps elsewhere on campus
  if (up) return y > 0.65 || blocked(nx, nz) ? null : lift(nx, nz);
  if (d && !v && h < DECK - 0.1) return null; // solid sides of the ramps
  if (W.columns.some(([a, b]) => Math.abs(a - nx) < 0.7 && Math.abs(b - nz) < 0.7)) return null;
  return blocked(nx, nz) ? null : lift(nx, nz);
};
let fly = false;
const FLYTEXT = 'Flying: WASD move, Space up, C down, Shift fast, F land';
const landY = () => { // where you would come down from here, or null over a roof
  const roomHeight = hostels.ground(x,z,y,blocked); if (roomHeight !== undefined) return roomHeight;
  const podium = camp.podiumGround(x,z,y,blocked);
  if (podium !== undefined) return podium;
  const zn = zoneAt(x, z); if (zn) return level(zn, x, z);
  if (TOWERS.some((t) => inside(t.p, x, z)) || (y < DECK - 1 || !inside(DECK_POLY, x, z) ? blocked(x, z) : false)) return null;
  if (inStair(x, z) && !underStair(x, y)) return stairY(x, z);
  const h = deckY(x); if (!inside(DECK_POLY, x, z) || VOIDS.some((p) => inside(p, x, z))) return 0;
  return y > h - 0.5 ? h : h < DECK - 0.1 ? null : 0;
};
const toggleFly = () => {
  if (!fly) { fly = true; y += 0.5; $('ui').textContent = FLYTEXT; return; }
  const old = y, h = landY(); if (h !== null) y = h;
  if (h === null || ground(x, z) === null) { y = old; $('ui').textContent = 'Can\'t land here. Move to open ground and press F'; return; }
  fly = false; $('ui').textContent = 'Walking. F to fly';
};
addEventListener('keydown', e => {
  if (e.repeat || fly || !['KeyE','KeyR'].includes(e.code)) return;
  const destination = hostels.use(e.code === 'KeyR');
  if (destination) [x,z,y] = destination;
});
const K = {}; addEventListener('keydown', (e) => { K[e.code] = 1; if (e.code === 'Space') e.preventDefault(); if (e.code === 'KeyF' && !e.repeat) toggleFly(); if (e.code === 'KeyM' && !e.repeat) { $('map').hidden = !$('map').hidden; if (!$('map').hidden) document.exitPointerLock?.(); } const v = VIEWS[e.key]; if (v) look(v); }); addEventListener('keyup', (e) => (K[e.code] = 0)); addEventListener('blur', () => Object.keys(K).forEach((k) => (K[k] = 0)));
$('start').onclick = () => { $('start').hidden = true; R.domElement.requestPointerLock?.()?.catch?.(() => {}); }; R.domElement.onclick = () => R.domElement.requestPointerLock?.()?.catch?.(() => {});
addEventListener('mousemove', (e) => { if (!document.pointerLockElement) return; yaw -= e.movementX * 0.0021; pitch = Math.max(-1.4, Math.min(1.4, pitch - e.movementY * 0.0021)); });

const comp = new EffectComposer(R, { frameBufferType: T.HalfFloatType });
comp.addPass(new RenderPass(sc, cam));
const ao = new N8AOPostPass(sc, cam, 4, 4); Object.assign(ao.configuration, { aoRadius: 1.6, distanceFalloff: 1, intensity: 2.2, halfRes: true, gammaCorrection: false }); if(study) Object.assign(ao.configuration,{aoRadius:1.05,distanceFalloff:.72,intensity:2.55}); ao.setQualityMode(study?'High':'Medium'); if (q.get('ao') !== '0') comp.addPass(ao);
const EXPO = +(q.get('ev') || (study ? .345 : .3));
R.toneMappingExposure = EXPO; comp.addPass(new EffectPass(cam, new BloomEffect({ intensity: study ? .12 : .35, luminanceThreshold: 5, luminanceSmoothing: 0.4, mipmapBlur: true, radius: 0.7 }), new ToneMappingEffect({ mode: ToneMappingMode.AGX }), new HueSaturationEffect({ saturation: study ? .018 : .1 }), new BrightnessContrastEffect({ contrast: study ? .105 : .15, brightness: study ? .005 : .025 }), new SMAAEffect(), new VignetteEffect({ darkness: study ? .22 : .35, offset: 0.3 })));
const size = () => { if(locked) R.setPixelRatio(ratio()); comp.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; addEventListener('resize', size); size();
let sharpened = false, lastYaw = 0, lastPitch = 0, movedAt = 0, stagedAt = 0;
function frame(dt) {
  const f = (K.KeyW || K.ArrowUp || 0) - (K.KeyS || K.ArrowDown || 0), s = (K.KeyD || K.ArrowRight || 0) - (K.KeyA || K.ArrowLeft || 0), sp = (K.ShiftLeft ? 9 : 3) * dt;
  if (fly) {
    const v = (K.ShiftLeft ? 60 : 16) * dt, cp = Math.cos(pitch), up = (K.Space || 0) - (K.KeyC || 0), l = Math.hypot(f, s, up) || 1;
    x += ((-Math.sin(yaw) * cp * f + Math.cos(yaw) * s) / l) * v; z += ((-Math.cos(yaw) * cp * f - Math.sin(yaw) * s) / l) * v; y += ((Math.sin(pitch) * f + up) / l) * v;
    x = Math.max(-1500, Math.min(1000, x)); z = Math.max(-900, Math.min(1000, z)); y = Math.max(0, Math.min(420, y));
  } else if (f || s) { const l = Math.hypot(f, s), dx = ((-Math.sin(yaw) * f + Math.cos(yaw) * s) / l) * sp, dz = ((-Math.cos(yaw) * f - Math.sin(yaw) * s) / l) * sp;
    for (const [a, b] of [[x + dx, z + dz], [x + dx, z], [x, z + dz]]) { const h = ground(a, b); if (h !== null && Math.abs(h - y) < 0.7) { x = a; z = b; y += (h - y) * Math.min(1, dt * 14); break; } } }
  else { const h = ground(x, z); if (h !== null) y += (h - y) * Math.min(1, dt * 14); }
  cam.position.set(x, y + 1.65, z); cam.rotation.set(pitch, yaw, 0, 'YXZ');
  const ax = Math.round((x - Math.sin(yaw) * 55) / 8) * 8, az = Math.round((z - Math.cos(yaw) * 55) / 8) * 8, k = ax + ',' + az;
  const pk = Math.round(x / 5) + ',' + Math.round(z / 5) + (y > 45 ? 'h' : y > 30 ? 'm' : y > 14 ? 'l' : ''); if (pk !== plantKey) { plantKey = pk; sets.forEach((f) => f(x, z, y)); for (const s of camp.small) s.visible = Math.hypot(s.userData.c.x - x, y, s.userData.c.z - z) < 90 + s.userData.r; R.shadowMap.needsUpdate = true; }
  camp.updateGDoors?.(x,y,z,dt);
  if (hostels.update(x,y,z,dt,fly,yaw)) R.shadowMap.needsUpdate = true;
  U.uTime.value += dt; whereAmI();
  if (k !== anchor) { anchor = k; sun.target.position.set(ax, 0, az); sun.position.copy(sun.target.position).addScaledVector(sunV, 200); sun.target.updateMatrixWorld(); R.shadowMap.needsUpdate = true; }
  const under = TOWERS.some(t=>inside(t.p,x,z)) && y<10 ? 1.65 : y < 1 && inside(DECK_POLY, x, z) && (!VOIDS.some((p) => inside(p, x, z)) || (inStair(x, z) && underStair(x, y))) ? 4.8 : (camp.hallExposure?.(x,y,z) ?? 1); adapt += (under - adapt) * (snap ? 1 : Math.min(1, dt * 1.6)); snap = false; R.toneMappingExposure = EXPO * adapt;
  comp.render(dt);
  if (later && (!bringIn || drawn < 3)) { // each one is a short pause: back to back on the menu, soon when standing still, rarely when moving
    const now = performance.now(), busy = f || s || Math.abs(yaw - lastYaw) + Math.abs(pitch - lastPitch) > 1e-4; lastYaw = yaw; lastPitch = pitch; if (busy) movedAt = now;
    if (now - stagedAt > (!$('start').hidden ? 30 : now - movedAt > 400 ? 700 : 3000)) { let left; do left = later.next(cam); while (left && performance.now() - now < 40); if (!left) { later = null; R.shadowMap.needsUpdate = true; window.__full = now; } stagedAt = performance.now(); }
  }
  if (bringIn && ++drawn > 2 && !bringIn(5)) { bringIn = null; window.__ready = performance.now(); }
  if (!bringIn && !later && !sharpened) { sharpened = true; sharpen().then(() => (window.__sharp = performance.now())); }
}
look(VIEWS[q.get('v')] || VIEWS[1]); cam.position.set(x, y + 1.65, z); cam.rotation.set(pitch, yaw, 0, 'YXZ'); $('msg').textContent = 'Preparing materials…'; await prepare(comp.passes);
$('msg').textContent = 'Click to walk'; for (const p of camp.places.filter((p) => p.key).sort((a, b) => a.n.localeCompare(b.n))) { const b = document.createElement('button'); b.textContent = p.n; b.onclick = () => { $('start').hidden = $('map').hidden = true; goTo(p); }; $('map').append(b); } if (q.get('v')) $('start').hidden = true;
let slow = 0, t0 = performance.now(), n = 0, tf = t0;
const share = q.get('full') === null; let seen = performance.now(); addEventListener('focus', () => (seen = performance.now())); // a copy left open in the background draws 8 times a second, so it does not slow the one being played
R.setAnimationLoop((t) => { if (document.hasFocus()) seen = t; else if (share && t - seen > 20000 && t - t0 < 120) { n = 0; tf = t; return; } frame(Math.min(0.05, (t - t0) / 1000)); t0 = t; if (++n % 30 === 0) { const ms = (t - tf) / 30, r = R.getPixelRatio(), top = ratio(); // drop resolution a little when the window is too big for the graphics chip
  slow = ms > 25 && ms < 200 ? slow + 1 : ms < 15 ? slow - 1 : 0; if (!locked && ((slow > 2 && r > 0.8) || (slow < -8 && r < top))) { R.setPixelRatio(Math.max(0.8, Math.min(top, r * (slow > 0 ? 0.85 : 1.1)))); size(); slow = 0; }
  $('fps').textContent = Math.round(30000 / (t - tf)) + ' fps'; tf = t; } });
window.__go = (v) => { $('start').hidden = true; look(typeof v === 'object' ? v : VIEWS[v]); }; window.__goto = (n) => { $('start').hidden = true; goTo(camp.places.find((p) => p.n === n && p.go)); }; window.__s = { camp, maps, tr, U, D, comp, frame, R, sc, sun, cam, MAT, ao, W, get fly() { return fly; }, get pos() { return [x, y, z]; }, ground };
