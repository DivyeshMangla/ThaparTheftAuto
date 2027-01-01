// Central campus, using the Directorate and Health Centre tour notes and
// the July 2025 west elevation of SBI. Room depths and fittings are approximate.
const wood='#824932', cream='#e2d9bf', blue='#254475', white='#e5e4dc', steel='#4b5051';
const pl={k:'pl'}, lit={k:'e'}, trim={s:1}, glass={k:'gl2'}, polished={k:'gr'};
const HP=Math.PI/2;
function place(out,k,n,x,z,a,b,y,h=0){
  out.places.push({n,c:k.Q(x,z),go:[k.Q(x,z),k.Q(a,b),y],y:h,key:1});
}
function pad(out,k,x,z,w,d,h){
  const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>k.Q(x+a*w/2,z+b*d/2));
  if(w*d>2) (out.keep ||= []).push(p);
  if(h)(out.floors ||= []).push({p,h});
}
function windowBay(k,x,y,z,w,h){
  k.B(x,y,z,w,h,.09,'#2d3940',{k:'g'});
  for(const s of [-1,1]){
    k.B(x+s*w/2,y,z+.1,.103,h+.17,.28,wood);
    k.B(x,y+s*h/2,z+.1,w+.1,.11,.28,wood);
    k.B(x+s*w/6,y,z+.07,.048,h,.055,wood);
  }
  k.B(x,y+h*.24,z+.07,w,.053,.054,wood);
}
function timberDoors(k,x,y,z){
  for(const s of [-1,1]){
    k.B(x+s*.56,y+1.21,z,1.098,2.42,.12,wood);
    for(const d of [-1,1])for(const h of [1.27,1.91])
      k.B(x+s*.56+d*.23,y+h,z+.07,.406,.566,.032,'#3c4546',{k:'g'});
    k.C(x+s*.137,y+1.21,z+.14,.018,.57,'#c2b083');
  }
}

export function directorate({at,out},K){
  const k=at([230.4,340]);
  k.B(0,.15,-7.28,8.8,.3,14.56,'#515b58',polished);
  pad(out,k,0,-7.28,8.8,14.56,.3);
  for(let j=-4;j<=4;j++) k.B(j,.303,-7.25,.014,.004,14.5,'#bbbcb0',trim);
  for(let j=0;j<15;j++) k.B(0,.303,-j,8.78,.004,.014,'#bbbcb0',trim);
  for(const s of [-1,1]){
    k.B(s*4.34,5,-7.32,.17,10,14.63,cream,pl);
    k.B(s*4.21,.44,-7.28,.12,.28,14.52,steel);
    k.S(s*4.34,-7.32,.17,14.63,10);
    k.B(s*4.23,1.93,.05,.35,3.28,.23,wood);
    const x=s*2.49;
    k.B(x,1.86,.06,2.36,3.12,.04,'#638180',glass);
    k.S(x,.06,2.45,.08,3.38);
    for(const t of [-1,0,1]) k.B(x+t*1.18,1.93,.12,.089,3.25,.13,'#492d23');
    for(const h of [.43,1.08,2.81,3.42]) k.B(x,h,.12,2.42,.09,.12,wood);
    k.C(s*1.47,1.53,.25,.023,.9,white);
  }
  k.B(0,3.47,.04,8.8,.2,.23,wood);
  k.B(0,5,-14.47,8.8,10,.2,cream,pl);
  k.S(0,-14.47,8.8,.2,10);
  k.B(0,4.02,-10.17,8.8,.23,8.69,white);
  k.B(0,9.93,-2.96,8.8,.2,6.06,white);
  k.B(0,6.92,-5.88,8.8,5.9,.15,cream);
  k.B(0,.32,-.54,2.55,.01,.95,steel);
  for(const s of [-1,1])for(let i=0;i<4;i++){
    k.B(2.15*s,3.882,-7-i*2.08,1.28,.05,1.21,'#ffe0ad',lit);
    k.C(2.15*s,9.8,-.94-i*1.34,.14,.058,white,lit);
  }
  for(let j=0;j<32;j++)k.B(-4+j*.149,2.11,-14.28,.122,3.58,.12,wood);
  timberDoors(k,2.22,.3,-14.28);
  const west=at(k.Q(-4.16,-7.2),-HP);
  timberDoors(west,0,.3,0);
  west.T('DIRECTORATE',0,3,.095,2.24,.39,{bg:'#5a3326',glow:.15});
  west.B(0,.32,.83,2.28,.024,1.35,'#842520');
  for(let j=0;j<3;j++){
    west.B(-2.5-j*1.29,1.96,.035,1.03,1.35,.09,'#96938b',pl);
    for(let a=0;a<5;a++)west.B(-2.83-j*1.29+a*.17,1.94,.11,.075,.6+.44*Math.sin(a+j),.11,'#bab3a4');
  }
  const desk=at(k.Q(-1.71,-11.14),.23);
  desk.B(0,.86,0,4.28,1.12,.93,'#bd9062');
  desk.B(0,1.45,0,4.42,.086,1.04,'#383636',polished);
  desk.T('RECEPTION',0,1.01,.49,2.09,.29,{fg:white,glow:.18});
  desk.S(0,0,4.43,1.1,1.5);
  for(const x of [-1.26,.6]){
    desk.B(x,1.68,0,.054,.39,.07,steel);
    desk.B(x,1.88,0,.55,.34,.058,steel);
  }
  desk.B(2.46,1,.77,.6,1.38,.45,'#83999c',glass);
  desk.T('ti',2.46,1.75,1.04,.58,.65,{fg:'#b22621',wt:900});
  for(const z of [-4,-8]){
    k.B(3.56,.68,z,1.01,.51,2.63,'#797775');
    k.B(4,1.13,z,.18,.79,2.63,'#656568');
    for(const s of [-1,1])k.B(3.5,.95,z+s*1.24,1.14,.39,.16,'#676568');
    k.S(3.57,z,1.13,2.65,1.42);
  }
  for(const x of [-3.13,3.13]) K.pot(k,x,-1.18,.3,1.48,'#8a493b');
  place(out,k,'Directorate · Reception',.11,-2.54,-1.3,-11,1.77,.3);
}

