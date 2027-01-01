// Run in the Vite page after loading the campus. See CAMPUS_BUILDING_REVIEW.md.
export function checkBlocks({camp,ground}) {
  if (camp.solids.some(s => s.r > 500)) throw Error('Oversized campus collision boundary');
  const routes = [
    ['Workshop passage',232.6,143,232.6,119],
    ['ELC entry walk',326,132.35,336.8,132.55],
    ['Directorate',230.3,347,230.3,331],
    ['B ramp',197.75,290,197.75,284.6],
    ['B veranda',166,284.4,233,285],
    ['C ramp',203.75,241,203.75,234.35],
    ['C veranda',176,234.25,231,234.25],
    ['E walkway',249,257.3,315,257.3],
    ['F west door',310.57,173,310.57,195],
    ['F east door',312.32,173,312.32,195],
    ['E court',313,251,323,251],
    ['F court',304,195,304,203],
  ];
  for (const [label,x,z,a,b] of routes) {
    const n = Math.ceil(Math.hypot(a-x,b-z)*10);
    for (let i=0;i<=n;i++) {
      const u=x+(a-x)*i/n, v=z+(b-z)*i/n;
      if (ground(u,v)===null) throw Error(label+' blocked at '+u+', '+v);
    }
  }
  for (const [x,z] of [[322.82,129.16],[236.1,136.6],[333,130.85],[305.25,198.1],[311.45,180.4],[194.25,285.89],[200.3,235.55]]) {
    if (ground(x,z)!==null) throw Error('Missing barrier at '+x+', '+z);
  }
  const step = (x,z,h) => {
    const y=ground(x,z);
    if(y===null || Math.abs(y-h)>.001) throw Error('Unexpected step height '+y+' at '+x+', '+z);
  };
  for(let i=0;i<5;i++) step(310.57,176.3+i*.36,.15*(i+1));
  const angle=Math.atan2(61.1,17.9), c=Math.cos(angle),s=Math.sin(angle);
  for(let i=0;i<3;i++) {
    const v=1.62-i*.56;
    step(345.6+35*c-v*s,250.4+35*s+v*c,.12*(i+1));
  }
  return '12 routes, 7 barriers and 8 stair heights passed';
}
