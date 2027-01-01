// Public areas only. Furniture placement and the depths of the porches are estimates.
const dark='#292f31', ash='#c4b8a6', wood='#955d3a', glass={k:'g'}, stone={k:'gr'}, lit={k:'e'};
const hp=Math.PI/2;
export function reception(k,x,y,v,name,color){
  k.B(x,y+.038,v,3.14,.077,.91,'#4b4038',stone);
  for(let j=0;j<19;j++) k.B(x-1.42+j*.158,y-.5,v+.405,.129,.99,.054,wood);
  k.B(x,y-.37,v+.456,1.86,.29,.043,color);
  k.T(name.toUpperCase(),x,y-.37,v+.483,1.75,.224,{fg:'#eee4cc',wt:650});
  k.B(x-.58,y+.18,v,.21,.26,.118,dark);
  k.B(x-.58,y+.434,v,.75,.43,.079,dark);
  k.B(x-.58,y+.427,v+.042,.11,.047,.01,'#a7aeaf');
  for(const s of [-1,1]){
    k.B(x+.65+s*.151,y+.091,v,.293,.029,.37,'#e0d9c6');
    for(let i=0;i<7;i++) k.B(x+.65+s*.15,y+.107,v-.12+i*.04,.237,.003,.005,'#7b8988');
  }
  k.C(x+1.27,y+.165,v-.1,.074,.18,color);
  for(let j=0;j<3;j++) k.C(x+1.24+j*.03,y+.258,v-.1,.009,.14,dark);
}
export function noticeboard(k,x,y,z,color){
  k.B(x,y,z,2.82,1.27,.097,wood);
  k.B(x,y,z+.055,2.7,1.15,.028,color);
  k.T('NOTICES',x,y+.443,z+.076,1.03,.157,{fg:'#f2e8d9'});
  for(let j=0;j<7;j++){
    const u=x+(j-3)*.365,v=y-.075-.046*(j%3);
    k.B(u,v,z+.084,.312,.54,.014,['#d9dddb','#e7cb92','#ebe4d6'][j%3]);
    for(let r=0;r<6;r++) k.B(u,v+.153-r*.055,z+.093,r===0?.143:.237,.013,.005,'#93938a',{s:1});
    k.C(u,v+.22,z+.1,.018,.017,'#963830',{rx:hp});
  }
}
export function foyer(k,y,name,accent){
  // Clear the right-hand entrance and the central route to the court.
  for(const x of [2.4,11.95]){
    k.B(x,y+2.97,-6.22,.41,5.94,.45,'#ded6c5',{k:'pl'});
    k.S(x,-6.22,.42,.47,6);
    k.B(x,y+.16,-6.22,.455,.32,.505,dark);
  }
  k.B(3.82,y+.54,-8.96,3,1.08,.8,'#5a4036');
  k.S(3.82,-8.96,3.05,.87,1.48);
  reception(k,3.82,y+1.08,-8.96,name,accent);
  k.B(3.72,y+.47,-10.09,.58,.107,.55,dark);
  k.B(3.72,y+.79,-10.32,.58,.69,.12,dark);
  k.C(3.72,y+.22,-10.09,.065,.44,'#55595b');
  k.S(3.72,-10.09,.6,.6,1.36);
  k.B(8.75,y+.01,-4.41,2.01,.018,1.26,'#44423d');
  for(let j=0;j<10;j++) k.B(8.75,y+.022,-4.92+j*.113,1.98,.009,.014,'#66635e');
  for(const x of [2.72,5.02]){
    k.C(x,4.88,-8.79,.013,2.7,dark);
    k.C(x,3.48,-8.79,.194,.112,accent);
    k.C(x,3.416,-8.79,.169,.023,'#ffedbf',lit);
  }
}