export function bank({at,out},K){
  // The west elevation starts at the north end and runs south.
  const k=at([120.2,306.84],Math.atan2(26.69,-.37)),w=26.69;
  k.B(w/2,2.3,-5.4,w,4.6,10.8,'#d5bf96',pl);
  k.S(w/2,-5.4,w,10.8,4.6);
  k.B(w/2,4.51,.08,w+.08,.13,.21,'#873a2b');
  k.B(w/2,.21,.05,w,.42,.18,'#78614e');
  k.B(w/2,.047,1.57,w,.094,3.14,'#a79b88',{k:'pv'});
  pad(out,k,w/2,1.57,w,3.14,.094);
  for(const x of [3.82,6.49,12.49,18.17,20.54,22.9,25.1]){
    windowBay(k,x,1.79,.09,1.43,x>22?2.25:1.56);
    if(x<22)windowBay(k,x,3.62,.08,.66,.53);
  }
  k.B(1.63,1.71,.17,2.33,2.94,.32,wood);
  k.B(1.63,1.68,.36,2,2.64,.09,'#bc9c78');
  k.T(['भारतीय डाक','INDIA POST'],1.93,3.41,.42,3.32,.78,{bg:'#ac2625',fg:'#ffdc78'});
  for(const [x,w] of [[9.22,3.76],[15.36,2.38]]){
    windowBay(k,x,1.37,.15,w,2.55);
    for(const s of [-1,1])k.C(x+s*.16,1.28,.37,.019,.65,white);
    k.B(x,2.91,.58,w+.38,.25,1.26,white);
  }
  for(const s of [-1,1]){
    k.B(9.22+s*1.85,1.49,.65,.22,2.88,1.39,blue);
    k.S(9.22+s*1.85,.65,.22,1.39,3);
    K.acUnit(k,15.36+s*.57,3.58,.31);
  }
  k.T('ਐਸ ਬੀ ਆਈ     SBI   |   ATM     एटीएम',9.22,3.29,1.32,4.22,.79,{bg:blue,glow:.19});
  k.T(['ਭਾਰਤੀ ਸਟੇਟ ਬੈਂਕ     भारतीय स्टेट बैंक','SBI     STATE BANK OF INDIA','THAPAR UNIVERSITY BRANCH'],15.34,4.89,.33,5.79,1.29,{bg:blue,glow:.18});
  k.B(15.34,4.89,.17,5.82,1.31,.28,blue);
  k.T('SBI   WELCOMES YOU',15.36,2.91,1.23,2.67,.34,{bg:blue});
  place(out,k,'SBI Bank',8,12.5,12.3,0,2.51);
  place(out,k,'India Post',2.7,6,2,0,1.9);
}


