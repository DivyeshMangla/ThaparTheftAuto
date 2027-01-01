import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {build,TOWERS,CSED} from '../src/geometry.js';
import {podiumRooms,kiosk} from '../src/podiumRooms.js';

const meta=JSON.parse(readFileSync(new URL('../public/bake.json',import.meta.url)));
const world=build();
for(const [key,m] of Object.entries(world.meshes)) assert.equal(meta.off[key][1],m.pos.length/3,key);
for(const [key,m] of Object.entries(world.inst)) if(meta.io[key])assert.equal(meta.io[key][1],m.length,key);

const out={},places=[],noop=()=>{};
function at([x,z],t=0){
  const c=Math.cos(t),s=Math.sin(t);
  const box=(...args)=>assert(args.slice(0,6).every(Number.isFinite)&&args.slice(3,6).every(d=>d>0));
  return {Q:(u,v)=>[x+c*u-s*v,z+c*v+s*u],B:box,C:(...args)=>assert(args.slice(0,5).every(Number.isFinite)),S:noop,T:noop};
}
const k=at([0,0]);
podiumRooms({k,at,out,place:(name,c,go)=>places.push([name,...go[0]]),table:noop,roof:noop});
kiosk(k);
const height=(x,z,y=0)=>out.podiumGround(x,z,y,()=>false);
for(const [name,x,z] of places)assert.equal(height(x,z),.04,name);
function walk(label,point,end){
  let y=.04;
  for(let i=0;i<=400;i++){
    const p=point(i/400),h=height(...p,y);
    assert(Number.isFinite(h)&&Math.abs(h-y)<.35,label+' '+p+' '+y+' -> '+h);
    y=h;
  }
  assert(Math.abs(y-end)<.06,label);
}
const lib=at(TOWERS[2].p[0],Math.atan2(-25,60.2));
walk('library doors',t=>lib.Q(50.6,-.29+t*7),.04);
walk('library stair',t=>[93.5+28*t,111.8],6.6);
const north=at(TOWERS[0].p[4],Math.atan2(22.7,57.6));
walk('CSED stair',t=>north.Q(19+35*t,-4.5),9);
walk('CSED side doors',t=>north.Q(17,.3-4*t),.04);
const south=at(TOWERS[1].p[3],Math.atan2(-17.5,43.7));
walk('lecture side doors',t=>south.Q(14,.31-5*t),.04);
walk('CSED main doors',t=>at(CSED.c,CSED.th).Q(0,.27-5*t),.04);
walk('lecture foyer',t=>[30.7,50.52+31*t],.04);
for(const [x,z,s] of [[26.3,59,-1],[35.1,59,1],[24,77.35,-1]]){
  walk('theatre doorway',t=>[30.7+(x+s*2-30.7)*t,z+6.66],.04);
  walk('stepped aisle',t=>[x+s*(2+t*9),z+2.64],.085+8*.185);
  assert.equal(height(x+s*4,z),null);
}
for(const [x,z] of [[40,50.8],[107.1,20],[105,131.8]])assert.equal(height(x,z),null);
console.log('Podium bake counts, entrances, stair runs and theatre aisles passed.');
