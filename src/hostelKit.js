import {anantaCourt} from './anantaCourt.js';
import {hostelPlan,ANANTA_BEDS} from './hostelPlan.js';
import {tableSetting,weights} from './hostelAmenities.js';
const wood=0xc69970, trim=0x765337, white=0xfaf5e9, plaster=0xe8dfce, steel=0x838e8e, ink=0x33383d, light=0xffebb1;
const cloth=[0x628995,0xab5850,0xd29352,0x506781,0x81947d,0xa38196];
const paint=[0xacc446,0x305478,0x9da3a6,0xb7cd46];
const rect=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
export function contains(p,x,z){
  let yes=false;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
    const [a,b]=p[i],[c,d]=p[j];
    if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)yes=!yes;
  }
  return yes;
}
export function kit(f){
  const {boxes,grid}=f;
  function obstacle(x,z,w,d,door){
    const a=x-w/2-.22,b=x+w/2+.22,c=z-d/2-.22,e=z+d/2+.22;
    const o={a,b,c,e,door};
    for(let i=Math.floor(a/3);i<=b/3;i++)for(let j=Math.floor(c/3);j<=e/3;j++){
      const k=i*100+j;
      if(!grid.has(k))grid.set(k,[]);
      grid.get(k).push(o);
    }
  }
  function box(x,y,z,w,h,d,color,solid=false,kind=0){
    if(w<=0||d<=0||h<=0)return;
    boxes.push(x,y,z,w,h,d,color,kind);
    if(solid)obstacle(x,z,w,d);
  }
  function door(x,z,swap,label,color,width=1.04,face=0){
    const d={x,z,swap,label,color,width,face,open:false,slide:0};
    f.doors.push(d);
    obstacle(x,z,swap?.06:width,swap?width:.06,d);
  }
  return {box,door,obstacle};
}

export function blocked(f,x,z,doors=true){
  const list=f.grid.get(Math.floor(x/3)*100+Math.floor(z/3));
  return list?.some(o=>x>o.a&&x<o.b&&z>o.c&&z<o.e&&(!o.door||(doors&&!o.door.open)))||false;
}