export function health({at,out},K){
  const k=at([-4.5,-55.6]), green='#3c7159';
  const wall=(x,z,w,d,h=3.44)=>{
    k.B(x,h/2,z,w,h,d,cream,pl);
    k.S(x,z,w,d,h);
  };
  // The passage runs from the east entry to the second doctor's office.
  k.B(0,.072,-7.35,19.26,.144,14.7,'#53635c',polished);
  pad(out,k,0,-7.35,19.26,14.7,.144);
  wall(0,-14.57,19.35,.22,4.79);
  wall(0,-10.91,19.26,7.1,4.75);
  for(const s of [-1,1]){
    const x=s*7.03;
    wall(x,0,5.31,.19,4.8);
    wall(s*9.61,-7.3,.2,14.6,4.8);
    wall(s*4.48,-2.32,.17,4.64,3.7);
    wall(s*4.48,-6.81,.17,1.19,3.7);
    k.B(s*4.48,3,-5.41,.16,1.16,1.59,cream);
    k.B(x,4.68,-3.62,5.71,.25,7.64,white);
    k.B(x,3.89,-7.23,5.41,1.74,.21,cream);
    windowBay(k,x,1.43,.14,2.05,1.54);
    windowBay(k,x,3.72,.14,1.5,.52);
    k.B(x,2.38,.37,2.61,.13,.84,white);
    k.B(x,4.12,.36,1.94,.115,.84,green,{rx:.17});
    K.acUnit(k,x,2.96,.31);
    const face=at(k.Q(s*4.35,-5.4),s*HP);
    face.T('DOCTOR’S ROOM '+(s===1?'1':'2'),0,2.57,.05,1.72,.28,{bg:blue});
    for(const dx of [-.76,.76])face.B(dx,1.29,0,.092,2.33,.17,wood);
    k.B(x,.55,-3.84,2.22,.81,.86,wood);
    k.B(x,.98,-3.84,2.35,.065,.96,'#ae815b');
    k.S(x,-3.84,2.34,.96,1.02);
    for(const [dx,dz] of [[0,-.97],[-.55,1],[.55,1]]){
      k.B(x+dx,.62,-3.84+dz,.47,.12,.47,dz<0?'#992d26':steel);
      k.B(x+dx,.89,-3.84+dz+Math.sign(dz)*.22,.46,.47,.074,steel);
      k.C(x+dx,.35,-3.84+dz,.052,.48,steel);
    }
    k.B(x,1.41,-7.17,3.4,2.61,.36,wood);
    for(let i=-2;i<=2;i++) k.B(x+i*.67,1.4,-6.97,.64,2.57,.047,'#ad7041');
    k.T(['E','F   P','T   O   Z','L  P  E  D'],x,1.76,-6.93,.57,.87,{bg:white,fg:steel});
    for(let i=0;i<4;i++)K.pot(k,x-1.65+i*1.11,.6,0,.91,i%2?green:'#9f4533');
  }
  k.B(0,3.68,-6.34,8.93,.22,2.23,white);
  k.B(0,4.49,-7.51,8.9,4.12,.26,cream);
  k.B(2.64,5.51,-9,3.7,2.15,3.3,cream,pl);
  for(const x of [1.88,3.43])windowBay(k,x,5.53,-7.26,.84,.91);
  k.B(0,2.87,-4.54,9.25,.18,4.47,white);
  k.B(0,2.54,-3,8.94,.5,.18,cream);
  k.T('HEALTH CENTRE',2.51,2.56,-2.879,3.32,.407,{bg:'#ac2625',wt:800});
  for(const [a,b] of [[-4.45,1.91],[3.73,4.45]]){
    const u=(a+b)/2;
    wall(u,-3,b-a,.13,.76);
    k.B(u,1.52,-3,b-a,1.53,.04,'#516c73',glass);
    for(let i=0;i<=Math.round((b-a)/.8);i++) k.B(a+i*.795,1.53,-2.96,.066,1.63,.081,white);
    for(const y of [1.22,1.61]) k.B(u,y,-2.95,b-a,.052,.032,white);
    k.B(u,2.02,-3.11,b-a,.5,.04,'#d2cdb6');
  }
  k.B(2.81,.069,-1.42,2.25,.138,3.16,'#515652',polished);
  k.B(2.81,.06,.97,2.25,.095,1.92,'#767879',{rx:.075});
  for(const x of [1.9,3.72])k.B(x,1.18,-3,.089,2.36,.13,wood);
  wall(0,-6.47,8.9,.21);
  windowBay(k,-1.12,1.49,-6.33,5.75,1.13);
  for(const [i,t] of ['DISPENSING','PHARMACY','RECEPTION'].entries())
    k.T(t,-3.04+i*1.92,2.3,-6.15,1.8,.255,{bg:blue});
  k.B(-1.12,1,-6.04,5.92,.065,.57,wood);
  k.B(2.94,1.25,-6.29,1.32,2.29,.11,wood);
  k.T('DRESSING ROOM',2.94,1.78,-6.21,1.14,.21,{bg:blue});
  for(let i=0;i<12;i++){
    const x=-3.94+i*.488;
    k.B(x,.61,-3.6,.47,.069,.46,'#82888b');
    k.B(x,.88,-3.38,.46,.49,.052,'#a1a5a3',{rx:.15});
    if(i%3===1)k.B(x,.37,-3.6,.095,.47,.43,steel);
  }
  k.S(-1.28,-3.57,5.91,.57,1.13);
  for(const x of [-3.3,-.39,2.69]) k.B(x,2.74,-5.47,1.71,.042,.079,white,lit);
  for(const x of [-2,1]){
    k.C(x,2.54,-4.36,.101,.33,steel);
    for(let j=0;j<3;j++){
      const a=j*Math.PI*2/3;
      k.B(x+.32*Math.cos(a),2.38,-4.36-.32*Math.sin(a),.55,.035,.118,white,{ry:a});
    }
  }
  // Physiotherapy annex and garden.
  wall(11.65,-9.58,3.96,6.8,2.79);
  k.T('PHYSIO WORKS',11.66,2.11,-6.14,3.32,.67,{bg:blue});
  const east=at(k.Q(13.69,-9.53),-HP);
  windowBay(east,1.7,1.4,0,1.97,1.24);
  windowBay(east,-1.97,1.4,0,1.04,1.24);
  east.B(0,1.08,.13,1.37,2.16,.09,wood);
  east.T('PHYSIO',0,2.42,.15,1.39,.28,{bg:blue});
  for(const [x,z,w,d] of [[16,-5,4.2,30],[3,3.84,22,3.3]]){
    k.B(x,.015,z,w,.033,d,'#b8b2a3',pl);
    pad(out,k,x,z,w,d,0);
  }
  for(const x of [-5,6]){
    for(const z of [7.4,7.56,7.72])k.B(x,.47,z,2.24,.082,.145,green);
    for(const y of [.72,.93]) k.B(x,y,7.83,2.24,.168,.068,green);
    for(const d of [-.89,.89]) k.B(x+d,.49,7.81,.067,.98,.075,steel);
    k.S(x,7.62,2.21,.58,1);
  }
  (out.trees2 ||= []).push([...k.Q(-2,10.3),1.65,1.15]);
  place(out,k,'Health Centre',3,12,0,-3,2.35);
  place(out,k,'Health Centre · Reception',3.17,-4.64,-2,-5.05,1.55,.144);
}

