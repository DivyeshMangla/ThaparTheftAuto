
// Dimensions from docs/references/{library,csed,lecture-theatres}. Fit-out estimated.
import { TOWERS,CSED,inside,edgeDist } from './geometry.js';
const wood='#ac683e', chalk='#ddd9cc', coal='#303235', sand='#b8b3a8', red='#922d22';
const lamp={k:'e'}, trim={s:1}, glass={k:'gl2'};
const libAngle=Math.atan2(-25,60.2);
const local=(x,z,[a,b],t)=>[(x-a)*Math.cos(t)+(z-b)*Math.sin(t),(z-b)*Math.cos(t)-(x-a)*Math.sin(t)];
export function gate(k,x,v,w,color){
  const width=(w-2.14)/2;
  for(const s of [-1,1]){
    const u=x+s*(1.07+width/2);
    k.B(u,1.34,v,width,2.55,.05,'#30474b',glass);
    for(const d of [-1,0,1]) k.B(u+d*width/2,1.35,v,.078,2.7,.12,color);
    for(const y of [.14,1.1,2.62]) k.B(u,y,v,width,.09,.13,color);
    k.C(x+s*1.22,1.27,v-.12,.024,.94,'#c2c0b8');
  }
  k.B(x,2.66,v,w,.12,.15,color);
}
function flights(k,x,z,length,rise,n){
  const dx=length/6, step=dx/(n+4);
  for(let i=0;i<6;i++) for(let j=0;j<n;j++){
    const w=j===n-1?step*5:step,u=x+i*dx+j*step+w/2,h=(i*n+j+1)*rise/(6*n);
    k.B(u,h-.115,z,w+.001,.23,3.98,sand);
    for(const s of [-1,1]){
      k.B(u,h+.5,z+s*1.95,.033,1,.035,chalk);
      const dy=rise/(6*n);
      k.B(u,h+1+(j===n-1?dy/2:0),z+s*1.95,Math.hypot(w,dy)+.02,.058,.065,coal,{rz:j===n-1?0:Math.atan(dy/step)});
    }
  }
  return u=>{
    const d=(u-x)/dx,i=Math.floor(d);
    return rise*(i*n+Math.min(n,1+Math.floor((d-i)*(n+4))))/(6*n);
  };
}
function desk(k,x,z,n){
  const w=n*1.18;
  k.B(x,.77,z,w,.085,1.43,wood);
  k.B(x,1.02,z,w,.44,.092,coal);
  k.B(x,1.29,z,w,.088,.34,coal);
  k.B(x,1.234,z,w-.12,.032,.31,'#fff3db',lamp);
  k.S(x,z,w,2.36,1.3);
  for(const s of [-1,1]){
    k.B(x+s*(w/2-.12),.38,z,.095,.76,1.34,wood);
    for(let j=0;j<n;j++){
      const a=x+(j-(n-1)/2)*1.18;
      k.B(a,.82,z+s*.25,.23,.023,.13,coal,trim);
      k.B(a,.46,z+s*1.01,.5,.09,.48,coal);
      k.B(a,.72,z+s*1.23,.47,.5,.063,coal,{rx:s*.14});
      k.C(a,.235,z+s*1.01,.033,.44,'#898886',trim);
      k.C(a,.055,z+s*1.01,.19,.05,coal,trim);
      if(j%3===1) k.B(a+.28,.827,z+s*.46,.22,.033,.29,chalk,{ry:.13,s:1});
    }
  }
}
function stack(k,x,z){
  const palette=['#a85843','#c1995e','#274354','#b9ae88','#42655d','#702a28','#636a7c'];
  k.S(x,z,5,.54,2.16);
  for(const s of [-1,1]) k.B(x+s*2.5,1.09,z,.055,2.18,.53,wood);
  for(let row=0;row<6;row++){
    const h=.12+.402*row;
    k.B(x,h,z,5,.046,.52,wood);
    if(row===5)break;
    for(let i=0;i<50;i++){
      const j=(i*17+row*23+Math.floor(x))%31;
      if(j===4)continue;
      const b=.22+.009*(j%14);
      k.B(x-2.45+i*.1,h+b/2+.025,z,.094,b,.41,palette[j%7],trim);
    }
  }
}
function library(k,at,place){
  k.B(106,.02,120.35,41,.06,20.86,'#aaa7a1',{k:'tm'});
  const q=at(TOWERS[2].p[0],libAngle);
  gate(q,50.6,-.12,7.7,red);
  gate(q,50.6,3.65,7.7,red);
  q.B(50.6,3.07,1.79,7.98,.19,3.91,'#8c8b86');
  q.B(50.6,.064,1.77,6.8,.025,3.4,coal);
  for(const s of [-1,1]){
    q.B(50.6+s*3.94,1.49,1.74,.13,3.1,3.8,sand);
    q.B(50.6+s*3.21,.54,1.69,1.24,1.04,.83,red);
    q.B(50.6+s*2,2.94,1.74,1.8,.05,.1,chalk,lamp);
    q.B(50.6+s*.99,.56,5.02,.13,1.08,1.44,'#829094');
    q.B(50.6+s*.99,1.12,5.02,.22,.069,1.47,coal);
  }
  q.B(47.12,1.25,1.7,.79,.19,.23,coal);
  q.T('BOOK DROP',47.25,1.58,1.69,1.16,.21,{ry:Math.PI/2,bg:coal});
  k.B(84.89,3.35,117.9,.22,6.7,27.7,chalk);
  k.B(108,.59,103.7,6.65,1.18,1.33,wood);
  k.B(108,1.21,103.7,6.8,.083,1.51,chalk);
  k.T('CIRCULATION   COUNTER',108,.76,104.39,5.6,.42,{glow:.18});
  k.S(108,103.7,6.8,1.51,1.28);
  for(const x of [106,109]){
    k.B(x,1.49,103.6,.07,.47,.07,coal);
    k.B(x,1.71,103.6,.72,.44,.062,coal);
  }
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    k.B(88.65+2.56*Math.sin(a),1.57,107.65+2.56*Math.cos(a),.066,3.14,.097,wood,{ry:a});
    k.B(88.65+2.51*Math.sin(a+.13),1.57,107.65+2.51*Math.cos(a+.13),.69,3.08,.03,i===1?wood:'#769292',i===1?{ry:a+.13}:{ry:a+.13,k:'gl2'});
  }
  k.C(88.65,3.19,107.65,2.69,.18,wood);
  k.C(88.65,3.08,107.65,2.49,.048,chalk,lamp);
  k.C(88.65,.76,107.65,1.13,.06,wood);
  k.S(88.65,107.65,5,5,3.3);
  for(const z of [117.6,121.6,125.6])desk(k,102,z,10);
  for(const x of [89,115])desk(at([x,120],Math.PI/2),0,0,7);
  for(let x=88;x<128;x+=5.5)stack(k,x,130.2);
  for(const x of [88,108,128])for(const z of [113.7,128.1]){
    k.B(x,3.32,z,.57,6.64,.58,sand);
    k.S(x,z,.6,.6,6.7);
  }
  k.B(108,6.45,122.8,46,.3,17.8,chalk);
  k.B(125.8,6.45,108.8,11.2,.3,10.2,chalk);
  for(const [x,z,w,d] of [[125.8,103.78,11.1,.07],[120.25,106.8,.07,5.99],[107,113.94,26,.07]]){
    k.B(x,7.13,z,w,1.05,d,'#66888c',glass);
    k.B(x,7.69,z,w,.065,d,coal);
  }
  // Enclose the deep east recesses with the service core on the room side.
  k.B(124,4.86,102.95,14,9.7,.22,chalk);
  k.B(117,4.86,99.64,.22,9.7,6.68,chalk);
  k.S(124,100,14,6.1,9);
  for(const x of [120,124,128]){
    k.B(x,1.52,103.12,2.02,2.95,.11,'#917150');
    k.B(x,1.52,103.19,.03,2.95,.035,coal);
    k.B(x,3.22,103.16,2.22,.06,.14,chalk,lamp);
  }
  for(let j=0;j<7;j++){
    const x=106+j*3;
    k.B(x,9.4,111.8,.078,.08,3.9,coal,{rz:.25});
    k.B(x,9.33,111.8,.076,.056,3.8,chalk,lamp);
  }
  for(let j=0;j<13;j++){
    const a=at([88+j*2,127.5],Math.PI/2);
    for(const y of [6.73,7.11,7.49,7.87,8.25,8.63]) a.B(0,y,0,5.45,.048,.49,wood);
    for(const u of [-2.72,2.72]) a.B(u,7.65,0,.066,2.1,.51,wood);
  }
  for(const z of [115.35,119.35,123.35,127.35]) k.B(106,6.245,z,38,.07,.15,chalk,lamp);
  for(let i=0;i<4;i++){
    const h=10.3+i*3.62;
    k.B(106,h,123.2,48,.27,16,chalk);
    k.B(106,h+.62,115.17,48,1.12,.055,'#658586',glass);
    k.B(106,h+1.2,115.17,48,.055,.073,coal);
    k.B(106,h-.16,115.51,47,.04,.12,chalk,lamp);
  }
  place('Library · Reading room',[92,114],[[92,114.9],[104,122],1.47]);
  place('Library · Circulation',[101,108],[[100.7,108],[107,104],1.65]);
  return flights(k,93.9,111.8,26.3,6.6,7);
}
function csed(k,at,place,table){
  k.B(81,.02,15.52,49,.06,11.34,'#aaa59e',{k:'tm'});
  k.B(94,.02,25.39,23,.06,8.37,'#aaa59e',{k:'tm'});
  const door=at(CSED.c,CSED.th);
  gate(door,0,-.24,9,'#b8babc');
  door.B(0,3.68,-.21,9,1.98,.05,'#527075',glass);
  for(let j=-4;j<=4;j++) door.B(j,3.68,-.16,.06,2,.08,chalk);
  door.B(0,2.97,-.04,2.6,.32,.3,chalk);
  door.B(0,.052,1.18,5.4,.03,1.7,coal);
  const t=TOWERS[0].p, a=Math.atan2(22.7,57.6), q=at(t[4],a);
  for(let i=0;i<7;i++){
    const x=41.3+i*9.2;
    k.B(x,2.13,9.35,9.2,4.22,.17,chalk);
    k.B(x,1.71,9.51,5.35,1.6,.1,'#35464c',{k:'g'});
    for(let j=-2;j<=2;j++) k.B(x+j,1.71,9.59,.055,1.64,.07,wood);
    k.B(x+3.52,1.28,9.55,1.32,2.55,.17,wood);
    k.T('L0'+(11+i),x+3.52,1.91,9.66,.69,.28,{bg:coal});
    k.B(x,3.64,10.15,5.8,.056,.12,chalk,lamp);
    k.B(x-4.4,4.46,11.34,.62,8.92,1.58,sand);
    k.S(x-4.4,11.34,.66,1.6,9);
  }
  k.B(71.6,4.4,6.12,69.4,.31,11.94,sand);
  for(let j=0;j<4;j++){
    const h=4.55+4.47*j;
    k.B(72,h,11.71,69,.24,1.28,sand);
    k.B(72,h+2.2,10.46,69,4.14,.08,'#56646a',{k:'g'});
    for(let i=0;i<46;i++) k.B(38+i*1.5,h+2.16,10.59,.09,4.15,.12,wood);
    k.B(72,h+1.13,12.25,69,.07,.06,coal);
    k.B(72,h+.57,12.22,69,1.12,.05,'#55747c',glass);
  }
  for(let j=0;j<8;j++){
    const x=57.6+j*6.34;
    k.B(x,8.63,17.22,5.71,.33,7.26,chalk);
    for(const z of [15.4,19.04]){
      k.B(x,8.44,z,4.91,.06,.25,coal);
      k.B(x,7.78,z,4.12,.051,.087,chalk,lamp);
      for(const s of [-1,1]) k.B(x+s*1.92,8.14,z,.022,.71,.022,coal,trim);
    }
  }
  for(let j=0;j<6;j++){
    const u=22.67+j*32/6;
    q.B(u,.46+j*.75,-4.5,.34,.89+j*1.5,3.66,sand);
    q.B(u,17.8,-5.5,.29,.64,10.5,chalk);
    q.B(u,17.43,-5.5,.12,.064,9.6,chalk,lamp);
  }
  for(let j=0;j<25;j++) door.B(-4.7-j*.29,3.93,-.62,.268,7.86,.14,j%2?wood:'#975734');
  for(const x of [62,67,72,77,82,87,92,97]){
    table(x,15.47,.04);
    if(x>71)table(x,19.54,-.12);
  }
  for(const x of [87,92,97,102])table(x,24.63,.1);
  for(const x of [42,86]){
    k.B(x,1.81,12.22,2.6,1.63,.11,coal);
    for(let j=0;j<6;j++)k.B(x-1+j*.4,1.82,12.31,.33,.57,.015,j%2?chalk:'#ddb459',{rz:.05*j});
  }
  q.B(54.9,8.86,-4.5,5.8,.28,5.28,chalk);
  for(const v of [-7.08,-1.92]) q.B(55,9.55,v,5.65,1.1,.09,'#66767e',glass);
  q.B(57.75,9.6,-4.5,.11,1.2,5.25,coal);
  place('CSED · Atrium',[90,27],[[95.8,28],[70,17],3.56]);
  return flights(q,20,-4.5,32,9,9);
}