function bedroom(f,k,r,index,n){
  const {hand:t,depth:D,point:p,swap,w,beds}=r,h=w/2;
  const b=(x,y,z,a,l,d,c,solid=false,kind=0)=>k.box(...place(x,y,z),swap?d:a,l,swap?a:d,c,solid,kind);
  function place(x,y,z){const [u,v]=p(x,z);return [u,y,v]}
  const col=n?0xbf6840:paint[(index+f.i)%4], linen=cloth[(index*7+f.i)%6];
  const wall=(a,c)=>{
    b((a+c)/2,1.56,0,c-a,3.12,.12,plaster,true);
    b((a+c)/2,.075,-.065,c-a,.15,.025,trim);
    b((a+c)/2,2.96,-.08,c-a,.25,.08,0xbeb7a9);
  };
  wall(-h,r.door-.51);wall(r.door+.51,h);
  b(r.door,2.67,0,1.02,.91,.12,col);
  b(r.door,2.4,0,.86,.29,.135,0x7e949b);
  b(r.door,2.23,0,1.08,.066,.174,trim);
  b(r.door,2.56,0,.95,.04,.152,trim);
  for(const a of [-1,1])b(r.door+a*.45,2.4,0,.046,.34,.155,trim);
  // The broad jamb has space for the panel and light without blocking the door.
  const panel=t*.665;
  if(index%3===1){
    b(panel,1.483,-.071,1.04,2.95,.04,trim);
    for(let j=-5;j<=5;j++)b(panel+j*.093,1.477,-.099,.086,2.941,.033,j%3===1?0xdfbb8f:wood);
    b(panel,2.02,-.16,.175,.225,.145,ink);
    for(const y of [1.906,2.134])b(panel,y,-.166,.141,.015,.122,light,false,2);
    b(panel,1.23,-.129,.787,.565,.054,ink);
    b(panel,1.23,-.161,.727,.515,.022,0x916948);
    for(let j=0;j<3;j++){
      const q=panel-.235+j*.23;
      b(q,1.22,-.18,.197,.301,.012,[white,0xf8d882,0xcddedb][j]);
      b(q,1.328,-.189,.163,.032,.008,j===0?0x903725:0x374c54);
      for(let l=0;l<6;l++)b(q-.009*(l%3),1.274-l*.028,-.189,.155-.015*(l%3),.008,.008,0x766d61);
      b(q,1.365,-.196,.025,.021,.014,0xa73321);
    }
  }else{
    b(panel,1.32,-.085,.13,.185,.046,white);
    b(panel,1.35,-.113,.072,.056,.023,steel);
    b(panel,1.298,-.119,.015,.012,.01,0x73d58f,false,2);
  }
  k.door(...p(r.door,0),swap,r.id,col,1.02,-r.side);
  r.entry=f.doors.at(-1);
  for(const s of [-1,1]){
    const cut=r.mate&&t===s?2.13:0;
    b(s*(h-.035),1.56,(D+cut)/2,.07,3.12,D-cut,plaster,true);
    b(s*(h-.08),.065,(D+cut)/2,.035,.13,D-cut,trim);
    b(r.door+s*.51,1.11,0,.045,2.22,.18,trim);
  }
  // The two halves of a shared wet room meet at the party wall.
  const inner=h-(r.mate?1.14:1.32);
  const edge=t*inner, end=2.13;
  b(edge,1.56,.2,.09,3.12,.4,0xb0aca3,true);
  b(edge,1.56,1.76,.09,3.12,.74,0xb0aca3,true);
  b(edge,2.65,.895,.09,.94,.99,white);
  k.door(...p(edge,.895),!swap,'Bath',white,.99);
  b(t*(h+inner)/2,1.56,end,h-inner,3.12,.1,0x969591,true);
  r.detailStart=f.boxes.length;
  b(t*(h+inner)/2,.015,1.06,h-inner,.025,2.1,0xaaa9a3);
  if(t===1){
    const mid=r.mate?h:h-.66;
    b(inner+.31,.24,1.74,.39,.43,.52,white,true,1);
    b(inner+.31,.53,1.95,.43,.68,.17,white);
    b(inner+.31,.465,1.71,.32,.03,.4,0x617271,false,1);
    b(inner+.31,.5,1.71,.24,.03,.31,0xb9cdd3,false,1);
    b(inner+.32,.84,.235,.53,.16,.34,white,true);
    b(inner+.32,1.48,.091,.53,.74,.035,0xa8c5cd);
    b(inner+.32,.98,.15,.045,.2,.07,steel);
    b(mid+.32,1.45,2.04,.04,1.45,.045,steel);
    b(mid+.32,2.15,1.93,.06,.05,.26,steel);
    b(mid+.32,2.13,1.8,.19,.045,.19,steel,false,1);
    b(mid+.32,.04,1.31,.13,.012,.13,ink);
    b(mid,2.56,.27,.36,.6,.36,white,false,1);
    b(mid,2.52,.27,.37,.05,.37,steel,false,1);
    b(mid,2.86,1.72,.45,.06,.1,light,false,2);
    for(let j=1;j<=7;j++)b(mid,j*.36,2.073,r.mate?2.22:1.27,.009,.012,0x716f6a);
    b(mid+.28,1.07,2,.13,.09,.08,steel);
    b(mid+.28,1.07,1.94,.04,.19,.04,steel);
    b(inner+.31,.934,.23,.27,.014,.18,0x8a9ea1);
  }
  // Cupboard and shoe rack opposite the bathroom.
  b(-t*(h-.32),1.12,1.12,.48,2.24,1.04,wood,true);
  for(let i=0;i<8;i++)b(-t*(h-.57),1.12,.66+i*.13,.018,2.22,.012,trim);
  for(const s of [-1,1])b(-t*(h-.54),1.1,1.12+s*.08,.08,.06,.06,ink);
  for(let i=0;i<3;i++)b(-t*(h-.3),.1+i*.17,1.9,.46,.035,.45,wood);
  b(-t*(h-.09),1.38,1.94,.045,.13,.15,white);
  b(0,2.72,.19,.94,.35,.26,white);
  b(0,2.61,.325,.84,.05,.02,ink);
  r.furnishedBeds=0;
  for(const s of beds===2?[-1,1]:[-t]){
    const x=s*(h-.53);
    b(x,.23,3.79,.89,.4,1.89,trim,true);
    b(x,.51,3.79,.91,.21,1.9,white);
    b(x,.66,3.08,.67,.13,.39,white);
    b(x,.65,4.1,.93,.09,1.39,linen);
    for(let i=0;i<3;i++)b(x,.7,3.36+i*.06,.925,.012,.021,white);
    b(s*(h-.105),.76,3.37,.065,1.5,2.24,wood);
    for(let i=0;i<18;i++)b(s*(h-.143),.76,2.35+i*.12,.014,1.49,.012,trim);
    b(s*(h-.17),1.57,2.92,.21,.08,1.26,wood);
    b(s*(h-.17),1.52,2.92,.15,.02,1.15,light,false,2);
    const desk=D-1.41;
    b(s*(h-.37),.76,desk,.57,.065,1.12,wood,true);
    for(const a of [-1,1])b(s*(h-.37),.36,desk+a*.52,.54,.73,.045,wood);
    b(s*(h-.91),.46,desk,.41,.07,.42,trim);
    b(s*(h-1.1),.72,desk,.05,.55,.42,wood);
    for(const a of [-1,1])for(const c of [-1,1])b(s*(h-.91)+a*.16,.22,desk+c*.16,.035,.45,.035,ink);
    for(let i=0;i<3;i++)b(s*(h-.29),.81+i*.046,desk-.32,.27,.04,.19,cloth[(index+i)%6]);
    b(s*(h-.13),1.26,desk,.04,.7,.78,trim);
    b(s*(h-.1),1.3,desk,.03,.35,.26,white);
    const personal=(f.i*13+index+(s>0?2:0))%4;
    if(personal!==0){
      b(s*(h-.4),.81,desk+.05,.27,.025,.39,ink);
      b(s*(h-.27),.96,desk+.05,.024,.29,.39,ink);
      b(s*(h-.25),.96,desk+.05,.014,.25,.35,0x506985);
    }
    b(s*(h-.4),.94,desk+.39,.075,.27,.075,cloth[(index+2)%6],false,1);
    b(s*(h-.4),1.09,desk+.39,.05,.04,.05,steel,false,1);
    for(let i=0;i<5;i++)b(x,.7,4.22+i*.09,.916,.012,.018,cloth[(index+4)%6]);
    b(x,.677,3.9,.95,.052,.07,white);
    r.furnishedBeds++;
  }
  // A walkable screened recess with folded curtains.
  r.detailEnd=f.boxes.length;
  for(const s of [-1,1]){
    b(s*(h-.33),1.32,D-.77,.55,2.64,.08,0x729199,false,3);
    b(s*(h-.59),1.32,D-.77,.055,2.64,.08,ink);
  }
  b(0,2.86,D-.77,w,.48,.12,plaster);
  b(0,1.05,D-.06,w,.065,.08,ink,true);
  for(let i=0;i<9;i++)b((i-4)*w/9,.53,D-.06,.025,1.06,.025,steel);
  b(0,2.99,3.56,.15,.055,1.18,light,false,2);
  b(0,.012,3.25,w-.16,.015,6.4,0xe3d9c7);
}

