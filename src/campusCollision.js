import { inside, edgeDist } from './geometry.js';

// Static campus geometry only. Moving doors and stacked indoor zones keep their
// own collision logic. Every polygon is indexed in every cell its bounds touch.
function polygonGrid(items, padding) {
  const cell = value => Math.floor(value / 16);
  const columns = new Map(), empty = [];
  for (const item of items) {
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    for (const [x,z] of item.p) {
      left = Math.min(left,x);
      right = Math.max(right,x);
      top = Math.min(top,z);
      bottom = Math.max(bottom,z);
    }
    for (let x=cell(left-padding); x<=cell(right+padding); x++) {
      let column = columns.get(x);
      if (!column) columns.set(x, column=new Map());
      for (let z=cell(top-padding); z<=cell(bottom+padding); z++) {
        let bucket = column.get(z);
        if (!bucket) column.set(z, bucket=[]);
        bucket.push(item);
      }
    }
  }
  return (x,z) => columns.get(cell(x))?.get(cell(z)) ?? empty;
}

export function campusCollision({solids,floors=[]}) {
  const padding = 9; // Largest clearance used by campus planting.
  const nearby = polygonGrid(solids,padding);
  const surfaces = polygonGrid(floors,0);

  function nearSolid(x,z,r) {
    const candidates = r <= padding ? nearby(x,z) : solids;
    return candidates.some(s => Math.abs(s.x-x)<s.r+r && Math.abs(s.z-z)<s.r+r &&
      (inside(s.p,x,z) || edgeDist(s.p,x,z)<r));
  }

  function blocked(x,z) {
    for (const s of nearby(x,z)) {
      if (s.h>.6 && Math.abs(s.x-x)<s.r && Math.abs(s.z-z)<s.r &&
          (inside(s.p,x,z) || edgeDist(s.p,x,z)<.3)) return true;
    }
    return false;
  }

  function lift(x,z) {
    let height=0;
    for (const f of surfaces(x,z)) {
      if (f.h>height && inside(f.p,x,z)) height=f.h;
    }
    return height;
  }

  return {nearSolid,blocked,lift,nearby};
}
