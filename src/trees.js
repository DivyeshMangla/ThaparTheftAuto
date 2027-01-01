// Trees grown in code: trunk and branches first, then sprays of leaves on the twig ends. Leaf and bark pictures are drawn here too.
// Shapes follow trees common on the campus: tall eucalyptus or poplar, neem, mango, mast tree (ashoka) and frangipani.
import * as T from 'three';

const TAU = Math.PI * 2, UP = new T.Vector3(0, 1, 0);
const seeded = (s) => () => ((s = (s * 48271) % 2147483647) / 2147483647);

/* canvas to texture; clear pixels get the average leaf colour so edges do not turn black in the distance */
function toTex(c, fill) {
  const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), a = d.data; if (fill) for (let i = 0; i < a.length; i += 4) if (a[i + 3] < 8) { a[i] = fill[0]; a[i + 1] = fill[1]; a[i + 2] = fill[2]; }
  const t = new T.DataTexture(new Uint8Array(a.buffer), c.width, c.height, T.RGBAFormat); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t;
}
/* one spray: a twig with leaves on both sides. The twig starts at row 0, which is the bottom of the card */
function spray(o, rn) {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), [h, s, l] = o.col;
  const leaf = (x, y, a, L, w) => { const k = l + (rn() - 0.5) * 13, q = h + (rn() - 0.5) * 16; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `hsl(${q},${s}%,${k}%)`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, L * 0.38, 0, L); g.quadraticCurveTo(-w, L * 0.38, 0, 0); g.fill(); g.fillStyle = `hsla(${q},${s}%,${k * 0.72}%,.55)`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(w, L * 0.38, 0, L); g.closePath(); g.fill(); g.strokeStyle = `hsla(${q},${s * 0.7}%,${k + 16}%,.7)`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, L * 0.95); g.stroke(); g.restore(); };
  const twig = (x, y, a, L, n) => { let px = x, py = y; for (let i = 0; i < n; i++) { const t = i / n, nx = px - Math.sin(a) * (L / n), ny = py + Math.cos(a) * (L / n); g.strokeStyle = o.wood; g.lineWidth = 5 * (1 - t) + 1.2; g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny; a += (rn() - 0.5) * 0.16; for (const q of [-1, 1]) leaf(px, py, a + q * (o.open + rn() * 0.5), o.len * (0.75 + rn() * 0.45) * (1 - t * 0.3), o.wid * (0.8 + rn() * 0.4)); } leaf(px, py, a, o.len, o.wid); };
  for (const [a, L] of o.twigs) twig(N / 2, 4, a, L * N, o.n);
  if (o.flower) for (let i = 0; i < 9; i++) { const x = N * (0.3 + rn() * 0.4), y = N * (0.45 + rn() * 0.35); for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + i; g.fillStyle = '#f6f3ea'; g.beginPath(); g.ellipse(x + Math.cos(a) * 13, y + Math.sin(a) * 13, 14, 8, a, 0, TAU); g.fill(); } g.fillStyle = '#e9c64a'; g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); }
  const m = new T.Color().setHSL(h / 360, s / 100, l / 100).convertLinearToSRGB(), k = new T.Color(`hsl(${h},${s}%,${l}%)`).convertLinearToSRGB(); void m; return toTex(c, [k.r * 255, k.g * 255, k.b * 255]);
}
function bark(o, rn) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d'); g.fillStyle = o.a; g.fillRect(0, 0, 128, 512);
  for (let i = 0; i < 900; i++) { const x = rn() * 128, y = rn() * 512, h = o.smooth ? 20 + rn() * 60 : 14 + rn() * 46, w = o.smooth ? 6 + rn() * 16 : 1 + rn() * 3.4; g.globalAlpha = o.smooth ? 0.05 : 0.22; g.fillStyle = rn() < 0.55 ? o.b : o.c; for (const dx of [0, -128]) g.fillRect(x + dx, y, w, h); }
  g.globalAlpha = 1; return toTex(c);
}