export function fitSpace(f,k,name,x,z,w,d,entry=1){
  const {box:b,door}=k, m=x+w/2, c=z+d/2;
  const prop=(a,y,v,s,h,t,col,shape=0)=>b(a,y,v,s,h,t,col,false,shape);
  f.spaces.push({name,x:m,z:c});
  for(const s of [-1,1]){
    b(m+s*w/2,1.57,c,.12,3.14,d,plaster,true);
    const len=(w-1.4)/2;
    b(m+s*(len+1.4)/2,1.45,c+entry*d/2,len,2.9,.09,0x89a6aa,true,3);
    b(m+s*.72,1.5,c+entry*d/2,.09,3,.16,ink);
  }
  b(m,1.55,c-entry*d/2,w,3.1,.1,0x7999a4,true,3);
  for(const sign of [-1,1]){
    const face=c+sign*d/2;
    for(let i=1;i<w/3.2;i++){
      const offset=i*1.6;
      for(const side of [-1,1])b(m+side*offset,1.54,face,.044,3.08,.139,0x536161);
    }
    b(m,2.61,face,w,.063,.147,0x526262);
  }
  for(let i=0;i<=w;i+=1.6)b(x+i,1.55,c-entry*d/2,.055,3.1,.14,steel);
  b(m,2.68,c+entry*d/2,w,.86,.15,plaster);
  b(m,3.146,c,w,.095,d,0xc6bfb2);
  door(m,c+entry*d/2,false,name,wood,1.4,entry);
  b(m,.025,c,w,.04,d,name==='Gym'?0x305177:0xdacfbf);
  for(let a=x+1;a<x+w;a+=3)b(a,3,c,.16,.06,d*.6,light,false,2);
  const back=c-entry*(d/2-.65);
  function seat(u,v,side=1){
    b(u,.39,v,.49,.09,.47,white);
    b(u,.78,v+.22*side,.47,.257,.045,white);
    for(const a of [-.18,.18]){
      b(u+a,.34,v+.198*side,.033,.653,.033,steel);
      b(u+a,.2,v-.18*side,.033,.393,.033,steel);
    }
  }
  if(name==='Gym'){
    weights(prop,x+w-3.3,z+d-.65);
    k.obstacle(x+w-3.3,z+d-.65,2.8,.6);
    for(let j=-1;j<=1;j++)k.obstacle(x+w-3.3+j*1.4,z+d-2.65,.35,1.53);
    for(let j=0;j<3;j++){
      b(x+9.5+j*1.63,.063,c,1.14,.027,3.32,cloth[j]);
      for(const a of [-1,1])b(x+9.5+j*1.63+a*.485,.081,c,.02,.009,3.16,white);
    }
    for(let i=0;i<4;i++){
      const u=x+1+i*1.85;
      b(u,.17,back+entry,.88,.22,2,ink,true);
      for(const s of [-1,1])b(u+s*.39,.72,back,.07,1.25,.07,steel);
      b(u,1.3,back,.86,.3,.15,ink);
      b(u,1.32,back+entry*.09,.44,.16,.03,0x698fa1);
      for(const a of [-1,1]){
        b(u+.414*a,.322,back+entry,.075,.086,1.97,steel);
        b(u+.387*a,1.12,back+.318*entry,.064,.07,.676,ink);
        b(u+.387*a,1.12,back+.613*entry,.064,.071,.064,0xbd4232);
      }
      for(let j=0;j<22;j++)b(u,.283,back+entry*(.087+j*.086),.699,.016,.023,0x42464b);
      b(u,.2,c+entry*.65,.95,.13,.51,ink);
      b(u,.53,c+entry*.65,.08,.67,.08,steel);
      b(u,.83,c+entry*.65,.6,.09,.25,ink);
    }
  }else if(name==='Mess'||name==='Study'||name==='Meeting'){
    for(let u=x+1.55;u<x+w-1;u+=3.25)for(let v=z+1.8;v<z+d-1.3;v+=3){
      if(Math.abs(m-u)<1.45)continue;
      b(u,.78,v,1.9,.08,.94,white,true);
      if(name==='Mess')tableSetting(prop,u,.82,v,1.9,Math.round(u+v));
      else{
        b(u,.863,v,.42,.08,.28,0x594539);
        b(u,.906,v,.392,.008,.265,white);
        b(u+.3,.899,v,.082,.148,.082,steel,false,1);
      }
      for(const a of [-.6,.6]){
        b(u+a,.38,v,.08,.76,.68,steel);
        for(const s of [-1,1])seat(u+a,v+s*.8,s);
      }
    }
    b(m,.55,back,w-.6,1,.68,white,true);
    if(name==='Mess'){
      for(let i=1;i<w-1;i++){
        b(x+i,1.09,back,.79,.09,.45,steel);
        b(x+i,1.138,back,.707,.015,.37,[0xb68034,0xa3512d,0xe1c196,0x657139][i%4]);
        b(x+i-.36,1.42,back,.028,.69,.028,steel);
        b(x+i,1.78,back,1,.055,.617,steel);
        b(x+i,1.738,back,.666,.018,.097,light,false,2);
      }
    }
  }else if(['Laundry','Kitchen','Dishwash','Pantry','Housekeeping','WC','Utility'].includes(name)){
    for(let i=1;i<w-.4;i+=1.15){
      const u=x+i;
      b(u,.53,back,.98,1,.88,steel,true);
      b(u,1.06,back,.98,.08,.9,white);
      if(name==='Laundry'){
        b(u,.55,back+entry*.46,.64,.66,.05,ink);
        b(u,.55,back+entry*.49,.5,.51,.04,0x90afb8);
      }else if(name==='Pantry'||name==='Housekeeping'){
        for(let j=0;j<3;j++){b(u,1.4+j*.48,back,.97,.05,.62,wood);b(u,1.6+j*.48,back,.5,.34,.43,trim)}
      }else{
        b(u,1.12,back,.66,.05,.48,ink);
        b(u,1.29,back-entry*.25,.04,.32,.04,steel);
        if(name==='WC'){b(u,.26,back+entry*.8,.46,.5,.57,white,true,1);b(u-.55,1,back+entry,.06,2,1.9,plaster,true)}
      }
    }
  }else{
    b(m,.52,back,w*.69,1,.78,wood,true);
    for(let j=0;j<20;j++)b(m+(j-9.5)*w*.034,.52,back+entry*.4,.025,.97,.03,trim);
    b(m,1.32,back,.76,.48,.08,ink);
    seat(m-1,back+entry);
    if(name==='Guest'||name==='Staff'){
      b(x+1,.28,c,1.4,.51,2,wood,true);b(x+1,.6,c,1.4,.19,2,white);b(x+1,.73,c,1.4,.08,1.3,cloth[0]);
    }
  }
}

