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
  (out.keep ||= []).push(p);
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
  place(out,k,'SBI Bank',12.3,16,12.3,0,2.51);
  place(out,k,'India Post',2.7,6,2,0,1.9);
}
