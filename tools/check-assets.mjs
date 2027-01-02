import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { surfaces, roughSurfaces } from '../src/assets.js';

const expected = ['bake.bin','bake.json','campus.json','models/shrub_a.glb','tex/light/sky.hdr'];
for (const name of surfaces) for (const ext of ['diff','nor']) {
  for (const prefix of ['tex/','tex/light/']) expected.push(prefix+name+'_'+ext+'.jpg');
}
for (const name of roughSurfaces) expected.push('tex/'+name+'_rough.jpg');
const actual = readdirSync('public',{recursive:true,withFileTypes:true})
  .filter(e=>e.isFile()).map(e=>(e.parentPath+'/'+e.name).replaceAll('\\','/').split('public/').pop());
assert.deepEqual(actual.sort(),expected.sort(),'Check deployment files and src/assets.js');
for(const file of expected) {
  assert(statSync('public/'+file).size>0,file);
  if(file.endsWith('.json'))JSON.parse(readFileSync('public/'+file,'utf8'));
}
console.log(expected.length+' runtime assets present.');
