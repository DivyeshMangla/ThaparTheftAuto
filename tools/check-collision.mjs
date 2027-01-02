import assert from 'node:assert/strict';
import { campusCollision } from '../src/campusCollision.js';
import { inside, edgeDist } from '../src/geometry.js';

const rect=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
const solids=[[-17,-32,2,13,2],[-4,-1,20,5,.3],[16,17,2,1,1],[0,10,1,61,3]]
  .map(([x,z,w,d,h])=>({x:x+w/2,z:z+d/2,p:rect(x,z,w,d),h,r:Math.hypot(w,d)/2+.6}));
const floors=[{p:rect(-36,-4,90,7),h:.3},{p:rect(1,1,2,2),h:.6}];
const world=campusCollision({solids,floors});
for(let x=-40;x<45;x+=.5)for(let z=-34;z<80;z+=.5){
  const close=(s,r)=>inside(s.p,x,z)||edgeDist(s.p,x,z)<r;
  assert.equal(world.blocked(x,z),solids.some(s=>s.h>.6&&close(s,.3)));
  for(const r of [.8,2.2,9,12])assert.equal(world.nearSolid(x,z,r),solids.some(s=>close(s,r)));
  assert.equal(world.lift(x,z),Math.max(0,...floors.filter(s=>inside(s.p,x,z)).map(s=>s.h)));
}
console.log('Grid matches polygon checks at 38,760 points.');
