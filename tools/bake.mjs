// Path-traced indirect light (sky + 2 bounces of sun and sky), stored at every mesh corner and instance.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs'; import os from 'node:os'; import * as T from 'three';
import { MeshBVH } from 'three-mesh-bvh'; import { build, ALBEDO, SUN, TUBES, TUBE_Y } from '../src/geometry.js';
const RAYS = +(process.env.RAYS || 112);
// neutral clear sky for the bake, in units where open-sky irradiance is about pi
const sky = (d) => { const y = Math.max(0, d[1]), s = Math.max(0, d[0]*SUN[0]+d[1]*SUN[1]+d[2]*SUN[2]), h = 1 - y; const k = 0.75 + 0.75*h**3 + 0.9*s**6; return d[1] < 0 ? [0.12,0.11,0.08] : [k*(0.62+0.35*h**2), k*(0.82+0.2*h**2), k*1.15]; };
const SUNE = [15.5, 14.2, 12.2];
function load() {
  const { meshes, inst } = build(); const pos=[],nor=[],idx=[],alb=[],off={}; let n=0;
  for (const k in meshes) { const m=meshes[k]; off[k]=[n,m.pos.length/3]; for(const v of m.pos)pos.push(v); for(const v of m.nor)nor.push(v); for(const i of m.idx)idx.push(i+n); for(let i=0;i<m.pos.length/3;i++)alb.push(ALBEDO[k]); n+=m.pos.length/3; }
  // sample points are pulled into their own faces so corners do not start inside a wall
  const sp=new Float64Array(n*3),w=new Float64Array(n);
  for(let t=0;t<idx.length;t+=3)for(let c=0;c<3;c++){const a=idx[t+c];for(let q=0;q<3;q++)sp[a*3+q]+=(pos[idx[t]*3+q]+pos[idx[t+1]*3+q]+pos[idx[t+2]*3+q])/3;w[a]++;}
  const lift=off.pavers[0];const P=[],N=[];for(let i=0;i<n;i++){P.push([0,1,2].map(q=>(w[i]?pos[i*3+q]*.6+sp[i*3+q]/w[i]*.4:pos[i*3+q])+nor[i*3+q]*(i>=lift?.22:.03)));N.push([nor[i*3],nor[i*3+1],nor[i*3+2]]);}
  const io={};for(const k in inst){io[k]=[P.length,inst[k].length];for(const o of inst[k]){P.push(o.p.map((v,q)=>v+o.n[q]*.35));N.push(o.n);}}
  return {pos,idx,alb,P,N,n,off,io};
}
if (!isMainThread) {
  const S=load(), geo=new T.BufferGeometry(); geo.setAttribute('position',new T.Float32BufferAttribute(S.pos,3)); geo.setIndex(S.idx);
  const bvh=new MeshBVH(geo), ix=geo.index.array, ray=new T.Ray(), sun=new T.Vector3(...SUN);
  parentPort.on('message',({from,to,prev,rays})=>{
    const out=new Float32Array((to-from)*3);
    for(let i=from;i<to;i++){
      const p=S.P[i],N=S.N[i],a=Math.abs(N[1])>.9?[1,0,0]:[0,1,0];
      const t=[a[1]*N[2]-a[2]*N[1],a[2]*N[0]-a[0]*N[2],a[0]*N[1]-a[1]*N[0]],l=Math.hypot(...t);t.forEach((v,q)=>t[q]=v/l);
      const b=[N[1]*t[2]-N[2]*t[1],N[2]*t[0]-N[0]*t[2],N[0]*t[1]-N[1]*t[0]];let r=0,g=0,c=0;const rot=(i*.61803398875)%1;
      for(let s=0;s<rays;s++){
        const u=(s+.5)/rays,ph=6.2831853*((s*.61803398875+rot)%1),sr=Math.sqrt(u),cz=Math.sqrt(1-u),x=sr*Math.cos(ph),y=sr*Math.sin(ph);
        const d=[0,1,2].map(q=>t[q]*x+b[q]*y+N[q]*cz);ray.origin.set(...p);ray.direction.set(...d);
        const h=bvh.raycastFirst(ray,T.DoubleSide);
        if(!h){const k=sky(d);r+=k[0];g+=k[1];c+=k[2];continue;}
        const f=h.faceIndex*3,ia=ix[f],al=S.alb[ia],hn=h.face.normal;let back=hn.x*d[0]+hn.y*d[1]+hn.z*d[2]>0;if(back)continue;
        let e=[0,0,0];const nl=hn.dot(sun);
        if(nl>0){ray.origin.copy(h.point).addScaledVector(hn,.02);ray.direction.copy(sun);if(!bvh.raycastFirst(ray,T.DoubleSide))e=SUNE.map(v=>v*nl);}
        if(prev)for(let q=0;q<3;q++)e[q]+=(prev[ia*3+q]+prev[ix[f+1]*3+q]+prev[ix[f+2]*3+q])/3;
        r+=e[0]*al[0]/Math.PI;g+=e[1]*al[1]/Math.PI;c+=e[2]*al[2]/Math.PI;
      }
      const k=Math.PI/rays;out.set([r*k,g*k,c*k],(i-from)*3);
    }
    parentPort.postMessage({from,out});
  });
} else {
  const t0=Date.now(),S=load(),total=S.P.length;console.log('triangles',S.idx.length/3,'corners',S.n,'instances',total-S.n,Object.entries(S.off).map(([k,v])=>k+':'+v[1]).join(' '));
  const W=Array.from({length:Math.min(10,Math.max(2,os.cpus().length-6))},()=>new Worker(new URL(import.meta.url)));
  const pass=(count,prev,rays)=>new Promise((ok)=>{const res=new Float32Array(count*3);let next=0,done=0;const step=600;
    const give=(w)=>{if(next<count){const from=next;next=Math.min(count,next+step);w.postMessage({from,to:next,prev,rays});}};
    for(const w of W){w.removeAllListeners('message');w.on('message',({from,out})=>{res.set(out,from*3);done+=out.length/3;if(done===count)ok(res);else give(w);});give(w);}});
  // the tube lights under the deck, added on top (no shadows: they hang everywhere)
  const lamps=(r)=>{for(let i=0;i<r.length/3;i++){const p=S.P[i],N=S.N[i];if(p[1]>8.4||p[0]<-2||p[0]>134||p[2]<-2||p[2]>134)continue;let e=0;for(const[x,z]of TUBES){const d=[x-p[0],TUBE_Y-p[1],z-p[2]],q=d[0]**2+d[1]**2+d[2]**2;if(q>220)continue;const c=(d[0]*N[0]+d[1]*N[1]+d[2]*N[2])/Math.sqrt(q);if(c>0)e+=26*c/(q+1.5)*(1-q/220);}r[i*3]+=e;r[i*3+1]+=e*.94;r[i*3+2]+=e*.82;}return r;};
  const a=lamps(await pass(S.n,null,32)),b=lamps(await pass(S.n,a,32)),c=lamps(await pass(total,b,RAYS));
  fs.writeFileSync('public/bake.bin',Buffer.from(c.buffer));fs.writeFileSync('public/bake.json',JSON.stringify({off:S.off,io:S.io,n:S.n}));
  console.log('baked in',((Date.now()-t0)/1000).toFixed(1),'s; NaN',c.some(Number.isNaN));for(const w of W)w.terminate();
}