export function stairs(b,f,k,roof,n=true){
  const {box}=k,[x,z]=b.stairs;
  const height=(b.levels[f.i+1]??f.y+3.2)-f.y;
  if(f.i>0)f.holes.push(rect(x,z,4.75,2.4));
  // Two parallel flights, with the near end open on each floor.
  if(!roof){
    for(let i=0;i<11;i++)for(let j=0;j<2;j++){
      const h=height*(j?22-i:i+1)/22;
      box(x+(i+(j?.96:.04))*3.4/11,h+.002,z+.6+j*1.2,.032,.007,1.11,n?0x63564c:0x754c39);
      box(x+(i+.5)*3.4/11,h-.085,z+.6+j*1.2,3.4/11+.005,.17,1.2,0xbcb5aa);
    }
    box(x+4.075,height/2-.09,z+1.2,1.35,.18,2.4,0xc2b7aa);
  }
  for(const a of [0,1.2,2.4]){
    const l=a===1.2?3.4:4.75;
    box(x+l/2,roof?.57:height/2,z+a,l,roof?1.14:height,.075,0xaca9a1,true);
  }
  box(x+4.75,roof?.57:height/2,z+1.2,.09,roof?1.14:height,2.4,plaster,true);
  if(!roof){
    for(let j=0;j<22;j++)box(x+4.82,1.55,z+.067+j*.108,.06,3.1,.097,j%2?wood:0xe0ba8e);
    box(x+4.87,1.77,z+1.2,.063,.94,1.62,0x263338);
    box(x+4.92,2.316,z+1.2,.06,.035,1.54,light,false,2);
    f.doors.push({fixed:true,x:x+4.817,z:z+1.2,swap:true,face:1,label:'STAIR   '+(f.i||'G'),labelY:1.77,scale:1.8});
  }
  if(roof)box(x, .56,z+.6,.08,1.12,1.2,steel,true);
}

