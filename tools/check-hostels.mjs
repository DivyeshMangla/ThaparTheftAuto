import assert from 'node:assert/strict';
import {Raycaster,Vector3} from 'three';
import {readFileSync,writeFileSync} from 'node:fs';
import {buildPlans,blocked,contains,walk} from '../src/hostelKit.js';
import {detailedRoom} from '../src/hostelRooms.js';
const plans=buildPlans(), counts={}, baths=new Map(),errors=new Map();
const samples=new Set();
for(const b of plans){
  const hall=b.name[0];
  for(const f of b.floors){
    const scale=6, stride=440, cells=new Uint8Array(stride*320);
    const key=(a,c)=>Math.round(a*scale)+stride*Math.round(c*scale);
    const q=[key(...f.cars[0])];
    const reachable=(a,c)=>cells[key(a,c)]===1;
    for(let i=0;i<q.length;i++){
      const j=q[i],a=(j%stride)/scale,c=Math.floor(j/stride)/scale;
      if(cells[j]) continue;
      cells[j]=2;
      if(blocked(f,a,c,false)||!f.polys.some(p=>contains(p,a,c))||f.holes.some(p=>contains(p,a,c)))continue;
      cells[j]=1;
      for(const d of [1,-1,stride,-stride])if(cells[j+d]===0)q.push(j+d);
    }
    function test(label,pt,id){
      if(reachable(...pt))return;
      const k=b.name+' '+label;
      if(!errors.has(k))errors.set(k,[]);
      errors.get(k).push([id,...pt]);
    }
    test('lift',f.cars[1],f.i);
    test('landing',[b.stairs[0]-.55,b.stairs[1]+1.8],f.i);
    for(const s of f.spaces)test(s.name,[s.x,s.z],f.i);
    if(hall==='N'&&f.rooms.length){
      assert.ok(f.court.length>0);
      const bays=f.spaces.filter(s=>s.name==='Reading gallery'||s.name==='South lounge');
      assert.equal(bays.length,2);
      for(const s of bays){
        assert.equal(walk(b,s.x,s.z,f.y),f.y);
        const sign=s.z<20?1:-1;
        for(let i=0;i<18;i++)assert.equal(walk(b,s.x,s.z-sign*i*.1,f.y),f.y);
      }
      assert.equal(walk(b,32,23,f.y),undefined,'Courtyard void must stay open');
    }
    if(!f.i)test('entrance',hall==='N'?[1,23]:[b.end-.5,10],f.i);
    for(const r of f.rooms){
      assert.equal(r.furnishedBeds,r.beds);
      const style=[hall,r.beds,r.hand,r.swap,r.side,!!r.mate].join('/');
      if(!samples.has(style)){
        samples.add(style);
        const mesh=detailedRoom(r),g=mesh.geometry;
        g.computeBoundingBox();
        const {min,max}=g.boundingBox;
        assert.ok(min.x>=-r.w/2-.02&&max.x<=r.w/2+(r.mate?1.17:.02),r.id+' fixture width');
        assert.ok(min.y>-.03&&max.y<3.14&&min.z>=0&&max.z<=r.depth,r.id+' fixture bounds');
        assert.equal(g.attributes.dye.count,g.attributes.position.count);
        if(r.mate){
          const ray=new Raycaster(new Vector3(r.hand*(r.w/2-.48),1.55,1.12),
            new Vector3(r.hand,0,0),0,.72);
          assert.equal(ray.intersectObject(mesh).length,0,r.id+' panel bisects shared bathroom');
        }
        mesh.updateMatrix();
        const [x,z]=r.point(.3,3);
        const v=mesh.position.clone().set(.3,0,3).applyMatrix4(mesh.matrix);
        assert.ok(Math.hypot(x-v.x,z-v.z)<1e-6,'Mirrored room orientation');
        g.dispose();
      }
      for(const x of [-1,1])for(const depth of [.01,r.depth-.01]){
        assert.ok(contains(f.polys[0],...r.point(x*(r.w/2-.01),depth)),r.id+' outside shell');
      }
      const k=[hall,r.beds,r.mate?'shared':'private'].join('');
      counts[k]=(counts[k]||0)+1;
      baths.set(r.bath,(baths.get(r.bath)||0)+1);
      test('threshold',r.point(r.door,0),r.id);
      test('aisle',r.point(0,3),r.id);
      test('desk',r.point(0,r.depth-1.42),r.id);
      test('balcony',r.point(0,r.depth-.44),r.id);
      test('bath',r.point(r.hand*(r.w/2-.55),.92),r.id);
      assert.ok(blocked(f,...r.point(r.door,0)));
      const door=f.doors.find(d=>d.label===r.id);
      door.open=true;
      assert.ok(!blocked(f,...r.point(r.door,0)),r.id+' doorway obstructed');
      door.open=false;
    }
    if(f.i){
      const [x,z]=b.stairs, low=b.levels[f.i-1], hi=f.y;
      for(const dir of [1,-1]){
        let y=dir===1?low:hi;
        for(let i=0;i<=60;i++){
          const t=dir===1?i:60-i;
          y=walk(b,x+Math.min(t,60-t)*.13,z+(t<30?.6:1.8),y);
          assert.ok(y!=null);
        }
        assert.equal(y,dir===1?hi:low);
      }
    }
  }
}
console.log(counts,baths.size,'bathrooms');
assert.deepEqual(counts,{N1private:97,N1shared:162,N2shared:120,M1private:132,M1shared:376,M2private:99,M2shared:656});
assert.equal(baths.size,985);
for(const [k,v] of errors)console.log(k,v.length,v[0]);
assert.equal(errors.size,0);
if(process.argv.includes('--report')){
  const path=new URL('../docs/HOSTEL_ROOM_COVERAGE.csv',import.meta.url);
  const [header,...lines]=readFileSync(path,'utf8').trim().split(/\r?\n/);
  const rows=lines.map(line=>{
    const fields=line.split(',');
    const count=counts[fields[0]+fields[1]+(fields[2]==='attached'?'private':'shared')];
    assert.equal(count,Number(fields[3]));
    fields.splice(6,3,count,count,count);
    return fields.join(',');
  });
  writeFileSync(path,[header,...rows].join('\n')+'\n');
}
