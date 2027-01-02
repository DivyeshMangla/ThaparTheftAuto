// Local +u runs south, -v into the hall. Dimensions are estimates from the
// west elevation, 2024 overhead and 2024–26 interior frames in docs/references/kravings.
const steel='#45494b',white='#e4e2da',small={s:1},light={k:'e'},stone={k:'gr'};
const vendors=[
  ["Domino's",'#17191e','#fafafa','ORDER      /      PICK UP'],
  ['Barista','#595752','#ff602b','COFFEE     •     BAKERY'],
  ['BURGRILL','#112e57','#fffdf4','BURGERS     •     WRAPS'],
  ['MOTI MAHAL DELUX','#781f19','#ffce5e','TANDOORI TRAIL'],
  ['CHAAT','#23232a','#fac840','SNACKS'],
  ['SUBS','#12623a','#ffdc47','FRESH     •     TOASTED']
];

function shop(b,i){
  const [name,bg,fg,menu]=vendors[i];
  b.B(0,1,0,5.9,1.1,.83,white,{k:'bk'});
  b.B(0,1.57,0,5.92,.09,.98,'#222327',stone);
  b.B(0,2.1,-3,5.9,3.5,.15,i===1?'#925d3c':'#5d5a54');
  b.B(0,3.29,-1.35,5.9,.12,3.35,white);
  b.B(0,3.93,0,5.86,1.25,.36,white);
  b.B(-2.95,2.5,0,.23,4.1,.56,white);
  b.B(0,4.56,0,5.9,.18,.67,white);
  b.T(name,0,3.94,.205,5.55,1.03,{fg,bg,glow:.32,wt:800,sz:.65});
  b.T(menu,0,3.14,.14,3.26,.28,{fg:'#fff7cf',bg:'#202226',glow:.66});
  for(const x of [-1.65,0,1.65]){
    b.B(x,2.63,-1.44,1.58,.88,.085,'#181819');
    b.B(x,2.63,-1.38,1.48,.78,.04,bg);
    for(let j=0;j<5;j++) b.B(x-.28,2.86-j*.115,-1.351,.73-(j%3)*.08,.036,.018,j?white:fg,small);
    b.C(x+.39,2.61,-1.34,.236,.04,'#eaa756',{rx:Math.PI/2,s:1});
    b.B(x,3.207,-.77,1.31,.05,.09,'#ffeed5',light);
  }
  b.B(-1.7,1.74,0,.09,.28,.09,steel);
  b.B(-1.7,1.98,0,.48,.33,.06,'#252832',{rx:-.17});
  b.B(0,4.96,0,1.71,.45,.51,'#deddd7');
  b.B(0,4.83,.269,1.53,.085,.04,steel);
  if(i===1||i===4){
    for(const h of [1.65,1.95,2.25]) b.B(1.31,h,0,1.74,.035,.62,steel);
    b.B(1.31,1.95,.3,1.7,.59,.018,'#779cab',{k:'gl2'});
    for(const x of [.54,2.08]) b.B(x,1.95,0,.04,.62,.62,steel);
    for(let j=0;j<5;j++) for(const y of [1.74,2.04]) b.C(.72+j*.29,y,0,.11,.14,j%2?'#b46532':'#6c3425',small);
  }
}

function diningSet(k,x,v,index){
  k.B(x,1.19,v,.92,.067,2.39,white);
  k.S(x,v,1.86,2.42,1.24);
  for(const s of [-1,1]){
    for(const t of [-1,1]) k.B(x+s*.38,.81,v+t*1.09,.048,.73,.048,steel,small);
    for(let j=-1;j<=1;j++){
      const a=x+s*(.735+.065*Math.sin(index*3+j)),z=v+j*.77;
      const c=(index+j+s)%3?'#c65629':'#e5e3d9';
      k.B(a,.91,z,.435,.065,.445,c);
      k.B(a+s*.208,1.115,z,.052,.45,.45,c,{rz:-s*.13});
      for(const dx of [-1,1]) for(const dz of [-1,1])
        k.B(a+dx*.157,.67,z+.158*dz,.024,.45,.024,steel,{rz:dx*.14,s:1});
    }
  }
}

