import fs from 'node:fs';
// Thins scanned plants for real-time use: drop leaves, enlarge the ones kept, so the crown keeps its volume.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, compactPrimitive, simplifyPrimitive, textureCompress, prune, dedup } from '@gltf-transform/functions'; import { MeshoptSimplifier } from 'meshoptimizer'; import sharp from 'sharp';
await MeshoptSimplifier.ready; const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
function thin(prim,keep,scale){
  const pa=prim.getAttribute('POSITION'),P=pa.getArray().slice(),I=prim.getIndices().getArray(),n=pa.getCount(),par=new Int32Array(n).map((_,i)=>i);
  const f=(a)=>{while(par[a]!==a)a=par[a]=par[par[a]];return a;};for(let i=0;i<I.length;i+=3){par[f(I[i])]=f(I[i+1]);par[f(I[i+2])]=f(I[i+1]);}
  const C=new Map();for(let i=0;i<n;i++){const r=f(i);let c=C.get(r);if(!c)C.set(r,c={s:[0,0,0],n:0,k:((r*16807+11)%2147483647*48271%2147483647)/2147483647<keep});c.n++;for(let q=0;q<3;q++)c.s[q]+=P[i*3+q];}
  for(let i=0;i<n;i++){const c=C.get(f(i));for(let q=0;q<3;q++){const m=c.s[q]/c.n;P[i*3+q]=m+(P[i*3+q]-m)*scale;}}
  const o=[];for(let i=0;i<I.length;i+=3)if(C.get(f(I[i])).k)o.push(I[i],I[i+1],I[i+2]);
  prim.setAttribute('POSITION',pa.clone().setArray(P));prim.setIndices(prim.getIndices().clone().setArray(new Uint32Array(o)));return [C.size,o.length/3];
}
const jobs={tree_near:['island_tree_02',.12,2.1,.12,.3],tree_far:['island_tree_02',.025,4.2,.02,.08],shrub_a:['shrub_02'],shrub_b:['shrub_04'],grass:['grass_medium_02']};
for(const dir of ['public/models','assets-src/models']) fs.mkdirSync(dir,{recursive:true});
const selected = process.argv.includes('--all') ? jobs : {shrub_a:jobs.shrub_a};
await Promise.all(Object.entries(selected).map(async([out,[src,keep,sc,br,tr]])=>{
  const d=await io.read(`assets-src/${src}/${src}.gltf`);let info=[];
  for(const m of d.getRoot().listMaterials())if(m.getAlphaMode()==='BLEND'||m.getAlphaMode()==='MASK')m.setAlphaMode('MASK').setAlphaCutoff(.4);
  if(keep){await d.transform(weld());for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){const n=p.getMaterial().getName();
    if(n.includes('leaves'))info.push('leaves',...thin(p,keep,sc));else simplifyPrimitive(p,{simplifier:MeshoptSimplifier,ratio:n.includes('branches')?br:tr,error:.02});compactPrimitive(p);}}
  await d.transform(prune(),dedup(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[1024,1024],quality:82}));
  let t=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())t+=p.getIndices().getCount()/3;
  const b=await io.writeBinary(d);
  const dir=out==='shrub_a'?'public/models':'assets-src/models';
  fs.writeFileSync(dir+'/'+out+'.glb',b);
  const {getBounds}=await import('@gltf-transform/core');const bb=getBounds(d.getRoot().listScenes()[0]);console.log(out,Math.round(t),'tris',(b.length/1e6).toFixed(1)+'MB',info.join(' '),'size',bb.max.map((v,i)=>(v-bb.min[i]).toFixed(2)).join('x'));
}));
