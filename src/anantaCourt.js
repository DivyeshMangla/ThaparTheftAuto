// Metres in Ananta's local frame. The floor boundary, glazing and collision
// all follow the same line, including the projecting rooms on both long sides.
const plaster=0xe7e5da, sill=0xb9b7ae, frame=0xd3d6cf, seam=0x424e52;
const west=11.2,east=54.7,north=11.8,south=35.3;

export function anantaCourt(f,k,roof){
  const front=f.lounge, back=f.i%2?47.8:16.4;
  const contour=roof?[[west,north],[east,north],[east,south],[west,south]]:[
    [west,north],[front-4,north],[front-4,north+4],[front+4,north+4],[front+4,north],
    [east,north],[east,south],[back+3.8,south],[back+3.8,south-3.65],
    [back-3.8,south-3.65],[back-3.8,south],[west,south]
  ];
  f.holes.push(contour);
  const {box}=k;
  for(let i=0;i<contour.length;i++){
    const [a,b]=contour[i],[c,d]=contour[(i+1)%contour.length];
    const len=Math.hypot(c-a,d-b),du=(c-a)/len,dv=(d-b)/len;
    // Positive depth faces the open courtyard.
    function panel(t,y,z,w,h,depth,col,solid=false,kind=0){
      box(a+t*du-z*dv,y,b+t*dv+z*du,du?w:depth,h,du?depth:w,col,solid,kind);
    }
    const m=len/2;
    const cheek=dv!==0&&a!==west&&a!==east;
    const projecting=du!==0&&b!==north&&b!==south;
    const short=dv!==0&&!cheek;
    const base=roof?1.08:projecting?.29:short?1.23:.83;
    panel(m,(base-.16)/2,0,len+.11,base+.16,.21,plaster,true);
    panel(m,base,.019,len+.12,.056,.296,sill);
    if(roof)continue;
    panel(m,3.025,0,len+.09,.25,.22,plaster);
    panel(m,2.885,.042,len,.046,.166,seam);
    panel(m,-.143,.025,len+.13,.035,.24,0x87847d);
    if(cheek){
      panel(m,1.84,0,len,2.11,.18,plaster);
      continue;
    }
    if(projecting){
      // Deep white fascia, recessed ceiling and a slight overhang.
      panel(m,3.23,.03,len+.23,.29,.39,plaster);
      panel(m,-.293,.006,len+.19,.328,.23,plaster);
      panel(m,-.3,-1.79,len,.254,3.62,0xd5d2c6);
      panel(m,3.14,-1.8,len,.134,3.64,0xc4c3b9);
      panel(m,3.01,-1.23,len-.76,.038,.089,0xffedbf,false,2);
    }
    const count=Math.max(1,Math.round(len/(short?2.6:1.24))),w=len/count;
    const ht=2.88-base;
    panel(m,base+ht/2,-.015,len,ht,.026,0x708994,false,3);
    for(let j=0;j<=count;j++){
      const t=j*w;
      const width=short?(j%3===0?1.28:.39):j%4===0?.105:.055;
      panel(t,base+ht/2,.03,width,ht,.155,short?plaster:frame);
      if(j<count){
        panel(t+width/2+.009,base+ht/2,.027,.016,ht,.082,seam);
        if(short||j%4===2){
          panel(t+w/2,base+ht*.71,.027,w,.049,.09,frame);
          if(!short)panel(t+w/2,base+.105,.09,.17,.033,.046,seam);
        }
      }
    }
    if(short){
      for(const t of [5.2,18.3]){
        panel(t,1.61,.089,2.05,3.29,.23,plaster,true);
        panel(t,1.66,.223,.74,1.57,.044,seam);
        for(let j=-2;j<=2;j++)panel(t+j*.132,1.66,.265,.044,1.57,.082,sill);
      }
    }
  }
  if(roof)return;
  f.spaces.push({name:'Reading gallery',x:front,z:13.3},{name:'South lounge',x:back,z:33.8});
  for(const s of [-1,1]){
    const x=back+s*2.12;
    box(x,.235,32.35,2.39,.32,.862,0x745540,true);
    for(let i=-1;i<=1;i++){
      box(x+i*.763,.451,32.35,.75,.19,.82,0x537477);
      box(x+i*.763,.761,32.021,.748,.646,.179,0x426267);
    }
    box(x,.698,33.268,1.51,.07,.562,0xcfa67e,true);
    for(const j of [-1,1])box(x+j*.619,.34,33.268,.068,.68,.49,seam);
    for(let j=0;j<4;j++)box(x-.35,.76+j*.038,33.26,.37,.031,.256,j%2?0xb15940:0x477082);
    box(x+.415,.818,33.22,.112,.18,.112,plaster,false,1);
    box(x+.415,.911,33.22,.092,.01,.092,0x553b30,false,1);
  }
}

// Low-cost silhouettes keep the private rooms enclosed from the court
// without keeping hundreds of desks, fittings and moving doors visible.
export function distantRooms(f){
  const a=[];
  for(const r of f.rooms){
    const wall=(x,y,z,w,h,d,col)=>a.push(...coords(x,y,z),r.swap?d:w,h,r.swap?w:d,col,0);
    function coords(x,y,z){const [u,v]=r.point(x,z);return [u,y,v]}
    wall(0,1.56,.114,r.w,3.14,.085,0xd6cfbe);
    wall(r.door,1.16,.05,1.04,2.32,.06,0xad613e);
    wall(0,1.59,r.depth-.76,r.w,3.14,.05,0x52555b);
  }
  return a;
}