function common(b,f,k,n,roof){
  const {box}=k,[u,v]=b.lifts;
  stairs(b,f,k,roof,n);
  for(let i=0;i<2;i++){
    const a=u+i*(n?2.12:0),c=v+i*(n?0:2.12);
    const lift=(dx,y,dz,w,h,d,col,solid=false)=>box(a+(n?dx+.99:.84+dz*.84),y,c+(n?dz+.99:dx+.99),n?w:d*.84,h,n?d:w,col,solid);
    lift(0,1.48,-.98,2,2.96,.1,wood,true);
    for(const s of [-1,1]){
      lift(s*.98,1.48,0,.09,2.96,2,wood,true);
      lift(s*.84,1.46,.97,.31,2.92,.12,trim,true);
      lift(s*.87,1.24,1.05,.09,.36,.06,steel);
      lift(s*.87,1.27,1.09,.055,.055,.025,light,false,2);
    }
    lift(0,2.59,.97,1.44,.72,.14,wood);
    lift(0,2.78,0,2,.16,2,steel);
    lift(0,2.67,0,.85,.06,.75,light,false,2);
    lift(0,1.45,-.91,1.74,2.48,.05,steel);
    // Satin back panels and handrail, inset threshold and twin sill tracks.
    for(const dx of [-.55,0,.55])lift(dx,1.44,-.873,.531,2.31,.019,n?0x8d9898:0x98938c);
    lift(0,1.05,-.77,1.68,.057,.065,steel);
    for(const s of [-1,1])lift(.71*s,1.05,-.824,.06,.063,.11,ink);
    for(const dz of [.9,.978])lift(0,.008,dz,1.51,.014,.03,ink);
    lift(0,2.53,1.057,.39,.158,.04,ink);
    lift(0,2.53,1.081,.16,.039,.017,light,false,2);
    for(const s of [-1,1]){
      lift(s*.877,1.05,0,.052,.05,1.62,steel);
      lift(s*.735,1.16,.929,.048,2.32,.09,steel);
      for(let j=0;j<8;j++)lift(s*.89,1.06+j*.073,.51,.021,.045,.046,j===f.i?light:ink);
    }
    f.cars.push([a+.99,c+.99]);
  }
  if(roof){
    if(n)for(const {x,z,size} of ANANTA_BEDS)k.obstacle(x-b.origin[0],z-b.origin[1],size,size);
    for(let i=0;i<4;i++)box(4+i*2,.75,4,1.48,1.5,1.48,steel,true,1);
    fitSpace(f,k,'Utility',n?43:16,2,7,4);
    box(n?46.5:19.5,3.2,4,7.25,.2,4.25,plaster);
    return;
  }
  if(n&&f.i===0){
    for(const [name,a,w] of [['Kitchen',3,8],['Pantry',11,6],['Dishwash',17,6],['Mess',23,25],['Meeting',48,8],['WC',56,6]])
      fitSpace(f,k,name,a,2.8,w,8.8);
    for(const [name,a,w] of [['Gym',3,19],['Reception',22,6],['Guest',37,7],['Staff',44,6],['Laundry',50,7],['Housekeeping',57,5]])
      fitSpace(f,k,name,a,39.7,w,6,-1);
    fitSpace(f,k,'Study',55,15,7,10);
    fitSpace(f,k,'Utility',55,26.8,7,6);
    box(51,.24,25,4,.48,8,wood,true);
    return;
  }
  // Lounge, filtered water and ceiling strips.
  const a=n?f.lounge:5,c=n?10:9.7;
  box(a,.175,c,2.65,.207,.76,trim,true);
  for(let j=-1;j<=1;j++){
    box(a+j*.762,.37,c,.744,.223,.721,cloth[f.i%6]);
    box(a+j*.762,.685,c-.31,.746,.705,.193,cloth[f.i%6]);
    box(a+j*.762,.438,c+.36,.736,.019,.021,0xc7ae95);
    box(a+j*.762,.694,c-.204,.048,.052,.024,trim);
  }
  for(const s of [-1,1])box(a+s*1.23,.58,c,.23,.55,.83,wood);
  box(a+2,.63,c,.63,1.26,.58,steel,true);
  box(a+2,1,c+.3,.48,.34,.05,ink);
  box(a+2,.86,c+.39,.45,.06,.15,white);
  for(const s of [-1,1]){
    box(a+2+s*.11,1.051,c+.361,.048,.13,.049,steel);
    box(a+2+s*.11,1.121,c+.361,.07,.031,.097,s>0?0x2b6396:0x91392f);
  }
  for(let i=0;i<9;i++)box(a+2,.194+.044*i,c+.295,.5,.021,.015,ink);
  box(a+2,1.324,c,.57,.122,.542,ink);
  for(const j of n?[9.9,39.55]:[9.7])for(let i=3;i<(n?64:26);i+=4){
    if(!n&&i>16&&i<24)continue;
    box(i,3.032,j,1.58,.109,.255,steel);
    box(i,2.97,j,1.42,.04,.16,light,false,2);
    if(i%8===3)box(i+.97,3.005,j,.213,.075,.213,white,false,1);
  }
  if(n){
    const l=f.lounge;
    for(const s of [-1,1]){
      box(l+s*2,.79,14.95,2.8,.09,.8,wood,true);
      for(let i=-1;i<=1;i++){
        box(l+s*2+i,.37,14.94,.05,.74,.55,steel);
        box(l+s*2+i,.29,14.13,.45,.56,.46,cloth[f.i%6]);
        box(l+s*2+i,.737,13.935,.442,.44,.079,wood);
        box(l+s*2+i,.854,14.98,.415,.037,.29,white);
        box(l+s*2+i+.15,1.061,15.15,.025,.46,.025,steel);
        box(l+s*2+i+.15,1.31,15.15,.211,.096,.211,ink,false,1);
        box(l+s*2+i+.15,1.254,15.15,.168,.02,.168,light,false,2);
      }
    }
  }else{
    if(f.gallery){
      f.holes.push(rect(17,8.45,6,2.55));
      for(const side of [-1,1]){
        box(20,1.07,9.725+side*1.275,6,.075,.075,steel,true);
        box(20+side*3,1.07,9.725,.075,.075,2.55,steel,true);
        for(let i=0;i<=36;i++){
          box(17+i/6,.53,9.725+side*1.275,.024,1.06,.024,white);
          if(i<=15)box(20+side*3,.53,8.45+i*.17,.024,1.06,.024,white);
        }
      }
    }else{
      box(20,.26,9.75,2.2,.43,.8,0x755238,true);
      for(let i=0;i<20;i++)box(18.975+i*.108,.28,9.75,.096,.414,.825,wood);
      for(let i=-1;i<=1;i++)box(20+i*.735,.55,9.75,.719,.162,.832,cloth[(1+f.i)%6]);
      box(20,.72,9.75,2.21,.593,.144,wood);
      for(const x of [18.58,21.42]){
        box(x,.282,9.75,.598,.558,.598,0x92857b,true,1);
        box(x,.566,9.75,.547,.027,.547,0x43392a,false,1);
        for(let i=0;i<18;i++){
          const h=.33+.403*(1+Math.sin(7*i))*.5;
          box(x+.155*Math.cos(i*5),.57+h/2,9.75+.15*Math.sin(i*5),.091,h,.075,i%2?0x436334:0x668345,false,1);
        }
      }
    }
    if(f.i>=4)fitSpace(f,k,['Laundry','Study','Staff','Housekeeping','WC'][f.i-4],b.end+9.5,8.2,9,4.35);
    else fitSpace(f,k,['Reception','Kitchen','Pantry','Dishwash'][f.i],26.55,14,b.end-26.85,7,-1);
  }
}

