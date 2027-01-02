// Local metres, +v from the straight facade towards the rear of a tower.
// Floor distribution and partitions are reconstructed, not surveyed.
export const towers = {
  N: [[-817.7,185.9],[-767.2,184.9],[-766.5,159.4],[-774.8,153.1],[-817.2,167.6]],
  C: [[-849.3,201.8],[-799.4,204.7],[-800.5,227.4],[-809.3,235.3],[-850.5,221.3]],
  E: [[-766.3,201.9],[-766.8,253.5],[-741.4,253.7],[-734.2,243],[-747.5,203.1]],
  S: [[-764.3,284],[-819.7,282.9],[-818.2,256.4],[-808.7,249.8],[-768.2,263.8]],
  W: [[-887.9,203.1],[-886.5,153.1],[-860.9,152.7],[-853.7,162.1],[-869.1,203]],
  SW: [[-854.2,248.2],[-905.9,248.4],[-906.1,274.5],[-893.3,281.4],[-854.8,267]],
};

export function block(name, origin, c, s, sign, levels, stairs, lifts) {
  return {name, origin,c,s,sign,levels,stairs,lifts,
    world(u,v) {return [origin[0]+u*c-v*s*sign,origin[1]+u*s+v*c*sign]},
    local(x,z) {const a=x-origin[0], b=z-origin[1]; return [a*c+b*s,(b*c-a*s)*sign]},
    floors:levels.map((y,i)=>({y,i,rooms:[], rows:[], spaces:[]}))};
}
function row(f,n,a,b,v,side,swap=false,depth=6.65) {
  const w=(b-a)/n;
  const rooms=Array.from({length:n},(_,j)=>{
    const x=a+(j+.5)*w;
    return {w,depth,x,v,side,swap,point:(u,d)=>swap?[v+side*d,x+u]:[x+u,v+side*d]};
  });
  f.rows.push(rooms);
  f.rooms.push(...rooms);
}
// Reserve singles with private baths for odd ends, then distribute contiguous pairs.
function allocate(blocks, singles, twins, privateTwins) {
  const rows=blocks.flatMap(b=>b.floors.flatMap(f=>f.rows));
  const pairs=rows.flatMap(r=>Array.from({length:r.length>>1},(_,i)=>r.slice(i*2,i*2+2)));
  // Deterministic shuffle independent of the renderer.
  let seed=762;
  for(let i=pairs.length-1;i>0;i--){
    seed=seed*48271%2147483647;
    const j=seed%(i+1);
    [pairs[i],pairs[j]]=[pairs[j],pairs[i]];
  }
  if(pairs.length<singles+twins) throw Error('Insufficient adjacent bays');
  for(let i=0;i<singles+twins;i++){
    const [a,b]=pairs[i];
    a.mate=b;b.mate=a;a.hand=1;b.hand=-1;
    a.beds=b.beds=i<singles?1:2;
  }
  for(const b of blocks) for(const f of b.floors) f.rooms.forEach((r,i)=>{
    r.id=b.name+'-'+f.i+String(i+1).padStart(2,'0');
    if(!r.mate){r.hand=1;r.beds=privateTwins-->0?2:1}
    r.bath=r.hand===1?r.id:r.mate.id;
    r.door=-r.hand*.65;
    r.floor=f.i;
  });
}
export function hostelPlan(){
  const n=block('N',[-141.2,55.7],1,0,1,[0,4.6,7.9,11.2,14.5,17.8,21.1,24.4],[22,35.65],[37,35.65]);
  for(const f of n.floors.slice(1,-1)){
    row(f,f.i===6?22:21,.12,64.98,7.65,-1,false,7.65);
    row(f,22,.12,64.98,41.15,1,false,7.65);
    row(f,10,9.55,39.25,7.65,-1,true,7.65);
    row(f,10,9.55,39.25,57.45,1,true,7.65);
    f.lounge=f.i%2?32:20;
  }
  allocate([n],81,60,0);
  const ms=Object.entries(towers).map(([id,p],index)=>{
    const [[x,z],[a,b],,,[ex,ez]]=p,L=Math.hypot(a-x,b-z);
    const c=(a-x)/L,s=(b-z)/L, sign=Math.sign(c*(ez-z)-s*(ex-x));
    const t=block('M-'+id,p[0],c,s,sign,[0,3.28,6.56,9.84,13.1,16.38,19.66,22.94,26.22,30.2],[9,8.55],[26.5,3.7]);
    const [A,B,C,D,E]=p.map(q=>t.local(...q));
    const end=L*.585, far=L*.735;
    const G=[end,E[1]+(end-E[0])*(D[1]-E[1])/(D[0]-E[0])];
    t.core=[A,[end,0],G,E];t.end=end;
    t.upper=[A,[end,0],[end,13],[far,13],[far,0],B,C,D,G,E];
    for(const f of t.floors.slice(0,-1)){
      row(f,9,id==='S'?1.65:.55,26.25,6.65,-1);
      row(f,8,id==='S'?4.45:id==='N'?4.9:id==='C'?1.55:3.4,26.25,12.85,1);
      if(f.i>=4){
        row(f,4,far+.15,L-.65,6.65,-1);
        row(f,f.i<6+index%2?8:7,27.95,L-.85,16.25,1);
      }
      f.gallery=f.i%2===1;
    }
    return t;
  });
  allocate(ms,188,328,99);
  return [n,...ms];
}
export const ANANTA_BEDS=[68,74,80,86].map(z=>({x:-135.4,z,size:4.41}));
