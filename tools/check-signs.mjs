// Run in the loaded Vite page from ground level, after the campus is built.
import {halls} from '../src/signage.js';
export function checkSigns({sc,ground,R,comp}){
  const expected=new Set(Object.keys(halls).filter(name=>name!=='Vasudha'));
  expected.add('Vasudha G');expected.add('Vasudha E');
  let count=0;
  sc.traverse(mesh=>{
    const prefix='Name stone · ';
    if(!mesh.name.startsWith(prefix))return;
    const name=mesh.name.slice(prefix.length);
    if(!expected.delete(name))throw Error('Unexpected or duplicate stone '+name);
    const {x,z}=mesh.position,ry=mesh.rotation.y;
    if(ground(x,z)!==null)throw Error('Walk-through stone '+name);
    for(const d of [1,2,3.36]){
      const y=ground(x+d*Math.sin(ry),z+d*Math.cos(ry));
      if(!Number.isFinite(y))throw Error('Blocked view of '+name+' at '+d);
    }
    if(mesh.material.map.image.width!==1536)throw Error('Missing texture for '+name);
    count++;
  });
  if(expected.size)throw Error('Missing stones '+[...expected].join(', '));
  const {width,height}=R.domElement;
  if(comp.inputBuffer.width!==width||comp.inputBuffer.height!==height)throw Error('Postprocess resolution mismatch');
  return {count,width,height};
}