export function arrivals({at,out,pool},K){
  const walk=(k,x,z,w,d,y)=>{
    const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>k.Q(x+a*w/2,z+b*d/2));
    out.keep.push(p);
    out.floors.push({p,h:y});
  };
  // South approaches at K/L, west at Ira, east at Tejas.
  for(const [name,p,th,width,fascia] of [
    ['Tejas',[-499.6,210.45],-hp,23,'#ac5237'],
    ['Ira',[-141.4,13],hp,12,'#637888'],
    ['Ambaram',[-475,-242.9],.015,14,'#a8a79d'],
    ['Viyat',[-200,-239.6],.04,10,'#eadaca']
  ]){
    const k=at(p,th), L=width/2, j=name==='Tejas', l=name==='Viyat';
    k.B(0,1.84,-.64,width,3.68,1.7,'#e4dfd5',{k:'pl'});
    k.B(0,1.82,.24,width-.74,2.86,.13,'#334147',glass);
    for(let x=-L+.44;x<L-.3;x+=1.31)k.B(x,1.83,.34,.066,2.92,.1,ash);
    for(const y of [.48,2.78,3.27])k.B(0,y,.34,width-.63,.073,.1,ash);
    k.B(0,1.67,.37,3.24,2.33,.107,'#253136',glass);
    for(const x of [-1.62,0,1.62])k.B(x,1.64,.46,.076,2.39,.092,'#dbdbd5');
    for(const x of [-.15,.15]) k.C(x,1.58,.55,.024,.67,ash);
    k.S(0,-.44,width,1.9,3.45);
    k.B(0,3.51,1.26,width+.8,.24,6.4,'#cecac1');
    k.B(0,3.67,4.39,width+.9,j?.93:.43,.27,fascia);
    k.B(0,.224,2.22,width,.448,4.54,'#827e78',stone);
    walk(k,0,2.22,width,4.54,.448);
    for(const side of [-1,1]){
      for(const pos of j?[3.9,7.4,L-.4]:[L-.65]){
        const x=side*pos;
        k.C(x,1.92,3.87,.215,3.19,l?'#eee3cc':'#929494');
        k.S(x,3.87,.47,.47,3.44);
        k.C(x,.61,3.87,.274,.34,dark);
      }
      k.B(side*2,3.36,2.42,1.25,.062,.24,'#ffeabf',lit);
      K.pot(k,side*(L-1.52),3.1,.448,1.38,'#a5533b');
    }
    for(let i=0;i<3;i++){
      const h=.15*(3-i), v=4.68+.375*i;
      k.B(0,h/2,v,width,h,.375,'#83817b',stone);
      walk(k,0,v,width,.375,h);
    }
    k.B(0,.013,10,width+2,.026,9,'#b7a893',{k:'pv'});
    walk(k,0,10,width+2,9,.026);
    if(l){
      k.B(0,5.22,1.35,9.8,3.03,5.9,'#c78776',{k:'pl'});
      k.B(0,5.27,4.32,6.92,1.84,.09,'#31434c',glass);
      for(let i=-4;i<=4;i++)k.B(i*.86,5.27,4.4,.08,1.98,.09,ash);
      k.B(-5.86,.205,4.46,1.65,.07,7.43,'#a49d91',{rx:.06});
      for(let i=0;i<12;i++) walk(k,-5.86,1.05+i*.62,1.65,.62,.438-i*.037);
      for(let i=0;i<6;i++) k.C(-6.62,1.0-i*.085,.77+i*1.46,.031,1.13,dark);
      k.B(-6.62,1.35,4.42,.062,.06,7.38,dark,{rx:.06});
    }
    if(name==='Ambaram'){
      k.C(0,.31,11,2.68,.62,'#9d7661');
      k.C(0,.66,11,2.47,.12,'#60543a');
      k.S(0,11,4.88,4.88,1.2);
      for(let i=0;i<12;i++){
        const [x,z]=k.Q(1.85*Math.cos(i*.524),11+1.85*Math.sin(i*.524));
        K.ball(x,1,z,.69,.66);
      }
      out.palms.push([...k.Q(0,11),1.22]);
    }
    if(name==='Ira'){
      for(let i=-3;i<=3;i++){
        k.B(i*3.86,8.74,-.33,.39,17.5,1.75,fascia);
        if(i%2)out.palms.push([...k.Q(i*4.35,11.4),1.12]);
      }
    }
    if(name!=='Ira'){
      k.B(L-1,1.07,7,3.58,1.85,.48,dark,stone);
      k.T((name+' Hall').toUpperCase(),L-1,1.29,7.26,3.19,.38,{fg:'#e7dfc4'});
      k.B(L-1,.18,7,4,.36,1,'#565347',stone);
      k.S(L-1,7,4,1,2);
    }
    out.places.push({n:name+' Hall · Entrance',c:k.Q(0,9),go:[k.Q(name==='Ira'?0:-5,16),k.Q(0,1),2.6],key:1});
  }
  // East-bulging half circle between Tejas and Vyan. Raised edges approximate the sunken garden.
  const t=at([-481,209]);
  for(let i=0;i<7;i++) t.B(-3,.05,i*3.7-11,6,.1,.31,'#6c605c');
  for(let j=0;j<3;j++)for(let i=0;i<36;i++){
    const a=(i-17.5)*Math.PI/36,r=18+j,h=.18+j*.19;
    const k=at(t.Q(r*Math.cos(a),r*Math.sin(a)),a+hp);
    k.B(0,h/2,0,r*.088,h,1.01,'#ba8372',{k:'ts'});
    k.B(0,h,0,r*.087,.047,1.026,'#cfaa92');
    walk(k,0,0,r*.088,1.02,h);
    if(j===2&&i%4===2){
      const [x,z]=k.Q(0,-.92);
      K.ball(x,.63,z,.81,.8);
    }
  }
  const pond=[[-474.85,206.15],[-469.15,206.15],[-469.15,211.85],[-474.85,211.85]];
  pool(pond,.14,'#49766f');
  t.S(9,0,5.76,5.76,1);
  for(const s of [-1,1]){
    t.B(9+s*2.97,.117,0,.28,.235,6.2,ash);
    t.B(9,.117,2.97*s,5.72,.235,.28,ash);
    for(let i=0;i<3;i++)out.palms.push([...t.Q(1,s*(5+i*5)),1.12]);
  }
  out.places.push({n:'Tejas · Garden',c:t.Q(2,0),go:[t.Q(1,-1),t.Q(11,0),1.84],key:1});
  // Vasudha G and E share a garden shelter and arched wall vocabulary.
  for(const [wing,z] of [['G',86.5],['E',2]]){
    const k=at([-228,z],hp);
    k.C(0,.13,0,3.23,.26,'#958678');
    k.C(0,2.91,0,3.36,.24,'#3f4141');
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,x=2.81*Math.cos(a),v=2.81*Math.sin(a);
      k.C(x,1.5,v,.087,2.69,dark);k.S(x,v,.2,.2,3);
      if(i%2===0){
        k.B(x*.78,.51,v*.78,1.77,.13,.48,wood,{ry:-a-hp});
        k.B(x*.78,.36,v*.78,1.4,.23,.28,dark,{ry:-a-hp});
      }
    }
    walk(k,0,0,5.6,5.6,.26);
    for(const s of [-1,1]){
      out.palms.push([...k.Q(5.6*s,8),1.18]);
      for(let i=0;i<7;i++) {
        const q=k.Q(s*3.3,5+i*1.64);
        K.ball(q[0],.63,q[1],.64,.71);
      }
    }
    k.B(-3.88,1.08,16,3.68,1.78,.45,dark,stone);
    k.S(-3.88,16,3.68,.45,1.95);
    k.T(['VASUDHA HALL '+wing,'The Sacred Earth'],-3.88,1.22,16.25,3.3,.83,{fg:'#e0cfa8'});
    k.B(0,.02,10,2.4,.04,14.1,'#b69e84',{k:'pv'});
    out.places.push({n:'Vasudha '+wing+' · Garden',c:k.Q(0,12),go:[k.Q(.9,14),k.Q(0,3),2.05],key:1});
  }
}