// A pair of mirrored halls face the foyer. The third has a shorter seating bank.
function theatres(k,place){
  const halls=[[26.3,59,-1,11,9,'A'],[35.1,59,1,11,9,'B'],[24,77.35,-1,10,8,'C']];
  gate(k,30.7,50.65,8.26,'#a7a7a5');
  k.B(30.7,4.3,50.74,8.3,3.16,.08,'#40555d',glass);
  for(let j=-3;j<=3;j++)k.B(30.7+j,4.3,50.66,.064,3.18,.09,chalk);
  k.B(30.7,.058,49.3,7,.024,1.8,coal);
  k.B(30.7,4.13,58,7,.46,.24,coal);
  k.T('A     ‹     LECTURE THEATRES     ›     B',30.7,4.13,57.86,6.8,.4,{ry:Math.PI,glow:.5});
  for(let z=52;z<83;z+=3.6)k.B(30.7,7.1,z,5.75,.083,.12,chalk,lamp);
  k.B(30.7,5.65,85.2,12.9,4.84,.2,sand);
  for(const [x,w] of [[27,6],[35.03,3.66]]){
    k.B(x,1.62,85.2,w,3.24,.2,sand);
    k.S(x,85.2,w,.22,3.24);
  }
  k.B(37.13,4,76,.18,8,18.52,chalk);
  k.S(37.13,76,.2,18.52,8);
  for(const [x,z,s,rows,seats,id] of halls){
    const back=x+s*15;
    k.B(x,3.72,z,.26,7.44,11.44,wood);
    k.S(x,z,.29,11.44,7.5);
    k.B(back,3.72,z,.25,7.44,15.52,coal);
    k.S(back,z,.26,15.52,7.5);
    k.B(x+s*7.5,7.39,z,15,.17,15.5,'#777575');
    for(const side of [-1,1]){
      const v=z+side*7.75;
      k.B(x+s*7.5,3.68,v,15.21,7.36,.16,'#877565');
      k.S(x+s*7.5,v,15.2,.16,7.4);
      for(let j=0;j<20;j++) k.B(x+s*(.42+j*.74),3.7,v-side*.105,.058,7.2,.085,wood);
      k.B(x,4.86,z+side*6.71,.25,4.92,2,wood);
      k.B(x+s*7.5,7.2,z+side*4.36,13.7,.1,.12,chalk,lamp);
      k.T('LT '+id,x-s*.15,1.78,z+side*5.07,1,.45,{ry:-s*Math.PI/2,bg:coal});
    }
    k.B(x+s*.17,3.62,z,.17,4.29,8.3,coal);
    k.B(x+s*.29,3.61,z,.06,3.93,7.96,'#deded9',{k:'e2'});
    k.B(x+s*1.69,.59,z+3.3,.69,1.18,.92,wood);
    k.S(x+s*1.69,z+3.3,.72,1,1.2);
    for(let row=0;row<rows;row++){
      const h=.085+row*.185,u=x+s*(3.5+.92*row+(row===rows-1?.89:0));
      k.B(u,h/2,z,.92,h,15.35,coal);
      if(row===rows-2)k.B(u+s*.905,h/2,z,.89,h,15.35,coal);
      for(let j=-1;j<=1;j++){
        const v=z+j*5.28;
        k.B(u,h+.22,v,.15,.44,seats*.456,coal);
        for(let i=0;i<seats;i++){
          const b=v+(i-(seats-1)/2)*.456;
          k.B(u,h+.45,b,.45,.106,.434,'#83382d');
          k.B(u+s*.23,h+.72,b,.085,.61,.433,'#923d2d',{rz:-s*.12});
          k.B(u-s*.31,h+.73,b,.215,.046,.449,wood,trim);
        }
      }
    }
    place('Lecture theatre '+id,[x+s*2,z],[[x+s*2,z-2.32],[x+s*11,z],2.37]);
  }
  return halls;
}

