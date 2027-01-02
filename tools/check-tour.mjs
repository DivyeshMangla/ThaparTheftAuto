// Run in the loaded Vite game from a ground-level starting point.
export function checkTour({camp,ground}) {
  const routes = [
    [-48.4,162,-48.4,182.5],[-51.6,164,-51.6,182.5],
    [-26,182.5,-64,182.5],
    ...[[17.3,1.6],[39,1.6],[24.25,33],[36.45,33],[4.51,29],[12.53,29]]
      .map(([x,d])=>[-22.5-x,182.5,-22.5-x,167+d]),
    [-343.1,-3,-343.1,9],[-343.1,9,-336.1,9],
    [-462,383,-461.6,371],[-153,80,-142,80],
    [-386,10,-386.8,65],[-763,35,-763,-15],
    [7.5,408,7.5,388],[-953,130,-929,130],[-953,139,-929,139],
    [-31,-294,-31,-270],[390,14,382,-5]
  ];
  const cafe=camp.kk;
  if(!cafe)throw Error('Missing Kravings local frame');
  for(const u of [-5.3,0,5.3])routes.push([...cafe.Q(u,12),...cafe.Q(u,3.7)]);
  routes.push([104,212,103.7,232],[-109,115,-109,101]);
  for(const [x,z,a,b] of routes){
    let last;
    const steps=Math.ceil(Math.hypot(a-x,b-z)*10);
    for(let j=0;j<=steps;j++){
      const X=x+(a-x)*j/steps,Z=z+(b-z)*j/steps,h=ground(X,Z);
      if(h===null || last!=null && Math.abs(h-last)>.41) throw Error('Blocked or discontinuous at '+X+', '+Z);
      last=h;
    }
  }
  const spots=camp.places.filter(p=>p.go && /Campus ·|Kravings · Terrace|Kravings · Service yard|· North facade|FR-|Guest House|Gate$|· East facade|· South facade|TAN ·|· Lobby|· Entrance|· Garden|· Gate|· West walk|· East walk|Granite terraces|Badminton|Tennis courts|Basketball|Volleyball|Football ground|Swimming pool|Athletics|Cricket ground|Concrete courts|COS arcade|OAT stage/.test(p.n));
  for(const p of spots) if(ground(...p.go[0])===null) throw Error('Blocked destination '+p.n);
  if(spots.filter(p=>p.n.startsWith('TAN ·')).length!==7)throw Error('Missing TAN destinations');
  return {routes:routes.length,destinations:spots.length};
}