export function buildPlans(){
  const plans=hostelPlan();
  for(const b of plans)for(const f of b.floors){
    const n=b.name==='N', roof=f.i===b.floors.length-1;
    Object.assign(f,{boxes:[],grid:new Map(),holes:[],polys:[],doors:[],cars:[]});
    const k=kit(f);
    if(n){
      f.polys.push(rect(0,0,65.1,48.8));
      if(f.i){
        anantaCourt(f,k,roof);
        f.court=new Float32Array(f.boxes);
        f.boxes.length=0;
      }
    }else{
      f.polys.push(f.i<4?b.core:b.upper);
      if(f.i<4){
        for(const [start,end] of f.i===0||f.i===2?[[0,8.3],[11.7,b.core[2][1]]]:[[0,b.core[2][1]]])
          k.box(b.end,1.62,(start+end)/2,.13,3.24,end-start,0xb9b6ae,true);
        if(f.i===0||f.i===2){
          k.box(b.end,2.92,10,.23,.7,3.4,wood);
          f.doors.push({x:b.end+.04,z:10,swap:true,label:f.i?'Skywalk':b.name+' Lobby',fixed:true,face:1});
        }
      }
    }
    common(b,f,k,n,roof);
    f.rooms.forEach((r,i)=>bedroom(f,k,r,i,n));
    f.boxes=new Float32Array(f.boxes);
  }
  return plans;
}

// The stair well is shared between levels. Use the player's height to
// disambiguate vertically stacked flights at the same horizontal point.
export function walk(b,u,v,y,doors=true){
  const [x,z]=b.stairs,dx=u-x,dz=v-z;
  let floor=b.floors[0];
  for(const f of b.floors)if(f.y<=y+.58)floor=f;
  if(dx>=0&&dx<=4.75&&dz>=0&&dz<=2.4){
    if(dz<.22||dz>2.18||(dx<3.55&&Math.abs(dz-1.2)<.22))return null;
    const progress=dx>=3.4?.5:dz<1.2?dx/6.8:1-dx/6.8;
    let best=null,dist=Infinity;
    for(let i=1;i<b.levels.length;i++){
      const h=b.levels[i-1]+(b.levels[i]-b.levels[i-1])*progress;
      if(Math.abs(y-h)<dist){dist=Math.abs(y-h);best=h}
    }
    return dist<.7?best:null;
  }
  if(!floor.polys.some(p=>contains(p,u,v))||floor.holes.some(p=>contains(p,u,v)))return undefined;
  return blocked(floor,u,v,doors)?null:floor.y;
}
