// Dhriti (PG-1). See reviews/dhriti-research.md for the distinction between
// observed room relationships and the estimated bay, core and amenity locations.
import {block} from './hostelPlan.js';
import {kit,stairs,fitSpace} from './hostelKit.js';
import {tableSetting} from './hostelAmenities.js';
const cream=0xeee5d5, timber=0xc79867, oak=0x8b613c, rust=0x9c4d34, dark=0x30383c,
  steel=0xa3a7a6, tile=0xb7b5af, white=0xfaf8ee, glow=0xfff0d3;
const levels=[.19,...Array.from({length:8},(_,j)=>4.25+j*3.05)];
const rect=(x,z,w,d)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]];
const sign=(f,x,z,label,swap=false,face=1,labelY=2.48,scale=1.45)=>
  f.doors.push({x,z,label,swap,face,labelY,scale,fixed:true});

// Lateral coordinates straddle the common wall. Depth runs from corridor to window.
// Pair doors open from opposite sides of a single bath and have independent state.
function pair(f,k,mid,v,side,swap,w,depth,start){
  const point=(x,d)=>swap?[v+d*side,mid+x]:[mid+x,v+d*side];
  const put=(x,y,d,a,h,l,c,solid=false,kind=0)=> {
    const [u,z]=point(x,d);
    k.box(u,y,z,swap?l:a,h,swap?a:l,c,solid,kind);
  };
  const wall=(x,a,b)=>put(x,1.45,(a+b)/2,.087,2.9,b-a,cream,true);
  const number=i=>'PG '+f.i+String(i).padStart(2,'0');
  const rooms=[];
  wall(0,0,1.81);wall(0,3.44,depth);
  for(const d of [1.81,3.44])put(0,1.45,d,2.02,2.9,.094,0xc8c6bc,true);
  put(0,.017,2.625,1.94,.036,1.56,0x777e7f);
  put(0,2.73,2.625,1.99,.12,1.64,white);
  put(0,2.653,2.63,.5,.045,.19,glow,false,2);
  // Basin and mirror, compact WC and shower fittings.
  put(-.46,.8,3.206,.86,.091,.412,dark,true);
  put(-.46,.876,3.16,.53,.09,.29,white);
  put(-.46,1.53,3.374,.73,.86,.04,0x90b1b9);
  put(-.46,1.018,3.27,.045,.21,.048,steel);
  put(-.46,1.12,3.22,.042,.041,.165,steel);
  put(.54,.48,3.25,.43,.78,.19,white,true);
  put(.54,.235,3.046,.445,.41,.49,white,true,1);
  put(.54,.456,3.046,.308,.016,.328,0x879390,false,1);
  put(.15,1.02,3.088,.035,2.05,.6,0x9ab5b9,false,3);
  put(.15,1.33,1.898,.033,1.6,.035,steel);
  put(.15,2.135,2.035,.16,.04,.31,steel);
  put(.22,.042,2.01,.146,.012,.144,steel);

  for(const t of [-1,1]){
    const x=w*t/2, u=t*1.01, door=t*w*.51;
    const id=number(start+rooms.length);
    wall(t*(w-.026),0,depth);
    wall(u,1.81,2.0);wall(u,2.99,3.44);
    put(u,2.55,2.495,.11,.69,1.02,cream);
    k.door(...point(u,2.495),!swap,'Shared washroom',rust,.99);
    const bathDoor=f.doors.at(-1);
    for(const a of [-1,1]){
      const limit=x+a*w/2, edge=door+a*.53;
      put((limit+edge)/2,1.45,0,Math.abs(limit-edge),2.9,.109,cream,true);
      put(edge,1.14,0,.065,2.28,.162,oak);
      put(x+a*(w*.25+.265),.092,-.062,w*.5-.53,.182,.045,0x8a8378);
    }
    put(door,2.38,0,1.09,.31,.064,0x668387);
    for(const h of [2.216,2.54])put(door,h,0,1.12,.061,.16,oak);
    put(door,2.72,0,1.13,.36,.116,cream);
    k.door(...point(door,0),swap,id,rust,1.06,-side);
    const r={id,w,x,side,swap,v,depth,beds:2,bath:number(start),bathDoor,
      entry:f.doors.at(-1),point:(a,d)=>point(x+a,d),hand:-t};
    rooms.push(r);f.rooms.push(r);
    put(x,1.39,depth,w,2.79,.076,0x9bb6bd,true,3);
    for(const a of [-.46,0,.46])put(x+w*a,1.41,depth-.047,.062,2.8,.088,white);
    put(x,2.66,depth-.08,w,.16,.16,white);
    put(x,2.855,depth/2,w,.08,depth,cream);
    put(x,2.79,.64,1.19,.04,.083,glow,false,2);
    put(x,2.69,2.37,.056,.26,.056,steel);
    put(x,2.55,2.37,.29,.116,.29,white,false,1);
    for(const a of [-1,1])put(x+a*.371,2.568,2.37,.58,.033,.149,white);
    put(u+t*.17,2.46,2.48,.29,.31,.86,white);
    put(u+t*.322,2.382,2.48,.018,.055,.79,dark);
    for(const a of [-1,1])for(let j=0;j<15;j++){
      const g=a*(w/2-.085-j*.091);
      put(x+g,1.367,depth-.133+.027*(j%2),.096,2.52,.063,
        j%2?0xb9653e:0xc87750);
    }
    r.detailStart=f.boxes.length;
    for(const [bx,d] of [[t*.54,.916],[t*(w-.55),depth-1.041]]){
      const length=d<1?1.73:1.91;
      put(bx,.236,d,.934,.413,length,timber,true);
      put(bx,.458,d,.917,.154,length-.02,white);
      put(bx,.582,d+.5*length-.24,.685,.104,.353,0xfffcf4);
      put(bx,.555,d-.5*length+.25,.935,.057,.491,0xc8d4cf);
      for(const a of [-.22,.22])put(bx+a,.221,d,.011,.321,length+.006,oak);
    }
    for(const [bx,d,direction] of [[t*(w-.345),.57,-t],[t*.386,3.862,t]]){
      put(bx,1.06,d,.548,2.12,.733,timber,true);
      for(let j=-4;j<=4;j++)put(bx+direction*.282,1.075,d+j*.075,.012,1.98,.012,oak);
      for(const a of [-.059,.059])put(bx+direction*.305,1.04,d+a,.049,.198,.022,dark);
    }
    for(const [bx,d,direction] of [[t*(w-.36),1.65,-t],[t*1.194,depth-.565,t]]){
      put(bx,.763,d,.581,.071,.98,timber,true);
      for(const a of [-.436,.436])put(bx,.377,d+a,.57,.755,.045,timber);
      put(bx-direction*.274,1.245,d,.042,.863,.942,0x655d53);
      put(bx,.818,d,.324,.052,.44,0x495b67);
      put(bx,.852,d,.31,.018,.429,white);
      const c=bx+direction*.584;
      put(c,.25,d,.078,.42,.078,steel);
      put(c,.472,d,.412,.08,.414,dark);
      put(c+direction*.19,.734,d,.048,.516,.425,dark);
      for(const a of [-.16,.16])put(c,.066,d+a,.497,.06,.061,dark);
    }
    r.detailEnd=f.boxes.length;
  }
  rooms[0].mate=rooms[1];rooms[1].mate=rooms[0];
}