export function podiumRooms({k,at,out,place,table,roof}){
  for(const {p,n} of TOWERS){
    roof(p,.04,'#a4a098');
    roof(p,n==='library'?23.6:n==='north'?20.9:8.05,'#e2dfd4',[],true);
    // Interior liners are independent of the exterior's baked vertex lighting.
    p.forEach((a,i)=>{
      const b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
      const q=at(a,Math.atan2(dz,dx)),h=n==='library'?23.7:21;
      const gap=n==='library' && i===0?[46.55,54.65,2.72]:
        n==='north' && i===2?[1.29,10.38,4.75]:
        n==='north' && i===3?[w-20.4,w-13.6,2.72]:
        n==='cs' && i===2?[w-18.2,w-9.8,2.72]:
        n==='cs' && i===0?[26.55,34.85,5.9]:null;
      const clad=(x1,x2,y1,y2)=>{
        if(x2<=x1)return;
        const windowed=(n==='library'&&i===0)||(n==='north'&&i===3);
        q.B((x1+x2)/2,(y1+y2)/2,.62,x2-x1,y2-y1,.1,windowed?'#344651':chalk,windowed?{k:'g'}:{k:'pl'});
      };
      if(gap){
        clad(0,gap[0],0,h);clad(gap[1],w,0,h);clad(gap[0],gap[1],gap[2],h);
      }else clad(0,w,0,h);
    });
  }
  const lib=library(k,at,place), north=csed(k,at,place,table), halls=theatres(k,place);
  const t=TOWERS[0].p, angle=Math.atan2(22.7,57.6);
  out.podiumGround=(x,z,y,blocked)=>{
    if(x<-.5||x>133||z<-.5||z>133)return undefined;
    const i=TOWERS.findIndex(t=>inside(t.p,x,z)||edgeDist(t.p,x,z)<.36);
    if(i<0)return undefined;
    const boundary=edgeDist(TOWERS[i].p,x,z)<.96;
    if(i===2){
      const [u,v]=local(x,z,TOWERS[2].p[0],libAngle);
      if(x<85.3 || (boundary && (Math.abs(u-50.6)>.81||Math.abs(v)>1.1)))return null;
      if(v<4.1 && v>-.42 && Math.abs(u-50.6)>.74)return null;
      if(x>=93.9&&x<120.2&&Math.abs(z-111.8)<2.03)
        return Math.abs(z-111.8)>1.72?null:.04+lib(x);
      if(y>5.9&&x>120&&x<130.7&&z>104.1&&z<124.1)return 6.6;
      return blocked(x,z)?null:.04;
    }
    if(i===0){
      const [u,v]=local(x,z,CSED.c,CSED.th);
      const [a,b]=local(x,z,t[4],angle);
      const side=Math.abs(a-17)<.81&&Math.abs(b)<1.2;
      if(z<9.8||x<37 || (boundary && !side && (Math.abs(u)>.85||Math.abs(v)>1.2)))return null;
      if(a>=20&&a<52&&Math.abs(b+4.5)<2.03)
        return Math.abs(b+4.5)>1.7?null:.04+north(a);
      if(y>8.3 && a>=52&&a<57.36&&Math.abs(b+4.5)<2.2)return 9;
      return blocked(x,z)?null:.04;
    }
    if(z>84.6){
      const [u,v]=local(x,z,TOWERS[1].p[3],Math.atan2(-17.5,43.7));
      return Math.abs(u-14)<.79 && Math.abs(v)<3 && !blocked(x,z) ? .04 : null;
    }
    if(boundary && (Math.abs(x-30.7)>.79 || z>52))return null;
    if(blocked(x,z))return null;
    if(Math.abs(x-30.7)<4.43&&z<85)return .04;
    for(const [cx,cz,s,rows,seats] of halls){
      const a=(x-cx)*s,b=Math.abs(z-cz);
      if(a<-.2||a>14.66||b>7.53)continue;
      if(a<3.04)return .04;
      const row=Math.floor((a-3.04)/.92);
      if(row===rows-1)return .085+.185*(rows-2);
      if(a>3.04+.92*rows+.89)return null;
      if(Math.min(b,Math.abs(b-5.28))<seats*.228+.13)return null;
      return .085+Math.min(row,rows-1)*.185;
    }
    if(x>24&&x<37&&z>67&&z<85)return .04;
    return null;
  };
}