function grow(o, seed) {
  const rn = seeded(seed), wood = { p: [], n: [], u: [], i: [] }, leaf = { p: [], n: [], u: [], c: [], i: [] }, tips = [];
  const tube = (pts, r, sides) => { // pts: points along the branch, r: radius at each
    const base = wood.p.length / 3; let len = 0; const X = new T.Vector3(1, 0, 0), a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3();
    pts.forEach((p, j) => { d.subVectors(pts[Math.min(j + 1, pts.length - 1)], pts[Math.max(j - 1, 0)]).normalize(); a.crossVectors(d, Math.abs(d.x) > 0.9 ? UP : X).normalize(); b.crossVectors(d, a); if (j) len += p.distanceTo(pts[j - 1]); for (let k = 0; k <= sides; k++) { const t = (k / sides) * TAU, c = Math.cos(t), s = Math.sin(t), nx = a.x * c + b.x * s, ny = a.y * c + b.y * s, nz = a.z * c + b.z * s; wood.p.push(p.x + nx * r[j], p.y + ny * r[j], p.z + nz * r[j]); wood.n.push(nx, ny, nz); wood.u.push((k / sides) * Math.max(1, Math.round(r[0] * 6)), len * 0.45); } });
    for (let j = 0; j < pts.length - 1; j++) for (let k = 0; k < sides; k++) { const q = base + j * (sides + 1) + k; wood.i.push(q, q + sides + 1, q + 1, q + 1, q + sides + 1, q + sides + 2); }
  };
  const branch = (from, dir, L, r, lvl) => {
    const n = lvl === 0 ? 9 : 5, pts = [from.clone()], R = [r], d = dir.clone(), end = lvl === 0 ? o.taper : 0.45; let p = from.clone();
    for (let j = 1; j <= n; j++) { d.x += (rn() - 0.5) * o.bend; d.z += (rn() - 0.5) * o.bend; d.y += (rn() - 0.5) * o.bend * 0.5 + (lvl ? o.lift : 0.05); d.normalize(); p = p.clone().addScaledVector(d, L / n); pts.push(p); R.push(r * (1 - (1 - end) * (j / n))); }
    if (lvl === 0) { R[0] *= 1.55; R[1] *= 1.08; } tube(pts, R, lvl === 0 ? 10 : lvl === 1 ? 6 : 4);
    if (lvl >= o.levels) { tips.push([pts[n], d.clone()], [pts[n - 2], d.clone()]); return; }
    const m = o.kids[lvl]; for (let i = 0; i < m; i++) { const t = lvl === 0 ? o.from + (1 - o.from) * ((i + rn() * 0.6) / m) : 0.35 + 0.65 * ((i + rn() * 0.7) / m), f = Math.min(n - 0.001, t * n), j = Math.floor(f), q = pts[j].clone().lerp(pts[j + 1], f - j), az = i * 2.4 + rn() * 0.7, tilt = o.tilt[lvl] * (0.8 + rn() * 0.4) * (lvl === 0 ? 1.15 - 0.4 * t : 1), ax = new T.Vector3(1, 0, 0); if (Math.abs(d.x) > 0.9) ax.set(0, 0, 1); const nd = d.clone().applyAxisAngle(new T.Vector3().crossVectors(d, ax).normalize(), tilt).applyAxisAngle(d, az).normalize(); branch(q, nd, (lvl === 0 ? o.reach(t) : L * o.shrink) * (0.8 + rn() * 0.4), R[j] * (lvl === 0 ? o.thick : 0.55), lvl + 1); }
    tips.push([pts[n], d.clone()]);
  };
  branch(new T.Vector3(0, -0.1, 0), new T.Vector3((rn() - 0.5) * 0.08, 1, (rn() - 0.5) * 0.08).normalize(), o.trunk, o.r, 0);
  const box = new T.Box3().setFromPoints(tips.map((t) => t[0])), mid = box.getCenter(new T.Vector3()), half = box.getSize(new T.Vector3()).multiplyScalar(0.5).addScalar(o.card * 0.5), D = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), P = new T.Vector3(), Nn = new T.Vector3();
  const per = Math.max(1, Math.round(o.cards / tips.length));
  for (const [tp, td] of tips) for (let k = 0; k < per; k++) {
    const s = o.card * (0.7 + rn() * 0.6); D.set(rn() - 0.5, rn() - 0.5, rn() - 0.5).normalize().multiplyScalar(1.05).add(td); D.y += o.droop; D.normalize(); A.set(rn() - 0.5, rn() - 0.5, rn() - 0.5).cross(D).normalize(); B.crossVectors(A, D);
    P.copy(tp).addScaledVector(D, -s * 0.12); P.x += (rn() - 0.5) * o.card * 0.5; P.y += (rn() - 0.5) * o.card * 0.5; P.z += (rn() - 0.5) * o.card * 0.5; const b0 = leaf.p.length / 3;
    // a card folded along its twig, so it never vanishes edge-on
    for (const [u, w, f] of [[0, 0, 1], [0.5, 0, 0], [1, 0, 1], [0, 1, 1], [0.5, 1, 0], [1, 1, 1]]) {
      const x = P.x + A.x * (u - 0.5) * s + D.x * w * s + B.x * f * s * 0.17, y = P.y + A.y * (u - 0.5) * s + D.y * w * s + B.y * f * s * 0.17 - w * w * s * o.sag, z = P.z + A.z * (u - 0.5) * s + D.z * w * s + B.z * f * s * 0.17; leaf.p.push(x, y, z); leaf.u.push(u, w * 0.98 + 0.01);
      Nn.set((x - mid.x) / half.x, (y - mid.y) / half.y, (z - mid.z) / half.z); const q = Math.min(1, Nn.length()); Nn.normalize().addScaledVector(B, 0.35); Nn.y += 0.25; Nn.normalize(); leaf.n.push(Nn.x, Nn.y, Nn.z); const lo = Math.max(0, Math.min(1, (y - mid.y) / half.y * 0.5 + 0.5)), v = (0.3 + 0.7 * q * q * q) * (0.68 + 0.32 * lo); leaf.c.push(v, v, v);
    }
    leaf.i.push(b0, b0 + 1, b0 + 3, b0 + 1, b0 + 4, b0 + 3, b0 + 1, b0 + 2, b0 + 4, b0 + 2, b0 + 5, b0 + 4);
  }
  const geo = (q) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(q.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(q.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(q.u, 2)); if (q.c) g.setAttribute('color', new T.Float32BufferAttribute(q.c, 3)); g.setIndex(q.i); return g; };
  const G = new T.Group(); G.add(new T.Mesh(geo(wood), new T.MeshStandardMaterial({ map: bark(o.bark, rn), roughness: 0.95 })), new T.Mesh(geo(leaf), new T.MeshStandardMaterial({ map: spray(o.leaf, rn), alphaTest: 0.4, side: T.DoubleSide, vertexColors: true, roughness: 0.7 }))); return G;
}