function lift(f,k,x,z,dir,id){
  const p=(dx,y,dz,w,h,d,c,solid=false,t=0)=>k.box(x+dx,y,z+dir*dz,w,h,d,c,solid,t);
  p(0,1.43,-1,2.1,2.86,.109,steel,true);
  for(let j=-1;j<=1;j++)p(j*.605,1.33,-.93,.596,2.47,.042,0xa2a8a7);
  for(const s of [-1,1]){
    p(s,1.435,0,.1,2.87,2,steel,true);
    p(s*.869,1.42,.958,.342,2.84,.176,dark,true);
    p(s*.719,1.11,1.027,.048,2.22,.081,steel);
    p(s*.896,1.049,0,.051,.059,1.65,steel);
  }
  p(0,1.04,-.808,1.77,.055,.05,steel);
  p(0,2.56,.98,1.55,.68,.176,dark);
  p(0,2.78,0,2,.15,2,cream);
  p(0,2.68,0,1.18,.047,.74,glow,false,2);
  for(const v of [.92,1,1.08])p(0,.012,v,1.45,.018,.029,dark);
  p(.936,1.22,.44,.042,.94,.36,dark);
  for(let j=0;j<9;j++)p(.904,.896+j*.083,.44,.031,.046,.044,j===f.i?glow:steel,false,j===f.i?2:0);
  sign(f,x,z+dir*1.01,'LIFT '+id+'   /   '+(f.i||'G'),false,dir,2.483);
  f.cars.push([x,z]);
}
function dining(f,k){
  const {box}=k;
  for(const z of [17,23,29,35,41,47,53,59]){
    for(const x of [3.84,8.66]){
      box(x,1.95,z,.41,3.94,.43,cream,true);
      box(x,2.91,z+.28,.81,.34,.274,white);
      box(x,2.825,z+.427,.74,.043,.035,dark);
      box(x,3.22,z+2.85,.04,.54,.04,steel);
      box(x,2.95,z+2.85,2.36,.067,.076,glow,false,2);
    }
    box(6.25,3.741,z,11.49,.41,.381,cream);
    box(6.25,3.42,z+2.6,.053,1.09,.057,steel);
    box(6.25,2.91,z+2.6,.28,.1,.28,white,false,1);
    box(6.25,2.87,z+2.6,1.55,.045,.15,white);
  }
  for(let j=0;j<15;j++)for(const x of [2.36,10.12]){
    const z=17.62+j*3;
    box(x,.782,z,2.24,.078,.98,0xb78962,true);
    tableSetting((...p)=>box(...p.slice(0,7),false,p[7]||0),x,.828,z,2.24,j);
    for(const s of [-1,1]){
      box(x+s*.91,.392,z,.09,.78,.846,white);
      for(const u of [-.58,.58]){
        const v=z+s*.83,c=(j+Math.sign(u)+s)%4===0?0xba3e39:white;
        box(x+u,.467,v,.457,.076,.442,c,true);
        box(x+u,.683,v+s*.197,.423,.429,.064,c);
        for(const a of [-.165,.165])for(const b of [-.154,.154])box(x+u+a,.22,v+b,.026,.44,.026,steel);
      }
    }
  }
  sign(f,6.21,61,'DINING HALL',false,1,3.23,2.25);
  box(6.21,3.24,61,2.17,.57,.1,dark);
}
function lounge(f,k,x,z,side){
  for(const d of [-1,1]){
    k.box(x,1.42,z+d*3.49,4.56,2.84,.12,cream,true);
    k.box(x,.274,z+d*2.78,2.77,.462,.773,0x747878,true);
    k.box(x,.727,z+d*3.11,2.77,.642,.149,0x616569);
    for(const a of [-1,0,1])k.box(x+a*.893,.56,z+d*2.694,.874,.113,.649,0x8d9290);
  }
  k.box(x,.312,z,1.61,.085,.82,timber,true);
  k.box(x,.15,z,.93,.289,.41,dark);
  k.box(x,2.78,z,2.44,.049,.4,glow,false,2);
  k.box(x+side*2.2,1.417,z,.08,2.82,6.94,0x98b5be,true,3);
  sign(f,x-side*2.1,z,'LOUNGE',true,-side,2.51);
}
function fitWing(b,f,k){
  const west=b.name.endsWith('West'), upper=f.i>0;
  const {box}=k;
  const height=upper?2.89:4.09;
  const wall=(x,z,w,d,c=cream)=>box(x,height/2,z,w,height,d,c,true);
  const run=(x,a,b,side,swap,count,depth,skip=-1)=>{
    const span=(b-a)/count;
    for(let j=0;j<count;j++){
      const mid=a+(j+.5)*span;
      if(j===skip)lounge(f,k,x+side*2.29,mid,side);
      else pair(f,k,mid,x,side,swap,span/2,depth,(west?1:27)+f.rooms.length);
    }
  };
  function hall(x,z,len,across=false){
    const emit=(u,h,v,w,t,d,c,kind=0)=>box(x+(across?v:u),h,z+(across?u:v),across?d:w,t,across?w:d,c,false,kind);
    for(const side of [-1,1])emit(side*.716,.009,len/2,.063,.016,len,0x68594c);
    for(let j=1;j<len;j+=3.48){
      emit(0,height-.062,j,.237,.074,.237,white,1);
      emit(0,height-.108,j,.177,.026,.177,glow,2);
    }
  }
  if(west){
    f.polys.push(rect(.21,.41,12.04,70.11));
    // Missing wall at the north return is filled by the bridge railing.
    wall(.33,35.45,.115,70.04);wall(6.24,.55,11.86,.105);
    wall(6.24,70.39,11.86,.106);
    wall(12.09,5,.11,9.1);wall(12.09,37.36,.11,50.38);
    wall(12.09,67.89,.11,4.96);
    if(upper)wall(12.09,63.91,.11,3.04);
    lift(f,k,3.61,1.98,1,1);lift(f,k,3.61,68.53,-1,2);
    hall(6.24,2,66);
    if(upper){
      run(5.39,3.84,62.3,-1,true,8,4.54);
      run(7.09,13.22,62.3,1,true,6,4.52,f.i%2?1:3);
    }else{
      dining(f,k);
      fitSpace(f,k,'Study',1,4.06,10.31,5.27,1);
    }
  }else{
    f.polys.push(rect(40.86,18.6,12.99,50.02),rect(23.84,5.57,33.02,13.03),
      rect(19.05,10.84,4.79,2.375),rect(38.39,56,2.47,12.62));
    wall(40.99,37.4,.11,37.8);wall(53.68,43.56,.13,49.95);
    wall(47.41,68.47,12.6,.115);
    wall(38.46,59.7,.12,7.45);wall(38.46,67.46,.12,2.21);
    wall(39.68,56.04,2.43,.11);wall(39.68,68.46,2.43,.11);
    if(upper)wall(38.46,64.91,.12,2.98);
    wall(40.32,5.72,32.88,.112);wall(56.72,12,.11,12.66);
    wall(35.05,18.47,22.14,.1);wall(51.98,18.47,9.54,.1);
    wall(23.94,8.2,.11,5.28);wall(23.94,15.84,.11,5.32);
    for(const z of [10.92,13.13]){
      box(21.46,1.09,z,4.89,.069,.075,dark);
      for(let j=0;j<30;j++)box(19.2+.156*j,.54,z,.029,1.09,.033,dark);
      k.obstacle(21.46,z,4.89,.086);
    }
    lift(f,k,43.45,16.53,-1,3);lift(f,k,42.78,66.93,-1,4);
    hall(25,12,28,true);hall(47.32,19,46);
    if(upper){
      run(11.17,24.34,56.22,-1,false,4,4.66);
      run(12.93,24.34,40.5,1,false,2,4.65);
      run(48.21,19.78,62.23,1,true,6,4.61);
      run(46.47,22.23,62.23,-1,true,5,4.6,f.i%2?3:1);
    }else{
      fitSpace(f,k,'Gym',25,6.24,16.6,10.72,1);
      fitSpace(f,k,'Laundry',41.38,23.1,5.02,6.18,1);
      fitSpace(f,k,'Pantry',48.32,23.1,4.7,6.18,1);
      lounge(f,k,43.9,51,-1);
      box(41.78,1.54,51,.13,1.32,2.26,dark);
      box(41.86,1.54,51,.04,1.2,2.13,0x243444);
      box(52.96,1.51,54,.46,3,6.1,oak,true);
      box(51.4,.5,54,.72,1,5.9,timber,true);
      box(51.4,1.04,54,.84,.1,6.05,dark);
      for(let j=0;j<39;j++)box(51.03,.5,51.15+j*.15,.048,.94,.043,oak);
      for(const h of [1.21,1.68,2.15]){
        box(52.55,h,54,.44,.067,5.71,timber);
        for(let j=0;j<24;j++)box(52.5,h+.159,51.4+j*.225,.143,.24,.143,[rust,cream,0x567a6a][j%3],false,1);
      }
      box(51.53,2.76,54,.8,.5,6.04,dark);
      box(51.46,2.48,54,.5,.045,5.96,glow,false,2);
      sign(f,51.08,54,'NIGHT CAFE',true,-1,2.77,2.63);
      for(const z of [50,53,56,59]){
        box(49.32,.77,z,.93,.083,.93,timber,true,1);
        box(49.32,.38,z,.102,.76,.102,dark,false,1);
        for(const s of [-1,1]){
          box(49.32,.47,z+s*.77,.42,.1,.42,rust,true,1);
          box(49.32,.22,z+s*.77,.119,.45,.119,steel,false,1);
        }
      }
      fitSpace(f,k,'Study',41.53,34.75,8.35,8.59,1);
    }
  }
  stairs(b,f,k,f.i===8);
  if(f.i===8)for(const p of f.polys){
    const [x,z]=p[0],[a,c]=p[2];
    box((x+a)/2,2.965,(z+c)/2,a-x,.158,c-z,cream);
  }
}
export function dhritiPlans(){
  const theta=Math.atan2(8.4,71.4);
  const west=block('Dhriti West',[-275.25,319.7],Math.cos(theta),Math.sin(theta),1,levels,[6.69,67.49],[0,0]);
  const east=block('Dhriti East',[-283.65,319.7],1,0,1,levels,[47.91,65.67],[0,0]);
  for(const b of [west,east]){
    b.dhriti=true;
    for(const f of b.floors){
      Object.assign(f,{dhriti:true,boxes:[],grid:new Map(),holes:[],polys:[],doors:[],cars:[]});
      fitWing(b,f,kit(f));f.boxes=new Float32Array(f.boxes);
    }
  }
  return [west,east];
}
export function dhritiPlaces(b,camp){
  const west=b.name.endsWith('West');
  const view=(title,from,to,i=0,h=1.55)=>{
    const c=b.world(...from);
    camp.places.push({key:1,n:'Dhriti · '+title,c,go:[c,b.world(...to),levels[i]+h],y:levels[i]});
  };
  if(west){
    view('Mess',[6.25,60.3],[6.1,28]);
    view('Corridor',[6.26,60.5],[6.2,18],1);
    view('Lift',[3.6,64.46],[3.6,68.5]);
    const [a,c]=b.floors[1].rooms;
    view('Twin room',a.point(.1,.41),a.point(.03,4.41),1,1.41);
    view('Shared washroom',a.point(a.w/2,2.18),a.point(a.w/2,3.43),1,1.11);
    view('Paired room',c.point(-.09,.41),c.point(0,4.3),1,1.41);
    view('Landing',b.local(-262.95,331.72),[6.26,10.4],3);
  }else{
    view('East wing',[47.32,61],[47.32,24],4);
    view('Night cafe',[47.58,57.68],[51.88,53.76]);
    view('Gym',[33.35,16.2],[29,7.3]);
    view('Lounge',[45.78,50.22],[42.08,51.73],1);
  }
}