// Convocation-era arrangement. Seating count and rake are estimates.
export function auditorium({at,out}){
  const k=at([135.05,395.35],Math.atan2(.2,29.7));
  const red='#812c37', oak='#ac764c';
  k.B(0,.3,0,25.65,.6,25.65,'#837368',pl);
  for(const x of [-6.45,6.45]) pad(out,k,x,0,12.9,25.76,.6);
  k.B(0,8.09,0,25.4,.17,25.4,cream);
  for(let i=-3;i<=3;i++){
    k.B(i*3.36,7.83,0,.31,.39,25,white);
    for(let j=-2;j<=2;j++) k.B(i*3.36,7.61,j*4,.23,.05,2.53,'#ffebc5',lit);
  }
  for(const s of [-1,1]){
    for(let j=0;j<12;j++){
      const h=2.6+j*.14;
      k.B(-11.5+j*2.08,h/2,s*12.46,2.06,h,.16,wood);
      k.B(-11.5+j*2.08,h,s*12.46,2.06,.068,.22,oak);
    }
    k.B(-10,3.95,s*8,4.9,6.7,2.4,white);
    for(let i=0;i<10;i++) k.C(-8.14,4.16,s*(5.33+i*.18),.137,5.31,i%2?red:'#63212a');
    for(let i=0;i<3;i++){
      k.B(-6.74+i*.32,1.01-i*.16,s*6.3,.34,.82-i*.32,1.6,oak);
      pad(out,k,-6.74+i*.32,s*6.3,.34,1.6,1.42-i*.32);
    }
  }
  k.B(-10.15,1.09,0,4.72,.98,15.8,oak);
  pad(out,k,-10.15,0,4.72,15.8,1.58);
  for(let i=-31;i<=31;i++){
    const z=i*.25, d=1.16-.016*z*z;
    k.B(-7.81+d/2,1.09,z,d,.98,.252,oak);
    k.B(-7.81+d,1.06,z,.05,.91,.224,wood);
    pad(out,k,-7.81+d/2,z,d,.252,1.58);
    k.C(-8.19,7.21-.35*Math.abs(Math.sin(z*.43)),z,.17,1.53,i%2?red:'#682331');
  }
  k.B(-11.72,4.37,0,.25,5.54,12.8,'#34292b');
  k.B(-11.56,4.21,0,.08,4.62,8.35,white);
  for(let i=0;i<12;i++){
    const x=-4.27+i*1.13, h=.6+i*.106;
    if(i){
      k.B(x,h/2,0,1.13,h,22.8,'#87534a',pl);
      pad(out,k,x,0,1.13,22.8,h);
    }
    for(const block of [-1,0,1]){
      k.S(x,block*7.51,.67,5.85,h+1);
      for(let j=-4;j<=4;j++){
        const z=block*7.51+j*.65, a=x-.012*(j*.65)**2;
        k.B(a,h+.43,z,.51,.13,.54,i<2?red:'#45373a');
        k.B(a+.23,h+.76,z,.086,.66,.55,i<2?red:'#c39262',{rz:-.12});
        k.B(a,h+.22,z,.17,.44,.38,steel);
        k.B(a,h+.67,z+.3,.56,.06,.065,wood);
      }
    }
  }
  // Rear landing with shallow steps down to the entry.
  k.B(9.8,.9,0,2.57,1.8,22.8,'#87534a');
  pad(out,k,9.8,0,2.57,22.8,1.8);
  for(let j=0;j<6;j++){
    const x=11.19+j*.231,h=1.63-j*.172;
    k.B(x,h/2,0,.231,h,22.8,'#79504a');
    pad(out,k,x,0,.231,22.8,h);
  }
  place(out,k,'Auditorium · Seating',9.66,-3.75,-8,0,3.42,1.8);
}

export function approach({at,out}){
  // Pale canopy footprint from the 2024 aerial. Supports inferred.
  const k=at([381.25,422.75]);
  k.B(0,4.73,0,11.5,.29,10.5,'#dcd8cb',pl);
  for(const s of [-1,1]){
    k.B(0,4.44,s*4.58,11.45,.31,.29,steel);
    for(const x of [-4.65,0,4.65]){
      k.B(x,2.16,s*4.58,.22,4.32,.22,steel);
      k.S(x,s*4.58,.46,.46,4.4);
      for(let j=0;j<5;j++) k.B(x,.11+j*.21,s*4.58,.44,.21,.44,j%2?'#dda438':'#343538');
      k.B(x,4.35,s*2.25,.19,.09,2.16,'#fff0cc',lit);
    }
    for(let j=-6;j<=6;j++) k.B(j*.88,.083,s*4.59,.87,.166,.59,j%2?'#d6d1bf':'#424445');
  }
  place(out,k,'Main Gate approach',16,.6,0,0,2.37);
}