export function kiosk(q){
  // Night photo 4448-194. The hatch side is inferred from the pool and library.
  const mirror={k:'gr'}, tint='#43555b';
  q.B(0,.26,0,14,.52,4.7,'#595650',mirror);
  q.B(0,3.75,0,14.14,.22,4.82,coal);
  for(const s of [-1,1]){
    for(let i=0;i<14;i++){
      const x=i-6.5;
      q.B(x,3.17,s*2.3,.986,.92,.092,tint,mirror);
      if(s===1||i<9||i>11)q.B(x,1.59,s*2.3,.986,2.17,.092,tint,mirror);
      q.B(x-.5,2.08,s*2.35,.016,3.12,.02,'#abaeaa');
    }
    for(let i=0;i<5;i++) q.B(s*6.96,2.08,(i-2)*.926,.08,3.12,.909,tint,mirror);
    q.B(0,2.69,s*2.36,14,.021,.022,chalk);
  }
  q.B(3.5,.87,-2.28,3,.73,.14,tint,mirror);
  q.B(3.5,1.25,-2.32,3.25,.079,.78,chalk);
  q.B(3.5,2.65,-2.39,3.1,.07,.115,chalk,lamp);
  q.B(3.5,1.9,-.91,3.55,2.1,.13,'#77241d');
  for(const x of [2,5])q.B(x,1.92,-1.62,.09,1.54,1.44,red);
  q.B(4.15,1.61,-2,.86,.64,.46,coal);
  q.B(4.15,1.71,-2.25,.8,.18,.12,'#b9bcb9');
  q.C(3.29,1.53,-2.11,.12,.5,coal);
  q.C(3.29,1.87,-2.11,.174,.2,'#795337');
  for(let i=0;i<6;i++)q.C(2.23+i*.14,1.39,-2.45,.058,.18,chalk,trim);
  q.S(0,0,14.1,4.76,3.82);
}