export function buildKravings({out,at},k,K,half,floor){
  const length=45.5, H=6.4;
  // Split walking surfaces to fit the 25 m floor lookup in main.js.
  for(let i=0;i<3;i++) floor(k,-half,half,-length*(i+1)/3,-length*i/3,.45);
  const bounds=[k.Q(-half,0),k.Q(half,0),k.Q(half,-55.5),k.Q(-half,-55.5)];
  (out.noTrees ||= []).push(bounds);
  (out.keep ||= []).push(bounds);
  k.B(0,.211,-length/2,2*half,.478,length,'#bcbdbb',stone);
  for(let i=-10;i<=10;i++) k.B(i,.451,-23,.009,.003,45,'#898c8b',small);
  for(let i=1;i<46;i++) k.B(0,.451,-i,2*half,.003,.009,'#898c8b',small);
  // Recessed entry. The middle pair is held open for the walk-through.
  for(const s of [-1,1]){
    k.S(s*(half+3.15)/2,0,half-3.15,.16,4);
    for(let j=0;j<7;j++) k.S(s*(3.15-j*.265),-.18-j*.38,.28,.4,4);
    k.B(1.18*s,1.61,-2.47,.71,2.32,.04,'#38525b',{k:'gl2'});
    k.S(1.18*s,-2.47,.71,.06,3);
    for(const x of [.82,1.55]) k.B(x*s,2.45,-2.44,.068,4,.11,'#b8bbba');
    k.B(s*half,3.21,-length/2,.19,H,length,'#b6442e',{k:'pl'});
    k.S(s*half,-length/2,.2,length,H);
    k.B(s*(half-.13),2.51,-length/2,.115,4.16,length,white);
    k.B(s*(half-.13),5.48,-length/2,.12,1.81,length,'#c1c1bd');
    k.B(s*half,H+.04,-length/2,.43,.14,length,'#abaeb0');
    for(let j=0;j<14;j++){
      const v=-1.6-j*3.25;
      k.B(s*(half+.13),2.5,v,.08,3.9,2.62,'#293e4a',{k:'g'});
      k.B(s*(half+.13),5.42,v,.09,1.9,3.25,'#a6acb0');
      for(let l=-5;l<=5;l++) k.B(s*(half+.2),5.42,v+l*.29,.07,1.9,.042,'#828b90',small);
    }
    for(let j=0;j<12;j++) floor(k,s*(4.5+j*(half-4.5)/12),s*(4.5+(j+1)*(half-4.5)/12),.25,2.22,.45*(1-(j+.5)/12));
  }
  const [cx,cz]=k.Q(0,-length/2);
  const cs=Math.cos(k.th),sn=Math.sin(k.th);
  out.hallExposure=(x,y,z)=>{
    const u=(x-cx)*cs+(z-cz)*sn, v=(z-cz)*cs-(x-cx)*sn;
    return 1+1.15*Math.max(0,Math.min(1,(half-Math.abs(u))/2,(length/2-Math.abs(v))/4,(H-y-1.65)/2));
  };
  k.B(0,3.59,-2.46,3.1,1.6,.04,'#395263',{k:'gl2'});
  for(const y of [2.79,3.51,4.37]) k.B(0,y,-2.44,3.1,.074,.1,'#bbc2c3');
  k.B(0,3.2,-length,2*half,H,.19,white);
  k.S(0,-length,2*half,.25,H);
  // Thin pitched cap over the existing truss line. The tank yard stays open to the sky.
  const rise=.63,slope=Math.atan2(rise,half),run=Math.hypot(half,rise);
  for(const side of [-1,1]){
    const x=side*half;
    k.B(x/2,H+rise/2,-length/2,run+.08,.125,length,'#cecfc8',{rz:-side*slope});
    for(let j=0;j<64;j++)k.B(x/2,H+rise/2+.078,-(j+.5)*length/64,
      run,.046,.048,'#aeafa9',{rz:-side*slope,s:1});
    k.B(x,H+.048,-length/2,.29,.17,length,'#878b88');
    for(const v of [-.29,-15.9,-30.55,-45]){
      k.C(x+side*.31,H/2,v,.076,H,'#71787b');
      for(const y of [.38,2.63,4.46,6.21])k.C(x+side*.31,y,v,.098,.054,steel,small);
    }
    for(let bay=0;bay<14;bay++){
      const v=-1.6-bay*3.25;
      for(const d of [-1.34,0,1.34])k.B(x+side*.2,2.49,v+d,.1,3.97,.065,'#9da3a2');
      for(const y of [.52,3.35,4.43])k.B(x+side*.198,y,v,.1,.076,2.76,'#acb0ae');
      if(bay===0)k.B(x+side*.26,2.48,-.77,.12,3.98,1.45,'#944835', {k:'pl'});
    }
    // Chairs flank the approach, clear of both sloping ramp exits.
    const u=side*8.32;
    for(const v of [6.19,10.36]){
      k.C(u,.77,v,.687,.072,'#986a46');
      k.C(u,.38,v,.079,.74,steel);
      k.C(u,.067,v,.38,.082,steel);
      k.S(u,v,1.27,1.27,.81);
      for(const d of [-1,1]){
        const a=u+d*.988;
        for(let j=-2;j<=2;j++)k.B(a+.087*j,.47,v,.076,.053,1.48,'#995e39',small);
        for(const z of [-.54,.54])k.B(a,.244,v+z,.38,.45,.069,steel);
        k.S(a,v,.43,1.48,.54);
      }
    }
    for(const v of [5.22,8.23,11.38])K.pot(k,side*10.83,v,.024,1.62,'#87492e');
    for(let j=0;j<3;j++)k.B(side*4.22,.455-j*.15,2.54+.45*j,.32,.016,.055,'#c2bba6',small);
  }
  k.B(0,H+rise+.065,-length/2,.4,.116,length+.11,'#efefe7');
  for(const v of [-.07,-length+.07])for(let j=-27;j<=27;j++){
    const x=j*half/27,h=rise*(1-Math.abs(x)/half);
    if(h>.01)k.B(x,H+h/2,v,half/27+.005,h,.125,'#bfc2c0');
  }
  k.B(0,.024,4.6,8.98,.022,2.29,'#9a5444',{k:'pv'});
  for(let j=-4;j<=4;j++)k.B(j,.036,4.6,.021,.007,2.28,'#834636',small);
  out.keep.push([k.Q(-11.75,3.5),k.Q(11.75,3.5),k.Q(11.75,13),k.Q(-11.75,13)]);
  out.places.push({n:'Kravings · Terrace',c:k.Q(6,8),go:[k.Q(10.45,13.45),k.Q(1,1),2.56],key:1},
    {n:'Kravings · Service yard',c:k.Q(0,-55.6),go:[k.Q(half+9,-59),k.Q(0,-50),3.69],key:1});
  for(let i=-10;i<=10;i++) k.B(i,6.29,-length/2,.087,.15,length,steel);
  for(let j=0;j<9;j++){
    const v=-3.2-5*j;
    for(const y of [5.45,6.16]) k.B(0,y,v,half*2,.114,.13,steel);
    for(let n=-9;n<=9;n++) k.B(n,5.81,v,.059,1.245,.068,steel,{rz:n%2?.955:-.955});
    for(const x of [-4.5,-.4,3.7,7.8]){
      for(const s of [-1,1]) k.B(x,5.51,v+s*1.46,.016,1.41,.016,steel,small);
      k.B(x,4.81,v,.108,.11,3.65,steel);
      k.B(x,4.745,v,.097,.035,3.59,'#fff2df',light);
    }
    for(const x of [-2.3,2.1,6.6]){
      const y=4.08+.36*Math.sin(j+x);
      k.C(x,(5.45+y)/2,v,.01,5.45-y,steel,small);
      k.C(x,y,v,.255,.044,['#d58521','#267e78','#b44538'][j%3],{rx:Math.PI/2,s:1});
      k.C(x,y,v,.062,.054,white,{rx:Math.PI/2,s:1});
    }
  }
  for(let i=0;i<6;i++) shop(at(k.Q(-6.26,-6.95-5.9*i),k.th-Math.PI/2),i);
  k.S(-8.15,-21.66,4.79,35.42,4.8);
  for(let i=0;i<9;i++) for(const x of [-1.72,2.39,6.71]) diningSet(k,x,-6.22-i*4.16,i+Math.floor(x));
  // West mural from SmartQ launch footage. Hand-drawn motifs are illustrative.
  const art=at(k.Q(-6.3,-2.02),k.th-Math.PI/2);
  art.B(0,2.5,-.17,3.95,4.1,.25,white);
  art.S(0,-1.9,3.95,3.85,4.1);
  art.T('',0,2.52,0,3.87,3.96,{bg:'#f6f1e8',draw:(g,w,h)=>{
    g.scale(w/600,h/600);
    for(let j=0;j<4;j++) for(let i=0;i<4;i++){
      if((j===1||j===2)&&(i===1||i===2)) continue;
      g.save();g.translate(75+i*150,75+j*150);
      g.rotate(.085*Math.sin(i+j*3));
      g.lineWidth=4;g.strokeStyle='#302c29';g.strokeRect(-63,-63,126,126);
      g.fillStyle='#e97f39';
      if((j+i)%2){
        g.beginPath(); g.arc(0,0,38,0,Math.PI*2);g.stroke();
        for(let n=0;n<6;n++){
          g.rotate(Math.PI/3);g.beginPath();g.arc(23,0,6,0,Math.PI*2);g.fill();
        }
      }else{
        g.beginPath();g.arc(0,1,31,Math.PI,2*Math.PI);g.stroke();
        g.fillRect(-32,5,64,8);g.strokeRect(-30,17,60,9);
      }
      g.restore();
    }
    g.fillStyle='#333';g.textAlign='center';g.font='bold 48px Georgia';g.fillText('Kravings',300,290);
    g.fillStyle='#d66a23';g.font='bold 32px Arial';g.fillText('SmartQ',300,342);
  }});
  const side=at(k.Q(half-.27,-11),k.th+Math.PI/2);
  for(let i=-4;i<=4;i++) K.hedge(...side.Q(i,0),1.1,3.5,.29,-side.th,.45);
  side.T('Kravings',0,2.51,.24,3.7,1.08,{fg:'#f7ce83',glow:1.6});
  for(let j=0;j<8;j++){
    const z=-5.6-j*5.1;
    k.B(half-.24,5.18,z,.065,1.06,4.58,'#405465',{k:'g'});
    k.B(half-.3,4.58,z,.25,.095,4.77,steel);
    for(const dz of [-2.3,-1.15,0,1.15,2.3]) k.B(half-.29,5.18,z+dz,.073,1.12,.053,white);
    if(j>1){
      k.B(half-.225,1.07,z,.06,1.25,5.1,'#ab835d');
      k.B(half-.29,1.72,z,.17,.07,5.1,'#76553a');
    }
  }
  const nic=at(k.Q(-4.3,-42.1),k.th);
  nic.B(0,1,0,4.25,1.1,1.26,'#7a8386');
  nic.B(0,.58,.64,4.2,.08,.04,'#fff7e0',light);
  nic.S(0,0,4.27,1.33,1.55);
  for(const x of [-2,2]) nic.B(x,1.98,0,.1,3.06,.1,steel);
  nic.T(['nic','HONESTLY CRAFTED ICE CREAMS'],0,3.21,.1,4.1,1,{bg:'#283533',glow:.58});
  for(let i=0;i<21;i++) K.hedge(...k.Q(i-10,-45.1),1.13,3.85,.34,-k.th,.45);
  // Six tanks in the open service yard. No guessed public entrance.
  k.B(0,.024,-50.5,half*2,.052,10,'#a59e93',{k:'pv'});
  for(const s of [-1,1]){
    k.B(s*half,1.4,-50.5,.18,2.8,10,'#888f92');
    k.B(s*half,2.84,-50.5,.32,.131,10,'#b2b8b8');
    k.B(s*half,.21,-50.5,.25,.42,10,'#656764',stone);
    for(let j=0;j<6;j++)k.B(s*(half+.112),1.45,-45.56-j*1.974,.106,2.9,.14,steel);
    for(let j=0;j<41;j++)k.B(s*(half+.096),1.59,-45.58-j*.245,.029,2.38,.039,'#737978',small);
  }
  k.B(0,1.4,-55.5,2*half,2.8,.18,'#888f92');
  k.S(0,-50.5,half*2,10,3);
  for(let j=-5;j<=5;j++)k.B(j*half/5,1.45,-55.63,.093,2.9,.12,steel);
  k.B(0,.21,-55.5,2*half,.42,.25,'#656764',stone);
  for(let j=-43;j<=43;j++)k.B(j*half/44,1.58,-55.601,.047,2.38,.035,'#747b7d',small);
  k.B(0,2.84,-55.5,2*half+.19,.131,.32,'#b2b8b8');
  k.B(0,1.04,-53,17,.143,.148,'#707877');
  for(let j=0;j<6;j++){
    const x=(j-2.5)*3;
    k.C(x,2.06,-52.32,.077,2.21,steel);
    k.B(x,1.04,-52.64,.156,.15,.74,steel);
    k.B(x,3.14,-51.94,.129,.13,.89,steel);
    k.C(x,1.5,-51,1.14,3,white);
    for(const y of [.24,1.46,2.78]) k.C(x,y,-51,1.18,.093,'#babbb7');
    k.C(x,3.083,-51,.53,.16,steel);
    k.B(x,1.87,-47.75,.68,.62,4.5,'#818889');
  }
  k.T(['FRESH','SUBS','79'],2.3,2.45,-44.78,2.25,3.14,{bg:'#196346',fg:'#ffdd47',glow:.17});
  out.places.push({n:'Kravings · Dining hall',c:k.Q(0,-6),go:[k.Q(.1,-4),k.Q(-3,-19),2.51],y:.45,key:1});
}