const BROWN = { a: '#6d6054', b: '#3c332b', c: '#94877a' }, PALE = { a: '#b9b0a2', b: '#8d8377', c: '#d9d2c5', smooth: 1 };
const fan = [[0, 0.8], [0.62, 0.62], [-0.62, 0.62]];
export const KINDS = {
  neem: { h: 9.5, trunk: 5.4, r: 0.24, taper: 0.5, bend: 0.2, lift: 0.05, levels: 3, kids: [9, 5, 4], from: 0.42, tilt: [1.0, 0.75, 0.8], reach: (t) => 3.7 - 1.3 * t, thick: 0.62, shrink: 0.5, card: 0.95, cards: 3000, droop: 0.05, sag: 0.14, bark: BROWN, leaf: { col: [88, 40, 27], wood: '#5a4a34', twigs: fan, n: 9, len: 92, wid: 21, open: 0.75 } },
  mango: { h: 8, trunk: 3.6, r: 0.3, taper: 0.6, bend: 0.16, lift: 0.03, levels: 3, kids: [9, 5, 4], from: 0.5, tilt: [1.15, 0.8, 0.8], reach: (t) => 3.6 - 0.9 * t, thick: 0.6, shrink: 0.52, card: 1.05, cards: 3100, droop: 0, sag: 0.12, bark: { a: '#5c5148', b: '#352d27', c: '#7f7468' }, leaf: { col: [97, 38, 22], wood: '#4d4030', twigs: fan, n: 7, len: 128, wid: 30, open: 0.65 } },
  tall: { h: 15, trunk: 13.2, r: 0.23, taper: 0.22, bend: 0.09, lift: 0.1, levels: 2, kids: [26, 5], from: 0.3, tilt: [0.75, 0.7], reach: (t) => 2.9 * (1.15 - t) + 0.7, thick: 0.4, shrink: 0.5, card: 1.1, cards: 2700, droop: -0.35, sag: 0.3, bark: PALE, leaf: { col: [92, 27, 34], wood: '#7a6a50', twigs: [[0, 0.75], [0.45, 0.6], [-0.45, 0.6]], n: 8, len: 150, wid: 15, open: 0.42 } },
  mast: { h: 9, trunk: 8.6, r: 0.15, taper: 0.2, bend: 0.03, lift: -0.12, levels: 1, kids: [120], from: 0.1, tilt: [1.75], reach: (t) => 0.95 * (1.12 - t) + 0.18, thick: 0.2, shrink: 0.5, card: 0.85, cards: 2100, droop: -0.75, sag: 0.1, bark: BROWN, leaf: { col: [104, 42, 21], wood: '#4d4030', twigs: [[0, 0.7], [0.35, 0.6], [-0.35, 0.6]], n: 8, len: 170, wid: 18, open: 0.35 } },
  frangi: { h: 3.4, trunk: 1.1, r: 0.12, taper: 0.8, bend: 0.12, lift: 0.1, levels: 3, kids: [4, 3, 3], from: 0.75, tilt: [0.85, 0.7, 0.65], reach: () => 1.05, thick: 0.75, shrink: 0.72, card: 0.62, cards: 620, droop: 0.35, sag: 0.1, bark: { a: '#a39a8d', b: '#7f766a', c: '#bdb5a8', smooth: 1 }, leaf: { col: [95, 40, 31], wood: '#8a8172', twigs: [[0, 0.32]], n: 5, len: 215, wid: 48, open: 0.7, flower: 1 } },
};
export function growTrees() { const o = {}; let i = 0; for (const k in KINDS) { o[k] = grow(KINDS[k], 4711 + i++ * 977); o[k].userData.h = new T.Box3().setFromObject(o[k]).max.y; } return o; }
