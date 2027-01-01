// Light copies of the surface pictures and the sky, so the campus can open before the sharp ones arrive.
// Run: node tools/light.mjs   Writes public/tex/light/
import sharp from 'sharp';
import fs from 'node:fs';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { FloatType } from 'three';

const IN = 'public/tex/', OUT = IN + 'light/'; fs.mkdirSync(OUT, { recursive: true });
for (const n of ['sandstone_cracks', 'concrete_wall_008', 'forrest_ground_01', 'asphalt_02', 'concrete_pavers_02']) for (const k of ['_diff', '_nor'])
  await sharp(IN + n + k + '.jpg').resize(512, 512).jpeg({ quality: 82, chromaSubsampling: k === '_nor' ? '4:4:4' : '4:2:0' }).toFile(OUT + n + k + '.jpg');

const S = 'kloofendal_43d_clear_puresky.hdr', f = fs.readFileSync(IN + S), t = new HDRLoader().setDataType(FloatType).parse(f.buffer.slice(f.byteOffset, f.byteOffset + f.length));
const w = t.width / 2, h = t.height / 2, out = [Buffer.from(`#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y ${h} +X ${w}\n`)];
for (let y = 0; y < h; y++) {
  const row = [0, 1, 2, 3].map(() => new Uint8Array(w));
  for (let x = 0; x < w; x++) {
    const c = [0, 1, 2].map((i) => [0, 1].reduce((a, j) => a + t.data[((y * 2 + j) * t.width + x * 2) * 4 + i] + t.data[((y * 2 + j) * t.width + x * 2 + 1) * 4 + i], 0) / 4), m = Math.max(...c);
    if (m > 1e-32) { const e = Math.ceil(Math.log2(m) + 1e-9), s = 256 / 2 ** e; c.forEach((v, i) => (row[i][x] = Math.min(255, v * s))); row[3][x] = e + 128; }
  }
  const b = [2, 2, w >> 8, w & 255];
  for (const r of row) for (let x = 0; x < w;) { // runs of four or more, else plain bytes
    const run = (i) => { let n = 1; while (i + n < w && n < 127 && r[i + n] === r[i]) n++; return n; }, n = run(x);
    if (n >= 4) { b.push(128 + n, r[x]); x += n; } else { let e = x; while (e < w && e - x < 128 && run(e) < 4) e++; b.push(e - x, ...r.subarray(x, e)); x = e; }
  }
  out.push(Buffer.from(b));
}
fs.writeFileSync(OUT + 'sky.hdr', Buffer.concat(out));
