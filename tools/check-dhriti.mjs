import {Scene} from 'three';
import {createHostels} from '../src/hostels.js';
import assert from 'node:assert/strict';
import {dhritiPlans,dhritiPlaces} from '../src/dhriti.js';
import {walk,blocked} from '../src/hostelKit.js';
const plans=dhritiPlans(),camp={places:[]},errors=[];
const check=(v,t)=>{if(!v)errors.push(t)};
let rooms=0,beds=0,baths=new Set();
for(const b of plans){
  dhritiPlaces(b,camp);
  for(const f of b.floors){
    if(f.i){
      const [x,z]=b.stairs;
      let y=b.levels[f.i-1];
      for(const side of [0,1])for(let j=0;j<=40;j++){
        const dx=side?4-j/10:j/10;
        y=walk(b,x+dx,z+(side?1.8:.6),y);
        assert(Number.isFinite(y));
      }
      assert.equal(y,f.y);
    }
    assert.equal(f.cars.length,2);
    assert(f.boxes.every(Number.isFinite));
    for(const [x,z] of f.cars)check(walk(b,x,z,f.y)===f.y,'lift '+b.name+' '+f.i);
    for(const r of f.rooms){
      rooms++;beds+=r.beds;baths.add(r.bath);
      assert.equal(r.mate.mate,r);
      assert.equal(r.bath,r.mate.bath);
      assert.notEqual(r.mate.bathDoor,r.bathDoor);
      const a=r.point(r.hand*r.w/2,2.495);
      const c=r.mate.point(r.mate.hand*r.w/2,2.495);
      assert(Math.hypot(a[0]-c[0],a[1]-c[1])<.001);
      for(const d of [r.entry,r.bathDoor]){
        check(blocked(f,d.x,d.z),r.id+' closed '+d.label);
        d.open=true;
        check(!blocked(f,d.x,d.z),r.id+' opened '+d.label);
        d.open=false;
      }
      r.entry.open=true;
      for(let j=0;j<=32;j++){
        const q=r.point(0,-.55+3.045*j/32);
        check(walk(b,...q,f.y)===f.y,r.id+' room aisle '+j);
      }
      r.entry.open=false;
      for(let j=0;j<=20;j++){
        const q=r.point(r.hand*j*r.w/40,2.495);
        check(!blocked(f,...q,false),r.id+' bath approach '+j);
      }
    }
    // Flood from a lift, sampling the same wall and furniture grid as the game.
    // Each public threshold has to be accessible without walking through bedrooms.
    const n=5,stride=400,key=(x,z)=>Math.round(x*n)*stride+Math.round(z*n);
    const start=key(...f.cars[0]),seen=new Set([start]),queue=[start];
    for(let i=0;i<queue.length;i++){
      const p=queue[i];
      for(const a of [p-1,p+1,p-stride,p+stride]){
        if(seen.has(a))continue;
        const x=Math.floor(a/stride)/n,z=(a%stride)/n;
        if(walk(b,x,z,f.y)!==f.y)continue;
        seen.add(a);queue.push(a);
      }
    }
    const reached=(p,msg)=>check(seen.has(key(...p)),b.name+' '+f.i+' '+msg+' '+p);
    for(const car of f.cars)reached(car,'lift');
    for(const r of f.rooms)reached(r.point(-r.hand*.01,-.55),r.id);
    for(const d of f.doors.filter(d=>d.face&&!d.fixed))reached([d.x+(d.swap?d.face*.53:0),d.z+(d.swap?0:d.face*.53)],d.label);
    for(const dz of [.6,1.8])reached([b.stairs[0]-.52,b.stairs[1]+dz],'stair');
    reached(b===plans[0]?[11.63,10.67]:[20.1,12],'north bridge');
    if(!f.i)reached(b===plans[0]?[11.5,63.98]:[39.02,65.2],'entrance');
  }
}
for(const p of camp.places)check(plans.some(b=>walk(b,...b.local(...p.go[0]),p.y)===p.y),p.n);
assert.deepEqual([rooms,beds,baths.size],[464,928,232]);
console.log({rooms,beds,baths:baths.size,errors:errors.length,examples:errors.slice(0,12)});
assert.equal(errors.length,0);

// Exercise the actual interaction focus and floor transitions without a WebGL context.
globalThis.document={
  createElement:()=>({getContext:()=>({fillText(){},fillRect(){},measureText(t){return {width:t.length*22}}})}),
  body:{append(){}}
};
const hostels=createHostels(new Scene(),{places:[]});
for(const b of plans)for(const f of b.floors){
  for(const car of f.cars){
    const [x,z]=b.world(...car);
    hostels.update(x,f.y,z,.1,false,0);
    for(const down of [false,true]){
      const target=b.levels[f.i+(down?-1:1)];
      assert.deepEqual(hostels.use(down),target===undefined?undefined:[x,z,target]);
    }
  }
  // At ground level the gym wall ends the straight route just beyond the bridge.
  const end=f.i ? -237 : -259.25;
  for(let x=-269;x<end;x+=.05)assert.equal(hostels.ground(x,331.72,f.y),f.y,'north bridge');
}
console.log('All lift stops and bridge crossings passed.');
